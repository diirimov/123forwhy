'use strict';
// ============================================================================
// PTSD: WHAT IT FEELS LIKE (V2) · the memory: a civilian town street after shelling, five years earlier.
// A fictional place: no flags, no insignia, no signage, no weapons, no vehicles, no bodies.
//   pwWarBack(ctx, t, o)          everything behind the characters (sky, fire glow, three depths of buildings, smoke,
//                                 distant people, ground and belongings). o: blast, blastX, tBlast, dust, calm, pan
//   pwWarFg(ctx, t, o)            out-of-focus foreground at the frame edges (draw through soft())
//   pwWarAsh(ctx, t, o)           ash flakes, dust motes, a few embers over the whole frame
//   pwWarSmoke(ctx, t, o)         one drifting smoke/dust band to put between character layers
//   pwWarBlast(ctx, t, tBlast, o) the distant explosion's front part: flash wash, debris, the rolling dust wall
//   pwWarDustScene(ctx, t, o)     inside the dust, camera on the ground (o.clear 0..1)
//   pwWarLights(cam, o)           lights for bd2Light;  pwWarEye(ctx, ix, iy, R, k, t) reflection in an iris
// ORDER OF A STREET SHOT:  layer(cam, d, () => pwWarBack(ctx, t, { tBlast }))  ->  [pwWarSmoke]  ->  characters
//   ->  [pwWarSmoke]  ->  soft(.., () => pwWarFg)  ->  pwWarAsh  ->  bd2Light(amb, pwWarLights(cam, { t, tBlast }))
//   ->  layer(cam, d, () => pwWarBlast(ctx, t, tBlast))   (same layer transform as pwWarBack; it hides everything
//   by tau = 0.75 s, cut to pwWarDustScene inside it).  pwWarBack draws the bloom and the smoke column BEHIND the
//   skyline itself when it is given o.tBlast; pwWarBlast only draws what is in front.
// World units = screen px at camera zoom 1, world x -400..1500, y -300..2000. Perspective: vanishing point
// PW_WAR.VP, camera 1.5 m above the ground, focal length PW_WAR.F px. Every frame is a pure function of t.
// Static paint lives in private canvases (PW_WAR.cache); nothing is allocated per frame.
// ============================================================================
const PW_WAR = {
    VP: { x: 540, y: 1140 }, F: 760, CAM_H: 1.5, XW: 3.571,     // XW: half street width in metres (facades at +-XW)
    GROUND_FAR: 1180,                                           // where the ground meets the far buildings
    STAND: { y0: 1500, y1: 1750 },                              // where full figures should put their feet
    FIRE: { x: 418, y: 1050 },                                  // the fire behind the far buildings (centre-left)
    BLAST: { x: 452, y: 1010 },                                 // where the distant explosion blooms
    SUN: { x: 655, y: 388 },                                    // the pale sun disc in the smoke
    AMB: '#747b86',                                             // suggested bd2Light ambient
    X0: -400, X1: 1500, Y0: -300, Y1: 2000, cache: {}, curt: [], rag: [], cable: [], glint: [] };
