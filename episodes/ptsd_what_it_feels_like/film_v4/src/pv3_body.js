// ============================================================================
// PTSD V3 · 14.769 - 22.154 s "HIS BODY REACTS" (music bars 9-12, the BODY build: darbuka 16ths, cimbalom pulse,
// crescendo; pre-drop hits 21.231 and 21.577; the drop = the main flashback at 22.154).
//   B1 14.769 bar 9          ECU: his fingers on the tablecloth by the broken red balloon. They press into the
//                             cloth and tremble on the darbuka; each heartbeat (the kick) thumps through the frame
//   B2 15.692 bar 9 beat 3   ECU, 3/4: his temple. A bead of sweat swells at the hairline and runs on the clap
//                             (16.154); short, uneven breaths; his eyes cannot settle
//   B3 16.615 bar 10         THE BODY'S ALARM (anatomical plate): on the tapan a scan line turns him into glass.
//                             The heart pounds (now on every kick, twice as fast); 17.077 the amygdala flares (the
//                             alarm); 17.538 the signal races down the spinal cord; 18.000 the adrenal glands fire;
//                             18.462 adrenaline floods the blood (gold), back to the heart and out to the whole body,
//                             the breath comes fast; 18.923 the neck and shoulder muscles brace. An ECG trace races
//   B4 19.385 bar 11 beat 3  3/4 close: his shoulders rise and lock (20.308 tapan); Mia behind him, soft, worried:
//                             he is safe, at his daughter's party
//   B5 20.769 bar 12 beat 2  his POV: the party swims, doubles, the candles halo; 21.231 (hit 1) the room lurches
//                             apart and drains of colour
//   B6 21.577 hit 2          ECU his eye: fire and a ruined street in his pupil; we fall into it (the drop, 22.154)
// ============================================================================
'use strict';
const PV3_T = { a: PT_BAR(8), temple: PT_BB(8, 2), run: PT_BB(8, 3), anat: PT_BAR(9), alarm: PT_BB(9, 1), spine: PT_BB(9, 2), adr: PT_BB(9, 3), flood: PT_BAR(10),
    tense: PT_BB(10, 1), sh: PT_BB(10, 2), lock: PT_BAR(11), pov: PT_BB(11, 1), hit1: PT_BB(11, 2), hit2: PT_BB(11, 2, 3), end: PT_BAR(12) };
