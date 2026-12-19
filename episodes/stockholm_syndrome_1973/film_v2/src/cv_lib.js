// ============================================================================
// COVID-19 · shared helpers lifted from the reference films (kept byte-faithful where possible):
//   cvArm      Black Death V3 `b1Arm2` (bd2_b1.js:317): one continuous sleeve shoulder -> elbow -> cuff, IK with a
//              soft bend, elbow creases, rim light, contact shadow, optional shoulder cap; the hand flexes at the wrist
//   hvSince / hvPls / hvForearm   Hantavirus V2 (hv2_hook.js); hvArm / hvShoulder / LT_MORN / LT_DASH / LT_ALARM
//              Hantavirus polish (hv3_story.js) -- copied here so the HV story files (and their shots) are not loaded
// ============================================================================
'use strict';
function hvSince(list, t) { let d = Infinity; for (const x of list) if (x <= t + 1e-6) d = t - x; return d; }
function hvPls(list, t, tau = 0.12) { const d = hvSince(list, t); return d === Infinity ? 0 : Math.exp(-d / tau); }
function hvForearm(ctx, ex, ey, wx, wy, s, S, Lt, ho = {}) {
    const lx = Lt.x ?? 0.5, a = Math.atan2(wy - ey, wx - ex), L_ = Math.hypot(wx - ex, wy - ey), nx = -Math.sin(a), ny = Math.cos(a), w0 = 58 * s, w1 = 34 * s;
    const P = [[ex + nx * w0, ey + ny * w0], [lerp(ex, wx, 0.3) + nx * w0 * 1.08, lerp(ey, wy, 0.3) + ny * w0 * 1.08], [wx + nx * w1, wy + ny * w1], [wx - nx * w1 * 0.9, wy - ny * w1 * 0.9], [lerp(ex, wx, 0.4) - nx * w0 * 0.92, lerp(ey, wy, 0.4) - ny * w0 * 0.92], [ex - nx * w0 * 0.95, ey - ny * w0 * 0.95]];
    smoothPath(ctx, P, true, 0.4); ctx.fillStyle = ttLimbG(ctx, ex, ey, wx, wy, w0, S.base, 0, lx); ctx.fill(); ctx.strokeStyle = col(S.dark, 0.5); ctx.lineWidth = 2.4; ctx.stroke();
    ctx.save(); smoothPath(ctx, P, true, 0.4); ctx.clip();
    ctx.strokeStyle = col(S.light, 0.35); ctx.lineWidth = 10 * s; ctx.beginPath(); ctx.moveTo(lerp(ex, wx, 0.1) + nx * w0 * 0.5, lerp(ey, wy, 0.1) + ny * w0 * 0.5); ctx.quadraticCurveTo(lerp(ex, wx, 0.4) + nx * w0 * 0.75, lerp(ey, wy, 0.4) + ny * w0 * 0.75, wx + nx * w1 * 0.4, wy + ny * w1 * 0.4); ctx.stroke();
    ctx.strokeStyle = col(S.dark, 0.25); ctx.lineWidth = 3 * s; ctx.beginPath(); ctx.moveTo(lerp(ex, wx, 0.15) - nx * w0 * 0.3, lerp(ey, wy, 0.15) - ny * w0 * 0.3); ctx.quadraticCurveTo(lerp(ex, wx, 0.6) - nx * w0 * 0.1, lerp(ey, wy, 0.6) - ny * w0 * 0.1, wx - nx * w1 * 0.2, wy - ny * w1 * 0.2); ctx.stroke();
    ctx.strokeStyle = col('#4a5a8a', 0.18); ctx.lineWidth = 3 * s; ctx.beginPath(); ctx.moveTo(lerp(ex, wx, 0.5) + nx * w0 * 0.2, lerp(ey, wy, 0.5) + ny * w0 * 0.2); ctx.quadraticCurveTo(lerp(ex, wx, 0.75) + nx * w0 * 0.05, lerp(ey, wy, 0.75), wx + nx * w1 * 0.1, wy + ny * w1 * 0.1); ctx.stroke();
    const r = rngFrom(4); for (let k = 0; k < 14; k++) { const u = r(), v = (r() - 0.5) * 1.4; ctx.fillStyle = `rgba(255,246,232,${0.25 + r() * 0.3})`; ellipse(ctx, lerp(ex, wx, u) + nx * w0 * v * (1 - u * 0.4), lerp(ey, wy, u) + ny * w0 * v * (1 - u * 0.4), 2 * s, 3 * s); ctx.fill(); }   // sweat
    ctx.restore();
    ttHand(ctx, wx + Math.cos(a) * 20 * s, wy + Math.sin(a) * 20 * s, (ho.hs ?? 0.9) * s, a + Math.PI / 2, ho.side ?? 1, S, Lt, Object.assign({ arm: false, back: true }, ho));
}
function hvArm(ctx, sx, sy, ex, ey, wx, wy, s, P, Lt, o = {}) {
    const S = P.skin, sc = o.sleeve, lx = Lt.x ?? 0.5, w0 = (o.w ?? 1) * 64 * s, w1 = (o.w ?? 1) * 56 * s;
    const limb = (ax, ay, bx, by, wa, wb, c) => { const a = Math.atan2(by - ay, bx - ax), nx = -Math.sin(a), ny = Math.cos(a);
        ctx.beginPath(); ctx.moveTo(ax + nx * wa, ay + ny * wa); ctx.lineTo(bx + nx * wb, by + ny * wb); ctx.arc(bx, by, wb, a + Math.PI / 2, a - Math.PI / 2, true); ctx.lineTo(ax - nx * wa, ay - ny * wa); ctx.arc(ax, ay, wa, a - Math.PI / 2, a + Math.PI / 2, true); ctx.closePath();
        ctx.fillStyle = lg(ctx, ax + nx * wa, ay + ny * wa, ax - nx * wa, ay - ny * wa, [[0, shade(c, o.soft ? 0.2 : 0.45)], [0.5 + lx * 0.25, c], [1, shade(c, o.soft ? 0.28 : 0.5)]]); ctx.fill(); ctx.strokeStyle = col(shade(c, 0.7), 0.55); ctx.lineWidth = 2.4; ctx.stroke(); };
    // upper arm (sleeve or skin)
    limb(sx, sy, ex, ey, w0, w1, sc ? sc.col : S.base);
    if (sc) { ctx.strokeStyle = col(shade(sc.col, 0.6), 0.35); ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(lerp(sx, ex, 0.4), lerp(sy, ey, 0.4)); ctx.quadraticCurveTo(lerp(sx, ex, 0.7) + 10, lerp(sy, ey, 0.7), ex, ey); ctx.stroke(); }
    // forearm + hand
    hvForearm(ctx, ex, ey, wx, wy, (o.w ?? 1) * s * 0.95, S, Lt, Object.assign({ hs: 0.95 * (o.hs ?? 1) }, o.hand || {}));
    if (sc && (sc.len ?? 0) > 0) { const k = sc.len, cx = lerp(ex, wx, k), cy = lerp(ey, wy, k); limb(ex, ey, cx, cy, w1 * 1.02, w1 * 0.86, sc.col);
        ctx.strokeStyle = col(shade(sc.col, 0.75), 0.7); ctx.lineWidth = 4; const a = Math.atan2(wy - ey, wx - ex), nx = -Math.sin(a), ny = Math.cos(a); ctx.beginPath(); ctx.moveTo(cx + nx * w1 * 0.86, cy + ny * w1 * 0.86); ctx.lineTo(cx - nx * w1 * 0.86, cy - ny * w1 * 0.86); ctx.stroke(); }
}
function hvShoulder(x, y, s, P, side, ex = {}) { const w = (P.female ? 300 : 340); return [x + side * w * s, y + (370 - (ex.shoulders || 0) * 34) * s]; }
const LT_MORN = { x: 0.6, key: '#fff0d8', amb: '#3a3040', rim: '#ffe2b0', rimK: 0.9, k: 1 };
const LT_DASH = { x: 0.2, key: '#b8d8ff', amb: '#0a1020', rim: '#ffd8a0', rimK: 1.1, k: 0.7 };
const LT_ALARM = { x: -0.6, key: '#ffd0c8', amb: '#2a0c10', rim: '#ff5a46', rimK: 1.4, k: 0.85 };
function cvSleeveCol(P) { return P.sleeveCol || P.knit || P.pj || P.parka || P.collar || '#6a5a4a'; }
function cvArm(ctx, sx, sy, hx, hy, s, side, P, Lt, o = {}) {
    // V3 arm: ONE continuous cloth silhouette shoulder -> elbow -> cuff (no seam at the elbow), the elbow's outer side
    // rounded and its inner side creased, the sleeve tapering to a cuff that overlaps a short bare wrist, and the hand
    // flexed at the wrist (o.wrist) instead of locked to the forearm. A soft contact shadow falls on the body under it.
    let l1 = (o.l1 ?? 300) * s, l2 = (o.l2 ?? 290) * s; const lx = (Lt.x ?? 0.5), S = P.skin, sl = o.sleeve || cvSleeveCol(P), hs = o.hs ?? 1;
    const dH = Math.hypot(hx - sx, hy - sy), wristBack = 58 * s * hs;
    const fs = clamp(dH / ((l1 + l2) * 0.86), 0.5, 1); l1 *= fs; l2 *= fs;
    // a real arm is almost never locked straight: keep at least a soft bend at the elbow
    const reach = l1 + l2 + wristBack * 0.6, need = dH * 1.12; if (reach < need) { const g = Math.min(1.25, need / reach); l1 *= g; l2 *= g; }
    let [ex, ey, wx, wy] = ttIk2(sx, sy, hx, hy, l1, l2 + wristBack * 0.6, o.bend ?? 1);
    const fdx = ex - wx, fdy = ey - wy, fL = Math.hypot(fdx, fdy) || 1, ux = fdx / fL, uy = fdy / fL;
    const hX = wx, hY = wy; wx = hX + ux * wristBack; wy = hY + uy * wristBack;
    const k = o.dark ?? 0.08, rolled = !!o.rolled;
    const nrm = (ax, ay, bx, by) => { const L = Math.hypot(bx - ax, by - ay) || 1; return [-(by - ay) / L, (bx - ax) / L]; };
    const n1 = nrm(sx, sy, ex, ey), n2 = nrm(ex, ey, wx, wy); let ne = [n1[0] + n2[0], n1[1] + n2[1]]; const nl = Math.hypot(ne[0], ne[1]) || 1; ne = [ne[0] / nl, ne[1] / nl];
    const turn = (ex - sx) * (wy - ey) - (ey - sy) * (wx - ex), outer = turn > 0 ? -1 : 1;   // which side of the elbow is convex
    const wS = 52 * s, wE = 40 * s, wW = (rolled ? 0 : 33) * s;
    // contact shadow of the arm on the body
    ctx.save(); ctx.globalAlpha = 0.22; ctx.strokeStyle = '#0a0608'; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.lineWidth = 70 * s; ctx.filter = 'none';
    ctx.beginPath(); ctx.moveTo(sx + 14 * s, sy + 18 * s); ctx.lineTo(ex + 14 * s, ey + 18 * s); ctx.lineTo(lerp(ex, wx, 0.9) + 14 * s, lerp(ey, wy, 0.9) + 18 * s); ctx.stroke(); ctx.restore();
    const sleevePath = (eW, endX, endY, endW) => {
        const eo = eW * (1 + 0.16), ei = eW * 0.86;   // convex side a little fuller, inner side pinched
        const A = (n, w) => [n[0] * w, n[1] * w];
        const pS1 = [sx + n1[0] * wS, sy + n1[1] * wS], pS2 = [sx - n1[0] * wS, sy - n1[1] * wS];
        const pE1 = [ex + ne[0] * (outer > 0 ? eo : ei), ey + ne[1] * (outer > 0 ? eo : ei)], pE2 = [ex - ne[0] * (outer < 0 ? eo : ei), ey - ne[1] * (outer < 0 ? eo : ei)];
        const pW1 = [endX + n2[0] * endW, endY + n2[1] * endW], pW2 = [endX - n2[0] * endW, endY - n2[1] * endW];
        ctx.beginPath(); ctx.moveTo(pS1[0], pS1[1]);
        ctx.quadraticCurveTo(lerp(sx, ex, 0.45) + n1[0] * wS * 1.04, lerp(sy, ey, 0.45) + n1[1] * wS * 1.04, pE1[0], pE1[1]);
        ctx.quadraticCurveTo(lerp(ex, endX, 0.4) + n2[0] * lerp(eW, endW, 0.3) * 1.05, lerp(ey, endY, 0.4) + n2[1] * lerp(eW, endW, 0.3) * 1.05, pW1[0], pW1[1]);
        ctx.lineTo(pW2[0], pW2[1]);
        ctx.quadraticCurveTo(lerp(ex, endX, 0.4) - n2[0] * lerp(eW, endW, 0.3) * 1.05, lerp(ey, endY, 0.4) - n2[1] * lerp(eW, endW, 0.3) * 1.05, pE2[0], pE2[1]);
        ctx.quadraticCurveTo(lerp(sx, ex, 0.45) - n1[0] * wS * 1.04, lerp(sy, ey, 0.45) - n1[1] * wS * 1.04, pS2[0], pS2[1]);
        { const L = Math.hypot(ex - sx, ey - sy) || 1, bx = (sx - ex) / L, by = (sy - ey) / L; ctx.quadraticCurveTo(sx + bx * wS * 0.75 - n1[0] * wS * 0.6, sy + by * wS * 0.75 - n1[1] * wS * 0.6, sx + bx * wS * 0.7, sy + by * wS * 0.7); ctx.quadraticCurveTo(sx + bx * wS * 0.75 + n1[0] * wS * 0.6, sy + by * wS * 0.75 + n1[1] * wS * 0.6, pS1[0], pS1[1]); } ctx.closePath();
        return { pE1, pE2 };
    };
    // the bare forearm under a rolled sleeve (drawn first: the sleeve and its rolled cuff overlap its top)
    if (rolled) { ctx.fillStyle = ttLimbG(ctx, ex, ey, wx, wy, 32 * s, S.base, 0.04, lx); tube(ctx, ex, ey, hX + ux * 20 * s, hY + uy * 20 * s, 32 * s, 23 * s, 6 * s, -1); ctx.fill(); ctx.strokeStyle = col(S.dark, 0.5); ctx.lineWidth = 2.2; ctx.stroke();
        ctx.strokeStyle = col(S.dark, 0.16); ctx.lineWidth = 3 * s; ctx.beginPath(); ctx.moveTo(lerp(ex, wx, 0.2), lerp(ey, wy, 0.2)); ctx.quadraticCurveTo(lerp(ex, wx, 0.5) + n2[0] * 8 * s, lerp(ey, wy, 0.5) + n2[1] * 8 * s, lerp(ex, wx, 0.85), lerp(ey, wy, 0.85)); ctx.stroke();
        if (o.flour) { ctx.fillStyle = 'rgba(255,250,236,0.35)'; ellipse(ctx, lerp(ex, wx, 0.6), lerp(ey, wy, 0.6), 22 * s, 12 * s, Math.atan2(wy - ey, wx - ex)); ctx.fill(); } }
    else { // the bare wrist between cuff and palm
        ctx.fillStyle = ttLimbG(ctx, wx, wy, hX, hY, 24 * s, S.base, 0.06, lx); tube(ctx, wx + ux * 10 * s, wy + uy * 10 * s, hX + ux * 14 * s, hY + uy * 14 * s, 25 * s, 27 * s, 0, 1); ctx.fill(); }
    // the sleeve: one path, shaded across, fold lines in the elbow crease, a darker band at the cuff
    ctx.fillStyle = ttLimbG(ctx, sx, sy, ex, ey, 48 * s, sl, k, lx);
    const pts = rolled ? sleevePath(wE * 0.95, lerp(ex, wx, 0.05), lerp(ey, wy, 0.05), wE * 0.92) : sleevePath(wE, wx, wy, wW);
    ctx.fill(); ctx.strokeStyle = TT_INK; ctx.lineWidth = 2.4; ctx.stroke();
    ctx.save(); ctx.clip();
    // forearm-side shading (the forearm turns away from the key a little more than the upper arm)
    { const g = ctx.createLinearGradient(sx, sy, wx, wy); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(0.5, 'rgba(0,0,0,0.05)'); g.addColorStop(1, 'rgba(0,0,0,0.2)'); ctx.fillStyle = g; ctx.fillRect(Math.min(sx, wx) - 200 * s, Math.min(sy, wy) - 200 * s, Math.abs(wx - sx) + 400 * s, Math.abs(wy - sy) + 400 * s); }
    // o.knit: a knitted sleeve (Maya's cardigan): ribs that follow the sleeve through the elbow, and a stitch texture
    if (o.knit) { const ww = Math.max(wW, wE * 0.8); ctx.lineJoin = 'round';
        for (let q = -8; q <= 8; q++) { const f = q / 8.6;
            for (const [cc, a, lw, df] of [[shade(sl, 0.45), 0.28, 3 * s, 0], [tint(sl, 0.3), 0.15, 1.5 * s, 0.05]]) { const g = f + df;
                ctx.strokeStyle = col(cc, a); ctx.lineWidth = lw; ctx.beginPath(); ctx.moveTo(sx + n1[0] * g * wS, sy + n1[1] * g * wS); ctx.lineTo(ex + ne[0] * g * wE, ey + ne[1] * g * wE); ctx.lineTo(wx + n2[0] * g * ww, wy + n2[1] * g * ww); ctx.stroke(); } }
        const r = rngFrom(o.knitSeed || 5); ctx.strokeStyle = col(shade(sl, 0.35), 0.2); ctx.lineWidth = 1.3 * s;
        for (let q = 0; q < 240; q++) { const up = r() < 0.5, u = r(), v = r() * 2 - 1, A0 = up ? [sx, sy] : [ex, ey], B0 = up ? [ex, ey] : [wx, wy], nn = up ? n1 : n2, wd = up ? lerp(wS, wE, u) : lerp(wE, ww, u);
            const x = lerp(A0[0], B0[0], u) + nn[0] * v * wd * 0.95, y = lerp(A0[1], B0[1], u) + nn[1] * v * wd * 0.95, L = Math.hypot(B0[0] - A0[0], B0[1] - A0[1]) || 1, ax_ = (B0[0] - A0[0]) / L, ay_ = (B0[1] - A0[1]) / L, a = 3.6 * s;
            ctx.beginPath(); ctx.moveTo(x - nn[0] * a - ax_ * a, y - nn[1] * a - ay_ * a); ctx.lineTo(x, y); ctx.lineTo(x + nn[0] * a - ax_ * a, y + nn[1] * a - ay_ * a); ctx.stroke(); } }
    // creases radiating from the inner elbow, and a long fold down the upper arm
    const inn = [ex - ne[0] * outer * wE * 0.8, ey - ne[1] * outer * wE * 0.8];
    ctx.strokeStyle = col(shade(sl, 0.6), 0.45); ctx.lineWidth = 2.6 * s + 0.6; ctx.lineCap = 'round';
    for (const [a, L] of [[-0.5, 34], [0.1, 40], [0.6, 30]]) { const dx = (sx - ex) * 0.5 + (wx - ex) * 0.5, dy = (sy - ey) * 0.5 + (wy - ey) * 0.5, d = Math.hypot(dx, dy) || 1, ca = Math.cos(a), sa = Math.sin(a), vx = (dx * ca - dy * sa) / d, vy = (dx * sa + dy * ca) / d;
        ctx.beginPath(); ctx.moveTo(inn[0], inn[1]); ctx.quadraticCurveTo(inn[0] + vx * L * s * 0.6 + ne[0] * outer * 8 * s, inn[1] + vy * L * s * 0.6 + ne[1] * outer * 8 * s, inn[0] + vx * L * s * 1.2 + ne[0] * outer * 18 * s, inn[1] + vy * L * s * 1.2 + ne[1] * outer * 18 * s); ctx.stroke(); }
    ctx.strokeStyle = col(shade(sl, 0.5), 0.25); ctx.lineWidth = 2.2 * s + 0.5; ctx.beginPath(); ctx.moveTo(sx + n1[0] * wS * 0.3, sy + n1[1] * wS * 0.3); ctx.quadraticCurveTo(lerp(sx, ex, 0.5) + n1[0] * wS * 0.45, lerp(sy, ey, 0.5) + n1[1] * wS * 0.45, ex + n1[0] * wE * 0.4, ey + n1[1] * wE * 0.4); ctx.stroke();
    // rim light along the lit edge
    ctx.strokeStyle = col(Lt.rim || '#ffe0c0', 0.35 * (Lt.rimK ?? 0.6)); ctx.lineWidth = 5 * s; const rs = lx > 0 ? 1 : -1; ctx.beginPath(); ctx.moveTo(sx + n1[0] * rs * wS * 0.92, sy + n1[1] * rs * wS * 0.92); ctx.lineTo(ex + ne[0] * rs * wE * 0.98, ey + ne[1] * rs * wE * 0.98); ctx.lineTo(wx + n2[0] * rs * Math.max(wW, wE * 0.8) * 0.95, wy + n2[1] * rs * Math.max(wW, wE * 0.8) * 0.95); ctx.stroke();
    ctx.restore();
    // FINAL: optional shoulder cap (o.cap = the inward direction, +1 / -1), painted AFTER the sleeve: a soft deltoid in
    // the sleeve colour over the arm root and the body's shoulder line, hiding the root seam so bust and arm are one body
    if (o.cap) { const aU = Math.atan2(ey - sy, ex - sx), cx_ = sx + o.cap * 18 * s, cy_ = sy - 6 * s;
        ctx.save(); ctx.fillStyle = ttLimbG(ctx, sx, sy, ex, ey, 48 * s, sl, k, lx); ctx.beginPath(); ctx.ellipse(cx_, cy_, 50 * s, 44 * s, aU, 0, TAU); ctx.fill();
        ctx.strokeStyle = TT_INK; ctx.lineWidth = 2.4; ctx.beginPath(); ctx.ellipse(cx_, cy_, 50 * s, 44 * s, aU, o.cap > 0 ? Math.PI * 0.55 : -Math.PI * 0.45, o.cap > 0 ? Math.PI * 1.05 : Math.PI * 0.05); ctx.stroke(); ctx.restore(); }
    if (!rolled && o.knit) { // a ribbed knit cuff, longer than a shirt cuff
        ctx.save(); ctx.translate(wx, wy); ctx.rotate(Math.atan2(wy - ey, wx - ex)); ctx.beginPath(); ctx.roundRect(-30 * s, -wW * 1.04, 34 * s, wW * 2.08, 8 * s); ctx.fillStyle = shade(sl, 0.16); ctx.fill();
        ctx.save(); ctx.clip(); ctx.strokeStyle = col(shade(sl, 0.5), 0.45); ctx.lineWidth = 2.4 * s; for (let q = -7; q <= 7; q++) { const yy = q / 7.5 * wW; ctx.beginPath(); ctx.moveTo(-32 * s, yy); ctx.lineTo(6 * s, yy); ctx.stroke(); } ctx.restore();
        ctx.strokeStyle = TT_INK; ctx.lineWidth = 2; ctx.beginPath(); ctx.roundRect(-30 * s, -wW * 1.04, 34 * s, wW * 2.08, 8 * s); ctx.stroke(); ctx.restore(); }
    else if (!rolled) { // the cuff band
        ctx.save(); ctx.translate(wx, wy); ctx.rotate(Math.atan2(wy - ey, wx - ex)); ctx.fillStyle = shade(sl, 0.22); ctx.beginPath(); ctx.roundRect(-14 * s, -wW * 1.02, 18 * s, wW * 2.04, 6 * s); ctx.fill(); ctx.strokeStyle = TT_INK; ctx.lineWidth = 2; ctx.stroke(); ctx.restore(); }
    else { ctx.save(); ctx.translate(lerp(ex, wx, 0.05), lerp(ey, wy, 0.05)); ctx.rotate(Math.atan2(wy - ey, wx - ex)); ctx.fillStyle = shade(sl, 0.12); ctx.beginPath(); ctx.ellipse(0, 0, 16 * s, wE * 1.0, 0, 0, TAU); ctx.fill(); ctx.strokeStyle = TT_INK; ctx.lineWidth = 2; ctx.stroke(); ctx.restore(); }
    const flex = (o.wrist ?? 0.12) * side;
    ttHand(ctx, hX, hY, s * hs, Math.atan2(-ux, uy) + flex, side, S, Lt, { curl: o.curl ?? 0.35, spread: o.spread ?? 0.06, back: o.back ?? true, arm: false, wiggle: o.wiggle });
    return { el: [ex, ey], hand: [hX, hY], wrist: [wx, wy] };
}
