// ============================================================================
// ALZHEIMER'S · OPENING V2 (0 - 9.6 s). One narrated line over the first 3.6 s, then music only.
//   0.000  S1  the music box: Mom's hand lifts the lid, the dancers rise and turn; the camera pushes into them
//   1.385  T1  (the E6 leap) the porcelain couple becomes the real young couple, dancing
//   1.846  T2  her young face ages into Mom's: the cut to the present on "but forgot"
//   2.077  S3  Mom looks at her daughter: gentle, unfamiliar
//   2.769  S4  over Mom's shoulder: the daughter, loving, then her smile falters
//   3.692  S5  the drop: the room, the music box in the foreground, the title rises word by word
//   5.538  T3  the wedding photograph on the sideboard comes alive
//   7.385  S7  the nursery: the young mother rocks her baby (the string theme)
// Every shot is a pure function of t; cuts and accents sit on the locked score's notes (src/beat_map.js).
// ============================================================================
'use strict';
const AZ_LIDT = 0.231;          // A5: the lid is released (flicked) on the second note
const AZ_T1 = 1.385;            // E6: the porcelain couple comes alive
// ---------------------------------------------------------------- camera helpers for the 3D box shots
// a box camera: { s (px/cm at the pivot), az, el, f (cm from the pivot), piv [x,y,z], tx, ty (screen point of the pivot) }
function azbCam(A, B, u) { const o = {}; for (const k of ['az', 'el', 'f', 'tx', 'ty']) o[k] = lerp(A[k], B[k], u); o.s = Math.exp(lerp(Math.log(A.s), Math.log(B.s), u)); o.piv = [0, 1, 2].map(i => lerp(A.piv[i], B.piv[i], u)); return o; }
function azbCamO(c, extra = {}) { return Object.assign({ x: c.tx, y: c.ty, s: c.s, az: c.az, el: c.el, f: c.f, piv: c.piv }, extra); }
// the polished walnut table under the box: planks along x, a lamp pool and the window's cool sheen
function azWoodTable(ctx, V, o = {}) {
    // the visible patch, built in camera-aligned coordinates (u across the view, w along it) so that no corner can fall
    // behind the camera however the camera turns
    const f = V.f, sa = Math.sin(V.o.az), ca = Math.cos(V.o.az), pv = V.o.piv || [0, 0, 0];
    const toW = (u, w) => [pv[0] + u * ca - w * sa, 0, pv[2] + u * sa + w * ca];
    let wN = 120; while (wN > -60 && V.P(toW(0, wN))[2] > f * 0.75) wN -= 2;
    const Q = [toW(-260, -130), toW(260, -130), toW(260, wN), toW(-260, wN)].map(V.P), zN = 200, zF = -200, xL = -300, xR = 300;
    ctx.save(); azbPoly(ctx, Q); ctx.clip();
    ctx.fillStyle = lg(ctx, 0, Q[0][1], 0, Q[2][1], [[0, '#2a1810'], [0.35, '#3a2216'], [1, '#1e100a']]); ctx.fillRect(-4000, -4000, 8000, 8000);
    // grain streaks in perspective (lines of constant z, broken), plank seams
    const r = rngFrom(301);
    for (let z = -70; z < 60; z += 0.55) { const q0 = V.P([xL, 0, z]), q1 = V.P([xR, 0, z]); const w = Math.max(0.4, q0[3] * 0.06);
        ctx.strokeStyle = r() < 0.5 ? `rgba(90,50,28,${0.18 + r() * 0.2})` : `rgba(14,6,3,${0.2 + r() * 0.2})`; ctx.lineWidth = w * (0.6 + r());
        ctx.beginPath(); ctx.moveTo(q0[0], q0[1]); const n = 8; for (let i = 1; i <= n; i++) { const x = lerp(xL, xR, i / n), q = V.P([x, 0, z + Math.sin(x * 0.05 + z) * 0.25]); ctx.lineTo(q[0], q[1]); } ctx.stroke(); }
    for (let z = -66; z < 60; z += 13) { const q0 = V.P([xL, 0, z]), q1 = V.P([xR, 0, z]); ctx.strokeStyle = 'rgba(8,3,1,0.75)'; ctx.lineWidth = Math.max(1, q0[3] * 0.08); ctx.beginPath(); ctx.moveTo(q0[0], q0[1]); ctx.lineTo(q1[0], q1[1]); ctx.stroke(); }
    // the lamp's warm pool (front left) and the window's cool sheen (far, behind the box)
    const lp = V.P([-14, 0, 10]), wp = V.P([10, 0, -40]), k0 = V.P([0, 0, 0])[3];
    ctx.globalCompositeOperation = 'screen';
    ctx.fillStyle = rg(ctx, lp[0], lp[1], 0, k0 * 40, [[0, `rgba(255,170,100,${0.32 * (o.lamp ?? 1)})`], [1, 'rgba(255,170,100,0)']]); ctx.fillRect(-4000, -4000, 8000, 8000);
    ctx.save(); ctx.translate(wp[0], wp[1]); ctx.scale(1, 0.22); ctx.fillStyle = rg(ctx, 0, 0, 0, k0 * 26, [[0, 'rgba(190,214,240,0.3)'], [1, 'rgba(190,214,240,0)']]); ctx.fillRect(-4000, -4000, 8000, 8000); ctx.restore();
    ctx.globalCompositeOperation = 'source-over';
    // depth: the table fades into the dim room toward the far side (no hard far edge); o.noFade: the caller fades it
    if (o.noFade) { ctx.restore(); return Q; }
    const fa = V.P(azbAdd(V.o.piv || [0, 0, 0], azbBack(V, 30), 1)), fb = V.P(azbAdd(V.o.piv || [0, 0, 0], azbBack(V, 75), 1));
    ctx.fillStyle = lg(ctx, 0, fa[1], 0, fb[1], [[0, 'rgba(26,24,28,0)'], [1, 'rgba(26,24,28,1)']]); ctx.fillRect(-4000, -4000, 8000, 8000);
    ctx.restore();
    return Q;
}
// the sitting room behind, as a plane 130 cm behind the box (it moves with the camera: true parallax), soft
function azbBack(V, d) { const sa = Math.sin(V.o.az), ca = Math.cos(V.o.az); return [d * sa, 0, -d * ca]; }   // d cm straight behind the pivot (level)
function azRoomPlane(ctx, V, t, key, blurD, o = {}) {
    const pv = V.o.piv || [0, 0, 0], c0 = azbAdd([pv[0], 0, pv[2]], azbBack(V, o.d ?? 140)), a = V.P(c0), k = a[3];   // px per cm on that plane
    const pxcm = o.pxcm ?? 0.4;   // the room drawing's units: 1 px = 0.4 cm
    soft(ctx, key, blurD, x => { x.save(); x.fillStyle = '#1a1c22'; x.fillRect(-200, -200, W + 400, H + 400);
        x.translate(a[0], a[1]); x.scale(k * pxcm, k * pxcm); x.translate(-(o.cx ?? 700), -(o.base ?? 960)); azRoom(x, t, o.room || {}); x.restore();
        x.fillStyle = 'rgba(20,24,34,0.35)'; x.fillRect(0, 0, W, H); });
}
// a soft cast shadow of the hand on the box front: the silhouette, blurred, moved away from the lamp
function azHandShadow(ctx, ho, dx, dy, blur, a, clip) {
    const c = pooled('azhSh', W, H), x = c.getContext('2d'); x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, W, H);
    x.setTransform(ctx.getTransform()); azHandBack(x, Object.assign({}, ho, { x: ho.x + dx, y: ho.y + dy, sil: '#000' }));
    ctx.save(); if (clip) { clip(); ctx.clip(); } ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = a; ctx.filter = `blur(${blur}px)`; ctx.drawImage(c, 0, 0); ctx.filter = 'none'; ctx.restore();
}

