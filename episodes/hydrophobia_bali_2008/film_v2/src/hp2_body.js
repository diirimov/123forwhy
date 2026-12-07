// HYDROPHOBIA V2: episode copy of engine/animation/gen2/mg_body.js with Balinese costumes ('bali': kamen, kebaya/shirt, sash, saput)
// and medical costumes ('scrubs', 'coat'). Every change is guarded by isBali / isMed, so other costumes draw exactly as before.
// ============================================================================
// THE DEAD QUEEN'S DANCE · V2 body: a dance-ready figure for the Merina cast (1860s Imerina).
//
// What it adds over the V1 robe rig (rig.js drawChar, still used for faces and hair via drawHeadAt):
//   * a pelvis that shifts AND tilts (weight over the standing leg, the free hip drops)
//   * a ribcage that counter-shifts and counter-tilts (the S-curve of a dancing body)
//   * visible legs with IK knees for everyone: women wear calf-length dresses (as the Ramanenjana dancers did
//     in the market drawings), the skirt hem rides on the knees; bare feet that roll heel-to-toe
//   * tapered limbs (deltoid, biceps, forearm, wrist; thigh, calf, ankle) instead of uniform tubes
//   * the lamba as cloth: worn (ends swinging), held (spread like wings between the hands), or over the head
//   * follow-through from one stateless spring pass (mgSecondary): skirt, lamba ends, hands, head, beads, earrings
// Units are the rig's: head ≈ 100, standing height ≈ 760-830, origin = the ground point between the feet.
// ============================================================================
'use strict';
const MGB = { thigh: 190, shin: 182, up: 130, fore: 122, ank: 30 };

// ---------------------------------------------------------------- secondary motion: one spring pass, many channels
// chans: [{ f: pose => number, freq, zeta }]; returns lags (x - target) for each channel at time t.
function springMulti(poseFn, t, chans, win = 0.85, dt = 1 / 90) {
    const n = chans.length, x = new Array(n), v = new Array(n).fill(0);
    let q = poseFn(t - win); for (let i = 0; i < n; i++) x[i] = chans[i].f(q);
    let last = q;
    for (let tt = t - win + dt; tt <= t + 1e-9; tt += dt) {
        q = poseFn(tt); last = q;
        for (let i = 0; i < n; i++) { const c = chans[i], w = TAU * c.freq, tg = c.f(q); const a = w * w * (tg - x[i]) - 2 * c.zeta * w * v[i]; v[i] += a * dt; x[i] += v[i] * dt; }
    }
    const qt = poseFn(t);
    return chans.map((c, i) => x[i] - c.f(qt));
}
const _ikx = a => (a && a.ik ? a.ik[0] : 0), _iky = a => (a && a.ik ? a.ik[1] : 0);
const SEC_CH = [
    { k: 'skirt', f: q => (q.hipX || 0) + (q.x || 0) / Math.max(0.3, q.s || 1) * 0.5, freq: 1.5, zeta: 0.3 },
    { k: 'skirtY', f: q => (q.bob || 0), freq: 2.4, zeta: 0.25 },
    { k: 'lam', f: q => (q.chestX || 0) + (q.hipX || 0) + (q.lean || 0) * 200 + (q.x || 0) / Math.max(0.3, q.s || 1) * 0.5, freq: 1.2, zeta: 0.22 },
    { k: 'lamY', f: q => (q.bob || 0) - (q.liftAny || 0), freq: 1.6, zeta: 0.2 },
    { k: 'hLx', f: q => _ikx(q.armL), freq: 3.2, zeta: 0.45 }, { k: 'hLy', f: q => _iky(q.armL), freq: 3.2, zeta: 0.45 },
    { k: 'hRx', f: q => _ikx(q.armR), freq: 3.2, zeta: 0.45 }, { k: 'hRy', f: q => _iky(q.armR), freq: 3.2, zeta: 0.45 },
    { k: 'nod', f: q => (q.bob || 0), freq: 2.6, zeta: 0.3 },
    { k: 'roll', f: q => (q.chestRot || 0) + (q.lean || 0), freq: 2.0, zeta: 0.3 },
    { k: 'bead', f: q => (q.chestX || 0) + (q.hipX || 0) + (q.lean || 0) * 180, freq: 1.8, zeta: 0.15 },
];
function mgSecondary(poseFn, t) {
    const p = poseFn(t); if (p.t === undefined) p.t = t;
    if (p.noSec) return p;
    const L = springMulti(poseFn, t, SEC_CH), S = {};
    SEC_CH.forEach((c, i) => S[c.k] = L[i]);
    p.sec = S;
    // follow-through on the hands: they trail their targets a little (overlapping action)
    const hk = p.handDrag ?? 0.55;
    if (p.armL && p.armL.ik) p.armL = Object.assign({}, p.armL, { ik: [p.armL.ik[0] + clamp(S.hLx, -90, 90) * hk, p.armL.ik[1] + clamp(S.hLy, -90, 90) * hk] });
    if (p.armR && p.armR.ik) p.armR = Object.assign({}, p.armR, { ik: [p.armR.ik[0] + clamp(S.hRx, -90, 90) * hk, p.armR.ik[1] + clamp(S.hRy, -90, 90) * hk] });
    // the head settles after the body: a nod that lands late, a roll that follows the shoulders
    p.pitch = (p.pitch || 0) + clamp(S.nod, -40, 40) * 0.006 * (p.headLoose ?? 1);
    p.head = (p.head || 0) - clamp(S.roll, -0.5, 0.5) * 0.45 * (p.headLoose ?? 1);
    return p;
}
function mgPerson(ctx, ch, poseFn, t, o = {}) {
    const p = mgSecondary(poseFn, t);
    if (o.shadow !== false) { ctx.save(); ctx.translate(p.x, p.y); ctx.scale(1, 0.17); ctx.fillStyle = rg(ctx, 0, 0, 0, 150 * p.s, [[0, `rgba(0,0,0,${o.shA ?? 0.5})`], [1, 'rgba(0,0,0,0)']]); ctx.fillRect(-160 * p.s, -160 * p.s, 320 * p.s, 320 * p.s); ctx.restore(); }
    mgFig(ctx, ch, p);
    return p;
}

