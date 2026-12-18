// ============================================================================
// COVID-19 · V5 polish pass (BRIEF_V5_POLISH.md). Loaded after cv_v4_e.js and before cv_main.js; it replaces only the
// shots the brief names and leaves every other shot of V4 untouched:
//   10 s   the hug: a real wrist and soft fingers that stroke Lily's hair            (cvHugHand5, the S-hug shot)
//   20 s   the thermometer: one arm from her shoulder to the hand that holds it      (S19)
//   33 s   breathlessness: the tripod posture, chest, shoulders, trembling arms        (S26)
//   40 s   the nurse: shoulder, elbow, a gloved hand on Maya's shoulder, Maya's hand on hers (S31)
//   44 s   the video call: hands at their true size, a gentle palm-to-palm, finger motion, glass (S33-S35)
//   49 s   the reunion: the doorway at the right scale, recognition, the run, an embrace of 2.73 s (S37-S41)
// Shot replacement: cvReplace(a, b, fn, o) drops every V4 shot that starts inside [a, b) and adds the new one.
// ============================================================================
'use strict';
function cvDrop(a0, a1) { for (let i = SHOTS.length - 1; i >= 0; i--) if (SHOTS[i].a >= a0 - 1e-6 && SHOTS[i].a < a1 - 1e-6) SHOTS.splice(i, 1); }
function cvReplace(a, b, fn, o = {}) { cvDrop(a, b); shot(a, b, fn, o); }
// a soft wave (0..1..0) through [a, b]
function cvBump(t, a, b) { return t <= a || t >= b ? 0 : Math.sin(Math.PI * (t - a) / (b - a)); }

// ---------------------------------------------------------------- hands at their true size
// cvHand2 at s = 1 is an adult hand 330 units long (the face is ~315 from hairline to chin at the same s): an adult
// hand at the face's own scale is as long as the face. A six-year-old's hand is ~0.8 of her face. A hand pressed to a
// screen is nearer the lens than the face behind it, so it reads ~1.2x larger. HS() gives the hand scale.
const CV5_HAND = { adult: 1.0, child: 0.8, glass: 1.2 };
function cvHS(faceS, child, glass) { return faceS * (glass ? CV5_HAND.glass : 1); }
function cvHSize(child) { return child ? CV5_HAND.child : CV5_HAND.adult; }
// a palm flat on glass (the palm toward the lens): the pads blanch only where they touch, fingers move a little
// (o.wig: per-finger flex offsets), a soft contact shadow; no halo
function cvPalm5(ctx, x, y, s, rot, side, P, Lt, o = {}) {
    const press = o.press ?? 1, child = !!P.child;
    const pose = { poseA: 'press', poseB: 'relaxed', k: o.curl ?? 0, wig: o.wig };
    const h = cvHand2(ctx, x, y, s, rot, side, P.skin, Lt, Object.assign({ roll: Math.PI, child, size: cvHSize(child) }, pose, o.hand || {}));
    if (press > 0.05 && h && h.tips) { ctx.save(); const pale = mix(P.skin.base, '#fff2ea', 0.45), sz = s * cvHSize(child);
        for (const p of h.tips.concat([h.thumbTip])) { ctx.fillStyle = rg(ctx, p[0], p[1], 1, 17 * sz, [[0, col(pale, 0.5 * press)], [1, col(pale, 0)]]); ellipse(ctx, p[0], p[1], 15 * sz, 17 * sz); ctx.fill(); }
        const pc = h.palm; ctx.fillStyle = rg(ctx, pc[0], pc[1], 4, 62 * sz, [[0, col(pale, 0.28 * press)], [1, col(pale, 0)]]); ellipse(ctx, pc[0], pc[1], 60 * sz, 52 * sz); ctx.fill(); ctx.restore(); }
    return h;
}
// glass: a slow diagonal glare, a faint room reflection, fingerprint smudges (drawn over a screen, clipped by caller)
function cvGlass5(ctx, x0, y0, w, h, t, o = {}) {
    const k = o.k ?? 1, sh = o.shift ?? 0;
    ctx.save(); ctx.globalCompositeOperation = 'screen';
    const gx = x0 + w * (0.15 + 0.08 * Math.sin(t * 0.7) + sh);
    ctx.fillStyle = lg(ctx, gx, y0, gx + w * 0.55, y0 + h * 0.45, [[0, 'rgba(255,255,255,0)'], [0.42, col(o.tint || '#ffffff', 0.07 * k)], [0.5, col(o.tint || '#ffffff', 0.13 * k)], [0.58, col(o.tint || '#ffffff', 0.05 * k)], [1, 'rgba(255,255,255,0)']]);
    ctx.fillRect(x0, y0, w, h);
    if (o.window) { const [wx, wy, ww, wh] = o.window; ctx.fillStyle = col(o.wcol || '#cfe0ff', 0.06 * k); ctx.fillRect(wx, wy, ww, wh); ctx.fillStyle = col('#000000', 0); }
    ctx.restore();
    if (o.smudge) { const r = rngFrom(o.smudge); ctx.save(); ctx.globalCompositeOperation = 'screen';
        for (let i = 0; i < 6; i++) { const sx = x0 + w * (0.2 + 0.6 * r()), sy = y0 + h * (0.25 + 0.55 * r()), rr = 20 + 30 * r();
            ctx.fillStyle = rg(ctx, sx, sy, 2, rr, [[0, col('#ffffff', 0.05 * k)], [1, 'rgba(255,255,255,0)']]); ellipse(ctx, sx, sy, rr, rr * 0.8); ctx.fill(); }
        ctx.restore(); }
}
// a pyjama sleeve seen from the hand's side: a soft tapered tube of flannel (wider at the elbow end), two loose folds,
// the star-and-moon print, a ribbed cuff at the wrist; lit from o.Lt (rim on the lit edge)
function cvPjForearm(ctx, wx, wy, ex, ey, s, Lt, o = {}) {
    const base = CV.lily.pj, dx = wx - ex, dy = wy - ey, d = Math.hypot(dx, dy), ux = dx / d, uy = dy / d, nx = -uy, ny = ux;
    const w0 = 92 * s, w1 = 66 * s, lit = o.lit ?? 0.8, P = (u, v) => { const w = lerp(w0, w1, u) * (1 + 0.04 * Math.sin(u * 7 + (o.seed || 0))); return [ex + dx * u + nx * v * w, ey + dy * u + ny * v * w]; };
    const path = (u0, u1) => { ctx.beginPath(); for (let k = 0; k <= 14; k++) { const q = P(lerp(u0, u1, k / 14), -1); k ? ctx.lineTo(...q) : ctx.moveTo(...q); } for (let k = 14; k >= 0; k--) ctx.lineTo(...P(lerp(u0, u1, k / 14), 1)); ctx.closePath(); };
    ctx.save(); ctx.lineJoin = 'round';
    path(0, 0.93); const g = lg(ctx, ...P(0.5, -1), ...P(0.5, 1), [[0, col(_dk(base, 0.42 - 0.12 * lit))], [0.5, col(_lt(base, 0.06 * lit))], [0.82, col(_lt(base, 0.14 * lit))], [1, col(_dk(base, 0.2))]]);
    ctx.fillStyle = g; ctx.fill(); ctx.strokeStyle = col(_dk(base, 0.7), 0.75); ctx.lineWidth = 2.6; ctx.stroke();
    ctx.save(); ctx.clip();
    // folds: two soft diagonal creases
    for (const [u, k] of [[0.35, 1], [0.62, -1]]) { const a = P(u, -0.9), b = P(u + 0.12, 0.2 * k), c = P(u + 0.05, 0.9); ctx.strokeStyle = col(_dk(base, 0.35), 0.35); ctx.lineWidth = 5 * s; ctx.beginPath(); ctx.moveTo(...a); ctx.quadraticCurveTo(...b, ...c); ctx.stroke();
        ctx.strokeStyle = col(_lt(base, 0.25), 0.22); ctx.lineWidth = 3 * s; ctx.beginPath(); ctx.moveTo(a[0] + ux * 8 * s, a[1] + uy * 8 * s); ctx.quadraticCurveTo(b[0] + ux * 8 * s, b[1] + uy * 8 * s, c[0] + ux * 8 * s, c[1] + uy * 8 * s); ctx.stroke(); }
    // the print
    const r = rngFrom(o.seed ?? 5); ctx.fillStyle = col('#fff6dc', 0.8);
    for (let i = 0; i < 14; i++) { const q = P(0.06 + 0.84 * r(), (r() - 0.5) * 1.7), sz = (5 + 3 * r()) * s;
        if (i % 2) { ctx.beginPath(); ctx.arc(q[0], q[1], sz, 0, TAU); ctx.arc(q[0] + sz * 0.45, q[1] - sz * 0.2, sz * 0.82, 0, TAU, true); ctx.fill('evenodd'); }
        else { ctx.beginPath(); for (let k = 0; k < 10; k++) { const a = k * Math.PI / 5 - Math.PI / 2, rr = (k % 2 ? 0.42 : 1) * sz; const px = q[0] + Math.cos(a) * rr, py = q[1] + Math.sin(a) * rr; k ? ctx.lineTo(px, py) : ctx.moveTo(px, py); } ctx.closePath(); ctx.fill(); } }
    // the rim on the lit edge
    ctx.strokeStyle = col(Lt.rim || '#ffffff', 0.35 * (Lt.rimK ?? 1) * 0.6); ctx.lineWidth = 6 * s; ctx.beginPath(); for (let k = 0; k <= 14; k++) { const q = P(k / 14 * 0.93, (Lt.x ?? 0.5) > 0 ? 0.92 : -0.92); k ? ctx.lineTo(...q) : ctx.moveTo(...q); } ctx.stroke();
    ctx.restore();
    // the ribbed cuff
    path(0.9, 1.0); ctx.fillStyle = col(_dk(base, 0.22)); ctx.fill(); ctx.strokeStyle = col(_dk(base, 0.7), 0.75); ctx.lineWidth = 2.4; ctx.stroke();
    ctx.save(); ctx.clip(); ctx.strokeStyle = col(_dk(base, 0.45), 0.5); ctx.lineWidth = 2;
    for (let k = -6; k <= 6; k++) { const a = P(0.9, k / 6.5), b = P(1.0, k / 6.5); ctx.beginPath(); ctx.moveTo(...a); ctx.lineTo(...b); ctx.stroke(); } ctx.restore();
    ctx.restore();
}

// ================================================================ 33 · Lily's palm (43.636 – 45.0)
// Maya's phone in her hand (her fingers round its edges): Lily in the video, brave and wet-eyed. She looks at her
// mother, then lifts her hand and lays it gently on her screen; on Maya's phone the small palm arrives, out of focus,
// and settles flat; the fingertips blanch, her fingers move a little as if stroking; she smiles through her tears.
cvReplace(43.636, 45.0, (ctx, lt, t) => {
    const Lt = { x: 0.45, key: '#ffe0b8', amb: '#3a2420', rim: '#c8e0ff', rimK: 0.9, k: 0.95 };
    soft(ctx, 's33out5', 6, c => { c.fillStyle = lg(c, 0, 0, 0, H, [[0, '#5a6e84'], [1, '#2e3c4c']]); c.fillRect(0, 0, W, H); c.fillStyle = '#7e98b0'; c.fillRect(0, 1350, W, 700); });
    const jx = 3 * Math.sin(t * 2.3), jy = 4 * Math.sin(t * 1.7 + 1), X0 = 92 + jx, Y0 = 60 + jy, PW = 896, PH = 1790;
    ctx.fillStyle = '#121418'; ctx.beginPath(); ctx.roundRect(X0 - 16, Y0 - 16, PW + 32, PH + 32, 118); ctx.fill(); ctx.strokeStyle = '#4a4e56'; ctx.lineWidth = 4; ctx.stroke();
    ctx.save(); ctx.beginPath(); ctx.roundRect(X0, Y0, PW, PH, 102); ctx.clip();
    soft(ctx, 's33room', 7, c => cvGranRoom(c, t));
    // ---- Lily: looks, lifts (43.95 - 44.32), lays her palm on the glass (44.32), then the small stroking motion
    const lift = easeInOut(clamp((t - 43.93) / 0.39), 2), press = easeOut(clamp((t - 44.26) / 0.16), 2), after = Math.max(0, t - 44.42);
    const quiver = Math.sin(t * 23) * 0.5 + Math.sin(t * 31) * 0.5;
    const exL = Object.assign({}, CVX.kid, { smile: lerp(0.08, 0.36, smooth(span(t, 44.3, 44.8))) - 0.06 * Math.max(0, Math.sin(t * 4)), cheek: 0.3, browUp: 0.6, browIn: 0.42, open: 1.04,
        lookX: lerp(0.05, -0.18, smooth(span(t, 44.05, 44.35))), lookY: lerp(0.05, 0.22, smooth(span(t, 44.05, 44.35))), yaw: -0.05, pitch: 0.03 + 0.02 * lift, roll: 0.04,
        tear: 0.9, stream: 0.35 + 0.45 * smooth(span(t, 43.8, 44.9)), pout: 0.28 * (1 - press) + 0.04 * quiver, jaw: 0.015 + 0.01 * quiver * (1 - press), sad: 0.35 * (1 - press),
        breath: 0.4 + 0.3 * Math.sin(t * 4.4), blink: t < 43.9 ? hxBlink(t, 331, 2.2) : (after > 0.34 && after < 0.48 ? Math.sin((after - 0.34) / 0.14 * Math.PI) : 0), flush: 0.32,
        reflect: [{ x: 0.5, y: -0.3, col: '#ffffff', a: 0.5 }] });
    const xl = 560, yl = 560, sl = 1.42;
    // her palm: from below the frame to the glass, landing left of her chin so her face stays clear; the arm runs
    // from her shoulder, the elbow out to the side, the forearm toward the lens
    const hsF = cvHS(sl, true, true), wob = after > 0 ? 1 : 0;
    const hp = [lerp(330, 352, lift), lerp(1900, 1330, lift) + 14 * (1 - press)], hr = lerp(0.3, 0.04, lift);
    hvFace(ctx, xl, yl, sl, CV.lily, exL, Lt, t, { arms: { L: { w: [hp[0] - 2, hp[1] + 30], elbow: [lerp(280, 232, lift), lerp(1760, 1520, lift)], noHand: true }, R: { swing: 0.02 } } });
    const wig = [0.05 * Math.sin(after * 5.2) * wob, 0.04 * Math.sin(after * 5.2 + 0.7) * wob, 0.05 * Math.sin(after * 5.2 + 1.4) * wob, 0.06 * Math.sin(after * 5.2 + 2.1) * wob];
    const sc = lerp(1.32, 1, press) * hsF;   // nearer the lens as it comes, then flat on the glass
    if (press < 0.98) { ctx.save(); ctx.filter = `blur(${((1 - press) * 7).toFixed(1)}px)`; cvPalm5(ctx, hp[0], hp[1], sc, hr, 1, CV.lily, Lt, { press: 0, curl: 0.35 * (1 - lift) + 0.1 }); ctx.restore(); }
    else cvPalm5(ctx, hp[0], hp[1], sc, hr, 1, CV.lily, Lt, { press, curl: 0.06, wig });
    // the screen's glass: a soft glare that slides with Maya's hand, the window of the ward faintly in it
    cvGlass5(ctx, X0, Y0, PW, PH, t, { shift: jx * 0.002, window: [X0 + 560, Y0 + 260, 260, 420], wcol: '#d8e8ff' });
    ctx.fillStyle = lg(ctx, X0, Y0, X0 + PW, Y0 + PH, [[0, 'rgba(255,255,255,0.05)'], [0.4, 'rgba(255,255,255,0)'], [1, 'rgba(0,0,0,0.18)']]); ctx.fillRect(X0, Y0, PW, PH);
    cvCallUI(ctx, X0, Y0, PW, PH, t, { name: 'Lily', k: 1 - 0.75 * smooth(span(t, 43.95, 44.45)), pip: (c, px, py, pw, ph) => { c.save(); c.translate(px, py); c.scale(pw / W * 1.5, pw / W * 1.5); c.translate(-180, -120);
        const LtP = { x: -0.4, key: '#e0ecff', amb: '#1a2430', rim: '#a8e0d0', rimK: 0.6, k: 0.9 }; c.fillStyle = '#8a9aaa'; c.fillRect(0, 0, W, H);
        const exP = { smile: 0.15 + 0.2 * press, browUp: 0.5, browIn: 0.4, lookX: 0, lookY: 0.1, tear: 0.6, closed: 0.2, pallor: 0.3, blink: 0 }; hvFace(c, 540, 700, 1.0, CV_MAYA_G, exP, LtP, t, { arms: { L: false, R: false } }); cvCannula(c, 540, 700, 1.0, CV_MAYA_G, exP); c.restore(); } });
    ctx.restore();
    // ---- Maya's fingers round the phone's edges (her left hand holds it from behind): the fingertips at the right edge
    const LtH = { x: -0.3, key: '#d8e4f0', amb: '#2a3440', rim: '#e0ecff', rimK: 0.5, k: 0.85 };
    for (const [fy, fl] of [[1180, 0], [1290, 1], [1395, 2]]) { const fx = X0 + PW + 14 - fl * 2;
        ctx.save(); ctx.translate(fx, fy + jy); ctx.rotate(-0.08 + fl * 0.04);
        ctx.fillStyle = lg(ctx, -20, 0, 34, 0, [[0, col(_dk(CV_MAYA_G.skin.base, 0.25))], [0.6, col(CV_MAYA_G.skin.base)], [1, col(_lt(CV_MAYA_G.skin.base, 0.08))]]);
        ctx.beginPath(); ctx.roundRect(-22, -38, 62, 76, [10, 38, 38, 10]); ctx.fill(); ctx.strokeStyle = col(_dk(CV_MAYA_G.skin.base, 0.55), 0.55); ctx.lineWidth = 2.4; ctx.stroke();
        ctx.fillStyle = col(_lt(CV_MAYA_G.skin.base, 0.35), 0.6); ctx.beginPath(); ctx.roundRect(14, -20, 18, 34, 8); ctx.fill(); ctx.restore(); }
}, { post: { grade: 'rgba(40,30,30,0.08)', vig: 0.9 }, name: "S33 the call: Lily's palm (V5)" });

