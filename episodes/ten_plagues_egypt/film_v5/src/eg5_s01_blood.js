// ============================================================================
// THE TEN PLAGUES OF EGYPT · V5 · OPENING and PLAGUE I BLOOD (0-12.537)
// The V3 hook (Pharaoh's 3/4 close-up, 0-1.791), the water bloom (1.791-2.687) and the aerial under the title
// (3.582-5.373) stay: the user approved them. The people in the four character shots are rebuilt on the V4 painted
// rig with the V5 LIVE layer (anticipation, overlapping action, wrists, breathing, saccades, blinks, cloth):
//   S3  2.687-3.582   Nefret at the river's edge: she leans to look, the water is red, she recoils, a hand to her
//                     mouth and the other to her chest
//   S5  5.373-7.164   the quay market under the title: seven people at four depths, each with a reaction of their own
//   S6  7.164-9.403   Meryt pulls her son Kha back from the red water, then holds him (two shots)
//   S7  9.403-12.537  Pharaoh on his terrace: his eyes come to us, then the refusal (two shots)
// Backgrounds are the V3 Nile world (eg_world.js / eg_props.js), unchanged.
// ============================================================================
'use strict';
const OP = {};
OP.L = Lt => P4.nrm([-(Lt.x ?? -0.5), 0.8]);
OP.fig = (ctx, x, y, s, P, poseFn, Lt, t, o = {}) => HU.drawLive(ctx, x, y, s, P, poseFn, Lt, t, Object.assign({ L: OP.L(Lt) }, o));
// a soft ground shadow under a figure standing on the quay
OP.feet = (ctx, x, y, s, a = 0.4) => P4.contact(ctx, x, y + 4 * s, 150 * s, 26 * s, a);
// hand poses as functions of the skeleton
OP.mouth = (dx = 4, dy = 14) => K => P4.add(K.face.mouth, [dx, dy]);
OP.chest = (lx, ly) => K => K.at(lx, ly);
OP.hang = sd => ({ w: [sd * 84, -388], hand: 'relax', bend: sd < 0 ? 1 : -1 });

// ---------------------------------------------------------------- S3 · Nefret (2.687 -> 3.582)
OP.nefPose = t => {
    const base = { yaw: -0.28, lean: 0.12, bend: 0.06, hipY: -440, armL: { w: [-70, -420], hand: 'relax', bend: 1 }, armR: { w: [40, -440], hand: 'relax', bend: -1, front: true },
        head: { ex: { yaw: -0.22, pitch: 0.22, lookX: -0.45, lookY: 0.55, browUp: 0.25, jaw: 0.04 } }, legL: { f: [-70, 0] }, legR: { f: [60, 0] } };
    // the recoil on 2.70: chest back, shoulders up, the face opens; the hand flies to the mouth, the other to the chest
    const recoil = Object.assign({}, base, { lean: -0.1, bend: -0.04, hipY: -432, shrug: 0.7, x: 16,
        head: { dy: 4, ex: { yaw: -0.16, pitch: -0.12, lookX: -0.55, lookY: 0.35, browUp: 1, browIn: 0.7, wide: 0.9, jaw: 0.45, breath: 1 } } });
    const cover = Object.assign({}, recoil, { shrug: 0.5, armR: { w: OP.mouth(-4, 66), hand: 'cover', bend: -1, front: true, ha: 0.15 },
        head: { dy: 4, ex: { yaw: -0.14, pitch: -0.04, lookX: -0.6, lookY: 0.4, browUp: 1, browIn: 0.85, wide: 0.8, jaw: 0.2, breath: 1 } } });
    const chest = Object.assign({}, cover, { armL: { w: OP.chest(18, 176), hand: 'cup', bend: 1, front: true, ha: -0.3 },
        head: { dy: 2, ex: { yaw: -0.1, pitch: 0.06, lookX: -0.62, lookY: 0.48, browUp: 0.95, browIn: 1, wide: 0.6, jaw: 0.12, frown: 0.4, breath: 1 } } });
    const hold = Object.assign({}, chest, { lean: -0.05, shrug: 0.3, head: { dy: 2, ex: { yaw: -0.08, pitch: 0.12, roll: 0.05, lookX: -0.5, lookY: 0.58, browUp: 0.85, browIn: 1, wide: 0.45, jaw: 0.1, frown: 0.5, tear: 0.2, breath: 1 } } });
    return HU.seq([[2.62, base], [2.70, base], [2.84, recoil], [2.98, cover], [3.18, chest], [3.5, hold]], t);
};
F5.shot(2.6866, 3.5821, (ctx, t, lt, dur) => {
    const cam = egCam({ x: egRiverX(0) - EG_RW / 2 + 40, z: -30, h: 2.4, f: 900, hy: 880, px: 260 });
    egWorldBlur(ctx, cam, t, Object.assign({}, EGO, { front: () => -3000, zNear: cam.z + 8, sunX: 240, sunH: 300 }), 6);
    const Lt = Object.assign({}, LT_SUN, { x: -0.45 }), push = easeOut(clamp(lt / dur), 1.6);
    const s = 3.3 + 0.08 * push;
    OP.fig(ctx, 590 - 10 * push, 740 + 755 * s, s, C5.nefret, OP.nefPose, Lt, t, { live: { seed: 3.1, over: 1.2 } });
    egRedGlow(ctx, 600, 1900, 1100, 0.5);
    egDust(ctx, t, 17, 24, 0, 0, W, 1100, '#ffd8a0', 0.28);
}, { grade: 'rgba(60,30,60,0.16)', grain: 0.07, vig: 0.8 });