// ---------------------------------------------------------------- the heartbeat (lub on the kick, dub a 16th-ish later)
// before the plate the heart beats on every other kick; from 16.615 on every kick: it starts racing
const PV3_LUBS = KICKS.filter(k => k > PV3_T.a - 0.01 && k < PV3_T.end + 0.01 && (k >= PV3_T.anat - 0.01 || Math.round((k - PV3_T.a) / BM.beat) % 2 === 0));
function pv3Env(d, atk = 0.014, rel = 0.11) { return d < 0 ? 0 : (1 - Math.exp(-d / atk)) * Math.exp(-d / rel); }
function pv3Beat(t) {
    const d = since(PV3_LUBS, t); if (d < 0 || d > 1.2) return 0;
    const t0 = t - d, dub = 0.14, big = (Math.abs(t0 - PV3_T.hit1) < 0.02 || Math.abs(t0 - PV3_T.hit2) < 0.02) ? 1.35 : 1;
    return clamp(big * (pv3Env(d) + 0.62 * pv3Env(d - dub)), 0, 1.4);
}
// ---------------------------------------------------------------- the tremor (the darbuka 16ths drive it; it grows with the build)
const PV3_DARB = (BM.events.darbuka || []).map(e => typeof e === 'number' ? e : e.t).filter(x => x > PV3_T.a - 0.5 && x < PV3_T.end + 0.1).sort((a, b) => a - b);
function pv3Build(t) { return clamp((t - PV3_T.a) / (PV3_T.end - PV3_T.a)); }
function pv3Trem(t, seed = 1) {
    let x = 0, y = 0, k = 0;
    for (let i = 0; i < PV3_DARB.length; i++) { const d = t - PV3_DARB[i]; if (d < 0) break; if (d > 0.3) continue; const e = Math.exp(-d / 0.05) * Math.cos(d * 70); x += (hash(i * 3.1 + seed) - 0.5) * 2 * e; y += (hash(i * 5.7 + seed * 2) - 0.5) * 2 * e; k += Math.exp(-d / 0.05); }
    const n = 0.35 * (noise1(t * 21, seed) + 0.5 * noise1(t * 37, seed + 4)), g = 0.55 + 0.6 * pv3Build(t);
    return { x: (x + n) * g, y: (y + 0.7 * noise1(t * 25, seed + 9)) * g, k: clamp(k) * g };
}
// uneven, high breathing: a fast rhythm that catches (pure function of t); rate = breaths per second
function pv3Breath(t, rate = 2.2, seed = 3) { const ph = TAU * rate * t + 2.2 * fbm(t * 0.9, seed); return 0.5 + 0.5 * Math.sin(ph) * (0.7 + 0.3 * noise1(t * 3, seed + 1)); }
// ---------------------------------------------------------------- V4 acting helpers (all pure functions of t)
// panicked breathing that accelerates across the whole section (1.5 -> 3.1 breaths a second): a quick shallow intake,
// a longer release, every breath a different depth, and the rhythm drifts (it never loops)
function pv4mPant(t, seed = 3) {
    const T0 = PV3_T.a, T = PV3_T.end - T0, u = clamp((t - T0) / T), ph = (1.5 * u + 0.8 * u * u) * T + 0.16 * fbm(t * 0.8, seed) + hash(seed) * 3;
    const n = Math.floor(ph), f = ph - n, v = f < 0.38 ? 0.5 - 0.5 * Math.cos(Math.PI * f / 0.38) : 0.5 + 0.5 * Math.cos(Math.PI * (f - 0.38) / 0.62);
    return v * (0.6 + 0.4 * hash(n * 7.3 + seed));
}
// an irregular tremor: the darbuka-driven shake of pv3Trem, but it comes in bursts (a few strokes hard, then nearly
// still, never a steady sine); b = the burst envelope 0..1
function pv4mTrem(t, seed = 1) {
    const tr = pv3Trem(t, seed), b = smooth(clamp(0.5 + 1.25 * noise1(t * 2.7, seed + 31) + 0.5 * noise1(t * 6.1, seed + 47))), g = 0.3 + 1.05 * b;
    return { x: tr.x * g, y: tr.y * g, k: tr.k * g, b };
}
// one finger's own twitch (-1..1): short jerks at irregular moments, different for every finger
function pv4mTwitch(t, seed) { const q = t * 5.3 + hash(seed) * 9, n = Math.floor(q), f = q - n, on = hash(n * 3.7 + seed) < 0.42 ? 1 : 0; return on * Math.exp(-f / 0.22) * Math.sin(f * 26) * (hash(n + seed * 2.1) < 0.5 ? -1 : 1); }
function pv3Kick(t, k) { return k * pv3Beat(t); }   // camera thump on the heartbeat (zoom units)
// the party behind a close-up, out of focus (V2's ptPartyBg, kept here with the balloon already burst)
function pv3PartyBg(ctx, cam, t, key, o = {}) {
    const warm = o.warm ?? 1, d = o.blur ?? 5;
    if (typeof ptRoomBack === 'function') { soft(ctx, key, d, x => layer(x, cam, o.depth ?? 0.5, () => { x.save(); x.translate(540 + (o.dx || 0), 800 + (o.dy || 0)); x.scale(o.sc ?? 1.25, o.sc ?? 1.25); x.translate(-540, -800); ptRoomBack(x, t, Object.assign({ warm, popT: 0 }, o.room || {})); x.restore(); })); return; }
    ctx.fillStyle = lg(ctx, 0, 0, 0, H, [[0, ttHex(mix('#1c2026', '#3a2218', warm))], [1, ttHex(mix('#0c0e12', '#140c0a', warm))]]); ctx.fillRect(0, 0, W, H);
    layer(ctx, cam, 0.5, () => azBokeh(ctx, t, 26, 5, [-200, 100, 1480, 900], warm > 0.5 ? ['#ffb060', '#ffd890', '#e0503a', '#60a8c0'] : ['#8aa0b8', '#a8b8c8'], { R: 46, a: 0.3 }));
}
// the broken red balloon as it lies on the cloth (the same drawing as the V2 match cut's ptBalloonScrap, kept here so
// this section does not depend on the opening's shot file)
function pv3BalloonScrap(ctx, x, y, s) {
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.lineJoin = 'round'; ctx.lineCap = 'round';
    ctx.fillStyle = 'rgba(40,20,10,0.26)'; ctx.beginPath(); ctx.ellipse(-10, 24, 150, 22, 0, 0, TAU); ctx.fill();
    // the ribbon, still tied to the neck, curls away across the cloth
    ctx.strokeStyle = 'rgba(60,40,20,0.3)'; ctx.lineWidth = 8; ctx.beginPath(); ctx.moveTo(96, 12); ctx.bezierCurveTo(170, -26, 210, 46, 290, 6); ctx.bezierCurveTo(336, -18, 362, 34, 430, 20); ctx.stroke();
    ctx.strokeStyle = '#efe4c8'; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(96, 6); ctx.bezierCurveTo(170, -32, 210, 40, 290, 0); ctx.bezierCurveTo(336, -24, 362, 28, 430, 14); ctx.stroke();
    // a limp, torn skin of rubber: ragged on the far side, three pointed tatters, the knotted neck on the right
    const p = () => { ctx.beginPath(); ctx.moveTo(84, 4); ctx.lineTo(52, -14); ctx.bezierCurveTo(20, -30, -10, -22, -24, -34); ctx.lineTo(-40, -12); ctx.lineTo(-66, -40); ctx.lineTo(-84, -14); ctx.lineTo(-128, -30);
        ctx.bezierCurveTo(-150, -10, -160, 12, -140, 22); ctx.lineTo(-108, 12); ctx.lineTo(-92, 30); ctx.bezierCurveTo(-50, 22, -20, 34, 20, 26); ctx.bezierCurveTo(44, 22, 60, 18, 84, 4); ctx.closePath(); };
    ctx.strokeStyle = '#3a0c0a'; ctx.lineWidth = 6; p(); ctx.stroke(); ctx.fillStyle = lg(ctx, 0, -40, 0, 34, [[0, '#e8483a'], [0.55, '#c0261e'], [1, '#7c1412']]); p(); ctx.fill();
    // folds and a dull highlight: it is flat now
    ctx.strokeStyle = 'rgba(90,12,12,0.55)'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(-120, 0); ctx.quadraticCurveTo(-70, -8, -30, 6); ctx.moveTo(-50, -14); ctx.quadraticCurveTo(-10, -4, 40, -2); ctx.moveTo(-20, 16); ctx.quadraticCurveTo(20, 10, 56, 8); ctx.stroke();
    ctx.strokeStyle = 'rgba(255,196,176,0.45)'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(-112, -16); ctx.quadraticCurveTo(-96, -20, -84, -10); ctx.moveTo(0, -18); ctx.quadraticCurveTo(24, -16, 44, -8); ctx.stroke();
    // the knot
    ctx.fillStyle = '#9c1c18'; ctx.strokeStyle = '#3a0c0a'; ctx.lineWidth = 4; ctx.beginPath(); ctx.ellipse(92, 6, 12, 9, 0.3, 0, TAU); ctx.fill(); ctx.stroke(); ctx.beginPath(); ctx.moveTo(100, 0); ctx.lineTo(116, -6); ctx.lineTo(114, 12); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.restore();
}
// ---------------------------------------------------------------- B1: his own hands, gripping the tablecloth (his POV)
// looking down at the table: the cake's edge and its candles at the top, the broken balloon, confetti. His two fists
// come in from the bottom corners and close on the cloth: it bunches into a roll under the fingers and pulls into
// tension folds; every darbuka stroke runs through the knuckles; each heartbeat (the kick) thumps the frame.
// The hands are the film's grip model (az_grip.js azWrapHand: back of the hand toward us, fingers together curling
// over the gathered cloth, nails, knuckle creases, the thumb tucked on the near side), with his teal cuffs.
const PV3_B1_FIST = [{ sd: -1, c: [298, 1556], arm: [10, 2140], rot: -0.08, seed: 5 }, { sd: 1, c: [792, 1570], arm: [1080, 2150], rot: 0.07, seed: 7 }];
// the tabletop seen from above, filling the frame (vanishing point far above it)
function pv3B1Table(ctx, t, warm) {
    const c0 = ttHex(mix('#c4c8cc', '#f4e8d2', warm)), c1 = ttHex(mix('#8e969e', '#d2b48a', warm)), far = 236;
    ctx.save();
    ctx.fillStyle = lg(ctx, 0, far, 0, H, [[0, c1], [0.3, c0], [0.75, c0], [1, ttHex(mix(c0, '#3a2a22', 0.28))]]);
    ctx.beginPath(); ctx.moveTo(-200, far + 12); ctx.quadraticCurveTo(540, far - 14, 1280, far + 12); ctx.lineTo(1280, H + 100); ctx.lineTo(-200, H + 100); ctx.closePath(); ctx.fill(); ctx.clip();
    // the woven check, converging to a point far above
    const vy = -2600, ln = ttHex(mix('#7c8794', '#d4b388', warm));
    for (let k = -14; k <= 14; k++) { const xb = 540 + k * 118; ctx.strokeStyle = col(ln, 0.32); ctx.lineWidth = 7; ctx.beginPath(); ctx.moveTo(xb, H + 100); ctx.lineTo(540 + (xb - 540) * (far - vy) / (H + 100 - vy), far); ctx.stroke(); }
    for (let k = 0; k < 15; k++) { const u = k / 14, y = far + (H + 100 - far) * (0.08 * u + 0.92 * u * u); ctx.strokeStyle = col(ln, 0.28); ctx.lineWidth = 2 + 6 * u; ctx.beginPath(); ctx.moveTo(-200, y); ctx.quadraticCurveTo(540, y - 10 * (1 - u), 1280, y); ctx.stroke(); }
    // gentle old folds in the cloth (where it was ironed)
    const r = rngFrom(515); for (let k = 0; k < 0; k++) { const x0 = r() * 1080, y0 = far + 200 + r() * 1300, L = 260 + r() * 320, a = -0.25 + r() * 0.5;
        ctx.strokeStyle = 'rgba(70,46,32,0.09)'; ctx.lineWidth = 18; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x0 + Math.cos(a) * L, y0 + Math.sin(a) * L); ctx.stroke();
        ctx.strokeStyle = 'rgba(255,250,240,0.16)'; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(x0 + 4, y0 - 8); ctx.lineTo(x0 + 4 + Math.cos(a) * L, y0 - 8 + Math.sin(a) * L); ctx.stroke(); }
    // the candle light pools from the cake (top left); the near cloth falls into his own shadow
    ctx.fillStyle = rg(ctx, 260, 360, 30, 1100, [[0, `rgba(255,190,110,${0.5 * warm})`], [1, 'rgba(255,170,90,0)']]); ctx.fillRect(-200, far - 50, 1480, H);
    ctx.fillStyle = lg(ctx, 0, 1200, 0, H, [[0, 'rgba(20,10,8,0)'], [1, 'rgba(20,10,8,0.22)']]); ctx.fillRect(-200, 1200, 1480, H);
    ctx.restore();
    ctx.strokeStyle = 'rgba(30,16,10,0.45)'; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(-200, far + 12); ctx.quadraticCurveTo(540, far - 14, 1280, far + 12); ctx.stroke();
    // confetti lying on the cloth (bigger toward us)
    const cc = ['#e0445a', '#f0c040', '#4aa8e0', '#5ac878', '#f08a3c', '#b070e0'], r2 = rngFrom(131);
    for (let k = 0; k < 90; k++) { const x = r2() * 1160 - 40, u = r2(), y = far + 60 + (H - far - 60) * u, s = 8 + 14 * u, a = r2() * 3, cl = cc[k % 6];
        if (Math.hypot((x - 560) / 330, (y - 1115) / 110) < 1) continue;
        ctx.save(); ctx.translate(x, y); ctx.rotate(a); ctx.fillStyle = 'rgba(40,20,10,0.18)'; ctx.fillRect(-s + 2, -s * 0.4 + 3, 2 * s, s * 0.8);
        ctx.fillStyle = col(ttHex(mix('#8894a2', cl, warm)), 0.92); ctx.fillRect(-s, -s * 0.4, 2 * s, s * 0.8); ctx.fillStyle = 'rgba(255,255,255,0.22)'; ctx.fillRect(-s, -s * 0.4, 2 * s, s * 0.22); ctx.restore(); }
}
// the cloth gathered under a fist: tension folds pulled toward it across the table (drawn on the cloth, before the hand)
function pv3ClothPull(ctx, F, k, t) {
    const r = rngFrom(F.seed * 31), [cx, cy] = F.c;
    ctx.save(); ctx.lineCap = 'round';
    ctx.fillStyle = rg(ctx, cx, cy - 30, 20, 330, [[0, `rgba(50,26,14,${0.22 * k})`], [1, 'rgba(50,26,14,0)']]); ctx.beginPath(); ctx.ellipse(cx, cy - 30, 360, 250, 0, 0, TAU); ctx.fill();
    ctx.filter = 'blur(5px)';
    for (let i = 0; i < 5; i++) {
        // fans out from the fist, mostly away from him (up the table) and to the outer side
        const a = -Math.PI / 2 + F.sd * 0.25 + (i - 2) * 0.48 + (r() - 0.5) * 0.18, L = (240 + r() * 220) * (0.5 + 0.5 * k), r0 = 100 + r() * 20;
        const x0 = cx + Math.cos(a) * r0, y0 = cy + Math.sin(a) * r0 * 0.8, x1 = x0 + Math.cos(a) * L, y1 = y0 + Math.sin(a) * L * 0.85, bend = (r() - 0.5) * 70;
        const mx = (x0 + x1) / 2 - Math.sin(a) * bend, my = (y0 + y1) / 2 + Math.cos(a) * bend, w = (26 + 14 * r()) * (0.6 + 0.4 * k);
        ctx.strokeStyle = lg(ctx, x0, y0, x1, y1, [[0, `rgba(70,44,28,${0.42 * k})`], [1, 'rgba(70,44,28,0)']]); ctx.lineWidth = w; ctx.beginPath(); ctx.moveTo(x0, y0); ctx.quadraticCurveTo(mx, my, x1, y1); ctx.stroke();
        // the lit crest of each fold, offset toward the candles (up and left)
        const ox = -w * 0.45, oy = -w * 0.5;
        ctx.strokeStyle = lg(ctx, x0, y0, x1, y1, [[0, `rgba(255,250,240,${0.4 * k})`], [1, 'rgba(255,248,234,0)']]); ctx.lineWidth = w * 0.4; ctx.beginPath(); ctx.moveTo(x0 + ox, y0 + oy); ctx.quadraticCurveTo(mx + ox, my + oy, x1 + ox, y1 + oy); ctx.stroke();
    }
    ctx.filter = 'none';
    ctx.restore();
}
// the cloth gathered in the fist (its local space, along W.d through W.c): a soft ridge that leaves the hand on both
// sides and spreads back into the table, pleated where the fingers pinch it
function pv3ClothRoll(c, W, half, k) {
    const P = (u, v) => azGripPt(W, u, v), Lr = half * 1.28, R = W.R, warm = 0.45;
    const base = ttHex(mix('#a4a8ac', '#cbbca4', warm)), dk = ttHex(mix('#4c545c', '#6c5038', warm)), lt = '#f4ece0', L = W.light;
    c.save(); c.lineCap = 'round'; c.lineJoin = 'round';
    for (const sg of [-1, 1]) {
        const a = P(sg * half * 0.55, 0), b = P(sg * Lr, R * 0.2), r0 = R * (0.95 + 0.15 * k);
        // its shadow on the table (on the side away from the light), then the ridge, fading out at its end
        const sh = [-L[0] * R * 0.5, -L[1] * R * 0.5]; azGripAO(c, [a, b].map(p => [p[0] + sh[0], p[1] + sh[1]]), r0 * 1.3, 0.32 * k);
        c.fillStyle = lg(c, a[0], a[1], b[0], b[1], [[0, 'rgba(90,60,40,0.6)'], [0.8, 'rgba(90,60,40,0.3)'], [1, 'rgba(90,60,40,0)']]); b5Cap(c, a[0], a[1], r0, b[0], b[1], R * 0.62, 1.3); c.fill();
        c.save(); b5Cap(c, a[0], a[1], r0, b[0], b[1], R * 0.62); c.clip();
        c.fillStyle = lg(c, a[0], a[1], b[0], b[1], [[0, base], [0.7, base], [1, col(base, 0.35)]]); c.fillRect(-1e4, -1e4, 2e4, 2e4);
        // cylinder shading across the ridge: lit crest toward the candles, a soft dark underside
        const nx = -L[0], ny = -L[1], m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
        c.fillStyle = lg(c, m[0] - nx * r0, m[1] - ny * r0, m[0] + nx * r0, m[1] + ny * r0, [[0, col(lt, 0.7)], [0.4, col(lt, 0.1)], [0.75, col(dk, 0.25)], [1, col(dk, 0.5)]]);
        c.globalCompositeOperation = 'source-atop'; c.fillRect(-1e4, -1e4, 2e4, 2e4); c.globalCompositeOperation = 'source-over';
        // pleats: short folds across the ridge, tighter near the fist
        for (let i = 0; i < 3; i++) { const u = sg * lerp(half * 0.66, Lr * 0.85, Math.pow(i / 2, 1.3)), q0 = P(u - sg * 4, -r0 * 1.05), q1 = P(u + sg * 8, r0 * 1.05), qm = P(u + sg * 12, 0), al = (0.55 - 0.08 * i) * (0.4 + 0.6 * k);
            c.strokeStyle = col(dk, al); c.lineWidth = 2.4; c.beginPath(); c.moveTo(q0[0], q0[1]); c.quadraticCurveTo(qm[0], qm[1], q1[0], q1[1]); c.stroke();
            c.strokeStyle = col(lt, al); c.lineWidth = 1.3; c.beginPath(); c.moveTo(q0[0] - sg * 3.5, q0[1]); c.quadraticCurveTo(qm[0] - sg * 3.5, qm[1], q1[0] - sg * 3.5, q1[1]); c.stroke(); }
        c.restore();
    }
    c.restore();
}
// his shirt sleeve and cuff (teal, a button on the cuff)
function pv3Cuff(c, W, anchor, wrist, fr) {
    const col0 = PT_DAD.sleeve, se = [lerp(anchor[0], wrist[0], 0.84), lerp(anchor[1], wrist[1], 0.84)], cs = [lerp(anchor[0], wrist[0], 0.66), lerp(anchor[1], wrist[1], 0.66)];
    const sk = { base: col0, light: ttHex(mix(col0, '#fff2dc', 0.38)), dark: ttHex(mix(col0, '#0a0c10', 0.55)) };
    c.fillStyle = W.ink; b5Cap(c, anchor[0], anchor[1], fr * 1.32, se[0], se[1], fr * 1.18, W.inkW); c.fill();
    azGripSeg(c, W, anchor, se, fr * 1.32, fr * 1.18, { fill: col0, skin: sk });
    const ax = se[0] - anchor[0], ay = se[1] - anchor[1], L = Math.hypot(ax, ay) || 1, ux = ax / L, uy = ay / L, px = -uy, py = ux;
    c.save(); b5Cap(c, anchor[0], anchor[1], fr * 1.32, se[0], se[1], fr * 1.18); c.clip();
    // the cuff's seam and the sleeve's creases
    c.strokeStyle = col(sk.dark, 0.55); c.lineWidth = fr * 0.07; c.beginPath(); c.moveTo(cs[0] - px * fr * 1.5, cs[1] - py * fr * 1.5); c.quadraticCurveTo(cs[0] - ux * fr * 0.22, cs[1] - uy * fr * 0.22, cs[0] + px * fr * 1.5, cs[1] + py * fr * 1.5); c.stroke();
    c.strokeStyle = col(sk.light, 0.35); c.lineWidth = fr * 0.05; c.beginPath(); c.moveTo(cs[0] - px * fr * 1.5 + ux * 3, cs[1] - py * fr * 1.5 + uy * 3); c.quadraticCurveTo(cs[0] - ux * fr * 0.22 + ux * 3, cs[1] - uy * fr * 0.22 + uy * 3, cs[0] + px * fr * 1.5 + ux * 3, cs[1] + py * fr * 1.5 + uy * 3); c.stroke();
    for (const [u, o, s] of [[0.25, 0.4, 1], [0.4, -0.5, -1], [0.18, -0.1, 1]]) { const q = [lerp(anchor[0], cs[0], u), lerp(anchor[1], cs[1], u)];
        c.strokeStyle = col(sk.dark, 0.35); c.lineWidth = fr * 0.08; c.beginPath(); c.moveTo(q[0] + px * fr * o, q[1] + py * fr * o); c.quadraticCurveTo(q[0] + px * fr * (o + 0.35 * s) + ux * fr * 0.3, q[1] + py * fr * (o + 0.35 * s) + uy * fr * 0.3, q[0] + px * fr * (o + 0.7 * s) + ux * fr * 0.7, q[1] + py * fr * (o + 0.7 * s) + uy * fr * 0.7); c.stroke(); }
    c.restore();
    // the cuff's edge (a soft roll of fabric over the wrist) and its button
    c.strokeStyle = col(sk.dark, 0.7); c.lineWidth = fr * 0.1; c.beginPath(); c.moveTo(se[0] - px * fr * 1.18, se[1] - py * fr * 1.18); c.quadraticCurveTo(se[0] + ux * fr * 0.28, se[1] + uy * fr * 0.28, se[0] + px * fr * 1.18, se[1] + py * fr * 1.18); c.stroke();
    const bt = [lerp(cs[0], se[0], 0.5) + px * fr * 0.95, lerp(cs[1], se[1], 0.5) + py * fr * 0.95]; c.fillStyle = '#e8e2d4'; c.strokeStyle = col(sk.dark, 0.8); c.lineWidth = 1.2; c.beginPath(); c.arc(bt[0], bt[1], fr * 0.12, 0, TAU); c.fill(); c.stroke();
}
// one fist on the cloth: F (placement), g (grip 0..1), tr (tremor)
function pv3B1Fist(ctx, F, g, tr, t) {
    const pant = pv4mPant(t, 3), s = 3.15, cx = F.c[0] + tr.x * 3.2, cy = F.c[1] + tr.y * 2.6 - 5 * pant, ctr = [545, F.c[1]];
    // each finger has its own irregular twitch (it lifts a hair off the cloth and presses back), on top of the hand's tremor
    const lens = [0.95, 1, 0.97, 0.8].map((l, k) => l + 0.035 * pv4mTwitch(t, F.seed * 11 + k * 5) * (0.5 + 0.5 * (tr.b ?? 1)));
    ctx.save(); ctx.translate(cx, cy); ctx.rotate(F.rot + 0.012 * tr.x + F.sd * 0.012 * pant); ctx.scale(s, s * 0.9);   // a touch of foreshortening: the fist leans away from us
    const M = ctx.getTransform().inverse(), A = M.transformPoint(new DOMPoint(F.arm[0], F.arm[1])), anc = [A.x, A.y];
    const al = Math.hypot(anc[0], anc[1]) || 1, n = [anc[0] / al, anc[1] / al];
    let d = [-n[1], n[0]]; const toC = M.transformPoint(new DOMPoint(ctr[0], ctr[1])); if (d[0] * toC.x + d[1] * toC.y > 0) d = [-d[0], -d[1]];   // index finger and thumb toward the middle
    const W = { c: [0, 0], d, n, R: 17 + 5 * g, fw: 19, sp: 19.5, L: [32, 26], kn: 3, palmL: 76, lift: 30, g: smooth(clamp(g)), lens, skew: 1.2 * pv4mTwitch(t, F.seed * 3 + 1),
        skin: PT_SKIN, young: false, tendon: 0.4 + 0.5 * g, anchor: anc, forearmR: 31, inkW: 1.5, ink: 'rgba(70,36,26,0.88)', thumb: 'tuck', thumbSide: -1, aoOff: [-1.5, 2.5], sleeve: pv3Cuff };
    W.light = azGripLight(ctx); const G = azWrapGeom(W);
    pv3ClothRoll(ctx, W, G.half, g);
    azWrapHand(ctx, W, 'under');
    // the hand's soft shadow on the cloth (toward us and away from the candles)
    ctx.save(); ctx.filter = 'blur(9px)'; ctx.translate(6, 10); ctx.fillStyle = 'rgba(50,24,14,0.3)'; azWrapDorsum(ctx, W, G, 6); ctx.fill(); ctx.restore();
    azWrapHand(ctx, W, 'over');
    // white knuckles as the grip tightens: the skin over the knuckle row blanches
    const P = (u, v) => azGripPt(W, u, v);
    for (const f of G.F) { const q = P(f.u, G.kv + 2); ctx.fillStyle = rg(ctx, q[0], q[1], 0, f.r0 * 0.9, [[0, `rgba(255,236,222,${0.45 * clamp((g - 0.7) / 0.3)})`], [1, 'rgba(255,236,222,0)']]); ctx.beginPath(); ctx.arc(q[0], q[1], f.r0, 0, TAU); ctx.fill(); }
    ctx.restore();
}
shot(PV3_T.a, PV3_T.temple, (ctx, lt, t, dur) => {
    const b = pv3Beat(t), warm = 0.45;
    const cam = { x: 0, y: lerp(30, 50, smooth(lt / dur)), z: lerp(1.12, 1.17, smooth(lt / dur)) * (1 + pv3Kick(t, 0.012)), r: -0.008 };
    // the fingers close (0.0-0.55 s), then keep tightening in pulses on the heartbeats
    // V4: the two hands do not move as one: his left closes first; his right follows a beat later, slips (the fingers
    // open a little at 0.50 s) and clamps down again harder
    const trm = PV3_B1_FIST.map(F => pv4mTrem(t, F.seed));
    const grip = PV3_B1_FIST.map((F, i) => { const d = i ? 0.13 : 0, close = easeOut(clamp((lt - d) / (i ? 0.42 : 0.55))), slip = i ? 0.2 * smooth(span(lt, 0.48, 0.56)) * (1 - backOut(span(lt, 0.6, 0.74))) : 0;
        return clamp(0.55 + 0.38 * close - slip + (i ? 0.05 * smooth(span(lt, 0.66, 0.78)) : 0) + 0.05 * b + 0.03 * trm[i].k); });
    pv3PartyBg(ctx, cam, t, 'pv3b1bg', { warm, blur: 8, depth: 0.6, dy: -620, room: { guests: [0, 1, 2] } });
    layer(ctx, cam, 1, () => {
        pv3B1Table(ctx, t, warm);
        // the cake's edge at the top: its stand and candles, burning
        ptCake(ctx, 190, 520, 1.25, t, { warm: 0.75 });
        PV3_B1_FIST.forEach((F, i) => pv3ClothPull(ctx, F, grip[i], t));
        pv3BalloonScrap(ctx, 590, 1110, 1.5);
        ptRoomHat(ctx, 860, 620, 1.3, 1.9, '#4aa8e0', '#f0c040', 3);
        ptRoomGlass(ctx, 960, 470, 1.5, '#e88a3a', 0.55);
        PV3_B1_FIST.forEach((F, i) => pv3B1Fist(ctx, F, grip[i], trm[i], t));
    });
    bd2Light(ctx, ttHex(mix('#8a96b0', '#c8a888', warm)), [{ x: 220, y: 260, r: 1300, c: '#ffc078', k: 0.5 * warm * bd2Flick(t, 5, 0.7) }], { bloom: false });
    vignette(ctx, 0.2 + 0.42 * b, '50,0,4');
}, { post: { grade: 'rgba(120,140,180,0.22)', vig: 0.95, grain: 0.08, bloom: 0.07 }, name: 'B1 his hands grip the tablecloth and tremble' });

