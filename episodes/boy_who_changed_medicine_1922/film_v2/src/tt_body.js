// ============================================================================
// TETANUS · full-body figures (3/4 view) for medium and wide shots. Derived from KURU V3's k2_body.js figure()
// (planted-foot walks, IK knees and elbows, tapered limbs, rim light, the SAME face as the close-ups), dressed for a
// European village in 1880 and given the blacksmith's work: a hammer that strikes on the music, tongs, hot iron.
//
// Reference adult: feet at y=0, hips at -505, shoulders at -800, crown at about -1010 (s = 1).
// Outfits (P.outfit): smith (linen shirt, sleeves rolled, leather apron, neckerchief, trousers, boots),
// dress (long skirt, bodice, apron, shawl), child (calf-length dress, pinafore, stockings, boots),
// coat (the doctor: frock coat, waistcoat, striped trousers, shoes).
// ============================================================================
'use strict';
const TT_BODY = { thigh: 240, shin: 226, upper: 162, fore: 150, hipH: 505, shH: 800 };
function ttIk2(ax, ay, bx, by, l1, l2, bend) {
    let dx = bx - ax, dy = by - ay, d = Math.hypot(dx, dy); const md = l1 + l2 - 0.5;
    if (d > md) { bx = ax + dx / d * md; by = ay + dy / d * md; dx = bx - ax; dy = by - ay; d = md; }
    const a = Math.acos(clamp((l1 * l1 + d * d - l2 * l2) / (2 * l1 * d), -1, 1)), ang = Math.atan2(dy, dx) + a * bend;
    return [ax + Math.cos(ang) * l1, ay + Math.sin(ang) * l1, bx, by];
}
const TT_POSE0 = { dir: 1, hx: 0, hy: 0, lean: 0.03, bend: 0, tilt: 0, turn: 0.35, footN: [60, 0], footF: [-50, 0], heelN: 0, heelF: 0,
    handN: null, handF: null, skirtV: 0, ex: {}, kneel: 0, sit: 0, tremor: 0, hammer: null, tongs: null, bag: false, arch: 0, stiff: 0 };