// ---------------------------------------------------------------- the riverbank under the people
// The V3 world paints the bank as a flat green plane. This lays packed earth over the land side of the bank edge:
// texture, pebbles and straw (shifted with the camera), a wet mud band along the water, tufts, and papyrus and reed
// clumps anchored in WORLD space along the edge (they move correctly with the camera). side: +1 east bank, -1 west.
OP.bankTex = () => W4.cache('OP_bankTex', W, H + 400, c => {
    W4.ground(c, 0, 0, W, H + 400, '#a88c66', '#6a5038', 11, { pebbles: 1100, prints: 70 });
    W4.straw(c, 0, 200, W, H + 400, 600, 12);
    W4.tufts(c, 0, 300, W, H + 400, 90, 13, '#7a7a3a');
});
OP.papyrus = function (ctx, x, y, k, seed, t, a = 1) {
    const r = rngFrom(seed), n = 4 + Math.floor(r() * 5);
    ctx.save(); ctx.globalAlpha = a; ctx.lineCap = 'round';
    for (let i = 0; i < n; i++) {
        const h = (1.3 + r() * 1.4) * k, lean = (r() - 0.5) * 0.5 + 0.06 * Math.sin(t * 1.4 + seed + i), bx = x + (r() - 0.5) * 0.5 * k;
        const tx = bx + Math.sin(lean) * h, ty = y - Math.cos(lean) * h;
        ctx.strokeStyle = r() < 0.5 ? '#4e6a2a' : '#3e5a22'; ctx.lineWidth = Math.max(0.8, 0.035 * k);
        ctx.beginPath(); ctx.moveTo(bx, y); ctx.quadraticCurveTo(bx + Math.sin(lean) * h * 0.4, y - h * 0.55, tx, ty); ctx.stroke();
        if (r() < 0.7) {   // the umbel: a fan of fine rays
            const R = (0.16 + r() * 0.12) * k; ctx.strokeStyle = '#6e8a3a'; ctx.lineWidth = Math.max(0.5, 0.012 * k);
            for (let j = 0; j < 11; j++) { const an = -Math.PI / 2 + lean + (j / 10 - 0.5) * 2.4; ctx.beginPath(); ctx.moveTo(tx, ty); ctx.lineTo(tx + Math.cos(an) * R, ty + Math.sin(an) * R * 0.8); ctx.stroke(); }
            ctx.fillStyle = 'rgba(150,170,80,0.55)'; ctx.beginPath(); ctx.ellipse(tx + Math.sin(lean) * R * 0.3, ty - R * 0.45, R * 0.95, R * 0.42, lean, 0, TAU); ctx.fill();
        } else {           // a reed blade
            ctx.strokeStyle = '#5a7430'; ctx.lineWidth = Math.max(0.6, 0.025 * k); ctx.beginPath(); ctx.moveTo(tx, ty); ctx.lineTo(tx + Math.sin(lean + 0.4) * 0.3 * k, ty - 0.12 * k); ctx.stroke();
        }
    }
    ctx.restore();
};
OP.bank = function (ctx, cam, t, side, cam0, o = {}) {
    const edge = [];
    for (let i = 0; i <= 56; i++) { const Z = cam.z + 0.8 + Math.pow(i / 56, 2.4) * 700, q = egP(cam, egRiverX(Z) + side * EG_RW / 2, 0, Z); if (q) edge.push(q); }
    if (edge.length < 2) return;
    const far = edge[edge.length - 1], ox = side > 0 ? W + 600 : -600;
    const poly = new Path2D(); poly.moveTo(edge[0][0], H + 600); for (const q of edge) poly.lineTo(q[0], q[1]); poly.lineTo(ox, far[1]); poly.lineTo(ox, H + 600); poly.closePath();
    // the texture follows the ground point under the people (o.ref = [X, Z]) as the camera moves
    const ref = o.ref || [egRiverX(cam.z + 6) + side * (EG_RW / 2 + 2), cam.z + 6];
    const q1 = egP(cam, ref[0], 0, ref[1]), q0 = egP(cam0 || cam, ref[0], 0, ref[1]);
    const dx = q1 && q0 ? q1[0] - q0[0] : 0, dy = q1 && q0 ? q1[1] - q0[1] : 0;
    ctx.save(); ctx.clip(poly);
    ctx.drawImage(OP.bankTex(), dx - 0, Math.max(cam.hy - 40, 0) + dy - 200);
    // haze toward the horizon, warm from the sunset
    ctx.fillStyle = lg(ctx, 0, cam.hy, 0, cam.hy + 420, [[0, 'rgba(214,170,140,0.92)'], [0.5, 'rgba(190,140,110,0.35)'], [1, 'rgba(190,140,110,0)']]); ctx.fillRect(0, cam.hy - 10, W, 440);
    // the wet mud band along the water
    ctx.lineJoin = 'round'; ctx.lineCap = 'round';
    for (let i = 0; i < edge.length - 1; i++) { const a = edge[i], b = edge[i + 1]; ctx.strokeStyle = 'rgba(58,36,26,0.6)'; ctx.lineWidth = Math.max(1, 1.6 * a[2]); ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.stroke(); }
    ctx.restore();
    // papyrus and reeds, world-anchored along the edge, far to near
    const z0 = Math.floor((cam.z + (o.near ?? 1.2)) / 0.55), z1 = Math.floor((cam.z + (o.reach || 120)) / 0.55);
    for (let i = z1; i >= z0; i--) {
        const hs = hash(i * 7.31 + side * 3.1); if (hs < (o.skip ?? 0.35)) continue;
        const Z = i * 0.55 + hash(i * 1.7) * 0.4, off = (hash(i * 3.3) - 0.3) * 1.6, q = egP(cam, egRiverX(Z) + side * (EG_RW / 2 - off), 0, Z); if (!q) continue;
        if (q[0] < -200 || q[0] > W + 200) continue;
        const hz = clamp((Z - cam.z) / 260);
        OP.papyrus(ctx, q[0], q[1], q[2], 100 + i, t, 1 - 0.6 * hz);
    }
};