// a form between the lens and a bright screen: drawn into its own layer, darkened (we see its unlit side) and wrapped
// in a soft rim of the screen's light round its outline
function cvBacklit(ctx, key, fn, o = {}) {
    const L = pooled('cvbk' + key, W, H), c = L.getContext('2d'); c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, W, H); c.globalCompositeOperation = 'source-over'; c.filter = 'none'; c.globalAlpha = 1;
    c.setTransform(ctx.getTransform()); fn(c); c.setTransform(1, 0, 0, 1, 0, 0);
    const R = pooled('cvbkr' + key, W, H), r = R.getContext('2d'); r.setTransform(1, 0, 0, 1, 0, 0); r.clearRect(0, 0, W, H); r.globalCompositeOperation = 'source-over';
    r.filter = 'blur(7px)'; r.drawImage(L, 0, 0); r.filter = 'none'; r.globalCompositeOperation = 'source-in'; r.fillStyle = o.rim || '#ffffff'; r.fillRect(0, 0, W, H);
    ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = o.rimA ?? 0.8; ctx.globalCompositeOperation = 'screen'; ctx.drawImage(R, 0, -3); ctx.drawImage(R, 0, -3); ctx.restore();
    c.globalCompositeOperation = 'source-atop'; c.fillStyle = `rgba(14,8,16,${o.dark ?? 0.4})`; c.fillRect(0, 0, W, H); c.globalCompositeOperation = 'source-over';
    ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.drawImage(L, 0, 0); ctx.restore();
}
// ================================================================ 34 · her mother's palm (45.0 – 46.364)
// Lily's side: her grandmother's tablet. In the video her mother, on the ward, sees the small hand on her screen; her
// eyes fill, she smiles with a trembling chin, lifts her LEFT hand (the mirror of Lily's right, thumbs on the same
// side) and lays it flat on her phone; her fingers move a little, as if stroking. In front of the screen Lily's own
// hand, seen from behind, lies over her mother's: a child's hand on an adult's, the heels together.
function cvCallLily(ctx, t, o = {}) {
    const LtM = { x: -0.4, key: '#e8f0ff', amb: '#1a2430', rim: '#a8e0d0', rimK: 0.7, k: 0.95 };
    ctx.fillStyle = '#1a1210'; ctx.fillRect(0, 0, W, H);
    const X0 = 40, Y0 = 60, PW = 1000, PH = 1800;
    ctx.fillStyle = '#16181c'; ctx.beginPath(); ctx.roundRect(X0 - 40, Y0 - 50, PW + 80, PH + 100, 60); ctx.fill(); ctx.fillStyle = '#2a2e34'; ellipse(ctx, 540, Y0 - 26, 8, 8); ctx.fill();
    ctx.save(); ctx.beginPath(); ctx.roundRect(X0, Y0, PW, PH, 20); ctx.clip();
    const fblur = o.faceBlur || 0;
    const sees = smooth(span(t, 45.0, 45.3)), lift = easeInOut(clamp((t - 45.12) / 0.5), 2), press = easeOut(clamp((t - 45.58) / 0.16), 2), after = Math.max(0, t - 45.74);
    const quiver = (Math.sin(t * 21) * 0.6 + Math.sin(t * 29 + 1) * 0.4) * (1 - 0.6 * press);
    const exM = Object.assign({}, CVX.smile, { smile: lerp(0.04, 0.34, smooth(span(t, 45.5, 46.1))), cheek: 0.2 + 0.3 * press, shut: 0.85, browUp: 0.5 + 0.2 * sees, browIn: 0.5, fearBrow: 0.18,
        lookX: 0.02, lookY: lerp(0.1, 0.42, sees) - 0.12 * smooth(span(t, 45.9, 46.2)), yaw: 0.04, pitch: 0.04 + 0.03 * cvBump(t, 45.9, 46.35), roll: -0.05 - 0.05 * smooth(span(t, 45.7, 46.3)),
        tear: 1, stream: 0.5 + 0.5 * smooth(span(t, 45.25, 46.2)), closed: 0.15 + 0.7 * cvBump(t, 45.98, 46.3), pallor: 0.26, sweat: 0.15, breath: 0.45 + 0.3 * Math.sin(t * 3.4),
        jaw: 0.02 + 0.012 * quiver, pout: 0.2 * (1 - press) + 0.05 * quiver, sad: 0.4 * (1 - press), blink: 0, flush: 0.18 });
    const xm = 560, ym = 500, sm = 1.15, hsM = cvHS(sm, false, true);
    const mp = [lerp(720, 604, lift), lerp(2150, 1280, lift) + 10 * (1 - press)], mr = lerp(-0.25, 0.04, lift);
    const wigM = [0, 1, 2, 3].map(i => 0.06 * Math.sin(after * 4.6 + i * 0.8) * clamp(after / 0.2));
    cvBlurLayer(ctx, 's34ward5', 7 + fblur * 0.3, c => cvWardBlur(c, t));
    cvBlurLayer(ctx, 's34maya5', fblur, c => {
        hvFace(c, xm, ym, sm, CV_MAYA_G, exM, LtM, t, { arms: { L: { swing: 0.02 }, R: { w: [mp[0] + 4, mp[1] + 30], elbow: [lerp(900, 878, lift), lerp(1700, 1520, lift)], noHand: true } } });
        cvCannula(c, xm, ym, sm, CV_MAYA_G, exM);
        if (lift > 0.02) {
            if (press < 0.98) { c.save(); c.filter = `blur(${((1 - press) * 5).toFixed(1)}px)`; }
            const sc = lerp(1.28, 1, press) * hsM, h = cvPalm5(c, mp[0], mp[1], sc, mr, -1, CV_MAYA_G, LtM, { press, curl: 0.3 * (1 - press) + 0.04, wig: wigM });
            if (h && h.tips) { const q = h.tips[0], k = sc / 2.4, a = Math.atan2(h.tips[0][1] - mp[1], h.tips[0][0] - mp[0]) + Math.PI / 2;   // the oximeter on her index finger
                c.save(); c.translate(q[0], q[1]); c.rotate(a); c.fillStyle = '#eceef0'; c.beginPath(); c.roundRect(-30 * k, 26 * k, 60 * k, 92 * k, 14 * k); c.fill(); c.strokeStyle = 'rgba(60,70,80,0.6)'; c.lineWidth = 2; c.stroke();
                c.fillStyle = '#ff3a2a'; ellipse(c, 0, 70 * k, 7 * k, 7 * k); c.fill(); c.restore(); glow(c, q[0], q[1] + 60 * k, 70 * k, '#ff3a2a', 0.4); }
            if (press < 0.98) c.restore();
        }
    });
    cvCallUI(ctx, X0, Y0, PW, PH, t, { name: 'Mom', sec0: 136, t0: 45.0, k: 0.22 * (1 - fblur / 10), clock: '21:04' });
    // the glass: a warm glare, Lily's own face faintly reflected at the top left, smudges
    cvGlass5(ctx, X0, Y0, PW, PH, t, { tint: '#ffe0c0', k: 0.9, smudge: 77 });
    ctx.save(); ctx.globalAlpha = 0.07; ctx.filter = 'blur(6px)'; ctx.translate(-150, -60); ctx.scale(-1, 1); ctx.translate(-560, 0);
    hvFace(ctx, 260, 420, 0.9, CV.lily, Object.assign({}, CVX.kid, { smile: 0.2, tear: 0.6, blink: 0, lookY: 0.4 }), { x: 0.2, key: '#ffd8b0', amb: '#2a1a14', rim: '#ffe0c0', rimK: 0.5, k: 0.7 }, t, { arms: { L: false, R: false } }); ctx.restore();
    ctx.restore();
    // ---- Lily's right hand on the glass, from behind: rim-lit by the screen, the pyjama cuff, her forearm from below right
    const LtL = { x: 0.15, key: '#8a6c60', amb: '#120a0a', rim: '#f0f6ff', rimK: 2.2, k: 0.5 }, lp = [596, 1310], ls = 1.58;
    const curlL = lerp(0.14, 0.03, smooth(span(t, 45.7, 46.0))), wigL = [0, 1, 2, 3].map(i => 0.05 * Math.sin(Math.max(0, t - 45.9) * 4.2 + 2 + i * 0.9) * clamp((t - 45.9) / 0.2));
    const hand = c => cvHand2(c, lp[0], lp[1], ls, -0.03, 1, CV.lily.skin, LtL, { poseA: 'press', poseB: 'relaxed', k: curlL, wig: wigL, roll: 0, child: true, size: cvHSize(true) });
    cvBacklit(ctx, 'lilyhand34', c => { hand(c); cvPjForearm(c, lp[0] - 2, lp[1] - 6, 900, 2150, 1.5, LtL, { lit: 0.35, seed: 5 }); }, { dark: 0.3, rim: '#eef6ff', rimA: 0.85 });
    glow(ctx, lp[0], lp[1] - 160, 360, '#d8ecff', 0.1);
}
cvReplace(45.0, 46.364, (ctx, lt, t) => cvCallLily(ctx, t), { post: { grade: 'rgba(40,30,40,0.1)', vig: 1.0 }, name: "S34 the call: her mother's palm (V5)" });

// ================================================================ 35 · palm to palm (46.364 – 47.273)
// Closer: the two hands through the glass, her mother's face soft above; the fingers move together; a warm light
// gathers where they meet and opens into the morning of "Weeks later".
cvReplace(46.364, 47.273, (ctx, lt, t) => {
    const u = lt / 0.909, z = lerp(1.32, 1.48, easeInOut(u, 2)), cx = 596, cy = 990;
    ctx.save(); ctx.translate(540, 1000); ctx.scale(z, z); ctx.translate(-cx, -cy);
    cvCallLily(ctx, t, { faceBlur: 6 });
    ctx.restore();
    const pulse = 0.5 + 0.5 * Math.sin(t * 5.5);
    ctx.save(); ctx.globalCompositeOperation = 'screen'; ctx.fillStyle = rg(ctx, 540, 820, 10, 640, [[0, col('#fff0d8', 0.16 + 0.06 * pulse + 0.45 * smooth(span(u, 0.5, 1)))], [1, col('#ffb070', 0)]]); ctx.fillRect(0, 0, W, H); ctx.restore();
    flash(ctx, 0.85 * smooth(span(t, 47.05, 47.273)), [255, 244, 228]);
}, { post: { grade: 'rgba(60,30,20,0.08)', vig: 1.05 }, name: 'S35 palm to palm (V5)' });

