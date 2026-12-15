// ============================================================================
// THE TEN PLAGUES OF EGYPT · V3 shots, plagues II–VI (12.537 → 32.239)
//   FROGS (12.537)   F1 frogs burst out of the red river at the lens on the 16ths · F2 a flood of frogs pours up a lane
//                    · F3 a frog leaps out of the kneading trough · F4 one lands on Pharaoh's armrest on the clap
//   GNATS (17.910)   G1 the staff strikes the dust after the riser · G2 the motes come alive · G3 people in the haze
//   FLIES (21.492)   FL1 a black swarm rolls over the rooftops · FL2 Pharaoh swats; the stop (24.627) freezes mid-swat
//   LIVESTOCK (25.075) L1 a pale pasture, a cow folds to the ground · L2 a herdsman's hand on his fallen ox, a calf
//   BOILS (28.657)   B1 soot flung from a kiln spreads over the city · B2 a priest sees the sores on his arms and sinks
// The music: claps (beats 2 and 4) at 4.030 + 0.8955 n; bars at (n-1) 1.79104; 16ths 0.11194.
// ============================================================================
'use strict';
const EG_S16 = 0.11194, EG_BEAT = 0.44776;
const C2 = {
    doorWoman: egCitizen(92, { female: true }), kneader: egCitizen(96, { female: true, collar: false }), swatMan: egCitizen(103), coverWoman: egCitizen(107, { female: true, old: true }),
    priestG: egCitizen(111, { old: true, hair: 'shaved', grey: 0.5 }), fanBearer: egCitizen(115, { hair: 'shaved' }), herdsman: egCitizen(121, { old: true, grey: 0.6 }),
};
// ---------------------------------------------------------------- F1 · frogs out of the red river (12.537 → 13.881)
const F1X = egRiverX(4) + EG_RW / 2 - 5.5;
const F1_FROGS = (() => { const r = rngFrom(212), L = [];
    L.push({ X: F1X + 0.1, Z: 1.5, dx: 0.04, dz: -1, t0: 12.5373 - 0.04, P: 0.9, L: 0.9, air: 0.5, seed: 1, front: true, s: 2.4 });
    for (let i = 1; i < 44; i++) { const te = 12.5373 + i * EG_S16 * 0.55 * (0.9 + r() * 0.3); L.push({ X: F1X + (r() - 0.35) * 4.5, Z: 1.6 + Math.pow(r(), 0.8) * 7, dx: 0.25 + r() * 0.5, dz: -(0.5 + r() * 0.5), t0: te, P: 0.5 + r() * 0.3, L: 0.7 + r() * 0.3, air: 0.48, seed: i + 3, s: 1.9 + r() * 0.8 }); }
    return L; })();
function egSplashAt(ctx, cam, X, Z, t, te, sc = 1) {
    if (t < te || t > te + 0.9) return; const p = egP(cam, X, 0, Z); if (!p) return; const k = p[2], dt = t - te, r = rngFrom(Math.round(X * 100 + Z * 10));
    egRings(ctx, p[0], p[1], t, te, 3, k / 160 * sc);
    for (let i = 0; i < 12; i++) { const a = (r() - 0.5) * 2.4, v = (1.2 + r() * 1.6) * sc, x = X + Math.sin(a) * v * dt * 0.6, y = Math.max(0, Math.cos(a) * v * dt * 2.2 - 4.9 * dt * dt), z = Z + (r() - 0.5) * v * dt * 0.4;
        const q = egP(cam, x, y, z); if (!q) continue; ctx.fillStyle = col(r() < 0.5 ? '#c8302a' : '#ff8a6a', 0.85 * (1 - dt / 0.9)); ctx.beginPath(); ctx.arc(q[0], q[1], Math.max(1, 0.018 * q[2] * sc), 0, TAU); ctx.fill(); }
}
shot(12.5373, 13.8806, (ctx, u, t) => {
    const p = u / 1.3433;
    const cam = egCam({ x: F1X - 0.3 * p, z: -0.2 + 0.25 * p, h: 0.7, f: 1000, hy: 640 });
    egWorld(ctx, cam, t, Object.assign({}, EGO, { front: () => -3000, ominous: 0.35, sunX: 260, sunH: 260, bed: 1, chop: 0.6, pigScale: 14 }));
    for (const [dx, Z, fr, sd] of [[-1.5, 6, 0.3, 3], [1.2, 10, -0.5, 4], [-3, 14, 2.6, 6]]) { const q = egP(cam, F1X + dx, 0, Z + t * 0.2); if (q) egDeadFish(ctx, q[0], q[1], q[2] * 0.0022, fr, t, sd); }
    for (const f of F1_FROGS) egSplashAt(ctx, cam, f.X, f.Z, t, f.t0, f.s || 1);
    egFrogField(ctx, cam, t, F1_FROGS, { zMin: 0.3 });
    egRedGlow(ctx, 540, 1900, 1100, 0.5);
    egDust(ctx, t, 41, 20, 0, 0, W, 1000, '#ffd8a0', 0.22);
}, { post: { grade: 'rgba(40,60,40,0.16)' } });
// ---------------------------------------------------------------- F2 · the flood up the lane (13.881 → 15.672)
const F2_FROGS = (() => { const r = rngFrom(313), L = []; for (let i = 0; i < 1100; i++) { const Z = 1.2 + Math.pow(r(), 1.25) * 32, X = (r() - 0.5) * 4.8;
    L.push({ X, Z: Z + 2, dx: (r() - 0.5) * 0.5, dz: -1, t0: 13.5 + (34 - Z) / 19 + r() * 0.25, P: 0.5 + r() * 0.45, L: 0.5 + r() * 0.25, air: 0.45, seed: i, ph: r() * 0.4, sit: false, croak: r() < 0.08, s: 2.1 + r() * 0.6 }); } return L; })();