// ---------------------------------------------------------------- small helpers
function pwWarLg(ctx, x0, y0, x1, y1, stops) { const g = ctx.createLinearGradient(x0, y0, x1, y1); for (const s of stops) g.addColorStop(s[0], s[1]); return g; }
function pwWarRg(ctx, x, y, r, stops) { const g = ctx.createRadialGradient(x, y, 0, x, y, r); for (const s of stops) g.addColorStop(s[0], s[1]); return g; }
function pwWarPoly(ctx, pts, close = true) { ctx.beginPath(); for (let i = 0; i < pts.length; i++) { if (i) ctx.lineTo(pts[i][0], pts[i][1]); else ctx.moveTo(pts[i][0], pts[i][1]); } if (close) ctx.closePath(); }
function pwWarM(c1, c2, k, a = 1) { return col(mix(c1, c2, k), a); }
function pwWarSh(c, k, a = 1) { return col(mix(c, '#10151d', k), a); }       // shadows fall to a cold blue-black
function pwWarTi(c, k, a = 1) { return col(mix(c, '#efe6d2', k), a); }       // lights rise to a dusty cream
function pwWarHex(v) { return '#' + v.map(n => clamp(Math.round(n), 0, 255).toString(16).padStart(2, '0')).join(''); }
function pwWarEll(ctx, x, y, rx, ry, c, a) { ctx.save(); ctx.translate(x, y); ctx.scale(1, ry / rx); ctx.fillStyle = pwWarRg(ctx, 0, 0, rx, [[0, col(c, a)], [0.5, col(c, a * 0.6)], [1, col(c, 0)]]); ctx.fillRect(-rx, -rx, rx * 2, rx * 2); ctx.restore(); }
function pwWarWrap(v, n) { return ((v % n) + n) % n; }
// irregular blob (a chunk of rubble, a plaster scar): n points around (x, y)
function pwWarBlob(r, x, y, rx, ry, n = 9, j = 0.35) { const p = []; for (let i = 0; i < n; i++) { const a = i / n * TAU + (r() - 0.5) * 0.4, k = 1 - j + r() * j * 1.6; p.push([x + Math.cos(a) * rx * k, y + Math.sin(a) * ry * k]); } return p; }
// specks: grit, dust, pock marks
function pwWarSpeck(ctx, r, n, x, y, w, h, cols, s0, s1, a) { for (let i = 0; i < n; i++) { ctx.fillStyle = col(cols[Math.floor(r() * cols.length)], a * (0.3 + 0.7 * r())); const s = s0 + r() * (s1 - s0); ctx.fillRect(x + r() * w, y + r() * h, s, s * (0.5 + r() * 0.7)); } }
// ---------------------------------------------------------------- smoke / dust puff sprites (built once per colour set)
// lumpy = 1: a billowing volume lit from the upper left; lumpy = 0: soft haze
function pwWarPuff(seed, lumpy, cl, cm, cd) {
    const key = 'pf' + seed + '_' + lumpy + cl + (cm || '') + (cd || ''); if (PW_WAR.cache[key]) return PW_WAR.cache[key];
    const s = lumpy ? 384 : 256, c = mkCanvas(s, s), x = c.getContext('2d'), r = rngFrom(900 + seed * 31), L = [];
    if (lumpy) {
        // overlapping lobes, each shaded from the lit upper left to the shadowed lower right: drawn smoke, not blur
        for (let i = 0; i < 30; i++) { const a = r() * TAU, d = Math.pow(r(), 0.7) * s * 0.3, rr = s * (i < 5 ? 0.15 + r() * 0.06 : 0.045 + r() * 0.1); L.push([clamp(s / 2 + Math.cos(a) * d * 1.12, rr + 3, s - rr - 3), clamp(s / 2 + Math.sin(a) * d * 0.86, rr + 3, s - rr - 3), rr]); }
        L.sort((p, q) => (p[1] + p[0] * 0.5) - (q[1] + q[0] * 0.5));
        x.fillStyle = pwWarRg(x, s / 2, s * 0.52, s * 0.44, [[0, col(cd, 0.95)], [0.6, col(cd, 0.8)], [0.85, col(cd, 0.35)], [1, col(cd, 0)]]); x.fillRect(0, 0, s, s);
        for (const [px, py, rr] of L) { const g = x.createLinearGradient(px - rr * 0.7, py - rr * 0.75, px + rr * 0.6, py + rr * 0.7); g.addColorStop(0, col(cl)); g.addColorStop(0.45, col(mix(cl, cm, 0.7))); g.addColorStop(1, col(mix(cm, cd, 0.75))); x.fillStyle = g; x.beginPath(); x.arc(px, py, rr, 0, TAU); x.fill();
            x.strokeStyle = col(cd, 0.25); x.lineWidth = s * 0.006; x.beginPath(); x.arc(px, py, rr, 0.2, 2.0); x.stroke(); }
        // soften the outer silhouette a little so stacked puffs knit together
        x.globalCompositeOperation = 'destination-in'; x.fillStyle = pwWarRg(x, s / 2, s / 2, s * 0.5, [[0, 'rgba(0,0,0,1)'], [0.78, 'rgba(0,0,0,1)'], [1, 'rgba(0,0,0,0)']]); x.fillRect(0, 0, s, s); x.globalCompositeOperation = 'source-over';
    } else { for (let i = 0; i < 30; i++) { const a = r() * TAU, d = Math.sqrt(r()) * s * 0.25, rr = s * (0.11 + r() * 0.13), px = clamp(s / 2 + Math.cos(a) * d * 1.18, rr + 2, s - rr - 2), py = clamp(s / 2 + Math.sin(a) * d * 0.82, rr + 2, s - rr - 2); x.fillStyle = pwWarRg(x, px, py, rr, [[0, col(cl, 0.2)], [0.6, col(cl, 0.08)], [1, col(cl, 0)]]); x.fillRect(px - rr, py - rr, rr * 2, rr * 2); } }
    return PW_WAR.cache[key] = c;
}
// one soft lobe of dust: lit from above, shaded underneath, with a soft edge (stamped to build billows)
function pwWarLobe(cl, cm, cd) {
    const key = 'lb' + cl + cm + cd; if (PW_WAR.cache[key]) return PW_WAR.cache[key];
    const s = 192, c = mkCanvas(s, s), x = c.getContext('2d');
    x.fillStyle = pwWarLg(x, s * 0.36, s * 0.04, s * 0.6, s * 0.96, [[0, cl], [0.36, col(mix(cl, cm, 0.55))], [0.64, cm], [1, col(mix(cm, cd, 0.85))]]); x.fillRect(0, 0, s, s);
    x.fillStyle = pwWarRg(x, s * 0.4, s * 0.27, s * 0.4, [[0, col(mix(cl, '#ffffff', 0.28), 0.6)], [1, col(cl, 0)]]); x.fillRect(0, 0, s, s);
    x.fillStyle = pwWarRg(x, s * 0.45, s * 0.28, s * 0.8, [[0, col(cd, 0)], [0.6, col(cd, 0)], [1, col(cd, 0.62)]]); x.fillRect(0, 0, s, s);
    x.globalCompositeOperation = 'destination-in'; x.fillStyle = pwWarRg(x, s / 2, s / 2, s / 2, [[0, 'rgba(0,0,0,1)'], [0.58, 'rgba(0,0,0,1)'], [0.8, 'rgba(0,0,0,0.6)'], [1, 'rgba(0,0,0,0)']]); x.fillRect(0, 0, s, s);
    return PW_WAR.cache[key] = c;
}
// a billow: a cluster of soft lobes, upper ones behind lower ones, so each bright top sits on the shaded underside
// of the one above it. Painted once per (seed, colours); stamp it at any size, larger = softer (nearer the lens)
// big: a 768 px sprite with more, smaller lobes, for billows that fill the frame
function pwWarBillow(seed, cl, cm, cd, big = 0) {
    const key = 'bw' + seed + cl + cm + cd + (big ? 'B' : ''); if (PW_WAR.cache[key]) return PW_WAR.cache[key];
    const s = big ? 768 : 384, nL = big ? 84 : 34, nB = big ? 12 : 7, kr = big ? 0.66 : 1, c = mkCanvas(s, s), x = c.getContext('2d'), r = rngFrom(4100 + seed * 53), lobe = pwWarLobe(cl, cm, cd), L = [];
    x.save(); x.translate(s / 2, s * 0.53); x.scale(1, 0.88); x.fillStyle = pwWarRg(x, 0, 0, s * 0.43, [[0, col(mix(cm, cd, 0.45), 0.96)], [0.6, col(mix(cm, cd, 0.6), 0.9)], [0.86, col(cd, 0.4)], [1, col(cd, 0)]]); x.fillRect(-s, -s, s * 2, s * 2); x.restore();
    for (let i = 0; i < nL; i++) { const core = i < nB, a = r() * TAU, rr = s * kr * (core ? 0.12 + r() * 0.06 : (big ? 0.06 : 0.04) + r() * 0.075), d = core ? Math.pow(r(), 0.7) * s * (big ? 0.24 : 0.17) : (big ? 0.12 + 0.88 * Math.sqrt(r()) : 0.42 + 0.58 * r()) * s * (big ? 0.31 : 0.33);
        L.push([clamp(s / 2 + Math.cos(a) * d * 1.1, rr * 1.3 + 2, s - rr * 1.3 - 2), clamp(s / 2 + Math.sin(a) * d * 0.86, rr * 1.3 + 2, s - rr * 1.3 - 2), rr]); }
    L.sort((p, q) => (p[1] + p[2] * 0.6) - (q[1] + q[2] * 0.6));
    for (const [px, py, rr] of L) x.drawImage(lobe, px - rr * 1.28, py - rr * 1.28, rr * 2.56, rr * 2.56);
    x.globalCompositeOperation = 'source-atop'; x.fillStyle = pwWarLg(x, 0, s * 0.42, 0, s, [[0, col(cd, 0)], [1, col(cd, 0.5)]]); x.fillRect(0, 0, s, s);
    x.globalCompositeOperation = 'destination-in'; x.fillStyle = pwWarRg(x, s / 2, s / 2, s * 0.5, [[0, 'rgba(0,0,0,1)'], [0.72, 'rgba(0,0,0,1)'], [1, 'rgba(0,0,0,0)']]); x.fillRect(0, 0, s, s); x.globalCompositeOperation = 'source-over';
    return PW_WAR.cache[key] = c;
}
// a band of drifting puffs: wraps in x with an edge fade, so nothing pops (o.lumpy 1: drawn circles; 2: soft billows)
function pwWarDrift(ctx, t, o) {
    const n = o.n ?? 7, x0 = o.x0 ?? -700, x1 = o.x1 ?? 1800, sp = o.speed ?? 14, r = rngFrom(o.seed || 1), sc = o.scale ?? 1, a0 = o.a ?? 0.5, W0 = x1 - x0;
    if (a0 <= 0.004) return;
    ctx.save();
    for (let i = 0; i < n; i++) {
        const si = Math.floor(r() * 4), sprite = o.lumpy === 2 ? pwWarBillow(si, o.col, o.colM, o.colD) : pwWarPuff(si, o.lumpy ? 1 : 0, o.col || '#8c8f92', o.colM, o.colD), u = pwWarWrap(r() + t * sp * (0.6 + r() * 0.8) / W0, 1), ph = r() * TAU;
        const w = sc * (520 + r() * 520), h = w * (0.42 + r() * 0.3) * (o.tall ?? 1), x = x0 + u * W0, y = o.y + (r() - 0.5) * o.h + Math.sin(t * 0.21 + ph) * o.h * 0.07;
        const ed = smooth(Math.min(u, 1 - u) / 0.1), a = a0 * ed * (0.72 + 0.28 * Math.sin(t * 0.33 + ph * 2));
        if (a <= 0.004) continue;
        ctx.globalAlpha = clamp(a); ctx.drawImage(sprite, x - w / 2, y - h / 2, w, h);
    }
    ctx.restore();
}
// a rising smoke column (base x, y): puffs are born small at the base, grow, lean with the wind and thin out
function pwWarColumn(ctx, t, o) {
    const n = o.n ?? 9, r = rngFrom(o.seed || 5), H = o.h ?? 600, sp = o.speed ?? 0.05, a0 = o.a ?? 0.8;
    if (a0 <= 0.004) return;
    ctx.save();
    for (let i = 0; i < n; i++) {
        const sprite = pwWarPuff(i % 4, 1, o.cl || '#6a6660', o.cm || '#3c3d42', o.cd || '#1e2128'), u = pwWarWrap(i / n + t * sp + r() * 0.03, 1), ph = r() * TAU;
        const w = (o.w ?? 120) * (0.55 + 2.4 * Math.pow(u, 0.8)) * (0.85 + 0.3 * r()), x = o.x + (o.lean ?? 160) * Math.pow(u, 1.6) + Math.sin(u * 7 + ph + t * 0.3) * w * 0.12, y = o.y - H * Math.pow(u, 0.85);
        const a = a0 * smooth(u / 0.1) * (1 - smooth((u - 0.45) / 0.55));
        if (a <= 0.004) continue;
        ctx.globalAlpha = clamp(a); ctx.drawImage(sprite, x - w / 2, y - w * 0.46, w, w * (0.86 + 0.12 * Math.sin(ph)));
    }
    ctx.restore();
}
// ---------------------------------------------------------------- perspective
// the ground: lateral xm metres from the street axis (left negative), z metres from the camera
function pwWarGp(xm, z) { return [PW_WAR.VP.x + PW_WAR.F * xm / z, PW_WAR.VP.y + PW_WAR.CAM_H * PW_WAR.F / z]; }
function pwWarGs(z) { return PW_WAR.F / z; }                                   // px per metre at depth z
// a facade along the street from screen x = xa (near) to xb (far), Hm metres tall. P(m, h, d): m metres along
// the wall from its near edge, h metres above the ground, d metres pushed back into the building (negative: out)
function pwWarFac(xa, xb, Hm) {
    const V = PW_WAR.VP, f = PW_WAR.F, Xw = PW_WAR.XW, sd = xa < V.x ? -1 : 1, za = f * Xw / Math.abs(xa - V.x), zb = f * Xw / Math.abs(xb - V.x);
    const F = { sd, za, len: zb - za, Hm };
    F.P = (m, h, d = 0) => [V.x + sd * f * (Xw + d) / (za + m), V.y - (h - 1.5) * f / (za + m)];
    F.sc = m => f / (za + m);
    F.poly = (ctx, mh, d = 0) => pwWarPoly(ctx, mh.map(p => F.P(p[0], p[1], d)));
    F.quad = (ctx, m0, m1, h0, h1, d = 0) => pwWarPoly(ctx, [F.P(m0, h1, d), F.P(m1, h1, d), F.P(m1, h0, d), F.P(m0, h0, d)]);
    return F;
}
// a wall facing the camera at depth z: Q(xm, h)
function pwWarFront(z) { const V = PW_WAR.VP, s = PW_WAR.F / z; return { s, z, Q: (xm, h) => [V.x + xm * s, V.y - (h - 1.5) * s] }; }
// ============================================================================ SKY (static, half resolution)
function pwWarSkyC() {
    if (PW_WAR.cache.sky) return PW_WAR.cache.sky;
    const S = 0.5, c = mkCanvas(1150, 900), x = c.getContext('2d'), r = rngFrom(8101), Fi = PW_WAR.FIRE, Su = PW_WAR.SUN;
    x.setTransform(S, 0, 0, S, 600 * S, 450 * S);
    x.fillStyle = pwWarLg(x, 0, -450, 0, 1350, [[0, '#252b35'], [0.3, '#414a57'], [0.52, '#66707b'], [0.7, '#8e8c82'], [0.84, '#b09672'], [1, '#b98454']]); x.fillRect(-600, -450, 2300, 1800);
    // the sun: a pale disc that barely gets through
    x.globalCompositeOperation = 'lighter';
    x.fillStyle = pwWarRg(x, Su.x, Su.y, 620, [[0, 'rgba(236,222,190,0.5)'], [0.25, 'rgba(214,200,170,0.22)'], [0.6, 'rgba(180,170,150,0.08)'], [1, 'rgba(160,150,140,0)']]); x.fillRect(-600, -450, 2300, 1800);
    x.globalCompositeOperation = 'source-over';
    // the fire's breath on the underside of the smoke
    x.fillStyle = pwWarRg(x, Fi.x, 1150, 760, [[0, 'rgba(255,150,70,0.62)'], [0.3, 'rgba(232,122,60,0.3)'], [0.7, 'rgba(180,96,60,0.08)'], [1, 'rgba(160,90,60,0)']]); x.fillRect(-600, 200, 2300, 1200);
    // smoke masses: a heavy dark bank above, torn bands across the sun, warm-bellied rolls near the roofs
    const bank = (n, y0, y1, w0, w1, cl, cm, cd, a, lumpy = 1) => { for (let i = 0; i < n; i++) { const w = w0 + r() * (w1 - w0), h = w * (0.38 + r() * 0.3), px = -600 + r() * 2300, py = y0 + r() * (y1 - y0); x.globalAlpha = a * (0.5 + 0.5 * r()); x.drawImage(pwWarPuff(Math.floor(r() * 4), lumpy, cl, cm, cd), px - w / 2, py - h / 2, w, h); } x.globalAlpha = 1; };
    bank(16, -430, 60, 700, 1300, '#4a505a', '#2c323c', '#1a1f28', 0.8);
    bank(12, 40, 330, 500, 1000, '#737a82', '#4a525d', '#2d343f', 0.5);
    // a thinner place in the smoke where the sun is
    x.globalCompositeOperation = 'lighter'; x.fillStyle = pwWarRg(x, Su.x, Su.y, 330, [[0, 'rgba(206,196,170,0.42)'], [0.4, 'rgba(170,164,150,0.2)'], [1, 'rgba(150,146,140,0)']]); x.fillRect(Su.x - 330, Su.y - 330, 660, 660); x.globalCompositeOperation = 'source-over';
    bank(9, 330, 640, 420, 900, '#a8a696', '#767a7c', '#4c545e', 0.4);
    bank(8, 620, 900, 380, 760, '#c2a27a', '#8b7a68', '#575860', 0.42);
    bank(7, 860, 1100, 300, 640, '#e2a468', '#a8785a', '#6a5a58', 0.4);
    // thin streaks that cut the sun disc
    x.globalAlpha = 1;
    return PW_WAR.cache.sky = c;
}
// ============================================================================ the far town (hazy teeth of ruins behind the closing wall)
function pwWarDistC() {
    if (PW_WAR.cache.dist) return PW_WAR.cache.dist;
    const c = mkCanvas(1500, 640), x = c.getContext('2d'), r = rngFrom(5521);
    x.setTransform(1, 0, 0, 1, 200, -600);                 // world x -200..1300, y 600..1240
    const row = (y0, hMin, hMax, c0, c1, seed, holes) => {
        const rr = rngFrom(seed); let px = -220;
        while (px < 1320) {
            const w = 46 + rr() * 110, h = hMin + rr() * (hMax - hMin), top = y0 - h, kind = rr();
            x.fillStyle = pwWarLg(x, 0, top, 0, y0, [[0, c0], [1, c1]]);
            x.beginPath(); x.moveTo(px, y0 + 40); x.lineTo(px, top + (kind < 0.3 ? h * 0.3 * rr() : 0));
            if (kind < 0.4) { const k = 3 + Math.floor(rr() * 4); for (let i = 1; i <= k; i++) x.lineTo(px + w * i / k, top + (i % 2 ? rr() * h * 0.35 : rr() * h * 0.12)); }       // a broken top
            else if (kind < 0.62) { x.lineTo(px + w * 0.5, top - w * 0.3); x.lineTo(px + w, top); }                                                                             // a gable
            else { x.lineTo(px + w, top); }
            x.lineTo(px + w, y0 + 40); x.closePath(); x.fill();
            if (holes) { x.globalCompositeOperation = 'destination-out'; const cols = Math.max(1, Math.floor(w / 26)), rows = Math.floor(h / 34);
                for (let j = 1; j < rows; j++) for (let i = 0; i < cols; i++) if (rr() < 0.5) { x.fillStyle = `rgba(0,0,0,${0.35 + rr() * 0.5})`; x.fillRect(px + 8 + i * (w - 10) / cols, top + j * 34 - 6, 9, 15); }
                x.globalCompositeOperation = 'source-over'; }
            if (rr() < 0.25) { x.fillStyle = c0; x.fillRect(px + w * 0.3, top - 26 - rr() * 30, 7, 60); }                                                                      // a chimney
            px += w + (rr() < 0.2 ? 20 + rr() * 50 : -4);
        }
    };
    row(1190, 150, 330, '#77726f', '#a57c5c', 11, false);     // furthest: nearly the colour of the smoke
    // one tall broken factory stack and a mast, far away
    x.fillStyle = pwWarLg(x, 0, 700, 0, 1100, [[0, '#6c6a6c'], [1, '#9a7458']]); pwWarPoly(x, [[838, 1180], [846, 742], [852, 730], [858, 748], [864, 736], [868, 1180]]); x.fill();
    x.strokeStyle = 'rgba(120,118,120,0.8)'; x.lineWidth = 2.5; x.beginPath(); x.moveTo(214, 1180); x.lineTo(226, 800); x.moveTo(200, 850); x.lineTo(250, 838); x.moveTo(206, 880); x.lineTo(246, 872); x.stroke();
    row(1196, 90, 250, '#55555c', '#8a644c', 23, true);       // nearer: darker, with burnt-through windows
    return PW_WAR.cache.dist = c;
}
// ============================================================================ the wall that closes the street (z = 28.5 m)
function pwWarFarC() {
    if (PW_WAR.cache.far) return PW_WAR.cache.far;
    const S = 1.5, c = mkCanvas(Math.ceil(900 * S), Math.ceil(520 * S)), x = c.getContext('2d'), r = rngFrom(3307), W0 = pwWarFront(28.5), Q = W0.Q, s = W0.s;
    x.setTransform(S, 0, 0, S, -90 * S, -730 * S);          // world x 90..990, y 730..1250
    const holes = [];
    // a building front: xm0..xm1 metres, floors, base colour, top profile (list of [xm, h])
    const bld = (x0, x1, top, cw, o = {}) => {
        const A = Q(x0, 0), B = Q(x1, 0), pts = [[A[0], A[1] + 30]].concat(top.map(p => Q(p[0], p[1])), [[B[0], B[1] + 30]]);
        x.save(); pwWarPoly(x, pts); x.clip();
        x.fillStyle = pwWarLg(x, A[0], 0, B[0], 0, [[0, pwWarTi(cw, 0.1)], [0.5, col(cw)], [1, pwWarSh(cw, 0.25)]]); x.fillRect(A[0], 700, B[0] - A[0], 560);
        x.fillStyle = pwWarLg(x, 0, 860, 0, 1200, [[0, 'rgba(255,170,96,0.3)'], [0.4, 'rgba(120,120,130,0)'], [1, 'rgba(30,34,44,0.4)']]); x.fillRect(A[0], 700, B[0] - A[0], 560);
        const rr = rngFrom(Math.round(x0 * 31 + 977));
        for (let i = 0; i < 26; i++) { const p = pwWarBlob(rr, A[0] + rr() * (B[0] - A[0]), 880 + rr() * 300, 6 + rr() * 22, 5 + rr() * 16, 7); pwWarPoly(x, p); x.fillStyle = rr() < 0.5 ? pwWarSh(cw, 0.22, 0.4) : pwWarTi(cw, 0.3, 0.3); x.fill(); }
        // soot above the openings is painted with the windows
        const fl = o.fl || 3, n = o.n || 4, fh = o.fh || 3.1, ww = (x1 - x0) / n;
        for (let j = 0; j < fl; j++) for (let i = 0; i < n; i++) {
            const wx = x0 + ww * (i + 0.5), h0 = j * fh + (j ? 1.0 : 0), hh = j ? 1.6 : 2.3, w = j ? 1.15 : (rr() < 0.4 ? 1.9 : 1.2), tl = Q(wx - w / 2, h0 + hh), k = rr();
            // is the top of the wall still there above this window?
            let ht = 0; for (let q = 0; q < top.length - 1; q++) if (wx >= top[q][0] && wx <= top[q + 1][0]) ht = lerp(top[q][1], top[q + 1][1], (wx - top[q][0]) / (top[q + 1][0] - top[q][0]));
            if (h0 + hh > ht - 0.2) continue;
            x.fillStyle = 'rgba(16,18,24,0.5)'; x.beginPath(); x.moveTo(tl[0] - 3, tl[1] + 3); x.quadraticCurveTo(tl[0] + w * s / 2, tl[1] - (16 + rr() * 26), tl[0] + w * s + 3, tl[1] + 3); x.fill();
            x.fillStyle = pwWarTi(cw, 0.25); x.fillRect(tl[0] - 2, tl[1] - 2, w * s + 4, hh * s + 3);
            x.fillStyle = pwWarLg(x, 0, tl[1], 0, tl[1] + hh * s, [[0, '#12161d'], [1, '#262a31']]); x.fillRect(tl[0], tl[1], w * s, hh * s);
            if (o.thru && j >= fl - o.thru && k < 0.75) holes.push([tl[0] + 1, tl[1] + 1, w * s - 2, hh * s - 2]);
            else if (k < 0.2) { x.fillStyle = 'rgba(255,140,60,0.5)'; x.fillRect(tl[0], tl[1] + hh * s * 0.35, w * s, hh * s * 0.65); }           // something still burns inside
            else if (k < 0.55) { x.strokeStyle = pwWarTi(cw, 0.5, 0.8); x.lineWidth = 1.6; x.beginPath(); x.moveTo(tl[0] + w * s / 2, tl[1]); x.lineTo(tl[0] + w * s / 2, tl[1] + hh * s * (0.4 + rr() * 0.6)); x.moveTo(tl[0], tl[1] + hh * s * 0.4); x.lineTo(tl[0] + w * s * (0.3 + rr() * 0.7), tl[1] + hh * s * 0.4); x.stroke(); }
            else if (k < 0.7) { x.fillStyle = 'rgba(150,164,176,0.35)'; pwWarPoly(x, [[tl[0], tl[1] + hh * s], [tl[0], tl[1] + hh * s * 0.3], [tl[0] + w * s * 0.6, tl[1] + hh * s]]); x.fill(); }
            x.fillStyle = pwWarTi(cw, 0.35); x.fillRect(tl[0] - 4, tl[1] + hh * s, w * s + 8, 3);
        }
        // string courses and a cracked plinth
        x.strokeStyle = pwWarSh(cw, 0.35, 0.6); x.lineWidth = 2; for (let j = 1; j <= fl; j++) { const p = Q(x0, j * fh + 0.55); x.beginPath(); x.moveTo(A[0], p[1]); x.lineTo(B[0], p[1]); x.stroke(); }
        x.fillStyle = pwWarSh(cw, 0.3, 0.6); x.fillRect(A[0], Q(0, 0.7)[1], B[0] - A[0], 60);
        for (let i = 0; i < 5; i++) { let px = A[0] + rr() * (B[0] - A[0]), py = 880 + rr() * 200; x.strokeStyle = 'rgba(20,22,28,0.55)'; x.lineWidth = 1.2; x.beginPath(); x.moveTo(px, py); for (let q = 0; q < 6; q++) { px += (rr() - 0.5) * 16; py += 8 + rr() * 16; x.lineTo(px, py); } x.stroke(); }
        x.restore();
        // the lit, ragged top edge (the fire is behind)
        x.strokeStyle = 'rgba(255,186,120,0.75)'; x.lineWidth = 2; x.lineJoin = 'round'; pwWarPoly(x, top.map(p => Q(p[0], p[1])), false); x.stroke();
    };
    // behind the gap: a heap and a ruined gable, already half in the smoke
    x.fillStyle = pwWarLg(x, 0, 960, 0, 1190, [[0, '#7c7a7c'], [1, '#a88462']]); pwWarPoly(x, [Q(1.2, 0), Q(1.6, 4.2), Q(2.2, 3.4), Q(2.6, 5.6), Q(3.3, 6.4), Q(3.6, 3.0), Q(4.6, 2.2), Q(5.2, 0)]); x.fill();
    bld(-12, -5.6, [[-12, 11.2], [-9.4, 11.2], [-9.1, 10.2], [-8.2, 10.6], [-7.8, 8.6], [-6.9, 9.0], [-6.6, 7.2], [-5.9, 7.5], [-5.6, 5.8]], '#7d8288', { fl: 3, n: 5 });
    bld(-5.6, 1.5, [[-5.6, 6.9], [-4.4, 6.9], [-2.1, 6.9], [1.5, 6.9]], '#94897a', { fl: 2, n: 5, fh: 3.2 });
    bld(3.9, 12.5, [[3.9, 9.2], [4.4, 10.4], [5.2, 10.1], [5.6, 12.6], [8.2, 12.6], [8.5, 11.3], [9.4, 11.7], [9.8, 12.6], [12.5, 12.6]], '#6f7781', { fl: 4, n: 6, fh: 3.0, thru: 2 });
    // the low house's broken roof: tiles gone, rafters against the glow
    { const e0 = Q(-5.9, 6.9), e1 = Q(1.8, 6.9), rdg = Q(-2.0, 9.9);
        x.fillStyle = '#5c5550'; pwWarPoly(x, [e0, Q(-4.9, 7.8), Q(-4.3, 7.5), Q(-3.6, 8.6), Q(-3.1, 8.2), Q(-2.6, 9.3), [rdg[0], rdg[1]], Q(-1.7, 9.4), Q(-1.3, 9.5), Q(-0.9, 8.2), Q(-0.1, 8.5), Q(0.3, 7.3), Q(1.0, 7.5), e1]); x.fill();
        x.strokeStyle = 'rgba(40,36,36,0.5)'; x.lineWidth = 1; for (let i = 0; i < 9; i++) { const y = lerp(e0[1], rdg[1], i / 9); x.beginPath(); x.moveTo(e0[0], y); x.lineTo(e1[0], y); x.stroke(); }
        x.globalCompositeOperation = 'destination-out'; for (const [a, b, w, h] of [[-3.9, 7.5, 0.9, 0.8], [-1.2, 7.4, 1.4, 1.2], [0.2, 7.1, 0.7, 0.5], [-2.6, 8.0, 0.8, 0.8]]) { const p = Q(a, b + h); pwWarPoly(x, pwWarBlob(r, p[0] + w * s / 2, p[1] + h * s / 2, w * s / 2, h * s / 2, 7, 0.3)); x.fill(); }
        x.globalCompositeOperation = 'source-over';
        x.strokeStyle = '#2c2624'; x.lineWidth = 2.2; for (let i = 0; i <= 8; i++) { const u = i / 8, bx = lerp(e0[0], e1[0], u), tx = lerp(bx, rdg[0], 0.9), ty = rdg[1] + Math.abs(bx - rdg[0]) * 0.02; if (i === 3 || i === 6) continue; x.beginPath(); x.moveTo(bx, e0[1]); x.lineTo(lerp(bx, tx, 0.55 + r() * 0.45), lerp(e0[1], ty, 0.55 + r() * 0.45)); x.stroke(); }
        x.fillStyle = '#6a625c'; const ch = Q(0.4, 10.6); x.fillRect(ch[0], ch[1], 16, Q(0, 7.4)[1] - ch[1]); x.fillStyle = '#4c4642'; x.fillRect(ch[0] - 2, ch[1], 20, 5);
        x.strokeStyle = 'rgba(255,186,120,0.7)'; x.lineWidth = 1.6; pwWarPoly(x, [e0, Q(-4.9, 7.8), Q(-4.3, 7.5), Q(-3.6, 8.6), Q(-3.1, 8.2), Q(-2.6, 9.3), [rdg[0], rdg[1]]], false); x.stroke(); }
    // roof furniture on the tall block: a water tank on legs, a bent aerial; a bare tree in the little square
    { const p = Q(10.2, 12.6); x.fillStyle = '#525a64'; x.fillRect(p[0], p[1] - 34, 44, 24); x.fillStyle = '#6c7680'; x.fillRect(p[0], p[1] - 34, 44, 5); x.strokeStyle = '#3c424a'; x.lineWidth = 2; x.beginPath(); for (const dx of [3, 22, 41]) { x.moveTo(p[0] + dx, p[1] - 10); x.lineTo(p[0] + dx, p[1]); } x.stroke();
        const a = Q(6.6, 12.6); x.strokeStyle = '#30343a'; x.lineWidth = 1.5; x.beginPath(); x.moveTo(a[0], a[1]); x.lineTo(a[0] + 5, a[1] - 40); x.lineTo(a[0] + 22, a[1] - 58); x.moveTo(a[0] - 8, a[1] - 30); x.lineTo(a[0] + 18, a[1] - 34); x.moveTo(a[0] - 4, a[1] - 22); x.lineTo(a[0] + 14, a[1] - 25); x.stroke(); }
    { const b = Q(2.6, 0), rr = rngFrom(77); x.strokeStyle = '#2a2826'; x.lineCap = 'round';
        const br = (px, py, a, len, w, d) => { const ex = px + Math.cos(a) * len, ey = py + Math.sin(a) * len; x.lineWidth = w; x.beginPath(); x.moveTo(px, py); x.quadraticCurveTo(px + Math.cos(a + 0.3) * len * 0.5, py + Math.sin(a + 0.3) * len * 0.5, ex, ey); x.stroke(); if (d > 0) { br(ex, ey, a - 0.35 - rr() * 0.4, len * 0.7, w * 0.62, d - 1); br(ex, ey, a + 0.3 + rr() * 0.45, len * 0.66, w * 0.6, d - 1); if (rr() < 0.4) br(ex, ey, a + (rr() - 0.5) * 0.3, len * 0.5, w * 0.5, d - 1); } };
        br(b[0], b[1] + 6, -Math.PI / 2 - 0.08, 62, 6.5, 4); }
    // rubble at its foot
    for (let i = 0; i < 60; i++) { const px = 100 + r() * 880, py = 1168 + r() * 26, w = 5 + r() * 22; pwWarPoly(x, pwWarBlob(r, px, py, w, w * 0.5, 6, 0.4)); x.fillStyle = pwWarM('#6f6c68', '#b89a72', r(), 1); x.fill(); }
    // burnt-through windows: you see the fire through the building
    x.globalCompositeOperation = 'destination-out'; x.fillStyle = 'rgba(0,0,0,0.86)'; for (const h of holes) x.fillRect(h[0], h[1], h[2], h[3]); x.globalCompositeOperation = 'source-over';
    return PW_WAR.cache.far = c;
}
// ============================================================================ rubble and the things people left
// a slab of broken concrete / wall (centre x, y; half sizes; rotation), with a lit top edge and rebar at one end
function pwWarSlab(ctx, r, x, y, w, h, rot, c, bars = 2) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot);
    const p = [[-w, -h + (r() - 0.5) * h * 0.5], [-w * 0.4, -h], [w * 0.5, -h + r() * h * 0.3], [w, -h * 0.6], [w * (0.9 + r() * 0.1), h], [w * 0.2, h * (0.8 + r() * 0.2)], [-w * 0.6, h], [-w, h * 0.5]];
    ctx.fillStyle = pwWarSh(c, 0.5); pwWarPoly(ctx, p.map(q => [q[0] + h * 0.15, q[1] + h * 0.5])); ctx.fill();
    ctx.fillStyle = pwWarLg(ctx, 0, -h, 0, h, [[0, pwWarTi(c, 0.22)], [0.5, col(c)], [1, pwWarSh(c, 0.3)]]); pwWarPoly(ctx, p); ctx.fill();
    ctx.strokeStyle = pwWarTi(c, 0.5, 0.8); ctx.lineWidth = Math.max(1, h * 0.12); pwWarPoly(ctx, p.slice(0, 4), false); ctx.stroke();
    ctx.strokeStyle = 'rgba(20,22,28,0.45)'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(-w * 0.3, -h); ctx.lineTo(-w * 0.1, -h * 0.1); ctx.lineTo(-w * 0.4, h); ctx.moveTo(-w * 0.1, -h * 0.1); ctx.lineTo(w * 0.5, h * 0.3); ctx.stroke();
    ctx.lineCap = 'round'; for (let i = 0; i < bars; i++) { const by = -h * 0.6 + i * h * 1.1 / Math.max(1, bars - 1 || 1), L = w * (0.5 + r() * 0.7), b = (r() - 0.5) * L; ctx.strokeStyle = '#3a2c28'; ctx.lineWidth = Math.max(1.3, h * 0.1); ctx.beginPath(); ctx.moveTo(w * 0.9, by); ctx.bezierCurveTo(w + L * 0.4, by, w + L * 0.7, by + b * 0.4, w + L, by + b); ctx.stroke(); ctx.strokeStyle = 'rgba(190,130,90,0.5)'; ctx.lineWidth = 0.8; ctx.stroke(); }
    ctx.restore();
}
function pwWarBrick(ctx, x, y, s, rot, c) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot);
    ctx.fillStyle = pwWarSh(c, 0.45); ctx.fillRect(-s, -s * 0.1, s * 2, s * 0.62); ctx.fillStyle = pwWarTi(c, 0.12); pwWarPoly(ctx, [[-s, -s * 0.1], [-s * 0.78, -s * 0.5], [s * 1.2, -s * 0.5], [s, -s * 0.1]]); ctx.fill();
    ctx.fillStyle = col(c); ctx.fillRect(-s, -s * 0.1, s * 2, s * 0.5); ctx.fillStyle = pwWarSh(c, 0.25); pwWarPoly(ctx, [[s, -s * 0.1], [s * 1.2, -s * 0.5], [s * 1.2, 0], [s, s * 0.4]]); ctx.fill(); ctx.restore();
}
// a heap: centre x, base y, width, height, px per metre
function pwWarRubble(ctx, r, x, y, w, h, o = {}) {
    const n = 16, top = [], cols = o.cols || ['#84858a', '#9a958a', '#74777c', '#a89a80', '#7a5c4e'];
    for (let i = 0; i <= n; i++) { const u = i / n; top.push([x - w / 2 + w * u, y - h * Math.pow(Math.sin(Math.PI * u), 0.75) * (0.7 + 0.42 * r()) * (o.skew ? lerp(1 - o.skew, 1 + o.skew, u) : 1)]); }
    pwWarEll(ctx, x, y + h * 0.04, w * 0.62, Math.max(8, h * 0.2), '#14171c', 0.5);
    ctx.fillStyle = pwWarLg(ctx, 0, y - h, 0, y, [[0, '#8f8a80'], [0.55, '#6d6e72'], [1, '#4b4f57']]); pwWarPoly(ctx, [[x - w / 2, y + 4]].concat(top, [[x + w / 2, y + 4]])); ctx.fill();
    ctx.save(); pwWarPoly(ctx, [[x - w / 2 - 40, y + 30], [x - w / 2 - 40, y - h * 2]].concat([[x + w / 2 + 40, y - h * 2], [x + w / 2 + 40, y + 30]])); ctx.clip();
    const surf = px => { const u = clamp((px - (x - w / 2)) / w) * n, i = Math.min(n - 1, Math.floor(u)); return lerp(top[i][1], top[i + 1][1], u - i); };
    // beams and a twisted pipe sticking out
    for (let i = 0; i < (o.beams ?? 3); i++) { const bx = x + (r() - 0.5) * w * 0.7, by = surf(bx) + h * 0.2, a = -0.3 - r() * 1.0 * (r() < 0.5 ? 1 : 2.4), L = h * (0.5 + r() * 0.7), th = Math.max(3, h * 0.05); ctx.save(); ctx.translate(bx, by); ctx.rotate(a); ctx.fillStyle = '#3d342e'; ctx.fillRect(0, -th / 2, L, th); ctx.fillStyle = 'rgba(214,190,150,0.4)'; ctx.fillRect(0, -th / 2, L, th * 0.3); ctx.restore(); }
    const m = Math.round((o.dens ?? 1) * w * h / 1500) + 8;
    for (let i = 0; i < m; i++) {
        const px = x + (r() - 0.5) * w * 0.94, sy = surf(px), py = lerp(sy + 4, y, Math.pow(r(), 0.8)), k = (py - sy) / Math.max(1, y - sy), s = (0.035 + r() * 0.07) * h * (0.6 + k * 0.7) + 3, c = cols[Math.floor(r() * cols.length)], kind = r();
        if (kind < 0.24) pwWarBrick(ctx, px, py, s * 0.55, (r() - 0.5) * 1.4, r() < 0.7 ? '#775a50' : '#86705f');
        else if (kind < 0.42) pwWarSlab(ctx, r, px, py, s * 2.1, s * 0.6, (r() - 0.5) * 1.1, c, r() < 0.6 ? 2 : 0);
        else { const p = pwWarBlob(r, px, py, s * 1.2, s * 0.8, 7, 0.4); ctx.fillStyle = pwWarSh(c, 0.45); pwWarPoly(ctx, p.map(q => [q[0] + s * 0.14, q[1] + s * 0.34])); ctx.fill(); ctx.fillStyle = pwWarLg(ctx, 0, py - s, 0, py + s, [[0, pwWarTi(c, 0.2)], [1, pwWarSh(c, 0.2)]]); pwWarPoly(ctx, p); ctx.fill(); ctx.strokeStyle = pwWarTi(c, 0.5, 0.6); ctx.lineWidth = 1.2; pwWarPoly(ctx, p.slice(5).concat(p.slice(0, 3)), false); ctx.stroke(); }
    }
    ctx.restore();
    // dust settled on top, and a pale skirt where the heap meets the ground
    ctx.strokeStyle = 'rgba(214,198,166,0.35)'; ctx.lineWidth = Math.max(2, h * 0.03); ctx.lineJoin = 'round'; pwWarPoly(ctx, top, false); ctx.stroke();
    for (let i = 0; i < Math.round(w * 0.4); i++) { const px = x + (r() - 0.5) * w * 1.24, py = y - 4 + r() * (14 + h * 0.08), s = 1.5 + r() * (1 + h * 0.03); ctx.fillStyle = col(['#8c8a84', '#b0a48c', '#5d5f66', '#775a50'][Math.floor(r() * 4)], 0.9); pwWarPoly(ctx, pwWarBlob(r, px, py, s, s * 0.6, 5, 0.4)); ctx.fill(); }
}
// ---- belongings: drawn in centimetres, origin = where the thing touches the ground, light from the upper left
function pwWarProp(ctx, xm, z, fn, o = {}) { const p = pwWarGp(xm, z), s = pwWarGs(z) / 100 * (o.s || 1); ctx.save(); ctx.translate(p[0], p[1]); ctx.scale(s * (o.flip ? -1 : 1), s); if (o.rot) ctx.rotate(o.rot); if (o.sh !== false) pwWarEll(ctx, o.shx ?? 2, 1, o.shw ?? 30, (o.shw ?? 30) * 0.26, '#101318', 0.55); fn(ctx); ctx.restore(); }
function pwWarShoe(ctx) {                                        // a child's strap shoe, 17 cm
    ctx.lineJoin = 'round';
    ctx.fillStyle = '#d6cebc'; ctx.beginPath(); ctx.moveTo(-9, 0); ctx.lineTo(9.4, 0); ctx.quadraticCurveTo(10.6, -1.4, 9.6, -2.6); ctx.lineTo(-9.2, -2.4); ctx.quadraticCurveTo(-10, -1, -9, 0); ctx.fill();
    ctx.fillStyle = pwWarLg(ctx, 0, -11, 0, -2, [[0, '#d2aa52'], [1, '#9a7636']]); ctx.beginPath(); ctx.moveTo(-9.2, -2.4); ctx.bezierCurveTo(-10.6, -6, -10, -10, -8, -11); ctx.quadraticCurveTo(-5.4, -11.2, -4.6, -8); ctx.quadraticCurveTo(-1.8, -5.6, 2.4, -6.6); ctx.bezierCurveTo(6.4, -7, 10.4, -6, 9.6, -2.6); ctx.closePath(); ctx.fill(); ctx.strokeStyle = '#5c4420'; ctx.lineWidth = 0.6; ctx.stroke();
    ctx.fillStyle = '#3a2a1c'; ctx.beginPath(); ctx.ellipse(-6.4, -10.4, 2.3, 1.0, -0.1, 0, TAU); ctx.fill();
    ctx.fillStyle = '#e0bc66'; pwWarPoly(ctx, [[-5.4, -9.6], [-3.8, -10.4], [0.4, -6.4], [-1.4, -5.8]]); ctx.fill(); ctx.strokeStyle = '#5c4420'; ctx.stroke(); ctx.fillStyle = '#f2e6c4'; ellipse(ctx, -0.6, -6.5, 0.8, 0.8); ctx.fill();
    ctx.strokeStyle = 'rgba(92,68,32,0.7)'; ctx.lineWidth = 0.5; ctx.beginPath(); ctx.moveTo(4.6, -6.6); ctx.quadraticCurveTo(5.6, -4.6, 4.8, -2.6); ctx.stroke();
    ctx.fillStyle = 'rgba(216,204,178,0.5)'; ctx.beginPath(); ctx.ellipse(5.6, -5.4, 3.4, 1.0, 0.12, 0, TAU); ctx.fill();
}
function pwWarSuitcase(ctx) {                                    // open, 72 cm wide, its lid leaning back
    const sh = '#4c5f72', li = '#b9ab8e';
    // lid (inside faces us): lining with a faint check, an elastic pocket
    ctx.fillStyle = pwWarSh(sh, 0.35); pwWarPoly(ctx, [[-38, -19], [36, -22], [41, -66], [-33, -62]]); ctx.fill();
    ctx.fillStyle = pwWarLg(ctx, 0, -64, 0, -20, [[0, pwWarTi(li, 0.15)], [1, pwWarSh(li, 0.25)]]); pwWarPoly(ctx, [[-34.5, -22], [33.5, -25], [37.6, -62.4], [-30.4, -59]]); ctx.fill();
    ctx.strokeStyle = 'rgba(110,96,72,0.4)'; ctx.lineWidth = 0.5; for (let i = 1; i < 9; i++) { const u = i / 9; ctx.beginPath(); ctx.moveTo(lerp(-34.5, 33.5, u), lerp(-22, -25, u)); ctx.lineTo(lerp(-30.4, 37.6, u), lerp(-59, -62.4, u)); ctx.stroke(); }
    for (let i = 1; i < 5; i++) { const u = i / 5; ctx.beginPath(); ctx.moveTo(lerp(-34.5, -30.4, u), lerp(-22, -59, u)); ctx.lineTo(lerp(33.5, 37.6, u), lerp(-25, -62.4, u)); ctx.stroke(); }
    ctx.fillStyle = pwWarSh(li, 0.3, 0.8); pwWarPoly(ctx, [[-33.6, -30], [34.4, -33], [33.5, -25], [-34.5, -22]]); ctx.fill();
    // the shell: inside (top face), then the front
    ctx.fillStyle = pwWarSh(li, 0.5); pwWarPoly(ctx, [[-38, -19], [36, -22], [40, -12], [-36, -8]]); ctx.fill();
    // clothes: a pale shirt, a knitted ochre jumper, a striped sleeve over the edge, a sock on the ground
    ctx.fillStyle = '#c9ced2'; ctx.beginPath(); ctx.moveTo(-30, -10); ctx.bezierCurveTo(-28, -26, -8, -29, 4, -22); ctx.bezierCurveTo(8, -16, 2, -10, -4, -9); ctx.closePath(); ctx.fill(); ctx.strokeStyle = 'rgba(90,100,112,0.6)'; ctx.lineWidth = 0.6; ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-22, -22); ctx.quadraticCurveTo(-14, -18, -10, -10); ctx.moveTo(-10, -25); ctx.quadraticCurveTo(-6, -20, -2, -12); ctx.stroke();
    ctx.fillStyle = '#b08a44'; ctx.beginPath(); ctx.moveTo(0, -11); ctx.bezierCurveTo(4, -30, 26, -30, 34, -18); ctx.bezierCurveTo(36, -14, 30, -12, 22, -11); ctx.closePath(); ctx.fill(); ctx.strokeStyle = 'rgba(90,64,24,0.6)'; for (let i = 0; i < 7; i++) { ctx.beginPath(); ctx.moveTo(5 + i * 4, -13 - 9 * Math.sin(i * 0.5 + 0.4)); ctx.lineTo(6 + i * 4, -24 + i * 0.6); ctx.stroke(); }
    ctx.fillStyle = sh; pwWarPoly(ctx, [[-36, -8], [40, -12], [40, 0], [-36, 0]]); ctx.fill();
    ctx.fillStyle = pwWarLg(ctx, 0, -12, 0, 0, [[0, pwWarTi(sh, 0.16)], [1, pwWarSh(sh, 0.35)]]); pwWarPoly(ctx, [[-36, -8], [40, -12], [40, 0], [-36, 0]]); ctx.fill();
    ctx.fillStyle = '#2c3640'; for (const px of [-36, 36]) ctx.fillRect(px, px < 0 ? -8.4 : -12, 4, 12); ctx.fillStyle = '#b8a070'; ctx.fillRect(-14, -8.6, 4, 3.4); ctx.fillRect(14, -10, 4, 3.4);
    ctx.strokeStyle = '#2c3640'; ctx.lineWidth = 1.6; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(-6, -4.4); ctx.quadraticCurveTo(2, 1.4, 10, -5.2); ctx.stroke();
    // the striped sleeve hanging out
    const sl = [[14, -13], [26, -15], [33, 2], [36, 9], [26, 12], [20, 3]]; ctx.fillStyle = '#d8d2c4'; pwWarPoly(ctx, sl); ctx.fill(); ctx.save(); pwWarPoly(ctx, sl); ctx.clip(); ctx.strokeStyle = '#5f7488'; ctx.lineWidth = 1.6; for (let i = 0; i < 9; i++) { ctx.beginPath(); ctx.moveTo(8, -12 + i * 3.4); ctx.lineTo(40, -16 + i * 3.4); ctx.stroke(); } ctx.restore(); ctx.strokeStyle = 'rgba(70,80,92,0.7)'; ctx.lineWidth = 0.5; pwWarPoly(ctx, sl); ctx.stroke();
    ctx.fillStyle = '#9aa2aa'; ctx.beginPath(); ctx.moveTo(-58, -1); ctx.quadraticCurveTo(-54, -7, -46, -5); ctx.lineTo(-44, -9); ctx.lineTo(-40, -8); ctx.lineTo(-43, 0); ctx.closePath(); ctx.fill();
    ctx.fillStyle = 'rgba(214,200,170,0.3)'; pwWarPoly(ctx, [[-36, -8], [40, -12], [40, -10.4], [-36, -6.4]]); ctx.fill();
}
function pwWarTeddy(ctx) {                                       // a small bear on its back, 34 cm
    const c = '#a48556', d = '#6c5434';
    const part = (x, y, rx, ry, rot = 0, cc = c) => { ctx.fillStyle = pwWarRg(ctx, x - rx * 0.3, y - ry * 0.5, Math.max(rx, ry) * 1.5, [[0, pwWarTi(cc, 0.22)], [0.6, col(cc)], [1, pwWarSh(cc, 0.42)]]); ctx.beginPath(); ctx.ellipse(x, y, rx, ry, rot, 0, TAU); ctx.fill(); ctx.strokeStyle = col(d, 0.7); ctx.lineWidth = 0.5; ctx.stroke(); };
    part(15, -4, 7, 3.4, 0.25); part(13, -9.6, 6.6, 3.2, -0.5);                 // legs
    part(-4, -12, 5.6, 2.8, -0.9);                                              // far arm, up
    part(2, -6.4, 11, 6.6, 0.04);                                               // body
    ctx.fillStyle = pwWarTi(c, 0.32, 0.6); ctx.beginPath(); ctx.ellipse(3, -6.8, 6, 3.6, 0.04, 0, TAU); ctx.fill();
    part(-18, -11.6, 2.8, 2.8, 0, d); part(-9.6, -15.6, 2.8, 2.8);              // ears
    part(-13, -8, 7.6, 7.2);                                                    // head
    part(-15.4, -6.4, 3.3, 2.7, 0.2, '#cdb78c');
    ctx.fillStyle = '#1c1612'; ellipse(ctx, -16.6, -7, 1, 0.8); ctx.fill(); ellipse(ctx, -12.6, -10.6, 0.9, 0.9); ctx.fill(); ellipse(ctx, -9.6, -7.2, 0.9, 0.9); ctx.fill();
    ctx.strokeStyle = '#1c1612'; ctx.lineWidth = 0.4; ctx.beginPath(); ctx.moveTo(-16.6, -6.2); ctx.lineTo(-15.4, -4.4); ctx.stroke();
    part(1, -1.6, 6.4, 2.6, -0.15);                                             // near arm
    ctx.strokeStyle = '#3c4c5c'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(-8, -13.4); ctx.quadraticCurveTo(-5.4, -7, -7.6, -1.4); ctx.stroke();           // a ribbon
    ctx.fillStyle = 'rgba(216,204,178,0.42)'; ctx.beginPath(); ctx.ellipse(3, -11.4, 8, 1.4, 0.03, 0, TAU); ctx.fill();
}
function pwWarChair(ctx) {                                       // a wooden kitchen chair on its side, ~90 cm
    const c = '#7c634a'; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    const bar = (x0, y0, x1, y1, w, k = 0) => { ctx.strokeStyle = pwWarSh(c, 0.3 + k); ctx.lineWidth = w; ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1); ctx.stroke(); ctx.strokeStyle = pwWarTi(c, 0.26 - k, 0.8); ctx.lineWidth = w * 0.34; ctx.beginPath(); ctx.moveTo(x0, y0 - w * 0.26); ctx.lineTo(x1, y1 - w * 0.26); ctx.stroke(); };
    bar(-8, -40, 34, -46, 3.6, 0.2); bar(-12, -6, 30, -12, 3.6, 0.2); bar(22, -44, 24, -11, 2, 0.2);       // far legs + stretcher
    ctx.fillStyle = pwWarLg(ctx, -22, 0, 4, 0, [[0, pwWarTi(c, 0.18)], [1, pwWarSh(c, 0.3)]]); pwWarPoly(ctx, [[-20, -46], [-2, -50], [0, -8], [-18, -2]]); ctx.fill(); ctx.strokeStyle = pwWarSh(c, 0.55); ctx.lineWidth = 0.8; ctx.stroke();   // the seat, on edge
    ctx.fillStyle = pwWarSh(c, 0.45); pwWarPoly(ctx, [[-2, -50], [2, -49], [4, -7], [0, -8]]); ctx.fill();
    bar(0, -48, 44, -52, 3.8); bar(-2, -5, 42, -3, 3.8); bar(30, -51, 31, -4, 2.2);                        // near legs + stretcher
    bar(-20, -46, -62, -40, 3.8); bar(-18, -3, -60, -8, 3.8);                                              // the back posts lie along the ground
    for (const u of [0.45, 0.78]) bar(lerp(-20, -62, u), lerp(-46, -40, u), lerp(-18, -60, u), lerp(-3, -8, u) - 2, 4.6, -0.05);
    bar(-62, -41, -60, -7, 4.4);
}
function pwWarWheel(ctx) {                                       // a bicycle wheel with part of its fork, leaning, 66 cm
    ctx.save(); ctx.translate(0, -31); ctx.rotate(-0.1); ctx.scale(0.78, 1);
    ctx.strokeStyle = '#1c1e22'; ctx.lineWidth = 4.6; ctx.beginPath(); ctx.ellipse(0, 0, 31, 31, 0, 0.5, TAU - 0.1); ctx.stroke();
    ctx.strokeStyle = '#9aa2aa'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.ellipse(0, 0, 27.6, 27.6, 0, 0, TAU); ctx.stroke();
    ctx.strokeStyle = 'rgba(176,184,192,0.75)'; ctx.lineWidth = 0.45; for (let i = 0; i < 18; i++) { const a = i / 18 * TAU; ctx.beginPath(); ctx.moveTo(Math.cos(a + 0.5) * 3, Math.sin(a + 0.5) * 3); ctx.lineTo(Math.cos(a) * 27.4, Math.sin(a) * 27.4); ctx.stroke(); }
    ctx.fillStyle = '#5a626a'; ellipse(ctx, 0, 0, 3.4, 3.4); ctx.fill();
    ctx.strokeStyle = '#1c1e22'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(29, 12); ctx.quadraticCurveTo(40, 22, 30, 30); ctx.stroke();      // the tyre has come off the rim
    ctx.strokeStyle = '#5c6e80'; ctx.lineWidth = 3; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(-12, -44); ctx.lineTo(-30, -50); ctx.stroke(); ctx.strokeStyle = '#2a2e34'; ctx.beginPath(); ctx.moveTo(-34, -54); ctx.lineTo(-24, -47); ctx.stroke();
    ctx.restore();
}
function pwWarKettle(ctx) {                                      // a dented enamel kettle tipped on its side, lid beside it
    const c = '#7f98a6'; ctx.save(); ctx.translate(2, -11); ctx.rotate(1.15); ctx.lineJoin = 'round'; ctx.lineCap = 'round';
    ctx.strokeStyle = '#2c3238'; ctx.lineWidth = 1.8; ctx.beginPath(); ctx.moveTo(-8, -9); ctx.bezierCurveTo(-9, -22, 9, -22, 8, -9); ctx.stroke();                          // the handle
    ctx.fillStyle = pwWarSh(c, 0.25); ctx.beginPath(); ctx.moveTo(9, -2); ctx.quadraticCurveTo(17, -4, 19, -12); ctx.lineTo(22, -11); ctx.quadraticCurveTo(20, 2, 10, 5); ctx.closePath(); ctx.fill();   // the spout
    ctx.fillStyle = pwWarLg(ctx, -12, 0, 12, 0, [[0, pwWarTi(c, 0.35)], [0.4, col(c)], [1, pwWarSh(c, 0.5)]]); ctx.beginPath(); ctx.moveTo(-8, -9); ctx.quadraticCurveTo(-13, -4, -12, 9); ctx.lineTo(12, 9); ctx.quadraticCurveTo(13, -4, 8, -9); ctx.closePath(); ctx.fill(); ctx.strokeStyle = pwWarSh(c, 0.6); ctx.lineWidth = 0.5; ctx.stroke();
    ctx.fillStyle = pwWarSh(c, 0.55); ctx.fillRect(-12, 7.6, 24, 1.8); ctx.fillStyle = '#20252a'; ctx.beginPath(); ctx.ellipse(0, -9, 8, 1.6, 0, 0, TAU); ctx.fill();
    ctx.fillStyle = '#1e2226'; for (const [x, y, s] of [[-6, 2, 1.5], [4, -3, 1.0], [7, 5, 1.2]]) { ctx.beginPath(); ctx.ellipse(x, y, s, s * 0.7, 0.5, 0, TAU); ctx.fill(); }
    ctx.fillStyle = 'rgba(255,255,255,0.3)'; ctx.fillRect(-8, -5, 1.6, 11);
    ctx.restore();
    ctx.fillStyle = pwWarTi(c, 0.1); ctx.beginPath(); ctx.ellipse(-25, -2.2, 6.6, 2.3, 0, 0, TAU); ctx.fill(); ctx.strokeStyle = pwWarSh(c, 0.5); ctx.lineWidth = 0.5; ctx.stroke(); ctx.fillStyle = '#2c3238'; ellipse(ctx, -25, -4, 1.6, 1.3); ctx.fill();
}
function pwWarPack(ctx) {                                        // a child's school bag
    const c = '#55708a';
    ctx.fillStyle = pwWarLg(ctx, -16, -30, 14, 0, [[0, pwWarTi(c, 0.2)], [1, pwWarSh(c, 0.4)]]); ctx.beginPath(); ctx.moveTo(-15, 0); ctx.quadraticCurveTo(-19, -18, -13, -27); ctx.quadraticCurveTo(0, -34, 13, -27); ctx.quadraticCurveTo(19, -16, 15, 0); ctx.closePath(); ctx.fill(); ctx.strokeStyle = pwWarSh(c, 0.6); ctx.lineWidth = 0.7; ctx.stroke();
    ctx.fillStyle = '#b89548'; ctx.beginPath(); ctx.moveTo(-10, -1.4); ctx.quadraticCurveTo(-12, -13, 0, -14); ctx.quadraticCurveTo(12, -13, 10, -1.4); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.strokeStyle = '#d8d0bc'; ctx.lineWidth = 0.8; ctx.setLineDash([1.6, 1.4]); ctx.beginPath(); ctx.moveTo(-13, -22); ctx.quadraticCurveTo(0, -27, 13, -22); ctx.stroke(); ctx.setLineDash([]);
    ctx.strokeStyle = pwWarSh(c, 0.3); ctx.lineWidth = 2.6; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(-8, -30); ctx.bezierCurveTo(-30, -36, -34, -8, -22, -1); ctx.stroke(); ctx.beginPath(); ctx.moveTo(-3, -32); ctx.quadraticCurveTo(0, -38, 3, -32); ctx.stroke();
    ctx.fillStyle = 'rgba(216,204,178,0.4)'; ctx.beginPath(); ctx.ellipse(0, -29, 10, 1.6, 0, 0, TAU); ctx.fill();
}
function pwWarPot(ctx) {                                         // a broken flower pot, soil, a wilted plant
    const c = '#8c6450';
    ctx.fillStyle = '#2e2622'; ctx.beginPath(); ctx.ellipse(10, -1.4, 17, 3.6, 0, 0, TAU); ctx.fill();
    ctx.fillStyle = pwWarLg(ctx, -12, 0, 8, 0, [[0, pwWarTi(c, 0.2)], [1, pwWarSh(c, 0.4)]]); pwWarPoly(ctx, [[-12, 0], [-14, -16], [-8, -19], [-4, -13], [2, -18], [8, -14], [6, 0]]); ctx.fill();
    ctx.fillStyle = pwWarSh(c, 0.2); pwWarPoly(ctx, [[14, 0], [18, -8], [26, -5], [24, 0]]); ctx.fill();
    ctx.strokeStyle = '#56603e'; ctx.lineWidth = 1.2; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(6, -3); ctx.bezierCurveTo(16, -16, 28, -14, 36, -4); ctx.moveTo(18, -11); ctx.quadraticCurveTo(22, -20, 30, -18); ctx.stroke();
    ctx.fillStyle = '#6b7448'; for (const [x, y, a] of [[36, -4, 0.8], [30, -18, 0.1], [24, -13, -0.6]]) { ctx.beginPath(); ctx.ellipse(x, y, 4.4, 1.7, a, 0, TAU); ctx.fill(); }
}
function pwWarBooks(ctx) { const B = [[-12, 0, 20, 4, '#5a6c7c', -0.05], [-8, -4.4, 18, 3.4, '#8f7a52', 0.1], [10, -1, 16, 3.6, '#7a5a52', 0.5]];
    for (const [x, y, w, h, c, a] of B) { ctx.save(); ctx.translate(x, y); ctx.rotate(a); ctx.fillStyle = pwWarTi(c, 0.15); pwWarPoly(ctx, [[0, -h], [3, -h - 3.4], [w + 3, -h - 3.4], [w, -h]]); ctx.fill(); ctx.fillStyle = col(c); ctx.fillRect(0, -h, w, h); ctx.fillStyle = '#d8d0bc'; ctx.fillRect(w - 0.5, -h + 0.6, 0.9, h - 1.2); pwWarPoly(ctx, [[w, -h], [w + 3, -h - 3.4], [w + 3, -3.4], [w, 0]]); ctx.fill(); ctx.restore(); } }