// ---------------------------------------------------------------- B2: the temple, a bead of sweat
const PV3_B2_DAD = [[0, { browIn: 0.95, browUp: 0.5, wide: 0.3, pupil: 0.7, open: 1.2, jaw: 0.1, press: 0, pallor: 0.34, sweat: 0.55, lookX: -0.4, lookY: 0.2, yaw: -0.3, pitch: 0.06, roll: 0.05, nostril: 0.7, neck: 0.6, veins: 0.25 }],
    [0.36, { lookX: -0.1, lookY: 0.05, yaw: -0.27 }, { shape: 'snap' }], [0.52, { lookX: -0.5, lookY: 0.28 }, { shape: 'snap' }], [0.78, { lookX: -0.22, lookY: -0.05, browUp: 0.62, wide: 0.42 }, { shape: 'snap' }]];
// the bead (head space): a small clear droplet forms at the hairline among a few tiny ones, swells with the heartbeat,
// breaks and runs on the clap, leaving a thin glossy trail
const PV3_BEADS = [[-16, -6, 0.42, 0.1], [-6, 14, 0.34, 0.25], [-28, 22, 0.3, 0.4], [-34, -2, 0.26, 0.55], [-14, 34, 0.24, 0.7]];   // dx, dy, size, when (0..1 of the forming)
function pv3Drop(ctx, x, y, r, st = 1, a = 1) {
    // clear water on skin: the skin shows through a touch darker and warmer, a thin dark rim, a hard specular, a soft caustic below
    ctx.save(); ctx.translate(x, y); ctx.globalAlpha = a;
    ctx.fillStyle = 'rgba(70,34,22,0.22)'; ellipse(ctx, r * 0.18, r * 0.3, r * 1.04, r * 1.04 * st); ctx.fill();
    ctx.fillStyle = rg(ctx, -r * 0.2, -r * 0.3, 0, r * 1.1, [[0, 'rgba(255,236,220,0.35)'], [0.6, 'rgba(200,130,100,0.18)'], [1, 'rgba(120,60,44,0.32)']]); ellipse(ctx, 0, 0, r, r * st); ctx.fill();
    ctx.strokeStyle = 'rgba(70,32,22,0.7)'; ctx.lineWidth = Math.max(0.5, r * 0.09); ctx.beginPath(); ctx.ellipse(0, 0, r, r * st, 0, 0, TAU); ctx.stroke();
    ctx.fillStyle = 'rgba(255,200,150,0.35)'; ctx.beginPath(); ctx.ellipse(r * 0.12, r * st * 0.58, r * 0.42, r * 0.16, 0, 0, TAU); ctx.fill();
    ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.ellipse(-r * 0.34, -r * st * 0.36, r * 0.32, r * 0.22, -0.6, 0, TAU); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.7)'; ctx.beginPath(); ctx.arc(-r * 0.05, -r * st * 0.62, r * 0.07, 0, TAU); ctx.fill();
    ctx.restore();
}
function pv3SweatBead(ctx, t, x0, y0) {
    const form = smooth(span(t, PV3_T.temple + 0.05, PV3_T.run)), run = easeIn(span(t, PV3_T.run, PV3_T.run + 0.42), 1.7), r = (2.2 + 3.6 * form) * (1 + 0.06 * pv3Beat(t)) * (1 - 0.15 * run);
    if (form <= 0.01) return;
    for (const [dx, dy, sz, w] of PV3_BEADS) { const k = smooth(span(form, w, w + 0.3)); if (k > 0.01) pv3Drop(ctx, x0 + dx, y0 + dy, (1 + 2.2 * sz * 2) * k, 1, 0.9); }
    const x = x0 - 6 * run, y = y0 + 130 * run;
    // the wet trail: a thin glossy line (a bright core, a hair of shadow beside it)
    if (run > 0) { ctx.lineCap = 'round';
        ctx.strokeStyle = 'rgba(90,44,30,0.28)'; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.moveTo(x0 + 1.2, y0 + 1); ctx.bezierCurveTo(x0 + 3.2, lerp(y0, y, 0.33), x0 - 3.6, lerp(y0, y, 0.66), x + 1.6, y - r * 0.8); ctx.stroke();
        ctx.strokeStyle = 'rgba(255,250,240,0.75)'; ctx.lineWidth = 0.9; ctx.beginPath(); ctx.moveTo(x0 - 0.6, y0); ctx.bezierCurveTo(x0 + 1.4, lerp(y0, y, 0.33), x0 - 5.4, lerp(y0, y, 0.66), x - 0.4, y - r * 0.8); ctx.stroke(); }
    pv3Drop(ctx, x, y, r, 1 + 0.3 * run);
}
const PV3_TEMPLE = { x: 104, y: -112 };   // head space, on the lit side of the face turned 3/4 away
shot(PV3_T.temple, PV3_T.anat, (ctx, lt, t, dur) => {
    const b = pv3Beat(t), tr = pv4mTrem(t, 7), br = pv4mPant(t, 5);
    const c0 = stCam([[0, { x: 60, y: 140, z: 1.12, r: 0.01 }], [dur, { x: 70, y: 124, z: 1.2, r: 0.016 }]], lt, t, 0), cam = Object.assign({}, c0, { z: c0.z * (1 + pv3Kick(t, 0.01)), x: c0.x + tr.x * 1.5, y: c0.y + tr.y });
    pv3PartyBg(ctx, cam, t, 'pv3b2bg', { warm: 0.32, blur: 9, depth: 0.35, dx: -200 });
    ctx.fillStyle = 'rgba(6,10,18,0.36)'; ctx.fillRect(0, 0, W, H);
    // V4: a fluttering double blink as the eyes jump (0.30, 0.47 s) and a half blink late; the mouth works with the breath
    // (in through the nose, lips pressing, out through the mouth); the jaw muscle bunches; hair and head settle late
    const ex = azEx(PV3_B2_DAD, lt, [0.3, 0.47]); 
    const inh = smooth(clamp(br * 1.4)); ex.spasm = 0.06 + 0.16 * tr.k; ex.jaw = 0.03 + 0.16 * (1 - inh) * (0.6 + 0.4 * noise1(t * 3.1, 3)); ex.press = 0.35 * inh; ex.nostril = 0.4 + 0.6 * inh; ex.flare = 0.7 * inh;
    ex.chew = 0.5 * smooth(span(lt, 0.5, 0.62)) * (1 - smooth(span(lt, 0.78, 0.9))); ex.shoulders = 0.3 + 0.35 * br; ex.hairLag = (ex.hairLag || 0) + 0.5 * tr.x;
    ex.roll = (ex.roll || 0) + 0.012 * noise1(t * 1.3, 11); ex.pitch = (ex.pitch || 0) + 0.03 * br;
    const Lt = ptLt(PT_LT.numb, PT_LT.partyR, 0.55);
    stCU(ctx, cam, { P: PT_DAD, ex, Lt, t, cx: 470, cy: 790, s: 2.1, twist: -0.25, lean: 0.01, armL: null, armR: null, breath: br, breathK: 1.6, shrugL: 0.1 + 0.22 * br + 0.1 * smooth(lt / dur), shrugR: 0.06 + 0.16 * pv4mPant(t - 0.05, 5) + 0.14 * smooth(lt / dur), head: { dy: -5 * br },
        over: (c, res) => { c.save(); c.translate(res.hx, res.hy); c.rotate(ex.roll || 0); c.translate(0, -(ex.pitch || 0) * 6); pv3SweatBead(c, t, PV3_TEMPLE.x, PV3_TEMPLE.y); c.restore(); } });
    vignette(ctx, 0.2 + 0.35 * b, '50,0,4');
}, { post: { grade: 'rgba(120,140,180,0.26)', vig: 0.95, grain: 0.08, bloom: 0.06 }, name: 'B2 a bead of sweat at his temple' });