// ---------------------------------------------------------------- S1 · 0.000 - 1.385 · the music box
// the lid: her fingertips lift the front edge (0 - 0.231), she flicks it on A5 and it swings open against its stay,
// rebounds a little and settles (0.231 - 0.75)
function azS1Lid(t) {
    if (t < AZ_LIDT) return lerp(0.05, 0.42, easeInOut(clamp(t / AZ_LIDT), 2));
    const u = clamp((t - AZ_LIDT) / 0.34); if (u < 1) return lerp(0.42, 1.87, 1 - Math.pow(1 - u, 2.4));
    const d = t - AZ_LIDT - 0.34; return 1.82 + 0.05 * Math.exp(-d / 0.09) * Math.cos(d * 26);
}
// the turntable rises once the lid is past 85 deg; it turns as it rises (both dancers stand on it)
const AZ_RISE0 = 0.56, AZ_RISE1 = 1.0, AZ_SPIN = 1.25;
function azS1Rise(t) { return easeInOut(clamp((t - AZ_RISE0) / (AZ_RISE1 - AZ_RISE0)), 2); }
function azS1Phi(t) { const d = Math.max(0, t - AZ_RISE0), ramp = 0.3; return AZ_PHI0 + (window.AZ_PHD || 0) + AZ_SPIN * (d < ramp ? d * d / (2 * ramp) : d - ramp / 2); }
// camera: a close look at the box (its lid, her hand), drifting; from 0.62 a push down and in to the dancers
const AZ_S1C = [
    { s: 35, az: -0.5, el: 0.5, f: 75, piv: [0.6, 6, 0], tx: 540, ty: 1030 },
    { s: 36.5, az: -0.45, el: 0.46, f: 72, piv: [0.8, 7.5, -0.3], tx: 540, ty: 1010 },
    { s: 150, az: -0.3, el: 0.16, f: 30, piv: [AZB.disc[0], AZB.yHigh + 3.3, AZB.disc[1]], tx: 540, ty: 930 }];
function azS1Cam(t) { if (t < 0.62) return azbCam(AZ_S1C[0], AZ_S1C[1], easeInOut(clamp(t / 0.62), 2)); return azbCam(AZ_S1C[1], AZ_S1C[2], easeIn(clamp((t - 0.62) / (AZ_T1 - 0.62)), 2.2)); }
const AZ_PHI0 = (() => -AZ_S1C[2].az + 1.25 - AZ_SPIN * (AZ_T1 - AZ_RISE0 - 0.15))();
// Mom's hand: on the lid edge (fingertips under its lip), the flick, then away out of frame (bottom right)
function azS1Hand(t, V, Lt) {
    const B = AZB, xh = 2.2, rel = t >= AZ_LIDT;
    const grip = rel ? lerp(0.88, 0.7, easeInOut(clamp((t - AZ_LIDT - 0.05) / 0.14), 2)) : 0.88;
    const thA = rel ? 0.42 : azS1Lid(t);
    const LA = rel ? azbLidT(0.42) : Lt, E = V.P(LA([xh, B.yt + 0.1, B.D / 2 + B.ov])), k = E[3];
    const s = k * 0.068, rot = -0.3 + 0.08 * (thA - 0.05);
    const ho = { grip, rot, s, skin: AZ_SKIN.mom, ring: true, cuff: '#b98e90', lx: -0.7, t, tcurl: 0.7, tang: 0.1, warm: 0 };
    const tip = azhParts(Object.assign({}, ho, { grip: 0.88 })).find(p => p.joints && p.f === 1).ch[2], c = Math.cos(rot), sn = Math.sin(rot);   // her middle finger's last knuckle sits at the lid's lip
    let x = E[0] - (tip[0] * c - tip[1] * sn) * s, y = E[1] - (tip[0] * sn + tip[1] * c) * s;
    if (rel) { const d = t - AZ_LIDT, out = easeIn(clamp((d - 0.01) / 0.17), 1.4);
        // the lid flies up off her fingertips; she draws the hand back toward herself (nearer the lens: bigger, blurred)
        x += 380 * out; y += 1500 * out; ho.s = s * (1 + 0.2 * out); ho.rot = rot + 0.25 * out; ho.warm = 0.6 * clamp(d / 0.3); ho.blur = 9 * out; ho.grip = lerp(ho.grip, 0.82, out); }
    ho.x = x; ho.y = y; return ho;
}
shot(0, AZ_T1, (ctx, lt, t) => {
    const c = azS1Cam(t), th = azS1Lid(t), rise = azS1Rise(t), phi = azS1Phi(t), push = easeIn(clamp((t - 0.62) / (AZ_T1 - 0.62)), 2);
    const o = azbCamO(c, { t, lid: th, rise, phi, key: -0.6 - t * 1.9, glow: 0.15 * rise });
    const V = azbView(o);
    azRoomPlane(ctx, V, t, 's1room', lerp(6, 14, push), { room: { photos: true } });
    azWoodTable(ctx, V, { lamp: 1 });
    const hand = t < AZ_LIDT + 0.19 ? (cx, VV, G) => {
        const ho = azS1Hand(t, VV, azbLidT(G.th));
        // her shadow on the box front (clipped to it), then the hand
        const B = AZB, fq = [[-B.W / 2, B.yt, B.D / 2], [B.W / 2, B.yt, B.D / 2], [B.W / 2, 0, B.D / 2], [-B.W / 2, 0, B.D / 2]].map(VV.P);
        azHandShadow(cx, ho, VV.s * 1.1, VV.s * 0.9, VV.s * 0.5, 0.5 * (1 - clamp((ho.blur || 0) / 4)), () => azbPoly(cx, fq));
        if (ho.blur > 0.3) { cx.save(); cx.filter = `blur(${ho.blur.toFixed(2)}px)`; azHandBack(cx, ho); cx.restore(); } else azHandBack(cx, ho);
    } : null;
    azMusicBox2(ctx, Object.assign(o, { preLid: hand }));
    // the warm light of the open box on the room, growing as the dancers rise
    ctx.save(); ctx.globalCompositeOperation = 'screen'; const g = V.P([AZB.disc[0], AZB.yt + 4, AZB.disc[1]]);
    ctx.fillStyle = rg(ctx, g[0], g[1], 0, g[3] * 16, [[0, `rgba(255,190,120,${0.16 * rise})`], [1, 'rgba(255,190,120,0)']]); ctx.fillRect(0, 0, W, H); ctx.restore();
}, { post: { grade: t => t < 0.7 ? AZ_GR.cool : `rgba(${Math.round(lerp(90, 255, clamp((t - 0.7) / 0.7)))},${Math.round(lerp(120, 170, clamp((t - 0.7) / 0.7)))},${Math.round(lerp(170, 90, clamp((t - 0.7) / 0.7)))},${lerp(0.24, 0.22, clamp((t - 0.7) / 0.7)).toFixed(3)})`, vig: 0.85 }, name: 'S1 the music box' });


