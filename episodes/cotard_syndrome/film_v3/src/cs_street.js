// ============================================================================
// COTARD SYNDROME V3 · the street at dusk, rebuilt (V2's was flat boxes on a grid).
//   A real one-point perspective: eye 2.9 m above the cobbles (the walkers' lanes were laid out for that height),
//   focal 1000 px, horizon at ST.vy. A dusk sky with time-lapse clouds, a crescent moon and the first stars; an old
//   town at the end of the street with a clock tower; terraced houses of varied height and colour (cornices, string
//   courses, framed windows with sills and shutters, warm / cool / dark interiors with curtains, balconies with iron
//   railings, mansard roofs with dormers and chimneys); shops at street level with lit displays, striped awnings,
//   fascia boards and hanging blade signs; café tables with candles, bicycles, planters and street trees; cobbles
//   that catch the light, wet reflections, lantern street lamps with pools of light; festoon lights strung across.
//   The town is laid out once from a seed and drawn once per cold value into a cached canvas (no clock, no
//   Math.random: identical in every worker). Sky, clouds, stars, festoons and windows switching on are per frame.
// ============================================================================
'use strict';
const STF = 1000, STE = 2.9;
function stP(X, Y, Z) { return [ST.vx + STF * X / Z, ST.vy - STF * (Y - STE) / Z]; }
function stPoly(ctx, pts) { ctx.beginPath(); ctx.moveTo(pts[0][0], pts[0][1]); for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]); ctx.closePath(); }
// a rectangle on the facade plane X (= sd * xf): z0..z1 along the street, y0..y1 up
function stWall(X, z0, z1, y0, y1) { return [stP(X, y0, z0), stP(X, y1, z0), stP(X, y1, z1), stP(X, y0, z1)]; }
// a horizontal disk (tables, light pools): projected outline
function stDisk(X, Y, Z, r, n = 18) { const p = []; for (let i = 0; i < n; i++) { const a = TAU * i / n; p.push(stP(X + r * Math.cos(a), Y, Z + r * Math.sin(a))); } return p; }
const ST_PAL = ['#c99a5b', '#b86a4a', '#c98a7c', '#8a9a78', '#6f8296', '#d8c4a0', '#9a5a44', '#c8a24a', '#7a5a6a', '#a87a5a'];
const ST_SHOP = ['cafe', 'bakery', 'books', 'flowers', 'wine', 'tea', 'cafe', 'shop', 'shop', 'flowers'];
const ST_SIGN = { cafe: 'CAFÉ', bakery: 'BAKERY', books: 'BOOKS', flowers: 'FLOWERS', wine: 'WINE', tea: 'TEA', shop: '' };
const ST_AWN = [['#a8323a', '#f0e4cc'], ['#2a5a4a', '#efe4cc'], ['#2e3e6a', '#ece2ce'], ['#b8742a', '#f4e8d0'], ['#6a2a4a', '#efe0d0']];
let ST_PLAN = null;
function stPlan() {
    if (ST_PLAN) return ST_PLAN;
    const r = rngFrom(7301), pick = a => a[Math.floor(r() * a.length)], B = [];
    for (const sd of [-1, 1]) {
        let z = sd < 0 ? 3.2 : 5.0, i = 0;
        while (z < 165) {
            const w = 6.5 + r() * 5 + z * 0.02, floors = 3 + Math.floor(r() * 3), shop = ST_SHOP[(i * 3 + (sd > 0 ? 5 : 0) + Math.floor(r() * 3)) % ST_SHOP.length];
            B.push({ sd, z0: z, z1: z + w, xf: 7.5 + (r() - 0.5) * 0.6, floors, gh: 4.3, fh: 3.25, col: pick(ST_PAL), trim: r() < 0.7 ? '#efe2c8' : '#d8c8b0',
                roof: r() < 0.55 ? 'mansard' : 'flat', shutter: r() < 0.5 ? pick(['#4a6a5a', '#3e5a7a', '#7a4a3a', '#5a6a4a', '#8a7a5a']) : null, balcony: r() < 0.55, boxes: r() < 0.4,
                shop, awning: shop !== 'shop' || r() < 0.4 ? pick(ST_AWN) : null, blade: r() < 0.65, fascia: pick(['#1e3a30', '#4a1e24', '#1e2a44', '#3a2a1e', '#2a2a2a']), seed: Math.floor(r() * 1e6), i });
            z += w; i++;
        }
    }
    // the lamps, trees, café tables, bicycles, planters (on the pavements), the festoons (across the street)
    const lamps = [], trees = [], props = [];
    for (const sd of [-1, 1]) for (let z = sd < 0 ? 8.5 : 14.0; z < 150; z += 11 + z * 0.08) lamps.push({ sd, X: sd * 5.45, z });
    for (const [sd, z] of [[-1, 24], [1, 31], [-1, 47], [1, 64], [-1, 82]]) trees.push({ sd, X: sd * 5.7, z, s: 0.9 + ((z * 7) % 3) * 0.08 });
    for (const b of B) {
        const mid = (b.z0 + b.z1) / 2;
        if (b.shop === 'cafe' && b.z0 < 70) for (let k = 0; k < 2; k++) props.push({ kind: 'table', sd: b.sd, X: b.sd * (b.xf - 1.4 - k * 0.15), z: b.z0 + 1.6 + k * 2.6 });
        else if (b.shop === 'flowers' && b.z0 < 90) props.push({ kind: 'stall', sd: b.sd, X: b.sd * (b.xf - 0.7), z: mid });
        else if (b.i % 3 === 1 && b.z0 < 60) props.push({ kind: 'bike', sd: b.sd, X: b.sd * (b.xf - 0.45), z: b.z0 + 1.2 });
        if (b.i % 2 === 0 && b.z0 < 110) props.push({ kind: 'planter', sd: b.sd, X: b.sd * (b.xf - 0.55), z: b.z1 - 0.8 });
    }
    // windows that switch on during the time-lapse (upper floors only: nothing nearer stands in front of them)
    const toggles = [], rt = rngFrom(911);
    for (const b of B) { if (b.z0 < 14 || b.z0 > 46 || b.floors < 3) continue;
        const n = Math.max(2, Math.floor((b.z1 - b.z0) / 2.7)), c = Math.floor(rt() * n), f = 2 + Math.floor(rt() * (b.floors - 2));
        toggles.push({ b, c, f, t: 25.2 + rt() * 5.0, col: rt() < 0.8 ? '#ffc878' : '#ffe0a8' }); }
    const fest = [9.5, 14.5, 21, 29, 40, 55].map((z, i) => ({ z, sag: 1.05 + (i % 2) * 0.25, h: 6.6 - (i % 3) * 0.25, ph: i * 1.7 }));
    return ST_PLAN = { B, lamps, trees, props, toggles, fest };
}
function stWin(b, c, f) {   // window c on floor f (1 = first floor above the shops): [z0, z1, y0, y1]
    const n = Math.max(2, Math.floor((b.z1 - b.z0) / 2.7)), cw = (b.z1 - b.z0) / n, zc = b.z0 + (c + 0.5) * cw, yb = b.gh + (f - 1) * b.fh + 0.75;
    return [zc - 0.58, zc + 0.58, yb, yb + 1.95];
}
// ---------------------------------------------------------------- one building (facade, end wall, roof, windows, shop)
function stBuilding(ctx, b, gm, haze) {
    const sd = b.sd, X = sd * b.xf, H = b.gh + (b.floors - 1) * b.fh + 0.6, mid = (b.z0 + b.z1) / 2, r = rngFrom(b.seed), D = 11;
    const near = 1 / b.z0, wpx = STF * b.xf * (1 / b.z0 - 1 / b.z1);   // how wide the facade is on screen
    const base0 = gm(b.col), top = csMix(base0, gm('#1e1a4a'), 0.68), base = csMix(base0, gm('#2e2456'), 0.4), low = csMix(base0, gm('#5a2a2a'), 0.28);
    const ink = csA(gm('#1a1016'), 0.55);
    // the end wall (the gable side facing us, seen above the nearer neighbour) and the roof
    const roofH = b.roof === 'mansard' ? 3.2 : 0.9;
    { const pts = b.roof === 'mansard' ? [[b.xf, 0], [b.xf, H], [b.xf + 0.5, H + 0.35], [b.xf + 2.0, H + roofH], [b.xf + D, H + roofH], [b.xf + D, 0]] : [[b.xf, 0], [b.xf, H + 0.9], [b.xf + D, H + 0.9], [b.xf + D, 0]];
      stPoly(ctx, pts.map(([x, y]) => stP(sd * x, y, b.z0))); const p0 = stP(X, H, b.z0);
      ctx.fillStyle = lgr(ctx, 0, p0[1], 0, stP(X, 0, b.z0)[1], [[0, csMix(top, '#000000', 0.25)], [1, csMix(low, '#000000', 0.3)]]); ctx.fill(); ctx.strokeStyle = ink; ctx.lineWidth = Math.max(1, 2 * 10 * near); ctx.stroke();
      // chimneys on the gable
      for (const cx of [b.xf + 3.2, b.xf + 7.5]) { const q = [[cx, H + roofH - 0.2], [cx, H + roofH + 1.5], [cx + 0.9, H + roofH + 1.5], [cx + 0.9, H + roofH - 0.2]].map(([x, y]) => stP(sd * x, y, b.z0 + 0.6));
        stPoly(ctx, q); ctx.fillStyle = gm('#5a3a34'); ctx.fill(); ctx.stroke(); const pt = stP(sd * (cx + 0.45), H + roofH + 1.5, b.z0 + 0.6), cs = STF / (b.z0 + 0.6); ctx.fillStyle = gm('#3a2622'); ctx.fillRect(pt[0] - cs * 0.15, pt[1] - cs * 0.3, cs * 0.3, cs * 0.3); } }
    if (b.roof === 'mansard') {
        const roof = [stP(X - sd * 0.5, H + 0.35, b.z0), stP(sd * (b.xf + 2.0), H + roofH, b.z0), stP(sd * (b.xf + 2.0), H + roofH, b.z1), stP(X - sd * 0.5, H + 0.35, b.z1)];
        stPoly(ctx, roof); ctx.fillStyle = lgr(ctx, 0, roof[1][1], 0, roof[0][1], [[0, gm('#2a2a3e')], [1, gm('#4a4a5e')]]); ctx.fill(); ctx.strokeStyle = ink; ctx.lineWidth = 1.5; ctx.stroke();
        // slate courses and dormers
        ctx.strokeStyle = csA(gm('#1a1a26'), 0.35); ctx.lineWidth = 1; for (let k = 1; k < 5; k++) { const u = k / 5; const a = stP(sd * lerp(b.xf - 0.5, b.xf + 2.0, u), lerp(H + 0.35, H + roofH, u), b.z0), c = stP(sd * lerp(b.xf - 0.5, b.xf + 2.0, u), lerp(H + 0.35, H + roofH, u), b.z1); ctx.beginPath(); ctx.moveTo(...a); ctx.lineTo(...c); ctx.stroke(); }
        if (wpx > 14) { const n = Math.max(1, Math.floor((b.z1 - b.z0) / 3.4)); for (let k = 0; k < n; k++) { const zc = b.z0 + (k + 0.5) * (b.z1 - b.z0) / n, dx = sd * (b.xf + 0.6);
            const fr = [stP(dx, H + 0.6, zc - 0.55), stP(dx, H + 2.2, zc - 0.55), stP(dx, H + 2.9, zc), stP(dx, H + 2.2, zc + 0.55), stP(dx, H + 0.6, zc + 0.55)];
            stPoly(ctx, fr); ctx.fillStyle = gm('#6a5e6e'); ctx.fill(); ctx.strokeStyle = ink; ctx.stroke();
            const gl = stWall(dx, zc - 0.35, zc + 0.35, H + 0.8, H + 1.95); stPoly(ctx, gl); ctx.fillStyle = hash(b.seed + k) < 0.5 ? gm('#ffcf8a') : gm('#2a2a44'); ctx.fill(); } }
    }
    // the facade
    const fa = stWall(X, b.z0, b.z1, 0, H);
    stPoly(ctx, fa); ctx.fillStyle = lgr(ctx, 0, stP(X, H, mid)[1], 0, stP(X, 0, mid)[1], [[0, top], [0.62, base], [1, low]]); ctx.fill();
    ctx.save(); ctx.clip();
    // plaster texture: a few soft blotches and a warm uplight from the shops
    if (wpx > 30) for (let k = 0; k < 10; k++) { const p = stP(X, r() * H, lerp(b.z0, b.z1, r())); ctx.fillStyle = csA(r() < 0.5 ? '#000000' : '#ffffff', 0.035); ellipse(ctx, p[0], p[1], 40 * STF * near / 10, 24 * STF * near / 10); ctx.fill(); }
    { const p = stP(X, 2, mid), q = stP(X, 9, mid); ctx.fillStyle = lgr(ctx, 0, p[1], 0, q[1], [[0, csA(gm('#ffb060'), 0.42)], [1, csA(gm('#ffb060'), 0)]]); ctx.fillRect(-1000, q[1], 3000, p[1] - q[1] + 200); }
    ctx.restore();
    ctx.strokeStyle = ink; ctx.lineWidth = Math.max(1, 14 * near); stPoly(ctx, fa); ctx.stroke();
    // string courses at each floor and the cornice (it stands out toward the street)
    const ledge = (y, out, th, c) => { const q = [stP(X, y, b.z0), stP(X - sd * out, y + th * 0.3, b.z0), stP(X - sd * out, y + th, b.z0), stP(X, y + th, b.z0), stP(X, y + th, b.z1), stP(X - sd * out, y + th, b.z1), stP(X - sd * out, y + th * 0.3, b.z1), stP(X, y, b.z1)];
        ctx.beginPath(); ctx.moveTo(...stP(X - sd * out, y + th, b.z0)); ctx.lineTo(...stP(X - sd * out, y + th, b.z1)); ctx.lineTo(...stP(X - sd * out, y + th * 0.3, b.z1)); ctx.lineTo(...stP(X, y, b.z1)); ctx.lineTo(...stP(X, y, b.z0)); ctx.lineTo(...stP(X - sd * out, y + th * 0.3, b.z0)); ctx.closePath();
        ctx.fillStyle = c; ctx.fill(); ctx.strokeStyle = ink; ctx.lineWidth = 1; ctx.stroke(); return q; };
    for (let f = 1; f < b.floors; f++) ledge(b.gh + (f - 1) * b.fh - 0.15, 0.12, 0.22, gm(csMix(b.trim, '#4a3a50', 0.5)));
    ledge(H - 0.1, 0.5, 0.55, gm(csMix(b.trim, '#2a2034', 0.58)));   // the cornice: we see its shaded underside
    // windows
    const n = Math.max(2, Math.floor((b.z1 - b.z0) / 2.7)), detail = wpx / n;
    for (let f = 1; f < b.floors; f++) for (let c = 0; c < n; c++) {
        const [z0, z1, y0, y1] = stWin(b, c, f), h = hash(b.seed * 0.37 + f * 13.1 + c * 3.7), isT = ST_PLAN.toggles.some(T => T.b === b && T.c === c && T.f === f);
        const kind = isT ? 'dark' : h < 0.42 ? 'warm' : h < 0.58 ? 'amber' : h < 0.66 ? 'cool' : 'dark';
        if (detail > 7) { stPoly(ctx, stWall(X, z0 - 0.14, z1 + 0.14, y0 - 0.14, y1 + 0.18)); ctx.fillStyle = gm(csMix(b.trim, '#3a3048', 0.6)); ctx.fill(); }
        if (b.shutter && detail > 10) for (const [a0, a1] of [[z0 - 0.72, z0 - 0.16], [z1 + 0.16, z1 + 0.72]]) { const sh = stWall(X - sd * 0.04, a0, a1, y0, y1); stPoly(ctx, sh); ctx.fillStyle = gm(csMix(b.shutter, '#20182a', 0.35)); ctx.fill(); ctx.strokeStyle = ink; ctx.lineWidth = 1; ctx.stroke();
            if (detail > 18) { ctx.strokeStyle = csA(gm('#0e0a12'), 0.4); for (let k = 1; k < 9; k++) { const yy = lerp(y0, y1, k / 9); ctx.beginPath(); ctx.moveTo(...stP(X - sd * 0.04, yy, a0)); ctx.lineTo(...stP(X - sd * 0.04, yy, a1)); ctx.stroke(); } } }
        const gl = stWall(X, z0, z1, y0, y1); stPoly(ctx, gl);
        const g0 = stP(X, y1, (z0 + z1) / 2), g1 = stP(X, y0, (z0 + z1) / 2);
        ctx.fillStyle = kind === 'warm' ? lgr(ctx, 0, g0[1], 0, g1[1], [[0, gm('#ffe2a8')], [1, gm('#e89a4a')]]) : kind === 'amber' ? lgr(ctx, 0, g0[1], 0, g1[1], [[0, gm('#ffc870')], [1, gm('#b8642e')]])
            : kind === 'cool' ? lgr(ctx, 0, g0[1], 0, g1[1], [[0, gm('#a8c4e8')], [1, gm('#4a6a9a')]]) : lgr(ctx, 0, g0[1], 0, g1[1], [[0, gm('#4a4a6a')], [0.5, gm('#2a2638')], [1, gm('#1e1a28')]]);
        ctx.fill();
        if (detail > 12) {
            ctx.save(); stPoly(ctx, gl); ctx.clip();
            if (kind !== 'dark') {   // curtains, a lamp, now and then a plant or someone at the window
                for (const [a0, a1] of [[z0, lerp(z0, z1, 0.22 + 0.1 * h)], [lerp(z0, z1, 0.78 - 0.1 * h), z1]]) { stPoly(ctx, stWall(X, a0, a1, y0, y1)); ctx.fillStyle = csA(gm(h < 0.5 ? '#c8704a' : '#e8d0b0'), 0.55); ctx.fill(); }
                const lp = stP(X, y1 - 0.35, lerp(z0, z1, 0.5)); glow(ctx, lp[0], lp[1], 26 * detail / 30, gm('#fff0c0'), 0.6, 'lighter');
                if (h > 0.2 && h < 0.3) { const p = stP(X, y0 + 0.2, lerp(z0, z1, 0.45)); ctx.fillStyle = csA(gm('#2a1a1a'), 0.75); ctx.beginPath(); ctx.ellipse(p[0], p[1] - detail * 0.55, detail * 0.18, detail * 0.24, 0, 0, TAU); ctx.fill(); ctx.fillRect(p[0] - detail * 0.25, p[1] - detail * 0.32, detail * 0.5, detail * 0.4); }
            } else { ctx.fillStyle = csA(gm('#8a7aa8'), 0.25); ctx.beginPath(); const a = stP(X, y1, z0), bb = stP(X, y1, lerp(z0, z1, 0.4)), cc = stP(X, y0, z0); ctx.moveTo(...a); ctx.lineTo(...bb); ctx.lineTo(...cc); ctx.fill(); }
            // glazing bars
            ctx.strokeStyle = gm(csMix(b.trim, '#2a2030', 0.25)); ctx.lineWidth = Math.max(1, detail * 0.06);
            ctx.beginPath(); ctx.moveTo(...stP(X, y0, (z0 + z1) / 2)); ctx.lineTo(...stP(X, y1, (z0 + z1) / 2)); ctx.moveTo(...stP(X, lerp(y0, y1, 0.62), z0)); ctx.lineTo(...stP(X, lerp(y0, y1, 0.62), z1)); ctx.stroke();
            ctx.restore();
        }
        if (kind !== 'dark' && !isT) { const p = stP(X, (y0 + y1) / 2, (z0 + z1) / 2); glow(ctx, p[0], p[1], Math.max(5, detail * 0.95), gm('#ffa850'), 0.1, 'lighter'); }
        // the sill, a window box with flowers
        if (detail > 7) { const s0 = stP(X, y0 - 0.12, z0 - 0.2), s1 = stP(X - sd * 0.16, y0 - 0.06, z0 - 0.2), s2 = stP(X - sd * 0.16, y0 - 0.06, z1 + 0.2), s3 = stP(X, y0 - 0.12, z1 + 0.2);
            stPoly(ctx, [s0, s1, s2, s3]); ctx.fillStyle = gm(csMix(b.trim, '#3a3048', 0.3)); ctx.fill(); }
        if (b.boxes && f === 1 && detail > 9) { const bx = stWall(X - sd * 0.3, z0 - 0.05, z1 + 0.05, y0 - 0.45, y0 - 0.05); stPoly(ctx, bx); ctx.fillStyle = gm('#5a3a2a'); ctx.fill(); const rr = rngFrom(b.seed + c);
            for (let k = 0; k < 9; k++) { const p = stP(X - sd * 0.3, y0 + rr() * 0.12, lerp(z0, z1, rr())); ctx.fillStyle = gm(rr() < 0.35 ? '#4a6a3a' : pick3(rr, ['#e0506a', '#f0a0b0', '#f4e0a0', '#d84a3a'])); ellipse(ctx, p[0], p[1], detail * 0.09, detail * 0.08); ctx.fill(); } }
    }
    // balconies on the first floor: a slab and a wrought-iron railing (in front of the windows)
    if (b.balcony && detail > 6) for (let c = 0; c < n; c++) {
        const [z0, z1, y0] = stWin(b, c, 1), za = z0 - 0.35, zb = z1 + 0.35, yb = y0 - 0.18, out = 0.7, xo = X - sd * out;
        stPoly(ctx, [stP(X, yb, za), stP(xo, yb, za), stP(xo, yb, zb), stP(X, yb, zb)]); ctx.fillStyle = gm('#8a6a66'); ctx.fill();
        stPoly(ctx, [stP(xo, yb, za), stP(xo, yb - 0.18, za), stP(xo, yb - 0.18, zb), stP(xo, yb, zb)]); ctx.fillStyle = gm(csMix(b.trim, '#3a3040', 0.4)); ctx.fill();
        ctx.strokeStyle = csA(gm('#141016'), 0.8); ctx.lineWidth = Math.max(0.7, detail * 0.018);
        const bars = Math.max(4, Math.floor(detail * 0.5)); ctx.beginPath();
        for (let k = 0; k <= bars; k++) { const zz = lerp(za, zb, k / bars); ctx.moveTo(...stP(xo, yb, zz)); ctx.lineTo(...stP(xo, yb + 1.0, zz)); }
        for (const zz of [za, zb]) for (let k = 0; k <= 3; k++) { const xx = lerp(X, xo, k / 3); ctx.moveTo(...stP(xx, yb, zz)); ctx.lineTo(...stP(xx, yb + 1.0, zz)); }
        ctx.moveTo(...stP(xo, yb + 1.0, za)); ctx.lineTo(...stP(xo, yb + 1.0, zb)); ctx.moveTo(...stP(X, yb + 1.0, za)); ctx.lineTo(...stP(xo, yb + 1.0, za)); ctx.moveTo(...stP(X, yb + 1.0, zb)); ctx.lineTo(...stP(xo, yb + 1.0, zb));
        ctx.moveTo(...stP(xo, yb + 0.85, za)); ctx.lineTo(...stP(xo, yb + 0.85, zb)); ctx.stroke();
        ctx.lineWidth = Math.max(1.0, detail * 0.035); ctx.beginPath(); ctx.moveTo(...stP(xo, yb + 1.0, za)); ctx.lineTo(...stP(xo, yb + 1.0, zb)); ctx.stroke();
    }
    // the shop: fascia, a lit display, the door, the awning, the blade sign
    const zs0 = b.z0 + 0.5, zs1 = b.z1 - 0.5;
    stPoly(ctx, stWall(X, zs0, zs1, 3.1, 3.85)); ctx.fillStyle = gm(b.fascia); ctx.fill(); ctx.strokeStyle = csA(gm('#d8b060'), 0.8); ctx.lineWidth = Math.max(1, wpx * 0.004); ctx.stroke();
    const disp = sd > 0 ? [zs0, zs1 - 1.6] : [zs0 + 1.6, zs1];
    const dp = stWall(X, disp[0], disp[1], 0.45, 3.0); stPoly(ctx, dp);
    { const a = stP(X, 3.0, mid), c2 = stP(X, 0.45, mid); ctx.fillStyle = lgr(ctx, 0, a[1], 0, c2[1], [[0, gm('#fff0c8')], [0.5, gm('#ffc878')], [1, gm('#d8803a')]]); ctx.fill(); }
    if (wpx > 24) { ctx.save(); stPoly(ctx, dp); ctx.clip(); const rr = rngFrom(b.seed + 77);
        // shelves and wares
        ctx.strokeStyle = csA(gm('#5a3a24'), 0.55); ctx.lineWidth = Math.max(1, wpx * 0.006); for (const yy of [1.0, 1.7, 2.4]) { ctx.beginPath(); ctx.moveTo(...stP(X + sd * 0.6, yy, disp[0])); ctx.lineTo(...stP(X + sd * 0.6, yy, disp[1])); ctx.stroke(); }
        const ware = { cafe: ['#6a3a22', '#f4e8d8', '#c87a3a'], bakery: ['#c8803c', '#e8b060', '#8a4a1e'], books: ['#7a2a2a', '#2a4a6a', '#c8a050', '#3a5a3a'], flowers: ['#e0506a', '#f4d060', '#f0a0c0', '#4a7a3a'], wine: ['#5a1a2a', '#2a3a1a', '#8a2a3a'], tea: ['#2a5a4a', '#c8a060', '#a83a2a'], shop: ['#5a5a7a', '#a87a5a', '#e0d0b0'] }[b.shop];
        for (const yy of [1.0, 1.7, 2.4]) for (let zz = disp[0] + 0.2; zz < disp[1] - 0.2; zz += 0.32) { const p = stP(X + sd * 0.6, yy + 0.16, zz), s = STF / zz * 0.14; ctx.fillStyle = gm(ware[Math.floor(rr() * ware.length)]); ctx.beginPath(); ctx.ellipse(p[0], p[1], s * 0.5, s, 0, 0, TAU); ctx.fill(); }
        // someone inside, now and then
        if (b.i % 3 === 0) { const p = stP(X + sd * 1.6, 0.4, lerp(disp[0], disp[1], 0.6)), s = STF / lerp(disp[0], disp[1], 0.6); ctx.fillStyle = csA(gm('#3a2a2a'), 0.6); ctx.beginPath(); ctx.ellipse(p[0], p[1] - s * 1.55, s * 0.12, s * 0.15, 0, 0, TAU); ctx.fill(); ctx.beginPath(); ctx.roundRect(p[0] - s * 0.2, p[1] - s * 1.4, s * 0.4, s * 1.4, s * 0.1); ctx.fill(); }
        // a reflection sheen
        ctx.fillStyle = csA('#ffffff', 0.12); const q = stP(X, 3, disp[0]), q2 = stP(X, 3, lerp(disp[0], disp[1], 0.3)), q3 = stP(X, 0.45, disp[0]); ctx.beginPath(); ctx.moveTo(...q); ctx.lineTo(...q2); ctx.lineTo(...q3); ctx.fill();
        ctx.restore(); }
    stPoly(ctx, dp); ctx.strokeStyle = gm('#2a1e1a'); ctx.lineWidth = Math.max(1, wpx * 0.008); ctx.stroke();
    { const dd = sd > 0 ? [zs1 - 1.4, zs1 - 0.25] : [zs0 + 0.25, zs0 + 1.4], dr = stWall(X, dd[0], dd[1], 0, 2.6); stPoly(ctx, dr); ctx.fillStyle = gm(csMix(b.fascia, '#000000', 0.2)); ctx.fill(); ctx.stroke();
      const gp = stWall(X, lerp(dd[0], dd[1], 0.15), lerp(dd[0], dd[1], 0.85), 1.2, 2.35); stPoly(ctx, gp); ctx.fillStyle = gm('#ffd890'); ctx.fill(); }
    const shopLight = stP(X, 1.6, mid); glow(ctx, shopLight[0], shopLight[1], STF * 3.2 / mid, gm('#ffb868'), 0.55, 'lighter');
    if (b.awning) { const [c1, c2] = b.awning.map(gm), out = 1.7, ya = 3.55, yb = 2.75, st = 0.5;
        for (let zz = zs0, k = 0; zz < zs1 - 0.01; zz += st, k++) { const ze = Math.min(zs1, zz + st);
            stPoly(ctx, [stP(X, ya, zz), stP(X - sd * out, yb, zz), stP(X - sd * out, yb, ze), stP(X, ya, ze)]); ctx.fillStyle = k % 2 ? c2 : c1; ctx.fill();
            stPoly(ctx, [stP(X - sd * out, yb, zz), stP(X - sd * out, yb - 0.32, zz), stP(X - sd * out, yb - 0.32, ze), stP(X - sd * out, yb, ze)]); ctx.fillStyle = csMix(k % 2 ? c2 : c1, '#000000', 0.18); ctx.fill(); }
        // the underside glows from the shop light
        stPoly(ctx, [stP(X, ya, zs0), stP(X - sd * out, yb, zs0), stP(X - sd * out, yb, zs1), stP(X, ya, zs1)]); ctx.strokeStyle = ink; ctx.lineWidth = 1; ctx.stroke();
        ctx.save(); ctx.globalCompositeOperation = 'multiply'; ctx.fillStyle = 'rgba(120,90,110,0.35)'; ctx.fill(); ctx.restore(); }
    // a soft haze over the far houses (it thickens with distance)
    const hz = clamp((mid - 18) / 120) * 0.62; if (hz > 0.01) { ctx.save(); ctx.globalCompositeOperation = 'source-atop'; ctx.globalAlpha = hz; ctx.fillStyle = haze; stPoly(ctx, [stP(X, 0, b.z0), stP(X, H + 6, b.z0), stP(sd * (b.xf + D), H + 6, b.z0), stP(sd * (b.xf + D), H + 6, b.z1), stP(X, H + 6, b.z1), stP(X, 0, b.z1)]); ctx.fill(); ctx.restore(); }
}
function q2(p, u, v) { return [lerp(p[0], u[0], v), lerp(p[1], u[1], v)]; }
function pick3(r, a) { return a[Math.floor(r() * a.length)]; }
// the blade sign (in the plane across the street: it faces us, its words read)
function stBlade(ctx, b, gm) {
    if (!b.blade || b.z0 > 60) return;
    const sd = b.sd, X = sd * b.xf, z = b.z0 + 0.9, s = STF / z, word = ST_SIGN[b.shop] || '';
    const p0 = stP(X, 4.75, z), p1 = stP(X - sd * 1.25, 4.75, z), w = Math.abs(p1[0] - p0[0]), cx = (p0[0] + p1[0]) / 2;
    ctx.strokeStyle = gm('#141016'); ctx.lineWidth = Math.max(1, s * 0.05); ctx.beginPath(); ctx.moveTo(...p0); ctx.lineTo(...p1); ctx.moveTo(...stP(X, 4.35, z)); ctx.quadraticCurveTo(...stP(X - sd * 0.6, 4.75, z), ...stP(X - sd * 0.9, 4.75, z)); ctx.stroke();
    const top = p0[1] + s * 0.06, h = s * 0.62, bw = w * 0.82; ctx.beginPath(); ctx.roundRect(cx - bw / 2, top, bw, h, s * 0.06);
    ctx.fillStyle = gm(b.fascia); ctx.fill(); ctx.strokeStyle = gm('#d8b060'); ctx.lineWidth = Math.max(1, s * 0.035); ctx.stroke();
    if (word && s > 14) { ctx.fillStyle = gm('#f0d890'); ctx.font = `700 ${Math.max(6, s * 0.24)}px Cinzel`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(word, cx, top + h * 0.55, bw * 0.88); }
    glow(ctx, cx, top + h * 0.5, bw * 0.9, gm('#ffc870'), 0.18, 'lighter');
}
// ---------------------------------------------------------------- pavement furniture
function stLamp(ctx, L, gm, cold) {
    const s = STF / L.z, [bx, by] = stP(L.X, 0.15, L.z), [hx, hy] = stP(L.X, 4.1, L.z), iron = gm('#16121a');
    // its pool of light on the ground (drawn first, under everything on the pavement)
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; stPoly(ctx, stDisk(L.X - Math.sign(L.X) * 1.2, 0.02, L.z, 3.6)); const pc = stP(L.X - Math.sign(L.X) * 1.2, 0, L.z);
    ctx.fillStyle = rgr(ctx, pc[0], pc[1], 1, s * 3.6, [[0, csA(gm('#ffb060'), 0.38 * (1 - cold * 0.6))], [1, csA(gm('#ffb060'), 0)]]); ctx.fill(); ctx.restore();
    ctx.fillStyle = iron; ctx.beginPath(); ctx.moveTo(bx - s * 0.16, by); ctx.lineTo(bx + s * 0.16, by); ctx.lineTo(bx + s * 0.09, by - s * 0.5); ctx.lineTo(bx + s * 0.04, by - s * 0.62); ctx.lineTo(bx + s * 0.035, hy + s * 0.3); ctx.lineTo(bx - s * 0.035, hy + s * 0.3); ctx.lineTo(bx - s * 0.04, by - s * 0.62); ctx.lineTo(bx - s * 0.09, by - s * 0.5); ctx.closePath(); ctx.fill();
    // the lantern: a tapered glass box under a cap and finial
    ctx.beginPath(); ctx.moveTo(hx - s * 0.17, hy - s * 0.32); ctx.lineTo(hx + s * 0.17, hy - s * 0.32); ctx.lineTo(hx + s * 0.11, hy + s * 0.24); ctx.lineTo(hx - s * 0.11, hy + s * 0.24); ctx.closePath();
    ctx.fillStyle = rgr(ctx, hx, hy - s * 0.05, 1, s * 0.3, [[0, '#fffbe8'], [0.5, gm('#ffe0a0')], [1, gm('#e8a050')]]); ctx.fill(); ctx.strokeStyle = iron; ctx.lineWidth = Math.max(1, s * 0.025); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(hx, hy - s * 0.32); ctx.lineTo(hx, hy + s * 0.24); ctx.stroke();
    ctx.fillStyle = iron; ctx.beginPath(); ctx.moveTo(hx - s * 0.24, hy - s * 0.3); ctx.lineTo(hx + s * 0.24, hy - s * 0.3); ctx.lineTo(hx + s * 0.06, hy - s * 0.48); ctx.lineTo(hx - s * 0.06, hy - s * 0.48); ctx.closePath(); ctx.fill();
    ctx.beginPath(); ctx.arc(hx, hy - s * 0.53, s * 0.045, 0, TAU); ctx.fill(); ctx.fillRect(hx - s * 0.12, hy + s * 0.24, s * 0.24, s * 0.05);
    glow(ctx, hx, hy, s * 2.6, gm('#ffc070'), 0.55 * (1 - cold * 0.4), 'lighter'); glow(ctx, hx, hy, s * 0.7, '#fff4d8', 0.8, 'lighter');
}
function stTree(ctx, T, gm) {
    const s = STF / T.z * T.s, [bx, by] = stP(T.X, 0.15, T.z), r = rngFrom(T.z * 13 + 5);
    ctx.fillStyle = gm('#3a2a24'); ctx.beginPath(); ctx.roundRect(bx - s * 0.55, by - s * 0.7, s * 1.1, s * 0.7, s * 0.06); ctx.fill();
    ctx.fillStyle = gm('#2a1e1a'); ctx.beginPath(); ctx.moveTo(bx - s * 0.1, by - s * 0.7); ctx.lineTo(bx - s * 0.06, by - s * 3.2); ctx.lineTo(bx + s * 0.06, by - s * 3.2); ctx.lineTo(bx + s * 0.1, by - s * 0.7); ctx.fill();
    for (let k = 0; k < 16; k++) { const a = r() * TAU, d = Math.sqrt(r()), px = bx + Math.cos(a) * d * s * 1.5, py = by - s * 4.6 + Math.sin(a) * d * s * 1.4, rr = s * (0.5 + r() * 0.4);
        const lit = clamp((py - (by - s * 5.8)) / (s * 2.6));   // lit from below by the street
        ctx.fillStyle = gm(csMix('#1e2a24', '#6a7a3a', lit * 0.8)); ellipse(ctx, px, py, rr, rr * 0.85); ctx.fill(); }
    // fairy lights in the branches
    for (let k = 0; k < 14; k++) { const px = bx + (r() - 0.5) * s * 2.6, py = by - s * 4.6 + (r() - 0.5) * s * 2.2; ctx.fillStyle = '#fff2c8'; ellipse(ctx, px, py, s * 0.035, s * 0.035); ctx.fill(); glow(ctx, px, py, s * 0.25, gm('#ffd080'), 0.5, 'lighter'); }
}
function stProp(ctx, p, gm) {
    const s = STF / p.z;
    if (p.kind === 'table') {
        const top = stDisk(p.X, 0.76, p.z, 0.36, 14); stPoly(ctx, top); ctx.fillStyle = gm('#e8e0d0'); ctx.fill(); ctx.strokeStyle = gm('#2a1e1a'); ctx.lineWidth = Math.max(1, s * 0.02); ctx.stroke();
        const [bx, by] = stP(p.X, 0, p.z), [tx, ty] = stP(p.X, 0.74, p.z); ctx.beginPath(); ctx.moveTo(bx, by); ctx.lineTo(tx, ty); ctx.stroke();
        for (const dz of [-0.55, 0.55]) { const [cx, cy] = stP(p.X, 0, p.z + dz), cs = STF / (p.z + dz); ctx.strokeStyle = gm('#1e1618'); ctx.lineWidth = Math.max(1, cs * 0.03); ctx.beginPath();
            ctx.moveTo(cx - cs * 0.18, cy); ctx.lineTo(cx - cs * 0.18, cy - cs * 0.9); ctx.moveTo(cx + cs * 0.18, cy); ctx.lineTo(cx + cs * 0.18, cy - cs * 0.45); ctx.moveTo(cx - cs * 0.2, cy - cs * 0.45); ctx.lineTo(cx + cs * 0.2, cy - cs * 0.45); ctx.moveTo(cx - cs * 0.18, cy - cs * 0.9); ctx.quadraticCurveTo(cx, cy - cs * 1.0, cx + cs * 0.05, cy - cs * 0.7); ctx.stroke(); }
        const [cx, cy] = stP(p.X, 0.82, p.z); ctx.fillStyle = gm('#f0e8d8'); ctx.fillRect(cx - s * 0.03, cy - s * 0.05, s * 0.06, s * 0.08); glow(ctx, cx, cy - s * 0.05, s * 0.5, gm('#ffb050'), 0.7, 'lighter'); glow(ctx, cx, cy - s * 0.06, s * 0.08, '#ffffff', 0.9, 'lighter');
    } else if (p.kind === 'bike') {
        ctx.strokeStyle = gm('#1a1418'); ctx.lineWidth = Math.max(1, s * 0.025);
        const wheel = zc => { const pts = []; for (let k = 0; k <= 20; k++) { const a = TAU * k / 20; pts.push(stP(p.X, 0.34 + 0.34 * Math.sin(a), zc + 0.34 * Math.cos(a))); } ctx.beginPath(); ctx.moveTo(...pts[0]); for (const q of pts) ctx.lineTo(...q); ctx.stroke(); };
        wheel(p.z - 0.55); wheel(p.z + 0.55);
        const A = stP(p.X, 0.34, p.z - 0.55), Bq = stP(p.X, 0.34, p.z + 0.55), C = stP(p.X, 0.36, p.z - 0.05), Dq = stP(p.X, 0.85, p.z - 0.15), Eq = stP(p.X, 0.82, p.z + 0.4), Fq = stP(p.X, 1.0, p.z + 0.48);
        ctx.strokeStyle = gm(p.z % 2 > 1 ? '#7a2a2a' : '#2a4a6a'); ctx.lineWidth = Math.max(1, s * 0.035); ctx.beginPath(); ctx.moveTo(...A); ctx.lineTo(...C); ctx.lineTo(...Dq); ctx.lineTo(...A); ctx.moveTo(...C); ctx.lineTo(...Eq); ctx.lineTo(...Dq); ctx.moveTo(...Eq); ctx.lineTo(...Bq); ctx.moveTo(...Eq); ctx.lineTo(...Fq); ctx.stroke();
        ctx.fillStyle = gm('#3a2a1a'); const [sx, sy] = stP(p.X, 0.92, p.z - 0.17); ctx.fillRect(sx - s * 0.06, sy - s * 0.02, s * 0.12, s * 0.04);
        // a basket of flowers
        const [kx, ky] = stP(p.X, 0.95, p.z + 0.58); ctx.fillStyle = gm('#8a6a3a'); ctx.fillRect(kx - s * 0.1, ky - s * 0.06, s * 0.2, s * 0.14); for (let k = 0; k < 5; k++) { ctx.fillStyle = gm(['#e0506a', '#f4d060', '#f0a0c0'][k % 3]); ellipse(ctx, kx - s * 0.08 + k * s * 0.04, ky - s * 0.08, s * 0.03, s * 0.03); ctx.fill(); }
    } else if (p.kind === 'planter') {
        const [bx, by] = stP(p.X, 0.15, p.z); ctx.fillStyle = gm('#9a5a3a'); ctx.beginPath(); ctx.moveTo(bx - s * 0.3, by - s * 0.6); ctx.lineTo(bx + s * 0.3, by - s * 0.6); ctx.lineTo(bx + s * 0.22, by); ctx.lineTo(bx - s * 0.22, by); ctx.closePath(); ctx.fill();
        const r = rngFrom(p.z * 31); for (let k = 0; k < 9; k++) { ctx.fillStyle = gm(csMix('#2a3a24', '#5a7a3a', r())); ellipse(ctx, bx + (r() - 0.5) * s * 0.6, by - s * (0.7 + r() * 0.5), s * 0.2, s * 0.17); ctx.fill(); }
        if (r() < 0.6) for (let k = 0; k < 6; k++) { ctx.fillStyle = gm(['#e0506a', '#f4e0a0', '#f0a0c0'][k % 3]); ellipse(ctx, bx + (r() - 0.5) * s * 0.55, by - s * (0.8 + r() * 0.4), s * 0.05, s * 0.05); ctx.fill(); }
    } else if (p.kind === 'stall') {   // buckets of flowers outside the florist
        const r = rngFrom(p.z * 17); for (let k = 0; k < 5; k++) { const zz = p.z - 1.2 + k * 0.6, ss = STF / zz, [bx, by] = stP(p.X, 0.15, zz);
            ctx.fillStyle = gm('#6a7a8a'); ctx.fillRect(bx - ss * 0.16, by - ss * 0.36, ss * 0.32, ss * 0.36);
            for (let j = 0; j < 7; j++) { ctx.fillStyle = gm(['#e0506a', '#f4d060', '#f0a0c0', '#d84a3a', '#f4f0e0'][(k + j) % 5]); ellipse(ctx, bx + (r() - 0.5) * ss * 0.4, by - ss * (0.45 + r() * 0.3), ss * 0.07, ss * 0.07); ctx.fill(); } }
    }
}
// ---------------------------------------------------------------- the ground: pavements, kerbs, cobbles, wet light
function stGround(ctx, gm, P, cold) {   // (ctx is rebound to the reflections' layer half-way)
    const zN = 2.0, zF = 400;
    ctx.fillStyle = lgr(ctx, 0, ST.vy, 0, H + 400, [[0, gm('#6a5260')], [0.25, gm('#3e3040')], [1, gm('#221a24')]]); ctx.fillRect(-400, ST.vy, W + 800, H + 400);
    // the light on the ground: lamps and shopfronts (for the cobbles' sheen)
    const lights = P.lamps.map(L => [L.X - Math.sign(L.X) * 1.2, L.z, 1.0]).concat(P.B.map(b => [b.sd * (b.xf - 1.5), (b.z0 + b.z1) / 2, 0.8]));
    const lit = (x, z) => { let s = 0; for (const [lx, lz, a] of lights) { const d2 = (x - lx) ** 2 + (z - lz) ** 2; if (d2 < 40) s += a * Math.exp(-d2 / 7); } return clamp(s); };
    // pavements: slabs
    for (const sd of [-1, 1]) {
        const pv = [stP(sd * 5.2, 0.15, zN), stP(sd * 5.2, 0.15, zF), stP(sd * 7.9, 0.15, zF), stP(sd * 7.9, 0.15, zN)]; stPoly(ctx, pv); ctx.fillStyle = gm('#4a3e4a'); ctx.fill();
        ctx.strokeStyle = csA(gm('#20161e'), 0.45); ctx.lineWidth = 1.2; ctx.beginPath();
        for (const x of [6.0, 6.9]) { ctx.moveTo(...stP(sd * x, 0.15, zN)); ctx.lineTo(...stP(sd * x, 0.15, 160)); }
        for (let z = zN; z < 90; z += 1.1) { ctx.moveTo(...stP(sd * 5.2, 0.15, z)); ctx.lineTo(...stP(sd * 7.9, 0.15, z)); } ctx.stroke();
        // kerb: a lit top edge, a dark face
        stPoly(ctx, [stP(sd * 5.2, 0.15, zN), stP(sd * 5.2, 0.15, zF), stP(sd * 5.2, 0, zF), stP(sd * 5.2, 0, zN)]); ctx.fillStyle = gm('#2a2028'); ctx.fill();
        ctx.strokeStyle = csA(gm('#b8a0a0'), 0.5); ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(...stP(sd * 5.2, 0.15, zN)); ctx.lineTo(...stP(sd * 5.2, 0.15, zF)); ctx.stroke();
    }
    // cobbles: staggered rows of rounded setts, each catching the light it stands in
    const r = rngFrom(4242), cols = ['#5e4e5a', '#544652', '#6a5864', '#4c404c', '#625260'].map(gm), warm = gm('#ffb878');
    const SZ = 0.15, SX = 0.2;   // a sett: 20 cm across, 15 cm deep
    for (let z = zN, row = 0; z < 26; z += SZ, row++) {
        const z2 = z + SZ, half = Math.min(5.15, (ST.vx + 420) * z / STF), off = row % 2 ? SX / 2 : 0, big = STF * SX / z > 9;
        for (let x = -5.15 + off - SX; x < 5.15; x += SX) { if (Math.abs(x + SX / 2) > half + SX) continue;
            const xa = Math.max(-5.15, x + 0.012), xb = Math.min(5.15, x + SX - 0.012); if (xb <= xa) continue;
            const a = stP(xa, 0, z + 0.012), b = stP(xb, 0, z + 0.012), c = stP(xb, 0, z2 - 0.01), d = stP(xa, 0, z2 - 0.01);
            const L = lit((xa + xb) / 2, z + 0.07), base = csMix(cols[Math.floor(r() * cols.length)], '#000000', r() * 0.12), fill = csMix(base, warm, L * 0.55 + r() * 0.05);
            ctx.fillStyle = fill; ctx.beginPath();
            if (big) { const rc = 0.22, q = (p, u, v) => [lerp(p[0], u[0], v), lerp(p[1], u[1], v)];   // rounded corners
                ctx.moveTo(...q(a, b, rc)); ctx.lineTo(...q(b, a, rc)); ctx.quadraticCurveTo(...b, ...q(b, c, rc)); ctx.lineTo(...q(c, b, rc)); ctx.quadraticCurveTo(...c, ...q(c, d, rc)); ctx.lineTo(...q(d, c, rc)); ctx.quadraticCurveTo(...d, ...q(d, a, rc)); ctx.lineTo(...q(a, d, rc)); ctx.quadraticCurveTo(...a, ...q(a, b, rc)); }
            else { ctx.moveTo(...a); ctx.lineTo(...b); ctx.lineTo(...c); ctx.lineTo(...d); ctx.closePath(); }
            ctx.fill();
            if (big) {   // the domed top: lit along its far edge (wet), shaded along the near edge
                ctx.strokeStyle = csA(gm('#ffe8c8'), 0.12 + 0.4 * L); ctx.lineWidth = Math.max(1, (a[1] - d[1]) * 0.14); ctx.beginPath(); ctx.moveTo(...q2(d, c, 0.25)); ctx.lineTo(...q2(c, d, 0.25)); ctx.stroke();
                ctx.strokeStyle = csA('#0e0810', 0.35); ctx.beginPath(); ctx.moveTo(...q2(a, b, 0.2)); ctx.lineTo(...q2(b, a, 0.2)); ctx.stroke(); }
        } }
    // further on: courses only
    ctx.strokeStyle = csA(gm('#20161e'), 0.4); ctx.lineWidth = 1; ctx.beginPath(); for (let z = 26; z < 160; z *= 1.035) { ctx.moveTo(...stP(-5.2, 0, z)); ctx.lineTo(...stP(5.2, 0, z)); } ctx.stroke();
    // the sheen down the middle of the wet street (the bright end of the street mirrored), lamps' and shops' reflections
    // (drawn into a quarter-size layer and blurred once: a blur per streak on the big cache canvas costs seconds)
    const main = ctx, cv = main.canvas, rl = mkCanvas(Math.ceil(cv.width / 4), Math.ceil(cv.height / 4)); ctx = rl.getContext('2d');
    { const m = main.getTransform(); ctx.setTransform(m.a / 4, m.b / 4, m.c / 4, m.d / 4, m.e / 4, m.f / 4); }
    ctx.fillStyle = lgr(ctx, 0, ST.vy, 0, ST.vy + 700, [[0, csA(gm('#ffb070'), 0.35 * (1 - cold * 0.5))], [1, csA(gm('#ffb070'), 0)]]); ctx.beginPath(); ctx.moveTo(ST.vx - 30, ST.vy); ctx.lineTo(ST.vx + 30, ST.vy); ctx.lineTo(ST.vx + 260, ST.vy + 700); ctx.lineTo(ST.vx - 260, ST.vy + 700); ctx.closePath(); ctx.fill();
    for (const L of P.lamps) { const s = STF / L.z, [x0, y0] = stP(L.X * 0.96, 0, L.z), [, y1] = stP(L.X, -4.1, L.z);
        ctx.fillStyle = lgr(ctx, 0, y0, 0, y1, [[0, csA(gm('#ffc070'), 0.5)], [1, csA(gm('#ffc070'), 0)]]); ctx.fillRect(x0 - s * 0.14, y0, s * 0.28, y1 - y0); }
    for (const b of P.B) { if (b.z0 > 90) continue; const X = b.sd * (b.xf - 0.02), a = stP(X, -0.4, b.z0 + 0.6), c = stP(X, -2.6, b.z1 - 0.6), m = stP(X, -0.4, (b.z0 + b.z1) / 2);
        ctx.fillStyle = lgr(ctx, 0, m[1], 0, c[1], [[0, csA(gm('#ffc070'), 0.22)], [1, csA(gm('#ffc070'), 0)]]); stPoly(ctx, [a, stP(X, -0.4, b.z1 - 0.6), c, stP(X, -2.6, b.z0 + 0.6)]); ctx.fill(); }
    main.save(); main.setTransform(1, 0, 0, 1, 0, 0); main.globalCompositeOperation = 'lighter'; main.filter = 'blur(5px)'; main.drawImage(rl, 0, 0, cv.width, cv.height); main.restore();
}
// ---------------------------------------------------------------- the far town and the clock tower at the end of the street
function stFarTown(ctx, gm, haze) {
    const r = rngFrom(555);
    // roofs of the old town (well beyond the street's end), hazy
    for (let k = 0; k < 26; k++) { const z = 230 + r() * 80, x0 = -70 + k * 5.6 + r() * 2, w = 5 + r() * 6, h = 10 + r() * 14;
        const a = stP(x0, 0, z), b = stP(x0 + w, h, z); ctx.fillStyle = csMix(gm(pick3(r, ['#5a4258', '#4a3a54', '#6a4a5a'])), haze, 0.55); ctx.fillRect(a[0], b[1], b[0] - a[0], a[1] - b[1]);
        const pk = stP(x0 + w / 2, h + 3 + r() * 2, z); ctx.beginPath(); ctx.moveTo(a[0], b[1]); ctx.lineTo(pk[0], pk[1]); ctx.lineTo(b[0], b[1]); ctx.fill();
        for (let j = 0; j < 4; j++) if (r() < 0.6) { const w2 = stP(x0 + 1 + r() * (w - 2), 2 + r() * (h - 3), z); ctx.fillStyle = csMix(gm('#ffcf8a'), haze, 0.3); ctx.fillRect(w2[0], w2[1], 2, 2.5); } }
    // the clock tower
    const z = 185, s = STF / z, base = stP(0, 0, z), col = csMix(gm('#7a5a5a'), haze, 0.35), dk = csMix(gm('#4a3446'), haze, 0.35);
    const xw = 4.4 * s, y = h => stP(0, h, z)[1];
    ctx.fillStyle = lgr(ctx, base[0] - xw, 0, base[0] + xw, 0, [[0, dk], [0.6, col], [1, dk]]); ctx.fillRect(base[0] - xw, y(46), xw * 2, base[1] - y(46));
    ctx.fillStyle = dk; ctx.fillRect(base[0] - xw * 1.15, y(46.8), xw * 2.3, s * 0.9); ctx.fillRect(base[0] - xw * 1.15, y(31), xw * 2.3, s * 0.7);
    // the belfry: open arches lit from inside, then the spire
    ctx.fillStyle = col; ctx.fillRect(base[0] - xw * 0.85, y(54), xw * 1.7, y(46.8) - y(54));
    for (const dx of [-0.45, 0.45]) { ctx.fillStyle = csMix(gm('#ffcf8a'), haze, 0.2); ctx.beginPath(); ctx.roundRect(base[0] + dx * xw - xw * 0.24, y(53), xw * 0.48, y(48) - y(53), [xw * 0.24, xw * 0.24, 0, 0]); ctx.fill(); }
    ctx.fillStyle = dk; ctx.beginPath(); ctx.moveTo(base[0] - xw * 1.0, y(54)); ctx.lineTo(base[0], y(70)); ctx.lineTo(base[0] + xw * 1.0, y(54)); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = dk; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(base[0], y(70)); ctx.lineTo(base[0], y(73)); ctx.stroke();
    // the clock face, lit
    const cy = y(40); ctx.fillStyle = '#fff4dc'; ellipse(ctx, base[0], cy, xw * 0.62, xw * 0.62); ctx.fill(); ctx.strokeStyle = dk; ctx.lineWidth = 1.5; ctx.stroke();
    ctx.beginPath(); ctx.moveTo(base[0], cy); ctx.lineTo(base[0] + xw * 0.1, cy - xw * 0.42); ctx.moveTo(base[0], cy); ctx.lineTo(base[0] + xw * 0.34, cy + xw * 0.1); ctx.stroke();
    glow(ctx, base[0], cy, xw * 2.6, gm('#ffe0a0'), 0.55, 'lighter');
    for (let k = 0; k < 6; k++) { const w2 = stP(-2 + (k % 2) * 4, 8 + Math.floor(k / 2) * 7, z); ctx.fillStyle = csMix(gm('#ffcf8a'), haze, 0.2); ctx.fillRect(w2[0] - s * 0.5, w2[1], s, s * 1.8); }
}
// ---------------------------------------------------------------- the cached town (everything that does not move)
const ST_CACHE = {}, ST_CS = 1.25, ST_OX = 420, ST_OY = 700;
function stTown(g) {
    const key = g.toFixed(3); if (ST_CACHE[key]) return ST_CACHE[key];
    const cw = Math.ceil((W + ST_OX * 2) * ST_CS), ch = Math.ceil((H + ST_OY + 400) * ST_CS), cv = mkCanvas(cw, ch), ctx = cv.getContext('2d');
    ctx.setTransform(ST_CS, 0, 0, ST_CS, ST_OX * ST_CS, ST_OY * ST_CS); ctx.lineJoin = 'round'; ctx.lineCap = 'round';
    const gm = c => csGhostCol(c, g * 0.9), P = stPlan(), haze = gm('#c88a8a');
    stFarTown(ctx, gm, haze);
    // the horizon haze where the street meets the sky
    glow(ctx, ST.vx, ST.vy - 40, 360, gm('#ffcf9a'), 0.55, 'lighter');
    stGround(ctx, gm, P, g);
    // pavement things and houses, far to near, each side
    const items = [];
    // a house sorts by its far end (everything on the pavement nearer than that stands in front of it); its sign by its own depth
    for (const b of P.B) items.push({ z: b.z1, f: () => { stBuilding(ctx, b, gm, haze); } }, { z: b.z0 + 0.9, f: () => stBlade(ctx, b, gm) });
    for (const L of P.lamps) items.push({ z: L.z, f: () => stLamp(ctx, L, gm, g) });
    for (const T of P.trees) items.push({ z: T.z, f: () => stTree(ctx, T, gm) });
    for (const p of P.props) items.push({ z: p.z, f: () => stProp(ctx, p, gm) });
    items.sort((a, b) => b.z - a.z); for (const it of items) it.f();
    return ST_CACHE[key] = cv;
}
// ---------------------------------------------------------------- sky (per frame: the time-lapse clouds move)
let ST_CLOUDS = null;
function stClouds() {
    if (ST_CLOUDS) return ST_CLOUDS;
    const r = rngFrom(808); ST_CLOUDS = [];
    for (let k = 0; k < 7; k++) {
        const w = 520 + r() * 420, h = 110 + r() * 70, c = mkCanvas(Math.ceil(w + 120), Math.ceil(h + 120)), x = c.getContext('2d');
        x.filter = 'blur(10px)'; x.translate(60, 60);
        for (let j = 0; j < 9; j++) { const cx = w * (0.1 + r() * 0.8), cy = h * (0.45 + r() * 0.3), rx = w * (0.12 + r() * 0.16), ry = h * (0.25 + r() * 0.25);
            const gr = x.createLinearGradient(0, cy - ry, 0, cy + ry); gr.addColorStop(0, 'rgba(92,72,120,0.9)'); gr.addColorStop(0.65, 'rgba(178,110,128,0.9)'); gr.addColorStop(1, 'rgba(255,176,128,0.95)'); x.fillStyle = gr;
            x.beginPath(); x.ellipse(cx, cy, rx, ry, 0, 0, TAU); x.fill(); }
        ST_CLOUDS.push({ c, x0: r() * 1800 - 400, y: -60 + k * 75 + r() * 40, v: 26 + r() * 30, a: 0.5 + r() * 0.35 });
    }
    return ST_CLOUDS;
}
function stSky(ctx, t, g, gm, base) {
    ctx.fillStyle = lgr(ctx, 0, -500, 0, ST.vy + 60, [[0, gm('#141a3e')], [0.32, gm('#3a3466')], [0.62, gm('#a85e74')], [0.86, gm('#f0966e')], [1, gm('#ffc488')]]); ctx.fillRect(-500, -800, W + 1000, ST.vy + 900);
    // first stars (twinkling) and a crescent moon
    const r = rngFrom(99); for (let k = 0; k < 70; k++) { const x = -200 + r() * (W + 400), y = -500 + r() * 760, tw = 0.55 + 0.45 * Math.sin(t * (1.5 + r() * 2) + k), a = clamp((260 - y) / 500) * 0.8 * tw;
        if (a > 0.02) { ctx.fillStyle = `rgba(255,248,230,${a})`; ctx.fillRect(x, y, 2.2, 2.2); } }
    const mx = 790, my = 120; glow(ctx, mx, my, 150, gm('#f4e8d0'), 0.35, base === 'source-over' ? 'screen' : base);
    ctx.drawImage(stMoon(gm('#fff6e0')), mx - 32, my - 32);
    for (const C of stClouds()) { const span_ = W + 1400, x = ((C.x0 + C.v * t) % span_ + span_) % span_ - 700; ctx.globalAlpha = C.a * (1 - g * 0.4); ctx.drawImage(C.c, x, C.y); ctx.globalAlpha = 1; }
}
const ST_MOON = {};
function stMoon(c) { if (ST_MOON[c]) return ST_MOON[c]; const cv = mkCanvas(64, 64), x = cv.getContext('2d');
    x.fillStyle = c; x.beginPath(); x.arc(32, 32, 24, 0, TAU); x.fill(); x.globalCompositeOperation = 'destination-out'; x.beginPath(); x.arc(42, 25, 22, 0, TAU); x.fill(); return ST_MOON[c] = cv; }