// ---------------------------------------------------------------- B3: the anatomical plate
const PV3_FIG = { cx: 540, cy: 360, s: 0.66 };
// ---------------------------------------------------------------- B3's musical clock (all from the beat map)
// 16.615 tapan: the scan, the amygdala flares. The darbuka 16ths walk the nerve signal down the spinal cord one step
// per stroke; it reaches the adrenals on the downbeat (18.462, tapan). Adrenaline bursts out on the next clap (18.923).
// Every kick is a heartbeat (lub on the kick, dub 0.14 s later) and an ECG spike. The breath: one per half bar, then
// one per beat after the adrenals fire. The neck and shoulders brace on the burst.
const PV3_EV = name => (BM.events[name] || []).map(e => typeof e === 'number' ? e : e.t).sort((a, b) => a - b);
const PV3_B3 = (() => { const a = PV3_T.anat, arrive = PV3_EV('down').find(x => x > a + 1) || PV3_T.flood;
    const steps = PV3_EV('darbuka').filter(x => x > a + 0.05 && x < arrive - 0.05).filter((x, i, A) => i === 0 || x - A[i - 1] > 0.03).concat([arrive]);
    const burst = PV3_EV('clap').find(x => x > arrive + 0.05) || arrive + BM.beat;
    return { a, arrive, steps, burst, flare: a, claps: PV3_EV('clap').filter(x => x > a && x < arrive) }; })();
// the signal's position along its path, 0..1, in steps (each stroke: a quick 70 ms move, then a hold)
function pv3SigU(t) { const S = PV3_B3.steps, n = S.length; let k = 0; for (let i = 0; i < n; i++) if (S[i] <= t) k = i + 1; else break;
    const last = k > 0 ? S[k - 1] : -1, mv = k > 0 ? easeOut(clamp((t - last) / 0.07)) : 0; return clamp((k - 1 + mv) / n + (k > 0 ? 0 : 0)) * (k > 0 ? 1 : 0); }
function pv3SigFlash(t) { return pls(PV3_B3.steps, t, 0.09); }
// breath phase: one breath per half bar, then one per beat once the adrenals have fired (continuous)
function pv3B3Breath(t) { const A = PV3_B3.a, F = PV3_B3.arrive, ph = t < F ? (t - A) / (2 * BM.beat) : (F - A) / (2 * BM.beat) + (t - F) / BM.beat; return 0.5 - 0.5 * Math.cos(TAU * ph); }
// the camera stays close: head and chest at the alarm, a slow tilt down the body with the signal to the adrenals
// (the caption band over the lower abdomen), then a slight rise to the heart and shoulders as the adrenaline spreads
const PV3_ANCAM = (() => { const a = PV3_T.anat, k = (tt, x, y, z, e) => [tt - a, { x: x - 540, y: y - 960, z, r: 0 }, e];
    return [k(a, 540, 640, 1.92), k(a + 0.42, 540, 636, 1.95), k(PV3_B3.arrive - 0.1, 540, 860, 2.04), k(PV3_B3.burst - 0.06, 540, 868, 2.06), k(PV3_T.sh, 540, 812, 2.02)]; })();
const PV3_B3_DAD = [[0, { browIn: 0.85, browUp: 0.45, wide: 0.3, pupil: 0.7, open: 1.16, jaw: 0.08, pallor: 0.34, sweat: 0.6, lookX: -0.05, lookY: 0.1, yaw: -0.05, pitch: 0.04, neck: 0.5 }],
    [PV3_B3.burst - PV3_T.anat - 0.05, { neck: 0.5, press: 0.2 }], [PV3_B3.burst - PV3_T.anat + 0.2, { neck: 1, press: 0.7, browIn: 1, jaw: 0.02, pitch: 0.12 }, { shape: 'settle' }]];
