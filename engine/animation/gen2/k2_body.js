// ============================================================================
// KURU V2 film · full-body figures (3/4 view) for medium and wide shots.
//
// Reference adult: feet at y=0, hips at -500, shoulders at -820, crown at -1010 (s = 1).
// The head is the same face() as the close-ups (yaw toward the walking direction), so a character keeps
// one identity from wide shot to close-up. Limbs are tapered tubes with muscle bulge, shaded across their
// width and rim-lit; IK places knees and elbows. Walk cycles use planted feet: during stance the foot stays
// fixed on the ground while the body passes over it, the hips bob twice per cycle, the arms counter-swing.
// The kuru gait is wide-based and irregular: uneven steps, a trunk that sways and lurches, arms out for balance.
// ============================================================================
'use strict';
const BODY = { thigh: 240, shin: 226, upper: 162, fore: 150, hipH: 505, shH: 800 };
// two-bone IK: returns the middle joint; bend = +1/-1 chooses the side
function ik2(ax, ay, bx, by, l1, l2, bend) {
    let dx = bx - ax, dy = by - ay, d = Math.hypot(dx, dy); const md = l1 + l2 - 0.5;
    if (d > md) { bx = ax + dx / d * md; by = ay + dy / d * md; dx = bx - ax; dy = by - ay; d = md; }
    const a = Math.acos(clamp((l1 * l1 + d * d - l2 * l2) / (2 * l1 * d), -1, 1)), ang = Math.atan2(dy, dx) + a * bend;
    return [ax + Math.cos(ang) * l1, ay + Math.sin(ang) * l1, bx, by];
}
const POSE0 = { dir: 1, hx: 0, hy: 0, lean: 0.03, bend: 0, tilt: 0, turn: 0.35, footN: [60, 0], footF: [-50, 0], heelN: 0, heelF: 0,
    handN: null, handF: null, skirtV: 0, ex: {}, kneel: 0, sit: 0, carry: null, stick: null, tremor: 0 };