// ---------------------------------------------------------------- festoon lights strung across the street (they sway)
function stFestoons(ctx, t, g, gm, base) {
    const P = stPlan(), mode = base === 'source-over' ? 'lighter' : base;
    for (const F of P.fest.slice().reverse()) {
        const s = STF / F.z, sw = 0.06 * Math.sin(t * 1.3 + F.ph), sag = F.sag + sw, xa = -7.2, xb = 7.2, n = 18;
        const pt = u => { const X = lerp(xa, xb, u), Y = F.h - sag * 4 * u * (1 - u); return stP(X + 0.05 * Math.sin(t * 0.9 + F.ph) * 4 * u * (1 - u), Y, F.z); };
        ctx.strokeStyle = csA(gm('#141016'), 0.8); ctx.lineWidth = Math.max(1, s * 0.012); ctx.beginPath(); for (let k = 0; k <= 40; k++) { const p = pt(k / 40); k ? ctx.lineTo(...p) : ctx.moveTo(...p); } ctx.stroke();
        for (let k = 1; k < n; k++) { const u = k / n, [x, y] = pt(u), tw = 0.8 + 0.2 * Math.sin(t * 3.1 + k * 2.3 + F.ph), by = y + s * 0.07;
            ctx.fillStyle = '#fff4d6'; ellipse(ctx, x, by, s * 0.045, s * 0.06); ctx.fill();
            glow(ctx, x, by, s * 0.55, gm(k % 5 === 2 ? '#ffb070' : '#ffd890'), 0.6 * tw * (1 - g * 0.4), mode); }
    }
}
function stToggles(ctx, t, g, gm, base) {
    const P = stPlan(), mode = base === 'source-over' ? 'lighter' : base;
    for (const T of P.toggles) {
        const on = smooth(span(t, T.t, T.t + 0.08)); if (on <= 0.01) continue;
        const b = T.b, X = b.sd * b.xf, [z0, z1, y0, y1] = stWin(b, T.c, T.f), a = stP(X, y1, (z0 + z1) / 2), c = stP(X, y0, (z0 + z1) / 2);
        ctx.globalAlpha = clamp(on); stPoly(ctx, stWall(X, z0, z1, y0, y1)); ctx.fillStyle = lgr(ctx, 0, a[1], 0, c[1], [[0, gm('#ffe6b0')], [1, gm('#e8964a')]]); ctx.fill(); ctx.globalAlpha = 1;
        const m = stP(X, (y0 + y1) / 2, (z0 + z1) / 2); glow(ctx, m[0], m[1], STF * 1.4 / z0, gm(T.col), 0.45 * clamp(on), mode);
    }
}
// ---------------------------------------------------------------- the street (replaces V2's csStreet)
function csStreet(ctx, t, o = {}) {
    const g = o.cold || 0, gm = c => csGhostCol(c, g * 0.9), base = ctx.globalCompositeOperation;
    stSky(ctx, t, g, gm, base);
    const cv = stTown(g); ctx.drawImage(cv, -ST_OX, -ST_OY, cv.width / ST_CS, cv.height / ST_CS);
    stToggles(ctx, t, g, gm, base);
    stFestoons(ctx, t, g, gm, base);
}
