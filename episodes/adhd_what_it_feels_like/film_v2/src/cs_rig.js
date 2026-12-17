// ============================================================================
// COTARD SYNDROME V2 · the arm rig and the acting layer.
//
// Arms (the V1 hands floated: a hand and a short sleeve with no body behind it). Here every arm starts at a shoulder
// joint and is solved with 2-bone IK (core.js ik): shoulder -> elbow -> the sleeve end at the wrist -> the hand. The
// shoulder is either a figure's real joint (csFig o.arms, from csShoulderPt) or a point off the frame edge for a body
// we do not see, so the sleeve always runs to the edge of the picture. `flat` (0..1) scales the elbow's sideways pop
// for an arm that bends in depth (toward or away from the camera). The hand is csHandBack (back or palm side).
//
// Acting (V1 faces held one expression per shot): csActor(keys, o) returns ex(t) from keyed expression tracks with
// per-key easing, plus life: scheduled and hand-placed blinks with a fast close and slower open (no metronome), saccades
// that hold and jump, a breathing cycle with variable length (breathK for the bust, shoulders and nostrils), swallows,
// micro head drift, and hair follow-through computed from the head's own motion (hairLag: the locks trail a turn and
// overshoot when it stops). Everything is a pure function of t (deterministic, frame-independent).
// ============================================================================
'use strict';
// ---------------------------------------------------------------- limbs
// a tapered limb a -> b with radii r0, r1 and a soft muscle bulge on one side (bulge > 0 toward the normal's left)
function csLimbPath(ctx, a, b, r0, r1, bulge = 0, bulge2 = 0, grow = 0) {
    r0 += grow; r1 += grow; const dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy) || 1, ux = dx / L, uy = dy / L, nx = -uy, ny = ux, ang = Math.atan2(dy, dx);
    const m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], rm = (r0 + r1) / 2;
    ctx.beginPath();
    ctx.moveTo(a[0] + nx * r0, a[1] + ny * r0);
    ctx.quadraticCurveTo(m[0] + nx * (rm + bulge), m[1] + ny * (rm + bulge), b[0] + nx * r1, b[1] + ny * r1);
    ctx.arc(b[0], b[1], r1, ang + Math.PI / 2, ang - Math.PI / 2, true);
    ctx.quadraticCurveTo(m[0] - nx * (rm + bulge2), m[1] - ny * (rm + bulge2), a[0] - nx * r0, a[1] - ny * r0);
    ctx.arc(a[0], a[1], r0, ang - Math.PI / 2, ang + Math.PI / 2, true);
    ctx.closePath();
}
const CS_SLEEVE = { knit: { rib: true }, coat: { rib: false, band: true }, cardigan: { rib: true }, labcoat: { rib: false, shirt: '#bcd2e6' }, bare: { bare: true } };
// a point of the hand's own frame (csHandBack: translate, rotate, scale(s * mirror, s)) in screen space
function csHandPt(H, px, py) { const m = H.mirror ? -1 : 1, c = Math.cos(H.rot || 0), s_ = Math.sin(H.rot || 0), X = px * H.s * m, Y = py * H.s; return [H.x + c * X - s_ * Y, H.y + s_ * X + c * Y]; }
// A = { sh: [x, y], s (body scale), hand: { x, y, rot, s, ... csHandBack }, outfit, skin, ghost, lx, Lu, Lf, bend (+-1),
//       flat (0..1), rU: [r0, r1], rF: [r0, r1], foreUnder, noHand, handOver (hand drawn after the sleeve), t, sleeveCol }
let CS_ARM_WARN = [];
function csArm(ctx, A) {
    const s = A.s || 1, g = clamp(A.ghost || 0), O = CS_OUTFIT[A.outfit || 'knit'] || CS_OUTFIT.knit, SL = CS_SLEEVE[A.outfit || 'knit'] || {};
    const H = Object.assign({ skin: A.skin, ghost: g, lx: A.lx, armLen: 205, s: s * 0.95, t: A.t }, A.hand || {});
    const cuffY = A.cuffY ?? 196;                                   // where the sleeve ends on the hand's forearm axis (hand units)
    let Lu0 = (A.Lu ?? 470) * s, Lf0 = (A.Lf ?? 330) * s;           // shoulder -> elbow, elbow -> sleeve end (the hand adds the rest)
    // the elbow side: a number (+-1), 'out' (away from A.mid, the body's centre line), 'down', 'up', 'left', 'right'
    const pick = (sx, sy, cx, cy, Lu, Lf) => { const a = ik(sx, sy, cx, cy, Lu, Lf, 1), b = ik(sx, sy, cx, cy, Lu, Lf, -1), bd = A.bend ?? 'down';
        if (typeof bd === 'number') return bd > 0 ? a : b;
        const sd = Math.sign(sx - (A.mid ?? sx)) || 1;   // 'out': the elbow hangs low and away from the body (gravity + anatomy)
        const sc = p => bd === 'out' ? sd * (p[0] - sx) + 0.6 * (p[1] - sy) : bd === 'down' ? p[1] : bd === 'up' ? -p[1] : bd === 'left' ? -p[0] : p[0];
        return sc(a) >= sc(b) ? a : b; };
    let C, Lu, Lf, ex, ey;
    const solve = () => { C = csHandPt(H, 12, cuffY); Lu = Lu0; Lf = Lf0; const d = Math.hypot(C[0] - A.sh[0], C[1] - A.sh[1]);
        if (d > (Lu + Lf) * 0.985) { const k = d / ((Lu + Lf) * 0.985); Lu *= k; Lf *= k; if (k > 1.08) CS_ARM_WARN.push([A.t, k]); }
        [ex, ey] = pick(A.sh[0], A.sh[1], C[0], C[1], Lu, Lf); };
    // the hand's rotation: given, or 'auto' (the fingers continue the forearm, plus a wrist bend A.wrist)
    if (H.rot == null || H.rot === 'auto') {
        // solve to the knuckles with the forearm lengthened by the wrist-to-knuckle span; the wrist sits on that line and
        // the hand then bends about the wrist by A.wrist (radians)
        const hw = 124 * H.s; let d = Math.hypot(H.x - A.sh[0], H.y - A.sh[1]); Lu = Lu0; Lf = Lf0 + hw + (cuffY - 124) * H.s * 0;
        if (d > (Lu + Lf) * 0.985) { const k = d / ((Lu + Lf) * 0.985); Lu *= k; Lf *= k; if (k > 1.08) CS_ARM_WARN.push([A.t, k]); }
        [ex, ey] = pick(A.sh[0], A.sh[1], H.x, H.y, Lu, Lf);
        const phi = Math.atan2(H.y - ey, H.x - ex), Wx = H.x - Math.cos(phi) * hw, Wy = H.y - Math.sin(phi) * hw, wb = A.wrist || 0;
        H.rot = phi + Math.PI / 2 + wb; H.x = Wx + Math.cos(phi + wb) * hw; H.y = Wy + Math.sin(phi + wb) * hw;
        C = [Wx - Math.cos(phi) * (cuffY - 124) * H.s, Wy - Math.sin(phi) * (cuffY - 124) * H.s];
    } else solve();
    const W_ = csHandPt(H, 6, 126);
    if (A.elbow) { ex = A.elbow[0]; ey = A.elbow[1]; }   // art-directed elbow (a pose the 2-bone solve cannot express in 2D)
    else if (A.flat != null && A.flat !== 1) {   // the elbow bends in depth: pull it toward the shoulder-wrist line
        const dx = C[0] - A.sh[0], dy = C[1] - A.sh[1], L = Math.hypot(dx, dy) || 1, ux = dx / L, uy = dy / L, pr = (ex - A.sh[0]) * ux + (ey - A.sh[1]) * uy;
        const px = A.sh[0] + ux * pr, py = A.sh[1] + uy * pr; ex = px + (ex - px) * A.flat; ey = py + (ey - py) * A.flat;
    }
    const E = [ex, ey];
    const cc = { c: csGhostCol(A.sleeveCol || O.c, g), hi: csGhostCol(A.sleeveHi || O.hi, g), d: csGhostCol(A.sleeveD || O.d, g) };
    const rU = (A.rU || [62, 50]).map(v => v * s), rF = (A.rF || [50, 41]).map(v => v * s), lxs = Math.sign(A.lx ?? 0.5) || 1;
    const shadeFill = (a, b, r) => { const dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy) || 1, nx = -dy / L, ny = dx / L, m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], side = (nx * lxs >= 0 ? 1 : -1);
        return lgr(ctx, m[0] - nx * r * side, m[1] - ny * r * side, m[0] + nx * r * side, m[1] + ny * r * side, [[0, cc.d], [0.35, csMix(cc.c, cc.d, 0.25)], [0.7, cc.c], [1, cc.hi]]); };
    const part = A.part || 'all', ink = 3 * s;
    const upPath = gr => csLimbPath(ctx, A.sh, E, rU[0], rU[1], 8 * s, 4 * s, gr), forePath = gr => csLimbPath(ctx, E, C, rF[0], rF[1], 6 * s, 3 * s, gr);
    const drawUpper = (inkFirst = true) => {
        if (inkFirst) { ctx.fillStyle = CS_INK; upPath(ink); ctx.fill(); }
        upPath(0); ctx.fillStyle = shadeFill(A.sh, E, rU[0]); ctx.fill();
        ctx.save(); upPath(0); ctx.clip();
        // the shoulder cap catches the light; soft folds gather toward the elbow on the inside of the bend
        const ux = E[0] - A.sh[0], uy = E[1] - A.sh[1], L = Math.hypot(ux, uy) || 1, nx = -uy / L, ny = ux / L;
        ctx.fillStyle = rgr(ctx, A.sh[0] + lxs * rU[0] * 0.3, A.sh[1] - rU[0] * 0.2, 2, rU[0] * 1.3, [[0, csA(cc.hi, 0.45)], [1, csA(cc.hi, 0)]]); ctx.fillRect(A.sh[0] - 300 * s, A.sh[1] - 300 * s, 600 * s, 600 * s);
        if (SL.rib) { ctx.strokeStyle = csA(cc.d, 0.18); ctx.lineWidth = 2 * s; for (let k = -3; k <= 3; k++) { const o = k * rU[0] * 0.26; ctx.beginPath(); ctx.moveTo(A.sh[0] + nx * o, A.sh[1] + ny * o); ctx.lineTo(E[0] + nx * o * 0.8, E[1] + ny * o * 0.8); ctx.stroke(); } }
        ctx.restore();
    };
    const drawFore = (inkFirst = true) => {
        if (inkFirst) { ctx.fillStyle = CS_INK; forePath(ink); ctx.fill(); }
        forePath(0); ctx.fillStyle = shadeFill(E, C, rF[0]); ctx.fill();
        ctx.save(); forePath(0); ctx.clip();
        const ux = C[0] - E[0], uy = C[1] - E[1], L = Math.hypot(ux, uy) || 1, dx = ux / L, dy = uy / L, nx = -dy, ny = dx;
        if (SL.rib) { ctx.strokeStyle = csA(cc.d, 0.18); ctx.lineWidth = 2 * s; for (let k = -3; k <= 3; k++) { const o = k * rF[0] * 0.26; ctx.beginPath(); ctx.moveTo(E[0] + nx * o, E[1] + ny * o); ctx.lineTo(C[0] + nx * o * 0.85, C[1] + ny * o * 0.85); ctx.stroke(); } }
        // the cuff: a ribbed band (knit), a turned band (coat), the shirt cuff peeking out (lab coat)
        const cb = 46 * s, c0 = [C[0] - dx * cb, C[1] - dy * cb];
        ctx.strokeStyle = csA(cc.d, 0.55); ctx.lineWidth = 3.5 * s; ctx.beginPath(); ctx.moveTo(c0[0] + nx * rF[1] * 1.2, c0[1] + ny * rF[1] * 1.2); ctx.quadraticCurveTo(c0[0] + dx * 8 * s, c0[1] + dy * 8 * s, c0[0] - nx * rF[1] * 1.2, c0[1] - ny * rF[1] * 1.2); ctx.stroke();
        if (SL.rib) { ctx.strokeStyle = csA(cc.d, 0.4); ctx.lineWidth = 2.6 * s; for (let k = -5; k <= 5; k++) { const o = k * rF[1] * 0.19; ctx.beginPath(); ctx.moveTo(c0[0] + nx * o, c0[1] + ny * o); ctx.lineTo(C[0] + nx * o + dx * rF[1] * 0.6, C[1] + ny * o + dy * rF[1] * 0.6); ctx.stroke(); } }
        if (SL.band) { const R = rF[0] * 2; ctx.fillStyle = csA(cc.d, 0.3); ctx.beginPath(); ctx.moveTo(c0[0] + nx * R, c0[1] + ny * R); ctx.lineTo(c0[0] - nx * R, c0[1] - ny * R); ctx.lineTo(C[0] - nx * R + dx * R, C[1] - ny * R + dy * R); ctx.lineTo(C[0] + nx * R + dx * R, C[1] + ny * R + dy * R); ctx.fill(); }
        ctx.restore();
        if (SL.shirt) { const sc = csGhostCol(SL.shirt, g); ctx.fillStyle = sc; csLimbPath(ctx, [C[0] - dx * 6 * s, C[1] - dy * 6 * s], [C[0] + dx * 10 * s, C[1] + dy * 10 * s], rF[1] * 0.92, rF[1] * 0.88); ctx.strokeStyle = csA(CS_INK, 0.8); ctx.lineWidth = 3 * s; ctx.stroke(); ctx.fill(); }
        // the sleeve's opening (a dark lip where the wrist goes in)
        ctx.strokeStyle = csA(csMix(cc.d, '#000000', 0.4), 0.7); ctx.lineWidth = 3 * s; ctx.beginPath(); ctx.arc(C[0], C[1], rF[1] * 0.98, Math.atan2(dy, dx) - 1.2, Math.atan2(dy, dx) + 1.2); ctx.stroke();
    };
    const drawElbow = () => {
        // the elbow joint: a cap that closes the bend, folds on the inside of the bend
        const a1 = Math.atan2(A.sh[1] - E[1], A.sh[0] - E[0]), a2 = Math.atan2(C[1] - E[1], C[0] - E[0]); let da = a2 - a1; while (da > Math.PI) da -= TAU; while (da < -Math.PI) da += TAU;
        const bendK = clamp(1 - Math.abs(da) / Math.PI);   // 0 straight .. 1 folded
        if (bendK > 0.12) { const mid = a1 + da / 2; ctx.strokeStyle = csA(cc.d, 0.55 * bendK); ctx.lineWidth = 3 * s; ctx.lineCap = 'round';
            for (let k = 0; k < 3; k++) { const rr = rU[1] * (0.2 + k * 0.28), ax = E[0] + Math.cos(mid) * rr, ay = E[1] + Math.sin(mid) * rr; ctx.beginPath(); ctx.arc(ax, ay, rU[1] * (0.55 + k * 0.2), mid + Math.PI - 0.6 - k * 0.1, mid + Math.PI + 0.6 + k * 0.1); ctx.stroke(); } }
    };
    // part 'upper' (drawn behind the torso edge), 'fore' (forearm + hand, in front), or 'all' (one outline, no seam)
    if (part === 'upper') { drawUpper(); drawElbow(); }
    else if (part === 'fore') { if (!A.noHand && !A.handOver) csHandBack(ctx, H); drawFore(); if (!A.noHand && A.handOver) csHandBack(ctx, H); }
    else {
        if (!A.noHand && !A.handOver) csHandBack(ctx, H);
        ctx.fillStyle = CS_INK; upPath(ink); ctx.fill(); forePath(ink); ctx.fill();
        if (A.foreUnder) { drawFore(false); drawUpper(false); } else { drawUpper(false); drawFore(false); }
        drawElbow();
        if (!A.noHand && A.handOver) csHandBack(ctx, H);
    }
    return { sh: A.sh, elbow: E, cuff: C, wrist: W_, H };
}
// a soft contact shadow (multiply) under fingertips / a plate / a hand on cloth
function csContact(ctx, x, y, rx, ry, a = 0.4, rot = 0, blur = 10) {
    if (a <= 0.003) return; ctx.save(); ctx.globalCompositeOperation = 'multiply'; ctx.filter = `blur(${blur}px)`; ctx.fillStyle = `rgba(60,34,24,${a})`; ellipse(ctx, x, y, rx, ry, rot); ctx.fill(); ctx.restore();
}
// the palm side of the hand (csHandBack o.palm): creases, the thumb pad, finger pads and joint lines
function cshPalmDetail(ctx, P, S, o, backPath) {
    const light = S.light, dark = S.dark, pr = clamp(o.press || 0);
    ctx.save(); backPath(ctx); ctx.clip();
    ctx.fillStyle = rgr(ctx, -26, 84, 4, 62, [[0, csA(light, 0.55)], [1, csA(light, 0)]]); ctx.fillRect(-90, -40, 180, 220);   // thenar pad
    ctx.fillStyle = rgr(ctx, 34, 70, 4, 50, [[0, csA(light, 0.3)], [1, csA(light, 0)]]); ctx.fillRect(-90, -40, 180, 220);     // hypothenar
    ctx.fillStyle = rgr(ctx, 4, 50, 4, 40, [[0, csA(dark, 0.14)], [1, csA(dark, 0)]]); ctx.fillRect(-90, -40, 180, 220);       // the hollow
    ctx.strokeStyle = csA(dark, 0.42); ctx.lineWidth = 2.2;
    ctx.beginPath(); ctx.moveTo(50, 28); ctx.bezierCurveTo(26, 20, 4, 26, -22, 12); ctx.stroke();                                // heart line
    ctx.beginPath(); ctx.moveTo(-44, 30); ctx.bezierCurveTo(-14, 34, 14, 46, 40, 62); ctx.stroke();                             // head line
    ctx.beginPath(); ctx.moveTo(-40, 28); ctx.bezierCurveTo(-8, 52, -6, 92, -12, 126); ctx.stroke();                            // life line
    ctx.lineWidth = 1.3; ctx.strokeStyle = csA(dark, 0.2); ctx.beginPath(); ctx.moveTo(10, 120); ctx.lineTo(16, 60); ctx.stroke();
    ctx.restore();
    for (const p of P) if (p.joints) { const ch = p.ch, w = p.w;
        for (let j = 0; j < 3; j++) { const a = ch[j], b = ch[j + 1], ang = Math.atan2(b[1] - a[1], b[0] - a[0]), nx = -Math.sin(ang), ny = Math.cos(ang), hw_ = w[j] * 0.42;
            ctx.strokeStyle = csA(dark, 0.32); ctx.lineWidth = 1.6; for (const dd of j === 0 ? [3, 8] : [3]) { const cx = a[0] + Math.cos(ang) * dd, cy = a[1] + Math.sin(ang) * dd; ctx.beginPath(); ctx.moveTo(cx - nx * hw_, cy - ny * hw_); ctx.lineTo(cx + nx * hw_, cy + ny * hw_); ctx.stroke(); } }
        // the fingertip pad (wider and paler when pressed against glass)
        const d = ch[2], tp = ch[3], ang = Math.atan2(tp[1] - d[1], tp[0] - d[0]);
        ctx.fillStyle = csA(csMix(light, '#ffffff', pr * 0.5), 0.45 + pr * 0.35); ellipse(ctx, lerp(d[0], tp[0], 0.6), lerp(d[1], tp[1], 0.6), w[3] * (0.36 + pr * 0.12), Math.hypot(tp[0] - d[0], tp[1] - d[1]) * 0.32, ang + Math.PI / 2); ctx.fill(); }
    const tc = P.find(p => p.thumb).ch; ctx.fillStyle = csA(light, 0.45 + pr * 0.3); ellipse(ctx, lerp(tc[2][0], tc[3][0], 0.6), lerp(tc[2][1], tc[3][1], 0.6), 8 + pr * 2, 11, Math.atan2(tc[3][1] - tc[2][1], tc[3][0] - tc[2][0])); ctx.fill();
    if (o.warm) { ctx.globalCompositeOperation = 'screen'; ctx.fillStyle = rgr(ctx, 0, 20, 4, 150, [[0, `rgba(255,180,110,${0.3 * o.warm})`], [1, 'rgba(255,180,110,0)']]); backPath(ctx); ctx.fill(); ctx.globalCompositeOperation = 'source-over'; }
}
// ---------------------------------------------------------------- acting
const CS_EASE = { io: u => easeInOut(u, 2), i: u => easeIn(u, 2), o: u => easeOut(u, 2.4), l: u => clamp(u), s: u => easeOut(u, 4.5), b: u => backOut(u, 1.4), h: u => (u < 1 ? 0 : 1), so: u => smoother(u) };
// keys: [[t, {channel: value, ...}, ease], ...] (the ease of a key shapes the move INTO it); a channel holds its last value
function csTrack(keys, t) {
    const out = {}, chans = new Set(); for (const k of keys) for (const c in k[1]) chans.add(c);
    for (const c of chans) {
        let prev = null, next = null;
        for (const k of keys) { if (!(c in k[1])) continue; if (k[0] <= t) prev = k; else { next = k; break; } }
        if (!prev) out[c] = next[1][c]; else if (!next) out[c] = prev[1][c];
        else { const u = (t - prev[0]) / (next[0] - prev[0]); out[c] = lerp(prev[1][c], next[1][c], (CS_EASE[next[2] || 'io'] || CS_EASE.io)(u)); }
    }
    return out;
}
// sort keyed tracks by time (tracks may be written grouped by channel)
function csKeys(keys) { return keys.slice().sort((a, b) => a[0] - b[0]); }
// a blink: a fast close (38%) and a slower open; list entries [t, duration, amount]
function csBlinkAt(t, list, dur = 0.16) {
    let b = 0;
    for (const e of list) { const tb = Array.isArray(e) ? e[0] : e, d = (Array.isArray(e) ? e[1] : null) || dur, amt = (Array.isArray(e) ? e[2] : null) ?? 1, x = (t - tb) / d;
        if (x > 0 && x < 1) b = Math.max(b, amt * (x < 0.38 ? easeIn(x / 0.38, 1.5) : 1 - easeOut((x - 0.38) / 0.62, 1.7))); }
    return b;
}
// a seeded blink schedule in [t0, t1]: irregular gaps, sometimes a double blink, sometimes a half blink; none inside `hold` windows
function csBlinkPlan(t0, t1, seed, o = {}) {
    const r = rngFrom(seed), out = [], g0 = o.gap ?? 2.6, gv = o.vary ?? 2.2; let t = t0 + (o.first ?? r() * g0);
    while (t < t1) {
        const held = (o.hold || []).some(([a, b]) => t > a - 0.1 && t < b);
        if (!held) { const d = (o.dur ?? 0.16) * (0.85 + r() * 0.35), half = r() < (o.half ?? 0.1); out.push([t, d, half ? 0.55 : 1]); if (r() < (o.double ?? 0.18)) out.push([t + d + 0.07, d * 0.9, 1]); }
        t += g0 + (r() - 0.35) * gv;
    }
    return out;
}
// saccades: the gaze holds, then jumps in ~45 ms with a small overshoot
function csSaccade(t, seed, amp = 0.12, rate = 1.1) {
    const k = Math.floor(t * rate + hash(seed) * 3), u = t * rate + hash(seed) * 3 - k;
    const p = i => [(hash(i * 3.17 + seed) - 0.5) * 2 * amp, (hash(i * 5.71 + seed * 1.3) - 0.5) * amp];
    const a = p(k - 1), b = p(k), jt = 0.06 * rate, x = clamp(u / Math.max(0.01, jt)), m = x < 1 ? easeOut(x, 3) * 1.08 : 1 + 0.08 * Math.exp(-(u - jt) * rate * 30) * 0;
    const e = x < 1 ? easeOut(x, 3) : 1, os = x < 1 ? Math.sin(x * Math.PI) * 0.12 : 0;
    return [lerp(a[0], b[0], e) + (b[0] - a[0]) * os, lerp(a[1], b[1], e) + (b[1] - a[1]) * os];
}
// a breath cycle with a wandering length: 0 = exhaled, 1 = full; rate in breaths per minute
function csBreathK(t, rate = 15, seed = 1) {
    const f = rate / 60, ph = t * f + 0.18 * fbm(t * 0.3, seed);
    const u = ph - Math.floor(ph);   // inhale 40% (eased), exhale 60% (slower, tails off)
    return u < 0.4 ? easeInOut(u / 0.4, 2) : 1 - easeOut((u - 0.4) / 0.6, 1.6);
}
// csActor(keys, o) -> ex(t). o: { blinks: [explicit], plan: {seed, gap, vary, hold, dur}, from, to, gaze: {amp, rate, seed, k(t)},
//   breath: {rate, amp, seed}, drift (rad), swallows: [t], sighs: [t], lag (hair gain), base: {...} }
function csActor(keys, o = {}) {
    keys = keys.slice().sort((a, b) => a[0] - b[0]);
    const blinks = (o.blinks || []).concat(o.plan ? csBlinkPlan(o.from ?? 0, o.to ?? 70, o.plan.seed || 7, o.plan) : []);
    const head = t => { const k = csTrack(keys, t); return [k.yaw || 0, k.roll || 0, k.headDx || 0, k.pitch || 0]; };
    return t => {
        const ex = Object.assign({}, o.base || {}, csTrack(keys, t));
        const b = csBlinkAt(t, blinks, o.dur || 0.16);
        if (b > 0) { ex.blink = Math.max(ex.blink || 0, b); ex.browDown = (ex.browDown || 0) + 0.06 * b; ex.pitch = (ex.pitch || 0) + 0.008 * b; }
        if (o.gaze) { const gk = o.gaze.k ? o.gaze.k(t) : 1, [gx, gy] = csSaccade(t, o.gaze.seed || 3, (o.gaze.amp ?? 0.1) * gk, o.gaze.rate || 1.2); ex.lookX = (ex.lookX || 0) + gx; ex.lookY = (ex.lookY || 0) + gy; }
        const br = o.breath || { rate: 14, amp: 1 }, bk = csBreathK(t, typeof br.rate === 'function' ? br.rate(t) : br.rate, br.seed || 2);
        let sg = 0; for (const ts of o.sighs || []) { const x = (t - ts) / 1.4; if (x > 0 && x < 1) sg = Math.max(sg, x < 0.35 ? easeInOut(x / 0.35, 2) : 1 - easeOut((x - 0.35) / 0.65, 1.5)); }
        const bAmp = typeof br.amp === 'function' ? br.amp(t) : (br.amp ?? 1);
        ex.breathK = clamp(bk * bAmp * (1 - sg) + sg * 1.6, 0, 1.8);
        ex.shoulders = (ex.shoulders || 0) + (bk * 0.05 * bAmp + sg * 0.14);
        ex.flare = (ex.flare || 0) + bk * 0.15 * bAmp + sg * 0.4;
        if (sg > 0) { ex.jaw = Math.max(ex.jaw || 0, 0.12 * sg * (ex.sighOpen ?? 1)); ex.headDy = (ex.headDy || 0) - 4 * sg; }
        for (const ts of o.swallows || []) { const x = (t - ts) / 0.55; if (x > 0 && x < 1) { ex.swallow = x; ex.pitch = (ex.pitch || 0) + 0.035 * Math.sin(x * Math.PI); ex.press = Math.max(ex.press || 0, 0.4 * Math.sin(x * Math.PI)); } }
        const dr = o.drift ?? 0.012; if (dr > 0) { const sd = o.seed || 5; ex.yaw = (ex.yaw || 0) + fbm(t * 0.45, sd) * dr; ex.pitch = (ex.pitch || 0) + fbm(t * 0.38, sd + 4) * dr * 0.7; ex.roll = (ex.roll || 0) + fbm(t * 0.31, sd + 9) * dr * 0.6; }
        // hair follow-through from the head's own motion (stateless: compare the keyed head pose a moment ago)
        const K = o.lag ?? 1; if (K > 0) { const h0 = head(t), h1 = head(t - 0.1), h2 = head(t - 0.32), h3 = head(t - 0.18);
            const lagOf = i => (h1[i] - h0[i]) - 0.35 * (h2[i] - h3[i]);
            ex.hairLag = (ex.hairLag || 0) + K * (-lagOf(0) * 260 + lagOf(1) * 320 + lagOf(2) * 1.4);
            ex.hairLift = (ex.hairLift || 0) + K * Math.max(0, (h0[3] - h1[3])) * -120; }
        return ex;
    };
}
// mix two expressions
function csMixEx(a, b, k) { const o = Object.assign({}, a); for (const c in b) o[c] = lerp(a[c] || 0, b[c], k); for (const c in a) if (!(c in b)) o[c] = lerp(a[c], 0, k); return o; }
// ---------------------------------------------------------------- a hand holding a pen (writing grip, back view)
// the pen runs from just past the index tip, under the index pad and the thumb tip, out through the web toward the
// wrist; the pen is drawn first so the fingers lie over it. H = csHandBack options (x, y, s, rot, mirror, skin, ...).
// returns the pen tip (world).
function csPenHand(ctx, H, o = {}) {
    const g = Object.assign({ grips: [0.42, 0.55, 0.72, 0.86], tcurl: 0.9, tang: 0.28, spread: -0.05 }, H);
    const tip = csHandPt(g, -50, -92), top = csHandPt(g, -100, 160);
    const dx = top[0] - tip[0], dy = top[1] - tip[1], L = Math.hypot(dx, dy), a = Math.atan2(dy, dx), w = 10 * g.s, n = 20 * g.s;
    ctx.save(); ctx.translate(tip[0], tip[1]); ctx.rotate(a); ctx.lineJoin = 'round';
    ctx.fillStyle = CS_INK; ctx.beginPath(); ctx.moveTo(-3 * g.s, 0); ctx.lineTo(n, -w * 0.5 - 2.5); ctx.lineTo(L + 3, -w * 0.5 - 2.5); ctx.arc(L + 3, 0, w * 0.5 + 2.5, -Math.PI / 2, Math.PI / 2); ctx.lineTo(n, w * 0.5 + 2.5); ctx.closePath(); ctx.fill();
    ctx.fillStyle = lgr(ctx, 0, -w * 0.5, 0, w * 0.5, [[0, '#e4e8ee'], [0.5, '#a8b0bc'], [1, '#6a7280']]); ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(n, -w * 0.42); ctx.lineTo(n, w * 0.42); ctx.closePath(); ctx.fill();
    ctx.fillStyle = lgr(ctx, 0, -w * 0.5, 0, w * 0.5, [[0, o.hi || '#5a6a8e'], [0.45, o.col || '#26304a'], [1, '#121826']]); ctx.beginPath(); ctx.rect(n, -w * 0.5, L - n, w); ctx.arc(L, 0, w * 0.5, -Math.PI / 2, Math.PI / 2); ctx.fill();
    ctx.fillStyle = '#c8a050'; ctx.fillRect(n, -w * 0.5, 5 * g.s, w); ctx.fillRect(L - 80 * g.s, -w * 0.5 - 3 * g.s, 60 * g.s, 3 * g.s);
    ctx.restore();
    csHandBack(ctx, g);
    return tip;
}

// ---------------------------------------------------------------- csAlphaGroup: fade a whole figure as ONE layer
// Drawing a figure part by part at globalAlpha < 1 lets every overlap show through (the neck through the chin, the
// back hair through the face). Render fn into a canvas-sized buffer under the current transform, then composite it
// once at alpha a. fn receives the buffer's context. The clip and filter of ctx still apply to the composite.
function csAlphaGroup(ctx, key, a, fn, filter) {
    if (a <= 0.002) return;
    if (a >= 0.999 && !filter) { fn(ctx); return; }
    const cv = ctx.canvas, b = pooled(key, cv.width, cv.height), bx = b.getContext('2d');
    bx.setTransform(ctx.getTransform()); fn(bx);
    ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha *= a; if (filter) ctx.filter = filter;
    ctx.drawImage(b, 0, 0, cv.width, cv.height, 0, 0, cv.width, cv.height); ctx.restore();
}
