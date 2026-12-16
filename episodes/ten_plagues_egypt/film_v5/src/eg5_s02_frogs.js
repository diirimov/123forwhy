// ============================================================================
// THE TEN PLAGUES OF EGYPT · V5 · PLAGUE II FROGS (12.537-17.910)
// "And the river shall bring forth frogs abundantly, which shall go up and come into thine house, and into thy
// bedchamber, and upon thy bed, and into the house of thy servants, and upon thy people, and into thine ovens, and into
// thy kneadingtroughs" (Exodus 8:3).
//   F1  12.537 bar   the quay: the river boils with frogs; they pour up the steps between the people; a man recoils on
//                    the clap (12.985), a woman's water jar wobbles, a child points, a fisherman hops off the steps
//   F2  13.881 clap  Hemet's house: a frog lands on her work table by her hands; she flinches, steps back on the
//                    downbeat (14.328), swats it on the clap (14.776) and it leaps at the lens; one hops at her feet
//                    (15.224) and she snatches her foot up
//   F3  15.672 clap  inserts: a frog lands in the kneading trough with a puff of flour, one climbs over the rim
//   F3b 16.119 bar   the bed: frogs on the linen, one climbs the bull's-foot leg, one sits on the headrest
//   F4  16.567 clap  Pharaoh's hall: a frog lands on the throne's arm under his hand; he recoils and orders the
//                    servant on (17.015); on the glissando (17.48-17.90) the frogs climb the dais step by step
// Every frog is a painted frog with its own palette, size, timing and hop cycle (crouch, launch, flight, landing
// squash, settle), a contact shadow, the shot's light and rim; near ones are defocused, far ones sit in haze.
// ============================================================================
'use strict';
const FR = {};
FR.T = { a: 12.5373, f2: 13.8806, f3: 15.6716, f3b: 16.1194, f4: 16.5672, b: 17.9104 };
FR.POST = { grade: 'rgba(90,72,40,0.12)', vig: 0.42, grain: 0.06 };
// ---------------------------------------------------------------- palettes: the five V4 frogs and five more (a bright
// grass-green, a dark bronze, a russet, a grey-olive and a pale sandy one), each with its own spot pattern seed
FR.V = FROG.VAR.concat([
    { back: '#5e7c34', spot: '#26361a', stripe: '#d0d48a', belly: '#ece4c4', leg: '#54702e', band: '#1e2c10', iris: '#dcb03c' },
    { back: '#4c4630', spot: '#1e1a10', stripe: '#a89c70', belly: '#ddd2b4', leg: '#433e2a', band: '#18160c', iris: '#c89634' },
    { back: '#8a5e3a', spot: '#3a2414', stripe: '#d8b888', belly: '#eedcc0', leg: '#7a5232', band: '#2e1a0c', iris: '#e2ac46' },
    { back: '#6a6c52', spot: '#2c2e20', stripe: '#c4c094', belly: '#e6e0c8', leg: '#5e604a', band: '#22241a', iris: '#d4aa44' },
    { back: '#9a8a5a', spot: '#4a3c22', stripe: '#e8daa8', belly: '#f0e6cc', leg: '#8a7a4e', band: '#3a2e18', iris: '#e8bc50' }]);