// an ECG trace racing across the foot of the plate (screen space); spikes on the heartbeats
function pv3Ecg(ctx, t, a) {
    if (a <= 0.01) return; const x0 = 110, x1 = 970, y = 1660, sp = 560;
    ctx.save(); ctx.globalAlpha = a;
    ctx.strokeStyle = 'rgba(160,200,255,0.1)'; ctx.lineWidth = 1.5; for (let k = 0; k <= 4; k++) { ctx.beginPath(); ctx.moveTo(x0, y - 120 + k * 60); ctx.lineTo(x1, y - 120 + k * 60); ctx.stroke(); }
    for (let x = x0; x <= x1; x += 60) { ctx.beginPath(); ctx.moveTo(x, y - 120); ctx.lineTo(x, y + 120); ctx.stroke(); }
    const v = tau => { const d = since(PV3_LUBS, tau); if (d < -1e-6 || d > 1) return 0; const q = (z, c, w, h) => h * Math.exp(-((z - c) * (z - c)) / (2 * w * w));
        return q(d, -0.04, 0.012, 0.12) + q(d, 0.0, 0.006, 1) + q(d, 0.016, 0.007, -0.35) + q(d, 0.15, 0.03, 0.22); };
    ctx.lineJoin = 'round'; ctx.lineCap = 'round'; ctx.beginPath();
    for (let x = x0; x <= x1; x += 3) { const tau = t - (x1 - x) / sp, yy = y - 110 * v(tau) - 0; x === x0 ? ctx.moveTo(x, yy) : ctx.lineTo(x, yy); }
    ctx.strokeStyle = 'rgba(255,90,70,0.35)'; ctx.lineWidth = 9; ctx.stroke(); ctx.strokeStyle = '#ffb0a0'; ctx.lineWidth = 3.2; ctx.stroke();
    const yy = y - 110 * v(t); glow(ctx, x1, yy, 60, '#ff6a50', 0.9); ctx.fillStyle = '#fff2ea'; ctx.beginPath(); ctx.arc(x1, yy, 5, 0, TAU); ctx.fill();
    ctx.restore();
}
shot(PV3_T.anat, PV3_T.sh, (ctx, lt, t, dur) => {
    const F0 = PV3_FIG, b = pv3Beat(t), cam = camAt(lt, PV3_ANCAM); cam.z *= 1 + pv3Kick(t, 0.006);
    const B = PV3_B3, tense = smooth(span(t, B.burst, B.burst + 0.22)), br = pv3B3Breath(t);
    const scan = easeInOut(span(t, PV3_T.anat + 0.01, PV3_T.anat + 0.34), 2), scanY = lerp(-60, 1980, scan);
    const ex = azEx(PV3_B3_DAD, lt, []); ex.spasm = 0.08 + 0.1 * tense;
    const tenseL = smooth(span(t, B.burst - 0.06, B.burst + 0.16)), creep = smooth(span(t, PV3_T.anat, B.burst)), trL = pv4mTrem(t, 23), trR = pv4mTrem(t, 29);
    const fo = { P: PT_DAD, ex, Lt: ptLt(PT_LT.numb, PT_LT.party, 0.4), t, cx: F0.cx, cy: F0.cy, s: F0.s, breath: br, breathK: 1.8, shrugL: 0.28 + 0.12 * br + 0.07 * creep + 0.6 * tenseL, shrugR: 0.22 + 0.12 * pv3B3Breath(t - 0.04) + 0.05 * creep + 0.6 * tense, head: { dy: 26 * tense }, twist: 0.07, lean: 0.018,
        // a natural, uneasy stance: weight on one leg (a slight lean and twist), elbows a little bent, hands half closed
        // V4: the hands shake in irregular bursts, each on its own, and close into fists as the adrenaline hits (his left a moment before his right)
        armL: { hand: [-252 + 5 * trL.x, 640 - 8 * br - 14 * tenseL + 4 * trL.y], ang: Math.PI / 2 + 0.1 + 0.03 * trL.x, curl: [0.78, 0.82, 0.86, 0.88].map((c, k) => clamp(c + 0.1 * tenseL + 0.05 * pv4mTwitch(t, 61 + k * 5))), tcurl: 0.6 + 0.25 * tenseL, tang: 0.3, spread: -0.12, bend: 0.32 },
        armR: { hand: [262 + 5 * trR.x, 656 - 8 * br - 14 * tense + 4 * trR.y], ang: Math.PI / 2 - 0.12 + 0.03 * trR.x, curl: [0.74, 0.8, 0.84, 0.86].map((c, k) => clamp(c + 0.12 * tense + 0.05 * pv4mTwitch(t, 83 + k * 5))), tcurl: 0.6 + 0.25 * tense, tang: 0.3, spread: -0.12, bend: -0.3 } };
    // the figure, drawn once into a buffer: shown as himself below the scan line, as glass above it
    const FB = pooled('pv3fig', W, H), fx = FB.getContext('2d'); const f = stCU(fx, cam, fo);
    // the figure fades out below the hips (the rig's torso is a column there)
    const hy0 = bd2Scr(cam, 1, 540, f.y + 760 * F0.s)[1], hy1 = bd2Scr(cam, 1, 540, f.y + 1060 * F0.s)[1], fade = c => { c.globalCompositeOperation = 'destination-in'; c.fillStyle = lg(c, 0, hy0 * c.canvas.height / H, 0, hy1 * c.canvas.height / H, [[0, 'rgba(0,0,0,1)'], [1, 'rgba(0,0,0,0)']]); c.fillRect(0, 0, c.canvas.width, c.canvas.height); c.globalCompositeOperation = 'source-over'; };
    fade(fx);
    if (scan < 1) {
        pv3PartyBg(ctx, cam, t, 'pv3b3bg', { warm: 0.35, blur: 8, depth: 0.35 }); ctx.fillStyle = 'rgba(6,10,18,0.4)'; ctx.fillRect(0, 0, W, H);
        ctx.drawImage(FB, 0, 0);
        // the party's low light: below the caption the frame falls into shadow (his hands hang there, out of the story)
        ctx.fillStyle = lg(ctx, 0, 1380, 0, 1640, [[0, 'rgba(4,6,12,0)'], [1, 'rgba(4,6,12,0.97)']]); ctx.fillRect(0, 1380, W, H - 1380);
    }
    ctx.save(); ctx.beginPath(); ctx.rect(0, 0, W, scanY); ctx.clip();
    // the plate: the drained room far behind, deep blue-black, fine ruled lines, a few drifting motes
    pv3PartyBg(ctx, cam, t, 'pv3b3bgc', { warm: 0, blur: 10, depth: 0.3 });
    ctx.fillStyle = rg(ctx, 540, 820, 100, 1300, [[0, 'rgba(10,22,46,0.82)'], [1, 'rgba(2,4,10,0.95)']]); ctx.fillRect(0, 0, W, H);
    layer(ctx, cam, 0.85, () => { ctx.strokeStyle = 'rgba(140,190,255,0.05)'; ctx.lineWidth = 1.4; for (let y = -400; y < 2400; y += 48) { ctx.beginPath(); ctx.moveTo(-500, y); ctx.lineTo(1600, y); ctx.stroke(); }
        ctx.strokeStyle = 'rgba(140,190,255,0.06)'; for (const r of [300, 480, 660]) { ctx.beginPath(); ctx.arc(540, 820, r, 0, TAU); ctx.stroke(); } });
    // the glass body: his own figure, desaturated and cooled, half transparent, with a soft fresnel edge
    const XB = pooled('pv3xr', W, H), xx = XB.getContext('2d');
    xx.filter = 'grayscale(1) brightness(1.15) contrast(0.85)'; xx.drawImage(FB, 0, 0); xx.filter = 'none'; xx.globalCompositeOperation = 'source-atop'; xx.fillStyle = 'rgba(90,150,240,0.55)'; xx.fillRect(0, 0, W, H); xx.globalCompositeOperation = 'source-over';
    ctx.save(); ctx.globalAlpha = 0.34; ctx.drawImage(XB, 0, 0); ctx.restore();
    const MB = pooled('pv3mask', W / 2, H / 2), mx = MB.getContext('2d'); mx.drawImage(FB, 0, 0, W / 2, H / 2); mx.globalCompositeOperation = 'source-in'; mx.fillStyle = '#8cc8ff'; mx.fillRect(0, 0, W / 2, H / 2); mx.globalCompositeOperation = 'source-over';
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.filter = 'blur(9px)'; ctx.globalAlpha = 0.22; ctx.drawImage(MB, 0, 0, W, H); ctx.filter = 'none'; ctx.restore();
    // the organs and the story of the alarm, in his torso space
    // the amygdala flares on the tapan (16.615) and pulses again on the claps; the signal steps down on the darbuka
    const alarm = clamp(pv3Env(t - B.flare, 0.02, 0.45) * 1.7 + 0.4 * smooth(span(t, B.flare, B.flare + 0.12)) * (1 - 0.6 * smooth(span(t, B.arrive, B.burst))) + 0.5 * pls(B.claps, t, 0.1));
    const sigU = pv3SigU(t), sigP = pv3PolyAt(PV3_SIG[1], sigU), sfl = pv3SigFlash(t);
    const fire = clamp(pv3Env(t - B.arrive, 0.02, 0.3) * 1.5 + 0.55 * smooth(span(t, B.arrive, B.arrive + 0.1)) + 0.5 * pv3Env(t - B.burst, 0.02, 0.2));
    const gold = smooth(span(t, B.burst, B.burst + 0.45)), xr = smooth(span(t, PV3_T.anat + 0.04, PV3_T.anat + 0.36));
    layer(ctx, cam, 1, () => {
        ctx.save(); ctx.translate(f.x, f.y); ctx.scale(F0.s, F0.s);
        pv3Bones(ctx, xr);
        pv3Lungs(ctx, xr, br);
        pv3Branches(ctx, xr, gold);
        pv3Vessels(ctx, xr * 0.9, gold);
        pv3Nerves(ctx, xr, sigU > 0 ? sigP[1] : -1e3, sfl, t);
        pv3Kidneys(ctx, xr, fire, t);
        ctx.save(); ctx.translate(0, 26 * tense); pv3Brain(ctx, xr, alarm, t); pv3AlarmRings(ctx, t, [B.flare].concat(B.claps)); ctx.restore();
        pv3Muscles(ctx, tense, t);
        pv3Signal(ctx, sigU, (1 - smooth(span(t, B.arrive + 0.1, B.burst))) * xr, sfl);
        pv3Adrenaline(ctx, t - B.burst, smooth(span(t, B.burst, B.burst + 0.06)), t);
        pv3Heart(ctx, PV3A.heart[0], PV3A.heart[1], 0.6, b, xr, t);
        ctx.restore();
    });
    pv3Ecg(ctx, t, xr);
    ctx.restore();
    // the scan line itself
    if (scan > 0 && scan < 1) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = lg(ctx, 0, scanY - 70, 0, scanY + 6, [[0, 'rgba(120,190,255,0)'], [0.85, 'rgba(150,210,255,0.45)'], [1, 'rgba(240,250,255,0.95)']]); ctx.fillRect(0, scanY - 70, W, 76); ctx.restore(); }
    vignette(ctx, 0.15 + 0.25 * b, '40,0,6');
}, { post: { grade: 'rgba(80,120,190,0.3)', vig: 0.9, grain: 0.07, bloom: 0.16 }, name: 'B3 the body\'s alarm: the anatomical plate' });