// ---------------------------------------------------------------- drawing helpers
// a tapered limb along a 3-point chain (joint at B), widths at A, B, C; bulge = extra width at 35 % of A-B
function limbPath(ctx, A, B, C, wA, wB, wC, bulge = 0, bulge2) {
    const nrm = (P0, P1) => { const d = V.sub(P1, P0), l = V.len(d) || 1; return [-d[1] / l, d[0] / l]; };
    const n0 = nrm(A, B), n1 = nrm(B, C), nm0 = V.add(n0, n1), nml = V.len(nm0) || 1, nm = V.mul(nm0, 1 / nml);
    const b2 = bulge2 ?? bulge * 0.6;
    const pts = [[A, n0, wA], [V.lerp(A, B, 0.35), n0, (wA + wB) / 2 + bulge], [B, nm, wB], [V.lerp(B, C, 0.3), n1, (wB + wC) / 2 + b2], [C, n1, wC]];
    const side = sg => pts.map(([q, n, w]) => V.add(q, V.mul(n, sg * w / 2)));
    const Lp = side(1), Rp = side(-1);
    const smooth = (P, first) => { if (first) ctx.moveTo(P[0][0], P[0][1]); else ctx.lineTo(P[0][0], P[0][1]);
        for (let i = 1; i < P.length - 1; i++) { const m = V.lerp(P[i], P[i + 1], 0.5); ctx.quadraticCurveTo(P[i][0], P[i][1], i === P.length - 2 ? P[i + 1][0] : m[0], i === P.length - 2 ? P[i + 1][1] : m[1]); } };
    ctx.beginPath(); smooth(Lp, true);
    const ca = Math.atan2(n1[1], n1[0]), awayC = Math.cos(ca + Math.PI / 2) * (C[0] - B[0]) + Math.sin(ca + Math.PI / 2) * (C[1] - B[1]) < 0; ctx.arc(C[0], C[1], wC / 2, ca, ca + Math.PI, awayC);
    smooth(Rp.slice().reverse(), false);
    const ca0 = Math.atan2(-n0[1], -n0[0]), awayA = Math.cos(ca0 + Math.PI / 2) * (A[0] - B[0]) + Math.sin(ca0 + Math.PI / 2) * (A[1] - B[1]) < 0; ctx.arc(A[0], A[1], wA / 2, ca0, ca0 + Math.PI, awayA);
    ctx.closePath();
}
function skinFill(ctx, ch, L, a, b, sil, far = 0) {
    if (sil) return sil;
    const s = ch.face.skin, lx = L.x || 0;
    return lg(ctx, a[0] - 60, a[1], a[0] + 60, a[1], [[0, col(mix(s, '#1a0a08', 0.42 + far))], [0.5 - lx * 0.25, col(mix(s, '#000', far))], [1, col(mix(s, '#1a0a08', 0.45 + far))]]);
}