// ---------------------------------------------------------------- S2 · 1.385 - 1.846 · the porcelain couple comes alive
// screen position and size of the porcelain heads in S1's camera (the match for the transition)
function azS1Heads(t) {
    const c = azS1Cam(t), V = azbView(azbCamO(c)), yD = lerp(AZB.yLow, AZB.yHigh, smooth(azS1Rise(t))) + AZB.discT;
    return azbCoupleWorld(azS1Phi(t), yD).filter(p => p.head).map(p => { const q = V.P(p.c); return { x: q[0], y: q[1], r: p.r * q[3] }; });
}
const AZ_S2_END = BM.bars[1];   // 1.846
// the dance: a slow closed hold; one sway (weight from foot to foot) per two beats, a rise and fall, his frame steady,
// her upper body following with a little lag; her hair and earrings follow the sway
function azDanceV2(ctx, t, o) {
    const ph = TAU * (t - AZ_T1) / (2 * BM.beat) + 0.6, sw = Math.sin(ph), swL = Math.sin(ph - 0.5), rise = 0.5 - 0.5 * Math.cos(2 * ph);
    const s = o.s, sH = s * 1.04, sF = s * 0.97, eh = o.eh, ef = o.ef;
    const HX = o.hx + 22 * s * sw, HY = o.hy - 8 * s * rise, FX = o.fx + 22 * s * swL, FY = o.fy - 8 * s * rise;
    // her left hand rests on his right shoulder; his right hand is on her back (hidden behind her)
    const hS = [HX + 205 * sH, HY + 20 * sH], fB = [FX + 40 * sF, FY + 430 * sF];
    const toF = p => [(p[0] - FX) / sF, (p[1] - FY) / sF], toH = p => [(p[0] - HX) / sH, (p[1] - HY) / sH];
    const fHand = toF(hS), hHand = toH(fB);
    const him = { P: AZ_HIM, ex: Object.assign({}, eh, { roll: (eh.roll || 0) + 0.025 * sw }), Lt: o.LtH || AZ_LT.gold, t, x: HX, y: HY, s: sH, twist: 0.42 + 0.04 * sw, lean: 0.02 + 0.018 * sw,
        armL: { hand: [-170, 1150], ang: 1.65, curl: [0.4, 0.45, 0.5, 0.5], tcurl: 0.3 },
        armR: { hand: hHand, elbow: [hHand[0] * 0.62, hHand[1] * 0.78], ang: -0.2, curl: [0.25, 0.3, 0.35, 0.4], tcurl: 0.3 } };
    const her = { P: o.P || AZ_YOUNG, ex: Object.assign({}, ef, { roll: (ef.roll || 0) - 0.03 * swL, hairLag: 0.9 * Math.cos(ph - 0.7) }), Lt: o.LtF || AZ_LT.goldL, t, x: FX, y: FY, s: sF, twist: -0.46 - 0.04 * swL, lean: -0.035 - 0.02 * swL,
        armL: { hand: fHand, elbow: [-270, 330], ang: 2.75, curl: [0.3, 0.35, 0.4, 0.45], tcurl: 0.25 }, armR: { hand: [170, 1150], ang: 1.5, curl: [0.4, 0.45, 0.5, 0.5], tcurl: 0.3 } };
    // painter's order: his body and his free arm, his arm reaching round her, her body, her arms
    stFig(ctx, Object.assign({}, him, { armR: null }));
    stFig(ctx, Object.assign({}, him, { pass: 'arms', armL: null }));
    stFig(ctx, Object.assign({}, her, { pass: 'body' }));
    stFig(ctx, Object.assign({}, her, { pass: 'arms' }));
}
shot(AZ_T1, AZ_S2_END, (ctx, lt, t, dur) => {
    const H0 = azS1Heads(AZ_T1), u = easeOut(clamp(lt / dur), 2.2);
    // the group (his head centre + scale) travels from the porcelain match to the over-the-shoulder framing
    const k0 = H0[0].r / (134 * 1.5), k = Math.exp(lerp(Math.log(k0), 0, u)), gx = lerp(H0[0].x, 330, u), gy = lerp(H0[0].y, 700, u);
    // the ballroom, far and soft: the camera turns with the couple, so it slides past behind her
    soft(ctx, 's2bg', 5, x => { x.save(); x.translate(W / 2, H / 2); x.scale(lerp(1.3, 1.08, u), lerp(1.3, 1.08, u)); x.translate(-W / 2, -H / 2); azBallroom(x, t, { scroll: -lt * 1300 }); x.restore(); });
    glow(ctx, 790, 430, 520, '#ffcc8a', 0.22 + 0.06 * azNote(t));   // a chandelier behind her head
    // acting: she looks up at him, calm and in love; on the D6 she laughs softly and tips her head toward him
    const ef = azAct([[1.385, { shut: 1, smile: 0.38, cheek: 0.3, squint: 0.08, open: 0.93, browUp: 0.3, lookX: -0.3, lookY: -0.22, yaw: -0.24, roll: -0.05 }],
                      [1.615, { shut: 0.9, smile: 0.52, cheek: 0.46, squint: 0.16, open: 0.9, browUp: 0.26, jaw: 0.02, lookX: -0.26, lookY: -0.18, roll: -0.09 }], [1.846, { smile: 0.5 }]], t);
    const ph = TAU * (t - AZ_T1) / (2 * BM.beat) + 0.6;
    azDanceOTS(ctx, { t, k, gx, gy, ef, sway: Math.sin(ph), rise: 0.5 - 0.5 * Math.cos(2 * ph), hairLag: 0.9 * Math.cos(ph - 0.7), blur: lerp(1, 3, u) });
    // a few large out-of-focus lights close to the lens, sliding faster than the room (depth)
    ctx.save(); ctx.globalCompositeOperation = 'screen'; for (const [x0, y0, r, a] of [[1250, 380, 150, 0.14], [1700, 1500, 210, 0.1]]) { const x = x0 - lt * 1900; ctx.fillStyle = rg(ctx, x, y0, r * 0.6, r, [[0, `rgba(255,196,120,${a})`], [0.85, `rgba(255,196,120,${a * 0.8})`], [1, 'rgba(255,196,120,0)']]); ctx.beginPath(); ctx.arc(x, y0, r, 0, TAU); ctx.fill(); } ctx.restore();
    // the dissolve from the porcelain couple (the first 0.1 s): S1's frame over this one, fading
    const kd = 1 - easeInOut(clamp(lt / 0.1), 2);
    if (kd > 0.004) { const c = pooled('s2diss', W, H), x = c.getContext('2d'); x.setTransform(1, 0, 0, 1, 0, 0); x.globalAlpha = 1; x.clearRect(0, 0, W, H); const sh = SHOTS.find(z => z.name === 'S1 the music box'); x.save(); sh.fn(x, t - sh.a, t, sh.b - sh.a); x.restore();
        ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = kd; ctx.drawImage(c, 0, 0); ctx.restore(); }
}, { post: { grade: AZ_GR.gold, vig: 0.85, bloom: 0.07, grain: 0.08 }, name: 'S2 the dance' });