// ---------------------------------------------------------------- S5 · the quay market (5.373 -> 7.164)
// the ripple runs away from the river: the youth nearest the water first (5.40), then the old man (5.50), the
// basket woman (5.62), the mother (5.66), the old woman (5.56 → hand to heart 5.95), the girl hides (6.12), the youth
// clutches his head; the man
// in front points on the clap (5.821) and then puts a hand to his head (6.716)
OP.S5 = {
    oldMan: C5.citizen(52, { elder: true, female: false, over: { hair: 'shaved', grey: 0.7, stubble: 0.4 } }), basket: C5.citizen(58, { female: true, elder: false, child: false, over: { hair: 'bob', collar: false } }),
    youth: C5.citizen(61, { female: false, elder: false, child: false }), oldWoman: C5.citizen(66, { female: true, elder: true, over: { hair: 'veil', veilCol: '#e2d4b4' } }),
    girl: C5.citizen(70, { female: true, child: true }), mother: C5.citizen(74, { female: true, elder: false, child: false, over: { hair: 'bob' } }), front: C5.citizen(3, { female: false, elder: false, child: false, over: { hair: 'crop' } }),
};
OP.ripple = (t, t0, d = 0.26) => easeOut(clamp((t - t0) / d), 2.2);
// a calm market look toward the river, then the reaction (pose b) from t0
OP.react = (a, b, t0, d = 0.3) => t => HU.mix(a, b, smooth(clamp((t - t0) / d)));
OP.calm = (yaw, look, o = {}) => Object.assign({ yaw, armL: OP.hang(-1), armR: OP.hang(1), head: { ex: { yaw: look * 0.4, lookX: look, lookY: 0.1, smile: 0.2 } } }, o);
OP.basket = function (ctx, x, y, s, rot, Lw) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
    W4.basket(ctx, 0, 0, 1, Lw, 7, { fill: 'loaves' });
    ctx.restore();
};
F5.shot(5.3731, 7.1642, (ctx, t, lt, dur) => {
    const p = lt / dur, S5Z = 60;
    const cam = egCam({ x: egRiverX(S5Z) - EG_RW / 2 - 3.5 + 0.8 * p, z: S5Z - 6 + 1.6 * p, h: 1.7, f: 1000, hy: 800, px: -170 });
    egLayer(ctx, 'egS5w', 1.4, c2 => {
        egWorld(c2, cam, t, Object.assign({}, EGO, { front: () => -3000, zNear: cam.z + 4, ominous: 0.14, sunX: 220, sunH: 330 }));
        OP.bank(c2, cam, t, -1, egCam({ x: egRiverX(S5Z) - EG_RW / 2 - 3.5, z: S5Z - 6, h: 1.7, f: 1000, hy: 800, px: -170 }));
        for (const [dx, Z, fr, sd] of [[6, 14, 0.2, 7], [14, 24, -0.25, 8], [4, 9, 2.9, 9], [24, 40, 0.4, 10], [10, 30, 1.4, 12]]) { const q = egP(cam, egRiverX(Z) - EG_RW / 2 + dx, 0, Z + t * 0.4); if (q) egDeadFish(c2, q[0], q[1], q[2] * 0.0022, fr, t, sd); }
    });
    const Lt = LT_SUN, LT = QT.lit(-0.55, '#ffc888', '#1c1030', '#ffd890');
    const S = OP.S5, eyeG = (eye, s, ch) => eye + (ch ? 590 : 755) * s;   // ground y for an eye height
    // the river is to the right: every reaction turns toward it (positive yaw / lookX), the ripple runs away from it
    // far row (soft): the old man shading his eyes, a staff in the other hand; the woman steadying the basket on her head
    egLayer(ctx, 'OP_s5far', 1.2, c2 => {
        const s = 0.95;
        { const x = 800, yG = eyeG(760, s); OP.feet(c2, x, yG, s);
          const om = OP.react(OP.calm(-0.2, 0.3, { lean: 0.04, armL: { w: [-120, -470], hand: 'grip', bend: 1 } }),
            { yaw: -0.1, lean: -0.03, shrug: 0.3, armL: { w: [-120, -470], hand: 'grip', bend: 1 }, armR: { w: K => P4.add(K.face.brow, [92, 4]), hand: 'open', front: true, bend: 1, ha: 0.25 },
              head: { ex: { yaw: 0.3, lookX: 0.75, lookY: 0.05, squint: 0.6, browIn: 0.6, frown: 0.4 } } }, 5.52, 0.36);
          OP.fig(c2, x, yG, s, S.oldMan, om, Lt, t, { live: { seed: 81 }, props: (cx, K, arms, st) => { if (st !== 'back') return; C5.staff(cx, C5.grip(arms.L, K.D.hand), -0.04, 900, { L: OP.L(Lt), crook: 0, w: 12 }); } }); }
        { const x = 450, yG = eyeG(800, s); OP.feet(c2, x, yG, s);
          const bw = OP.react(OP.calm(0.1, 0.3, { armL: { w: K => P4.add(K.face.brow, [-96, -112]), hand: 'grip', front: true, bend: -1 }, armR: { w: K => P4.add(K.face.brow, [100, -112]), hand: 'grip', front: true, bend: 1 } }),
            { yaw: 0.2, lean: -0.06, shrug: 0.5, x: -14, armL: { w: K => P4.add(K.face.brow, [-96, -118]), hand: 'grip', front: true, bend: -1 }, armR: { w: K => P4.add(K.face.brow, [100, -118]), hand: 'grip', front: true, bend: 1 },
              head: { ex: { yaw: 0.35, lookX: 0.8, lookY: 0.15, browUp: 0.9, browIn: 0.5, wide: 0.7, jaw: 0.2 } } }, 5.64, 0.3);
          OP.fig(c2, x, yG, s, S.basket, bw, Lt, t, { live: { seed: 82 }, props: (cx, K, arms, st) => { if (st !== 'front') return; const top = P4.add(K.face.brow, [4, -128]); const wob = Math.sin(t * 9) * 0.05 * OP.ripple(t, 5.64); OP.basket(cx, top[0], top[1], 1.0, wob, LT.Lw); } }); }
    });
    // mid row: the old woman (her hand to her heart); the youth nearest the water who sees it first and clutches his head
    { const s = 1.3;
      { const x = 640, yG = eyeG(840, s); OP.feet(ctx, x, yG, s);
        const ow = OP.react(OP.calm(0.1, 0.3, { lean: 0.05, bend: 0.12 }), { yaw: 0.05, lean: -0.04, bend: 0.1, shrug: 0.4, armR: { w: OP.chest(-10, 182), hand: 'cup', front: true, bend: -1, ha: -0.4 }, armL: { w: OP.chest(30, 120), hand: 'relax', front: true, bend: 1 },
            head: { ex: { yaw: 0.25, pitch: 0.08, lookX: 0.6, lookY: 0.2, browUp: 0.9, browIn: 0.9, jaw: 0.3, frown: 0.5 } } }, 5.60, 0.42);
        OP.fig(ctx, x, yG, s, S.oldWoman, ow, Lt, t, { live: { seed: 83 } }); }
      { const x = 960, yG = eyeG(800, s * 1.05); OP.feet(ctx, x, yG, s * 1.05);
        const yo = OP.react(OP.calm(0.3, 0.6, { lean: 0.1 }), { yaw: 0.35, lean: -0.16, x: -50, hipY: -430, shrug: 0.9, armL: { w: K => P4.add(K.face.brow, [-62, -34]), hand: 'open', front: true, bend: -1, ha: -0.3 }, armR: { w: K => P4.add(K.face.brow, [66, -30]), hand: 'open', front: true, bend: 1, ha: 0.3 },
            legL: { f: [-110, 0] }, legR: { f: [20, 0] }, head: { ex: { yaw: 0.3, pitch: -0.1, lookX: 0.8, lookY: 0.25, browUp: 1, browIn: 0.6, wide: 1, jaw: 0.55 } } }, 5.40, 0.24);
        OP.fig(ctx, x, yG, s * 1.05, S.youth, yo, Lt, t, { live: { seed: 84, over: 1.3 } }); } }
    // front: the mother pulls her daughter in, her arm around the girl's shoulders; the girl turns her face into her side
    { const s = 1.85, mx = 300, gx = 512, yG = eyeG(900, s);
      const pull = smooth(clamp((t - 5.74) / 0.35));
      P4.contact(ctx, mx, yG + 8, 170 * s, 28 * s, 0.4);
      const girlPose = tt => { const h = smooth(clamp((tt - 6.12) / 0.35)), pl = smooth(clamp((tt - 5.74) / 0.35));
          return { x: -40 * pl, yaw: lerp(0.15, -0.25, h), lean: -0.04 * pl,
              armL: { w: K => [K.S.hipL[0] - 8, K.S.hipL[1] + 74], hand: h > 0.5 ? 'grip' : 'relax', bend: 1 }, armR: { w: K => [K.S.hipR[0] + 8, K.S.hipR[1] + 78], hand: 'relax', bend: -1 },
              head: { ex: { yaw: lerp(0.35, -0.55, h), pitch: 0.12 * h, lookX: lerp(0.7, -0.3, h), lookY: 0.1, browUp: 0.6, browIn: 0.5 + 0.3 * h, squint: 0.5 * h, jaw: 0.12 * (1 - h) } } }; };
      const gs = s * 0.92, gx1 = gx - 30 * pull; P4.contact(ctx, gx1, yG + 10, 110 * gs, 22 * gs, 0.4);
      OP.fig(ctx, gx1, yG + 12, gs, S.girl, girlPose, Lt, t, { live: { seed: 85 } });
      // the girl's far shoulder on screen, in the mother's figure space: the mother's arm goes around her and the hand
      // settles on it (the mother is drawn after her, a half-step nearer the camera)
      const gl = LIVE.pose(girlPose, t, { seed: 85, P: S.girl }).pose, KG = HU.skel(S.girl, HU.pose(gl), t);
      const gq = [KG.S.shL, KG.S.shR].map(q => [gx1 + q[0] * gs, yG + 12 + q[1] * gs]).sort((u, v) => v[0] - u[0])[0];
      const gSh = [(gq[0] - 8 - mx) / s, (gq[1] - 4 - yG) / s];
      const mo = OP.react(OP.calm(0.2, 0.4), { yaw: 0.3, lean: -0.05, shrug: 0.5, armR: { w: () => gSh, hand: 'cup', front: true, bend: -1, ha: -0.4 }, armL: { w: OP.chest(-10, 170), hand: 'cup', front: true, bend: 1 },
          head: { ex: { yaw: 0.35, lookX: 0.7, lookY: 0.15, browUp: 0.95, browIn: 0.8, wide: 0.6, jaw: 0.25, frown: 0.3 } } }, 5.70, 0.36);
      OP.fig(ctx, mx, yG, s, S.mother, mo, Lt, t, { live: { seed: 86 } }); }
    // the man in front, cut by the frame: a hand flies to his mouth on the clap (5.821), then to his head (6.716)
    { const s = 2.7, x = 130, yG = 860 + 755 * s;
      const fr = t => { const pt = smooth(clamp((t - 5.70) / 0.2)), hd = smooth(clamp((t - 6.62) / 0.28));
          const p0 = OP.calm(0.35, 0.5, { lean: 0.02 });
          const p1 = { yaw: 0.4, lean: -0.07, shrug: 0.6, x: -10, armL: OP.hang(-1), armR: { w: OP.mouth(-4, 66), hand: 'cover', front: true, bend: -1, ha: 0.15 }, head: { dy: 4, ex: { yaw: 0.42, pitch: -0.08, lookX: 0.85, lookY: 0.15, browUp: 1, browIn: 0.7, wide: 0.9, jaw: 0.4, breath: 1 } } };
          const p2 = Object.assign({}, p1, { lean: -0.03, shrug: 0.4, armR: { w: OP.chest(-6, 168), hand: 'cup', front: true, bend: -1, ha: -0.3 }, armL: { w: K => P4.add(K.face.brow, [-96, -40]), hand: 'open', front: true, bend: -1, ha: -0.4 }, head: { ex: { yaw: 0.3, pitch: -0.05, lookX: 0.6, lookY: 0.05, browUp: 0.9, browIn: 1, jaw: 0.18, frown: 0.6 } } });
          return HU.mix(HU.mix(p0, p1, pt), p2, hd); };
      OP.fig(ctx, x, yG, s, S.front, fr, Lt, t, { live: { seed: 87, over: 1.2 } }); }
    // a soft foreground: the stall's striped awning and its pole at the right edge
    egLayer(ctx, 'egS5fg', 7, c2 => { egStaff(c2, 1040, -40, 1060, 1960, 60); c2.fillStyle = lg(c2, 0, 0, 0, 240, [[0, '#a8342a'], [0.5, '#e8d8b8'], [1, '#a8342a']]); c2.beginPath(); c2.moveTo(780, -20); c2.lineTo(1100, -20); c2.lineTo(1100, 150); c2.quadraticCurveTo(940, 200, 780, 120); c2.closePath(); c2.fill(); });
    egRedGlow(ctx, 1080, 1300, 900, 0.45);
    egDust(ctx, t, 29, 30, 0, 300, W, 1200, '#ffe0a0', 0.3);
}, { grade: 'rgba(50,40,90,0.16)', grain: 0.07, vig: 0.8 });

