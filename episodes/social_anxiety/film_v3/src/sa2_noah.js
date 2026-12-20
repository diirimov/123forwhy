'use strict';
// ================================================================ V2: Noah's body (a slim 17-year-old in an oversized hoodie)
// V1's hoodie read as a padded suit: square high shoulders, balloon sleeves, one flat fill. Here:
//   * a slimmer teen frame with sloped shoulders (the trapezius runs down from the neck), narrower sockets, thinner arms;
//   * his hoodie is drawn by saNoahTorso (every cv2Torso call for P.bodyKind 'teen' + top 'hoodie' lands here, so
//     hvFace, saNoahAt, saNoahFig, saFigAt, saStraps and saPackTop all pick it up): the boxy body hangs from the
//     shoulder points in soft drape folds, the hood lies round and behind the neck as a thick soft roll that shades the
//     chest under it, cream drawstrings with aglets, the kangaroo pocket, a fleece texture, a directional key with a
//     screen-blended rim and occlusion under the roll and the arms;
//   * the sleeves (cvArm2, wrapped for him) get the dropped-shoulder seam on the upper arm, the fleece, and ribbed
//     cuffs that bunch over the backs of his hands;
//   * a shoulder-tension channel: e.shoulders (raise, 0..1) lifts the shoulder points more than the neck base, so the
//     trapezius steepens, the neck shortens and the hood roll rides up against the jaw; e.hunch (0..1) rolls the
//     shoulders forward and in.
// The other outfits (the mirror fits, the tee) keep cv2Torso's own garments on the new frame.

// ---------------------------------------------------------------- the frame
CV2_BODY.teen = { nk: 62, nb: 258, shX: 292, s0: 92, s1: 160, d1: 252, ax: 38, ay: 300, chest: [34, 420], waist: [40, 680], hip: [36, 940], depth: 0.6, sock: [46, 156], dx1: 32, dx2: 36 };
CV2_BODY.teenFull = Object.assign({}, CV2_BODY.teen, { waist: [46, 800], hip: [40, 1110] });
CV2_ARM.teen = { L1: 545, L2: 470, w: [64, 60, 49, 55, 41] };

// a fleece tile (deterministic): fine loops and faint wales; laid over the cloth with soft-light
const SA_FLEECE = (() => { const n = 160, c = mkCanvas(n, n), x = c.getContext('2d'), r = rngFrom(4242);
    for (let i = 0; i < 2200; i++) { const px = r() * n, py = r() * n, w = 1.0 + r() * 1.6, h = 0.8 + r() * 1.2, l = r() < 0.5;
        x.fillStyle = l ? 'rgba(255,255,255,0.55)' : 'rgba(0,0,0,0.55)'; for (const ox of [0, -n]) for (const oy of [0, -n]) x.fillRect(px + ox, py + oy, w, h); }
    for (let i = 0; i < n; i += 5) { x.fillStyle = 'rgba(0,0,0,0.10)'; x.fillRect(i, 0, 1.2, n); }
    return c; })();
function saFleece(ctx, a = 0.3) { ctx.save(); ctx.globalCompositeOperation = 'soft-light'; ctx.globalAlpha = a; ctx.fillStyle = ctx.createPattern(SA_FLEECE, 'repeat'); ctx.fillRect(-3000, -3000, 6000, 6000); ctx.restore(); }