// ================================================================ the reunion (49.091 – 56.364)
// A real hall in perspective (metres; camera at a child's eye height 1.1 m, f = 1000 px): the front door 0.9 x 2.05 m
// in the back wall 1.4 m away. Maya, 1.66 m tall, stands on the step outside, so her head is 0.39 m under the door's
// top -- the scale V4 lost.
const CV5_HALL = { f: 1000, cx: 540, hy: 915, eye: 1.1, D: 1.4 };
function cvHP(X, Y, Z, C = CV5_HALL) { return [C.cx + C.f * X / Z, C.hy - C.f * (Y - C.eye) / Z]; }
function cv5Quad(ctx, pts) { ctx.beginPath(); pts.forEach((p, i) => i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])); ctx.closePath(); }
function cvHall5(ctx, t, open, o = {}) {
    const C = o.C || CV5_HALL, D = C.D, P = (X, Y, Z) => cvHP(X, Y, Z, C);
    // outside: the street in the morning sun, overexposed (sky, a hedge, the pavement, a lamp post, a parked car)
    const dl = P(-0.45, 0, D), dr = P(0.45, 2.05, D);
    ctx.save(); ctx.beginPath(); ctx.rect(dl[0], dr[1], dr[0] - dl[0], dl[1] - dr[1]); ctx.clip();
    const sky = lg(ctx, 0, dr[1], 0, dl[1], [[0, '#fffaf0'], [0.45, '#fff2dc'], [0.62, '#e8e0c4'], [1, '#d8c8a4']]); ctx.fillStyle = sky; ctx.fillRect(0, 0, W, H);
    // across the street, in haze: a terrace of houses (gables, windows, doors), a tree, the pavement and the kerb
    const hz = 16; for (let k = -3; k <= 3; k++) { const x0 = k * 5.2 - 2.6, b0 = P(x0, 0, hz), b1 = P(x0 + 5.0, 6.2, hz), rf = P(x0 + 2.5, 8.4, hz);
        ctx.fillStyle = k % 2 ? 'rgba(214,190,160,0.55)' : 'rgba(196,170,150,0.55)'; ctx.fillRect(b0[0], b1[1], b1[0] - b0[0], b0[1] - b1[1]);
        ctx.fillStyle = 'rgba(150,110,100,0.45)'; ctx.beginPath(); ctx.moveTo(b0[0] - 6, b1[1]); ctx.lineTo(rf[0], rf[1]); ctx.lineTo(b1[0] + 6, b1[1]); ctx.fill();
        ctx.fillStyle = 'rgba(120,140,160,0.35)'; for (const [wx, wy] of [[0.8, 4.2], [3.2, 4.2], [0.8, 1.6]]) { const w0 = P(x0 + wx, wy + 1.2, hz), w1 = P(x0 + wx + 1.0, wy, hz); ctx.fillRect(w0[0], w0[1], w1[0] - w0[0], w1[1] - w0[1]); }
        const d0 = P(x0 + 3.3, 2.1, hz), d1 = P(x0 + 4.2, 0, hz); ctx.fillStyle = 'rgba(110,80,70,0.4)'; ctx.fillRect(d0[0], d0[1], d1[0] - d0[0], d1[1] - d0[1]); }
    ctx.fillStyle = 'rgba(150,140,120,0.5)'; cv5Quad(ctx, [P(-9, 0, 9), P(9, 0, 9), P(9, 0, hz), P(-9, 0, hz)]); ctx.fill();
    ctx.fillStyle = 'rgba(200,190,170,0.5)'; cv5Quad(ctx, [P(-9, 0.12, 6), P(9, 0.12, 6), P(9, 0.12, 9), P(-9, 0.12, 9)]); ctx.fill();
    ctx.fillStyle = 'rgba(100,130,90,0.5)'; const tr = P(2.4, 3.6, 10); ellipse(ctx, tr[0], tr[1], 130, 150); ctx.fill(); const tk0 = P(2.4, 0, 10), tk1 = P(2.4, 2.6, 10); ctx.fillStyle = 'rgba(100,80,60,0.45)'; ctx.fillRect(tk0[0] - 7, tk1[1], 14, tk0[1] - tk1[1]);
    ctx.fillStyle = 'rgba(110,140,90,0.55)'; for (const sd of [-1, 1]) { const h0 = P(sd * 0.95, 0.85, 3.6), h1 = P(sd * 3.0, 0, 3.6); ctx.beginPath(); ctx.roundRect(Math.min(h0[0], h1[0]), h0[1], Math.abs(h1[0] - h0[0]), h1[1] - h0[1], 30); ctx.fill(); }
    ctx.fillStyle = 'rgba(185,170,145,0.55)'; cv5Quad(ctx, [P(-0.6, -0.1, D + 0.9), P(0.6, -0.1, D + 0.9), P(0.7, 0, 6), P(-0.7, 0, 6)]); ctx.fill();   // the garden path
    // the step outside
    ctx.fillStyle = '#cfc2a8'; cv5Quad(ctx, [P(-0.6, -0.12, D + 0.02), P(0.6, -0.12, D + 0.02), P(0.7, -0.12, D + 0.9), P(-0.7, -0.12, D + 0.9)]); ctx.fill();
    if (o.inDoor) o.inDoor(ctx);
    glow(ctx, (dl[0] + dr[0]) / 2, (dl[1] + dr[1]) / 2, 700, '#fff6e0', 0.35);
    ctx.restore();
    // the back wall round the door: warm plaster, a skirting board, a picture, a coat hook with a coat, a light switch
    ctx.save(); ctx.beginPath(); ctx.rect(0, 0, W, H); ctx.rect(dl[0], dr[1], dr[0] - dl[0], dl[1] - dr[1]); ctx.clip('evenodd');
    ctx.fillStyle = lg(ctx, 0, 0, 0, H, [[0, '#d2b496'], [0.6, '#c8a684'], [1, '#a88464']]); ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = 'rgba(255,240,220,0.12)'; ctx.fillRect(0, 0, W, 200);
    const sk0 = P(-2, 0, D), sk1 = P(2, 0.12, D); ctx.fillStyle = '#efe6d8'; ctx.fillRect(0, sk1[1], W, sk0[1] - sk1[1]);
    const pf0 = P(-0.98, 1.8, D), pf1 = P(-0.66, 1.42, D); ctx.fillStyle = '#5a4030'; ctx.fillRect(pf0[0], pf0[1], pf1[0] - pf0[0], pf1[1] - pf0[1]); ctx.fillStyle = '#9ab8c8'; ctx.fillRect(pf0[0] + 10, pf0[1] + 10, pf1[0] - pf0[0] - 20, pf1[1] - pf0[1] - 20);
    ctx.fillStyle = 'rgba(80,120,80,0.6)'; ctx.beginPath(); ctx.moveTo(pf0[0] + 10, pf1[1] - 10); ctx.lineTo(pf0[0] + 80, pf0[1] + 90); ctx.lineTo(pf1[0] - 10, pf1[1] - 10); ctx.fill();
    const hk = P(0.85, 1.75, D); ctx.fillStyle = '#3a4a6a'; ctx.beginPath(); ctx.moveTo(hk[0], hk[1]); ctx.quadraticCurveTo(hk[0] + 110, hk[1] + 260, hk[0] + 80, hk[1] + 720); ctx.lineTo(hk[0] - 60, hk[1] + 720); ctx.quadraticCurveTo(hk[0] - 70, hk[1] + 260, hk[0], hk[1]); ctx.fill();
    ctx.fillStyle = 'rgba(0,0,0,0.18)'; ctx.fillRect(hk[0] - 6, hk[1] + 40, 6, 660);
    const sw = P(0.62, 1.15, D); ctx.fillStyle = '#f4efe6'; ctx.fillRect(sw[0], sw[1], 34, 52); ctx.strokeStyle = 'rgba(0,0,0,0.2)'; ctx.strokeRect(sw[0], sw[1], 34, 52);
    { const t0 = P(-1.05, 0.82, D - 0.12), t1 = P(-0.62, 0.78, D - 0.12); ctx.fillStyle = '#6a4630'; ctx.fillRect(t0[0], t0[1], t1[0] - t0[0], 16); ctx.fillStyle = '#4a3020'; const lg0 = P(-0.66, 0, D - 0.12); ctx.fillRect(t1[0] - 12, t1[1], 10, lg0[1] - t1[1]);
      const v = P(-0.78, 0.82, D - 0.12); ctx.fillStyle = '#e8e0d4'; ctx.beginPath(); ctx.roundRect(v[0] - 18, v[1] - 70, 36, 70, 10); ctx.fill(); ctx.strokeStyle = 'rgba(0,0,0,0.2)'; ctx.stroke();
      const r = rngFrom(377); for (let k = 0; k < 9; k++) { const a = -Math.PI / 2 + (r() - 0.5) * 1.6, l = 60 + 50 * r(), fx = v[0] + Math.cos(a) * l, fy = v[1] - 70 + Math.sin(a) * l; ctx.strokeStyle = '#4a7a3a'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(v[0], v[1] - 64); ctx.lineTo(fx, fy); ctx.stroke();
          ctx.fillStyle = ['#f2c63a', '#ffffff', '#e86a4a'][k % 3]; ellipse(ctx, fx, fy, 12, 12); ctx.fill(); } }
    // the architrave round the door
    const a0 = P(-0.55, 0, D), a1 = P(0.55, 2.15, D); ctx.fillStyle = '#f4efe6'; ctx.fillRect(a0[0], a1[1], a1[0] - a0[0], a0[1] - a1[1]); ctx.strokeStyle = 'rgba(90,70,50,0.35)'; ctx.lineWidth = 3; ctx.strokeRect(a0[0], a1[1], a1[0] - a0[0], a0[1] - a1[1]);
    ctx.restore();
    // the floor: oak boards running to the door, a runner
    { const f0 = P(-1.2, 0, 0.6), f1 = P(1.2, 0, 0.6); ctx.fillStyle = lg(ctx, 0, sk0[1], 0, H, [[0, '#a87850'], [1, '#6a4428']]); cv5Quad(ctx, [P(-1.2, 0, D), P(1.2, 0, D), f1, f0]); ctx.fill();
      ctx.strokeStyle = 'rgba(40,20,8,0.25)'; ctx.lineWidth = 2; for (let k = -8; k <= 8; k++) { const a = P(k * 0.15, 0, D), b = P(k * 0.15, 0, 0.6); ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.stroke(); }
      ctx.fillStyle = '#7a3a34'; cv5Quad(ctx, [P(-0.42, 0.003, D - 0.1), P(0.42, 0.003, D - 0.1), P(0.42, 0.003, 0.6), P(-0.42, 0.003, 0.6)]); ctx.fill();
      ctx.strokeStyle = 'rgba(230,200,150,0.5)'; ctx.lineWidth = 4; cv5Quad(ctx, [P(-0.36, 0.003, D - 0.14), P(0.36, 0.003, D - 0.14), P(0.36, 0.003, 0.6), P(-0.36, 0.003, 0.6)]); ctx.stroke(); }
    // the sunlight across the floor and the runner through the opening (under the leaf)
    if (open > 0.02) { ctx.save(); ctx.globalCompositeOperation = 'screen'; ctx.fillStyle = `rgba(255,236,196,${0.42 * Math.min(1, open * 1.3)})`; cv5Quad(ctx, [P(-0.45, 0.004, D), P(0.45, 0.004, D), P(0.75, 0.004, 0.6), P(-0.2, 0.004, 0.6)]); ctx.fill(); ctx.restore(); }
    // the door leaf, hinged at the left jamb, swinging in toward the camera (open 0..1 = 0..86 degrees). Past ~72 degrees
    // it is edge-on to the lens and then shows its inner face, a dark wooden frame down the left of the picture.
    const th = open * 1.5, ex = -0.45 + 0.9 * Math.cos(th), ez = D - 0.9 * Math.sin(th);
    const L0 = P(-0.45, 0, D), L1 = P(-0.45, 2.05, D), E0 = P(ex, 0, ez), E1 = P(ex, 2.05, ez), inner = E0[0] < L0[0];
    ctx.fillStyle = lg(ctx, L0[0], 0, E0[0], 0, inner ? [[0, '#3a2416'], [1, '#5a3a24']] : [[0, '#4a2e1c'], [1, '#7a4e2e']]); cv5Quad(ctx, [L1, E1, E0, L0]); ctx.fill(); ctx.strokeStyle = 'rgba(30,16,8,0.7)'; ctx.lineWidth = 3; ctx.stroke();
    // its panels and handle
    const Q = (u, v) => { const X = lerp(-0.45, ex, u), Z = lerp(D, ez, u); return P(X, v, Z); };
    if (Math.abs(E0[0] - L0[0]) > 24) {
        ctx.fillStyle = inner ? 'rgba(255,226,190,0.08)' : 'rgba(255,236,210,0.16)'; cv5Quad(ctx, [Q(0.15, 1.9), Q(0.85, 1.9), Q(0.85, 1.15), Q(0.15, 1.15)]); ctx.fill(); cv5Quad(ctx, [Q(0.15, 0.95), Q(0.85, 0.95), Q(0.85, 0.2), Q(0.15, 0.2)]); ctx.fill();
        ctx.strokeStyle = 'rgba(20,10,4,0.35)'; ctx.lineWidth = 2; cv5Quad(ctx, [Q(0.15, 1.9), Q(0.85, 1.9), Q(0.85, 1.15), Q(0.15, 1.15)]); ctx.stroke(); cv5Quad(ctx, [Q(0.15, 0.95), Q(0.85, 0.95), Q(0.85, 0.2), Q(0.15, 0.2)]); ctx.stroke();
        // a brass lever on a back plate, foreshortened with the leaf
        const p0 = Q(0.9, 1.08), p1 = Q(0.9, 0.9), lv = Q(0.78, 1.0), hz = C.f / lerp(D, ez, 0.9) / 1000;
        ctx.fillStyle = '#b8964a'; ctx.beginPath(); ctx.roundRect(p0[0] - 9 * hz * 3, p0[1], 18 * hz * 3, p1[1] - p0[1], 6 * hz * 3); ctx.fill();
        ctx.strokeStyle = '#d8b860'; ctx.lineCap = 'round'; ctx.lineWidth = 9 * hz * 3; ctx.beginPath(); ctx.moveTo(...Q(0.9, 1.0)); ctx.lineTo(lv[0], lv[1]); ctx.stroke();
        ctx.strokeStyle = 'rgba(255,250,220,0.6)'; ctx.lineWidth = 3 * hz * 3; ctx.beginPath(); ctx.moveTo(...Q(0.9, 1.006)); ctx.lineTo(lv[0], lv[1] - 2 * hz * 3); ctx.stroke(); }
    return { E0, E1, Q, ez, ex };
}
// 37a · the door opens (49.091 – 50.0): wide, from the hall at Lily's eye height. Maya has let herself in with her key:
// the door swings in off her push, and her hand is still raised from it; it drops, then goes to her chest.
function cvMayaDoorFig(t, sF, foot, see) {
    const exM = Object.assign({}, CVX.smile, { smile: lerp(0.05, 0.55, see), cheek: 0.4 * see, squint: 0.25 * see, browUp: 0.5 + 0.15 * see, browIn: 0.35, lookY: 0.4, pitch: 0.1, jaw: 0.05 * see,
        tear: 0.6 + 0.4 * see, stream: 0.5 * see, blink: hxBlink(t, 371, 2.4), breath: 0.4 + 0.3 * Math.sin(t * 3) });
    const fo = { bodyYaw: 0.04, weight: 1, ex: exM, hem: CV2_BODY.adultFull.hip[1] + 120, sway: 0.01 * Math.sin(t * 2.2),
        legs: { L: { th: 0.04, kn: 0.1, ab: 0.02, fa: 0.04, fd: -0.25 }, R: { th: -0.02, kn: 0.0, ab: -0.02, fd: 0.2 } } };
    const sL = cvFig2Socket(foot[0], foot[1], sF, CV_MAYA_C, fo, -1), sR = cvFig2Socket(foot[0], foot[1], sF, CV_MAYA_C, fo, 1);
    const drop = smooth(span(t, 49.42, 49.72)), heart = smooth(span(t, 49.74, 50.1)), mx = (sL[0] + sR[0]) / 2;
    // her right hand (screen left): pushed forward -> at her side -> flat on her chest
    const wA = [sL[0] + 110 * sF, sL[1] + 640 * sF], wB = [sL[0] - 30 * sF, sL[1] + 980 * sF], wC = [mx + 40 * sF, sL[1] + 330 * sF];
    const eA = [sL[0] - 20 * sF, sL[1] + 520 * sF], eB = [sL[0] - 60 * sF, sL[1] + 500 * sF], eC = [sL[0] - 10 * sF, sL[1] + 560 * sF];
    const w = heart > 0 ? [lerp(wB[0], wC[0], heart), lerp(wB[1], wC[1], heart)] : [lerp(wA[0], wB[0], drop), lerp(wA[1], wB[1], drop)];
    const e = heart > 0 ? [lerp(eB[0], eC[0], heart), lerp(eB[1], eC[1], heart)] : [lerp(eA[0], eB[0], drop), lerp(eA[1], eB[1], drop)];
    fo.arms = { L: { w, elbow: e, hand: heart > 0.5 ? { pose: 'flat', roll: 0.2 } : { poseA: 'open', poseB: 'relaxed', k: drop, roll: 1.2 } },
        R: { w: [sR[0] + 40 * sF, sR[1] + 1000 * sF], elbow: [sR[0] + 60 * sF, sR[1] + 500 * sF], hand: { pose: 'clasp', roll: 1.5 } } };
    const bag = c => {   // a holdall hanging from her left hand (screen right), half behind her leg
        const hx = sR[0] + 40 * sF, hy = sR[1] + 1030 * sF, bw = 640 * sF, bh = 400 * sF, by = hy + 170 * sF, bx = hx - 60 * sF, sw = 0.02 * Math.sin(t * 2.6);
        c.save(); c.translate(hx, hy); c.rotate(sw); c.translate(-hx, -hy);
        c.strokeStyle = '#2e3a48'; c.lineWidth = 20 * sF; c.lineCap = 'round'; c.beginPath(); c.moveTo(bx - 150 * sF, by + 20 * sF); c.quadraticCurveTo(hx - 40 * sF, hy - 40 * sF, hx, hy); c.quadraticCurveTo(hx + 40 * sF, hy - 40 * sF, bx + 150 * sF, by + 20 * sF); c.stroke();
        c.fillStyle = lg(c, bx - bw / 2, 0, bx + bw / 2, 0, [[0, '#4a5a6c'], [0.6, '#5e7086'], [1, '#3e4c5c']]); c.beginPath(); c.roundRect(bx - bw / 2, by, bw, bh, 70 * sF); c.fill(); c.strokeStyle = 'rgba(16,20,28,0.7)'; c.lineWidth = 2.2; c.stroke();
        c.strokeStyle = 'rgba(200,210,220,0.35)'; c.lineWidth = 3; c.beginPath(); c.moveTo(bx - bw / 2 + 30 * sF, by + 40 * sF); c.lineTo(bx + bw / 2 - 30 * sF, by + 40 * sF); c.stroke();
        c.strokeStyle = 'rgba(255,246,224,0.6)'; c.lineWidth = 4; c.beginPath(); c.moveTo(bx + bw / 2 - 6, by + 40 * sF); c.lineTo(bx + bw / 2 - 6, by + bh - 40 * sF); c.stroke(); c.restore(); };
    return { fo, bag, sL, sR };
}
cvReplace(49.091, 50.0, (ctx, lt, t) => {
    const open = easeInOut(clamp((t - 49.12) / 0.46), 2), z = 1.0 + 0.07 * smooth(span(t, 49.5, 50.0));
    ctx.save(); ctx.translate(540, 1100); ctx.scale(z, z); ctx.translate(-540, -1100);
    const Lt = { x: 0.15, key: '#f0d8c0', amb: '#5a4434', rim: '#fff6e0', rimK: 2.0, k: 0.9 }, see = smooth(span(t, 49.55, 49.95));
    const C = CV5_HALL, Zm = C.D + 0.45, sF = 0.23 * C.f / Zm / 435, foot = cvHP(0.02, -0.12, Zm);
    const M = cvMayaDoorFig(t, sF, foot, see);
    cvHall5(ctx, t, open, { inDoor: c => { M.bag(c); cvFig2(c, foot[0], foot[1], sF, CV_MAYA_C, M.fo, Lt, t);
        // the light wraps round her from behind
        c.save(); c.globalCompositeOperation = 'screen'; glow(c, foot[0], foot[1] - 760 * sF * 2.0, 420, '#fff2d8', 0.22); c.restore(); } });
    ctx.restore();
    flash(ctx, 0.28 * Math.sin(clamp((t - 49.18) / 0.4) * Math.PI), [255, 244, 224]);
    ttMotes(ctx, t, 200, 300, 700, 1300, 26, '#fff0c8', 0.4, 371);
}, { post: { grade: 'rgba(110,80,40,0.12)', vig: 0.85 }, name: 'S37a the door opens (V5)' });