// a sheet of paper lying on the ground (screen px): faint ruled lines, never writing
function pwWarPaper(ctx, x, y, s, rot, k = 0.34, c = '#d6d0c0') {
    ctx.save(); ctx.translate(x, y); ctx.scale(1, k); ctx.rotate(rot);
    ctx.fillStyle = 'rgba(16,18,24,0.4)'; ctx.fillRect(-s * 0.7 + 2, -s + 5, s * 1.4, s * 2);
    ctx.fillStyle = c; pwWarPoly(ctx, [[-s * 0.7, -s], [s * 0.7, -s], [s * 0.7, s * 0.8], [s * 0.4, s], [-s * 0.7, s]]); ctx.fill();
    ctx.fillStyle = pwWarSh(c, 0.25); pwWarPoly(ctx, [[s * 0.7, s * 0.8], [s * 0.4, s], [s * 0.42, s * 0.76]]); ctx.fill();
    ctx.strokeStyle = 'rgba(90,100,116,0.35)'; ctx.lineWidth = Math.max(0.6, s * 0.05); for (let i = 0; i < 6; i++) { ctx.beginPath(); ctx.moveTo(-s * 0.5, -s * 0.7 + i * s * 0.24); ctx.lineTo(s * (0.1 + 0.4 * hash(i * 3.3 + x)), -s * 0.7 + i * s * 0.24); ctx.stroke(); }
    ctx.restore();
}
// a rectangle lying on the ground (a door, a shutter, a picture): centre (xm, z), size metres, yaw
function pwWarFlat(xm, z, w, l, yaw) { const c = Math.cos(yaw), s = Math.sin(yaw), q = (a, b) => pwWarGp(xm + a * c - b * s, z + a * s + b * c); return (u, v) => q((u - 0.5) * w, (v - 0.5) * l); }
// ============================================================================ GROUND (static)
function pwWarGroundC() {
    if (PW_WAR.cache.ground) return PW_WAR.cache.ground;
    const c = mkCanvas(1900, 860), x = c.getContext('2d'), r = rngFrom(6113), V = PW_WAR.VP, G = pwWarGp;
    x.setTransform(1, 0, 0, 1, 400, -1150);                 // world x -400..1500, y 1150..2010
    const gq = (a, b, z0, z1) => pwWarPoly(x, [G(a, z1), G(b, z1), G(b, z0), G(a, z0)]);
    x.fillStyle = pwWarLg(x, 0, 1150, 0, 2000, [[0, '#b48a5c'], [0.05, '#a48a68'], [0.16, '#8a8274'], [0.42, '#6f7279'], [1, '#535a66']]); x.fillRect(-400, 1150, 1900, 860);
    // the roadway: darker, with a crown; pavements either side with a kerb
    x.fillStyle = pwWarLg(x, 0, 1180, 0, 2000, [[0, 'rgba(70,70,76,0.1)'], [0.3, 'rgba(58,62,70,0.42)'], [1, 'rgba(46,52,62,0.55)']]); gq(-2.5, 2.5, 1.3, 30); x.fill();
    // long streaks toward the vanishing point (wear, dust drifts)
    for (let i = 0; i < 90; i++) { const xm = (r() - 0.5) * 7, z0 = 1.3 + r() * 10, z1 = z0 + 1 + r() * 9, a = G(xm, z0), b = G(xm + (r() - 0.5) * 0.2, z1); x.strokeStyle = r() < 0.5 ? `rgba(196,182,152,${0.05 + r() * 0.1})` : `rgba(30,34,42,${0.05 + r() * 0.12})`; x.lineWidth = 1 + (a[1] - V.y) / 860 * (2 + r() * 12); x.beginPath(); x.moveTo(a[0], a[1]); x.lineTo(b[0], b[1]); x.stroke(); }
    // asphalt patches
    for (let i = 0; i < 14; i++) { const xm = (r() - 0.5) * 4.6, z = 1.6 + r() * 14, w = 0.4 + r() * 0.9, l = 0.5 + r() * 2.2, q = pwWarFlat(xm, z, w, l, (r() - 0.5) * 0.3); x.fillStyle = r() < 0.5 ? 'rgba(40,44,52,0.28)' : 'rgba(150,146,136,0.16)'; pwWarPoly(x, [q(0, 0), q(1, 0.06), q(0.94, 1), q(0.05, 0.92)]); x.fill(); }
    // pavements
    for (const sd of [-1, 1]) {
        x.fillStyle = pwWarLg(x, 0, 1180, 0, 2000, [[0, 'rgba(176,150,112,0.5)'], [0.25, 'rgba(142,138,128,0.6)'], [1, 'rgba(112,116,124,0.7)']]); gq(sd * 2.62, sd * 3.7, 1.3, 30); x.fill();
        x.strokeStyle = 'rgba(40,44,52,0.42)'; for (let z = 1.5; z < 26; z += 0.9) { if (r() < 0.12) continue; const a = G(sd * 2.62, z), b = G(sd * 3.7, z); x.lineWidth = Math.max(0.7, (a[1] - V.y) / 300); x.beginPath(); x.moveTo(a[0], a[1]); x.lineTo(b[0], b[1]); x.stroke(); }
        { const a = G(sd * 3.15, 1.3), b = G(sd * 3.15, 26); x.lineWidth = 1.4; x.beginPath(); x.moveTo(a[0], a[1]); x.lineTo(b[0], b[1]); x.stroke(); }
        // the kerb: a lit top and a dark face, broken in places
        for (let z = 1.3; z < 28; z *= 1.32) { if (r() < 0.1) continue; const z1 = z * 1.31, dy = 0.14, A = G(sd * 2.5, z), B = G(sd * 2.5, z1), A2 = G(sd * 2.62, z), B2 = G(sd * 2.62, z1), s0 = pwWarGs(z) * dy, s1 = pwWarGs(z1) * dy;
            x.fillStyle = '#3e434b'; pwWarPoly(x, [A, B, [B[0], B[1] - s1], [A[0], A[1] - s0]]); x.fill();
            x.fillStyle = pwWarM('#a29c8e', '#c0a078', clamp(z / 26)); pwWarPoly(x, [[A[0], A[1] - s0], [B[0], B[1] - s1], [B2[0], B2[1] - s1], [A2[0], A2[1] - s0]]); x.fill(); }
        // dust drifted against the kerb
        for (let i = 0; i < 16; i++) { const z = 1.4 + r() * 16, p = G(sd * (2.2 + r() * 0.3), z), s = pwWarGs(z); pwWarEll(x, p[0], p[1], s * (0.5 + r() * 0.9), s * 0.09, '#b8a888', 0.4); }
    }
    // pale dust lying in sheets and tongues, and the small stones that came down with it
    for (let i = 0; i < 30; i++) { const z = 1.5 + r() * 14, xm = (r() - 0.5) * 6.4, p = G(xm, z), s = pwWarGs(z); x.save(); x.translate(p[0], p[1]); x.rotate((r() - 0.5) * 0.12); pwWarEll(x, 0, 0, s * (0.5 + r() * 1.4), s * (0.06 + r() * 0.1), r() < 0.7 ? '#b9aa8c' : '#8f8a80', 0.3 + r() * 0.3); x.restore(); }
    for (let i = 0; i < 150; i++) { const z = 1.5 + r() * 15, xm = (r() - 0.5) * 7, p = G(xm, z), s = pwWarGs(z) * (0.02 + r() * r() * 0.09), c2 = ['#8f8a80', '#74777c', '#a89a80', '#6a6258', '#775a50'][Math.floor(r() * 5)], b = pwWarBlob(r, p[0], p[1] - s * 0.3, s, s * 0.55, 6, 0.4); pwWarEll(x, p[0] + s * 0.4, p[1] + s * 0.1, s * 1.5, s * 0.4, '#101318', 0.5); x.fillStyle = pwWarLg(x, 0, p[1] - s, 0, p[1] + s * 0.3, [[0, pwWarTi(c2, 0.3)], [1, pwWarSh(c2, 0.35)]]); pwWarPoly(x, b); x.fill(); }
    // cracks: long transverse ones and crazing
    x.lineCap = 'round'; x.lineJoin = 'round';
    for (let i = 0; i < 26; i++) { let xm = (r() - 0.5) * 5, z = 1.5 + r() * r() * 16; const n = 5 + Math.floor(r() * 7), pts = []; for (let k = 0; k < n; k++) { pts.push(G(xm, z)); xm += (r() - 0.3) * 0.5; z += (r() - 0.5) * 0.5; }
        x.strokeStyle = 'rgba(18,20,26,0.75)'; x.lineWidth = 0.8 + (pts[0][1] - V.y) / 860 * 3.6; pwWarPoly(x, pts, false); x.stroke(); x.strokeStyle = 'rgba(190,180,158,0.22)'; x.lineWidth *= 0.5; pwWarPoly(x, pts.map(p => [p[0], p[1] + x.lineWidth * 1.6]), false); x.stroke(); }
    // a shell crater in the road (mid distance, left of centre): raised rim, dark bowl, radial cracks, thrown earth
    { const p = G(-0.75, 10.2), s = pwWarGs(10.2), rx = s * 1.35, ry = rx * 0.2;
        for (let i = 0; i < 13; i++) { const a = i / 13 * TAU + r() * 0.3, L = 1.6 + r() * 1.6; x.strokeStyle = 'rgba(20,22,28,0.7)'; x.lineWidth = 1.6; x.beginPath(); x.moveTo(p[0] + Math.cos(a) * rx, p[1] + Math.sin(a) * ry); x.lineTo(p[0] + Math.cos(a + 0.1) * rx * L * 0.8, p[1] + Math.sin(a + 0.1) * ry * L * 0.8); x.lineTo(p[0] + Math.cos(a - 0.06) * rx * L, p[1] + Math.sin(a - 0.06) * ry * L); x.stroke(); }
        pwWarEll(x, p[0], p[1], rx * 2.3, ry * 2.6, '#a09078', 0.5);
        x.fillStyle = '#8f8676'; x.beginPath(); x.ellipse(p[0], p[1], rx * 1.16, ry * 1.3, 0, 0, TAU); x.fill();
        x.fillStyle = pwWarLg(x, 0, p[1] - ry, 0, p[1] + ry, [[0, '#15181e'], [0.6, '#2c2f36'], [1, '#4c4a48']]); x.beginPath(); x.ellipse(p[0], p[1] + ry * 0.1, rx, ry, 0, 0, TAU); x.fill();
        x.strokeStyle = 'rgba(255,176,110,0.55)'; x.lineWidth = 1.6; x.beginPath(); x.ellipse(p[0], p[1], rx * 1.12, ry * 1.26, 0, Math.PI * 1.05, Math.PI * 1.95); x.stroke();
        for (let i = 0; i < 46; i++) { const a = r() * TAU, d = 1.1 + r() * 2.4, w = 2 + r() * 7; pwWarPoly(x, pwWarBlob(r, p[0] + Math.cos(a) * rx * d, p[1] + Math.sin(a) * ry * d * 1.3, w, w * 0.5, 6, 0.4)); x.fillStyle = pwWarM('#4a4844', '#9a8e7a', r()); x.fill(); } }
    // a manhole cover, a drain grate
    { const p = G(0.95, 3.1), s = pwWarGs(3.1); x.fillStyle = '#2c3038'; x.beginPath(); x.ellipse(p[0], p[1], s * 0.36, s * 0.105, 0, 0, TAU); x.fill(); x.fillStyle = '#5b6068'; x.beginPath(); x.ellipse(p[0], p[1] - 1.5, s * 0.33, s * 0.094, 0, 0, TAU); x.fill(); x.strokeStyle = 'rgba(28,30,36,0.7)'; x.lineWidth = 2; for (let i = -3; i <= 3; i++) { const u = i / 4, hw = Math.sqrt(1 - u * u) * s * 0.3; x.beginPath(); x.moveTo(p[0] - hw, p[1] - 1.5 + u * s * 0.09); x.lineTo(p[0] + hw, p[1] - 1.5 + u * s * 0.09); x.stroke(); } x.strokeStyle = 'rgba(200,192,170,0.4)'; x.lineWidth = 1.5; x.beginPath(); x.ellipse(p[0], p[1] - 1.5, s * 0.33, s * 0.094, 0, Math.PI, TAU); x.stroke(); }
    // water from a broken main: a long puddle that mirrors the fire and the sky
    { const P = [[1.0, 4.3], [1.5, 4.5], [1.9, 5.4], [1.7, 6.6], [2.1, 8.2], [1.8, 10.5], [1.3, 12.5], [0.9, 10.2], [1.2, 8.0], [0.8, 6.4], [1.0, 5.4], [0.6, 4.8]].map(p => G(p[0], p[1])); PW_WAR.puddle = P;
        x.save(); x.beginPath(); x.moveTo((P[0][0] + P[11][0]) / 2, (P[0][1] + P[11][1]) / 2); for (let i = 0; i < 12; i++) { const a = P[i], b = P[(i + 1) % 12]; x.quadraticCurveTo(a[0], a[1], (a[0] + b[0]) / 2, (a[1] + b[1]) / 2); } x.closePath();
        x.fillStyle = 'rgba(24,28,36,0.9)'; x.fill(); x.clip();
        x.fillStyle = pwWarLg(x, 0, 1200, 0, 1420, [[0, 'rgba(255,170,96,0.95)'], [0.18, 'rgba(226,150,96,0.7)'], [0.5, 'rgba(150,152,150,0.55)'], [1, 'rgba(86,96,110,0.6)']]); x.fillRect(500, 1190, 400, 260);
        // the mirrored lamp post and building edge
        x.strokeStyle = 'rgba(22,26,32,0.6)'; x.lineWidth = 5; x.beginPath(); x.moveTo(716, 1246); x.lineTo(690, 1420); x.stroke(); x.fillStyle = 'rgba(30,34,42,0.5)'; x.fillRect(740, 1190, 200, 260);
        x.restore(); x.strokeStyle = 'rgba(206,196,172,0.4)'; x.lineWidth = 1.4; x.beginPath(); for (let i = 3; i < 8; i++) { const a = P[i], b = P[i + 1]; if (i === 3) x.moveTo(a[0], a[1]); x.quadraticCurveTo(a[0], a[1], (a[0] + b[0]) / 2, (a[1] + b[1]) / 2); } x.stroke(); }
    // grit everywhere, bigger toward the camera; scattered brick and glass
    for (let i = 0; i < 2600; i++) { const y = 1184 + Math.pow(r(), 0.8) * 820, k = (y - V.y) / 860, px = V.x + (r() - 0.5) * 2 * (y - V.y) / (PW_WAR.CAM_H * PW_WAR.F) * PW_WAR.F * 3.9, s = 0.8 + k * (1 + r() * 5.5), cc = r(); if (px < -400 || px > 1500) continue;
        x.fillStyle = cc < 0.4 ? `rgba(28,30,36,${0.3 + r() * 0.4})` : cc < 0.82 ? `rgba(184,174,152,${0.25 + r() * 0.4})` : `rgba(128,90,72,${0.4 + r() * 0.4})`; x.fillRect(px, y, s, s * 0.5); if (cc < 0.4 && s > 3) { x.fillStyle = 'rgba(200,190,166,0.3)'; x.fillRect(px, y - 1, s, 1); } }
    for (let i = 0; i < 40; i++) { const z = 2.6 + r() * 16, xm = (r() - 0.5) * 6.6, p = G(xm, z), s = pwWarGs(z) * 0.11; pwWarEll(x, p[0] + s * 0.3, p[1] + s * 0.3, s * 1.7, s * 0.5, '#101318', 0.5); pwWarBrick(x, p[0], p[1], s, (r() - 0.5) * 1.2, r() < 0.5 ? '#775a50' : (r() < 0.6 ? '#8f8a80' : '#806a5c')); }
    for (let i = 0; i < 70; i++) { const z = 1.5 + r() * 12, xm = (r() < 0.5 ? -1 : 1) * (1.4 + r() * 2.1), p = G(xm, z), s = pwWarGs(z) * (0.03 + r() * 0.07); x.fillStyle = `rgba(176,196,206,${0.3 + r() * 0.4})`; pwWarPoly(x, [[p[0], p[1]], [p[0] + s * 2, p[1] - s * 0.4], [p[0] + s * 0.8, p[1] + s * 0.6]]); x.fill(); if (i < 14 && s > 3) PW_WAR.glint.push([p[0] + s, p[1], s]); }
    // light: the fire's pool at the far end, an orange spill from the side lane on the left, pale patches where the sun gets through
    x.globalCompositeOperation = 'lighter';
    x.save(); x.translate(PW_WAR.FIRE.x + 30, 1186); x.scale(1, 0.2); x.fillStyle = pwWarRg(x, 0, 0, 600, [[0, 'rgba(255,150,70,0.5)'], [0.4, 'rgba(230,120,60,0.2)'], [1, 'rgba(200,100,50,0)']]); x.fillRect(-600, -600, 1200, 1200); x.restore();
    { const a = G(-3.7, 7.9), b = G(-3.7, 9.2), c2 = G(-0.2, 9.9), d = G(-0.6, 7.6); x.fillStyle = pwWarLg(x, a[0], 0, c2[0], 0, [[0, 'rgba(255,150,70,0.42)'], [1, 'rgba(255,150,70,0)']]); pwWarPoly(x, [a, b, c2, d]); x.fill(); }
    for (const [xm, z, w] of [[-0.3, 6.2, 1.5], [0.5, 8.6, 1.2], [-1.3, 4.3, 1.0]]) { const p = G(xm, z), s = pwWarGs(z); x.save(); x.translate(p[0], p[1]); x.rotate(-0.06); x.scale(1, 0.24); x.fillStyle = pwWarRg(x, 0, 0, s * w, [[0, 'rgba(236,222,190,0.2)'], [0.7, 'rgba(236,222,190,0.07)'], [1, 'rgba(236,222,190,0)']]); x.fillRect(-s * w, -s * w, s * w * 2, s * w * 2); x.restore(); }
    x.globalCompositeOperation = 'source-over';
    // the foreground falls into shadow
    x.fillStyle = pwWarLg(x, 0, 1560, 0, 2010, [[0, 'rgba(22,26,34,0)'], [1, 'rgba(22,26,34,0.3)']]); x.fillRect(-400, 1560, 1900, 460);
    return PW_WAR.cache.ground = c;
}
// ============================================================================ facade painting (all in metres on the wall, see pwWarFac)
function pwWarSkin(x, F, mh, cw, r, o = {}) {
    const pts = mh.map(p => F.P(p[0], p[1])), near = F.P(0, 0)[0], far = F.P(F.len, 0)[0];
    x.save(); pwWarPoly(x, pts); x.clip();
    x.fillStyle = pwWarLg(x, near, 0, far, 0, [[0, pwWarSh(cw, 0.36)], [0.5, pwWarSh(cw, 0.08)], [0.85, col(cw)], [1, pwWarM(cw, '#e2a878', 0.3)]]); x.fillRect(-500, -400, 2100, 2500);
    // big tonal patches (repairs, damp, faded paint), then drips, then grain
    for (let i = 0; i < (o.patch ?? 26); i++) { const p = pwWarBlob(r, r() * F.len, r() * F.Hm, 0.2 + r() * 0.9, 0.2 + r() * 0.7, 8, 0.4); F.poly(x, p); x.fillStyle = r() < 0.55 ? pwWarSh(cw, 0.3, 0.22) : pwWarTi(cw, 0.45, 0.2); x.fill(); }
    for (let i = 0; i < (o.drip ?? 18); i++) { const m = r() * F.len, h1 = 1 + r() * (F.Hm - 1), L = 0.5 + r() * 1.8, a = F.P(m, h1), b = F.P(m, h1 - L), w = 0.04 + r() * 0.1; x.fillStyle = pwWarLg(x, 0, a[1], 0, b[1], [[0, 'rgba(26,28,34,0.34)'], [1, 'rgba(26,28,34,0)']]); F.quad(x, m, m + w, h1 - L, h1); x.fill(); }
    for (let i = 0; i < (o.pock ?? 40); i++) { const m = r() * F.len, h = r() * Math.min(F.Hm, 8), p = F.P(m, h), s = F.sc(m) * (0.012 + r() * 0.03); x.fillStyle = 'rgba(22,24,30,0.6)'; x.beginPath(); x.ellipse(p[0], p[1], s * 0.6, s, 0, 0, TAU); x.fill(); x.fillStyle = 'rgba(226,214,190,0.35)'; x.beginPath(); x.ellipse(p[0], p[1] + s * 0.8, s * 0.6, s * 0.4, 0, 0, TAU); x.fill(); }
    // the plinth: darker, splashed
    if (o.plinth !== false) { x.fillStyle = pwWarSh(cw, 0.5, 0.42); F.quad(x, 0, F.len, 0, 0.75); x.fill(); x.strokeStyle = pwWarTi(cw, 0.3, 0.5); x.lineWidth = 1.5; const a = F.P(0, 0.75), b = F.P(F.len, 0.75); x.beginPath(); x.moveTo(a[0], a[1]); x.lineTo(b[0], b[1]); x.stroke(); }
    for (const h of (o.courses || [])) { const a = F.P(0, h), b = F.P(F.len, h), a2 = F.P(0, h + 0.2), b2 = F.P(F.len, h + 0.2); x.fillStyle = pwWarTi(cw, 0.25, 0.9); pwWarPoly(x, [a, b, b2, a2]); x.fill(); x.strokeStyle = pwWarSh(cw, 0.55, 0.7); x.lineWidth = 2; x.beginPath(); x.moveTo(a[0], a[1]); x.lineTo(b[0], b[1]); x.stroke(); }
    x.restore();
}
function pwWarBricks(x, F, r, cm, ch, rm, rh, o = {}) {
    const p = o.poly || pwWarBlob(r, cm, ch, rm, rh, 12, 0.42), big = F.sc(cm) > 64, st = big ? 0.085 : 0.17, m0 = cm - rm * 1.7, m1 = cm + rm * 1.7;
    x.save(); F.poly(x, p); x.clip();
    const a0 = F.P(m0, ch + rh * 1.7), a1 = F.P(m0, ch - rh * 1.7); x.fillStyle = pwWarLg(x, 0, a0[1], 0, a1[1], [[0, '#84604e'], [1, '#6a4c40']]); F.quad(x, m0, m1, ch - rh * 1.8, ch + rh * 1.8); x.fill();
    let row = 0;
    for (let h = ch - rh * 1.7; h < ch + rh * 1.7; h += st, row++) {
        const a = F.P(m0, h), b = F.P(m1, h); x.strokeStyle = 'rgba(206,190,166,0.42)'; x.lineWidth = big ? 1.1 : 0.8; x.beginPath(); x.moveTo(a[0], a[1]); x.lineTo(b[0], b[1]); x.stroke();
        for (let m = m0 + (row % 2) * 0.12; m < m1; m += 0.24) { if (big) { const q0 = F.P(m, h), q1 = F.P(m, h + st); x.beginPath(); x.moveTo(q0[0], q0[1]); x.lineTo(q1[0], q1[1]); x.stroke(); } const k = r(); if (k < 0.22) { x.fillStyle = k < 0.11 ? 'rgba(36,24,22,0.3)' : 'rgba(196,150,120,0.22)'; F.quad(x, m, m + 0.23, h, h + st); x.fill(); } }
    }
    x.restore();
    // the broken edge of the render: shadow under its upper lip, light on the lower
    const sp = p.map(q => F.P(q[0], q[1])); x.lineJoin = 'round'; x.strokeStyle = 'rgba(18,20,26,0.55)'; x.lineWidth = 2.4; pwWarPoly(x, sp.map(q => [q[0], q[1] + 1.5])); x.stroke(); x.strokeStyle = 'rgba(232,222,198,0.5)'; x.lineWidth = 1.2; pwWarPoly(x, sp.map(q => [q[0], q[1] - 1.2])); x.stroke();
}
function pwWarCrack(x, F, r, m, h, L, o = {}) {
    const go = (m, h, L, w, d) => { const pts = [[m, h]]; const n = Math.ceil(L / 0.22); for (let i = 0; i < n; i++) { m += (r() - 0.5) * 0.26 + (o.dm || 0) * 0.2; h -= 0.22 * (0.6 + r() * 0.8); pts.push([m, h]); if (d > 0 && r() < 0.2) go(m, h, L * 0.4, w * 0.6, d - 1); }
        const sp = pts.map(p => F.P(p[0], p[1])); x.strokeStyle = 'rgba(16,18,24,0.8)'; x.lineWidth = w; pwWarPoly(x, sp, false); x.stroke(); x.strokeStyle = 'rgba(228,216,192,0.3)'; x.lineWidth = w * 0.5; pwWarPoly(x, sp.map(p => [p[0] + w * 0.8, p[1]]), false); x.stroke(); };
    x.lineJoin = 'round'; x.lineCap = 'round'; go(m, h, L, Math.max(1, F.sc(m) * 0.022), 2);
}
// a window / door opening. o: glass 0..1, frame, glow, soot (m), room colour, curt, shut, board, thru (see through)
function pwWarWin(x, F, r, m, h, w, hh, cw, o = {}) {
    const D = o.D ?? 0.32, sc = F.sc(m + w / 2), lw = Math.max(1, sc * 0.03);
    if (o.soot) { const a = F.P(m, h + hh), b = F.P(m, h + hh + o.soot); x.fillStyle = pwWarLg(x, 0, a[1], 0, b[1], [[0, 'rgba(12,14,18,0.82)'], [0.4, 'rgba(14,16,20,0.4)'], [1, 'rgba(14,16,20,0)']]); F.poly(x, [[m - 0.05, h + hh - 0.1], [m + w + 0.05, h + hh - 0.1], [m + w + 0.4, h + hh + o.soot * 0.6], [m + w * 0.6, h + hh + o.soot], [m - 0.3, h + hh + o.soot * 0.7]]); x.fill(); }
    if (o.surround !== false) { x.fillStyle = pwWarTi(cw, 0.2); F.quad(x, m - 0.12, m + w + 0.12, h - 0.04, h + hh + 0.14); x.fill(); }
    if (o.thru) { x.save(); x.globalCompositeOperation = 'destination-out'; F.quad(x, m, m + w, h, h + hh); x.fill(); x.restore(); x.fillStyle = pwWarTi(cw, 0.3); F.quad(x, m + w - 0.02, m + w + 0.1, h, h + hh); x.fill(); return; }
    x.fillStyle = pwWarTi(cw, 0.36); F.quad(x, m, m + w, h, h + hh); x.fill();                    // the reveal (the far jamb faces us)
    x.save(); F.quad(x, m, m + w, h, h + hh); x.clip();
    const t0 = F.P(m, h + hh, D), b0 = F.P(m, h, D);
    x.fillStyle = o.glow ? pwWarLg(x, 0, t0[1], 0, b0[1], [[0, '#2a1c18'], [0.5, '#8a4a22'], [1, '#f08a3c']]) : pwWarLg(x, 0, t0[1], 0, b0[1], [[0, '#0f1319'], [1, o.room || '#222830']]); F.quad(x, m - 1.5, m + w - 0.03, h - 1, h + hh + 1, D); x.fill();
    if (o.back) { x.fillStyle = col(o.back, 0.5); F.quad(x, m - 1.2, m + w * 0.7, h + hh * 0.1, h + hh * 0.75, D + 2.6); x.fill(); }   // a lit scrap of the room's far wall
    x.fillStyle = 'rgba(8,10,14,0.5)'; F.quad(x, m - 1.5, m + w, h + hh - 0.22, h + hh + 0.3, D); x.fill();           // the lintel's shadow
    if (o.frame !== false) { const fc = o.fc || '#b9b3a2', d = D * 0.7; x.strokeStyle = fc; x.lineWidth = lw * 1.5; x.lineCap = 'butt'; F.quad(x, m + 0.03, m + w - 0.05, h + 0.03, h + hh - 0.03, d); x.stroke();
        const seg = (m0, h0, m1, h1) => { const a = F.P(m0, h0, d), b = F.P(m1, h1, d); x.beginPath(); x.moveTo(a[0], a[1]); x.lineTo(b[0], b[1]); x.stroke(); }, br = o.broken ?? 0.5;
        x.lineWidth = lw * 1.2; seg(m + w / 2, h + hh, m + w / 2, r() < br ? h + hh * (0.3 + r() * 0.4) : h); if (r() > br * 0.6) seg(m, h + hh * 0.66, m + w * (r() < br ? 0.4 + r() * 0.3 : 1), h + hh * (0.66 - (r() < br ? 0.08 : 0))); }
    if (o.glass) { const d = D * 0.7, g = (a, b, c2, e, al) => { x.fillStyle = pwWarLg(x, 0, t0[1], 0, b0[1], [[0, `rgba(172,186,196,${al})`], [1, `rgba(96,112,128,${al * 0.7})`]]); F.poly(x, [a, b, c2].concat(e ? [e] : []), d); x.fill(); x.strokeStyle = `rgba(226,234,238,${al})`; x.lineWidth = 0.8; x.stroke(); };
        if (o.glass > 0.7) { g([m, h + hh * 0.66], [m + w / 2, h + hh * 0.66], [m + w / 2, h + hh], [m, h + hh], 0.6); g([m, h], [m + w / 2, h], [m + w / 2, h + hh * 0.3], null, 0.5); }
        g([m, h], [m + w * 0.34, h], [m, h + hh * 0.36], null, 0.55); g([m + w, h + hh], [m + w * 0.6, h + hh], [m + w, h + hh * 0.72], null, 0.5); if (o.glass > 0.4) g([m + w, h], [m + w * 0.7, h], [m + w * 0.86, h + hh * 0.3], [m + w, h + hh * 0.2], 0.5); }
    if (o.board) { for (let i = 0; i < 3; i++) { const hb = h + hh * (0.2 + i * 0.27), tl = (r() - 0.5) * 0.16; x.fillStyle = pwWarM('#7d6a52', '#5c5246', r()); F.poly(x, [[m - 0.1, hb + tl], [m + w + 0.1, hb - tl], [m + w + 0.1, hb - tl + 0.2], [m - 0.1, hb + tl + 0.2]], 0.02); x.fill(); } }
    x.restore();
    x.fillStyle = pwWarTi(cw, 0.45); F.quad(x, m - 0.16, m + w + 0.16, h - 0.11, h); x.fill(); x.fillStyle = pwWarSh(cw, 0.5, 0.6); F.quad(x, m - 0.16, m + w + 0.16, h - 0.17, h - 0.11); x.fill();
    if (o.shut) { const k = o.shut, pv = [k > 0 ? m - 0.02 : m + w + 0.02, h + hh], sw = w * 0.5, a = k > 0 ? 0.16 : -0.3, c = Math.cos(a), s = Math.sin(a), R = (u, v) => [pv[0] - k * (u * c) + v * s * k, pv[1] - v * c - u * s];
        x.fillStyle = '#5f7376'; F.poly(x, [R(0, 0), R(sw, 0), R(sw, hh), R(0, hh)], -0.03); x.fill(); x.strokeStyle = '#3b494c'; x.lineWidth = lw; x.stroke(); for (let i = 1; i < 9; i++) { const a0 = F.P(...R(0.05, hh * i / 9), -0.03), a1 = F.P(...R(sw - 0.05, hh * i / 9), -0.03); x.beginPath(); x.moveTo(a0[0], a0[1]); x.lineTo(a1[0], a1[1]); x.stroke(); } }
    if (o.curt) PW_WAR.curt.push({ F, m: m + (o.curtM ?? 0.1) * w, h, w: w * (o.curtW ?? 0.5), hh, c: o.curt, seed: Math.round(m * 31 + h * 7), out: o.curtOut ?? 0.5 });
}
// a balcony slab with a railing; drop: how far (m) its near end has fallen
function pwWarBalcony(x, F, m0, h0, w, out, drop = 0, rc = '#3a4048') {
    const hf = m => h0 - drop * (1 - (m - m0) / w), th = 0.2, P = (m, dh, d) => F.P(m, hf(m) + dh, d);
    x.fillStyle = '#3c4048'; pwWarPoly(x, [P(m0, -th, 0), P(m0 + w, -th, 0), P(m0 + w, -th, -out), P(m0, -th, -out)]); x.fill();                        // underside
    x.fillStyle = pwWarLg(x, 0, P(m0, 0, 0)[1], 0, P(m0, -th, 0)[1] + 1, [[0, '#a8a294'], [1, '#77766f']]); pwWarPoly(x, [P(m0, 0, -out), P(m0 + w, 0, -out), P(m0 + w, -th, -out), P(m0, -th, -out)]); x.fill();   // front edge
    x.fillStyle = '#8a8880'; pwWarPoly(x, [P(m0, 0, 0), P(m0, 0, -out), P(m0, -th, -out), P(m0, -th, 0)]); x.fill();                                    // near end
    x.strokeStyle = rc; x.lineCap = 'butt'; const lw = Math.max(1.2, F.sc(m0) * 0.028);
    const n = Math.round(w / 0.16); for (let i = 0; i <= n; i++) { const m = m0 + w * i / n, a = P(m, 0, -out), b = P(m, 0.95, -out); x.lineWidth = i % 6 === 0 ? lw * 1.6 : lw * 0.7; if (hash(i * 3.7 + m0) < 0.1) continue; x.beginPath(); x.moveTo(a[0], a[1]); x.lineTo(b[0] + (hash(i + m0) < 0.12 ? 6 : 0), b[1]); x.stroke(); }
    for (let i = 0; i <= 4; i++) { const d = -out * i / 4, a = P(m0, 0, d), b = P(m0, 0.95, d); x.lineWidth = lw * 0.8; x.beginPath(); x.moveTo(a[0], a[1]); x.lineTo(b[0], b[1]); x.stroke(); }
    x.lineWidth = lw * 1.8; x.beginPath(); let a = P(m0, 0.97, 0); x.moveTo(a[0], a[1]); a = P(m0, 0.97, -out); x.lineTo(a[0], a[1]); a = P(m0 + w, 0.97, -out); x.lineTo(a[0], a[1]); x.stroke();
    x.strokeStyle = 'rgba(214,200,170,0.4)'; x.lineWidth = lw * 0.6; x.beginPath(); a = P(m0, 1.0, -out); x.moveTo(a[0], a[1]); a = P(m0 + w, 1.0, -out); x.lineTo(a[0], a[1]); x.stroke();
}
function pwWarRebar(x, r, px, py, n, L, dir = 1, lw = 2) { x.lineCap = 'round'; for (let i = 0; i < n; i++) { const a = (r() - 0.3) * 1.3, l = L * (0.4 + r() * 0.8), ex = px + dir * Math.cos(a) * l, ey = py + Math.sin(a) * l + l * 0.3, y0 = py + (i - n / 2) * lw * 2.2; x.strokeStyle = '#36292a'; x.lineWidth = lw; x.beginPath(); x.moveTo(px, y0); x.bezierCurveTo(px + dir * l * 0.5, y0, ex - dir * l * 0.2, ey - l * 0.3, ex, ey); x.stroke(); x.strokeStyle = 'rgba(196,128,86,0.45)'; x.lineWidth = lw * 0.4; x.stroke(); } }
// ============================================================================ the street's buildings, rubble and belongings (static)
function pwWarSideC() {
    if (PW_WAR.cache.side) return PW_WAR.cache.side;
    const S = 1.25, c = mkCanvas(Math.ceil(1900 * S), Math.ceil(2300 * S)), x = c.getContext('2d'), r = rngFrom(2909), G = pwWarGp;
    x.setTransform(S, 0, 0, S, 400 * S, 300 * S); x.lineJoin = 'round';
    PW_WAR.curt.length = 0; PW_WAR.rag.length = 0; PW_WAR.cable.length = 0;
    // ------------------------------------------------ L2: a concrete-frame block, half pancaked; you see through its upper floors
    { const F = pwWarFac(250, 372, 10.2), L = F.len, cc = '#7f8388', cols = [0, L * 0.34, L * 0.67, L], Dp = 4.2, E = pwWarFront(F.za);
        // back row of columns and the undersides of the slabs
        for (const [h, m1] of [[3.5, L], [6.8, L], [10.2, L * 0.36]]) { x.fillStyle = pwWarLg(x, F.P(0, h, Dp)[0], 0, F.P(L, h)[0], 0, [[0, '#23272e'], [1, '#4a4a4c']]); pwWarPoly(x, [F.P(0, h, 0), F.P(m1, h, 0), F.P(m1, h, Dp), F.P(0, h, Dp)]); x.fill(); }
        x.fillStyle = '#2c3038'; for (const m of cols) for (const [h0, h1] of [[3.5, 6.8], [6.8, 10.2]]) { if (h0 > 6 && m > L * 0.4) continue; F.quad(x, m, m + 0.3, h0, h1, Dp); x.fill(); F.quad(x, m, m + 0.3, h0, h1, Dp * 0.5); x.fill(); }
        // the fallen top slab: hinged at the second column, its far end on the floor below
        { const a = F.P(L * 0.36, 10.2), b = F.P(L * 0.96, 7.3), a2 = F.P(L * 0.36, 10.2, Dp), b2 = F.P(L * 0.96, 7.3, Dp); x.fillStyle = pwWarLg(x, a2[0], 0, b[0], 0, [[0, '#30343b'], [1, '#585654']]); pwWarPoly(x, [a, b, b2, a2]); x.fill();
            x.fillStyle = '#8e8f8e'; pwWarPoly(x, [a, b, [b[0], b[1] + 14], [a[0], a[1] + 22]]); x.fill(); x.strokeStyle = 'rgba(255,190,130,0.5)'; x.lineWidth = 1.6; x.beginPath(); x.moveTo(a[0], a[1]); x.lineTo(b[0], b[1]); x.stroke(); pwWarRebar(x, r, b[0], b[1] + 6, 4, 34, 1, 1.6); }
        // ground floor: solid, with dark shop openings; its end wall faces us in the side lane
        pwWarSkin(x, F, [[0, 0], [0, 3.5], [L, 3.5], [L, 0]], '#8b8a84', r, { patch: 12, drip: 8, pock: 26 });
        pwWarWin(x, F, r, 0.6, 0, 1.5, 2.6, '#8b8a84', { frame: false, soot: 1.2, surround: false }); pwWarWin(x, F, r, 2.9, 0.9, 1.5, 1.7, '#8b8a84', { glass: 0.5, broken: 0.8 }); pwWarWin(x, F, r, 5.0, 0, 1.2, 2.6, '#8b8a84', { frame: false, glow: true, surround: false });
        { const q0 = E.Q(-PW_WAR.XW, 3.5), q1 = E.Q(-PW_WAR.XW - 2, 0); x.fillStyle = pwWarLg(x, q1[0], 0, q0[0], 0, [[0, '#3a3e46'], [1, '#6c6e70']]); x.fillRect(q1[0], q0[1], q0[0] - q1[0], q1[1] - q0[1]);
            x.fillStyle = pwWarLg(x, 0, q1[1] - 150, 0, q1[1], [[0, 'rgba(255,150,70,0)'], [1, 'rgba(255,150,70,0.5)']]); x.fillRect(q1[0], q1[1] - 150, q0[0] - q1[0], 150);       // the lane glows
            x.strokeStyle = '#2e3238'; x.lineWidth = 4; x.beginPath(); x.moveTo(q0[0] - 14, q0[1]); x.lineTo(q0[0] - 14, q1[1] - 90); x.lineTo(q0[0] - 30, q1[1] - 60); x.stroke(); }
        // frame: columns, slab edges (lit from the far side), surviving brick infill with a window
        const beam = (h, m0, m1, th = 0.34) => { x.fillStyle = pwWarLg(x, 0, F.P(m0, h)[1], 0, F.P(m0, h - th)[1], [[0, '#a09e96'], [1, '#6c6d6e']]); F.quad(x, m0, m1, h - th, h); x.fill(); };
        { const p = [[0.3, 3.5], [0.3, 6.5], [1.5, 6.5], [1.7, 5.9], [2.0, 6.1], [2.3, 4.6], [2.3, 3.5]]; pwWarBricks(x, F, r, 1.3, 5, 1.2, 1.6, { poly: p }); pwWarWin(x, F, r, 0.8, 4.4, 0.9, 1.4, '#84604e', { glass: 0.3, D: 0.2 }); }
        { const p = [[4.9, 3.5], [4.9, 5.0], [5.4, 5.3], [5.7, 4.4], [6.2, 4.7], [L, 4.0], [L, 3.5]]; pwWarBricks(x, F, r, 5.8, 4.3, 1.1, 1, { poly: p }); }
        beam(3.5, 0, L, 0.4); beam(6.8, 0, L); beam(10.2, 0, L * 0.38);
        for (const m of cols) { const top = m > L * 0.4 ? 6.8 + (m > L * 0.9 ? 1.5 : 2.3) : 10.2; x.fillStyle = pwWarLg(x, F.P(m, 0)[0], 0, F.P(m + 0.34, 0)[0], 0, [[0, '#8f8f8a'], [1, '#b0a28a']]); F.quad(x, m, m + 0.34, 3.5, top); x.fill(); x.fillStyle = '#3a3c42'; if (top < 10) { const p = F.P(m + 0.17, top); pwWarRebar(x, r, p[0], p[1], 3, 26, -1, 1.5); x.strokeStyle = '#36292a'; x.lineWidth = 1.5; for (let i = 0; i < 3; i++) { x.beginPath(); x.moveTo(p[0] - 4 + i * 4, p[1]); x.quadraticCurveTo(p[0] - 6 + i * 5, p[1] - 14, p[0] - 10 + i * 9, p[1] - 24 - i * 3); x.stroke(); } } }
        // things still on the floors: a wardrobe near the edge, a bed frame tipping over it, a curtain rail
        { const a = F.P(3.0, 6.8, 1.2), s = F.sc(3.0); x.fillStyle = '#4a4038'; x.fillRect(a[0] - s * 0.5, a[1] - s * 1.9, s * 0.62, s * 1.9); x.fillStyle = '#6a5a4a'; x.fillRect(a[0] - s * 0.5, a[1] - s * 1.9, s * 0.1, s * 1.9); x.strokeStyle = '#2c2622'; x.lineWidth = 1.5; x.strokeRect(a[0] - s * 0.36, a[1] - s * 1.7, s * 0.4, s * 1.5);
            const b = F.P(1.2, 3.5, 0.2), s2 = F.sc(1.2); x.save(); x.translate(b[0], b[1] - 30); x.rotate(0.3); x.fillStyle = '#b9b4a6'; x.fillRect(-s2 * 0.2, -s2 * 0.2, s2 * 1.5, s2 * 0.18); x.fillStyle = '#3a3e46'; x.fillRect(-s2 * 0.24, -s2 * 0.05, s2 * 1.6, 5); x.fillRect(-s2 * 0.24, -s2 * 0.5, 5, s2 * 0.5); x.restore(); }
        pwWarCrack(x, F, r, 3.6, 3.3, 2.2); pwWarCrack(x, F, r, 6.2, 3.4, 1.6); }
    // ------------------------------------------------ R2: a two-storey house, roof burnt off
    { const F = pwWarFac(850, 712, 7.3), L = F.len, cw = '#8290a0';
        // rafters and the chimney breast behind the eaves
        x.strokeStyle = '#2a2624'; x.lineCap = 'round'; for (let i = 0; i < 9; i++) { const m = 0.3 + i * (L - 0.6) / 8, a = F.P(m, 7.2), b = F.P(m, 7.2 + 2.6 * (0.5 + 0.5 * hash(i * 9.1)), 3.4 * (0.5 + 0.5 * hash(i * 9.1))); if (i === 2 || i === 6) continue; x.lineWidth = Math.max(2, F.sc(m) * 0.09); x.beginPath(); x.moveTo(a[0], a[1]); x.lineTo(b[0], b[1]); x.stroke(); }
        { const a = F.P(4.6, 7.2, 1), s = F.sc(4.6); x.fillStyle = pwWarLg(x, a[0], 0, a[0] + s * 0.7, 0, [[0, '#8a7566'], [1, '#5c5048']]); x.fillRect(a[0], a[1] - s * 3.0, s * 0.7, s * 3.0); x.fillStyle = '#4a423e'; x.fillRect(a[0] - 3, a[1] - s * 3.0, s * 0.7 + 6, 6); }
        pwWarSkin(x, F, [[0, 0], [0, 7.3], [1.5, 7.3], [1.8, 6.8], [2.6, 7.0], [3.0, 7.3], [L * 0.72, 7.3], [L * 0.78, 6.5], [L * 0.9, 6.7], [L, 5.9], [L, 0]], cw, r, { patch: 18, pock: 30, courses: [3.3] });
        pwWarBricks(x, F, r, 2.4, 6.5, 1.0, 0.8); pwWarBricks(x, F, r, 5.6, 2.0, 0.8, 1.1); pwWarBricks(x, F, r, 0.5, 4.4, 0.5, 0.9);
        for (let i = 0; i < 4; i++) { const m = 0.4 + i * 1.72; pwWarWin(x, F, r, m, 4.2, 1.0, 1.6, cw, { glass: i === 1 ? 0.8 : i === 3 ? 0 : 0.4, soot: i === 2 ? 1.4 : 0, glow: i === 2, shut: i === 0 ? 1 : i === 3 ? -1 : 0, curt: i === 1 ? '#c9c2ae' : null, broken: 0.6 });
            if (i === 1) pwWarWin(x, F, r, m - 0.05, 0, 1.1, 2.35, cw, { frame: false, room: '#30343a' }); else pwWarWin(x, F, r, m, 1.0, 1.0, 1.5, cw, { glass: i === 0 ? 0.3 : 0.6, board: i === 3, broken: 0.7 }); }
        x.fillStyle = '#5a5f66'; F.quad(x, 0, L * 0.72, 7.15, 7.42, -0.3); x.fill(); x.strokeStyle = 'rgba(255,190,130,0.45)'; x.lineWidth = 1.5; { const a = F.P(0, 7.42, -0.3), b = F.P(L * 0.72, 7.42, -0.3); x.beginPath(); x.moveTo(a[0], a[1]); x.lineTo(b[0], b[1]); x.stroke(); }
        // a bent down-pipe and a doorstep
        { const a = F.P(L - 0.25, 7.0, -0.1), b = F.P(L - 0.25, 2.6, -0.1), e = F.P(L - 0.6, 1.4, -0.5); x.strokeStyle = '#3d444c'; x.lineWidth = 3; x.beginPath(); x.moveTo(a[0], a[1]); x.lineTo(b[0], b[1]); x.lineTo(e[0], e[1]); x.stroke(); }
        pwWarCrack(x, F, r, 3.3, 7.2, 3.0); pwWarCrack(x, F, r, 6.4, 6.0, 2.4); }
    // ------------------------------------------------ the far left kerb: a leaning wooden pole with its wires down
    { const p = G(-2.75, 19), s = pwWarGs(19); x.save(); x.translate(p[0], p[1]); x.rotate(0.13); x.fillStyle = pwWarLg(x, -3, 0, 3, 0, [[0, '#4a443e'], [1, '#2e2c2c']]); x.fillRect(-s * 0.09, -s * 7.2, s * 0.18, s * 7.2); x.fillRect(-s * 0.9, -s * 6.7, s * 1.8, s * 0.12); x.fillRect(-s * 0.6, -s * 6.1, s * 1.2, s * 0.1);
        x.fillStyle = '#8a8f92'; for (const u of [-0.8, -0.3, 0.3, 0.8]) x.fillRect(u * s - 2, -s * 6.7 - 6, 4, 6); x.restore();
        PW_WAR.cable.push([p[0] - 22 + 0.9 * s * 0.13 * 7, p[1] - s * 6.6, 250, 470, 60, 1.2, 3], [p[0] + s * 0.8 + 30, p[1] - s * 6.6, 712, 868, 46, 1.1, 5]);
        PW_WAR.dangle = [[p[0] - s * 0.3 + 34, p[1] - s * 6.6, 90, 1.2, 2], [p[0] + s * 0.3 + 36, p[1] - s * 6.6, 60, 1.2, 4]]; }
    // ------------------------------------------------ mid-street heaps
    pwWarRubble(x, rngFrom(41), 372, 1242, 250, 92, { skew: -0.3, beams: 4 });
    pwWarRubble(x, rngFrom(43), 708, 1228, 130, 40, { beams: 1 });
    // a door blown off its hinges, lying on the left heap's skirt
    { const q = pwWarFlat(-0.9, 12.6, 0.9, 2.0, 0.5), cD = '#66807f'; x.fillStyle = '#16191e'; pwWarPoly(x, [q(0, 0), q(1, 0), q(1, 1), q(0, 1)].map(p => [p[0] + 2, p[1] + 5])); x.fill(); x.fillStyle = pwWarLg(x, 0, q(0, 1)[1], 0, q(0, 0)[1], [[0, pwWarTi(cD, 0.1)], [1, pwWarSh(cD, 0.2)]]); pwWarPoly(x, [q(0, 0), q(1, 0), q(1, 1), q(0, 1)]); x.fill();
        x.strokeStyle = pwWarSh(cD, 0.45); x.lineWidth = 1.4; for (const [u0, v0, u1, v1] of [[0.14, 0.07, 0.86, 0.42], [0.14, 0.5, 0.86, 0.93]]) { pwWarPoly(x, [q(u0, v0), q(u1, v0), q(u1, v1), q(u0, v1)]); x.stroke(); } x.fillStyle = '#c0a468'; const hd = q(0.88, 0.47); ellipse(x, hd[0], hd[1], 2.6, 1.6); x.fill(); }
    // ------------------------------------------------ the lamp post on the right kerb, leaning over the street
    { const p = G(2.56, 11), s = pwWarGs(11), an = -0.19; x.save(); x.translate(p[0], p[1]); x.rotate(an);
        x.fillStyle = '#23272d'; x.beginPath(); x.ellipse(0, 0, s * 0.3, s * 0.08, 0, 0, TAU); x.fill();
        x.fillStyle = pwWarLg(x, -s * 0.12, 0, s * 0.12, 0, [[0, '#59616a'], [0.4, '#3a4048'], [1, '#22262c']]); pwWarPoly(x, [[-s * 0.13, 0], [-s * 0.1, -s * 1.1], [-s * 0.06, -s * 1.2], [-s * 0.045, -s * 6.2], [s * 0.045, -s * 6.2], [s * 0.06, -s * 1.2], [s * 0.1, -s * 1.1], [s * 0.13, 0]]); x.fill();
        x.fillStyle = '#2a2e34'; x.fillRect(-s * 0.07, -s * 0.9, s * 0.14, s * 0.4); x.fillStyle = '#4a525a'; x.fillRect(-s * 0.09, -s * 3.2, s * 0.18, s * 0.07);
        x.strokeStyle = '#30363d'; x.lineWidth = s * 0.07; x.lineCap = 'round'; x.beginPath(); x.moveTo(0, -s * 6.15); x.quadraticCurveTo(-s * 0.1, -s * 7.0, -s * 1.3, -s * 6.75); x.stroke();
        x.strokeStyle = 'rgba(255,186,124,0.55)'; x.lineWidth = 1.4; x.beginPath(); x.moveTo(-s * 0.05, -s * 1.2); x.lineTo(-s * 0.05, -s * 6.1); x.stroke();
        x.restore();
        const c0 = Math.cos(an), s0 = Math.sin(an), T = (a, b) => [p[0] + a * c0 - b * s0, p[1] + a * s0 + b * c0], tip = T(-s * 1.3, -s * 6.75), top = T(0, -s * 6.2);
        PW_WAR.lamp = { x: tip[0], y: tip[1], s };
        PW_WAR.cable.push([top[0], top[1], 852, 470, 70, 1.5, 1], [top[0], top[1], 196, 250, 120, 1.4, 2]); }
    // ------------------------------------------------ L1: the tall plastered block on the left; its far corner has been torn open
    { const F = pwWarFac(-400, 190, 13), L = F.len, cw = '#a39a86', E = pwWarFront(F.za + L), Q = E.Q, s = E.s, Xw = PW_WAR.XW, eh = 6.2;
        // the party wall behind the missing corner: two rooms' wallpaper still on it
        { const R = (a, h0, b, h1) => { const p = Q(-Xw - a, h1), q = Q(-Xw - b, h0); return [q[0], p[1], p[0] - q[0], q[1] - p[1]]; };
            x.save(); pwWarPoly(x, [Q(-Xw, eh), Q(-Xw, 13.0), Q(-Xw - 0.8, 12.6), Q(-Xw - 1.5, 13.3), Q(-Xw - 2.6, 12.9), Q(-Xw - 6.5, 13.2), Q(-Xw - 6.5, eh)]); x.clip();
            // upper room: faded ochre with a stencilled leaf, a picture rail
            let b = R(0, 9.8, 6.5, 13.4); x.fillStyle = pwWarLg(x, b[0], 0, b[0] + b[2], 0, [[0, '#7c7460'], [0.7, '#b0a17c'], [1, '#c4b088']]); x.fillRect(...b);
            for (let i = 0; i < 26; i++) for (let j = 0; j < 9; j++) { const px = b[0] + b[2] - 14 - i * 26 - (j % 2) * 13, py = b[1] + 20 + j * 38; x.fillStyle = 'rgba(126,104,62,0.42)'; x.beginPath(); x.ellipse(px, py, 3.5, 8, 0.5, 0, TAU); x.fill(); x.beginPath(); x.ellipse(px + 6, py + 5, 3, 6, -0.6, 0, TAU); x.fill(); }
            x.fillStyle = 'rgba(92,78,56,0.8)'; x.fillRect(b[0], Q(0, 12.2)[1], b[2], 5);
            // lower room: grey-teal stripes
            b = R(0, 6.0, 6.5, 9.8); x.fillStyle = pwWarLg(x, b[0], 0, b[0] + b[2], 0, [[0, '#4e5e5e'], [0.7, '#7e9692'], [1, '#93a8a0']]); x.fillRect(...b);
            for (let px = b[0] + b[2] - 8; px > b[0]; px -= 22) { x.fillStyle = 'rgba(216,222,206,0.2)'; x.fillRect(px, b[1], 7, b[3]); x.fillStyle = 'rgba(40,56,58,0.25)'; x.fillRect(px - 5, b[1], 2, b[3]); }
            // where the floors were: scars, a skirting line, the stub of the slab
            for (const h of [9.8, 6.5]) { const p = Q(-Xw, h); x.fillStyle = '#5f5d5a'; x.fillRect(p[0] - 700, p[1] - s * 0.16, 700, s * 0.32); x.fillStyle = 'rgba(214,204,180,0.6)'; x.fillRect(p[0] - 700, p[1] - s * 0.16, 700, 3); x.fillStyle = '#d0c8b4'; x.fillRect(p[0] - 700, p[1] - s * 0.3, 700, s * 0.13); x.fillStyle = 'rgba(20,22,28,0.5)'; x.fillRect(p[0] - 700, p[1] + s * 0.16, 700, 7); }
            // a chimney flue's soot stripe, paler ghosts where furniture stood
            { const p = Q(-Xw - 2.35, 13.4), q = Q(-Xw - 2.35, eh); x.fillStyle = pwWarLg(x, p[0] - 30, 0, p[0] + 30, 0, [[0, 'rgba(20,20,24,0)'], [0.5, 'rgba(20,20,24,0.55)'], [1, 'rgba(20,20,24,0)']]); x.fillRect(p[0] - 30, p[1], 60, q[1] - p[1]); }
            { const p = Q(-Xw - 1.9, 11.9); x.fillStyle = 'rgba(226,214,180,0.28)'; x.fillRect(p[0], p[1], s * 1.0, s * 1.95); }
            // what still hangs there: a framed photograph (askew), a round mirror, a coat on a hook, a shelf, a wall lamp, a door into nothing
            { const p = Q(-Xw - 0.95, 11.6); x.save(); x.translate(p[0], p[1]); x.rotate(0.13); x.fillStyle = 'rgba(20,20,24,0.4)'; x.fillRect(-s * 0.3 + 4, -s * 0.24 + 5, s * 0.62, s * 0.5); x.fillStyle = '#4e3a26'; x.fillRect(-s * 0.31, -s * 0.25, s * 0.62, s * 0.5); x.fillStyle = '#d8ceb6'; x.fillRect(-s * 0.26, -s * 0.2, s * 0.52, s * 0.4); x.fillStyle = '#8f9a9a'; x.fillRect(-s * 0.21, -s * 0.15, s * 0.42, s * 0.3);
                x.fillStyle = '#4a4440'; for (const [dx, hs] of [[-0.09, 0.06], [0.02, 0.065], [0.11, 0.045]]) { ellipse(x, dx * s, -s * 0.02 + (hs < 0.05 ? s * 0.05 : 0), hs * s, hs * s * 1.1); x.fill(); x.fillRect(dx * s - hs * s * 1.5, s * 0.06, hs * s * 3, s * 0.1); } x.strokeStyle = 'rgba(236,240,240,0.6)'; x.lineWidth = 1; x.beginPath(); x.moveTo(-s * 0.2, s * 0.1); x.lineTo(s * 0.02, -s * 0.03); x.lineTo(s * 0.2, -s * 0.12); x.moveTo(s * 0.02, -s * 0.03); x.lineTo(s * 0.08, s * 0.14); x.stroke(); x.restore(); }
            { const p = Q(-Xw - 1.35, 8.55); x.fillStyle = '#5a4630'; ellipse(x, p[0], p[1], s * 0.3, s * 0.36); x.fill(); x.fillStyle = pwWarLg(x, 0, p[1] - s * 0.3, 0, p[1] + s * 0.3, [[0, '#8d96a0'], [0.6, '#c9b08c'], [1, '#e2a878']]); ellipse(x, p[0], p[1], s * 0.25, s * 0.31); x.fill(); x.strokeStyle = 'rgba(30,30,34,0.6)'; x.lineWidth = 1; x.beginPath(); x.moveTo(p[0] - s * 0.2, p[1] - s * 0.1); x.lineTo(p[0] + s * 0.05, p[1] + s * 0.02); x.lineTo(p[0] + s * 0.12, p[1] + s * 0.26); x.stroke(); }
            { const p = Q(-Xw - 0.5, 8.9); x.fillStyle = '#3a3630'; x.fillRect(p[0] - s * 0.14, p[1], s * 0.28, 4); x.fillStyle = pwWarLg(x, p[0] - s * 0.2, 0, p[0] + s * 0.2, 0, [[0, '#3c4a58'], [1, '#5a6c7c']]); x.beginPath(); x.moveTo(p[0] - s * 0.05, p[1] + 3); x.quadraticCurveTo(p[0] - s * 0.24, p[1] + s * 0.2, p[0] - s * 0.2, p[1] + s * 1.2); x.lineTo(p[0] + s * 0.2, p[1] + s * 1.16); x.quadraticCurveTo(p[0] + s * 0.22, p[1] + s * 0.2, p[0] + s * 0.05, p[1] + 3); x.fill(); x.strokeStyle = 'rgba(24,30,38,0.6)'; x.lineWidth = 1.2; x.beginPath(); x.moveTo(p[0], p[1] + s * 0.2); x.lineTo(p[0] + s * 0.02, p[1] + s * 1.17); x.stroke(); }
            { const p = Q(-Xw - 2.2, 8.3); x.fillStyle = '#4a3c2e'; x.fillRect(p[0] - s * 0.5, p[1], s * 0.9, 5); x.fillStyle = '#7f98a6'; x.fillRect(p[0] - s * 0.4, p[1] - s * 0.2, s * 0.12, s * 0.2); x.fillStyle = '#b08a44'; x.fillRect(p[0] - s * 0.2, p[1] - s * 0.14, s * 0.1, s * 0.14); x.fillStyle = '#8c6450'; x.fillRect(p[0] + s * 0.05, p[1] - s * 0.26, s * 0.06, s * 0.26); x.fillRect(p[0] + s * 0.12, p[1] - s * 0.24, s * 0.05, s * 0.24); x.fillStyle = '#5a6c7c'; x.fillRect(p[0] + s * 0.18, p[1] - s * 0.22, s * 0.07, s * 0.22); }
            { const p = Q(-Xw - 3.0, 12.3); x.fillStyle = '#1b1e24'; x.fillRect(p[0] - s * 0.9, p[1], s * 0.9, s * 2.2); x.strokeStyle = '#c8c0aa'; x.lineWidth = 5; x.strokeRect(p[0] - s * 0.9, p[1], s * 0.9, s * 2.4); x.fillStyle = '#6c7a78'; pwWarPoly(x, [[p[0], p[1] + 3], [p[0] + s * 0.36, p[1] + s * 0.1], [p[0] + s * 0.36, p[1] + s * 2.3], [p[0], p[1] + s * 2.2]]); x.fill(); }
            // soot from the fire that followed, and the sky's light raking in from the open side
            x.fillStyle = pwWarLg(x, 0, Q(0, 13.3)[1], 0, Q(0, 11.6)[1], [[0, 'rgba(14,16,20,0.75)'], [1, 'rgba(14,16,20,0)']]); x.fillRect(-500, -300, 700, 400);
            x.fillStyle = pwWarLg(x, 190, 0, -40, 0, [[0, 'rgba(255,190,130,0.22)'], [1, 'rgba(255,190,130,0)']]); x.fillRect(-500, -300, 700, 1000);
            for (let i = 0; i < 8; i++) { const mm = -Xw - 0.3 - r() * 4, hh = eh + 0.5 + r() * 6.5; pwWarPoly(x, pwWarBlob(r, ...Q(mm, hh), s * (0.15 + r() * 0.3), s * (0.12 + r() * 0.24), 8, 0.45)); x.fillStyle = 'rgba(120,112,100,0.5)'; x.fill(); }
            x.restore();
            // the slabs' broken ends with rebar, a radiator hanging from its pipe
            for (const h of [9.8, 6.5]) { const p = Q(-Xw, h); x.fillStyle = '#77767a'; pwWarPoly(x, [[p[0] - 4, p[1] - s * 0.16], [p[0] + 22, p[1] - s * 0.13], [p[0] + 30, p[1] + 2], [p[0] + 16, p[1] + s * 0.16], [p[0] - 4, p[1] + s * 0.16]]); x.fill(); pwWarRebar(x, r, p[0] + 24, p[1], 4, 60, 1, 2); }
            { const p = Q(-Xw + 0.1, 9.6); x.strokeStyle = '#3a3e44'; x.lineWidth = 2.5; x.beginPath(); x.moveTo(p[0] - 30, p[1] + 10); x.quadraticCurveTo(p[0] + 20, p[1] + 20, p[0] + 16, p[1] + 74); x.stroke(); x.save(); x.translate(p[0] + 16, p[1] + 74); x.rotate(0.4); for (let i = 0; i < 6; i++) { x.fillStyle = i % 2 ? '#aeb0aa' : '#8c8e8a'; x.fillRect(-6 + i * 7.4, 0, 6.4, 50); } x.strokeStyle = '#55585a'; x.lineWidth = 1.2; x.strokeRect(-6, 0, 44, 50); x.restore(); } }
        const skin = [[0, 0], [0, 13], [L - 3.2, 13], [L - 3.25, 10.4], [L - 3.0, 10.1], [L - 3.1, 8.3], [L - 2.7, 7.9], [L - 2.3, 8.2], [L - 2.0, 7.4], [L - 1.5, 7.55], [L - 1.2, 6.9], [L - 0.7, 7.0], [L - 0.45, 6.3], [L, 6.1], [L, 0]];
        pwWarSkin(x, F, skin, cw, r, { patch: 34, pock: 60, drip: 22, courses: [3.45] });
        x.save(); F.poly(x, skin); x.clip();
        pwWarBricks(x, F, r, L - 2.3, 7.1, 1.3, 1.2); pwWarBricks(x, F, r, L - 0.5, 3.0, 0.7, 1.3); pwWarBricks(x, F, r, 1.9, 5.0, 0.7, 1.0); pwWarBricks(x, F, r, L - 3.0, 11.2, 0.5, 2.0);
        // windows (upper ones off the top of the frame at pan 0), a doorway with a fanlight and two steps
        for (const [m, n] of [[0.55, 0], [2.9, 1]]) { pwWarWin(x, F, r, m, 4.35, 1.1, 1.75, cw, { glass: n ? 0.45 : 0.8, soot: n ? 1.5 : 0, curt: n ? '#b9c2c4' : null, curtOut: 0.8, back: n ? '#8a8672' : null, broken: 0.7, shut: n ? 0 : 1 });
            if (m < L - 3.4) { pwWarWin(x, F, r, m, 7.6, 1.1, 1.75, cw, { glass: 0.5, curt: '#c8b88c' }); pwWarWin(x, F, r, m, 10.8, 1.1, 1.75, cw, { glass: 0.2, soot: 1.3 }); } }
        pwWarWin(x, F, r, 0.5, 0.95, 1.3, 1.7, cw, { glass: 0.6, board: true }); pwWarWin(x, F, r, 2.95, 0.3, 1.05, 2.5, cw, { frame: false, room: '#2a2e34', D: 0.4 });
        { const m = 2.95; x.fillStyle = '#5c4a3a'; F.poly(x, [[m + 0.03, 0.3], [m + 0.03, 2.35], [m + 0.5, 2.35], [m + 0.5, 0.3]], 0.75); x.save(); F.quad(x, m, m + 1.05, 0.3, 2.8); x.clip(); x.fill(); x.restore();                // the door, standing open inward
            x.fillStyle = '#9c988c'; F.quad(x, m - 0.2, m + 1.25, 0, 0.3, -0.35); x.fill(); x.fillStyle = '#c0b8a4'; pwWarPoly(x, [F.P(m - 0.2, 0.3, 0), F.P(m + 1.25, 0.3, 0), F.P(m + 1.25, 0.3, -0.35), F.P(m - 0.2, 0.3, -0.35)]); x.fill(); x.fillStyle = '#7c7a74'; pwWarPoly(x, [F.P(m - 0.2, 0.3, 0), F.P(m - 0.2, 0.3, -0.35), F.P(m - 0.2, 0, -0.35), F.P(m - 0.2, 0, 0)]); x.fill(); }
        pwWarCrack(x, F, r, L - 1.6, 6.9, 3.4, { dm: -0.4 }); pwWarCrack(x, F, r, 2.3, 4.2, 2.6); pwWarCrack(x, F, r, L - 0.4, 6.0, 2.0); pwWarCrack(x, F, r, 1.0, 9.8, 3.0);
        x.restore();
        // the torn edge of the wall: brick in section, lit from the open side
        { const e = skin.slice(2, 14).map(p => F.P(p[0], p[1])); x.strokeStyle = '#6a4c40'; x.lineWidth = 9; pwWarPoly(x, e, false); x.stroke(); x.strokeStyle = 'rgba(236,206,160,0.55)'; x.lineWidth = 2.2; pwWarPoly(x, e.map(p => [p[0] + 4, p[1] - 3]), false); x.stroke(); x.strokeStyle = 'rgba(20,20,26,0.5)'; x.lineWidth = 1; for (let i = 0; i < e.length - 1; i++) for (let k = 0; k < 5; k++) { const u = (k + 0.5) / 5, px = lerp(e[i][0], e[i + 1][0], u), py = lerp(e[i][1], e[i + 1][1], u); x.beginPath(); x.moveTo(px - 4, py - 2); x.lineTo(px + 4, py + 2); x.stroke(); } }
        // the far corner's quoin and a street lamp bracket with no lamp
        x.fillStyle = 'rgba(236,206,160,0.35)'; F.quad(x, L - 0.07, L, 0, 6.1); x.fill();
        { const a = F.P(L - 0.2, 3.9), b = F.P(L - 0.2, 4.1, -0.9); x.strokeStyle = '#2c3036'; x.lineWidth = 3.5; x.lineCap = 'round'; x.beginPath(); x.moveTo(a[0], a[1]); x.quadraticCurveTo(b[0], a[1] - 30, b[0], b[1]); x.stroke(); PW_WAR.dangle.push([b[0], b[1], 46, 1.4, 9]); }
        PW_WAR.cable.push([F.P(L - 1.2, 7.0)[0], F.P(L - 1.2, 7.0)[1], 250, 462, 40, 1.3, 7]); }
    // ------------------------------------------------ R1: the corner shop with flats above, on the right
    { const F = pwWarFac(1500, 850, 11), L = F.len, cw = '#8f969c';
        pwWarSkin(x, F, [[0, 0], [0, 11], [L - 1.9, 11], [L - 1.7, 10.5], [L - 1.2, 10.7], [L - 0.9, 10.2], [L, 10.2], [L, 0]], cw, r, { patch: 34, pock: 70, drip: 24, courses: [3.55, 10.0] });
        pwWarBricks(x, F, r, 3.1, 8.2, 0.9, 1.4); pwWarBricks(x, F, r, L - 0.5, 5.4, 0.6, 1.2); pwWarBricks(x, F, r, 4.8, 3.4, 0.9, 0.5); pwWarBricks(x, F, r, 1.4, 6.0, 0.7, 1.1); pwWarBricks(x, F, r, L - 0.8, 1.2, 0.8, 1.0);
        // upper floors
        for (const [m, n] of [[0.9, 0], [3.9, 1]]) {
            pwWarWin(x, F, r, m, 7.7, 1.1, 1.7, cw, { glass: n ? 0.3 : 0.7, curt: n ? '#c4b68e' : null, curtOut: 1, curtW: 0.6, soot: n ? 0 : 1.2, broken: 0.6, shut: n ? -1 : 0 });
            pwWarWin(x, F, r, m, 3.9, 1.1, 2.3, cw, { glass: n ? 0.5 : 0.2, back: n ? '#7a8088' : null, broken: 0.8, soot: n ? 1.6 : 0, glow: !n }); }
        pwWarBalcony(x, F, 3.3, 3.85, 2.3, 0.95, 0.75);
        pwWarBalcony(x, F, 0.3, 3.85, 2.3, 0.95, 0);
        // the shop: a wide dark opening, a roller shutter jammed half-way and bent, an empty sign board, an awning frame
        { const m0 = 2.6, m1 = L - 0.5; pwWarWin(x, F, r, m0, 0.35, m1 - m0, 2.45, cw, { frame: false, room: '#2c3036', D: 0.5, back: '#5c5a56', surround: false });
            x.save(); F.quad(x, m0, m1, 0.35, 2.8); x.clip(); x.fillStyle = pwWarLg(x, 0, F.P(m0, 2.8)[1], 0, F.P(m0, 1.2)[1], [[0, '#5a646c'], [1, '#7d8890']]); F.poly(x, [[m0, 2.8], [m1, 2.8], [m1, 1.7], [(m0 + m1) / 2, 1.2], [m0, 1.9]], 0.15); x.fill();
            x.strokeStyle = 'rgba(30,36,42,0.6)'; x.lineWidth = 1.3; for (let i = 0; i < 12; i++) { const h = 2.8 - i * 0.13, a = F.P(m0, h - (i > 6 ? (i - 6) * 0.04 : 0), 0.15), b = F.P((m0 + m1) / 2, h - (i > 5 ? (i - 5) * 0.1 : 0), 0.15), e = F.P(m1, h, 0.15); x.beginPath(); x.moveTo(a[0], a[1]); x.lineTo(b[0], b[1]); x.lineTo(e[0], e[1]); x.stroke(); } x.restore();
            // shelves and a counter inside, barely seen
            x.fillStyle = 'rgba(120,112,100,0.5)'; for (const h of [1.0, 1.5]) { F.quad(x, m0 + 0.2, m1 - 0.4, h, h + 0.05, 1.6); x.fill(); }
            // sign board: blank, cracked, one end dropped
            x.fillStyle = pwWarLg(x, 0, F.P(m0, 3.5)[1], 0, F.P(m0, 2.85)[1], [[0, '#6c8082'], [1, '#55676a']]); F.poly(x, [[m0 - 0.2, 2.95], [m0 - 0.2, 3.5], [m1 + 0.2, 3.42], [m1 + 0.2, 2.82]], -0.08); x.fill(); x.strokeStyle = '#d2c8ae'; x.lineWidth = 2.2; x.stroke();
            x.strokeStyle = 'rgba(210,200,174,0.5)'; x.lineWidth = 1.2; F.poly(x, [[m0 - 0.05, 3.05], [m0 - 0.05, 3.4], [m1 + 0.05, 3.33], [m1 + 0.05, 2.93]], -0.08); x.stroke();
            x.fillStyle = 'rgba(206,196,170,0.3)'; for (let i = 0; i < 7; i++) { F.poly(x, pwWarBlob(r, m0 + 0.3 + r() * (m1 - m0 - 0.6), 3.0 + r() * 0.36, 0.1 + r() * 0.2, 0.05 + r() * 0.08, 6, 0.4), -0.08); x.fill(); }
            pwWarCrack(x, F, r, (m0 + m1) / 2 + 0.3, 3.5, 0.7);
            // awning frame: two arms and a front rail; the cloth is drawn live (pwWarBack)
            const a0 = F.P(m0, 2.8, -0.05), a1 = F.P(m0, 2.35, -1.25), b0 = F.P(m1, 2.8, -0.05), b1 = F.P(m1, 2.0, -1.15); x.strokeStyle = '#30363c'; x.lineWidth = 3; x.lineCap = 'round'; x.beginPath(); x.moveTo(a0[0], a0[1]); x.lineTo(a1[0], a1[1]); x.lineTo(b1[0], b1[1]); x.lineTo(b0[0], b0[1]); x.stroke();
            PW_WAR.rag.push({ a: a1, b: b1, n: 7, len: 0.5 * F.sc(m0 + 1), c: '#7c8c86', c2: '#c9c2ae', seed: 3 }); }
        // a cornice, a down-pipe hanging loose, a meter box
        x.fillStyle = '#a7aaa8'; F.quad(x, 0, L - 0.9, 10.2, 10.42, -0.25); x.fill(); x.fillStyle = '#5a6068'; F.quad(x, 0, L - 0.9, 10.02, 10.2, -0.12); x.fill();
        { const a = F.P(L - 0.2, 10.0, -0.1), b = F.P(L - 0.2, 5.2, -0.1), e = F.P(L - 0.2, 3.9, -0.7); x.strokeStyle = '#3d444c'; x.lineWidth = 5; x.lineCap = 'round'; x.beginPath(); x.moveTo(a[0], a[1]); x.lineTo(b[0], b[1]); x.lineTo(e[0], e[1]); x.stroke(); x.strokeStyle = 'rgba(255,190,130,0.4)'; x.lineWidth = 1.2; x.beginPath(); x.moveTo(a[0] - 2, a[1]); x.lineTo(b[0] - 2, b[1]); x.stroke(); }
        pwWarCrack(x, F, r, 2.9, 10.0, 3.2, { dm: 0.3 }); pwWarCrack(x, F, r, L - 1.5, 7.2, 3.0); pwWarCrack(x, F, r, 2.2, 3.5, 1.6);
        x.fillStyle = 'rgba(236,206,160,0.32)'; F.quad(x, L - 0.08, L, 0, 10.2); x.fill(); }
    // ------------------------------------------------ unified light on the buildings: warm from the far fire, cold and dark above and toward the camera
    x.globalCompositeOperation = 'source-atop';
    x.fillStyle = pwWarRg(x, PW_WAR.FIRE.x + 60, 1120, 760, [[0, 'rgba(255,150,76,0.42)'], [0.35, 'rgba(240,140,80,0.16)'], [1, 'rgba(220,130,80,0)']]); x.fillRect(-400, -300, 1900, 2300);
    x.fillStyle = pwWarLg(x, 0, -300, 0, 900, [[0, 'rgba(20,26,36,0.55)'], [1, 'rgba(20,26,36,0)']]); x.fillRect(-400, -300, 1900, 1200);
    for (const [x0, x1] of [[-400, 160], [1500, 900]]) { x.fillStyle = pwWarLg(x, x0, 0, x1, 0, [[0, 'rgba(18,22,30,0.5)'], [1, 'rgba(18,22,30,0)']]); x.fillRect(Math.min(x0, x1), -300, Math.abs(x1 - x0), 2300); }
    x.globalCompositeOperation = 'source-over';
    // ------------------------------------------------ heaps at the feet of the near buildings, and what people dropped
    pwWarRubble(x, rngFrom(51), 96, 1352, 330, 150, { skew: -0.25, beams: 4 });
    pwWarRubble(x, rngFrom(53), 1010, 1350, 300, 120, { skew: 0.3, beams: 3 });
    pwWarRubble(x, rngFrom(55), -250, 1500, 380, 210, { beams: 3 });
    pwWarRubble(x, rngFrom(57), 1370, 1520, 360, 200, { beams: 3 });
    // papers blown along the street
    { const rr = rngFrom(71); for (let i = 0; i < 30; i++) { const z = 2 + rr() * rr() * 11, xm = (rr() - 0.5) * 6.4, p = G(xm, z), s = pwWarGs(z); pwWarPaper(x, p[0], p[1], s * (0.1 + rr() * 0.05), rr() * 3, 0.3 + 0.1 * rr(), rr() < 0.25 ? '#c8bea2' : rr() < 0.5 ? '#bcc4c8' : '#d6d0c0'); } }
    pwWarProp(x, -2.05, 5.4, pwWarChair, { shw: 60, flip: true });
    pwWarProp(x, 2.05, 6.3, pwWarWheel, { shw: 30 });
    pwWarProp(x, 1.5, 3.55, pwWarSuitcase, { shw: 52 });
    pwWarProp(x, -1.55, 3.9, pwWarTeddy, { shw: 24 });
    pwWarProp(x, -1.1, 2.75, pwWarShoe, { shw: 13, rot: -0.06 });
    pwWarProp(x, 0.62, 4.9, pwWarKettle, { shw: 20 });
    pwWarProp(x, 1.75, 2.45, pwWarPack, { shw: 24, flip: true });
    pwWarProp(x, -2.2, 3.0, pwWarPot, { shw: 28 });
    pwWarProp(x, 0.15, 7.6, pwWarBooks, { shw: 24 });
    pwWarProp(x, -2.6, 2.1, pwWarShoe, { shw: 13, flip: true, s: 1.5, rot: 0.3 });
    // a family photograph in its frame, glass cracked, face up in the dust
    { const q = pwWarFlat(-0.35, 4.55, 0.34, 0.44, 0.35); x.fillStyle = '#14171c'; pwWarPoly(x, [q(0, 0), q(1, 0), q(1, 1), q(0, 1)].map(p => [p[0] + 3, p[1] + 4])); x.fill(); x.fillStyle = '#5a4630'; pwWarPoly(x, [q(0, 0), q(1, 0), q(1, 1), q(0, 1)]); x.fill(); x.fillStyle = '#d8ceb6'; pwWarPoly(x, [q(0.1, 0.1), q(0.9, 0.1), q(0.9, 0.9), q(0.1, 0.9)]); x.fill(); x.fillStyle = '#93a09e'; pwWarPoly(x, [q(0.2, 0.2), q(0.8, 0.2), q(0.8, 0.8), q(0.2, 0.8)]); x.fill();
        x.fillStyle = '#4a4440'; for (const [u, v, s] of [[0.36, 0.5, 5], [0.56, 0.52, 5.4], [0.47, 0.36, 3.6]]) { const p = q(u, v); x.beginPath(); x.ellipse(p[0], p[1], s, s * 0.5, 0, 0, TAU); x.fill(); }
        x.strokeStyle = 'rgba(240,244,244,0.7)'; x.lineWidth = 1; const cc = q(0.6, 0.4); for (const [u, v] of [[0.1, 0.2], [0.9, 0.15], [0.85, 0.9], [0.3, 0.9], [0.1, 0.6]]) { const p = q(u, v); x.beginPath(); x.moveTo(cc[0], cc[1]); x.lineTo(p[0], p[1]); x.stroke(); } }
    // dust over everything that lies low
    x.globalCompositeOperation = 'source-atop'; x.fillStyle = pwWarLg(x, 0, 1560, 0, 2000, [[0, 'rgba(22,26,34,0)'], [1, 'rgba(22,26,34,0.25)']]); x.fillRect(-400, 1560, 1900, 460); x.globalCompositeOperation = 'source-over';
    return PW_WAR.cache.side = c;
}
// ============================================================================ the living parts of the street
// a distant person: feet (x, y), height h px, walk phase ph. Small, soft, unarmed: a coat, a head, a bundle or a child's hand
function pwWarPerson(ctx, x, y, h, ph, o = {}) {
    const d = o.dir ?? 1, st = o.stoop ?? 0, c = o.col || '#252a32', k = o.still ? 0 : 1, sw = Math.sin(ph), hip = -h * 0.47, sh = -h * 0.8, lean = st * h * 0.14 + 0.035 * h * k * (o.run ? 2 : 1);
    ctx.save(); ctx.translate(x, y - Math.abs(Math.cos(ph)) * h * 0.022 * k); ctx.scale(d, 1); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    ctx.strokeStyle = c; ctx.fillStyle = c; ctx.lineWidth = h * (o.child ? 0.1 : 0.085);
    for (const s of [1, -1]) { const a = sw * s * (o.run ? 0.62 : 0.4) * k, kx = Math.sin(a) * h * 0.23, ky = hip + Math.cos(a) * h * 0.235, a2 = a - Math.max(0, -s * Math.cos(ph)) * 0.75 * k; ctx.beginPath(); ctx.moveTo(0, hip); ctx.lineTo(kx, ky); ctx.lineTo(kx + Math.sin(a2) * h * 0.24, Math.min(0, ky + Math.cos(a2) * h * 0.24)); ctx.stroke(); }
    const hem = hip + h * (o.skirt ? 0.3 : 0.1);
    ctx.beginPath(); ctx.moveTo(-h * 0.1 + lean, sh); ctx.quadraticCurveTo(lean, sh - h * 0.05, h * 0.1 + lean, sh); ctx.quadraticCurveTo(h * 0.14, hip, h * (o.skirt ? 0.17 : 0.12) + sw * h * 0.02, hem); ctx.lineTo(-h * (o.skirt ? 0.16 : 0.12) + sw * h * 0.02, hem); ctx.quadraticCurveTo(-h * 0.13, hip, -h * 0.1 + lean, sh); ctx.fill();
    const hx = lean * 1.4 + h * 0.02, hy = -h * 0.91 + st * h * 0.07;
    ctx.beginPath(); ctx.ellipse(hx, hy, h * 0.066, h * 0.076, 0, 0, TAU); ctx.fill();
    if (o.scarf) { ctx.beginPath(); ctx.ellipse(hx - h * 0.02, hy + h * 0.03, h * 0.085, h * 0.09, 0, 0, TAU); ctx.fill(); }
    ctx.lineWidth = h * 0.065;
    if (o.bundle) { ctx.beginPath(); ctx.moveTo(lean, sh + h * 0.05); ctx.lineTo(h * 0.12 + lean, sh + h * 0.2); ctx.stroke(); ctx.fillStyle = o.bundleCol || '#8a8272'; ctx.beginPath(); ctx.ellipse(h * 0.11 + lean, sh + h * 0.17, h * 0.115, h * 0.085, -0.4, 0, TAU); ctx.fill(); }
    else { const a = -sw * (o.run ? 0.8 : 0.45) * k + (o.reach ?? 0); ctx.beginPath(); ctx.moveTo(lean, sh + h * 0.05); ctx.lineTo(lean + Math.sin(a) * h * 0.17, sh + h * 0.05 + Math.cos(a) * h * 0.17); ctx.lineTo(lean + Math.sin(a + 0.3) * h * 0.33, sh + h * 0.05 + Math.cos(a + 0.3) * h * 0.3); ctx.stroke();
        if (o.stick) { ctx.lineWidth = h * 0.03; ctx.beginPath(); ctx.moveTo(lean + Math.sin(a + 0.3) * h * 0.33, sh + h * 0.05 + Math.cos(a + 0.3) * h * 0.3); ctx.lineTo(h * 0.3 + sw * h * 0.06, 0); ctx.stroke(); }
        if (o.bag) { ctx.fillStyle = o.bagCol || '#6c6a62'; const bx = lean + Math.sin(a + 0.3) * h * 0.33, by = sh + h * 0.05 + Math.cos(a + 0.3) * h * 0.3; ctx.fillRect(bx - h * 0.07, by, h * 0.14, h * 0.16); } }
    // the fire catches one edge
    if (o.rim) { ctx.strokeStyle = `rgba(255,170,100,${o.rim})`; ctx.lineWidth = Math.max(1, h * 0.022); const rs = -d; ctx.beginPath(); ctx.ellipse(hx, hy, h * 0.066, h * 0.076, 0, rs > 0 ? -1.2 : Math.PI - 1.2, rs > 0 ? 1.2 : Math.PI + 1.2); ctx.stroke(); ctx.beginPath(); ctx.moveTo(rs * h * 0.105 + lean, sh + h * 0.02); ctx.quadraticCurveTo(rs * h * 0.145, hip, rs * h * 0.125, hem); ctx.stroke(); }
    ctx.restore();
}
function pwWarPeople(ctx, t, o = {}) {
    const tp = t + (o.tPeople || 0), a0 = o.a ?? 1, bt = 0.47;
    ctx.save(); ctx.globalAlpha = 0.92 * a0;
    // an old man with a stick, far back, going left, stopping to look behind him
    { const T = 44, u = pwWarWrap((tp + 9) / T, 1), stop = smooth(Math.sin(tp * 0.33) * 2 + 0.2), xx = lerp(760, 330, u) + 5 * Math.sin(tp * 0.33), z = 25.5, y = PW_WAR.VP.y + 1.5 * pwWarGs(z); pwWarPerson(ctx, xx, y, 1.62 * pwWarGs(z), tp * 3.2 * (1 - 0.7 * stop), { dir: -1, stoop: 0.8, stick: true, col: '#3a3e46', rim: 0.35, still: stop > 0.9 }); }
    // a woman with a bundle in her arms and a child by the hand, hurrying across to the right
    { const T = 15, u = pwWarWrap((tp + 6.2) / T, 1), xx = lerp(318, 800, u), z = 21.5, s = pwWarGs(z), y = PW_WAR.VP.y + 1.5 * s, ph = tp * TAU / bt / 2;
        pwWarPerson(ctx, xx - 0.62 * s, y + 1, 1.12 * s, ph * 1.5 + 1, { child: true, run: true, reach: -1.5, col: '#2c3038', rim: 0.5 });
        pwWarPerson(ctx, xx, y, 1.66 * s, ph, { bundle: true, skirt: true, scarf: true, rim: 0.55, bundleCol: '#948a76' });
        ctx.strokeStyle = '#252a32'; ctx.lineWidth = s * 0.09; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(xx - 0.08 * s, y - 1.2 * s); ctx.lineTo(xx - 0.42 * s, y - 0.86 * s); ctx.stroke(); }
    // two people, one holding the other up, limping slowly across the far end of the street
    { const T = 80, u = pwWarWrap((tp + 30) / T, 1), z = 23.5, s = pwWarGs(z), xx = lerp(790, 310, u), y = PW_WAR.VP.y + 1.5 * s, ph = tp * 2.6, bob = 0.03 * s * Math.sin(ph);
        pwWarPerson(ctx, xx + 0.4 * s, y, 1.6 * s, ph + 2.2, { dir: -1, stoop: 1, col: '#343943', rim: 0.45, reach: 0.5 });
        pwWarPerson(ctx, xx, y, 1.74 * s, ph, { dir: -1, col: '#262b33', rim: 0.5, skirt: true, scarf: true, reach: 0.9 });
        ctx.strokeStyle = '#262b33'; ctx.lineWidth = s * 0.11; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(xx - 0.02 * s, y - 1.36 * s + bob); ctx.quadraticCurveTo(xx + 0.2 * s, y - 1.42 * s, xx + 0.42 * s, y - 1.2 * s - bob); ctx.stroke(); }
    // someone running the other way with a bag
    { const T = 23, u = pwWarWrap((tp + 15) / T, 1), xx = lerp(800, 300, u), z = 18.5, s = pwWarGs(z); pwWarPerson(ctx, xx, PW_WAR.VP.y + 1.5 * s, 1.75 * s, tp * 9, { dir: -1, run: true, bag: true, rim: 0.3, col: '#20252c' }); }
    ctx.restore();
}
// someone sitting on the heap on the left, bent over, rocking a little (drawn in front of the buildings)
function pwWarSitter(ctx, t) {
    const x = 338, y = 1200, s = 56, rk = 0.05 * Math.sin(t * 1.1) + 0.02 * Math.sin(t * 2.7), c = '#2a2f38';
    ctx.save(); ctx.translate(x, y); ctx.fillStyle = c; ctx.strokeStyle = c; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    ctx.lineWidth = s * 0.17; ctx.beginPath(); ctx.moveTo(-s * 0.05, -s * 0.2); ctx.lineTo(s * 0.34, -s * 0.3); ctx.lineTo(s * 0.4, s * 0.08); ctx.stroke();                 // legs
    ctx.save(); ctx.translate(-s * 0.05, -s * 0.2); ctx.rotate(0.5 + rk);
    ctx.beginPath(); ctx.moveTo(-s * 0.16, 0); ctx.quadraticCurveTo(-s * 0.2, -s * 0.5, -s * 0.02, -s * 0.66); ctx.quadraticCurveTo(s * 0.16, -s * 0.6, s * 0.15, 0); ctx.closePath(); ctx.fill();       // back
    ctx.beginPath(); ctx.ellipse(s * 0.1, -s * 0.72, s * 0.105, s * 0.12, 0.3, 0, TAU); ctx.fill();                                                                           // head, in the hands
    ctx.lineWidth = s * 0.1; ctx.beginPath(); ctx.moveTo(s * 0.02, -s * 0.52); ctx.lineTo(s * 0.26, -s * 0.36); ctx.lineTo(s * 0.17, -s * 0.66); ctx.stroke();
    ctx.strokeStyle = 'rgba(255,170,100,0.5)'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(-s * 0.17, -s * 0.05); ctx.quadraticCurveTo(-s * 0.2, -s * 0.5, -s * 0.03, -s * 0.66); ctx.stroke();
    ctx.restore(); ctx.restore();
}
// a curtain blowing out of a broken window
function pwWarCurtain(ctx, t, C, calm) {
    const F = C.F, n = 9, g = 0.3 + 0.4 * (0.5 + 0.5 * Math.sin(t * 0.9 * calm + C.seed)) + 0.18 * Math.sin(t * 2.3 * calm + C.seed * 2.1), L = C.hh * 0.92, e0 = [], e1 = [];
    for (let i = 0; i <= n; i++) { const v = i / n, bl = g * C.out * v * v, fl = 0.05 * Math.sin(t * 3.1 * calm - v * 5 + C.seed) * v; e0.push(F.P(C.m + fl - bl * 0.25, C.h + C.hh - L * v * (1 - 0.14 * g * v), 0.15 - bl * 1.6)); e1.push(F.P(C.m + C.w * (1 - 0.25 * v) + fl * 1.4 - bl * 0.2, C.h + C.hh - L * v * (0.95 - 0.2 * g * v), 0.15 - bl * 1.5 - 0.1 * v)); }
    const pts = e0.concat([[lerp(e0[n][0], e1[n][0], 0.3), e0[n][1] - 9], [lerp(e0[n][0], e1[n][0], 0.55), e1[n][1] + 6], [lerp(e0[n][0], e1[n][0], 0.8), e1[n][1] - 12]], e1.slice().reverse());
    ctx.fillStyle = pwWarLg(ctx, e0[0][0], 0, e1[0][0] + (e1[0][0] - e0[0][0]) * 0.1, 0, [[0, pwWarSh(C.c, 0.3)], [0.4, col(C.c)], [0.7, pwWarSh(C.c, 0.22)], [1, pwWarTi(C.c, 0.2)]]); pwWarPoly(ctx, pts); ctx.fill();
    ctx.strokeStyle = pwWarSh(C.c, 0.5, 0.55); ctx.lineWidth = 1.2; for (const u of [0.3, 0.62]) { ctx.beginPath(); for (let i = 0; i <= n; i++) { const px = lerp(e0[i][0], e1[i][0], u + 0.04 * Math.sin(i * 0.9)), py = lerp(e0[i][1], e1[i][1], u); if (i) ctx.lineTo(px, py); else ctx.moveTo(px, py); } ctx.stroke(); }
    ctx.fillStyle = 'rgba(22,26,34,0.3)'; pwWarPoly(ctx, [e0[0], e1[0], e1[2], e0[2]]); ctx.fill();
}
function pwWarLive(ctx, t, calm, wind) {
    const tc = t * calm;
    // cables: sagging, swaying; loose ends swinging
    ctx.lineCap = 'round'; ctx.strokeStyle = '#1b1f26';
    for (const [x0, y0, x1, y1, sag, lw, sd] of PW_WAR.cable) { ctx.lineWidth = lw; ctx.beginPath(); ctx.moveTo(x0, y0); ctx.quadraticCurveTo((x0 + x1) / 2 + 7 * Math.sin(tc * 0.5 + sd), (y0 + y1) / 2 + sag * 2 * (1 + 0.04 * Math.sin(tc * 0.7 + sd * 2)), x1, y1); ctx.stroke(); }
    for (const [x0, y0, L, lw, sd] of (PW_WAR.dangle || [])) { const a = 0.2 * Math.sin(tc * 1.1 + sd) + 0.09 * Math.sin(tc * 2.3 + sd * 1.7) + wind * 0.002; ctx.lineWidth = lw; ctx.beginPath(); ctx.moveTo(x0, y0); ctx.quadraticCurveTo(x0 + Math.sin(a * 0.4) * L * 0.5, y0 + L * 0.5, x0 + Math.sin(a) * L, y0 + Math.cos(a) * L); ctx.stroke(); }
    // the lamp's broken head hanging from the arm by its wire
    if (PW_WAR.lamp) { const P = PW_WAR.lamp, s = P.s, a = 0.16 * Math.sin(tc * 0.9 + 1) + 0.06 * Math.sin(tc * 2.1); ctx.save(); ctx.translate(P.x, P.y); ctx.rotate(a); ctx.strokeStyle = '#1b1f26'; ctx.lineWidth = 1.4; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, s * 0.5); ctx.stroke();
        ctx.translate(0, s * 0.5); ctx.rotate(0.5); ctx.fillStyle = '#2b3037'; pwWarPoly(ctx, [[-s * 0.1, 0], [s * 0.1, 0], [s * 0.3, s * 0.34], [-s * 0.3, s * 0.34]]); ctx.fill(); ctx.fillStyle = 'rgba(180,196,204,0.5)'; pwWarPoly(ctx, [[-s * 0.26, s * 0.34], [-s * 0.05, s * 0.34], [-s * 0.14, s * 0.5]]); ctx.fill(); ctx.strokeStyle = 'rgba(255,186,124,0.55)'; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.moveTo(-s * 0.1, 0); ctx.lineTo(-s * 0.3, s * 0.34); ctx.stroke(); ctx.restore(); }
    for (const C of PW_WAR.curt) pwWarCurtain(ctx, t, C, calm);
    // the awning's last strips of cloth
    for (const R of PW_WAR.rag) { for (let i = 0; i < R.n; i++) { const u0 = i / R.n, u1 = (i + 0.86) / R.n, x0 = lerp(R.a[0], R.b[0], u0), y0 = lerp(R.a[1], R.b[1], u0), x1 = lerp(R.a[0], R.b[0], u1), y1 = lerp(R.a[1], R.b[1], u1), L = R.len * (0.45 + 0.9 * hash(i * 7.7 + R.seed)), sw = (10 * Math.sin(tc * 1.7 + i * 1.3) + 5 * Math.sin(tc * 3.9 + i * 2.2)) * L / 60;
        ctx.fillStyle = i % 2 ? R.c : R.c2; ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1); ctx.quadraticCurveTo(x1 + sw * 0.4, y1 + L * 0.5, x1 + sw - 3, y1 + L); ctx.lineTo((x0 + x1) / 2 + sw, (y0 + y1) / 2 + L * 0.78); ctx.lineTo(x0 + sw + 2, y0 + L * 0.94); ctx.quadraticCurveTo(x0 + sw * 0.4, y0 + L * 0.5, x0, y0); ctx.fill(); ctx.fillStyle = 'rgba(22,26,34,0.25)'; ctx.fillRect(x0, y0, x1 - x0, 5); } }
    // broken glass catching the fire now and then
    for (let i = 0; i < PW_WAR.glint.length; i++) { const g = PW_WAR.glint[i], k = Math.pow(0.5 + 0.5 * Math.sin(tc * (0.9 + i * 0.23) + i * 2.1), 10); if (k > 0.02 && i < 8) glow(ctx, g[0], g[1], 5 + g[2] * 2, '#ffd9a8', 0.6 * k); }
}
function pwWarShaft() {            // a soft beam sprite: bright core, fading along its length
    if (PW_WAR.cache.shaft) return PW_WAR.cache.shaft;
    const c = mkCanvas(64, 256), x = c.getContext('2d'); x.fillStyle = pwWarLg(x, 0, 0, 64, 0, [[0, 'rgba(255,255,255,0)'], [0.35, 'rgba(255,255,255,0.7)'], [0.6, 'rgba(255,255,255,1)'], [1, 'rgba(255,255,255,0)']]); x.fillRect(0, 0, 64, 256);
    x.globalCompositeOperation = 'destination-in'; x.fillStyle = pwWarLg(x, 0, 0, 0, 256, [[0, 'rgba(0,0,0,0)'], [0.2, 'rgba(0,0,0,1)'], [0.7, 'rgba(0,0,0,0.6)'], [1, 'rgba(0,0,0,0)']]); x.fillRect(0, 0, 64, 256);
    x.globalCompositeOperation = 'source-in'; x.fillStyle = '#ece0c2'; x.fillRect(0, 0, 64, 256);
    return PW_WAR.cache.shaft = c;
}
function pwWarShafts(ctx, t, a0, calm = 1) {
    if (a0 <= 0.004) return; const sp = pwWarShaft();
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    for (const [x0, w, L, ph] of [[720, 150, 1500, 0], [930, 96, 1560, 2.1], [560, 80, 1380, 4.0], [1090, 180, 1700, 1.2], [330, 110, 1300, 3.1]]) {
        ctx.save(); ctx.translate(x0 + 14 * Math.sin(t * 0.07 * calm + ph), 40); ctx.rotate(0.33); ctx.globalAlpha = a0 * (0.6 + 0.4 * Math.sin(t * 0.23 * calm + ph)) * (0.8 + 0.2 * fbm(t * 0.5 * calm, ph)); ctx.drawImage(sp, -w / 2, 0, w, L); ctx.restore(); }
    ctx.restore();
}
function pwWarBlastK(tau) { return tau < 0 ? 0 : clamp(tau / 0.04) * (Math.exp(-Math.max(0, tau - 0.04) / 0.2) * 0.9 + 0.22 * Math.exp(-tau / 1.6)); }
// the part of the explosion that is behind the skyline: bloom, fireball, the dark column that follows
function pwWarBlastBehind(ctx, t, tau, bx, by) {
    if (tau < 0) return; const k = pwWarBlastK(tau), core = clamp(tau / 0.03) * Math.exp(-tau / 0.09);
    glow(ctx, bx, by, 380 + 900 * easeOut(clamp(tau / 0.2)), '#ff9a48', clamp(k * 1.2)); glow(ctx, bx, by + 20, 240 + 300 * core, '#ffd9a0', clamp(core * 1.4 + k * 0.4)); glow(ctx, bx, by + 30, 90 + 200 * core, '#fff6e0', clamp(core * 1.6));
    // the fireball rolls up and darkens into smoke
    ctx.save();
    for (let i = 0; i < 13; i++) { const born = 0.05 + i * 0.07, age = tau - born; if (age <= 0) continue; const r1 = hash(i * 3.3 + 1), r2 = hash(i * 5.1 + 2), rise = (300 + 240 * r1) * (1 - Math.exp(-age / (1.1 + r2))) + age * 16, w = (70 + 60 * r2) + (210 + 100 * r1) * (1 - Math.exp(-age / 1.0)), px = bx + (r1 - 0.5) * 120 + age * 22 + Math.sin(i * 2.4 + age) * 18, py = by + 60 - rise, hot = Math.exp(-age / 0.28);
        ctx.globalAlpha = clamp(age / 0.12) * 0.94; ctx.drawImage(pwWarPuff(i % 4, 1, '#7c685a', '#3c3638', '#191a1f'), px - w / 2, py - w / 2, w, w);
        if (hot > 0.03) { ctx.globalAlpha = clamp(hot * 0.9); ctx.drawImage(pwWarPuff(i % 4, 1, '#ffe2a8', '#ff9a40', '#a8401c'), px - w / 2, py - w / 2, w, w); } }
    ctx.restore();
    if (tau < 1.2) glow(ctx, bx, by + 70, 260, '#ff8a3a', 0.7 * Math.exp(-tau / 0.5));
}
// ============================================================================ pwWarBack
// o.blast 0..1 (flash lighting the scene; derived from o.tBlast when absent), o.blastX, o.tBlast (time of the distant
// explosion: draws its bloom and column behind the skyline), o.dust 0..1, o.calm (ambient motion scale, default 1),
// o.pan (px; the layers slide by different amounts), o.people (false to hide), o.tPeople (time offset for the walkers),
// o.shafts (0..1, default 1), o.wind (px/s, default 26; sign = direction)
function pwWarBack(ctx, t, o = {}) {
    const calm = o.calm ?? 1, pan = o.pan || 0, dust = clamp(o.dust || 0), tau = o.tBlast == null ? -1 : t - o.tBlast, blast = clamp(o.blast ?? pwWarBlastK(tau)), wind = o.wind ?? 26;
    const Fi = PW_WAR.FIRE, bx = o.blastX ?? PW_WAR.BLAST.x, by = PW_WAR.BLAST.y, tc = t * calm, fk = bd2Flick(tc, 3, 1.7), fk2 = bd2Flick(tc, 8, 1.4), DUST = '#b5a27e';
    const at = (k, fn) => { ctx.save(); ctx.translate(-pan * k, 0); fn(); ctx.restore(); };
    ctx.save();
    // ---- sky and its slow smoke
    at(0.35, () => {
        ctx.drawImage(pwWarSkyC(), -600, -450, 2300, 1800);
        pwWarDrift(ctx, tc, { y: -60, h: 300, a: 0.5, n: 6, seed: 11, speed: wind * 0.3, lumpy: 1, col: '#59616b', colM: '#39414c', colD: '#232932', scale: 1.1 });
        { const Su = PW_WAR.SUN; glow(ctx, Su.x, Su.y, 170, '#e8dcc0', 0.22); ctx.fillStyle = pwWarRg(ctx, Su.x, Su.y, 52, [[0, 'rgba(252,246,230,1)'], [0.88, 'rgba(246,238,214,0.96)'], [0.97, 'rgba(240,226,196,0.4)'], [1, 'rgba(236,220,188,0)']]); ctx.beginPath(); ctx.arc(Su.x, Su.y, 52, 0, TAU); ctx.fill(); }
        pwWarDrift(ctx, tc, { y: PW_WAR.SUN.y + 30, h: 130, a: 0.42, n: 6, seed: 12, speed: wind * 0.5, col: '#59616b', scale: 0.8, tall: 0.32 });
        pwWarDrift(ctx, tc, { y: 640, h: 300, a: 0.4, n: 5, seed: 13, speed: wind * 0.42, lumpy: 1, col: '#b9a384', colM: '#7c7872', colD: '#4a5058', scale: 1.0 });
    });
    // ---- the fire behind the town, the far ruins, the columns of smoke
    at(0.6, () => {
        ctx.save(); glow(ctx, Fi.x, Fi.y + 70, 560, '#ff7a2a', 0.5 * fk); glow(ctx, Fi.x - 40, Fi.y + 110, 300, '#ffb060', 0.55 * fk2); glow(ctx, 660, 1150, 240, '#ff7a2a', 0.34 * fk2); glow(ctx, 130, 1150, 300, '#ff7a2a', 0.26 * fk); glow(ctx, 980, 1160, 280, '#ff7a2a', 0.2 * fk2);
        if (blast > 0.004 && tau < 0) glow(ctx, bx, by, 500 + 700 * blast, '#ffa050', blast);
        ctx.restore();
        ctx.drawImage(pwWarDistC(), -200, 600);
        pwWarColumn(ctx, tc, { x: Fi.x - 30, y: 1100, h: 760, w: 150, lean: wind * 9, seed: 21, speed: 0.035, a: 0.85, cl: '#7c6a5c', cm: '#3e3c40', cd: '#1c1f26', n: 11 });
        pwWarColumn(ctx, tc, { x: 668, y: 1110, h: 520, w: 80, lean: wind * 7, seed: 22, speed: 0.045, a: 0.6, cl: '#8a8480', cm: '#55585e', cd: '#30343c', n: 8 });
        pwWarColumn(ctx, tc, { x: 150, y: 1120, h: 600, w: 110, lean: wind * 8, seed: 23, speed: 0.03, a: 0.6, cl: '#6c6660', cm: '#3c3e44', cd: '#20242b', n: 8 });
        pwWarColumn(ctx, tc, { x: 960, y: 1130, h: 560, w: 100, lean: wind * 8, seed: 24, speed: 0.032, a: 0.5, cl: '#77726c', cm: '#484a50', cd: '#262a32', n: 8 });
        // the fire licks up behind the roofs; embers climb
        ctx.save(); glow(ctx, Fi.x - 10, Fi.y + 40, 170 * fk, '#ffc27a', 0.5 * fk); glow(ctx, Fi.x + 60, Fi.y + 70, 120 * fk2, '#ffd9a0', 0.4 * fk2);
        for (let i = 0; i < 30; i++) { const u = pwWarWrap(tc * (0.05 + 0.05 * hash(i * 2.1)) + hash(i * 7.7), 1), ex = Fi.x - 90 + 200 * hash(i * 3.3) + u * u * wind * 6 + 16 * Math.sin(u * 9 + i), ey = Fi.y + 60 - u * (300 + 300 * hash(i * 5.9)), a = Math.sin(Math.PI * u) * (0.5 + 0.5 * Math.sin(tc * 7 + i)); glow(ctx, ex, ey, 5 + 5 * hash(i), '#ffb060', a); }
        ctx.restore();
        pwWarBlastBehind(ctx, t, tau, bx, by);
    });
    // ---- the wall that closes the street, in the fire's haze
    at(0.85, () => {
        pwWarDrift(ctx, tc, { y: 1040, h: 160, a: 0.5, n: 5, seed: 31, speed: wind * 0.5, col: '#d8a878', scale: 0.7, x0: -300, x1: 1400 });
        ctx.drawImage(pwWarFarC(), 90, 730, 900, 520);
        // the glow breathes on its upper edges
        ctx.save(); ctx.globalCompositeOperation = 'source-atop'; ctx.restore();
    });
    at(1, () => {
        ctx.drawImage(pwWarGroundC(), -400, 1150);
        // the puddle shivers
        if (PW_WAR.puddle) { ctx.save(); pwWarPoly(ctx, PW_WAR.puddle); ctx.clip(); ctx.globalCompositeOperation = 'lighter'; for (let i = 0; i < 7; i++) { const y = 1206 + i * i * 4.6 + 3 * Math.sin(tc * 1.3 + i), xx = 640 + 40 * Math.sin(i * 2.2) + 10 * Math.sin(tc * 0.8 + i * 1.7); ctx.fillStyle = `rgba(255,${170 + i * 8},${110 + i * 14},${(0.16 + 0.1 * Math.sin(tc * 2.1 + i * 2)) * fk})`; ctx.beginPath(); ctx.ellipse(xx, y, 30 + i * 9, 1.2 + i * 0.5, 0, 0, TAU); ctx.fill(); } ctx.restore(); }
        if (o.people !== false) pwWarPeople(ctx, tc, o);
        // haze lying in the square and drifting up the street between the far wall and the nearer houses
        pwWarDrift(ctx, tc, { y: 1150, h: 90, a: 0.55, n: 6, seed: 41, speed: wind * 0.7, col: '#c9a880', scale: 0.55, x0: 0, x1: 1100 });
        pwWarDrift(ctx, tc, { y: 1020, h: 200, a: 0.3, n: 4, seed: 42, speed: wind * 0.6, col: '#8e8f90', scale: 0.8, x0: -200, x1: 1300 });
        if (dust > 0.004) { ctx.fillStyle = col(DUST, clamp(dust * 1.15)); ctx.fillRect(-900, -700, 2900, 3100); }
        ctx.drawImage(pwWarSideC(), -400, -300, 1900, 2300);
        pwWarSitter(ctx, tc);
        pwWarLive(ctx, t, calm, wind);
        // the lane on the left breathes orange onto the ground; the fire's flicker reaches down the street
        ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.translate(240, 1272); ctx.scale(1, 0.24); ctx.fillStyle = pwWarRg(ctx, 0, 0, 240, [[0, `rgba(255,140,60,${clamp(0.22 * fk2)})`], [1, 'rgba(255,140,60,0)']]); ctx.fillRect(-240, -240, 480, 480); ctx.restore();
        ctx.save(); ctx.globalCompositeOperation = 'soft-light'; ctx.fillStyle = pwWarRg(ctx, Fi.x + 40, 1130, 900, [[0, `rgba(255,150,70,${clamp(0.34 + 1.6 * (fk - 1))})`], [0.5, `rgba(255,150,70,${clamp(0.12 + 0.6 * (fk - 1))})`], [1, 'rgba(255,150,70,0)']]); ctx.fillRect(Fi.x - 860, 230, 1800, 1800); ctx.restore();
        // smoke and dust between the houses, low drifts on the road, sun shafts
        pwWarDrift(ctx, tc, { y: 900, h: 420, a: 0.26, n: 5, seed: 51, speed: wind * 0.9, col: '#8a8d90', scale: 1.1 });
        pwWarDrift(ctx, tc, { y: 1290, h: 110, a: 0.36, n: 6, seed: 52, speed: wind * 1.3, col: '#c3b08c', scale: 0.75, tall: 0.6 });
        pwWarDrift(ctx, tc, { y: 1560, h: 200, a: 0.2, n: 5, seed: 53, speed: wind * 1.8, col: '#b9aa8c', scale: 1.2, tall: 0.5 });
        pwWarShafts(ctx, t, 0.16 * (o.shafts ?? 1) * (1 - 0.5 * dust), calm);
        // the flash of the distant explosion on everything
        if (blast > 0.004) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = pwWarRg(ctx, bx, by, 1700, [[0, `rgba(255,170,90,${0.42 * blast})`], [0.3, `rgba(255,130,60,${0.26 * blast})`], [1, `rgba(200,90,40,${0.06 * blast})`]]); ctx.fillRect(-900, -700, 2900, 3100);
            ctx.globalCompositeOperation = 'soft-light'; ctx.fillStyle = `rgba(255,150,70,${0.6 * blast})`; ctx.fillRect(-900, -700, 2900, 3100); ctx.restore(); }
        if (dust > 0.004) { ctx.fillStyle = pwWarLg(ctx, 0, 300, 0, 1900, [[0, col(DUST, 0.72 * dust)], [0.5, col(DUST, 0.6 * dust)], [1, col(pwWarHex(mix(DUST, '#6c6a66', 0.5)), 0.4 * dust)]]); ctx.fillRect(-900, -700, 2900, 3100);
            pwWarDrift(ctx, tc, { y: 900, h: 1500, a: 0.7 * dust, n: 9, seed: 61, speed: wind * 3, col: '#d8c8a4', scale: 1.6 }); }
    });
    ctx.restore();
}
// ============================================================================ pwWarFg (out-of-focus edges; draw through soft())
function pwWarFg(ctx, t, o = {}) {
    const calm = o.calm ?? 1, tc = t * calm, r = rngFrom(1313), dk = '#161a21', blast = clamp(o.blast || 0), rim = pwWarHex(mix('#c98a5a', '#ffc080', blast));
    ctx.save(); ctx.lineJoin = 'round'; ctx.lineCap = 'round';
    // left: the broken end of a brick wall. Its edge steps in brick-sized teeth, the courses are bold enough to survive
    // the 4x soft() blur, the fire rims the break, and bent reinforcing bars stick out of it
    ctx.save(); ctx.translate(-70, 120);
    { const CH = 66, BW = 138, y0 = 548, nC = 24, prof = y => 34 + 262 * Math.pow(clamp((y - 560) / 1400), 0.78), ex = [], edge = [];
        for (let j = 0; j < nC; j++) { const y = y0 + j * CH; ex.push(Math.round(prof(y + CH / 2) + (j % 2 ? 26 : -26) + (hash(j * 3.71 + 5) - 0.5) * 44 - (hash(j * 1.93 + 2) < 0.22 ? 56 : 0))); }
        edge.push([-300, y0 - 70], [-150, y0 - 70], [-150, y0 - 26], [-64, y0 - 26], [-64, y0]); for (let j = 0; j < nC; j++) edge.push([ex[j], y0 + j * CH], [ex[j], y0 + (j + 1) * CH]);
        const body = [[-300, 2200]].concat(edge, [[ex[nC - 1], 2200]]);
        ctx.fillStyle = pwWarLg(ctx, -200, 0, 320, 0, [[0, '#0e1116'], [0.45, '#1b1b20'], [1, '#33292a']]); pwWarPoly(ctx, body); ctx.fill();
        ctx.save(); pwWarPoly(ctx, body); ctx.clip();
        // bricks: every one a slightly different burnt red, brightest near the break
        for (let j = -2; j < nC; j++) { const y = y0 + j * CH, xe = ex[clamp(j, 0, nC - 1)]; for (let i = 0; i < 4; i++) { const bx = xe - (i + 1) * BW + (j % 2 ? BW / 2 : 0) + BW, h1 = hash(j * 7.3 + i * 3.1), near = Math.pow(1 - i / 4, 1.5); if (bx + BW < -120) continue;
                ctx.fillStyle = col(mix(mix('#3c2b29', '#6a4638', h1), '#8a5a44', 0.5 * near * blast), 0.25 + 0.7 * near); ctx.fillRect(bx - BW, y, BW, CH); } }
        // mortar
        ctx.strokeStyle = 'rgba(132,124,112,0.6)'; ctx.lineWidth = 8;
        for (let j = -2; j <= nC; j++) { const y = y0 + j * CH, xe = ex[clamp(j, 0, nC - 1)]; ctx.beginPath(); ctx.moveTo(-320, y); ctx.lineTo(340, y); ctx.stroke(); for (let i = 0; i < 4; i++) { const bx = xe - i * BW + (j % 2 ? BW / 2 : 0); ctx.beginPath(); ctx.moveTo(bx, y); ctx.lineTo(bx, y + CH); ctx.stroke(); } }
        // it falls into shadow away from the break
        ctx.fillStyle = pwWarLg(ctx, -260, 0, 300, 0, [[0, 'rgba(12,14,19,0.96)'], [0.5, 'rgba(12,14,19,0.6)'], [1, 'rgba(12,14,19,0)']]); ctx.fillRect(-400, 300, 800, 2000);
        ctx.restore();
        // the broken face catches the fire: a pale band of raw brick, then the rim
        ctx.lineJoin = 'miter'; ctx.strokeStyle = col(mix('#7a5a4a', '#c48a60', blast), 0.5); ctx.lineWidth = 16; ctx.save(); pwWarPoly(ctx, body); ctx.clip(); pwWarPoly(ctx, edge, false); ctx.stroke(); ctx.restore();
        ctx.strokeStyle = col(rim, 0.55 + 0.4 * blast); ctx.lineWidth = 5; pwWarPoly(ctx, edge, false); ctx.stroke(); ctx.lineJoin = 'round';
        // bent rebar out of the break
        for (const [j, L, bnd, lw] of [[3, 150, 96, 10], [8, 120, -64, 9], [9, 96, 110, 9], [14, 170, 120, 11], [19, 130, 84, 10]]) { const bx = ex[j], by = y0 + (j + 0.5) * CH, sw = 4 * Math.sin(tc * 0.8 + j);
            const path = () => { ctx.beginPath(); ctx.moveTo(bx - 34, by); ctx.lineTo(bx + L * 0.5, by - 6); ctx.quadraticCurveTo(bx + L * 0.92, by - 10, bx + L + sw, by + bnd); };
            ctx.strokeStyle = '#17120f'; ctx.lineWidth = lw; path(); ctx.stroke(); ctx.save(); ctx.translate(-1.5, -3); ctx.strokeStyle = col(rim, 0.6); ctx.lineWidth = lw * 0.3; path(); ctx.stroke(); ctx.restore(); }
    }
    ctx.restore();
    // right: the other side of the breach, a thin strip of wall down the frame edge. A slatted shutter still hangs from
    // its top hinge on that wall (the lower hinge has torn out), and a cable droops from the wall above it
    { const CH = 66, y0 = -160, nC = 28, ex = [], edge = [];
        for (let j = 0; j < nC; j++) ex.push(Math.round(996 + 62 * smooth(j / 12) + (j % 2 ? 18 : -18) + (hash(j * 2.9 + 11) - 0.5) * 30));
        for (let j = 0; j < nC; j++) edge.push([ex[j], y0 + j * CH], [ex[j], y0 + (j + 1) * CH]);
        const body = edge.concat([[1500, y0 + nC * CH], [1500, y0]]);
        ctx.fillStyle = pwWarLg(ctx, 960, 0, 1200, 0, [[0, '#2e2627'], [0.5, '#17181d'], [1, '#0e1116']]); pwWarPoly(ctx, body); ctx.fill();
        ctx.save(); pwWarPoly(ctx, body); ctx.clip();
        for (let j = 0; j < nC; j++) { const y = y0 + j * CH; for (let i = 0; i < 2; i++) { ctx.fillStyle = col(mix('#30252a', '#4e3832', hash(j * 5.3 + i * 2.1 + 40)), 0.8 - 0.45 * i); ctx.fillRect(ex[j] + i * 138 - (j % 2 ? 69 : 0), y, 138, CH); } }
        ctx.strokeStyle = 'rgba(132,124,112,0.55)'; ctx.lineWidth = 8; for (let j = 0; j <= nC; j++) { const y = y0 + j * CH; ctx.beginPath(); ctx.moveTo(900, y); ctx.lineTo(1500, y); ctx.stroke(); const bx = ex[clamp(j, 0, nC - 1)] + 138 - (j % 2 ? 69 : 0); ctx.beginPath(); ctx.moveTo(bx, y); ctx.lineTo(bx, y + CH); ctx.stroke(); }
        ctx.restore();
        ctx.lineJoin = 'miter'; ctx.strokeStyle = col(rim, 0.32 + 0.4 * blast); ctx.lineWidth = 5; pwWarPoly(ctx, edge, false); ctx.stroke(); ctx.lineJoin = 'round';
        // the cable from the wall
        ctx.strokeStyle = '#0f1217'; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(1040, -40); ctx.quadraticCurveTo(968 + 8 * Math.sin(tc * 0.7), 330, 1016 + 20 * Math.sin(tc * 0.7 + 0.6), 560); ctx.stroke();
        // the shutter: hinge pin on the wall at (hx, hy); it hangs a little open and swings
        const hx = ex[3] + 4, hy = 84, sw = 0.13 + 0.035 * Math.sin(tc * 0.63) + 0.015 * Math.sin(tc * 1.7), SW = 178, SH = 330;
        ctx.strokeStyle = '#0f1217'; ctx.lineWidth = 16; ctx.beginPath(); ctx.moveTo(hx + 40, hy - 6); ctx.lineTo(hx - 14, hy - 6); ctx.stroke();                       // hinge strap bolted to the bricks
        ctx.lineWidth = 12; ctx.beginPath(); ctx.moveTo(ex[7] + 30, hy + 290); ctx.lineTo(ex[7] - 22, hy + 300); ctx.stroke();                                           // the torn lower hinge
        ctx.save(); ctx.translate(hx - 8, hy - 8); ctx.rotate(sw);
        ctx.fillStyle = '#1a1d24'; ctx.fillRect(-SW, 0, SW, SH);
        ctx.fillStyle = '#343a44'; for (let i = 0; i < 8; i++) { if (i === 5) continue; const yy = 26 + i * 36, sk = i === 2 ? 0.1 : 0; ctx.save(); ctx.translate(-SW / 2, yy + 9); ctx.rotate(sk); ctx.fillRect(-SW / 2 + 22, -9, SW - 44, 18); ctx.restore(); }     // slats, one gone, one slipped
        ctx.strokeStyle = '#0f1217'; ctx.lineWidth = 20; ctx.strokeRect(-SW, 0, SW, SH);
        ctx.strokeStyle = col(rim, 0.6 + 0.3 * blast); ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(-SW - 10, -4); ctx.lineTo(-SW - 10, SH + 10); ctx.lineTo(-10, SH + 10); ctx.stroke();
        ctx.restore();
    }
    // bottom right: a heap's shoulder and a bent pipe
    ctx.fillStyle = pwWarLg(ctx, 0, 1640, 0, 1960, [[0, '#262a31'], [1, '#0f1217']]); pwWarPoly(ctx, [[700, 2100], [760, 1900], [820, 1880], [870, 1790], [960, 1770], [1010, 1700], [1090, 1690], [1130, 1640], [1400, 1620], [1400, 2100]]); ctx.fill();
    ctx.strokeStyle = col(rim, 0.4); ctx.lineWidth = 4; pwWarPoly(ctx, [[760, 1900], [820, 1880], [870, 1790], [960, 1770], [1010, 1700], [1090, 1690], [1130, 1640]], false); ctx.stroke();
    ctx.strokeStyle = '#12151b'; ctx.lineWidth = 20; ctx.beginPath(); ctx.moveTo(1120, 1700); ctx.quadraticCurveTo(1000, 1560, 1050, 1440); ctx.stroke(); ctx.strokeStyle = col(rim, 0.35); ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(1108, 1704); ctx.quadraticCurveTo(988, 1560, 1038, 1440); ctx.stroke();
    ctx.restore();
    if (o.ash !== false) pwWarAsh(ctx, t, { n: 9, seed: 99, big: 1, k: 0.8, wind: o.wind, calm, embers: 0, motes: 0, pale: o.pale, avoid: o.avoid });
}
// ============================================================================ pwWarAsh
// o.n flakes (default 70), o.k intensity, o.wind px/s (default 30), o.area [x, y, w, h], o.big (1: only large soft
// flakes, for the foreground), o.embers / o.motes (0..1 share), o.seed
// o.pale (0..1 or true): for ash in front of faces. At 1 every flake is a light colour (no dark greys, which read as
//   moles or bruises on skin) and the opacity drops by a quarter; values between blend toward that.
// o.avoid: [[cx, cy, rx, ry], ...] ellipses in the coordinates the flakes are drawn in (the ctx transform at the call).
//   Flakes, motes and embers whose centre is inside one are not drawn; their alpha ramps up smoothly over the last
//   25 % of the radius (0 at 0.75 r, full at r), so nothing pops as it drifts across the edge.
function pwWarAsh(ctx, t, o = {}) {
    const n = o.n ?? 70, k = o.k ?? 1, wind = o.wind ?? 30, A = o.area || [-80, -80, W + 160, H + 160], r = rngFrom(o.seed || 7373), tc = t * (o.calm ?? 1);
    const pale = o.pale === true ? 1 : clamp(+o.pale || 0), pk = 1 - 0.25 * pale, PALE = ['#e2ddd2', '#d3ccbd', '#c6bfb0', '#d6c6a8', '#ddd6c6'];
    const cols = ['#d9d5cc', '#8f9196', '#35383f', '#c9b596', '#5c5f66'].map((c, i) => pale > 0 ? col(mix(c, PALE[i], pale)) : c), softC = ['#5c5f66', '#8f9196'].map((c, i) => pale > 0 ? pwWarHex(mix(c, PALE[i + 1], pale)) : c);
    const av = o.avoid && o.avoid.length ? o.avoid : null, keep = (x, y) => { if (!av) return 1; let m = 1; for (const e of av) { const dx = (x - e[0]) / e[2], dy = (y - e[1]) / e[3], q = dx * dx + dy * dy; if (q < 1) m = Math.min(m, q <= 0.5625 ? 0 : smooth((Math.sqrt(q) - 0.75) / 0.25)); } return m; };
    if (k <= 0.004) return;
    ctx.save();
    for (let i = 0; i < n; i++) {
        const x0 = r(), y0 = r(), d = o.big ? 0.8 + 0.2 * r() : r(), ph = r() * TAU, fl = 0.8 + r() * 2.6, c = cols[Math.floor(r() * 5)], soft = r() < (o.big ? 0.25 : 0.14), sz = (o.big ? 8 : 1.6) + d * d * (o.big ? 16 : 8.5);
        const fall = (12 + 46 * d) * (0.7 + 0.6 * r()), x = A[0] + pwWarWrap(x0 * A[2] + tc * wind * (0.45 + 1.1 * d) + (18 + 30 * d) * Math.sin(tc * 0.6 * (0.6 + x0) + ph), A[2]), y = A[1] + pwWarWrap(y0 * A[3] + tc * fall + 12 * Math.sin(tc * 0.9 + ph * 2), A[3]);
        const ed = clamp(Math.min((x - A[0]) / 60, (A[0] + A[2] - x) / 60, (y - A[1]) / 60, (A[1] + A[3] - y) / 60)), a = k * ed * (0.35 + 0.5 * d) * pk * keep(x, y);
        if (a <= 0.01) continue;
        if (soft) { pwWarEll(ctx, x, y, sz * 1.9, sz * 1.5, softC[i % 2], a * 0.32); continue; }
        ctx.save(); ctx.translate(x, y); ctx.rotate(ph + tc * (0.4 + x0) * (i % 2 ? 1 : -1)); ctx.scale(1, 0.25 + 0.75 * Math.abs(Math.cos(tc * fl + ph))); ctx.globalAlpha = clamp(a);
        ctx.fillStyle = c; ctx.beginPath(); ctx.moveTo(-sz, -sz * 0.2); ctx.lineTo(-sz * 0.3, -sz * 0.62); ctx.lineTo(sz * 0.7, -sz * 0.4); ctx.lineTo(sz, sz * 0.24); ctx.lineTo(sz * 0.1, sz * 0.6); ctx.lineTo(-sz * 0.7, sz * 0.38); ctx.closePath(); ctx.fill();
        if (sz > 4) { ctx.fillStyle = 'rgba(255,255,255,0.2)'; ctx.fillRect(-sz * 0.5, -sz * 0.4, sz, sz * 0.2); }
        ctx.restore();
    }
    // dust motes drifting in the light
    const nm = Math.round(n * 1.3 * (o.motes ?? 1));
    for (let i = 0; i < nm; i++) { const x0 = r(), y0 = r(), sp = 4 + r() * 10, tw = 0.5 + 0.5 * Math.sin(tc * (0.6 + r() * 1.8) + i), s = 1.2 + r() * 2.4, x = A[0] + pwWarWrap(x0 * A[2] + tc * (wind * 0.5 + sp) + 22 * Math.sin(tc * 0.3 + i), A[2]), y = A[1] + pwWarWrap(y0 * A[3] + tc * sp * 0.5 + 16 * Math.sin(tc * 0.23 + i * 1.3), A[3]);
        const ka = av ? keep(x, y) : 1; if (ka <= 0.01) continue;
        ctx.fillStyle = `rgba(226,214,186,${0.34 * tw * k * ka})`; ctx.beginPath(); ctx.arc(x, y, s, 0, TAU); ctx.fill(); }
    // a few embers riding the wind upward
    const ne = Math.round(n * 0.12 * (o.embers ?? 1));
    for (let i = 0; i < ne; i++) { const x0 = r(), y0 = r(), sp = 30 + r() * 60, x = A[0] + pwWarWrap(x0 * A[2] + tc * wind * 1.6 + 30 * Math.sin(tc * 1.1 + i * 2), A[2]), y = A[1] + pwWarWrap(y0 * A[3] - tc * sp, A[3]), tw = 0.55 + 0.45 * Math.sin(tc * 6 + i * 3), ed = clamp(Math.min((y - A[1]) / 120, (A[1] + A[3] - y) / 120)) * (av ? keep(x, y) : 1), er = 9 + 6 * r();
        if (ed <= 0.01) continue;
        glow(ctx, x, y, er, '#ff9a48', 0.8 * tw * ed * k); ctx.fillStyle = `rgba(255,226,170,${0.9 * tw * ed * k})`; ctx.fillRect(x - 1.2, y - 1.2, 2.4, 2.4); }
    ctx.restore();
}
// ============================================================================ pwWarSmoke: one band of drifting smoke / dust between layers
// o.y centre, o.h height, o.a alpha, o.seed, o.col, o.speed (px/s), o.n, o.scale, o.lumpy (billows instead of haze)
function pwWarSmoke(ctx, t, o = {}) {
    pwWarDrift(ctx, t * (o.calm ?? 1), { y: o.y ?? 1300, h: o.h ?? 420, a: o.a ?? 0.35, seed: o.seed ?? 77, col: o.col || '#9a968c', colM: o.colM || '#77746c', colD: o.colD || '#4c4c4e', speed: o.speed ?? 30, n: o.n ?? 6, scale: o.scale ?? 1.2, lumpy: o.lumpy ? 1 : 0, tall: o.tall, x0: o.x0, x1: o.x1 });
}
// ============================================================================ pwWarBlast: what is in front of the street
// tau = t - tBlast. 0-0.15 s the bloom wraps the skyline; roofs shake dust loose; debris; from 0.1 s a wall of dust
// rolls down the street and has swallowed the frame by 0.75 s. o.behind: also draw the bloom and column (only when
// pwWarBack was NOT given o.tBlast). o.x, o.y: the blast point. o.wall (false: no dust wall), o.pan as in pwWarBack.
function pwWarBlast(ctx, t, tBlast, o = {}) {
    const tau = t - tBlast; if (tau < 0) return;
    const pan = o.pan || 0, bx = (o.x ?? PW_WAR.BLAST.x) - pan * 0.6, by = o.y ?? PW_WAR.BLAST.y, k = pwWarBlastK(tau), core = clamp(tau / 0.03) * Math.exp(-tau / 0.1);
    ctx.save();
    if (o.behind) pwWarBlastBehind(ctx, t, tau, bx, by);
    // light wrapping round the silhouettes
    glow(ctx, bx, by, 620, '#ffb870', clamp(core * 0.4)); glow(ctx, bx, by, 240, '#fff0d0', clamp(core * 0.45));
    // dust shaken off the roofs and ledges
    for (let i = 0; i < 9; i++) { const px = [300, 372, 250, 190, 712, 850, 560, 640, 120][i], py = [520, 740, 470, 80, 868, 330, 1000, 900, 300][i], d0 = 0.04 + Math.abs(px - bx) / 2600, a = tau - d0; if (a <= 0) continue; const w = 50 + 170 * (1 - Math.exp(-a / 0.5)); ctx.globalAlpha = clamp(a / 0.08) * Math.exp(-a / 0.7) * 0.75; ctx.drawImage(pwWarPuff(i % 4, 0, '#d8c8a6'), px - w / 2, py - w * 0.2 + a * 90, w, w * 0.8); }
    ctx.globalAlpha = 1;
    // debris thrown up from behind the houses
    for (let i = 0; i < 46; i++) { const a = tau - 0.02 - 0.05 * hash(i * 1.3); if (a <= 0) continue; const an = -Math.PI * (0.16 + 0.68 * hash(i * 2.7 + 1)), sp = 420 + 900 * hash(i * 4.1 + 2), dr = (1 - Math.exp(-a * 1.6)) / 1.6, px = bx + Math.cos(an) * sp * dr, py = by + Math.sin(an) * sp * dr + 520 * a * a, s = 1.2 + 3.2 * hash(i * 6.3) * hash(i * 2.9), al = 0.85 * clamp(a / 0.05) * clamp(1.6 - a);
        if (al <= 0.01) continue; ctx.save(); ctx.translate(px, py); ctx.rotate(a * (6 + 9 * hash(i)) + i); ctx.fillStyle = `rgba(${40 + 30 * hash(i * 9)},${34 + 20 * hash(i * 9)},${32},${al})`; ctx.beginPath(); ctx.moveTo(-s, -s * 0.3); ctx.lineTo(s * 0.4, -s * 0.6); ctx.lineTo(s, s * 0.2); ctx.lineTo(-s * 0.3, s * 0.6); ctx.fill(); ctx.restore();
        if (i % 4 === 0) { ctx.strokeStyle = `rgba(70,62,56,${0.22 * al})`; ctx.lineWidth = s * 1.6; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(px, py); ctx.lineTo(px - Math.cos(an) * 40, py - Math.sin(an) * 40 + 10); ctx.stroke(); } }
    // the dust wall: born small at the far end, it grows as it comes. Three depths of soft billows (dark and cool
    // behind, pale in front), the fire's orange caught underneath, rubbish carried inside it, a ragged running foot
    if (o.wall !== false && tau > 0.1 && tau < 0.765) {
        const p = clamp((tau - 0.1) / 0.6), g = Math.pow(p, 2.3), RX = lerp(70, 2200, g), RY = lerp(34, 2500, g), cx = lerp(bx + 60, 540, Math.min(1, p * 1.6)), base = lerp(1186, 2300, g), hot = Math.exp(-(tau - 0.1) / 0.45), tw = t * 1.3, born = clamp((tau - 0.1) / 0.05);
        // once it is large it is drawn through a 0.6x buffer (it is all soft by then): this keeps the frame cost down
        const lo = RX > 700, K = 0.6, cw = ctx.canvas.width, ch = ctx.canvas.height, bw = Math.ceil(cw * K), bh = Math.ceil(ch * K), buf = lo ? pooled('pwWarWall', bw, bh) : null, X = lo ? buf.getContext('2d') : ctx;
        if (lo) { const m = ctx.getTransform(); X.setTransform(m.a * K, m.b * K, m.c * K, m.d * K, m.e * K, m.f * K); }
        const FAR = ['#a89c88', '#7c7366', '#4e4840'], MID = ['#cfbf9c', '#a08e6e', '#665a4a'], NEAR = ['#f0e4c4', '#c6b48e', '#85755a'], HOT = ['#ffdca4', '#f29a4e', '#a8542c'];
        // n billows on an arc of the dome at radius rad (a0..a1 of the half circle), top ones first so the lower overlap them
        const ring = (pal, n, rad, sz, seed, a0 = 0, a1 = 1, hotK = 0) => { const mid = n >> 1; for (let q = 0; q < n; q++) { const j = q % 2 ? mid - ((q + 1) >> 1) : mid + (q >> 1), h1 = hash(j * 3.1 + seed * 7.7), h2 = hash(j * 5.9 + seed * 2.3);
                const an = Math.PI * (a0 + (a1 - a0) * (j + 0.5 + 0.3 * (h2 - 0.5) + 0.22 * Math.sin(tw * 0.9 + j * 1.9 + seed)) / n), rr = rad * (0.94 + 0.12 * h1 + 0.05 * Math.sin(tw * 2.6 + j * 2.7 + seed * 1.3));
                const w = RX * sz * (0.8 + 0.45 * h1) * (1 + 0.07 * Math.sin(tw * 2 + j + seed)), wy = w * (0.86 + 0.1 * Math.sin(tw * 1.6 + j * 1.3 + seed)) * Math.min(1.25, 0.6 + 0.5 * RY / RX), px = cx - Math.cos(an) * RX * rr * 0.9, py = base - Math.sin(an) * RY * rr * 0.9 - wy * 0.1;
                X.globalAlpha = born; X.drawImage(pwWarBillow((j + seed) % 4, pal[0], pal[1], pal[2], pal !== FAR && w > 420 ? 1 : 0), px - w / 2, py - wy / 2, w, wy);
                if (hotK > 0) { const hk = hotK * hot * clamp(1.25 - Math.hypot((px - cx) / RX, (py - base) / RY) * 1.1); if (hk > 0.2) { X.globalAlpha = clamp(hk) * born; X.drawImage(pwWarBillow((j + seed) % 4, HOT[0], HOT[1], HOT[2]), px - w / 2, py - wy / 2, w, wy); } } } X.globalAlpha = 1; };
        // what it carries: paper, splinters, ash. Fixed places in the dome, tumbling
        const carried = (i0, i1, al) => { for (let i = i0; i < i1; i++) { const h1 = hash(i * 3.7 + 1), h2 = hash(i * 5.3 + 2), h3 = hash(i * 7.1 + 3), an = Math.PI * (0.07 + 0.86 * h1), rf = 0.2 + 0.72 * h2 + 0.07 * Math.sin(tau * 7 + i), px = cx - Math.cos(an) * RX * rf * 0.92 + RX * 0.04 * Math.sin(tau * 5 + i * 1.7), py = base - Math.sin(an) * RY * rf * 0.86, sz = (2.5 + 15 * g) * (0.5 + h3), kind = i % 3;
                X.save(); X.translate(px, py); X.rotate(i * 1.3 + tau * (5 + 7 * h3) * (i % 2 ? 1 : -1)); X.globalAlpha = al * born * (0.55 + 0.45 * h2);
                if (kind === 0) { X.scale(1, 0.3 + 0.7 * Math.abs(Math.cos(tau * (7 + 6 * h1) + i))); X.fillStyle = '#ebe2cc'; X.fillRect(-sz, -sz * 0.7, sz * 2, sz * 1.4); X.fillStyle = 'rgba(120,110,92,0.35)'; X.fillRect(-sz * 0.7, -sz * 0.3, sz * 1.2, sz * 0.14); X.fillRect(-sz * 0.7, sz * 0.1, sz * 0.9, sz * 0.14); }
                else if (kind === 1) { X.fillStyle = '#4c4238'; X.beginPath(); X.moveTo(-sz * 0.7, -sz * 0.2); X.lineTo(sz * 0.3, -sz * 0.45); X.lineTo(sz * 0.7, sz * 0.15); X.lineTo(-sz * 0.2, sz * 0.45); X.closePath(); X.fill(); X.fillStyle = 'rgba(226,206,170,0.4)'; X.fillRect(-sz * 0.5, -sz * 0.3, sz * 0.8, sz * 0.12); }
                else { X.fillStyle = i % 2 ? '#5a5046' : '#d6ccb6'; X.fillRect(-sz * 0.9, -sz * 0.09, sz * 1.8, sz * 0.18); }
                X.restore(); } X.globalAlpha = 1; };
        X.save();
        // its shadow running ahead on the road, then its body: a soft dark dome that the billows cover
        pwWarEll(X, cx, base + RY * 0.05, RX * 1.3, RY * 0.11 + 10, '#2a241e', 0.5 * born);
        X.save(); X.translate(cx, base); X.scale(RX, RY); X.globalAlpha = born; X.fillStyle = pwWarRg(X, 0, 0, 1, [[0, '#6f6557'], [0.6, '#7a7163'], [0.86, 'rgba(122,114,100,0.92)'], [1, 'rgba(122,114,100,0)']]); X.fillRect(-1, -1, 2, 1); X.scale(1, 0.1); X.fillRect(-1, 0, 2, 1); X.restore();
        // far: the tall dark head of the cloud, churning above everything
        ring(FAR, 5, 1.2, 0.52, 4, 0.2, 0.8); ring(FAR, 9, 1.0, 0.72, 1);
        // the fire it came from still burns inside it, low down
        { const gx = lerp(cx, bx + 40, 0.35), gy = base - RY * 0.26; glow(X, gx, gy, RX * 0.95, '#ff9240', clamp(hot * 0.8) * born); glow(X, gx, gy + RY * 0.1, RX * 0.5, '#ffc680', clamp(hot * 0.6) * born); }
        ring(MID, 8, 0.74, 0.74, 2, 0, 1, 0.55);
        carried(0, 22, 0.9);
        ring(NEAR, 6, 0.46, 0.76, 3); ring(NEAR, 3, 0.17, 0.8, 5, 0.12, 0.88);
        carried(22, 34, 0.75);
        // under-light and the shade where it meets the road
        glow(X, cx, base - RY * 0.02, RX * 0.8, '#ff8a3a', clamp(hot * 0.6) * born);
        pwWarEll(X, cx, base + RY * 0.015, RX * 1.12, RY * 0.07 + 8, '#40362a', 0.5 * born);
        // the leading edge: small fast billows tumbling along the ground, torn wisps, grit thrown ahead
        for (let j = 0; j < 10; j++) { const u = (j + 0.5) / 10, h1 = hash(j * 4.3 + 9), wob = Math.sin(tw * 4.1 + j * 2.1), w = RX * (0.3 + 0.24 * h1) * (1 + 0.16 * wob), px = cx + (u - 0.5) * RX * 2.4 + RX * 0.07 * Math.sin(tw * 2.2 + j * 1.3), py = base + RY * 0.012 - w * (0.2 + 0.06 * wob), pal = j % 3 ? NEAR : MID;
            X.globalAlpha = born; X.drawImage(pwWarBillow(j % 4, pal[0], pal[1], pal[2], w > 420 ? 1 : 0), px - w / 2, py - w * (0.42 + 0.1 * hash(j * 1.7 + 3)), w, w * 0.84); }
        for (let j = 0; j < 7; j++) { const u = (j + 0.5) / 7, w = RX * (0.8 + 0.5 * hash(j * 4.3)), px = cx + (u - 0.5) * RX * 2.7 + RX * 0.1 * Math.sin(tw + j * 2), py = base + RY * 0.035; X.globalAlpha = 0.8 * born; X.drawImage(pwWarPuff(j % 4, 0, '#d9cba8'), px - w / 2, py - w * 0.24, w, w * 0.4); }
        for (let j = 0; j < 5; j++) { const an = Math.PI * (0.18 + 0.64 * (j + 0.5) / 5), w = RX * 0.8, px = cx - Math.cos(an) * RX * 1.08 + RX * 0.07 * Math.sin(tw * 0.9 + j), py = base - Math.sin(an) * RY * 1.16; X.globalAlpha = 0.42 * born; X.drawImage(pwWarPuff(j % 4, 0, '#b5ab98'), px - w / 2, py - w * 0.3, w, w * 0.6); }
        X.globalAlpha = 1; X.lineCap = 'round';
        if (p < 0.98) for (let i = 0; i < 30; i++) { const h1 = hash(i * 3.7 + 20), h2 = hash(i * 5.3 + 21), an = Math.PI * (0.02 + 0.96 * h1), lead = 1 + 0.16 * h2 + 0.05 * Math.sin(tau * 9 + i), flat = Math.sin(an) < 0.5 ? 1 : 0.7, px = cx - Math.cos(an) * RX * lead, py = base - Math.sin(an) * RY * lead * 0.5 * flat + RY * 0.02, sz = (1.5 + 9 * g) * (0.5 + h2), al = 0.7 * born * (1 - 0.6 * h2);
            if (i % 3 === 0) { X.strokeStyle = `rgba(226,212,182,${al * 0.6})`; X.lineWidth = sz * 0.5; X.beginPath(); X.moveTo(px, py); X.lineTo(px + Math.cos(an) * sz * 7, py + Math.sin(an) * sz * 2.4); X.stroke(); }
            else { X.fillStyle = i % 3 === 1 ? `rgba(232,222,198,${al})` : `rgba(72,62,52,${al})`; X.save(); X.translate(px, py); X.rotate(i + tau * 11); X.fillRect(-sz, -sz * 0.4, sz * 2, sz * 0.8); X.restore(); } }
        X.restore();
        if (lo) { ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.imageSmoothingEnabled = true; ctx.imageSmoothingQuality = 'high'; ctx.drawImage(buf, 0, 0, bw, bh, 0, 0, bw / K, bh / K); ctx.restore(); }
    }
    ctx.restore();
    // inside it: the frame is dust (this matches pwWarDustScene at clear 0, so the cut is invisible)
    const eng = smooth((tau - 0.56) / 0.2);
    if (eng > 0.004) { const K = 0.5, bw = Math.ceil(W * K), bh = Math.ceil(H * K), buf = pooled('pwWarIn', bw, bh), g = buf.getContext('2d'); g.setTransform(K, 0, 0, K, 0, 0); g.fillStyle = pwWarLg(g, 0, 0, 0, H, [[0, '#c2b28e'], [0.5, '#a89878'], [1, '#7c705c']]); g.fillRect(0, 0, W, H);
        // billows rolling past the lens at two depths, the far ones darker; rubbish streaking through
        // (six rows, two billows each half a lap apart, so every row is always covered and nothing pops at the wrap)
        for (let i = 0; i < 12; i++) { const k = [0, 2, 4, 1, 3, 5][i >> 1], far = i < 6, h1 = hash(k * 3.3 + 1), w = 1500 + 300 * h1, R = W + w, px = pwWarWrap((hash(k * 7.1) + (i & 1) * 0.5) * R + t * ((far ? 230 : 430) + 160 * h1), R) - w / 2, py = 40 + k * 350 + 40 * Math.sin(t * 2 + k) + (i & 1) * 90; g.globalAlpha = far ? 0.9 : 0.8;
            g.drawImage(far ? pwWarBillow((k + (i & 1) * 2) % 4, '#bfb18f', '#968869', '#6c6150', 1) : pwWarBillow((k + (i & 1) * 2) % 4, '#dccea9', '#b0a07e', '#807360', 1), px - w / 2, py - w * 0.4, w, w * 0.8); }
        for (let i = 0; i < 20; i++) { const h1 = hash(i * 2.9 + 4), h2 = hash(i * 6.1 + 5), px = pwWarWrap(h1 * 1500 + t * (700 + 900 * h2), 1500) - 200, py = pwWarWrap(h2 * 2200 + t * (260 + 400 * h1), 2200) - 140, sz = 4 + 13 * h2; g.globalAlpha = 0.35 + 0.4 * h1; g.save(); g.translate(px, py); g.rotate(i + t * (6 + 8 * h1));
            if (i % 3 === 0) { g.scale(1, 0.3 + 0.7 * Math.abs(Math.cos(t * 9 + i))); g.fillStyle = '#ebe2cc'; g.fillRect(-sz, -sz * 0.7, sz * 2, sz * 1.4); } else { g.fillStyle = i % 3 === 1 ? '#5a4e42' : '#d8ceb6'; g.fillRect(-sz, -sz * 0.25, sz * 2, sz * 0.5); } g.restore(); }
        ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = eng; ctx.imageSmoothingEnabled = true; ctx.imageSmoothingQuality = 'high'; ctx.drawImage(buf, 0, 0, bw, bh, 0, 0, W, H); ctx.restore(); }
}
// ============================================================================ pwWarDustScene (inside the dust; the camera lies on the ground)
// o.clear 0..1 how far the dust has thinned; o.part 'back' | 'front' | 'ground' | undefined (both: back = air, shapes
// and ground, front = falling grit, near blur and the veil; draw the lying figure between them). Horizon at
// y = PW_WAR_DUST_HOR. The near ground (y > 1335: bricks, broken concrete, papers, a mug, cracks, creeping dust) is a
// transparent layer drawn at the end of 'back' and again at the start of 'front', so it survives a floor painted
// between the two; part 'ground' draws only that layer (for a shot that uses 'back' alone and paints its own floor).
// y 930..1330 is kept clear of objects for hands lying there. o.pale / o.avoid are passed on to pwWarAsh.
const PW_WAR_DUST_HOR = 1040;
function pwWarDustC(which) {
    const key = 'dust' + which; if (PW_WAR.cache[key]) return PW_WAR.cache[key];
    const HY = PW_WAR_DUST_HOR, c = mkCanvas(1480, which === 2 ? 1920 - HY : which === 3 ? 700 : 1100), x = c.getContext('2d'), r = rngFrom(1700 + which * 13); x.translate(200, which === 2 ? -HY : which === 3 ? -1300 : 0); x.lineJoin = 'round'; x.lineCap = 'round';
    if (which === 0) {                        // far: the edge of a building with its windows, a balcony, a pole and its wires
        const cdk = '#4a443c'; x.fillStyle = cdk; pwWarPoly(x, [[800, HY + 20], [812, 420], [790, 380], [840, 300], [826, 250], [900, 120], [960, 140], [1010, -40], [1300, -40], [1300, HY + 20]]); x.fill();
        x.globalCompositeOperation = 'destination-out'; for (let j = 0; j < 5; j++) for (let i = 0; i < 3; i++) { if (r() < 0.2) continue; const px = 850 + i * 130 + j * 4, py = 250 + j * 160; if (px < 880 - j * 20 && j < 2) continue; x.fillStyle = `rgba(0,0,0,${0.4 + 0.4 * r()})`; x.fillRect(px, py, 62, 100); } x.globalCompositeOperation = 'source-over';
        x.fillStyle = cdk; x.fillRect(770, 720, 110, 12); x.strokeStyle = cdk; x.lineWidth = 3; for (let i = 0; i < 8; i++) { x.beginPath(); x.moveTo(772 + i * 14, 720); x.lineTo(770 + i * 14 + (i === 3 ? 8 : 0), 664); x.stroke(); } x.beginPath(); x.moveTo(768, 664); x.lineTo(880, 660); x.stroke();
        x.lineWidth = 12; x.beginPath(); x.moveTo(214, HY + 10); x.lineTo(150, 380); x.stroke(); x.lineWidth = 7; x.beginPath(); x.moveTo(96, 430); x.lineTo(214, 412); x.stroke(); x.lineWidth = 2.5; x.beginPath(); x.moveTo(110, 428); x.quadraticCurveTo(-60, 640, -200, 560); x.moveTo(200, 414); x.quadraticCurveTo(500, 600, 806, 430); x.moveTo(160, 420); x.quadraticCurveTo(190, 620, 240, 700); x.stroke();
        x.fillStyle = cdk; pwWarPoly(x, [[-200, HY + 20], [-200, 900], [-120, 860], [-60, 900], [10, 890], [60, 950], [150, 975], [260, 1000], [420, HY + 20]]); x.fill();
        // a bare tree
        x.strokeStyle = cdk; const br = (px, py, a, len, w, d) => { const ex = px + Math.cos(a) * len, ey = py + Math.sin(a) * len; x.lineWidth = w; x.beginPath(); x.moveTo(px, py); x.lineTo(ex, ey); x.stroke(); if (d > 0) { br(ex, ey, a - 0.3 - r() * 0.4, len * 0.72, w * 0.6, d - 1); br(ex, ey, a + 0.3 + r() * 0.4, len * 0.68, w * 0.6, d - 1); } }; br(520, HY + 10, -1.5, 150, 13, 4);
    } else if (which === 1) {                 // middle: heaps with beams and rebar, a chair still upright, a wheel
        const cdk = '#3a352f', top = []; for (let i = 0; i <= 40; i++) { const u = i / 40, px = -200 + u * 1480; top.push([px, HY - 14 - 150 * Math.pow(Math.max(0, Math.sin(u * 5.2 + 0.4)), 1.5) * (0.6 + 0.5 * r()) - 30 * r()]); }
        x.fillStyle = pwWarLg(x, 0, HY - 200, 0, HY + 30, [[0, '#4a443b'], [1, cdk]]); pwWarPoly(x, [[-200, HY + 40]].concat(top, [[1280, HY + 40]])); x.fill();
        x.strokeStyle = 'rgba(226,212,180,0.55)'; x.lineWidth = 2.5; pwWarPoly(x, top, false); x.stroke();
        // beams and poles: each one starts inside the heap (below its crest at that x) and has rubble banked against its foot
        const topY = px => { const f = clamp((px + 200) / 1480) * 40, i = Math.min(39, Math.floor(f)), k = f - i; return lerp(top[i][1], top[i + 1][1], k); };
        x.strokeStyle = cdk; for (const [px, a, L, w] of [[60, -1.0, 170, 12], [330, -0.5, 150, 9], [612, -2.3, 150, 12], [900, -1.2, 150, 10], [720, -0.3, 120, 7]]) { const py = topY(px) + 26, ex = px + Math.cos(a) * L, ey = py + Math.sin(a) * L;
            x.lineWidth = w; x.beginPath(); x.moveTo(px, py); x.lineTo(ex, ey); x.stroke(); x.strokeStyle = 'rgba(226,212,180,0.4)'; x.lineWidth = 2; x.beginPath(); x.moveTo(px - 3, py); x.lineTo(ex - 3, ey); x.stroke(); x.strokeStyle = cdk;
            x.fillStyle = cdk; for (let q = 0; q < 4; q++) { pwWarPoly(x, pwWarBlob(r, px + (q - 1.5) * 20 + Math.cos(a) * 12, py - 22 + Math.abs(q - 1.5) * 8, 22 + r() * 12, 16 + r() * 8, 7, 0.3)); x.fill(); }
            x.strokeStyle = 'rgba(226,212,180,0.4)'; x.lineWidth = 2; x.beginPath(); x.moveTo(px - 44, py - 22); x.quadraticCurveTo(px - 10, py - 46, px + 34, py - 26); x.stroke(); x.strokeStyle = cdk; }
        x.lineWidth = 3; for (let i = 0; i < 6; i++) { const px = -100 + r() * 1200, py = topY(px) - 14 - r() * 20, L = 40 + r() * 70, d = r() < 0.5 ? 1 : -1; x.beginPath(); x.moveTo(px, py + 30); x.lineTo(px + d * 6, py - L * 0.7); x.lineTo(px + d * L * 0.5, py - L); x.lineTo(px + d * L * 0.8, py - L * 0.86); x.stroke(); }
        // the chair
        { const px = 470, py = HY - 34; x.lineWidth = 6; x.beginPath(); x.moveTo(px, py); x.lineTo(px + 4, py - 60); x.lineTo(px + 50, py - 62); x.lineTo(px + 52, py); x.moveTo(px + 4, py - 60); x.lineTo(px - 4, py - 136); x.moveTo(px - 2, py - 110); x.lineTo(px + 8, py - 108); x.moveTo(px - 4, py - 134); x.lineTo(px + 12, py - 132); x.lineTo(px + 14, py - 62); x.stroke(); }
        { const px = 1010, py = HY - 96; x.lineWidth = 6; x.beginPath(); x.ellipse(px, py, 50, 56, 0.2, 0, TAU); x.stroke(); x.lineWidth = 1.5; for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; x.beginPath(); x.moveTo(px, py); x.lineTo(px + Math.cos(a) * 48, py + Math.sin(a) * 54); x.stroke(); } }
    } else if (which === 2) {                  // the ground itself, from two hand-widths above it
        x.fillStyle = pwWarLg(x, 0, HY, 0, 1920, [[0, '#9a8c72'], [0.1, '#8a7e68'], [0.45, '#6c6458'], [1, '#403c36']]); x.fillRect(-200, HY, 1480, 900);
        // light pooling from the upper left
        x.save(); x.translate(240, HY + 120); x.scale(1, 0.3); x.fillStyle = pwWarRg(x, 0, 0, 900, [[0, 'rgba(240,226,190,0.4)'], [1, 'rgba(240,226,190,0)']]); x.fillRect(-900, -900, 1800, 1800); x.restore();
        // ridges of dust and small stones: denser and smaller toward the horizon
        for (let i = 0; i < 2600; i++) { const v = Math.pow(r(), 2.2), y = HY + 4 + v * 880, s = 1.2 + v * 30 * (0.3 + r()), px = -200 + r() * 1480, kind = r(); if (fbm(px * 0.004 + v * 3, 3) + 0.5 * fbm(px * 0.013, 5 + Math.floor(v * 6)) < -0.05 + 0.3 * r()) continue;
            if (kind < 0.55) { x.fillStyle = `rgba(30,28,26,${0.3 + 0.3 * r()})`; x.beginPath(); x.ellipse(px + s * 0.9, y + s * 0.22, s * 1.7, s * 0.3, 0.06, 0, TAU); x.fill(); const cc = ['#9c917c', '#7c7468', '#b0a288', '#6a6258', '#86604e'][Math.floor(r() * 5)]; x.fillStyle = pwWarLg(x, px - s, y - s * 0.5, px + s, y + s * 0.3, [[0, pwWarTi(cc, 0.35)], [0.5, col(cc)], [1, pwWarSh(cc, 0.45)]]); pwWarPoly(x, pwWarBlob(r, px, y - s * 0.12, s, s * 0.42, 7, 0.35)); x.fill(); }
            else { x.fillStyle = kind < 0.8 ? `rgba(206,192,160,${0.12 + 0.2 * r()})` : `rgba(36,34,32,${0.16 + 0.2 * r()})`; x.beginPath(); x.ellipse(px, y, s * 2.6, s * 0.16, 0, 0, TAU); x.fill(); } }
        // broken slabs lying where they fell, rebar out of their ends
        for (const [px, v, k, rot, cc, bars] of [[150, 0.045, 1, -0.12, '#8a8578', 3], [1040, 0.075, 1.2, 0.1, '#7c786e', 3], [560, 0.02, 0.7, 0.05, '#7a766c', 2], [-70, 0.41, 2.5, 0.2, '#6c675e', 3], [960, 0.5, 3.0, -0.14, '#746f65', 2]]) { const y = HY + 12 + v * 880, s = 40 * k; pwWarEll(x, px + s * 1.2, y + s * 0.5, s * 3.4, s * 0.5, '#161412', 0.55); pwWarSlab(x, r, px, y, s * 2.2, s * 0.62, rot, cc, bars); }
        // a few bricks, a strip of twisted metal, broken glass, the child's shoe, a page
        for (let i = 0; i < 9; i++) { const v = 0.08 + r() * 0.5, y = HY + v * 880, s = 10 + v * 90, bx = -150 + (i * 167 + r() * 90) % 1380; pwWarEll(x, bx + s * 0.3, y + s * 0.3, s * 1.8, s * 0.4, '#1a1816', 0.5); pwWarBrick(x, bx, y, s, (r() - 0.5) * 0.9, r() < 0.6 ? '#86604e' : '#8a857a'); }
        x.save(); x.translate(770, HY + 150); x.scale(4.2, 4.2); pwWarEll(x, 2, 1, 14, 3, '#1a1816', 0.5); pwWarShoe(x); x.restore();
        pwWarPaper(x, 300, HY + 92, 46, 0.5, 0.2, '#cfc6ae'); pwWarPaper(x, 980, HY + 54, 30, 2.2, 0.16, '#b9bdb8');
        x.strokeStyle = '#3a3430'; x.lineWidth = 7; x.beginPath(); x.moveTo(40, HY + 70); x.bezierCurveTo(90, HY - 10, 160, HY + 60, 230, HY + 30); x.stroke(); x.strokeStyle = 'rgba(226,212,180,0.5)'; x.lineWidth = 2; x.stroke();
        for (let i = 0; i < 26; i++) { const v = r() * 0.6, y = HY + 10 + v * 880, s = 4 + v * 40, px = -200 + r() * 1480; x.fillStyle = `rgba(190,206,212,${0.25 + 0.3 * r()})`; pwWarPoly(x, [[px, y], [px + s * 1.6, y - s * 0.25], [px + s * 0.7, y + s * 0.3]]); x.fill(); }
        // the horizon dissolves
        x.fillStyle = pwWarLg(x, 0, HY, 0, HY + 50, [[0, 'rgba(206,192,160,0.5)'], [1, 'rgba(206,192,160,0)']]); x.fillRect(-200, HY, 1480, 50);
    } else if (which === 3) {                 // what lies on the ground nearest the lens (y 1330..1990): transparent, so it can go over a plain floor
        const Y0 = 1335, dep = y => clamp((y - Y0) / 600), dens = y => Math.pow(dep(y), 1.25);
        // cracks in the paving, each with a lit lip
        for (const [cx0, cy0, a0, n] of [[120, 1470, 0.25, 7], [760, 1560, 2.9, 8], [420, 1700, 0.1, 9], [1010, 1760, 3.3, 6], [-60, 1820, -0.2, 8], [640, 1880, 0.4, 7]]) { let px = cx0, py = cy0, a = a0; const pts = [[px, py]]; for (let i = 0; i < n; i++) { a += (r() - 0.5) * 1.5; const L = (30 + r() * 70) * (0.6 + dep(py)); px += Math.cos(a) * L; py += Math.sin(a) * L * 0.3; pts.push([px, py]); if (i === 2 || i === 5) { const b = a + (r() < 0.5 ? 1 : -1) * 0.9, bl = L * 0.8; x.strokeStyle = 'rgba(28,24,20,0.6)'; x.lineWidth = 1.5 + 2 * dep(py); x.beginPath(); x.moveTo(px, py); x.lineTo(px + Math.cos(b) * bl, py + Math.sin(b) * bl * 0.3); x.stroke(); } }
            const w = 2 + 3.5 * dep(cy0); x.strokeStyle = 'rgba(214,200,170,0.4)'; x.lineWidth = w * 0.6; x.save(); x.translate(0, w * 0.8); pwWarPoly(x, pts, false); x.stroke(); x.restore(); x.strokeStyle = 'rgba(26,22,18,0.75)'; x.lineWidth = w; pwWarPoly(x, pts, false); x.stroke(); }
        // drifts of dust, grit and small stones, thicker toward the lens
        for (let i = 0; i < 46; i++) { const y = Y0 + 30 + Math.pow(r(), 0.7) * 640, px = -200 + r() * 1480, s = 30 + dep(y) * 110; x.fillStyle = r() < 0.6 ? `rgba(212,198,166,${0.1 + 0.16 * r()})` : `rgba(34,30,26,${0.12 + 0.14 * r()})`; x.beginPath(); x.ellipse(px, y, s * 2.4, s * 0.16, 0, 0, TAU); x.fill(); }
        for (let i = 0; i < 620; i++) { const y = Y0 + 8 + Math.pow(r(), 0.62) * 650, px = -200 + r() * 1480, k = r(), s = (2 + dep(y) * 15) * (0.4 + r()), cc = ['#9c917c', '#7c7468', '#b0a288', '#6a6258', '#86604e', '#a59a86'][Math.floor(r() * 6)]; if (r() > 0.25 + 0.75 * dens(y)) continue;
            x.fillStyle = `rgba(26,22,20,${0.35 + 0.25 * k})`; x.beginPath(); x.ellipse(px + s * 0.9, y + s * 0.24, s * 1.6, s * 0.3, 0.05, 0, TAU); x.fill();
            x.fillStyle = pwWarLg(x, px - s, y - s * 0.5, px + s, y + s * 0.3, [[0, pwWarTi(cc, 0.4)], [0.5, col(cc)], [1, pwWarSh(cc, 0.45)]]); pwWarPoly(x, pwWarBlob(r, px, y - s * 0.12, s, s * 0.44, 7, 0.35)); x.fill(); }
        // things, far to near so the nearer overlap: [kind, x, y, size, rot]
        const T = [['paper', 250, 1395, 30, 0.6], ['brick', 880, 1405, 30, -0.2], ['chunk', 520, 1440, 30, 0.08], ['brick', 60, 1450, 36, 0.4], ['paper', 1010, 1470, 40, 2.4], ['glass', 700, 1480, 26, 0], ['brick', 360, 1520, 44, -0.5], ['cup', 640, 1575, 0.78, 0], ['chunk', 1090, 1560, 44, -0.12], ['paper', 110, 1590, 54, 1.2], ['brick', 850, 1630, 54, 0.25], ['glass', 300, 1650, 40, 0], ['chunk', 430, 1700, 60, 0.12], ['brick', 1000, 1720, 64, -0.35], ['paper', 700, 1740, 70, 0.3], ['brick', 180, 1760, 70, 0.15], ['brick', 560, 1830, 78, -0.2], ['paper', 920, 1850, 84, 2.0], ['chunk', 40, 1880, 80, -0.1], ['brick', 760, 1930, 90, 0.3], ['brick', 330, 1950, 92, -0.4]];
        for (const [kind, px, py, sz, rot] of T) {
            if (kind === 'paper') pwWarPaper(x, px, py, sz, rot, 0.24, ['#d3cab2', '#c2c4bc', '#cbbf9f'][Math.floor(r() * 3)]);
            else if (kind === 'brick') { pwWarEll(x, px + sz * 0.3, py + sz * 0.34, sz * 1.8, sz * 0.4, '#1a1816', 0.55); pwWarBrick(x, px, py, sz, rot, r() < 0.65 ? '#86604e' : '#8a857a'); x.fillStyle = 'rgba(214,200,170,0.3)'; x.save(); x.translate(px, py); x.rotate(rot); x.fillRect(-sz * 0.8, -sz * 0.5, sz * 1.7, sz * 0.12); x.restore(); }
            else if (kind === 'chunk') { pwWarEll(x, px + sz * 1.2, py + sz * 0.5, sz * 3.2, sz * 0.5, '#161412', 0.55); pwWarSlab(x, r, px, py, sz * 2.0, sz * 0.6, rot, r() < 0.5 ? '#8a8578' : '#77736a', 2); }
            else if (kind === 'glass') { for (let q = 0; q < 7; q++) { const gx = px + (r() - 0.5) * sz * 5, gy = py + (r() - 0.5) * sz * 0.9, gs = sz * (0.3 + r() * 0.7); x.fillStyle = `rgba(196,212,216,${0.3 + 0.3 * r()})`; pwWarPoly(x, [[gx, gy], [gx + gs * 1.6, gy - gs * 0.25], [gx + gs * 0.7, gy + gs * 0.3]]); x.fill(); } }
            else { // an enamel mug on its side, dusted over, a chip out of its rim
                x.save(); x.translate(px, py); x.scale(sz, sz); pwWarEll(x, 10, 20, 96, 16, '#161412', 0.6);
                x.fillStyle = pwWarLg(x, 0, -34, 0, 30, [[0, '#c9c2ae'], [0.35, '#aaa392'], [0.8, '#857f72'], [1, '#69645a']]); x.beginPath(); x.moveTo(-52, -30); x.lineTo(40, -34); x.quadraticCurveTo(52, 0, 40, 30); x.lineTo(-52, 26); x.quadraticCurveTo(-64, -2, -52, -30); x.closePath(); x.fill();
                x.fillStyle = '#3a3834'; x.beginPath(); x.ellipse(42, -2, 11, 32, 0, 0, TAU); x.fill(); x.strokeStyle = '#4c5a78'; x.lineWidth = 4; x.beginPath(); x.ellipse(42, -2, 11, 32, 0, 0.5, TAU - 0.2); x.stroke();
                x.strokeStyle = '#989284'; x.lineWidth = 8; x.beginPath(); x.moveTo(-30, -31); x.bezierCurveTo(-34, -62, 14, -64, 12, -33); x.stroke(); x.strokeStyle = 'rgba(232,224,204,0.5)'; x.lineWidth = 2.5; x.stroke();
                x.fillStyle = 'rgba(206,192,160,0.6)'; x.beginPath(); x.moveTo(-54, -28); x.lineTo(38, -33); x.quadraticCurveTo(10, -18, -56, -12); x.closePath(); x.fill(); x.restore(); }
        }
    }
    return PW_WAR.cache[key] = c;
}
function pwWarDustScene(ctx, t, o = {}) {
    const cl = clamp(o.clear ?? 0.3), part = o.part, tc = t * (o.calm ?? 1), HY = PW_WAR_DUST_HOR, wind = o.wind ?? 22, r = rngFrom(4409);
    ctx.save();
    if (part !== 'front' && part !== 'ground') {
        // the air: ochre-grey, brighter toward the upper left where the day still is
        ctx.fillStyle = pwWarLg(ctx, 0, -300, 0, 2000, [[0, pwWarM('#b9aa88', '#c6c0ae', cl)], [0.45, pwWarM('#a89878', '#b5a88c', cl)], [0.6, pwWarM('#96886c', '#9c8f78', cl)], [1, '#6c6252']]); ctx.fillRect(-500, -400, 2100, 2500);
        ctx.fillStyle = pwWarRg(ctx, 170, 260, 1300, [[0, `rgba(246,236,206,${0.5 + 0.3 * cl})`], [0.3, `rgba(236,222,186,${0.26 + 0.14 * cl})`], [1, 'rgba(226,210,170,0)']]); ctx.fillRect(-500, -400, 2100, 2500);
        if (cl > 0.3) { const k = (cl - 0.3) / 0.7; ctx.fillStyle = pwWarRg(ctx, 196, 300, 70, [[0, `rgba(255,250,232,${0.8 * k})`], [0.7, `rgba(255,246,222,${0.5 * k})`], [1, 'rgba(255,246,222,0)']]); ctx.beginPath(); ctx.arc(196, 300, 70, 0, TAU); ctx.fill(); }
        // a far-off glow low on the right: the fire is still there
        glow(ctx, 900, HY - 40, 520, '#ff8a3a', (0.16 + 0.2 * cl) * bd2Flick(tc, 4, 1.4));
        pwWarDrift(ctx, tc, { y: 500, h: 900, a: 0.5, n: 5, seed: 81, speed: wind * 0.8, lumpy: 2, col: '#d6c6a2', colM: '#ae9c7a', colD: '#857860', scale: 1.5, x0: -500, x1: 1600 });
        ctx.globalAlpha = lerp(0.1, 0.62, cl); ctx.drawImage(pwWarDustC(0), -200 + 6 * Math.sin(tc * 0.2), 0); ctx.globalAlpha = 1;
        pwWarDrift(ctx, tc, { y: 760, h: 620, a: 0.62 - 0.25 * cl, n: 5, seed: 82, speed: wind * 1.3, lumpy: 2, col: '#dccca8', colM: '#b3a17e', colD: '#8a7c64', scale: 1.3, x0: -500, x1: 1600 });
        pwWarShafts2(ctx, tc, 0.2 + 0.16 * cl);
        ctx.globalAlpha = lerp(0.3, 0.9, cl); ctx.drawImage(pwWarDustC(1), -200, 0); ctx.globalAlpha = 1;
        pwWarDrift(ctx, tc, { y: 930, h: 300, a: 0.6 - 0.3 * cl, n: 4, x0: -400, x1: 1500, seed: 83, speed: wind * 2, col: '#cdbd9a', scale: 1.0, tall: 0.7 });
        ctx.drawImage(pwWarDustC(2), -200, HY);
        // dust creeping over the ground, toward the camera
        pwWarDrift(ctx, tc, { y: 1120, h: 150, a: 0.5 - 0.2 * cl, n: 5, x0: -400, x1: 1500, seed: 84, speed: wind * 2.6, col: '#cbbb98', scale: 0.9, tall: 0.45 });
        pwWarDrift(ctx, tc, { y: 1420, h: 360, a: 0.3 - 0.12 * cl, n: 4, x0: -500, x1: 1600, seed: 85, speed: wind * 4, col: '#b9aa8a', scale: 1.6, tall: 0.5 });
        pwWarDustNear(ctx, tc, cl, wind);
        // embers settling
        for (let i = 0; i < 12; i++) { const u = pwWarWrap(tc * (0.04 + 0.03 * r()) + r(), 1), x = pwWarWrap(r() * 1300 + tc * wind * 1.4, 1300) - 100 + 30 * Math.sin(tc * 0.9 + i), y = 300 + u * (HY - 200) + 20 * Math.sin(tc * 1.3 + i * 2); glow(ctx, x, y, 10, '#ff9a48', 0.7 * Math.sin(Math.PI * u) * (0.6 + 0.4 * Math.sin(tc * 5 + i))); }
    }
    if (part === 'front' || part === 'ground') pwWarDustNear(ctx, tc, cl, wind);
    if (part !== 'back' && part !== 'ground') {
        // grit still raining down
        for (let i = 0; i < 90; i++) { const x0 = r(), y0 = r(), d = r(), sp = 260 + 520 * d, x = pwWarWrap(x0 * 1300 + tc * wind * (1 + d) + 14 * Math.sin(tc * 2 + i), 1300) - 110, y = pwWarWrap(y0 * 2100 + tc * sp, 2100) - 90, s = 1.2 + d * 3.4; if (y > HY + 40 + d * 800) continue; ctx.fillStyle = i % 5 === 0 && !o.pale ? `rgba(60,54,48,${0.5 + 0.3 * d})` : `rgba(226,212,182,${0.3 + 0.4 * d})`; ctx.fillRect(x, y, s, s * (1.5 + d * 3)); }
        pwWarAsh(ctx, t, { n: 34, seed: 31, k: 0.8, wind: wind * 1.4, embers: 0.4, calm: o.calm, pale: o.pale, avoid: o.avoid });
        // very near: stones out of focus at the bottom corners
        for (const [x, y, rx, ry, c] of [[-60, 1900, 330, 170, '#2c2924'], [1130, 1930, 300, 190, '#35312b'], [520, 2010, 260, 110, '#3a362f']]) pwWarEll(ctx, x, y, rx, ry, c, 0.96);
        // the veil
        const v = (1 - cl) * 0.5; if (v > 0.004) { ctx.fillStyle = pwWarLg(ctx, 0, -300, 0, 2000, [[0, col('#c2b28e', v)], [0.5, col('#a89878', v)], [1, col('#7c705c', v * 0.8)]]); ctx.fillRect(-500, -400, 2100, 2500); }
        pwWarDrift(ctx, tc, { y: 960, h: 1900, a: 0.75 * (1 - cl), n: 5, seed: 86, speed: wind * 5, col: '#dccca8', scale: 1.9, x0: -600, x1: 1700 });
    }
    ctx.restore();
}
// the near ground layer and the dust creeping across it
function pwWarDustNear(ctx, tc, cl, wind) {
    ctx.drawImage(pwWarDustC(3), -200, 1300);
    pwWarDrift(ctx, tc, { y: 1600, h: 260, a: 0.34 - 0.12 * cl, n: 5, x0: -500, x1: 1600, seed: 87, speed: wind * 3.2, col: '#cdbd9a', scale: 1.0, tall: 0.4 });
    pwWarDrift(ctx, tc, { y: 1840, h: 160, a: 0.3 - 0.1 * cl, n: 4, x0: -600, x1: 1700, seed: 88, speed: wind * 4.4, col: '#d6c8a6', scale: 1.3, tall: 0.36 });
}
function pwWarShafts2(ctx, t, a0) {        // light through the dust from the upper left
    const sp = pwWarShaft(); ctx.save(); ctx.globalCompositeOperation = 'lighter';
    for (const [x0, w, L, ph] of [[60, 190, 1500, 0], [330, 120, 1400, 1.7], [-140, 150, 1300, 3.3], [520, 90, 1250, 4.6]]) { ctx.save(); ctx.translate(x0 + 16 * Math.sin(t * 0.09 + ph), -60); ctx.rotate(-0.42); ctx.globalAlpha = a0 * (0.6 + 0.4 * Math.sin(t * 0.31 + ph)); ctx.drawImage(sp, -w / 2, 0, w, L); ctx.restore(); }
    ctx.restore();
}
// ============================================================================ pwWarLights (for bd2Light; screen px)
// o.depthBack (the depth pwWarBack is drawn at, default 0.6), o.t, o.blast or o.tBlast, o.blastX, o.dust, o.pan
function pwWarLights(cam, o = {}) {
    const d = o.depthBack ?? 0.6, t = o.t || 0, zb = bd2Zoom(cam, d), pan = o.pan || 0, P = (x, y, k = 1) => bd2Scr(cam, d, x - pan * k, y), tau = o.tBlast == null ? -1 : t - o.tBlast, blast = clamp(o.blast ?? pwWarBlastK(tau)), dust = clamp(o.dust || 0);
    const f = P(PW_WAR.FIRE.x, PW_WAR.FIRE.y + 50, 0.6), s = P(PW_WAR.SUN.x, PW_WAR.SUN.y, 0.35), ln = P(236, 1268), b = P(o.blastX ?? PW_WAR.BLAST.x, PW_WAR.BLAST.y, 0.6), fk = bd2Flick(t, 3, 1.7);
    return [
        { x: W / 2, y: -500, r: 2500, c: '#aab4c2', k: 0.72, name: 'sky' },
        { x: s[0], y: s[1], r: 900 * zb, c: '#d8ceb4', k: 0.3, name: 'sun' },
        { x: f[0], y: f[1], r: 1000 * zb, c: '#ff8e46', k: 0.72 * fk, bloom: 150 * zb, name: 'fire' },
        { x: f[0], y: f[1] + 150 * zb, r: 1300 * zb, c: '#e07a3c', k: 0.3 * fk, sy: 0.5, name: 'fireGround' },
        { x: ln[0], y: ln[1], r: 300 * zb, c: '#ff8e46', k: 0.3 * fk, name: 'lane' },
        { x: b[0], y: b[1], r: 2600 * zb, c: '#ffa458', k: 1.2 * blast, bloom: blast > 0.05 ? 260 * zb : 0, name: 'blast' },
        { x: W / 2, y: H * 0.45, r: 2600, c: '#c9b898', k: 0.6 * dust, name: 'dust' },
    ];
}
// ============================================================================ pwWarEye: the street, held in an iris
// draw inside an iris of radius R centred (ix, iy) (the caller clips to the iris); k 0..1 fades it in
function pwWarEye(ctx, ix, iy, R, k, t) {
    if (k <= 0.004) return;
    const s = R / 50, pulse = (T, off) => { const u = t / T + off, e = Math.floor(u), f = (u - e) * T; return hash(e * 7.31 + off * 13) > 0.3 ? Math.exp(-f / 0.16) * clamp(f / 0.03) : 0; }, p1 = pulse(0.87, 0.2), p2 = pulse(1.31, 0.6), p3 = pulse(0.61, 0.9), fk = bd2Flick(t, 6, 1.6), pm = Math.max(p1, p2, p3);
    ctx.save(); ctx.translate(ix, iy); ctx.scale(s, s); ctx.beginPath(); ctx.arc(0, 0, 50, 0, TAU); ctx.clip(); ctx.globalAlpha = clamp(k);
    // smoke sky over a burning horizon
    ctx.fillStyle = pwWarLg(ctx, 0, -50, 0, 50, [[0, '#1a202a'], [0.25, '#3c3c40'], [0.42, '#8a5232'], [0.56, '#e8843a'], [0.68, '#ffbe70'], [0.76, '#6a3c24'], [1, '#1a1210']]); ctx.fillRect(-50, -50, 100, 100);
    ctx.globalCompositeOperation = 'lighter';
    ctx.fillStyle = pwWarRg(ctx, -6, 20, 44, [[0, `rgba(255,170,90,${0.5 * fk})`], [1, 'rgba(255,120,50,0)']]); ctx.fillRect(-50, -30, 100, 80);
    for (const [fx, fy, p, rr] of [[-20, 16, p1, 40], [14, 20, p2, 34], [34, 14, p3, 26]]) if (p > 0.01) { ctx.fillStyle = pwWarRg(ctx, fx, fy, rr, [[0, `rgba(255,244,214,${p})`], [0.3, `rgba(255,190,110,${0.7 * p})`], [1, 'rgba(255,130,60,0)']]); ctx.fillRect(fx - rr, fy - rr, rr * 2, rr * 2); }
    ctx.globalCompositeOperation = 'source-over';
    // a column of smoke leaning with the wind
    for (let i = 0; i < 5; i++) { const u = pwWarWrap(t * 0.12 + i / 5, 1); ctx.fillStyle = `rgba(20,20,26,${0.6 * Math.sin(Math.PI * u)})`; ctx.beginPath(); ctx.arc(16 + u * u * 22, 14 - u * 52, 4 + u * 11, 0, TAU); ctx.fill(); }
    // the ruin: a gutted block with its windows open to the fire, a lower house, a leaning pole
    ctx.fillStyle = '#090b10'; ctx.beginPath();
    ctx.moveTo(-52, 52); ctx.lineTo(-52, -6); ctx.lineTo(-40, -6); ctx.lineTo(-40, -27); ctx.lineTo(-25, -27); ctx.lineTo(-23, -21); ctx.lineTo(-18, -23); ctx.lineTo(-15, -12); ctx.lineTo(-10, -14); ctx.lineTo(-7, -2); ctx.lineTo(-2, 0); ctx.lineTo(-2, 9); ctx.lineTo(3, 9); ctx.lineTo(4, 3); ctx.lineTo(9, -7); ctx.lineTo(13, -3); ctx.lineTo(16, -9); ctx.lineTo(23, -1); ctx.lineTo(24, 6); ctx.lineTo(31, 5); ctx.lineTo(31, -2); ctx.lineTo(35, -2); ctx.lineTo(35, 8); ctx.lineTo(52, 9); ctx.lineTo(52, 52); ctx.closePath();
    for (const [wx, wy, ww, wh] of [[-36, -21, 5, 7], [-27, -21, 5, 7], [-36, -9, 5, 7], [-27, -9, 5, 7], [-18, -7, 5, 7], [-36, 3, 5, 7], [-27, 3, 5, 7], [-18, 4, 5, 7], [-9, 5, 4, 6], [8, 3, 4.5, 6], [16, 4, 4.5, 6], [-47, 2, 4, 7]]) { ctx.moveTo(wx, wy); ctx.lineTo(wx, wy + wh); ctx.lineTo(wx + ww, wy + wh); ctx.lineTo(wx + ww, wy); ctx.closePath(); }
    ctx.fill('evenodd');
    ctx.strokeStyle = '#090b10'; ctx.lineWidth = 1.6; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(42, 12); ctx.lineTo(46, -20); ctx.moveTo(41, -15); ctx.lineTo(50, -17); ctx.moveTo(46, -16); ctx.quadraticCurveTo(36, -4, 31, -2); ctx.stroke();
    // the fire's edge on the broken tops
    ctx.strokeStyle = `rgba(255,186,120,${clamp(0.4 + 0.5 * pm)})`; ctx.lineWidth = 0.9; ctx.beginPath(); ctx.moveTo(-25, -27); ctx.lineTo(-23, -21); ctx.lineTo(-18, -23); ctx.lineTo(-15, -12); ctx.lineTo(-10, -14); ctx.lineTo(-7, -2); ctx.lineTo(-2, 0); ctx.moveTo(4, 3); ctx.lineTo(9, -7); ctx.lineTo(13, -3); ctx.lineTo(16, -9); ctx.lineTo(23, -1); ctx.stroke();
    // the cornea's curve: darker toward the rim
    ctx.fillStyle = pwWarRg(ctx, 0, 0, 50, [[0, 'rgba(0,0,0,0)'], [0.7, 'rgba(0,0,0,0.12)'], [1, 'rgba(0,0,0,0.6)']]); ctx.fillRect(-50, -50, 100, 100);
    ctx.restore();
}
// ============================================================================ lab previews (lab/pt_lab.html#war:{...}@t)
// args: cam {x,y,z,r}, depth (0.6), blast, dust, pan, calm, tau (seconds since the explosion), fg (false), amb, light (false)
PT_LAB.war = (ctx, t, a) => {
    const cam = Object.assign({ x: 0, y: 0, z: 1, r: 0 }, a.cam || {}), d = a.depth ?? 0.6, tB = a.tau != null ? t - a.tau : a.tBlast, A = Object.assign({}, a, { tBlast: tB });
    layer(ctx, cam, d, () => pwWarBack(ctx, t, A));
    if (a.smoke !== false) layer(ctx, cam, 1, () => pwWarSmoke(ctx, t, { y: 1500, h: 500, a: 0.22, seed: 5 }));
    if (a.fg !== false) soft(ctx, 'pwfg', a.fgBlur ?? 4, x => layer(x, cam, 1.4, () => pwWarFg(x, t, A)));
    pwWarAsh(ctx, t, A);
    if (a.light !== false) bd2Light(ctx, a.amb || PW_WAR.AMB, pwWarLights(cam, Object.assign({ t, depthBack: d }, A)));
    if (tB != null) layer(ctx, cam, d, () => pwWarBlast(ctx, t, tB, A));
};
PT_LAB.warback = (ctx, t, a) => { const tB = a.tau != null ? t - a.tau : a.tBlast; pwWarBack(ctx, t, Object.assign({}, a, { tBlast: tB })); if (tB != null && a.front) pwWarBlast(ctx, t, tB, a); };
PT_LAB.warblast = (ctx, t, a) => PT_LAB.war(ctx, t, Object.assign({ tau: 0.3 }, a));
PT_LAB.wardust = (ctx, t, a) => { const cam = Object.assign({ x: 0, y: 0, z: 1, r: 0 }, a.cam || {}); layer(ctx, cam, 1, () => pwWarDustScene(ctx, t, a)); };
PT_LAB.warfg = (ctx, t, a) => { ctx.fillStyle = pwWarLg(ctx, 0, 0, 0, H, [[0, '#6c7480'], [0.6, '#a89878'], [1, '#6c6a66']]); ctx.fillRect(0, 0, W, H); if (a.blur) soft(ctx, 'pwfg', a.blur, x => pwWarFg(x, t, a)); else pwWarFg(ctx, t, a); };
PT_LAB.wareye = (ctx, t, a) => { ctx.fillStyle = '#d8d2cc'; ctx.fillRect(0, 0, W, H);
    for (const [x, y, R] of [[540, 560, a.R ?? 420], [300, 1360, 60], [540, 1360, 45], [760, 1360, 35]]) { ctx.fillStyle = '#5a4030'; ctx.beginPath(); ctx.arc(x, y, R * 1.04, 0, TAU); ctx.fill(); ctx.save(); ctx.beginPath(); ctx.arc(x, y, R, 0, TAU); ctx.clip(); ctx.fillStyle = '#6a4a30'; ctx.fillRect(x - R, y - R, R * 2, R * 2); pwWarEye(ctx, x, y, R, a.k ?? 1, t); ctx.fillStyle = '#060608'; ctx.beginPath(); ctx.arc(x, y, R * 0.3, 0, TAU); ctx.fill(); ctx.restore(); } };