// ---------------------------------------------------------------- T2 + S3 · 1.846 - 2.769 · her young face becomes Mom's; she looks at her daughter
// One close-up on the same axis as the dance. The face is ONE face throughout (its proportions interpolated), the
// memory's gold light swings across it into the cool window light of today, the auburn hair and the dance dress
// dissolve into silver hair and the cardigan, the ballroom into the sitting room. The smile fades; she is lost for a
// moment; her eyes go right (to her daughter, off screen), the head follows: polite, gentle, unfamiliar.
const AZ_S3_END = BM.bars[1] + 2 * BM.beat;   // 2.769
function azAgeU(t) { return easeInOut(clamp((t - 1.92) / 0.5), 2); }
const AZ_S3_ACT = [
    [1.846, { shut: 1, smile: 0.5, cheek: 0.44, squint: 0.14, open: 0.9, browUp: 0.28, browIn: 0, lookX: -0.3, lookY: -0.2, yaw: -0.22, roll: -0.08, press: 0, asym: 0 }],
    [2.08, { smile: 0.3, cheek: 0.24, squint: 0.08, lookX: -0.18, lookY: -0.08, yaw: -0.14, roll: -0.05, browUp: 0.24 }],
    [2.36, { smile: 0.08, cheek: 0.06, squint: 0.04, open: 0.86, browUp: 0.22, browIn: 0.1, lookX: -0.06, lookY: 0.1, yaw: -0.04, roll: -0.01 }, { shape: 'slow' }],
    [2.5, { lookX: 0.48, lookY: 0.02, open: 0.92, browUp: 0.26, browIn: 0.18, browAsym: 0.18, smile: 0.03, asym: 0.1 }, { shape: 'snap' }],
    [2.62, { yaw: 0.17, roll: 0.05 }],
    [2.769, { browUp: 0.24, browIn: 0.2, press: 0.03, smile: 0.1, open: 0.93, lookX: 0.46, yaw: 0.19, roll: 0.05 }]];
shot(AZ_S2_END, AZ_S3_END, (ctx, lt, t, dur) => {
    const ua = azAgeU(t), uh = easeInOut(clamp((t - 2.1) / 0.26), 2), ul = easeInOut(clamp((t - 1.94) / 0.55), 2), ub = easeInOut(clamp((t - 2.0) / 0.45), 2);
    const cam = stCam([[0, { z: 1.0, x: 0, y: 0, r: -0.012 }], [dur, { z: 1.05, x: 12, y: 6, r: 0.004 }]], lt, t, 0.003);
    // the ballroom (still turning, slowing) dissolving into the sitting room by day
    if (ub < 0.999) soft(ctx, 's3ball', 7, x => layer(x, cam, 0.35, () => azBallroom(x, t, { scroll: -600 - 900 * lt * (1 - 0.6 * ua) })));
    if (ub > 0.001) soft(ctx, 's3room', 6, x => layer(x, cam, 0.4, () => { x.save(); x.translate(-40, 220); x.scale(1.25, 1.25); azRoom(x, t, {}); x.restore(); }), ub);
    const PA = azLerpP(AZ_YOUNG, AZ_MOM, ua, AZ_YOUNG), PB = azLerpP(AZ_YOUNG, AZ_MOM, ua, AZ_MOM);
    PA.hairCol = ttHex(mix(AZ_YOUNG.hairCol, AZ_MOM.hairCol, easeInOut(clamp((t - 1.94) / 0.4), 2)));   // the auburn greys before the style changes
    PA.ribbon = ttHex(mix(AZ_YOUNG.ribbon, PA.hairCol, smooth(clamp((t - 1.96) / 0.26))));   // the ribbon melts into the greying hair (no pink ghost mid-morph)
    const Lt = azLerpLt(Object.assign({}, AZ_LT.goldL, { k: 0.86 }), AZ_LT.day, ul);
    const ex = azWithBlink(azAct(AZ_S3_ACT, t), t, [2.43]);
    const pan = easeInOut(clamp(lt / dur), 1.6), fo = { ex, Lt, t, cx: lerp(620, 470, pan), cy: 720, s: 1.9, twist: lerp(-0.14, 0.12, easeInOut(clamp((t - 2.5) / 0.25), 2)), lean: 0.015, armL: null, armR: null };
    azXfade(ctx, 's3fig', uh, x => stCU(x, cam, Object.assign({ P: PA }, fo)), x => stCU(x, cam, Object.assign({ P: PB }, fo)));
    // light: the memory's gold glow leaves her face, the window's cool light arrives from the right
    if (ul < 1) glow(ctx, 380, 560, 700, '#ffcc8a', 0.16 * (1 - ul));
    if (ul > 0) azRoomLight(ctx, cam, 0.9 * ul, [{ x: 860, y: 560, r: 800, c: '#e8f0fa', k: 0.12 * ul }], ul);
}, { post: { grade: t => { const u = clamp((t - 1.94) / 0.55); return `rgba(${Math.round(lerp(255, 90, u))},${Math.round(lerp(170, 120, u))},${Math.round(lerp(80, 170, u))},${lerp(0.3, 0.24, u).toFixed(3)})`; }, vig: 0.85, grain: 0.08, bloom: t => 0.07 * (1 - clamp((t - 1.94) / 0.4)) }, name: 'S3 young face to old' });

