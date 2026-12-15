// ============================================================================
// THE STROKE · shared helpers: music clocks (absolute timestamps from beat_map.js), hit envelopes, the arm.
// stArm is Black Death's b1Arm2 (bd2_b1.js, FINAL MASTER): one continuous sleeve, a soft elbow, a wrist flex and an
// optional shoulder cap; only the sleeve colour lookup changed (P.sleeve).
// ============================================================================
'use strict';
// shade/tint as rgba with alpha (k2_base shade() returns an rgba string, which col() cannot re-read)
function shadeA(c, k, a = 1) { return col(mix(c, '#000000', k), a); }
function tintA(c, k, a = 1) { return col(mix(c, '#ffffff', k), a); }
const KICKS = (BM.events.kick || []).map(e => e.t);
const CLAPS = (BM.events.clap || []).map(e => e.t);
const BEATS = (BM.events.beat || []).map(e => e.t);
const LEADS = (BM.events.lead || []).map(e => e.t);
const TOMS = (BM.events.tom || []).map(e => e.t);
const SNARES = (BM.events.snare || []).map(e => e.t);
const PULSES = (BM.events.pulse || []).map(e => e.t);
const STABS = (BM.events.stab || []).map(e => e.t);
// time since the last event of a list at or before t (huge if none)
function since(list, t) { let b = -1e9; for (const x of list) { if (x <= t + 1e-6) b = x; else break; } return t - b; }
function pls(list, t, tau = 0.12) { const d = since(list, t); return d < 0 || d > 6 * tau ? 0 : Math.exp(-d / tau); }
// hit envelope: fast attack, exponential release
function hit(t, t0, atk = 0.04, rel = 0.25) { if (t < t0) return 0; const d = t - t0; return (1 - Math.exp(-d / atk)) * Math.exp(-d / rel); }
// beat time inside a bar: bar b (0-based), beat k (0..3), fraction f
const BT = (b, k = 0) => BM.bars[b] + k * BM.beat;
// subtle camera pulse on kicks (no shake): a 0.6 % zoom kick that decays in 90 ms
function kickZ(t, k = 0.006) { return k * pls(KICKS, t, 0.09); }
// heartbeat (the tuned toms in the music: lub-dub)
function heartP(t, tau = 0.1) { return pls(TOMS, t, tau); }
function stArm(ctx, sx, sy, hx, hy, s, side, P, Lt, o = {}) {
    // V3 arm: ONE continuous cloth silhouette shoulder -> elbow -> cuff (no seam at the elbow), the elbow's outer side
    // rounded and its inner side creased, the sleeve tapering to a cuff that overlaps a short bare wrist, and the hand
    // flexed at the wrist (o.wrist) instead of locked to the forearm. A soft contact shadow falls on the body under it.
    let l1 = (o.l1 ?? 300) * s, l2 = (o.l2 ?? 290) * s; const lx = (Lt.x ?? 0.5), S = P.skin, sl = o.sleeve || (P.sleeve || P.collar || "#5a5a6a"), hs = o.hs ?? 1;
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
    // creases radiating from the inner elbow, and a long fold down the upper arm
    const inn = [ex - ne[0] * outer * wE * 0.8, ey - ne[1] * outer * wE * 0.8];
    ctx.strokeStyle = shadeA(sl, 0.6, 0.45); ctx.lineWidth = 2.6 * s + 0.6; ctx.lineCap = 'round';
    for (const [a, L] of [[-0.5, 34], [0.1, 40], [0.6, 30]]) { const dx = (sx - ex) * 0.5 + (wx - ex) * 0.5, dy = (sy - ey) * 0.5 + (wy - ey) * 0.5, d = Math.hypot(dx, dy) || 1, ca = Math.cos(a), sa = Math.sin(a), vx = (dx * ca - dy * sa) / d, vy = (dx * sa + dy * ca) / d;
        ctx.beginPath(); ctx.moveTo(inn[0], inn[1]); ctx.quadraticCurveTo(inn[0] + vx * L * s * 0.6 + ne[0] * outer * 8 * s, inn[1] + vy * L * s * 0.6 + ne[1] * outer * 8 * s, inn[0] + vx * L * s * 1.2 + ne[0] * outer * 18 * s, inn[1] + vy * L * s * 1.2 + ne[1] * outer * 18 * s); ctx.stroke(); }
    ctx.strokeStyle = shadeA(sl, 0.5, 0.25); ctx.lineWidth = 2.2 * s + 0.5; ctx.beginPath(); ctx.moveTo(sx + n1[0] * wS * 0.3, sy + n1[1] * wS * 0.3); ctx.quadraticCurveTo(lerp(sx, ex, 0.5) + n1[0] * wS * 0.45, lerp(sy, ey, 0.5) + n1[1] * wS * 0.45, ex + n1[0] * wE * 0.4, ey + n1[1] * wE * 0.4); ctx.stroke();
    // rim light along the lit edge
    ctx.strokeStyle = col(Lt.rim || '#ffe0c0', 0.35 * (Lt.rimK ?? 0.6)); ctx.lineWidth = 5 * s; const rs = lx > 0 ? 1 : -1; ctx.beginPath(); ctx.moveTo(sx + n1[0] * rs * wS * 0.92, sy + n1[1] * rs * wS * 0.92); ctx.lineTo(ex + ne[0] * rs * wE * 0.98, ey + ne[1] * rs * wE * 0.98); ctx.lineTo(wx + n2[0] * rs * Math.max(wW, wE * 0.8) * 0.95, wy + n2[1] * rs * Math.max(wW, wE * 0.8) * 0.95); ctx.stroke();
    ctx.restore();
    // FINAL: optional shoulder cap (o.cap = the inward direction, +1 / -1), painted AFTER the sleeve: a soft deltoid in
    // the sleeve colour over the arm root and the body's shoulder line, hiding the root seam so bust and arm are one body
    if (o.cap === undefined) o.cap = -side;   // THE STROKE: always cap the shoulder (inward = -side)
    if (o.cap) { const aU = Math.atan2(ey - sy, ex - sx), cx_ = sx + o.cap * 18 * s, cy_ = sy - 6 * s;
        ctx.save(); ctx.fillStyle = ttLimbG(ctx, sx, sy, ex, ey, 48 * s, sl, k, lx); ctx.beginPath(); ctx.ellipse(cx_, cy_, 50 * s, 44 * s, aU, 0, TAU); ctx.fill();
        ctx.strokeStyle = TT_INK; ctx.lineWidth = 2.4; ctx.beginPath(); ctx.ellipse(cx_, cy_, 50 * s, 44 * s, aU, o.cap > 0 ? Math.PI * 0.55 : -Math.PI * 0.45, o.cap > 0 ? Math.PI * 1.05 : Math.PI * 0.05); ctx.stroke(); ctx.restore(); }
    if (!rolled) { // the cuff band
        ctx.save(); ctx.translate(wx, wy); ctx.rotate(Math.atan2(wy - ey, wx - ex)); ctx.fillStyle = shade(sl, 0.22); ctx.beginPath(); ctx.roundRect(-14 * s, -wW * 1.02, 18 * s, wW * 2.04, 6 * s); ctx.fill(); ctx.strokeStyle = TT_INK; ctx.lineWidth = 2; ctx.stroke(); ctx.restore(); }
    else { ctx.save(); ctx.translate(lerp(ex, wx, 0.05), lerp(ey, wy, 0.05)); ctx.rotate(Math.atan2(wy - ey, wx - ex)); ctx.fillStyle = shade(sl, 0.12); ctx.beginPath(); ctx.ellipse(0, 0, 16 * s, wE * 1.0, 0, 0, TAU); ctx.fill(); ctx.strokeStyle = TT_INK; ctx.lineWidth = 2; ctx.stroke(); ctx.restore(); }
    const flex = (o.wrist ?? 0.12) * side;
    ttHand(ctx, hX, hY, s * hs, Math.atan2(-ux, uy) + flex, side, S, Lt, { curl: o.curl ?? 0.35, spread: o.spread ?? 0.06, back: o.back ?? true, arm: false, wiggle: o.wiggle });
    return { el: [ex, ey], hand: [hX, hY], wrist: [wx, wy] };
}
