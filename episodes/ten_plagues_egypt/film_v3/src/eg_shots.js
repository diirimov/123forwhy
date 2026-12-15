// ============================================================================
// THE TEN PLAGUES OF EGYPT · V3 · the opening (plague I, 0 → 12.537 s on the LOCKED track A). Told as the biblical account
// (Exodus 7:14–24). Every cut, action and caption sits on a measured event of the score (src/beat_map.js).
//   S1  0.000–1.791  3/4 close-up of Pharaoh on his palace terrace: breathing, blinking, sure of himself. On the hook
//                    note 0.448 his eyes go to the river; the camera follows his look (a truck past his shoulder and a
//                    rack focus): he slides out to the right as a soft foreground, the city and the Nile sharpen, and a
//                    crimson tide crawls down the river, surging on the hook notes. Narration.
//   S2  1.791–2.687  at the water: clear green-blue shallows, fish, lotus; crimson pigment blooms out of the water on
//                    the hook notes 2.015 / 2.239 / 2.354 and the fish scatter; the tide rolls in behind them.
//   S3  2.687–3.582  Nefret on the quay: the gasp on the high E-flat (2.687), her hand to her mouth, then the other to
//                    her chest on 2.910; the red river behind her.
//   S4  3.582–4.925  THE DROP: the aerial over the city as the tide takes the whole Nile; the title (≈1.3 s).
//   S5  4.925–6.269  the quay market: heads turn to the river on the clap (4.925, a ripple through the group), a hand
//                    goes to a mouth on the bar (5.373), a man points on the clap (5.821).
//   S6a 6.269–7.164  Kha leans over the quay edge toward the red water; Meryt pulls him back on the clap (6.716).
//   S6b 7.164–8.507  close on the two: she holds him; he turns his face into her on the clap (7.612); behind them
//                    Sahu hauls his net out of the river on the downbeat (7.164) and it pours red; dead fish.
//   S7a 8.507–9.403  Pharaoh, low angle, lit red from below by the river; he turns from the river to us (8.955).
//   S7b 9.403–10.746 closer: the chin lifts on the clap (9.403); the palm-out refusal on the clap (10.299); he turns
//                    away (Exodus 7:22–23: "Pharaoh's heart was hardened… neither did he set his heart to this").
// ============================================================================
'use strict';
// ---------------------------------------------------------------- helpers
// draw fn into a pooled full-frame layer, then composite it blurred (rack focus, soft foregrounds)
function egLayer(ctx, key, blur, fn, a = 1) {
    const c = pooled(key, W, H), x = c.getContext('2d');
    x.setTransform(1, 0, 0, 1, 0, 0); x.globalAlpha = 1; x.globalCompositeOperation = 'source-over'; x.filter = 'none'; x.clearRect(0, 0, W, H);
    fn(x);
    ctx.save(); ctx.globalAlpha = a; if (blur > 0.2) ctx.filter = `blur(${blur.toFixed(2)}px)`; ctx.drawImage(c, 0, 0); ctx.restore();
}
// an arm pose that blends between two poses (elbow and hand positions interpolated; the hand shape switches midway)
function armMix(a, b, k) {
    if (k <= 0) return a; if (k >= 1) return b;
    const L = (p, q) => [lerp(p[0], q[0], k), lerp(p[1], q[1], k)];
    let o;
    if (a.fk && b.fk) o = Object.assign({}, k < 0.5 ? a : b, { fk: { a1: lerp(a.fk.a1, b.fk.a1, k), a2: lerp(a.fk.a2, b.fk.a2, k), l1: lerp(a.fk.l1 ?? 1, b.fk.l1 ?? 1, k), l2: lerp(a.fk.l2 ?? 1, b.fk.l2 ?? 1, k) } });
    else if (a.elbow && b.elbow && a.hand && b.hand) o = Object.assign({}, k < 0.5 ? a : b, { elbow: L(a.elbow, b.elbow), hand: L(a.hand, b.hand) });
    else if (a.hand && b.hand) { o = Object.assign({}, k < 0.5 ? a : b, { hand: L(a.hand, b.hand) }); delete o.elbow; o.bend = (a.elbow ? b.bend : a.bend) ?? b.bend ?? a.bend ?? 1; }
    else o = Object.assign({}, k < 0.5 ? a : b);
    if (a.ang != null && b.ang != null) o.ang = lerp(a.ang, b.ang, k);
    if (a.hp && b.hp && a.hp.curl && b.hp.curl && a.hp.view === b.hp.view) o.hp = Object.assign({}, b.hp, { curl: a.hp.curl.map((v, i) => lerp(v, b.hp.curl[i], k)), spread: lerp(a.hp.spread || 0, b.hp.spread || 0, k), thumbOut: lerp(a.hp.thumbOut ?? 0.3, b.hp.thumbOut ?? 0.3, k) });
    return o;
}
// an expression blend (every channel interpolated)
function exMix(a, b, k) { const o = Object.assign({}, a); for (const key in b) o[key] = lerp(a[key] || 0, b[key], k); return o; }
// an action envelope: anticipation (a small move against) before t0, a fast hit, a settle
function act(t, t0, dur = 0.3, ant = 0.1) { const a = t < t0 ? -0.12 * Math.sin(Math.PI * clamp((t - (t0 - ant)) / ant)) : 0; return a + backOut(clamp((t - t0) / dur), 1.6); }
const HP_REST = { view: 'front', palm: false, curl: [0.25, 0.3, 0.35, 0.4], spread: 0.05, thumbOut: 0.25 };
const HP_MOUTH = { view: 'front', palm: false, curl: [0.12, 0.12, 0.15, 0.2], spread: 0, thumbOut: 0.15 };
const HP_CHEST = { view: 'front', palm: false, curl: [0.1, 0.1, 0.13, 0.16], spread: 0.0, thumbOut: 0.15 };
const HP_POINT = { view: 'side', curl: [0, 0.85, 0.9, 0.95], thumbCurl: 0.15, thumbOut: 0.1 };
const HP_GRIP = { view: 'front', palm: false, curl: [0.55, 0.6, 0.62, 0.66], spread: 0.05, thumbOut: 0.2, thumbCurl: 0.5 };
const HP_STOP = { view: 'front', palm: true, curl: [0.05, 0.08, 0.12, 0.18], spread: 0.4, thumbOut: 0.55, thumbCurl: 0.1 };
// a gaze shift as people make it: the eyes jump first (a ~60 ms saccade; a large one carries a blink), the head
// follows after a short lag, and while it turns the eyes counter-rotate so the gaze holds the new target
function egGaze(t, t0, g0, g1, h0, h1, dur = 0.45, lag = 0.07) {
    const e = smooth(clamp((t - t0) / 0.06)), hk = easeInOut(clamp((t - t0 - lag) / dur), 2);
    const yaw = lerp(h0, h1, hk), lookX = lerp(g0, g1, e) - (yaw - h0) * 1.4;
    const bl = Math.abs(g1 - g0) > 0.5 ? Math.max(0, 1 - Math.abs((t - t0 - 0.07) / 0.07)) : 0;
    return { lookX, yaw, hk, e, blink: bl };
}
// an arm raised joint by joint (overlapping action): the shoulder leads, the elbow follows, the wrist trails and the
// fingers open last; a = angles from hanging (fk), k = 0..1 per joint with its own delay; returns the arm pose
function egArmChain(t, t0, from, to, o = {}) {
    const d = o.dur ?? 0.24, k1 = clamp(act(t, t0, d, o.ant ?? 0.1)), k2 = clamp(act(t, t0 + (o.d2 ?? 0.05), d * 1.05, 0.06)), k3 = clamp(act(t, t0 + (o.d3 ?? 0.11), d * 1.1, 0.05)), k4 = easeOut(clamp((t - t0 - (o.d4 ?? 0.15)) / (d * 1.1)), 2);
    const ov = (k, a, b) => a + (b - a) * k;   // act() overshoots a little past 1 and settles: real follow-through
    const kk1 = act(t, t0, d, o.ant ?? 0.1), kk2 = act(t, t0 + (o.d2 ?? 0.05), d * 1.05, 0.06), kk3 = act(t, t0 + (o.d3 ?? 0.11), d * 1.1, 0.05);
    const a1 = ov(kk1, from.a1, to.a1), a2 = ov(kk2, from.a2, to.a2), w = ov(kk3, from.w ?? 0, to.w ?? 0);
    // foreshortening: an upper arm swinging toward the camera shortens on screen (l1), so the hand stays in frame
    const l1 = lerp(from.l1 ?? 1, to.l1 ?? 1, clamp(kk1)), l2 = lerp(from.l2 ?? 1, to.l2 ?? 1, clamp(kk2));
    const hA = from.hp, hB = to.hp;
    const hp = Object.assign({}, k4 < 0.5 ? hA : hB, { curl: hA.curl.map((v, i) => lerp(v, hB.curl[i], k4)), spread: lerp(hA.spread || 0, hB.spread || 0, k4), thumbOut: lerp(hA.thumbOut ?? 0.3, hB.thumbOut ?? 0.3, k4), thumbCurl: lerp(hA.thumbCurl ?? 0.25, hB.thumbCurl ?? 0.25, k4) });
    // pronation: the hand turns from back-to-camera through edge-on to palm-out as the forearm rises
    if (o.flip) { const ph = a2 / Math.PI; hp.view = ph < 0.4 ? 'front' : ph < 0.72 ? 'side' : 'front'; hp.palm = ph >= 0.72; if (hp.view === 'side') hp.thumb = 1; }
    const sd = o.sd ?? 1, fang = Math.atan2(Math.cos(a2), sd * Math.sin(a2));
    return { pose: { fk: { a1, a2, l1, l2 }, front: true, hp, ang: fang + sd * w }, k1, k2, k3, k4 };
}
// light rigs
const LT_SUN = { x: -0.55, key: '#ffc888', amb: '#1c1030', rim: '#ffd890', rimK: 0.95, k: 1 };
const LT_RED = { x: -0.6, key: '#ffb07a', amb: '#2a0c18', rim: '#ff8a5a', rimK: 1, k: 0.95 };
// soft sun flare: a hot bloom, a few hexagonal ghosts along the axis through the frame centre
function egFlare(ctx, x, y, a) {
    if (a <= 0.01) return;
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    glow(ctx, x, y, 520, '#ffb868', 0.35 * a, 'lighter');
    const dx = W / 2 - x, dy = H * 0.45 - y;
    for (const [u, r_, c, al] of [[0.5, 40, '#ffd890', 0.08], [0.9, 90, '#ff9a6a', 0.06], [1.3, 26, '#a0c0ff', 0.07], [1.6, 140, '#ffb070', 0.04]]) {
        ctx.fillStyle = rg(ctx, x + dx * u, y + dy * u, 0, r_, [[0, col(c, al * a)], [0.7, col(c, al * a * 0.6)], [1, col(c, 0)]]); ctx.beginPath(); ctx.arc(x + dx * u, y + dy * u, r_, 0, TAU); ctx.fill(); }
    ctx.restore();
}
// a school of small Nile fish under the surface: milling, then darting away from a point on a cue
function egFishSchool(ctx, t, o) {
    const r = rngFrom(o.seed || 3); ctx.save();
    for (let i = 0; i < o.n; i++) {
        const x0 = o.x + (r() - 0.5) * o.w, y0 = o.y + (r() - 0.5) * o.h, sz = (0.6 + r() * 0.5) * o.s, ph = r() * TAU, sp = 0.6 + r() * 0.8;
        let x = x0 + Math.sin(t * sp + ph) * 22 * o.s, y = y0 + Math.cos(t * sp * 0.7 + ph) * 8 * o.s, ang = Math.cos(t * sp + ph) > 0 ? 0 : Math.PI;
        const u = t - o.t0 - r() * 0.08;
        if (u > 0) { const ax = x0 - o.fx, ay = y0 - o.fy, d = Math.hypot(ax, ay) || 1, run = (1 - Math.exp(-u / 0.25)) * (380 + r() * 260) * o.s; x += ax / d * run; y += ay / d * run * 0.6; ang = Math.atan2(ay * 0.6, ax); }
        const al = (o.a ?? 0.6) * (u > 0 ? clamp(1 - u / 0.9) : 1);
        if (al <= 0.01) continue;
        ctx.save(); ctx.translate(x, y); ctx.rotate(ang); ctx.scale(sz, sz * 0.8); ctx.globalAlpha = al;
        const wig = Math.sin(t * (u > 0 ? 30 : 9) + ph) * 0.25;
        ctx.fillStyle = lg(ctx, 0, -14, 0, 14, [[0, '#2a4a48'], [0.5, '#7a9a90'], [1, '#c8d8c8']]);
        ctx.beginPath(); ctx.moveTo(40, 0); ctx.bezierCurveTo(30, -15, -10, -16, -30, -4); ctx.lineTo(-30, 4); ctx.bezierCurveTo(-10, 16, 30, 15, 40, 0); ctx.fill();
        ctx.beginPath(); ctx.moveTo(-28, 0); ctx.lineTo(-50, -12 + wig * 20); ctx.lineTo(-46, 0); ctx.lineTo(-50, 12 + wig * 20); ctx.closePath(); ctx.fill();
        ctx.fillStyle = col('#0a1a18', 0.6); ctx.beginPath(); ctx.arc(28, -3, 2.6, 0, TAU); ctx.fill();
        ctx.restore();
    }
    ctx.restore();
}
// the palace terrace seen behind Pharaoh: a parapet of painted stone and two papyrus columns at frame edges (world layer)
function egTerraceBack(ctx, t, y) { egTerrace(ctx, t, { y }); }
// ---------------------------------------------------------------- S1 · Pharaoh (0 → 1.791)
// rack: 0 = his face sharp, the world soft; 1 = he is a soft foreground at the right edge, the river sharp
function s1Rack(t) { return easeInOut(clamp((t - 0.56) / 0.86), 2.2); }
shot(0, 1.7910, (ctx, u, t) => {
    const k = s1Rack(t), push = easeOut(clamp(t / 0.56), 2);
    const cam = egCam({ x: 330 - 46 * k, z: -120 + 26 * k + 8 * push, h: 96 - 6 * k, f: 1120, hy: 650 + 20 * k, px: -40 * k });
    egLayer(ctx, 'egS1w', lerp(9, 0.0, k), c2 => {
        egWorld(c2, cam, t, Object.assign({ front: egFrontS1, zNear: cam.z + 150 }, EGO));
        egBirds(c2, t, -160 + 40 * u, 430, 7, { vx: 95, s: 1.1, c: '#22162a' });
        egTerrace(c2, t, { y: 1450 + 40 * k });
    });
    godRays(ctx, EGO.sunX - 40 * k, 650 + 20 * k - EGO.sunH, 14, 1500, t, '#ffd8a0', 0.10 + 0.06 * k, Math.PI * 0.9, Math.PI * 0.55, 5);
    egDust(ctx, t, 11, 60, 0, 200, W, 1300, '#ffe2a8', 0.4);
    // Pharaoh: a living 3/4 close-up. Breath, blinks and saccades from egLife; on 0.448 the eyes go to the river, the
    // head follows (0.56–1.1), the chin settles: a ruler surveying what is his
    const L = egLife(t, 7, { rate: 0.32, gazeAmt: 0.05 });
    L.blink = 0;   // only the blink that rides the gaze shift (below)
    // on 0.448 the eyes jump to the river first (a saccade, with the blink that comes with a large gaze shift), the
    // head and chin follow; while the head turns the eyes counter-rotate so the gaze stays locked on the river
    const G = egGaze(t, 0.448, 0.32, -0.62, -0.42, -0.5, 0.55, 0.08), turn = G.hk;
    const ex = egLive(Object.assign({}, EG_EX.regal, { yaw: G.yaw, lookX: G.lookX, lookY: lerp(-0.04, 0.2, G.e) - 0.04 * turn, pitch: lerp(-0.1, 0.03, turn), smile: 0.14 + 0.06 * turn, asym: 0.35, blink: G.blink, squint: 0.14 + 0.1 * turn }), L, 0.7);
    const px = lerp(560, 930, k) + 10 * push, py = lerp(1190, 1260, k) - 8 * push, sc = lerp(1.38, 1.62, k) + 0.04 * push;
    egLayer(ctx, 'egS1p', lerp(0, 5.5, k), c2 => {
        egHalf(c2, px, py, sc, EG_PERS.pharaoh, { by: lerp(-0.42, -0.48, turn), breath: L.breath, sL: 0.05, sR: 0.02, head: { ex, dx: -18 } }, LT_SUN, t);
    });
    egFlare(ctx, EGO.sunX - 40 * k, 650 + 20 * k - EGO.sunH, 0.6 * k);
}, { post: { grade: 'rgba(40,50,110,0.14)' } });
// ---------------------------------------------------------------- S2 · the water (1.791 → 2.687)
const S2X = egRiverX(0) - 60;
shot(1.7910, 2.6866, (ctx, u, t) => {
    const p = u / 0.8956, drift = easeInOut(p, 1.5);
    const cam = egCam({ x: S2X + 0.25 * drift, z: -0.4 + 0.6 * drift, h: 2.0 - 0.15 * drift, f: 1000, hy: 380 });
    const blooms = [[S2X - 0.5, 4.4, 2.015, 1.7], [S2X - 1.9, 6.2, 2.2386, 1.9], [S2X + 1.6, 5.4, 2.3545, 2.0], [S2X + 0.6, 8.5, 2.10, 2.4]];
    egWorld(ctx, cam, t, Object.assign({}, EGO, { bed: 1, chop: 0.8, pigScale: 14, blooms, front: tt => 34 - (tt - 1.791) * 26, frontW: 10, tendril: 8, plume: 30 }));
    // fish under the surface, scattering from the first bloom
    const fb = egP(cam, S2X - 0.5, 0, 4.4);
    egFishSchool(ctx, t, { seed: 9, n: 9, x: 560, y: 1150, w: 760, h: 380, s: 1.4, t0: 2.03, fx: fb[0], fy: fb[1], a: 0.55 });
    egFishSchool(ctx, t, { seed: 19, n: 7, x: 420, y: 760, w: 600, h: 160, s: 0.7, t0: 2.25, fx: fb[0], fy: fb[1] - 100, a: 0.45 });
    // a dead fish surfaces belly-up in the red (Exodus 7:21) at the end of the shot
    const up = easeOut(clamp((t - 2.40) / 0.25), 2);
    if (up > 0) { ctx.save(); ctx.globalAlpha = up; egDeadFish(ctx, 300, 1360 - 20 * up, 0.9, 0.25, t, 3); ctx.restore(); }
    egRings(ctx, 300, 1360, t, 2.42, 3, 0.7);
    egLotusPads(ctx, t, 71);
    egDust(ctx, t, 13, 26, 0, 0, W, 900, '#fff0c0', 0.3);
}, { post: { grade: 'rgba(30,60,100,0.12)' } });
// ---------------------------------------------------------------- S3 · Nefret gasps (2.687 → 3.582)
shot(2.6866, 3.5821, (ctx, u, t) => {
    const cam = egCam({ x: egRiverX(0) - EG_RW / 2 + 40, z: -30, h: 2.4, f: 900, hy: 880, px: 260 });
    egWorldBlur(ctx, cam, t, Object.assign({}, EGO, { front: () => -3000, zNear: cam.z + 8, sunX: 240, sunH: 300 }), 6);
    const hit = act(t, 2.6866, 0.22, 0.0), hit2 = act(t, 2.9104, 0.3, 0.08), L = egLife(t, 111, { rate: 0.9 });
    const mouth = easeOut(clamp((t - 2.70) / 0.2), 2), chest = easeOut(clamp((t - 2.93) / 0.24), 2);
    const ex = egLive(Object.assign({}, exMix(EG_EX.concern, EG_EX.gasp, clamp(hit)), { yaw: -0.2 + 0.05 * hit, lookX: -0.5, lookY: 0.32, pitch: -0.1 * hit + 0.04 * hit2, roll: 0.05 * hit }), L, 0.5);
    ex.jaw = (ex.jaw || 0) * (1 - 0.7 * mouth);
    const restL = { elbow: [-190, 590], hand: [-200, 1060], front: true, hp: HP_REST }, restR = { elbow: [200, 590], hand: [210, 1060], front: true, hp: HP_REST };
    const toMouth = { elbow: [-245, 360], hand: [-205, -95], front: true, handS: 0.9, hp: HP_MOUTH, ang: -0.18 };
    const toChest = { elbow: [300, 600], hand: [90, 250], front: true, hp: { view: 'side', thumb: 1, curl: [0.62, 0.68, 0.72, 0.76], thumbCurl: 0.5 }, ang: -Math.PI / 2 - 0.55 };
    const x = 560 - 16 * hit + 10 * hit2, y = 1240 - 26 * hit - 10 * hit2 + Math.sin(t * 11) * 1.5 * hit;
    egHalf(ctx, x, y, 1.02, EG_PERS.nefret, { by: -0.2, breath: 0.5 + 0.4 * Math.sin(t * 9) * hit, sL: 0.25 * hit, sR: 0.2 * hit, lean: -0.035 * hit, head: { ex, dx: -6 },
        L: armMix(restL, toMouth, mouth), R: armMix(restR, toChest, chest) }, Object.assign({}, LT_SUN, { x: -0.4 }), t);
    egRedGlow(ctx, 600, 1900, 1100, 0.5);
    egDust(ctx, t, 17, 24, 0, 0, W, 1100, '#ffd8a0', 0.28);
}, { post: { grade: 'rgba(60,30,60,0.16)' } });
// ---------------------------------------------------------------- S4 · THE DROP: the aerial (3.582 → 5.373), the title enters
// V3: a whole bar from above. The tide front starts mid-frame and sweeps toward and under the camera over 1.75 s, so
// the braided transition (blue veins in the red, red threads in the blue) crosses the whole river on screen.
function egFrontS4(t) { return 1900 - 3300 * easeInOut(clamp((t - 3.52) / 1.75), 1.3); }
shot(3.5821, 5.3731, (ctx, u, t) => {
    const p = u / 1.791, e = easeOut(p, 1.4);
    const cam = egCam({ x: 70 - 50 * e, z: -1020 + 260 * e, h: 560 - 110 * e, f: 1300, hy: 470 + 44 * e });
    egWorld(ctx, cam, t, Object.assign({ front: egFrontS4, ominous: 0.12 * e, frontW: 300, tendril: 240, plume: 900 }, EGO));
    egBirds(ctx, t, -300 + 80 * u, 760, 9, { vx: 130, s: 1.3, c: '#1c1224', seed: 5 });
    egBirds(ctx, t, 700 - 60 * u, 980, 5, { vx: -90, s: 1.0, c: '#1c1224', seed: 8 });
    godRays(ctx, EGO.sunX, 470 + 44 * e - EGO.sunH, 12, 1700, t, '#ffd8a0', 0.08, Math.PI * 0.9, Math.PI * 0.55, 9);
    egDust(ctx, t, 19, 36, 0, 400, W, 1200, '#ffe0a0', 0.28);
}, { post: { grade: 'rgba(40,40,110,0.16)' } });
// ---------------------------------------------------------------- S5 · the quay market (5.373 → 7.164), under the title
// V3: a real crowd: seven people at four depths, unevenly spaced, each with a body, a reaction and a moment of their
// own. The man nearest the water sees it first and recoils with his hands up; the ripple runs away from the river
// (eyes first, then heads, then bodies); an old man shades his eyes; a woman steadies the basket on her head; an old
// woman's hand goes to her heart; a mother pulls her daughter against her side and the girl hides her face; the man
// in front points on the clap (5.821) and then puts his hand to his head (6.716).
const S5Z = 60;
const S5P = {
    oldMan: egCitizen(52, { old: true, female: false, hair: 'shaved', grey: 0.7 }), basket: egCitizen(58, { female: true, collar: false }),
    youth: egCitizen(61, { female: false, old: false }), oldWoman: egCitizen(66, { female: true, old: true }),
    girl: egCitizen(70, { female: true, child: true }), mother: egCitizen(74, { female: true, old: false }), front: egCitizen(3),
};
function egBasket(ctx, x, y, s, rot) {   // a woven basket of loaves and figs (body-local units)
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
    ctx.fillStyle = lg(ctx, -190, 0, 190, 0, [[0, '#7a5426'], [0.5, '#c89a52'], [1, '#6a4420']]); ctx.beginPath(); ctx.moveTo(-200, -40); ctx.lineTo(200, -40); ctx.lineTo(160, 60); ctx.lineTo(-160, 60); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = col('#3a2410', 0.5); ctx.lineWidth = 4; for (let k = -6; k <= 6; k++) { ctx.beginPath(); ctx.moveTo(k * 30, -40); ctx.lineTo(k * 25, 60); ctx.stroke(); }
    for (let k = 0; k < 3; k++) { ctx.beginPath(); ctx.moveTo(-196 + k * 12, -10 + k * 30); ctx.lineTo(196 - k * 12, -10 + k * 30); ctx.stroke(); }
    for (const [bx, by, r, c] of [[-110, -60, 60, '#d8a050'], [-20, -78, 66, '#c88a3e'], [80, -62, 58, '#d8a050'], [140, -50, 30, '#5a2a4a'], [-160, -48, 28, '#5a2a4a'], [30, -40, 34, '#6a3a52']]) { ctx.fillStyle = rg(ctx, bx - r * 0.3, by - r * 0.4, 2, r * 1.1, [[0, tint(c, 0.3, '#fff0d0')], [1, shade(c, 0.35)]]); ellipse(ctx, bx, by, r, r * 0.7); ctx.fill(); }
    ctx.strokeStyle = col(EG_INK, 0.6); ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(-200, -40); ctx.lineTo(200, -40); ctx.lineTo(160, 60); ctx.lineTo(-160, 60); ctx.closePath(); ctx.stroke();
    ctx.restore();
}
function egStaff(ctx, x0, y0, x1, y1, w = 22) { ctx.save(); ctx.lineCap = 'round'; ctx.strokeStyle = '#2a1a0e'; ctx.lineWidth = w + 6; ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1); ctx.stroke(); ctx.strokeStyle = lg(ctx, x0 - w, y0, x0 + w, y0, [[0, '#5a3a1e'], [0.5, '#9a6a3a'], [1, '#4a2e16']]); ctx.lineWidth = w; ctx.stroke(); ctx.restore(); }
shot(5.3731, 7.1642, (ctx, u, t) => {
    const p = u / 1.791;
    const cam = egCam({ x: egRiverX(S5Z) - EG_RW / 2 - 3.5 + 0.8 * p, z: S5Z - 6 + 1.6 * p, h: 1.7, f: 1000, hy: 800, px: -170 });
    egLayer(ctx, 'egS5w', 1.4, c2 => {
        egWorld(c2, cam, t, Object.assign({}, EGO, { front: () => -3000, zNear: cam.z + 4, ominous: 0.14, sunX: 220, sunH: 330 }));
        for (const [dx, Z, fr, sd] of [[6, 14, 0.2, 7], [14, 24, -0.25, 8], [4, 9, 2.9, 9], [24, 40, 0.4, 10], [10, 30, 1.4, 12]]) { const q = egP(cam, egRiverX(Z) - EG_RW / 2 + dx, 0, Z + t * 0.4); if (q) egDeadFish(c2, q[0], q[1], q[2] * 0.0022, fr, t, sd); }
    });
    const R0 = { elbow: [200, 590], hand: [210, 1060], front: true, hp: HP_REST }, L0 = { elbow: [-200, 590], hand: [-210, 1060], front: true, hp: HP_REST };
    const ripple = (t0) => easeOut(clamp((t - t0) / 0.26), 2.2);
    const person = (P, x, s, eyeY, seed, t0, by0, by1, exBase, arms, extra = {}) => {
        const L = egLife(t, seed, { rate: 0.7 }), k = ripple(t0), G = egGaze(t, t0 - 0.05, -0.3, 0.7, -0.32, 0.38, 0.32, 0.05);
        const ex = egLive(Object.assign({}, exMix({ smile: 0.25, open: 0.95, browUp: 0.1 }, exBase, k), { yaw: G.yaw, lookX: G.lookX, lookY: 0.1, pitch: (extra.pitch || 0) * k, roll: (extra.roll || 0) * k }, extra.ex ? extra.ex(k) : {}), L, 0.5);
        if (G.blink) ex.blink = Math.max(ex.blink || 0, G.blink);
        const fw = P.child ? 250 : P.female ? 306 : 298, ny = eyeY + fw * s + 5 * Math.sin(t * 1.3 + seed) * s - (extra.rise || 14) * k * s;
        return egHalf(ctx, x + (extra.dx || 0) * k, ny, s, P, Object.assign({ by: lerp(by0, by1, k), breath: L.breath + 0.3 * k, sL: (extra.sL ?? 0.12) * k, sR: (extra.sR ?? 0.12) * k, lean: (extra.lean || 0) * k, head: { ex } }, arms(k)), LT_SUN, t, extra.o || {});
    };
    // far: the old man shading his eyes, a staff in the other hand (blurred a little: depth)
    egLayer(ctx, 'egS5far', 1.1, c2 => {
        const save = ctx; ctx = c2;
        person(S5P.oldMan, 770, 0.24, 806, 81, 5.50, 0.2, 0.55, EG_EX.concern, k => ({
            R: armMix({ elbow: [300, 600], hand: [330, 1050], front: true, hp: HP_REST }, { hand: [70, -430], bend: 1, front: true, hp: { view: 'front', palm: false, curl: [0.08, 0.08, 0.1, 0.12], spread: 0, thumbOut: 0.12 }, ang: Math.PI - 0.15, elbow: [560, -330] }, easeOut(clamp((t - 5.62) / 0.3), 2)),
            L: { elbow: [-300, 560], hand: [-330, 820], front: true, hp: HP_GRIP, ang: Math.PI / 2 } }),
            { ex: k => ({ squint: 0.45 * k }), o: { after: (c3, M) => egStaff(c3, -330, 400, -360, 2600, 30) } });
        person(S5P.basket, 385, 0.27, 798, 82, 5.62, -0.1, 0.42, EG_EX.fear, k => ({
            L: { elbow: [-470, -40], hand: [-230, -560], front: true, hp: { view: 'side', thumb: -1, curl: [0.3, 0.35, 0.4, 0.45], thumbCurl: 0.3 }, ang: -Math.PI / 2 - 0.4 } }),
            { o: { after: (c3, M) => egBasket(c3, M.hp(0, 0)[0] - 40, -620 - 10 * Math.sin(t * 9) * ripple(5.62), 1.15, -0.08 * ripple(5.62)) } });
        ctx = save;
    });
    // mid: the old woman (hand to her heart), the youth by the water who sees it first and recoils, hands up
    person(S5P.oldWoman, 605, 0.36, 812, 83, 5.56, 0.0, 0.36, EG_EX.gasp, k => ({
        R: armMix(R0, { elbow: [300, 580], hand: [50, 290], front: true, hp: HP_CHEST, ang: -Math.PI / 2 - 0.35 }, easeOut(clamp((t - 5.95) / 0.3), 2)) }), { pitch: -0.05 });
    { const rc = clamp(act(t, 5.42, 0.24, 0.08));
      person(S5P.youth, 930, 0.4, 796, 84, 5.40, 0.3, 0.55, EG_EX.kidStart, k => ({
        L: armMix({ fk: { a1: 0.05, a2: 0.1 }, front: true, hp: HP_REST }, { fk: { a1: 0.75, a2: Math.PI - 0.35 }, front: true, hp: Object.assign({}, HP_STOP, { spread: 0.3 }), ang: -Math.PI / 2 - 0.15 }, rc),
        R: armMix({ fk: { a1: 0.05, a2: 0.1 }, front: true, hp: HP_REST }, { fk: { a1: 0.6, a2: Math.PI - 0.25 }, front: true, hp: Object.assign({}, HP_STOP, { spread: 0.35 }), ang: -Math.PI / 2 + 0.2 }, rc) }),
        { dx: -60, lean: -0.08, rise: 22, sL: 0.3, sR: 0.3 }); }
    // the mother and her daughter: the girl at her side, half behind her; the mother's hand pulls her in (5.75), the
    // girl turns her face into her mother's side (6.15)
    { const pullIn = easeInOut(clamp((t - 5.74) / 0.35), 2), hide = easeInOut(clamp((t - 6.12) / 0.35), 2);
      const Lg = egLife(t, 85, { rate: 0.9 }), exG = egLive(Object.assign({}, exMix(EG_EX.kidStart, EG_EX.kidCling, hide), { browIn: 0.4, yaw: lerp(0.35, -0.45, hide), lookX: lerp(0.6, -0.4, hide), lookY: 0.1, pitch: 0.06 * hide }), Lg, 0.5);
      egHalf(ctx, 214 + 22 * pullIn, 1176 - 8 * pullIn, 0.36, S5P.girl, { by: lerp(0.35, -0.2, hide), breath: Lg.breath, lean: 0.04 * pullIn, head: { ex: exG } }, LT_SUN, t);
      person(S5P.mother, 312, 0.47, 808, 86, 5.66, 0.1, 0.4, EG_EX.fear, k => ({
        L: armMix({ elbow: [-220, 600], hand: [-240, 1060], front: true, hp: HP_REST }, { hand: [-200, 820], bend: -1, front: true, hp: { view: 'front', palm: false, curl: [0.3, 0.35, 0.4, 0.45], spread: 0.08, thumbOut: 0.35 }, ang: Math.PI * 0.62, elbow: [-430, 560] }, pullIn) }),
        { lean: -0.03 }); }
    // the man in front: points at the river on the clap (5.821), then his free hand goes to his head (6.716)
    { const pt = clamp(act(t, 5.8209, 0.22, 0.1)), hd = clamp(act(t, 6.7164, 0.26, 0.1));
      person(S5P.front, 128, 0.64, 794, 87, 5.48, 0.2, 0.42, EG_EX.gasp, k => ({
        R: armMix({ elbow: [250, 640], hand: [265, 1130], front: true, hp: HP_REST }, { elbow: [520, 360], hand: [880, 130], front: true, hp: HP_POINT, ang: -0.32 }, pt),
        L: armMix({ elbow: [-250, 640], hand: [-265, 1130], front: true, hp: HP_REST }, { elbow: [-470, -130], hand: [-120, -520], front: true, hp: { view: 'front', palm: false, curl: [0.2, 0.22, 0.26, 0.3], spread: 0.1, thumbOut: 0.25 }, ang: 0.15 }, hd) }),
        { ex: k => hd > 0 ? { browUp: 0.9, browIn: 0.6, jaw: 0.12 + 0.06 * hd } : {}, pitch: -0.04 }); }
    // a soft foreground: the stall's striped awning pole at the right edge
    egLayer(ctx, 'egS5fg', 7, c2 => { egStaff(c2, 1040, -40, 1060, 1960, 60); c2.fillStyle = lg(c2, 0, 0, 0, 240, [[0, '#a8342a'], [0.5, '#e8d8b8'], [1, '#a8342a']]); c2.beginPath(); c2.moveTo(780, -20); c2.lineTo(1100, -20); c2.lineTo(1100, 150); c2.quadraticCurveTo(940, 200, 780, 120); c2.closePath(); c2.fill(); });
    egRedGlow(ctx, 1080, 1300, 900, 0.45);
    egDust(ctx, t, 29, 30, 0, 300, W, 1200, '#ffe0a0', 0.3);
}, { post: { grade: 'rgba(50,40,90,0.16)' } });
// ---------------------------------------------------------------- S6 · Meryt and Kha (7.164 → 9.403)
// V3 rig: a hold from behind. Kha stands in front of his mother; her upper arms run down behind his shoulders (drawn
// before him), and only her forearms cross in front of him: the right one across his chest, the hand cupping his far
// shoulder; the left one around his waist, the hand flat on his belly. Both arms are solved by IK onto points ON his
// body, so as she pulls him back her hand stays where it grabbed him and his body travels with it. His two hands
// close on her forearm (IK onto points along it). pull: 0 = he leans out over the edge, 1 = held against her.
function egMotherChild(ctx, x, y, s, t, pull, cling, Lt, o = {}) {
    const LM = egLife(t, 31, { rate: 0.75, gazeAmt: 0.06 }), LK = egLife(t, 41, { rate: 0.8, gazeAmt: 0.08 });
    const reach = o.reach ?? 1;   // 0 = her hands still at her sides, 1 = her right hand on him
    const KO = [lerp(-470, -120, pull), lerp(560, 470, pull)], ks = 0.92, toK = q => [(q[0] - KO[0]) / ks, (q[1] - KO[1]) / ks], fromK = q => [KO[0] + q[0] * ks, KO[1] + q[1] * ks];
    const exM = egLive(Object.assign({}, exMix(EG_EX.concern, EG_EX.fear, clamp(pull * 1.3)), { browIn: 0.7, browUp: 0.55, jaw: 0.08 + 0.05 * pull, frown: 0.5, open: 1.06, yaw: lerp(-0.36, -0.22, pull) + (o.myaw || 0), lookX: (o.mlook ?? -0.45), lookY: o.mlookY ?? 0.08, pitch: o.mpitch || 0, roll: o.mroll || 0 }), LM, 0.6);
    if (o.mblink != null) exM.blink = o.mblink;
    const exK0 = { browUp: 0.35, open: 1.0, yaw: -0.4, lookX: -0.55, lookY: 0.45, pitch: 0.12 };
    const exK1 = Object.assign({}, EG_EX.kidStart, { browIn: 0.35, yaw: -0.15, lookX: 0.3, lookY: -0.1 });
    const exK2 = Object.assign({}, EG_EX.kidCling, { browIn: 0.35, browUp: 0.45, frown: 0.45, yaw: 0.42, lookX: 0.4, lookY: -0.15, pitch: 0.1, squint: 0.45 });
    const startle = clamp(pull * 1.4);
    const exK = egLive(exMix(exMix(exK0, exK1, startle), exK2, cling), LK, 0.6);
    // Meryt's arms: targets on Kha's body (his local frame) → her frame; IK keeps her bones their real length
    const chestK = fromK([-150, 262]), bellyK = fromK([20, 560]);
    const Rrest = [230, 1060], Lrest = [-250, 1060];
    const rHand = [lerp(Rrest[0], chestK[0], reach), lerp(Rrest[1], chestK[1], reach)];
    const wrap = clamp((pull - 0.25) / 0.75), lHand = [lerp(Lrest[0], bellyK[0], wrap), lerp(Lrest[1], bellyK[1], wrap)];
    const RA = { hand: rHand, front: true, hp: { view: 'front', palm: false, thumb: 1, curl: [lerp(0.3, 0.5, reach), lerp(0.35, 0.55, reach), lerp(0.4, 0.6, reach), lerp(0.45, 0.62, reach)], spread: 0.06, thumbOut: 0.35, thumbCurl: 0.3 }, ang: lerp(Math.PI / 2, Math.PI * 0.9, reach) };
    const LA = { hand: lHand, front: true, hp: { view: 'front', palm: false, thumb: -1, curl: [0.18, 0.2, 0.24, 0.28], spread: 0.04, thumbOut: 0.3 }, ang: lerp(Math.PI / 2, 0.15, wrap) };
    // Kha: his hands close on her right forearm (from 0.35 of the pull on)
    const kGrip = clamp((pull - 0.35) / 0.4);
    const kPose = M => {
        const el = M.arms.R.el, wr = M.arms.R.wr, a1 = toK([lerp(el[0], wr[0], 0.3), lerp(el[1], wr[1], 0.3)]), a2 = toK([lerp(el[0], wr[0], 0.72), lerp(el[1], wr[1], 0.72)]);
        const fa = Math.atan2(wr[1] - el[1], wr[0] - el[0]);
        const restR = [200, 880], restL = [-260, 760];
        const hR = [lerp(restR[0], a1[0] + 8, kGrip), lerp(restR[1], a1[1] - 46, kGrip)], hL = [lerp(restL[0], a2[0] - 8, kGrip), lerp(restL[1], a2[1] - 46, kGrip)];
        const grip = (th) => ({ view: 'front', palm: false, thumb: th, curl: [lerp(0.2, 0.66, kGrip), lerp(0.22, 0.7, kGrip), lerp(0.25, 0.72, kGrip), lerp(0.3, 0.76, kGrip)], spread: 0.04, thumbOut: 0.2, thumbCurl: 0.5 });
        return { by: lerp(-0.4, -0.25, pull), breath: LK.breath + 0.3 * startle, sR: 0.3 * pull, sL: 0.25 * pull, lean: lerp(-0.14, 0.02, pull), head: { ex: exK },
            R: { hand: hR, bend: -1, front: true, handS: lerp(0.95, 0.78, kGrip), hp: grip(-1), ang: fa + Math.PI / 2 + 0.1 }, L: { hand: hL, bend: 1, front: true, handS: lerp(0.95, 0.78, kGrip), hp: grip(1), ang: fa + Math.PI / 2 - 0.1 } };
    };
    egHalf(ctx, x, y, s, EG_PERS.meryt, { by: lerp(-0.3, -0.2, pull), breath: LM.breath + 0.3 * pull, sL: 0.2 * wrap, sR: 0.15 + 0.2 * pull, lean: lerp(-0.1, -0.04, pull) + (o.mlean || 0), head: { ex: exM, dx: -10 }, L: LA, R: RA }, Lt, t,
        { noFrontArms: true, frontSeq: (c2, M, drawFront) => {
            drawFront('upper');                                                                 // her upper arms: behind him
            const kp = kPose(M);
            egHalf(c2, KO[0], KO[1], ks, EG_PERS.kha, kp, Lt, t, { noFrontArms: true });       // Kha
            drawFront('lower');                                                                 // her forearms and hands across him
            egHalf(c2, KO[0], KO[1], ks, EG_PERS.kha, kp, Lt, t, { armsOnly: true });          // his hands on her forearm
        } });
}
const S6Z = 30, S6X = egRiverX(S6Z) + EG_RW / 2 + 2.0;
shot(7.1642, 8.0597, (ctx, u, t) => {
    const p = u / 0.8955;
    const cam = egCam({ x: S6X - 0.3 * p, z: S6Z - 0.6 * p, h: 1.3, f: 950, hy: 820, px: 230 });
    egLayer(ctx, 'egS6w', 2.2, c2 => egWorld(c2, cam, t, Object.assign({}, EGO, { front: () => -3000, zNear: cam.z + 3, ominous: 0.18, sunX: 300, sunH: 300 })));
    for (const [dx, Z, fr, sd] of [[-3, 6, 0.25, 3], [-8, 12, -0.3, 4], [-5, 20, 2.8, 11]]) { const q = egP(cam, egRiverX(S6Z) + EG_RW / 2 + dx, 0, S6Z + Z + t * 0.3); if (q) egDeadFish(ctx, q[0], q[1], q[2] * 0.0022, fr, t, sd); }
    // her hand shoots out (7.40), grabs him, and on the clap (7.612) she pulls him back against her
    const reach = easeOut(clamp((t - 7.38) / 0.2), 2), pull = clamp(act(t, 7.6119, 0.28, 0.1));
    egMotherChild(ctx, 650 + 40 * (1 - pull), 840, 0.66, t, pull, 0, LT_SUN, { reach });
    egRedGlow(ctx, 900, 1900, 1000, 0.45);
}, { post: { grade: 'rgba(50,30,70,0.18)' } });
shot(8.0597, 9.4030, (ctx, u, t) => {
    const p = u / 1.3433;
    const cam = egCam({ x: egRiverX(20) + EG_RW / 2 + 0.5, z: 0, h: 1.5, f: 950, hy: 800, px: 380 });
    egLayer(ctx, 'egS6bw', 3.5, c2 => {
        egWorld(c2, cam, t, Object.assign({}, EGO, { front: () => -3000, zNear: cam.z + 6, ominous: 0.22, sunX: 320, sunH: 300 }));
        const up = t > 8.06 ? easeOut(clamp((t - 8.06) / 0.45), 2.2) : 0;
        egFisher(c2, 250, 990, 0.5, t, up);
        for (const [fx_, fy, fs, fr, sd] of [[420, 1060, 0.35, 0.2, 5], [130, 1120, 0.45, -0.3, 6]]) egDeadFish(c2, fx_, fy, fs, fr, t, sd);
    });
    // close on the two: he turns his face into her on the clap (8.508); she keeps her eyes on the river, then on the
    // bar (8.955) looks down at him, lowers her cheek toward his head and draws him in
    const cling = easeInOut(clamp((t - 8.46) / 0.32), 2), down = easeInOut(clamp((t - 8.93) / 0.34), 2), draw = act(t, 8.955, 0.3, 0.1);
    const Gm = egGaze(t, 8.92, -0.5, -0.1, -0.22, -0.3, 0.4, 0.06);
    egMotherChild(ctx, 590 + 6 * p, 650 - 8 * clamp(draw), 0.93, t, 1, cling, LT_SUN, { mlook: Gm.lookX, mlookY: lerp(0.08, 0.45, down), myaw: (Gm.yaw + 0.22) * 0.8, mpitch: 0.1 * down, mroll: -0.06 * down, mblink: Gm.blink, mlean: 0.025 * clamp(draw) });
    egRedGlow(ctx, 900, 1800, 900, 0.4);
    egDust(ctx, t, 31, 22, 0, 0, W, 1200, '#ffd8a0', 0.26);
}, { post: { grade: 'rgba(50,30,70,0.18)' } });
// ---------------------------------------------------------------- S7 · Pharaoh (9.403 → 12.537)
shot(9.4030, 10.7463, (ctx, u, t) => {
    const p = u / 1.3433;
    // a low angle across the terrace: he watches the river; on the clap (10.299) his eyes come to us first, then the
    // head follows, unmoved
    const cam = egCam({ x: 150, z: -150, h: 95, f: 1100, hy: 900, px: -120 });
    egWorldBlur(ctx, cam, t, Object.assign({ front: () => -3000, zNear: cam.z + 120, ominous: 0.35 }, EGO, { sunX: 200, sunH: 330 }), 3);
    egTerrace(ctx, t, { y: 1620 });
    const L = egLife(t, 7, { rate: 0.3, gazeAmt: 0.05 }); L.blink = 0;
    const G = egGaze(t, 10.26, -0.72, 0.02, -0.46, -0.08, 0.38, 0.06), turn = G.hk;
    const ex = egLive(Object.assign({}, exMix(EG_EX.regal, EG_EX.disdain, turn), { yaw: G.yaw, lookX: G.lookX, lookY: lerp(0.3, 0.02, G.e), pitch: lerp(0.06, -0.12, turn), blink: Math.max(G.blink, t > 9.6 && t < 9.75 ? 1 - Math.abs((t - 9.675) / 0.075) : 0) }), L, 0.5);
    egHalf(ctx, 700 - 12 * p, 1120 - 8 * p, 0.84, EG_PERS.pharaoh, { by: lerp(-0.5, -0.3, turn), breath: L.breath, sL: 0.05, sR: 0.05, head: { ex } }, LT_RED, t);
    egFgColumn(ctx, 40, 200, 40, 1950, t);
    egRedGlow(ctx, 400, 1920, 1200, 0.6);
    egDust(ctx, t, 23, 22, 0, 200, W, 1100, '#ffd0a0', 0.25);
}, { post: { grade: 'rgba(60,20,40,0.2)' } });
shot(10.7463, 12.5373, (ctx, u, t) => {
    const p = u / 1.791;
    const cam = egCam({ x: 300, z: -150, h: 96, f: 1100, hy: 700 });
    egWorldBlur(ctx, cam, t, Object.assign({ front: () => -3000, zNear: cam.z + 110, ominous: 0.45 + 0.2 * p }, EGO, { sunX: 640, sunH: 220 }), 4);
    // closer: the chin lifts on the cut (10.746, hook pass 2). On the clap (11.194) the refusal: the shoulder rises
    // and leads, the elbow lifts and the forearm swings up, the wrist trails and then sets, the fingers open last
    // (palm out). He holds it; on 11.70 his eyes leave us, his head follows and he turns away from the river.
    const L = egLife(t, 7, { rate: 0.3, gazeAmt: 0.04 }); L.blink = 0;
    const lift = easeOut(clamp((t - 10.75) / 0.26), 2);
    const C = egArmChain(t, 11.1940, { a1: 0.06, a2: 0.1, w: -0.15, hp: HP_REST }, { a1: 0.62, a2: Math.PI - 0.12, l1: 0.6, l2: 0.94, w: 0.2, hp: HP_STOP }, { dur: 0.24, flip: true, sd: 1 });
    const stop = C.k1, G = egGaze(t, 11.70, 0.3, -0.62, 0.18, -0.27, 0.42, 0.07), away = G.hk;
    C.pose.handS = lerp(1, 0.84, C.k3);
    const ex = egLive(Object.assign({}, exMix(EG_EX.disdain, EG_EX.hard, clamp(C.k2)), { yaw: G.yaw - 0.08 * stop, lookX: G.lookX + 0.1 * stop * (1 - G.e), lookY: -0.05 + 0.1 * away, pitch: -0.16 * lift + 0.05 * away + 0.04 * C.k1, roll: 0.03 * lift, blink: G.blink }), L, 0.4);
    egHalf(ctx, 372 - 24 * away + 6 * p, 1180 - 10 * lift, 0.94, EG_PERS.pharaoh, { breath: L.breath, sR: 0.32 * clamp(stop), sL: -0.04 * stop, lean: -0.012 * stop, head: { ex }, R: C.pose, by: lerp(0.2, 0.12, stop) - 0.55 * away }, LT_RED, t);
    egRedGlow(ctx, 640, 1920, 1200, 0.65);
    egDust(ctx, t, 37, 22, 0, 200, W, 1100, '#ffd0a0', 0.25);
}, { post: { grade: 'rgba(60,20,40,0.22)' } });
