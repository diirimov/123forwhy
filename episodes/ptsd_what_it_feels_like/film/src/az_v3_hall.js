// ============================================================================
// ALZHEIMER'S V3 · the hallway (22.154 - 24.923), one continuous take from behind her (the full-figure rig in the hall's
// own pinhole camera, so her feet stand on its boards):
//   22.15  she walks down the moonlit hall in her robe and slippers: short, careful steps, the weight rocking from foot
//          to foot, the arms barely swinging, her eyes on the floor
//   23.0   a glance at the photographs on the left; the next step comes late and short (hesitation); she stops, the feet
//          close; she looks right, at her daughter's door (the line of lamplight under it)
//   24.0   (Fm) she lifts her hand toward that door, and the hall pulls away from her: the door slides off down a
//          corridor that keeps getting longer; her hand hangs in the air, then comes back slowly to her chest
// The camera follows at her pace (a smoothed track of her pelvis); the stretch is the dolly-zoom of V2 plus a warp that
// carries everything beyond her reach away. azHallMom is replaced by the rig too (F5f: unsteady on the turning floor).
// ============================================================================
'use strict';
// ---- the hall camera with a warp: beyond o.warp.piv everything moves away by o.warp.D (ramped over o.warp.ramp cm)
function azHallCam(o = {}) {
    const st = o.stretch || 0, f = AZH.f * (1 - 0.42 * st), L = AZH.L * (1 + 3.6 * st), cz = o.cz || 0, wp = o.warp;
    return { f, L, cz, vx: AZH.vx + (o.dx || 0), vy: AZH.vy + (o.dy || 0), eye: o.eye ?? AZH.eye,
        P(x, y, z) { if (wp && wp.D > 0 && z > wp.piv) z += wp.D * smooth(clamp((z - wp.piv) / wp.ramp)); const d = Math.max(4, z - cz); return [this.vx + this.f * x / d, this.vy + this.f * (this.eye - y) / d]; } };
}
// the daughter's door stays the same door while the hall grows (o.dtrZ)
(function () { const src = azHall.toString(), a = 'const dtrDoor = doors.filter(d => d.sd === 1).slice(-1)[0];';
    if (!src.includes(a)) throw new Error('azHall patch: door line not found');
    azHall = (0, eval)('(' + src.replace(a, 'const dtrDoor = o.dtrZ ? doors.find(d => d.z === o.dtrZ) : doors.filter(d => d.sd === 1).slice(-1)[0];') + ')'); })();
// the rig seen through a hall camera (hall z grows away from the lens; the rig's Z grows toward it)
function az3HallV(C, zRef) { return azfPersp({ cam: [0, C.eye, -C.cz], el: 0, f: C.f, cx: C.vx, cy: C.vy, d0: Math.max(30, zRef - C.cz) }); }
const az3HW = (x, y, z) => [x, y, -z];
const AZ3_ROBE = '#b08890';
const AZ3_LK_ROBE = { B: AZF_BODY.mom, skin: AZ_SKIN.mom, legs: 'bare', shoe: 'slip', ink: 'rgba(22,16,24,0.92)',
    skirt: { col: AZ3_ROBE, dark: '#4a3440', light: '#dcc0c4', lining: '#2e2028', len: 27, rh: 20, folds: 11, hemWave: 0.7 },
    top: { col: AZ3_ROBE, dark: '#4a3440', light: '#dcc0c4' }, sleeve: AZ3_ROBE, sash: '#6a4a56', hair: { type: 'bun', col: '#d6d2cc' } };
const AZ3_LT_HALL = { lx: 0.2, ly: -0.98, wx: 0.12, wz: -1, rim: '#a8c0ff', rimK: 0.7 };
// ---- the walk: [foot, t0, t1, x, z (ball, hall cm), lift]
const AZ3H = { dtrZ: 410, knob: [70, 118, 408], reach0: 24.03, reach1: 24.45, back0: 24.56, back1: 24.92 };
const AZ3H_STEPS = [['R', 21.95, 22.52, 16, 298, 2.6], ['L', 22.66, 23.22, 2, 332, 2.4], ['R', 23.38, 23.82, 25, 356, 1.8], ['L', 23.88, 24.14, 9, 360, 1.2]];
const AZ3H_W = [[21.9, 0.15], [22.52, 0.15], [22.66, 0.85], [23.22, 0.85], [23.38, 0.15], [23.82, 0.15], [23.88, 0.85], [24.14, 0.85], [24.4, 0.55]];
function az3HallFeet(t) {
    const F = { L: { x: -4, z: 262, lift: 0, th: 0 }, R: { x: 12, z: 222, lift: 0, th: 0 } }, bump = (x, a, b) => x <= a || x >= b ? 0 : Math.sin(Math.PI * (x - a) / (b - a));
    for (const [sd, t0, t1, x, z, lh] of AZ3H_STEPS) {
        if (t >= t1) { F[sd] = { x, z, lift: 0, th: 0 }; continue; }
        if (t > t0) { const u = (t - t0) / (t1 - t0), e = easeInOut(u, 1.7), f = F[sd]; F[sd] = { x: lerp(f.x, x, e), z: lerp(f.z, z, e), lift: lh * bump(u, 0.05, 0.95), th: 0.3 * bump(u, 0, 0.45) - 0.14 * bump(u, 0.55, 1) }; }
        break;
    }
    return F;
}
function az3HallPel(t) { const F = az3HallFeet(t), wR = azfK(AZ3H_W, t), mx = (F.L.x + F.R.x) / 2, mz = (F.L.z + F.R.z) / 2;
    return { F, wR, x: mx + (lerp(F.L.x, F.R.x, wR) - mx) * 0.6, z: lerp(F.L.z, F.R.z, wR) * 0.5 + mz * 0.5 - 0.52 * AZF_BODY.mom.footL + 3 }; }