// ---------------------------------------------------------------- B4: his shoulders rise and lock; Mia across the table
// over his shoulder: he sits at the near edge of the table, turned toward his daughter; Mia stands across the table,
// soft, behind the cake and its candles, looking at him. The room, the table, the cake and Mia are laid out exactly as in
// B5's POV (PV3_ROOM), only seen from beside and behind him, so the two shots agree
const PV3_ROOM = { mia: { cx: 440, cy: 800, s: 0.7 }, cakeX: 640 };
// V4: he looks at her and tries to hold it; a dry swallow (0.16-0.5 s: the lips close, the chin dips and comes back); his eyes
// dart away to a noise in the room (0.5 s, behind a blink) and back to her (0.7 s), then drop as the shoulders lock
const PV3_B4_DAD = [[0, { browIn: 0.9, browUp: 0.35, wide: 0.25, pupil: 0.6, open: 1.12, jaw: 0.06, press: 0.4, pallor: 0.32, sweat: 0.7, lookX: -0.5, lookY: 0.1, yaw: -0.36, pitch: 0.08, roll: 0.03, neck: 0.5, nostril: 0.6 }],
    [0.46, {}], [0.52, { lookX: 0.2, lookY: -0.04, wide: 0.4, browUp: 0.5 }, { shape: 'snap' }], [0.66, {}], [0.72, { lookX: -0.46, lookY: 0.1, wide: 0.3, browUp: 0.4 }, { shape: 'snap' }],
    [PV3_T.lock - PV3_T.sh - 0.15, { press: 0.6, neck: 0.8, pitch: 0.12 }], [PV3_T.lock - PV3_T.sh + 0.12, { press: 0.9, neck: 1, browIn: 1, pitch: 0.18, roll: 0.05, lookY: 0.3, lookX: -0.35, jaw: 0 }, { shape: 'settle' }]];
// V4: Mia is happy and has not noticed: she beams down at her candles, bouncing on her toes; her eyes come up to her
// dad (0.55 s), her head follows a moment later; only at the end does the smile begin to soften (she is just starting to look)
const PV3_B4_MIA = [[0, { smile: 0.95, cheek: 0.8, browUp: 0.35, browIn: 0, open: 1.1, squint: 0.25, lookX: 0.3, lookY: 0.42, yaw: 0.08, pitch: 0.1, roll: -0.05, jaw: 0.22 }],
    [0.3, { roll: 0.03, jaw: 0.3, lookX: 0.22 }], [0.49, {}], [0.55, { lookX: 0.52, lookY: -0.02, open: 1.25, squint: 0.1 }, { shape: 'snap' }], [0.72, { yaw: 0.2, pitch: 0, roll: 0.07, jaw: 0.16 }, { shape: 'settle' }],
    [1.05, { smile: 0.9, cheek: 0.7 }], [1.36, { smile: 0.62, cheek: 0.4, browUp: 0.7, browIn: 0.12, jaw: 0.1, squint: 0, open: 1.34 }]];
// Mia's arms: at her sides, her small hands by the table edge (child proportions: the st2 rig scales them with her)
function pv4mMiaArms(t, tw) { const G = st2TorsoPts(PT_MIA, { twist: tw }), a = sd => ({ hand: [(sd < 0 ? G.L.joint[0] : G.R.joint[0]) + sd * 8 + 3 * noise1(t * 1.1, 5 + sd), 590 + 6 * noise1(t * 0.9, 8 + sd)], ang: Math.PI / 2 + sd * 0.04, curl: [0.3, 0.35, 0.4, 0.42], tcurl: 0.25, tang: 0.4, bend: -sd * 0.16 });
    return { armL: a(-1), armR: a(1) }; }