// ---------------------------------------------------------------- the hoodie torso
function saNoahTorso(ctx, P, e, Lt, t, o = {}) {
    const F = cv2BodyFrame(P, e, o), B = F.B, S = P.skin, lx = Lt.x ?? 0.5, sdL = lx > 0 ? 1 : -1;
    const raise = clamp(e.shoulders || 0, -0.4, 1.2), hunch = clamp(e.hunch || 0, 0, 1);
    const G = P.top, nb = F.nb + F.sh * 0.8, nk = B.nk * (P.neck || 1), br = F.br;
    const hd = G === 'tee' ? (P.topCol || '#eeeae2') : G === 'shirt' ? (P.shirtCol || '#8a3e2c') : G === 'cardigan' ? (P.knit || '#c8a050') : (P.hoodCol || '#5d7592');
    const fitIn = G === 'tee' ? 16 : G === 'shirt' ? 8 : G === 'cardigan' ? 6 : 0;   // the hoodie hangs loosest
    const key = Lt.key || '#fff0dc', rim = Lt.rim || '#ffe0b0', rimK = Math.min(1.4, Lt.rimK ?? 0.6);
    const fp = (xf, yy) => cv2Tp(F, xf, yy, cv2Half(F, yy));
    const lift = raise * 28, inK = hunch * 22, rz = -raise * 16 - hunch * 8;
    ctx.save();
    { const r = F.rollBack, pv = F.pivot; ctx.translate(pv[0], pv[1]); ctx.rotate(r); ctx.translate(-pv[0], -pv[1]); }
    // ---- the neck (a slim teen's: the sternocleidomastoids, a small Adam's apple that rises on a swallow)
    const drawNeck = () => { const n0 = 110, n1 = nb + 70, g = lg(ctx, -nk, 0, nk, 0, [[0, col(_dk(S.base, 0.3))], [0.5 + lx * 0.18, col(S.base)], [1, col(_dk(S.base, 0.34))]]);
        ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(-nk * 0.9, n0); ctx.quadraticCurveTo(-nk * 0.96, n1 - 70, -nk - 26, n1 + 10); ctx.lineTo(nk + 26, n1 + 10); ctx.quadraticCurveTo(nk * 0.96, n1 - 70, nk * 0.9, n0); ctx.closePath(); ctx.fill();
        ctx.save(); ctx.clip();
        ctx.fillStyle = rg(ctx, 0, n0 + 50, 4, nk * 1.6, [[0, col(S.dark, 0.55)], [0.6, col(S.dark, 0.2)], [1, col(S.dark, 0)]]); ctx.save(); ctx.scale(1, 0.6); ellipse(ctx, 0, (n0 + 40 + 40 * (e.jaw || 0)) / 0.6, nk * 1.7, nk * 1.3); ctx.fill(); ctx.restore();   // under the jaw
        ctx.filter = 'blur(4px)';
        for (const sd of [-1, 1]) { ctx.strokeStyle = col(S.dark, 0.14); ctx.lineWidth = 10; ctx.beginPath(); ctx.moveTo(sd * nk * 0.72, n0 + 16); ctx.quadraticCurveTo(sd * nk * 0.38, n1 - 50, sd * 10, n1 - 6); ctx.stroke(); }
        const ay = n0 + 92 - (e.neck || 0) * 26; ctx.fillStyle = col(S.light, 0.28); ellipse(ctx, sdL * 3, ay - 6, 12, 14); ctx.fill(); ctx.fillStyle = col(S.dark, 0.2); ellipse(ctx, -sdL * 2, ay + 12, 14, 8); ctx.fill();
        ctx.restore(); };
    // ---- the silhouette: the boxy body hangs from sloped shoulders
    const side = sd => { const sx = x => cv2SilX(F, x, sd);
        return [[sd * (nk + 8) * (1 + 0.1 * sd * F.sn), nb - 30 - br - raise * 8], [sx(nk + 78 - inK * 0.3), nb + 6 - br * 0.6 - lift * 0.55], [sx(B.shX - 40 - inK), nb + B.s0 - 10 - br * 0.3 - lift],
            [sx(B.shX + B.dx1 - inK - fitIn * 1.4), nb + B.s1 - lift * 0.6], [sx(B.shX + B.dx2 - inK * 0.5 - fitIn * 1.4), nb + B.d1 - lift * 0.3], [sx(B.shX - B.ax + 8 - fitIn), nb + B.ay + 40],
            [sx(B.shX - B.chest[0] + 8 - fitIn), nb + B.chest[1]], [sx(B.shX - B.waist[0] + 10 - fitIn * 1.2), nb + B.waist[1]], [sx(B.shX - B.hip[0] + 6 - fitIn), nb + B.hip[1]], [sx(B.shX - B.hip[0] + 14 - fitIn), nb + 2400]]; };
    const R = side(1), Lf = side(-1);
    const silPath = () => { ctx.beginPath(); smoothPath(ctx, Lf.slice().reverse().concat(R), false, 0.75); ctx.closePath(); };
    const GS0 = cv2SilX(F, B.shX + 130, -1), GS1 = cv2SilX(F, B.shX + 130, 1);
    const shadeTrunk = (c, a = 1) => lg(ctx, GS0, 0, GS1, 0, cv2Stops(c, a, lx > 0));
    const ink = c => col(_dk(c, 0.72), 0.5);
    const fold = (pts, w = 6, a = 0.3, lt = 0.6) => { ctx.save(); ctx.lineCap = 'round'; ctx.filter = 'blur(2.5px)'; ctx.strokeStyle = col(_dk(hd, 0.55), a); ctx.lineWidth = w; smoothPath(ctx, pts, false, 0.6); ctx.stroke();
        ctx.strokeStyle = col(_lt(hd, 0.28), a * lt); ctx.lineWidth = w * 0.7; ctx.translate(sdL * 4, 5); smoothPath(ctx, pts, false, 0.6); ctx.stroke(); ctx.restore(); };
    // the hood: two thick lobes from the sides of the neck round to the front, where they meet (the right one over)
    const lobe = sd => { const q = (x, y) => fp(sd * x, y + rz);
        return { O: [q(nk + 106, nb - 22), q(nk + 100, nb + 42), q(nk * 0.78, nb + 98), q(24, nb + 122), q(-9, nb + 127)], I: [q(-9, nb + 84), q(18, nb + 80), q(nk * 0.64, nb + 50), q(nk + 10, nb + 6), q(nk + 16, nb - 42)], top: q(nk + 66, nb - 66) }; };
    const lobePath = L => { ctx.beginPath(); smoothPath(ctx, L.O, false, 0.6); const I = L.I; ctx.lineTo(I[0][0], I[0][1]); for (let i = 1; i < I.length; i++) { const a = I[i - 1], b = I[i]; ctx.quadraticCurveTo(a[0], a[1], (a[0] + b[0]) / 2, (a[1] + b[1]) / 2); } ctx.lineTo(I[4][0], I[4][1]); ctx.quadraticCurveTo(L.top[0], L.top[1], L.O[0][0], L.O[0][1]); ctx.closePath(); };
    const LB = { '-1': lobe(-1), '1': lobe(1) };
    // the opening between the lobes, where the neck goes down into the hoodie
    const openPath = () => { const a = LB['-1'].I, b = LB['1'].I; ctx.beginPath(); ctx.moveTo(a[4][0], nb - 400); ctx.lineTo(a[4][0], a[4][1]); for (let i = 3; i >= 0; i--) ctx.lineTo(a[i][0], a[i][1]); ctx.lineTo((a[0][0] + b[0][0]) / 2, Math.max(a[0][1], b[0][1]) + 6); for (let i = 0; i <= 4; i++) ctx.lineTo(b[i][0], b[i][1]); ctx.lineTo(b[4][0], nb - 400); ctx.closePath(); };
    // ---- the back of the hood, lying on the upper back: behind the neck, in the head's shadow
    if (!o.capsOnly && G !== 'hoodie') { if (G === 'shirt') saNoahCollarBack(ctx, fp, nk, nb, rz, hd); drawNeck(); }
    if (!o.capsOnly && G === 'hoodie') { ctx.beginPath();
        const pts = [[cv2SilX(F, nk + 120, -1), nb + 20 + rz], [cv2SilX(F, nk + 96, -1), nb - 36 + rz], [-(nk + 24), nb - 62 + rz], [0, nb - 68 + rz], [nk + 24, nb - 62 + rz], [cv2SilX(F, nk + 96, 1), nb - 36 + rz], [cv2SilX(F, nk + 120, 1), nb + 20 + rz]];
        smoothPath(ctx, pts, true, 0.6); ctx.fillStyle = lg(ctx, 0, nb - 70, 0, nb + 20, [[0, col(_dk(hd, 0.22))], [1, col(_dk(hd, 0.42))]]); ctx.fill(); ctx.strokeStyle = ink(hd); ctx.lineWidth = 2.2; ctx.stroke();
        ctx.save(); ctx.clip(); ctx.strokeStyle = col(_lt(hd, 0.2), 0.3 * (sdL > 0 ? 1 : 0.5)); ctx.lineWidth = 8; ctx.filter = 'blur(3px)'; ctx.beginPath(); ctx.moveTo(pts[1][0] * 0.9, pts[1][1] + 6); ctx.quadraticCurveTo(0, nb - 74 + rz, pts[5][0] * 0.9, pts[5][1] + 6); ctx.stroke(); ctx.restore();
        drawNeck(); }
    // ---- the cloth (into the torso's layer: the armholes copy it over the arms' roots)
    const drawCloth = () => {
        silPath(); ctx.fillStyle = shadeTrunk(hd, 1.05); ctx.fill();
        ctx.save(); silPath(); ctx.clip();
        // light: the key from its side and above (a broad soft form light on the upper chest), falling off down the body
        ctx.save(); ctx.globalCompositeOperation = 'screen'; ctx.fillStyle = rg(ctx, sdL * 140, nb + 170, 10, 460, [[0, col(key, 0.2)], [0.5, col(key, 0.08)], [1, col(key, 0)]]); ctx.fillRect(-900, nb - 300, 1800, 1100); ctx.restore();
        ctx.fillStyle = lg(ctx, 0, nb + 260, 0, nb + 1300, [[0, 'rgba(8,10,22,0)'], [0.6, 'rgba(8,10,22,0.16)'], [1, 'rgba(8,10,22,0.3)']]); ctx.fillRect(-900, nb + 260, 1800, 2400);
        if (hunch > 0) { ctx.fillStyle = lg(ctx, 0, nb, 0, nb + 300, [[0, `rgba(8,10,22,${0.22 * hunch})`], [1, 'rgba(8,10,22,0)']]); ctx.fillRect(-900, nb - 100, 1800, 400); }
        if (G === 'hoodie') saFleece(ctx);
        // occlusion on the trunk's sides under the arms (the sleeves hang against them)
        for (const sd of [-1, 1]) { const ex = cv2SilX(F, B.shX - B.chest[0], sd), k = sd * lx > 0 ? 0.24 : 0.36;
            ctx.save(); ctx.filter = 'blur(18px)'; ctx.fillStyle = `rgba(10,10,24,${k})`; ctx.beginPath(); ctx.moveTo(ex + sd * 40, nb + 230); ctx.lineTo(ex - sd * 70, nb + 300); ctx.lineTo(ex - sd * 60, nb + 900); ctx.lineTo(ex + sd * 40, nb + 1000); ctx.closePath(); ctx.fill(); ctx.restore(); }
        // folds: the neckline pulled by the hood's weight (shallow U's), drape from the shoulder points, drag from the
        // armpits, long soft verticals down to the pocket; more bunching at the neck when the shoulders rise
        if (G === 'hoodie') for (let k = 0; k < 2; k++) { const y = nb + 160 + k * 46 + rz * 0.5, w = 96 + k * 40; fold([fp(-w, y - 20), fp(-w * 0.45, y + 10), fp(0, y + 18), fp(w * 0.5, y + 8), fp(w, y - 22)], 6, 0.2 - k * 0.05); }
        for (const sd of [-1, 1]) { const Q = sd > 0 ? R : Lf, sh = Q[2], ap = Q[5];
            fold([[sh[0] - sd * 18, sh[1] + 16], fp(sd * (B.shX - 120), nb + 250), fp(sd * (B.shX - 170), nb + 390)], 7, 0.26);
            fold([[ap[0] - sd * 16, ap[1] - 20], fp(sd * (B.shX - 150), nb + B.ay + 120), fp(sd * 110, nb + 520)], 7, 0.3);
            fold([[ap[0] - sd * 20, ap[1] + 40], fp(sd * (B.shX - 140), nb + 560), fp(sd * 140, nb + 660)], 6, 0.22);
            if (G === 'hoodie') fold([fp(sd * 128, nb + 440), fp(sd * 140, nb + 540), fp(sd * 126, nb + 640)], 5, 0.16);
            if (raise > 0.05) for (let k = 0; k < 2; k++) { const a = fp(sd * (nk + 110 + k * 40), nb + 40 + k * 30 + rz), b = fp(sd * (nk + 150 + k * 46), nb + 70 + k * 34 + rz); fold([a, [(a[0] + b[0]) / 2 + sd * 6, (a[1] + b[1]) / 2 - 10], b], 5, 0.3 * clamp(raise)); } }
        if (G !== 'hoodie') saNoahGarmentBody(ctx, G, P, fp, nk, nb, rz, hd, lx, sdL, F, fold);
        // the kangaroo pocket: a stitched panel with curved side openings, its top edge catching the light
        if (G === 'hoodie') { const y0 = nb + B.waist[1] - 34, P0 = fp(-150, y0), P1 = fp(150, y0), A0 = fp(-206, y0 + 210), A1 = fp(206, y0 + 210), C0 = fp(-150, y0 + 40), C1 = fp(150, y0 + 40);
            const pk = () => { ctx.beginPath(); ctx.moveTo(P0[0], P0[1]); ctx.lineTo(P1[0], P1[1]); ctx.quadraticCurveTo(C1[0] + 10, C1[1] + 60, A1[0], A1[1]); ctx.lineTo(A1[0], A1[1] + 400); ctx.lineTo(A0[0], A0[1] + 400); ctx.lineTo(A0[0], A0[1]); ctx.quadraticCurveTo(C0[0] - 10, C0[1] + 60, P0[0], P0[1]); ctx.closePath(); };
            ctx.save(); ctx.filter = 'blur(8px)'; ctx.fillStyle = 'rgba(8,10,24,0.28)'; ctx.translate(0, 8); pk(); ctx.fill(); ctx.restore();
            pk(); ctx.fillStyle = shadeTrunk(_lt(hd, 0.02), 1); ctx.fill(); ctx.save(); pk(); ctx.clip(); saFleece(ctx);
            ctx.fillStyle = lg(ctx, 0, y0, 0, y0 + 300, [[0, col(_lt(hd, 0.22), 0.4)], [0.12, col(_lt(hd, 0.1), 0)], [1, 'rgba(8,10,24,0.18)']]); ctx.fillRect(-600, y0 - 10, 1200, 600);
            ctx.strokeStyle = col(_lt(hd, 0.35), 0.45); ctx.lineWidth = 1.6; ctx.setLineDash([6, 5]); ctx.beginPath(); ctx.moveTo(P0[0] + 6, P0[1] + 12); ctx.lineTo(P1[0] - 6, P1[1] + 12); ctx.stroke(); ctx.setLineDash([]); ctx.restore();
            ctx.strokeStyle = ink(hd); ctx.lineWidth = 2.2; ctx.beginPath(); ctx.moveTo(A0[0], A0[1]); ctx.quadraticCurveTo(C0[0] - 10, C0[1] + 60, P0[0], P0[1]); ctx.lineTo(P1[0], P1[1]); ctx.quadraticCurveTo(C1[0] + 10, C1[1] + 60, A1[0], A1[1]); ctx.stroke(); }
        // the embroidered wave on the left chest (screen right)
        if (G === 'hoodie') { const q = fp(112, nb + 262); ctx.save(); ctx.translate(q[0], q[1]); ctx.scale(F.c, 1); ctx.strokeStyle = col('#e9e2d2', 0.75); ctx.lineWidth = 3.2; ctx.lineCap = 'round';
          ctx.beginPath(); ctx.moveTo(-22, 4); ctx.bezierCurveTo(-12, -10, -4, -10, 0, 0); ctx.bezierCurveTo(4, 10, 12, 10, 22, -4); ctx.stroke(); ctx.lineWidth = 1.2; ctx.strokeStyle = col(_dk(hd, 0.4), 0.5); ctx.stroke(); ctx.restore(); }
        // the ribbed hem (full figures): the body blouses over it
        if (o.hem != null) { const hy = nb + o.hem;
            for (let k = 0; k < 3; k++) fold([fp(-200 + k * 120, hy - 130 - (k % 2) * 30), fp(-150 + k * 120, hy - 90), fp(-110 + k * 120, hy - 120)], 5, 0.2);
            ctx.save(); ctx.beginPath(); for (let i = 0; i <= 20; i++) { const q = fp(lerp(-420, 420, i / 20), hy - 66); ctx.lineTo(q[0], q[1]); } for (let i = 20; i >= 0; i--) { const q = fp(lerp(-420, 420, i / 20), hy + 20); ctx.lineTo(q[0], q[1]); } ctx.closePath(); ctx.clip();
            ctx.fillStyle = lg(ctx, 0, hy - 70, 0, hy + 20, [[0, col(_dk(hd, 0.08))], [1, col(_dk(hd, 0.22))]]); ctx.fillRect(-600, hy - 80, 1200, 120);
            ctx.strokeStyle = col(_dk(hd, 0.32), 0.45); ctx.lineWidth = 2; for (let k = -34; k <= 34; k++) { const q = fp(k * 12, hy - 50); ctx.beginPath(); ctx.moveTo(q[0], hy - 66); ctx.lineTo(q[0], hy + 20); ctx.stroke(); }
            ctx.fillStyle = lg(ctx, 0, hy - 76, 0, hy - 54, [[0, 'rgba(8,10,24,0.4)'], [1, 'rgba(8,10,24,0)']]); ctx.fillRect(-600, hy - 76, 1200, 22); ctx.restore(); }
        ctx.restore();
        ctx.strokeStyle = ink(hd); ctx.lineWidth = 2.4; silPath(); ctx.stroke();
        if (G !== 'hoodie') saNoahNeckline(ctx, G, P, fp, nk, nb, rz, hd, lx, sdL, drawNeck, e);
        if (G === 'hoodie') {
        // ---- the opening: the hoodie's dark inside, the neck going down into it
        ctx.save(); openPath(); ctx.clip(); ctx.fillStyle = col(_dk(hd, 0.62)); ctx.fillRect(-300, nb - 200, 600, 400);
        drawNeck(); ctx.fillStyle = lg(ctx, 0, nb + 10, 0, nb + 96, [[0, 'rgba(14,12,24,0)'], [0.6, 'rgba(14,12,24,0.35)'], [1, 'rgba(14,12,24,0.7)']]); ctx.fillRect(-300, nb + 10, 600, 120); ctx.restore();
        // ---- the hood's lobes: their shadow on the chest first, then the thick soft roll
        ctx.save(); silPath(); ctx.clip(); ctx.filter = 'blur(12px)'; ctx.fillStyle = 'rgba(8,10,24,0.42)';
        for (const sd of [-1, 1]) { ctx.save(); ctx.translate(sdL * -6, 16); lobePath(LB[sd]); ctx.fill(); ctx.restore(); } ctx.restore();
        for (const sd of [-1, 1]) { const L = LB[sd], lit = sd * lx > 0;
            lobePath(L); const o0 = L.O[1], i0 = L.I[3];
            ctx.fillStyle = lg(ctx, 0, nb - 70 + rz, 0, nb + 130 + rz, [[0, col(_lt(hd, lit ? 0.12 : 0.02))], [0.45, col(_dk(hd, lit ? 0.0 : 0.1))], [1, col(_dk(hd, 0.28))]]); ctx.fill();
            ctx.save(); lobePath(L); ctx.clip();
            ctx.fillStyle = lg(ctx, o0[0], o0[1], i0[0], i0[1], [[0, 'rgba(8,10,24,0.22)'], [0.4, 'rgba(8,10,24,0)'], [0.75, 'rgba(8,10,24,0)'], [1, 'rgba(8,10,24,0.3)']]); ctx.fillRect(-600, nb - 200, 1200, 500);
            saFleece(ctx);
            ctx.save(); ctx.filter = 'blur(5px)'; ctx.strokeStyle = 'rgba(8,10,24,0.32)'; ctx.lineWidth = 16; smoothPath(ctx, L.O, false, 0.6); ctx.stroke(); ctx.restore();
            // the crest of the roll catches the key; the lining shows as a dark sliver at the inner edge
            ctx.lineCap = 'round'; ctx.filter = 'blur(4px)'; ctx.strokeStyle = col(_lt(hd, 0.45), lit ? 0.55 : 0.2); ctx.lineWidth = 15; ctx.beginPath();
            for (let i = 0; i < 5; i++) { const a = L.O[i], b = L.I[4 - i], p = [lerp(a[0], b[0], 0.42), lerp(a[1], b[1], 0.42) - 4]; i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1]); } ctx.stroke();
            ctx.filter = 'blur(1.5px)'; ctx.strokeStyle = col(_dk(hd, 0.66), 0.75); ctx.lineWidth = 9; ctx.beginPath(); ctx.moveTo(L.I[0][0], L.I[0][1]); for (let i = 1; i < 5; i++) ctx.lineTo(L.I[i][0], L.I[i][1]); ctx.stroke();
            // the soft pleats where the hood gathers at the side of the neck
            ctx.filter = 'blur(2px)'; for (let k = 0; k < 2; k++) { const a = [lerp(L.O[1][0], L.I[3][0], 0.15), lerp(L.O[1][1], L.I[3][1], 0.15) + k * 22 - 10], b = [lerp(L.O[2][0], L.I[2][0], 0.8), lerp(L.O[2][1], L.I[2][1], 0.8) + k * 10]; ctx.strokeStyle = col(_dk(hd, 0.5), 0.3); ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.quadraticCurveTo((a[0] + b[0]) / 2 + sd * 10, (a[1] + b[1]) / 2 + 12, b[0], b[1]); ctx.stroke(); }
            ctx.restore();
            ctx.strokeStyle = ink(hd); ctx.lineWidth = 2.4; lobePath(L); ctx.stroke(); }
        // ---- the drawstrings: out of their eyelets near the front, down the chest (a slow sway, one a little longer)
        for (const sd of [-1, 1]) { const q = fp(sd * 30, nb + 104 + rz), len = sd > 0 ? 236 : 252, pl = e.strPull ? (e.strPull[sd < 0 ? 'L' : 'R'] || 0) : 0, sw = (Math.sin(t * 2.1 + sd * 1.7) * 5 + (e.bodySway || 0) * 30) * (1 - clamp(pl / 20)), end = [q[0] + sd * 4 + sw, q[1] + len + pl], mid = [q[0] + sd * 10 * (1 - clamp(pl / 20)) + sw * 0.4, q[1] + (len + pl) * 0.5];
            // (e.strPull {L, R}: a hand pulling the string's end down by that much, the string drawn taut)
            ctx.fillStyle = col(_dk(hd, 0.7)); ellipse(ctx, q[0], q[1] - 4, 9, 7); ctx.fill(); ctx.strokeStyle = col('#c9c4ba', 0.9); ctx.lineWidth = 2.4; ellipse(ctx, q[0], q[1] - 4, 10, 8); ctx.stroke();
            ctx.save(); ctx.filter = 'blur(3px)'; ctx.strokeStyle = 'rgba(8,10,24,0.35)'; ctx.lineWidth = 7; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(q[0] - sdL * 6, q[1] + 8); ctx.quadraticCurveTo(mid[0] - sdL * 7, mid[1] + 6, end[0] - sdL * 7, end[1] + 6); ctx.stroke(); ctx.restore();
            ctx.lineCap = 'round'; ctx.strokeStyle = '#d9d2c4'; ctx.lineWidth = 7.5; ctx.beginPath(); ctx.moveTo(q[0], q[1]); ctx.quadraticCurveTo(mid[0], mid[1], end[0], end[1]); ctx.stroke();
            ctx.strokeStyle = '#f3efe6'; ctx.lineWidth = 3.2; ctx.beginPath(); ctx.moveTo(q[0] + sdL * 1.5, q[1]); ctx.quadraticCurveTo(mid[0] + sdL * 1.5, mid[1], end[0] + sdL * 1.5, end[1]); ctx.stroke();
            const dx = end[0] - mid[0], dy = end[1] - mid[1], dl = Math.hypot(dx, dy) || 1; ctx.save(); ctx.translate(end[0], end[1]); ctx.rotate(Math.atan2(dy, dx) - Math.PI / 2);
            ctx.fillStyle = lg(ctx, -5, 0, 5, 0, [[0, '#9c968c'], [0.5, '#e2ddd2'], [1, '#8a847a']]); ctx.beginPath(); ctx.roundRect(-4.5, -2, 9, 24, 3); ctx.fill(); ctx.strokeStyle = 'rgba(40,36,30,0.6)'; ctx.lineWidth = 1.2; ctx.stroke(); ctx.restore(); }
        }
        // ---- the rim: the lit shoulder and side, screen-blended
        ctx.save(); silPath(); ctx.clip(); ctx.globalCompositeOperation = 'screen'; ctx.filter = 'blur(7px)'; ctx.strokeStyle = col(rim, 0.34 * rimK); ctx.lineWidth = 22; ctx.beginPath(); const Q = sdL > 0 ? R : Lf; ctx.moveTo(Q[1][0], Q[1][1]); for (let i = 2; i < 8; i++) ctx.lineTo(Q[i][0], Q[i][1]); ctx.stroke(); ctx.restore();
        if (G === 'hoodie') { const L = LB[sdL]; ctx.save(); lobePath(L); ctx.clip(); ctx.globalCompositeOperation = 'screen'; ctx.filter = 'blur(5px)'; ctx.strokeStyle = col(rim, 0.3 * rimK); ctx.lineWidth = 14; ctx.beginPath(); ctx.moveTo(L.O[0][0], L.O[0][1]); ctx.lineTo(L.O[1][0], L.O[1][1]); ctx.lineTo(L.O[2][0], L.O[2][1]); ctx.stroke(); ctx.restore(); }
    };
    // ---- the armholes (a dropped shoulder: the body's cloth runs well down over the sleeve's root, feathered)
    const capPath = sd => { const sx = x => cv2SilX(F, x, sd), top = nb - 160, xi = sx(B.shX - B.sock[0] - 112), Q = sd > 0 ? R : Lf, a = Q[4], b = [sx(B.shX - B.sock[0] - 84), nb + B.ay + 30], m = [lerp(a[0], b[0], 0.45) + sd * 4, lerp(a[1], b[1], 0.55) + 18];
        ctx.moveTo(xi, top); ctx.lineTo(sx(B.shX + 260), top); ctx.lineTo(sx(B.shX + 260), a[1]); ctx.lineTo(a[0], a[1]); ctx.quadraticCurveTo(m[0], m[1], b[0], b[1]); ctx.lineTo(xi, nb + B.s1); ctx.closePath(); return [a, m, b]; };
    const caps = sides => { for (const sd of sides) { const main = ctx, mk = pooled('cv2CapMask', W, H), mx = mk.getContext('2d'); mx.setTransform(main.getTransform());
        ctx = mx; mx.beginPath(); const [a, m, b] = capPath(sd); ctx = main;
        mx.filter = `blur(${Math.max(3, 10 * Math.hypot(mx.getTransform().a, mx.getTransform().b))}px)`; mx.fillStyle = '#000'; mx.fill(); mx.filter = 'none';
        mx.globalCompositeOperation = 'source-in'; mx.setTransform(1, 0, 0, 1, 0, 0); mx.drawImage(cv2Layer(P, true), 0, 0);
        // the cap is the torso's cloth over the sleeve's root: it must not paint over a forearm or hand that comes up in
        // front of the shoulder (a hand at the collar, arms folded): those are cut out of it
        const M0 = ctx.getTransform(); ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0);
        for (const f of fore) { if (f.wr[1] > f.el[1] - 30 * f.k) continue; const dx = f.wr[0] - f.el[0], dy = f.wr[1] - f.el[1], d = Math.hypot(dx, dy) || 1, ux = dx / d, uy = dy / d, nx = -uy, ny = ux, e0 = [f.el[0] + dx * 0.1, f.el[1] + dy * 0.1], k = f.k, hc = [f.wr[0] + ux * 92 * k, f.wr[1] + uy * 92 * k];
            ctx.beginPath(); ctx.rect(-10, -10, W + 20, H + 20); ctx.moveTo(e0[0] + nx * 84 * k, e0[1] + ny * 84 * k); ctx.lineTo(f.wr[0] + nx * 84 * k, f.wr[1] + ny * 84 * k); ctx.lineTo(f.wr[0] - nx * 84 * k, f.wr[1] - ny * 84 * k); ctx.lineTo(e0[0] - nx * 84 * k, e0[1] - ny * 84 * k); ctx.closePath(); ctx.clip('evenodd');
            ctx.beginPath(); ctx.rect(-10, -10, W + 20, H + 20); ctx.moveTo(hc[0] + 138 * k, hc[1]); ctx.arc(hc[0], hc[1], 138 * k, 0, TAU); ctx.clip('evenodd');
            if (f.hd) { const h2 = [f.wr[0] + f.hd[0] * 100 * k, f.wr[1] + f.hd[1] * 100 * k]; ctx.beginPath(); ctx.rect(-10, -10, W + 20, H + 20); ctx.moveTo(h2[0] + 140 * k, h2[1]); ctx.arc(h2[0], h2[1], 140 * k, 0, TAU); ctx.clip('evenodd'); } }
        ctx.drawImage(mk, 0, 0); ctx.setTransform(M0);
        ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.quadraticCurveTo(m[0], m[1], b[0], b[1]);
        ctx.save(); ctx.filter = 'blur(7px)'; ctx.strokeStyle = col(_dk(hd, 0.7), 0.16); ctx.lineWidth = 14; ctx.translate(0, 8); ctx.stroke(); ctx.restore();
        ctx.filter = 'blur(1px)'; ctx.strokeStyle = col(_dk(hd, 0.6), 0.1); ctx.lineWidth = 2.4; ctx.stroke(); ctx.restore(); } };
    // ---- the arms (as cv2Torso hangs them: a.behind, a.w / a.elbow in shot space, o.out)
    const ao = o.arms || {}, fore = [];
    const armSide = (sd, a) => {
        const hx = B.shX - B.sock[0], sx = cv2SilX(F, hx, sd), sy = nb + B.sock[1];
        const r = F.rollBack, pv = F.pivot, rot = (px, py) => { const dx = px - pv[0], dy = py - pv[1]; return [pv[0] + dx * Math.cos(r) - dy * Math.sin(r), pv[1] + dx * Math.sin(r) + dy * Math.cos(r)]; };
        const [qx, qy] = rot(sx, sy), A = CV2_ARM[cv2BodyKind(P)], L = (A.L1 + A.L2) * 0.97;
        const sw = Math.sin(t * 1.3 + sd + (P.seed || 0)) * 0.03 + (a && a.swing || 0);
        const wx = qx + sd * (L * (a && a.behind ? 0.02 : 0.06)) + Math.sin(sw) * L, wy = qy + Math.cos(sw) * L * 0.99;
        const toLocal = p => { const d = CV2_BASE.transformPoint(new DOMPoint(p[0], p[1])), q = ctx.getTransform().inverse().transformPoint(d); return [q.x, q.y]; };
        let tw = [wx, wy]; if (a && a.w) tw = toLocal(a.w);
        let el = a && a.elbow; if (el) el = toLocal(el);
        const gshade = { p0: rot(GS0, nb), p1: rot(GS1, nb), litR: lx > 0 };
        const shadowClip = a && a.shadow ? (c => { const M0 = c.getTransform(); c.translate(F.pivot[0], F.pivot[1]); c.rotate(F.rollBack); c.translate(-F.pivot[0], -F.pivot[1]); silPath(); c.setTransform(M0); c.clip(); }) : null;
        const res = cvArm2(ctx, qx, qy, tw[0], tw[1], 1, sd, P, Lt, Object.assign({ sleeve: G === 'tee' ? 'tee' : G === 'shirt' ? 'shirt' : G === 'cardigan' ? 'knit' : 'hoodie', col: hd, bend: sd > 0 ? -1 : 1, hand: { pose: 'relaxed', roll: 1.35 }, gshade, shadowClip }, a || {}, { elbow: el }));
        if (res && res.el && res.wr) { const M = ctx.getTransform(), tp = p => { const q = M.transformPoint(new DOMPoint(p[0], p[1])); return [q.x, q.y]; };
            const hr = res.handArgs ? res.handArgs[4] : null, hd = hr == null ? null : (() => { const dx = M.a * Math.sin(hr) - M.c * Math.cos(hr), dy = M.b * Math.sin(hr) - M.d * Math.cos(hr), l = Math.hypot(dx, dy) || 1; return [dx / l, dy / l]; })();
            fore.push({ el: tp(res.el), wr: tp(res.wr), k: Math.hypot(M.a, M.b), hd }); }
        if (o.out) { const M = ctx.getTransform(), tp = p => { const q = M.transformPoint(new DOMPoint(p[0], p[1])); return [q.x, q.y]; };
            o.out[sd < 0 ? 'L' : 'R'] = { sh: tp(res.sh), el: tp(res.el), wr: tp(res.wr), hand: res.hand && { tips: res.hand.tips && res.hand.tips.map(tp), thumbTip: res.hand.thumbTip && tp(res.hand.thumbTip) }, handArgs: res.handArgs, M }; }
    };
    const behind = o.arms === false || o.capsOnly ? [] : [-1, 1].filter(sd => { const a = ao[sd < 0 ? 'L' : 'R']; return a && a.behind; });
    if (behind.length) { const M = ctx.getTransform(); ctx.restore(); for (const sd of behind) armSide(sd, ao[sd < 0 ? 'L' : 'R']); ctx.save(); ctx.setTransform(M); }
    if (!o.capsOnly) { const main = ctx, lay = cv2Layer(P); ctx = lay.getContext('2d'); ctx.setTransform(main.getTransform());
        if (o.hem != null) { ctx.save(); const hy = nb + o.hem; ctx.beginPath(); ctx.moveTo(-3000, -3000); ctx.lineTo(3000, -3000); ctx.lineTo(3000, hy - 30); ctx.bezierCurveTo(400, hy - 10, 120, hy + 14, 0, hy + 14); ctx.bezierCurveTo(-120, hy + 14, -400, hy - 10, -3000, hy - 30); ctx.closePath(); ctx.clip(); drawCloth(); ctx.restore(); }
        else drawCloth(); ctx = main; ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.drawImage(lay, 0, 0); ctx.restore(); }
    if (o.capsOnly) { caps(o.capsOnly === true ? [-1, 1] : o.capsOnly); ctx.restore(); return; }
    ctx.restore();
    if (o.arms !== false) {
        const front = [-1, 1].filter(sd => { const a = ao[sd < 0 ? 'L' : 'R']; return a !== false && !(a && a.behind); });
        for (const sd of front) armSide(sd, ao[sd < 0 ? 'L' : 'R']);
        ctx.save(); { const r = F.rollBack, pv = F.pivot; ctx.translate(pv[0], pv[1]); ctx.rotate(r); ctx.translate(-pv[0], -pv[1]); } caps(front); ctx.restore();
    }
}

