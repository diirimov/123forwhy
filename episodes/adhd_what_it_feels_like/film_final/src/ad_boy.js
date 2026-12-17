// ============================================================================
// WHAT ADHD FEELS LIKE · the protagonist (Theo, 16) on the cs_face / cs_body rig.
//   identity: messy dark-brown hair built from individual locks (a cowlick at the crown, a fringe that falls in three
//   directions), warm brown eyes, freckles across the nose and cheeks, thick brows with a small notch in the screen-right
//   one, an oversized muted-teal hoodie with cream drawstrings.
//   Hooks called by the rig: adHairBack / adHairFront (P.hair === 'messy'), adSkinExtra (P.boy), adHoodieBust /
//   adHoodCollar (outfit 'hoodie'), window.AD_REFL (pupil reflections, set by a shot).
// ============================================================================
'use strict';
CS_SKIN.theo = { base: '#eec3a2', light: '#fde3ca', dark: '#a0664a', shadow: '#c58a6c', blush: '#e88f78', lip: '#c48672', lipL: '#dba692', lipD: '#8a5244', brow: '#2c1a12' };
CS_PERS.theo = { name: 'Theo', boy: true, skin: CS_SKIN.theo, w: 1.0, jaw: 1.08, chin: 1.07, eyeS: 1.13, eyeX: 1.0, eyeTilt: -0.02, iris: '#96602c', irisD: '#3c2010',
    browT: 1.5, browArch: 0.6, browNotch: 1, noseW: 1.02, noseL: 1.0, lipW: 1.16, lipT: 0.8, female: false, lashes: 0.45, age: 0, freckles: 0,
    hair: 'messy', hairCol: '#3e2618', hairHi: '#96623c', hairD: '#170c07', seed: 53, bodyW: 1.06 };
CS_OUTFIT.hoodie = { c: '#4d918c', hi: '#8cc8bc', d: '#1f4d54', neck: 'hood', string: '#efe6d2' };
CS_SLEEVE.hoodie = { rib: true };
// light rigs of this film: amber key against teal shadow
CS_LT.amber  = { x: 0.62, y: -0.3, key: '#ffdcae', amb: '#2c5a62', rim: '#ffd29a', rimK: 1.0, k: 1.05, warm: 1, cool: '#58b4b8' };
CS_LT.amberL = { x: -0.62, y: -0.3, key: '#ffdcae', amb: '#2c5a62', rim: '#ffd29a', rimK: 1.0, k: 1.05, warm: 1, cool: '#58b4b8' };
CS_LT.screen = { x: -0.5, y: 0.1, key: '#cfe4ff', amb: '#33284e', rim: '#9fc6ff', rimK: 1.0, k: 0.95, warm: 0.2, cool: '#8a6cff' };
CS_LT.mind   = { x: 0.3, y: -0.4, key: '#ffe0c0', amb: '#2a1c58', rim: '#7ce8ff', rimK: 1.25, k: 0.9, warm: 0.5, cool: '#a070ff' };