// ---------------------------------------------------------------- S6 · Meryt and Kha (7.164 -> 9.403)
// Kha leans out over the red water; his mother's hand shoots out (7.38), grabs him and on the clap (7.612) pulls him
// back against her. Her hands land ON his body (targets from his own skeleton) and his hands close on her forearm.
// Layering: Meryt, then Kha over her, then Meryt again clipped to her forearms and hands, then Kha's hands again.
OP.kha = function (t, pull, cling) {
    return tt => {
        const pl = pull(tt), cl = cling(tt);
        return { yaw: lerp(-0.35, 0.1, pl), lean: lerp(0.32, -0.04, pl), bend: lerp(0.18, 0.02, pl), x: lerp(-60, 0, pl),
            armL: { w: [lerp(-150, -46, pl), lerp(-470, -458, pl)], hand: pl > 0.5 ? 'grip' : 'open', front: true, bend: 1, ha: -0.2 }, armR: { w: [lerp(-60, 30, pl), lerp(-400, -466, pl)], hand: pl > 0.5 ? 'grip' : 'relax', front: true, bend: -1 },
            legL: { f: [-50, 0] }, legR: { f: [40, 0] },
            head: { ex: { yaw: lerp(-0.4, 0.4 * cl, pl), pitch: lerp(0.28, 0.1, pl), lookX: lerp(-0.6, 0.4, cl), lookY: lerp(0.6, -0.1, pl), browUp: lerp(0.3, 0.5, pl), browIn: 0.35 + 0.3 * cl, wide: 0.6 * pl * (1 - cl), jaw: 0.25 * pl * (1 - cl), squint: 0.45 * cl, frown: 0.4 * cl } } };
    };
};
OP.meryt = function (KX, Kfn, kOff, kS, mS, reach, pull, look) {
    // her hand targets in her own figure space, from Kha's skeleton (drawn at kOff, scale kS) at the same time
    const toM = (q) => [(kOff[0] + q[0] * kS) / mS, (kOff[1] + q[1] * kS) / mS];
    return tt => {
        const K = HU.skel(C5.kha, HU.pose(Kfn(tt)), tt), rc = reach(tt), pl = pull(tt), lk = look(tt);
        const chest = toM(P4.v(P4.add(K.S.shR, [4, 40]), K.at(-20, 118), pl)), belly = toM(K.at(10, 40));
        return { yaw: -0.3, lean: lerp(0.18, -0.02, pl), bend: lerp(0.1, 0.04, pl), hipY: -442, x: lerp(30, 0, pl), shrug: 0.4 * pl,
            armR: { w: [lerp(120, chest[0], rc), lerp(-400, chest[1], rc)], hand: rc > 0.6 ? 'grip' : 'open', front: true, bend: -1, ha: 0.3 },
            armL: { w: [lerp(-84, belly[0], pl), lerp(-388, belly[1], pl)], hand: pl > 0.5 ? 'cup' : 'relax', front: true, bend: 1, ha: -0.4 },
            head: { ex: { yaw: lerp(-0.35, -0.15, pl) + 0.25 * lk, pitch: 0.1 + 0.18 * lk, roll: -0.06 * lk, lookX: lerp(-0.55, -0.4, pl) + 0.5 * lk, lookY: lerp(0.4, 0.15, pl) + 0.35 * lk,
                browUp: 0.8, browIn: 0.9, frown: 0.5, wide: 0.5 * pl * (1 - lk), jaw: 0.12 + 0.1 * pl * (1 - lk), breath: 1 } } };
    };
};
OP.pair = function (ctx, x, yG, s, t, reach, pull, cling, look, Lt, o = {}) {
    const kS = s * 0.95, kOff = [lerp(o.k0 ?? -330, -130, pull(t)) * s, 26 * s];   // Kha in front of her, to her right (screen left)
    const Kfn = OP.kha(t, pull, cling), Mfn = OP.meryt(0, Kfn, kOff, kS, s, reach, pull, look);
    const L = OP.L(Lt), kx = x + kOff[0], ky = yG + kOff[1], ko = { L, live: { seed: 41 } }, mo = { L, live: { seed: 31 } };
    P4.contact(ctx, x, yG + 4 * s, 170 * s, 30 * s, 0.45); P4.contact(ctx, kx, ky + 4 * s, 110 * s, 22 * s, 0.4);
    HU.drawLive(ctx, x, yG, s, C5.meryt, Mfn, Lt, t, mo);
    HU.drawLive(ctx, kx, ky, kS, C5.kha, Kfn, Lt, t, ko);
    // her forearms and hands over him: the same drawing, clipped to discs along her forearms
    const { pose } = LIVE.pose(Mfn, t, { seed: 31, P: C5.meryt });
    const K = HU.skel(C5.meryt, HU.pose(pose), t), clip = new Path2D();
    for (const [sd, key] of [[-1, 'armL'], [1, 'armR']]) { const A = HU.armGeo(K, sd, HU.pose(pose)[key], t); for (let u = 0.35; u <= 1.01; u += 0.13) { const q = P4.v(A.E, A.Wr, u); clip.moveTo(x + q[0] * s + 40 * s, yG + q[1] * s); clip.arc(x + q[0] * s, yG + q[1] * s, 40 * s, 0, TAU); } const hq = C5.grip(A, K.D.hand); clip.moveTo(x + hq[0] * s + 60 * s, yG + hq[1] * s); clip.arc(x + hq[0] * s, yG + hq[1] * s, 60 * s, 0, TAU); }
    ctx.save(); ctx.clip(clip); HU.drawLive(ctx, x, yG, s, C5.meryt, Mfn, Lt, t, mo); ctx.restore();
    // his hands on her forearm, on top again
    if (pull(t) > 0.3) { const kp = LIVE.pose(Kfn, t, { seed: 41, P: C5.kha }).pose, KK = HU.skel(C5.kha, HU.pose(kp), t), c2 = new Path2D();
        for (const [sd, key] of [[-1, 'armL'], [1, 'armR']]) { const A = HU.armGeo(KK, sd, HU.pose(kp)[key], t), hq = C5.grip(A, KK.D.hand); c2.moveTo(kx + hq[0] * kS + 52 * kS, ky + hq[1] * kS); c2.arc(kx + hq[0] * kS, ky + hq[1] * kS, 52 * kS, 0, TAU); }
        ctx.save(); ctx.clip(c2); HU.drawLive(ctx, kx, ky, kS, C5.kha, Kfn, Lt, t, ko); ctx.restore(); }
};
const OP_S6Z = 30, OP_S6X = egRiverX(OP_S6Z) + EG_RW / 2 + 2.0;
F5.shot(7.1642, 8.0597, (ctx, t, lt, dur) => {
    const p = lt / dur;
    const cam = egCam({ x: OP_S6X - 0.3 * p, z: OP_S6Z - 0.6 * p, h: 1.3, f: 950, hy: 820, px: 230 });
    egLayer(ctx, 'egS6w', 2.2, c2 => { egWorld(c2, cam, t, Object.assign({}, EGO, { front: () => -3000, zNear: cam.z + 3, ominous: 0.18, sunX: 300, sunH: 300 }));
        OP.bank(c2, cam, t, 1, egCam({ x: OP_S6X, z: OP_S6Z, h: 1.3, f: 950, hy: 820, px: 230 }), { near: 7 }); });
    for (const [dx, Z, fr, sd] of [[-3, 6, 0.25, 3], [-8, 12, -0.3, 4], [-5, 20, 2.8, 11]]) { const q = egP(cam, egRiverX(OP_S6Z) + EG_RW / 2 + dx, 0, OP_S6Z + Z + t * 0.3); if (q) egDeadFish(ctx, q[0], q[1], q[2] * 0.0022, fr, t, sd); }
    const reach = tt => easeOut(clamp((tt - 7.36) / 0.2), 2), pull = tt => smooth(clamp((tt - 7.58) / 0.3)), cling = () => 0, look = () => 0;
    OP.pair(ctx, 760, 2080, 1.9, t, reach, pull, cling, look, LT_SUN, { k0: -235 });
    egRedGlow(ctx, 900, 1900, 1000, 0.45);
}, { grade: 'rgba(50,30,70,0.18)', grain: 0.07, vig: 0.8 });
F5.shot(8.0597, 9.4030, (ctx, t, lt, dur) => {
    const p = lt / dur;
    const cam = egCam({ x: egRiverX(20) + EG_RW / 2 + 0.5, z: 0, h: 1.5, f: 950, hy: 800, px: 380 });
    egLayer(ctx, 'egS6bw', 3.5, c2 => {
        egWorld(c2, cam, t, Object.assign({}, EGO, { front: () => -3000, zNear: cam.z + 6, ominous: 0.22, sunX: 320, sunH: 300 }));
        OP.bank(c2, cam, t, 1, cam);
        const up = t > 8.06 ? easeOut(clamp((t - 8.06) / 0.45), 2.2) : 0;
        egFisher(c2, 250, 990, 0.5, t, up);
        for (const [fx_, fy, fs, fr, sd] of [[420, 1060, 0.35, 0.2, 5], [130, 1120, 0.45, -0.3, 6]]) egDeadFish(c2, fx_, fy, fs, fr, t, sd);
    });
    // closer: he turns his face into her on the clap (8.508); on the bar (8.955) she looks down at him and draws him in
    const one = () => 1, cling = tt => smooth(clamp((tt - 8.46) / 0.32)), look = tt => smooth(clamp((tt - 8.93) / 0.34));
    const s = 2.4 + 0.05 * p;
    OP.pair(ctx, 720 + 6 * p, 560 + 755 * s, s, t, one, one, cling, look, LT_SUN);
    egRedGlow(ctx, 900, 1800, 900, 0.4);
    egDust(ctx, t, 31, 22, 0, 0, W, 1200, '#ffd8a0', 0.26);
}, { grade: 'rgba(50,30,70,0.18)', grain: 0.07, vig: 0.8 });