// ---------------------------------------------------------------- his other tops on the same frame (the mirror fits)
// a crew-neck tee, a button-up shirt worn over a white tee, a knit cardigan over a white tee: the same sloped shoulders,
// light, drape and armholes as the hoodie; only what is particular to each garment is drawn here
const SA_NOAH_TOPS = ['hoodie', 'tee', 'shirt', 'cardigan'];
// a shirt's collar stand at the back of the neck (drawn before the neck, which covers its middle)
function saNoahCollarBack(ctx, fp, nk, nb, rz, c) {
    const P_ = [fp(-(nk + 20), nb - 30 + rz), fp(-(nk + 12), nb - 74 + rz), fp(0, nb - 84 + rz), fp(nk + 12, nb - 74 + rz), fp(nk + 20, nb - 30 + rz)];
    ctx.beginPath(); smoothPath(ctx, P_, true, 0.6); ctx.fillStyle = col(_dk(c, 0.38)); ctx.fill(); ctx.strokeStyle = col(_dk(c, 0.72), 0.55); ctx.lineWidth = 2.2; ctx.stroke();
}
// garment texture and details over the body (inside drawCloth's clip)
function saNoahGarmentBody(ctx, G, P, fp, nk, nb, rz, c, lx, sdL, F, fold) {
    const ink = col(_dk(c, 0.72), 0.5);
    if (G === 'tee') {   // jersey: a soft drag from the shoulder points to the chest, a faint sag under the neckline
        ctx.save(); ctx.filter = 'blur(9px)'; ctx.lineCap = 'round'; for (const sd of [-1, 1]) { ctx.strokeStyle = col(_dk(c, 0.35), 0.16); ctx.lineWidth = 16; ctx.beginPath(); const a = fp(sd * 210, nb + 80), m = fp(sd * 130, nb + 200), b = fp(sd * 50, nb + 270); ctx.moveTo(a[0], a[1]); ctx.quadraticCurveTo(m[0], m[1], b[0], b[1]); ctx.stroke();
            ctx.strokeStyle = col(_dk(c, 0.3), 0.12); ctx.beginPath(); const a2 = fp(sd * 220, nb + 330), b2 = fp(sd * 120, nb + 560); ctx.moveTo(a2[0], a2[1]); ctx.lineTo(b2[0], b2[1]); ctx.stroke(); } ctx.restore();
        ctx.save(); ctx.globalCompositeOperation = 'soft-light'; ctx.globalAlpha = 0.18; ctx.fillStyle = ctx.createPattern(SA_FLEECE, 'repeat'); ctx.fillRect(-3000, -3000, 6000, 6000); ctx.restore(); }
    if (G === 'shirt') {   // twill / fine wale, the yoke seam, the placket and its buttons, two flap pockets
        ctx.save(); ctx.globalAlpha = 0.16; ctx.strokeStyle = col(_dk(c, 0.5)); ctx.lineWidth = 2.4; for (let x = -460; x <= 460; x += 11) { const a = fp(x, nb - 100), b = fp(x, nb + 1600); ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.stroke(); } ctx.restore();
        ctx.strokeStyle = col(_dk(c, 0.55), 0.45); ctx.lineWidth = 2.4; ctx.beginPath(); for (let i = 0; i <= 16; i++) { const x = lerp(-420, 420, i / 16), q = fp(x, nb + 96 + 20 * Math.cos(x / 420 * 1.4)); i ? ctx.lineTo(q[0], q[1]) : ctx.moveTo(q[0], q[1]); } ctx.stroke();
        { const a0 = fp(-18, nb + 92), a1 = fp(18, nb + 92), b0 = fp(-18, nb + 1600), b1 = fp(18, nb + 1600); ctx.fillStyle = col(_lt(c, 0.04)); ctx.beginPath(); ctx.moveTo(a0[0], a0[1]); ctx.lineTo(a1[0], a1[1]); ctx.lineTo(b1[0], b1[1]); ctx.lineTo(b0[0], b0[1]); ctx.closePath(); ctx.fill();
          ctx.strokeStyle = ink; ctx.lineWidth = 2; for (const [p, q] of [[a0, b0], [a1, b1]]) { ctx.beginPath(); ctx.moveTo(p[0], p[1]); ctx.lineTo(q[0], q[1]); ctx.stroke(); }
          for (let k = 0; k < 8; k++) { const q = fp(0, nb + 190 + k * 125); ctx.fillStyle = 'rgba(0,0,0,0.3)'; ellipse(ctx, q[0] + 1.5, q[1] + 2.5, 10, 10); ctx.fill(); ctx.fillStyle = col(_lt(c, 0.45)); ellipse(ctx, q[0], q[1], 9.5, 9.5); ctx.fill();
              ctx.fillStyle = col(_dk(c, 0.4), 0.8); for (const [dx, dy] of [[-2.6, -2.6], [2.6, -2.6], [-2.6, 2.6], [2.6, 2.6]]) { ellipse(ctx, q[0] + dx, q[1] + dy, 1.3, 1.3); ctx.fill(); } } }
        for (const sd of [-1, 1]) { const x0 = sd * 70, x1 = sd * 200, y0 = nb + 250, y1 = nb + 420, q = (x, y) => fp(x, y);
            const pk = [q(x0, y0), q(x1, y0), q(x1, y1 - 14), q((x0 + x1) / 2, y1), q(x0, y1 - 14)];
            ctx.save(); ctx.filter = 'blur(4px)'; ctx.fillStyle = 'rgba(10,8,16,0.18)'; ctx.translate(0, 6); ctx.beginPath(); pk.forEach((p, i) => i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])); ctx.closePath(); ctx.fill(); ctx.restore();
            ctx.strokeStyle = ink; ctx.lineWidth = 2; ctx.beginPath(); pk.forEach((p, i) => i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])); ctx.closePath(); ctx.stroke();
            const f0 = q(x0 - sd * 4, y0 - 6), f1 = q(x1 + sd * 4, y0 - 6), f2 = q(x1 + sd * 2, y0 + 52), f3 = q((x0 + x1) / 2, y0 + 64), f4 = q(x0 - sd * 2, y0 + 52);
            ctx.beginPath(); ctx.moveTo(f0[0], f0[1]); ctx.lineTo(f1[0], f1[1]); ctx.lineTo(f2[0], f2[1]); ctx.lineTo(f3[0], f3[1]); ctx.lineTo(f4[0], f4[1]); ctx.closePath();
            ctx.save(); ctx.filter = 'blur(3px)'; ctx.fillStyle = 'rgba(10,8,16,0.3)'; ctx.translate(0, 5); ctx.fill(); ctx.restore(); ctx.fillStyle = col(_lt(c, 0.05)); ctx.fill(); ctx.strokeStyle = ink; ctx.stroke();
            ctx.fillStyle = col(_lt(c, 0.45)); ellipse(ctx, f3[0], f3[1] - 16, 7, 7); ctx.fill(); } }
    if (G === 'cardigan') {   // knit: vertical ribs, a little fuzz; it hangs open a little over the tee
        ctx.save(); ctx.globalAlpha = 0.22; ctx.lineWidth = 5; for (let x = -470; x <= 470; x += 16) { const a = fp(x, nb - 100), b = fp(x, nb + 1600); ctx.strokeStyle = col(_dk(c, 0.42)); ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.stroke(); ctx.strokeStyle = col(_lt(c, 0.25)); ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(a[0] + 6, a[1]); ctx.lineTo(b[0] + 6, b[1]); ctx.stroke(); ctx.lineWidth = 5; } ctx.restore();
        ctx.save(); ctx.globalCompositeOperation = 'soft-light'; ctx.globalAlpha = 0.35; ctx.fillStyle = ctx.createPattern(SA_FLEECE, 'repeat'); ctx.fillRect(-3000, -3000, 6000, 6000); ctx.restore();
        for (const sd of [-1, 1]) fold([fp(sd * 190, nb + 80), fp(sd * 110, nb + 300), fp(sd * 70, nb + 520)], 6, 0.18); }
}
// the neckline (drawn over the cloth): the tee's ribbed crew neck; the shirt's open collar over the tee; the
// cardigan's V with its button bands, the tee inside
function saNoahNeckline(ctx, G, P, fp, nk, nb, rz, c, lx, sdL, drawNeck, e = {}) {
    const tee = P.tee || '#f0ece4', ink = cc => col(_dk(cc, 0.72), 0.55);
    const crew = (cc, y0, dy, w) => {   // a crew neckline: the neck through it, the back rib inside, the front rib band
        const L = [fp(-w, y0 - 28 + rz), fp(-w * 0.82, y0 + 8 + rz), fp(0, y0 + dy + rz), fp(w * 0.82, y0 + 8 + rz), fp(w, y0 - 28 + rz)];
        ctx.save(); ctx.beginPath(); ctx.moveTo(L[0][0], nb - 400); smoothPath(ctx, L, false, 0.7); ctx.lineTo(L[4][0], nb - 400); ctx.closePath(); ctx.clip();
        const bk = fp(0, y0 - 40 + rz); ctx.beginPath(); ctx.moveTo(L[0][0], L[0][1]); ctx.quadraticCurveTo(bk[0], bk[1], L[4][0], L[4][1]); ctx.lineTo(L[4][0], y0 + 240); ctx.lineTo(L[0][0], y0 + 240); ctx.closePath();
        ctx.fillStyle = col(_dk(cc, 0.3)); ctx.fill(); drawNeck();
        ctx.fillStyle = lg(ctx, 0, y0 - 20 + rz, 0, y0 + dy + rz, [[0, 'rgba(20,12,10,0)'], [1, 'rgba(20,12,10,0.22)']]); ctx.fillRect(-400, y0 - 40, 800, 200); ctx.restore();
        ctx.save(); ctx.lineCap = 'round'; ctx.strokeStyle = col(_dk(cc, 0.04)); ctx.lineWidth = 20; ctx.beginPath(); smoothPath(ctx, L.map(q => [q[0], q[1] + 9]), false, 0.7); ctx.stroke();
        ctx.strokeStyle = col(_dk(cc, 0.22), 0.6); ctx.lineWidth = 2; ctx.beginPath(); smoothPath(ctx, L.map(q => [q[0], q[1] + 19]), false, 0.7); ctx.stroke();
        ctx.strokeStyle = col(_lt(cc, 0.3), 0.6); ctx.lineWidth = 2; ctx.beginPath(); smoothPath(ctx, L.map(q => [q[0], q[1] + 1]), false, 0.7); ctx.stroke();
        ctx.strokeStyle = ink(cc); ctx.lineWidth = 2.2; ctx.beginPath(); smoothPath(ctx, L.map(q => [q[0], q[1] - 1]), false, 0.7); ctx.stroke(); ctx.restore(); };
    if (G === 'tee') { crew(c, nb, 34, nk + 20); return; }
    // a V-shaped opening in the outer garment, with the tee inside it
    // e.wrap (0..1, cardigan): the two fronts pulled together across the chest, the V narrower and a little deeper,
    // the tee showing less; drag folds run from the pinch points out to the side seams
    const deep = G === 'cardigan', wr = deep ? clamp(e.wrap || 0) : 0, vb = deep ? 330 + 40 * wr : 96, vw = deep ? 54 - 36 * wr : 30;
    const V = [fp(-(nk + 14), nb - 44 + rz), fp(-vw, nb + vb * 0.45 + rz), fp(0, nb + vb + rz), fp(vw, nb + vb * 0.45 + rz), fp(nk + 14, nb - 44 + rz)];
    const vPath = () => { ctx.beginPath(); ctx.moveTo(V[0][0], nb - 400); ctx.lineTo(V[0][0], V[0][1]); ctx.quadraticCurveTo(V[1][0], V[1][1], V[2][0], V[2][1]); ctx.quadraticCurveTo(V[3][0], V[3][1], V[4][0], V[4][1]); ctx.lineTo(V[4][0], nb - 400); ctx.closePath(); };
    ctx.save(); vPath(); ctx.clip(); { const bk = fp(0, nb - 70 + rz); ctx.beginPath(); ctx.moveTo(V[0][0], V[0][1]); ctx.quadraticCurveTo(bk[0], bk[1], V[4][0], V[4][1]); ctx.lineTo(V[4][0], nb + vb + 300); ctx.lineTo(V[0][0], nb + vb + 300); ctx.closePath(); }
    ctx.fillStyle = lg(ctx, 0, nb, 0, nb + vb, [[0, col(tee)], [1, col(_dk(tee, 0.12))]]); ctx.fill();
    crew(tee, nb + 6, 30, nk + 20);
    ctx.filter = 'blur(10px)'; ctx.strokeStyle = 'rgba(16,10,12,0.35)'; ctx.lineWidth = 26; ctx.beginPath(); ctx.moveTo(V[0][0], V[0][1]); ctx.quadraticCurveTo(V[1][0], V[1][1], V[2][0], V[2][1]); ctx.quadraticCurveTo(V[3][0], V[3][1], V[4][0], V[4][1]); ctx.stroke(); ctx.restore();
    if (deep) {   // the cardigan's ribbed button bands along the V and down the front; buttons on his left band
        for (const sd of [-1, 1]) { const A = V[sd < 0 ? 0 : 4], M = V[sd < 0 ? 1 : 3], Bt = V[2], low = fp(sd * 4, nb + 1500);
            const bandP = () => { ctx.beginPath(); ctx.moveTo(A[0], A[1]); ctx.quadraticCurveTo(M[0], M[1], Bt[0] + sd * 2, Bt[1]); ctx.lineTo(low[0], low[1]); };
            ctx.save(); ctx.lineCap = 'butt'; ctx.strokeStyle = col(_dk(c, 0.1)); ctx.lineWidth = 30; ctx.translate(sd * 15, 0); bandP(); ctx.stroke();
            ctx.setLineDash([3, 6]); ctx.strokeStyle = col(_dk(c, 0.4), 0.55); ctx.lineWidth = 26; bandP(); ctx.stroke(); ctx.setLineDash([]);
            ctx.strokeStyle = ink(c); ctx.lineWidth = 2; ctx.translate(sd * -15, 0); bandP(); ctx.stroke(); ctx.translate(sd * 30, 0); bandP(); ctx.stroke(); ctx.restore(); }
        if (wr > 0.02) { ctx.save(); ctx.lineCap = 'round'; for (const sd of [-1, 1]) for (const [y1, y2, w] of [[nb + 210, nb + 120, 1], [nb + 250, nb + 330, 0.8], [nb + 240, nb + 470, 0.6]]) {
            const a = fp(sd * (vw + 34), nb + 230 + rz), b = fp(sd * (250 - 30 * w), y2 + rz), m = fp(sd * 150, (y1 + y2) / 2 + rz);
            ctx.filter = 'blur(5px)'; ctx.strokeStyle = col(_dk(c, 0.45), 0.34 * wr * w); ctx.lineWidth = 11; ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.quadraticCurveTo(m[0], m[1], b[0], b[1]); ctx.stroke();
            ctx.filter = 'blur(2px)'; ctx.strokeStyle = col(_lt(c, 0.3), 0.22 * wr * w); ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(a[0], a[1] - 7); ctx.quadraticCurveTo(m[0], m[1] - 7, b[0], b[1] - 7); ctx.stroke(); } ctx.restore(); }
        for (let k = 0; k < 6; k++) { const q = fp(-14, nb + vb + 40 + k * 120); ctx.fillStyle = 'rgba(0,0,0,0.3)'; ellipse(ctx, q[0] + 1.5, q[1] + 2.5, 11, 11); ctx.fill(); ctx.fillStyle = '#6a4a2a'; ellipse(ctx, q[0], q[1], 10.5, 10.5); ctx.fill(); ctx.fillStyle = 'rgba(255,230,190,0.35)'; ellipse(ctx, q[0] - 3, q[1] - 3, 4, 3); ctx.fill(); }
        return; }
    // the shirt: the collar's two points lying open on the yoke, their shadow on it
    for (const sd of [-1, 1]) { const A = fp(sd * (nk + 14), nb - 48 + rz), T = fp(sd * 104, nb + 126 + rz), Vb = fp(sd * 10, nb + vb - 4 + rz), M1 = fp(sd * (nk + 40), nb + 40 + rz), M2 = fp(sd * 40, nb + 70 + rz);
        const pt = () => { ctx.beginPath(); ctx.moveTo(A[0], A[1]); ctx.quadraticCurveTo(M1[0], M1[1], T[0], T[1]); ctx.quadraticCurveTo(M2[0], M2[1], Vb[0], Vb[1]); ctx.lineTo(fp(sd * 16, nb - 20 + rz)[0], fp(sd * 16, nb - 20 + rz)[1]); ctx.closePath(); };
        ctx.save(); ctx.filter = 'blur(6px)'; ctx.fillStyle = 'rgba(12,8,12,0.32)'; ctx.translate(-sdL * 3, 9); pt(); ctx.fill(); ctx.restore();
        pt(); ctx.fillStyle = lg(ctx, A[0], A[1], T[0], T[1], [[0, col(_dk(c, 0.1))], [1, col(_lt(c, sd * lx > 0 ? 0.12 : 0.02))]]); ctx.fill();
        ctx.save(); pt(); ctx.clip(); ctx.globalAlpha = 0.16; ctx.strokeStyle = col(_dk(c, 0.5)); ctx.lineWidth = 2.4; for (let x = -200; x <= 200; x += 11) { const a = fp(x, nb - 100), b = fp(x, nb + 200); ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.stroke(); } ctx.restore();
        ctx.strokeStyle = col(_dk(c, 0.72), 0.6); ctx.lineWidth = 2.2; pt(); ctx.stroke();
        ctx.strokeStyle = col(_lt(c, 0.3), 0.35); ctx.lineWidth = 1.4; ctx.setLineDash([4, 4]); ctx.beginPath(); const T2 = fp(sd * 92, nb + 108 + rz); ctx.moveTo(fp(sd * (nk + 22), nb - 26 + rz)[0], fp(sd * (nk + 22), nb - 26 + rz)[1]); ctx.quadraticCurveTo(M1[0] - sd * 10, M1[1], T2[0], T2[1]); ctx.stroke(); ctx.setLineDash([]); }
}
{ const _t = cv2Torso; cv2Torso = function (ctx, P, e, Lt, t, o = {}) { if (P.bodyKind === 'teen' && SA_NOAH_TOPS.includes(P.top)) return saNoahTorso(ctx, P, e, Lt, t, o); return _t(ctx, P, e, Lt, t, o); }; }