// ---------------------------------------------------------------- S4 · 2.769 - 3.692 · over Mom's shoulder: her daughter
// She smiles at her mother, hopeful (brows up: it's me); on C6 (3.231) she understands, and the smile falters; she
// holds it together (restrained: pressed lips, the eyes wet, a glance down), no words.
const AZ_DROP2 = BM.bars[2];   // 3.692
const AZ_S4_ACT = [
    [2.769, { shut: 1, smile: 0.42, cheek: 0.34, squint: 0.18, open: 0.9, browUp: 0.18, browIn: 0.06, lookX: -0.36, lookY: 0.02, yaw: -0.2, roll: -0.06, press: 0, tear: 0, asym: 0, pitch: 0 }],
    [2.98, { browUp: 0.34, browIn: 0.16, smile: 0.38, cheek: 0.26, open: 0.95 }],
    [3.23, { smile: 0.38, cheek: 0.26 }],
    [3.4, { smile: 0.16, cheek: 0.08, asym: 0.2, browIn: 0.44, browUp: 0.42, open: 0.9, press: 0.1, squint: 0.08, roll: -0.03 }, { shape: 'slow' }],
    [3.6, { smile: 0.06, asym: 0.12, browIn: 0.55, browUp: 0.5, press: 0.22, tear: 0.35, lookY: 0.16, lookX: -0.3, pitch: 0.04, yaw: -0.17 }],
    [3.692, { tear: 0.4 }]];
shot(AZ_S3_END, AZ_DROP2, (ctx, lt, t, dur) => {
    const cam = stCam([[0, { z: 1.0, x: 0, y: 0 }], [dur, { z: 1.07, x: 14, y: -6 }]], lt, t, 0.003);
    soft(ctx, 's4bg', 6, x => layer(x, cam, 0.4, () => { x.save(); x.translate(-560, 200); x.scale(1.25, 1.25); azRoom(x, t, {}); x.restore(); }));
    const ex = azWithBlink(azAct(AZ_S4_ACT, t), t, [3.33]);
    stCU(ctx, cam, { P: AZ_DTR, ex, Lt: AZ_LT.dayL, t, cx: 700, cy: 735, s: 1.6, twist: -0.3, lean: -0.03, armL: null, armR: null, breathK: 1.4 });
    // Mom, near and soft, on the left
    soft(ctx, 's4mom', 3, x => layer(x, cam, 1.15, () => azMomBack(x, { x: 175, y: 760, s: 1.6, rot: 0.07, t, rim: 0.9 })));
    azRoomLight(ctx, cam, 0.95, [{ x: 300, y: 600, r: 800, c: '#e8f0fa', k: 0.2 }]);
}, { post: { grade: AZ_GR.cold, vig: 0.9, grain: 0.08 }, name: 'S4 her daughter' });