// outfit colours per persona (defaults)
const TT_OUTFIT = {
    smith: { shirt: '#d6c8ac', trousers: '#463c34', boots: '#24180f', apron: '#5c3a22', scarf: '#9a2a22' },
    dress: { dress: '#3e4a5e', apron: '#d8ccb2', shawl: '#7a5a4a', boots: '#1e1610' },
    child: { dress: '#8a3a32', apron: '#ece4d4', stockings: '#5a4a44', boots: '#22160e' },
    coat:  { coat: '#1c1a1c', vest: '#3a3430', shirt: '#ece6da', trousers: '#4a4648', shoes: '#0e0c0c' },
};
// ---------------------------------------------------------------- the figure
function ttFigure(ctx, x, y, s, P, pose, Lt, t) {
    P = Object.assign({}, P, { outfit: P.outfit || (P.child ? 'child' : P.female ? 'dress' : P.glasses ? 'coat' : 'smith') });
    const p = Object.assign({}, TT_POSE0, pose), d = p.dir, S = P.skin, kid = P.kid ?? (P.child ? 0.72 : 1), lx = (Lt.x ?? 0.5) * d;
    const O = Object.assign({}, TT_OUTFIT[P.outfit || 'smith'], P.colors || {});
    const tr = p.tremor ? tremor(t, p.tremor, P.seed || 1) : { x: 0, y: 0, r: 0 };
    const X = p.ex || {}, heave = X.shoulders || 0, gasp = Math.max(0, X.breath || 0), sd_ = P.seed || 1;
    const breathe = Math.sin(t * (P.child ? 2.6 : 2.0) + sd_) * 4;
    p.lean += heave * 0.05 - gasp * 0.04; p.hy += heave * 8 - (X.bob || 0) * 6;
    ctx.save(); ctx.translate(x, y); ctx.scale(s * kid * d, s * kid);
    const th = TT_BODY.thigh, sn = TT_BODY.shin;
    // weight (-1 on the far foot .. +1 on the near foot): the hip shifts over the supporting foot, the pelvis lifts on that
    // side and the shoulders counter-tilt (contrapposto); the free knee softens. Off when kneeling or sitting.
    const ws = clamp(p.weight ?? 0, -1, 1) * (1 - p.kneel) * (1 - p.sit);
    const hipX = p.hx + ws * 20, hipY = -TT_BODY.hipH * (1 - p.kneel * 0.47 - p.sit * 0.62) + p.hy + Math.abs(ws) * 6;
    const pTilt = ws * 14, sTilt = -ws * 10;
    const spineL = TT_BODY.shH - TT_BODY.hipH, lean = p.lean + tr.r * 2;
    const chX = hipX + Math.sin(lean) * spineL * 0.55, chY = hipY - Math.cos(lean) * spineL * 0.55;
    const shX = hipX + Math.sin(lean + p.bend * 0.5) * spineL + tr.x * 0.3, shY = hipY - Math.cos(lean + p.bend * 0.5) * spineL + tr.y * 0.3 - heave * 22 - gasp * 10 - breathe;
    const sw = P.child ? 92 : P.female ? 104 : P.outfit === 'smith' ? 150 : 128, hw = P.female ? 92 : P.outfit === 'smith' ? 92 : 84;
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
        const sx2 = sx + off * (-elev * 6 + reach * 10), sy2 = sy - elev * 26 + (off > 0 ? sTilt : -sTilt);
        const e1 = ttIk2(sx2, sy2, h[0] + tr.x * 1.5, h[1] + tr.y * 1.5, TT_BODY.upper * 1.05, TT_BODY.fore * 1.05, 1), e2 = ttIk2(sx2, sy2, h[0] + tr.x * 1.5, h[1] + tr.y * 1.5, TT_BODY.upper * 1.05, TT_BODY.fore * 1.05, -1);
        const el = (p.elbowOut && k === 'N') ? e2 : ((e1[1] + (e1[0] < sx2 ? 8 : 0)) >= (e2[1] + (e2[0] < sx2 ? 8 : 0)) ? e1 : e2);
        // the wrist: a relaxed hand flexes a little; a moving hand trails its motion (drag), set by figF's velocity
        const v = k === 'N' ? p.velN : p.velF, fa = Math.atan2(el[3] - el[1], el[2] - el[0]);
        const drag = v ? clamp((-v[0] * Math.sin(fa) + v[1] * Math.cos(fa)) / 900, -0.7, 0.7) : 0;
        const wr = (k === 'N' ? p.wristN : p.wristF) ?? (0.16 - drag);
        arms[k] = { sh: [sx2, sy2], el: [el[0], el[1]], hd: [el[2], el[3]], wrist: wr, speed: v ? Math.hypot(v[0], v[1]) : 0, elev };
    }
    const far = 0.3;
    const W_ = { shX, shY, chX, chY, hipX, hipY, sw, hw, lx, legs, arms, t, p, O, S, P };
    // back layer: the doctor's coat tails, the dress's back skirt, the shawl's back
    if (P.outfit === 'coat' && !p.noTails) ttCoatTails(ctx, W_);
    if (P.outfit === 'dress' || P.outfit === 'child') ttSkirt(ctx, W_, true);
    // far arm (+ tongs) and far leg
    ttArm(ctx, arms.F, S, far, lx, P, p, false, O);
    if (p.tongs) ttTongs(ctx, arms.F.hd, p.tongs, t, lx);
    if (!(P.outfit === 'dress')) ttLeg(ctx, legs.F, S, far, lx, P, O, W_);
    // torso
    // anatomical torso: neck base -> trapezius slope -> shoulder tip (deltoid) -> armpit -> waist -> hips. twist turns the
    // chest against the hips (the near shoulder widens, the far one foreshortens); breathing lifts the chest.
    const tw_ = clamp(p.twist || 0, -1, 1), tfw = clamp(0.62 + 0.9 * Math.abs(p.turn ?? 0.35), 0.62, 1.05), sN = sw * 0.5 * tfw * (1 + 0.14 * tw_), sF = sw * 0.5 * tfw * (1 - 0.28 * tw_), cx2 = chX + tw_ * 14;
    const wX = lerp(chX, hipX, 0.62), wY = lerp(chY, hipY, 0.62), nkw = 30 * P.neck;
    const eN = (arms.N.sh[1] - (shY + 36)), eF = (arms.F.sh[1] - (shY + 36));   // girdle lift per side (negative = raised)
    const torso = () => { smoothPath(ctx, [[shX - nkw, shY - 18], [shX - sF * 0.62, shY + 2 + eF * 0.6], [shX - sF - 4, shY + 30 + eF], [shX - sF * 0.98, shY + 78 + eF * 0.5], [cx2 - sF * 0.9, chY + 4],
        [wX - hw * 0.62, wY], [hipX - hw * 0.72, hipY + 40 + pTilt], [hipX - hw * 0.5, hipY + 100 + pTilt], [hipX + hw * 0.4, hipY + 96 - pTilt], [hipX + hw * 0.6, hipY + 30 - pTilt],
        [wX + hw * 0.55, wY - 6], [cx2 + sN * 0.92, chY - 8], [shX + sN * 1.0, shY + 76 + eN * 0.5], [shX + sN + 8, shY + 26 + eN], [shX + sN * 0.64, shY - 2 + eN * 0.6], [shX + nkw + 6, shY - 16]], true, 0.75); };
    const top = P.outfit === 'coat' ? O.coat : P.outfit === 'smith' ? O.shirt : O.dress;
    torso(); ctx.fillStyle = lg(ctx, shX - sw, 0, shX + sw, 0, [[0, shade(top, 0.5)], [0.6 - lx * 0.25, top], [1, shade(top, 0.55)]]); ctx.fill();
    ctx.strokeStyle = col(shade(top, 0.75), 0.6); ctx.lineWidth = 3; ctx.stroke();
    ctx.save(); torso(); ctx.clip();
    ctx.fillStyle = rg(ctx, chX + lx * 30, chY - 40, 5, 160, [[0, col(tint(top, 0.3), 0.25)], [1, col(top, 0)]]); ctx.fillRect(chX - 300, chY - 400, 600, 800);
    { const wx = lerp(chX, hipX, 0.55), wy = lerp(chY, hipY, 0.55); ctx.fillStyle = rg(ctx, wx - lx * hw * 0.6, wy, 4, hw * 0.9, [[0, 'rgba(0,0,0,0.28)'], [1, 'rgba(0,0,0,0)']]); ctx.fillRect(chX - 300, chY - 400, 600, 900); }
    ttTorsoClothes(ctx, W_);
    ctx.globalCompositeOperation = 'screen'; ctx.beginPath(); ctx.rect(lx > 0 ? chX - 400 : chX, chY - 600, 400, 1200); ctx.clip(); for (const [lw, a_] of [[30, 0.08], [12, 0.14]]) { ctx.lineWidth = lw; ctx.strokeStyle = col(Lt.rim, a_ * (Lt.rimK ?? 0.6)); torso(); ctx.stroke(); }
    ctx.restore();
    // near leg, skirts, aprons
    if (!(P.outfit === 'dress')) ttLeg(ctx, legs.N, S, 0, lx, P, O, W_);
    if (P.outfit === 'dress' || P.outfit === 'child') ttSkirt(ctx, W_, false);
    if (P.outfit === 'smith' && !P.noApron) ttSmithApron(ctx, W_);
    if (P.outfit === 'coat') ttCoatFront(ctx, W_);
    // neck & head
    const nkX = shX + 6, nkY = shY - 6;
    ctx.fillStyle = shade(S.base, 0.2); tube(ctx, nkX - 4, nkY + 24, nkX + Math.sin(lean + p.tilt) * 34 + 4, nkY - 40, 33 * P.neck, 30 * P.neck); ctx.fill();
    if (P.outfit !== 'smith') { const cc = P.outfit === 'coat' ? O.shirt : P.outfit === 'child' ? O.apron : shade(O.dress, 0.1), ch = P.outfit === 'child' ? 14 : 30;
        ctx.fillStyle = lg(ctx, nkX - 40, 0, nkX + 40, 0, [[0, shade(cc, 0.45)], [0.6, cc], [1, shade(cc, 0.4)]]); ctx.beginPath(); ctx.moveTo(nkX - 36 * P.neck, nkY + 26); ctx.lineTo(nkX - 33 * P.neck + 6, nkY + 22 - ch); ctx.quadraticCurveTo(nkX + 6, nkY + 30 - ch, nkX + 36 * P.neck + 8, nkY + 18 - ch); ctx.lineTo(nkX + 38 * P.neck, nkY + 26); ctx.closePath(); ctx.fill();
        ctx.strokeStyle = TT_INK; ctx.lineWidth = 2; ctx.stroke();
        if (P.outfit === 'dress') { ctx.fillStyle = '#c8a050'; ellipse(ctx, nkX + 10, nkY + 18, 7, 8); ctx.fill(); }
        if (P.outfit === 'coat') { ctx.fillStyle = '#121012'; ctx.beginPath(); ctx.moveTo(nkX - 4, nkY + 8); ctx.lineTo(nkX + 26, nkY + 4); ctx.lineTo(nkX + 18, nkY + 40); ctx.lineTo(nkX + 4, nkY + 40); ctx.closePath(); ctx.fill(); } }
    if (P.outfit === 'smith' && !P.noApron) { const sc = O.scarf; ctx.fillStyle = lg(ctx, nkX - 40, 0, nkX + 40, 0, [[0, shade(sc, 0.4)], [0.5, sc], [1, shade(sc, 0.45)]]); ctx.beginPath(); ctx.ellipse(nkX + 2, nkY + 16, 40 * P.neck, 16, -0.1, 0, TAU); ctx.fill(); ctx.beginPath(); ctx.moveTo(nkX + 24, nkY + 20); ctx.quadraticCurveTo(nkX + 46, nkY + 50, nkX + 34 + fbm(t, 4) * 6, nkY + 84); ctx.lineTo(nkX + 18, nkY + 76); ctx.quadraticCurveTo(nkX + 30, nkY + 50, nkX + 12, nkY + 26); ctx.closePath(); ctx.fill(); }
    const armFirst = arms.N.hd[1] > arms.N.sh[1] + 40 || arms.N.hd[1] < arms.N.sh[1] - 60;   // low, or raised beside the head (the head overlaps the raised arm)
    const drawNear = () => {
    // near arm (+ hammer / bag)
    ttArm(ctx, arms.N, S, 0, lx, P, p, true, O);
    if (p.hammer) ttHammer(ctx, arms.N.hd, p.hammer, t, lx);
    if (p.bag) ttBag(ctx, arms.N.hd, lx);
    if (p.hold) p.hold(ctx, arms.N.hd, arms.F.hd);
    };
    if (armFirst) drawNear();
    const hX = nkX + Math.sin(lean + p.tilt) * 52 + 8 + tr.x, hY = nkY - 90 + tr.y + (p.headY || 0);
    ctx.save(); ctx.translate(hX, hY); ctx.scale(d, 1);
    ttFace(ctx, 0, 0, 0.31 * (P.child ? 1.3 : 1), P, Object.assign({ yaw: p.headTurn ?? p.turn, blink: blinkAt(t, P.seed || 3) }, p.ex, { roll: (p.ex.roll || 0) + (p.tilt || 0) * d + tr.r }), Object.assign({}, Lt, { x: (Lt.x ?? 0.5) }), t, { bust: false, small: true });
    ctx.restore();
    if (p.hat === 'top' || P.hat === 'top') { ctx.save(); ctx.translate(hX + 4, hY - 62); ctx.rotate(p.tilt * 0.5); ctx.fillStyle = '#121012'; ctx.fillRect(-46, -110, 92, 110); ellipse(ctx, 0, 0, 76, 14); ctx.fill(); ctx.fillStyle = '#2a2224'; ctx.fillRect(-46, -26, 92, 14); ctx.restore(); }
    if (!armFirst) drawNear();
    ctx.restore();
    const M = v => [x + v[0] * s * kid * d, y + v[1] * s * kid];
    return { head: M([hX, hY]), hand: M(arms.N.hd), handF: M(arms.F.hd), hip: M([hipX, hipY]), feet: [M(legs.N.ank), M(legs.F.ank)] };
}
// a gradient ACROSS a limb (perpendicular to its axis): lit edge toward the key, form shade on the far edge
function ttLimbG(ctx, x0, y0, x1, y1, r, c, k, lx) {
    const a = Math.atan2(y1 - y0, x1 - x0) + Math.PI / 2, mx = (x0 + x1) / 2, my = (y0 + y1) / 2, sgn = Math.cos(a) * lx >= 0 ? 1 : -1;
    const ax = Math.cos(a) * r * sgn, ay = Math.sin(a) * r * sgn;
    return lg(ctx, mx - ax, my - ay, mx + ax, my + ay, [[0, shade(c, 0.36 + k * 0.5)], [0.45, shade(c, 0.1 + k)], [0.85, shade(c, k)], [1, shade(c, 0.16 + k)]]);
}
const TT_INK = 'rgba(26,14,8,0.6)';
// ---------------------------------------------------------------- limbs
function ttLeg(ctx, L_, S, k, lx, P, O, W_) {
    const [hx, hy] = L_.hip, [kx, ky] = L_.knee, [ax, ay] = L_.ank;
    const tc = P.outfit === 'child' ? O.stockings : (O.trousers || '#3a3430');
    const wide = P.outfit === 'child' ? 0.75 : 1.12;
    ctx.strokeStyle = 'rgba(26,14,8,0.35)'; ctx.lineWidth = 2.5;
    ctx.fillStyle = ttLimbG(ctx, hx, hy, kx, ky, 46 * wide, tc, k, lx); tube(ctx, hx, hy, kx, ky, 46 * wide, 31 * wide, 5, 1); ctx.fill(); ctx.stroke();
    ctx.fillStyle = ttLimbG(ctx, kx, ky, ax, ay, 32 * wide, tc, k, lx); tube(ctx, kx, ky, ax, ay, 31 * wide, 22 * wide, 5, -1); ctx.fill(); ctx.stroke();
    if (O.stripes) { ctx.save(); tube(ctx, hx, hy, kx, ky, 46 * wide, 31 * wide, 5, 1); tube(ctx, kx, ky, ax, ay, 31 * wide, 22 * wide, 5, -1); ctx.clip(); ctx.strokeStyle = col(O.stripes, 0.55); ctx.lineWidth = 5;
        for (let k = -6; k <= 6; k++) { ctx.beginPath(); ctx.moveTo(hx + k * 16, hy - 20); ctx.lineTo(kx + k * 13, ky); ctx.lineTo(ax + k * 10, ay + 10); ctx.stroke(); } ctx.restore(); }
    if (O.barefoot) {   // BWCM V2: bare feet (the first steps): ankle, heel, a foot with toes; the heel lifts on toe-off
        const fa = -L_.heel * 0.9 * (1 - L_.flat); ctx.save(); ctx.translate(ax, ay); ctx.rotate(fa);
        ctx.fillStyle = ttLimbG(ctx, -20, -40, 20, 40, 30, S.base, k, lx); ctx.beginPath(); ctx.moveTo(-18, -44); ctx.lineTo(16, -46); ctx.quadraticCurveTo(22, -8, 50, 14); ctx.quadraticCurveTo(76, 22, 82, 34); ctx.quadraticCurveTo(80, 42, 66, 42); ctx.lineTo(-22, 42); ctx.quadraticCurveTo(-34, 30, -26, 0); ctx.closePath(); ctx.fill();
        ctx.strokeStyle = col(shade(S.dark, 0.3), 0.6); ctx.lineWidth = 2.2; ctx.stroke(); ctx.strokeStyle = col(S.dark, 0.45); ctx.lineWidth = 1.6; for (let q = 0; q < 4; q++) { ctx.beginPath(); ctx.moveTo(56 + q * 6, 30 - q); ctx.lineTo(58 + q * 6, 42); ctx.stroke(); }
        ctx.fillStyle = col(S.light, 0.35); ellipse(ctx, 4, -10, 6, 16); ctx.fill(); ctx.restore();
        if (O.cuff) { ctx.fillStyle = col(O.cuff); ctx.save(); ctx.translate(ax, ay - 52); ctx.rotate(Math.atan2(ay - ky, ax - kx) - Math.PI / 2); ctx.beginPath(); ctx.roundRect(-30, -10, 60, 22, 6); ctx.fill(); ctx.restore(); }
        return; }
    if (P.outfit !== 'child') {   // fabric: a knee crease and a seam
        ctx.strokeStyle = col(shade(tc, 0.7), 0.5); ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(kx - 18, ky - 6); ctx.quadraticCurveTo(kx, ky + 8, kx + 20, ky - 2); ctx.stroke();
        ctx.strokeStyle = col(tint(tc, 0.25), 0.25); ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(lerp(hx, kx, 0.2) + 14, lerp(hy, ky, 0.2)); ctx.lineTo(kx + 14, ky); ctx.lineTo(ax + 12, ay - 60); ctx.stroke();
    }
    // boot: shaft to mid-shin, heel lifts on toe-off
    const fa = L_.back ? 1.45 : -L_.heel * 0.9 * (1 - L_.flat), bc = P.outfit === 'coat' ? O.shoes : O.boots;
    ctx.save(); ctx.translate(ax, ay); ctx.rotate(fa); if (L_.back) ctx.scale(-1, 1);
    ctx.fillStyle = lg(ctx, -30, -80, 60, 40, [[0, shade(bc, 0.2 + k * 0.5)], [0.5, tint(bc, 0.12)], [1, shade(bc, 0.5 + k * 0.5)]]);
    ctx.beginPath(); if (P.outfit !== 'coat') { ctx.moveTo(-26, -86); ctx.lineTo(24, -88); ctx.lineTo(22, -12); } else { ctx.moveTo(-24, -20); ctx.lineTo(22, -22); }
    ctx.quadraticCurveTo(64, -2, 78, 24); ctx.lineTo(80, 40); ctx.lineTo(-28, 42); ctx.quadraticCurveTo(-32, 10, -26, -20); ctx.closePath(); ctx.fill();
    ctx.fillStyle = shade(bc, 0.6); ctx.fillRect(-30, 36, 112, 9); ctx.fillStyle = col('#fff0d0', 0.12); ellipse(ctx, 40, 10, 22, 6, 0.4); ctx.fill();
    ctx.restore();
}
function ttArm(ctx, A, S, k, lx, P, p, near, O) {
    const [sx, sy] = A.sh, [ex, ey] = A.el, [hx, hy] = A.hd;
    const skin = lg(ctx, ex - 40, 0, ex + 40, 0, [[0, shade(S.base, 0.5 + k)], [0.55 - lx * 0.2, shade(S.base, k)], [1, shade(S.base, 0.5 + k)]]);
    const sleeve = P.outfit === 'smith' ? O.shirt : P.outfit === 'coat' ? O.coat : O.dress;
    if (P.outfit === 'smith') {
        // bare forearm (muscled, a little soot) under a rolled sleeve
        ctx.fillStyle = ttLimbG(ctx, ex, ey, hx, hy, 22, S.base, k, lx); tube(ctx, ex, ey, hx, hy, 23, 13, 9, -1); ctx.fill(); ctx.strokeStyle = col(S.dark, 0.55); ctx.lineWidth = 2.4; ctx.stroke();
        ctx.strokeStyle = col(S.dark, 0.18); ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(lerp(ex, hx, 0.15), lerp(ey, hy, 0.15) + 8); ctx.lineTo(lerp(ex, hx, 0.8), lerp(ey, hy, 0.8) + 4); ctx.stroke();
        ctx.fillStyle = col('#20140c', 0.22); ellipse(ctx, lerp(ex, hx, 0.55), lerp(ey, hy, 0.55), 14, 9, Math.atan2(hy - ey, hx - ex)); ctx.fill();
        ctx.fillStyle = ttLimbG(ctx, sx, sy, ex, ey, 36, sleeve, k, lx); tube(ctx, sx, sy - 4, ex, ey, 35, 29, 7, 1); ctx.fill();
        ctx.strokeStyle = TT_INK; ctx.lineWidth = 3; ctx.stroke();
        { ctx.save(); tube(ctx, sx, sy - 4, ex, ey, 35, 29, 7, 1); ctx.clip(); ctx.strokeStyle = col(shade(sleeve, 0.5), 0.28); ctx.lineWidth = 2.2;
          const a = Math.atan2(ey - sy, ex - sx) + Math.PI / 2, ca = Math.cos(a), sa = Math.sin(a);
          for (const o of [-10, 8]) { ctx.beginPath(); ctx.moveTo(sx + ca * o, sy + sa * o + 20); ctx.quadraticCurveTo(lerp(sx, ex, 0.5) + ca * (o + 6), lerp(sy, ey, 0.5) + sa * (o + 6), ex + ca * o * 0.7, ey + sa * o * 0.7 - 16); ctx.stroke(); }
          ctx.restore(); }
        const a = Math.atan2(ey - sy, ex - sx); ctx.save(); ctx.translate(ex, ey); ctx.rotate(a); ctx.fillStyle = shade(sleeve, 0.08 + k); ctx.beginPath(); ctx.roundRect(-14, -36, 34, 72, 12); ctx.fill(); ctx.strokeStyle = col(shade(sleeve, 0.6), 0.6); ctx.stroke(); ctx.restore();
    } else {
        ctx.strokeStyle = TT_INK; ctx.lineWidth = 2.6;
        ctx.fillStyle = ttLimbG(ctx, sx, sy, ex, ey, 34, sleeve, k, lx); tube(ctx, sx, sy - 4, ex, ey, 34, 24, 4, 1); ctx.fill(); ctx.stroke();
        ctx.fillStyle = ttLimbG(ctx, ex, ey, hx, hy, 24, sleeve, k, lx); tube(ctx, ex, ey, hx, hy, 24, 18, 3, -1); ctx.fill(); ctx.stroke();
        if (P.outfit === 'coat') { ctx.fillStyle = O.shirt; const a = Math.atan2(hy - ey, hx - ex); ctx.save(); ctx.translate(hx, hy); ctx.rotate(a); ctx.fillRect(-14, -20, 12, 40); ctx.restore(); }
    }
    // the deltoid: a rounded cap over the shoulder joint, so the arm grows out of the torso instead of a tube end
    { const ua = Math.atan2(ey - sy, ex - sx), dx_ = Math.cos(ua), dy_ = Math.sin(ua), cx_ = sx + dx_ * 22, cy_ = sy - 6 + dy_ * 22, rr = P.outfit === 'smith' ? 44 : P.child ? 30 : 38;
      ctx.save(); ctx.translate(cx_, cy_); ctx.rotate(ua); ctx.fillStyle = ttLimbG(ctx, -rr, 0, rr, 0, rr, sleeve, k, lx); ctx.beginPath(); ctx.ellipse(0, 0, rr * 1.15, rr * 0.92, 0, 0, TAU); ctx.fill();
      ctx.strokeStyle = TT_INK; ctx.lineWidth = 2.4; ctx.beginPath(); ctx.ellipse(0, 0, rr * 1.15, rr * 0.92, 0, near ? -0.4 : Math.PI * 0.6, near ? Math.PI * 0.9 : Math.PI * 1.9); ctx.stroke();
      ctx.strokeStyle = col(mix(typeof sleeve === 'string' && sleeve[0] === '#' ? sleeve : '#808080', '#000000', 0.5), 0.3); ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(-rr * 0.6, -rr * 0.3); ctx.quadraticCurveTo(0, rr * 0.2, rr * 0.9, -rr * 0.1); ctx.stroke(); ctx.restore(); }
    const a = Math.atan2(hy - ey, hx - ex) + (A.wrist || 0) * (near ? 1 : -1) * 0, hs = 0.36, wa = a + (A.wrist || 0);
    const curl0 = (near ? p.curlN : p.curlF) ?? p.handCurl ?? (((p.hammer && near) || (p.tongs && !near)) ? 0.85 : (near ? 0.4 : 0.5));
    const curl = clamp(curl0 - clamp((A.speed || 0) / 3000, 0, 0.25));   // fingers open a little in a fast gesture
    const Sk = k ? { base: ttHex(mix(S.base, '#000000', k * 0.6)), dark: S.dark, light: S.light } : S;
    // the wrist joint: a small rounded block, then the hand rotated by the wrist angle (not welded to the forearm)
    ctx.fillStyle = ttLimbG(ctx, hx - 8, hy, hx + 8, hy, 14, S.base, k, lx); ellipse(ctx, hx, hy, 15, 13, a); ctx.fill();
    ttHand(ctx, hx + Math.cos(wa) * 58 * hs, hy + Math.sin(wa) * 58 * hs, hs, wa + Math.PI / 2, near ? 1 : -1, Sk, { x: lx, rim: '#fff0c8' }, { arm: false, curl, spread: 0.12 + clamp((A.speed || 0) / 4000, 0, 0.15), back: true, wiggle: near ? p.fingersN : p.fingersF });
}
// ---------------------------------------------------------------- clothes
function ttTorsoClothes(ctx, W_) {
    const { shX, shY, chX, chY, hipX, hipY, sw, hw, lx, O, P } = W_;
    // cloth under tension: a raised arm pulls diagonal folds from the armpit across the chest; a twist winds spiral folds
    { const top = P.outfit === 'coat' ? O.coat : P.outfit === 'smith' ? O.shirt : O.dress, fc = typeof top === 'string' && top[0] === '#' ? ttHex(mix(top, '#000000', 0.55)) : '#302820';
      for (const [A, sg] of [[W_.arms.N, 1], [W_.arms.F, -1]]) { const e = clamp(A.elev || 0); if (e < 0.12) continue;
        ctx.strokeStyle = col(fc, 0.4 * e); ctx.lineWidth = 3; for (let k = 0; k < 3; k++) { ctx.beginPath(); ctx.moveTo(shX + sg * sw * (0.42 - k * 0.04), shY + 70 + k * 16); ctx.quadraticCurveTo(chX + sg * sw * 0.1, chY + 10 + k * 30, chX - sg * sw * (0.15 - k * 0.08), chY + 80 + k * 46); ctx.stroke(); } }
      const tw = W_.p.twist || 0; if (Math.abs(tw) > 0.08) { ctx.strokeStyle = col(fc, 0.32 * clamp(Math.abs(tw) * 2)); ctx.lineWidth = 2.5; for (let k = 0; k < 4; k++) { ctx.beginPath(); ctx.moveTo(chX - sw * 0.45, chY - 20 + k * 40); ctx.quadraticCurveTo(chX, chY + k * 40 + tw * 60, chX + sw * 0.45, chY + 40 + k * 40 - tw * 50); ctx.stroke(); } } }
    if (O.stripes) { ctx.strokeStyle = col(O.stripes, 0.5); ctx.lineWidth = 5; for (let k = -8; k <= 8; k++) { ctx.beginPath(); ctx.moveTo(shX + k * 18, shY - 40); ctx.lineTo(hipX + k * 16, hipY + 140); ctx.stroke(); } }
    if (P.outfit === 'smith' && O.stripes) {   // pyjama jacket: placket, two buttons, a pocket
        ctx.strokeStyle = col(shade(O.shirt, 0.5), 0.7); ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(shX + 20, shY + 10); ctx.lineTo(hipX + 16, hipY + 40); ctx.stroke();
        for (let k = 0; k < 3; k++) { ctx.fillStyle = '#e8e2d4'; ellipse(ctx, lerp(shX + 28, hipX + 24, 0.2 + k * 0.28), lerp(shY + 10, hipY + 40, 0.2 + k * 0.28), 5, 5); ctx.fill(); }
    } else if (P.outfit === 'smith') {   // shirt folds, the open placket, soot
        ctx.strokeStyle = col(shade(O.shirt, 0.6), 0.4); ctx.lineWidth = 3; const r = rngFrom(3);
        for (let k = 0; k < 7; k++) { const x0 = chX - sw * 0.5 + r() * sw; ctx.beginPath(); ctx.moveTo(x0, chY - 60 + r() * 30); ctx.quadraticCurveTo(x0 + 14, chY + 40, x0 + (r() - 0.5) * 30, hipY + 20); ctx.stroke(); }
        ctx.fillStyle = W_.S.base; ctx.beginPath(); ctx.moveTo(shX + 4, shY - 8); ctx.lineTo(shX + 30, shY + 80); ctx.lineTo(shX + 50, shY - 2); ctx.closePath(); ctx.fill();
        for (let k = 0; k < 5; k++) { ctx.fillStyle = rg(ctx, chX - sw * 0.5 + r() * sw, chY - 40 + r() * 160, 2, 36, [[0, 'rgba(30,20,14,0.22)'], [1, 'rgba(30,20,14,0)']]); ctx.fillRect(chX - 300, chY - 300, 600, 700); }
    } else if (P.outfit === 'coat') {
        ctx.fillStyle = O.vest; ctx.beginPath(); ctx.moveTo(shX + 10, shY + 10); ctx.lineTo(chX + sw * 0.55, chY - 30); ctx.lineTo(hipX + hw * 0.55, hipY + 10); ctx.lineTo(hipX + hw * 0.05, hipY + 30); ctx.lineTo(chX + 10, chY - 40); ctx.closePath(); ctx.fill();
        ctx.fillStyle = O.shirt; ctx.beginPath(); ctx.moveTo(shX + 10, shY - 6); ctx.lineTo(shX + 52, shY - 2); ctx.lineTo(shX + 40, shY + 70); ctx.closePath(); ctx.fill();
        ctx.fillStyle = '#0e0c0e'; ctx.beginPath(); ctx.moveTo(shX + 18, shY + 2); ctx.lineTo(shX + 48, shY + 2); ctx.lineTo(shX + 36, shY + 34); ctx.closePath(); ctx.fill();
        ctx.strokeStyle = '#c8a050'; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(chX + sw * 0.35, chY + 30); ctx.quadraticCurveTo(chX + sw * 0.1, chY + 70, chX - sw * 0.1, chY + 40); ctx.stroke();
    } else {
        // bodice: darts, buttons; the apron bib for the child
        ctx.strokeStyle = col(shade(O.dress, 0.6), 0.5); ctx.lineWidth = 2.5; for (const o of [-0.25, 0.25]) { ctx.beginPath(); ctx.moveTo(chX + sw * o, chY); ctx.lineTo(lerp(chX, hipX, 0.9) + sw * o * 0.7, hipY - 10); ctx.stroke(); }
        for (let k = 0; k < 5; k++) { ctx.fillStyle = shade(O.dress, 0.55); ellipse(ctx, lerp(shX, hipX, 0.15 + k * 0.17) + 26, lerp(shY, hipY, 0.15 + k * 0.17), 4.5, 4.5); ctx.fill(); }
        if (P.outfit === 'child') { ctx.fillStyle = O.apron; ctx.beginPath(); ctx.moveTo(chX - sw * 0.35, chY - 40); ctx.lineTo(chX + sw * 0.5, chY - 46); ctx.lineTo(hipX + hw * 0.6, hipY); ctx.lineTo(hipX - hw * 0.5, hipY); ctx.closePath(); ctx.fill(); ctx.strokeStyle = col(shade(O.apron, 0.4), 0.6); ctx.stroke(); }
        if (P.outfit === 'dress') { ctx.fillStyle = lg(ctx, shX - sw, 0, shX + sw, 0, [[0, shade(O.shawl, 0.45)], [0.6, O.shawl], [1, shade(O.shawl, 0.5)]]); ctx.beginPath(); ctx.moveTo(shX - sw * 0.7, shY + 4); ctx.quadraticCurveTo(shX, shY - 30, shX + sw * 0.75, shY + 10); ctx.lineTo(chX + sw * 0.5, chY + 40); ctx.quadraticCurveTo(chX, chY + 90, chX - sw * 0.45, chY + 30); ctx.closePath(); ctx.fill();
            ctx.strokeStyle = col(shade(O.shawl, 0.55), 0.6); ctx.lineWidth = 2; for (let k = 0; k < 8; k++) { ctx.beginPath(); ctx.moveTo(shX - sw * 0.5 + k * 26, shY); ctx.lineTo(chX - sw * 0.3 + k * 20, chY + 50); ctx.stroke(); } }
    }
}
// the leather apron: bib from the chest to below the knees; it swings a little with the near knee
function ttSmithApron(ctx, W_) {
    const { shX, shY, chX, chY, hipX, hipY, sw, hw, lx, legs, O, t, p } = W_;
    const kn = legs.N.knee, kf = legs.F.knee, sway = (kn[0] - hipX) * 0.18 + p.skirtV * 10, by = Math.max(kn[1], kf[1]) + 70;
    const pts = [[chX - sw * 0.2, chY - 70], [chX + sw * 0.62, chY - 78], [hipX + hw * 0.95, hipY - 10], [hipX + hw * 1.15 + sway, by], [hipX - hw * 0.45 + sway * 0.6, by + 10], [hipX - hw * 0.62, hipY + 20], [chX - sw * 0.4, chY + 20]];
    const ap = () => smoothPath(ctx, pts, true, 0.25);
    ap(); ctx.fillStyle = lg(ctx, hipX - hw, 0, hipX + hw * 1.2, 0, [[0, shade(O.apron, 0.55)], [0.62 - lx * 0.25, O.apron], [1, shade(O.apron, 0.45)]]); ctx.fill();
    ctx.strokeStyle = col(shade(O.apron, 0.7), 0.8); ctx.lineWidth = 3; ctx.stroke();
    ctx.save(); ap(); ctx.clip();
    ctx.strokeStyle = 'rgba(240,210,160,0.22)'; ctx.setLineDash([8, 8]); ctx.lineWidth = 2.5; ctx.beginPath(); pts.forEach((q, i) => { const c = [lerp(q[0], hipX + 20, 0.08), lerp(q[1], (chY + by) / 2, 0.04)]; i ? ctx.lineTo(c[0], c[1]) : ctx.moveTo(c[0], c[1]); }); ctx.closePath(); ctx.stroke(); ctx.setLineDash([]);
    const r = rngFrom(12); for (let k = 0; k < 14; k++) { ctx.fillStyle = `rgba(14,8,4,${0.12 + r() * 0.2})`; ellipse(ctx, hipX - hw * 0.5 + r() * hw * 1.6, chY + r() * (by - chY), 6 + r() * 26, 3 + r() * 9, r()); ctx.fill(); }
    ctx.fillStyle = rg(ctx, chX + lx * 30, chY, 4, 140, [[0, 'rgba(255,220,170,0.14)'], [1, 'rgba(255,220,170,0)']]); ctx.fillRect(chX - 300, chY - 200, 600, 900);
    ctx.fillStyle = shade(O.apron, 0.25); ctx.fillRect(hipX + hw * 0.1, hipY - 70, 60, 50); ctx.strokeStyle = 'rgba(240,210,160,0.2)'; ctx.strokeRect(hipX + hw * 0.1 + 4, hipY - 66, 52, 42);   // pocket
    ctx.restore();
    ctx.strokeStyle = shade(O.apron, 0.2); ctx.lineWidth = 12; ctx.beginPath(); ctx.moveTo(chX + sw * 0.55, chY - 76); ctx.quadraticCurveTo(shX + 30, shY + 10, shX - 6, shY - 8); ctx.stroke();   // neck strap
    ctx.lineWidth = 9; ctx.beginPath(); ctx.moveTo(hipX + hw * 0.95, hipY - 40); ctx.lineTo(hipX - hw * 0.75, hipY - 30); ctx.stroke();   // waist tie
}
function ttSkirt(ctx, W_, back) {
    const { hipX, hipY, hw, lx, legs, O, P, p, t } = W_;
    const kid = P.outfit === 'child', bottom = kid ? -150 : -16, swing = p.skirtV * 18 + (legs.N.ank[0] - legs.F.ank[0]) * 0.12;
    const w0 = hw * 0.95, w1 = kid ? hw * 1.5 : hw * 1.9;
    if (back) {
        ctx.fillStyle = shade(O.dress, 0.45); ctx.beginPath(); ctx.moveTo(hipX - w0, hipY - 50); ctx.lineTo(hipX + w0 * 0.6, hipY - 50); ctx.lineTo(hipX + w1 * 0.6 + swing, bottom); ctx.lineTo(hipX - w1 * 1.05 + swing, bottom + 6); ctx.closePath(); ctx.fill();
        if (kid) for (const k of ['F', 'N']) ttLeg(ctx, legs[k], W_.S, k === 'F' ? 0.3 : 0, lx, P, O, W_);
        return;
    }
    if (!kid) for (const k of ['F', 'N']) { const L_ = legs[k]; const fake = Object.assign({}, L_, { hip: [L_.ank[0], L_.ank[1] - 40], knee: [L_.ank[0], L_.ank[1] - 20] }); ttLeg(ctx, fake, W_.S, k === 'F' ? 0.3 : 0, lx, P, O, W_); }
    const pts = [[hipX - w0, hipY - 50], [hipX + w0 * 0.75, hipY - 54], [hipX + w1 * 0.85 + swing, bottom - 4], [hipX + swing * 0.5, bottom + 10], [hipX - w1 * 0.95 + swing, bottom + 2]];
    smoothPath(ctx, pts, true, 0.2); ctx.fillStyle = lg(ctx, hipX - w1, 0, hipX + w1, 0, [[0, shade(O.dress, 0.55)], [0.62 - lx * 0.25, O.dress], [1, shade(O.dress, 0.5)]]); ctx.fill();
    ctx.strokeStyle = col(shade(O.dress, 0.7), 0.7); ctx.lineWidth = 3; ctx.stroke();
    ctx.save(); smoothPath(ctx, pts, true, 0.2); ctx.clip(); ctx.strokeStyle = col(shade(O.dress, 0.7), 0.45); ctx.lineWidth = 3;
    for (let k = 0; k < 9; k++) { const u = (k + 0.5) / 9, x0 = lerp(hipX - w0, hipX + w0 * 0.75, u), x1 = lerp(hipX - w1 * 0.95, hipX + w1 * 0.85, u) + swing; ctx.beginPath(); ctx.moveTo(x0, hipY - 30); ctx.quadraticCurveTo(lerp(x0, x1, 0.5) + Math.sin(t * 2 + k) * 4, (hipY + bottom) / 2, x1, bottom + 4); ctx.stroke(); }
    if (!kid) { ctx.fillStyle = lg(ctx, hipX, 0, hipX + w1, 0, [[0, shade(O.apron, 0.3)], [0.5, O.apron], [1, shade(O.apron, 0.4)]]); ctx.beginPath(); ctx.moveTo(hipX - w0 * 0.2, hipY - 50); ctx.lineTo(hipX + w0 * 0.75, hipY - 52); ctx.lineTo(hipX + w1 * 0.72 + swing, bottom + 40); ctx.lineTo(hipX + swing * 0.3 - 10, bottom + 46); ctx.closePath(); ctx.fill(); }
    ctx.restore();
}
function ttCoatTails(ctx, W_) {
    const { hipX, hipY, hw, O, legs } = W_; const sw_ = (legs.N.knee[0] - hipX) * 0.1;
    // V4: two tapered tails split by the back vent, hanging from the waist seam, with folds and an inked edge (the old
    // single trapezoid read as a dark box when the doctor leaned)
    const top = hipY - 60, bot = hipY + 270;
    for (const [x0, x1, b0, b1, k] of [[hipX - hw * 0.95, hipX - hw * 0.28, hipX - hw * 1.08 + sw_, hipX - hw * 0.36 + sw_, 0.42], [hipX - hw * 0.24, hipX + hw * 0.38, hipX - hw * 0.3 + sw_, hipX + hw * 0.24 + sw_, 0.3]]) {
        ctx.fillStyle = lg(ctx, 0, top, 0, bot, [[0, shade(O.coat, k)], [1, shade(O.coat, k + 0.25)]]);
        ctx.beginPath(); ctx.moveTo(x0, top); ctx.lineTo(x1, top); ctx.quadraticCurveTo(x1 + 4, (top + bot) / 2, b1, bot - 10); ctx.quadraticCurveTo((b0 + b1) / 2, bot + 8, b0, bot - 4); ctx.quadraticCurveTo(x0 - 6, (top + bot) / 2, x0, top); ctx.closePath(); ctx.fill();
        ctx.strokeStyle = TT_INK; ctx.lineWidth = 3; ctx.stroke();
        ctx.strokeStyle = 'rgba(255,255,255,0.06)'; ctx.lineWidth = 3; for (const f of [0.35, 0.68]) { ctx.beginPath(); ctx.moveTo(lerp(x0, x1, f), top + 30); ctx.quadraticCurveTo(lerp(x0, x1, f) + 6, (top + bot) / 2, lerp(b0, b1, f), bot - 20); ctx.stroke(); }
    }
    ctx.fillStyle = shade(O.coat, 0.15); ctx.fillRect(hipX - hw * 0.95, top - 6, hw * 1.33, 12);   // the waist seam
}
function ttCoatFront(ctx, W_) {
    const { chX, chY, hipX, hipY, hw, sw, lx, O, legs } = W_; const sw_ = (legs.N.knee[0] - hipX) * 0.12, by = Math.max(legs.N.knee[1], legs.F.knee[1]) + 40;
    const pts = [[hipX - hw * 0.95, hipY - 70], [hipX + hw * 0.55, hipY - 70], [hipX + hw * 0.5 + sw_, by - 10], [hipX - hw * 1.1 + sw_, by + 4]];
    ctx.beginPath(); pts.forEach((q, i) => i ? ctx.lineTo(q[0], q[1]) : ctx.moveTo(q[0], q[1])); ctx.closePath();
    ctx.fillStyle = lg(ctx, hipX - hw * 1.1, 0, hipX + hw * 0.6, 0, [[0, shade(O.coat, 0.45)], [0.7 - lx * 0.2, tint(O.coat, 0.07)], [1, shade(O.coat, 0.3)]]); ctx.fill();
    ctx.strokeStyle = TT_INK; ctx.lineWidth = 2.5; ctx.stroke();
    ctx.strokeStyle = 'rgba(160,150,140,0.18)'; ctx.lineWidth = 2; for (const u of [0.35, 0.7]) { ctx.beginPath(); ctx.moveTo(lerp(pts[0][0], pts[1][0], u), hipY - 50); ctx.lineTo(lerp(pts[3][0], pts[2][0], u) + 6, by - 6); ctx.stroke(); }
    ctx.fillStyle = '#c8a050'; for (const k of [0, 1]) { ellipse(ctx, hipX + hw * 0.42, hipY - 50 - k * 80, 4, 4); ctx.fill(); }
}
// ---------------------------------------------------------------- tools and props
// hammer: {a: angle of the handle (0 = pointing right/forward in figure space), blur: 0..1 swing smear}
function ttHammer(ctx, hd, hm, t, lx) {
    const a = hm.a ?? -0.4, L_ = 170;
    ctx.save(); ctx.translate(hd[0], hd[1]); ctx.rotate(a);
    if (hm.blur > 0.02) { for (let k = 1; k <= 5; k++) { ctx.save(); ctx.rotate(-hm.blur * 0.14 * k * (hm.dirSw ?? 1)); ctx.globalAlpha = 0.12 * (1 - k / 6); ctx.fillStyle = '#5a5654'; ctx.fillRect(L_ - 30, -32, 64, 64); ctx.restore(); } }
    ctx.fillStyle = lg(ctx, 0, -8, 0, 8, [[0, '#8a6a44'], [0.5, '#6a4a2a'], [1, '#3a2614']]); ctx.beginPath(); ctx.roundRect(-30, -8, L_ + 4, 16, 6); ctx.fill();
    ctx.fillStyle = lg(ctx, 0, -34, 0, 34, [[0, '#9aa0a6'], [0.35, '#5a5e64'], [1, '#26282c']]); ctx.beginPath(); ctx.roundRect(L_ - 26, -34, 58, 68, 6); ctx.fill();
    ctx.fillStyle = '#3a3c40'; ctx.fillRect(L_ - 30, -38, 66, 10); ctx.fillStyle = 'rgba(255,235,200,0.35)'; ctx.fillRect(L_ - 22, -30, 8, 60);
    if (hm.hot) glow(ctx, L_ + 4, 34, 60, '#ff8a3a', 0.35 * hm.hot);
    ctx.restore();
}
// tongs holding a bar: the bar glows orange-white; heat fades over the shot
function ttTongs(ctx, hd, tg, t, lx) {
    const a = tg.a ?? 0.25, L_ = 220, heat = tg.heat ?? 1;
    ctx.save(); ctx.translate(hd[0], hd[1]); ctx.rotate(a);
    ctx.strokeStyle = '#2a2624'; ctx.lineWidth = 9; ctx.lineCap = 'round'; for (const o of [-5, 5]) { ctx.beginPath(); ctx.moveTo(-10, o * 1.6); ctx.quadraticCurveTo(L_ * 0.5, o * 2.4, L_, o * 0.6); ctx.stroke(); }
    const bc = mix('#ffd890', '#ff5a1a', 1 - heat * 0.8);
    ctx.fillStyle = lg(ctx, L_, 0, L_ + 180, 0, [[0, '#4a2a1a'], [0.25, col(bc)], [1, col(mix(bc, '#fff4d0', heat * 0.6))]]); ctx.beginPath(); ctx.roundRect(L_ - 6, -9, 190, 18, 5); ctx.fill();
    glow(ctx, L_ + 120, 0, 110 * heat, '#ff9a48', 0.55 * heat); glow(ctx, L_ + 120, 0, 40, '#fff0c0', 0.4 * heat);
    ctx.restore();
}
function ttBag(ctx, hd, lx) {
    ctx.save(); ctx.translate(hd[0] - 10, hd[1] + 30);
    ctx.fillStyle = lg(ctx, -60, 0, 60, 0, [[0, '#1e1410'], [0.6, '#3a2a1e'], [1, '#1a100c']]); ctx.beginPath(); ctx.moveTo(-70, 0); ctx.quadraticCurveTo(0, -30, 70, 0); ctx.lineTo(80, 90); ctx.quadraticCurveTo(0, 106, -80, 90); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = '#c8a050'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(-60, 4); ctx.quadraticCurveTo(0, -22, 60, 4); ctx.stroke();
    ctx.strokeStyle = '#2a1a12'; ctx.lineWidth = 9; ctx.beginPath(); ctx.arc(0, -10, 32, Math.PI * 1.1, Math.PI * 1.9); ctx.stroke(); ctx.restore();
}
// ---------------------------------------------------------------- poses
// the blacksmith at the anvil. strikes: times the hammer lands (e.g. kicks). After each blow it rebounds (the
// "tink" of a real smith's rhythm), rises, hangs at the top, and falls accelerating into the next strike.
function ttForgePose(t, strikes, o = {}) {
    let i = -1; for (let k = 0; k < strikes.length; k++) if (strikes[k] <= t) i = k;
    const t0 = i >= 0 ? strikes[i] : t - 1, t1 = i + 1 < strikes.length ? strikes[i + 1] : t0 + (o.gap ?? 0.88), T = Math.max(0.2, t1 - t0), u = clamp((t - t0) / T);
    // height 0 (on the iron) .. 1 (raised): rebound, rise, hang, fall (ease-in: gravity + arm)
    const reb = u < 0.12 ? Math.sin(u / 0.12 * Math.PI) * 0.18 : 0;
    const rise = smooth(span(u, 0.1, 0.6)), fall = easeIn(span(u, 0.72, 1), 2.4);
    const h = clamp(reb + rise * (1 - fall) * (o.lift ?? 1));
    const th_ = lerp(0.95, -1.95, easeInOut(h, 1.3)), hand = [45 + 285 * Math.cos(th_), 40 + 285 * Math.sin(th_)];   // an arc around the shoulder: forward-up, never across the face
    const ha = th_ - 0.65 - 0.5 * h;                     // the handle: level on the strike, back over the shoulder at the top
    const blur = clamp((u > 0.72 ? (u - 0.72) / 0.28 : 0) * 1.2) * (1 - (u > 0.97 ? 1 : 0));
    const hit = i >= 0 ? Math.exp(-(t - t0) / 0.08) : 0;
    // the whole body works: wind-up (lean back, chest turns away, weight on the back foot), the drop (the knees give,
    // the chest turns into the blow), the rebound (a small recoil through the shoulders)
    const ant = smooth(span(u, 0.45, 0.72)) * (1 - fall);
    return Object.assign({ dir: o.dir ?? 1, footN: [100, 0], footF: [-95, 0], hx: -14 * h + 10 * hit, hy: hit * 22 - h * 8 + reb * 10, lean: 0.13 - h * 0.13 + hit * 0.07 - ant * 0.03, bend: hit * 0.07, twist: -0.45 * h + 0.3 * hit,
        handN: hand, handF: [175, 300], elbowOut: true, hammer: { a: ha, blur, dirSw: 1, hot: o.hot ?? 0 }, tongs: { a: 0.18, heat: o.heat ?? 1 },
        ex: o.ex || TT_EX.work, turn: o.turn ?? 0.2, tilt: -h * 0.04 + hit * 0.03, hit }, o.over || {});
}
function ttWalkPose(t, o = {}) {
    const cad = o.cad ?? 0.95, seed = o.seed ?? 1, ph = t * cad + (o.ph0 ?? 0), st = o.step ?? 230, stance = 0.6, lim = o.limp ?? 0;
    const foot = (q, near) => { q = ((q % 1) + 1) % 1;
        if (q < stance) { const u = q / stance; return [lerp(st / 2, -st / 2, u), 0, u > 0.75 ? (u - 0.75) * 4 * 0.5 : 0]; }
        const u = (q - stance) / (1 - stance), e = easeInOut(u, 2); return [lerp(-st / 2, st / 2, e) + 20, -Math.sin(u * Math.PI) * (55 - (near ? lim * 30 : 0)), Math.max(0, 0.5 - u)]; };
    const fN = foot(ph, true), fF = foot(ph + 0.5, false);
    const bob = Math.cos(ph * TAU * 2) * 10 - 6 + (lim ? Math.max(0, Math.sin(ph * TAU)) * lim * 18 : 0);
    const armSw = 0.75 * (o.armK ?? 1), aN = Math.sin(ph * TAU + Math.PI) * armSw, aF = Math.sin(ph * TAU) * armSw;
    const handPos = (a, out) => [Math.sin(a) * 120 + out, 300 * Math.cos(a * 0.6) - Math.abs(a) * 20];
    return Object.assign({ dir: o.dir ?? 1, footN: fN.slice(0, 2), footF: fF.slice(0, 2), heelN: fN[2], heelF: fF[2], hy: bob + (o.hy ?? 0), hx: 0,
        lean: 0.05 + (o.lean ?? 0), handN: o.handN || handPos(aN, 10), handF: o.handF || handPos(aF, -10), skirtV: Math.sin(ph * TAU * 2) * 0.5, ex: o.ex || {}, turn: o.turn ?? 0.35, tilt: 0 }, o.over || {});
}
function ttWalkDist(t, o = {}) { const cad = o.cad ?? 0.95, st = o.step ?? 230; return t * cad * st / 0.6; }
function ttIdlePose(t, o = {}) {
    const seed = o.seed ?? 1, w = fbm(t * 0.4, seed);
    return Object.assign({ dir: o.dir ?? 1, footN: [70 + w * 10, 0], footF: [-60, 0], hy: Math.sin(t * 1.6 + seed) * 3, hx: w * 14, lean: 0.03 + w * 0.02, handN: o.handN, handF: o.handF,
        ex: o.ex || {}, turn: o.turn ?? 0.35, tremor: o.tremor ?? 0, weight: o.weight ?? 0, tilt: fbm(t * 0.5, seed + 4) * 0.05 }, o.over || {});
}