// ---------------------------------------------------------------- the figure
// P: persona from PERS (k2_face.js) + body extras; pose: see POSE0 (positions in figure space, x along dir)
function figure(ctx, x, y, s, P, pose, Lt, t) {
    const p = Object.assign({}, POSE0, pose), d = p.dir, S = P.skin, kid = P.child ? 0.72 : 1, lx = (Lt.x ?? 0.5) * d;
    const tr = p.tremor ? tremor(t, p.tremor, P.seed || 1) : { x: 0, y: 0, r: 0 };
    // the laugh runs through the whole body: the diaphragm heaves the shoulders, bursts fold the trunk forward,
    // the head rocks back; between bursts a gasp lifts the chest. Breathing never stops.
    const X = p.ex || {}, heave = X.shoulders || 0, gasp = Math.max(0, X.breath || 0), sd_ = P.seed || 1;
    const breathe = Math.sin(t * (P.child ? 2.6 : 2.0) + sd_) * 4;
    p.lean += heave * 0.09 * (p.foldK ?? 1) - gasp * 0.04; p.hy += heave * 10 - (X.bob || 0) * 6;
    p.tilt = (p.tilt || 0) - (X.pitch || 0) * 0.12;
    ctx.save(); ctx.translate(x, y); ctx.scale(s * kid * d, s * kid);
    const th = BODY.thigh, sn = BODY.shin;
    // pelvis & chest
    const hipX = p.hx, hipY = -BODY.hipH * (1 - p.kneel * 0.47 - p.sit * 0.62) + p.hy;
    const spineL = BODY.shH - BODY.hipH, lean = p.lean + tr.r * 2;
    const chX = hipX + Math.sin(lean) * spineL * 0.55, chY = hipY - Math.cos(lean) * spineL * 0.55;
    const shX = hipX + Math.sin(lean + p.bend * 0.5) * spineL + tr.x * 0.3, shY = hipY - Math.cos(lean + p.bend * 0.5) * spineL + tr.y * 0.3 - heave * 22 - gasp * 10 - breathe;
    const sw = P.female ? 100 : 116, hw = P.female ? 92 : 80;
    // feet / knees
    const legs = {};
    for (const [k, f, heel, off] of [['N', p.footN, p.heelN, 26], ['F', p.footF, p.heelF, -26]]) {
        let fx = f[0], fy = f[1];
        if (p.kneel) { fx = lerp(fx, k === 'N' ? 120 : -170, p.kneel); fy = lerp(fy, 0, p.kneel); }
        if (p.sit) { fx = lerp(fx, k === 'N' ? 160 : 110, p.sit); fy = lerp(fy, 0, p.sit); }
        const ax = hipX + off * 0.4, ay = hipY + 30, ank = [fx, fy - 40];
        let knee;
        if (p.kneel) { const st_ = ik2(ax, ay, ank[0], ank[1], th, sn, -1), kq = p.kneel;
            if (k === 'F') { knee = [lerp(st_[0], hipX - 10, kq), lerp(st_[1], -22, kq)]; ank[0] = lerp(ank[0], hipX - 225, kq); ank[1] = lerp(ank[1], -26, kq); }
            else { knee = [lerp(st_[0], hipX + 175, kq), lerp(st_[1], -235, kq)]; ank[0] = lerp(ank[0], hipX + 190, kq); ank[1] = lerp(ank[1], -40, kq); } }
        else if (p.sit) { const kn = [hipX + 230, hipY - 60]; knee = [lerp(ik2(ax, ay, ank[0], ank[1], th, sn, -1)[0], kn[0], p.sit), lerp(ik2(ax, ay, ank[0], ank[1], th, sn, -1)[1], kn[1], p.sit)]; }
        else knee = ik2(ax, ay, ank[0], ank[1], th, sn, -1);
        legs[k] = { hip: [ax, ay], knee: [knee[0], knee[1]], ank, heel: heel || 0, flat: p.kneel && k === 'F' ? 1 : 0, back: p.kneel > 0.5 && k === 'F' };
    }
    // arms
    const arms = {};
    for (const [k, hnd, off] of [['N', p.handN, 1], ['F', p.handF, -1]]) {
        const sx = shX + off * 0.18 * sw - 6, sy = shY + 30;
        const h = hnd ? [shX + hnd[0], shY + hnd[1] + heave * 14] : [sx + 18 * off - 10 + fbm(t * 0.7, sd_ + off) * 26 + heave * 20, sy + 320 - heave * 30];
        const e1 = ik2(sx, sy, h[0] + tr.x * 1.5, h[1] + tr.y * 1.5, BODY.upper * 1.05, BODY.fore * 1.05, 1), e2 = ik2(sx, sy, h[0] + tr.x * 1.5, h[1] + tr.y * 1.5, BODY.upper * 1.05, BODY.fore * 1.05, -1);
        const el = (e1[1] + (e1[0] < sx ? 8 : 0)) >= (e2[1] + (e2[0] < sx ? 8 : 0)) ? e1 : e2;
        arms[k] = { sh: [sx, sy], el: [el[0], el[1]], hd: [el[2], el[3]] };
    }
    const far = 0.32;   // far-side limbs are darker
    const limbFill = (k, x0, y0, x1, y1) => lg(ctx, x0 - 40, y0, x0 + 40, y0, [[0, shade(S.base, 0.45 + k)], [0.55 - lx * 0.2, shade(S.base, k)], [1, shade(S.base, 0.5 + k)]]);
    // ---- carry: net bag on the back (strap over the head), behind everything
    if (p.carry === 'bilum') bilum(ctx, shX - 70, shY + 40, 1.0, t, d);
    // ---- far arm
    drawArm(ctx, arms.F, S, far, lx, P, p);
    // ---- far leg
    drawLeg(ctx, legs.F, S, far, lx, P);
    if (P.female && !P.shirt && !P.child) cape(ctx, shX, shY, hipY - 60, sw, lx, t, p);
    // ---- torso
    const torso = () => { smoothPath(ctx, [[shX - 30, shY - 14], [shX + 26, shY - 6], [chX + sw * 0.62, chY - 40], [chX + sw * 0.6, chY + 30], [lerp(chX, hipX, 0.55) + hw * 0.5, lerp(chY, hipY, 0.55)],
        [hipX + hw * 0.6, hipY + 30], [hipX + hw * 0.4, hipY + 96], [hipX - hw * 0.5, hipY + 100], [hipX - hw * 0.72, hipY + 40], [lerp(chX, hipX, 0.6) - hw * 0.5, lerp(chY, hipY, 0.6) - 10],
        [chX - sw * 0.62, chY - 10], [shX - sw * 0.6, shY + 22]], true, 0.85); };
    torso(); ctx.fillStyle = lg(ctx, shX - sw, 0, shX + sw, 0, [[0, shade(S.base, 0.5)], [0.6 - lx * 0.25, S.base], [1, shade(S.base, 0.55)]]); ctx.fill();
    ctx.save(); torso(); ctx.clip();
    ctx.fillStyle = rg(ctx, chX + lx * 30, chY - 40, 5, 160, [[0, col(S.light, 0.3)], [1, col(S.light, 0)]]); ctx.fillRect(chX - 300, chY - 400, 600, 800);
    // form: ribcage edge, waist, the far flank in shadow, navel, pectoral line (men), collarbone
    { const wx = lerp(chX, hipX, 0.55), wy = lerp(chY, hipY, 0.55);
      ctx.fillStyle = rg(ctx, wx - lx * hw * 0.6, wy, 4, hw * 0.9, [[0, col(S.dark, 0.28)], [1, col(S.dark, 0)]]); ctx.fillRect(chX - 300, chY - 400, 600, 900);
      ctx.strokeStyle = col(S.dark, 0.22); ctx.lineWidth = 5; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(chX - sw * 0.3, chY + 40); ctx.quadraticCurveTo(chX, chY + 70, chX + sw * 0.35, chY + 36); ctx.stroke();
      if (!P.female && !P.child) { ctx.beginPath(); ctx.moveTo(chX - sw * 0.45, chY - 20); ctx.quadraticCurveTo(chX - sw * 0.05, chY + 14, chX + sw * 0.05, chY - 30); ctx.stroke(); ctx.beginPath(); ctx.moveTo(chX + sw * 0.1, chY - 26); ctx.quadraticCurveTo(chX + sw * 0.35, chY + 10, chX + sw * 0.55, chY - 24); ctx.stroke(); }
      ctx.fillStyle = col(S.dark, 0.45); ellipse(ctx, lerp(chX, hipX, 0.82) + 10, lerp(chY, hipY, 0.82), 5, 7); ctx.fill();
      ctx.strokeStyle = col(S.light, 0.25); ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(shX - sw * 0.35, shY + 22); ctx.quadraticCurveTo(shX, shY + 30, shX + sw * 0.3, shY + 16); ctx.stroke(); }
    // rim
    ctx.globalCompositeOperation = 'screen'; ctx.beginPath(); ctx.rect(lx > 0 ? chX - 400 : chX, chY - 600, 400, 1200); ctx.clip(); for (const [lw, a_] of [[30, 0.08], [12, 0.14]]) { ctx.lineWidth = lw; ctx.strokeStyle = col(Lt.rim, a_ * (Lt.rimK ?? 0.6)); torso(); ctx.stroke(); }
    ctx.restore();
    // clothing
    if (P.shirt) clothesWest(ctx, P, shX, shY, chX, chY, hipX, hipY, sw, hw, lx);
    else if (!P.female) menBelt(ctx, P, hipX, hipY, hw, p, t, lx, P.child);
    if (P.necklace && !P.shirt) { for (let k = 0; k < 13; k++) { const u = k / 12, a = lerp(-1.0, 1.0, u); ctx.fillStyle = P.necklace === 'shell' ? '#e6dcc6' : (k % 3 ? '#4a2a1a' : '#a83a2a'); ellipse(ctx, shX + 8 + Math.sin(a) * 56, shY + 30 + Math.cos(a) * 36, 6, 7); ctx.fill(); } }
    if (P.female && !P.shirt && !P.child) frontCape(ctx, shX, shY, chX, chY, hipX, hipY, sw, lx, t, p, P.child);
    // ---- near leg
    drawLeg(ctx, legs.N, S, 0, lx, P);
    if (P.female && !P.shirt) { skirt(ctx, P, hipX, hipY, hw, p, t, lx, P.child); if (P.necklace) { for (let k = 0; k < 13; k++) { const u = k / 12, a = lerp(-1.0, 1.0, u); ctx.fillStyle = P.necklace === 'shell' ? '#e6dcc6' : (k % 3 ? '#4a2a1a' : '#a83a2a'); ellipse(ctx, shX + 8 + Math.sin(a) * 56, shY + 30 + Math.cos(a) * 36, 6, 7); ctx.fill(); } } }
    if (P.shirt) shorts(ctx, P, legs, hipX, hipY, hw);
    // ---- neck & head
    const nkX = shX + 6, nkY = shY - 6;
    ctx.fillStyle = shade(S.base, 0.2); tube(ctx, nkX - 4, nkY + 24, nkX + Math.sin(lean + p.tilt) * 40 + 4, nkY - 44, 30 * P.neck, 27 * P.neck); ctx.fill();
    const hX = nkX + Math.sin(lean + p.tilt) * 60 + 8 + tr.x, hY = nkY - 104 + tr.y + (p.headY || 0);
    ctx.save(); ctx.translate(hX, hY); ctx.scale(d, 1);   // the face is drawn un-mirrored, turned by yaw
    face(ctx, 0, 0, 0.31 * (P.child ? 1.3 : 1), P, Object.assign({ yaw: p.turn * d * d, blink: blinkAt(t, P.seed || 3) }, p.ex, { roll: (p.ex.roll || 0) + (p.tilt || 0) * d + tr.r }), Object.assign({}, Lt, { x: (Lt.x ?? 0.5) }), t, { bust: false, small: true });
    ctx.restore();
    if (p.carry === 'bilum') { ctx.strokeStyle = '#8a6a3a'; ctx.lineWidth = 9; ctx.beginPath(); ctx.moveTo(hX - 40, hY - 40); ctx.quadraticCurveTo(hX - 10, hY - 66, hX + 34, hY - 48); ctx.stroke(); }
    // ---- near arm (+ prop)
    drawArm(ctx, arms.N, S, 0, lx, P, p, true);
    if (p.stick) { const h = arms.N.hd; ctx.strokeStyle = '#4a3420'; ctx.lineWidth = 12; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(h[0] + p.stick[0] * 0.2, h[1] - 120); ctx.lineTo(h[0] + p.stick[0], h[1] + p.stick[1]); ctx.stroke(); }
    if (p.hold) p.hold(ctx, arms.N.hd, arms.F.hd);
    ctx.restore();
    return { head: [x + hX * s * kid * d, y + hY * s * kid], hand: [x + arms.N.hd[0] * s * kid * d, y + arms.N.hd[1] * s * kid] };
}
function drawLeg(ctx, L_, S, k, lx, P) {
    const [hx, hy] = L_.hip, [kx, ky] = L_.knee, [ax, ay] = L_.ank;
    const g = lg(ctx, kx - 50, 0, kx + 50, 0, [[0, shade(S.base, 0.5 + k)], [0.55 - lx * 0.2, shade(S.base, k)], [1, shade(S.base, 0.55 + k)]]);
    ctx.fillStyle = g; tube(ctx, hx, hy, kx, ky, 44, 27, 7, 1); ctx.fill();
    tube(ctx, kx, ky, ax, ay, 27, 15, 9, -1); ctx.fill();
    ctx.fillStyle = col(S.light, 0.08 + (k ? 0 : 0.05)); ellipse(ctx, kx + 8, ky, 12, 18); ctx.fill();
    // foot (bare), heel lifts on toe-off
    const fa = L_.back ? 1.45 : -L_.heel * 0.9 * (1 - L_.flat);
    ctx.save(); ctx.translate(ax, ay); ctx.rotate(fa); if (L_.back) ctx.scale(-1, 1);
    ctx.fillStyle = shade(S.base, 0.08 + k); ctx.beginPath(); ctx.moveTo(-18, -10); ctx.quadraticCurveTo(-26, 26, -14, 38); ctx.lineTo(62, 40); ctx.quadraticCurveTo(74, 36, 70, 24); ctx.quadraticCurveTo(34, 6, 12, -12); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = col(S.dark, 0.4); ctx.lineWidth = 2; for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.moveTo(52 + i * 4, 39); ctx.lineTo(54 + i * 4, 32); ctx.stroke(); }
    ctx.restore();
}
function drawArm(ctx, A, S, k, lx, P, p, near) {
    const [sx, sy] = A.sh, [ex, ey] = A.el, [hx, hy] = A.hd;
    ctx.fillStyle = lg(ctx, ex - 40, 0, ex + 40, 0, [[0, shade(S.base, 0.5 + k)], [0.55 - lx * 0.2, shade(S.base, k)], [1, shade(S.base, 0.5 + k)]]);
    // deltoid cap blends into the upper arm (no ball joint), biceps bulge, a slim forearm and wrist
    tube(ctx, sx, sy - 4, ex, ey, 31, 18, 7, 1); ctx.fill();
    tube(ctx, ex, ey, hx, hy, 18, 11, 6, -1); ctx.fill();
    if (P.armband && !P.shirt) { ctx.strokeStyle = '#6a4a22'; ctx.lineWidth = 12; const u = 0.45, bx = lerp(sx, ex, u), by = lerp(sy, ey, u), a = Math.atan2(ey - sy, ex - sx) + Math.PI / 2; ctx.beginPath(); ctx.moveTo(bx - Math.cos(a) * 26, by - Math.sin(a) * 26); ctx.lineTo(bx + Math.cos(a) * 26, by + Math.sin(a) * 26); ctx.stroke(); }
    if (P.shirt) { ctx.fillStyle = shade(P.shirt, 0.1 + k); tube(ctx, sx, sy, lerp(sx, ex, 0.75), lerp(sy, ey, 0.75), 40, 32); ctx.fill(); }
    // the hand: the same articulated hand as the close-ups, scaled down, continuing the forearm
    const a = Math.atan2(hy - ey, hx - ex), hs = 0.34;
    const curl = p.handCurl ?? (near ? 0.4 : 0.5) + 0.08 * Math.sin((p.tremor || 0) * 30);
    hand(ctx, hx + Math.cos(a) * 60 * hs, hy + Math.sin(a) * 60 * hs, hs, a + Math.PI / 2, near ? 1 : -1, { base: k ? '#' + mix(S.base, '#000000', k * 0.6).map(v => v.toString(16).padStart(2, '0')).join('') : S.base, dark: S.dark, light: S.light }, { x: lx, rim: '#fff0c8' }, { arm: false, curl, spread: 0.12, back: true });
}
// fibre (bark-string) skirt: strands hang from the waist cord, swing with the hips
function skirt(ctx, P, hx, hy, hw, p, t, lx, kid) {
    const r = rngFrom(P.seed || 5), top = hy - 10, len = kid ? 260 : 330;
    const sway = (p.skirtV || 0) * 0.25 + Math.sin(t * 1.3 + (P.seed || 0)) * 0.03;
    for (let layer_ = 0; layer_ < 2; layer_++) for (let i = 0; i < 70; i++) {
        const u = i / 69, x0 = hx + lerp(-hw * 0.85, hw * 0.85, u) + (r() - 0.5) * 6, l = len * (0.8 + r() * 0.25) * (layer_ ? 0.92 : 1);
        const a = sway * (1 + r() * 0.5) + (u - 0.5) * 0.18, x1 = x0 + Math.sin(a) * l + (u - 0.5) * 60, y1 = top + Math.cos(a) * l;
        const c = mix(layer_ ? '#6a4a2a' : '#8a6a3c', '#2a1c10', r() * 0.5 + (1 - clamp(0.5 + lx * (u - 0.5) * 2)) * 0.3);
        ctx.strokeStyle = col(c); ctx.lineWidth = 3 + r() * 2.5; ctx.beginPath(); ctx.moveTo(x0, top); ctx.quadraticCurveTo(x0 + (x1 - x0) * 0.2, top + l * 0.5, x1, y1); ctx.stroke();
    }
    ctx.fillStyle = '#3a2614'; ctx.beginPath(); ctx.moveTo(hx - hw * 0.9, top - 12); ctx.quadraticCurveTo(hx, top - 2, hx + hw * 0.9, top - 12); ctx.lineTo(hx + hw * 0.9, top + 8); ctx.quadraticCurveTo(hx, top + 18, hx - hw * 0.9, top + 8); ctx.closePath(); ctx.fill();
}
// men: a broad bark belt, a woven string apron at the front, a bunch of cordyline leaves behind
function menBelt(ctx, P, hx, hy, hw, p, t, lx, kid) {
    const r = rngFrom((P.seed || 3) + 9), top = hy - 18, sway = (p.skirtV || 0) * 0.3 + Math.sin(t * 1.1) * 0.04;
    // leaves behind (drawn over the far leg, under the near one)
    for (let i = 0; i < 9; i++) { const a = -0.25 + i * 0.05 + sway, l = (kid ? 200 : 300) * (0.8 + r() * 0.3); ctx.fillStyle = i % 2 ? '#2c4a22' : '#4a2a26';
        ctx.save(); ctx.translate(hx - hw * 0.7, top + 20); ctx.rotate(a + 0.2); ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(-22, l * 0.5, 0, l); ctx.quadraticCurveTo(22, l * 0.5, 0, 0); ctx.fill(); ctx.restore(); }
    // apron
    for (let i = 0; i < 30; i++) { const u = i / 29, x0 = hx + lerp(-hw * 0.2, hw * 0.75, u), l = (kid ? 170 : 250) * (0.85 + r() * 0.2), a = sway * 0.6;
        ctx.strokeStyle = col(mix('#7a5a34', '#2a1c10', r() * 0.5)); ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(x0, top + 20); ctx.lineTo(x0 + Math.sin(a) * l, top + 20 + l); ctx.stroke(); }
    ctx.fillStyle = lg(ctx, hx - hw, 0, hx + hw, 0, [[0, '#2a1a0c'], [0.6, '#6a4a2a'], [1, '#2a1a0c']]);
    ctx.beginPath(); ctx.moveTo(hx - hw * 0.95, top - 20); ctx.quadraticCurveTo(hx, top - 6, hx + hw * 0.95, top - 20); ctx.lineTo(hx + hw * 0.98, top + 30); ctx.quadraticCurveTo(hx, top + 44, hx - hw * 0.98, top + 30); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = 'rgba(0,0,0,0.35)'; ctx.lineWidth = 2; for (let k = 0; k < 4; k++) { ctx.beginPath(); ctx.moveTo(hx - hw * 0.95, top - 10 + k * 11); ctx.quadraticCurveTo(hx, top + 4 + k * 11, hx + hw * 0.95, top - 10 + k * 11); ctx.stroke(); }
}
// beaten-bark cape worn as a shawl: it lies over both shoulders and falls in soft folds to just below the chest,
// with a frayed hem (the rest of the cape hangs down the back, drawn behind the torso by cape())
function frontCape(ctx, shX, shY, chX, chY, hipX, hipY, sw, lx, t, p, kid) {
    const sway = (p.skirtV || 0) * 0.1 + Math.sin(t * 0.9 + shX) * 0.012, r = rngFrom(17), hemY = chY + (kid ? 30 : 55);
    const L0 = [shX - sw * 0.78, shY + 26], R0 = [shX + sw * 0.62, shY + 18];
    const hem = []; for (let i = 0; i <= 10; i++) { const u = i / 10, x = lerp(chX + sw * 0.66, chX - sw * 0.74, u) + sway * 80, y = hemY - Math.sin(u * Math.PI) * -18 + (i % 2) * 6 + Math.sin(i * 2.3) * 4 - Math.abs(u - 0.45) * 30; hem.push([x, y]); }
    const path = () => { ctx.beginPath(); ctx.moveTo(L0[0], L0[1]); ctx.quadraticCurveTo(shX - 20, shY - 30, R0[0], R0[1]); ctx.quadraticCurveTo(chX + sw * 0.8, chY - 30, hem[0][0], hem[0][1]); hem.forEach(q => ctx.lineTo(q[0], q[1])); ctx.quadraticCurveTo(chX - sw * 0.86, chY - 20, L0[0], L0[1]); ctx.closePath(); };
    path(); ctx.fillStyle = lg(ctx, chX - sw, 0, chX + sw, 0, [[0, '#3c2616'], [0.6 - lx * 0.2, '#957048'], [1, '#4c3220']]); ctx.fill();
    ctx.save(); path(); ctx.clip();
    // folds: soft dark/light bands falling from the shoulders toward the hem
    for (let k = 0; k < 4; k++) { const u = (k + 0.5) / 4, x0 = lerp(L0[0], R0[0], u) + (r() - 0.5) * 10, x1 = lerp(chX - sw * 0.74, chX + sw * 0.66, u) + sway * 80;
        ctx.strokeStyle = k % 2 ? 'rgba(25,12,4,0.16)' : 'rgba(255,225,180,0.07)'; ctx.lineWidth = 22 + r() * 12; ctx.beginPath(); ctx.moveTo(x0, shY - 20); ctx.quadraticCurveTo(lerp(x0, x1, 0.5) + 8, (shY + hemY) / 2, x1, hemY + 20); ctx.stroke(); }
    // beaten-bark texture: fine horizontal fibres
    ctx.strokeStyle = 'rgba(30,15,5,0.16)'; ctx.lineWidth = 1.5; for (let k = 0; k < 22; k++) { const yy = shY - 10 + k * (hemY - shY + 20) / 22; ctx.beginPath(); ctx.moveTo(chX - sw, yy + r() * 4); ctx.quadraticCurveTo(chX, yy + 8 + r() * 6, chX + sw, yy + r() * 4); ctx.stroke(); }
    ctx.fillStyle = rg(ctx, chX + lx * sw * 0.5, shY + 10, 4, sw * 1.1, [[0, 'rgba(255,230,190,0.18)'], [1, 'rgba(255,230,190,0)']]); ctx.fillRect(chX - sw * 2, shY - 100, sw * 4, 400);
    ctx.restore();
    // frayed hem: loose fibres
    ctx.strokeStyle = '#5a3a20'; ctx.lineWidth = 2; for (let i = 0; i < hem.length - 1; i++) for (let k = 0; k < 3; k++) { const u = k / 3, x = lerp(hem[i][0], hem[i + 1][0], u), y = lerp(hem[i][1], hem[i + 1][1], u); ctx.beginPath(); ctx.moveTo(x, y - 2); ctx.lineTo(x + sway * 40 + (r() - 0.5) * 4, y + 8 + r() * 10); ctx.stroke(); }
    ctx.strokeStyle = 'rgba(20,10,4,0.55)'; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(L0[0], L0[1]); ctx.quadraticCurveTo(shX - 20, shY - 30, R0[0], R0[1]); ctx.stroke();
}
// beaten-bark cape hanging down the back
function cape(ctx, shX, shY, hipY, sw, lx, t, p) {
    const sway = (p.skirtV || 0) * 0.2 + Math.sin(t * 0.9) * 0.02;
    ctx.fillStyle = lg(ctx, shX - sw, 0, shX, 0, [[0, '#2e1c0e'], [1, '#6a4a2c']]);
    ctx.beginPath(); ctx.moveTo(shX - sw * 0.3, shY - 4); ctx.quadraticCurveTo(shX - sw * 0.9, shY + 40, shX - sw * 0.95 - sway * 200, hipY + 120); ctx.lineTo(shX - sw * 0.35 - sway * 160, hipY + 130); ctx.quadraticCurveTo(shX - sw * 0.5, shY + 120, shX + 10, shY + 8); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = 'rgba(20,10,4,0.4)'; ctx.lineWidth = 2; for (let k = 0; k < 6; k++) { ctx.beginPath(); ctx.moveTo(shX - sw * (0.3 + k * 0.1), shY + 20); ctx.lineTo(shX - sw * (0.4 + k * 0.1) - sway * 180, hipY + 120); ctx.stroke(); }
}
function clothesWest(ctx, P, shX, shY, chX, chY, hipX, hipY, sw, hw, lx) {
    ctx.fillStyle = lg(ctx, shX - sw, 0, shX + sw, 0, [[0, shade(P.shirt, 0.45)], [0.6 - lx * 0.2, P.shirt], [1, shade(P.shirt, 0.5)]]);
    ctx.beginPath(); ctx.moveTo(shX - sw * 0.62, shY + 6); ctx.quadraticCurveTo(shX, shY - 22, shX + sw * 0.68, shY + 10); ctx.quadraticCurveTo(chX + sw * 0.8, chY + 30, hipX + hw * 0.8, hipY + 40); ctx.lineTo(hipX - hw * 0.85, hipY + 40); ctx.quadraticCurveTo(chX - sw * 0.8, chY, shX - sw * 0.62, shY + 6); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = shade(P.shirt, 0.55); ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(shX + 10, shY); ctx.lineTo(hipX + 14, hipY + 40); ctx.stroke();
    ctx.fillStyle = shade(P.shirt, 0.25); ctx.fillRect(shX + 26, chY - 70, 46, 40);
}
function shorts(ctx, P, legs, hipX, hipY, hw) {
    ctx.fillStyle = '#7a6a48'; ctx.beginPath(); ctx.moveTo(hipX - hw * 0.8, hipY - 20); ctx.lineTo(hipX + hw * 0.75, hipY - 20); ctx.lineTo(hipX + hw * 0.8, hipY + 70); ctx.lineTo(hipX - hw * 0.8, hipY + 70); ctx.closePath(); ctx.fill();
    for (const k of ['F', 'N']) { const L_ = legs[k]; ctx.fillStyle = shade('#8a7a58', k === 'F' ? 0.35 : 0.05); tube(ctx, L_.hip[0], L_.hip[1] - 10, lerp(L_.hip[0], L_.knee[0], 0.6), lerp(L_.hip[1], L_.knee[1], 0.6), 40, 34); ctx.fill(); }
    for (const k of ['F', 'N']) { const L_ = legs[k], [ax, ay] = L_.ank, fa = -L_.heel * 0.9; ctx.save(); ctx.translate(ax, ay); ctx.rotate(fa);
        ctx.fillStyle = '#cfc6ae'; ctx.beginPath(); ctx.roundRect(-20, -70, 40, 62, 6); ctx.fill();
        ctx.fillStyle = k === 'F' ? '#1e140c' : '#3a2616'; ctx.beginPath(); ctx.moveTo(-24, -16); ctx.lineTo(18, -18); ctx.quadraticCurveTo(70, 8, 76, 30); ctx.lineTo(76, 44); ctx.lineTo(-26, 44); ctx.closePath(); ctx.fill(); ctx.restore(); }
}
// net bag (bilum): looped-string mesh, full of sweet potatoes, hung from the head
function bilum(ctx, x, y, s, t, d, o = {}) {
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.rotate(Math.sin(t * 1.7) * 0.03);
    const path = () => { ctx.beginPath(); ctx.moveTo(-60, -20); ctx.quadraticCurveTo(-120, 160, -80, 330); ctx.quadraticCurveTo(0, 380, 80, 330); ctx.quadraticCurveTo(110, 160, 50, -20); ctx.closePath(); };
    path(); ctx.fillStyle = o.full === false ? 'rgba(0,0,0,0)' : '#4a2e1a'; ctx.fill();
    ctx.save(); path(); ctx.clip();
    if (o.full !== false) { ctx.fillStyle = '#8a4a3a'; for (let i = 0; i < 9; i++) { ellipse(ctx, -50 + (i % 3) * 50 + (i > 5 ? 10 : 0), 140 + Math.floor(i / 3) * 70, 40, 28, i); ctx.fill(); } }
    ctx.strokeStyle = o.col || '#b08a52'; ctx.lineWidth = 3;
    for (let k = -12; k <= 12; k++) { ctx.beginPath(); ctx.moveTo(k * 22 - 200, -40); ctx.lineTo(k * 22 + 200, 400); ctx.stroke(); ctx.beginPath(); ctx.moveTo(k * 22 + 200, -40); ctx.lineTo(k * 22 - 200, 400); ctx.stroke(); }
    ctx.strokeStyle = '#8a3a2a'; ctx.lineWidth = 8; [60, 180, 290].forEach(yy => { ctx.beginPath(); ctx.moveTo(-130, yy); ctx.lineTo(130, yy + 10); ctx.stroke(); });
    ctx.restore(); ctx.restore();
}
// ---------------------------------------------------------------- motion: walk cycles
// returns a pose for a walker. o: { cad (cycles/s), step (px), ataxia (0..1), carry, ex, dir }
function walkPose(t, o = {}) {
    const cad = o.cad ?? 0.95, ax = o.ataxia ?? 0, seed = o.seed ?? 1;
    // irregular timing when ataxic: the phase stutters
    const ph = t * cad + ax * 0.12 * fbm(t * 0.9, seed) + (o.ph0 ?? 0);
    const st = o.step ?? 230, stance = 0.6;
    const foot = (q) => { q = ((q % 1) + 1) % 1;
        if (q < stance) { const u = q / stance; return [lerp(st / 2, -st / 2, u), 0, u > 0.75 ? (u - 0.75) * 4 * 0.5 : 0]; }
        const u = (q - stance) / (1 - stance), e = easeInOut(u, 2); return [lerp(-st / 2, st / 2, e) + 20, -Math.sin(u * Math.PI) * (55 + ax * 50 * (0.5 + 0.5 * noise1(Math.floor(t * cad * 2), seed))), Math.max(0, 0.5 - u)]; };
    const fN = foot(ph), fF = foot(ph + 0.5);
    const wide = ax * 40;
    const bob = Math.cos(ph * TAU * 2) * 10 - 6, sway = ax * (0.12 * Math.sin(ph * TAU) + 0.18 * fbm(t * 0.7, seed + 3));
    const armSw = 0.75 * (o.armK ?? 1);
    const aN = Math.sin(ph * TAU + Math.PI) * armSw, aF = Math.sin(ph * TAU) * armSw;
    const handPos = (a, out) => [Math.sin(a) * 120 + out, 300 * Math.cos(a * 0.6) - Math.abs(a) * 20];
    let handN = handPos(aN, 10), handF = handPos(aF, -10);
    if (ax > 0) { handN = [lerp(handN[0], 160, ax), lerp(handN[1], 150, ax)]; handF = [lerp(handF[0], -120, ax), lerp(handF[1], 120, ax)]; }
    if (o.carry === 'bowl') { handN = [120, 130]; handF = [90, 140]; }
    return Object.assign({ dir: o.dir ?? 1, footN: [fN[0] + wide, fN[1]], footF: [fF[0] - wide, fF[1]], heelN: fN[2], heelF: fF[2], hy: bob + (o.hy ?? 0), hx: sway * 60,
        lean: 0.05 + sway * 0.6 + (o.lean ?? 0), handN, handF, skirtV: Math.sin(ph * TAU * 2) * 0.5 + sway, tremor: o.tremor ?? 0, carry: o.carry ?? null, ex: o.ex || {}, turn: o.turn ?? 0.35, tilt: sway * 0.5 },
        o.over || {});
}
// distance walked at time t (so the figure's x can follow its feet: x = x0 + dir * walkDist)
function walkDist(t, o = {}) { const cad = o.cad ?? 0.95, st = o.step ?? 230; return t * cad * st / 0.6 * (1 - (o.ataxia ?? 0) * 0.25); }
// a standing / working idle: weight shift, breathing, small head moves
function idlePose(t, o = {}) {
    const seed = o.seed ?? 1, w = fbm(t * 0.4, seed);
    return Object.assign({ dir: o.dir ?? 1, footN: [70 + w * 10, 0], footF: [-60, 0], hy: Math.sin(t * 1.6 + seed) * 3, hx: w * 14, lean: 0.03 + w * 0.02, handN: o.handN, handF: o.handF,
        ex: o.ex || {}, turn: o.turn ?? 0.35, tremor: o.tremor ?? 0, tilt: fbm(t * 0.5, seed + 4) * 0.05, carry: o.carry }, o.over || {});
}