// ---------------------------------------------------------------- S5 · 3.692 - 5.538 · the drop: the room, the title
// Full music. A low, slow sideways dolly along the table: the music box near (sharp, warm, still playing), mother and
// daughter at the far end (soft, cold daylight): Mom watches the dancers with a faint smile; her daughter watches Mom.
// The title rises letter by letter over the room.
const AZ_S5_END = BM.bars[3];   // 5.538
function azTitle(ctx, t, t0, t1) {
    const word = "ALZHEIMER'S", Y = 360, out = 1 - smooth(clamp((t - (t1 - 0.26)) / 0.24));
    if (out <= 0 || t < t0) return;
    ctx.save(); ctx.font = '700 124px Cinzel'; ctx.textBaseline = 'alphabetic'; const sp = 8, ws = [...word].map(c => ctx.measureText(c).width), tot = ws.reduce((a, b) => a + b, 0) + sp * (ws.length - 1);
    let x = W / 2 - tot / 2;
    [...word].forEach((c, i) => { const u = clamp((t - (t0 + 0.055 * i)) / 0.34); if (u > 0) { const e = easeOut(u, 3), y = Y + 46 * (1 - e);
            ctx.save(); ctx.globalAlpha = out * easeOut(u, 2); if (u < 1) ctx.filter = `blur(${((1 - e) * 5).toFixed(2)}px)`;
            ctx.shadowColor = 'rgba(10,6,4,0.65)'; ctx.shadowBlur = 18; ctx.shadowOffsetY = 5; ctx.fillStyle = 'rgba(20,12,6,0.9)'; ctx.fillText(c, x, y); ctx.shadowColor = 'transparent';
            ctx.fillStyle = lg(ctx, 0, y - 100, 0, y + 6, [[0, '#fff4c8'], [0.35, '#f2c86a'], [0.62, '#c8902e'], [0.8, '#f4d07a'], [1, '#9a6a1e']]); ctx.fillText(c, x, y);
            ctx.strokeStyle = 'rgba(70,40,10,0.5)'; ctx.lineWidth = 1.2; ctx.strokeText(c, x, y); ctx.restore(); }
        x += ws[i] + sp; });
    // a fine gold rule draws out from the centre, then the subtitle; the last word dims unevenly, letter by letter
    const ru = easeInOut(clamp((t - (t0 + 0.72)) / 0.4), 2);
    if (ru > 0) { ctx.globalAlpha = out; ctx.strokeStyle = lg(ctx, W / 2 - 330, 0, W / 2 + 330, 0, [[0, 'rgba(242,200,106,0)'], [0.5, 'rgba(242,200,106,0.95)'], [1, 'rgba(242,200,106,0)']]); ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(W / 2 - 330 * ru, Y + 42); ctx.lineTo(W / 2 + 330 * ru, Y + 42); ctx.stroke(); }
    const su = easeOut(clamp((t - (t0 + 0.9)) / 0.4), 2);
    if (su > 0) { ctx.font = '700 44px Cinzel'; const sub = 'THE MEMORY THAT FADED', sp2 = 7, w2 = [...sub].map(c => ctx.measureText(c).width), tot2 = w2.reduce((a, b) => a + b, 0) + sp2 * (w2.length - 1); let x2 = W / 2 - tot2 / 2;
        [...sub].forEach((c, i) => { const fadeK = i >= 16 ? 0.5 * smooth(clamp((t - (t0 + 1.32 + 0.05 * ((i * 7) % 5))) / 0.3)) : 0;
            ctx.globalAlpha = out * su * (1 - fadeK); ctx.shadowColor = 'rgba(6,4,2,0.9)'; ctx.shadowBlur = 12; ctx.shadowOffsetY = 3; ctx.fillStyle = '#fbeccb'; ctx.fillText(c, x2, Y + 104 + 10 * (1 - su)); x2 += w2[i] + sp2; }); }
    ctx.restore();
}
shot(AZ_DROP2, AZ_S5_END, (ctx, lt, t, dur) => {
    const u = lt / dur, dol = easeInOut(u, 1.4);
    // the far end of the room: mother and daughter at the table (soft), the light from the window
    const cam = { z: lerp(1.04, 1.0, dol), x: lerp(-50, 50, dol), y: 0, r: 0 };
    const em = { shut: 1, smile: 0.3, cheek: 0.16, open: 0.8, browUp: 0.22, lookY: 0.42, lookX: 0.12, squint: 0.08, yaw: 0.24, roll: 0.04 };
    const ed = { browIn: 0.52, browUp: 0.46, press: 0.2, smile: 0.06, tear: 0.32, open: 0.88, lookX: -0.55, lookY: 0.12, yaw: -0.28, roll: -0.04 };
    soft(ctx, 's5bg', 6, x => { layer(x, cam, 0.35, () => { x.save(); x.translate(-40, 60); x.scale(1.0, 1.0); azRoom(x, t, {}); x.restore(); });
        layer(x, cam, 0.55, () => { x.save(); x.translate(160, 170); x.scale(0.7, 0.7); azPair(x, { x: 0, y: 0, z: 1 }, t, { em, ed, noBox: true }); x.restore(); }); });
    azRoomLight(ctx, cam, 0.95, [{ x: 760, y: 520, r: 700, c: '#e8f0fa', k: 0.16 }]);
    ctx.fillStyle = lg(ctx, 0, 860, 0, 1260, [[0, 'rgba(18,22,30,0)'], [1, 'rgba(18,22,30,0.55)']]); ctx.fillRect(0, 860, W, 400);   // the far table falls into shade
    // the near table and the music box (sharp), the camera low and moving sideways: the box turns past us
    const bo = { x: lerp(690, 600, dol), y: 1500, s: 23, az: lerp(-0.95, -0.55, dol), el: 0.2, f: 95, piv: [0, 5, 0], t, lid: 1.82, rise: 1, phi: azS1Phi(t), key: -3.3 - t * 1.9, glow: 0.5 };
    const V = azbView(bo);
    const tc = pooled('s5tbl', W, H), tx = tc.getContext('2d'); azWoodTable(tx, V, { lamp: 0.5, noFade: true });
    const pv = V.o.piv, fa = V.P(azbAdd([pv[0], 0, pv[2]], azbBack(V, 30))), fb = V.P(azbAdd([pv[0], 0, pv[2]], azbBack(V, 95)));
    tx.globalCompositeOperation = 'destination-out'; tx.fillStyle = lg(tx, 0, fa[1], 0, fb[1], [[0, 'rgba(0,0,0,0)'], [1, 'rgba(0,0,0,1)']]); tx.fillRect(0, 0, W, H); tx.globalCompositeOperation = 'source-over';
    ctx.drawImage(tc, 0, 0);
    azMusicBox2(ctx, bo);
    const g = V.P([AZB.disc[0], AZB.yt + 5, AZB.disc[1]]), n = azNote(t);
    ctx.save(); ctx.globalCompositeOperation = 'screen'; ctx.fillStyle = rg(ctx, g[0], g[1], 0, g[3] * 22, [[0, `rgba(255,190,120,${0.2 + 0.06 * n})`], [1, 'rgba(255,190,120,0)']]); ctx.fillRect(0, 0, W, H); ctx.restore();
    // a soft shade at the top so the title sits on the room without fighting the window
    ctx.fillStyle = lg(ctx, 0, 0, 0, 640, [[0, 'rgba(12,16,24,0.62)'], [0.6, 'rgba(12,16,24,0.3)'], [1, 'rgba(12,16,24,0)']]); ctx.fillRect(0, 0, W, 640);
    azTitle(ctx, t, AZ_DROP2 + 0.03, AZ_S5_END);
}, { post: { grade: AZ_GR.cool, vig: 0.88, grain: 0.08, bloom: 0.06 }, name: 'S5 the title' });