// ---------------------------------------------------------------- skin: freckles, teal bounce, specular
function adSkinExtra(ctx, F, lx) {
    const { P, ex, S, rot, Lt, out } = F;
    const xs = out.map(p => p[0]), x0 = Math.min(...xs), x1 = Math.max(...xs), cx = (x0 + x1) / 2, hw = (x1 - x0) / 2;
    const cool = Lt.cool || '#58b4b8', kd = Math.sign(lx || 1), sx = cx - kd * hw * 1.02;
    // form: the far half of the face turns away from the key; the nose casts a soft shadow; sockets, lip and chin planes
    ctx.fillStyle = lgr(ctx, cx + kd * hw * 0.1, 0, sx, 0, [[0, csA(S.shadow, 0)], [0.55, csA(S.shadow, 0.3)], [1, csA(S.dark, 0.5)]]); ctx.fillRect(-300, -300, 600, 600);
    { const a = rot(-kd * 7, -26, csSurfZ(0, -26, P) + 6), b = rot(-kd * 13, 40, csSurfZ(0, 40, P) + 16), c = rot(-kd * 30, 66, csSurfZ(-kd * 30, 66, P) + 4), d = rot(-kd * 26, -6, csSurfZ(-kd * 26, -6, P));
      { const mx = (a[0] + c[0]) / 2 - kd * 3, my = (a[1] + c[1]) / 2 + 6; ctx.save(); ctx.translate(mx, my); ctx.rotate(Math.atan2(c[1] - a[1], c[0] - a[0]) - Math.PI / 2); ctx.scale(0.36, 1); ctx.fillStyle = rgr(ctx, 0, 0, 2, 52, [[0, csA(S.shadow, 0.5)], [1, csA(S.shadow, 0)]]); ctx.beginPath(); ctx.arc(0, 0, 52, 0, TAU); ctx.fill(); ctx.restore(); }
      const n = rot(-kd * 6, 84, csSurfZ(0, 84, P)); ctx.fillStyle = rgr(ctx, n[0], n[1], 2, 26, [[0, csA(S.dark, 0.32)], [1, csA(S.dark, 0)]]); ellipse(ctx, n[0], n[1], 30, 12); ctx.fill();
      const l = rot(0, 128, csSurfZ(0, 128, P)); ctx.fillStyle = rgr(ctx, l[0], l[1], 2, 30, [[0, csA(S.shadow, 0.4)], [1, csA(S.shadow, 0)]]); ellipse(ctx, l[0], l[1], 34, 10); ctx.fill();
      for (const sd of [-1, 1]) { const e = rot(sd * 52, -14, csSurfZ(sd * 52, -14, P)); ctx.fillStyle = rgr(ctx, e[0], e[1], 4, 44, [[0, csA(S.shadow, 0.26)], [1, csA(S.shadow, 0)]]); ellipse(ctx, e[0], e[1], 48, 22); ctx.fill(); }
      const br = rot(kd * 4, 4, csSurfZ(0, 4, P) + 14), bt = rot(kd * 5, 56, csSurfZ(0, 56, P) + 22); ctx.strokeStyle = csA(S.light, 0.6); ctx.lineWidth = 5; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(br[0], br[1]); ctx.lineTo(bt[0], bt[1]); ctx.stroke();
      ctx.fillStyle = csA('#fff6ea', 0.6); ellipse(ctx, bt[0] + kd * 1, bt[1] + 5, 5, 4); ctx.fill(); }
    // cool bounce on the shadow side (teal against the amber key)
    ctx.fillStyle = rgr(ctx, sx, 30, 4, hw * 0.85, [[0, csA(cool, 0.34)], [0.6, csA(cool, 0.1)], [1, csA(cool, 0)]]); ctx.fillRect(-300, -300, 600, 600);
    // a warmer nose and ears (blood under thin skin)
    const nt = rot(0, 62, csSurfZ(0, 62, P) + 22);
    ctx.fillStyle = rgr(ctx, nt[0], nt[1], 2, 30, [[0, csA(S.blush, 0.3)], [1, csA(S.blush, 0)]]); ctx.fillRect(nt[0] - 40, nt[1] - 40, 80, 80);
    // freckles: a band over the nose bridge and both cheeks, three sizes
    const r = rngFrom(531);
    for (let i = 0; i < 74; i++) {
        const u = r() * 2 - 1, fx = u * 92, fy = 34 + (r() - 0.5) * 34 + Math.abs(u) ** 1.6 * 16 - (1 - Math.abs(u)) * 6, sz = 1.1 + r() * r() * 2.1;
        const z = csSurfZ(fx, fy, P) + (Math.abs(fx) < 16 ? 14 * (1 - Math.abs(fx) / 16) : 0), p = rot(fx, fy, z), f = csFace(fx, fy, P, ex);
        ctx.fillStyle = csA(csMix(S.dark, '#8a4a2c', 0.5), (0.3 + 0.32 * r()) * (0.5 + 0.5 * f));
        ellipse(ctx, p[0], p[1], sz * (0.5 + 0.5 * f), sz * 0.9, r() * 3); ctx.fill();
    }
    // specular: forehead, the cheekbone on the key side
    const sd = lx >= 0 ? 1 : -1, ck = rot(sd * 78, 34, csSurfZ(sd * 78, 34, P));
    ctx.fillStyle = rgr(ctx, ck[0], ck[1], 1, 30, [[0, csA('#fff4e2', 0.34 * Lt.k)], [1, csA('#fff4e2', 0)]]); ellipse(ctx, ck[0], ck[1], 30, 20, sd * 0.5); ctx.fill();
}
function csEarsHiddenBoy() { return false; }

