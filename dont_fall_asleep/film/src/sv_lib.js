// ============================================================================
// THE SLEEPING VILLAGE · shared shot helpers: lights, beat helpers, arms with sleeves, perspective planes, figures.
// ============================================================================
'use strict';
BM.env = BM.env || {}; BM.envRate = BM.envRate || 100;
const LT_KIT = { x: 0.65, key: '#e6ecf6', amb: '#24262c', rim: '#dfe8ff', rimK: 0.85, k: 0.95 };   // cold window daylight
const LT_DAYX = { x: 0.55, key: '#efe8dc', amb: '#3a3a40', rim: '#f4f0ea', rimK: 0.7, k: 0.95 };   // overcast exterior
const LT_WARD = { x: -0.6, key: '#f0f4ea', amb: '#2a3430', rim: '#e8f4ec', rimK: 0.8, k: 0.95 };   // hospital window
const LT_LAMP = { x: -0.5, key: '#ffd8a0', amb: '#1a1614', rim: '#ffe0b0', rimK: 0.7, k: 1 };
const LT_DUSKX = { x: 0.7, key: '#ffb47a', amb: '#1c1a28', rim: '#ffcf98', rimK: 0.9, k: 0.9 };
const LT_LAB = { x: 0.3, key: '#e8f0ff', amb: '#202830', rim: '#c8e0ff', rimK: 0.8, k: 0.95 };
const svEv = k => (BM.events[k] || []).map(e => e.t);
const SV_ACC = svEv('dombra_accent'), SV_KICK = svEv('kick'), SV_DH = svEv('dauylpaz_high'), SV_DL = svEv('dauylpaz_low'), SV_CHOP = svEv('dombra_chop'), SV_KOB = svEv('kobyz_note'), SV_CLAP = svEv('clap');
function svSince(list, t) { let d = Infinity; for (const x of list) if (x <= t + 1e-6) d = t - x; return d; }
function svPls(list, t, tau = 0.12) { const d = svSince(list, t); return d === Infinity ? 0 : Math.exp(-d / tau); }
function svHit(t, te, tau = 0.12) { const d = t - te; return d < 0 ? 0 : Math.exp(-d / tau); }
// a step that settles: 0 before te, rises over dur with a little overshoot (weight)
function svStep(t, te, dur = 0.12, over = 0.12) { const u = clamp((t - te) / dur); return u <= 0 ? 0 : u >= 1 ? 1 + over * Math.exp(-(t - te - dur) / 0.08) * Math.cos((t - te - dur) * 30) : easeOut(u, 3) * (1 + over * u); }
// a falling object: y from y0 to y1 landing exactly at te (gravity), with bounces on the given 16ths
function svFall(t, te, y0, y1, dur = 0.3, bounces = [[0.107, 40], [0.161, 12]]) {
    if (t < te) { const q = clamp(1 - (te - t) / dur); return lerp(y0, y1, q * q); }
    let y = y1, d = t - te; for (let i = 0; i < bounces.length; i++) { const a = i ? bounces[i - 1][0] : 0, [b, hh] = bounces[i]; if (d >= a && d < b) { const q = (d - a) / (b - a); y -= Math.sin(q * Math.PI) * hh; } }
    return y;
}
// a forearm with a sleeve and a hand (ttHand), rot: the direction the fingers point (0 = up); the forearm trails away
function svArm(ctx, x, y, s, rot, side, S, Lt, o, sleeve, cuff) {
    const Ln = (o.armLen ?? 420) * s;
    if (o.under) o.under();
    ttHand(ctx, x, y, s, rot, side, S, Lt, Object.assign({}, o, { arm: true, armLen: o.armLen ?? 420 }));
    if (!sleeve) return;
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot);
    ctx.fillStyle = lg(ctx, -60 * s, 0, 60 * s, 0, [[0, ttD(sleeve, 0.5)], [0.55, sleeve], [1, ttD(sleeve, 0.6)]]); tube(ctx, 0, 120 * s, 0, Ln + 60 * s, 58 * s, 70 * s, 6); ctx.fill();
    if (o.plaid) { ctx.save(); tube(ctx, 0, 120 * s, 0, Ln + 60 * s, 58 * s, 70 * s, 6); ctx.clip(); ctx.fillStyle = col(o.plaid, 0.4); for (let k = -4; k < 30; k++) { ctx.fillRect(-90 * s, (120 + k * 60) * s, 180 * s, 20 * s); ctx.fillRect((-90 + (k % 6) * 40) * s, 120 * s, 14 * s, Ln + 60 * s); } ctx.restore(); }
    ctx.strokeStyle = TT_INK; ctx.lineWidth = 2.5; tube(ctx, 0, 120 * s, 0, Ln + 60 * s, 58 * s, 70 * s, 6); ctx.stroke();
    ctx.strokeStyle = 'rgba(0,0,0,0.3)'; ctx.lineWidth = 3 * s; for (let k = 1; k < 4; k++) { ctx.beginPath(); ctx.moveTo(-44 * s, 120 * s + k * Ln * 0.22); ctx.quadraticCurveTo(0, 140 * s + k * Ln * 0.22, 48 * s, 110 * s + k * Ln * 0.22); ctx.stroke(); }
    if (cuff) { ctx.fillStyle = cuff; ctx.beginPath(); ctx.roundRect(-60 * s, 108 * s, 120 * s, 30 * s, 6 * s); ctx.fill(); }
    ctx.restore();
}
// perspective ground plane from a flat texture (cached per key): rows of the texture are laid between the horizon yH
// (z = zFar) and y1 (z = zNear = 1); the texture's width maps to wNear at the near edge.
function svPlane(key, src, cx, yH, y1, wNear, zFar = 6) {
    return svCache('plane_' + key, W, H, (x) => {
        const sh = src.height, sw = src.width; x.imageSmoothingQuality = 'high';
        for (let y = Math.max(0, Math.floor(yH)); y < Math.min(H, Math.ceil(y1)); y++) {
            const q = (y - yH) / (y1 - yH), iz = lerp(1 / zFar, 1, q), z = 1 / iz, v = sh * (zFar - z) / (zFar - 1), w_ = wNear * iz;
            x.drawImage(src, 0, clamp(Math.floor(v), 0, sh - 1), sw, 1, cx - w_ / 2, y, w_, 1.6);
        }
    });
}
// where a point on such a plane lands on screen: px = world x at the near edge's scale, z >= 1
function svTP(cx, yH, y1, px, z, zFar = 6) { const iz = 1 / z, q = (iz - 1 / zFar) / (1 - 1 / zFar); return { x: cx + px * iz, y: yH + (y1 - yH) * q, s: iz }; }
// a full figure with a contact shadow (feet at x, y)
function svFig(ctx, x, y, s, P, pose, Lt, t, sh = 1) { if (sh) contactShadow(ctx, x, y + 4, 200 * s * sh, 0.5); return ttFigure(ctx, x, y, s, P, pose, Lt, t); }
// light rain of dust / grain on the overcast exterior + low wind haze band
function svWindHaze(ctx, t, y, h, a = 0.25, c = '#d8d4cc') { fogLayer(ctx, t, y, h, c, a, 40, 3, 1.2); }
// the letterbox of a POV (eyelids): k 0 open .. 1 shut; soft lash-edged lids from top and bottom
function svLids(ctx, k, o = {}) {
    if (k <= 0.001) return; const top = H * 0.5 * k * (o.top ?? 1.08), bot = H * 0.5 * k * (o.bot ?? 0.92), curve = 180 * (1 - k * 0.6);
    ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.fillStyle = o.col || '#050304';
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(W, 0); ctx.lineTo(W, top - curve * 0.3); ctx.quadraticCurveTo(W / 2, top + curve, 0, top - curve * 0.3); ctx.closePath(); ctx.fill();
    ctx.beginPath(); ctx.moveTo(0, H); ctx.lineTo(W, H); ctx.lineTo(W, H - bot + curve * 0.2); ctx.quadraticCurveTo(W / 2, H - bot - curve * 0.6, 0, H - bot + curve * 0.2); ctx.closePath(); ctx.fill();
    // the warm red glow of light through the lids, and a soft blur at the edge
    ctx.globalCompositeOperation = 'screen'; ctx.fillStyle = `rgba(120,30,20,${0.25 * k})`; ctx.fillRect(0, 0, W, H);
    ctx.restore();
}
// an arm from the shoulder: upper arm and forearm in the sleeve (IK elbow), the hand along the forearm (+ wrist bend)
// bend +1 / -1 chooses the elbow side. Returns {el, hd, rot}.
function svArmIK(ctx, sh, hd, s, bend, S, Lt, o = {}) {
    const l1 = (o.l1 ?? 300) * s, l2 = (o.l2 ?? 280) * s, sl = o.sleeve || '#5a4a40';
    const [ex, ey, hx, hy] = ttIk2(sh[0], sh[1], hd[0], hd[1], l1, l2, bend);
    const rot = Math.atan2(hx - ex, -(hy - ey)) + (o.wrist || 0), side = o.side ?? 1;
    // one continuous sleeve, shoulder -> elbow -> wrist, tapering (upper arm fuller, forearm thinner), shaded by
    // stroking its own centreline (dark rim -> mid tone -> a soft highlight toward the key light), with elbow creases
    const wx = hx - Math.sin(rot) * -70 * s, wy = hy + Math.cos(rot) * 70 * s, P0 = [sh[0], sh[1]], P1 = [ex, ey], P2 = [wx, wy];
    const nrm = (a, b) => { const dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1; return [-dy / l, dx / l]; };
    const n0 = nrm(P0, P1), n2 = nrm(P1, P2), nE = (() => { const x = n0[0] + n2[0], y = n0[1] + n2[1], l = Math.hypot(x, y) || 1; return [x / l, y / l]; })();
    const r0 = 54 * s, rB = 52 * s, rE = 40 * s, rF = 40 * s, rW = 31 * s, lx = Lt && Lt.x != null ? Lt.x : 0.5;
    const mid = (a, b, f) => [lerp(a[0], b[0], f), lerp(a[1], b[1], f)], Bm = mid(P0, P1, 0.42), Fm = mid(P1, P2, 0.3);
    const sleeve = () => { ctx.beginPath();
        ctx.moveTo(P0[0] + n0[0] * r0, P0[1] + n0[1] * r0); ctx.quadraticCurveTo(Bm[0] + n0[0] * rB * 1.12, Bm[1] + n0[1] * rB * 1.12, P1[0] + nE[0] * rE, P1[1] + nE[1] * rE);
        ctx.quadraticCurveTo(Fm[0] + n2[0] * rF * 1.1, Fm[1] + n2[1] * rF * 1.1, P2[0] + n2[0] * rW, P2[1] + n2[1] * rW);
        ctx.lineTo(P2[0] - n2[0] * rW, P2[1] - n2[1] * rW);
        ctx.quadraticCurveTo(Fm[0] - n2[0] * rF * 1.05, Fm[1] - n2[1] * rF * 1.05, P1[0] - nE[0] * rE * 0.92, P1[1] - nE[1] * rE * 0.92);
        ctx.quadraticCurveTo(Bm[0] - n0[0] * rB, Bm[1] - n0[1] * rB, P0[0] - n0[0] * r0, P0[1] - n0[1] * r0);
        ctx.arc(P0[0], P0[1], r0, Math.atan2(-n0[1], -n0[0]), Math.atan2(n0[1], n0[0]), bend > 0); ctx.closePath(); };
    const line = (w, c, dx = 0, dy = 0) => { ctx.strokeStyle = c; ctx.lineWidth = w; ctx.lineJoin = 'round'; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(P0[0] + dx, P0[1] + dy); ctx.quadraticCurveTo(Bm[0] + dx, Bm[1] + dy, P1[0] + dx, P1[1] + dy); ctx.quadraticCurveTo(Fm[0] + dx, Fm[1] + dy, P2[0] + dx, P2[1] + dy); ctx.stroke(); };
    const drawSleeve = () => {
        sleeve(); ctx.fillStyle = ttD(sl, 0.55); ctx.fill();
        ctx.save(); sleeve(); ctx.clip();
        line(120 * s, ttD(sl, 0.32)); line(80 * s, sl); const hl = (lx - 0.5) * 30 * s; line(34 * s, col(mix(sl, '#fff4e0', 0.18), 0.9), hl * n0[0] * -1 + hl * 0.4, -12 * s);
        if (o.plaid) { ctx.globalAlpha = 0.42; ctx.fillStyle = o.plaid; const L1 = Math.hypot(P1[0] - P0[0], P1[1] - P0[1]), L2 = Math.hypot(P2[0] - P1[0], P2[1] - P1[1]);
            for (const [A, Bp, L] of [[P0, P1, L1], [P1, P2, L2]]) { ctx.save(); ctx.translate(A[0], A[1]); ctx.rotate(Math.atan2(Bp[1] - A[1], Bp[0] - A[0])); for (let k = -1; k < L / (44 * s) + 2; k++) ctx.fillRect(k * 44 * s, -70 * s, 14 * s, 140 * s); for (const yy of [-24, 10]) ctx.fillRect(-20 * s, yy * s, L + 40 * s, 12 * s); ctx.restore(); }
            ctx.globalAlpha = 1; }
        // elbow creases on the inside of the bend, a few drape folds on the forearm and upper arm
        ctx.strokeStyle = 'rgba(0,0,0,0.28)'; ctx.lineWidth = 3.4 * s; ctx.lineCap = 'round';
        const inn = [-nE[0], -nE[1]], dirF = [P2[0] - P1[0], P2[1] - P1[1]], lf = Math.hypot(dirF[0], dirF[1]) || 1;
        for (const k of [-1, 0, 1]) { const cx = P1[0] + inn[0] * rE * 0.5 + dirF[0] / lf * k * 16 * s, cy = P1[1] + inn[1] * rE * 0.5 + dirF[1] / lf * k * 16 * s; ctx.beginPath(); ctx.moveTo(cx + inn[0] * 22 * s, cy + inn[1] * 22 * s); ctx.quadraticCurveTo(cx - dirF[0] / lf * 14 * s, cy - dirF[1] / lf * 14 * s, cx - inn[0] * 16 * s, cy - inn[1] * 16 * s); ctx.stroke(); }
        ctx.strokeStyle = 'rgba(0,0,0,0.16)'; for (const [A, Bp, n, f] of [[P0, P1, n0, 0.62], [P1, P2, n2, 0.55]]) { const m = mid(A, Bp, f); ctx.beginPath(); ctx.moveTo(m[0] + n[0] * 30 * s, m[1] + n[1] * 30 * s); ctx.quadraticCurveTo(m[0] + (Bp[0] - A[0]) * 0.06, m[1] + (Bp[1] - A[1]) * 0.06, m[0] - n[0] * 26 * s, m[1] - n[1] * 26 * s); ctx.stroke(); }
        ctx.restore();
        sleeve(); ctx.strokeStyle = TT_INK; ctx.lineWidth = 2.2; ctx.stroke(); };
    if (o.handFirst) ttHand(ctx, hx, hy, (o.hs ?? 0.92) * s, rot, side, S, Lt, { arm: false, curl: o.curl ?? 0.4, spread: o.spread ?? 0.1, back: o.back ?? true, wiggle: o.wiggle });
    drawSleeve();
    if (o.under) o.under(hx, hy, rot);
    if (!o.handFirst) ttHand(ctx, hx, hy, (o.hs ?? 0.92) * s, rot, side, S, Lt, { arm: false, curl: o.curl ?? 0.4, spread: o.spread ?? 0.1, back: o.back ?? true, wiggle: o.wiggle });
    if (o.cuff !== false) { ctx.save(); ctx.translate(hx - Math.sin(rot) * -96 * s, hy + Math.cos(rot) * 96 * s); ctx.rotate(rot); ctx.fillStyle = ttD(sl, 0.15); ctx.beginPath(); ctx.roundRect(-38 * s, -12 * s, 76 * s, 24 * s, 8 * s); ctx.fill(); ctx.restore(); }
    return { el: [ex, ey], hd: [hx, hy], rot };
}
// ---------------------------------------------------------------- cinematic light: a volumetric shaft from a window
// (quad a->b at the source, spreading to c->d), with dust motes drifting inside it; screen-blended
function svShaft(ctx, t, q, c = '#f0f4ff', a = 0.22, motes = 40, seed = 3) {
    ctx.save(); ctx.globalCompositeOperation = 'screen';
    const [A, B, C, D] = q, mx = (A[0] + B[0]) / 2, my = (A[1] + B[1]) / 2, nx = (C[0] + D[0]) / 2, ny = (C[1] + D[1]) / 2;
    ctx.beginPath(); ctx.moveTo(...A); ctx.lineTo(...B); ctx.lineTo(...C); ctx.lineTo(...D); ctx.closePath();
    const fl = 1 + 0.08 * fbm(t * 0.7, seed);   // clouds passing over the sun
    ctx.fillStyle = lg(ctx, mx, my, nx, ny, [[0, col(c, a * fl)], [0.6, col(c, a * 0.45 * fl)], [1, col(c, 0)]]); ctx.fill();
    if (motes) { ctx.clip(); const xs = [A[0], B[0], C[0], D[0]], ys = [A[1], B[1], C[1], D[1]]; ttMotes(ctx, t, Math.min(...xs), Math.min(...ys), Math.max(...xs) - Math.min(...xs), Math.max(...ys) - Math.min(...ys), motes, c, 0.5, seed); }
    ctx.restore();
}
// a warm practical light (stove flame, lamp) lifting a face from below/side: additive radial
function svPractical(ctx, x, y, r, c = '#ff9a40', a = 0.3) { ctx.save(); ctx.globalCompositeOperation = 'screen'; ctx.fillStyle = rg(ctx, x, y, 2, r, [[0, col(c, a)], [1, col(c, 0)]]); ctx.fillRect(x - r, y - r, r * 2, r * 2); ctx.restore(); }
// darken everything but a pool (low-key interiors): an inverse radial
function svPool(ctx, x, y, r, a = 0.5, c = '8,10,16') { ctx.save(); ctx.fillStyle = rg(ctx, x, y, r * 0.35, r, [[0, `rgba(${c},0)`], [1, `rgba(${c},${a})`]]); ctx.fillRect(-200, -200, W + 400, H + 400); ctx.restore(); }
