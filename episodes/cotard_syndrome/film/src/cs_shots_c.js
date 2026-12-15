// ============================================================================
// COTARD SYNDROME · shots, part C (39.403 - 62.500): the distortion, the recovery, the return.
//   S23 bar 22  shards: her face in a shattered mirror; the pieces drift apart on the kicks
//   S24 bar 23  the mirror corridor: frames inside frames, each echo of her colder; we fly in one frame per beat
//   S25 bar 24  the portrait wall: six portraits of her; one by one they empty
//   S26 bar 25  double exposure: her profile filled with the cold street; she dissolves; the tape stop drains it to black
//   S27 bar 26  RECOVER: the curtain opens; warm light crosses her face
//   S28 bar 27  the vanity mirror: Mom brushes her hair; the reflection steadies and warms
//   S29 bar 28  overhead: her hand draws the plate back; steam and colour return
//   S30 bar 29  the bakery window: her reflection appears; a small smile
//   S31 bar 30  RETURN: the embrace (her face on Mom's shoulder)
//   S32 bar 31  the engraving again, golden: the organs return as light, the heart beats on the kick
//   S33 bar 32  over her shoulder: her hand meets the mirror; the frost melts; the reflection smiles with her
//   S34 bar 33  her face in the sun, smiling; the run to the final hit
//   S35 60.896  the HIT: the mirror again, exactly as at frame 0 (the end flows into the start)
// ============================================================================
'use strict';
const C_KICKS = t0 => KICK_T.filter(x => x >= t0 - 0.01);
// ---------------------------------------------------------------- S23: the shattered mirror
function csShardGeom(seed, n, imp) {
    const r = rngFrom(seed); let polys = [[[-80, -80], [W + 80, -80], [W + 80, H + 80], [-80, H + 80]]];
    const area = p => { let a = 0; for (let i = 0; i < p.length; i++) { const [x0, y0] = p[i], [x1, y1] = p[(i + 1) % p.length]; a += x0 * y1 - x1 * y0; } return Math.abs(a / 2); };
    const cen = p => [p.reduce((a, q) => a + q[0], 0) / p.length, p.reduce((a, q) => a + q[1], 0) / p.length];
    let guard = 0;
    while (polys.length < n && guard++ < 400) {
        polys.sort((a, b) => area(b) - area(a)); const p = polys.shift(), c = cen(p);
        const ra = Math.atan2(c[1] - imp[1], c[0] - imp[0]), ang = r() < 0.62 ? ra + (r() - 0.5) * 0.3 : ra + Math.PI / 2 + (r() - 0.5) * 0.5, d = [Math.cos(ang), Math.sin(ang)];
        const o = [c[0] + (r() - 0.5) * 60, c[1] + (r() - 0.5) * 60], side = q => (q[0] - o[0]) * d[1] - (q[1] - o[1]) * d[0];
        const A = [], B = [];
        for (let i = 0; i < p.length; i++) { const a = p[i], b = p[(i + 1) % p.length], sa = side(a), sb = side(b);
            (sa >= 0 ? A : B).push(a);
            if (sa * sb < 0) { const tt = sa / (sa - sb), q = [lerp(a[0], b[0], tt), lerp(a[1], b[1], tt)]; A.push(q); B.push(q); } }
        if (A.length < 3 || B.length < 3) { polys.push(p); continue; }
        polys.push(A, B);
    }
    return polys.map(p => ({ p, c: cen(p), r: r(), r2: r(), r3: r(), r4: r() }));
}
const IMP23 = [560, 760], SHARDS = csShardGeom(123, 18, IMP23);
shot(bt(22), bt(23), (ctx, u, t) => {
    const k = u / BAR, ks = C_KICKS(bt(22)), n = ks.filter(x => x <= t).length, last = ks[Math.max(0, n - 1)];
    const ex = n === 0 ? 0 : (n - 1 + easeOut(span(t, last, last + 0.22), 3)) / 4, kb = pulse(KICK_T, t, 0.12);
    const cam = { x: 0, y: 0, z: lerp(1.0, 1.08, k) + 0.02 * kb };
    // the picture in the glass: her cold face
    const pic = pooled('pic23', W, H), px = pic.getContext('2d'); px.setTransform(1, 0, 0, 1, 0, 0); px.clearRect(0, 0, W, H);
    px.fillStyle = lgr(px, 0, 0, W, H, [[0, '#2a3a4c'], [0.6, '#121c28'], [1, '#070b12']]); px.fillRect(0, 0, W, H);
    glow(px, 760, 420, 700, '#9fc4e6', 0.35, 'screen');
    csFig(px, 540, 820, 2.5, ELISE, { yaw: -0.06, pitch: 0.02, lookX: 0.02, ghost: 0.9, pallor: 1, hollow: 0.22, sad: 0.15, blink: 0.1 }, CS_LT.cold, t, { outfit: 'knit', breath: 0 });
    layer(ctx, cam, 1.0, () => {
        ctx.fillStyle = '#04060a'; ctx.fillRect(-300, -300, W + 600, H + 600);
        for (const S of SHARDS) {
            const dx = S.c[0] - IMP23[0], dy = S.c[1] - IMP23[1], L = Math.hypot(dx, dy) || 1, push = (14 + 70 * S.r) * ex * (0.4 + L / 900);
            const ox = dx / L * push, oy = dy / L * push, rot = (S.r2 - 0.5) * 0.22 * ex, io = (S.r3 - 0.5) * 60 * (0.2 + ex);
            ctx.save(); ctx.translate(S.c[0] + ox, S.c[1] + oy); ctx.rotate(rot); ctx.translate(-S.c[0], -S.c[1]);
            ctx.beginPath(); S.p.forEach((q, i) => i ? ctx.lineTo(q[0], q[1]) : ctx.moveTo(q[0], q[1])); ctx.closePath();
            ctx.save(); ctx.clip(); ctx.drawImage(pic, io, io * 0.5);
            // each shard catches the light differently; a few go colder or darker
            ctx.fillStyle = S.r4 < 0.3 ? 'rgba(160,200,240,0.16)' : S.r4 > 0.8 ? 'rgba(0,0,10,0.35)' : 'rgba(0,0,0,0)'; ctx.fillRect(-300, -300, W + 600, H + 600);
            ctx.fillStyle = lgr(ctx, S.c[0] - 200, S.c[1] - 200, S.c[0] + 200, S.c[1] + 200, [[0, `rgba(220,240,255,${0.12 + 0.18 * S.r2})`], [0.5, 'rgba(255,255,255,0)'], [1, 'rgba(0,0,0,0.2)']]); ctx.fillRect(-300, -300, W + 600, H + 600);
            ctx.restore();
            ctx.lineJoin = 'round'; ctx.strokeStyle = `rgba(230,244,255,${0.35 + 0.4 * S.r3})`; ctx.lineWidth = 2.2; ctx.stroke();
            ctx.strokeStyle = 'rgba(0,0,0,0.6)'; ctx.lineWidth = 5; ctx.globalCompositeOperation = 'destination-over'; ctx.stroke(); ctx.globalCompositeOperation = 'source-over';
            ctx.restore();
        }
        // glints at the impact on each kick
        glow(ctx, IMP23[0], IMP23[1], 260 + 200 * kb, '#e8f4ff', 0.45 * kb, 'screen');
    });
    csDust(ctx, t, { x: 0, y: 0, w: W, h: H, n: 50, a: 0.4, col: '#dff0ff', seed: 23, size: 2.5 });
}, { post: { bloom: 0.5, grade: 'rgba(30,60,110,0.2)', vig: 0.9 } });
for (const x of KICK_T.filter(x => x >= bt(22) - 0.01 && x < bt(23))) CS_FLASH.push([x, 0.16, '220,236,255', 0.06]);
// ---------------------------------------------------------------- S24: the mirror corridor (an echo chamber of frames)
shot(bt(23), bt(24), (ctx, u, t) => {
    const b = (t - bt(23)) / BEAT, P = Math.floor(b) + easeInOut(b - Math.floor(b), 3), fl = Math.floor(P), fr = P - fl;
    const cx = 540, cy = 880, q = 0.66;
    ctx.fillStyle = rgr(ctx, cx, cy, 20, 900, [[0, '#0c1624'], [1, '#03050a']]); ctx.fillRect(0, 0, W, H);
    for (let i = 8; i >= 0; i--) {
        const sc = Math.pow(q, i - fr) * 1.0, id = i + fl, depth = i - fr; if (sc > 4.5) continue;
        ctx.save(); ctx.translate(cx, cy); ctx.scale(sc, sc); ctx.translate(-cx, -cy);
        const rx = 430, ry = 640, cold = clamp(0.35 + depth * 0.12), fade = clamp(1 - depth * 0.11);
        // the depth fog over what is further in
        ctx.save(); csOval(ctx, cx, cy, rx, ry); ctx.clip(); ctx.fillStyle = `rgba(6,12,24,${0.28})`; ctx.fillRect(cx - rx, cy - ry, rx * 2, ry * 2);
        // her echo in this mirror: each copies the head turn a little later
        const lag = id * 0.14, yaw = 0.22 * Math.sin((t - lag) * 2.6 + 0.4), roll = 0.04 * Math.sin((t - lag) * 2.0);
        ctx.globalAlpha = fade; csFig(ctx, cx + (id % 2 ? 14 : -14), cy + 300, 1.15, ELISE, { yaw, roll, pitch: 0.02, lookX: yaw * 0.6, ghost: clamp(0.55 + depth * 0.1), pallor: 1, hollow: 0.15, blink: id % 3 === 0 ? 0.3 : 0 }, CS_LT.coldL, t - lag, { outfit: 'knit', twist: yaw * 0.5, breath: 0 });
        ctx.restore();
        ctx.globalAlpha = fade; csMirrorFrame(ctx, cx, cy, rx, ry, { cold: cold }); ctx.globalAlpha = 1;
        ctx.restore();
    }
    // a ripple ring on each kick (the echo)
    const kb = pulse(KICK_T, t, 0.25), lk = lastEvent(KICK_T, t), rr = (t - lk) * 1800;
    if (kb > 0.02) { ctx.save(); ctx.globalCompositeOperation = 'screen'; ctx.strokeStyle = `rgba(190,220,255,${0.35 * kb})`; ctx.lineWidth = 6; csOval(ctx, cx, cy, 200 + rr, 300 + rr * 1.5); ctx.stroke(); ctx.restore(); }
    csDrain(ctx, 0.35);
}, { post: { bloom: 0.5, grade: 'rgba(30,50,100,0.2)', vig: 0.9 } });
// ---------------------------------------------------------------- S25: the portrait wall: one by one, the portraits empty
const P25 = [[290, 470, 0.25], [790, 430, -0.2], [300, 980, -0.1], [800, 960, 0.3], [280, 1480, 0.15], [790, 1500, -0.3]];
const P25_T = [bt(24, 0), bt(24, 4), bt(24, 6), bt(24, 8), bt(24, 12), bt(24, 14)];
shot(bt(24), bt(25), (ctx, u, t) => {
    const k = u / BAR, cam = { x: 0, y: lerp(-60, 60, k), z: lerp(1.12, 1.02, easeOut(k, 2)), r: lerp(-0.015, 0.01, k) };
    layer(ctx, cam, 1.0, () => {
        csWallpaper(ctx, -300, -300, W + 600, H + 600, { wall: '#6a7684', seed: 12 });
        ctx.fillStyle = lgr(ctx, 0, 0, W, 0, [[0, 'rgba(10,16,28,0.55)'], [0.5, 'rgba(10,16,28,0.1)'], [1, 'rgba(10,16,28,0.55)']]); ctx.fillRect(-300, -300, W + 600, H + 600);
        const fw = 380, fh = 470, pc = pooled('p25', fw, fh), pxc = pc.getContext('2d');
        P25.forEach(([x, y, yaw], i) => {
            const e = easeInOut(span(t, P25_T[i], P25_T[i] + 0.3), 2), g = pulse([P25_T[i]], t, 0.08);
            // the portrait, painted (warm, a little faded)
            pxc.setTransform(1, 0, 0, 1, 0, 0); pxc.clearRect(0, 0, fw, fh);
            pxc.fillStyle = lgr(pxc, 0, 0, 0, fh, [[0, csMix('#5a4c44', '#b8bcc0', e)], [1, csMix('#2a2220', '#8a9098', e)]]); pxc.fillRect(0, 0, fw, fh);
            glow(pxc, fw * 0.3, fh * 0.25, 260, '#e8c49a', 0.3 * (1 - e), 'screen');
            { pxc.globalAlpha = Math.max(1 - e, 0.13); pxc.filter = e > 0 ? `blur(${(e * 7).toFixed(2)}px) saturate(${1 - 0.8 * e})` : 'none'; csFig(pxc, fw / 2, fh * 0.48, 0.78, ELISE, { yaw, pitch: 0.02, lookX: -yaw * 0.6, smile: 0.25 - 0.25 * e, ghost: 0.2 + 0.5 * e, pallor: 0.2 + e * 0.6 }, CS_LT.sun, 0, { outfit: 'knit', twist: yaw * 0.5, breath: 0 }); pxc.globalAlpha = 1; pxc.filter = 'none'; }
            // frame shadow, the picture (sliced on the hit), the gilt frame
            ctx.fillStyle = 'rgba(0,0,0,0.45)'; ctx.fillRect(x - fw / 2 - 26, y - fh / 2 - 14, fw + 60, fh + 60);
            const slices = 9; for (let s = 0; s < slices; s++) { const sy = s * fh / slices, off = (hash(i * 31 + s) - 0.5) * 90 * (g + e * (1 - e) * 2);
                ctx.drawImage(pc, 0, sy, fw, fh / slices + 1, x - fw / 2 + off, y - fh / 2 + sy, fw, fh / slices + 1); }
            ctx.fillStyle = `rgba(200,220,240,${0.3 * g})`; ctx.fillRect(x - fw / 2, y - fh / 2, fw, fh);
            ctx.strokeStyle = '#3a2a14'; ctx.lineWidth = 34; ctx.strokeRect(x - fw / 2 - 12, y - fh / 2 - 12, fw + 24, fh + 24);
            ctx.strokeStyle = lgr(ctx, x - fw / 2, y - fh / 2, x + fw / 2, y + fh / 2, [[0, '#f0d08a'], [0.5, '#a07a3a'], [1, '#e0b870']]); ctx.lineWidth = 22; ctx.strokeRect(x - fw / 2 - 12, y - fh / 2 - 12, fw + 24, fh + 24);
            ctx.strokeStyle = 'rgba(40,24,8,0.7)'; ctx.lineWidth = 3; ctx.strokeRect(x - fw / 2 - 1, y - fh / 2 - 1, fw + 2, fh + 2);
            // a picture light above each
            glow(ctx, x, y - fh / 2 - 20, 300, '#ffe0b0', 0.22 * (1 - e * 0.7), 'screen');
            if (e > 0 && e < 1) { const pts = []; const r = rngFrom(70 + i); for (let j = 0; j < 40; j++) pts.push([x + (r() - 0.5) * 220, y + (r() - 0.5) * 300]); csMotes(ctx, pts, e, { lift: 160, a: 0.8, seed: 80 + i, size: 2.5 }); }
        });
    });
    csDrain(ctx, 0.45);
}, { post: { bloom: 0.4, grade: 'rgba(30,50,90,0.18)', vig: 0.88 } });
for (const x of P25_T) CS_FLASH.push([x, 0.1, '220,236,255', 0.05]);
// ---------------------------------------------------------------- S26: double exposure; she dissolves; the tape stop drains it to black
shot(bt(25), bt(26), (ctx, u, t) => {
    const ts = BM.tape_stop.t0, te = BM.tape_stop.t1, s = span(t, ts, te), tt = t < ts ? t : ts + (t - ts) * (1 - 0.5 * s), k = (tt - bt(25)) / BAR;
    const cam = { x: 0, y: lerp(0, -20, k) + 60 * easeIn(s, 2), z: lerp(1.0, 1.08, k) - 0.05 * easeIn(s, 2) };
    layer(ctx, cam, 0.8, () => { ctx.fillStyle = lgr(ctx, 0, 0, 0, H, [[0, '#d8e2ea'], [1, '#9aa8b6']]); ctx.fillRect(-300, -300, W + 600, H + 600); glow(ctx, 820, 500, 800, '#ffffff', 0.5, 'screen'); });
    layer(ctx, cam, 1.0, () => {
        const de = pooled('de26', W, H), dx = de.getContext('2d'); dx.setTransform(1, 0, 0, 1, 0, 0); dx.clearRect(0, 0, W, H);
        csFig(dx, 500, 760, 2.1, ELISE, { yaw: 0.55, pitch: 0.06, lookX: 0.4, blink: 0.5, ghost: 1 }, CS_LT.cold, tt, { outfit: 'coat', twist: 0.4, breath: 0 });
        // inside the silhouette: the cold street and the crowd (the world she no longer belongs to)
        dx.globalCompositeOperation = 'source-atop'; dx.globalAlpha = 0.92; dx.save(); dx.translate(-60, 300); dx.scale(1.1, 1.1); csStreet(dx, tt, { cold: 0.85 }); csCrowd(dx, tt, { z0: 0.35, z1: 0.7, n: 14, speed: 1500, seed: 33, smear: 5 }); dx.restore(); dx.globalAlpha = 1;
        // the dissolve: holes eaten in from the back of the head and the shoulders
        dx.globalCompositeOperation = 'destination-out'; const r = rngFrom(260), ek = clamp(k * 1.1);
        for (let i = 0; i < 520; i++) { const x = 380 + r() * 700, y = 150 + r() * 1700, th = (x - 380) / 700 * 0.7 + r() * 0.3; if (th > ek) continue; const rr = 6 + r() * 26 * (ek - th + 0.2); dx.fillStyle = `rgba(0,0,0,${clamp((ek - th) * 4)})`; dx.beginPath(); dx.arc(x, y, rr, 0, TAU); dx.fill(); }
        dx.globalCompositeOperation = 'source-over';
        ctx.save(); ctx.filter = 'drop-shadow(0 0 14px rgba(60,90,130,0.5))'; ctx.drawImage(de, 0, 0); ctx.restore();
        const pts = []; const r2 = rngFrom(261); for (let j = 0; j < 160; j++) pts.push([560 + r2() * 480, 200 + r2() * 1500]);
        csMotes(ctx, pts, clamp(k * 1.2), { lift: 400, vx: 300, a: 0.8, seed: 26, size: 3, col: '#5a6e86', mode: 'source-over' });
    });
    csDrain(ctx, 0.3);
    // the tape stop: the light sinks to black
    if (s > 0) { ctx.save(); csReset(ctx); ctx.fillStyle = `rgba(0,0,0,${easeIn(s, 2)})`; ctx.fillRect(0, 0, W, H); ctx.restore(); }
}, { post: { bloom: 0.3, grade: 'rgba(40,60,90,0.12)', vig: 0.85 } });
// ---------------------------------------------------------------- S27: RECOVER: the curtain opens, warm light crosses her face
shot(bt(26), bt(27), (ctx, u, t) => {
    const k = u / BAR, cam = { x: lerp(10, -10, k), y: 0, z: lerp(1.04, 1.12, easeInOut(k, 2)) };
    const sw = easeInOut(span(t, bt(26, 1), bt(26, 9)), 2), xe = lerp(W + 260, -420, sw);   // the light's edge sweeps right to left
    const look = smooth(span(t, bt(26, 8), bt(26, 14)));
    const ex = c => ({ yaw: lerp(-0.05, 0.22, look), pitch: lerp(0.16, 0.02, look), lookY: lerp(0.6, -0.05, look), lookX: lerp(0, 0.35, look), blink: c ? 0.25 : 0.35 * (1 - look) + 0.25 * smooth(span(t, bt(26, 3), bt(26, 5))) * (1 - look), smile: c ? 0 : 0.22 * look, ghost: c ? 0.7 : 0, pallor: c ? 0.8 : 0 });
    const scene = (c, cold) => {
        c.fillStyle = cold ? lgr(c, 0, 0, W, 0, [[0, '#0e1420'], [1, '#26303e']]) : lgr(c, 0, 0, W, 0, [[0, '#6a3e26'], [0.6, '#d89a5a'], [1, '#ffe0a8']]); c.fillRect(-300, -300, W + 600, H + 600);
        csFig(c, 470, 860, 2.2, ELISE, ex(cold), cold ? CS_LT.coldL : CS_LT.sun, t, { outfit: 'knit', twist: 0.1 });
    };
    layer(ctx, cam, 1.0, () => scene(ctx, true));
    // the lit version, revealed right of the moving edge (soft)
    const lit = pooled('lit27', W, H), lx = lit.getContext('2d'); lx.setTransform(1, 0, 0, 1, 0, 0); lx.clearRect(0, 0, W, H);
    layer(lx, cam, 1.0, () => scene(lx, false));
    csShafts(lx, t, [{ x0: 1250, y0: 120, x1: 200, y1: 1000, w0: 120, w1: 360, a: 0.22, col: '#ffd9a0' }, { x0: 1250, y0: 600, x1: 300, y1: 1500, w0: 80, w1: 260, a: 0.16, col: '#ffe6bc', ph: 2 }]);
    csDust(lx, t, { x: 0, y: 0, w: W, h: H, n: 80, a: 0.55, seed: 27 });
    lx.globalCompositeOperation = 'destination-in'; lx.fillStyle = lgr(lx, xe - 160, 0, xe + 160, 0, [[0, 'rgba(0,0,0,0)'], [1, '#000']]); lx.fillRect(0, 0, W, H); lx.globalCompositeOperation = 'source-over';
    ctx.drawImage(lit, 0, 0);
    // the curtain itself: a sheer panel drawn back with the edge
    ctx.save(); ctx.filter = 'blur(10px)'; const cxp = xe - 40;
    ctx.fillStyle = lgr(ctx, cxp - 300, 0, cxp + 40, 0, [[0, 'rgba(240,236,226,0)'], [0.6, 'rgba(240,236,226,0.22)'], [1, 'rgba(255,250,240,0.5)']]); ctx.fillRect(cxp - 300, -100, 340, H + 200);
    ctx.strokeStyle = 'rgba(255,255,255,0.18)'; ctx.lineWidth = 14; for (let i = 0; i < 5; i++) { const x = cxp - 40 - i * 60; ctx.beginPath(); ctx.moveTo(x, -100); ctx.bezierCurveTo(x + 20, 600, x - 20, 1200, x + 10, H + 100); ctx.stroke(); }
    ctx.restore();
    glow(ctx, W + 60, 300, 700, '#ffd8a0', 0.5 * sw, 'screen');
}, { post: { bloom: 0.42, grade: 'rgba(60,40,30,0.1)', vig: 0.78 } });
CS_FLASH.push([bt(26), 0.2, '255,226,180', 0.15]);
// ---------------------------------------------------------------- S28: the vanity mirror: Mom brushes her hair; the reflection steadies and warms
shot(bt(27), bt(28), (ctx, u, t) => {
    const k = u / BAR, warm = smooth(span(t, bt(27), bt(27, 12))), cam = { x: 0, y: lerp(-80, -110, k), z: lerp(1.34, 1.42, easeInOut(k, 2)) };
    const jit = (1 - smooth(span(t, bt(27), bt(27, 8)))) * 6;
        layer(ctx, cam, 0.95, () => bedroomWall(ctx, t, { cold: 0.4 * (1 - warm) }));
    layer(ctx, cam, 1.0, () => {
        mirWorld(ctx, t, { cold: 0.6 * (1 - warm) });
        const { cx, cy, rx, ry } = MIR;
        ctx.save(); csOval(ctx, cx, cy, rx, ry); ctx.clip();
        // Mom behind her: she looks at her daughter's reflection, her hands on her shoulders (arms behind her, hands over)
        const sq = 0.03 * Math.sin(t * 2.2);
        const momHands = () => { csHandBack(ctx, { x: cx - 200, y: cy + 330, s: 0.62, rot: Math.PI + 0.35 + sq, skin: MOM.skin, cuff: '#b4643e', grip: 0.3, armLen: 430, lx: 0.5, warm: 0.4 });
            csHandBack(ctx, { x: cx + 170, y: cy + 320, s: 0.62, rot: Math.PI - 0.35 - sq, skin: MOM.skin, cuff: '#b4643e', grip: 0.3, armLen: 430, mirror: true, ring: true, lx: 0.5, warm: 0.4 }); };
        csFig(ctx, cx + 70, cy - 150, 1.0, MOM, { yaw: -0.12, pitch: 0.06, lookY: 0.15, lookX: -0.12, smile: 0.25 + 0.2 * warm, blink: 0.1 }, CS_LT.sunL, t, { outfit: 'cardigan', twist: -0.1 });
        momHands();
        ctx.restore();
        mirElise(ctx, t, { yaw: -0.06 + Math.sin(t * 13) * 0.004 * jit, pitch: 0.03, roll: 0.02, lookX: -0.05, smile: 0.08 + 0.22 * warm, ghost: 0.5 * (1 - warm), pallor: 0.6 * (1 - warm), blink: 0.1 }, { dx: -10 + Math.sin(t * 17) * jit, dy: 70 });
        ctx.save(); csOval(ctx, cx, cy, rx, ry); ctx.clip(); ctx.beginPath(); ctx.rect(cx - 400, cy + 268, 800, 400); ctx.clip(); momHands(); ctx.restore();
        mirFrameAndGlass(ctx, t, { cold: 0.3 * (1 - warm), frost: 0.3 * (1 - warm), sheen: 0.16 });
        vanityProps(ctx, t, { cold: 0.5 * (1 - warm) });
    });
    csShafts(ctx, t, [{ x0: 1200, y0: 200, x1: 200, y1: 900, w0: 90, w1: 260, a: 0.16 * warm, col: '#ffd9a0' }]);
    csDust(ctx, t, { x: 0, y: 200, w: W, h: 1300, n: 60, a: 0.4 * warm, seed: 28 });
    csDrain(ctx, 0.5 * (1 - warm));
}, { post: { bloom: 0.35, grade: 'rgba(60,40,30,0.1)', vig: 0.72 } });
// ---------------------------------------------------------------- S29: overhead: her hand draws the plate back; steam and colour return
shot(bt(28), bt(29), (ctx, u, t) => {
    // (bar 28 has no sax stabs: she pulls on beats 2 and 4, with the clap)
    const k = u / BAR, sx = [bt(28, 4), bt(28, 12)];
    const p1 = sx[0] !== undefined ? easeOut(span(t, sx[0], sx[0] + 0.3), 3) : 0, p2 = sx[1] !== undefined ? easeOut(span(t, sx[1], sx[1] + 0.35), 3) : 0;
    const pull = 0.35 * p1 + 0.65 * p2, reach = easeOut(span(t, bt(28), bt(28, 3)), 2), py = lerp(430, 1000, pull), warm = smooth(span(t, bt(28, 2), bt(29)));
    const cam = { x: 0, y: lerp(-20, 20, k), z: 1.02 };
    layer(ctx, cam, 1.0, () => {
        csTableTop(ctx, t, { cold: 1 - warm });
        csNapkin(ctx, 170, 1250, 1.0, 0.2, '#c84a3a', 1 - warm);
        csGlassTop(ctx, 880, 560, 1.3, '#ffb030', 1 - warm);
        csPlateTop(ctx, 560, py, 1.45, t, { cold: 1 - warm, steam: warm });
        // her hand from the bottom of frame, fingers on the near rim, pulling it in
        const hy = lerp(1900, py + 330, reach);
        csHandBack(ctx, { x: 560, y: hy, s: 1.7, rot: 0.04, skin: ELISE.skin, cuff: '#e9dcc4', grip: 0.45, armLen: 430, ghost: 0.6 * (1 - warm), lx: 0.4 });
    });
    csShafts(ctx, t, [{ x0: -100, y0: -100, x1: 900, y1: 1500, w0: 140, w1: 420, a: 0.16 * warm, col: '#ffd59a' }]);
    csDust(ctx, t, { x: 0, y: 0, w: W, h: H, n: 60, a: 0.45 * warm, seed: 29 });
    csDrain(ctx, 0.7, { mask: m => { m.setTransform(1, 0, 0, 1, 0, 0); m.clearRect(0, 0, W, H); const R = lerp(0, 1500, warm); const g = m.createRadialGradient(560, py, Math.max(0, R - 400), 560, py, R + 300); g.addColorStop(0, 'rgba(255,255,255,0)'); g.addColorStop(1, '#fff'); m.fillStyle = g; m.fillRect(0, 0, W, H); } });
}, { post: { bloom: 0.4, grade: 'rgba(70,40,20,0.1)', vig: 0.68 } });
// ---------------------------------------------------------------- S30: the bakery window: her reflection appears; a small smile
shot(bt(29), bt(30), (ctx, u, t) => {
    const k = u / BAR, cam = { x: lerp(-10, 20, k), y: 0, z: lerp(1.04, 1.1, easeInOut(k, 2)) }, ap = smooth(span(t, bt(29, 2), bt(29, 10))), sm = smooth(span(t, bt(29, 8), bt(29, 14)));
    layer(ctx, cam, 1.0, () => {
        bakeryFront(ctx, t, { refl: c => { c.save(); c.fillStyle = `rgba(40,24,20,${0.35 * ap})`; c.filter = 'blur(40px)'; c.beginPath(); c.ellipse(640, 1100, 300, 420, 0, 0, TAU); c.fill(); c.filter = 'none'; c.globalAlpha = 0.55 * ap;
            csFig(c, 640, 1060, 1.3, ELISE, { yaw: -0.4, pitch: 0.02, lookX: -0.35, smile: 0.35 * sm, blink: 0.05 }, CS_LT.sunL, t, { outfit: 'coat', twist: -0.35 });
            c.restore(); } });
    });
    layer(ctx, cam, 1.2, () => { csFig(ctx, 200, 1200, 1.45, ELISE, { yaw: 0.45, pitch: 0.02, lookX: 0.4, smile: 0.35 * sm, browUp: 0.15 * ap, wide: 0.1 * ap * (1 - sm) }, CS_LT.sun, t, { outfit: 'coat', twist: 0.4 }); });
    glow(ctx, 700, 900, 500, '#ffd8a0', 0.25 * ap, 'screen');
    csDust(ctx, t, { x: 0, y: 300, w: W, h: 1400, n: 50, a: 0.35, seed: 30 });
}, { post: { bloom: 0.45, grade: 'rgba(70,40,30,0.08)', vig: 0.72 } });
// ---------------------------------------------------------------- S31: RETURN: the embrace (her face on Mom's shoulder)
shot(bt(30), bt(31), (ctx, u, t) => {
    const k = u / BAR, cam = { x: lerp(-10, 10, k), y: lerp(0, -20, k), z: lerp(1.0, 1.1, easeInOut(k, 2)) }, sq = smooth(span(t, bt(30), bt(30, 6)));
    layer(ctx, cam, 0.6, () => { ctx.fillStyle = lgr(ctx, 0, 0, W, H, [[0, '#ffe2b0'], [0.5, '#e0a068'], [1, '#6a3e28']]); ctx.fillRect(-300, -300, W + 600, H + 600);
        csBokeh(ctx, t, { x: 0, y: 0, w: W, h: 1200, n: 16, r: 90, cols: ['#fff0c8', '#ffd090', '#ffe8b8'], a: 0.3, seed: 31 }); });
    layer(ctx, cam, 1.0, () => {
        csFig(ctx, 640, 900, 1.55, ELISE, { yaw: -0.3, pitch: 0.1, roll: 0.12, lookY: 0.3, blink: 0.95, smile: 0.4 * sq, sad: 0.1 * (1 - sq) }, CS_LT.sunL, t, { outfit: 'knit', twist: -0.25 });
        // Mom from behind (her shoulder under Elise's chin), and Elise's hand on Mom's back
        csBackHead(ctx, 330, 1000, 1.6, MOM, t, { outfit: 'cardigan' });
        csHandBack(ctx, { x: 330, y: 1500, s: 1.25, rot: -0.5, skin: ELISE.skin, cuff: '#e9dcc4', grip: 0.2 + 0.25 * sq, armLen: 430, lx: 0.5, warm: 0.4 });
    });
    csShafts(ctx, t, [{ x0: 1250, y0: 0, x1: 300, y1: 1200, w0: 120, w1: 380, a: 0.2, col: '#ffd9a0' }]);
    csDust(ctx, t, { x: 0, y: 0, w: W, h: H, n: 70, a: 0.5, seed: 31 });
    glow(ctx, 900, 300, 600, '#fff0d0', 0.35, 'screen');
    csWarm(ctx, 0.35);
}, { post: { bloom: 0.5, grade: 'rgba(80,40,20,0.08)', vig: 0.7 } });
CS_FLASH.push([bt(30), 0.25, '255,232,190', 0.15]);
// ---------------------------------------------------------------- S32: the engraving again, golden: the organs return, the heart beats on the kick
const ORG_R = [bt(31, 0), bt(31, 4), bt(31, 6), bt(31, 8), bt(31, 12)];
shot(bt(31), bt(32), (ctx, u, t) => {
    const k = u / BAR, cam = { x: 0, y: lerp(30, -30, k), z: lerp(1.1, 1.0, easeOut(k, 2)) }, back = ORG_R.map(tt => smooth(span(t, tt, tt + 0.3))), hb = pulse(KICK_T, t, 0.15);
    layer(ctx, cam, 0.6, () => { ctx.fillStyle = rgr(ctx, 540, 900, 50, 1300, [[0, '#4a2a18'], [1, '#140a06']]); ctx.fillRect(-300, -300, W + 600, H + 600); });
    layer(ctx, cam, 1.0, () => {
        csFig(ctx, 540, 520, 1.5, ELISE, { yaw: 0.06, pitch: 0.1, lookY: 0.2, blink: 0.9, smile: 0.35 }, CS_LT.sun, t, { outfit: 'knit' });
        ctx.save(); ctx.globalCompositeOperation = 'multiply';
        csRibcage(ctx, 540, 836, 1.25, { a: 0.75, col: '#b8702a', gold: true, organs: { heart: back[0], lungL: back[1], lungR: back[2], liver: back[3], stomach: back[4] }, glow: 0.6 });
        ctx.globalCompositeOperation = 'screen';
        csRibcage(ctx, 540, 836, 1.25, { a: 0.7, col: '#ffd28a', gold: true, organs: { heart: back[0], lungL: back[1], lungR: back[2], liver: back[3], stomach: back[4] }, beat: hb * back[0], glow: 1.4 });
        glow(ctx, 575, 1080, 200 + 90 * hb, '#ffb070', (0.3 + 0.5 * hb) * back[0], 'screen');
        ctx.restore();
        // warm motes gather into each organ as it returns
        for (let i = 0; i < 5; i++) { const pts = []; const r = rngFrom(140 + i), c = [[575, 1080], [400, 1050], [690, 1050], [430, 1300], [680, 1310]][i]; for (let j = 0; j < 40; j++) pts.push([c[0] + (r() - 0.5) * 520, c[1] + 220 + r() * 260]);
            const v = span(t, ORG_R[i] - 0.45, ORG_R[i] + 0.1); if (v > 0 && v < 1) csMotes(ctx, pts, v, { lift: 260, a: 0.9, seed: 150 + i, size: 3, col: '#ffd48a' }); }
        csHandBack(ctx, { x: 560, y: 1130, s: 1.25, rot: 0.75, skin: ELISE.skin, cuff: '#e9dcc4', spread: 0.1, armLen: 430, lx: 0.5, grips: [0.15, 0.1, 0.1, 0.15], warm: 0.4 });
        // the heartbeat line, alive now
        ctx.strokeStyle = 'rgba(255,210,150,0.6)'; ctx.lineWidth = 3; ctx.beginPath(); const y0 = 1640; ctx.moveTo(0, y0); const lk = lastEvent(KICK_T, t), ph = (t - lk) * 2200;
        for (let x = 0; x <= W; x += 6) { const d = x - ph; ctx.lineTo(x, y0 + (d > -60 && d < 60 ? -Math.sin((d + 60) / 120 * TAU) * 60 * Math.exp(-Math.abs(d) / 40) : 0)); } ctx.stroke();
    });
}, { post: { bloom: 0.55, grade: 'rgba(80,40,20,0.1)', vig: 0.88 } });
// ---------------------------------------------------------------- S33: over her shoulder: her hand meets the mirror; the frost melts
shot(bt(32), bt(33), (ctx, u, t) => {
    const k = u / BAR, cam = { x: 0, y: lerp(-40, -70, k), z: lerp(1.18, 1.26, easeInOut(k, 2)) }, rise = easeInOut(span(t, bt(32), bt(32, 6)), 2), touch = bt(32, 6), melt = easeOut(span(t, touch, touch + 1.0), 2), sm = smooth(span(t, touch, touch + 0.5));
    const hx = 810, hy = lerp(1900, 1010, rise);
    layer(ctx, cam, 0.95, () => bedroomWall(ctx, t));
    layer(ctx, cam, 1.0, () => {
        mirWorld(ctx, t, {});
        mirElise(ctx, t, { yaw: 0.08, pitch: 0.02, lookX: 0.05, smile: 0.12 + 0.35 * sm, blink: 0.05, wide: 0.1 * (1 - sm) }, { dy: 40 });
        // the reflected hand rises to meet hers (seen palm-side, mostly hidden behind her real hand)
        ctx.save(); csOval(ctx, MIR.cx, MIR.cy, MIR.rx, MIR.ry); ctx.clip(); ctx.globalAlpha = 0.85; csHandBack(ctx, { x: hx + 16, y: hy + 6, s: 0.92, rot: -0.05, skin: ELISE.skin, cuff: '#e9dcc4', armLen: 430, mirror: true, lx: 0.6 }); ctx.restore();
        csFrost(ctx, MIR.cx, MIR.cy, MIR.rx, MIR.ry, 0.55 * (1 - melt), 5);
        mirFrameAndGlass(ctx, t, { frost: 0, sheen: 0.14 });
        if (t > touch) glow(ctx, hx, hy - 60, 160 + 400 * melt, '#ffe0b0', 0.5 * (1 - melt * 0.5), 'screen');
    });
    layer(ctx, cam, 1.2, () => {
        csBackHead(ctx, 300, 1420, 1.55, ELISE, t, { outfit: 'knit' });
        csHandBack(ctx, { x: hx, y: hy, s: 1.0, rot: 0.05, skin: ELISE.skin, cuff: '#e9dcc4', armLen: 430, spread: 0.15, lx: -0.5 });
    });
    csShafts(ctx, t, [{ x0: 1200, y0: 200, x1: 200, y1: 900, w0: 90, w1: 260, a: 0.16, col: '#ffd9a0' }]);
    csDust(ctx, t, { x: 0, y: 200, w: W, h: 1300, n: 60, a: 0.45, seed: 33 });
}, { post: { bloom: 0.4, grade: 'rgba(60,40,30,0.1)', vig: 0.72 } });
// ---------------------------------------------------------------- S34: her face in the sun, smiling; the run to the hit
shot(bt(33), BM.final_hit, (ctx, u, t) => {
    const k = u / (BM.final_hit - bt(33)), cam = { x: 0, y: lerp(0, -30, k), z: lerp(1.0, 1.08, easeInOut(k, 2)) + 0.12 * easeIn(span(t, bt(33, 8), BM.final_hit), 3) };
    const sm = smooth(span(t, bt(33), bt(33, 6)));
    layer(ctx, cam, 0.6, () => { ctx.fillStyle = lgr(ctx, 0, 0, W, H, [[0, '#ffe8c0'], [0.5, '#e8a868'], [1, '#7a4a30']]); ctx.fillRect(-300, -300, W + 600, H + 600);
        csBokeh(ctx, t, { x: 0, y: 0, w: W, h: 1400, n: 18, r: 90, cols: ['#fff2cc', '#ffd598', '#ffe8b8'], a: 0.32, seed: 34 }); });
    layer(ctx, cam, 1.0, () => {
        csFig(ctx, 520, 880, 2.25, ELISE, { yaw: 0.22, pitch: 0.0, lookX: 0.25, lookY: -0.05, smile: 0.2 + 0.45 * sm, blink: lagPulse(t, 0.0, 0.1) * 0 + 0.05 * (1 - sm), browUp: 0.1 * sm }, CS_LT.sun, t, { outfit: 'knit', twist: 0.2 });
    });
    csShafts(ctx, t, [{ x0: 1250, y0: 100, x1: 200, y1: 1000, w0: 120, w1: 380, a: 0.2, col: '#ffd9a0' }, { x0: 1250, y0: 600, x1: 300, y1: 1500, w0: 80, w1: 260, a: 0.14, col: '#ffe6bc', ph: 2 }]);
    csDust(ctx, t, { x: 0, y: 0, w: W, h: H, n: 80, a: 0.5, seed: 34 });
    glow(ctx, W + 40, 260, 620, '#ffd8a0', 0.4, 'screen');
    csWarm(ctx, 0.3);
}, { post: { bloom: 0.5, grade: 'rgba(80,40,20,0.08)', vig: 0.68 } });
// ---------------------------------------------------------------- S35: the HIT: the mirror again, exactly as at frame 0 (S01 drawn at t - 62.5)
shot(BM.final_hit, BM.duration + 0.001, (ctx, u, t) => { const tl = t - BM.duration; S01_FN(ctx, tl, tl); }, { post: S01_POST });
CS_FLASH.push([BM.final_hit, 0.85, '255,240,214', 0.22]);
// ---------------------------------------------------------------- captions
function csCaptions() {
    cap(0.10, 1.80, ['She was alive.'], ['alive'], { wordTimes: [[0.10, 0.30, 0.52]] });
    cap(1.86, 3.80, ['But she believed', 'she was dead.'], ['dead'], { hlCol: '#a9dcff', wordTimes: [[1.88, 2.02, 2.15], [2.78, 2.95, 3.10]] });
    cap(5.45, 8.25, ['Something felt wrong.'], ['wrong'], { hlCol: '#a9dcff' });
    cap(12.70, 15.90, ['She believed her', 'organs were gone.'], ['organs', 'gone'], { hlCol: '#a9dcff' });
    cap(19.90, 23.15, ['Why eat if you\'re', 'already dead?'], ['dead'], { hlCol: '#a9dcff' });
    cap(26.95, 30.25, ['She felt like she', 'no longer existed.'], ['existed'], { hlCol: '#a9dcff' });
    cap(40.00, 43.30, ['A rare neuropsychiatric', 'condition.'], ['rare'], { hlCol: '#a9dcff' });
    cap(47.20, 50.20, ['But recovery', 'is possible.'], ['recovery'], { hlCol: '#ffd28a' });
    cap(54.60, 57.80, ['She began to believe', 'she was alive.'], ['alive'], { hlCol: '#ffd28a' });
    cap(58.60, 61.80, ['She was always alive.'], ['always', 'alive'], { hlCol: '#ffd28a' });
}