// ---------------------------------------------------------------- hair
// lock list per layer. Every lock is its own ribbon (ink, fill, shade, sheen, strands) and sways with its own phase.
function adLocks(F, layer) {
    const { P, ex, t } = F, L = [], wind = ex.wind || 0, sw = 3 + wind * 14, hl = ex.hairLag || 0, hlift = ex.hairLift || 0;
    const S_ = (x, y, dz = 16) => csScalp(F, x, y, dz);
    const mk = (root, o) => L.push(csMkLock(root, Object.assign({ sway: sw * (o.swayK ?? 1), lag: hl * (0.7 + 0.6 * hash(o.seed)), lift: hlift * (0.6 + 0.8 * hash(o.seed + 3)), n: 12, freq: 1.1, amp: 3, rootW: 0.3, tip: 0.08, shine: 0.9 }, o), t, P, F));
    if (layer === 'back') {
        // tufts breaking the silhouette all round the skull, lower ones longer (nape), top ones springing up
        const T = [[-132, -24, 2.75, 52, 50], [-128, -86, 3.2, 60, 56], [-104, -150, 3.75, 70, 60], [-62, -192, 4.25, 78, 58], [-14, -208, 4.62, 86, 60],
                   [36, -204, 5.0, 84, 60], [82, -180, 5.45, 74, 60], [116, -136, 5.9, 66, 58], [132, -76, 0.15, 58, 56], [132, -20, 0.5, 52, 50]];
        T.forEach(([x, y, a, len, w], i) => { const r = S_(x, y, -34); mk(r, { a0: a + Math.sin(i * 2.3) * 0.22, len: len + hash(i + 9) * 22, w, grav: 0.035 + (Math.abs(x) > 120 && y > -30 ? 0.12 : 0), seed: 600 + i, ph: i, tip: 0.04, flare: x < 0 ? -0.2 : 0.2 }); });
    } else {
        // side tufts in front of the ears
        for (const sd of [-1, 1]) {
            mk(S_(sd * 118, -96, 10), { a0: Math.PI / 2 + sd * 0.12, len: 80, w: 40, grav: 0.2, curl: 0, seed: 640 + sd, side: sd, inset: 8, ph: 1 + sd, tip: 0.06 });
            mk(S_(sd * 106, -124, 14), { a0: Math.PI / 2 + sd * 0.5, len: 70, w: 44, grav: 0.14, curl: 0, seed: 644 + sd, side: sd, inset: 0, ph: 2 + sd });
        }
        // the fringe: three directions. A group swept to screen right, two locks falling back to the left, a short middle
        // lock that never behaves. Roots sit high on the crown so each lock travels over the forehead's curve.
        const fr = [   // [rootX, rootY, a0, len, w, curl, grav]
            [-78, -168, 1.95, 100, 50, -0.4, 0.1], [-52, -178, 1.2, 108, 54, 0.4, 0.1], [-22, -184, 1.05, 114, 56, 0.45, 0.1], [8, -186, 0.92, 106, 54, 0.45, 0.11],
            [40, -180, 0.82, 96, 52, 0.45, 0.13], [70, -166, 0.95, 84, 48, 0.4, 0.16], [-10, -176, 2.0, 80, 42, -0.4, 0.09], [26, -172, 1.62, 66, 36, 0.25, 0.06], [-96, -150, 2.2, 76, 44, -0.4, 0.16]];
        fr.forEach(([x, y, a, len, w, curl, grav], i) => mk(S_(x, y, 24), { a0: a, len, w, grav, curl, seed: 660 + i, ph: i * 1.7, swayK: 1.6, dark: 0.7 }));
        // the cowlick: three locks that spring up and over from the crown
        [[-44, -196, 4.0, 60, 40, -0.3], [-4, -204, 4.75, 76, 42, 0.3], [40, -196, 5.5, 60, 40, 0.3]].forEach(([x, y, a, len, w, curl], i) => mk(S_(x, y, 18), { a0: a, len, w, grav: 0.07, curl: 0, seed: 680 + i, ph: i * 2.1, swayK: 2.2, tip: 0.04, flare: curl }));
    }
    return L;
}
function adHairBack(ctx, F, H) {
    // the hood lying behind the neck (drawn here: behind the neck and the bust)
    if (!F.P.noHood) { const C = CS_OUTFIT.hoodie, kd = F.Lt.x > 0 ? 1 : -1, sh = () => { ctx.beginPath(); ctx.moveTo(-190, 300); ctx.bezierCurveTo(-176, 190, -110, 112, 0, 108); ctx.bezierCurveTo(110, 112, 176, 190, 190, 300); ctx.closePath(); };
        sh(); ctx.strokeStyle = CS_INK; ctx.lineWidth = 6; ctx.stroke(); ctx.fillStyle = lgr(ctx, -190 * kd, 0, 190 * kd, 0, [[0, C.d], [0.6, C.c], [1, C.hi]]); ctx.fill();
        ctx.save(); sh(); ctx.clip(); ctx.fillStyle = csA(csMix(C.d, '#000000', 0.35), 0.85); ctx.beginPath(); ctx.moveTo(-150, 300); ctx.bezierCurveTo(-140, 210, -90, 150, 0, 146); ctx.bezierCurveTo(90, 150, 140, 210, 150, 300); ctx.closePath(); ctx.fill();
        ctx.strokeStyle = csA(F.Lt.rim, 0.5); ctx.lineWidth = 8; ctx.beginPath(); ctx.moveTo(kd * 20, 110); ctx.bezierCurveTo(kd * 110, 114, kd * 174, 190, kd * 188, 296); ctx.stroke(); ctx.restore(); }
    csDrawLocks(ctx, F, adLocks(F, 'back'), H); }