// ---------------------------------------------------------------- S6 · 5.538 - 7.385 · the wedding photograph comes alive
// A sepia portrait in a gilt frame on the sideboard, the camera easing toward it. On 5.885 colour floods out from her
// face and the photograph breathes: she turns to him laughing, he turns to her, petals begin to fall; the camera goes
// through the frame and the memory fills the screen.
const AZ_S6_END = BM.bars[4];   // 7.385
const AZ_LIVE0 = 5.885;
shot(AZ_S5_END, AZ_S6_END, (ctx, lt, t, dur) => {
    const push = easeInOut(clamp((t - 5.58) / 1.4), 2.2), z = lerp(1, 2.3, push), zIn = 1 + 0.05 * easeInOut(clamp((t - 6.9) / 0.5), 2);
    const pw = 470, ph = pw * H / W, fb = 44, cy0 = lerp(780, 960, push);
    // the room behind (soft, slower than the frame: parallax)
    soft(ctx, 's6room', 6, x => { x.save(); x.translate(540, cy0); const zr = 0.8 + 0.2 * z; x.scale(zr, zr); x.translate(-540, -800); x.translate(-260, -120); x.scale(1.25, 1.25); azRoom(x, t, { photos: false }); x.restore(); });
    azRoomLight(ctx, { x: 0, y: 0, z: 1, r: 0 }, 0.9 * (1 - push));
    ctx.save(); ctx.translate(540, cy0); ctx.scale(z, z); ctx.translate(-540, -800);
    // the sideboard top (walnut) with a lace runner; the frame stands on it, leaning back a little
    const sy = 800 + ph / 2 + fb + 4;
    ctx.fillStyle = lg(ctx, 0, sy - 30, 0, sy + 70, [[0, '#4a2e1c'], [0.4, '#5e3c26'], [1, '#3a2214']]); ctx.fillRect(-600, sy - 30, W + 1200, 100);
    ctx.fillStyle = 'rgba(255,230,200,0.12)'; ctx.fillRect(-600, sy - 30, W + 1200, 6);
    // its front: a moulded edge, then the drawers' faces falling into shadow
    ctx.fillStyle = lg(ctx, 0, sy + 70, 0, sy + 900, [[0, '#2e1a0e'], [0.08, '#4a2c18'], [0.4, '#2a170c'], [1, '#120a06']]); ctx.fillRect(-600, sy + 70, W + 1200, 1200);
    ctx.fillStyle = 'rgba(255,220,180,0.16)'; ctx.fillRect(-600, sy + 70, W + 1200, 4); ctx.fillStyle = 'rgba(0,0,0,0.5)'; ctx.fillRect(-600, sy + 96, W + 1200, 3);
    ctx.strokeStyle = 'rgba(0,0,0,0.45)'; ctx.lineWidth = 3; ctx.strokeRect(120, sy + 140, 380, 200); ctx.strokeRect(580, sy + 140, 380, 200);
    for (const hx of [310, 770]) { ctx.fillStyle = lg(ctx, hx - 30, 0, hx + 30, 0, [[0, '#7a5a20'], [0.5, '#e8c46a'], [1, '#6a4a16']]); ctx.beginPath(); ctx.ellipse(hx, sy + 240, 30, 9, 0, 0, TAU); ctx.fill(); }
    ctx.fillStyle = 'rgba(246,240,228,0.92)'; ctx.beginPath(); ctx.moveTo(140, sy - 18); ctx.lineTo(940, sy - 18); for (let k = 0; k <= 40; k++) { const x = 940 - k * 20; ctx.lineTo(x, sy + 30 + 8 * Math.sin(k * Math.PI)); } ctx.closePath(); ctx.fill();
    ctx.strokeStyle = 'rgba(200,190,170,0.6)'; ctx.lineWidth = 1.5; for (let k = 0; k < 40; k++) { ctx.beginPath(); ctx.arc(150 + k * 20, sy + 12, 6, 0, TAU); ctx.stroke(); }
    ctx.fillStyle = 'rgba(10,6,4,0.45)'; ctx.filter = 'blur(10px)'; ctx.fillRect(540 - pw / 2 - fb, sy - 26, pw + 2 * fb, 22); ctx.filter = 'none';
    // the photograph: sepia while it is a photograph; colour floods out from her face; then it lives
    const live = clamp((t - AZ_LIVE0) / 0.5), tl = t < AZ_LIVE0 ? AZ_LIVE0 : t;
    const sc = pooled('s6scene', W, H), sx = sc.getContext('2d');
    sx.save(); sx.translate(540, 960); sx.scale(zIn, zIn); sx.translate(-540, -960); azWeddingScene(sx, tl, smooth(live)); sx.restore();
    const R = 1500 * easeInOut(clamp((t - AZ_LIVE0) / 0.6), 2);
    ctx.save(); ctx.beginPath(); ctx.rect(540 - pw / 2, 800 - ph / 2, pw, ph); ctx.clip();
    ctx.filter = 'sepia(0.92) saturate(0.85) contrast(0.9) brightness(1.05)'; ctx.drawImage(sc, 540 - pw / 2, 800 - ph / 2, pw, ph); ctx.filter = 'none';
    if (R > 1) { const cc = pooled('s6col', W, H), xc = cc.getContext('2d'); xc.drawImage(sc, 0, 0); xc.globalCompositeOperation = 'destination-in'; xc.fillStyle = rg(xc, 700, 760, 0, R, [[0, '#000'], [0.72, '#000'], [1, 'rgba(0,0,0,0)']]); xc.fillRect(0, 0, W, H);
        ctx.drawImage(cc, 540 - pw / 2, 800 - ph / 2, pw, ph); }
    // the old print: its edges darkened, a little grain (both leave with the sepia); the glass's sheen
    const old = 1 - smooth(clamp((t - AZ_LIVE0) / 0.7));
    if (old > 0) { ctx.fillStyle = rg(ctx, 540, 800, pw * 0.3, pw * 1.05, [[0, 'rgba(60,40,20,0)'], [1, `rgba(60,40,20,${0.5 * old})`]]); ctx.fillRect(540 - pw / 2, 800 - ph / 2, pw, ph); }
    const gl = 1 - push; if (gl > 0) { ctx.globalCompositeOperation = 'screen'; ctx.fillStyle = lg(ctx, 540 - pw / 2, 800 - ph / 2, 540 + pw / 2, 800 + ph / 2, [[0, 'rgba(255,255,255,0)'], [0.32, 'rgba(255,255,255,0)'], [0.4, `rgba(230,240,255,${0.16 * gl})`], [0.52, 'rgba(255,255,255,0)'], [1, 'rgba(255,255,255,0)']]); ctx.fillRect(540 - pw / 2, 800 - ph / 2, pw, ph); ctx.globalCompositeOperation = 'source-over'; }
    ctx.restore();
    azGiltFrame(ctx, 540, 800, pw, ph, fb);
    ctx.restore();
}, { post: { grade: t => { const u = smooth(clamp((t - AZ_LIVE0) / 0.6)); return `rgba(${Math.round(lerp(90, 255, u))},${Math.round(lerp(120, 150, u))},${Math.round(lerp(170, 130, u))},${lerp(0.24, 0.26, u).toFixed(3)})`; }, vig: 0.85, grain: 0.08, bloom: t => 0.12 * smooth(clamp((t - AZ_LIVE0) / 0.6)) }, name: 'S6 the wedding photograph' });

// ---------------------------------------------------------------- S7 · 7.385 - 9.6 · the nursery: her baby holds her finger
// Morning light; she rocks the swaddled baby, her finger comes to the little hand; on the long string note (8.308) the
// baby's hand closes round it; the baby wakes and smiles, and so does she. The opening fades out on it.
const AZ_GRIP = 8.308;
const AZ_S7_ACT = [   // tender, then a radiant (Duchenne) smile: cheeks up, lower lids crinkle, lips part; her eyes stay on the baby
    [7.385, { shut: 0.62, smile: 0.58, cheek: 0.5, squint: 0.26, open: 0.86, browUp: 0.3, lookX: 0.12, lookY: 1.05, pitch: 0.15, roll: -0.08, yaw: 0.06, jaw: 0 }],
    [7.66, { shut: 0.5, smile: 0.74, cheek: 0.68, squint: 0.38, open: 0.9, browUp: 0.36, jaw: 0.03, roll: -0.13 }, { shape: 'settle' }],
    [7.962, { smile: 0.72, cheek: 0.66, roll: -0.11 }],
    [8.45, { smile: 0.78, cheek: 0.72, squint: 0.42, browUp: 0.34, shut: 0.4, jaw: 0.04, roll: -0.09 }, { shape: 'settle' }],
    [9.6, { smile: 0.75 }]];