// ---------------------------------------------------------------- the figure
function mgFig(ctx, ch, p) {
    const C = costumeColors(ch), L = p.light || LT.torch, sil = p.sil, S2 = p.sec || {};
    const female = !ch.male, H = ch.h || 1;
    const cos_ = ch.costume, isQ = cos_ === 'queen', isMed = cos_ === 'scrubs' || cos_ === 'coat', isUni = ['king', 'officer', 'foreign'].includes(cos_) || isMed, isBali = cos_ === 'bali';
    ctx.save();
    ctx.translate(p.x, p.y); ctx.rotate(p.tilt || 0); ctx.scale(p.s * H * (p.sx ?? 1), p.s * H * (p.sy ?? 1)); if (p.flip) ctx.scale(-1, 1);
    const lw = 2.6 / Math.max(0.35, p.s * H);
    const ink = (o = {}) => Object.assign({ lw, lineCol: sil && p.silLine === false ? sil : undefined, rim: L.rim, rimA: (sil ? 0.4 : 0.55) * (L.k ?? 1), rimDx: (L.x || 0) * 5, rimDy: -2.5, rimW: 7 }, o);
    const far = 0.18;
    // ---------------- skeleton
    const bob = p.bob || 0, hipRot = p.hipRot || 0, lean = p.lean || 0, spineA = lean + (p.spine || 0);
    const pelvis = [p.hipX || 0, -398 + bob];
    const hw = female ? 40 : 36;
    const hipJ = s => V.add(pelvis, V.rot([s * hw, 24], hipRot));
    const waist = V.add(pelvis, V.rot([0, -82], lean * 0.5 + hipRot * 0.3));
    const chest = V.add(V.add(pelvis, V.rot([0, -178], lean)), [p.chestX || 0, p.chestY || 0]);
    const chestRot = (p.chestRot || 0), twist = p.twist || 0, ct = Math.cos(twist);
    const neckB = V.add(chest, V.rot([0, -98], spineA));
    const shW = (female ? 60 : 72) * (0.75 + 0.25 * ct);
    const shL = V.add(neckB, V.rot([-shW, 22 - (p.shL || 0) * 18], spineA + chestRot));
    const shR = V.add(neckB, V.rot([shW, 22 - (p.shR || 0) * 18], spineA + chestRot));
    const headA = spineA + (p.neck || 0) + (p.head || 0);
    const headC = V.add(neckB, V.rot([0, -70], spineA + (p.neck || 0) * 0.6));
    // ---------------- legs (IK, knees out a little in this near-front view)
    const fL = p.footL || [-34, 0], fR = p.footR || [34, 0];
    const leg = (s, f, heel) => {
        const h = hipJ(s), ank = [f[0], f[1] - MGB.ank - (heel || 0) * 20];
        const e = ik(h[0], h[1], ank[0], ank[1], MGB.thigh, MGB.shin, -s);
        const straight = V.lerp(h, [e[2], e[3]], MGB.thigh / (MGB.thigh + MGB.shin));
        const knee = V.lerp(straight, [e[0], e[1]], p.kneeOut ?? 0.55);
        return { hip: h, knee, ank: [e[2], e[3]], foot: f, heel: heel || 0, s };
    };
    const LL = leg(-1, fL, p.heelL), LR = leg(1, fR, p.heelR);
    const liftL = -fL[1], liftR = -fR[1];
    // ---------------- dress geometry
    const skirt = (S2.skirt || 0) * 0.9, skirtY = clamp(S2.skirtY || 0, -30, 30);
    const flare = p.flare || 0;
    const longGown = isQ || isBali, tunic = !female && !isUni && !isBali, trousers = isUni;
    // hem height per side: women mid-calf, riding on the knee; the queen at the ankles; men's shirt above the knee
    const hemOff = longGown ? 0 : female ? 92 : 22;
    const hemSide = (Lg) => longGown ? Math.min(-8, Lg.ank[1] + 18) : Lg.knee[1] + hemOff - (female ? 0 : 0);
    const hemLy = hemSide(LL) + skirtY * 0.4, hemRy = hemSide(LR) + skirtY * 0.4;
    const hemW = (female ? 94 : 66) + flare * 120 + (isQ ? 40 : isBali ? 4 : 0);
    const hemCx = (LL.knee[0] + LR.knee[0]) / 2 * 0.6 + pelvis[0] * 0.4 + skirt;
    const hemX0 = Math.min(hemCx - hemW, LL.knee[0] - 52 + skirt * 0.6), hemX1 = Math.max(hemCx + hemW, LR.knee[0] + 52 + skirt * 0.6);
    const hemPt = u => { const x = lerp(hemX0, hemX1, u), y = lerp(hemLy, hemRy, u) + Math.sin(u * Math.PI) * (6 + flare * 30) + Math.sin(u * 14 + (p.t || 0) * 6) * (2 + flare * 8);
        return [x, y - flare * 60 * Math.pow(Math.abs(u - 0.5) * 2, 2)]; };

    // ================= BACK LAYER
    const lamC = sil || C.lamba || '#f1e9d6', lamMode = p.lamba || (p.noLamba ? 'none' : 'worn');
    if (lamMode === 'held' && (cos_ === 'mlamba' || isQ)) {   // the lamba spread between the hands, behind the body, like wings
        const hL = armHand(chest, shL, p.armL, spineA, -1), hR = armHand(chest, shR, p.armR, spineA, 1);
        const sag = 160 + clamp(S2.lamY || 0, -60, 60) * 1.4, sw = clamp(S2.lam || 0, -80, 80);
        const path = () => { ctx.beginPath(); ctx.moveTo(hL[0] - 10, hL[1] - 6); ctx.quadraticCurveTo((hL[0] + shL[0]) / 2, Math.min(hL[1], shL[1]) - 26, shL[0], shL[1] - 18);
            ctx.quadraticCurveTo(neckB[0], neckB[1] - 10, shR[0], shR[1] - 18); ctx.quadraticCurveTo((hR[0] + shR[0]) / 2, Math.min(hR[1], shR[1]) - 26, hR[0] + 10, hR[1] - 6);
            // the free edge hangs from each hand and sweeps across behind the back, swinging
            ctx.bezierCurveTo(hR[0] + 30 - sw * 0.6, hR[1] + sag * 0.7, chest[0] + 140 - sw, waist[1] + sag * 0.6, chest[0] - sw * 1.2, waist[1] + 60 + sag * 0.35);
            ctx.bezierCurveTo(chest[0] - 140 - sw, waist[1] + sag * 0.6, hL[0] - 30 - sw * 0.6, hL[1] + sag * 0.7, hL[0] - 10, hL[1] - 6); ctx.closePath(); };
        inked(ctx, path, lamC, ink({ shade: sil ? null : shadeGrad(ctx, L, Math.min(hL[0], hR[0]), Math.min(hL[1], hR[1]) - 40, Math.max(hL[0], hR[0]), waist[1] + sag, 0.55) }));
        if (!sil) { ctx.save(); path(); ctx.clip(); ctx.strokeStyle = 'rgba(60,40,50,0.22)'; ctx.lineWidth = 3.5;
            for (let k = 1; k <= 6; k++) { const u = k / 7, a = V.lerp(hL, hR, u); ctx.beginPath(); ctx.moveTo(a[0], a[1] - 10); ctx.quadraticCurveTo(a[0] - sw * 0.5, (a[1] + waist[1]) / 2 + 40, chest[0] + (u - 0.5) * 220 - sw, waist[1] + sag * 0.5); ctx.stroke(); }
            ctx.strokeStyle = C.stripe || '#8a2a24'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(hR[0] + 18 - sw * 0.2, hR[1] + 30); ctx.bezierCurveTo(hR[0] + 24 - sw * 0.6, hR[1] + sag * 0.66, chest[0] + 128 - sw, waist[1] + sag * 0.56, chest[0] - sw * 1.2, waist[1] + 48 + sag * 0.35);
            ctx.bezierCurveTo(chest[0] - 128 - sw, waist[1] + sag * 0.56, hL[0] - 24 - sw * 0.6, hL[1] + sag * 0.66, hL[0] - 18 - sw * 0.2, hL[1] + 30); ctx.stroke(); ctx.restore(); }
    } else if ((lamMode === 'worn' || lamMode === 'head') && (cos_ === 'mlamba' || isQ)) {   // the back fall of a worn lamba
        const sw = clamp(S2.lam || 0, -90, 90), long = female ? 120 : 170;
        const bk = () => { ctx.beginPath(); ctx.moveTo(shL[0] - 10, shL[1] - 10); ctx.lineTo(shR[0] + 10, shR[1] - 10);
            ctx.bezierCurveTo(shR[0] + 50 - sw * 0.3, chest[1] + 90, shR[0] + 60 - sw * 0.8, waist[1] + 120, shR[0] + 44 - sw * 1.3, -long - 60);
            ctx.quadraticCurveTo(chest[0] - sw * 1.4, -long - 30, shL[0] - 44 - sw * 1.3, -long - 60);
            ctx.bezierCurveTo(shL[0] - 60 - sw * 0.8, waist[1] + 120, shL[0] - 50 - sw * 0.3, chest[1] + 90, shL[0] - 10, shL[1] - 10); ctx.closePath(); };
        inked(ctx, bk, sil || col(mix(lamC, '#000000', 0.16)), ink({ shade: sil ? null : shadeGrad(ctx, L, shL[0] - 70, neckB[1], shR[0] + 70, -long, 0.6) }));
    }
    if (isQ && !sil) {   // the queen's long red lamba mena falling behind her like a train
        const sw = clamp(S2.lam || 0, -90, 90);
        const tr = () => { ctx.beginPath(); ctx.moveTo(shL[0] - 20, shL[1]); ctx.lineTo(shR[0] + 20, shR[1]); ctx.bezierCurveTo(shR[0] + 110 - sw * 0.4, chest[1] + 120, shR[0] + 150 - sw, -160, shR[0] + 170 - sw * 1.3, 4);
            ctx.lineTo(shL[0] - 170 - sw * 1.3, 4); ctx.bezierCurveTo(shL[0] - 150 - sw, -160, shL[0] - 110 - sw * 0.4, chest[1] + 120, shL[0] - 20, shL[1]); ctx.closePath(); };
        inked(ctx, tr, '#6a0c16', ink({ shade: shadeGrad(ctx, L, shL[0] - 170, neckB[1], shR[0] + 170, 0, 0.65) }));
        ctx.strokeStyle = C.trim || '#e2b450'; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(shL[0] - 166 - sw * 1.3, -6); ctx.lineTo(shR[0] + 166 - sw * 1.3, -6); ctx.stroke();
    }

    // ================= LEGS
    const drawLeg = (Lg, k) => {
        const { hip, knee, ank } = Lg, s = Lg.s;
        if (trousers) {
            limbPath(ctx, V.add(hip, [0, -20]), knee, ank, 70, 52, 46, 6);
            inked(ctx, () => limbPath(ctx, V.add(hip, [0, -20]), knee, ank, 70, 52, 46, 6), sil || ch.legCol || '#2a2a3a', ink({ shade: sil ? null : shadeGrad(ctx, L, knee[0] - 40, hip[1], knee[0] + 40, ank[1], 0.5) }));
            if (!sil && cos_ !== 'foreign' && !isMed) { ctx.strokeStyle = cos_ === 'king' ? '#a01e28' : '#d6a848'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(hip[0] + s * 26, hip[1] + 10); ctx.lineTo(knee[0] + s * 22, knee[1]); ctx.lineTo(ank[0] + s * 18, ank[1] - 8); ctx.stroke(); }
            // boot
            ctx.save(); ctx.translate(ank[0], ank[1]); ctx.rotate(-Lg.heel * 0.7 * s);
            const bt = () => { ctx.beginPath(); ctx.moveTo(-22, -26); ctx.lineTo(22, -26); ctx.quadraticCurveTo(30 + s * 8, 14, 24 + s * 30, 30); ctx.lineTo(-24 + s * 6, 30); ctx.quadraticCurveTo(-30, 0, -22, -26); ctx.closePath(); };
            inked(ctx, bt, sil || ch.shoeCol || '#120c0a', ink({ rimA: 0.4 })); ctx.restore();
            return;
        }
        const fill = skinFill(ctx, ch, L, knee, ank, sil, k);
        const pth = () => limbPath(ctx, hip, knee, ank, female ? 64 : 60, 36, 24, female ? 8 : 10);
        inked(ctx, pth, fill, ink({ rimA: 0.35 * (L.k ?? 1) }));
        if (!sil) {   // kneecap, calf shadow, shin highlight
            ctx.fillStyle = col(mix(ch.face.skin, '#fff2dc', 0.25), 0.35); ellipse(ctx, knee[0] + s * 2, knee[1] - 4, 10, 14); ctx.fill();
            ctx.strokeStyle = col(mix(ch.face.skin, '#000', 0.5), 0.3); ctx.lineWidth = 5; ctx.beginPath(); const m = V.lerp(knee, ank, 0.35); ctx.moveTo(knee[0] - s * 14, knee[1] + 18); ctx.quadraticCurveTo(m[0] - s * 20, m[1], ank[0] - s * 8, ank[1] - 14); ctx.stroke();
        }
        // bare foot: rolls onto the toes when the heel lifts, points when the leg is in the air
        const air = clamp(-Lg.foot[1] / 40), rot = s * (-Lg.heel * 0.9 - air * 0.5);
        ctx.save(); ctx.translate(ank[0], ank[1]); ctx.rotate(rot); ctx.scale(s, 1);
        const ft = () => { ctx.beginPath(); ctx.moveTo(-16, -12); ctx.quadraticCurveTo(-24, 18, -12, 30); ctx.lineTo(44, 31); ctx.quadraticCurveTo(58, 28, 54, 16); ctx.quadraticCurveTo(26, 2, 12, -14); ctx.closePath(); };
        inked(ctx, ft, sil || col(mix(ch.face.skin, '#000', 0.06 + k)), ink({ rimA: 0.3 }));
        if (!sil) { ctx.strokeStyle = col(mix(ch.face.skin, '#000', 0.45), 0.5); ctx.lineWidth = 1.4; for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.moveTo(40 + i * 3.5, 31); ctx.lineTo(41 + i * 3.5, 25); ctx.stroke(); } }
        if (female && !sil) { ctx.fillStyle = ch.beads || '#e2b450'; for (let i = -2; i <= 2; i++) { ellipse(ctx, i * 9, -20 + Math.abs(i) * 1.5, 4.2, 4.2); ctx.fill(); } }
        ctx.restore();
    };
    // far leg first (the one further from the light gets a little darker)
    const lightSide = (L.x || 0) >= 0 ? 1 : -1;
    const legs = lightSide > 0 ? [[LL, far], [LR, 0]] : [[LR, far], [LL, 0]];
    legs.forEach(([Lg, k]) => drawLeg(Lg, k));

    // ================= SKIRT / SHIRT / GOWN
    // the torso outline (one side): neck base -> trapezius -> shoulder -> armpit -> ribcage curve -> waist
    const torsoSide = (sg, Sh, bw) => {
        const R = a => V.rot(a, spineA + chestRot * 0.5);
        const nb = V.add(neckB, R([sg * 22, 8])), arm_ = V.add(chest, R([sg * (shW * 0.86), -38])), wst = V.add(waist, V.rot([sg * bw, 0], hipRot * 0.6));
        const rnd = isBali || isMed;
        return { nb, sh: Sh, rnd, sg, arm: arm_, wst, c1: V.add(arm_, R([sg * 6, 46])), c2: V.add(wst, [sg * 4, -60]), tr: V.lerp(nb, Sh, 0.55) };
    };
    const torsoDown = (T) => { if (T.rnd) { ctx.bezierCurveTo(lerp(T.nb[0], T.sh[0], 0.7), T.sh[1] - 6, T.sh[0] + T.sg * 16, T.sh[1] + 2, T.arm[0], T.arm[1]); ctx.bezierCurveTo(T.c1[0], T.c1[1], T.c2[0], T.c2[1], T.wst[0], T.wst[1]); return; } ctx.quadraticCurveTo(T.tr[0], T.tr[1] - 6, T.sh[0], T.sh[1]); ctx.quadraticCurveTo(T.sh[0] + (T.arm[0] - T.sh[0]) * 0.2 + (T.arm[0] > T.nb[0] ? 8 : -8), T.sh[1] + 30, T.arm[0], T.arm[1]);
        ctx.bezierCurveTo(T.c1[0], T.c1[1], T.c2[0], T.c2[1], T.wst[0], T.wst[1]); };
    const torsoUp = (T) => { if (T.rnd) { ctx.bezierCurveTo(T.c2[0], T.c2[1], T.c1[0], T.c1[1], T.arm[0], T.arm[1]); ctx.bezierCurveTo(T.sh[0] + T.sg * 16, T.sh[1] + 2, lerp(T.nb[0], T.sh[0], 0.7), T.sh[1] - 6, T.nb[0], T.nb[1]); return; } ctx.bezierCurveTo(T.c2[0], T.c2[1], T.c1[0], T.c1[1], T.arm[0], T.arm[1]); ctx.quadraticCurveTo(T.sh[0] + (T.arm[0] - T.sh[0]) * 0.2 + (T.arm[0] > T.nb[0] ? 8 : -8), T.sh[1] + 30, T.sh[0], T.sh[1]); ctx.quadraticCurveTo(T.tr[0], T.tr[1] - 6, T.nb[0], T.nb[1]); };
    const robeC = sil || (tunic ? col(mix(C.robe, '#7a6448', 0.2)) : C.robe);
    const bodyW = female ? 54 : 62;
    if (!trousers) {
        const sk = () => {
            ctx.beginPath();
            const wl = V.add(waist, V.rot([-bodyW, 0], hipRot * 0.6)), wr = V.add(waist, V.rot([bodyW, 0], hipRot * 0.6));
            const TL = torsoSide(-1, shL, bodyW), TR = torsoSide(1, shR, bodyW);
            if (tunic) { ctx.moveTo(TL.nb[0], TL.nb[1]); torsoDown(TL); }
            else ctx.moveTo(wl[0], wl[1]);
            const h0 = hemPt(0), h1 = hemPt(1);
            ctx.bezierCurveTo(wl[0] - (tunic ? 6 : 40), wl[1] + 70, h0[0] - 6 + skirt * 0.3, h0[1] - 120, h0[0], h0[1]);
            const n = 9; for (let i = 1; i <= n; i++) { const u = i / n, a = hemPt(u - 0.5 / n), b = hemPt(u); ctx.quadraticCurveTo(a[0], a[1] + 10, b[0], b[1]); }
            ctx.bezierCurveTo(h1[0] + 6 + skirt * 0.3, h1[1] - 120, wr[0] + (tunic ? 6 : 40), wr[1] + 70, wr[0], wr[1]);
            if (tunic) { torsoUp(TR); ctx.quadraticCurveTo(neckB[0], neckB[1] + 30, TL.nb[0], TL.nb[1]); }
            ctx.closePath();
        };
        inked(ctx, sk, robeC, ink({ shade: sil ? null : shadeGrad(ctx, L, hemX0, waist[1], hemX1, Math.max(hemLy, hemRy), 0.55) }));
        if (!sil) {   // folds radiating from the waist, swinging with the hips; a darker band and a light band per fold
            ctx.save(); sk(); ctx.clip();
            const nf = tunic ? 4 : 7; for (let i = 0; i < nf; i++) { const u = (i + 0.5) / nf, b = hemPt(u), a = V.lerp(V.add(waist, [-bodyW * 0.8, 10]), V.add(waist, [bodyW * 0.8, 10]), u);
                ctx.strokeStyle = 'rgba(0,0,0,0.26)'; ctx.lineWidth = 7; ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.quadraticCurveTo((a[0] + b[0]) / 2 + skirt * 0.5, (a[1] + b[1]) / 2, b[0], b[1] + 6); ctx.stroke();
                ctx.strokeStyle = col(L.rim, 0.10 * (L.k ?? 1)); ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(a[0] + 10, a[1]); ctx.quadraticCurveTo((a[0] + b[0]) / 2 + 10 + skirt * 0.5, (a[1] + b[1]) / 2, b[0] + 12, b[1] + 6); ctx.stroke(); }
            if (isBali && typeof hpPat === 'function') { ctx.globalAlpha = ch.plain ? 0.12 : 0.3; ctx.fillStyle = hpPat(ctx, ch.motif || 'batik', 1.0, (ch.face.w * 97) % 60, 0); ctx.fillRect(hemX0 - 40, waist[1] - 20, hemX1 - hemX0 + 80, Math.max(hemLy, hemRy) - waist[1] + 60); ctx.globalAlpha = 1;
                // the wrap: one overlapping front edge running down from the waist, with a border
                const e0 = V.add(waist, [female ? 30 : -26, 10]), e1 = hemPt(female ? 0.72 : 0.3); ctx.strokeStyle = col(mix(C.robe, '#000', 0.45)); ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(e0[0], e0[1]); ctx.quadraticCurveTo((e0[0] + e1[0]) / 2 + skirt * 0.4, (e0[1] + e1[1]) / 2, e1[0], e1[1]); ctx.stroke();
                ctx.strokeStyle = ch.kamenTrim || col(mix(C.robe, '#ffd890', 0.35)); ctx.lineWidth = 6; ctx.beginPath(); for (let i = 0; i <= 12; i++) { const q = hemPt(i / 12); i ? ctx.lineTo(q[0], q[1] - 14) : ctx.moveTo(q[0], q[1] - 14); } ctx.stroke(); }
            // knees press the fabric (a highlight where each knee pushes forward)
            if (isQ) { ctx.strokeStyle = C.trim; ctx.lineWidth = 9; ctx.beginPath(); for (let i = 0; i <= 12; i++) { const q = hemPt(i / 12); i ? ctx.lineTo(q[0], q[1] - 16) : ctx.moveTo(q[0], q[1] - 16); } ctx.stroke(); }
            else if (female && ch.stripe) { ctx.strokeStyle = col(mix(C.robe, '#000', 0.4)); ctx.lineWidth = 6; ctx.beginPath(); for (let i = 0; i <= 12; i++) { const q = hemPt(i / 12); i ? ctx.lineTo(q[0], q[1] - 18) : ctx.moveTo(q[0], q[1] - 18); } ctx.stroke(); }
            ctx.restore();
        }
    } else {
        // coat with tails over the trousers
        const ct_ = () => { ctx.beginPath(); ctx.moveTo(shL[0] + 4, shL[1] + 10); ctx.bezierCurveTo(shL[0] - 8, chest[1] + 30, waist[0] - bodyW - 8, waist[1] - 30, waist[0] - bodyW - 4, waist[1]);
            ctx.quadraticCurveTo(LL.hip[0] - 56 + skirt * 0.4, LL.hip[1] + 60, LL.hip[0] - 40 + skirt * 0.6, LL.knee[1] - 30); ctx.lineTo(pelvis[0] + skirt * 0.5, isMed ? LL.knee[1] - 26 : pelvis[1] + 40);
            ctx.lineTo(LR.hip[0] + 40 + skirt * 0.6, LR.knee[1] - 30); ctx.quadraticCurveTo(LR.hip[0] + 56 + skirt * 0.4, LR.hip[1] + 60, waist[0] + bodyW + 4, waist[1]);
            ctx.bezierCurveTo(waist[0] + bodyW + 8, waist[1] - 30, shR[0] + 8, chest[1] + 30, shR[0] - 4, shR[1] + 10); ctx.quadraticCurveTo(neckB[0], neckB[1] + 26, shL[0] + 4, shL[1] + 10); ctx.closePath(); };
        inked(ctx, ct_, sil || ch.coat || C.robe, ink({ shade: sil ? null : shadeGrad(ctx, L, shL[0] - 60, neckB[1], shR[0] + 60, LL.knee[1], 0.55) }));
    }
    if (isBali && ch.saput && !female) {   // the saput: a shorter cloth wrapped over the kamen, to the knee
        const sy0 = waist[1] - 4, kn = Math.max(LL.knee[1], LR.knee[1]) - 10;
        const spt = () => { ctx.beginPath(); ctx.moveTo(waist[0] - bodyW - 6, sy0); ctx.lineTo(waist[0] + bodyW + 6, sy0); ctx.quadraticCurveTo(waist[0] + bodyW + 30 + skirt * 0.3, (sy0 + kn) / 2, LR.knee[0] + 40 + skirt * 0.5, kn);
            ctx.quadraticCurveTo(pelvis[0] + skirt * 0.5, kn + 26, LL.knee[0] - 40 + skirt * 0.5, kn - 8); ctx.quadraticCurveTo(waist[0] - bodyW - 30 + skirt * 0.3, (sy0 + kn) / 2, waist[0] - bodyW - 6, sy0); ctx.closePath(); };
        inked(ctx, spt, sil || ch.saput, ink({ shade: sil ? null : shadeGrad(ctx, L, waist[0] - 90, sy0, waist[0] + 90, kn, 0.5) }));
        if (!sil && ch.poleng) { ctx.save(); spt(); ctx.clip(); ctx.fillStyle = 'rgba(20,16,14,0.85)'; for (let i = -6; i < 6; i++) for (let j = 0; j < 8; j++) if ((i + j) % 2 === 0) ctx.fillRect(waist[0] + i * 22, sy0 + j * 22, 22, 22); ctx.restore(); }
    }
    // ================= TORSO (bodice / shirt front) — drawn over the skirt top
    if (!tunic && !trousers) {
        const bw = female ? 44 : bodyW, TL = torsoSide(-1, shL, bw), TR = torsoSide(1, shR, bw);
        const bd = () => { ctx.beginPath(); ctx.moveTo(TL.nb[0], TL.nb[1]); torsoDown(TL);
            ctx.quadraticCurveTo(waist[0], waist[1] + 16, TR.wst[0], TR.wst[1]); torsoUp(TR);
            ctx.quadraticCurveTo(neckB[0], neckB[1] + (female ? 36 : 22), TL.nb[0], TL.nb[1]); ctx.closePath(); };
        inked(ctx, bd, sil || (isQ ? C.robe : isBali ? C.top : col(mix(C.robe, '#000', 0.12))), ink({ shade: sil ? null : shadeGrad(ctx, L, shL[0] - 30, neckB[1], shR[0] + 30, waist[1], 0.5) }));
        if (!sil && female) { ctx.strokeStyle = 'rgba(0,0,0,0.25)'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(chest[0] - 30, chest[1] + 20); ctx.quadraticCurveTo(chest[0], chest[1] + 36, chest[0] + 30, chest[1] + 20); ctx.stroke(); }
        if (isBali && !sil) {
            if (female) {   // kebaya: lace edge down the opening, a brooch, the inner band
                ctx.strokeStyle = col(mix(C.top, '#fff', 0.5), 0.9); ctx.lineWidth = 4; ctx.setLineDash([3, 5]); ctx.beginPath(); ctx.moveTo(neckB[0] - 18, neckB[1] + 10); ctx.quadraticCurveTo(chest[0] - 4, chest[1] + 10, waist[0] - 4, waist[1] - 6); ctx.moveTo(neckB[0] + 18, neckB[1] + 10); ctx.quadraticCurveTo(chest[0] + 6, chest[1] + 10, waist[0] + 4, waist[1] - 6); ctx.stroke(); ctx.setLineDash([]);
                ctx.fillStyle = ch.inner || '#c8a060'; ctx.beginPath(); ctx.moveTo(neckB[0] - 14, neckB[1] + 14); ctx.lineTo(neckB[0] + 14, neckB[1] + 14); ctx.lineTo(chest[0] + 4, chest[1] + 30); ctx.lineTo(chest[0] - 4, chest[1] + 30); ctx.closePath(); ctx.fill();
                ctx.fillStyle = '#e2b450'; ellipse(ctx, chest[0], chest[1] + 4, 5, 5); ctx.fill();
            } else if (ch.collar !== false) { ctx.strokeStyle = 'rgba(0,0,0,0.35)'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(neckB[0] - 20, neckB[1] + 8); ctx.lineTo(neckB[0], neckB[1] + 34); ctx.lineTo(neckB[0] + 20, neckB[1] + 8); ctx.moveTo(neckB[0], neckB[1] + 34); ctx.lineTo(waist[0], waist[1]); ctx.stroke();
                ctx.fillStyle = 'rgba(0,0,0,0.3)'; for (let i = 0; i < 3; i++) { ellipse(ctx, lerp(neckB[0], waist[0], 0.25 + i * 0.25) + 5, lerp(neckB[1] + 34, waist[1], 0.25 + i * 0.25), 3, 3); ctx.fill(); } }
            // the sash (selendang / umpal) around the waist, a knot and a falling tail
            const sc = ch.sash || (female ? '#e8b030' : '#f0e8d8'), sw2 = clamp(S2.lam || 0, -60, 60) * 0.4;
            const sb = () => { ctx.beginPath(); ctx.moveTo(waist[0] - bodyW - 4, waist[1] - 16); ctx.quadraticCurveTo(waist[0], waist[1] - 8, waist[0] + bodyW + 4, waist[1] - 16); ctx.lineTo(waist[0] + bodyW + 6, waist[1] + 12); ctx.quadraticCurveTo(waist[0], waist[1] + 22, waist[0] - bodyW - 6, waist[1] + 12); ctx.closePath(); };
            inked(ctx, sb, sc, ink({ lw: lw * 0.9 }));
            const kx = waist[0] + (female ? -bodyW * 0.6 : bodyW * 0.55);
            const tl = () => { ctx.beginPath(); ctx.moveTo(kx - 8, waist[1] + 6); ctx.quadraticCurveTo(kx - 14 + sw2, waist[1] + 60, kx - 6 + sw2 * 1.5, waist[1] + 110); ctx.lineTo(kx + 14 + sw2 * 1.5, waist[1] + 104); ctx.quadraticCurveTo(kx + 10 + sw2, waist[1] + 56, kx + 10, waist[1] + 6); ctx.closePath(); };
            inked(ctx, tl, sc, ink({ lw: lw * 0.9 })); ctx.fillStyle = col(mix(sc, '#000', 0.3)); ellipse(ctx, kx, waist[1] + 2, 12, 10); ctx.fill();
        }
    }
    if (isMed && !sil) {   // scrubs: V-neck, chest pocket; doctor's coat: lapels, pocket, a stethoscope
        ctx.strokeStyle = 'rgba(0,0,0,0.3)'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(neckB[0] - 24, neckB[1] + 6); ctx.lineTo(neckB[0], neckB[1] + 44); ctx.lineTo(neckB[0] + 24, neckB[1] + 6); ctx.stroke(); ctx.strokeRect(chest[0] - 46, chest[1] + 6, 26, 28);
        if (cos_ === 'coat') { ctx.strokeStyle = '#2a2a30'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(neckB[0] - 22, neckB[1] + 4); ctx.quadraticCurveTo(chest[0] - 34, chest[1] + 30, chest[0] - 6, chest[1] + 44); ctx.quadraticCurveTo(chest[0] + 30, chest[1] + 30, neckB[0] + 22, neckB[1] + 4); ctx.stroke(); ctx.fillStyle = '#9aa4ac'; ellipse(ctx, chest[0] - 6, chest[1] + 48, 8, 8); ctx.fill(); }
    }
    if (isUni && !isMed && !sil) {   // uniform details: buttons, sash, belt, epaulettes, collar
        ctx.fillStyle = C.trim || '#e2b450'; for (let i = 0; i < 6; i++) { ellipse(ctx, lerp(neckB[0], waist[0], i / 6) + 4, lerp(neckB[1] + 24, waist[1] + 20, i / 6), 4.5, 4.5); ctx.fill(); }
        if (cos_ !== 'foreign') { const sh = () => { ctx.beginPath(); ctx.moveTo(shR[0] - 4, shR[1] + 4); ctx.lineTo(shR[0] + 18, shR[1] + 18); ctx.lineTo(waist[0] - bodyW + 6, waist[1] + 26); ctx.lineTo(waist[0] - bodyW - 4, waist[1] + 2); ctx.closePath(); };
            inked(ctx, sh, C.sash || '#a01e28', ink({ lw: lw * 0.8 }));
            [shL, shR].forEach((S, i) => { const ep = () => { ctx.beginPath(); ctx.ellipse(S[0] + (i ? -4 : 4), S[1] + 2, 22, 9, i ? 0.2 : -0.2, 0, TAU); }; inked(ctx, ep, C.trim, ink({ lw: lw * 0.8 })); }); }
        else { const wc = () => { ctx.beginPath(); ctx.moveTo(neckB[0] - 24, neckB[1] + 10); ctx.lineTo(neckB[0] + 24, neckB[1] + 10); ctx.lineTo(waist[0] + 26, waist[1] + 40); ctx.lineTo(waist[0], waist[1] + 60); ctx.lineTo(waist[0] - 26, waist[1] + 40); ctx.closePath(); };
            inked(ctx, wc, ch.vestCol || '#4a3a30', ink({ lw: lw * 0.8 })); ctx.fillStyle = C.white; ctx.beginPath(); ctx.moveTo(neckB[0] - 16, neckB[1] + 4); ctx.lineTo(neckB[0] + 16, neckB[1] + 4); ctx.lineTo(neckB[0], neckB[1] + 50); ctx.closePath(); ctx.fill(); ctx.fillStyle = '#141012'; ellipse(ctx, neckB[0], neckB[1] + 12, 12, 7); ctx.fill(); }
        if (!isMed) { ctx.fillStyle = '#1a1210'; ctx.fillRect(waist[0] - bodyW, waist[1] + 30, bodyW * 2, 12); }
    }
    // ================= LAMBA FRONT (worn or over the head)
    if ((lamMode === 'worn' || lamMode === 'head') && (cos_ === 'mlamba' || isQ) && !p.noLamba) {
        const sw = clamp(S2.lam || 0, -90, 90) * 0.7, sy = clamp(S2.lamY || 0, -40, 40) * 0.5, lc = lamC, len = female ? 240 : 290;
        const endL = () => { ctx.beginPath(); ctx.moveTo(shL[0] - 22, shL[1] - 8); ctx.quadraticCurveTo(neckB[0] - 20, neckB[1] + 8, neckB[0] - 14, neckB[1] + 26);
            ctx.bezierCurveTo(neckB[0] - 26, chest[1] + 40, waist[0] - 40 + sw * 0.4, waist[1] - 10, waist[0] - 34 + sw, waist[1] + len - 170 + sy);
            ctx.lineTo(waist[0] - bodyW - 14 + sw, waist[1] + len - 154 + sy);
            ctx.bezierCurveTo(waist[0] - bodyW - 26 + sw * 0.5, waist[1] - 20, shL[0] - 40, chest[1] + 20, shL[0] - 22, shL[1] - 8); ctx.closePath(); };
        const endR = () => { ctx.beginPath(); ctx.moveTo(shR[0] + 22, shR[1] - 8); ctx.quadraticCurveTo(neckB[0] + 20, neckB[1] + 8, neckB[0] + 12, neckB[1] + 26);
            ctx.bezierCurveTo(neckB[0] - 10, chest[1] + 30, waist[0] - 40, waist[1] - 50, shL[0] - 26, chest[1] + 6);
            ctx.quadraticCurveTo(shL[0] - 40, chest[1] + 56, waist[0] - 44 + sw * 0.5, waist[1] + 10);
            ctx.bezierCurveTo(waist[0] + 10 + sw * 0.5, waist[1] + 30, waist[0] + bodyW + 6 + sw * 0.7, waist[1] + 40, waist[0] + bodyW + 12 + sw, waist[1] + len - 196 + sy);
            ctx.lineTo(waist[0] + bodyW - 20 + sw, waist[1] + len - 146 + sy);
            ctx.bezierCurveTo(waist[0] + bodyW + 36 + sw * 0.5, waist[1] - 20, shR[0] + 40, chest[1] + 20, shR[0] + 22, shR[1] - 8); ctx.closePath(); };
        const lshade = (x0, y0, x1, y1) => sil ? null : shadeGrad(ctx, L, x0, y0, x1, y1, 0.5);
        inked(ctx, endL, lc, ink({ shade: lshade(shL[0] - 40, neckB[1], neckB[0], waist[1] + len - 150) }));
        inked(ctx, endR, lc, ink({ shade: lshade(neckB[0] - 80, neckB[1], shR[0] + 40, waist[1] + len - 140) }));
        if (!sil) {
            ctx.strokeStyle = 'rgba(60,40,50,0.26)'; ctx.lineWidth = 3; ctx.lineCap = 'round';
            for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.moveTo(neckB[0] - 6 - i * 10, chest[1] - 10 + i * 18); ctx.quadraticCurveTo(waist[0] - 10 - i * 8, waist[1] - 30 + i * 6, shL[0] - 22 - i * 4, chest[1] + 26 + i * 18); ctx.stroke(); }
            for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.moveTo(waist[0] + 30 + i * 18 + sw * 0.6, waist[1] + 50); ctx.quadraticCurveTo(waist[0] + 40 + i * 20 + sw, waist[1] + 110, waist[0] + 36 + i * 22 + sw, waist[1] + len - 180 + sy); ctx.stroke(); }
            ctx.strokeStyle = C.stripe || '#8a2a24'; ctx.lineWidth = isQ ? 6 : 3.5;
            ctx.beginPath(); ctx.moveTo(waist[0] - 36 + sw, waist[1] + len - 182 + sy); ctx.lineTo(waist[0] - bodyW - 12 + sw, waist[1] + len - 166 + sy);
            ctx.moveTo(waist[0] + bodyW + 10 + sw, waist[1] + len - 208 + sy); ctx.lineTo(waist[0] + bodyW - 20 + sw, waist[1] + len - 158 + sy); ctx.stroke();
            // fringe on the ends
            ctx.strokeStyle = col(mix(lc, '#000', 0.2)); ctx.lineWidth = 1.6;
            for (let i = 0; i <= 6; i++) { const a = V.lerp([waist[0] - 34 + sw, waist[1] + len - 170 + sy], [waist[0] - bodyW - 14 + sw, waist[1] + len - 154 + sy], i / 6); ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(a[0] + sw * 0.15, a[1] + 14); ctx.stroke(); }
        }
    }
    // necklace (bounces and swings a beat late)
    if (ch.beads && !sil) { const bs = clamp(S2.bead || 0, -60, 60) * 0.25; ctx.fillStyle = ch.beads; ctx.strokeStyle = INK; ctx.lineWidth = 1.2;
        for (let i = 0; i <= 11; i++) { const a = 0.35 + i / 11 * (Math.PI - 0.7); ellipse(ctx, neckB[0] + Math.cos(a) * 30 + bs * Math.sin(a), neckB[1] + 12 + Math.sin(a) * (26 + Math.abs(bs) * 0.2), 4.2, 4.2); ctx.fill(); ctx.stroke(); } }
    if (isQ && !sil) { for (let k = 0; k < 3; k++) { ctx.strokeStyle = k === 1 ? '#fff0c0' : '#d6a84a'; ctx.lineWidth = 4 - k; ctx.beginPath(); ctx.arc(neckB[0], neckB[1] + 2, 26 + k * 9, 0.25, Math.PI - 0.25); ctx.stroke(); } }

    // ================= ARMS + HANDS
    const sleeve = sil || (trousers ? (ch.coat || C.robe) : tunic ? col(mix(C.robe, '#7a6448', 0.26)) : isBali ? col(mix(C.top, '#000', 0.06)) : col(mix(C.robe, '#000', 0.1)));
    const arm = (S, spec, hp, side, k) => {
        const tgt = V.add(chest, V.rot(spec.ik || [side * 40, 140], spineA));
        const e = ik(S[0], S[1], tgt[0], tgt[1], MGB.up, MGB.fore, spec.bend ?? -side);
        const el = [e[0], e[1]], hd = [e[2], e[3]];
        const wrist = V.add(hd, V.mul(V.sub(el, hd), 0.1));
        const pth = () => limbPath(ctx, S, el, wrist, 46, 30, 22, 6);
        const bare = (isBali || isMed) && !!ch.short;   // short sleeves, forearms bare
        if (bare) {
            inked(ctx, () => limbPath(ctx, el, V.lerp(el, wrist, 0.5), wrist, 30, 26, 22, 0), skinFill(ctx, ch, L, el, wrist, sil, k), ink({ rimA: 0.3 }));
            const sv = () => limbPath(ctx, V.add(S, V.mul(V.sub(el, S), -0.12)), V.lerp(S, el, 0.6), V.lerp(S, el, 1.06), 54, 46, 40, 0);
            inked(ctx, sv, sleeve, ink({ shade: sil ? null : shadeGrad(ctx, L, S[0] - 40, S[1] - 30, el[0] + 40, el[1] + 30, 0.45) }));
        } else {
            inked(ctx, pth, sleeve, ink({ shade: sil ? null : shadeGrad(ctx, L, Math.min(S[0], hd[0]) - 40, Math.min(S[1], hd[1]) - 40, Math.max(S[0], hd[0]) + 40, Math.max(S[1], hd[1]) + 40, 0.5) }));
            if (!sil) { ctx.strokeStyle = 'rgba(0,0,0,0.28)'; ctx.lineWidth = 3; ctx.beginPath(); const m = V.lerp(el, wrist, 0.4); ctx.moveTo(el[0], el[1]); ctx.quadraticCurveTo(m[0] + 6, m[1] + 6, wrist[0], wrist[1]); ctx.stroke(); }
        }
        const ang = Math.atan2(hd[1] - el[1], hd[0] - el[0]);
        { const m = ctx.getTransform(), fx = V.add(hd, V.mul(V.sub(hd, el), 0.55)); (p._hands || (p._hands = {}))[side] = [m.a * fx[0] + m.c * fx[1] + m.e, m.b * fx[0] + m.d * fx[1] + m.f]; }
        if (!bare && !sil) { ctx.save(); ctx.translate(wrist[0], wrist[1]); ctx.rotate(ang); ctx.fillStyle = isMed ? col(mix(ch.coat || C.robe, '#fff', 0.3)) : trousers ? (ch.facing || '#e2b450') : isBali ? col(mix(C.top, '#fff', 0.3)) : col(mix(C.robe, '#fff', 0.25)); ctx.fillRect(-6, -13, 10, 26); ctx.restore(); }
        if (female && !sil && cos_ === 'mlamba') { ctx.save(); ctx.translate(wrist[0], wrist[1]); ctx.rotate(ang); ctx.fillStyle = ch.beads || '#e2b450'; for (let i = -2; i <= 2; i++) { ellipse(ctx, 4, i * 6, 3.2, 3.2); ctx.fill(); } ctx.restore(); }
        ctx.save(); ctx.translate(hd[0], hd[1]); ctx.rotate(ang + ((hp && hp.rot) || 0));
        if (hp && hp.prop) drawPropInHand(ctx, hp.prop, side, p);
        drawHand(ctx, ch, p, hp || H_REL, L, side === 1 ? 1 : -1);
        ctx.restore();
        if (lamMode === 'held' && (cos_ === 'mlamba' || isQ) && !sil) {   // the lamba end gathered in the fist
            ctx.save(); ctx.translate(hd[0], hd[1]); ctx.fillStyle = lamC; ctx.strokeStyle = INK; ctx.lineWidth = lw; ctx.beginPath(); ctx.ellipse(side * 6, 14, 16, 22, side * 0.3, 0, TAU); ctx.fill(); ctx.stroke(); ctx.restore(); }
        return { hd, el };
    };
    const armBehind = s => { const a = s < 0 ? p.armL : p.armR; return a && a.behind; };
    const drawArms = (behind) => {
        const order = lightSide > 0 ? [[-1, far], [1, 0]] : [[1, far], [-1, 0]];
        order.forEach(([s, k]) => { if (!!armBehind(s) !== behind) return; s < 0 ? arm(shL, p.armL || {}, p.handL, -1, k) : arm(shR, p.armR || {}, p.handR, 1, k); });
    };
    // ================= HEAD (faces and hair from the V1 rig), earrings
    const drawHeadAll = () => {
        drawHeadAt(ctx, ch, p, headC, headA, C, L, sil, ink, lw, false);
        if (p.sockets) {   // the dead queen: hollow, shadowed eyes with a pinpoint of light (where the eyes sit on the V1 head)
            ctx.save(); ctx.translate(headC[0], headC[1]); ctx.rotate(headA);
            const ex = 23, ey = (p.sockY ?? -2), yw = (p.yaw || 0) * 10;
            [-1, 1].forEach(sg => { ctx.save(); ctx.translate(sg * ex + yw, ey); ctx.scale(1, 0.75); ctx.fillStyle = rg(ctx, 0, 0, 0, 24, [[0, 'rgba(6,0,10,0.96)'], [0.45, 'rgba(8,2,14,0.85)'], [1, 'rgba(10,2,16,0)']]); ellipse(ctx, 0, 0, 25, 25); ctx.fill(); ctx.restore(); });
            const m = ctx.getTransform(); p._eyes = [-1, 1].map(sg => [m.a * (sg * ex + yw) + m.c * ey + m.e, m.b * (sg * ex + yw) + m.d * ey + m.f]);
            ctx.restore();
        }
        if (female && !sil && ch.earrings !== false) { const hl = clamp(S2.roll || 0, -0.6, 0.6) * 30;
            ctx.save(); ctx.translate(headC[0], headC[1]); ctx.rotate(headA);
            [-1, 1].forEach(s => { const ex = s * 42 * (1 - Math.abs(p.yaw || 0) * 0.3) + (p.yaw || 0) * 6, ey = 18; ctx.strokeStyle = '#c89a3a'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(ex, ey); ctx.lineTo(ex + hl * 0.4, ey + 16); ctx.stroke();
                ctx.fillStyle = '#f0c860'; ellipse(ctx, ex + hl * 0.45, ey + 20, 5, 6); ctx.fill(); });
            ctx.restore(); }
    };
    drawArms(true);
    const raised = (a => a && a.ik && a.ik[1] < -110);
    if (raised(p.armL) || raised(p.armR)) { drawHeadAll(); drawArms(false); }
    else { drawArms(false); drawHeadAll(); }
    if (p.prop && p.prop.after) p.prop.after(ctx, { chest, neckB, headC, waist, shL, shR });
    ctx.restore();
}
// world position of a hand (figure space) for a given arm spec: used by the held lamba before the arms are drawn
function armHand(chest, S, spec, spineA, side) {
    const tgt = V.add(chest, V.rot((spec && spec.ik) || [side * 40, 140], spineA));
    const e = ik(S[0], S[1], tgt[0], tgt[1], MGB.up, MGB.fore, (spec && spec.bend) ?? -side);
    return [e[2], e[3]];
}