PT_LAB.warperf = (ctx, t, a) => { const cam = { x: 0, y: 0, z: 1, r: 0 }, T = {}, n = 20, tm = (k, fn) => { const t0 = performance.now(); for (let i = 0; i < n; i++) { fn(t + i / 60); ctx.getImageData(0, 0, 1, 1); } T[k] = ((performance.now() - t0) / n).toFixed(1); };
    PT_LAB.war(ctx, t, a); pwWarDustScene(ctx, t, a); for (const u of [0.2, 0.4, 0.55, 0.7, 0.9]) pwWarBlast(ctx, t, t - u, a); ctx.getImageData(0, 0, 1, 1);       // warm-up: build every cached sprite first
    tm('back', tt => pwWarBack(ctx, tt, a)); tm('backDust', tt => pwWarBack(ctx, tt, { dust: 0.7, blast: 0.5 })); tm('fg', tt => pwWarFg(ctx, tt, a)); tm('ash', tt => pwWarAsh(ctx, tt, a)); tm('smoke', tt => pwWarSmoke(ctx, tt, a)); tm('blast', tt => pwWarBlast(ctx, tt, t - 0.4, a)); tm('dustScene', tt => pwWarDustScene(ctx, tt, a)); tm('dustBack', tt => pwWarDustScene(ctx, tt, { part: 'back' })); tm('blast65', tt => pwWarBlast(ctx, tt, t - 0.65, a)); tm('lights', tt => bd2Light(ctx, PW_WAR.AMB, pwWarLights(cam, { t: tt }))); tm('eye', tt => pwWarEye(ctx, 540, 900, 50, 1, tt)); tm('full', tt => PT_LAB.war(ctx, tt, a)); tm('fullBlast', tt => PT_LAB.war(ctx, tt, { tau: 0.45 }));
    ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, 560); ctx.fillStyle = '#fff'; ctx.font = '40px monospace'; ctx.textAlign = 'left'; Object.keys(T).forEach((k, i) => ctx.fillText(k + ' ' + T[k] + ' ms', 40, 60 + i * 50)); console.error('PERF ' + JSON.stringify(T)); };