// 37b · Maya, closer (50.0 – 50.909): the same eye line, a long lens. She is crying and smiling; she lets the bag fall
// and opens her arms to her daughter.
cvReplace(50.0, 50.909, (ctx, lt, t) => {
    const C = Object.assign({}, CV5_HALL, { f: 3000, cx: 548, hy: 1330 }), Zm = C.D + 0.45, sF = 0.23 * C.f / Zm / 435, foot = cvHP(0.02, -0.12, Zm, C);
    const z = 1 + 0.035 * smooth(lt / 0.909); ctx.save(); ctx.translate(540, 760); ctx.scale(z, z); ctx.translate(-540, -760);
    cvBlurLayer(ctx, 's37bBg', 10, c => cvHall5(c, t, 1, { C }));
    const Lt = { x: 0.2, key: '#f0d8c0', amb: '#5a4434', rim: '#fff6e0', rimK: 2.2, k: 0.92 };
    const drop = smooth(span(t, 50.3, 50.42)), open = easeInOut(clamp((t - 50.36) / 0.38), 2), joy = smooth(span(t, 50.3, 50.75)), sob = Math.max(0, Math.sin((t - 50.0) * 7.5));
    const ex = Object.assign({}, CVX.smile, { smile: lerp(0.55, 0.95, joy), cheek: 0.55 + 0.35 * joy, squint: 0.3 + 0.15 * joy, shut: lerp(0.9, 0.45, joy), browUp: 0.55 - 0.1 * joy, browIn: 0.4, fearBrow: 0.18 * (1 - joy),
        lookY: 0.5, lookX: -0.02, pitch: 0.13 - 0.05 * open, roll: 0.05 * Math.sin(t * 2.1) - 0.04 * open, yaw: -0.03, jaw: 0.03 + 0.06 * joy + 0.02 * sob,
        tear: 1, stream: 0.6 + 0.4 * smooth(span(t, 50.0, 50.5)), closed: 0.85 * cvBump(t, 50.06, 50.3), breath: 0.45 + 0.35 * sob, shoulders: 0.15 * sob, flush: 0.22, blink: 0 });
    const fo = { bodyYaw: 0.03, weight: 1, ex, hem: CV2_BODY.adultFull.hip[1] + 120, legs: { L: { th: 0.04, kn: 0.1, ab: 0.02, fa: 0.04, fd: -0.25 }, R: { th: -0.02, kn: 0.0, ab: -0.02, fd: 0.2 } } };
    const sL = cvFig2Socket(foot[0], foot[1], sF, CV_MAYA_C, fo, -1), sR = cvFig2Socket(foot[0], foot[1], sF, CV_MAYA_C, fo, 1), mx = (sL[0] + sR[0]) / 2, L = (a, b, k) => [lerp(a[0], b[0], k), lerp(a[1], b[1], k)];
    // her right hand stays on her heart; her left lets the bag go and comes up to her lips; she starts to sink to her
    // knees to her daughter's height (the camera stays, she drops in the frame)
    const crouch = easeInOut(clamp((t - 50.48) / 0.6), 2), dy = 170 * crouch;
    const eye = [foot[0], foot[1] - cvFig2Solve(CV_MAYA_C, fo).low * sF];
    const wL = [mx + 40 * sF, sL[1] + 330 * sF], eL = [sL[0] - 10 * sF, sL[1] + 560 * sF];
    const lip = easeInOut(clamp((t - 50.42) / 0.36), 2), open2 = lip;
    const wR = L([sR[0] + 40 * sF, sR[1] + 1000 * sF], [eye[0] + 150 * sF, eye[1] + 440 * sF], lip), eR = L([sR[0] + 60 * sF, sR[1] + 500 * sF], [sR[0] + 40 * sF, sR[1] + 560 * sF], lip);
    fo.arms = { L: { w: wL, elbow: eL, hand: { pose: 'flat', roll: 0.2 } },
        R: { w: wR, elbow: eR, hand: lip > 0.5 ? { poseA: 'relaxed', poseB: 'stroke', k: 0.6, roll: 0.35 } : { poseA: 'clasp', poseB: 'relaxed', k: drop, roll: 1.5 }, handRot: lip > 0.5 ? lerp(-1.2, -0.42, (lip - 0.5) * 2) : undefined } };
    ex.pitch += 0.08 * crouch; ex.lookY -= 0.15 * crouch;
    ctx.save(); ctx.translate(0, dy);
    // the bag falls out of frame
    if (t < 50.6) { const fall = Math.max(0, t - 50.36), hx = sR[0] + 40 * sF, hy = sR[1] + 1030 * sF + 9000 * fall * fall, bw = 640 * sF, bh = 400 * sF, by = hy + 170 * sF;
        ctx.fillStyle = lg(ctx, hx - bw / 2, 0, hx + bw / 2, 0, [[0, '#4a5a6c'], [0.6, '#5e7086'], [1, '#3e4c5c']]); ctx.beginPath(); ctx.roundRect(hx - 60 * sF - bw / 2, by, bw, bh, 70 * sF); ctx.fill(); }
    cvFig2(ctx, foot[0], foot[1], sF, CV_MAYA_C, fo, Lt, t);
    ctx.restore();
    ctx.save(); ctx.globalCompositeOperation = 'screen'; ctx.fillStyle = rg(ctx, 540, 520, 30, 1100, [[0, 'rgba(255,240,210,0.22)'], [1, 'rgba(255,240,210,0)']]); ctx.fillRect(0, 0, W, H); ctx.restore();
    ctx.restore();
    ttMotes(ctx, t, 0, 100, W, 1500, 30, '#fff0c8', 0.45, 372);
}, { post: { grade: 'rgba(110,80,40,0.12)', vig: 0.85 }, name: 'S37b Maya opens her arms (V5)' });

