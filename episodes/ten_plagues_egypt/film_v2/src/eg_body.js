// ============================================================================
// THE TEN PLAGUES OF EGYPT · full figures. ttFigure's skeleton (tt_body.js: planted feet, IK knees and elbows,
// contrapposto, shoulder caps on the arms, the same face as the close-ups) dressed in Egyptian linen:
//   'kilt'   the shendyt: a pleated wrap kilt to above the knee with a belt; bare chest, bare feet
//   'royal'  Pharaoh: a finer kilt with a gold-striped apron and a gold belt, armbands, the broad collar
//   'sheath' women: a fine linen sheath from the bust to the ankles on two straps, pleated, a little translucent
//   'loin'   fishermen and boatmen: a short loincloth
// Reference adult (s = 1): feet at y=0, hips at -505, shoulders at -800, crown at about -1010 (7 heads).
// Use figE(...) (pose FUNCTION of time: follow-through, drag) like tt_body's figF.
// ============================================================================
'use strict';
function egFigure(ctx, x, y, s, P, pose, Lt, t) {
    const outfit = P.outfit || (P.attire === 'pharaoh' ? 'royal' : P.female ? 'sheath' : 'kilt');
    const p = Object.assign({}, TT_POSE0, pose), d = p.dir, S = P.skin, kid = P.kid ?? (P.child ? 0.72 : 1), lx = (Lt.x ?? 0.5) * d;
    const Pl = Object.assign({}, P, { outfit: 'eg' }), Ob = { dress: S.base, trousers: S.base, barefoot: true };
    const tr = p.tremor ? tremor(t, p.tremor, P.seed || 1) : { x: 0, y: 0, r: 0 };
    const X = p.ex || {}, heave = X.shoulders || 0, gasp = Math.max(0, X.breath || 0), sd_ = P.seed || 1;
    const breathe = Math.sin(t * (P.child ? 2.6 : 2.0) + sd_) * 4;
    p.lean += heave * 0.05 - gasp * 0.04; p.hy += heave * 8 - (X.bob || 0) * 6;
    ctx.save(); ctx.translate(x, y); ctx.scale(s * kid * d, s * kid);
    const th = TT_BODY.thigh, sn = TT_BODY.shin;
    const ws = clamp(p.weight ?? 0, -1, 1) * (1 - p.kneel) * (1 - p.sit);
    const hipX = p.hx + ws * 20, hipY = -TT_BODY.hipH * (1 - p.kneel * 0.47 - p.sit * 0.62) + p.hy + Math.abs(ws) * 6;
    const pTilt = ws * 14;
    const spineL = TT_BODY.shH - TT_BODY.hipH, lean = p.lean + tr.r * 2;
    const chX = hipX + Math.sin(lean) * spineL * 0.55, chY = hipY - Math.cos(lean) * spineL * 0.55;
    const shX = hipX + Math.sin(lean + p.bend * 0.5) * spineL + tr.x * 0.3, shY = hipY - Math.cos(lean + p.bend * 0.5) * spineL + tr.y * 0.3 - heave * 22 - gasp * 10 - breathe;
    const bld = P.build || 1, sw = (P.child ? 96 : P.female ? 112 : 150) * bld, hw = (P.female ? 94 : 86) * bld;
    // legs
    const legs = {};
    for (let [k, f, heel, off] of [['N', p.footN, p.heelN, 26], ['F', p.footF, p.heelF, -26]]) {
        let fx = f[0], fy = f[1];
        if (p.kneel) { fx = lerp(fx, k === 'N' ? 120 : -170, p.kneel); fy = lerp(fy, 0, p.kneel); }
        if (p.sit) { fx = lerp(fx, k === 'N' ? 190 : 140, p.sit); fy = lerp(fy, 0, p.sit); }
        const ax = hipX + off * 0.4, ay = hipY + 30 - (k === 'N' ? pTilt : -pTilt), ank = [fx, fy - 40];
        if (!p.kneel && !p.sit && ((k === 'N' && ws < -0.25) || (k === 'F' && ws > 0.25))) { ank[0] += (k === 'N' ? -1 : 1) * 14 * (Math.abs(ws) - 0.25); if (!heel) heel = (Math.abs(ws) - 0.25) * 0.5; }
        let knee;
        if (p.kneel) { const st_ = ttIk2(ax, ay, ank[0], ank[1], th, sn, -1), kq = p.kneel;
            if (k === 'F') { knee = [lerp(st_[0], hipX - 10, kq), lerp(st_[1], -22, kq)]; ank[0] = lerp(ank[0], hipX - 225, kq); ank[1] = lerp(ank[1], -26, kq); }
            else { knee = [lerp(st_[0], hipX + 175, kq), lerp(st_[1], -235, kq)]; ank[0] = lerp(ank[0], hipX + 190, kq); ank[1] = lerp(ank[1], -40, kq); } }
        else if (p.sit) { const kn = [hipX + 235, hipY - 30 + (k === 'N' ? 0 : -6)], a_ = ttIk2(ax, ay, ank[0], ank[1], th, sn, -1); knee = [lerp(a_[0], kn[0], p.sit), lerp(a_[1], kn[1], p.sit)]; }
        else knee = ttIk2(ax, ay, ank[0], ank[1], th, sn, -1);
        legs[k] = { hip: [ax, ay], knee: [knee[0], knee[1]], ank, heel: heel || 0, flat: p.kneel && k === 'F' ? 1 : 0, back: p.kneel > 0.5 && k === 'F' };
    }
    // arms
    const arms = {};
    for (const [k, hnd, off] of [['N', p.handN, 1], ['F', p.handF, -1]]) {
        const tf = clamp(0.5 + 1.2 * Math.abs(p.turn ?? 0.35), 0.5, 1.05), sx = shX + off * 0.42 * sw * tf + 6 + (off < 0 ? (1 - tf) * 30 : 0), sy = shY + 36;
        let h = hnd ? [shX + hnd[0], shY + hnd[1] + heave * 14] : [sx + 26 * off + fbm(t * 0.7, sd_ + off) * 26 + heave * 20, sy + 320 - heave * 30];
        const elev = clamp((sy - h[1] + 60) / 300, 0, 1.2), reach = clamp((h[0] - sx) * off / 320, -0.5, 1);
        const sx2 = sx + off * (-elev * 6 + reach * 10), sy2 = sy - elev * 26;
        const e1 = ttIk2(sx2, sy2, h[0] + tr.x * 1.5, h[1] + tr.y * 1.5, TT_BODY.upper * 1.05, TT_BODY.fore * 1.05, 1), e2 = ttIk2(sx2, sy2, h[0] + tr.x * 1.5, h[1] + tr.y * 1.5, TT_BODY.upper * 1.05, TT_BODY.fore * 1.05, -1);
        const el = (p.elbowOut && k === 'N') ? e2 : ((e1[1] + (e1[0] < sx2 ? 8 : 0)) >= (e2[1] + (e2[0] < sx2 ? 8 : 0)) ? e1 : e2);
        const v = k === 'N' ? p.velN : p.velF, fa = Math.atan2(el[3] - el[1], el[2] - el[0]);
        const drag = v ? clamp((-v[0] * Math.sin(fa) + v[1] * Math.cos(fa)) / 900, -0.7, 0.7) : 0;
        const wr = (k === 'N' ? p.wristN : p.wristF) ?? (0.16 - drag);
        arms[k] = { sh: [sx2, sy2], el: [el[0], el[1]], hd: [el[2], el[3]], wrist: wr, speed: v ? Math.hypot(v[0], v[1]) : 0, elev };
    }
    const far = 0.3;
    const W_ = { shX, shY, chX, chY, hipX, hipY, sw, hw, lx, legs, arms, t, p, S, P, outfit };
    if (outfit === 'sheath') egSheath(ctx, W_, true);
    egArmE(ctx, arms.F, S, far, lx, Pl, p, false, Ob, P);
    egLegE(ctx, legs.F, S, far, lx, Pl, Ob);
    // torso: bare skin (the sheath covers it later for women)
    const tw_ = clamp(p.twist || 0, -1, 1), tfw = clamp(0.62 + 0.9 * Math.abs(p.turn ?? 0.35), 0.62, 1.05), sN = sw * 0.5 * tfw * (1 + 0.14 * tw_), sF = sw * 0.5 * tfw * (1 - 0.28 * tw_), cx2 = chX + tw_ * 14;
    const wX = lerp(chX, hipX, 0.62), wY = lerp(chY, hipY, 0.62), nkw = 30 * P.neck;
    const eN = (arms.N.sh[1] - (shY + 36)), eF = (arms.F.sh[1] - (shY + 36));
    const torso = () => { smoothPath(ctx, [[shX - nkw, shY - 18], [shX - sF * 0.62, shY + 2 + eF * 0.6], [shX - sF - 4, shY + 30 + eF], [shX - sF * 0.98, shY + 78 + eF * 0.5], [cx2 - sF * 0.86, chY + 4],
        [wX - hw * 0.6, wY], [hipX - hw * 0.72, hipY + 40 + pTilt], [hipX - hw * 0.5, hipY + 100 + pTilt], [hipX + hw * 0.4, hipY + 96 - pTilt], [hipX + hw * 0.6, hipY + 30 - pTilt],
        [wX + hw * 0.55, wY - 6], [cx2 + sN * 0.9, chY - 8], [shX + sN * 1.0, shY + 76 + eN * 0.5], [shX + sN + 8, shY + 26 + eN], [shX + sN * 0.64, shY - 2 + eN * 0.6], [shX + nkw + 6, shY - 16]], true, 0.75); };
    torso(); ctx.fillStyle = lg(ctx, shX - sw, 0, shX + sw, 0, [[0, shade(S.base, 0.5)], [0.6 - lx * 0.25, S.base], [1, shade(S.base, 0.55)]]); ctx.fill();
    ctx.strokeStyle = col(ttHex(mix(S.dark, "#000000", 0.3)), 0.55); ctx.lineWidth = 2.5; ctx.stroke();
    ctx.save(); torso(); ctx.clip();
    ctx.fillStyle = rg(ctx, chX + lx * 30, chY - 40, 5, 160, [[0, col(S.light, 0.3)], [1, col(S.light, 0)]]); ctx.fillRect(chX - 300, chY - 400, 600, 800);
    { const wx = lerp(chX, hipX, 0.55), wy = lerp(chY, hipY, 0.55); ctx.fillStyle = rg(ctx, wx - lx * hw * 0.6, wy, 4, hw * 0.9, [[0, 'rgba(0,0,0,0.26)'], [1, 'rgba(0,0,0,0)']]); ctx.fillRect(chX - 300, chY - 400, 600, 900); }
    if (!P.female && !P.child) {   // pectorals and the line of the abdomen
        ctx.strokeStyle = col(S.dark, 0.35); ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(cx2 - sF * 0.6, chY - 24); ctx.quadraticCurveTo(cx2 - sF * 0.1, chY + 10, cx2 + 6, chY - 18); ctx.quadraticCurveTo(cx2 + sN * 0.3, chY + 12, cx2 + sN * 0.7, chY - 30); ctx.stroke();
        ctx.strokeStyle = col(S.dark, 0.22); ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(cx2 + 4, chY); ctx.lineTo(lerp(cx2, hipX, 0.8) + 4, lerp(chY, hipY, 0.8)); ctx.stroke();
    }
    ctx.globalCompositeOperation = 'screen'; ctx.beginPath(); ctx.rect(lx > 0 ? chX - 400 : chX, chY - 600, 400, 1200); ctx.clip(); for (const [lw, a_] of [[30, 0.08], [12, 0.14]]) { ctx.lineWidth = lw; ctx.strokeStyle = col(Lt.rim || '#ffd8a0', a_ * (Lt.rimK ?? 0.6)); torso(); ctx.stroke(); }
    ctx.restore();
    egLegE(ctx, legs.N, S, 0, lx, Pl, Ob);
    if (outfit === 'sheath') egSheath(ctx, W_, false); else egKilt(ctx, W_, outfit);
    // neck, collar, head
    const nkX = shX + 6, nkY = shY - 6;
    ctx.fillStyle = shade(S.base, 0.2); tube(ctx, nkX - 4, nkY + 24, nkX + Math.sin(lean + p.tilt) * 34 + 4, nkY - 40, 33 * P.neck, 30 * P.neck); ctx.fill();
    if (outfit === 'royal' || P.collar) egCollar(ctx, nkX + 2, nkY + 8, 34 * P.neck, 16, sw * (outfit === 'royal' ? 0.66 : 0.5), outfit === 'royal' ? 92 : 64, outfit === 'royal' ? 6 : 4, lx, Lt.key || '#ffe0b0', { nd: outfit === 'royal' ? 26 : 18, cols: outfit === 'royal' ? undefined : [EG_TURQ, EG_GOLD, EG_CARN, EG_TURQ] });
    const armFirst = arms.N.hd[1] > arms.N.sh[1] + 40 || arms.N.hd[1] < arms.N.sh[1] - 60;
    const drawNear = () => { egArmE(ctx, arms.N, S, 0, lx, Pl, p, true, Ob, P); if (p.hold) p.hold(ctx, arms.N.hd, arms.F.hd, arms); };
    if (armFirst) drawNear();
    const hX = nkX + Math.sin(lean + p.tilt) * 52 + 8 + tr.x, hY = nkY - 90 + tr.y + (p.headY || 0);
    ctx.save(); ctx.translate(hX, hY); ctx.scale(d, 1);
    ttFace(ctx, 0, 0, 0.31 * (P.child ? 1.3 : 1), P, Object.assign({ yaw: p.headTurn ?? p.turn, blink: blinkAt(t, P.seed || 3) }, p.ex, { roll: (p.ex.roll || 0) + (p.tilt || 0) * d + tr.r }), Object.assign({}, Lt, { x: (Lt.x ?? 0.5) }), t, { bust: false, small: true });
    ctx.restore();
    if (!armFirst) drawNear();
    if (p.holdTop) p.holdTop(ctx, arms.N.hd, arms.F.hd, arms);
    ctx.restore();
    const M = v => [x + v[0] * s * kid * d, y + v[1] * s * kid];
    return { head: M([hX, hY]), hand: M(arms.N.hd), handF: M(arms.F.hd), hip: M([hipX, hipY]), feet: [M(legs.N.ank), M(legs.F.ank)] };
}
function egLegE(ctx, L_, S, k, lx, P, O) { ttLeg(ctx, L_, S, k, lx, P, O, null); }
function egArmE(ctx, A, S, k, lx, P, p, near, O, P0) {
    ttArm(ctx, A, S, k, lx, P, p, near, O);
    if (P0.attire === 'pharaoh' || P0.armbands) {   // gold armbands on the upper arm and wrist
        const [sx, sy] = A.sh, [ex, ey] = A.el, [hx, hy] = A.hd;
        for (const [ax, ay, bx, by, u, r] of [[sx, sy, ex, ey, 0.55, 34], [ex, ey, hx, hy, 0.86, 22]]) {
            const cx = lerp(ax, bx, u), cy = lerp(ay, by, u), a = Math.atan2(by - ay, bx - ax);
            ctx.save(); ctx.translate(cx, cy); ctx.rotate(a); ctx.fillStyle = lg(ctx, 0, -r, 0, r, [[0, '#9a6a1a'], [0.4, '#f4d070'], [1, '#8a5a14']]); ctx.fillRect(-9, -r, 18, r * 2);
            ctx.fillStyle = EG_LAPIS; ctx.fillRect(-3, -r, 6, r * 2); ctx.restore();
        }
    }
}
function egKilt(ctx, W_, outfit) {
    const { hipX, hipY, hw, lx, legs, p, P, S } = W_;
    const ln = outfit === 'royal' ? '#f6f0e2' : (P.linen || EG_LINEN);
    const kn = legs.N.knee, kf = legs.F.knee, loin = outfit === 'loin';
    const hemY = lerp(hipY, Math.max(kn[1], kf[1]), loin ? 0.42 : 0.8);
    const xl = Math.min(kn[0], kf[0], hipX - hw * 0.8) - (loin ? 10 : 30), xr = Math.max(kn[0], kf[0], hipX + hw * 0.8) + (loin ? 12 : 36);
    const sway = (p.skirtV || 0) * 14;
    const top = hipY - 52;
    const pts = [[hipX - hw * 0.8, top], [hipX + hw * 0.74, top - 4], [xr + sway, hemY - 8], [lerp(xl, xr, 0.5) + sway, hemY + 8], [xl + sway, hemY + 2]];
    const kp = () => smoothPath(ctx, pts, true, 0.18);
    kp(); ctx.fillStyle = lg(ctx, xl, 0, xr, 0, [[0, shade(ln, 0.5)], [0.6 - lx * 0.25, ln], [1, shade(ln, 0.45)]]); ctx.fill();
    ctx.strokeStyle = col(ttHex(mix(ln, "#000000", 0.75)), 0.7); ctx.lineWidth = 2.5; ctx.stroke();
    ctx.save(); kp(); ctx.clip();
    // pleats fan from the belt; the wrapped front edge runs diagonally
    ctx.strokeStyle = col(ttHex(mix(ln, "#000000", 0.55)), 0.4); ctx.lineWidth = 2.4;
    for (let k = 0; k < 16; k++) { const u = (k + 0.5) / 16, x0 = lerp(hipX - hw * 0.8, hipX + hw * 0.74, u), x1 = lerp(xl, xr, u) + sway; ctx.beginPath(); ctx.moveTo(x0, top + 8); ctx.lineTo(x1, hemY + 10); ctx.stroke(); }
    ctx.strokeStyle = col(ttHex(mix(ln, "#000000", 0.7)), 0.7); ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(hipX + hw * 0.5, top + 6); ctx.quadraticCurveTo(hipX + hw * 0.1, (top + hemY) / 2, hipX - hw * 0.2 + sway, hemY + 6); ctx.stroke();
    ctx.fillStyle = lg(ctx, 0, top, 0, hemY, [[0, 'rgba(0,0,0,0.18)'], [0.3, 'rgba(0,0,0,0)'], [1, 'rgba(0,0,0,0.12)']]); ctx.fillRect(xl - 100, top - 20, xr - xl + 200, hemY - top + 60);
    ctx.restore();
    if (outfit === 'royal') {   // the apron: a gold-striped panel hanging from the belt at the front
        const ax = hipX + hw * 0.08, aw = hw * 0.42;
        ctx.save(); ctx.beginPath(); ctx.moveTo(ax - aw, top + 10); ctx.lineTo(ax + aw, top + 10); ctx.lineTo(ax + aw * 1.25 + sway, hemY + 4); ctx.lineTo(ax - aw * 1.05 + sway, hemY + 4); ctx.closePath(); ctx.fillStyle = EG_GOLD; ctx.fill(); ctx.clip();
        for (let k = 0; k < 14; k++) { ctx.fillStyle = k % 2 ? EG_LAPIS : '#d8a43a'; ctx.fillRect(ax - aw * 2, top + 10 + k * 20, aw * 4, 10); }
        ctx.fillStyle = lg(ctx, ax - aw, 0, ax + aw, 0, [[0, 'rgba(0,0,0,0.35)'], [0.55, 'rgba(0,0,0,0)'], [1, 'rgba(0,0,0,0.3)']]); ctx.fillRect(ax - aw * 2, top, aw * 4, hemY - top + 20);
        ctx.restore(); ctx.strokeStyle = col(EG_INK, 0.6); ctx.lineWidth = 2; ctx.stroke();
    }
    // belt
    ctx.fillStyle = outfit === 'royal' ? lg(ctx, 0, top - 14, 0, top + 14, [[0, '#f4d070'], [1, '#9a6a1a']]) : shade(ln, 0.2);
    ctx.beginPath(); ctx.moveTo(hipX - hw * 0.84, top - 12); ctx.lineTo(hipX + hw * 0.78, top - 16); ctx.lineTo(hipX + hw * 0.8, top + 12); ctx.lineTo(hipX - hw * 0.82, top + 14); ctx.closePath(); ctx.fill();
    if (outfit === 'royal') { ctx.fillStyle = EG_LAPIS; for (let k = 0; k < 7; k++) ctx.fillRect(hipX - hw * 0.7 + k * hw * 0.22, top - 6, hw * 0.1, 10); }
}
function egSheath(ctx, W_, back) {
    const { shX, shY, chX, chY, hipX, hipY, hw, sw, lx, legs, p, P } = W_;
    const ln = P.linen || EG_LINEN, sway = (p.skirtV || 0) * 12;
    const aN = legs.N.ank, aF = legs.F.ank;
    const bot = Math.max(aN[1], aF[1]) + 6, xl = Math.min(aN[0], aF[0]) - 40, xr = Math.max(aN[0], aF[0]) + 46;
    const top = chY - 36;
    if (back) {
        ctx.fillStyle = shade(ln, 0.5); ctx.beginPath(); ctx.moveTo(hipX - hw * 0.9, hipY - 40); ctx.lineTo(hipX + hw * 0.6, hipY - 40); ctx.lineTo(xr - 20 + sway, bot); ctx.lineTo(xl - 10 + sway, bot); ctx.closePath(); ctx.fill();
        return;
    }
    const pts = [[chX - sw * 0.46, top + 6], [chX + sw * 0.5, top - 4], [hipX + hw * 0.82, hipY - 10], [lerp(hipX + hw * 0.8, xr, 0.5) + sway * 0.5, lerp(hipY, bot, 0.5)], [xr + sway, bot], [xl + sway, bot + 4], [lerp(hipX - hw * 0.82, xl, 0.5) + sway * 0.5, lerp(hipY, bot, 0.5)], [hipX - hw * 0.84, hipY]];
    const dp = () => smoothPath(ctx, pts, true, 0.22);
    ctx.save(); ctx.globalAlpha = 0.94; dp(); ctx.fillStyle = lg(ctx, hipX - hw * 1.3, 0, hipX + hw * 1.3, 0, [[0, shade(ln, 0.48)], [0.6 - lx * 0.25, ln], [1, shade(ln, 0.45)]]); ctx.fill(); ctx.restore();
    ctx.strokeStyle = col(ttHex(mix(ln, "#000000", 0.72)), 0.7); ctx.lineWidth = 2.5; dp(); ctx.stroke();
    ctx.save(); dp(); ctx.clip();
    // the legs show through the fine linen as soft shadows; vertical pleats
    for (const L_ of [legs.F, legs.N]) { ctx.strokeStyle = 'rgba(80,50,30,0.18)'; ctx.lineWidth = 50; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(L_.hip[0], L_.hip[1] + 40); ctx.lineTo(L_.knee[0], L_.knee[1]); ctx.lineTo(L_.ank[0], L_.ank[1] - 30); ctx.stroke(); }
    ctx.strokeStyle = col(ttHex(mix(ln, "#000000", 0.55)), 0.3); ctx.lineWidth = 2.2;
    for (let k = 0; k < 14; k++) { const u = (k + 0.5) / 14, x0 = lerp(chX - sw * 0.44, chX + sw * 0.48, u), x1 = lerp(xl, xr, u) + sway; ctx.beginPath(); ctx.moveTo(x0, top + 20); ctx.quadraticCurveTo(lerp(x0, x1, 0.5) + 6, (top + bot) / 2, x1, bot); ctx.stroke(); }
    ctx.fillStyle = rg(ctx, chX + lx * 30, chY + 10, 6, 120, [[0, 'rgba(255,250,235,0.25)'], [1, 'rgba(255,250,235,0)']]); ctx.fillRect(xl - 200, top - 40, xr - xl + 400, bot - top + 80);
    ctx.fillStyle = lg(ctx, 0, hipY, 0, bot, [[0, 'rgba(0,0,0,0)'], [1, 'rgba(30,15,0,0.25)']]); ctx.fillRect(xl - 200, hipY, xr - xl + 400, bot - hipY + 20);
    ctx.restore();
    // straps over the shoulders
    ctx.fillStyle = shade(ln, 0.1); for (const [x0, x1] of [[chX - sw * 0.26, shX - sw * 0.2], [chX + sw * 0.26, shX + sw * 0.24]]) { ctx.beginPath(); ctx.moveTo(x0 - 12, top + 10); ctx.lineTo(x0 + 12, top + 10); ctx.lineTo(x1 + 10, shY + 2); ctx.lineTo(x1 - 10, shY + 2); ctx.closePath(); ctx.fill(); }
}
function figE(ctx, x, y, s, P, poseFn, Lt, t, o = {}) {
    const p0 = ttPoseAt(poseFn, t), pa = ttPoseAt(poseFn, t - 0.05), pb = ttPoseAt(poseFn, t - 0.12), pc = ttPoseAt(poseFn, t - 0.2);
    const p = Object.assign({}, p0), lag = o.lag ?? 0.4;
    for (const k of ['handN', 'handF']) if (p0[k] && pb[k] && pc[k]) {
        p[k] = [lerp(p0[k][0], lerp(pb[k][0], pc[k][0], 0.4), lag), lerp(p0[k][1], lerp(pb[k][1], pc[k][1], 0.4), lag)];
        if (pa[k]) p[k === 'handN' ? 'velN' : 'velF'] = [(p0[k][0] - pa[k][0]) / 0.05, (p0[k][1] - pa[k][1]) / 0.05]; }
    p.headTurn = p0.turn; p.turn = lerp(p0.turn, pb.turn, 0.55);
    p.lean = lerp(p0.lean, pb.lean, 0.35); p.twist = lerp(p0.twist || 0, pb.twist || 0, 0.3);
    p.tilt = lerp(p0.tilt || 0, pc.tilt || 0, 0.35);
    const hv = ((p0.hx || 0) - (pa.hx || 0)) / 0.05 + (o.vx || 0);
    p.skirtV = (p0.skirtV || 0) - clamp(hv / 700, -1.2, 1.2);
    if (o.shadow !== false) contactShadow(ctx, x, y + 4, 200 * s, o.shadowA ?? 0.5);
    return egFigure(ctx, x, y, s, P, p, Lt, t);
}
