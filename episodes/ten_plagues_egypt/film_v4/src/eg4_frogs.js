// ============================================================================
// THE TEN PLAGUES OF EGYPT · V4 frogs. Modelled on the frog of the Nile delta (the Mascarene ridged frog): olive to
// brown back with dark blotches, a pale stripe down the spine, raised ridges along the flanks, a cream belly, dark
// bands across the legs, a gold iris with a horizontal pupil, a round eardrum behind the eye, webbed hind feet, and
// the wet sheen of amphibian skin. Painted with the same material system as the people and the cattle.
//
// Two views: side (frog faces +x) and front (frog faces the camera). Space: snout-vent length 100, ground y = 0.
// Hop cycle (phase 0..1): sit → crouch (anticipation) → launch (hind legs extend, body stretches) → flight (arms
// reach forward) → landing (arms take the weight, body squashes) → settle. hopArc() gives the jump trajectory.
// Life: the throat pumps, the flanks breathe, the eyes blink by sinking. For crowds, sprites are cached per variant,
// view and pose frame (deterministic; the cache only saves time).
// ============================================================================
'use strict';
const FROG = {};
FROG.VAR = [
    { back: '#6f7a3a', spot: '#2e3214', stripe: '#c8c27a', belly: '#e8dfc0', leg: '#5f6a30', band: '#2a2e12', iris: '#d8a838' },
    { back: '#7c6a3c', spot: '#352816', stripe: '#d4c08a', belly: '#eadcbc', leg: '#6c5a32', band: '#2e2210', iris: '#e0b040' },
    { back: '#56683a', spot: '#22301a', stripe: '#b8c47a', belly: '#e2dcc0', leg: '#4c5c30', band: '#1e2812', iris: '#cfa030' },
    { back: '#8a7448', spot: '#3c2c18', stripe: '#e0cc98', belly: '#ece0c4', leg: '#7a6440', band: '#30220e', iris: '#e4b44a' },
    { back: '#5c5a36', spot: '#262410', stripe: '#c4bc80', belly: '#e4dcbc', leg: '#504e2e', band: '#20200c', iris: '#d2a43c' },
];
// pose from the hop phase: body pitch, body stretch, leg angles; side view
FROG.pose = function (ph) {
    ph = ((ph % 1) + 1) % 1;
    // keys: [phase, pitch(rad, + = nose up), lift, stretch, hipFold (0 folded .. 1 extended), arm (0 down .. 1 forward), squash]
    const K = [[0, 0.42, 0, 1, 0, 0, 0], [0.08, 0.3, -3, 0.96, -0.12, 0, 0.12], [0.16, 0.18, 4, 1.12, 0.75, 0.5, 0], [0.28, 0.05, 10, 1.18, 1, 0.9, 0],
               [0.5, -0.12, 10, 1.12, 0.85, 1, 0], [0.62, -0.32, 6, 1.0, 0.45, 0.85, 0], [0.7, -0.1, 0, 0.92, 0.15, 0.2, 0.28], [0.82, 0.3, 0, 0.98, 0, 0, 0.05], [1, 0.42, 0, 1, 0, 0, 0]];
    let i = 0; while (i < K.length - 2 && ph > K[i + 1][0]) i++;
    const a = K[i], b = K[i + 1], f = smooth(clamp((ph - a[0]) / (b[0] - a[0])));
    const v = a.map((x, j) => lerp(x, b[j], f));
    return { pitch: v[1], lift: v[2], stretch: v[3], hip: v[4], arm: v[5], squash: v[6], air: ph > 0.16 && ph < 0.68 };
};
// the jump: from (x0,y0) to (x1,y1) over [t0,t1] with a parabolic arc of height h; returns position + phase
FROG.hopArc = function (t, t0, dur, x0, y0, x1, y1, h) {
    const u = (t - t0) / dur;                // the jump occupies phase 0.16..0.68 of the hop cycle
    const ph = clamp(u, 0, 0.9999);
    const fu = clamp((ph - 0.16) / 0.52);
    const x = lerp(x0, x1, smooth(fu) * 0.15 + fu * 0.85), y = lerp(y0, y1, fu) - h * 4 * fu * (1 - fu);
    return { x, y, ph, fu };
};
// ---------------------------------------------------------------- side view
FROG.side = function (ctx, x, y, s, V, ph, t, o = {}) {
    const P = FROG.pose(ph), seed = o.seed || 1;
    const throat = o.throat ?? (0.5 + 0.5 * Math.sin(t * 9 + seed * 3)) * (P.air ? 0 : 1);
    const blink = o.blink ?? ((t * 0.6 + hash(seed)) % 1 < 0.04 ? 1 : 0);
    const look = Object.assign({ L: o.L || [-0.6, 0.8], shadow: 'rgba(20,26,10,0.6)', key: 'rgba(255,246,200,0.25)', rim: o.rim || 'rgba(255,236,190,0.9)', rimW: 3, rimBlur: 3, form: 0.7, core: 0.8, coreBlur: 12, hi: 0.4, hiBlur: 6, occ: 0.3, occBlur: 3, inkW: 1.1, ink: 'rgba(24,22,10,0.72)', tex: 'skin', texA: 0.35, texS: 0.35, bounce: 0.25 }, o.look || {});
    ctx.save(); ctx.translate(x, y); ctx.scale(s * (o.dir || 1), s);
    const sq = P.squash;
    if (o.shadow !== false) P4.contact(ctx, 4, 1, 62 - P.lift * 1.5, 11, (o.shadowA ?? 0.5) * (1 - P.lift / 30));
    ctx.translate(0, -P.lift); ctx.scale(1 + sq * 0.12, 1 - sq * 0.18);
    // body frame: vent at the origin, rotated by pitch, stretched along its axis
    const pitch = P.pitch, st = P.stretch;
    const B = p => { const q = P4.rot([p[0] * st, p[1]], -pitch); return [q[0] - 8, q[1] - 14]; };
    const br = Math.sin(t * 5 + seed) * 0.8;
    // body outline: vent, rump, sacral hump, back, head, snout, jaw, throat, chest, belly
    const body = [[-2, 4], [-10, -8], [-6, -24], [10, -34 - br * 0.3], [30, -36], [50, -32], [66, -30], [80, -24], [92, -14], [96, -6], [88, 0], [76, 3 + throat * 4], [60, 6 + throat * 5], [40, 8], [18, 10 + br * 0.4], [4, 9]].map(B);
    // hind leg (near): hip → knee → ankle → foot → toes. folded: thigh forward along the flank, shin back, foot forward.
    const hip = B([2, -6]);
    const hf = P.hip;
    const thA = lerp(0.35, Math.PI - 0.25, clamp(hf)) - pitch * 0.5, shA = lerp(Math.PI - 0.08, Math.PI - 0.05, hf) + lerp(0, -0.2, hf), ftA = lerp(0.1, Math.PI + 0.15, clamp(hf));
    const knee = P4.add(hip, [Math.cos(thA) * 44 * 1, Math.sin(thA) * 22 + 10 * (1 - hf)]);
    const ankle = hf < 0.05 ? [knee[0] - 44, Math.min(knee[1] + 8, 0)] : P4.add(knee, [Math.cos(shA - hf * 0.5) * 46, Math.sin(shA - hf * 0.5) * 46 * 0.5 + (1 - hf) * 6]);
    const toe = hf < 0.05 ? [ankle[0] + 44, 0] : P4.add(ankle, [Math.cos(ftA) * 40, Math.sin(ftA) * 12]);
    if (hf < 0.05) { knee[1] = Math.min(knee[1], -4); }
    // front arm (near): shoulder → elbow → wrist → hand
    const sh = B([58, -2]), am = P.arm;
    const elbow = P4.add(sh, [lerp(-2, 18, am), lerp(12, 4, am)]), wrist = P4.add(elbow, [lerp(6, 22, am), lerp(12, 6, am)]);
    const legC = V.leg;
    // far legs first (behind), darker
    {
        const M = P4.mat(ctx, [-120, -110, 160, 40], { key: 'ff' });
        M.x.fillStyle = P4.shade(legC, -0.35);
        const kneeF = P4.add(knee, [10, -6]), ankF = P4.add(ankle, [12, -4]), toeF = P4.add(toe, [14, -3]);
        M.x.fill(P4.limb([P4.add(hip, [6, -4]), kneeF, ankF], P4.prof([[0, 12, 12], [0.5, 8, 8], [1, 5, 5]]), { n: 20 }));
        M.x.fill(FROG.foot(ankF, toeF, 0.9));
        M.x.fill(P4.limb([P4.add(sh, [8, -2]), P4.add(elbow, [10, -2]), P4.add(wrist, [10, -1])], P4.prof([[0, 7, 7], [1, 4, 4]]), { n: 12 }));
        M.x.fill(FROG.hand(P4.add(wrist, [10, -1]), am));
        M.end(Object.assign({}, look, { tex: null, core: 0.9, rimA: 0.4, hi: 0.15 }));
    }
    const M = P4.mat(ctx, [-120, -110, 170, 40], { key: 'fb' }), mx = M.x;
    mx.fillStyle = V.back; mx.beginPath(); P4.cr(mx, body, true, 0.5); mx.fill();
    // eye dome
    const eyeC = B([58, -36]);
    mx.beginPath(); mx.ellipse(eyeC[0], eyeC[1] + 2, 12, 10, -pitch, 0, TAU); mx.fill();
    M.atop(a => {
        // belly and throat: cream below the lateral line
        a.fillStyle = V.belly; a.beginPath(); P4.cr(a, [B([4, 2]), B([20, -4]), B([44, -4]), B([70, -8]), B([92, -8]), B([92, 4]), B([60, 12]), B([30, 12])], true, 0.5); a.fill();
        // throat pouch highlight when it pumps
        if (throat > 0.1) { a.fillStyle = `rgba(255,248,226,${0.35 * throat})`; a.beginPath(); a.ellipse(...B([70, 2]), 14, 6 + throat * 3, -pitch, 0, TAU); a.fill(); }
        // dark blotches on the back (seeded)
        const r = rngFrom(seed * 31 + 7);
        a.fillStyle = V.spot;
        for (let i = 0; i < 9; i++) { const c = B([4 + r() * 70, -26 + r() * 18]); a.beginPath(); P4.cr(a, BEAST.blob(r, c[0], c[1], 4 + r() * 5, 1.4, 0.9, 7), true, 0.6); a.fill(); }
        // the pale dorsal stripe and the ridge along the flank
        a.strokeStyle = V.stripe; a.lineWidth = 3.5; a.globalAlpha = 0.85; a.beginPath(); P4.cr(a, [B([-6, -22]), B([10, -32]), B([34, -34]), B([56, -31]), B([84, -22])], false, 0.5); a.stroke(); a.globalAlpha = 1;
        a.strokeStyle = 'rgba(30,30,10,0.4)'; a.lineWidth = 2.2; a.beginPath(); P4.cr(a, [B([0, -14]), B([24, -22]), B([48, -24]), B([62, -22])], false, 0.5); a.stroke();
        a.strokeStyle = 'rgba(255,246,206,0.4)'; a.lineWidth = 1.6; a.beginPath(); P4.cr(a, [B([0, -16]), B([24, -24]), B([48, -26]), B([62, -24])], false, 0.5); a.stroke();
        // dark mask from the snout through the eye to the eardrum; the eardrum
        a.fillStyle = 'rgba(40,30,14,0.5)'; a.beginPath(); P4.cr(a, [B([92, -14]), B([70, -26]), B([48, -24]), B([44, -16]), B([70, -16])], true, 0.5); a.fill();
        const ty = B([44, -22]); a.fillStyle = P4.shade(V.back, -0.2); a.beginPath(); a.arc(ty[0], ty[1], 6.5, 0, TAU); a.fill(); a.strokeStyle = 'rgba(255,240,200,0.3)'; a.lineWidth = 1.2; a.beginPath(); a.arc(ty[0], ty[1], 6.5, 3.6, 5.6); a.stroke();
        // mouth line
        a.strokeStyle = 'rgba(30,24,10,0.7)'; a.lineWidth = 1.8; a.beginPath(); P4.cr(a, [B([94, -10]), B([80, -8]), B([62, -10]), B([50, -14])], false, 0.5); a.stroke();
    });
    M.end(look);
    // wet sheen: a few sharp specular dots and streaks on the back and head (on top of the shading)
    ctx.save(); ctx.globalCompositeOperation = 'screen';
    for (const [px, py, rx, ry] of [[22, -33, 9, 2.2], [40, -34, 5, 1.6], [74, -26, 6, 1.8], [8, -26, 3, 1.2]]) { const p = B([px, py]); ctx.fillStyle = 'rgba(255,255,236,0.75)'; ctx.beginPath(); ctx.ellipse(p[0], p[1], rx, ry, -pitch - 0.15, 0, TAU); ctx.fill(); }
    ctx.restore();
    // near hind leg (a big muscular thigh folded along the flank), webbed foot, near arm and hand: their own layer over
    // the body with a soft drop shadow, so the folded leg reads as a limb and not as a pattern on the side
    {
        const ML = P4.mat(ctx, [-120, -110, 170, 40], { key: 'fn' }), lx = ML.x;
        lx.fillStyle = legC;
        lx.fill(P4.limb([hip, knee, ankle], P4.prof([[0, 15, 13], [0.3, 15.5, 12], [0.48, 9, 8], [0.56, 8, 7.5], [0.8, 6.5, 6], [1, 5, 5]]), { n: 30 }));
        lx.fill(FROG.foot(ankle, toe, 1));
        lx.fill(P4.limb([sh, elbow, wrist], P4.prof([[0, 8, 8], [0.45, 6.5, 6.5], [1, 4, 4]]), { n: 16 }));
        lx.fill(FROG.hand(wrist, am));
        ML.atop(a => {
            // dark cross-bands on thigh and shin, curved around the limb; a paler underside of the thigh
            const r = rngFrom(seed * 13 + 5);
            a.fillStyle = V.band; a.globalAlpha = 0.72;
            for (const [p0, p1, w] of [[hip, knee, 15], [knee, ankle, 9]]) for (let k = 1; k < 4; k++) {
                const u = k / 4 + (r() - 0.5) * 0.06, p = P4.v(p0, p1, u), d = P4.nrm(P4.sub(p1, p0)), n = P4.perp(d), bw = 2.6 + r() * 1.6;
                a.beginPath(); a.moveTo(p[0] - n[0] * w - d[0] * bw, p[1] - n[1] * w - d[1] * bw);
                a.quadraticCurveTo(p[0] + d[0] * 3, p[1] + d[1] * 3, p[0] + n[0] * w - d[0] * bw, p[1] + n[1] * w - d[1] * bw);
                a.lineTo(p[0] + n[0] * w + d[0] * bw, p[1] + n[1] * w + d[1] * bw);
                a.quadraticCurveTo(p[0] + d[0] * (3 + bw * 2), p[1] + d[1] * (3 + bw * 2), p[0] - n[0] * w + d[0] * bw, p[1] - n[1] * w + d[1] * bw); a.closePath(); a.fill();
            }
            a.globalAlpha = 1;
            a.fillStyle = P4.shade(V.belly, -0.08); a.globalAlpha = 0.55;
            { const d = P4.nrm(P4.sub(knee, hip)), n = P4.perp(d), q = P4.v(hip, knee, 0.45); a.beginPath(); a.ellipse(q[0] + n[0] * 8, q[1] + n[1] * 8, 16, 5, Math.atan2(d[1], d[0]), 0, TAU); a.fill(); }
            a.globalAlpha = 1;
        });
        ML.end(Object.assign({}, look, { tex: 'skin', texA: 0.3, core: 0.75, coreBlur: 9, hi: 0.45, hiBlur: 5, drop: 0.45, dropD: 5, dropBlur: 5 }));
        ctx.save(); ctx.globalCompositeOperation = 'screen'; ctx.fillStyle = 'rgba(255,255,236,0.38)';
        { const q = P4.v(hip, knee, 0.4), d = P4.nrm(P4.sub(knee, hip)), n = P4.perp(d); ctx.beginPath(); ctx.ellipse(q[0] - n[0] * 7, q[1] - n[1] * 7, 8, 1.8, Math.atan2(d[1], d[0]), 0, TAU); ctx.fill(); }
        ctx.restore();
    }
    // the eye: gold iris, horizontal pupil, dark rim, a wet highlight; blinks by sinking (the lid rises from below)
    FROG.eye(ctx, [eyeC[0], eyeC[1] + blink * 4], 9.5 * (1 - 0.22 * blink), V, blink, -pitch, o);
    ctx.restore();
};
FROG.eye = function (ctx, c, r, V, blink, rot, o = {}) {
    ctx.save(); ctx.translate(c[0], c[1]); ctx.rotate(rot);
    ctx.fillStyle = '#1a1608'; ctx.beginPath(); ctx.arc(0, 0, r * 1.06, 0, TAU); ctx.fill();
    const g = ctx.createRadialGradient(-r * 0.2, -r * 0.3, 0, 0, 0, r); g.addColorStop(0, P4.shade(V.iris, 0.3)); g.addColorStop(0.7, V.iris); g.addColorStop(1, P4.shade(V.iris, -0.5));
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, r * 0.92, 0, TAU); ctx.fill();
    // iris flecks
    ctx.strokeStyle = 'rgba(60,40,10,0.45)'; ctx.lineWidth = 0.8; for (let k = 0; k < 10; k++) { const a = k / 10 * TAU; ctx.beginPath(); ctx.moveTo(Math.cos(a) * r * 0.45, Math.sin(a) * r * 0.45); ctx.lineTo(Math.cos(a) * r * 0.85, Math.sin(a) * r * 0.85); ctx.stroke(); }
    ctx.fillStyle = '#0a0804'; ctx.beginPath(); ctx.ellipse(0, 0.5, r * 0.62, r * 0.28, 0, 0, TAU); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,245,0.95)'; ctx.beginPath(); ctx.ellipse(-r * 0.35, -r * 0.42, r * 0.28, r * 0.17, -0.5, 0, TAU); ctx.fill();
    // the eye sits in a fold of skin: an upper lid covers the top of the eyeball; when the frog blinks the eye
    // retracts and a translucent lower lid rises (shaded like skin, never a flat disc)
    const lidC = o.lidC || V.back;
    ctx.save(); ctx.beginPath(); ctx.arc(0, 0, r * 1.07, 0, TAU); ctx.clip();
    const lg2 = ctx.createLinearGradient(0, -r, 0, r); lg2.addColorStop(0, P4.shade(lidC, 0.18)); lg2.addColorStop(1, P4.shade(lidC, -0.3));
    ctx.fillStyle = lg2;
    ctx.beginPath(); ctx.ellipse(0, -r * (1.25 - blink * 0.25), r * 1.3, r * (0.55 + blink * 0.95), 0, 0, TAU); ctx.fill();
    if (blink > 0) { ctx.globalAlpha = 0.92; ctx.beginPath(); ctx.ellipse(0, r * (1.6 - blink * 1.1), r * 1.3, r * (0.2 + blink * 0.7), 0, 0, TAU); ctx.fill(); ctx.globalAlpha = 1; }
    ctx.strokeStyle = 'rgba(24,20,8,0.75)'; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.ellipse(0, -r * (1.25 - blink * 0.25), r * 1.3, r * (0.55 + blink * 0.95), 0, 0.15 * Math.PI, 0.85 * Math.PI); ctx.stroke();
    ctx.restore();
    ctx.strokeStyle = 'rgba(20,18,6,0.8)'; ctx.lineWidth = 1.4; ctx.beginPath(); ctx.arc(0, 0, r * 1.05, 0, TAU); ctx.stroke();
    ctx.restore();
};
FROG.foot = function (ankle, toe, k) {   // a long webbed foot with toe tips
    const d = P4.nrm(P4.sub(toe, ankle)), n = P4.perp(d), L = P4.len(P4.sub(toe, ankle));
    const p = new Path2D();
    const pts = [P4.add(ankle, P4.mul(n, -4)), P4.add(P4.v(ankle, toe, 0.45), P4.mul(n, -5)),
        // the toes fan out a little; webbing between them
        P4.add(toe, P4.add(P4.mul(n, -7 * k), P4.mul(d, 4))), P4.add(toe, P4.add(P4.mul(n, -3 * k), P4.mul(d, -2))), P4.add(toe, P4.add(P4.mul(n, 0), P4.mul(d, 8))), P4.add(toe, P4.add(P4.mul(n, 3 * k), P4.mul(d, -1))), P4.add(toe, P4.add(P4.mul(n, 6 * k), P4.mul(d, 5))),
        P4.add(P4.v(ankle, toe, 0.5), P4.mul(n, 4)), P4.add(ankle, P4.mul(n, 4))];
    P4.cr(p, pts, true, 0.35);
    return p;
};
FROG.hand = function (w, am, k = 1) {   // four slim fingers turned in, small round pads at the tips
    const p = new Path2D();
    p.addPath(P4.path([[w[0] - 5 * k, w[1] - 2 * k], [w[0] + 3 * k, w[1] - 3 * k], [w[0] + 6 * k, w[1] + 2 * k], [w[0] - 3 * k, w[1] + 4 * k]]));
    for (let i = 0; i < 4; i++) {
        const a = lerp(0.5, -0.2, am) + (i - 1.5) * 0.42, L = (8 + (i === 2 ? 3 : i === 0 ? -1.5 : 0)) * k;
        const b = P4.add(w, [Math.cos(a) * 2 * k, Math.sin(a) * 2 * k + 1.5 * k]), tip = P4.add(w, [Math.cos(a) * L, Math.sin(a) * L + 3 * k]);
        p.addPath(P4.limb([b, P4.v(b, tip, 0.5), tip], P4.prof([[0, 1.9 * k, 1.9 * k], [0.8, 1.3 * k, 1.3 * k], [1, 1.9 * k, 1.9 * k]]), { n: 8 }));
    }
    return p;
};
// ---------------------------------------------------------------- front view (facing the camera)
FROG.front = function (ctx, x, y, s, V, ph, t, o = {}) {
    const P = FROG.pose(ph), seed = o.seed || 1;
    const throat = o.throat ?? (0.5 + 0.5 * Math.sin(t * 9 + seed * 3)) * (P.air ? 0 : 1);
    const blink = o.blink ?? ((t * 0.6 + hash(seed)) % 1 < 0.04 ? 1 : 0);
    const look = Object.assign({ L: o.L || [-0.6, 0.8], shadow: 'rgba(20,26,10,0.6)', key: 'rgba(255,246,200,0.25)', rim: o.rim || 'rgba(255,236,190,0.9)', rimW: 3, rimBlur: 3, form: 0.7, core: 0.85, coreBlur: 14, hi: 0.45, hiBlur: 7, occ: 0.3, occBlur: 3, inkW: 1.1, ink: 'rgba(24,22,10,0.72)', tex: 'skin', texA: 0.35, texS: 0.35, bounce: 0.25 }, o.look || {});
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    if (o.shadow !== false) P4.contact(ctx, 0, 2, 70 - P.lift * 1.5, 16, (o.shadowA ?? 0.55) * (1 - P.lift / 30));
    const sq = P.squash;
    ctx.translate(0, -P.lift); ctx.scale(1 + sq * 0.16, 1 - sq * 0.2);
    const up = P.pitch * 22, br = Math.sin(t * 5 + seed) * 0.8;
    // legs splayed to the sides (hind) and arms in front; far = none in front view: draw the hind legs first (behind)
    const hf = P.hip;
    const M0 = P4.mat(ctx, [-120, -110, 120, 30], { key: 'fl' });
    M0.x.fillStyle = V.leg;
    for (const sd of [-1, 1]) {
        const hip = [sd * 26, -14], knee = [sd * lerp(56, 40, hf), lerp(-26, -6, hf)], ank = [sd * lerp(46, 30, hf), lerp(-4, 8, hf)], toe = [sd * lerp(60, 26, hf), lerp(2, 18, hf)];
        M0.x.fill(P4.limb([hip, knee, ank], P4.prof([[0, 14, 14], [0.5, 9, 9], [1, 5.5, 5.5]]), { n: 22 }));
        M0.x.fill(FROG.foot(ank, toe, 1.1));
    }
    M0.atop(a => { a.strokeStyle = V.band; a.lineWidth = 4; a.globalAlpha = 0.7; for (const sd of [-1, 1]) for (let k = 0; k < 3; k++) { const xx = sd * (34 + k * 8); a.beginPath(); a.moveTo(xx - 6, -28 + k * 3); a.lineTo(xx + 6, -12 + k * 3); a.stroke(); } });
    M0.end(Object.assign({}, look, { tex: null, core: 0.9, hi: 0.2 }));
    const M = P4.mat(ctx, [-90, -110, 90, 30], { key: 'fo' }), mx = M.x;
    // body: a broad pear seen from the front, head on top with two eye domes
    const body = [[0, -78 - up], [22, -74 - up], [36, -62 - up * 0.7], [42, -44], [40, -24], [30, -6], [14, 4 + throat * 3], [0, 6 + throat * 4], [-14, 4 + throat * 3], [-30, -6], [-40, -24], [-42, -44], [-36, -62 - up * 0.7], [-22, -74 - up]];
    mx.fillStyle = V.back; mx.beginPath(); P4.cr(mx, body, true, 0.5); mx.fill();
    for (const sd of [-1, 1]) { mx.beginPath(); mx.ellipse(sd * 22, -74 - up, 13, 12, 0, 0, TAU); mx.fill(); }
    // arms in front
    mx.fillStyle = V.leg;
    for (const sd of [-1, 1]) {
        const sh = [sd * 24, -34], el = [sd * lerp(30, 26, P.arm), lerp(-14, -24, P.arm)], wr = [sd * lerp(20, 24, P.arm), lerp(2, -6, P.arm)];
        mx.fill(P4.limb([sh, el, wr], P4.prof([[0, 9, 9], [1, 5, 5]]), { n: 14 }));
        for (let k = 0; k < 4; k++) { const a = Math.PI / 2 + (k - 1.5) * 0.45 * sd, tip = P4.add(wr, [Math.cos(a) * 9 + sd * 2, Math.sin(a) * 8]); mx.beginPath(); mx.moveTo(wr[0] - 2, wr[1]); mx.lineTo(tip[0], tip[1]); mx.lineTo(wr[0] + 2, wr[1]); mx.fill(); mx.beginPath(); mx.arc(tip[0], tip[1], 2.3, 0, TAU); mx.fill(); }
    }
    M.atop(a => {
        a.fillStyle = V.belly; a.beginPath(); P4.cr(a, [[-26, -22], [0, -30], [26, -22], [22, 2], [0, 8 + throat * 4], [-22, 2]], true, 0.5); a.fill();
        if (throat > 0.1) { a.fillStyle = `rgba(255,248,226,${0.4 * throat})`; a.beginPath(); a.ellipse(0, -6, 18, 6 + throat * 4, 0, 0, TAU); a.fill(); }
        const r = rngFrom(seed * 17 + 3); a.fillStyle = V.spot;
        for (let i = 0; i < 7; i++) { const c = [(r() - 0.5) * 60, -70 + r() * 28 - up]; a.beginPath(); P4.cr(a, BEAST.blob(r, c[0], c[1], 4 + r() * 4, 1.2, 1, 7), true, 0.6); a.fill(); }
        a.strokeStyle = V.stripe; a.lineWidth = 3.5; a.globalAlpha = 0.85; a.beginPath(); a.moveTo(0, -84 - up); a.lineTo(0, -58 - up * 0.5); a.stroke(); a.globalAlpha = 1;
        // the wide mouth line across the face
        a.strokeStyle = 'rgba(30,24,10,0.75)'; a.lineWidth = 2; a.beginPath(); a.moveTo(-37, -46 - up * 0.6); a.quadraticCurveTo(0, -54 - up * 0.6, 37, -46 - up * 0.6); a.stroke();
        a.fillStyle = 'rgba(20,14,6,0.6)'; for (const sd of [-1, 1]) { a.beginPath(); a.ellipse(sd * 6, -70 - up, 2, 1.5, 0, 0, TAU); a.fill(); }   // nostrils
        // eardrums at the sides
        for (const sd of [-1, 1]) { a.fillStyle = P4.shade(V.back, -0.2); a.beginPath(); a.ellipse(sd * 36, -58 - up * 0.7, 4, 6, 0, 0, TAU); a.fill(); }
    });
    M.end(look);
    ctx.save(); ctx.globalCompositeOperation = 'screen';
    for (const [px, py, rx, ry] of [[-14, -78, 7, 2], [16, -66, 5, 1.6], [-28, -50, 4, 1.5], [24, -40, 3, 1.2]]) { ctx.fillStyle = 'rgba(255,255,236,0.75)'; ctx.beginPath(); ctx.ellipse(px, py - up, rx, ry, -0.3, 0, TAU); ctx.fill(); }
    ctx.restore();
    for (const sd of [-1, 1]) FROG.eye(ctx, [sd * 22, -78 - up], 10, V, blink, 0, o);
    ctx.restore();
};
// ---------------------------------------------------------------- cached sprites for crowds
// frame index fi in 0..FROG.NF-1 samples the hop cycle; throat pulse baked at 3 levels for the sitting frames
FROG.NF = 24;
FROG.sprite = function (view, vi, fi, size = 150) {
    const key = `fr${view}${vi}_${fi}_${size}`;
    return P4.sprite(key, size * 1.6, size * 1.3, (x) => {
        const s = size / 130;
        const ph = fi / FROG.NF;
        const V = FROG.VAR[vi % FROG.VAR.length];
        if (view === 'side') FROG.side(x, size * 0.62, size * 1.05, s, V, ph, fi * 0.37, { seed: vi * 7 + 1, shadow: false, throat: 0.3 + 0.35 * Math.sin(fi * 2.1), blink: 0 });
        else FROG.front(x, size * 0.8, size * 1.05, s, V, ph, fi * 0.37, { seed: vi * 7 + 1, shadow: false, throat: 0.3 + 0.35 * Math.sin(fi * 2.1), blink: 0 });
    });
};
// draw a cached frog: (x,y) = ground point under the frog, s = scale relative to the 130-unit sprite, dir flips
FROG.draw = function (ctx, x, y, s, view, vi, ph, o = {}) {
    const size = o.size || 150, fi = Math.floor((((ph % 1) + 1) % 1) * FROG.NF) % FROG.NF, spr = FROG.sprite(view, vi, fi, size);
    const P = FROG.pose(ph), k = s * 130 / size;
    if (o.shadow !== false) P4.contact(ctx, x + (view === 'side' ? 4 * s * (o.dir || 1) : 0), y + 1, (view === 'side' ? 64 : 70) * s * (1 - P.lift / 40), 12 * s, (o.shadowA ?? 0.5) * (1 - P.lift / 30));
    ctx.save(); ctx.translate(x, y); ctx.scale(k * (o.dir || 1), k);
    if (o.alpha != null) ctx.globalAlpha = o.alpha;
    ctx.drawImage(spr, -(view === 'side' ? size * 0.62 : size * 0.8), -size * 1.05);
    ctx.restore();
};