const AZ_S7B = 7.962;
const AZ_S7B_DY = 250;   // S7b is framed high: the little face sits above the caption
shot(AZ_S6_END, AZ_S7B, (ctx, lt, t, dur) => {
    // S7a: she rocks the baby and looks down at it, tender
    const cam = { z: 1 + 0.04 * easeInOut(clamp(lt / dur), 1.5), x: 0, y: 30 * easeInOut(clamp(lt / dur), 1.5), r: 0 };
    soft(ctx, 's7bg', 5, x => layer(x, cam, 0.35, () => azNursery(x, t, { winX: 860 })));
    glow(ctx, 860, 520, 760, '#ffe2b0', 0.15);
    const rock = Math.sin(TAU * (t - AZ_S6_END) / (BM.beat * 4)) * 0.03;
    const ex = azAct(window.AZ_S7_ACTX || AZ_S7_ACT, t);
    const F = { P: AZ_YOUNG, ex, Lt: Object.assign({}, AZ_LT.goldL, { k: 0.8 }), t, x: 470, y: 900, s: 1.35, twist: -0.08, lean: 0.0, armR: null,
        armL: { hand: [-60, 300], elbow: [-300, 360], ang: 0.15, curl: [0.4, 0.45, 0.5, 0.5], tcurl: 0.3 } };
    // her other arm cradles too: elbow at her side, the forearm passing under the swaddle (its hand hidden behind the baby)
    const AR = window.AZ_S7AR || { h: [690, 1215], e: [880, 1205], ang: 3.2 };
    F.armR = { hand: st2Inv(F, AR.h[0], AR.h[1]), elbow: st2Inv(F, AR.e[0], AR.e[1]), ang: AR.ang, curl: [0.4, 0.45, 0.5, 0.5], tcurl: 0.3 };
    layer(ctx, cam, 1, () => {
        ctx.save(); ctx.translate(470, 1000); ctx.rotate(rock); ctx.translate(-470, -1000);
        stFig(ctx, Object.assign({}, F, { pass: 'body' })); stFig(ctx, Object.assign({}, F, { pass: 'arms' }));
        azBaby(ctx, 640, 1170, 1.75, -0.12, t, { smile: 0 });
        ctx.restore();
    });
    ctx.save(); ctx.globalCompositeOperation = 'screen'; ctx.fillStyle = lg(ctx, 1080, 300, 300, 1300, [[0, 'rgba(255,214,160,0.13)'], [1, 'rgba(255,214,160,0)']]); ctx.fillRect(0, 0, W, H); ctx.restore();
    azPetals(ctx, t, 26, 77, ['#fff4dc', '#ffe8c0'], [0, 0, W, H], { fall: 30, drift: 40, size: 3, a: 0.5 });
}, { post: { grade: AZ_GR.amber, vig: 0.82, bloom: 0.08, grain: 0.08 }, name: 'S7a mother and baby' });
shot(AZ_S7B, window.AZ_S7B_END || window.AZ_END || 9.6, (ctx, lt, t, dur) => {
    // S7b: close on the hands. Her finger comes to rest by the little hand; on the long note the baby takes hold
    const push = easeInOut(clamp(lt / dur), 1.4), rock = Math.sin(TAU * (t - AZ_S6_END) / (BM.beat * 4)) * 0.02;
    const gr = smooth(clamp((t - (AZ_GRIP - 0.08)) / 0.24)), reach = smooth(clamp((t - AZ_S7B) / 0.32));
    ctx.save(); ctx.translate(540, 960); ctx.scale(1 + 0.08 * push, 1 + 0.08 * push); ctx.rotate(rock); ctx.translate(-540, -960);
    // the blanket and the baby's face behind (soft): it wakes and smiles once it holds on
    soft(ctx, 's7bBg', 4, x => { x.fillStyle = lg(x, 0, 0, 0, H, [[0, '#c89a70'], [0.5, '#e8c0a8'], [1, '#c89a90']]); x.fillRect(0, 0, W, H);
        azBaby(x, 700, 1170 - AZ_S7B_DY, 3.0, -0.5, t, { smile: smooth(clamp((t - AZ_GRIP - 0.15) / 0.35)), wake: smooth(clamp((t - AZ_GRIP - 0.3) / 0.12)) });
        x.globalCompositeOperation = 'screen'; x.fillStyle = rg(x, 900, 300, 10, 900, [[0, 'rgba(255,226,180,0.5)'], [1, 'rgba(255,226,180,0)']]); x.fillRect(0, 0, W, H); x.globalCompositeOperation = 'source-over'; });
    // her hand from the right (back of the hand, index finger out), the little hand from the swaddle below
    const ho = { x: lerp(820, 760, reach), y: lerp(800, 830, reach) - AZ_S7B_DY, s: 2.5, rot: -Math.PI / 2 - 0.22, grips: [0.04, 0.72, 0.8, 0.86], spread: -0.2, skin: AZ_SKIN.young, young: true, lx: 0.6, armLen: 430, cuff: AZ_YOUNG.sleeve, tcurl: 0.5, tang: 0.1, warm: 0.5, t };
    ctx.save(); ctx.translate(ho.x, ho.y); ctx.rotate(ho.rot); ctx.scale(ho.s, ho.s);
    const ch = azhParts(ho).find(p => p.joints && p.f === 0).ch, M = ctx.getTransform(), Mi = M.inverse();
    const fc = M.transformPoint(new DOMPoint(lerp(ch[1][0], ch[2][0], 0.45), lerp(ch[1][1], ch[2][1], 0.45))), an = Mi.transformPoint(new DOMPoint(fc.x - 90, fc.y + 250)), anc = [an.x, an.y];
    azBabyHand(ctx, ch, gr, anc, 'under');
    // a soft shadow of her hand on the blanket
    ctx.save(); ctx.filter = 'blur(10px)'; azHandBack(ctx, Object.assign({}, ho, { x: 18, y: 30, s: 1, rot: 0, sil: 'rgba(60,30,20,0.28)' })); ctx.restore();
    azHandBack(ctx, Object.assign({}, ho, { x: 0, y: 0, s: 1, rot: 0 }));
    azBabyHand(ctx, ch, gr, anc, 'over');
    ctx.restore();
    ctx.restore();
    ctx.save(); ctx.globalCompositeOperation = 'screen'; ctx.fillStyle = lg(ctx, 1080, 200, 300, 1400, [[0, 'rgba(255,214,160,0.24)'], [1, 'rgba(255,214,160,0)']]); ctx.fillRect(0, 0, W, H); ctx.restore();
    azPetals(ctx, t, 20, 78, ['#fff4dc', '#ffe8c0'], [0, 0, W, H], { fall: 26, drift: 36, size: 4, a: 0.45 });
}, { post: { grade: AZ_GR.amber, vig: 0.85, bloom: 0.12, grain: 0.08 }, name: 'S7b the little hand' });

function azCaptions() {
    cap(0.05, 1.86, ['SHE REMEMBERED', 'HER FIRST LOVE…'], ['FIRST', 'LOVE']);
    cap(2.0, 3.69, ['BUT FORGOT', 'HER OWN DAUGHTER.'], ['DAUGHTER']);
    cap(5.7, 9.2, ['A LIFETIME ONCE', 'FILLED WITH MEMORIES.'], ['MEMORIES']);   // silent (no voice after the hook)
}