FR.NV = FR.V.length; FR.NF = 16; FR.SZ = 128;
// light sets for the cached frogs: 'L' = the key from the left (quay, house), 'R' = from the right (the hall)
FR.LSET = { L: { L: P4.nrm([0.6, 0.8]), rim: 'rgba(255,232,190,0.9)' }, R: { L: P4.nrm([-0.6, 0.8]), rim: 'rgba(255,220,170,0.9)' } };
FR.spr = function (view, vi, fi, ls) {
    const size = FR.SZ, key = `FR_${ls}${view}${vi}_${fi}`;
    return P4.sprite(key, size * 1.6, size * 1.3, x => {
        const s = size / 130, ph = fi / FR.NF, V = FR.V[vi % FR.NV], o = { seed: vi * 13 + 5, shadow: false, throat: 0.3 + 0.35 * Math.sin(fi * 2.1 + vi), blink: 0, L: FR.LSET[ls].L, rim: FR.LSET[ls].rim };
        if (view === 'side') FROG.side(x, size * 0.62, size * 1.05, s, V, ph, fi * 0.37 + vi, o);
        else FROG.front(x, size * 0.8, size * 1.05, s, V, ph, fi * 0.37 + vi, o);
    });
};
// one cached frog: (x, y) = the point under the vent (side) or between the feet (front); s = scale of a 130-unit frog.
// o: dir, rot (climbing), lift (screen px above its ground point, for the shadow), blur (px), alpha, shadowA, ls
FR.draw = function (ctx, x, y, s, view, vi, ph, o = {}) {
    const size = FR.SZ, fi = Math.floor((((ph % 1) + 1) % 1) * FR.NF) % FR.NF, spr = FR.spr(view, vi, fi, o.ls || 'L');
    const P = FROG.pose(ph), k = s * 130 / size, dir = o.dir || 1;
    if (o.shadow !== false) {
        const gy = y + (o.lift || 0), up = clamp((o.lift || 0) / (90 * s + 1));
        P4.contact(ctx, x + (view === 'side' ? 6 * s * dir : 0), gy + 1, (view === 'side' ? 62 : 68) * s * (1 - 0.35 * up) * (1 - P.lift / 50), 11 * s * (1 - 0.3 * up), (o.shadowA ?? 0.55) * (1 - 0.6 * up));
    }
    ctx.save(); ctx.translate(x, y); if (o.rot) ctx.rotate(o.rot); ctx.scale(k * dir, k);
    if (o.alpha != null) ctx.globalAlpha = o.alpha;
    if (o.blur) ctx.filter = `blur(${o.blur / Math.max(0.2, k)}px)`;
    ctx.drawImage(spr, -(view === 'side' ? size * 0.62 : size * 0.8), -size * 1.05);
    ctx.restore();
};
// a hero frog painted live (no cache): the shot's exact light, a cast shadow along the light, optional defocus
FR.hero = function (ctx, x, y, s, view, vi, ph, t, o = {}) {
    const V = FR.V[vi % FR.NV], dir = o.dir || 1, lift = o.lift || 0;
    // contact + a soft cast shadow thrown away from the key light, flattened onto the ground
    const up = clamp(lift / (100 * s + 1));
    P4.contact(ctx, x + 8 * s * dir, y + lift + 2, 74 * s * (1 - 0.3 * up), 13 * s, (o.shadowA ?? 0.6) * (1 - 0.6 * up), o.shC || '#2a1a0c');
    if (o.cast !== false) { ctx.save(); ctx.globalCompositeOperation = 'multiply'; ctx.globalAlpha = 0.32 * (1 - up); ctx.filter = `blur(${Math.max(1, 7 * s * (P4.dev(ctx).s || 1))}px)`;
        ctx.fillStyle = o.shC || '#3a2414'; ctx.beginPath(); ctx.ellipse(x + (o.castX ?? 46) * s, y + lift + 4 * s, 80 * s, 10 * s, 0, 0, TAU); ctx.fill(); ctx.restore(); }
    ctx.save();
    if (o.blur || o.bright) ctx.filter = (o.blur ? `blur(${o.blur}px) ` : '') + (o.bright ? `brightness(${o.bright})` : '');
    const oo = { seed: o.seed || vi * 13 + 5, shadow: false, L: o.L, rim: o.rim, dir, blink: o.blink, throat: o.throat, look: o.look };
    if (view === 'side') { ctx.translate(x, y); if (o.rot) ctx.rotate(o.rot); FROG.side(ctx, 0, 0, s, V, ph, t, oo); }
    else { ctx.translate(x, y); if (o.rot) ctx.rotate(o.rot); FROG.front(ctx, 0, 0, s, V, ph, t, oo); }
    ctx.restore();
};
// ---------------------------------------------------------------- a frog's journey: a seeded list of hops
// f = FR.journey(seed, start, opts): pts (ground points), hop start times, durations, heights. FR.at(f, t) gives the
// frog's state: x, y (body point), gy (ground under it), ph (hop phase), dir, view, s (scale), air.
FR.journey = function (seed, S, o) {
    const r = rngFrom(seed * 9.13 + 7), pts = [S.slice()], hops = [];
    let p = S.slice(), tt = o.t0, ang = o.ang ?? Math.PI / 2;
    const n = o.n ?? 10;
    for (let i = 0; i < n; i++) {
        const sc = o.scale(p[1]), len = (o.len ?? 4.2) * 130 * sc * (0.75 + r() * 0.5);
        const a = ang + (r() - 0.5) * (o.wob ?? 0.9);
        const q = o.next ? o.next(p, i, r, len, a) : [p[0] + Math.cos(a) * len, p[1] + Math.sin(a) * len];
        const hd = (o.hd ?? 0.44) * (0.85 + r() * 0.3), gap = (o.gap ?? 0.16) * (0.3 + r() * 1.6) + (r() < (o.pause ?? 0.15) ? 0.4 + r() * 0.6 : 0);
        hops.push({ ta: tt, hd, h: o.hgt ? o.hgt(p, q, r) : (o.h ?? 0.55) * len * (0.8 + r() * 0.4) });
        tt += hd + gap; pts.push(q); p = q;
        if (o.stop && o.stop(q)) break;
    }
    return { pts, hops, vi: o.vi ?? Math.floor(r() * FR.NV), k: (o.k ?? 1) * (0.78 + r() * 0.44), dir0: r() < 0.5 ? -1 : 1, rot: (r() - 0.5) * 0.12, ph0: r() * 0.06, scale: o.scale, seed };
};
FR.at = function (f, t) {
    const H = f.hops, P = f.pts;
    if (!H.length || t < H[0].ta) return { x: P[0][0], y: P[0][1], gy: P[0][1], ph: f.ph0, dir: f.dir0, view: 'side', s: f.scale(P[0][1]) * f.k, air: false, before: true };
    for (let i = 0; i < H.length; i++) {
        const h = H[i], a = P[i], b = P[i + 1];
        if (t < h.ta + h.hd) {
            const A = FROG.hopArc(t, h.ta, h.hd, a[0], a[1], b[0], b[1], h.h), dx = b[0] - a[0], dy = b[1] - a[1];
            const view = dy > 0 && Math.abs(dx) < dy * 0.55 ? 'front' : 'side', gy = lerp(a[1], b[1], A.fu);
            return { x: A.x, y: A.y, gy, ph: A.ph, dir: dx >= 0 ? 1 : -1, view, s: f.scale(gy) * f.k, air: A.ph > 0.16 && A.ph < 0.68, hop: i };
        }
        if (i + 1 < H.length && t < H[i + 1].ta) { const dx = b[0] - a[0], dy = b[1] - a[1]; return { x: b[0], y: b[1], gy: b[1], ph: 0.98, dir: dx >= 0 ? 1 : -1, view: dy > 0 && Math.abs(dx) < dy * 0.55 ? 'front' : 'side', s: f.scale(b[1]) * f.k, air: false }; }
    }
    const n = H.length, a = P[n - 1], b = P[n];
    return { x: b[0], y: b[1], gy: b[1], ph: 0.98, dir: b[0] >= a[0] ? 1 : -1, view: 'side', s: f.scale(b[1]) * f.k, air: false, done: true };
};
// draw a list of journeys, depth sorted; o.clip(x,y) hides a frog; o.haze(gy) -> 0..1 tints far frogs (into a layer)
FR.crowd = function (ctx, t, list, o = {}) {
    const vis = [];
    for (const f of list) { const p = FR.at(f, t); if (o.hideBefore && p.before) continue; if (p.y > H + 80 || p.x < -120 || p.x > W + 120) continue; if (o.skip && o.skip(p, f)) continue; vis.push([p, f]); }
    vis.sort((a, b) => a[0].gy - b[0].gy);
    for (const [p, f] of vis) FR.draw(ctx, p.x, p.y, p.s, p.view, f.vi, p.ph, { dir: p.dir, rot: p.air ? 0 : f.rot, lift: p.gy - p.y, ls: o.ls, shadowA: o.shadowA, alpha: o.alpha, blur: o.blur ? o.blur(p) : 0 });
    return vis.length;
};
// splash where a frog leaves or enters water: a crown of droplets and a spreading ring (x, y water point, e = age)
FR.splash = function (ctx, x, y, s, e, seed, o = {}) {
    if (e < 0 || e > 0.9) return;
    const r = rngFrom(seed * 3.3 + 1), ring = e / 0.9;
    ctx.save();
    ctx.strokeStyle = `rgba(236,240,232,${0.55 * (1 - ring)})`; ctx.lineWidth = Math.max(1, 3 * s * (1 - ring));
    ctx.beginPath(); ctx.ellipse(x, y, (20 + 120 * ring) * s, (5 + 30 * ring) * s, 0, 0, TAU); ctx.stroke();
    if (e < 0.5) { ctx.strokeStyle = `rgba(250,250,240,${0.4 * (1 - e / 0.5)})`; ctx.beginPath(); ctx.ellipse(x, y, (10 + 60 * ring) * s, (3 + 15 * ring) * s, 0, 0, TAU); ctx.stroke(); }
    const n = 9;
    for (let i = 0; i < n; i++) {
        const a = -Math.PI * (0.12 + 0.76 * (i / (n - 1))) + (r() - 0.5) * 0.3, v = (180 + r() * 220) * s, tt = e;
        const px = x + Math.cos(a) * v * tt * 0.7, py = y + Math.sin(a) * v * tt + 900 * s * tt * tt;
        if (py > y + 4 * s) continue;
        const rr = (2.4 + r() * 2.4) * s * (1 - e * 0.6);
        ctx.fillStyle = `rgba(238,242,236,${0.8 * (1 - e)})`; ctx.beginPath(); ctx.ellipse(px, py, rr, rr * 1.3, a, 0, TAU); ctx.fill();
    }
    if (e < 0.25) { ctx.fillStyle = `rgba(240,244,238,${0.5 * (1 - e / 0.25)})`; ctx.beginPath(); ctx.ellipse(x, y - 10 * s, 18 * s, 24 * s * (0.5 + e * 4), 0, 0, TAU); ctx.fill(); }
    ctx.restore();
};
// a pair of frog eyes breaking the surface before the leap, with a slow ring
FR.eyesUp = function (ctx, x, y, s, e, V) {
    if (e < 0) return;
    const k = smooth(clamp(e / 0.25));
    ctx.save();
    ctx.strokeStyle = 'rgba(230,236,228,0.35)'; ctx.lineWidth = 1.5 * s; ctx.beginPath(); ctx.ellipse(x, y + 2 * s, (18 + 30 * (e % 0.8)) * s, (4 + 7 * (e % 0.8)) * s, 0, 0, TAU); ctx.stroke();
    for (const sd of [-1, 1]) { ctx.fillStyle = V.back; ctx.beginPath(); ctx.ellipse(x + sd * 9 * s, y - 3 * s * k, 7 * s, 6 * s * k, 0, Math.PI, 0); ctx.fill();
        ctx.fillStyle = V.iris; ctx.beginPath(); ctx.ellipse(x + sd * 9 * s, y - 4 * s * k, 3.2 * s, 2.6 * s * k, 0, Math.PI, 0); ctx.fill();
        ctx.fillStyle = 'rgba(255,255,240,0.8)'; ctx.beginPath(); ctx.arc(x + sd * 9 * s - 2 * s, y - 6 * s * k, 1.2 * s, 0, TAU); ctx.fill(); }
    ctx.restore();
};
// soft depth haze over a group drawn into a layer (source-atop): far frogs take the air's colour
FR.hazeLayer = function (ctx, key, drawFn, c, a) {
    const [L, lx] = QT.layer('FR' + key, ctx); drawFn(lx);
    if (a > 0.001) { lx.save(); lx.setTransform(1, 0, 0, 1, 0, 0); lx.globalCompositeOperation = 'source-atop'; lx.fillStyle = col(c, a); lx.fillRect(0, 0, W, H); lx.restore(); }
    ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.drawImage(L, 0, 0); ctx.restore();
};

