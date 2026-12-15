// ============================================================================
// THE STROKE V2 · the body. Replaces V1's column bust (ttBust) and stArm for the leads.
//   * a real torso: neck, trapezius slope, round deltoids, chest, a tapering waist, a knit with a ribbed crew neck,
//     soft fold lines, a form shade and a rim light; it breathes, shrugs per shoulder, leans and turns (twist);
//   * arms as tapered capsules (upper arm, forearm) drawn in THREE passes (ink grown by the line width, fill, detail)
//     so the outline wraps the union: round elbows, no triangles, no seams; an inner-elbow crease; a ribbed cuff;
//   * the Black Death V5 articulated side-view hands (bd5_hands.js b5Hand), flexed at the wrist within anatomical
//     limits, so fingers can wrap a mug (o.grip draws the object between the fingers and the thumb);
//   * the head is the Tetanus/Black Death face rig (ttFace) with bust:false, on its own neck.
// Everything is in the face rig's units (eye line of the head at y = 0, chin about 200) scaled by s.
// The figure is drawn in two passes so tables can sit between them: pass 'body' (torso, neck, head, arms flagged
// behind) and pass 'arms' (the arms in front + hands). stFig(ctx, o) with o.pass undefined draws both.
// ============================================================================
'use strict';
const ST2_INK = '#24160f';
// 2-bone IK with a soft limit (an arm is never locked straight)
function st2Ik(sx, sy, wx, wy, l1, l2, bend) {
    let dx = wx - sx, dy = wy - sy, d = Math.hypot(dx, dy) || 1; const md = (l1 + l2) * 0.985;
    if (d > md) { wx = sx + dx / d * md; wy = sy + dy / d * md; dx = wx - sx; dy = wy - sy; d = md; }
    const mn = Math.abs(l1 - l2) + 20; if (d < mn) { wx = sx + dx / d * mn; wy = sy + dy / d * mn; dx = wx - sx; dy = wy - sy; d = mn; }
    const a = Math.acos(clamp((l1 * l1 + d * d - l2 * l2) / (2 * l1 * d), -1, 1)), ang = Math.atan2(dy, dx) + a * bend;
    return { ex: sx + Math.cos(ang) * l1, ey: sy + Math.sin(ang) * l1, wx, wy };
}
// knit colours per persona
function st2Knit(P) { return P.knit || P.sleeve || P.collar || '#4a6276'; }
// ---------------------------------------------------------------- torso geometry (origin: the sternal notch)
function st2TorsoPts(P, o) {
    const fem = !!P.female, shW = (fem ? 272 : 318) * (P.bodyW || 1), nk = 66 * (P.neck || 1);
    const tw = o.twist || 0, br = (o.breath || 0), shL = o.shrugL || 0, shR = o.shrugR || 0;
    // twist: the side turning away narrows, the near side widens, the centre line slides
    const sx = sd => sd * (sd * tw > 0 ? 1 - 0.3 * Math.abs(tw) : 1 + 0.08 * Math.abs(tw));
    const cx = tw * 40, up = sd => (sd < 0 ? shL : shR) * 46 + br * 6;
    const waist = (fem ? 0.74 : 0.84) * shW, hip = (fem ? 0.86 : 0.86) * shW;
    const side = sd => {
        const k = sx(sd);
        return {
            neck: [cx + sd * nk * (1 - 0.15 * tw * sd), -70 - up(sd) * 0.3],
            trap: [cx + k * (nk + (shW - nk) * 0.55), -36 - up(sd) * 0.8],
            sh: [cx + k * (shW - 44), 6 - up(sd)],                     // the shoulder point (acromion)
            delt: [cx + k * (shW - 6), 96 - up(sd) * 0.7],              // the round of the deltoid
            pit: [cx + k * (shW - 26), 250 - up(sd) * 0.3],             // the armpit
            chest: [cx + k * (shW * 0.9), 400],
            waist: [cx + k * waist, 680],
            hip: [cx + k * hip, 960],
            joint: [cx + k * (shW - 54), 70 - up(sd)],                  // where the arm hangs from
        };
    };
    return { L: side(-1), R: side(1), shW, nk, cx, fem };
}
function st2TorsoPath(ctx, G, bottom = 1500) {
    const { L, R } = G; ctx.beginPath();
    ctx.moveTo(L.neck[0], L.neck[1]);
    ctx.bezierCurveTo(L.neck[0] - 30, L.neck[1] + 30, L.trap[0] + 40, L.trap[1] - 4, L.trap[0], L.trap[1]);
    ctx.quadraticCurveTo(L.sh[0] + 30, L.sh[1] - 10, L.sh[0], L.sh[1]);
    ctx.bezierCurveTo(L.sh[0] - 42, L.sh[1] + 8, L.delt[0] - 8, L.delt[1] - 50, L.delt[0], L.delt[1]);
    ctx.bezierCurveTo(L.delt[0] + 6, L.delt[1] + 70, L.pit[0] - 10, L.pit[1] - 40, L.pit[0], L.pit[1]);
    ctx.bezierCurveTo(L.pit[0] + 8, L.pit[1] + 60, L.chest[0], L.chest[1] - 60, L.chest[0], L.chest[1]);
    ctx.bezierCurveTo(L.chest[0], L.chest[1] + 120, L.waist[0], L.waist[1] - 100, L.waist[0], L.waist[1]);
    ctx.bezierCurveTo(L.waist[0], L.waist[1] + 120, L.hip[0], L.hip[1] - 120, L.hip[0], L.hip[1]);
    ctx.lineTo(L.hip[0], bottom); ctx.lineTo(R.hip[0], bottom); ctx.lineTo(R.hip[0], R.hip[1]);
    ctx.bezierCurveTo(R.hip[0], R.hip[1] - 120, R.waist[0], R.waist[1] + 120, R.waist[0], R.waist[1]);
    ctx.bezierCurveTo(R.waist[0], R.waist[1] - 100, R.chest[0], R.chest[1] + 120, R.chest[0], R.chest[1]);
    ctx.bezierCurveTo(R.chest[0], R.chest[1] - 60, R.pit[0] - 8, R.pit[1] + 60, R.pit[0], R.pit[1]);
    ctx.bezierCurveTo(R.pit[0] + 10, R.pit[1] - 40, R.delt[0] - 6, R.delt[1] + 70, R.delt[0], R.delt[1]);
    ctx.bezierCurveTo(R.delt[0] + 8, R.delt[1] - 50, R.sh[0] + 42, R.sh[1] + 8, R.sh[0], R.sh[1]);
    ctx.quadraticCurveTo(R.sh[0] - 30, R.sh[1] - 10, R.trap[0], R.trap[1]);
    ctx.bezierCurveTo(R.trap[0] - 40, R.trap[1] - 4, R.neck[0] + 30, R.neck[1] + 30, R.neck[0], R.neck[1]);
    ctx.closePath();
}
// the torso: knit body, collar, folds, form shade, rim
function st2Torso(ctx, P, G, Lt, o) {
    const c = st2Knit(P), lx = Lt.x ?? 0.5, { L, R, shW, nk, cx } = G;
    // back of the collar (seen behind the neck)
    ctx.save(); ctx.fillStyle = shadeA(c, 0.45); ctx.beginPath(); ctx.ellipse(cx, -66, nk + 26, 30, 0, Math.PI, TAU); ctx.fill(); ctx.restore();
    // body: ink outline (thick), then the knit
    ctx.save(); ctx.lineJoin = 'round';
    st2TorsoPath(ctx, G); ctx.strokeStyle = ST2_INK; ctx.lineWidth = 5; ctx.stroke();
    ctx.fillStyle = lg(ctx, cx - shW, 0, cx + shW, 0, [[0, ttHex(mix(c, '#000000', 0.42))], [0.5 + lx * 0.28, c], [1, ttHex(mix(c, '#000000', 0.48))]]); ctx.fill();
    ctx.clip();
    // light falls off down the body (a key from above), and a soft side shade on the far side from the key
    ctx.fillStyle = lg(ctx, 0, 200, 0, 1100, [[0, 'rgba(0,0,0,0)'], [1, col(Lt.amb || '#201818', 0.55)]]); ctx.fillRect(cx - shW - 60, -200, 2 * shW + 120, 1800);
    // chest planes: pectoral shadow line (male) or a soft bust shade (female)
    if (!G.fem) { for (const sd of [-1, 1]) { ctx.strokeStyle = shadeA(c, 0.5, 0.35); ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(cx + sd * 40, 330); ctx.quadraticCurveTo(cx + sd * shW * 0.45, 360, cx + sd * shW * 0.78, 300); ctx.stroke(); } }
    else { for (const sd of [-1, 1]) { ctx.fillStyle = rg(ctx, cx + sd * 120, 400, 10, 150, [[0, shadeA(c, 0.4, 0.4)], [1, shadeA(c, 0.4, 0)]]); ctx.fillRect(cx - shW, 200, 2 * shW, 400); ctx.strokeStyle = shadeA(c, 0.55, 0.32); ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(cx + sd * 20, 430); ctx.quadraticCurveTo(cx + sd * 120, 480, cx + sd * 220, 400); ctx.stroke(); } }
    // knit folds hanging from the armpits and pooling at the waist
    const r = rngFrom((P.seed || 1) * 3 + 7); ctx.lineCap = 'round';
    for (let k = 0; k < 7; k++) { const sd = k % 2 ? 1 : -1, x0 = cx + sd * (shW * (0.45 + r() * 0.35)), y0 = 260 + r() * 120;
        ctx.strokeStyle = shadeA(c, 0.55, 0.28); ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(x0, y0); ctx.quadraticCurveTo(x0 - sd * 30, y0 + 160, x0 - sd * (50 + r() * 50), y0 + 330 + r() * 120); ctx.stroke();
        ctx.strokeStyle = tintA(c, 0.25, 0.18); ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(x0 + 8, y0 + 10); ctx.quadraticCurveTo(x0 - sd * 22 + 8, y0 + 160, x0 - sd * (44 + r() * 40) + 8, y0 + 310); ctx.stroke(); }
    // a fine knit texture: horizontal rows, very faint
    ctx.strokeStyle = shadeA(c, 0.3, 0.07); ctx.lineWidth = 2; for (let y = -40; y < 1500; y += 13) { ctx.beginPath(); ctx.moveTo(cx - shW - 40, y); ctx.lineTo(cx + shW + 40, y + 4); ctx.stroke(); }
    // rim light on the shoulder line that faces the key
    const rs = lx > 0 ? R : L; ctx.strokeStyle = col(Lt.rim || '#ffe0c0', 0.3 * (Lt.rimK ?? 0.6)); ctx.lineWidth = 8;
    ctx.beginPath(); ctx.moveTo(rs.neck[0], rs.neck[1] + 10); ctx.quadraticCurveTo(rs.trap[0], rs.trap[1] + 6, rs.sh[0], rs.sh[1] + 6); ctx.quadraticCurveTo(rs.delt[0] - 4 * Math.sign(rs.delt[0] - cx), rs.delt[1] - 30, rs.delt[0] - 6 * Math.sign(rs.delt[0] - cx), rs.delt[1] + 30); ctx.stroke();
    ctx.restore();
}
// the neck (from under the jaw to the collar) and the ribbed crew neck on top of it
function st2Neck(ctx, P, G, hx, hy, s, Lt, e) {
    const S = P.skin, nk = G.nk, lx = Lt.x ?? 0.5, cx = G.cx;
    const top = [hx, hy + 110], w0 = nk * 0.92, w1 = nk + 8;
    ctx.save();
    ctx.fillStyle = lg(ctx, cx - w1, 0, cx + w1, 0, [[0, ttHex(mix(S.base, S.dark, 0.45))], [0.5 + lx * 0.2, S.base], [1, ttHex(mix(S.base, S.dark, 0.5))]]);
    ctx.beginPath(); ctx.moveTo(top[0] - w0, top[1]); ctx.quadraticCurveTo(top[0] - w0 - 4, (top[1] - 60) * 0.5, cx - w1, -50); ctx.lineTo(cx + w1, -50); ctx.quadraticCurveTo(top[0] + w0 + 4, (top[1] - 60) * 0.5, top[0] + w0, top[1]); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = col(S.dark, 0.5); ctx.lineWidth = 3; ctx.stroke();
    // the shadow under the jaw, the cords of the neck, the Adam's apple
    ctx.clip();
    ctx.fillStyle = rg(ctx, top[0], top[1] + 10, 4, 110, [[0, col(S.dark, 0.65)], [1, col(S.dark, 0)]]); ellipse(ctx, top[0], top[1] + 14, 110, 70); ctx.fill();
    const nc = clamp(e.neck || 0) + 0.25;
    for (const sd of [-1, 1]) { ctx.strokeStyle = col(S.dark, 0.25 * nc); ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(top[0] + sd * (w0 - 10), top[1] + 10); ctx.quadraticCurveTo(lerp(top[0], cx, 0.5) + sd * nk * 0.35, (top[1] - 50) / 2, cx + sd * 18, -56); ctx.stroke(); }
    if (!P.female) { const ax = lerp(top[0], cx, 0.45), ay = lerp(top[1], -50, 0.4); ctx.fillStyle = rg(ctx, ax, ay, 2, 20, [[0, col(S.light, 0.3)], [1, col(S.light, 0)]]); ellipse(ctx, ax, ay, 14, 20); ctx.fill(); ctx.strokeStyle = col(S.dark, 0.2); ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(ax, ay + 6, 12, 0.6, 2.5); ctx.stroke(); }
    ctx.restore();
    // ribbed crew neck
    const c = st2Knit(P), y0 = -62;
    ctx.save(); ctx.lineCap = 'round';
    const arc = (w) => { ctx.beginPath(); ctx.moveTo(cx - nk - 22, y0 - 8); ctx.quadraticCurveTo(cx, y0 + 46, cx + nk + 22, y0 - 8); };
    arc(); ctx.strokeStyle = ST2_INK; ctx.lineWidth = 30; ctx.stroke(); arc(); ctx.strokeStyle = ttHex(mix(c, '#000000', 0.18)); ctx.lineWidth = 24; ctx.stroke();
    ctx.strokeStyle = shadeA(c, 0.5, 0.45); ctx.lineWidth = 2;
    for (let k = -9; k <= 9; k++) { const u = (k + 9) / 18, x = lerp(cx - nk - 22, cx + nk + 22, u), y = y0 - 8 + 54 * u * (1 - u) * 2 * 0.98; ctx.beginPath(); ctx.moveTo(x, y - 10); ctx.lineTo(x, y + 10); ctx.stroke(); }
    if (P.necklace) { ctx.strokeStyle = '#c8a050'; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(cx - nk + 4, -64); ctx.quadraticCurveTo(cx, -20, cx + nk - 4, -64); ctx.stroke(); ctx.fillStyle = '#e0c070'; ellipse(ctx, cx, -30, 5, 6); ctx.fill(); }
    ctx.restore();
}
// ---------------------------------------------------------------- the arm
// side: -1 = screen-left arm, +1 = screen-right arm. a = { hand:[x,y] (wrist target, torso units), ang (hand angle,
// rad; default = forearm direction + flex), flex, bend (+1/-1 elbow direction), curl:[4], tcurl, tang, spread, flip,
// hs (hand scale), grip: fn(ctx) drawn between the fingers and the thumb, behind: true (drawn in the body pass),
// tremor: k }
function st2ArmGeom(P, G, side, a) {
    const j = side < 0 ? G.L.joint : G.R.joint, l1 = (a.l1 ?? 318) * (P.armL || 1), l2 = (a.l2 ?? 286) * (P.armL || 1);
    const bend = a.bend ?? -side;
    // V3: an explicit elbow (torso units) overrides the IK (for foreshortened arms: forearm toward the camera)
    const k = a.elbow ? { ex: a.elbow[0], ey: a.elbow[1], wx: a.hand[0], wy: a.hand[1] } : st2Ik(j[0], j[1], a.hand[0], a.hand[1], l1, l2, bend);
    const fa = Math.atan2(k.wy - k.ey, k.wx - k.ex);
    let ang = a.ang ?? (fa + (a.flex || 0) * side);
    // the wrist bends at most ~75 degrees each way from the forearm
    let d = Math.atan2(Math.sin(ang - fa), Math.cos(ang - fa)); d = clamp(d, -1.3, 1.3); ang = fa + d;
    return { sx: j[0], sy: j[1], ex: k.ex, ey: k.ey, wx: k.wx, wy: k.wy, fa, ang };
}
function st2Arm(ctx, P, G, side, a, Lt, t) {
    const g = st2ArmGeom(P, G, side, a), c = a.sleeve || st2Knit(P), S = P.skin, lx = Lt.x ?? 0.5;
    const { sx, sy, ex, ey, wx, wy, fa } = g;
    // the cuff sits a little before the wrist; the forearm swells below the elbow
    const cfx = wx - Math.cos(fa) * 16, cfy = wy - Math.sin(fa) * 16;
    const mx = lerp(ex, wx, 0.3), my = lerp(ey, wy, 0.3);
    const ar = P.female ? 0.86 : 1, caps = [[sx, sy, 52 * ar, ex, ey, 39 * ar], [ex, ey, 40 * ar, mx, my, 42 * ar], [mx, my, 42 * ar, cfx, cfy, 32 * ar]];
    ctx.save(); ctx.lineJoin = 'round';
    // contact shadow on the body under the arm
    ctx.save(); ctx.globalAlpha = 0.18; ctx.fillStyle = '#0a0606'; for (const q of caps) { b5Cap(ctx, q[0] + 12, q[1] + 16, q[2], q[3] + 12, q[4] + 16, q[5]); ctx.fill(); } ctx.restore();
    // pass 1: ink (grown), pass 2: knit fill
    ctx.fillStyle = ST2_INK; for (const q of caps) { b5Cap(ctx, q[0], q[1], q[2], q[3], q[4], q[5], 3); ctx.fill(); }
    // fill: each capsule shaded across its own axis (shadow side away from the key, a lit band, a soft rim)
    const dk = ttHex(mix(c, '#000000', 0.34)), md = c, lt_ = ttHex(mix(c, '#ffffff', 0.05)), rm = ttHex(mix(c, Lt.rim || '#ffe0c0', 0.12 * (Lt.rimK ?? 0.6)));
    for (const q of caps) { const an = Math.atan2(q[4] - q[1], q[3] - q[0]), n = [Math.cos(an + Math.PI / 2), Math.sin(an + Math.PI / 2)], sg = n[0] * lx >= 0 ? 1 : -1, r = Math.max(q[2], q[5]), cxm = (q[0] + q[3]) / 2, cym = (q[1] + q[4]) / 2;
        ctx.fillStyle = lg(ctx, cxm - n[0] * sg * r, cym - n[1] * sg * r, cxm + n[0] * sg * r, cym + n[1] * sg * r, [[0, dk], [0.5, md], [0.85, lt_], [1, rm]]);
        b5Cap(ctx, q[0], q[1], q[2], q[3], q[4], q[5]); ctx.fill(); }
    ctx.save(); ctx.beginPath(); for (const q of caps) { const x0 = q[0], y0 = q[1], r0 = q[2], x1 = q[3], y1 = q[4], r1 = q[5], an = Math.atan2(y1 - y0, x1 - x0), n = [Math.cos(an + Math.PI / 2), Math.sin(an + Math.PI / 2)];
        ctx.moveTo(x0 + n[0] * r0, y0 + n[1] * r0); ctx.lineTo(x1 + n[0] * r1, y1 + n[1] * r1); ctx.arc(x1, y1, r1, an + Math.PI / 2, an - Math.PI / 2, true); ctx.lineTo(x0 - n[0] * r0, y0 - n[1] * r0); ctx.arc(x0, y0, r0, an - Math.PI / 2, an + Math.PI / 2, true); ctx.closePath(); }
    ctx.clip('nonzero');
    ctx.lineCap = 'round';
    // a long soft fold down the upper arm and two on the forearm
    { const q = caps[0], an = Math.atan2(q[4] - q[1], q[3] - q[0]), n = [Math.cos(an + Math.PI / 2), Math.sin(an + Math.PI / 2)];
      ctx.strokeStyle = shadeA(c, 0.45, 0.28); ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(q[0] + n[0] * 14, q[1] + n[1] * 14); ctx.quadraticCurveTo(lerp(q[0], q[3], 0.5) + n[0] * 26, lerp(q[1], q[4], 0.5) + n[1] * 26, lerp(q[0], q[3], 0.9) + n[0] * 10, lerp(q[1], q[4], 0.9) + n[1] * 10); ctx.stroke(); }
    { const q = caps[2], an = Math.atan2(q[4] - q[1], q[3] - q[0]), n = [Math.cos(an + Math.PI / 2), Math.sin(an + Math.PI / 2)];
      ctx.strokeStyle = shadeA(c, 0.45, 0.22); ctx.lineWidth = 3.5; for (const k of [-0.35, 0.3]) { ctx.beginPath(); ctx.moveTo(lerp(q[0], q[3], 0.15) + n[0] * q[2] * k, lerp(q[1], q[4], 0.15) + n[1] * q[2] * k); ctx.quadraticCurveTo(lerp(q[0], q[3], 0.5) + n[0] * q[2] * (k + 0.25), lerp(q[1], q[4], 0.5) + n[1] * q[2] * (k + 0.25), lerp(q[0], q[3], 0.8) + n[0] * q[5] * k, lerp(q[1], q[4], 0.8) + n[1] * q[5] * k); ctx.stroke(); } }
    // elbow crease: folds radiating from the inner side of the bend
    const u1 = Math.atan2(sy - ey, sx - ex), u2 = Math.atan2(wy - ey, wx - ex), mid = Math.atan2(Math.sin(u1) + Math.sin(u2), Math.cos(u1) + Math.cos(u2)), bendAmt = 1 - Math.abs(Math.cos((u1 - u2) / 2));
    const inn = [ex + Math.cos(mid) * 30, ey + Math.sin(mid) * 30];
    ctx.strokeStyle = shadeA(c, 0.6, 0.5 * clamp(0.4 + bendAmt)); ctx.lineWidth = 4;
    for (const dA of [-0.5, 0, 0.5]) { ctx.beginPath(); ctx.moveTo(inn[0], inn[1]); ctx.quadraticCurveTo(inn[0] + Math.cos(mid + dA) * 22, inn[1] + Math.sin(mid + dA) * 22, inn[0] + Math.cos(mid + dA * 1.4) * 44, inn[1] + Math.sin(mid + dA * 1.4) * 44); ctx.stroke(); }
    ctx.restore();
    // the ribbed cuff
    { const c0x = cfx - Math.cos(fa) * 34, c0y = cfy - Math.sin(fa) * 34; ctx.fillStyle = ST2_INK; b5Cap(ctx, c0x, c0y, 34 * ar, cfx, cfy, 33 * ar, 3); ctx.fill(); ctx.fillStyle = ttHex(mix(c, '#000000', 0.15)); b5Cap(ctx, c0x, c0y, 34 * ar, cfx, cfy, 33 * ar); ctx.fill();
        ctx.strokeStyle = shadeA(c, 0.5, 0.5); ctx.lineWidth = 2; const n = [-Math.sin(fa), Math.cos(fa)]; for (let k = -4; k <= 4; k++) { const px = lerp(c0x, cfx, 0.5) + n[0] * k * 8, py = lerp(c0y, cfy, 0.5) + n[1] * k * 8; ctx.beginPath(); ctx.moveTo(px - Math.cos(fa) * 16, py - Math.sin(fa) * 16); ctx.lineTo(px + Math.cos(fa) * 14, py + Math.sin(fa) * 14); ctx.stroke(); } }
    ctx.restore();
    if (a.custom) { // V3: a hand drawn by the shot (st3 hands); a short bare wrist from the cuff to the given heel
        const tr = a.tremor || 0, jx = tr * (Math.sin(t * 41) * 3 + Math.sin(t * 67 + 1) * 2), jy = tr * (Math.sin(t * 53 + 2) * 3 + Math.sin(t * 29) * 1.5);
        if (a.bareWrist !== false) { const S = P.skin; ctx.save(); ctx.fillStyle = ST2_INK; b5Cap(ctx, g.wx - Math.cos(g.fa) * 30, g.wy - Math.sin(g.fa) * 30, 27, g.wx + jx, g.wy + jy, 26, 2.6); ctx.fill();
            ctx.fillStyle = lg(ctx, g.wx, g.wy - 30, g.wx, g.wy + 30, [[0, S.light], [0.6, S.base], [1, ttHex(mix(S.base, S.dark, 0.35))]]); b5Cap(ctx, g.wx - Math.cos(g.fa) * 30, g.wy - Math.sin(g.fa) * 30, 27, g.wx + jx, g.wy + jy, 26); ctx.fill(); ctx.restore(); }
        a.custom(ctx, g, jx, jy);
    } else st2HandAt(ctx, P, g, a, Lt, t);
    return g;
}
// the hand at the wrist: a short bare wrist, then b5Hand; a.grip draws an object between the fingers and the thumb
function st2HandAt(ctx, P, g, a, Lt, t) {
    const S = P.skin, hs = (a.hs ?? 1.0), tr = a.tremor || 0;
    const jx = tr * (Math.sin(t * 41) * 3 + Math.sin(t * 67 + 1) * 2), jy = tr * (Math.sin(t * 53 + 2) * 3 + Math.sin(t * 29) * 1.5), ja = tr * 0.03 * Math.sin(t * 37);
    const ang = g.ang + ja, flip = a.flip ?? (Math.cos(ang) < 0);
    // bare wrist from inside the cuff to the heel of the hand
    const wx = g.wx + jx, wy = g.wy + jy;
    ctx.save(); ctx.fillStyle = ST2_INK; b5Cap(ctx, g.wx - Math.cos(g.fa) * 30, g.wy - Math.sin(g.fa) * 30, 30, wx + Math.cos(ang) * 10, wy + Math.sin(ang) * 10, 29, 2.6); ctx.fill();
    ctx.fillStyle = lg(ctx, wx, wy - 30, wx, wy + 30, [[0, S.light], [0.6, S.base], [1, ttHex(mix(S.base, S.dark, 0.35))]]); b5Cap(ctx, g.wx - Math.cos(g.fa) * 30, g.wy - Math.sin(g.fa) * 30, 30, wx + Math.cos(ang) * 10, wy + Math.sin(ang) * 10, 29); ctx.fill(); ctx.restore();
    const H = { x: wx, y: wy, ang, s: hs, flip, skin: S, curl: a.curl || [0.25, 0.3, 0.32, 0.35], tcurl: a.tcurl ?? 0.2, tang: a.tang ?? 0.55, spread: a.spread ?? 0.04, fa: a.fa || 0, nails: a.nails, thumbZ: a.thumbZ };
    if (a.grip) { b5Hand(ctx, Object.assign({}, H, { only: 'body' })); a.grip(ctx, H); b5Hand(ctx, Object.assign({}, H, { only: 'thumb' })); if (a.over) a.over(ctx, H); }
    else b5Hand(ctx, H);
    // soft wrist/hand lighting
    return H;
}
// the deltoid cap over the arm root (torso gradient, ink only on the outer arc), so the arm grows out of the body
function st2Delt(ctx, P, G, side, g, Lt) {
    // the arm root is covered by the torso again (clipped to the torso and to a disc round the joint), and the torso's
    // own outline is redrawn there: the arm grows out from under the shoulder, no ball joint, no seam
    const c = st2Knit(P), lx = Lt.x ?? 0.5, { cx, shW } = G;
    ctx.save(); st2TorsoPath(ctx, G); ctx.clip();
    ctx.beginPath(); ctx.arc(g.sx, g.sy, 56, 0, TAU); ctx.clip();
    ctx.fillStyle = lg(ctx, cx - shW, 0, cx + shW, 0, [[0, ttHex(mix(c, '#000000', 0.42))], [0.5 + lx * 0.28, c], [1, ttHex(mix(c, '#000000', 0.48))]]); ctx.fillRect(g.sx - 80, g.sy - 80, 160, 160);
    ctx.fillStyle = lg(ctx, 0, 200, 0, 1100, [[0, 'rgba(0,0,0,0)'], [1, col(Lt.amb || '#201818', 0.55)]]); ctx.fillRect(g.sx - 80, g.sy - 80, 160, 160);
    const rs = lx > 0 ? 1 : -1; if (side === rs) { ctx.strokeStyle = col(Lt.rim || '#ffe0c0', 0.3 * (Lt.rimK ?? 0.6)); ctx.lineWidth = 8; const j = side < 0 ? G.L : G.R; ctx.beginPath(); ctx.moveTo(j.trap[0], j.trap[1] + 6); ctx.quadraticCurveTo(j.sh[0], j.sh[1] + 2, j.delt[0], j.delt[1]); ctx.stroke(); }
    st2TorsoPath(ctx, G); ctx.strokeStyle = ST2_INK; ctx.lineWidth = 10; ctx.stroke();
    // the sleeve seam / a soft fold where the arm leaves the shoulder
    const aU = Math.atan2(g.ey - g.sy, g.ex - g.sx); ctx.strokeStyle = shadeA(c, 0.5, 0.35); ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(g.sx, g.sy, 52, aU - 1.3, aU + 1.3); ctx.stroke();
    ctx.restore();
}
// ---------------------------------------------------------------- the figure
// o = { x, y (sternal notch on screen), s, P, ex (expression), Lt, t, lean (rad), twist (-1..1), breath (auto if
//   undefined), shrugL, shrugR, head: { dx, dy } offset of the head, armL, armR (see st2Arm; null = hanging at the side),
//   pass: 'body' | 'arms' | undefined, faceO (extra ttFace options) }
function stFig(ctx, o) {
    const P = o.P, s = o.s, t = o.t || 0, Lt = o.Lt, ex = Object.assign({}, o.ex || {});
    const sd = (P.seed || 1) * 0.37, bp = 3.4 + (P.seed % 5) * 0.2;
    const breath = o.breath ?? (0.5 + 0.5 * Math.sin(TAU * t / bp + sd)) * (o.breathK ?? 1);
    const sh0 = o.shrugAuto ?? (P.depth ? 1 : 0), G = st2TorsoPts(P, { twist: o.twist || 0, breath, shrugL: (o.shrugL || 0) + sh0 * 0.07 * fbm(t * 0.33, (P.seed || 1) + 11), shrugR: (o.shrugR || 0) + sh0 * 0.07 * fbm(t * 0.29, (P.seed || 1) + 23) });
    const hd = o.head || {}, roll = ex.roll || 0;
    // the head sits over the notch, follows the twist and the roll (a tilted head slides toward the low side)
    const hx = G.cx * 0.6 + (hd.dx || 0) + roll * 70 + (ex.yaw || 0) * 40, hy = -300 + (hd.dy || 0) - breath * 4 + Math.abs(roll) * 10;
    const hang = side => ({ hand: [(side < 0 ? G.L.joint[0] : G.R.joint[0]) + side * 20, 600], ang: Math.PI / 2 + side * 0.08, curl: [0.3, 0.35, 0.4, 0.42], tcurl: 0.25, tang: 0.4, bend: -side });
    const arms = [['L', -1, o.armL === undefined ? hang(-1) : o.armL], ['R', 1, o.armR === undefined ? hang(1) : o.armR]];
    ctx.save(); ctx.translate(o.x, o.y); ctx.rotate(o.lean || 0); ctx.scale(s, s);
    const res = { G, s, hx, hy };
    if (o.pass !== 'arms') {
        for (const [, side, a] of arms) if (a && a.behind) res['arm' + side] = st2Arm(ctx, P, G, side, a, Lt, t);
        st2Torso(ctx, P, G, Lt, o);
        st2Neck(ctx, P, G, hx, hy, s, Lt, ex);
        ctx.save(); ttFace(ctx, hx, hy, 1, P, ex, Lt, t, Object.assign({ bust: false }, o.faceO || {})); ctx.restore();
        if (o.over) o.over(ctx, res);
    }
    if (o.pass !== 'body' && o.preArms) o.preArms(ctx, res);
    if (o.pass !== 'body') for (const [, side, a] of arms) if (a && !a.behind) { res['arm' + side] = st2Arm(ctx, P, G, side, a, Lt, t); if (!a.noCap) st2Delt(ctx, P, G, side, res['arm' + side], Lt); }
    ctx.restore();
    return res;
}
// torso-space point -> screen (for props placed in a hand)
function st2Pt(o, px, py) { const c = Math.cos(o.lean || 0), s_ = Math.sin(o.lean || 0); return [o.x + (px * c - py * s_) * o.s, o.y + (px * s_ + py * c) * o.s]; }
function st2Inv(o, X, Y) { const c = Math.cos(-(o.lean || 0)), s_ = Math.sin(-(o.lean || 0)), dx = (X - o.x) / o.s, dy = (Y - o.y) / o.s; return [dx * c - dy * s_, dx * s_ + dy * c]; }