function adHairFront(ctx, F, H) {
    const cap = csCap(ctx, F, H, [[-126, -34], [-118, -88], [-96, -116], [-58, -128], [-14, -124], [30, -128], [72, -122], [104, -104], [120, -84], [127, -34]], 20);
    csCapStrands(ctx, F, H, cap, csScalp(F, -6, -176, 14));
    csDrawLocks(ctx, F, adLocks(F, 'front'), H);
}

// ---------------------------------------------------------------- the hoodie (drawn inside csBust's clip, outfit space y - 40)
function adHoodieBust(ctx, G, C, Lt, cx, o) {
    const { L, R, sw } = G, lx = Lt.x, br = o.breath || 0;
    // dropped shoulder seams (oversized): a seam curving down from each trapezius over the upper arm
    for (const S of [L, R]) { const sd = Math.sign(S.sh[0] - cx) || 1;
        ctx.strokeStyle = csA(C.d, 0.5); ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(S.sh[0] - sd * 44, S.sh[1] + 34); ctx.bezierCurveTo(S.sh[0] - sd * 10, S.sh[1] + 110, S.sh[0] - sd * 26, S.sh[1] + 250, S.pit[0] + sd * 22, S.pit[1] + 60); ctx.stroke();
        ctx.strokeStyle = csA(C.hi, 0.22); ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(S.sh[0] - sd * 50, S.sh[1] + 36); ctx.bezierCurveTo(S.sh[0] - sd * 18, S.sh[1] + 110, S.sh[0] - sd * 34, S.sh[1] + 250, S.pit[0] + sd * 14, S.pit[1] + 60); ctx.stroke();
        // folds: fabric hanging from the shoulder toward the chest, and compression at the armpit
        const F1 = [[-120, 70, -150, 260, 9, 0.34], [-70, 60, -30, 330, 7, 0.22], [-170, 150, -110, 420, 8, 0.3], [-36, 260, -70, 520, 10, 0.26], [-150, 430, -60, 640, 9, 0.24], [-210, 560, -160, 820, 8, 0.2]];
        for (const [ax, ay, bx, by, w, a] of F1) { const x0 = S.sh[0] + sd * ax, y0 = S.sh[1] + ay, x1 = S.sh[0] + sd * bx, y1 = S.sh[1] + by + br * 4;
            ctx.strokeStyle = csA(C.d, a); ctx.lineWidth = w; ctx.beginPath(); ctx.moveTo(x0, y0); ctx.quadraticCurveTo((x0 + x1) / 2 - sd * 26, (y0 + y1) / 2, x1, y1); ctx.stroke();
            ctx.strokeStyle = csA(C.hi, a * (lx * sd > 0 ? 0.9 : 0.4)); ctx.lineWidth = w * 0.5; ctx.beginPath(); ctx.moveTo(x0 + sd * 10, y0 + 4); ctx.quadraticCurveTo((x0 + x1) / 2 - sd * 12, (y0 + y1) / 2, x1 + sd * 10, y1); ctx.stroke(); }
    }
    // chest: the soft valley between the pecs under heavy fleece, hanging folds
    ctx.strokeStyle = csA(C.d, 0.2); ctx.lineWidth = 12; ctx.beginPath(); ctx.moveTo(cx - 10, 380); ctx.bezierCurveTo(cx - 30, 520, cx + 20, 660, cx - 6, 860); ctx.stroke();
    // fleece texture: a faint heathered weave
    const r = rngFrom(977); for (let i = 0; i < 520; i++) { const x = cx - sw - 40 + r() * (2 * sw + 80), y = 250 + r() * 1250; ctx.fillStyle = r() < 0.5 ? csA(C.hi, 0.1) : csA(C.d, 0.12); ctx.fillRect(x, y, 2 + r() * 3, 1.6); }
    // the kangaroo pocket
    ctx.beginPath(); ctx.moveTo(cx - 190, 1010); ctx.lineTo(cx + 190, 1010); ctx.lineTo(cx + 250, 1320); ctx.lineTo(cx - 250, 1320); ctx.closePath();
    ctx.fillStyle = csA(C.d, 0.14); ctx.fill(); ctx.strokeStyle = csA(CS_INK, 0.5); ctx.lineWidth = 3.5; ctx.stroke();
    ctx.strokeStyle = csA(C.hi, 0.3); ctx.lineWidth = 2; ctx.setLineDash([9, 7]); ctx.beginPath(); ctx.moveTo(cx - 180, 1022); ctx.lineTo(cx + 180, 1022); ctx.stroke(); ctx.setLineDash([]);
}
// hood + neckline + drawstrings; drawn after the neck and before the face (collar space: y - 38)
function adHoodCollar(ctx, G, C, Lt, cx, o) {
    const lx = Lt.x, t = o.t || 0, bc = G.cx, sway = Math.sin(t * 1.7) * 5 + (o.stringLag || 0);
    const shade = sd => lgr(ctx, bc + sd * 40, 0, bc + sd * 250, 0, lx * sd > 0 ? [[0, csMix(C.c, C.d, 0.35)], [0.6, C.c], [1, C.hi]] : [[0, csMix(C.c, C.d, 0.5)], [0.6, csMix(C.c, C.d, 0.25)], [1, csMix(C.c, C.d, 0.05)]]);
    // a cream T-shirt under the hoodie closes the base of the neck
    ctx.beginPath(); ctx.moveTo(bc - 74, 214); ctx.quadraticCurveTo(bc, 262, bc + 74, 214); ctx.lineTo(bc + 90, 300); ctx.lineTo(bc - 90, 300); ctx.closePath(); ctx.fillStyle = '#efe7d6'; ctx.fill();
    ctx.strokeStyle = csA(CS_INK, 0.6); ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(bc - 74, 214); ctx.quadraticCurveTo(bc, 262, bc + 74, 214); ctx.stroke();
    ctx.strokeStyle = 'rgba(120,100,80,0.35)'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(bc - 70, 224); ctx.quadraticCurveTo(bc, 272, bc + 70, 224); ctx.stroke();
    // the front neckline: a thick doubled edge crossing below the throat
    const edge = () => { ctx.beginPath(); ctx.moveTo(bc - 100, 240); ctx.bezierCurveTo(bc - 56, 336, bc + 56, 336, bc + 100, 240); };
    edge(); ctx.strokeStyle = CS_INK; ctx.lineWidth = 32; ctx.stroke();
    edge(); ctx.strokeStyle = lgr(ctx, bc - 90, 0, bc + 90, 0, lx > 0 ? [[0, C.d], [0.6, C.c], [1, C.hi]] : [[0, C.hi], [0.4, C.c], [1, C.d]]); ctx.lineWidth = 26; ctx.stroke();
    ctx.strokeStyle = csA(C.d, 0.5); ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(bc - 78, 272); ctx.bezierCurveTo(bc - 46, 334, bc + 46, 334, bc + 78, 272); ctx.stroke();
    // small folds where the hood's edges meet the neckline
    for (const sd of [-1, 1]) { ctx.strokeStyle = csA(C.d, 0.5); ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(bc + sd * 104, 236); ctx.bezierCurveTo(bc + sd * 150, 262, bc + sd * 170, 300, bc + sd * 150, 350); ctx.stroke();
        ctx.strokeStyle = csA(C.hi, 0.3); ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(bc + sd * 114, 236); ctx.bezierCurveTo(bc + sd * 162, 262, bc + sd * 182, 300, bc + sd * 162, 350); ctx.stroke(); }
    // eyelets and the two cream drawstrings (unequal lengths; they swing with a lag)
    for (const sd of [-1, 1]) {
        const ex0 = bc + sd * 46, ey0 = 318, len = sd < 0 ? 250 : 196, tx = ex0 + sd * 10 + sway * (sd < 0 ? 1 : 0.8), ty = ey0 + len;
        ctx.fillStyle = csMix(C.d, '#000000', 0.3); ellipse(ctx, ex0, ey0, 8, 8); ctx.fill(); ctx.strokeStyle = '#c8ccd0'; ctx.lineWidth = 2.5; ctx.stroke();
        const path = () => { ctx.beginPath(); ctx.moveTo(ex0, ey0); ctx.bezierCurveTo(ex0 + sd * 4, ey0 + len * 0.4, tx - sway * 0.6, ey0 + len * 0.7, tx, ty); };
        path(); ctx.strokeStyle = CS_INK; ctx.lineWidth = 11; ctx.stroke(); path(); ctx.strokeStyle = C.string || '#efe6d2'; ctx.lineWidth = 7; ctx.stroke();
        ctx.save(); ctx.translate(tx, ty); ctx.rotate(sway * 0.012); ctx.fillStyle = '#d8dce0'; ctx.strokeStyle = CS_INK; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.roundRect(-6, -4, 12, 26, 3); ctx.fill(); ctx.stroke(); ctx.restore();
    }
}