// V4 r2: the father's near (screen-left) arm in the over-the-shoulder shot, in his torso space (stFig's preArms hook).
// A full adult sleeve in front of the torso: a rounded deltoid that continues the shoulder line, the upper arm down his
// side, a bent elbow with folds, the forearm going forward and down to the table, a buttoned cuff, the bare wrist, and
// the same fist as B1 (az_grip's wrap hand, about as wide as his jaw) clenched in the tablecloth where it hangs off the
// near edge: the cloth is gathered in the fist and pulled into tension folds up to the edge. The fist stays on the cloth;
// the shoulder and elbow rise above it as he locks.
function pv4mDadArm(ctx, res, t, o) {
    const G = res.G, P = PT_DAD, c0 = P.sleeve, tr = o.tr, J = [G.L.joint[0] - 12, G.L.joint[1] + 14], up = 70 - G.L.joint[1];
    const E = [-300 + 2 * tr.x, 300 - 0.55 * up + 1.5 * tr.y], C = [-508 + 3.2 * tr.x, 452 + 2.4 * tr.y], hs = 1.55, g = clamp(0.86 + 0.1 * o.lock + 0.04 * tr.k);
    const dk = ttHex(mix(c0, '#000000', 0.4)), lt_ = ttHex(mix(c0, '#ffffff', 0.08)), rm = ttHex(mix(c0, '#ffd8a0', 0.2));
    ctx.save(); ctx.lineJoin = 'round'; ctx.lineCap = 'round';
    // ---- the cloth: gathered in the fist like a grabbed curtain. From the upper end of the bunch it fans out up to the
    // table edge (a lighter wedge on the shadowed drop, with pulled folds); from the lower end a short tail hangs down
    { const dn = Math.hypot(C[0] - E[0], C[1] - E[1]) || 1, nx = (E[0] - C[0]) / dn, ny = (E[1] - C[1]) / dn, dd = (ny * -0.59 - nx * -0.81) >= 0 ? [ny, -nx] : [-ny, nx];
        const Pu = [C[0] + dd[0] * 84, C[1] + dd[1] * 84], Pd = [C[0] - dd[0] * 84, C[1] - dd[1] * 84], yT = 150, xl = Pu[0] - 170, xr = Pu[0] + 190, cl = '226,204,166';
        ctx.fillStyle = lg(ctx, 0, Pu[1], 0, yT, [[0, `rgba(${cl},0.5)`], [0.5, `rgba(${cl},0.26)`], [1, `rgba(${cl},0.1)`]]);
        ctx.beginPath(); ctx.moveTo(Pu[0] - 30, Pu[1] + 14); ctx.quadraticCurveTo(Pu[0] - 70, (Pu[1] + yT) / 2, xl, yT); ctx.lineTo(xr, yT); ctx.quadraticCurveTo(Pu[0] + 60, (Pu[1] + yT) / 2 + 30, Pu[0] + 40, Pu[1] + 34); ctx.closePath(); ctx.fill();
        const r = rngFrom(977); for (let i = 0; i < 6; i++) { const u = i / 5, x1 = lerp(xl + 20, xr - 20, u), x0 = Pu[0] + lerp(-22, 30, u), y0 = Pu[1] + lerp(10, 28, u), bx = (r() - 0.5) * 24;
            ctx.strokeStyle = lg(ctx, x0, y0, x1, yT, [[0, 'rgba(24,12,8,0.6)'], [1, 'rgba(24,12,8,0)']]); ctx.lineWidth = 13 + 6 * r(); ctx.beginPath(); ctx.moveTo(x0 + 8, y0); ctx.quadraticCurveTo((x0 + x1) / 2 + bx + 8, (y0 + yT) / 2, x1 + 8, yT); ctx.stroke();
            ctx.strokeStyle = lg(ctx, x0, y0, x1, yT, [[0, `rgba(240,222,190,${0.55 * g})`], [0.7, 'rgba(240,222,190,0.14)'], [1, 'rgba(240,222,190,0)']]); ctx.lineWidth = 5 + 3 * r(); ctx.beginPath(); ctx.moveTo(x0, y0); ctx.quadraticCurveTo((x0 + x1) / 2 + bx, (y0 + yT) / 2, x1, yT); ctx.stroke(); }
        // the tail below the fist
        ctx.fillStyle = lg(ctx, 0, Pd[1], 0, Pd[1] + 190, [[0, `rgba(${cl},0.5)`], [1, `rgba(${cl},0)`]]); ctx.beginPath(); ctx.moveTo(Pd[0] - 34, Pd[1] - 20); ctx.quadraticCurveTo(Pd[0] - 40, Pd[1] + 90, Pd[0] - 80, Pd[1] + 200); ctx.lineTo(Pd[0] + 90, Pd[1] + 200); ctx.quadraticCurveTo(Pd[0] + 40, Pd[1] + 80, Pd[0] + 30, Pd[1] - 30); ctx.closePath(); ctx.fill();
        for (const k of [-0.5, 0.1, 0.6]) { ctx.strokeStyle = lg(ctx, 0, Pd[1], 0, Pd[1] + 180, [[0, 'rgba(24,12,8,0.5)'], [1, 'rgba(24,12,8,0)']]); ctx.lineWidth = 9; ctx.beginPath(); ctx.moveTo(Pd[0] + k * 26, Pd[1]); ctx.quadraticCurveTo(Pd[0] + k * 50, Pd[1] + 90, Pd[0] + k * 110, Pd[1] + 190); ctx.stroke(); } }
    // ---- the upper arm: ink, then the sleeve shaded across its axis (shadow on the body side, a warm rim toward the candles)
    const caps = [[J[0], J[1], 80, E[0], E[1], 63]];
    ctx.save(); ctx.globalAlpha = 0.22; ctx.fillStyle = '#0a0606'; b5Cap(ctx, J[0] + 16, J[1] + 22, 80, E[0] + 16, E[1] + 14, 63); ctx.fill(); ctx.restore();   // its shadow on his side
    ctx.fillStyle = ST2_INK; b5Cap(ctx, J[0], J[1], 80, E[0], E[1], 63, 3); ctx.fill();
    { const q = caps[0], an = Math.atan2(q[4] - q[1], q[3] - q[0]), n = [Math.cos(an + Math.PI / 2), Math.sin(an + Math.PI / 2)], mx = (q[0] + q[3]) / 2, my = (q[1] + q[4]) / 2, r = 80, sg = n[0] < 0 ? 1 : -1;   // lit side = screen left
        ctx.fillStyle = lg(ctx, mx - n[0] * sg * r, my - n[1] * sg * r, mx + n[0] * sg * r, my + n[1] * sg * r, [[0, dk], [0.42, c0], [0.82, lt_], [1, rm]]); b5Cap(ctx, q[0], q[1], q[2], q[3], q[4], q[5]); ctx.fill();
        ctx.save(); b5Cap(ctx, q[0], q[1], q[2], q[3], q[4], q[5]); ctx.clip();
        ctx.fillStyle = lg(ctx, 0, J[1] - 80, 0, E[1] + 60, [[0, 'rgba(255,216,160,0.1)'], [0.3, 'rgba(0,0,0,0)'], [1, 'rgba(8,6,10,0.3)']]); ctx.fillRect(-700, -200, 900, 900);
        // the armhole seam round the top of the sleeve, two long folds down the arm, pulled folds toward the elbow
        ctx.strokeStyle = shadeA(c0, 0.55, 0.5); ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(J[0] - 84, J[1] + 26); ctx.quadraticCurveTo(J[0] - 10, J[1] - 34, J[0] + 84, J[1] + 40); ctx.stroke();
        ctx.strokeStyle = tintA(c0, 0.3, 0.22); ctx.lineWidth = 2; ctx.setLineDash([6, 5]); ctx.beginPath(); ctx.moveTo(J[0] - 84, J[1] + 34); ctx.quadraticCurveTo(J[0] - 10, J[1] - 26, J[0] + 84, J[1] + 48); ctx.stroke(); ctx.setLineDash([]);
        for (const [k, a, w] of [[-0.4, 0.3, 5], [0.28, 0.24, 4], [0.62, 0.18, 3.5]]) { ctx.strokeStyle = shadeA(c0, 0.5, a); ctx.lineWidth = w; ctx.beginPath(); ctx.moveTo(lerp(q[0], q[3], 0.2) + n[0] * 80 * k, lerp(q[1], q[4], 0.2) + n[1] * 80 * k); ctx.quadraticCurveTo(lerp(q[0], q[3], 0.55) + n[0] * 74 * (k + 0.12), lerp(q[1], q[4], 0.55) + n[1] * 74 * (k + 0.12), lerp(q[0], q[3], 0.92) + n[0] * 60 * k * 0.7, lerp(q[1], q[4], 0.92) + n[1] * 60 * k * 0.7); ctx.stroke(); }
        ctx.restore(); }
    // ---- forearm, cuff, wrist and fist (hand space: origin at the fist, hs torso units per hand unit)
    ctx.save(); ctx.translate(C[0], C[1]); ctx.scale(hs, hs);
    const anc = [(E[0] - C[0]) / hs, (E[1] - C[1]) / hs], al = Math.hypot(anc[0], anc[1]) || 1, n = [anc[0] / al, anc[1] / al], d = [n[1], -n[0]].map(v => (n[1] * -0.59 + -n[0] * -0.81) >= 0 ? v : -v);
    const lens = [0.95, 1, 0.97, 0.8].map((l, k) => l + 0.03 * pv4mTwitch(t, 131 + k * 5) * (0.5 + 0.5 * tr.b));
    const W = { c: [0, 0], d, n, R: 17 + 5 * g, fw: 19, sp: 19.5, L: [32, 26], kn: 3, palmL: 62, lift: 30, g: smooth(g), lens, skew: 1.0 * pv4mTwitch(t, 151), skin: PT_SKIN, young: false, tendon: 0.4 + 0.5 * g, anchor: anc, forearmR: 28, inkW: 1.6, ink: 'rgba(60,30,22,0.9)', thumb: 'tuck', thumbSide: -1, aoOff: [-1.5, 2.5], sleeve: pv3Cuff, screenLight: [-0.6, -0.8] };
    W.light = azGripLight(ctx, W.screenLight); const Gh = azWrapGeom(W);
    ctx.save(); ctx.filter = 'sepia(0.55) brightness(0.8)'; pv3ClothRoll(ctx, W, Gh.half, g); ctx.restore();
    azWrapHand(ctx, W, 'under');
    ctx.save(); ctx.filter = 'blur(6px)'; ctx.translate(5, 8); ctx.fillStyle = 'rgba(20,8,4,0.45)'; azWrapDorsum(ctx, W, Gh, 5); ctx.fill(); ctx.restore();   // the fist's shadow on the cloth
    azWrapHand(ctx, W, 'over');
    for (const f of Gh.F) { const q = azGripPt(W, f.u, Gh.kv + 2); ctx.fillStyle = rg(ctx, q[0], q[1], 0, f.r0 * 0.9, [[0, `rgba(255,236,222,${0.4 * clamp((g - 0.7) / 0.3)})`], [1, 'rgba(255,236,222,0)']]); ctx.beginPath(); ctx.arc(q[0], q[1], f.r0, 0, TAU); ctx.fill(); }   // white knuckles
    ctx.restore();
    // ---- the elbow: the sleeve bunches on the inside of the bend
    { const u1 = Math.atan2(J[1] - E[1], J[0] - E[0]), u2 = Math.atan2(C[1] - E[1], C[0] - E[0]), mid = Math.atan2(Math.sin(u1) + Math.sin(u2), Math.cos(u1) + Math.cos(u2)), inn = [E[0] + Math.cos(mid) * 34, E[1] + Math.sin(mid) * 34];
        ctx.save(); ctx.beginPath(); ctx.arc(E[0], E[1], 61, 0, TAU); ctx.clip();
        for (const dA of [-0.7, -0.25, 0.25, 0.7]) { ctx.strokeStyle = shadeA(c0, 0.6, 0.5); ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(inn[0], inn[1]); ctx.quadraticCurveTo(inn[0] - Math.cos(mid + dA) * 26, inn[1] - Math.sin(mid + dA) * 26, inn[0] - Math.cos(mid + dA * 1.5) * 62, inn[1] - Math.sin(mid + dA * 1.5) * 62); ctx.stroke(); }
        ctx.restore(); }
    ctx.restore();
}
shot(PV3_T.sh, PV3_T.pov, (ctx, lt, t, dur) => {
    const b = pv3Beat(t), tr = pv4mTrem(t, 13), br = pv4mPant(t, 17), pre = smooth(span(t, PV3_T.sh, PV3_T.lock - 0.05)), snap = backOut(span(t, PV3_T.lock - 0.02, PV3_T.lock + 0.12)), rise = 0.3 * pre + 0.7 * snap, lock = smooth(span(t, PV3_T.lock - 0.05, PV3_T.lock + 0.1));
    const punch = 1 + pv3Kick(t, 0.007) + 0.012 * pv3Env(t - PV3_T.lock, 0.02, 0.2);
    // the far side of the table (room, Mia, cake), in soft focus; the same world layout as B5, seen from his right
    const cb = stCam([[0, { x: 236, y: -40, z: 1.02, r: 0 }], [dur, { x: 226, y: -48, z: 1.06, r: 0 }]], lt, t, 0), camB = Object.assign({}, cb, { z: cb.z * punch });
    const room = { warm: 0.78, popT: 0, lit: 7, t, cakeX: PV3_ROOM.cakeX, guests: [0, 1, 2, 3] };
    soft(ctx, 'pv3b4far', 4.5, x => { layer(x, camB, 0.6, () => ptRoomBack(x, t, room));
        // her own life: two little bounces on her toes (not on his beat), the pigtails and crown following late, quick blinks
        const bn = Math.max(0, Math.sin(Math.PI * span(lt, 0.06, 0.34))) + 0.7 * Math.max(0, Math.sin(Math.PI * span(lt, 0.36, 0.6))), bnP = Math.max(0, Math.sin(Math.PI * span(lt, 0.14, 0.42))) + 0.7 * Math.max(0, Math.sin(Math.PI * span(lt, 0.44, 0.68)));
        const mex = azEx(PV3_B4_MIA, lt, [0.2, 0.92]); mex.bob = -0.5 * (bn - bnP); mex.hairLag = (mex.hairLag || 0) + 0.5 * (bn - bnP);
        stCU(x, camB, Object.assign({ P: PT_MIA, ex: mex, Lt: PT_LT.party, t, cx: PV3_ROOM.mia.cx + 5 * smooth(span(lt, 0.6, 1.0)), cy: PV3_ROOM.mia.cy - 13 * bn, s: PV3_ROOM.mia.s, twist: 0.12 + 0.06 * smooth(span(lt, 0.62, 0.95)), lean: 0.01 + 0.012 * smooth(span(lt, 0.7, 1.1)), breathK: 1 }, pv4mMiaArms(t, 0.12)));
        layer(x, camB, 1, () => ptTable(x, t, room)); });
    bd2Light(ctx, col(mix('#262a36', '#3a2a26', 0.78)), ptRoomLights(camB, room));
    // the candles' glow carries through the blur
    for (let k = 0; k < 7; k++) { const p = bd2Scr(camB, 1, PV3_ROOM.cakeX + (k - 3) * 34, 1000 - 6 * Math.abs(k - 3)); glow(ctx, p[0], p[1], 46 * (1 + 0.15 * b), '#ffc070', 0.1); }
    // him, sharp, in the foreground at the right: turned toward her, his near shoulder to us
    const cf = stCam([[0, { x: 0, y: 20, z: 1.0, r: 0 }], [dur, { x: 10, y: 6, z: 1.05, r: 0.003 }]], lt, t, 0), camF = Object.assign({}, cf, { z: cf.z * punch });
    const ex = azEx(PV3_B4_DAD, lt, [0.43, 1.1]); ex.spasm = 0.07 + 0.14 * tr.k + 0.1 * lock; ex.shoulders = 0.4 + 0.5 * rise;
    // the swallow: lips shut, the chin dips, the throat works, back up; then short breaths through the nose, the jaw clenching on the lock
    const sw = span(lt, 0.16, 0.5), swA = Math.sin(Math.PI * sw), gulp = Math.sin(Math.PI * span(lt, 0.26, 0.42)), inh = smooth(clamp(br * 1.4));
    ex.jaw = (ex.jaw || 0) * (1 - swA) + 0.07 * (1 - inh) * (1 - lock) * (1 - swA); ex.press = Math.max(ex.press || 0, 0.85 * swA); ex.pitch = (ex.pitch || 0) + 0.07 * gulp + 0.02 * br; ex.chew = 0.45 * gulp + 0.8 * lock * (0.8 + 0.2 * noise1(t * 9, 5));
    ex.nostril = 0.4 + 0.6 * inh; ex.flare = 0.8 * inh; ex.hairLag = (ex.hairLag || 0) - 0.9 * pv3Env(t - PV3_T.lock, 0.03, 0.16) + 0.4 * tr.x; ex.roll = (ex.roll || 0) + 0.01 * noise1(t * 1.4, 23);
    // the shoulders creep up, then snap up and lock on the tapan (20.308): about 35 px, the neck shortening as the head sinks
    // V4: the two shoulders do not rise as one: the near one leads the creep and the far one catches up on the snap; both ride the breath
    const sh = 0.05 + 0.28 * pre + 0.62 * snap + 0.04 * tr.x * lock + 0.07 * br * (1 - 0.6 * lock), shN = 0.07 + 0.3 * smooth(span(t, PV3_T.sh - 0.1, PV3_T.lock - 0.16)) + 0.58 * backOut(span(t, PV3_T.lock - 0.05, PV3_T.lock + 0.1)) + 0.05 * tr.y * lock + 0.07 * pv4mPant(t - 0.05, 17) * (1 - 0.6 * lock);
    stCU(ctx, camF, { P: PT_DAD, ex, Lt: ptLt(PT_LT.party, PT_LT.numb, 0.35 + 0.25 * lock), t, cx: 880 + tr.x * 2, cy: 660 + tr.y, s: 1.3, twist: -0.32, lean: -0.02 - 0.012 * pre - 0.01 * snap, armR: null,
        // V4 r2: his near arm, drawn here as an adult arm in front of the torso (pv4mDadArm), the fist gripping the hanging tablecloth
        armL: null, preArms: (c, res) => pv4mDadArm(c, res, t, { tr, rise, lock }),
        breath: br * (1 - 0.6 * lock), breathK: 1.6, shrugL: shN, shrugR: sh, head: { dy: 6 * pre + 16 * snap } });
    ctx.fillStyle = `rgba(6,10,20,${0.04 + 0.14 * lock})`; ctx.fillRect(0, 0, W, H);
    vignette(ctx, 0.15 + 0.35 * b, '50,0,4');
}, { post: { grade: t => `rgba(${Math.round(lerp(200, 130, smooth(span(t, PV3_T.sh, PV3_T.pov))))},${150},${Math.round(lerp(130, 180, smooth(span(t, PV3_T.sh, PV3_T.pov))))},0.24)`, vig: 0.92, grain: 0.075, bloom: 0.1 }, name: 'B4 over his shoulder: Mia across the table; his shoulders rise and lock' });