// 38a · Lily (50.909 – 51.591): in the kitchen doorway with her bunny, in the light from the hall. For a moment she
// cannot believe it (wide eyes, a double blink); then her face breaks into joy and tears ("Mom!"); the bunny drops
// out of her hands and she starts toward her.
cvReplace(50.909, 51.591, (ctx, lt, t) => {
    const Lt = { x: -0.1, key: '#fff0dc', amb: '#5a4434', rim: '#ffe8c8', rimK: 1.3, k: 1 };
    const wake = smooth(span(t, 50.93, 51.06)), joy = smooth(span(t, 51.12, 51.36)), call = cvBump(t, 51.2, 51.56), go = easeIn(clamp((t - 51.38) / 0.21), 2), rel = smooth(span(t, 51.33, 51.47));
    soft(ctx, 's38aBg', 9, c => { const C = cvCam({ X: 0.8, Y: 1.0, hy: 720, f: 900 }); cvKitchen(c, t, C, { tv: 0, sun: 1, steam: 0 }); });
    ctx.save(); ctx.globalCompositeOperation = 'screen'; ctx.fillStyle = rg(ctx, 600, 700, 40, 1000, [[0, 'rgba(255,236,200,0.42)'], [1, 'rgba(255,236,200,0)']]); ctx.fillRect(0, 0, W, H); ctx.restore();
    const exL = Object.assign({}, CVX.kid, { smile: lerp(0, 0.95, joy), cheek: lerp(0.1, 0.8, joy), squint: 0.3 * joy, shut: lerp(1, 0.0, Math.max(call, 0.5 * joy)), browUp: lerp(0.4 + 0.5 * wake, 0.45, joy), browIn: lerp(0.15, 0.32, joy),
        wide: 0.45 * wake * (1 - joy), open: lerp(1.0 + 0.12 * wake, 1, joy), jaw: 0.1 * wake * (1 - joy) + 0.5 * call + 0.1 * go, lookX: 0.02, lookY: -0.2, yaw: 0.0, pitch: -0.07 + 0.06 * go, roll: 0.02 * Math.sin(t * 3),
        tear: 0.3 + 0.7 * joy, stream: 0.8 * smooth(span(t, 51.25, 51.59)), flush: 0.35 * joy, breath: 0.45 + 0.3 * Math.sin(t * 6), closed: 0.95 * (cvBump(t, 50.98, 51.05) + cvBump(t, 51.07, 51.13)), blink: 0, shoulders: 0.25 * wake * (1 - joy) });
    const sl = 1.24 + 0.16 * go, xl = 545, yl = 800 + 40 * go, BL = cv2Body(xl, yl, sl, CV.lily, exL, { Lt });
    // the bunny in the crook of her right arm (screen left), her left hand round its side; it drops as she starts to run
    const ks = sl / 0.8, bx0 = xl - 110 * sl, by0 = yl + 390 * sl, fall = Math.max(0, t - 51.34), bx = bx0 - 120 * fall, by = by0 + 9500 * fall * fall;
    const swing = go;
    const wR = [lerp(bx0 - 70 * sl, BL.R[0] - 70 * ks, rel), lerp(by0 + 118 * sl, BL.R[1] + 250 * ks, rel)], eR = [lerp(BL.R[0] + 14 * ks, BL.R[0] + 30 * ks, rel), lerp(BL.R[1] + 215 * ks, BL.R[1] + 230 * ks, rel)];
    const wL = [lerp(bx0 + 40 * sl, BL.L[0] - 30 * ks, rel), lerp(by0 + 200 * sl, BL.L[1] + 360 * ks, rel)], eL = [lerp(BL.L[0] - 20 * ks, BL.L[0] - 50 * ks, rel), BL.L[1] + 190 * ks];
    if (go > 0) { ctx.save(); ctx.filter = `blur(${(2.5 * go).toFixed(1)}px)`; }
    const out = {};
    hvFace(ctx, xl, yl, sl, CV.lily, exL, Lt, t, { arms: { L: { w: wL, elbow: eL, noHand: true }, R: { w: wR, elbow: eR, noHand: true } }, out });
    if (out.L) { ctx.save(); ctx.setTransform(out.L.M); const a = out.L.handArgs.slice(); a[8] = Object.assign({}, a[8], { poseA: 'hold', poseB: 'clasp', k: rel, roll: lerp(0.9, 1.4, rel) }); if (rel < 0.5) a[4] = -0.2; cvHand2(...a); ctx.restore(); }
    if (fall < 0.4) cvBunny(ctx, bx, by, 1.02 * sl, -0.38 - 2.0 * fall, t, { squeeze: 0.45 * (1 - rel), lx: Lt.x, swing: 0.3 * rel });
    if (out.R) { ctx.save(); ctx.setTransform(out.R.M); const a = out.R.handArgs.slice(); if (rel < 0.5) a[4] = 1.05; a[8] = Object.assign({}, a[8], { poseA: 'hold', poseB: 'clasp', k: rel, roll: lerp(0.25, 0.6, rel) }); cvHand2(...a); ctx.restore(); }
    if (go > 0) ctx.restore();
}, { post: { grade: 'rgba(110,80,40,0.1)', vig: 0.8 }, name: 'S38a Lily sees her (V5)' });

// 38b · the run (51.591 – 52.273): from her mother's height, the camera backing toward the door ahead of her. Her feet
// land on the 8ths (the head bobs, the body sways over each foot, the bunches flick up and lag), her arms pump; she
// slows in the last steps and lifts her right hand, palm out, as she did to the screen.
cvReplace(51.591, 52.273, (ctx, lt, t) => {
    const Lt = { x: 0.05, key: '#fff0dc', amb: '#5a4434', rim: '#ffe8c8', rimK: 1.2, k: 1 };
    const u = lt / 0.682, slow = smooth(span(t, 51.98, 52.2)), reach = easeInOut(clamp((t - 52.0) / 0.26), 2);
    const ph = (t - 51.591) / (BM.beat / 2) * Math.PI, stride = 1 - slow, bob = Math.abs(Math.sin(ph)) * stride, side = Math.sin(ph) * stride;
    const zb = lerp(1.14, 1.0, easeOut(u, 2)); ctx.save(); ctx.translate(540, 760); ctx.scale(zb, zb); ctx.translate(-540, -760);
    soft(ctx, 's38bBg', 10, c => { const C = cvCam({ X: 0.6, Y: 0.95, hy: 760, f: 900 }); cvKitchen(c, t, C, { tv: 0, sun: 1, steam: 0 }); });
    ctx.restore();
    ctx.save(); ctx.globalCompositeOperation = 'screen'; ctx.fillStyle = rg(ctx, 540, 900, 40, 1200, [[0, 'rgba(255,236,200,0.38)'], [1, 'rgba(255,236,200,0)']]); ctx.fillRect(0, 0, W, H); ctx.restore();
    const sl = lerp(1.5, 1.95, easeIn(u, 1.3)), xl = 545 + 18 * side, yl = 760 - 30 * bob + 50 * u;
    const exL = Object.assign({}, CVX.kidJoy, { smile: 0.9, cheek: 0.85, squint: 0.3 + 0.1 * slow, shut: 0, jaw: 0.22 * (1 - slow) + 0.08 + 0.04 * bob, browUp: 0.45, browIn: 0.3, lookX: 0.0, lookY: -0.08, pitch: -0.04 + 0.05 * bob, roll: 0.05 * side, yaw: 0.04 * side,
        tear: 1, stream: 1, flush: 0.45, breath: 0.6 + 0.3 * bob, blink: 0, hairSwing: 0.7 * Math.sin(ph - 0.9) * stride, bodyYaw: 0.08 * side });
    const BL = cv2Body(xl, yl, sl, CV.lily, exL, { Lt }), ks = sl / 0.8;
    // arms: elbows bent, loosely closed hands swinging opposite to the legs; the right (screen left) rises palm-out at the end
    const pump = (sd) => { const f = 0.5 + 0.5 * Math.sin(ph) * sd * stride, sh = sd < 0 ? BL.L : BL.R;   // f = 1 forward (in front, up), 0 back (by the hip)
        return { w: [sh[0] - sd * lerp(-10, 60, f) * ks, sh[1] + lerp(400, 330, f) * ks], elbow: [sh[0] + sd * lerp(30, 40, f) * ks, sh[1] + lerp(185, 205, f) * ks] }; };
    const aL = pump(-1), aR = pump(1);
    const rw = [xl - 185 * sl, yl + 205 * sl], re = [BL.L[0] - 30 * ks, BL.L[1] + 200 * ks];
    aL.w = [lerp(aL.w[0], rw[0], reach), lerp(aL.w[1], rw[1], reach)]; aL.elbow = [lerp(aL.elbow[0], re[0], reach), lerp(aL.elbow[1], re[1], reach)];
    aR.w = [lerp(aR.w[0], BL.R[0] + 10 * ks, slow), lerp(aR.w[1], BL.R[1] + 340 * ks, slow)]; aR.elbow = [lerp(aR.elbow[0], BL.R[0] + 30 * ks, slow), lerp(aR.elbow[1], BL.R[1] + 190 * ks, slow)];
    const out = {};
    ctx.save(); ctx.filter = `blur(${(1.2 * stride).toFixed(1)}px)`;
    hvFace(ctx, xl, yl, sl, CV.lily, exL, Lt, t, { arms: { L: Object.assign({ noHand: true }, aL), R: Object.assign({ noHand: true }, aR) }, out });
    if (out.R) { ctx.save(); ctx.setTransform(out.R.M); const a = out.R.handArgs.slice(); a[8] = Object.assign({}, a[8], { poseA: 'fist', poseB: 'relaxed', k: 0.45 + 0.55 * slow, roll: 1.45 }); cvHand2(...a); ctx.restore(); }
    if (out.L) { ctx.save(); ctx.setTransform(out.L.M); const a = out.L.handArgs.slice(); if (reach > 0.3) a[4] = lerp(a[4], -0.12, smooth((reach - 0.3) / 0.7));
        a[8] = Object.assign({}, a[8], reach > 0.25 ? { poseA: 'relaxed', poseB: 'flat', k: reach, roll: lerp(1.45, Math.PI, reach) } : { poseA: 'fist', poseB: 'relaxed', k: 0.45, roll: 1.45 }); cvHand2(...a); ctx.restore(); }
    ctx.restore();
}, { post: { grade: 'rgba(110,80,40,0.1)', vig: 0.8 }, name: 'S38b the run (V5)' });

// 39 · the stop (52.273 – 52.727): their real hands. The rhyme of the call, framed the same, over Lily's shoulder:
// her mother kneels in the sunlit doorway and raises her left hand; Lily's small right hand lies on it, palm to palm,
// for real. On the musical stop everything is still: only the light breathes and a tear runs.
cvReplace(52.273, 52.727, (ctx, lt, t) => {
    const tf = 52.3, z = 1.0 + 0.025 * smooth(lt / 0.454);
    ctx.save(); ctx.translate(560, 1000); ctx.scale(z, z); ctx.translate(-560, -1000);
    const C = Object.assign({}, CV5_HALL, { f: 1250, cx: 600, hy: 620, eye: 0.9, D: 2.3 });
    cvBlurLayer(ctx, 's39bg5', 9, c => cvHall5(c, tf, 1, { C }));
    const Lt = { x: 0.15, key: '#f4dcc4', amb: '#5a4232', rim: '#fff2d6', rimK: 2.2, k: 0.95 };
    const exM = Object.assign({}, CVX.smile, { smile: 0.62, cheek: 0.62, squint: 0.28, shut: 0.85, browUp: 0.5, browIn: 0.36, fearBrow: 0.15, lookX: -0.16, lookY: 0.1, yaw: 0.05, pitch: 0.04, roll: -0.05,
        tear: 1, stream: 0.8 + 0.2 * smooth(lt / 0.454), flush: 0.22, blink: 0, breath: 0.45, jaw: 0.03 });
    const xm = 600, ym = 520, sm = 1.1, hsM = sm * 1.15;
    const mp = [622, 1290], mr = 0.04;
    hvFace(ctx, xm, ym, sm, CV_MAYA_C, exM, Lt, tf, { arms: { L: { swing: 0.02 }, R: { w: [mp[0] + 4, mp[1] + 30], elbow: [890, 1560], noHand: true } } });
    cvPalm5(ctx, mp[0], mp[1], hsM, mr, -1, CV_MAYA_C, Lt, { press: 0.6, curl: 0.06, hand: { size: 1 } });
    // Lily: the back of her head and her shoulder, near and soft, at the left; her right forearm up to her hand on her mother's
    const LtL = { x: 0.2, key: '#c8a890', amb: '#2a1c16', rim: '#fff0d8', rimK: 2.2, k: 0.7 }, lp = [612, 1318], ls = 1.32;
    cvBlurLayer(ctx, 's39lily5', 7, c => { cvLilyBack(c, 130, 1260, 1.75, tf, { x: 0.5, rim: '#fff0d0', rimK: 1.6 }, { swing: 0 }); });
    cvBacklit(ctx, 'lilyhand39', c => { cvPjForearm(c, lp[0] - 4, lp[1] + 4, 560, 1830, 1.3, LtL, { lit: 0.5, seed: 9 });
        cvHand2(c, lp[0], lp[1], ls, -0.05, 1, CV.lily.skin, LtL, { poseA: 'press', poseB: 'relaxed', k: 0.08, roll: 0, child: true, size: cvHSize(true) }); }, { dark: 0.16, rim: '#fff2d8', rimA: 0.38 });
    ctx.save(); ctx.globalCompositeOperation = 'screen'; ctx.fillStyle = rg(ctx, 620, 1150, 10, 520, [[0, col('#fff0d8', 0.22 + 0.06 * Math.sin(lt * 9))], [1, 'rgba(255,236,200,0)']]); ctx.fillRect(0, 0, W, H); ctx.restore();
    ctx.restore();
}, { post: { grade: 'rgba(110,80,40,0.1)', vig: 0.9 }, name: 'S39 the stop: their real palms (V5)' });