// ---------------------------------------------------------------- his sleeves: the dropped-shoulder seam, fleece, ribbed cuffs
// cvArm2 for a teen in the hoodie: after the arm is drawn, the seam across the upper arm, the fleece, and the ribbed
// cuff that runs on over the back of the hand (o.cuffOver: how far past the wrist, default 24 units; 0 none)
{ const _a = cvArm2; cvArm2 = function (ctx, sx, sy, wx, wy, s, side, P, Lt, o = {}) {
    const res = _a(ctx, sx, sy, wx, wy, s, side, P, Lt, o);
    if (!(P.bodyKind === 'teen' && (o.sleeve || 'knit') === 'hoodie') || !res || !res.Lp || o.pushed) return res;
    const Lp = res.Lp, Rp = res.Rp, C = res.C, n = C.length, c0 = o.col || P.hoodCol || '#5d7592', lx = Lt.x ?? 0.5, to = n - 2;
    const sleeve = () => { ctx.beginPath(); ctx.moveTo(Lp[0][0], Lp[0][1]); for (let i = 1; i <= to; i++) ctx.lineTo(Lp[i][0], Lp[i][1]); for (let i = to; i >= 0; i--) ctx.lineTo(Rp[i][0], Rp[i][1]); ctx.closePath(); };
    ctx.save(); sleeve(); ctx.clip();
    { const M = ctx.getTransform(); ctx.save(); ctx.translate(C[0][0], C[0][1]); ctx.scale(s, s); saFleece(ctx); ctx.restore(); ctx.setTransform(M); }
    // the dropped-shoulder seam: a quarter of the way down the upper arm, curving toward the hand
    { const i = 10, a = Lp[i], b = Rp[i], m = C[i], f = [C[i + 1][0] - C[i - 1][0], C[i + 1][1] - C[i - 1][1]], fl = Math.hypot(f[0], f[1]) || 1, k = 16 * s;
      const tip = [m[0] + f[0] / fl * k, m[1] + f[1] / fl * k];
      ctx.lineCap = 'round'; ctx.filter = `blur(${Math.max(0.5, 1.2 * s)}px)`; ctx.strokeStyle = col(_dk(c0, 0.55), 0.42); ctx.lineWidth = 3 * s; ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.quadraticCurveTo(tip[0], tip[1], b[0], b[1]); ctx.stroke();
      ctx.strokeStyle = col(_lt(c0, 0.3), 0.25); ctx.lineWidth = 2 * s; ctx.beginPath(); ctx.moveTo(a[0] + f[0] / fl * 5 * s, a[1] + f[1] / fl * 5 * s); ctx.quadraticCurveTo(tip[0] + f[0] / fl * 5 * s, tip[1] + f[1] / fl * 5 * s, b[0] + f[0] / fl * 5 * s, b[1] + f[1] / fl * 5 * s); ctx.stroke(); ctx.filter = 'none'; }
    // a long soft drape line down the outside of the upper arm (the oversized sleeve hangs from the seam)
    { ctx.filter = `blur(${Math.max(1, 3 * s)}px)`; ctx.strokeStyle = col(_dk(c0, 0.5), 0.2); ctx.lineWidth = 6 * s; ctx.beginPath(); for (let i = 11; i <= 19; i++) { const q = [lerp(Lp[i][0], Rp[i][0], 0.28 + 0.06 * Math.sin(i)), lerp(Lp[i][1], Rp[i][1], 0.28 + 0.06 * Math.sin(i))]; i > 11 ? ctx.lineTo(q[0], q[1]) : ctx.moveTo(q[0], q[1]); } ctx.stroke(); ctx.filter = 'none'; }
    ctx.restore();
    // the ribbed cuff: gathered, a little narrower than the sleeve, running on over the back of the hand; the sleeve
    // bunches in two soft rolls above it
    const over = (o.cuffOver ?? 24) * s; if (over <= 0 && o.cuffOver === 0) return res;
    const fx = C[n - 1][0] - C[n - 4][0], fy = C[n - 1][1] - C[n - 4][1], fl = Math.hypot(fx, fy) || 1, ux = fx / fl, uy = fy / fl, nx = -uy, ny = ux;
    const w0 = Math.hypot(Lp[to][0] - Rp[to][0], Lp[to][1] - Rp[to][1]) / 2, base = C[to], cw = w0 * 0.86, c1 = [base[0] - ux * 30 * s, base[1] - uy * 30 * s], c2 = [base[0] + ux * over, base[1] + uy * over];
    const band = () => { ctx.beginPath(); ctx.moveTo(c1[0] + nx * w0 * 0.97, c1[1] + ny * w0 * 0.97); ctx.lineTo(c2[0] + nx * cw, c2[1] + ny * cw); ctx.quadraticCurveTo(c2[0] + ux * 12 * s, c2[1] + uy * 12 * s, c2[0] - nx * cw, c2[1] - ny * cw); ctx.lineTo(c1[0] - nx * w0 * 0.97, c1[1] - ny * w0 * 0.97); ctx.closePath(); };
    const litS = (nx * lx) > 0 ? 1 : -1;
    const drawCuff = () => {
    ctx.save(); ctx.filter = `blur(${Math.max(1, 5 * s)}px)`; ctx.fillStyle = 'rgba(20,10,6,0.3)'; ctx.translate(ux * 6 * s, uy * 6 * s); band(); ctx.fill(); ctx.restore();
    band(); ctx.fillStyle = lg(ctx, c1[0] - nx * w0 * litS, c1[1] - ny * w0 * litS, c1[0] + nx * w0 * litS, c1[1] + ny * w0 * litS, [[0, col(_dk(c0, 0.34))], [0.55, col(_dk(c0, 0.06))], [1, col(_lt(c0, 0.1))]]); ctx.fill();
    ctx.save(); band(); ctx.clip(); ctx.strokeStyle = col(_dk(c0, 0.45), 0.5); ctx.lineWidth = 2 * s;
    for (let k = -7; k <= 7; k++) { const f = k / 7.6; ctx.beginPath(); ctx.moveTo(c1[0] + nx * w0 * f, c1[1] + ny * w0 * f); ctx.lineTo(c2[0] + nx * cw * f + ux * 10 * s * (1 - f * f), c2[1] + ny * cw * f + uy * 10 * s * (1 - f * f)); ctx.stroke(); }
    ctx.restore();
    ctx.strokeStyle = col(_dk(c0, 0.72), 0.6); ctx.lineWidth = 2.2 * s; band(); ctx.stroke();
    ctx.lineCap = 'round'; for (let k = 0; k < 2; k++) { const b0 = [base[0] - ux * (44 + k * 30) * s, base[1] - uy * (44 + k * 30) * s], ww = w0 * (1.02 - k * 0.02);
        ctx.strokeStyle = col(_dk(c0, 0.55), 0.42); ctx.lineWidth = 3.4 * s; ctx.beginPath(); ctx.moveTo(b0[0] + nx * ww, b0[1] + ny * ww); ctx.quadraticCurveTo(b0[0] + ux * 14 * s, b0[1] + uy * 14 * s, b0[0] - nx * ww * 0.8, b0[1] - ny * ww * 0.8); ctx.stroke();
        ctx.strokeStyle = col(_lt(c0, 0.3), 0.3); ctx.lineWidth = 2.2 * s; ctx.beginPath(); ctx.moveTo(b0[0] + nx * ww - ux * 6 * s, b0[1] + ny * ww - uy * 6 * s); ctx.quadraticCurveTo(b0[0] + ux * 8 * s, b0[1] + uy * 8 * s, b0[0] - nx * ww * 0.8 - ux * 6 * s, b0[1] - ny * ww * 0.8 - uy * 6 * s); ctx.stroke(); }
    };
    drawCuff();
    // V3: o.rec (an object) receives the cuff's drawing and its transform, so a shot can draw the hand and its cuff again
    // over the head (a hand in the hair) without the wrist looking cut off at the cuff
    if (o.rec) { o.rec.cuffM = ctx.getTransform(); o.rec.cuff = drawCuff; }
    return res;
}; }
