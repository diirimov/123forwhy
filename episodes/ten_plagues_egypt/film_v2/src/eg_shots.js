// ============================================================================
// THE TEN PLAGUES OF EGYPT · OPENING V2 (preview, 0 → 10.746 s on the LOCKED track A). Told as the biblical account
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
    const o = Object.assign({}, k < 0.5 ? a : b, { elbow: L(a.elbow, b.elbow), hand: L(a.hand, b.hand) });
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
    const L = egLife(t, 7, { rate: 0.32 });
    const look = easeInOut(clamp((t - 0.448) / 0.28), 2), turn = easeInOut(clamp((t - 0.52) / 0.6), 2);
    if (t < 0.42) L.blink = 0;
    const ex = egLive(Object.assign({}, EG_EX.regal, { yaw: lerp(-0.42, -0.48, turn), lookX: lerp(0.3, -0.6, look) + 0.2 * turn, lookY: lerp(-0.04, 0.18, turn), pitch: lerp(-0.1, 0.02, turn), smile: 0.14 + 0.06 * turn, asym: 0.35 }), L, 0.7);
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
// ---------------------------------------------------------------- S4 · THE DROP: the aerial (3.582 → 4.925), the title
function egFrontS4(t) { return 700 - 2900 * easeOut(clamp((t - 3.45) / 1.35), 1.6); }
shot(3.5821, 4.9254, (ctx, u, t) => {
    const p = u / 1.3433, e = easeOut(p, 1.4);
    const cam = egCam({ x: 70 - 40 * e, z: -1020 + 190 * e, h: 560 - 80 * e, f: 1300, hy: 470 + 34 * e });
    egWorld(ctx, cam, t, Object.assign({ front: egFrontS4, ominous: 0.12 * e }, EGO));
    egBirds(ctx, t, -300 + 80 * u, 760, 9, { vx: 130, s: 1.3, c: '#1c1224', seed: 5 });
    godRays(ctx, EGO.sunX, 470 + 34 * e - EGO.sunH, 12, 1700, t, '#ffd8a0', 0.08, Math.PI * 0.9, Math.PI * 0.55, 9);
    egDust(ctx, t, 19, 36, 0, 400, W, 1200, '#ffe0a0', 0.28);
}, { post: { grade: 'rgba(40,40,110,0.16)' } });
// ---------------------------------------------------------------- S5 · the quay market (4.925 → 6.269)
const S5Z = 60, S5X = egRiverX(S5Z) - EG_RW / 2 - 11;
const S5C = [egCitizen(3), egCitizen(8, { female: true }), egCitizen(21, { female: true, old: true }), egCitizen(34), egCitizen(47, { female: true })];
shot(4.9254, 6.2687, (ctx, u, t) => {
    const p = u / 1.3433;
    // eye-level on the quay among the stalls, looking upstream: the people on the left, the red river on the right
    const cam = egCam({ x: egRiverX(S5Z) - EG_RW / 2 - 3.5 + 0.6 * p, z: S5Z - 6 + 1.4 * p, h: 1.7, f: 1000, hy: 800, px: -170 });
    egLayer(ctx, 'egS5w', 1.4, c2 => {
        egWorld(c2, cam, t, Object.assign({}, EGO, { front: () => -3000, zNear: cam.z + 4, ominous: 0.14, sunX: 220, sunH: 330 }));
        for (const [dx, Z, fr, sd] of [[6, 14, 0.2, 7], [14, 24, -0.25, 8], [4, 9, 2.9, 9], [24, 40, 0.4, 10]]) { const q = egP(cam, egRiverX(Z) - EG_RW / 2 + dx, 0, Z + t * 0.4); if (q) egDeadFish(c2, q[0], q[1], q[2] * 0.0022, fr, t, sd); }
    });
    // a ripple of head turns toward the river on the clap 4.925 (each 0.06 s later than the last), then each acts
    const turnAt = i => easeOut(clamp((t - (4.93 + i * 0.06)) / 0.24), 2.2);
    const cast = [   // [persona, x, eye-line offset, scale, body yaw (toward the river), life seed, reaction, order]
        [S5C[3], 360, 4, 0.3, 0.35, 61, EG_EX.concern, 4],
        [S5C[2], 610, 26, 0.36, 0.4, 63, EG_EX.concern, 3],
        [S5C[4], 60, 0, 0.42, 0.3, 62, EG_EX.fear, 2],
        [S5C[1], 470, 2, 0.5, 0.45, 65, EG_EX.fear, 1],
        [S5C[0], 190, -6, 0.64, 0.42, 64, EG_EX.gasp, 0],
    ];
    cast.forEach(([P, x, dy, s, by, sd, base, di]) => {
        const L = egLife(t, sd, { rate: 0.7 }), k = turnAt(di);
        const ex = egLive(Object.assign({}, exMix({ smile: 0.3, open: 0.95, browUp: 0.12 }, base, k), { yaw: lerp(-0.35, 0.42, k), lookX: lerp(-0.4, 0.65, k), lookY: 0.08, pitch: -0.05 * k }), L, 0.6);
        let A = {};
        if (di === 0) {   // the man in front: points at the river on the clap 5.821
            const pt = clamp(act(t, 5.8209, 0.22, 0.1));
            A.R = armMix({ elbow: [250, 640], hand: [265, 1130], front: true, hp: HP_REST }, { elbow: [520, 360], hand: [880, 130], front: true, hp: HP_POINT, ang: -0.32 }, pt);
        }
        if (di === 1) {   // the young woman: her hand to her mouth on the bar 5.373
            const m = easeOut(clamp((t - 5.33) / 0.24), 2.2);
            A.L = armMix({ elbow: [-200, 590], hand: [-210, 1060], front: true, hp: HP_REST }, { elbow: [-245, 360], hand: [-205, -95], front: true, handS: 0.9, hp: HP_MOUTH, ang: -0.18 }, m);
            if (m > 0.6) ex.jaw = (ex.jaw || 0) * 0.4;
        }
        if (di === 3) {   // the old woman: a hand to her heart (5.86)
            const c = easeOut(clamp((t - 5.86) / 0.3), 2);
            A.R = armMix({ elbow: [200, 590], hand: [210, 1060], front: true, hp: HP_REST }, { elbow: [300, 580], hand: [50, 290], front: true, hp: HP_CHEST, ang: -Math.PI / 2 - 0.35 }, c);
        }
        const fw = P.female ? 306 : 298, ny = 800 + dy + fw * s + 6 * Math.sin(t * 1.3 + sd) * s - 14 * k * s;
        egHalf(ctx, x, ny, s, P, Object.assign({ by: lerp(-0.3, by, k), breath: L.breath + 0.25 * k, sL: 0.12 * k, sR: 0.12 * k, head: { ex } }, A), LT_SUN, t);
    });
    egRedGlow(ctx, 1080, 1300, 900, 0.45);
    egDust(ctx, t, 29, 30, 0, 300, W, 1200, '#ffe0a0', 0.3);
}, { post: { grade: 'rgba(50,40,90,0.16)' } });
// ---------------------------------------------------------------- S6 · Meryt and Kha (6.269 → 8.507)
// one rig for both set-ups: pull 0 = Kha leans out over the water, 1 = held against her (her forearm across his
// chest, her other hand at his shoulder; he grips her forearm with both hands)
function egMotherChild(ctx, x, y, s, t, pull, cling, Lt, o = {}) {
    const LM = egLife(t, 31, { rate: 0.75 }), LK = egLife(t, 41, { rate: 0.8 });
    const KO = [lerp(-470, -150, pull), lerp(560, 480, pull)], ks = 0.92, toK = q => [(q[0] - KO[0]) / ks, (q[1] - KO[1]) / ks];
    const exM = egLive(Object.assign({}, exMix(EG_EX.concern, EG_EX.fear, clamp(pull * 1.3)), { browIn: 0.75, jaw: 0.07, frown: 0.7, yaw: lerp(-0.36, -0.2, pull) + (o.myaw || 0), lookX: (o.mlook ?? -0.45), lookY: o.mlookY ?? 0.05 }), LM, 0.6);
    const exK0 = { browUp: 0.35, open: 1.0, yaw: -0.4, lookX: -0.55, lookY: 0.45, pitch: 0.12 };
    const exK1 = Object.assign({}, EG_EX.kidCling, { browIn: 0.55, yaw: lerp(-0.25, 0.42, cling), lookX: lerp(-0.4, 0.5, cling), lookY: lerp(-0.05, -0.2, cling), pitch: lerp(0, 0.1, cling) });
    const exK = egLive(exMix(exK0, exK1, clamp(pull * 1.2)), LK, 0.6);
    if (cling > 0.6) exK.squint = Math.max(exK.squint || 0, 0.5 * (cling - 0.6) / 0.4);
    // Meryt's arms: reaching → holding
    const Rreach = { elbow: [-40, 620], hand: [-330, 650], front: true, hp: { view: 'front', palm: true, thumb: 1, curl: [0.25, 0.3, 0.35, 0.4], spread: 0.12, thumbOut: 0.45 }, ang: Math.PI + 0.25 };
    const Rhold = { elbow: [60, 700], hand: [-300, 700], front: true, hp: { view: 'front', palm: false, thumb: 1, curl: [0.5, 0.55, 0.6, 0.65], spread: 0.06, thumbOut: 0.3, thumbCurl: 0.4 }, ang: Math.PI + 0.35 };
    const Lrest = { elbow: [-270, 620], hand: [-280, 1080], over: true, hp: HP_REST };
    const Lhold = { elbow: [-480, 420], hand: [-330, 500], front: true, hp: { view: 'front', palm: false, thumb: -1, curl: [0.35, 0.4, 0.45, 0.5], spread: 0.04, thumbOut: 0.3 }, ang: Math.PI / 2 - 0.35 };
    const RA = armMix(Rreach, Rhold, clamp(pull)), LA = armMix(Lrest, Lhold, clamp((pull - 0.3) / 0.7));
    const khaArms = M => {
        if (pull < 0.5) return { R: { elbow: [180, 520], hand: [210, 900], front: true, hp: HP_REST }, L: { elbow: [-210, 420], hand: [-300, 760], front: true, hp: { view: 'front', palm: true, curl: [0.1, 0.12, 0.15, 0.2], spread: 0.3, thumbOut: 0.5 } } };
        const el = M.arms.R.el, wr = M.arms.R.wr, p1 = toK([lerp(el[0], wr[0], 0.22), lerp(el[1], wr[1], 0.22)]), p2 = toK([lerp(el[0], wr[0], 0.8), lerp(el[1], wr[1], 0.8)]);
        return { R: { elbow: [230, 470], hand: [p1[0] + 10, p1[1] - 70], front: true, hp: Object.assign({}, HP_GRIP, { thumb: -1, curl: [0.62, 0.66, 0.7, 0.74] }), ang: Math.PI / 2 + 0.25 },
                 L: { elbow: [-230, 460], hand: [p2[0] - 10, p2[1] - 70], front: true, hp: Object.assign({}, HP_GRIP, { thumb: 1, curl: [0.62, 0.66, 0.7, 0.74] }), ang: Math.PI / 2 - 0.25 } };
    };
    const kPose = M => Object.assign({ by: lerp(-0.4, -0.3, pull), breath: LK.breath, sR: 0.3 * pull, sL: 0.2 * pull, lean: lerp(-0.12, 0, pull), head: { ex: exK } }, khaArms(M));
    egHalf(ctx, x, y, s, EG_PERS.meryt, { by: lerp(-0.3, -0.22, pull), breath: LM.breath + 0.3 * pull, sL: 0.15, sR: 0.3 * pull, lean: lerp(-0.12, -0.05, pull) + (o.mlean || 0), head: { ex: exM, dx: -10 }, L: LA, R: RA }, Lt, t,
        { mid: (c2, M) => egHalf(c2, KO[0], KO[1], ks, EG_PERS.kha, kPose(M), Lt, t, { noFrontArms: true }),
          after: (c2, M) => egHalf(c2, KO[0], KO[1], ks, EG_PERS.kha, kPose(M), Lt, t, { armsOnly: true }) });
}
const S6Z = 30, S6X = egRiverX(S6Z) + EG_RW / 2 + 2.0;
shot(6.2687, 7.1642, (ctx, u, t) => {
    const p = u / 0.8955;
    const cam = egCam({ x: S6X - 0.3 * p, z: S6Z - 0.6 * p, h: 1.3, f: 950, hy: 820, px: 230 });
    egLayer(ctx, 'egS6w', 2.2, c2 => egWorld(c2, cam, t, Object.assign({}, EGO, { front: () => -3000, zNear: cam.z + 3, ominous: 0.18, sunX: 300, sunH: 300 })));
    for (const [dx, Z, fr, sd] of [[-3, 6, 0.25, 3], [-8, 12, -0.3, 4], [-5, 20, 2.8, 11]]) { const q = egP(cam, egRiverX(S6Z) + EG_RW / 2 + dx, 0, S6Z + Z + t * 0.3); if (q) egDeadFish(ctx, q[0], q[1], q[2] * 0.0022, fr, t, sd); }
    // she pulls him back on the clap 6.716 (a short anticipation: her body coils), he is swept in against her
    const pull = clamp(act(t, 6.69, 0.28, 0.12));
    egMotherChild(ctx, 650 + 40 * (1 - pull), 840, 0.66, t, pull, 0, LT_SUN);
    egRedGlow(ctx, 900, 1900, 1000, 0.45);
}, { post: { grade: 'rgba(50,30,70,0.18)' } });
shot(7.1642, 8.5075, (ctx, u, t) => {
    const p = u / 1.3433;
    const cam = egCam({ x: egRiverX(20) + EG_RW / 2 + 0.5, z: 0, h: 1.5, f: 950, hy: 800, px: 380 });
    // behind them: the river (soft), and Sahu's net coming out of it on the downbeat, pouring red
    egLayer(ctx, 'egS6bw', 3.5, c2 => {
        egWorld(c2, cam, t, Object.assign({}, EGO, { front: () => -3000, zNear: cam.z + 6, ominous: 0.22, sunX: 320, sunH: 300 }));
        const up = t > 7.1642 ? easeOut(clamp((t - 7.1642) / 0.45), 2.2) : 0;
        egFisher(c2, 250, 990, 0.5, t, up);
        for (const [fx_, fy, fs, fr, sd] of [[420, 1060, 0.35, 0.2, 5], [130, 1120, 0.45, -0.3, 6]]) egDeadFish(c2, fx_, fy, fs, fr, t, sd);
    });
    // close on the two: he turns his face into her on the clap 7.612; she keeps watching the river, then looks down
    // at him on the clap 8.060 and draws him in (shoulders rise)
    const cling = easeInOut(clamp((t - 7.56) / 0.3), 2), down = easeInOut(clamp((t - 8.0) / 0.3), 2), draw = act(t, 8.06, 0.3, 0.1);
    egMotherChild(ctx, 600 + 6 * p, 760 - 8 * clamp(draw), 1.02, t, 1, cling, LT_SUN, { mlook: lerp(-0.5, -0.15, down), mlookY: lerp(0.05, 0.42, down), myaw: -0.06 * down, mlean: 0.02 * clamp(draw) });
    egRedGlow(ctx, 900, 1800, 900, 0.4);
    egDust(ctx, t, 31, 22, 0, 0, W, 1200, '#ffd8a0', 0.26);
}, { post: { grade: 'rgba(50,30,70,0.18)' } });
// ---------------------------------------------------------------- S7 · Pharaoh (8.507 → 10.746)
shot(8.5075, 9.4030, (ctx, u, t) => {
    const p = u / 0.8955;
    // a low angle from across the terrace: the red river below on the left, Pharaoh on the right third in 3/4, framed
    // by a painted papyrus column; he watches the river, then on the bar (8.955) turns his head to us, unmoved
    const cam = egCam({ x: 150, z: -150, h: 95, f: 1100, hy: 900, px: -120 });
    egWorldBlur(ctx, cam, t, Object.assign({ front: () => -3000, zNear: cam.z + 120, ominous: 0.35 }, EGO, { sunX: 200, sunH: 330 }), 3);
    egTerrace(ctx, t, { y: 1620 });
    const L = egLife(t, 7, { rate: 0.3 }), turn = easeInOut(clamp((t - 8.93) / 0.36), 2);
    const ex = egLive(Object.assign({}, exMix(EG_EX.regal, EG_EX.disdain, turn), { yaw: lerp(-0.46, -0.08, turn), lookX: lerp(-0.7, 0.05, turn), lookY: lerp(0.3, 0.02, turn), pitch: lerp(0.06, -0.12, turn) }), L, 0.5);
    if (t > 8.6 && t < 9.1) ex.blink = 0;
    egHalf(ctx, 700 - 10 * p, 1120 - 6 * p, 0.84, EG_PERS.pharaoh, { by: lerp(-0.5, -0.3, turn), breath: L.breath, sL: 0.05, sR: 0.05, head: { ex } }, LT_RED, t);
    egFgColumn(ctx, 40, 200, 40, 1950, t);
    egRedGlow(ctx, 400, 1920, 1200, 0.6);
    egDust(ctx, t, 23, 22, 0, 200, W, 1100, '#ffd0a0', 0.25);
}, { post: { grade: 'rgba(60,20,40,0.2)' } });
shot(9.4030, 10.7463, (ctx, u, t) => {
    const p = u / 1.3433;
    const cam = egCam({ x: 300, z: -150, h: 96, f: 1100, hy: 700 });
    egWorldBlur(ctx, cam, t, Object.assign({ front: () => -3000, zNear: cam.z + 110, ominous: 0.45 + 0.2 * p }, EGO, { sunX: 640, sunH: 220 }), 4);
    // closer, from the other side: the chin lifts on the cut (9.403); the hand comes up palm-out on the clap 10.299
    // (a refusal) and stays up as he turns his face away from the river and from us
    const L = egLife(t, 7, { rate: 0.3 }), lift = easeOut(clamp((t - 9.40) / 0.26), 2), stop = clamp(act(t, 10.299, 0.22, 0.1)), away = easeInOut(clamp((t - 10.40) / 0.32), 2);
    const ex = egLive(Object.assign({}, exMix(EG_EX.disdain, EG_EX.hard, stop), { yaw: lerp(0.2, 0.1, stop) - 0.5 * away, lookX: lerp(0.3, 0.12, stop) - 0.85 * away, lookY: -0.05 + 0.1 * away, pitch: -0.16 * lift + 0.05 * away, roll: 0.03 * lift }), L, 0.4);
    if (t > 10.1) ex.blink = 0;
    const rest = { elbow: [230, 640], hand: [245, 1130], front: true, hp: HP_REST }, up = { elbow: [430, 430], hand: [500, -110], front: true, hp: HP_STOP, ang: -Math.PI / 2 + 0.16 };
    egHalf(ctx, 400 - 24 * away + 6 * p, 1180 - 10 * lift, 0.94, EG_PERS.pharaoh, { by: lerp(0.2, 0.12, stop) - 0.45 * away, breath: L.breath, sR: 0.3 * stop, head: { ex }, R: armMix(rest, up, stop) }, LT_RED, t);
    egRedGlow(ctx, 640, 1920, 1200, 0.65);
    egDust(ctx, t, 37, 22, 0, 200, W, 1100, '#ffd0a0', 0.25);
}, { post: { grade: 'rgba(60,20,40,0.22)' } });