// ================================================================ F1 · THE QUAY (12.537-13.881)
// Camera on the street above the river landing, about 2 m up, looking at the Nile: the stair down to the water is
// hidden behind its lip, so the frogs crest the lip (and the low river wall) and pour toward us. Morning sun on the
// left. Ground plane: a point Z metres away sits at y = 600 + 2640 / Z; the water is 2 m lower (y = 600 + 5154 / Z).
FR.LQ = QT.lit(-0.55, '#ffe0b0', '#463848', '#fff2d8', { rimK: 0.8, rimA: 0.55 });
FR.Q = { fh: 2640, f: 1257, lip: 1010, top: 934, op: [380, 700] };
FR.qS = y => (y - 600) / 1150;                                       // a person's scale with the feet at y
FR.qF = y => Math.max(0.04, (y - 600) * 0.00058);                    // a frog's scale on the street
FR.wF = y => Math.max(0.03, (y - 600) * 0.00036);                    // a frog's scale on the water
FR.qG = p => { const Z = FR.Q.fh / Math.max(1, p[1] - 600); return [(p[0] - 540) * Z / FR.Q.f, Z]; };
FR.qP = (X, Z) => [540 + X * FR.Q.f / Z, 600 + FR.Q.fh / Z];
FR.wG = p => { const Z = 5154 / Math.max(1, p[1] - 600); return [(p[0] - 540) * Z / FR.Q.f, Z]; };
FR.wP = (X, Z) => [540 + X * FR.Q.f / Z, 600 + 5154 / Z];
// the street: hops of 0.28-0.5 m toward the camera, arcs about 0.15 m high
FR.qNext = (p, i, r, len, a) => { const [X, Z] = FR.qG(p), L = 0.26 + r() * 0.24; return FR.qP(X + Math.cos(a) * L, Math.max(0.9, Z - Math.sin(a) * L)); };
FR.qHgt = (p, q, r) => 0.075 * (Math.max(p[1], q[1]) - 600) * (0.75 + r() * 0.5);
FR.wNext = (p, i, r, len, a) => { const [X, Z] = FR.wG(p), L = 0.7 + r() * 0.9; return FR.wP(X + Math.cos(a) * L * 0.6, Math.max(7.2, Z - Math.sin(a) * L)); };
FR.wHgt = (p, q, r) => 0.2 * (Math.max(p[1], q[1]) - 600) * (0.7 + r() * 0.6);