// ============================================================================
// V3 · THE BLAST AS A LAYERED SHOCK FRONT (replaces the soft dome of pwWarBlast in the film's W5/W5B/W6).
// Three curtains of dust come down the street at different depths, speeds, densities and colours: a tall dark
// trailing column, the ochre main front with a boiling, curling top edge, and a pale ground surge racing ahead with
// torn wisps. Each is a body in perspective (it fills the street between the facades and is cut by the ground) plus
// lobes along its edge that roll forward and boil up and fall back, so the edge is never a soft blob. Grit, plaster
// chips and paper are thrown ahead of it. All in the street's world space (draw in the same layer as pwWarBack).
// ============================================================================
const PW_SHOCK = { T: 0.69, Z0: 52, Z1: 2.6 };   // the main front reaches the two men (z ~ 3 m) at tau = T
function pwShockZ(tau, lag = 0) { const u = clamp((tau - lag) / PW_SHOCK.T); return PW_SHOCK.Z1 + (PW_SHOCK.Z0 - PW_SHOCK.Z1) * Math.pow(1 - u, 1.45); }
const PW_SHOCK_L = {
    far:  { lag: 0.16, dz: 5, hM: 13, wM: 9, pal: ['#8a8072', '#5c544a', '#34302c'], n: 9, seed: 3, roll: 2.2, a: 0.95, body: '#4a443c', hot: 1 },
    main: { lag: 0, dz: 0, hM: 9.5, wM: 6.2, pal: ['#c8b490', '#9c8464', '#64523e'], n: 11, seed: 7, roll: 3.4, a: 1, body: '#8c7658', hot: 0.6 },
    surge:{ lag: -0.07, dz: -1.2, hM: 2.4, wM: 6.0, pal: ['#d8c9a8', '#b8a482', '#86745a'], n: 13, seed: 11, roll: 6, a: 0.92, body: '#bba67e', hot: 0 },
};
// V3: the front is no longer built from billow sprites. Each curtain is a VOLUMETRIC DENSITY FIELD: seeded, domain-
// warped value noise evaluated on a quarter-resolution grid over the curtain's screen box, advected forward and up over
// time (the wall rolls and boils), thresholded against a ragged height profile, then shaded from the density itself:
// what lies under thick dust is dark, thin edges are back-lit by the bright sky (warm from the flash at first), the
// base along the road is dense and dark. The grid is upscaled with a slight blur, so no shape ever repeats.
const PVD = (() => { const r = rngFrom(4242), p = new Uint8Array(512), v = new Float32Array(256); for (let i = 0; i < 256; i++) { p[i] = i; v[i] = r(); }
    for (let i = 255; i > 0; i--) { const j = Math.floor(r() * (i + 1)), q = p[i]; p[i] = p[j]; p[j] = q; } for (let i = 0; i < 256; i++) p[i + 256] = p[i]; return { p, v }; })();