// ================================================================ 40 · the embrace (52.727 – 55.455): 2.73 s, two angles
// The impact lands on the major-key uplift: Lily jumps in, her head drops onto her mother's shoulder, the bunches fly
// on and swing back; they rock together on the bar; on every clap the hands squeeze. CV5_EMB(t) is the shared motion.
function cv5Emb(t) {
    const u = t - 52.727, land = 1 - Math.exp(-Math.max(0, u) / 0.06), bounce = Math.exp(-Math.max(0, u) / 0.16) * Math.sin(Math.max(0, u) * 24);
    return { u, land, bounce, rock: Math.sin(u * 3.456 - 0.4) * smooth(clamp(u / 0.4)), sq: hvPls(CV_CLAP, t, 0.2), sob: Math.max(0, Math.sin(u * 7.6)) * Math.exp(-u * 0.6) };
}
// a) over Maya's shoulder: Lily's face on her mother's shoulder, eyes shut, crying and smiling; her arms go round her
//    mother's neck and back, her small hands clutch the coat and the hair.
cvReplace(52.727, 54.091, (ctx, lt, t) => {
    const E = cv5Emb(t), Lt = { x: -0.3, key: '#ffe6c8', amb: '#5a3e2c', rim: '#fff0c8', rimK: 1.4, k: 1 };
    const z = 1.0 + 0.05 * easeInOut(clamp(lt / 1.364), 2); ctx.save(); ctx.translate(560, 1000); ctx.scale(z, z); ctx.rotate(0.012 * E.rock); ctx.translate(-560, -1000);
    soft(ctx, 's40aBg5', 10, c => { const C = cvCam({ X: 0.4, Y: 1.1, hy: 760, f: 950 }); cvKitchen(c, t, C, { tv: 0, sun: 1, steam: 0 }); });
    glow(ctx, 300, 500, 700, '#fff0d0', 0.3); ttMotes(ctx, t, 0, 0, W, 1300, 22, '#fff0c8', 0.45, 401);
    // Lily: her head comes in from below left and lands on the shoulder (a small squash), then rocks with her mother
    const xl = 392 + 8 * E.rock - 70 * (1 - E.land), yl = 700 + 90 * (1 - E.land) + 10 * E.bounce, sl = 1.1;
    const exL = Object.assign({}, CVX.kidHug, { smile: 0.85 + 0.1 * E.sq, cheek: 0.9, squint: 0.5, closed: 1, open: 0.05, jaw: 0.04 + 0.08 * E.sob, lookX: 0.3, yaw: 0.24, roll: 0.17 + 0.02 * E.rock + 0.05 * (1 - E.land), pitch: 0.04,
        tear: 1, stream: 1, flush: 0.45, blink: 0, squish: 0.55 + 0.25 * E.sq + 0.2 * Math.max(0, E.bounce), squishSide: 1, breath: 0.5 + 0.35 * E.sob, shoulders: 0.3 * E.sob,
        hairSwing: 0.9 * E.bounce + 0.12 * E.rock });
    ctx.save(); ctx.beginPath(); ctx.moveTo(-200, -200); ctx.lineTo(W + 200, -200); ctx.lineTo(W + 200, 1100); ctx.quadraticCurveTo(300, 1060, -200, 1150); ctx.closePath(); ctx.clip();   // her body is hidden behind her mother's
    hvFace(ctx, xl, yl, sl, CV.lily, exL, Lt, t, { arms: { L: false, R: false } }); ctx.restore();
    // Maya from behind (her hair moves as she rocks; the coat pulls toward the child's hands on the claps)
    const xm = 812 + 6 * E.rock + 18 * Math.max(0, E.bounce), ym = 700;
    cvMayaBack(ctx, xm, ym, 1.1, t, { x: 0.3, rim: '#fff0c8', rimK: 1.2 }, { squeeze: E.sq });
    ctx.fillStyle = lg(ctx, 0, 1380, 0, 1950, [[0, 'rgba(30,18,10,0)'], [1, 'rgba(30,18,10,0.5)']]); ctx.fillRect(-100, 1380, W + 200, 700);   // her lower back falls into shadow
    // Lily's arms: the right over her mother's left shoulder, the hand clutching the coat on her back; the left round her
    // neck, the hand in her hair at the nape. Pyjama sleeves with a cuff; the fingers tighten on every clap.
    const LtA = { x: -0.2, key: '#f2dcc4', amb: '#4a3428', rim: '#fff0c8', rimK: 1.2, k: 0.95 }, g = 7 * E.sq, ks = 1.08;
    { const e = [310 + 6 * E.rock, 1040], w = [452 + g * 0.4, 1228 - g];   // right: over her mother's left shoulder
      cvPjForearm(ctx, w[0], w[1], e[0], e[1], 0.62, LtA, { lit: 0.7, seed: 21 });
      cvHand2(ctx, w[0] + 4, w[1] + 4, ks, 2.55, 1, CV.lily.skin, LtA, { poseA: 'drape', poseB: 'clasp', k: 0.15 + 0.5 * E.sq, roll: 0.05, child: true, size: cvHSize(true) }); }
    { const e = [1058 + 6 * E.rock, 1088], w = [948 - g * 0.5, 1238 - g * 0.3];   // left: over her right shoulder
      cvPjForearm(ctx, w[0], w[1], e[0], e[1], 0.6, LtA, { lit: 0.85, seed: 23 });
      cvHand2(ctx, w[0] - 2, w[1] + 4, ks, -2.6, -1, CV.lily.skin, LtA, { poseA: 'drape', poseB: 'clasp', k: 0.15 + 0.5 * E.sq, roll: 0.05, child: true, size: cvHSize(true) }); }
    ctx.restore();
    ctx.save(); ctx.globalCompositeOperation = 'screen'; ctx.fillStyle = rg(ctx, 180, 260, 20, 900, [[0, 'rgba(255,230,180,0.35)'], [1, 'rgba(255,230,180,0)']]); ctx.fillRect(0, 0, W, H); ctx.restore();
}, { post: { grade: 'rgba(130,90,30,0.14)', vig: 0.85 }, name: 'S40a the embrace: Lily over her shoulder (V5)' });

// b) the reverse, over Lily's shoulder, the sunlit door behind: Maya's cheek against Lily's hair, eyes shut, crying
//    and smiling; one hand strokes the back of Lily's head (down the parting, fingers soft and together), the other
//    lies across her back and squeezes on the claps. They rock together; the bunches sway.
cvReplace(54.091, 55.455, (ctx, lt, t) => {
    const E = cv5Emb(t), Lt = { x: 0.3, key: '#f2d8bc', amb: '#5a4030', rim: '#fff2d0', rimK: 2.0, k: 0.95 };
    const z = 1.02 + 0.04 * easeInOut(clamp(lt / 1.364), 2); ctx.save(); ctx.translate(560, 1000); ctx.scale(z, z); ctx.rotate(-0.01 * E.rock); ctx.translate(-560, -1000);
    const C = Object.assign({}, CV5_HALL, { f: 1150, cx: 640, hy: 600, eye: 0.95, D: 2.4 });
    cvBlurLayer(ctx, 's40bBg5', 10, c => cvHall5(c, 54.1, 1, { C }));
    ttMotes(ctx, t, 0, 0, W, 1300, 26, '#fff0c8', 0.5, 402);
    const laugh = smooth(span(t, 54.75, 55.1)), sob = E.sob;
    const exM = Object.assign({}, CVX.smile, { smile: 0.7 + 0.2 * laugh, cheek: 0.75 + 0.15 * laugh, squint: 0.45, closed: 1, shut: 0.7 - 0.5 * laugh, jaw: 0.03 + 0.06 * laugh + 0.04 * sob, lookX: -0.4, yaw: -0.22, roll: -0.2 + 0.02 * E.rock, pitch: 0.08,
        tear: 1, stream: 1, flush: 0.3, blink: 0, breath: 0.5 + 0.3 * Math.sin(t * 4), squish: 0.4, squishSide: -1, shoulders: 0.2 * sob });
    const xm = 702 + 6 * E.rock, ym = 745, sm = 1.12, BMc = cv2Body(xm, ym, sm, CV_MAYA_C, exM, { Lt });
    hvFace(ctx, xm, ym, sm, CV_MAYA_C, exM, Lt, t, { arms: { L: false, R: false } });
    const xl = 412 + 5 * E.rock, yl = 990, sL = 1.28;
    cvLilyBack(ctx, xl, yl, sL, t, Lt, { squashR: 0.85, swing: 14 * E.rock });
    // her right hand (screen left) round Lily's side, lying across her back; it squeezes on the claps
    { const hx = 228 + 6 * E.rock, hy = 1520, sq = E.sq;
      cvArm2(ctx, -160, 1720, hx - 8, hy + 8, sm, 1, CV_MAYA_C, Lt, { sleeve: 'blazer', col: CV_MAYA_C.blazer, elbow: [-60, 1560], topLit: true, shadowK: 1.2, handRot: Math.PI * 0.47, hand: { poseA: 'drape', poseB: 'clasp', k: 0.1 + 0.45 * sq, roll: 0.0, size: 1 } }); }
    // her left hand on the back of Lily's head: the forearm over Lily's right shoulder, the hand stroking down the hair
    { const st = 0.5 - 0.5 * Math.cos((t - 54.091) * 4.6), hx = 524 + 5 * E.rock - 10 * st, hy = 1060 + 60 * st;
      cvArm2(ctx, BMc.R[0] + 30, BMc.R[1] + 40, hx, hy, sm, -1, CV_MAYA_C, Lt, { sleeve: 'blazer', col: CV_MAYA_C.blazer, elbow: [880, 1470], topLit: true, shadowK: 1.3,
          handRot: -0.74 + 0.06 * st, hand: { poseA: 'stroke', poseB: 'drape', k: 0.35 + 0.3 * st, roll: 0.0, size: 0.92 } }); }
    ctx.restore();
}, { post: { grade: 'rgba(130,90,30,0.14)', vig: 0.85 }, name: 'S40b the embrace: Maya over her shoulder (V5)' });

// ================================================================ 41 · she can smell it (55.455 – 56.364), retimed
// The coffee callback, kept from V4 and compressed into two beats so the embrace can last 2.73 s: the mug is already
// under her nose; she breathes in -- and her eyes open wide; she laughs, crying, and turns to Lily.
cvReplace(55.455, 56.364, (ctx, lt, t) => {
    cvS21(ctx, lt + 0.9, t, { back: 1,
        lift: t => 1,
        cup: t => { const dn = smooth(span(t, 56.08, 56.36)); return [512 + 30 * dn, 1010 + 120 * dn, -0.02]; },
        ex: t => { const inh = smooth(span(t, 55.46, 55.6)) * (1 - smooth(span(t, 55.66, 55.74))), smell = smooth(span(t, 55.64, 55.78)), turn = smooth(span(t, 55.94, 56.24)), laugh = smooth(span(t, 55.8, 56.0));
            return Object.assign({}, CVX.smile, { smile: lerp(0.3, 0.95, smell), cheek: lerp(0.25, 0.85, smell), squint: 0.4 * laugh, shut: lerp(0.9, 0.4, laugh), closed: 0.9 * (1 - smell), wide: 0.35 * smell * (1 - laugh),
                flare: 0.7 * inh, browUp: 0.2 + 0.45 * smell, browIn: 0.1 + 0.15 * smell, lookX: lerp(0.1, 0.85, turn), lookY: lerp(0.3, 0.05, smell), yaw: lerp(0.04, 0.26, turn), pitch: 0.04 - 0.05 * inh, roll: 0.03,
                shoulders: 0.35 * inh, breath: 0.35 + 0.6 * inh, jaw: 0.04 + 0.16 * laugh, tear: 0.4 + 0.6 * smell, stream: 0.7 * smell, flush: 0.2 + 0.15 * laugh, blink: 0, lean: 0.1 }); },
        lily: t => Object.assign({}, CVX.kid, { yaw: -0.45, lookX: -0.85, lookY: -0.3, pitch: -0.05, smile: lerp(0.55, 1, smooth(span(t, 55.7, 55.9))), cheek: 0.8, squint: 0.3, browUp: 0.35, blink: 0, jaw: 0.1 * smooth(span(t, 55.82, 56.0)) }) });
}, { post: { grade: 'rgba(120,84,40,0.12)', vig: 0.85 }, name: 'S41 she can smell it again (V5)' });

// ================================================================ 8b · the hug at 10 s (9.091 – 10.909)
// The V4 shot, with Maya's hand rebuilt: the cardigan sleeve pushed up past the elbow (she has been cooking), so the
// forearm runs bare and smooth into the wrist (no cuff corner); the hand lies over the crown in a soft drape, the
// fingers curving down with the head; it strokes her hair in long slow passes (crown -> far side and back), the
// fingers moving a little on each pass.
const CV5_HUG = { v5: true };
// With CV5_HUG active, the arm (once the hand is on her head) is drawn in two layers: the arm BEHIND Lily (cardigan,
// the pushed-up roll, the bare forearm rising behind her head), then, after Lily, only the hand, coming over the top of
// her head from behind: no wrist or cuff is ever seen against her hair.
const _cvHugArmDrawV4 = cvHugArmDraw;
cvHugArmDraw = function (ctx, g, A, BM_, part = 'arm') {
    const H = window.__H || {};
    if (!H.v5 || A.u < 0.8) return _cvHugArmDrawV4(ctx, g, A, BM_, part);
    const M = CV_MAYA_K, ms = g.ms, hc = A.hc, R0 = A.R0, k = smooth((A.u - 0.8) / 0.2), st = g.stroke || 0, t = g.t;
    const L2 = (a, b, u) => [lerp(a[0], b[0], u), lerp(a[1], b[1], u)], dir = a => [Math.cos(a), Math.sin(a)];
    const phw = lerp(-2.25, -1.98, st), W5 = [hc[0] + dir(phw)[0] * R0 * 0.93, hc[1] + dir(phw)[1] * R0 * 0.93];
    const E5 = [hc[0] - 1.72 * R0, hc[1] + 0.5 * R0];
    const wr = L2(A.wr, W5, k), el = L2(A.el, E5, k);
    const rot = lerp(A.rot, 1.6 + 0.2 * st, k), roll = lerp(A.hand.roll ?? -1.2, -0.85, k);
    const LtA = Object.assign({}, g.Lt, { rimK: Math.min(g.Lt.rimK ?? 0.6, 0.45), rim: cvMixH(g.Lt.rim || '#ffe0b0', M.knit, 0.5) });
    if (part === 'arm') {
        cvArm2(ctx, A.sk[0], A.sk[1], wr[0], wr[1], ms, 1, M, LtA, { sleeve: 'knit', col: M.knit, gshade: BM_.gshade, elbow: el, noHand: true, ease: 6, pushed: 0.58 });
        ctx.save(); { ctx.beginPath(); ctx.rect(-6000, -6000, 12000, 12000); ctx.arc(wr[0], wr[1], 80 * ms, 0, TAU, true); ctx.clip('evenodd'); }
        cv2Caps(ctx, g.mx, g.my, ms, M, g.exM, g.Lt, g.t, {}, [1]); ctx.restore();
        return null;
    }
    // the hand over her crown: the back of the hand to us, the fingers together and curving down with her head; on each
    // pass the fingers flex a little in turn (a ripple from the index to the little finger)
    const wig = [0, 1, 2, 3].map(i => 0.07 * Math.sin((t - 9.36) * 6.9 - i * 0.7) * k);
    const fd = rot - Math.PI / 2, sc = [wr[0] + Math.cos(fd) * 130 * ms, wr[1] + Math.sin(fd) * 130 * ms];
    ctx.save(); ctx.beginPath(); ctx.arc(hc[0], hc[1], R0 + 8 * ms, 0, TAU); ctx.clip(); ctx.filter = `blur(${14 * ms}px)`; ctx.fillStyle = `rgba(30,12,4,${0.28 * k})`;
    ctx.beginPath(); ctx.ellipse(sc[0], sc[1] + 24 * ms, 130 * ms, 44 * ms, fd, 0, TAU); ctx.fill(); ctx.restore();
    // the wrist goes behind her head: the hand is cut along her hair's outline on the wrist side
    ctx.save(); { const ux = Math.cos(fd), uy = Math.sin(fd), nx = -uy, ny = ux, c0 = [wr[0] + ux * 125 * ms, wr[1] + uy * 125 * ms];
      ctx.beginPath(); ctx.arc(hc[0], hc[1], R0 + 12 * g.ls, 0, TAU); ctx.closePath();
      const q = [[c0[0] + nx * 900, c0[1] + ny * 900], [c0[0] + nx * 900 + ux * 900, c0[1] + ny * 900 + uy * 900], [c0[0] - nx * 900 + ux * 900, c0[1] - ny * 900 + uy * 900], [c0[0] - nx * 900, c0[1] - ny * 900]];
      const ccw = (q[1][0] - q[0][0]) * (q[2][1] - q[0][1]) - (q[1][1] - q[0][1]) * (q[2][0] - q[0][0]) < 0; if (ccw) q.reverse();
      ctx.moveTo(q[0][0], q[0][1]); for (const p of q.slice(1)) ctx.lineTo(p[0], p[1]); ctx.closePath(); ctx.clip('nonzero'); }
    const hand = cvHand2(ctx, wr[0], wr[1], ms, rot, 1, M.skin, g.Lt, { poseA: 'stroke', poseB: 'drape', k: 0.55 + 0.25 * st + 0.2 * (g.grip || 0), roll, pitch: 0.1 * k, size: 1, wig });
    ctx.restore();
    // her hair pushed into soft waves between the fingertips
    if (hand && hand.tips) { const hcol = CV.lily.hairCol || '#4a2a1a', rr = rngFrom(907);
        ctx.save(); ctx.lineCap = 'round'; ctx.beginPath(); ctx.arc(hc[0], hc[1], R0 + 10 * g.ls, 0, TAU); ctx.clip();
        for (const tp of hand.tips) for (let q = 0; q < 3; q++) { const a0 = Math.atan2(tp[1] - hc[1], tp[0] - hc[0]) + (rr() - 0.5) * 0.12, rad = Math.hypot(tp[0] - hc[0], tp[1] - hc[1]);
            const p0 = [hc[0] + Math.cos(a0 - 0.1) * (rad + 5), hc[1] + Math.sin(a0 - 0.1) * (rad + 5)], p1 = [hc[0] + Math.cos(a0 + 0.08) * (rad - 4), hc[1] + Math.sin(a0 + 0.08) * (rad - 4)];
            ctx.strokeStyle = col(rr() < 0.5 ? hcol : _lt(hcol, 0.2), 0.5 * k); ctx.lineWidth = (1.5 + rr() * 1.5) * ms; ctx.beginPath(); ctx.moveTo(p0[0], p0[1]); ctx.quadraticCurveTo(tp[0], tp[1], p1[0], p1[1]); ctx.stroke(); }
        ctx.restore(); }
    return { hand };
};
{ const i = SHOTS.findIndex(s => Math.abs(s.a - 9.091) < 1e-3), f0 = SHOTS[i].fn;
  SHOTS[i].fn = (ctx, lt, t, d) => { window.__H = CV5_HUG; try { return f0(ctx, lt, t, d); } finally { window.__H = undefined; } };
  SHOTS[i].name += ' + V5 hand'; }