FR.quayBG = function () {
    const LT = FR.LQ, Lw = LT.Lw;
    return W4.cache('FR_quay', W, H, (x) => {
        // sky: a clear morning over the Nile, the sun low on the left in a warm haze
        W4.sky(x, 0, 0, W, 660, [[0, '#7795b6'], [0.38, '#adbcc6'], [0.74, '#e6d0a8'], [1, '#f2dbb0']], { wash: 0.3, sun: [128, 452, 38, '#fff0c8', 0.85] });
        x.drawImage(W4.cloudField('FR_qhi', W + 120, 360, 23, { oct: [[520, 60, 0.5], [200, 26, 0.3], [70, 12, 0.2]], env: v => 0.7 + 0.45 * Math.sin(v * Math.PI), th: 0.52, soft: 0.16, sun: [190, 430], off: 30, light: '#fdf0da', base: '#cfc0b4', shade: '#9a90a0', amb: 0.55, edgeK: 1.0, thickK: 0.8, alpha: 0.7 }), -60, 10);
        x.drawImage(W4.cloudField('FR_qlo', W + 120, 300, 29, { oct: [[300, 90, 0.5], [120, 44, 0.27], [46, 20, 0.15], [16, 8, 0.08]], env: v => smooth(clamp(v / 0.35)) * (1 - smooth(clamp((v - 0.6) / 0.4))) * 1.12, th: 0.52, soft: 0.07, sun: [190, 120], off: 18, light: '#fae2b8', base: '#d6c0a8', shade: '#a4929a', amb: 0.52, edgeK: 1.0, thickK: 1.2 }), -60, 300);
        // the western cliffs across the river, pale in the haze
        x.save();
        const ridge = (y0, a1, a2, s1, s2) => { const p = new Path2D(); p.moveTo(-20, 640); for (let i = 0; i <= 56; i++) { const xx = -20 + i * 20; p.lineTo(xx, y0 + a1 * noise1(xx * 0.004 + s1) + a2 * noise1(xx * 0.019 + s2) - (xx > 520 && xx < 900 ? 10 * Math.sin((xx - 520) / 380 * Math.PI) : 0)); } p.lineTo(1100, 640); p.closePath(); return p; };
        x.fillStyle = lg(x, 0, 520, 0, 612, [[0, '#dcc0a8'], [1, '#d2b49a']]); x.fill(ridge(556, 26, 8, 3.1, 7.3));
        x.globalCompositeOperation = 'multiply'; x.fillStyle = 'rgba(190,160,170,0.35)';
        for (let i = 0; i < 16; i++) { const xx = 30 + i * 68 + (i * 29 % 30); x.beginPath(); x.moveTo(xx, 548 + (i % 3) * 8); x.lineTo(xx + 26, 612); x.lineTo(xx + 4, 612); x.closePath(); x.fill(); }
        x.globalCompositeOperation = 'source-over'; x.fillStyle = 'rgba(214,190,166,0.9)'; x.fill(ridge(586, 10, 5, 8.2, 1.7));
        x.restore();
        // the far bank: a temple pylon with flags, village roofs, a line of palms, two moored boats
        W4.pylon(x, 790, 610, 0.17, Lw, { c: '#d6bfa0' });
        x.save(); x.fillStyle = 'rgba(206,184,156,1)';
        for (let i = 0; i < 12; i++) { const bx = -30 + i * 92 + (i % 2) * 24, bh = 12 + (i * 37 % 16); if (bx > 700 && bx < 880) continue; x.fillRect(bx, 612 - bh, 44 + (i % 3) * 12, bh); x.fillStyle = 'rgba(150,120,100,0.5)'; x.fillRect(bx + 10, 612 - bh * 0.6, 5, 6); x.fillStyle = 'rgba(206,184,156,1)'; }
        x.restore();
        for (let i = 0; i < 16; i++) { const px = -20 + i * 72 + (i * 53 % 40); if (px > 730 && px < 860) continue; x.save(); x.globalAlpha = 0.72; W4.palm(x, px, 616, 0.12 + (i % 3) * 0.03, 140 + i, 0, { L: Lw, noDates: true, frond: '#748658', trunk: '#9a8468' }); x.restore(); }
        x.save(); x.strokeStyle = 'rgba(120,96,84,0.6)'; x.lineWidth = 1.2;
        for (const [bx, bw2] of [[300, 64], [560, 50]]) { x.fillStyle = 'rgba(120,92,70,0.7)'; x.beginPath(); x.moveTo(bx, 614); x.quadraticCurveTo(bx + bw2 / 2, 622, bx + bw2, 612); x.lineTo(bx + bw2 - 4, 616); x.quadraticCurveTo(bx + bw2 / 2, 618, bx + 4, 616); x.closePath(); x.fill(); x.beginPath(); x.moveTo(bx + bw2 * 0.45, 615); x.lineTo(bx + bw2 * 0.5, 566); x.stroke(); }
        x.restore();
        W4.fade(x, 0, 380, W, 245, '#ecd6b0', 0.36);
        // the far bank's edge: fields and reeds, a lit line of wet mud
        x.fillStyle = lg(x, 0, 608, 0, 622, [[0, '#8a8a5c'], [1, '#6a6a48']]); x.fillRect(0, 610, W, 10);
        x.fillStyle = 'rgba(250,236,200,0.5)'; x.fillRect(0, 619, W, 1.5);
        // ---- the river: the sky's reflection near the far bank, the green-brown Nile toward us
        x.fillStyle = lg(x, 0, 620, 0, 1016, [[0, '#d6ccb0'], [0.12, '#b8b49a'], [0.45, '#7c8670'], [1, '#56604e']]); x.fillRect(0, 620, W, 400);
        {   // the far bank and the cliffs mirrored, smeared by the current
            const tmp = pooled('FR_qtmp', W, 120), tx = tmp.getContext('2d'); tx.setTransform(1, 0, 0, 1, 0, 0); tx.clearRect(0, 0, W, 120); tx.drawImage(x.canvas, 0, 500, W, 120, 0, 0, W, 120);
            x.save(); x.globalAlpha = 0.42; x.filter = 'blur(2px)'; x.translate(0, 620); x.scale(1, -0.9); x.drawImage(tmp, 0, -120); x.restore();
            x.save(); x.globalCompositeOperation = 'multiply'; x.fillStyle = lg(x, 0, 620, 0, 760, [[0, 'rgba(150,160,140,0.0)'], [1, 'rgba(120,130,110,0.5)']]); x.fillRect(0, 620, W, 140); x.restore();
        }
        {   // current lines: long faint light and dark strokes, longer toward us
            const r = rngFrom(61);
            for (let i = 0; i < 260; i++) { const u = Math.pow(r(), 0.8), y = 624 + u * 392, len = (14 + r() * 50) * (0.3 + u * 2.4), xx = -40 + r() * (W + 80), th = 0.6 + u * 2.4;
                x.strokeStyle = r() < 0.55 ? `rgba(244,236,212,${0.08 + 0.18 * (1 - u)})` : `rgba(36,46,36,${0.1 + 0.16 * u})`; x.lineWidth = th; x.beginPath(); x.moveTo(xx, y); x.quadraticCurveTo(xx + len / 2, y + (r() - 0.5) * 2 * th, xx + len, y); x.stroke(); }
        }
        // ---- the boat moored at the right of the landing: a papyrus skiff, its prow and stern above the wall, a mast
        {   const look = W4.look(Lw, { tex: 'wood', texA: 0.3, texS: 0.6, core: 0.5, coreBlur: 12, hi: 0.3 });
            const hull = P4.path([[770, 930], [790, 900], [760, 862], [744, 846], [756, 852], [800, 892], [900, 912], [1010, 906], [1060, 870], [1084, 822], [1094, 818], [1086, 860], [1070, 910], [1050, 934]], true, 0.4);
            P4.paint(x, [730, 800, 1100, 940], [hull], '#a08a52', look, a => {
                a.strokeStyle = 'rgba(70,50,24,0.55)'; a.lineWidth = 2.2;
                for (let i = 0; i < 18; i++) { const u = i / 17, bx = lerp(752, 1088, u), by = lerp(852, 826, u) + Math.sin(u * Math.PI) * 60; a.beginPath(); a.moveTo(bx - 4, by - 8); a.lineTo(bx + 6, by + 40); a.stroke(); }
                a.strokeStyle = 'rgba(255,236,190,0.35)'; a.lineWidth = 1.5; a.beginPath(); a.moveTo(760, 856); a.quadraticCurveTo(900, 924, 1080, 832); a.stroke();
            });
            W4.staff(x, [918, 912], [930, 520], Lw, 1.3, {});
            x.save(); x.strokeStyle = 'rgba(70,54,40,0.7)'; x.lineWidth = 1.3; x.beginPath(); x.moveTo(929, 530); x.lineTo(1086, 822); x.moveTo(929, 530); x.lineTo(752, 850); x.stroke();
            // the yard with the furled sail
            const sail = P4.path([[846, 560], [930, 546], [1012, 560], [1004, 574], [930, 566], [852, 576]], true, 0.4);
            P4.paint(x, [840, 536, 1020, 584], [sail], '#e2d6bc', W4.look(Lw, { tex: 'linen', texA: 0.3, core: 0.6, coreBlur: 6 }), a => { a.strokeStyle = 'rgba(120,96,70,0.5)'; a.lineWidth = 1.4; for (let i = 0; i < 6; i++) { a.beginPath(); a.moveTo(866 + i * 26, 556); a.lineTo(862 + i * 26, 576); a.stroke(); } });
            x.restore();
        }
        // ---- the river wall with the landing between two posts (the stair itself is hidden behind its lip)
        {   const look = W4.look(Lw, { tex: 'plaster', texA: 0.55, texS: 0.7, core: 0.25, coreBlur: 20, occ: 0.25, hi: 0.18 });
            const wallL = P4.poly([[-30, 1014], [-30, 930], [FR.Q.op[0] - 20, 934], [FR.Q.op[0] - 20, 1012]]), wallR = P4.poly([[FR.Q.op[1] + 20, 1012], [FR.Q.op[1] + 20, 934], [W + 30, 930], [W + 30, 1014]]);
            for (const [wp, x0, x1] of [[wallL, -30, FR.Q.op[0] - 20], [wallR, FR.Q.op[1] + 20, W + 30]]) {
                P4.paint(x, [x0, 900, x1, 1020], [wp], '#cdb594', look, a => {
                    const r = rngFrom(x0 + 77);
                    a.strokeStyle = 'rgba(90,64,44,0.42)'; a.lineWidth = 1.6;
                    for (let row = 0; row < 3; row++) { const y = 934 + row * 26; a.beginPath(); a.moveTo(x0, y + 26); a.lineTo(x1, y + 26); a.stroke(); for (let xx = x0 + (row % 2) * 40; xx < x1; xx += 70 + r() * 30) { a.beginPath(); a.moveTo(xx, y); a.lineTo(xx, y + 26); a.stroke(); } }
                    // wet stain and green slime along the foot of the wall, a lit coping on top
                    a.fillStyle = lg(a, 0, 980, 0, 1014, [[0, 'rgba(70,80,50,0)'], [1, 'rgba(70,80,50,0.4)']]); a.fillRect(x0, 980, x1 - x0, 34);
                    a.fillStyle = 'rgba(255,240,206,0.5)'; a.fillRect(x0, 930, x1 - x0, 5);
                });
            }
            // the coping: the top of the wall, seen from just above
            x.fillStyle = 'rgba(236,220,190,0.9)'; x.fillRect(-30, 925, FR.Q.op[0] - 10 + 30, 7); x.fillRect(FR.Q.op[1] + 20, 925, W + 30 - FR.Q.op[1] - 20, 7);
            // the two posts flanking the landing, with lotus-bud tops and mooring ropes
            for (const px of [FR.Q.op[0] - 40, FR.Q.op[1] + 2]) {
                const post = P4.path([[px, 1016], [px + 2, 860], [px - 4, 836], [px + 19, 800], [px + 42, 836], [px + 36, 860], [px + 38, 1016]], true, 0.3);
                P4.paint(x, [px - 10, 790, px + 50, 1020], [post], '#d4bc98', look, a => { a.fillStyle = 'rgba(160,60,40,0.45)'; a.fillRect(px, 862, 38, 6); a.fillStyle = 'rgba(40,90,110,0.45)'; a.fillRect(px, 872, 38, 4); });
                P4.contact(x, px + 19, 1015, 30, 5, 0.4);
            }
            x.save(); x.strokeStyle = '#6a5034'; x.lineWidth = 3; x.beginPath(); x.moveTo(FR.Q.op[1] + 20, 900); x.quadraticCurveTo(740, 930, 770, 916); x.stroke(); x.restore();
            // the lip of the landing: the top step's worn nosing between the posts, wet below
            x.fillStyle = lg(x, 0, 996, 0, 1016, [[0, '#a99476'], [0.5, '#e6d2ae'], [1, '#bca686']]); x.fillRect(FR.Q.op[0] - 4, 1003, FR.Q.op[1] - FR.Q.op[0] + 8, 11);
            x.fillStyle = 'rgba(60,70,56,0.5)'; x.fillRect(FR.Q.op[0] - 4, 999, FR.Q.op[1] - FR.Q.op[0] + 8, 4);
        }
        // ---- the street: river-worn limestone slabs near the wall, packed earth toward us
        W4.ground(x, 0, 1012, W, H, '#ccb08c', '#9e7e5e', 17, { pebbles: 140, prints: 0 });
        {   const r = rngFrom(83);
            x.save(); x.beginPath(); x.rect(0, 1012, W, H - 1012); x.clip();
            // slab rows at ground depths, joints converging to the vanishing point
            const rows = [6.4, 5.6, 4.9, 4.3, 3.8, 3.35, 2.95, 2.6, 2.3];
            for (let k = 0; k < rows.length - 1; k++) {
                const y0 = 600 + FR.Q.fh / rows[k], y1 = 600 + FR.Q.fh / rows[k + 1], fade = 1 - k / (rows.length - 1);
                let X = -4 - r() * 0.6;
                while (X < 4) { const w2 = 0.55 + r() * 0.5, a0 = FR.qP(X, rows[k]), a1 = FR.qP(X + w2, rows[k]), b0 = FR.qP(X, rows[k + 1]), b1 = FR.qP(X + w2, rows[k + 1]);
                    const tint = r(); x.fillStyle = tint < 0.35 ? `rgba(240,226,200,${0.22 * fade})` : tint < 0.7 ? `rgba(120,96,70,${0.12 * fade})` : `rgba(200,180,150,${0.15 * fade})`;
                    x.beginPath(); x.moveTo(a0[0], a0[1]); x.lineTo(a1[0], a1[1]); x.lineTo(b1[0], b1[1]); x.lineTo(b0[0], b0[1]); x.closePath(); x.fill();
                    x.strokeStyle = `rgba(70,50,34,${0.45 * fade})`; x.lineWidth = 1 + (1 - fade) * 2; x.stroke();
                    x.strokeStyle = `rgba(255,244,220,${0.3 * fade})`; x.lineWidth = 1; x.beginPath(); x.moveTo(b0[0] + 2, b0[1] - 1.5); x.lineTo(b1[0] - 2, b1[1] - 1.5); x.stroke();
                    X += w2; }
            }
            // wet trail from the landing: darker, glossy stone where the water ran up
            x.globalCompositeOperation = 'multiply';
            x.fillStyle = rg(x, 540, 1030, 10, 260, [[0, 'rgba(110,110,96,0.55)'], [0.6, 'rgba(130,126,110,0.25)'], [1, 'rgba(150,140,120,0)']]); x.save(); x.translate(540, 1030); x.scale(1.4, 0.45); x.translate(-540, -1030); x.fillRect(200, 760, 680, 540); x.restore();
            x.globalCompositeOperation = 'source-over';
            for (let i = 0; i < 9; i++) { const px = 420 + r() * 260, py = 1030 + r() * 120, rw = 18 + r() * 30; x.fillStyle = lg(x, 0, py - 4, 0, py + 4, [[0, 'rgba(236,236,220,0.55)'], [1, 'rgba(160,170,160,0.35)']]); x.beginPath(); x.ellipse(px, py, rw, rw * 0.18, 0, 0, TAU); x.fill(); }
            x.restore();
        }
        // ---- the house on the left: a doorway with an awning, jars by the wall
        W4.house(x, -170, 1094, 330, 700, 77, Lw, { side: 80, door: true, win: 1, frieze: true, roof: [['jar', 0.25], ['malqaf', 0.65]], awning: { x: -20, w: 180, h: 150, c: '#e2d4b4', stripe: 'rgba(160,60,40,0.5)' }, mat: true });
        W4.jar(x, 186, 1104, 0.62, Lw, { c: '#b86a44', band: '#2a4a6a' });
        W4.jar(x, 226, 1110, 0.5, Lw, { c: '#c8845a' });
        W4.basket(x, 150, 1116, 0.55, Lw, 9, { fill: '#d8b060' });
        // palms on the quay: one behind the house, one framing the right edge
        W4.palm(x, 268, 1020, 0.92, 61, 0, { L: Lw });
        W4.palm(x, 1090, 1120, 1.18, 67, 0, { L: Lw, lean: -0.25 });
        // a fisherman's basket tipped over on the slabs: fish spilled toward the water
        W4.basket(x, 914, 1066, 0.42, Lw, 13, { fill: '#a8b0b0' });
        {   const r = rngFrom(19);   // a few silver fish spilled on the slabs
            for (let i = 0; i < 6; i++) { const fx = 870 + r() * 110, fy = 1074 + r() * 26, a = (r() - 0.5) * 0.8, L = 16 + r() * 6;
                x.save(); x.translate(fx, fy); x.rotate(a); P4.contact(x, 0, 2, L * 0.6, 2.5, 0.35);
                x.fillStyle = lg(x, 0, -4, 0, 4, [[0, '#dfe4e0'], [1, '#8a948e']]); x.beginPath(); x.ellipse(0, 0, L * 0.5, 3.6, 0, 0, TAU); x.fill();
                x.beginPath(); x.moveTo(-L * 0.45, 0); x.lineTo(-L * 0.72, -4); x.lineTo(-L * 0.72, 4); x.closePath(); x.fill();
                x.fillStyle = '#1a1a1a'; x.beginPath(); x.arc(L * 0.36, -0.8, 0.9, 0, TAU); x.fill(); x.restore(); }
        }
        // the near ground in shade: the foreground darkens toward the bottom of the frame (the palm behind us)
        x.save(); x.globalCompositeOperation = 'multiply';
        x.fillStyle = lg(x, 0, 1500, 0, H, [[0, 'rgba(130,100,110,0)'], [0.45, 'rgba(130,100,110,0.32)'], [1, 'rgba(96,70,86,0.62)']]); x.fillRect(0, 1500, W, H - 1500);
        x.restore();
        W4.fade(x, 0, 600, W, 520, '#efd8b2', 0.08);
    });
};