function pvdN2(x, y) { const xi = Math.floor(x), yi = Math.floor(y), xf = x - xi, yf = y - yi, X = xi & 255, Y = yi & 255, p = PVD.p, v = PVD.v;
    const a = v[p[p[X] + Y]], b = v[p[p[X + 1] + Y]], c = v[p[p[X] + Y + 1]], d = v[p[p[X + 1] + Y + 1]], u = xf * xf * (3 - 2 * xf), w = yf * yf * (3 - 2 * yf);
    return a + (b - a) * u + (c - a) * w + (a - b - c + d) * u * w; }
function pvdF2(x, y, oct) { let s = 0, a = 0.5, f = 1, n = 0; for (let i = 0; i < oct; i++) { s += a * pvdN2(x * f + i * 17.3, y * f + i * 9.1); n += a; a *= 0.5; f *= 2.03; } return s / n; }
const PW_VOL_C = 4;   // grid cell (px): quarter resolution
function pwShockField(ctx, t, tau, L, z, born, o = {}) {
    const s = pwWarGs(z), yb = pwWarGp(0, z)[1], X0 = PW_WAR.VP.x, grow = clamp((PW_SHOCK.Z0 + 6 - z) / 12), hM = L.hM * (0.35 + 0.65 * grow), wM = L.wM * (0.7 + 0.3 * grow), Hp = hM * s, Wp = wM * s;
    let x0 = X0 - Wp * 1.12, x1 = X0 + Wp * 1.12, y0 = yb - Hp * 1.5, y1 = yb + Math.max(6, 0.12 * s);
    x0 = Math.max(-260, x0); x1 = Math.min(W + 260, x1); y0 = Math.max(-260, y0); y1 = Math.min(H + 260, y1); if (x1 - x0 < 4 || y1 - y0 < 4) return;
    let c = PW_VOL_C; while ((x1 - x0) / c > 400 || (y1 - y0) / c > 640) c *= 1.25;
    const gw = Math.ceil((x1 - x0) / c), gh = Math.ceil((y1 - y0) / c), sd = L.seed * 13.7, roll = L.roll, hotK = L.hot * Math.exp(-tau / 0.35);
    const D = new Float32Array(gw * gh), top = new Float32Array(gw), asp = wM / hM;
    // the ragged height of the wall along its width (low toward the facades), slowly changing
    for (let i = 0; i < gw; i++) { const u = (x0 + (i + 0.5) * c - X0) / Wp; top[i] = (0.74 + 0.42 * (pvdF2(u * asp * 0.55 + sd, tau * 0.45 + sd, 3) - 0.5) * 2) * (0.55 + 0.45 * Math.cos(clamp(Math.abs(u), 0, 1) * Math.PI / 2)); }
    for (let j = 0; j < gh; j++) { const v = (yb - (y0 + (j + 0.5) * c)) / Hp; if (v < -0.04) continue; const gcut = smooth(clamp((v + 0.04) / 0.05));
        for (let i = 0; i < gw; i++) { const u = (x0 + (i + 0.5) * c - X0) / Wp; if (Math.abs(u) > 1.12) continue; const px = u * asp, py = v;
            // domain warp, then a turbulent field scrolling up and over (the rolling of the wall)
            const q = pvdF2(px * 1.25 + sd, py * 1.25 - tau * roll * 0.22 + sd, 2), n = pvdF2(px * 2.7 + 2.4 * q + sd * 0.5, py * 2.7 - tau * roll * 0.5 + 2.4 * q, 4);
            const e = top[i] - v + (n - 0.5) * 0.8 - Math.max(0, Math.abs(u) - 0.9) * 2.5;
            if (e <= 0) continue; D[j * gw + i] = clamp(e * 3.4) * (0.7 + 0.6 * n) * gcut; } }
    const cl = hex2rgb(L.pal[0]), cm = hex2rgb(L.pal[1]), cd = hex2rgb(L.body), cb = hex2rgb('#2a241e'), rimC = hex2rgb(hotK > 0.08 ? '#ffc890' : '#efe4cc'), rimW = hex2rgb('#efe4cc');
    const buf = pooled('pwvol', 420, 680), g = buf.getContext('2d'), img = g.createImageData(gw, gh), P = img.data, kU = Math.max(1, Math.round(0.07 * Hp / c)), ab = born * (o.a ?? 1);
    for (let j = 0; j < gh; j++) { const v = (yb - (y0 + (j + 0.5) * c)) / Hp, low = clamp(1 - v / 0.38);
        for (let i = 0; i < gw; i++) { const d = D[j * gw + i]; if (d <= 0.002) continue;
            // light from above and behind: how much dust lies between this cell and the sky
            const k0 = Math.max(1, kU >> 2), up0 = j - k0 >= 0 ? D[(j - k0) * gw + i] : 0, up = j - kU >= 0 ? D[(j - kU) * gw + i] : 0, up2 = j - 3 * kU >= 0 ? D[(j - 3 * kU) * gw + i] : 0, lit = clamp(1.15 - 0.9 * Math.max(0, up0 - d * 0.6) - 0.55 * up - 0.3 * up2);
            const dens = clamp(d * 1.3), k1 = clamp(lit * 0.55 + 0.1 * v), k2 = low * 0.75 * dens;
            let r = cd[0] + (cm[0] - cd[0]) * k1, gg = cd[1] + (cm[1] - cd[1]) * k1, b = cd[2] + (cm[2] - cd[2]) * k1;
            const k3 = clamp((lit - 0.7) / 0.3) * (1 - dens * 0.7) * 0.8; r += (cl[0] - r) * k3; gg += (cl[1] - gg) * k3; b += (cl[2] - b) * k3;
            r += (cb[0] - r) * k2; gg += (cb[1] - gg) * k2; b += (cb[2] - b) * k2;
            // the back-lit rim: thin dust with clear sky above it glows (warm right after the flash)
            const rim = Math.pow(1 - dens * 0.85, 2) * clamp(d * 6) * lit * clamp(v / 0.25), rk = rim * (0.9 + 1.2 * hotK), rc = hotK > 0.08 ? rimC : rimW;
            r += (rc[0] - r) * clamp(rk); gg += (rc[1] - gg) * clamp(rk); b += (rc[2] - b) * clamp(rk);
            const o4 = (j * gw + i) * 4; P[o4] = r; P[o4 + 1] = gg; P[o4 + 2] = b; P[o4 + 3] = 255 * clamp(d * 3) * ab; } }
    g.clearRect(0, 0, gw + 2, gh + 2); g.putImageData(img, 0, 0);
    ctx.save(); ctx.imageSmoothingEnabled = true; ctx.imageSmoothingQuality = 'high'; ctx.filter = `blur(${(c * 0.32).toFixed(1)}px)`; ctx.drawImage(buf, 0, 0, gw, gh, x0, y0, gw * c, gh * c); ctx.restore();
}
function pwShockLayer(ctx, t, tau, L, o = {}) {
    const z = Math.max(0.9, pwShockZ(tau, L.lag) + L.dz), born = smooth(clamp((tau - 0.04 - Math.max(0, L.lag)) / 0.1)) * (o.a ?? 1) * L.a * smooth(clamp((z - 0.95) / 1.4)); if (born <= 0.004 || z > PW_SHOCK.Z0 + 6) return;
    const s = pwWarGs(z), yb = pwWarGp(0, z)[1], X = xm => PW_WAR.VP.x + PW_WAR.F * xm / z;
    ctx.save(); ctx.globalAlpha = born;
    // its shadow running ahead on the road
    pwWarEll(ctx, X(0), yb + 0.06 * s, L.wM * s * 1.3, 0.5 * s + 6, '#1c1814', 0.55 * born);
    ctx.restore();
    pwShockField(ctx, t, tau, L, z, born, {});
    // fast streaks of grit racing ahead of the front along the road, fanning out from the middle of the street
    ctx.save();
    for (let i = 0; i < 12; i++) { const h1 = hash(i * 6.7 + L.seed), h2 = hash(i * 3.9 + L.seed * 2), ph = pwWarWrap(tau * (2.2 + 1.5 * h2) + h1, 1), sd = i % 2 ? 1 : -1, xm = sd * (0.4 + 4.6 * ph) * (0.6 + 0.4 * h1), zz = Math.max(0.9, z - 2.5 * ph);
        const P = pwWarGp(xm, zz), ss = pwWarGs(zz), w = (1.2 + 1.6 * h2) * ss, hgt = (0.05 + 0.06 * h1) * ss, a = born * 0.45 * Math.sin(ph * Math.PI);
        if (a < 0.02 || w > 2600) continue; ctx.globalAlpha = a; ctx.fillStyle = pwWarLg(ctx, P[0] - w / 2, 0, P[0] + w / 2, 0, [[0, col(L.pal[0], 0)], [0.6, col(L.pal[0], 0.9)], [1, col(L.pal[0], 0)]]);
        ctx.beginPath(); ctx.ellipse(P[0], P[1] - hgt * (1 + 2 * h2), w / 2, hgt, 0, 0, TAU); ctx.fill(); }
    ctx.restore();
}
// all three, far to near. o.zMin / o.zMax: only the curtains whose depth is in that range (to split them round characters)
function pwShock(ctx, t, tB, o = {}) {
    const tau = t - tB; if (tau < 0) return;
    for (const k of ['far', 'main', 'surge']) { const L = PW_SHOCK_L[k], z = pwShockZ(tau, L.lag) + L.dz; if (o.zMin != null && z < o.zMin) continue; if (o.zMax != null && z >= o.zMax) continue; pwShockLayer(ctx, t, tau, L, o); }
}
// grit, plaster chips, small stones and paper thrown ahead of the front, and dust shaken from ledges, cables and
// signs as it passes. Tiny, never shrapnel. o.near: the fraction drawn very close to the lens (in front of characters)
function pwShockDebris(ctx, t, tB, o = {}) {
    const tau = t - tB; if (tau < 0.06) return; const V = PW_WAR.VP, n = o.n ?? 70;
    ctx.save(); ctx.lineCap = 'round';
    for (let i = 0; i < n; i++) { const h1 = hash(i * 3.7 + 5), h2 = hash(i * 6.1 + 2), h3 = hash(i * 8.3 + 7), t0 = 0.08 + 0.5 * h1, a = tau - t0; if (a <= 0 || a > 1.6) continue;
        // launched from the front at time t0, flying toward the lens (depth falls) and falling under gravity
        const z0 = pwShockZ(t0) - 1.5, z = Math.max(0.6, z0 - a * (18 + 26 * h2)); if (o.zMin != null && z < o.zMin) continue; if (o.zMax != null && z >= o.zMax) continue;
        const xm = (h3 - 0.5) * 9, ym = 0.3 + 3.5 * h2 + 6 * a - 9.8 * a * a * 0.9, sx = V.x + PW_WAR.F * xm / z, sy = V.y + (PW_WAR.CAM_H - Math.max(0, ym)) * PW_WAR.F / z, sc = PW_WAR.F / z;
        const kind = i % 5, sz = (kind === 4 ? 0.09 : 0.02 + 0.035 * h1) * sc, al = clamp(a / 0.05) * clamp((1.6 - a) / 0.3) * (o.a ?? 1);
        if (sz < 0.6 || al <= 0.01) continue;
        const pz = Math.max(0.6, z0 - (a - 0.03) * (18 + 26 * h2)), pym = 0.3 + 3.5 * h2 + 6 * (a - 0.03) - 9.8 * (a - 0.03) * (a - 0.03) * 0.9, px = V.x + PW_WAR.F * xm / pz, py = V.y + (PW_WAR.CAM_H - Math.max(0, pym)) * PW_WAR.F / pz;
        if (kind < 3) { ctx.strokeStyle = `rgba(200,184,150,${0.22 * al})`; ctx.lineWidth = sz * 0.9; ctx.beginPath(); ctx.moveTo(px, py); ctx.lineTo(sx, sy); ctx.stroke(); }   // the dust trail
        ctx.save(); ctx.translate(sx, sy); ctx.rotate(a * (8 + 10 * h3) + i); ctx.globalAlpha = al;
        if (kind === 4) { ctx.scale(1, 0.3 + 0.7 * Math.abs(Math.cos(a * 9 + i))); ctx.fillStyle = '#e6dcc4'; ctx.fillRect(-sz, -sz * 0.7, sz * 2, sz * 1.4); ctx.fillStyle = 'rgba(110,98,80,0.35)'; ctx.fillRect(-sz * 0.7, -sz * 0.25, sz * 1.3, sz * 0.12); }
        else if (kind === 3) { ctx.fillStyle = '#d8cfbc'; ctx.beginPath(); ctx.moveTo(-sz, -sz * 0.4); ctx.lineTo(sz * 0.6, -sz * 0.7); ctx.lineTo(sz, sz * 0.3); ctx.lineTo(-sz * 0.4, sz * 0.6); ctx.closePath(); ctx.fill(); ctx.fillStyle = 'rgba(80,70,60,0.5)'; ctx.fillRect(-sz * 0.6, sz * 0.1, sz * 1.2, sz * 0.25); }   // a plaster chip
        else { ctx.fillStyle = ['#5a5046', '#7a6a58', '#4a4038'][kind]; ctx.beginPath(); ctx.ellipse(0, 0, sz, sz * 0.75, 0, 0, TAU); ctx.fill(); ctx.fillStyle = 'rgba(230,214,180,0.45)'; ctx.beginPath(); ctx.ellipse(-sz * 0.3, -sz * 0.3, sz * 0.45, sz * 0.3, 0, 0, TAU); ctx.fill(); }   // a pebble
        ctx.restore(); }
    ctx.restore();
}
// inside the passing dust, a medium shot: billows streaming at the lens from the vanishing point at three depths (far
// dark and slow, middle ochre, near pale and fast), so depth reads through parallax. o.vp [x, y] screen point they
// stream from, o.k density 0..1, o.zMin/zMax to split the near ones in front of characters, o.dark (0..1) light level
function pwDustStorm(ctx, t, tau, o = {}) {
    const vp = o.vp || [540, 900], k = o.k ?? 1, F = 900; if (k <= 0.004) return;
    const LAY = [['#8a7e6c', '#665c4e', '#433c34', 0.85, 30], ['#c8b490', '#9c8668', '#6a5a46', 0.8, 46], ['#eee2c6', '#c8b694', '#948264', 0.55, 70]];
    ctx.save();
    for (let i = 0; i < 46; i++) { const h1 = hash(i * 4.3 + 1), h2 = hash(i * 7.9 + 3), h3 = hash(i * 2.2 + 9), li = i % 3, Ly = LAY[li], speed = [5, 8, 12][li] * (0.8 + 0.4 * h2), life = 12 / speed;
        const ph = pwWarWrap(tau / life + h1, 1), z = lerp(12, 0.5, ph); if (o.zMin != null && z < o.zMin) continue; if (o.zMax != null && z >= o.zMax) continue;
        const ang = h3 * TAU, off = (0.8 + 2.6 * h2), x = vp[0] + Math.cos(ang) * off * F / z * 0.5, y = vp[1] + Math.sin(ang) * off * F / z * 0.32 + (1 - ph) * 0 + ph * ph * 120, w = (1.6 + 1.2 * h1) * F / z;
        const a = k * Ly[3] * Math.sin(ph * Math.PI) * (z < 1.4 ? clamp((z - 0.5) / 0.9) : 1); if (a <= 0.01 || w > 6000) continue;
        ctx.globalAlpha = clamp(a); ctx.drawImage(pwWarBillow((i + li) % 4, Ly[0], Ly[1], Ly[2], w > 420 ? 1 : 0), x - w / 2, y - w * 0.4, w, w * 0.8); }
    ctx.restore();
}