// ================================================================ 19 · the thermometer (19.545 – 21.364), restaged
// V4 had the thermometer in a hand near the lens with a stub of sleeve into the corner, and a second arm that appeared
// out of nowhere as the hand dropped away. Now it is one arm: her right hand holds the thermometer in front of her chest,
// the camera starts close on its display (38.9, flashing red on the two beeps) and pulls back to her face as she reads
// it; she swallows, lets her head fall back against the cushion and lowers the same hand, still holding it, to the duvet.
function cvS19v5(ctx, lt, t) {
    const Lt = { x: 0.55, key: '#e8eef6', amb: '#3a4454', rim: '#dce6f4', rimK: 0.6, k: 0.95 };
    const pull = easeInOut(clamp((t - 20.02) / 0.48), 2), lower = easeInOut(clamp((t - 20.62) / 0.42), 2), back = smooth(span(t, 20.75, 21.15));
    const beep = Math.max(t >= 19.55 ? Math.exp(-(t - 19.55) / 0.09) : 0, t >= 19.77 ? Math.exp(-(t - 19.77) / 0.09) : 0);
    const xm = 640, ym = 700 + 30 * back, sm = 0.98;
    const swallow = Math.sin(clamp((t - 20.42) / 0.22) * Math.PI);
    // she reads it (eyes down to the display), then looks up as it sinks in, swallows, and lets her head fall back
    const up = smooth(span(t, 20.12, 20.34)), down = 1 - up;
    const ex = Object.assign({}, CVX.smile, { smile: 0, cheek: 0, shut: lerp(0.62, 0.75, back), closed: Math.max(0.36 * down, 0.85 * back), squint: 0.15, browIn: 0.5 + 0.15 * pull, fearBrow: 0.35 + 0.15 * pull, browUp: 0.2 + 0.2 * up * (1 - back),
        lookX: lerp(0.3, -0.05, up), lookY: lerp(1.3, 0.15, up), yaw: -0.14, roll: 0.06 + 0.06 * back, pitch: lerp(0.12, -0.08, back) + 0.03 * swallow, jaw: 0.05 + 0.04 * swallow,
        flush: 0.45, sweat: 0.4, pallor: 0.12, breath: 0.45 + 0.3 * Math.sin(t * 3.2), blink: t > 20.2 && t < 20.6 ? hxBlink(t, 191, 2.4) : 0, shoulders: -0.1 * back });
    const BMb = cv2Body(xm, ym, sm, CV_MAYA_K, ex, { Lt });
    const S = BMb.L;
    // the arm: wrist in front of her chest (a fever tremor), then down onto the duvet
    const trem = (1 - lower) * (2.2 * Math.sin(t * 23) + 1.4 * Math.sin(t * 37 + 1));
    const W0 = [S[0] + 160, S[1] + 150], W1 = [S[0] + 96, 1488];
    const wrAt = k => [lerp(W0[0], W1[0], k), lerp(W0[1], W1[1], k)], elAt = k => [lerp(S[0] + 14, S[0] - 48, k), lerp(S[1] + 340, S[1] + 372, k)];
    const w_ = wrAt(lower), wr = [w_[0] + trem, w_[1] + trem * 0.6], el = elAt(lower);
    const rotAt = k => lerp(1.24, 1.78, k), hRot = rotAt(lower);
    // the fingers let go once the hand is down: the thermometer stays where it landed on the duvet
    const rel = smooth(span(t, 21.06, 21.32));
    const ho = { poseA: 'pinch', poseB: 'relaxed', k: 0.3 * lower + 0.55 * rel, roll: lerp(0.55, 0.3, lower) };
    const TS = 0.5, TL = 560 * TS;
    // where the thermometer sits for a given lowering k (hand pinch -> its body, the display clear of the fingers)
    const thermoAt = (k, wxy) => { const w = wxy || wrAt(k), e = elAt(k), d = Math.hypot(w[0] - e[0], w[1] - e[1]), fx = (w[0] - e[0]) / d, fy = (w[1] - e[1]) / d, r = rotAt(k), f = r - Math.PI / 2;
        const h = cvHand2(pooled('dry19v5', 8, 8).getContext('2d'), w[0] + fx * 6 * sm, w[1] + fy * 6 * sm, sm, r, -1, CV_MAYA_K.skin, Lt, { poseA: 'pinch', poseB: 'relaxed', k: 0.3 * k, roll: lerp(0.55, 0.3, k) });
        return { x: h.pinch[0] + Math.cos(f) * 0.1 * TL, y: h.pinch[1] + Math.sin(f) * 0.1 * TL, r: f }; };
    const th = rel > 0 ? (() => { const a = thermoAt(1); return { x: a.x + 6 * rel, y: a.y + 10 * rel, r: a.r + 0.12 * rel }; })() : thermoAt(lower, wr);
    // the camera: close on the display, then back to her
    const th0 = thermoAt(0), dsp = [th0.x + Math.cos(th0.r) * 0.34 * TL, th0.y + Math.sin(th0.r) * 0.34 * TL];
    const z0 = 1.78 + 0.08 * clamp(lt / 0.47), z = lerp(z0, 1.04 + 0.03 * clamp((t - 20.5) / 0.86), pull);
    const cx = lerp(dsp[0] - 30, 540, pull), cy = lerp(dsp[1] - 90, 900, pull);
    ctx.save(); ctx.translate(540, 900); ctx.scale(z, z); ctx.translate(-cx, -cy);
    // the wall and headboard: soft while we are close on the display, sharp once we are back
    cvBlurLayer(ctx, 's19bg5', lerp(9, 0, pull), c => cvBedHead(c, t, Lt));
    hvFace(ctx, xm, ym, sm, CV_MAYA_K, ex, Lt, t, { arms: { L: false, R: { w: [BMb.R[0] + 40, BMb.R[1] + 800 * sm], elbow: [BMb.R[0] + 70, BMb.R[1] + 420 * sm] } } });
    // the duvet across her lap
    ctx.fillStyle = lg(ctx, 0, 1450, 0, 1920, [[0, '#9ab0cc'], [1, '#6a809c']]); ctx.beginPath(); ctx.moveTo(-100, 1520); ctx.bezierCurveTo(300, 1430, 700, 1500, 1200, 1440); ctx.lineTo(1200, 2100); ctx.lineTo(-100, 2100); ctx.fill();
    // the hand's shadow on the duvet as it lands
    if (lower > 0.6) { ctx.save(); ctx.globalAlpha = smooth((lower - 0.6) / 0.4) * 0.3; ctx.filter = 'blur(14px)'; ctx.fillStyle = '#28324a'; ellipse(ctx, wr[0] + 120, 1530, 170, 34); ctx.fill(); ctx.restore(); }
    const handFn = (c, q) => {
        cvThermo(c, th.x, th.y, TS, th.r, t, { flash: beep });
        return cvHand2(c, q.wx + q.fwdx * 6 * sm, q.wy + q.fwdy * 6 * sm, sm, hRot, -1, CV_MAYA_K.skin, Lt, ho);
    };
    cvArm2(ctx, S[0], S[1], wr[0], wr[1], sm, -1, CV_MAYA_K, Lt, { sleeve: 'knit', col: CV_MAYA_K.knit, gshade: BMb.gshade, elbow: el, handRot: hRot, hand: ho, handFn, topLit: true });
    cv2Caps(ctx, xm, ym, sm, CV_MAYA_K, ex, Lt, t, {}, [-1]);
    cvBlindStripes(ctx, -0.35, 0.12, 0);
    ctx.restore();
}
cvReplace(19.545, 21.364, (ctx, lt, t) => cvS19v5(ctx, lt, t), { post: { grade: 'rgba(70,80,110,0.22)', vig: 0.95 }, name: 'S19 the thermometer, 38.9 (V5: one arm)' });