// ---------------------------------------------------------------- S7 · Pharaoh (9.403 -> 12.537)
// a low angle across the terrace: he watches the river; on the clap (10.299) his eyes come to us, the head follows.
// Closer (10.746, hook pass 2): the chin lifts; on the clap (11.194) the refusal: the shoulder leads, the elbow lifts,
// the forearm swings up, the wrist trails and sets, the fingers open last (palm out); on 11.70 he turns away.
// he keeps the crook of the hook shot in his left hand, resting on his shoulder (the same grip as S1)
OP.crookArm = { w: K => K.at(-22, 104), hand: 'grip', bend: 1, front: true, ha: 0.25 };
OP.crookProps = (L, t) => (c, K, arms, st) => { if (st === 'back') OP.heqa(c, C5.grip(arms.L, K.D.hand), -0.4 + 0.02 * Math.sin(t * 1.3), 300, L, -1); };
OP.phA = t => {
    const look = smooth(clamp((t - 10.24) / 0.42)), eyes = smooth(clamp((t - 10.20) / 0.16));
    return { yaw: lerp(-0.35, -0.12, look), lean: -0.03, hipY: -442, armL: OP.crookArm, armR: { w: [104, -404], hand: 'relax', bend: -1, ha: 0.15 },
        head: { ex: { yaw: lerp(-0.5, -0.04, look), pitch: lerp(0.06, -0.1, look), lookX: lerp(-0.75, 0.02, eyes), lookY: lerp(0.3, 0.0, eyes), smile: 0.1, browDown: 0.3 * look, squint: 0.15 + 0.15 * look, press: 0.3 * look } } };
};
OP.phB = t => {
    const lift = smooth(clamp((t - 10.75) / 0.26)), stop = smooth(clamp((t - 11.12) / 0.2)), open = smooth(clamp((t - 11.26) / 0.16)), away = smooth(clamp((t - 11.72) / 0.5)), eyes = smooth(clamp((t - 11.66) / 0.14));
    const handUp = [lerp(92, 150, stop), lerp(-394, -720, stop)];
    return { yaw: lerp(-0.1, -0.05, stop) + 0.5 * away, lean: -0.03 - 0.02 * stop, shrug: 0.25 * stop * (1 - away), hipY: -442,
        armL: OP.crookArm,
        armR: { w: [lerp(handUp[0], 84, away), lerp(handUp[1], -392, away)], hand: open > 0.5 && away < 0.5 ? 'open' : 'relax', bend: stop > 0.3 && away < 0.6 ? 1 : -1, front: true, ha: lerp(0.4, -0.3, open) * (1 - away) },
        head: { ex: { yaw: lerp(0, -0.1, stop) + 0.55 * away, pitch: -0.14 * lift + 0.06 * away, roll: 0.03 * lift, lookX: lerp(0.02, 0.6, eyes), lookY: -0.02 + 0.1 * away, browDown: 0.5 * stop, squint: 0.2 + 0.2 * stop, press: 0.5 * stop, frown: 0.2 * stop, smile: 0.1 * (1 - stop) } } };
};
F5.shot(9.4030, 10.7463, (ctx, t, lt, dur) => {
    const p = lt / dur, cam = egCam({ x: 150, z: -150, h: 95, f: 1100, hy: 900, px: -120 });
    egWorldBlur(ctx, cam, t, Object.assign({ front: () => -3000, zNear: cam.z + 120, ominous: 0.35 }, EGO, { sunX: 200, sunH: 330 }), 3);
    egTerrace(ctx, t, { y: 1620 });
    const s = 2.25 - 0.03 * p;
    OP.fig(ctx, 640 - 12 * p, 760 + 755 * s, s, C4.pharaoh, OP.phA, LT_RED, t, { live: { seed: 7, gazeAmt: 0.4 }, props: OP.crookProps(OP.L(LT_RED), t) });
    egFgColumn(ctx, 40, 200, 40, 1950, t);
    egRedGlow(ctx, 400, 1920, 1200, 0.6);
    egDust(ctx, t, 23, 22, 0, 200, W, 1100, '#ffd0a0', 0.25);
}, { grade: 'rgba(60,20,40,0.2)', grain: 0.07, vig: 0.8 });
F5.shot(10.7463, 12.5373, (ctx, t, lt, dur) => {
    const p = lt / dur, cam = egCam({ x: 300, z: -150, h: 96, f: 1100, hy: 700 });
    egWorldBlur(ctx, cam, t, Object.assign({ front: () => -3000, zNear: cam.z + 110, ominous: 0.45 + 0.2 * p }, EGO, { sunX: 640, sunH: 220 }), 4);
    const s = 3.2, away = smooth(clamp((t - 11.72) / 0.5));
    OP.fig(ctx, 430 - 40 * away + 8 * p, 700 + 755 * s, s, C4.pharaoh, OP.phB, LT_RED, t, { live: { seed: 7, gazeAmt: 0.4, over: 1.2 }, props: OP.crookProps(OP.L(LT_RED), t) });
    egRedGlow(ctx, 640, 1920, 1200, 0.65);
    egDust(ctx, t, 37, 22, 0, 200, W, 1100, '#ffd0a0', 0.25);
}, { grade: 'rgba(60,20,40,0.22)', grain: 0.07, vig: 0.8 });