// ---------------------------------------------------------------- the patient in bed (side view, head to the left)
// A profile head (right-facing in local space, then turned so the face points at the ceiling). risus pulls the lip
// corner back and bares a line of teeth; lock clamps the jaw. Lit by a warm key from the candle, a cool moon rim on top.
function ttProfileHead(ctx, s, P, e, Lt) {
    e = Object.assign({}, TT_EX0, e);
    const S = ttSkinMod(P.skin, e), rs = clamp(e.risus || 0), hairC = P.hairCol || '#3a2216';
    const pts = [[0, -104], [40, -92], [60, -66], [70, -36], [64, -20], [90, 6], [86, 12], [66, 18], [70 - rs * 6, 30], [62 - rs * 10, 36], [68 - rs * 4, 44], [70, 64], [52, 82], [30, 88], [26, 130], [-40, 130], [-48, 90], [-72, 30], [-74, -30], [-52, -82]];
    ctx.save(); ctx.scale(s, s);
    smoothPath(ctx, pts, true, 0.7); ctx.fillStyle = lg(ctx, -70, 0, 90, 0, [[0, shade(S.base, 0.55)], [0.6, shade(S.base, 0.12)], [1, S.base]]); ctx.fill();
    ctx.strokeStyle = 'rgba(26,14,8,0.75)'; ctx.lineWidth = 3; ctx.stroke();
    // hair: the back and crown
    ctx.save(); smoothPath(ctx, pts, true, 0.7); ctx.clip(); ctx.fillStyle = hairC; ctx.beginPath(); ctx.moveTo(-90, 120); ctx.lineTo(-90, -120); ctx.lineTo(40, -120); ctx.quadraticCurveTo(30, -70, -6, -64); ctx.quadraticCurveTo(-20, -10, -8, 40); ctx.quadraticCurveTo(-40, 80, -44, 120); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = col(tint(hairC, 0.3), 0.4); ctx.lineWidth = 2; for (let k = 0; k < 9; k++) { ctx.beginPath(); ctx.moveTo(30 - k * 12, -100 + k * 4); ctx.quadraticCurveTo(-20 - k * 6, -60 + k * 8, -50 - k * 3, 10 + k * 10); ctx.stroke(); }
    // sweat sheen + masseter knot + the risus fold from the nose to the drawn-back corner
    ctx.fillStyle = 'rgba(255,240,220,0.22)'; ellipse(ctx, 50, -60, 16, 8, -0.5); ctx.fill();
    ctx.fillStyle = col(S.dark, 0.16); ellipse(ctx, 14, 40, 18, 22); ctx.fill();
    ctx.strokeStyle = col(S.dark, 0.6); ctx.lineWidth = 2.4; ctx.beginPath(); ctx.moveTo(66, 14); ctx.quadraticCurveTo(48 - rs * 4, 26, 46 - rs * 6, 42); ctx.stroke();
    ctx.restore();
    // ear, eye (open, staring), brow, teeth line
    ctx.fillStyle = shade(S.base, 0.3); ellipse(ctx, -14, 6, 14, 20); ctx.fill(); ctx.strokeStyle = col(S.dark, 0.6); ctx.lineWidth = 2; ctx.stroke();
    ctx.fillStyle = '#f4ece0'; ctx.beginPath(); ctx.moveTo(38, -34); ctx.quadraticCurveTo(50, -44, 60, -34); ctx.quadraticCurveTo(50, -28, 38, -34); ctx.fill(); ctx.fillStyle = P.iris || '#5d7a8e'; ellipse(ctx, 53, -35, 5, 5); ctx.fill(); ctx.fillStyle = '#100808'; ellipse(ctx, 54, -35, 2.4, 2.4); ctx.fill();
    ctx.strokeStyle = shade(hairC, 0.3); ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(34, -48); ctx.quadraticCurveTo(52, -58 - (e.browUp || 0) * 6, 66, -48); ctx.stroke();
    if (rs > 0.05) { ctx.fillStyle = '#f0e8d8'; ctx.beginPath(); ctx.moveTo(52 - rs * 6, 34); ctx.lineTo(66 - rs * 3, 32); ctx.lineTo(66 - rs * 3, 40); ctx.lineTo(52 - rs * 6, 40); ctx.closePath(); ctx.fill(); ctx.strokeStyle = '#3a1a14'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(50 - rs * 6, 37); ctx.lineTo(67, 36); ctx.stroke(); }
    // rim along the face edge (moon from above)
    ctx.save(); ctx.globalCompositeOperation = 'screen'; ctx.beginPath(); ctx.rect(20, -130, 120, 260); ctx.clip(); smoothPath(ctx, pts, true, 0.7); ctx.strokeStyle = col(Lt.rim || '#a9bcff', 0.55); ctx.lineWidth = 8; ctx.stroke(); ctx.restore();
    ctx.restore();
}
// arch 0..1 = opisthotonus: the back bows up off the mattress, the head is driven back into the pillow, the weight
// on the occiput and the heels. Returns the quilt contour.
function ttPatient(ctx, bed, P, arch, ex, Lt, t, o = {}) {
    const s = o.s ?? 1, hx = bed.headX + 20 * s, top = bed.top + 16 * s, len = 700 * s, k = clamp(arch);
    const sp = o.spasm ?? 0, jit = sp ? Math.sin(t * 31) * 2.5 * sp : 0;
    const x0 = hx + 110 * s;
    const pts = []; for (let i = 0; i <= 30; i++) { const u = i / 30, x = x0 + u * len;
        const th = u < 0.45 ? 96 - u * 20 : u < 0.62 ? 78 : u < 0.86 ? 62 - (u - 0.62) * 40 : 54 + (u - 0.86) * 200;   // chest, belly, thighs, shins, feet
        const bow = Math.sin(clamp(u / 0.82) * Math.PI) * 95 * k * s; pts.push([x, top - th * s - bow + Math.sin(i * 1.7) * jit]); }
    // shoulders and neck (nightshirt), the neck extended toward the pillow
    const sh = [x0 + 10 * s, pts[1][1] + 40 * s];
    ctx.fillStyle = lg(ctx, 0, sh[1] - 80 * s, 0, top, [[0, '#d8d0c0'], [1, '#8a8478']]); ctx.beginPath(); ctx.ellipse(sh[0], sh[1], 100 * s, 66 * s, -0.25 * k, 0, TAU); ctx.fill();
    ctx.fillStyle = shade(P.skin.base, 0.35); tube(ctx, sh[0] - 30 * s, sh[1] - 30 * s, hx + 10 * s, top - 60 * s - 30 * k * s, 34 * s, 30 * s); ctx.fill();
    // the head on the pillow, face toward the ceiling, thrown back
    ctx.save(); ctx.translate(hx - 10 * s, top - 74 * s - 30 * k * s); ctx.rotate(-Math.PI / 2 - 0.55 * k + (sp ? Math.sin(t * 29) * 0.012 : 0)); ttProfileHead(ctx, 0.72 * s, P, ex, Lt); ctx.restore();
    // the quilt, with a turned-down hem at the chest
    ttQuilt(ctx, pts, top + 120 * s, t, o);
    ctx.fillStyle = '#ece4d4'; ctx.beginPath(); ctx.moveTo(pts[0][0] - 10, pts[0][1] + 6); pts.slice(0, 4).forEach(q => ctx.lineTo(q[0], q[1] - 6)); ctx.lineTo(pts[3][0], pts[3][1] + 26); ctx.lineTo(pts[0][0] - 8, pts[0][1] + 36); ctx.closePath(); ctx.fill();
    // the near arm along the body on the quilt: rigid, a clenched fist
    const ax = pts[2][0], ay = pts[2][1] + 18 * s, hx2 = pts[9][0], hy2 = pts[9][1] + 22 * s;
    ctx.fillStyle = ttLimbG(ctx, ax, ay, hx2, hy2, 26 * s, '#d8d0c0', 0, -0.6); tube(ctx, ax, ay, hx2, hy2, 25 * s, 19 * s, 4); ctx.fill(); ctx.strokeStyle = TT_INK; ctx.lineWidth = 2; ctx.stroke();
    ttHand(ctx, hx2 + 30 * s, hy2 + 2 * s, 0.38 * s, Math.atan2(hy2 - ay, hx2 - ax) + Math.PI / 2, 1, P.skin, { x: Lt.x, rim: '#fff0c8' }, { arm: false, curl: 1, spread: 0, back: true });
    return pts;
}