// ---------------------------------------------------------------- B5: his POV, the room will not hold still
// V4: continuing B4: she is looking at him now, the smile still there but fading into a small puzzled look (not yet worry:
// that belongs to the film's last scene)
const PV3_B5_MIA = [[0, { smile: 0.6, cheek: 0.4, browUp: 0.7, browIn: 0.12, open: 1.34, lookX: 0.02, lookY: 0.03, yaw: 0.02, roll: 0.04, jaw: 0.1 }],
    [0.3, { smile: 0.42, cheek: 0.2, roll: 0.08, browIn: 0.3 }, { shape: 'settle' }], [0.7, { smile: 0.2, cheek: 0.05, browUp: 0.9, browIn: 0.45, jaw: 0.12, open: 1.4, roll: 0.1, pitch: -0.03 }]];
shot(PV3_T.pov, PV3_T.hit2, (ctx, lt, t, dur) => {
    const b = pv3Beat(t), h1 = span(t, PV3_T.hit1, PV3_T.hit1 + 0.001), d1 = t - PV3_T.hit1, lurch = d1 >= 0 ? Math.exp(-d1 / 0.18) : 0;
    const warm = lerp(0.78, 0.25, h1 * (1 - 0.3 * Math.exp(-Math.max(0, d1) / 0.1))), sway = noise1(t * 1.7, 31);
    const cam = { x: -30 + 24 * sway, y: -60 + 10 * noise1(t * 1.3, 37), z: 1.18 + 0.04 * Math.sin(lt * 3) + 0.03 * b, r: 0.02 * sway + 0.03 * lurch * (d1 >= 0 ? 1 : 0) };
    const SB = pooled('pv3pov', W, H), sx = SB.getContext('2d'), room = { warm, popT: 0, lit: 7, t, cakeX: PV3_ROOM.cakeX, guests: [0, 1, 2, 3] };
    layer(sx, cam, 0.6, () => ptRoomBack(sx, t, room));
    stCU(sx, cam, Object.assign({ P: PT_MIA, ex: azEx(PV3_B5_MIA, lt, [0.46]), Lt: PT_LT.party, t, cx: PV3_ROOM.mia.cx, cy: PV3_ROOM.mia.cy, s: PV3_ROOM.mia.s, twist: 0.05, lean: 0.01 + 0.015 * smooth(span(lt, 0.2, 0.6)), breathK: 1 }, pv4mMiaArms(t, 0.05)));
    layer(sx, cam, 1, () => ptTable(sx, t, room));
    bd2Light(sx, col(mix('#262a36', '#3a2a26', warm)), ptRoomLights(cam, room));
    // the eyes cannot focus: the frame swims and blurs with each breath, splits into two, the lights halo
    const swim = 0.5 + 0.5 * Math.sin(lt * 7.5 - 1.2), blurPx = 0.4 + 3.2 * swim + 9 * lurch, split = 6 + 18 * (0.5 + 0.5 * Math.sin(lt * 5.1 - 0.6)) + 60 * lurch;
    ctx.save(); ctx.filter = `blur(${blurPx.toFixed(1)}px)`; ctx.drawImage(SB, -split * 0.4, 0); ctx.globalAlpha = 0.42; ctx.drawImage(SB, split * 0.6, -split * 0.1); ctx.restore();
    // the candle flames bloom into halos (both images)
    for (const dx of [-0.4, 0.6]) for (let k = 0; k < 7; k++) { const p = bd2Scr(cam, 1, PV3_ROOM.cakeX + (k - 3) * 34, 1000 - 6 * Math.abs(k - 3)); glow(ctx, p[0] + dx * split, p[1], (60 + 40 * swim + 110 * lurch) * (1 + 0.2 * b), '#ffc070', (dx < 0 ? 0.11 : 0.07) + 0.08 * lurch); }
    // V4: his own blink, seen from inside (a quick, hard one at 0.2 s, well before the first hit): soft lids close from above and below
    { const bl = azBlinkAt(lt, 0.2, 0.15); if (bl > 0.01) { const c = 0.86 * bl, yT = H * 0.56 * c, yB = H - H * 0.5 * c; ctx.save(); ctx.filter = 'blur(26px)'; ctx.fillStyle = '#080404';
        ctx.beginPath(); ctx.moveTo(-100, -200); ctx.lineTo(W + 100, -200); ctx.lineTo(W + 100, yT - 90); ctx.quadraticCurveTo(540, yT + 60, -100, yT - 90); ctx.closePath(); ctx.fill();
        ctx.beginPath(); ctx.moveTo(-100, H + 200); ctx.lineTo(W + 100, H + 200); ctx.lineTo(W + 100, yB + 70); ctx.quadraticCurveTo(540, yB - 50, -100, yB + 70); ctx.closePath(); ctx.fill(); ctx.restore(); } }
    // tunnel vision: the edges darken with every beat
    vignette(ctx, 0.35 + 0.4 * b + 0.3 * lurch, '10,4,12');
    if (d1 >= 0 && d1 < 0.12) flash(ctx, 0.35 * (1 - d1 / 0.12), '235,240,255');
}, { post: { grade: t => { const c = smooth(span(t, PV3_T.hit1 - 0.05, PV3_T.hit1 + 0.2)); return `rgba(${Math.round(lerp(210, 90, c))},${Math.round(lerp(150, 130, c))},${Math.round(lerp(110, 200, c))},0.26)`; }, vig: 0.95, grain: 0.08, bloom: 0.14 }, name: 'B5 his POV: the party swims and doubles' });

// ---------------------------------------------------------------- B6: his eye; the war in the pupil; we fall in
const PV3_B6_DAD = [[0, { browIn: 0.9, browUp: 0.8, wide: 0.55, pupil: 1, open: 1.4, jaw: 0.14, pallor: 0.4, sweat: 0.8, lookX: 0, lookY: 0, yaw: -0.04, pitch: 0, roll: 0.02, blink: 0 }]];
shot(PV3_T.hit2, PV3_T.end, (ctx, lt, t, dur) => {
    const u = lt / dur, dive = easeIn(span(lt, dur - 0.34, dur), 3), b = pv3Beat(t), tr = pv3Trem(t, 19);
    const S = 1.92, eyeX = 585 + 64 * S * 1.02, eyeY = 842;
    // a close-up of his eyes at the rig's own scale (as the opening's A3): the eyes high in the frame, the beard above the
    // caption band; a slow push, then the fall into his left pupil (screen right) on the last 0.34 s
    const z = lerp(1.62, 1.8, smooth(u)) + dive * 16;
    const lift = 410 * (1 - dive), cam = { x: eyeX - 540 - 118 * (1 - dive) + tr.x * 0.6, y: eyeY - 960 + lift / z + tr.y * 0.5, z: z * (1 + 0.015 * b), r: 0.006 };
    pv3PartyBg(ctx, cam, t, 'pv3b6bg', { warm: 0.1, blur: 7, depth: 0.35 }); ctx.fillStyle = 'rgba(4,8,16,0.5)'; ctx.fillRect(0, 0, W, H);
    const ex = azEx(PV3_B6_DAD, lt, []); ex.spasm = 0.06;
    const war = 0.6 + 0.4 * smooth(span(lt, 0, 0.2));
    ptWithEyeFx((c, ix, iy, R, sd) => { if (typeof pwWarEye === 'function') pwWarEye(c, ix, iy, R, war, t); }, () =>
        stCU(ctx, cam, { P: PT_DAD, ex, Lt: ptLt(PT_LT.numb, PT_LT.beams, 0.3), t, cx: 585, cy: 835, s: S, armL: null, armR: null, breath: 0.6, breathK: 0.5 }));
    // the fire light from the pupil spills out, then everything is that light
    const [sx, sy] = bd2Scr(cam, 1, eyeX, eyeY);
    glow(ctx, sx, sy, 380 + 240 * b, '#ff9a48', 0.18 + 0.2 * b);
    if (dive > 0) { glow(ctx, sx, sy, 300 + 2600 * dive, '#ffc890', clamp(dive * 1.4)); flash(ctx, clamp((dive - 0.5) / 0.5) * 0.9, '255,214,160'); }
    if (lt < 0.1) flash(ctx, 0.4 * (1 - lt / 0.1), '255,220,180');
}, { post: { grade: t => { const w = smooth(span(t, PV3_T.end - 0.3, PV3_T.end)); return `rgba(${Math.round(lerp(90, 255, w))},${Math.round(lerp(120, 170, w))},${Math.round(lerp(190, 90, w))},0.3)`; }, vig: 0.95, grain: 0.08, bloom: 0.12 }, name: 'B6 his eye: the war in the pupil' });

// ---------------------------------------------------------------- captions (this section owns 14.769-22.154)
{
    const prev = window.ptCaptions;
    window.ptCaptions = () => {
        prev && prev();
        // this section owns the text from 14.769 to 22.154: an earlier caption that would still be on screen here (the
        // opening's own copy of "His heart starts racing.") gives way to these three
        // (if the opening already brings "His heart..." in on its last shot, this caption keeps that entry time)
        // the last one clears before the fall into the eye (21.81), so no text sits over his mouth as the face grows
        let heart0 = 14.93;
        for (let i = CAPS.length - 1; i >= 0; i--) { const c = CAPS[i]; if (c.t1 > PV3_T.a + 0.05 && c.t0 < PV3_T.end) { if (c.lines.join(' ').includes('heart') && c.t0 > 13.3 && c.t0 < heart0) heart0 = c.t0; CAPS.splice(i, 1); } }
        cap(heart0, 17.05, ['His heart', 'starts racing.'], ['heart', 'racing'], { hlCol: '#ff5a46' });
        cap(17.16, 19.27, ['His body prepares', 'for danger.'], ['danger'], { hlCol: '#ff5a46' });
        cap(19.52, 21.8, ['Even though', 'he\'s safe.'], ['safe'], { hlCol: '#f2c063' });
    };
}