// ---------------------------------------------------------------- F1 frogs
// a pointing hand (index straight, the others curled) for the child
FR.POINT = { c: [[0.02, 0.04, 0.03], [1.45, 1.55, 1.05], [1.5, 1.6, 1.05], [1.45, 1.55, 1.0]], sp: 0.04, th: [0.3, 0.7], thc: 0.75, fist: 0.5 };
FR.F1 = (() => {
    const T = FR.T, Q = FR.Q, E = [], S = [], P = [], R = [];
    // E: frogs leaping out of the river in arcs toward the landing (splashes on every take-off and landing)
    for (let i = 0; i < 52; i++) {
        const r = rngFrom(500 + i * 7.3), u = Math.pow(r(), 0.75), y = lerp(712, 996, u);
        let x = -10 + r() * 1100; if (y > 918 && (x < Q.op[0] + 10 || x > Q.op[1] - 10)) x = lerp(Q.op[0] + 14, Q.op[1] - 14, r());
        const f = FR.journey(700 + i, [x, y], { t0: lerp(T.a - 1.4, T.f2 - 0.2, (i + r() * 0.8) / 52), n: 4, ang: Math.PI / 2 + (540 - x) / 900 * 0.6, wob: 0.5, next: FR.wNext, hgt: FR.wHgt, hd: 0.5, gap: 0.12, pause: 0.1, scale: FR.wF, k: 1.1 });
        f.te = f.hops[0].ta - 0.35 - r() * 0.5; E.push(f);
    }
    // S: frogs cresting the lip of the landing and fanning out over the street
    for (let i = 0; i < 84; i++) {
        const r = rngFrom(900 + i * 3.1), x0 = lerp(Q.op[0] + 12, Q.op[1] - 12, r()), a0 = Math.PI / 2 - (x0 - 540) / 160 * 0.42;
        const f = FR.journey(1200 + i, [x0, 1034], { t0: lerp(T.a - 2.4, T.f2 - 0.12, (i + r()) / 84), n: 12, ang: a0, wob: 0.8, scale: y => FR.qF(Math.max(y, 1012)), hd: 0.42, gap: 0.14, pause: 0.12,
            next: (p, k, rr, len, a) => k === 0 ? [p[0] + (rr() - 0.5) * 40, Q.lip + 14 + rr() * 30] : FR.qNext(p, k, rr, len, a),
            hgt: (p, q, rr) => p[1] > Q.lip + 18 && q[1] < p[1] + 10 ? 58 + rr() * 40 : FR.qHgt(p, q, rr), stop: q => q[1] > H + 60 });
        f.lip = true; S.push(f);
    }
    // P: frogs popping up over the river wall, sitting on the coping, dropping onto the street
    for (let i = 0; i < 40; i++) {
        const r = rngFrom(1700 + i * 5.7), left = i % 2 === 0, x0 = left ? lerp(10, Q.op[0] - 70, r()) : lerp(Q.op[1] + 60, 1070, r());
        const pts = [[x0, 968], [x0 + (r() - 0.5) * 30, Q.top - 2]];
        const f = FR.journey(2100 + i, [x0, 968], { t0: lerp(T.a - 1.8, T.f2 - 0.3, (i + r()) / 40), n: 9, ang: Math.PI / 2 + (540 - x0) / 700 * 0.5, wob: 0.8, scale: y => FR.qF(Math.max(y, 1012)), hd: 0.44, gap: 0.2, pause: 0.5,
            next: (p, k, rr, len, a) => k === 0 ? pts[1] : k === 1 ? [p[0] + (540 - p[0]) * 0.06 + (rr() - 0.5) * 30, 1028 + rr() * 40] : FR.qNext(p, k, rr, len, a),
            hgt: (p, q, rr) => p[1] > 960 ? 64 + rr() * 30 : p[1] < 940 ? 34 + rr() * 20 : FR.qHgt(p, q, rr), stop: q => q[1] > H + 60 });
        f.wall = true; P.push(f);
    }
    // R: frogs already on the street when the shot opens, spread to the foreground, all moving toward us
    for (let i = 0; i < 96; i++) {
        const r = rngFrom(2600 + i * 1.7), Z = lerp(1.5, 6.0, Math.pow(r(), 1.3)), X = (r() - 0.5) * 2 * (0.42 * Z + 0.3), p0 = FR.qP(X, Z);
        R.push(FR.journey(3100 + i, p0, { t0: T.a - 0.5 + r() * 0.5, n: 8, ang: Math.PI / 2 + (r() - 0.5) * 0.9 - X * 0.05, wob: 0.7, next: FR.qNext, hgt: FR.qHgt, scale: FR.qF, hd: 0.42, gap: 0.14, pause: 0.25, stop: q => q[1] > H + 60 }));
    }
    return { E, S, P, R, street: S.concat(P, R) };
})();
// the river: glints, the sun's glitter, rings of frogs surfacing far off, the emergers (eyes, leaps, splashes)
FR.river = function (ctx, t) {
    const Q = FR.Q;
    ctx.save();
    const clip = new Path2D(); clip.rect(0, 618, W, 924 - 618); clip.rect(Q.op[0], 900, Q.op[1] - Q.op[0], Q.lip - 900); ctx.clip(clip);
    // glitter under the low sun and moving glints across the current
    for (let i = 0; i < 46; i++) { const r = rngFrom(40 + i), y = 626 + Math.pow(r(), 1.2) * 290, x = 128 + (r() - 0.5) * (40 + (y - 620) * 0.8) + Math.sin(t * 0.7 + i) * 6, a = Math.pow(Math.max(0, Math.sin(t * (5 + r() * 4) + i * 1.7)), 4);
        if (a < 0.02) continue; ctx.fillStyle = `rgba(255,246,220,${0.7 * a})`; ctx.fillRect(x - (3 + (y - 620) * 0.04), y, 2 * (3 + (y - 620) * 0.04), 1 + (y - 620) * 0.006); }
    for (let i = 0; i < 70; i++) { const r = rngFrom(120 + i), y = 640 + Math.pow(r(), 0.9) * 360, sp = (y - 600) * 0.05, x = ((r() * W + t * sp * 6) % (W + 80)) - 40, a = 0.5 + 0.5 * Math.sin(t * 2.2 + i);
        ctx.strokeStyle = `rgba(252,244,222,${0.22 * a})`; ctx.lineWidth = 0.8 + (y - 620) * 0.004; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + 10 + (y - 620) * 0.12, y); ctx.stroke(); }
    // far off: the surface boils (rings and droplets only, the frogs too small to see)
    for (let i = 0; i < 44; i++) { const r = rngFrom(300 + i * 2.1), p = 0.8 + r() * 0.7, ph = r() * p, x = r() * W, y = 640 + r() * 90, e = ((t + ph) % p) / p * 0.9;
        FR.splash(ctx, x, y, 0.06 + (y - 640) * 0.0016, e, i * 7 + Math.floor((t + ph) / p)); }
    // the emergers, in haze toward the far bank
    FR.hazeLayer(ctx, 'q_riv', lx => {
        for (const f of FR.F1.E) {
            if (t < f.te) continue;
            const V = FR.V[f.vi], H0 = f.hops;
            for (let k = 0; k < H0.length; k++) {   // a splash at each take-off and each landing
                const h = H0[k], p0 = f.pts[k], p1 = f.pts[k + 1];
                FR.splash(lx, p0[0], p0[1], FR.wF(p0[1]) * 1.4, t - (h.ta + 0.1 * h.hd), f.seed + k);
                FR.splash(lx, p1[0], p1[1], FR.wF(p1[1]) * 1.6, t - (h.ta + 0.7 * h.hd), f.seed + k + 40);
            }
            const p = FR.at(f, t), s = FR.wF(p.gy) * f.k;
            if (p.y > 926 && (p.x < Q.op[0] || p.x > Q.op[1])) continue;
            if (p.air) FR.draw(lx, p.x, p.y, s, p.view, f.vi, p.ph, { dir: p.dir, shadow: false });
            else { let e = t - f.te; for (const h of H0) if (t >= h.ta + 0.7 * h.hd) e = t - (h.ta + 0.7 * h.hd); FR.eyesUp(lx, p.x, p.gy, s * 1.4, e, V); }
        }
    }, '#c8c4aa', 0.18);
    ctx.restore();
};