// ---------------------------------------------------------------- figF: a figure driven by a pose FUNCTION of time
// Overlapping action without state: the pose is sampled now and a little in the past. The head and eyes lead a turn,
// the torso follows; the hands trail the body (follow-through) and their velocity bends the wrists (drag); the hips'
// sideways motion swings skirts and aprons the other way. o.vx: the figure's own travel speed (px/s) for cloth drag.
function ttPoseAt(poseFn, t) { return Object.assign({}, TT_POSE0, poseFn(t)); }
function figF(ctx, x, y, s, P, poseFn, Lt, t, o = {}) {
    const p0 = ttPoseAt(poseFn, t), pa = ttPoseAt(poseFn, t - 0.05), pb = ttPoseAt(poseFn, t - 0.12), pc = ttPoseAt(poseFn, t - 0.2);
    const p = Object.assign({}, p0), lag = o.lag ?? 0.4;
    for (const k of ['handN', 'handF']) if (p0[k] && pb[k] && pc[k]) {
        p[k] = [lerp(p0[k][0], lerp(pb[k][0], pc[k][0], 0.4), lag), lerp(p0[k][1], lerp(pb[k][1], pc[k][1], 0.4), lag)];
        if (pa[k]) p[k === 'handN' ? 'velN' : 'velF'] = [(p0[k][0] - pa[k][0]) / 0.05, (p0[k][1] - pa[k][1]) / 0.05]; }
    p.headTurn = p0.turn; p.turn = lerp(p0.turn, pb.turn, 0.55);                  // the head leads, the chest follows
    p.lean = lerp(p0.lean, pb.lean, 0.35); p.twist = lerp(p0.twist || 0, pb.twist || 0, 0.3);
    p.tilt = lerp(p0.tilt || 0, pc.tilt || 0, 0.35);                              // the head settles after a move
    const hv = ((p0.hx || 0) - (pa.hx || 0)) / 0.05 + (o.vx || 0);
    p.skirtV = (p0.skirtV || 0) - clamp(hv / 700, -1.2, 1.2);
    if (o.shadow !== false) contactShadow(ctx, x, y + 4, 200 * s, 0.55);
    return ttFigure(ctx, x, y, s, P, p, Lt, t);
}