// ---------------------------------------------------------------- S1 · Pharaoh, the hook (0 -> 1.791)
// The V3 hook rebuilt on the painted rig so Pharaoh is the same man as in S7: a 3/4 close-up on his terrace, the
// crook and flail held across his chest. On 0.448 his eyes go down to the river, the head follows (0.52-1.0) and the
// chin settles; the rack (0.56-1.42) hands focus from his face to the Nile while he slides to a soft right edge.
// the crook (heqa): gold and lapis bands, the hook curls outward; the flail (nekhakha): a banded handle and three
// strands of beads that hang from its top and swing with the body
OP.heqa = function (c, p, ang, len, L, flip = 1) {
    const d = [Math.sin(ang), -Math.cos(ang)], n = [-d[1], d[0]], top = P4.add(p, P4.mul(d, len * 0.86)), bot = P4.add(p, P4.mul(d, -len * 0.14)), w = 15;
    c.save(); c.lineCap = 'butt';
    const nb = 14; for (let i = 0; i < nb; i++) { const a = P4.v(bot, top, i / nb), b = P4.v(bot, top, (i + 1) / nb); c.strokeStyle = i % 2 ? '#1f3a8a' : '#d9a83c'; c.lineWidth = w; c.beginPath(); c.moveTo(a[0], a[1]); c.lineTo(b[0], b[1]); c.stroke(); }
    // the hook: a quarter-turn loop from the top, banded too
    const r = 34, c0 = P4.add(top, P4.mul(n, flip * r)), a0 = Math.atan2(top[1] - c0[1], top[0] - c0[0]);
    for (let i = 0; i < 8; i++) { c.strokeStyle = i % 2 ? '#1f3a8a' : '#d9a83c'; c.lineWidth = w; c.beginPath(); c.arc(c0[0], c0[1], r, a0 + flip * i * 0.42, a0 + flip * (i + 1) * 0.42, flip < 0); c.stroke(); }
    // a lit edge and an ink edge along the shaft
    const lit = (n[0] * -L[0] + n[1] * -L[1]) > 0 ? 1 : -1;
    c.strokeStyle = 'rgba(255,236,180,0.55)'; c.lineWidth = 3.5; c.beginPath(); c.moveTo(bot[0] + n[0] * lit * 4, bot[1] + n[1] * lit * 4); c.lineTo(top[0] + n[0] * lit * 4, top[1] + n[1] * lit * 4); c.stroke();
    c.strokeStyle = col(EG_INK, 0.55); c.lineWidth = 2; for (const sg of [-1, 1]) { c.beginPath(); c.moveTo(bot[0] + n[0] * sg * w * 0.5, bot[1] + n[1] * sg * w * 0.5); c.lineTo(top[0] + n[0] * sg * w * 0.5, top[1] + n[1] * sg * w * 0.5); c.stroke(); }
    c.restore();
};
OP.flail = function (c, p, ang, len, L, t, sway = 0) {
    const d = [Math.sin(ang), -Math.cos(ang)], n = [-d[1], d[0]], top = P4.add(p, P4.mul(d, len * 0.8)), bot = P4.add(p, P4.mul(d, -len * 0.2)), w = 13;
    c.save(); c.lineCap = 'butt';
    for (let i = 0; i < 8; i++) { const a = P4.v(bot, top, i / 8), b = P4.v(bot, top, (i + 1) / 8); c.strokeStyle = i % 2 ? '#1f3a8a' : '#d9a83c'; c.lineWidth = w; c.beginPath(); c.moveTo(a[0], a[1]); c.lineTo(b[0], b[1]); c.stroke(); }
    // three strands of beads hanging from the top, each a little behind the other in its swing
    for (let k = 0; k < 3; k++) {
        const sw = sway + 0.06 * Math.sin(t * 2.1 + k * 0.9), base = P4.add(top, P4.mul(n, (k - 1) * 9));
        let q = base;
        for (let j = 0; j < 9; j++) {
            const a = Math.PI / 2 + 0.55 + sw * (1 + j * 0.12) - k * 0.12, nx = q[0] + Math.cos(a) * 17, ny = q[1] + Math.sin(a) * 17;
            c.fillStyle = j % 3 === 2 ? '#c8402a' : (j % 2 ? '#1f3a8a' : '#d9a83c');
            c.beginPath(); c.ellipse((q[0] + nx) / 2, (q[1] + ny) / 2, 8.5, 6, a, 0, TAU); c.fill();
            c.strokeStyle = col(EG_INK, 0.5); c.lineWidth = 1.4; c.stroke();
            q = [nx, ny];
        }
    }
    c.strokeStyle = col(EG_INK, 0.55); c.lineWidth = 2; for (const sg of [-1, 1]) { c.beginPath(); c.moveTo(bot[0] + n[0] * sg * w * 0.5, bot[1] + n[1] * sg * w * 0.5); c.lineTo(top[0] + n[0] * sg * w * 0.5, top[1] + n[1] * sg * w * 0.5); c.stroke(); }
    c.restore();
};
OP.ph1 = t => {
    const eyes = smooth(clamp((t - 0.448) / 0.1)), head = smooth(clamp((t - 0.52) / 0.5)), settle = smooth(clamp((t - 1.05) / 0.4));
    return { yaw: lerp(-0.34, -0.44, head), lean: -0.02, hipY: -442, shrug: 0.06,
        armL: { w: K => K.at(-22, 104), hand: 'grip', bend: 1, front: true, ha: 0.25 },
        armR: OP.hang(1),
        head: { ex: { yaw: lerp(-0.34, -0.6, head), pitch: lerp(-0.1, 0.07, head) - 0.03 * settle, lookX: lerp(lerp(0.0, -0.8, eyes), -0.45, head), lookY: lerp(-0.02, 0.34, eyes) - 0.06 * head,
            smile: 0.14 + 0.06 * settle, asym: 0.35, squint: 0.14 + 0.12 * head, browDown: 0.08 + 0.1 * settle, press: 0.2 + 0.15 * settle, blink: t > 0.45 && t < 0.53 ? 1 - Math.abs((t - 0.49) / 0.04) : 0 } } };
};
F5.shot(0, 1.7910, (ctx, t, lt, dur) => {
    const k = s1Rack(t), push = easeOut(clamp(t / 0.56), 2);
    const cam = egCam({ x: 330 - 46 * k, z: -120 + 26 * k + 8 * push, h: 96 - 6 * k, f: 1120, hy: 650 + 20 * k, px: -40 * k });
    egLayer(ctx, 'egS1w', lerp(9, 0.0, k), c2 => {
        egWorld(c2, cam, t, Object.assign({ front: egFrontS1, zNear: cam.z + 150 }, EGO));
        egBirds(c2, t, -160 + 40 * t / 1.791, 430, 7, { vx: 95, s: 1.1, c: '#22162a' });
        egTerrace(c2, t, { y: 1450 + 40 * k });
    });
    godRays(ctx, EGO.sunX - 40 * k, 650 + 20 * k - EGO.sunH, 14, 1500, t, '#ffd8a0', 0.10 + 0.06 * k, Math.PI * 0.9, Math.PI * 0.55, 5);
    egDust(ctx, t, 11, 60, 0, 200, W, 1300, '#ffe2a8', 0.4);
    const s = lerp(4.0, 4.5, k) + 0.08 * push, x = lerp(590, 960, k) + 10 * push, eye = lerp(660, 720, k) - 8 * push, Lt = LT_SUN, L = OP.L(Lt);
    egLayer(ctx, 'egS1p', lerp(0, 5.5, k), c2 => {
        OP.fig(c2, x, eye + 755 * s, s, C4.pharaoh, OP.ph1, Lt, t, { live: { seed: 7, gazeAmt: 0.25, over: 1.1 }, props: (c, K, arms, st) => {
            if (st !== 'back') return;
            OP.heqa(c, C5.grip(arms.L, K.D.hand), -0.4 + 0.02 * Math.sin(t * 1.3), 300, L, -1);
        } });
    });
    egFlare(ctx, EGO.sunX - 40 * k, 650 + 20 * k - EGO.sunH, 0.6 * k);
}, { grade: 'rgba(40,50,110,0.14)', grain: 0.07, vig: 0.8 });