// ---------------------------------------------------------------- F1 people
FR.CQ = {
    man: C5.citizen(204, { female: false, child: false, elder: false }),
    wom: C5.citizen(311, { female: true, child: false, elder: false, over: { hair: 'veil', veilCol: '#e8dcc4' } }),
    kid: C5.citizen(415, { female: false, child: true }),
    old: C5.citizen(522, { female: false, child: false, elder: true, over: { hair: 'headcloth', hoodCol: '#e6dcc8', hoodStripe: null, cord: null } }),
};
// the man on the left: watching the river, sees the wave coming, recoils on the clap (12.985), snatches his right foot up
// as a frog hops under it (13.433), steps back and stares down in disgust
FR.manPose = t => HU.seq([
    [12.30, { fd: 1, yaw: 0.26, lean: 0.07, legL: { f: [-62, 0] }, legR: { f: [54, 0] }, armL: { w: [-60, -420], hand: 'relax' }, armR: { w: [170, -650], hand: 'open', bend: -1 }, head: { ex: { yaw: 0.36, pitch: -0.02, lookX: 0.55, lookY: 0.0, browUp: 0.6, browIn: 0.35, wide: 0.35, jaw: 0.18 } } }],
    [12.78, { fd: 1, yaw: 0.26, lean: 0.03, legL: { f: [-62, 0] }, legR: { f: [54, 0] }, armL: { w: [-90, -470], hand: 'open' }, armR: { w: [130, -560], hand: 'open', bend: -1 }, head: { ex: { yaw: 0.3, pitch: 0.24, lookX: 0.35, lookY: 0.55, browUp: 0.85, browIn: 0.5, wide: 0.6, jaw: 0.28 } } }],
    [12.973, { fd: 1, yaw: 0.22, lean: -0.17, x: -34, hipY: -424, shrug: 0.45, legL: { f: [-104, 0] }, legR: { f: [34, 0] }, armL: { w: [-30, -650], hand: 'spread', front: true }, armR: { w: [86, -668], hand: 'spread', front: true }, head: { ex: { yaw: 0.18, pitch: 0.3, roll: -0.08, lookX: 0.25, lookY: 0.65, browUp: 1, browIn: 0.7, wide: 1, jaw: 0.6 } } }],
    [13.22, { fd: 1, yaw: 0.22, lean: -0.13, x: -40, hipY: -430, shrug: 0.3, legL: { f: [-104, 0] }, legR: { f: [34, 0] }, armL: { w: [-80, -610], hand: 'open', front: true }, armR: { w: [120, -606], hand: 'open', front: true }, head: { ex: { yaw: 0.24, pitch: 0.34, lookX: 0.3, lookY: 0.7, browUp: 0.8, browIn: 0.8, wide: 0.8, jaw: 0.42 } } }],
    [13.421, { fd: 1, yaw: 0.2, lean: -0.07, x: -46, hipY: -446, shrug: 0.2, legL: { f: [-100, 0] }, legR: { f: [40, -150], bend: -1 }, armL: { w: [-200, -560], hand: 'spread' }, armR: { w: [176, -520], hand: 'spread' }, head: { ex: { yaw: 0.22, pitch: 0.4, lookX: 0.2, lookY: 0.85, browIn: 1, browUp: 0.35, frown: 0.6, press: 0.5, squint: 0.5, jaw: 0.18 } } }],
    [13.64, { fd: 1, yaw: 0.2, lean: -0.08, x: -52, hipY: -444, legL: { f: [-100, 0] }, legR: { f: [10, -120], bend: -1 }, armL: { w: [-190, -540], hand: 'open' }, armR: { w: [160, -540], hand: 'open' }, head: { ex: { yaw: 0.22, pitch: 0.42, lookX: 0.15, lookY: 0.85, browIn: 1, browUp: 0.3, frown: 0.7, press: 0.6, squint: 0.55, jaw: 0.12 } } }],
    [13.86, { fd: 1, yaw: 0.22, lean: -0.1, x: -70, hipY: -440, legL: { f: [-96, 0] }, legR: { f: [-30, 0] }, armL: { w: [-150, -500], hand: 'open' }, armR: { w: [130, -560], hand: 'open', front: true }, head: { ex: { yaw: 0.26, pitch: 0.38, lookX: 0.25, lookY: 0.8, browIn: 1, browUp: 0.4, frown: 0.7, press: 0.3, squint: 0.4, jaw: 0.3 } } }],
], t);
// the woman with the water jar: walking up from the river, stops short, startles on the clap (the jar wobbles), grabs her
// dress at the thigh and hitches it up, lifts her front foot away from the frog at her feet
FR.JAR = K => P4.add(K.face.brow, [6, -118]);
FR.womPose = t => {
    const jarH = K => P4.add(FR.JAR(K), [-34, -46]);
    return HU.seq([
        [12.30, { fd: -1, yaw: -0.28, lean: 0.04, x: -20, legL: { f: [-58, 0] }, legR: { f: [44, 0] }, armL: { w: jarH, hand: 'cup', bend: 1, front: true }, armR: { w: [96, -430], hand: 'relax' }, head: { ex: { yaw: -0.25, pitch: 0.05, lookX: -0.3, lookY: 0.15, browUp: 0.2 } } }],
        [12.76, { fd: -1, yaw: -0.3, lean: 0.0, x: -6, legL: { f: [-48, 0] }, legR: { f: [48, 0] }, armL: { w: jarH, hand: 'cup', bend: 1, front: true }, armR: { w: [70, -500], hand: 'open' }, head: { ex: { yaw: -0.32, pitch: 0.28, lookX: -0.35, lookY: 0.6, browUp: 0.7, browIn: 0.4, wide: 0.5, jaw: 0.2 } } }],
        [12.973, { fd: -1, yaw: -0.22, lean: -0.14, x: 22, hipY: -428, shrug: 0.5, legL: { f: [-40, -16] }, legR: { f: [58, 0] }, armL: { w: jarH, hand: 'grip', bend: 1, front: true }, armR: { w: [-18, -330], hand: 'grip', front: true }, head: { ex: { yaw: -0.26, pitch: 0.32, roll: 0.06, lookX: -0.45, lookY: 0.75, browUp: 1, browIn: 0.85, wide: 1, jaw: 0.55 } } }],
        [13.25, { fd: -1, yaw: -0.22, lean: -0.12, x: 40, hipY: -436, shrug: 0.35, legL: { f: [-34, -40] }, legR: { f: [66, 0] }, armL: { w: jarH, hand: 'grip', bend: 1, front: true }, armR: { w: [-16, -372], hand: 'grip', front: true }, head: { ex: { yaw: -0.36, pitch: 0.36, lookX: -0.4, lookY: 0.8, browUp: 0.9, browIn: 0.9, wide: 0.8, jaw: 0.38 } } }],
        [13.433, { fd: -1, yaw: -0.24, lean: -0.15, x: 52, hipY: -444, shrug: 0.4, legL: { f: [-18, -84], bend: 1 }, legR: { f: [70, 0] }, armL: { w: jarH, hand: 'grip', bend: 1, front: true }, armR: { w: [-10, -392], hand: 'grip', front: true }, head: { ex: { yaw: -0.3, pitch: 0.4, lookX: -0.3, lookY: 0.85, browUp: 0.6, browIn: 1, frown: 0.5, squint: 0.4, press: 0.3, jaw: 0.25 } } }],
        [13.86, { fd: -1, yaw: -0.26, lean: -0.12, x: 58, hipY: -440, shrug: 0.3, legL: { f: [-14, -60], bend: 1 }, legR: { f: [72, 0] }, armL: { w: jarH, hand: 'grip', bend: 1, front: true }, armR: { w: [-12, -380], hand: 'grip', front: true }, head: { ex: { yaw: -0.4, pitch: 0.38, lookX: -0.5, lookY: 0.8, browUp: 0.7, browIn: 1, frown: 0.6, squint: 0.3, jaw: 0.32 } } }],
    ], t);
};
// the boy at the landing: points at the frogs coming over the lip, delighted; jumps back when they reach him, then
// squats to look at one, hands on his knees (a child's curiosity against the adults' disgust)
FR.kidPose = t => HU.seq([
    [12.30, { fd: -1, yaw: -0.3, lean: 0.08, legL: { f: [-44, 0] }, legR: { f: [40, 0] }, armR: { w: [-300, -600], hand: FR.POINT, bend: 1 }, armL: { w: [60, -400], hand: 'relax' }, head: { ex: { yaw: -0.3, pitch: 0.12, lookX: -0.6, lookY: 0.3, browUp: 0.9, smile: 0.6, jaw: 0.45, wide: 0.5 } } }],
    [12.88, { fd: -1, yaw: -0.3, lean: 0.06, legL: { f: [-44, 0] }, legR: { f: [40, 0] }, armR: { w: [-290, -540], hand: FR.POINT, bend: 1 }, armL: { w: [40, -460], hand: 'open' }, head: { ex: { yaw: -0.34, pitch: 0.2, lookX: -0.5, lookY: 0.5, browUp: 1, smile: 0.7, jaw: 0.5, wide: 0.6 } } }],
    [13.03, { fd: -1, yaw: -0.2, lean: -0.12, x: 30, y: -40, hipY: -470, legL: { f: [-20, -30] }, legR: { f: [50, -20] }, armR: { w: [-30, -560], hand: 'fist', front: true }, armL: { w: [40, -560], hand: 'fist', front: true }, head: { ex: { yaw: -0.3, pitch: 0.3, lookY: 0.7, lookX: -0.3, browUp: 1, smile: 0.5, jaw: 0.7, wide: 0.9 } } }],
    [13.20, { fd: -1, yaw: -0.24, lean: -0.04, x: 40, legL: { f: [-30, 0] }, legR: { f: [56, 0] }, armR: { w: [-50, -520], hand: 'relax', front: true }, armL: { w: [30, -520], hand: 'relax', front: true }, head: { ex: { yaw: -0.3, pitch: 0.34, lookY: 0.8, lookX: -0.4, browUp: 0.9, smile: 0.7, jaw: 0.4 } } }],
    [13.55, { fd: -1, yaw: -0.3, lean: 0.34, bend: 0.3, x: 36, hipY: -330, legL: { f: [-56, 0], bend: 1 }, legR: { f: [60, 0], bend: -1 }, armR: { w: [-70, -300], hand: 'relax' }, armL: { w: [50, -300], hand: 'relax' }, head: { ex: { yaw: -0.3, pitch: 0.45, lookY: 0.9, lookX: -0.5, browUp: 0.7, smile: 0.8, jaw: 0.25 } } }],
    [13.88, { fd: -1, yaw: -0.3, lean: 0.36, bend: 0.32, x: 36, hipY: -326, legL: { f: [-56, 0], bend: 1 }, legR: { f: [60, 0], bend: -1 }, armR: { w: [-150, -250], hand: FR.POINT }, armL: { w: [50, -300], hand: 'relax' }, head: { ex: { yaw: -0.36, pitch: 0.45, lookY: 0.9, lookX: -0.6, browUp: 0.8, smile: 0.9, jaw: 0.35 } } }],
], t);
// the old boatman by the left post, a punting pole in his hands: backs off the lip, then jabs the pole at the frogs
FR.oldPose = t => HU.seq([
    [12.30, { fd: 1, yaw: 0.3, lean: 0.02, legL: { f: [-50, 0] }, legR: { f: [50, 0] }, armR: { w: [80, -520], hand: 'grip', bend: -1, front: true }, armL: { w: [20, -640], hand: 'grip', bend: 1, front: true }, head: { ex: { yaw: 0.4, pitch: 0.25, lookX: 0.6, lookY: 0.6, browIn: 0.7, browUp: 0.3, frown: 0.4 } } }],
    [12.985, { fd: 1, yaw: 0.26, lean: -0.1, x: -40, legL: { f: [-74, 0] }, legR: { f: [30, 0] }, armR: { w: [60, -560], hand: 'grip', bend: -1, front: true }, armL: { w: [0, -660], hand: 'grip', bend: 1, front: true }, head: { ex: { yaw: 0.34, pitch: 0.36, lookX: 0.5, lookY: 0.8, browIn: 1, browUp: 0.6, wide: 0.6, jaw: 0.3 } } }],
    [13.30, { fd: 1, yaw: 0.26, lean: 0.06, x: -36, legL: { f: [-70, 0] }, legR: { f: [46, 0] }, armR: { w: [150, -470], hand: 'grip', bend: -1, front: true }, armL: { w: [70, -580], hand: 'grip', bend: 1, front: true }, head: { ex: { yaw: 0.34, pitch: 0.4, lookX: 0.5, lookY: 0.85, browIn: 1, frown: 0.8, press: 0.6, jaw: 0.1 } } }],
    [13.45, { fd: 1, yaw: 0.26, lean: 0.12, x: -30, legL: { f: [-70, 0] }, legR: { f: [56, 0] }, armR: { w: [200, -420], hand: 'grip', bend: -1, front: true }, armL: { w: [110, -540], hand: 'grip', bend: 1, front: true }, head: { ex: { yaw: 0.34, pitch: 0.42, lookX: 0.5, lookY: 0.9, browIn: 1, frown: 0.9, press: 0.2, jaw: 0.35 } } }],
    [13.86, { fd: 1, yaw: 0.26, lean: 0.0, x: -44, legL: { f: [-76, 0] }, legR: { f: [40, 0] }, armR: { w: [120, -500], hand: 'grip', bend: -1, front: true }, armL: { w: [40, -620], hand: 'grip', bend: 1, front: true }, head: { ex: { yaw: 0.36, pitch: 0.36, lookX: 0.6, lookY: 0.8, browIn: 1, frown: 0.7, press: 0.5, jaw: 0.1 } } }],
], t);
// a long pole held in two hands, its foot toward the ground in front of him (props hook, figure units)
FR.pole = function (c, K, arms, Lw) {
    const gR = C5.grip(arms.R, K.D.hand), gL = C5.grip(arms.L, K.D.hand), d = P4.nrm(P4.sub(gR, gL));
    const top = P4.sub(gL, P4.mul(d, 260)), bot = P4.add(gR, P4.mul(d, 420));
    W4.staff(c, top, bot, Lw, 2.2, { c: '#7a5a36' });
};