// ================================================================ 26 · she cannot breathe (32.727 – 34.545), re-acted
// V4 had her standing upright with her hands hanging over the table's edge; nothing in the body said "no air". Now she
// is closer (a medium close-up), braced on the table with one locked arm (it goes out of frame to the table edge) and
// the other hand pressed flat to the top of her chest, where she cannot get the air in. Two shallow, useless breaths,
// then a real gasp on each pair of monitor blips (33.41 / 34.32): the shoulders heave up to her ears, the chest lifts
// the hand on it, the chin comes up, mouth open, brows knitted, neck tight, the fingers clutch at the cardigan; then
// the collapse: head down, eyes squeezed shut. The braced arm and the hand tremble the whole time, more after each
// gasp. Lily watches from the hall doorway, the bunny crushed to her chest, flinching on each gasp.
function cv5Gasp(t, t0, rise, fall) { if (t < t0) return 0; if (t < t0 + rise) return easeOut((t - t0) / rise); return 1 - smooth(clamp((t - t0 - rise) / fall)); }
function cvS26v5(ctx, lt, t) {
    const Lt = { x: -0.55, key: '#9ab4e8', amb: '#0a1226', rim: '#ffc890', rimK: 0.9, k: 0.78 };
    // the breaths: two shallow ones, a gasp on the first monitor pair, a shallow one, a gasp on the second
    const inh = Math.max(0.32 * cv5Gasp(t, 32.80, 0.12, 0.24), 0.36 * cv5Gasp(t, 33.06, 0.12, 0.26), cv5Gasp(t, 33.40, 0.2, 0.52), 0.38 * cv5Gasp(t, 34.04, 0.12, 0.24), cv5Gasp(t, 34.31, 0.2, 0.52));
    const strain = Math.max(cv5Gasp(t, 33.40, 0.3, 0.9), cv5Gasp(t, 34.31, 0.3, 0.9));
    const sag = 1 - inh;
    const z = 1.04 + 0.06 * easeInOut(lt / 1.82, 2); ctx.save(); ctx.translate(540, 900); ctx.scale(z, z); ctx.translate(-540, -900);
    soft(ctx, 's26bg', 6, c => { const C = cvCam({ X: 0.4, Y: 1.3, hy: 640, f: 880 }); cvKitchenNight(c, t, C); glow(c, 260, 520, 600, '#7a9ad8', 0.22); });
    // the doorway to the hall (right): a white frame, the hall's warm night-light beyond
    const dx0 = 760, dx1 = 1030, dy0 = 380;
    ctx.fillStyle = lg(ctx, 0, dy0, 0, 1400, [[0, '#4a3020'], [1, '#2a1a12']]); ctx.fillRect(dx0, dy0, dx1 - dx0, 1100); glow(ctx, 920, 700, 400, '#ffb870', 0.45);
    ctx.fillStyle = '#3a4258'; ctx.fillRect(dx0 - 34, dy0 - 34, 34, 1100); ctx.fillRect(dx0 - 34, dy0 - 34, dx1 - dx0 + 68, 34); ctx.fillRect(dx1, dy0 - 34, 34, 1100);
    // Lily in the doorway, half behind the jamb, the bunny crushed to her chest; she flinches on each gasp
    { const fl = strain, exL = Object.assign({}, CVX.kid, { smile: 0, cheek: 0.1, browUp: 0.55 + 0.2 * fl, browIn: 0.55, fearBrow: 0.5 + 0.2 * fl, wide: 0.15 + 0.3 * fl, lookX: -0.75, lookY: 0.35, yaw: -0.25, pitch: 0.06 - 0.06 * fl, roll: 0.06, pout: 0.4, tear: 0.45, breath: 0.4 + 0.2 * Math.sin(t * 3.5), blink: hxBlink(t, 261, 3.0), shoulders: 0.35 * fl, reflect: [{ x: 0.5, y: -0.3, col: '#ffd8a0', a: 0.4 }] });
      const xl = 885 + 6 * fl, yl = 770 - 6 * fl, sl = 0.5, BL = cv2Body(xl, yl, sl, CV.lily, exL, { Lt: Object.assign({}, Lt, { x: 0.6, key: '#ffd0a0', rim: '#ffd8a8' }) }), LtL = { x: 0.6, key: '#e8c8a8', amb: '#1a1422', rim: '#ffcf98', rimK: 1.1, k: 0.85 };
      ctx.save(); ctx.beginPath(); ctx.rect(dx0 - 34, 0, 2000, 2000); ctx.clip();
      const bx = xl - 10, by = yl + 330 * sl - 8 * fl;
      hvFace(ctx, xl, yl, sl, CV.lily, exL, LtL, t, { arms: { L: { w: [bx - 60 * sl, by + 110 * sl], elbow: [BL.L[0] - 10, BL.L[1] + 230 * sl], noHand: true }, R: { w: [bx + 70 * sl, by + 120 * sl], elbow: [BL.R[0] + 10, BL.R[1] + 230 * sl], noHand: true } } });
      cvBunny(ctx, bx, by, 0.8 * sl, -0.1, t, { squeeze: 0.6 + 0.35 * fl, lx: 0.6 });
      for (const sd of [-1, 1]) cvHand2(ctx, bx + sd * (62 - 6 * fl) * sl, by + 70 * sl, sl, sd * 0.9, sd, CV.lily.skin, LtL, { pose: 'hold', roll: 0.3, child: true, size: 0.78 });
      ctx.restore();
      ctx.fillStyle = lg(ctx, dx0 - 34, 0, dx0, 0, [[0, '#2a3044'], [1, '#4a5470']]); ctx.fillRect(dx0 - 34, dy0 - 34, 34, 1100); }
    // ---- Maya: her right hand pressed to her chest, the other arm hanging, trembling
    const trem = (k, f) => (1 + 1.6 * strain) * (Math.sin(t * f + k) * 2.2 + Math.sin(t * f * 1.63 + k * 2.1) * 1.3);
    const xm = 420 + trem(1, 31) * 0.4, ym = 640 + 22 * sag - 20 * inh, sm = 1.2;
    // the face: spent (head down, eyes squeezed, mouth slack) <-> the gasp (chin up, mouth wide, brows up and knitted,
    // neck cords, nostrils flared): the air-hunger presets, a little restrained
    const spent = Object.assign({}, HB_SPENT, { closed: 0.62, squint: 0.55, lookY: 0.5, pitch: 0.34, open: 0.55, jaw: 0.24, browUp: 0.12, cyan: 0.14, neck: 0.3, tear: 0.2, stream: 0 });
    const gasp = Object.assign({}, HB_GASP, { closed: 0, squint: 0.35, lookY: -0.2, pitch: -0.16, open: 1, jaw: 0.66, browUp: 0.55, cyan: 0.14, neck: 0.9, wide: 0.12 * strain, tear: 0.25 });
    const exM = { smile: 0, cheek: 0, shut: 0 };
    for (const k of new Set(Object.keys(spent).concat(Object.keys(gasp)))) exM[k] = lerp(spent[k] ?? 0, gasp[k] ?? 0, inh);
    Object.assign(exM, { lookX: -0.18, yaw: -0.18, roll: 0.08 - 0.06 * inh, shoulders: 0.3 + 0.95 * inh, breath: 0.3 + 1.6 * inh, sweat: 0.85, pallor: 0.42, flush: 0.05, blink: 0, hairLag: 0.35 * inh, jaw: exM.jaw + 0.03 * Math.sin(t * 19) });
    const BM_ = cv2Body(xm, ym, sm, CV_MAYA_K, exM, { Lt }), sL = BM_.L, sR = BM_.R, mx = (sL[0] + sR[0]) / 2;
    // the hand flat on her breastbone, fingers across the chest; it rises with the breath and clutches on the gasps
    const wL = [mx - 70 * sm + trem(4, 29) * 0.5, sL[1] + 260 * sm - 18 * inh + trem(6, 33) * 0.4], eL = [sL[0] + 14 * sm, sL[1] + 500 * sm - 8 * inh];
    const wR = [sR[0] + 40 * sm + trem(2, 37) * 0.5, sR[1] + 900 * sm], eR = [sR[0] + 58 * sm + trem(3, 41), sR[1] + 450 * sm - 14 * inh];
    hvFace(ctx, xm, ym, sm, CV_MAYA_K, exM, Lt, t, { arms: {
        L: { w: wL, elbow: eL, handRot: 1.12 - 0.08 * inh, hand: { poseA: 'flat', poseB: 'clasp', k: 0.1 + 0.55 * strain * inh + 0.12 * strain, roll: 0.12, wig: [0.08 * Math.sin(t * 23), 0.1 * Math.sin(t * 27 + 1), 0.1 * Math.sin(t * 25 + 2), 0.12 * Math.sin(t * 29 + 3)] }, shadow: true, shadowK: 1.3, topLit: true },
        R: { w: wR, elbow: eR, noHand: true } } });
    ctx.restore();
}
cvReplace(32.727, 34.545, (ctx, lt, t) => cvS26v5(ctx, lt, t), { post: { grade: 'rgba(20,30,90,0.26)', vig: 1.1 }, name: 'S26 night kitchen: she cannot breathe (V5: tripod, gasps)' });

// ================================================================ 31 · the ward (40.0 – 41.818), the nurse re-blocked
// V4's nurse lowered a straight, unbending tube of an arm and her glove hung beside Maya without touching her. Now the
// nurse checks the monitor, turns, and reaches down: the upper arm goes out to the side, the elbow bends, the forearm
// comes forward and the gloved hand settles over the top of Maya's shoulder, fingers curved over it. Maya's eyes go up
// to her; she lifts her own hand across her chest and lays it over the glove (a thank-you without words); then her
// eyes find Lily's drawing taped to the rail, and the tears come. The whole group sits a little higher than V4 so the
// two hands stay clear of the caption.
function cvS31v5(ctx, lt, t) {
    const Lt = { x: -0.5, key: '#e8f2ff', amb: '#1a2430', rim: '#a8e0d0', rimK: 0.8, k: 0.95 };
    const z = 1.03 + 0.04 * easeInOut(lt / 1.82, 2); ctx.save(); ctx.translate(500, 900); ctx.scale(z, z); ctx.translate(-500, -900);
    soft(ctx, 's31bg', 6, c => cvWard(c, t, { wx: 600 }));
    cvMon20(ctx, 300, 300, 0.82, t, { hr: 114, spo2: 88, rr: 29 });
    const turn = smooth(span(t, 40.42, 40.82)), reach = easeInOut(clamp((t - 40.62) / 0.46), 2), settle = cv5Gasp(t, 41.02, 0.06, 0.3);
    const up = smooth(span(t, 40.86, 41.1)), cover = easeInOut(clamp((t - 41.12) / 0.36), 2), look2 = smooth(span(t, 41.42, 41.68));
    // ---- the nurse (behind the bed, right): from the monitor to her patient
    const xn = 930, yn = 470, sn = 0.88;
    const exN = { smile: 0.12 * cover, cheek: 0.2 * cover, browIn: 0.35, browUp: 0.45, closed: 0.38 + 0.1 * turn + 0.15 * cover, lookX: lerp(-0.95, -0.5, turn), lookY: lerp(-0.3, 0.7, turn), yaw: lerp(-0.34, -0.24, turn), pitch: lerp(-0.06, 0.18, turn), roll: lerp(0, 0.07, turn) + 0.03 * cover, breath: 0.4 + 0.2 * Math.sin(t * 1.7), blink: hxBlink(t, 311, 2.4), shoulders: -0.08 * reach };
    const BN = cv2Body(xn, yn, sn, CV_DOC1, exN, { Lt });
    hvFace(ctx, xn, yn, sn, CV_DOC1, exN, Lt, t, { arms: { L: false, R: { behind: true, swing: 0.02 } } });
    // ---- Maya on the pillows
    const xm = 370, ym = 880, sm = 1.08, rot = -0.08;
    ctx.save(); ctx.translate(xm + 8, ym + 60); ctx.rotate(-0.05); const pw = 300, ph = 260;
    ctx.beginPath(); ctx.moveTo(-pw, -ph + 40); ctx.bezierCurveTo(-pw * 0.4, -ph - 20, pw * 0.4, -ph + 10, pw, -ph + 50); ctx.bezierCurveTo(pw + 40, 0, pw + 30, ph * 0.6, pw - 10, ph); ctx.lineTo(-pw + 10, ph); ctx.bezierCurveTo(-pw - 30, ph * 0.5, -pw - 30, 0, -pw, -ph + 40); ctx.closePath();
    ctx.fillStyle = lg(ctx, 0, -ph, 0, ph, [[0, '#f2f5f7'], [0.55, '#dfe5ea'], [1, '#b8c2cc']]); ctx.fill(); ctx.strokeStyle = 'rgba(60,72,86,0.5)'; ctx.lineWidth = 3; ctx.stroke(); ctx.restore();
    const exM = Object.assign({}, CVX.smile, { smile: 0, cheek: 0, o2: 1, o2rate: 3.8, shut: 0.8, closed: lerp(0.55, 0.22, up) + 0.12 * cover * (1 - look2) - 0.08 * look2, browIn: 0.5 + 0.2 * look2, browUp: 0.35 + 0.15 * up + 0.2 * look2, fearBrow: 0.2,
        lookX: lerp(lerp(0.1, 0.8, up), 0.5, look2), lookY: lerp(lerp(0.2, -0.6, up), 0.8, look2), yaw: 0.12 + 0.1 * up - 0.04 * look2, pitch: 0.05 - 0.05 * up + 0.12 * look2, roll: rot + 0.03 * cover, sweat: 0.4, pallor: 0.3, breath: 0.5 + 0.25 * Math.sin(t * 3.8),
        tear: 0.3 + 0.3 * cover + 0.4 * look2, stream: 0.7 * smooth(span(t, 41.5, 41.8)), blink: t < 40.6 ? hxBlink(t, 312, 2.2) : 0 });
    const BMg = cv2Body(xm, ym, sm, CV_MAYA_G, exM, { Lt });
    hvFace(ctx, xm, ym, sm, CV_MAYA_G, exM, Lt, t, { arms: { L: false, R: false } });
    const bl = y => y - 52;
    // ---- the nurse's arm: upper arm out to the side, a bent elbow, the forearm forward, the glove over Maya's shoulder
    // (it starts hanging at her side, the hand down behind the bed; it rises, the elbow swinging out, and comes down
    // onto the top of Maya's shoulder, fingers curved over the front of it)
    const shM = BMg.R, onSh = [shM[0] + 64, shM[1] - 92 + 5 * settle];
    const mid = Math.sin(reach * Math.PI);
    const wN = [lerp(BN.L[0] + 60, onSh[0], reach) + 30 * mid, lerp(1500, onSh[1], reach) - 60 * mid];
    const eN = [lerp(BN.L[0] + 44, BN.L[0] + 140, reach) + 20 * mid, lerp(BN.L[1] + 290, BN.L[1] + 205, reach)];
    const hN = { poseA: 'relaxed', poseB: 'drape', k: reach, roll: 0.1, size: 1.0 }, rN = lerp(Math.PI * 1.0, Math.PI * 1.22, reach);
    let gloveP = null;
    cvArm2(ctx, BN.L[0], BN.L[1], wN[0], wN[1], sn, -1, CV_NURSE_G, Lt, { sleeve: 'ppe', col: '#c8d2da', elbow: eN, topLit: true, handRot: rN, hand: hN,
        handFn: (c, q) => { const h = cvHand2(c, q.wx + q.fwdx * 6 * sn, q.wy + q.fwdy * 6 * sn, sn, rN, -1, CV_GLOVE, Lt, hN); gloveP = h && h.palm ? h.palm : [q.wx, q.wy]; return h; } });
    cv2Caps(ctx, xn, yn, sn, CV_DOC1, exN, Lt, t, {}, [-1]);
    // the blanket up to her chest
    ctx.fillStyle = lg(ctx, 0, bl(1440), 0, 1920, [[0, '#9fb4c8'], [1, '#5a6e84']]); ctx.beginPath(); ctx.moveTo(-20, bl(1500)); ctx.bezierCurveTo(300, bl(1430), 700, bl(1480), 1100, bl(1420)); ctx.lineTo(1100, 1940); ctx.lineTo(-20, 1940); ctx.fill();
    ctx.strokeStyle = 'rgba(40,56,76,0.3)'; ctx.lineWidth = 6; for (const [x0, y0] of [[160, 1520], [520, 1500], [820, 1470]]) { ctx.beginPath(); ctx.moveTo(x0, bl(y0)); ctx.quadraticCurveTo(x0 + 40, bl(y0) + 180, x0 - 20, bl(y0) + 400); ctx.stroke(); }
    // ---- Maya's hand: resting on the blanket, then up across her chest to lay over the glove
    const gp = gloveP || onSh, sL = BMg.L;
    const wM = [lerp(sL[0] + 170, gp[0] - 232, cover), lerp(bl(1660), gp[1] + 150, cover)];
    const eM = [lerp(sL[0] + 40, sL[0] + 60, cover), lerp(bl(1590), bl(1560), cover)];
    cvArm2(ctx, sL[0], sL[1], wM[0], wM[1], sm, -1, CV_MAYA_G, Lt, { sleeve: 'tee', col: CV_MAYA_G.topCol, elbow: eM, topLit: true, handRot: lerp(1.75, 1.02, cover),
        hand: { poseA: 'relaxed', poseB: 'stroke', k: 0.3 + 0.6 * cover, roll: lerp(0.4, 0.1, cover) } });
    cv2Caps(ctx, xm, ym, sm, CV_MAYA_G, exM, Lt, t, {}, [-1]);
    ctx.fillStyle = lg(ctx, 0, 1790, 0, 1840, [[0, '#d8dde2'], [0.5, '#8a939c'], [1, '#3a4048']]); ctx.fillRect(0, 1800, 1080, 34);
    // Lily's drawing on the rail, close to the lens (soft)
    cvBlurLayer(ctx, 's31d', 5, c => cvDrawing(c, 820, 1690, 1.15, -0.06, t), 1);
    ctx.restore();
}
cvReplace(40.0, 41.818, (ctx, lt, t) => cvS31v5(ctx, lt, t), { post: { grade: 'rgba(30,60,90,0.16)', vig: 1.0 }, name: 'S31 the ward: the nurse, the drawing (V5)' });