// the camera follows a smoothed track of her pelvis (no step jitter), 140 cm behind
function az3HallFollow(t) { let s = 0, w = 0; for (let k = -6; k <= 6; k++) { const g = Math.exp(-k * k / 18); s += g * az3HallPel(t + k * 0.05).z; w += g; } return s / w - 140; }
// her pose at t (hall walk + stop + reach + withdraw)
function az3HallPose(t) {
    const Lk = AZ3_LK_ROBE, B = Lk.B, Pe = az3HallPel(t), F = Pe.F, toe = 0.12;
    const feet = { L: { B: az3HW(F.L.x, F.L.lift, F.L.z), d: [-Math.sin(toe), 0, -Math.cos(toe)], th: F.L.th }, R: { B: az3HW(F.R.x, F.R.lift, F.R.z), d: [Math.sin(toe), 0, -Math.cos(toe)], th: F.R.th } };
    const re = easeInOut(clamp((t - AZ3H.reach0) / (AZ3H.reach1 - AZ3H.reach0)), 1.6), wb = easeInOut(clamp((t - AZ3H.back0) / (AZ3H.back1 - AZ3H.back0)), 1.4);
    const look = azfK([[22.9, 0], [23.12, 0.42], [23.4, 0.3], [23.62, 0], [23.78, 0], [24.0, -0.72], [24.45, -0.6], [24.92, -0.22]], t);
    const pitch = -azfK([[22.2, 0.16], [22.9, 0.14], [23.12, 0.02], [23.6, 0.1], [24.0, -0.02], [24.45, -0.08], [24.6, -0.04], [24.92, 0.26]], t);
    const P = { root: az3HW(Pe.x, 0, Pe.z), h: Math.PI, pel: [0, 0, 0], roll: 0.05 * (Pe.wR - 0.5), yaw: 0.003 * (F.L.z - F.R.z), chestYaw: -0.004 * (F.L.z - F.R.z) + 0.3 * look,
        lean: 0.05 + 0.07 * re * (1 - wb) - 0.02 * wb, head: { yaw: look * 0.7, pitch, roll: 0.05 * wb }, feet, swing: [0, 1.5 * (Pe.wR - 0.5)] };
    azPelFit(P, B, 0.6 * re * (1 - wb), 0.962);
    const J0 = azfSolve(P, Lk), fwd = [0, 0, -1], dn = [0, -1, 0];
    const sw = clamp(0.2 * (F.R.z - F.L.z), -7, 7), arms = {};
    for (const [sd, k] of [['L', 1], ['R', -1]]) { const sh = J0.arms[sd].sh, off = k * sw + 3;
        arms[sd] = { hand: h3.add(h3.add(h3.add(sh, dn, 45), fwd, off), [-1, 0, 0], k * 3.5), open: 0.25, hdir: h3.nm([k * -0.12, -1, -0.25]), wa: [0, 0, -1] }; }
    // the reach: her right hand toward the door's handle, then back to her chest
    if (re > 0) { const sh = J0.arms.R.sh, kb = az3HW(...AZ3H.knob), dir = h3.nm(h3.sub(kb, sh)), Rp = h3.add(sh, dir, 45 + 0.6 * Math.sin(t * 37) * (re > 0.98 && wb < 0.02 ? 1 : 0));
        const Cp = h3.add(h3.add(h3.add(J0.chest, J0.f2, 15), dn, 4), J0.l2, 2), rest = arms.R.hand;
        const a = h3.add(h3.add(h3.lerp(rest, Rp, re), fwd, 9 * Math.sin(Math.PI * re)), dn, -5 * Math.sin(Math.PI * re)), b = h3.add(h3.lerp(Rp, Cp, wb), dn, 7 * Math.sin(Math.PI * wb));
        arms.R = { hand: wb > 0 ? b : a, open: lerp(lerp(0.25, 1, re), 0.15, wb), hdir: h3.nm(h3.lerp(h3.lerp([0.1, -1, -0.25], dir, re), [-0.4, 0.6, -0.5], wb)),
            elbow: h3.nm(h3.lerp([0.6, -1, 0.3], [0.9, -0.8, 0.3], wb)) }; }
    P.arms = arms;
    return { P, Lk, Pe };
}
// ---- her back, illustrated (the V2 look: soft knit robe, silver bun) but built on the rig's 3D joints, so every part
//      moves with the walk: legs + slippers from the rig below the hem; the robe, sash, collar, sleeves, hands, nape, ears,
//      hair and bun drawn over the solved skeleton in the hall's perspective
const AZ3_LK_LEGS = { B: AZF_BODY.mom, skin: AZ_SKIN.mom, legs: 'bare', shoe: 'slip', ink: 'rgba(22,16,24,0.92)' };
function az3MomBack(ctx, V, P, J, t, Lt) {
    const B = AZF_BODY.mom, ts = B.torso, up = AZF_UP, add = h3.add, S = AZ_SKIN.mom, INK = '#16100e', K = AZ3_ROBE;
    const pr = p => { const q = V.P(p); return [q[0], q[1]]; }, sc = p => V.P(p)[3], s0 = sc(J.chest), inkW = Math.max(2, 0.55 * s0);
    const kD = ttHex(mix(K, '#000000', 0.45)), kM = ttHex(mix(K, '#000000', 0.22)), kL = ttHex(mix(K, '#ffffff', 0.1));
    const f = J.f, l = J.l, f2 = J.f2, l2 = J.l2, toCam = d => V.dz(d);
    // 1. the legs and slippers
    azfDraw(ctx, V, P, AZ3_LK_LEGS, J, Lt, { legsOnly: true });
    // 2. the robe's hem (the rig's skirt geometry: the shins push it, it lags as she sways)
    const hemY = 27, so = { waist: add(J.pel, up, 6 * ts), f, l, rw: [11 * ts, 12.5 * ts, 16 * ts], hemY, rh: 20.5, folds: 11, swing: P.swing || [0, 0], hemWave: 0.7,
        push: ['L', 'R'].map(sd => { const L = J.legs[sd], y = hemY, tt = clamp((L.hip[1] - y) / Math.max(1, L.hip[1] - L.knee[1])); const pt = tt < 1 ? h3.lerp(L.hip, L.knee, tt) : h3.lerp(L.knee, L.ankle, clamp((L.knee[1] - y) / Math.max(1, L.knee[1] - L.ankle[1]))); return [pt, 6.2]; }) };
    const G = azfSkirtGeo(V, so), N = G.N, HP = G.Hp.map(pr);
    let iL = 0, iR = 0, kc = 0; for (let k = 0; k < N; k++) { if (HP[k][0] < HP[iL][0]) iL = k; if (HP[k][0] > HP[iR][0]) iR = k; if (toCam(G.rad(k)) > toCam(G.rad(kc))) kc = k; }
    const route = dir => { const r = []; let k = iL, hit = false; for (let n = 0; n <= N; n++) { r.push(k); if (k === kc) hit = true; if (k === iR) break; k = (k + dir + N) % N; } return hit ? r : null; };
    const bottom = (route(1) || route(-1)).map(k => HP[k]);
    // the ring at angle a around her back (a = 0: straight at us), on a ring of centre c, radii rf (front/back) and rl
    const ringPt = (c, ff, ll, rb, rl, a) => add(add(c, ff, -Math.cos(a) * rb), ll, Math.sin(a) * rl);
    const hemAt = a => { const ph = ((Math.PI - a) / TAU * N + N) % N, k = Math.floor(ph), u = ph - k; return h3.lerp(G.Hp[k], G.Hp[(k + 1) % N], u); };
    const sideOf = k => { const sd = k > 0 ? 'L' : 'R', sh = J.arms[sd].sh;
        return { neck: add(add(J.neck, l2, k * 6.6 * ts), up, -1.5), shT: add(add(sh, up, 3.4), l2, -k * 2.0), shO: add(add(sh, l2, k * 4.4), up, -2.2), pit: add(add(J.chest, l2, k * 14.4 * ts), up, -7), wst: add(J.waist, l, k * 12.4 * ts), hip: add(add(J.pel, up, 2), l, k * 16.8 * ts) }; };
    const SL = sideOf(1), SR = sideOf(-1), nb = add(add(J.neck, f2, -5.5), up, 1.2);
    const outline = [SL.neck, SL.shT, SL.shO, SL.pit, SL.wst, SL.hip].map(pr).concat(bottom, [SR.hip, SR.wst, SR.pit, SR.shO, SR.shT, SR.neck, nb].map(pr));
    const robePath = () => smoothPath(ctx, outline, true, 0.42);
    // the arms, sleeves and hands (drawn behind the body when they are farther than the chest)
    const tc = V.P(J.chest)[2];
    const armUnit = sd => {
        const A = J.arms[sd], k = A.k, a = A.a || {}, sh = add(add(A.sh, up, -2.6), J.l2, -k * 0.8), el = A.el, wr = A.wr, elc = h3.sub(h3.add(el, el, 1), h3.lerp(sh, wr, 0.5));
        const C3 = u => { const v = 1 - u; return [0, 1, 2].map(i => v * v * sh[i] + 2 * u * v * elc[i] + u * u * wr[i]); };
        const n = 14, cl = [], wd = []; for (let i = 0; i <= n; i++) { const u = i / n, p = C3(u); cl.push(p); wd.push((u < 0.5 ? lerp(4.6, 3.9, u * 2) : lerp(3.9, 4.3, (u - 0.5) * 2)) * sc(p)); }
        const sp = cl.map(pr), Lf = [], Rt = []; for (let i = 0; i <= n; i++) { const a0 = sp[Math.max(0, i - 1)], b0 = sp[Math.min(n, i + 1)], dx = b0[0] - a0[0], dy = b0[1] - a0[1], L = Math.hypot(dx, dy) || 1, nx = -dy / L, ny = dx / L; Lf.push([sp[i][0] + nx * wd[i], sp[i][1] + ny * wd[i]]); Rt.push([sp[i][0] - nx * wd[i], sp[i][1] - ny * wd[i]]); }
        const d0 = [sp[1][0] - sp[0][0], sp[1][1] - sp[0][1]], a0 = Math.atan2(d0[1], d0[0]);
        const path = () => { ctx.beginPath(); ctx.moveTo(Lf[0][0], Lf[0][1]); for (let i = 1; i <= n; i++) ctx.lineTo(Lf[i][0], Lf[i][1]); for (let i = n; i >= 0; i--) ctx.lineTo(Rt[i][0], Rt[i][1]); ctx.arc(sp[0][0], sp[0][1], wd[0], a0 + Math.PI / 2, a0 - Math.PI / 2 + TAU * 0, false); ctx.closePath(); };
        // the hand first when it hangs below the cuff (the cuff overlaps the wrist)
        const hd = a.hdir ? h3.nm(a.hdir) : h3.nm(h3.sub(wr, el)), open = a.open ?? 0.3;
        let wa = a.wa || h3.nm(add(f, l, -k * 0.5)); wa = h3.nm(h3.sub(wa, add([0, 0, 0], hd, h3.dot(wa, hd))));
        const pn = h3.nm(h3.cr(hd, wa)), W0 = add(wr, hd, -1.2), Kn = add(W0, hd, 8.0), s = sc(Kn);
        const fin = [[-1.0, 6.9], [-0.33, 7.5], [0.33, 7.1], [1.0, 5.7]], curl = (1 - open) * 0.75;
        const drawHand = () => {
            const segs = fin.map(([o, L], i) => { const b0 = add(Kn, wa, o * 1.5 * (0.88 + 0.3 * open)), d1 = h3.nm(add(h3.add([0, 0, 0], hd, Math.cos(curl * 0.7)), pn, Math.sin(curl * 0.7))), m = add(b0, d1, L * 0.5), d2 = h3.nm(add(h3.add([0, 0, 0], hd, Math.cos(curl * 1.5)), pn, Math.sin(curl * 1.5))), e = add(m, d2, L * 0.5); return [b0, m, e]; });
            const thumbB = add(add(W0, wa, 3.0), hd, 1.6), thumbE = add(add(thumbB, h3.nm(add(add([0, 0, 0], hd, 0.8), wa, 0.55 + 0.2 * open)), 5.2), pn, 1.2 * (1 - open));
            const palm = azbHull([add(W0, wa, 3.1), add(W0, wa, -3.0), add(Kn, wa, 3.7), add(Kn, wa, -3.5), add(add(Kn, wa, 0), pn, 0.8)].map(pr));
            const cap = (A0, A1, r) => { const p0 = pr(A0), p1 = pr(A1), dx = p1[0] - p0[0], dy = p1[1] - p0[1], L = Math.hypot(dx, dy) || 1, nx = -dy / L * r, ny = dx / L * r, an = Math.atan2(dy, dx);
                ctx.beginPath(); ctx.moveTo(p0[0] + nx, p0[1] + ny); ctx.lineTo(p1[0] + nx, p1[1] + ny); ctx.arc(p1[0], p1[1], r, an + Math.PI / 2, an - Math.PI / 2, true); ctx.lineTo(p0[0] - nx, p0[1] - ny); ctx.arc(p0[0], p0[1], r, an - Math.PI / 2, an + Math.PI / 2, true); ctx.closePath(); };
            const shapes = () => { const out = []; out.push(() => azbPoly(ctx, palm)); for (const [b0, m, e] of segs) { out.push(() => cap(b0, m, 0.95 * s)); out.push(() => cap(m, e, 0.82 * s)); } out.push(() => cap(thumbB, thumbE, 1.0 * s)); return out; };
            ctx.save(); ctx.lineJoin = 'round'; ctx.fillStyle = INK; ctx.strokeStyle = INK; ctx.lineWidth = inkW * 1.6; for (const sh_ of shapes()) { sh_(); ctx.stroke(); ctx.fill(); }
            const hc = pr(Kn); ctx.fillStyle = rg(ctx, hc[0] + Lt.lx * 3 * s, hc[1] + Lt.ly * 3 * s, 1, 9 * s, [[0, S.light], [0.55, S.base], [1, ttHex(mix(S.base, S.dark, 0.45))]]);
            for (const sh_ of shapes()) { sh_(); ctx.fill(); }
            ctx.strokeStyle = col(S.dark, 0.35); ctx.lineWidth = Math.max(1, 0.2 * s); for (let i = 0; i < 3; i++) { const a0 = pr(h3.lerp(segs[i][0], segs[i + 1][0], 0.5)), a1 = pr(h3.lerp(segs[i][1], segs[i + 1][1], 0.5)); ctx.beginPath(); ctx.moveTo(a0[0], a0[1]); ctx.lineTo(a1[0], a1[1]); ctx.stroke(); }
            ctx.restore(); };
        drawHand();
        // the sleeve
        ctx.save(); ctx.lineJoin = 'round'; path(); ctx.lineWidth = inkW * 2; ctx.strokeStyle = INK; ctx.stroke();
        const g0 = sp[0], g1 = sp[n], mid = sp[n >> 1], nx = Lf[n >> 1][0] - Rt[n >> 1][0], ny = Lf[n >> 1][1] - Rt[n >> 1][1];
        ctx.fillStyle = lg(ctx, mid[0] - nx * 0.5, mid[1] - ny * 0.5, mid[0] + nx * 0.5, mid[1] + ny * 0.5, [[0, k > 0 ? kD : kM], [0.6, kM], [1, k > 0 ? kM : kL]]); ctx.fill();
        ctx.save(); path(); ctx.clip();
        ctx.fillStyle = lg(ctx, g0[0], g0[1], g1[0], g1[1], [[0, 'rgba(230,236,250,0.08)'], [1, 'rgba(0,0,0,0.25)']]); ctx.fillRect(-1e4, -1e4, 2e4, 2e4);
        // the creases at the elbow, the cuff band
        ctx.strokeStyle = col(kD, 0.55); ctx.lineWidth = Math.max(1.2, 0.3 * s0); for (const du of [-0.06, 0.04]) { const i = Math.round((0.5 + du) * n), q = sp[i]; ctx.beginPath(); ctx.moveTo(lerp(q[0], Lf[i][0], 0.7), lerp(q[1], Lf[i][1], 0.7)); ctx.quadraticCurveTo(q[0] + (Lf[i][0] - q[0]) * 0.1 + 3, q[1] + (Lf[i][1] - q[1]) * 0.1 + 3, lerp(q[0], Rt[i][0], 0.5), lerp(q[1], Rt[i][1], 0.5)); ctx.stroke(); }
        const ci = n - 2; ctx.strokeStyle = col(kD, 0.8); ctx.lineWidth = Math.max(1.5, 0.5 * s0); ctx.beginPath(); ctx.moveTo(Lf[ci][0], Lf[ci][1]); ctx.lineTo(Rt[ci][0], Rt[ci][1]); ctx.stroke();
        ctx.fillStyle = col('#000000', 0.18); ctx.beginPath(); ctx.moveTo(Lf[ci][0], Lf[ci][1]); ctx.lineTo(Lf[n][0], Lf[n][1]); ctx.lineTo(Rt[n][0], Rt[n][1]); ctx.lineTo(Rt[ci][0], Rt[ci][1]); ctx.closePath(); ctx.fill();
        ctx.restore(); ctx.restore();
    };
    const arms = ['L', 'R'].map(sd => [sd, V.P(J.arms[sd].el)[2] + 0.5 * V.P(J.arms[sd].wr)[2]]);
    for (const [sd, z] of arms) if (z < tc * 1.5) armUnit(sd);
    // 3. the robe
    ctx.save(); ctx.lineJoin = 'round'; robePath(); ctx.lineWidth = inkW * 2; ctx.strokeStyle = INK; ctx.stroke();
    const xL = HP[iL][0], xR = HP[iR][0], yT = pr(J.neck)[1], yB = Math.max(...bottom.map(q => q[1]));
    ctx.fillStyle = lg(ctx, xL, 0, xR, 0, [[0, kD], [0.55, kM], [1, kL]]); ctx.fill();
    ctx.save(); robePath(); ctx.clip();
    ctx.fillStyle = lg(ctx, 0, yT, 0, yB, [[0, 'rgba(230,236,250,0.12)'], [0.4, 'rgba(0,0,0,0.06)'], [1, 'rgba(0,0,0,0.42)']]); ctx.fillRect(-1e4, -1e4, 2e4, 2e4);
    // knit ribs following the body down to the hem
    ctx.strokeStyle = 'rgba(40,20,24,0.13)'; ctx.lineWidth = Math.max(1, 0.32 * s0); ctx.lineCap = 'round';
    for (let i = 0; i <= 26; i++) { const a = -1.5 + 3.0 * i / 26, pts = [ringPt(add(J.neck, up, -6 * ts), f2, l2, 8.5 * ts, 16.5 * ts, a), ringPt(J.chest, f2, l2, 9.5 * ts, 15 * ts, a), ringPt(J.waist, f, l, 8.5 * ts, 12.8 * ts, a), ringPt(add(J.pel, up, 3), f, l, 11.5 * ts, 17 * ts, a), hemAt(a)].map(pr);
        ctx.beginPath(); ctx.moveTo(pts[0][0], pts[0][1]); for (let j = 1; j < pts.length - 1; j++) ctx.quadraticCurveTo(pts[j][0], pts[j][1], (pts[j][0] + pts[j + 1][0]) / 2, (pts[j][1] + pts[j + 1][1]) / 2); ctx.lineTo(pts[pts.length - 1][0], pts[pts.length - 1][1]); ctx.stroke(); }
    // soft folds from the hips to the hem (they move with the hem)
    for (const [a, w] of [[-1.15, 1], [-0.62, 0.8], [-0.12, 1], [0.38, 0.85], [0.9, 1], [1.3, 0.7]]) { const p0 = pr(ringPt(add(J.pel, up, -2), f, l, 11.5 * ts, 17 * ts, a)), p1 = pr(h3.add(hemAt(a + 0.05 * Math.sin(a * 3 + t * 2)), AZF_UP, 3)), m = [lerp(p0[0], p1[0], 0.5) + 4, lerp(p0[1], p1[1], 0.5)];
        ctx.strokeStyle = `rgba(20,8,16,${0.2 * w})`; ctx.lineWidth = 2.4 * s0; ctx.lineCap = 'butt'; ctx.beginPath(); ctx.moveTo(p0[0], p0[1]); ctx.quadraticCurveTo(m[0], m[1], p1[0], p1[1]); ctx.stroke();
        ctx.strokeStyle = `rgba(240,220,230,${0.06 * w})`; ctx.lineWidth = 1.6 * s0; ctx.beginPath(); ctx.moveTo(p0[0] + 2.2 * s0, p0[1]); ctx.quadraticCurveTo(m[0] + 2.2 * s0, m[1], p1[0] + 2.2 * s0, p1[1]); ctx.stroke(); }
    // raglan seams; the shoulder blades' soft light; the sash around the waist
    ctx.strokeStyle = 'rgba(30,14,18,0.35)'; ctx.lineWidth = Math.max(1.2, 0.45 * s0); for (const Sd of [SL, SR]) { const a = pr(Sd.neck), b = pr(Sd.pit), c = pr(add(Sd.shT, up, -6)); ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.quadraticCurveTo(c[0], c[1], b[0], b[1]); ctx.stroke(); }
    for (const k of [1, -1]) { const q = pr(add(add(J.chest, l2, k * 7), up, 4)); ctx.fillStyle = rg(ctx, q[0], q[1], 1, 9 * s0, [[0, 'rgba(235,225,240,0.1)'], [1, 'rgba(235,225,240,0)']]); ctx.beginPath(); ctx.arc(q[0], q[1], 9 * s0, 0, TAU); ctx.fill(); }
    const sash = []; for (let i = 0; i <= 24; i++) sash.push(pr(ringPt(add(J.waist, up, 0.5), f, l, 9.4 * ts, 13.6 * ts, -1.55 + 3.1 * i / 24)));
    ctx.lineCap = 'butt'; ctx.strokeStyle = INK; ctx.lineWidth = 4.4 * s0 + inkW * 2; ctx.beginPath(); sash.forEach((q, i) => i ? ctx.lineTo(q[0], q[1]) : ctx.moveTo(q[0], q[1])); ctx.stroke();
    ctx.strokeStyle = ttHex(mix('#6a4a56', '#000000', 0.2)); ctx.lineWidth = 4.4 * s0; ctx.stroke(); ctx.strokeStyle = 'rgba(230,210,225,0.22)'; ctx.lineWidth = 0.6 * s0; ctx.beginPath(); sash.forEach((q, i) => i ? ctx.lineTo(q[0], q[1] - 1.6 * s0) : ctx.moveTo(q[0], q[1] - 1.6 * s0)); ctx.stroke();
    ctx.restore();
    // the sash's tails hang at her right hip and swing with her
    const tl = add(add(J.waist, l, -13.6 * ts), f, -1.5), sw = 0.2 * (P.swing ? P.swing[1] : 0) + 0.05 * Math.sin(t * 3.1);
    for (const [L, dx] of [[24, 0], [19, 1.6]]) { const e = add(add(tl, [0, -1, 0], L), l, -L * Math.sin(sw) + dx), m = add(add(tl, [0, -1, 0], L * 0.5), l, dx * 0.5 - L * 0.3 * Math.sin(sw)), q0 = pr(tl), q1 = pr(m), q2 = pr(e);
        ctx.lineCap = 'round'; ctx.strokeStyle = INK; ctx.lineWidth = 2.6 * s0 + inkW * 2; ctx.beginPath(); ctx.moveTo(q0[0], q0[1]); ctx.quadraticCurveTo(q1[0], q1[1], q2[0], q2[1]); ctx.stroke(); ctx.strokeStyle = '#5a3c48'; ctx.lineWidth = 2.6 * s0; ctx.stroke(); }
    ctx.restore();
    // 4. the nape, the blouse collar, the robe's collar
    const Hd = J.head, hs = Hd.s, hp = (a, u, b) => add(add(add(Hd.c, Hd.f, a * hs), Hd.u, u * hs), Hd.l, b * hs);
    { const n0 = pr(add(J.neck, up, -2)), n1 = pr(hp(-2.5, -7.5, 0)), w0 = 5.2 * s0, w1 = 4.4 * s0;
        ctx.save(); ctx.beginPath(); ctx.moveTo(n0[0] - w0, n0[1]); ctx.lineTo(n1[0] - w1, n1[1]); ctx.lineTo(n1[0] + w1, n1[1]); ctx.lineTo(n0[0] + w0, n0[1]); ctx.closePath(); ctx.lineWidth = inkW * 2; ctx.strokeStyle = INK; ctx.stroke();
        ctx.fillStyle = lg(ctx, n0[0] - w0, 0, n0[0] + w0, 0, [[0, ttHex(mix(S.base, S.dark, 0.5))], [1, ttHex(mix(S.base, S.dark, 0.12))]]); ctx.fill(); ctx.restore(); }
    const arc = (c, rb, rl, wcm, colr) => { const q = []; for (let i = 0; i <= 18; i++) q.push(pr(ringPt(c, f2, l2, rb, rl, -1.6 + 3.2 * i / 18)));
        ctx.save(); ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.beginPath(); q.forEach((p, i) => i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])); ctx.strokeStyle = INK; ctx.lineWidth = wcm * s0 + inkW * 2; ctx.stroke(); ctx.strokeStyle = colr; ctx.lineWidth = wcm * s0; ctx.stroke(); ctx.restore(); };
    arc(add(J.neck, up, 0.2), 5.6, 6.4, 1.8, '#e6ddcc');
    arc(add(J.neck, up, -2.4), 7.6, 8.8, 3.0, kM);
    // 5. the head: skin, ears, the silver hair swept back to the bun
    const ell = (c3, ra, ru, rb, sel) => { const pts = []; for (let i = 0; i < 24; i++) for (let j = 0; j <= 12; j++) { const th = i / 24 * TAU, ph = (j / 12 - 0.5) * Math.PI, cf = Math.cos(ph) * Math.cos(th), cl = Math.cos(ph) * Math.sin(th), cu = Math.sin(ph); if (sel && !sel(cf, cu, cl)) continue;
        pts.push(pr(add(add(add(c3, Hd.f, cf * ra * hs), Hd.l, cl * rb * hs), Hd.u, cu * ru * hs))); } return azbHull(pts); };
    const hull = (h, fill) => { ctx.fillStyle = INK; ctx.strokeStyle = INK; ctx.lineWidth = inkW * 2; azbPoly(ctx, h); ctx.stroke(); ctx.fill(); ctx.fillStyle = fill; azbPoly(ctx, h); ctx.fill(); };
    const skin = ell(Hd.c, 9.6, 11.2, 7.9), sh_ = sc(Hd.c);
    ctx.save(); ctx.lineJoin = 'round'; hull(skin, S.base);
    ctx.save(); azbPoly(ctx, skin); ctx.clip(); const hc = pr(Hd.c); ctx.fillStyle = rg(ctx, hc[0] + Lt.lx * 4 * sh_, hc[1] + Lt.ly * 4 * sh_, 1, 13 * sh_, [[0, col(S.light, 0.35)], [0.6, col(S.base, 0)], [1, col(S.dark, 0.4)]]); ctx.fillRect(-1e4, -1e4, 2e4, 2e4);
    // the cheek's contour line when she turns (the face beyond the hair, at the side)
    const fT = toCam(Hd.f); if (fT > -0.85) { const sd = toCam(Hd.l) > 0 ? 1 : -1, q0 = pr(hp(4.5, 3, sd * 7.4)), q1 = pr(hp(7.6, -3.5, sd * 6.0)), q2 = pr(hp(6.0, -8.2, sd * 3.6)); ctx.strokeStyle = col(S.dark, 0.5 * clamp((fT + 0.85) / 0.4)); ctx.lineWidth = Math.max(1.2, 0.3 * sh_); ctx.beginPath(); ctx.moveTo(q0[0], q0[1]); ctx.quadraticCurveTo(q1[0], q1[1], q2[0], q2[1]); ctx.stroke(); }
    ctx.restore();
    for (const k of [1, -1]) { const vis = toCam(h3.add([0, 0, 0], Hd.l, k)); if (vis < -0.55) continue;
        const e = hp(-0.8, -1.2, k * 7.6), w = h3.nm(add(add([0, 0, 0], Hd.l, k * 0.8), Hd.f, -0.6)), q = []; for (let i = 0; i < 16; i++) { const a = i / 16 * TAU; q.push(pr(add(add(e, Hd.u, 3.2 * Math.sin(a) * hs), w, (1.0 + 1.0 * Math.cos(a)) * hs))); }
        const h = azbHull(q); hull(h, ttHex(mix(S.base, '#d88a80', 0.18))); ctx.save(); azbPoly(ctx, h); ctx.clip(); const ec = pr(add(e, w, 1.0)); ctx.strokeStyle = col(S.dark, 0.5); ctx.lineWidth = Math.max(1, 0.28 * sh_); ctx.beginPath(); ctx.arc(ec[0], ec[1], 1.3 * sh_, -1.6, 1.6 * k); ctx.stroke(); ctx.restore(); }
    const hairC = hp(-0.5, 0.5, 0), hairSel = (cf, cu) => cf < 0.28 + 0.6 * Math.max(0, cu - 0.12) && cu > -0.6;
    const hair = ell(hairC, 10.1, 11.7, 8.5, hairSel), hcol = '#d6d2cc', hdk = '#8a8680';
    hull(hair, hcol); ctx.save(); azbPoly(ctx, hair); ctx.clip();
    const tc2 = pr(hp(1, 8, 2)); ctx.fillStyle = rg(ctx, tc2[0], tc2[1], 2, 16 * sh_, [[0, 'rgba(255,255,255,0.35)'], [0.5, 'rgba(255,255,255,0)'], [1, col(hdk, 0.55)]]); ctx.fillRect(-1e4, -1e4, 2e4, 2e4);
    // strands: from the hairline round to the bun, drawn where the scalp faces us
    const bunD = h3.nm([-8.6 / 10.1, 6.2 / 11.7, 0]), dirP = d => add(add(add(hairC, Hd.f, d[0] * 10.1 * 0.99 * hs), Hd.u, d[1] * 11.7 * 0.99 * hs), Hd.l, d[2] * 8.5 * 0.99 * hs);
    ctx.lineCap = 'round';
    for (let i = 0; i < 22; i++) { const g = -0.55 + 1.95 * (i % 11) / 10, side = i < 11 ? 1 : -1, cu = Math.sin(g), cf = Math.min(0.28 + 0.6 * Math.max(0, cu - 0.12), Math.sqrt(Math.max(0, 1 - cu * cu))), cl = side * Math.sqrt(Math.max(0, 1 - cu * cu - cf * cf)), d0 = [cf, cu, cl];
        ctx.strokeStyle = i % 3 ? col(hdk, 0.5) : 'rgba(250,248,244,0.45)'; ctx.lineWidth = Math.max(1, (i % 3 ? 0.3 : 0.22) * sh_); ctx.beginPath(); let on = false;
        for (let j = 0; j <= 14; j++) { const u = j / 14, d = h3.nm(h3.lerp(d0, bunD, u)), wd = add(add(add([0, 0, 0], Hd.f, d[0]), Hd.u, d[1]), Hd.l, d[2]), q = pr(dirP(d)); if (toCam(wd) > -0.05) { on ? ctx.lineTo(q[0], q[1]) : ctx.moveTo(q[0], q[1]); on = true; } else on = false; }
        ctx.stroke(); }
    ctx.restore();
    // the bun: a coil pinned at the back of the head
    const bc = hp(-9.6, 5.6, 0.3), bq = pr(bc), br = 4.3 * sc(bc);
    ctx.fillStyle = 'rgba(60,56,60,0.35)'; ctx.beginPath(); ctx.ellipse(bq[0] + 0.25 * br, bq[1] + 0.5 * br, br * 1.1, br * 0.9, 0, 0, TAU); ctx.fill();
    ctx.fillStyle = 'rgba(22,16,14,0.8)'; ctx.beginPath(); ctx.arc(bq[0], bq[1], br + inkW * 0.6, 0, TAU); ctx.fill();
    ctx.fillStyle = rg(ctx, bq[0] + br * 0.3, bq[1] - br * 0.35, 1, br * 1.1, [[0, '#f2f0ec'], [0.6, hcol], [1, '#9a968e']]); ctx.beginPath(); ctx.arc(bq[0], bq[1], br, 0, TAU); ctx.fill();
    ctx.strokeStyle = col(hdk, 0.6); ctx.lineWidth = Math.max(1, 0.28 * sh_); ctx.beginPath(); for (let j = 0; j <= 60; j++) { const a = j / 60 * 3.2 * TAU, rr = br * (0.9 - 0.8 * j / 60); const x = bq[0] + rr * Math.cos(a) + 0.1 * br, y = bq[1] + rr * Math.sin(a) * 0.92 - 0.05 * br; j ? ctx.lineTo(x, y) : ctx.moveTo(x, y); } ctx.stroke();
    ctx.strokeStyle = '#3a3634'; ctx.lineWidth = Math.max(1.2, 0.35 * sh_); ctx.beginPath(); ctx.moveTo(bq[0] - br * 0.9, bq[1] + br * 0.2); ctx.lineTo(bq[0] + br * 0.4, bq[1] - br * 0.5); ctx.stroke();
    ctx.restore();
    for (const [sd, z] of arms) if (z >= tc * 1.5) armUnit(sd);
}
// draw her into ctx with a hall camera C (o.roll: the hall's roll about its vanishing point)
function az3HallFig(ctx, C, t, pose, o = {}) {
    const { P, Lk, Pe } = pose, V = az3HallV(C, Pe.z), J = azfSolve(P, Lk), c = pooled('az3hf', W, H), x = c.getContext('2d');
    x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, W, H);
    az3MomBack(x, V, P, J, t, AZ3_LT_HALL);
    // the moon from the window ahead: a cool rim on her top edges; the night over her, darker toward the floor
    const r = pooled('az3hr', W, H), rx = r.getContext('2d'); rx.setTransform(1, 0, 0, 1, 0, 0); rx.clearRect(0, 0, W, H); rx.drawImage(c, 0, 0);
    rx.globalCompositeOperation = 'source-in'; rx.fillStyle = '#b8cdff'; rx.fillRect(0, 0, W, H); rx.globalCompositeOperation = 'destination-out'; rx.drawImage(c, -2, 6); rx.globalCompositeOperation = 'source-over';
    x.save(); x.globalCompositeOperation = 'source-atop'; const top = V.P(J.head.c), bot = V.P(J.legs.L.ankle);
    x.fillStyle = lg(x, 0, top[1] - 40, 0, bot[1], [[0, 'rgba(40,52,96,0.12)'], [0.5, 'rgba(24,30,64,0.26)'], [1, 'rgba(10,12,30,0.46)']]); x.fillRect(0, 0, W, H);
    x.globalAlpha = 0.55; x.filter = 'blur(1.5px)'; x.drawImage(r, 0, 0); x.restore();
    ctx.save(); if (o.roll) { ctx.translate(C.vx, C.vy); ctx.rotate(o.roll); ctx.translate(-C.vx, -C.vy); } ctx.drawImage(c, 0, 0); ctx.restore();
    return { V, J };
}
// ---- F5a + F5b as one take
(function () {
    for (const nm of ['F5a the hall', 'F5b the hall stretches']) { const i = SHOTS.findIndex(z => z.name === nm); if (i >= 0) SHOTS.splice(i, 1); }
    shot(AZ_F5, AZ_F5_C, (ctx, lt, t) => {
        const st = easeInOut(clamp((t - AZ_F5_B) / 0.85), 2), f = 1 - 0.42 * st, pose = az3HallPose(t), zm = pose.Pe.z;
        const cz = az3HallFollow(t) + 140 * (1 - f), roll = 0.025 * Math.sin(t * 2.3) * st;
        const o = { cz, dx: 4 * Math.sin(t * 1.3) * (1 - st), dy: 2 * Math.sin(t * 2.1) * (1 - st), stretch: st, roll, dtrZ: AZ3H.dtrZ, warp: { piv: 393, ramp: 10, D: 240 * easeInOut(clamp((t - 24.3) / 0.55), 1.8) } };
        const c = pooled('f5ab', W, H), x = c.getContext('2d'); x.setTransform(1, 0, 0, 1, 0, 0); x.fillStyle = '#000'; x.fillRect(0, 0, W, H);
        const C = azHall(x, t, o);
        az3HallFig(x, C, t, pose, { roll });
        azSwim(ctx, c, 6 * st, t);
        if (st > 0) { ctx.fillStyle = `rgba(0,0,10,${0.25 * st})`; ctx.fillRect(0, 0, W, H); }
    }, { post: AZ_F5_POST, name: 'F5ab the hall (V3 walk)' });
})();
// ---- F5f: azHallMom now draws the rig, standing unsteady on the turning floor (feet apart for balance, a hand reaching
//      out to the side for a wall that is not there, the head searching)
function azHallMom(ctx, C, zm, t, o = {}) {
    const sway = Math.sin(t * 2.1), x0 = o.x || 0, toe = 0.16;
    const feet = { L: { B: az3HW(x0 - 13, 0, zm + 10), d: [-Math.sin(toe), 0, -Math.cos(toe)], th: 0 }, R: { B: az3HW(x0 + 12, 0, zm + 16), d: [Math.sin(toe), 0, -Math.cos(toe)], th: 0.04 + 0.04 * Math.max(0, -sway) } };
    const P = { root: az3HW(x0 + 2.5 * sway, 0, zm), h: Math.PI, pel: [0, 0, 0], roll: 0.04 * sway, yaw: 0.05 * sway, chestYaw: 0.18 * Math.sin(t * 1.3), lean: 0.06,
        head: { yaw: 0.6 * Math.sin(t * 1.3 + 0.6), pitch: 0.05, roll: -0.04 * sway }, feet, swing: [0, 2 * sway] };
    azPelFit(P, AZ3_LK_ROBE.B, 1.5, 0.955);
    const J0 = azfSolve(P, AZ3_LK_ROBE), shL = J0.arms.L.sh, shR = J0.arms.R.sh;
    P.arms = { L: { hand: h3.add(shL, [-0.75, -0.55, -0.2], 42 + 2 * sway), open: 0.85, hdir: [-0.8, -0.3, -0.2], elbow: [-0.4, -1, 0.3] },
               R: { hand: h3.add(h3.add(J0.chest, J0.f2, 14), [0, -1, 0], 6), open: 0.2, hdir: [-0.5, 0.5, -0.5], elbow: [0.9, -0.8, 0.3] } };
    const pose = { P, Lk: AZ3_LK_ROBE, Pe: { z: zm } };
    ctx.save(); if (o.rot) { const fp = C.P(x0, 0, zm); ctx.translate(fp[0], fp[1]); ctx.rotate(o.rot * 0.5); ctx.translate(-fp[0], -fp[1]); }
    az3HallFig(ctx, C, t, pose, {}); ctx.restore();
}