shot(13.8806, 15.6716, (ctx, u, t) => {
    const p = u / 1.791;
    const cam = egCam({ x: 0.2, z: -1.2 + 1.2 * easeInOut(p, 1.5), h: 1.75, f: 920, hy: 700 });
    egLane(ctx, cam, t, { seed: 5, lit: 0.85, sunX: 240, sunH: 260, river: 'blood', ominous: 0.25, patchZ: 8, laundryZ: 15 });
    // frogs on the walls and thresholds too: a few sitting on steps and jars, throats pulsing
    const far = F2_FROGS.filter(f => f.Z > 4.2), near = F2_FROGS.filter(f => f.Z <= 4.2);
    egFrogField(ctx, cam, t, far, { zMin: 0.4 });
    // a woman on her doorstep (right, foreground): she looks down, recoils on the kick (14.328), her hand to her mouth on
    // the clap (14.776) and backs up the step
    const rec = clamp(act(t, 14.3284, 0.26, 0.08)), mouth = easeOut(clamp((t - 14.776) / 0.24), 2), L = egLife(t, 92, { rate: 0.8 });
    const G = egGaze(t, 14.05, 0.1, -0.55, 0.0, -0.3, 0.3, 0.05);
    const ex = egLive(Object.assign({}, exMix(EG_EX.concern, EG_EX2.disgust, rec), { yaw: G.yaw, lookX: G.lookX, lookY: 0.55, pitch: 0.12 - 0.1 * rec, roll: -0.04 * rec }), L, 0.5);
    egHalf(ctx, 872 + 26 * rec, 1180 - 26 * rec, 0.62, C2.doorWoman, { by: -0.35 + 0.1 * rec, breath: L.breath + 0.3 * rec, lean: 0.06 - 0.09 * rec, sL: 0.2 * rec, sR: 0.25 * rec, head: { ex },
        L: armMix({ elbow: [-220, 600], hand: [-240, 1060], front: true, hp: HP_REST }, { elbow: [-330, 420], hand: [-130, -40], front: true, handS: 0.9, hp: HP_MOUTH, ang: -0.3 }, mouth),
        R: armMix({ elbow: [220, 600], hand: [240, 1060], front: true, hp: HP_REST }, { elbow: [330, 560], hand: [260, 820], front: true, hp: HP_GRIP, ang: Math.PI / 2 }, rec) }, LT_SUN, t);
    egFrogField(ctx, cam, t, near, { zMin: 0.4 });
    egDust(ctx, t, 43, 24, 0, 300, W, 1200, '#ffe0a0', 0.25);
}, { post: { grade: 'rgba(40,60,40,0.14)' } });
// ---------------------------------------------------------------- F3 · the kneading trough (15.672 → 16.567)
function egTrough(ctx, x, y, w, h, part) {   // a wooden kneading trough seen from the front; part 'back' (rim + dough) or 'front'
    if (part === 'back') { ctx.fillStyle = '#5a3a20'; ctx.beginPath(); ctx.roundRect(x - w / 2, y - 40, w, 80, 18); ctx.fill();
        ctx.fillStyle = lg(ctx, 0, y - 50, 0, y + 30, [[0, '#f4e6c4'], [1, '#d8c094']]); ctx.beginPath(); ctx.ellipse(x, y + 4, w * 0.44, 46, 0, Math.PI, 0); ctx.lineTo(x + w * 0.44, y + 30); ctx.lineTo(x - w * 0.44, y + 30); ctx.closePath(); ctx.fill(); return; }
    ctx.fillStyle = lg(ctx, 0, y, 0, y + h, [[0, '#9a6a3a'], [0.2, '#7a5028'], [1, '#4a2e16']]); ctx.beginPath(); ctx.moveTo(x - w / 2, y + 8); ctx.lineTo(x + w / 2, y + 8); ctx.lineTo(x + w / 2 - 40, y + h); ctx.lineTo(x - w / 2 + 40, y + h); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = col('#2a180a', 0.5); ctx.lineWidth = 3; for (let i = 1; i < 6; i++) { const yy = y + 8 + i * (h - 8) / 6; ctx.beginPath(); ctx.moveTo(x - w / 2 + 40 * i / 6, yy); ctx.lineTo(x + w / 2 - 40 * i / 6, yy); ctx.stroke(); }
    ctx.fillStyle = '#b8884a'; ctx.beginPath(); ctx.roundRect(x - w / 2 - 6, y - 6, w + 12, 26, 10); ctx.fill();
}
shot(15.6716, 16.5672, (ctx, u, t) => {
    const p = u / 0.8956;
    const cam = egCam({ x: 0.25, z: -0.9 + 0.2 * p, h: 1.45, f: 760, hy: 700 });
    egLayer(ctx, 'egF3r', 3, c2 => {
        egHouseRoom(c2, cam, t, { lit: 1 });
        const fl = [[-2.2, 1.25, 4.4, 0.42, -1], [2.65, 1.5, 3.0, 0.3, -1], [2.65, 2.2, 4.4, 0.26, -1], [-1.2, 0, 4.2, 0.5, 1], [0.8, 0, 3.4, 0.6, -1], [-0.4, 0, 5.2, 0.45, 1]];
        fl.forEach(([X, Y, Z, s_, d], i) => { const q = egP(cam, X, Y, Z); if (q) egFrog(c2, q[0], q[1], 0.12 * q[2] / 100 * (s_ / 0.4), { dir: d, seed: i + 7, throat: 0.5 + 0.5 * Math.sin(t * 8 + i * 2) }); });
    });
    // she kneads on the kicks; a frog bursts out of the dough on the kick (16.119) and leaps past her face; she recoils
    const kick = t < 16.119 ? Math.pow(Math.sin(Math.PI * ((t - 15.672) / EG_BEAT % 1)), 2) : 0;
    const rec = clamp(act(t, 16.15, 0.22, 0.06)), L = egLife(t, 96, { rate: 0.7 });
    const ex = egLive(Object.assign({}, exMix({ smile: 0.05, open: 0.9, browUp: 0.05, pitch: 0.2 }, EG_EX.gasp, rec), { yaw: -0.08 + 0.12 * rec, lookX: lerp(0.0, -0.5, rec), lookY: lerp(0.55, -0.2, rec), pitch: lerp(0.22, -0.12, rec) }), L, 0.4);
    const hy = 520 + 30 * kick;
    egTrough(ctx, 540, 1250, 820, 300, 'back');
    egHalf(ctx, 545 + 12 * rec, 905 - 26 * rec, 0.72, C2.kneader, { by: 0.06, breath: L.breath + 0.4 * rec, lean: 0.06 * (1 - rec) - 0.05 * rec, sL: 0.3 * rec, sR: 0.3 * rec, head: { ex },
        L: armMix({ hand: [-170, hy], bend: 1, front: true, hp: HP_GRIP, ang: Math.PI * 0.55 }, { fk: { a1: 0.55, a2: Math.PI - 0.5 }, front: true, hp: Object.assign({}, HP_STOP, { spread: 0.3 }), ang: -Math.PI / 2 - 0.3 }, rec),
        R: armMix({ hand: [170, hy + 10], bend: -1, front: true, hp: HP_GRIP, ang: Math.PI * 0.45 }, { fk: { a1: 0.45, a2: Math.PI - 0.45 }, front: true, hp: Object.assign({}, HP_STOP, { spread: 0.3 }), ang: -Math.PI / 2 + 0.3 }, rec) }, Object.assign({}, LT_SUN, { x: -0.3 }), t);
    egTrough(ctx, 540, 1250, 820, 300, 'front');
    // the frog: out of the dough on 16.119, an arc up and to the left past her face, toward the lens
    { const e = clamp((t - 16.119) / 0.42); if (t >= 16.119) { const x = lerp(600, 120, e), y = 1215 - 700 * Math.sin(Math.PI * Math.min(1, e * 0.9)) + 260 * e, s = lerp(0.8, 3.6, e * e);
        egFrogFront(ctx, x, y, s, { ext: e < 0.08 ? e / 0.08 : 1, seed: 2, roll: -0.4 * e }); }
      else { egFrogFront(ctx, 600, 1218, 0.8, { ext: 0, seed: 2, squash: 0.3 * Math.sin(t * 20) }); } }
    // one sits on the trough rim, throat pulsing
    egFrog(ctx, 880, 1246, 0.8, { dir: -1, seed: 9, throat: 0.5 + 0.5 * Math.sin(t * 9) });
}, { post: { grade: 'rgba(60,50,30,0.12)' } });
// ---------------------------------------------------------------- F4 · the throne: a frog on the armrest (16.567 → 17.910)
const SEAT_R = { elbow: [420, 560], hand: [440, 700], front: true, hp: Object.assign({}, HP_REST, { curl: [0.35, 0.4, 0.45, 0.5] }), ang: Math.PI / 2 - 0.15 }, SEAT_L = { elbow: [-420, 560], hand: [-440, 700], front: true, hp: Object.assign({}, HP_REST, { curl: [0.35, 0.4, 0.45, 0.5] }), ang: Math.PI / 2 + 0.15 };
const F4_FROGS = (() => { const r = rngFrom(414), L = []; for (let i = 0; i < 60; i++) L.push({ X: (r() - 0.5) * 12, Z: 18 + r() * 13, dx: (r() - 0.5), dz: -0.6, t0: 16.4 + r() * 0.8, P: 0.7 + r() * 0.5, L: 0.6, seed: i, sit: true }); return L; })();
shot(16.5672, 17.9104, (ctx, u, t) => {
    const p = u / 1.3432;
    const cam = egCam({ x: 0.6 - 0.4 * p, z: 15, h: 2.0, f: 900, hy: 640 });
    egLayer(ctx, 'egF4h', 4.5, c2 => { egThroneHall(c2, cam, t, { lit: 0.85, throne: false }); egFrogField(c2, cam, t, F4_FROGS); });
    const X0 = 520, Y0 = 770, S = 0.7;
    egThroneChair(ctx, X0, Y0 - 120, 0.62, 'back', 0.9);
    // he sits still and regal; on the clap (17.463) a frog lands on the armrest by his hand: his eyes drop to it, the head
    // follows, the lip curls (disdain), the hand lifts off the armrest
    const L = egLife(t, 7, { rate: 0.3, gazeAmt: 0.04 }); L.blink = 0;
    const G = egGaze(t, 17.50, -0.12, 0.62, -0.18, 0.22, 0.32, 0.06), look = G.hk, lift = easeOut(clamp((t - 17.56) / 0.22), 2);
    const ex = egLive(Object.assign({}, exMix(EG_EX.regal, EG_EX2.disgust, clamp(G.e * 1.2)), { yaw: G.yaw, lookX: G.lookX, lookY: lerp(-0.02, 0.62, G.e), pitch: lerp(-0.08, 0.14, look), blink: G.blink }), L, 0.5);
    egHalf(ctx, X0, Y0, S, EG_PERS.pharaoh, { by: -0.1 + 0.12 * look, breath: L.breath, sL: 0.04, sR: 0.06 + 0.1 * lift, head: { ex },
        R: armMix(SEAT_R, { elbow: [400, 540], hand: [420, 560], front: true, hp: { view: 'front', palm: false, curl: [0.05, 0.1, 0.12, 0.2], spread: 0.25, thumbOut: 0.4 }, ang: Math.PI / 2 - 0.9 }, lift),
        L: SEAT_L }, LT_SUN, t);
    egThroneChair(ctx, X0 + 400 * S - 10, Y0 + 640 * S, 0.5, 'arm', 0.9);
    egThroneChair(ctx, X0 - 400 * S + 10, Y0 + 640 * S, 0.5, 'arm', 0.9, -1);
    // the frog: hops up from the floor and lands on the armrest on 17.463, then pulses its throat at him
    { const t0 = 17.463 - 0.3, e = clamp((t - t0) / 0.3), x = lerp(1060, 850, e), y = lerp(1480, 1196, easeOut(e, 1.5)) - 220 * Math.sin(Math.PI * e), s = 1.0;
      if (t > t0 - 0.4) egFrog(ctx, t < t0 ? 1080 : x, t < t0 ? 1520 : y, s, { dir: -1, ext: t < t0 ? 0 : (e < 1 ? 1 - Math.pow(e, 4) : 0), tilt: t < t0 ? 0 : (0.4 - 0.8 * e) * (e < 1 ? 1 : 0), seed: 3, squash: e >= 1 ? Math.exp(-(t - 17.463) / 0.06) : 0, throat: e >= 1 ? 0.5 + 0.5 * Math.sin((t - 17.463) * 10) : 0 }); }
    // and more on the floor in front of the dais
    for (let i = 0; i < 5; i++) { const h = egHop(t, 16.3 + i * 0.2, 0.7 + i * 0.1, 0.4, i * 0.3), x = 120 + i * 210 + 140 * h.prog * (i % 2 ? 1 : -1) * 0.3, y = 1720 + (i % 2) * 120 - 60 * h.y;
      egFrogFront(ctx, x, y, 0.75 + 0.1 * (i % 3), { ext: h.ext, seed: i + 11, squash: h.sq }); }
}, { post: { grade: 'rgba(40,50,60,0.14)' } });
// ---------------------------------------------------------------- G1 · the staff strikes the dust (17.910 → 19.254)
shot(17.9104, 19.2537, (ctx, u, t) => {
    const p = u / 1.3433;
    const cam = egCam({ x: 0.3, z: -0.5 + 0.5 * p, h: 0.42 + 0.25 * easeOut(p), f: 900, hy: 860 - 60 * p });
    egLane(ctx, cam, t, { seed: 9, lit: 1, sunX: 560, sunH: 140, river: 'blue', patchZ: 5, laundryZ: 20 });
    egMood(ctx, 'haze', 0.8);
    // the robed figure (backlit, left) has struck the dust with the staff on the downbeat; it lifts on 18.25 and he
    // straightens, staff upright, as the dust rises (Exodus 8:17)
    const hit = easeOut(clamp((t - 17.9104 + 0.07) / 0.07), 2), up = easeInOut(clamp((t - 18.25) / 0.55), 2);
    const arm = [lerp(lerp(1.25, 0.95, hit), 0.32, up), lerp(lerp(1.55, 1.2, hit), 0.55, up)];
    const hands = egRobed(ctx, 190, 1300, 0.95, { arm, staff: 1, staffAng: lerp(Math.PI - 0.3, 0.06, up), staffL: lerp(600, 760, up), staffL0: lerp(140, 300, up), lean: 0.12 * (1 - up), wind: 0.35, t, c: '#1a120c', rim: '#ffd890', rimSide: 1, dir: 1 });
    // the strike point: the staff tip of the struck pose (a dry run of the same rig, so the dust always starts there)
    const dry = pooled('egDry', 8, 8).getContext('2d'); dry.setTransform(1, 0, 0, 1, 0, 0);
    const tip = egRobed(dry, 190, 1300, 0.95, { arm: [0.95, 1.2], staff: 1, staffAng: Math.PI - 0.3, staffL: 600, staffL0: 140, lean: 0.12, t, dir: 1 }).tip;
    const sx = tip[0], sy = tip[1];
    // the ground shock: a dust ring racing out along the lane, a flat sheet, then a rising backlit cloud
    { const k = clamp((t - 17.9104) / 0.9); if (k > 0 && k < 1) { ctx.save(); ctx.strokeStyle = col('#ecd09a', 0.55 * (1 - k)); ctx.lineWidth = 40 * (1 - k) + 4; ctx.beginPath(); ctx.ellipse(sx, sy, 60 + 1100 * easeOut(k, 2.5), 14 + 150 * easeOut(k, 2.5), 0, 0, TAU); ctx.stroke(); ctx.restore(); } }
    egLayer(ctx, 'egG1d', 4, c2 => { egBurst(c2, t, 17.9104, sx, sy, { n: 220, v: 2300, spread: Math.PI * 1.95, dir: 0, flat: 0.2, drag: 4, g: -30, sz: 12, life: 2.6, c: '#f2dcae', lit: 0.5, litC: '#fff4d8', seed: 3, a: 0.32, grow: 3.4 });
        egBurst(c2, t, 17.94, sx, sy - 20, { n: 300, v: 1100, spread: Math.PI * 0.95, dir: 0, drag: 1.6, g: -90, sz: 9, life: 3.2, c: '#e8c080', lit: 0.5, litC: '#fff0c0', seed: 4, a: 0.34, grow: 2.6 }); });
    egBurst(ctx, t, 17.92, sx, sy - 10, { n: 260, v: 1500, spread: Math.PI * 1.1, dir: 0, drag: 2, g: -120, sz: 2.6, life: 2.4, c: '#f4dca8', lit: 0.6, litC: '#fff8e0', seed: 5, a: 0.75, grow: 1 });
    glow(ctx, 560, 860 - 60 * p - 140, 600, '#ffd890', 0.35);
    egDust(ctx, t, 47, 60, 0, 200, W, 1400, '#fff0c0', 0.45);
}, { post: { grade: 'rgba(60,40,20,0.12)' } });
// ---------------------------------------------------------------- G2 · the motes come alive (19.254 → 20.597)
const G2_MOTES = (() => { const r = rngFrom(515), L = []; for (let i = 0; i < 120; i++) L.push({ x: r() * W, y: 200 + r() * 1500, z: 0.3 + r() * 1.4, tw: 19.30 + Math.floor(r() * 10) * EG_S16 + r() * 0.04, seed: i }); return L.sort((a, b) => a.z - b.z); })();
shot(19.2537, 20.5970, (ctx, u, t) => {
    const p = u / 1.3433;
    const cam = egCam({ x: 0.3, z: 1.0 + 0.4 * p, h: 0.9, f: 900, hy: 800 });
    egLayer(ctx, 'egG2b', 16, c2 => { egLane(c2, cam, t, { seed: 9, lit: 1, sunX: 560, sunH: 140, river: 'blue', patchZ: 5, laundryZ: 20 }); egMood(c2, 'haze', 0.9); });
    glow(ctx, 540, 600, 900, '#ffd890', 0.3);
    // each mote drifts as a soft bokeh disc; on its 16th it pulls together into a gnat and starts to dart
    for (const m of G2_MOTES) {
        const alive = clamp((t - m.tw) / 0.12), sz = 6 + 26 * m.z, dx = fbm(t * 0.25 + m.seed, 3) * 60, dy = -t * 12 * m.z + fbm(t * 0.2 + m.seed, 8) * 40;
        const jx = alive * (fbm(t * 6 + m.seed, 2) * 90 + Math.sin(t * 17 + m.seed) * 14) * m.z, jy = alive * (fbm(t * 7 + m.seed, 5) * 70 + Math.cos(t * 21 + m.seed) * 10) * m.z;
        const x = m.x + dx + jx, y = m.y + dy + jy;
        if (alive < 1) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = rg(ctx, x, y, 0, sz * (1 - 0.6 * alive), [[0, col('#fff0c0', 0.35 * (1 - alive))], [0.6, col('#ffd890', 0.2 * (1 - alive))], [1, col('#ffd890', 0)]]); ctx.beginPath(); ctx.arc(x, y, sz * (1 - 0.6 * alive), 0, TAU); ctx.fill(); ctx.restore(); }
        if (alive > 0) egGnat(ctx, x, y, (1.2 + 3.2 * m.z) * (0.4 + 0.6 * alive), t, m.seed, alive);
    }
    // two gnats right at the lens, sharp, crossing
    for (let i = 0; i < 2; i++) { const e = clamp((t - 19.9 - i * 0.25) / 0.6); if (e <= 0 || e >= 1) continue; egGnat(ctx, lerp(i ? 1150 : -60, i ? 200 : 900, e) + Math.sin(t * 25 + i) * 20, lerp(i ? 500 : 900, i ? 820 : 600, e) + Math.cos(t * 19) * 16, 14, t, i + 99, 1); }
}, { post: { grade: 'rgba(60,40,20,0.1)' } });
// ---------------------------------------------------------------- G3 · in the haze: people swat; a priest gives up (20.597 → 21.492)
shot(20.5970, 21.4925, (ctx, u, t) => {
    const p = u / 0.8955;
    const cam = egCam({ x: 0.2, z: 2 + 0.3 * p, h: 1.6, f: 900, hy: 780 });
    egLayer(ctx, 'egG3b', 5, c2 => { egLane(c2, cam, t, { seed: 11, lit: 0.9, sunX: 520, sunH: 160, river: 'blue', patchZ: 7 }); egMood(c2, 'haze', 1);
        egSwarm(c2, t, { n: 900, seed: 3, x: 540, y: 820, w: 1200, h: 900, s: 1.1, kind: 'dot', col: '#2a1e14', wobble: 40, a: 0.55 }); });
    // the priest (mid, soft): his arms fall from an incantation, his head shakes slowly
    const Lp = egLife(t, 111, { rate: 0.5 }), fall = easeInOut(clamp((t - 20.75) / 0.4), 2);
    egLayer(ctx, 'egG3p', 1.6, c2 => {
        egHalf(c2, 760, 1060, 0.4, C2.priestG, { by: -0.2, breath: Lp.breath, head: { ex: egLive(Object.assign({}, exMix(EG_EX.hard, EG_EX.concern, fall), { yaw: -0.15 + 0.12 * Math.sin((t - 20.75) * 9) * fall, lookY: 0.25 * fall, pitch: 0.1 * fall }), Lp, 0.4) },
            L: armMix({ fk: { a1: 0.9, a2: Math.PI - 0.5 }, front: true, hp: HP_STOP, ang: -Math.PI / 2 - 0.3 }, { fk: { a1: 0.1, a2: 0.15 }, front: true, hp: HP_REST }, fall),
            R: armMix({ fk: { a1: 0.9, a2: Math.PI - 0.5 }, front: true, hp: HP_STOP, ang: -Math.PI / 2 + 0.3 }, { fk: { a1: 0.1, a2: 0.15 }, front: true, hp: HP_REST }, fall) }, LT_SUN, t);
        egSwarm(c2, t, { n: 160, seed: 5, x: 760, y: 900, w: 300, h: 260, s: 1.2, kind: 'gnat', wobble: 60 });
    });
    // the man (left, near): squints, swats across his face on the clap (21.045)
    const Lm = egLife(t, 103, { rate: 0.8 }), sw = clamp((t - 21.045 + 0.12) / 0.3), swat = Math.sin(Math.PI * clamp(sw)), squint = 0.6 + 0.2 * Math.sin(t * 13);
    egHalf(ctx, 250, 1180, 0.66, C2.swatMan, { by: 0.3, breath: Lm.breath, sR: 0.2, head: { ex: egLive(Object.assign({}, EG_EX2.pain, { squint, yaw: 0.25 - 0.2 * swat, lookX: 0.2, pitch: -0.05 - 0.12 * swat, roll: 0.05 * swat }), Lm, 0.4) },
        R: armMix({ elbow: [330, 300], hand: [260, -300], front: true, hp: Object.assign({}, HP_STOP, { palm: false }), ang: -0.4 }, { elbow: [120, 260], hand: [-320, -260], front: true, hp: Object.assign({}, HP_STOP, { palm: false }), ang: -1.2 }, swat),
        L: { elbow: [-260, 620], hand: [-280, 1060], front: true, hp: HP_REST } }, LT_SUN, t);
    // the woman (right): her shawl over her nose and mouth, eyes screwed shut
    const Lw = egLife(t, 107, { rate: 0.7 });
    egHalf(ctx, 900, 1240, 0.6, C2.coverWoman, { by: -0.3, breath: Lw.breath, sL: 0.3, sR: 0.25, lean: 0.03, head: { ex: egLive(Object.assign({}, EG_EX2.pain, { squint: 0.85, yaw: -0.3, pitch: 0.12 }), Lw, 0.3) },
        L: { elbow: [-340, 380], hand: [-90, -100], front: true, handS: 0.9, hp: HP_MOUTH, ang: -0.2 }, R: { elbow: [300, 420], hand: [60, -70], front: true, handS: 0.9, hp: HP_MOUTH, ang: 0.1 } }, LT_SUN, t);
    egSwarm(ctx, t, { n: 260, seed: 7, x: 540, y: 800, w: 1100, h: 900, s: 2.6, kind: 'gnat', wobble: 80 });
}, { post: { grade: 'rgba(60,40,20,0.14)' } });
// ---------------------------------------------------------------- FL1 · the swarm over the rooftops (21.492 → 23.284)
shot(21.4925, 23.2836, (ctx, u, t) => {
    const p = u / 1.7911, e = easeInOut(p, 1.3);
    const cam = egCam({ x: 120 + 30 * e, z: -600 + 120 * e, h: 230 - 40 * e, f: 1200, hy: 620 });
    egWorld(ctx, cam, t, Object.assign({}, EGO, { ominous: 0.3 + 0.3 * e, sunX: 700, sunH: 240 }));
    // the swarm: a black mass that pours over the horizon and rolls toward us, its shadow sliding over the roofs;
    // a ragged, billowing leading edge with fingers, grains visible through it; the first flies pass the lens at the end
    const front = lerp(300, 2300, easeIn(p, 1.25));
    ctx.save(); ctx.globalCompositeOperation = 'multiply'; ctx.fillStyle = lg(ctx, 0, front - 700, 0, front + 260, [[0, 'rgba(90,80,70,0.85)'], [0.75, 'rgba(150,140,130,0.55)'], [1, 'rgba(255,255,255,0)']]); ctx.fillRect(0, -100, W, front + 400); ctx.restore();
    egSwarmMass(ctx, t, { seed: 41, n: 9000, x0: -120, x1: W + 120, front, depth: 1250, dir: 1, c: '#140e0a', g: '#0c0806', s: 2.6 });
    egSwarm(ctx, t, { n: 70, seed: 10, x: 540, y: front + 200, w: 1300, h: 900, s: 3.2, kind: 'fly', vx: 120, vy: 300, wobble: 120, mask: (x, y) => p > 0.55 });
}, { post: { grade: 'rgba(40,40,30,0.2)' } });
// ---------------------------------------------------------------- FL2 · the swat and the freeze (23.284 → 25.075)
function egFeatherFan(ctx, x, y, s, ang, L = 1) {   // a flabellum: a long gilded pole, a half-disc of white ostrich plumes
    ctx.save(); ctx.translate(x, y); ctx.rotate(ang); ctx.scale(s, s);
    ctx.strokeStyle = '#6a4a1a'; ctx.lineWidth = 26; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, 1400); ctx.stroke(); ctx.strokeStyle = '#e2b046'; ctx.lineWidth = 14; ctx.stroke();
    for (let i = 0; i < 11; i++) { const a = -Math.PI / 2 + (i - 5) * 0.2; ctx.save(); ctx.rotate(a + Math.PI / 2); ctx.fillStyle = i % 2 ? ttHex(mix('#f4f0e8', '#3a3040', 0.3 * (1 - L))) : ttHex(mix('#e8e0d0', '#2a2030', 0.3 * (1 - L))); ctx.beginPath(); ctx.ellipse(0, -330, 70, 330, 0, 0, TAU); ctx.fill(); ctx.strokeStyle = col('#a89878', 0.6); ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(0, -20); ctx.lineTo(0, -640); ctx.stroke(); ctx.restore(); }
    ctx.fillStyle = '#e2b046'; ctx.beginPath(); ctx.ellipse(0, 0, 60, 40, 0, 0, TAU); ctx.fill();
    ctx.restore();
}
shot(23.2836, 25.0746, (ctx, u, t) => {
    const p = u / 1.791;
    const cam = egCam({ x: -0.8 + 0.3 * p, z: 16, h: 2.0, f: 900, hy: 640 });
    egLayer(ctx, 'egFL2h', 4.5, c2 => { egThroneHall(c2, cam, t, { lit: 0.7, throne: false }); egMood(c2, 'haze', 0.4); egSwarm(c2, t, { n: 700, seed: 21, x: 540, y: 600, w: 1200, h: 900, s: 1.2, kind: 'dot', col: '#18120c', wobble: 50, a: 0.6 }); });
    // the fan-bearer behind him (left), slow strokes on the bar
    const Lf = egLife(t, 115, { rate: 0.6 }), fan = Math.sin((t - 23.284) / (EG_BEAT * 4) * TAU);
    egHalf(ctx, 150, 1040, 0.55, C2.fanBearer, { by: 0.35, breath: Lf.breath, head: { ex: egLive(Object.assign({}, EG_EX.concern, { yaw: 0.3, lookX: 0.4, lookY: 0.1, squint: 0.3 }), Lf, 0.5) },
        R: { elbow: [330, 300], hand: [300, -120 + 60 * fan], front: true, hp: HP_GRIP, ang: -0.2 }, L: { elbow: [-300, 560], hand: [-310, 900], front: true, hp: HP_REST } }, LT_SUN, t);
    egFeatherFan(ctx, 150 + 300 * 0.55, 1040 - 120 * 0.55, 0.42, 0.5 + 0.25 * fan, 0.9);
    const X0 = 600, Y0 = 770, S = 0.7;
    egThroneChair(ctx, X0, Y0 - 120, 0.62, 'back', 0.85);
    // Pharaoh: flies at his face; he flicks at them on the clap (23.731), then swats hard, and the stop (24.627) freezes
    // him at the end of the swat, teeth set
    const L = egLife(t, 7, { rate: 0.4, gazeAmt: 0.08 });
    const s1 = Math.sin(Math.PI * clamp((t - 23.731 + 0.1) / 0.32)), s2k = clamp(act(t, 24.40, 0.22, 0.12)), anger = clamp((t - 23.6) / 0.8);
    const ex = egLive(Object.assign({}, exMix(EG_EX.disdain, EG_EX.hard, anger), { squint: 0.4 + 0.3 * anger, yaw: 0.12 - 0.2 * s2k, lookX: 0.3 - 0.5 * s2k + 0.3 * Math.sin(t * 5), lookY: -0.1, pitch: -0.06 - 0.08 * s2k, jaw: 0.04 * s2k, frown: 0.4 * anger }), L, 0.4);
    const restR = SEAT_R;
    const flick = { elbow: [470, 260], hand: [260, -260], front: true, hp: Object.assign({}, HP_STOP, { palm: false, spread: 0.2 }), ang: -0.6 };
    const windUp = { elbow: [560, 120], hand: [520, -380], front: true, hp: Object.assign({}, HP_STOP, { palm: false, spread: 0.15 }), ang: -0.1 };
    const through = { elbow: [180, 200], hand: [-380, -180], front: true, hp: Object.assign({}, HP_STOP, { palm: false, spread: 0.1 }), ang: -1.6 };
    let R = armMix(restR, flick, s1);
    if (t > 24.1) R = armMix(armMix(restR, windUp, easeOut(clamp((t - 24.1) / 0.25), 2)), through, s2k);
    egHalf(ctx, X0, Y0, S, EG_PERS.pharaoh, { by: -0.05 - 0.12 * s2k, breath: L.breath, sR: 0.2 * s2k, lean: -0.03 * s2k, head: { ex }, R, L: SEAT_L }, LT_SUN, t);
    egThroneChair(ctx, X0 - 400 * S + 10, Y0 + 640 * S, 0.5, 'arm', 0.85, -1);
    // flies orbiting his head, big near ones crossing the lens
    for (let i = 0; i < 18; i++) { const a = t * (2.0 + (i % 5) * 0.45) + i * 1.3, rr = (250 + 90 * Math.sin(t * 1.7 + i)) * (1 + 0.5 * s2k * (i % 2)), fx = X0 + Math.cos(a) * rr, fy = Y0 - 220 + Math.sin(a * 1.3) * rr * 0.55; egFly(ctx, fx, fy, 1.4 + (i % 3) * 0.35, a + Math.PI / 2, t, i); }
    for (let i = 0; i < 2; i++) { const a = t * 1.3 + i * 3; egFly(ctx, X0 + 20 + Math.cos(a) * 60 + i * 50, Y0 - 330 + Math.sin(a * 2) * 20 + i * 140, 1.3, a, t, 40 + i); }
    egSwarm(ctx, t, { n: 30, seed: 31, x: 540, y: 900, w: 1300, h: 1600, s: 6, kind: 'fly', vx: 60, vy: -40, wobble: 160 });
}, { post: { grade: 'rgba(50,40,30,0.18)' } });
// ---------------------------------------------------------------- L1 · the pale pasture (25.075 → 26.866)
function egPasture(ctx, cam, t, o = {}) {
    egSky(ctx, cam, t, o); egHorizon(ctx, cam, t, o);
    const hy = cam.hy; ctx.fillStyle = lg(ctx, 0, hy, 0, H, [[0, '#b8b070'], [0.3, '#9a9a58'], [1, '#6a7038']]); ctx.fillRect(-200, hy, W + 400, H - hy + 200);
    // the river on the left, a line of palms and a far village
    { const P = [egP(cam, -200, 0, 30), egP(cam, -42, 0, 30), egP(cam, -60, 0, 900), egP(cam, -400, 0, 900)]; if (P.every(Boolean)) { ctx.fillStyle = lg(ctx, 0, P[3][1], 0, P[0][1], [[0, '#c8dcd8'], [1, '#5a8a98']]); pathPts(ctx, P); ctx.fill(); } }
    for (let i = 0; i < 14; i++) egPalm(ctx, cam, { X: -34 + (i % 3) * 3, Z: 60 + i * 38, s: 1, seed: 500 + i }, t);
    for (let i = 0; i < 9; i++) { const a = egP(cam, 40 + i * 12, 0, 700), b = egP(cam, 48 + i * 12, 6 + (i % 3) * 2, 700); if (a && b) { ctx.fillStyle = egMix(EG_WALLC[i % 8], 0.6); ctx.fillRect(a[0], b[1], b[0] - a[0], a[1] - b[1]); } }
    // grass tufts toward the camera
    const r = rngFrom(61); ctx.strokeStyle = col('#5a5a28', 0.5); for (let i = 0; i < 400; i++) { const X = cam.x + (r() - 0.5) * 60, Z = cam.z + 2 + Math.pow(r(), 1.6) * 60, q = egP(cam, X, 0, Z); if (!q) continue; const k = q[2]; ctx.lineWidth = Math.max(1, 0.02 * k); ctx.beginPath(); ctx.moveTo(q[0], q[1]); ctx.lineTo(q[0] - 0.08 * k, q[1] - 0.25 * k); ctx.moveTo(q[0], q[1]); ctx.lineTo(q[0] + 0.06 * k, q[1] - 0.3 * k); ctx.stroke(); }
}
// a herdsman's shelter of palm ribs and matting (world coordinates)
function egByre(ctx, cam, X, Z, t) {
    const posts = [[X - 2.4, Z - 1.4], [X + 2.4, Z - 1.4], [X - 2.4, Z + 1.4], [X + 2.4, Z + 1.4]];
    ctx.strokeStyle = '#5a4026'; ctx.lineCap = 'round';
    for (const [px, pz] of posts) { const a = egP(cam, px, 0, pz), b = egP(cam, px, 2.3, pz); if (!a || !b) continue; ctx.lineWidth = Math.max(1.5, 0.12 * a[2]); ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.stroke(); }
    const R = [egP(cam, X - 2.8, 2.3, Z - 1.7), egP(cam, X + 2.8, 2.3, Z - 1.7), egP(cam, X + 2.8, 2.5, Z + 1.7), egP(cam, X - 2.8, 2.5, Z + 1.7)];
    if (R.every(Boolean)) { ctx.fillStyle = '#a8884a'; pathPts(ctx, R); ctx.fill(); ctx.fillStyle = '#8a6a36'; ctx.fillRect(R[0][0], R[0][1], R[1][0] - R[0][0], 0.25 * R[0][2]);
        ctx.strokeStyle = col('#6a4a24', 0.6); ctx.lineWidth = 1; for (let i = 1; i < 12; i++) { const u = i / 12; ctx.beginPath(); ctx.moveTo(lerp(R[0][0], R[1][0], u), R[0][1] + 0.25 * R[0][2]); ctx.lineTo(lerp(R[0][0], R[1][0], u) + Math.sin(t * 2 + i) * 1.5, R[0][1] + 0.55 * R[0][2]); ctx.stroke(); } }
    // a low reed fence curving away from it
    ctx.strokeStyle = col('#7a6034', 0.9); for (let i = 0; i < 26; i++) { const fx = X - 3 - i * 0.9, fz = Z + 1.6 + i * 0.5, a = egP(cam, fx, 0, fz), b = egP(cam, fx, 1.1, fz); if (!a || !b) continue; ctx.lineWidth = Math.max(1, 0.05 * a[2]); ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.stroke(); }
}
const COW_K = 2.4 / 470;
const L1_HERD = [[-3.4, 6.5, 'lie', 1, 0], [3.8, 8, 'low', -1, 1], [-6, 11, 'side', 1, 2], [5.5, 13, 'lie', -1, 3], [-1.5, 16, 'stand', 1, 1], [9, 20, 'low', 1, 0], [-11, 21, 'lie', -1, 2], [2.5, 26, 'side', 1, 3], [-6, 30, 'stand', -1, 0], [14, 30, 'lie', 1, 1], [0.6, 3.6, 'stand', 1, 2]];
shot(25.0746, 26.8657, (ctx, u, t) => {
    const p = u / 1.7911;
    const cam = egCam({ x: 0.3 + 0.6 * p, z: -1.2 + 0.7 * p, h: 2.0, f: 1100, hy: 640 });
    egPasture(ctx, cam, t, Object.assign({}, EGO, { sunX: 640, sunH: 300 }));
    egByre(ctx, cam, 9, 22, t);
    { const q = egP(cam, 6.5, 0, 17); if (q) egRobed(ctx, q[0], q[1], q[2] * 1.7 / 1000, { arm: [0.25, 0.6], staff: 1, staffAng: 0.12, wind: 0.2, t, c: '#3a3028', rim: '#f0e0c0', rimSide: -1 }); }
    const items = L1_HERD.map(c => c.slice()).sort((a, b) => b[1] - a[1]);
    for (const [X, Z, pose, dir, sd] of items) {
        const q = egP(cam, X, 0, Z); if (!q) continue; const s = q[2] * COW_K;
        ctx.fillStyle = 'rgba(40,40,20,0.22)'; ellipse(ctx, q[0], q[1], 190 * s, 22 * s); ctx.fill();
        // the near standing cow sways, then folds to the ground on the clap (26.418): front knees first, then the hind
        if (Z === 3.6) { const dn = easeInOut(clamp((t - 26.2) / 0.6), 1.6); egCow(ctx, q[0], q[1], s, { pose: 'stand', down: dn, dir, seed: sd, sick: true, t, breath: Math.sin(t * 2), drop: 0.35 + 0.45 * dn, ear: 0.6 }); }
        else egCow(ctx, q[0], q[1], s, { pose, dir, seed: sd, sick: true, t, breath: Math.sin(t * 1.6 + X), ear: 0.5 });
        egSwarm(ctx, t, { n: 10, seed: sd + Z * 3, x: q[0], y: q[1] - 150 * s, w: 300 * s, h: 140 * s, s: Math.max(0.7, 1.2 * s), kind: 'dot', col: '#1a1410', wobble: 30 * s + 6 });
    }
    egMood(ctx, 'pale', 1);
    egDust(ctx, t, 53, 30, 0, 500, W, 1200, '#fff8e8', 0.3);
    egLayer(ctx, 'egL1fg', 6, c2 => { const r = rngFrom(81); c2.strokeStyle = '#7a7438'; c2.lineCap = 'round'; for (let i = 0; i < 60; i++) { const x = r() * W, y = 1760 + r() * 200, h = 140 + r() * 220, sw = Math.sin(t * 1.4 + i) * 12; c2.lineWidth = 5 + r() * 6; c2.beginPath(); c2.moveTo(x, y); c2.quadraticCurveTo(x + sw, y - h * 0.6, x + sw * 2 + (r() - 0.5) * 70, y - h); c2.stroke(); } });
}, { post: { grade: 'rgba(80,80,70,0.12)' } });
// ---------------------------------------------------------------- L2 · the herdsman and his fallen ox (26.866 → 28.657)
shot(26.8657, 28.6567, (ctx, u, t) => {
    const p = u / 1.791;
    const cam = egCam({ x: 4, z: 0, h: 1.1, f: 1000, hy: 640 });
    egLayer(ctx, 'egL2b', 6, c2 => { egPasture(c2, cam, t, Object.assign({}, EGO, { sunX: 300, sunH: 300 })); egByre(c2, cam, 12, 22, t);
        for (const [X, Z, pose, dir, sd] of [[-2, 16, 'lie', 1, 3], [7, 24, 'low', -1, 1], [-8, 30, 'side', 1, 2]]) { const q = egP(cam, X, 0, Z); if (q) egCow(c2, q[0], q[1], q[2] * COW_K, { pose, dir, seed: sd, sick: true, t }); } egMood(c2, 'pale', 1); });
    ctx.save(); ctx.translate(540, 1000); ctx.scale(1 + 0.04 * p, 1 + 0.04 * p); ctx.translate(-540, -1000);   // a slow push in
    // the ox lies with its head low (its body runs out of frame right); the herdsman kneels in front of it, stroking its
    // neck; on the clap (28.209) his head sinks and the hand stops. The calf comes from the left and nuzzles the ox's
    // face on the duff (27.761)
    const Lh = egLife(t, 121, { rate: 0.45 }), bow = easeInOut(clamp((t - 28.15) / 0.45), 2), still = 1 - bow, stroke = 0.5 + 0.5 * Math.sin((t - 26.866) * 2.4);
    const HX = 800, HY = 760 + 14 * bow, HS = 0.5;
    const toL = (x, y) => [(x - HX) / HS, (y - HY) / HS];
    const ce = easeInOut(clamp((t - 26.95) / 0.8), 1.6), nz = Math.sin(Math.PI * clamp((t - 27.70) / 0.7)) * 0.9;
    egCalf(ctx, lerp(-260, 70, ce), 1130, 1.05, { dir: 1, nuzzle: nz, t });
    ctx.fillStyle = 'rgba(40,40,20,0.25)'; ellipse(ctx, 640, 1206, 520, 34); ctx.fill();
    egCow(ctx, 800, 1200, 2.4, { pose: 'lie', dir: -1, seed: 0, sick: true, t, breath: Math.sin(t * 1.3), tail: 0.2, drop: 0.32 + 0.06 * bow, ear: 0.7, blink: (t % 2.3) < 0.12 || bow > 0.5 ? 1 : 0 });
    egSwarm(ctx, t, { n: 8, seed: 77, x: 300, y: 1020, w: 240, h: 160, s: 1.15, kind: 'fly', wobble: 40 });
    const pose = { by: 0.0, breath: Lh.breath, lean: 0.1 + 0.05 * bow, sL: 0.12, sR: 0.08, head: { ex: egLive(Object.assign({}, EG_EX2.grief, { yaw: -0.3, lookX: -0.55, lookY: 0.65, pitch: 0.2 + 0.25 * bow, blink: bow > 0.6 ? 1 : 0 }), Lh, 0.4) },
        L: { hand: toL(520 - 34 * stroke * still, 1012 + 10 * stroke * still), bend: -1, front: true, hp: { view: 'front', palm: false, curl: [0.14, 0.16, 0.18, 0.22], spread: 0.05, thumbOut: 0.25 }, ang: Math.PI * 0.42 },
        R: { elbow: [260, 520], hand: [220, 900], front: true, hp: HP_REST } };
    egHalf(ctx, HX, HY, HS, C2.herdsman, pose, Object.assign({}, LT_SUN, { x: -0.3 }), t);
    ctx.restore();
    // dry grass in the soft foreground
    egLayer(ctx, 'egL2fg', 5, c2 => { const r = rngFrom(88); c2.strokeStyle = '#8a8040'; c2.lineCap = 'round'; for (let i = 0; i < 70; i++) { const x = r() * W, y = 1720 + r() * 260, h = 120 + r() * 200, sw = Math.sin(t * 1.5 + i) * 10; c2.lineWidth = 4 + r() * 5; c2.beginPath(); c2.moveTo(x, y); c2.quadraticCurveTo(x + sw, y - h * 0.6, x + sw * 2 + (r() - 0.5) * 60, y - h); c2.stroke(); } });
    egMood(ctx, 'pale', 0.8);
}, { post: { grade: 'rgba(80,80,70,0.1)' } });
// ---------------------------------------------------------------- B1 · soot from the kiln (28.657 → 30.448)
shot(28.6567, 30.4478, (ctx, u, t) => {
    const p = u / 1.791, e = easeInOut(p, 1.4);
    const cam = egCam({ x: 60, z: -300, h: 30 + 50 * e, f: 1100, hy: 1050 + 160 * e });
    egWorld(ctx, cam, t, Object.assign({}, EGO, { ominous: 0.2 + 0.3 * e, sunX: 420, sunH: 200 }));
    egMood(ctx, 'amber', 1);
    // a rise of baked earth in the foreground; the kiln on it; the figure flings two handfuls of soot toward the sky
    // on the downbeat (Exodus 9:8)
    const gy = 1640 + 200 * e;
    ctx.fillStyle = lg(ctx, 0, gy - 80, 0, H, [[0, '#4a2a18'], [1, '#1a0c06']]); ctx.beginPath(); ctx.moveTo(-50, gy - 60); ctx.quadraticCurveTo(500, gy - 110, 1130, gy - 20); ctx.lineTo(1130, H + 10); ctx.lineTo(-50, H + 10); ctx.closePath(); ctx.fill();
    egKiln(ctx, 230, gy - 50, 0.8, t, 1);
    const thr = clamp(act(t, 28.6567, 0.18, 0.12)), op = easeOut(clamp((t - 28.70) / 0.14), 2), settle = easeInOut(clamp((t - 29.6) / 0.8), 2);
    const FX = 640, FS = 0.52;
    const hands = egRobed(ctx, FX, gy - 74, FS, { arm: [lerp(0.3, 2.12 - 0.15 * settle, thr), lerp(0.15, 2.38 - 0.2 * settle, thr)], arm2: [lerp(0.2, 2.68 - 0.1 * settle, thr), lerp(0.1, 2.92 - 0.15 * settle, thr)], open: op, lean: 0.13 * thr, wind: 0.5, t, c: '#140c0a', rim: '#ffb060', rimSide: -1 });
    // the soot: soft (blurred) puffs and sharp grains from both hands, rising and drifting over the city
    egLayer(ctx, 'egB1s', 5, c2 => { hands.forEach((h, i) => egBurst(c2, t, 28.6567 + 0.03 * i, h[0], h[1], { n: 160, v: 900, spread: 1.0, dir: 0.5, drag: 1.4, g: -70, sz: 12, life: 3.6, c: '#2a1a14', lit: 0.1, litC: '#ffb070', seed: 8 + i, a: 0.32, grow: 4 })); }, 0.95);
    hands.forEach((h, i) => egBurst(ctx, t, 28.6567 + 0.03 * i, h[0], h[1], { n: 200, v: 1300, spread: 1.2, dir: 0.5, drag: 1.5, g: -60, sz: 3, life: 3, c: '#1e120c', lit: 0.15, litC: '#ffc080', seed: 18 + i, a: 0.7, grow: 1.2 }));
    const spread = clamp((t - 28.9) / 1.4), hx = hands.length ? hands[hands.length - 1][0] : FX, hy_ = hands.length ? hands[hands.length - 1][1] : gy - 600;
    egLayer(ctx, 'egB1c', 14, c2 => egSwarmCloud(c2, t, { seed: 6, n: 22, x: hx + 260 * spread, y: hy_ - 260 - 220 * spread, w: 300 + 1100 * spread, h: 200 + 420 * spread, r: 160 + 160 * spread, c: '#3a2418', a: 0.4 * spread }));
    egDust(ctx, t, 57, 40, 0, 300, W, 1300, '#ffb070', 0.35);
}, { post: { grade: 'rgba(80,40,20,0.16)' } });
// ---------------------------------------------------------------- B2 · the priest's sores (30.448 → 32.239)
function egSores(ctx, M, t, k, seed) {   // small raised sores along the forearms and on the shoulders (body-local units)
    const r = rngFrom(seed); ctx.save();
    for (const sd of ['L', 'R']) { const A = M.arms[sd]; if (!A || !A.el || !A.wr) continue;
        for (let i = 0; i < 9; i++) { const u = 0.15 + r() * 0.7, x = lerp(A.el[0], A.wr[0], u) + (r() - 0.5) * 34, y = lerp(A.el[1], A.wr[1], u) + (r() - 0.5) * 26, rr = (7 + r() * 9) * k;
            ctx.fillStyle = rg(ctx, x, y, 0, rr * 1.8, [[0, col('#7a2418', 0.5)], [1, col('#7a2418', 0)]]); ctx.beginPath(); ctx.arc(x, y, rr * 1.8, 0, TAU); ctx.fill();
            ctx.fillStyle = col('#b8483a', 0.9); ctx.beginPath(); ctx.arc(x, y, rr, 0, TAU); ctx.fill(); ctx.fillStyle = col('#f0c8a0', 0.75); ctx.beginPath(); ctx.arc(x - rr * 0.25, y - rr * 0.3, rr * 0.35, 0, TAU); ctx.fill(); } }
    ctx.restore();
}
shot(30.4478, 32.2388, (ctx, u, t) => {
    const p = u / 1.791;
    const cam = egCam({ x: 0.5, z: 18, h: 2.0, f: 900, hy: 620 });
    egLayer(ctx, 'egB2h', 5, c2 => { const H_ = egThroneHall(c2, cam, t, { lit: 0.25, fire: 1 }); egMood(c2, 'amber', 0.8); for (const b of H_.braziers) brazier(c2, b[0], b[1], b[2] * 0.012, t, 1, 3); });
    // he lifts his forearms into the light, palms up, and sees them (30.9); they tremble; on the duff (31.343) he sinks;
    // the head bows, the eyes close (restraint: small sores, no more)
    const Lp = egLife(t, 151, { rate: 0.6 }), lift = easeOut(clamp((t - 30.5) / 0.4), 2), sink = easeInOut(clamp((t - 31.343) / 0.6), 1.8), tr = Math.sin(t * 31) * 6 * lift * (1 - 0.5 * sink);
    const G = egGaze(t, 30.78, -0.2, 0.1, -0.15, 0.0, 0.3, 0.05);
    const ex = egLive(Object.assign({}, exMix(EG_EX.concern, EG_EX2.pain, clamp((t - 30.8) / 0.5)), { yaw: G.yaw, lookX: G.lookX, lookY: lerp(0.2, 0.75, lift) , pitch: 0.12 + 0.2 * sink, blink: Math.max(G.blink, sink > 0.7 ? (sink - 0.7) / 0.3 : 0) }), Lp, 0.4);
    const up = (sd) => ({ elbow: [sd * 330, 460 + 140 * sink], hand: [sd * 200 + tr, 150 + 200 * sink + tr], front: true, hp: { view: 'front', palm: true, curl: [0.25, 0.3, 0.35, 0.4], spread: 0.12, thumbOut: 0.4 }, ang: sd > 0 ? -Math.PI / 2 + 0.5 : -Math.PI / 2 - 0.5 });
    const down = (sd) => ({ elbow: [sd * 240, 620], hand: [sd * 260, 1060], front: true, hp: HP_REST });
    egHalf(ctx, 540, 1060 + 200 * sink, 0.74, EG_PERS.elder, { by: 0.12, breath: Lp.breath + 0.4 * lift, sL: 0.15 + 0.2 * sink, sR: 0.15 + 0.2 * sink, lean: 0.04 * sink, head: { ex }, L: armMix(down(-1), up(-1), lift), R: armMix(down(1), up(1), lift) },
        { x: -0.4, key: '#ffb070', amb: '#2a1008', rim: '#ff8a3a', rimK: 1, k: 0.95 }, t, { after: (c3, M) => { egSores(c3, M, t, 1, 7); } });
    egMood(ctx, 'amber', 0.5);
    egDust(ctx, t, 59, 26, 0, 300, W, 1300, '#ffb070', 0.3);
}, { post: { grade: 'rgba(80,40,20,0.2)' } });