// ---------------------------------------------------------------- V2 body mechanics
// The rig moves the head on a fixed bust; adBody moves the whole figure the way a spine does: a lean about the waist,
// a shift of weight, squash and stretch. Everything attached to him (arms, hands, props) is drawn inside B.apply so
// it inherits the motion. ex.lean (rad, + = toward screen right), ex.bodyDx / bodyDy (figure units), ex.squash (0..0.2)
function adBody(x, y, s, ex) {
    const lean = ex.lean || 0, px = x, py = y + 620 * s, dx = (ex.bodyDx || 0) * s, dy = (ex.bodyDy || 0) * s, sq = ex.squash || 0;
    return { lean, apply(ctx) { ctx.translate(px + dx, py + dy); ctx.rotate(lean); ctx.scale(1 + sq * 0.5, 1 - sq); ctx.translate(-px, -py); } };
}
// damped spring response to a step at t0 (for settles and overshoots): 0 before, -> 1 with overshoot
function adSpring(t, t0, f = 5, d = 5) { const u = t - t0; return u <= 0 ? 0 : 1 - Math.exp(-d * u) * Math.cos(TAU * f * u); }
// a decaying wobble after an impulse at t0
function adWobble(t, t0, f = 6, d = 7) { const u = t - t0; return u <= 0 ? 0 : Math.exp(-d * u) * Math.sin(TAU * f * u); }
// gaze as a direction: the eyes lead, the head carries part of it
function adLook(ex, gx, gy, headK = 0.16) { ex.lookX = clamp(gx, -1, 1) * 0.82; ex.lookY = clamp(gy, -1, 1) * 0.85; ex.yaw = (ex.yaw || 0) + gx * headK; ex.pitch = (ex.pitch || 0) + gy * headK * 0.5; return ex; }
// soft contact / cast shadow (multiply)
function adShadow(ctx, x, y, rx, ry, a = 0.3, rot = 0, c = '40,24,30') { ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(1, ry / rx); ctx.globalCompositeOperation = 'multiply'; ctx.fillStyle = rgr(ctx, 0, 0, rx * 0.15, rx, [[0, `rgba(${c},${a})`], [1, `rgba(${c},0)`]]); ctx.beginPath(); ctx.arc(0, 0, rx, 0, TAU); ctx.fill(); ctx.restore(); }
// toothpaste foam: an irregular lather of small bubbles with a soft blue underside. (x, y) centre, r overall radius
function adFoam(ctx, x, y, r, t, seed = 1, k = 1) {
    if (k <= 0.02) return; const rg = rngFrom(seed * 97 + 5); ctx.save();
    const B = []; for (let i = 0; i < 16; i++) { const a = rg() * TAU, d = Math.sqrt(rg()) * r, br = r * (0.16 + rg() * 0.3) * k * (0.92 + 0.08 * Math.sin(t * 7 + i * 1.7)); B.push([x + Math.cos(a) * d * 1.25, y + Math.sin(a) * d * 0.7, br]); }
    ctx.fillStyle = 'rgba(120,160,190,0.55)'; for (const [bx, by, br] of B) { ctx.beginPath(); ctx.arc(bx + br * 0.12, by + br * 0.22, br + 1.6, 0, TAU); ctx.fill(); }
    ctx.fillStyle = '#ffffff'; for (const [bx, by, br] of B) { ctx.beginPath(); ctx.arc(bx, by, br, 0, TAU); ctx.fill(); }
    for (const [bx, by, br] of B) { ctx.strokeStyle = 'rgba(170,205,225,0.7)'; ctx.lineWidth = Math.max(0.8, br * 0.12); ctx.beginPath(); ctx.arc(bx, by, br * 0.78, 0.5, 2.4); ctx.stroke(); ctx.fillStyle = 'rgba(255,255,255,0.95)'; ctx.beginPath(); ctx.arc(bx - br * 0.3, by - br * 0.34, br * 0.2, 0, TAU); ctx.fill(); }
    ctx.restore();
}
// a hoodie sleeve between two points (a foreshortened forearm), with a ribbed cuff at the wrist end
function adSleeve(ctx, x0, y0, x1, y1, w0, w1, o = {}) {
    const a = Math.atan2(y1 - y0, x1 - x0), L = Math.hypot(x1 - x0, y1 - y0); ctx.save(); ctx.translate(x0, y0); ctx.rotate(a); ctx.lineJoin = 'round';
    const p = () => { ctx.beginPath(); ctx.moveTo(0, -w0 / 2); ctx.bezierCurveTo(L * 0.4, -w0 * 0.56, L * 0.7, -w1 * 0.62, L, -w1 / 2); ctx.lineTo(L, w1 / 2); ctx.bezierCurveTo(L * 0.7, w1 * 0.66, L * 0.4, w0 * 0.6, 0, w0 / 2); ctx.closePath(); };
    p(); ctx.strokeStyle = CS_INK; ctx.lineWidth = o.lw || 6; ctx.stroke(); ctx.fillStyle = lgr(ctx, 0, -w0 / 2, 0, w0 / 2, [[0, o.c0 || '#7dbdb2'], [0.45, o.c1 || '#4d918c'], [1, o.c2 || '#255a60']]); ctx.fill();
    ctx.save(); p(); ctx.clip(); ctx.strokeStyle = 'rgba(20,60,66,0.45)'; ctx.lineWidth = 3; for (let i = 0; i < 3; i++) { const u = 0.25 + i * 0.2; ctx.beginPath(); ctx.moveTo(L * u, -w0 * 0.3); ctx.quadraticCurveTo(L * (u + 0.05), 0, L * (u - 0.02), w0 * 0.42); ctx.stroke(); }
    const cw = Math.min(L * 0.3, w1 * 0.5); ctx.fillStyle = 'rgba(24,70,76,0.5)'; ctx.fillRect(L - cw, -w1, cw, 2 * w1); ctx.strokeStyle = 'rgba(160,220,210,0.4)'; ctx.lineWidth = 2; for (let i = 0; i < 7; i++) { const yy = -w1 / 2 + (i + 0.5) * w1 / 7; ctx.beginPath(); ctx.moveTo(L - cw, yy); ctx.lineTo(L, yy); ctx.stroke(); } ctx.restore();
    ctx.restore();
}

// ---------------------------------------------------------------- Theo's mother (full film). Same family: his brown eyes and warm
// brown hair (hers in a soft low bun), small pearl studs, rust cardigan over cream. Use CS_PERS.mother + outfit 'cardigan'.
CS_PERS.mother = Object.assign({}, CS_PERS.mom, { name: 'Mum', iris: '#96602c', irisD: '#3c2010', age: 0.26, grey: 0.06, hairCol: '#5e3a22', hairHi: '#a8744a', hairD: '#2a160c', lashes: 0.8, seed: 23 });