// ---------------------------------------------------------------- F1 shot
FR.shotF1 = function (ctx, t, lt, dur) {
    const LT = FR.LQ, Lw = LT.Lw, Q = FR.Q;
    // camera: a slow pull back as the wave comes up toward us (the frogs push the camera out)
    const z = 1.055 - 0.055 * smooth(clamp(lt / dur)), cx = 540, cy = 1060;
    ctx.save(); ctx.translate(cx, cy); ctx.scale(z, z); ctx.translate(-cx, -cy);
    ctx.drawImage(FR.quayBG(), 0, 0);
    FR.river(ctx, t);
    // egrets flushed off the water, flapping away to the left
    for (let i = 0; i < 3; i++) { const u = lt + i * 0.22, bx = 640 + i * 70 - u * 210, by = 820 - i * 30 - u * 170 - u * u * 40; ctx.save(); ctx.globalAlpha = clamp(u * 3); W4.vulture(ctx, bx, by, 0.2 + i * 0.03, t * 1.6 + i, 30 + i, '#f2ede2'); ctx.restore(); }
    // the street frogs, depth sorted, people slotted in by their feet
    const vis = [];
    for (const f of FR.F1.street) {
        const p = FR.at(f, t);
        if (p.before || p.y > H + 60 || p.x < -80 || p.x > W + 80) continue;
        const h0 = f.hops[0], u = t < h0.ta + h0.hd ? (t - h0.ta) / h0.hd : 1;
        if (f.lip && p.hop === 0 && u < 0.5) p.clip = Q.lip + 2;           // rising from behind the lip
        if (f.wall && p.hop === 0) p.clip = Q.top - 4;                     // rising from behind the river wall
        if (f.wall && p.hop === 0 && u < 0.25) continue;
        vis.push([p, f]);
    }
    vis.sort((a, b) => a[0].gy - b[0].gy);
    const people = [
        { y: 1094, fn: c => FR.drawOld(c, t) }, { y: 1150, fn: c => FR.drawKid(c, t) },
        { y: 1566, fn: c => FR.drawWom(c, t) }, { y: 1806, fn: c => FR.drawMan(c, t) }];
    let pi = 0;
    const frog = (p, f) => {
        const blur = p.gy > 1720 ? clamp((p.gy - 1720) / 200) * 2.2 : 0;
        if (p.clip) { ctx.save(); ctx.beginPath(); ctx.rect(-100, -100, W + 200, p.clip + 100); ctx.clip(); }
        FR.draw(ctx, p.x, p.y, p.s, p.view, f.vi, p.ph, { dir: p.dir, rot: p.air ? 0 : f.rot, lift: p.gy - p.y, shadowA: 0.6, blur, shadow: !p.clip || p.gy > p.clip });
        if (p.clip) ctx.restore();
    };
    for (const [p, f] of vis) { while (pi < people.length && people[pi].y < p.gy) people[pi++].fn(ctx); frog(p, f); }
    while (pi < people.length) people[pi++].fn(ctx);
    // the hero frog: leaps in from the right and lands by the woman's feet on the clap, pumps its throat, then
    // hops at the lens as the shot ends
    FR.heroQ1(ctx, t);
    ctx.restore();
    // a frog crossing right in front of the lens, out of focus
    { const t0 = 13.06, d = 0.6; if (t > t0 && t < t0 + d) { const A = FROG.hopArc(t, t0, d, 1210, 2010, 860, 2030, 340); FR.hero(ctx, A.x, A.y, 1.9, 'side', 7, A.ph, t, { dir: -1, blur: 7, bright: 0.62, cast: false, shadowA: 0, L: LT.L, rim: 'rgba(255,230,190,0.5)' }); } }
};
FR.heroQ1 = function (ctx, t) {
    const LT = FR.LQ, t1 = 12.973, d1 = 0.56, t0 = t1 - 0.7 * d1, a = [1150, 1510], b = [696, 1694], c = [574, 1902];
    if (t < t0) return;
    const t2 = 13.657 - 0.16 * 0.52, d2 = 0.52;
    let x, y, ph, gy, s, dir = -1;
    if (t < t2) {
        const A = FROG.hopArc(t, t0, d1, a[0], a[1], b[0], b[1], 300);
        if (t < t1) { x = A.x; y = A.y; ph = A.ph; gy = lerp(a[1], b[1], A.fu); }
        else { x = b[0]; y = b[1]; gy = b[1]; ph = Math.min(0.99, 0.7 + (t - t1) * 1.1); }
        s = lerp(0.95, 0.72, smooth(clamp((t - t0) / (t1 - t0))));
    } else { const A = FROG.hopArc(t, t2, d2, b[0], b[1], c[0], c[1], 220); x = A.x; y = A.y; ph = A.ph; gy = lerp(b[1], c[1], A.fu); s = lerp(0.72, 0.9, A.fu); }
    const blur = Math.max(0, (gy - 1760) / 140) * 2;
    FR.hero(ctx, x, y, s, 'side', 2, ph, t, { dir, lift: gy - y, L: LT.L, rim: 'rgba(255,236,200,0.95)', castX: 40, blur, throat: 0.5 + 0.5 * Math.sin(t * 13), blink: Math.abs(t - 13.36) < 0.05 ? 1 : 0, look: [-0.4, -0.3] });
};
// the people (each with a ground shadow thrown right, away from the sun)
FR.drawMan = function (ctx, t) {
    const LT = FR.LQ, x = 196, y = 1806, s = FR.qS(y) * 0.98;
    const [Lc, lx] = QT.layer('FR_man', ctx);
    QT.humanLive(lx, x, y, s, FR.CQ.man, FR.manPose, LT, t, { live: { seed: 2.3 } });
    QT.shadow(ctx, Lc, y + 6, { a: 0.34, k: 0.16, skew: 0.9, blur: 7 });
    ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.drawImage(Lc, 0, 0); ctx.restore();
};
FR.drawWom = function (ctx, t) {
    const LT = FR.LQ, x = 846, y = 1566, s = FR.qS(y) * 0.95;
    const e = Math.max(0, t - 12.973), wob = 0.09 * Math.sin(e * 15) * Math.exp(-e * 3.2) * (e > 0 ? 1 : 0) + 0.035 * Math.sin(Math.max(0, t - 13.433) * 12) * Math.exp(-Math.max(0, t - 13.433) * 4);
    const [Lc, lx] = QT.layer('FR_wom', ctx);
    QT.humanLive(lx, x, y, s, FR.CQ.wom, FR.womPose, LT, t, { live: { seed: 4.1 }, props: (c, K, arms, st) => { if (st !== 'back') return; const p = FR.JAR(K); c.save(); c.translate(p[0], p[1]); c.rotate(wob); W4.jar(c, 0, 0, 0.92, LT.Lw, { c: '#b8683c', band: '#2a5a7a', shadow: false }); c.restore(); } });
    QT.shadow(ctx, Lc, y + 4, { a: 0.32, k: 0.16, skew: 0.9, blur: 6 });
    ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.drawImage(Lc, 0, 0); ctx.restore();
};
FR.drawKid = function (ctx, t) {
    const LT = FR.LQ, x = 776, y = 1150, s = FR.qS(y);
    P4.contact(ctx, x + 10, y + 2, 70 * s, 12 * s, 0.45);
    QT.humanLive(ctx, x, y, s, FR.CQ.kid, FR.kidPose, LT, t, { live: { seed: 6.7 } });
};
FR.drawOld = function (ctx, t) {
    const LT = FR.LQ, x = 296, y = 1094, s = FR.qS(y);
    P4.contact(ctx, x + 14, y + 2, 90 * s, 14 * s, 0.45);
    QT.humanLive(ctx, x, y, s, FR.CQ.old, FR.oldPose, LT, t, { live: { seed: 8.9 }, props: (c, K, arms, st) => { if (st === 'back') FR.pole(c, K, arms, LT.Lw); } });
};
F5.shot(FR.T.a, FR.T.f2, FR.shotF1, { grade: 'rgba(90,80,50,0.12)', vig: 0.4, grain: 0.06 });
