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
        // the pale belly toned down toward the frog's own colour (the V4 front view read as a toy)
        x.save(); x.globalCompositeOperation = 'source-atop';
        const bx = view === 'side' ? size * 0.85 : size * 0.8, by = size * 0.98;
        x.fillStyle = rg(x, bx, by, 0, size * 0.32, [[0, col(V.leg, 0.42)], [0.7, col(V.leg, 0.22)], [1, col(V.leg, 0)]]); x.fillRect(0, 0, size * 1.6, size * 1.3);
        x.restore();
    });
};
// one cached frog: (x, y) = the point under the vent (side) or between the feet (front); s = scale of a 130-unit frog.
// o: dir, rot (climbing), lift (screen px above its ground point, for the shadow), blur (px), alpha, shadowA, ls
// the hop seen by an animator: the legs drive out (a short stretch), the frog tucks and pitches over in the air, the
// forelegs reach for the ground, then the landing squash and settle. Returns [sprite phase, extra pitch (rad)].
FR.air = function (ph) {
    ph = ((ph % 1) + 1) % 1;
    if (ph < 0.16 || ph >= 0.68) return [ph, 0];
    const a = (ph - 0.16) / 0.52;
    if (a < 0.24) return [lerp(0.16, 0.3, a / 0.24), -0.3 * smooth(a / 0.24)];
    if (a < 0.8) return [0.77, lerp(-0.42, 0.22, smooth((a - 0.24) / 0.56))];
    return [lerp(0.64, 0.68, (a - 0.8) / 0.2), 0.2 * (1 - (a - 0.8) / 0.2)];
};
FR.draw = function (ctx, x, y, s, view, vi, ph0, o = {}) {
    const [ph, pr] = o.raw ? [ph0, 0] : FR.air(ph0);
    const size = FR.SZ, fi = Math.floor((((ph % 1) + 1) % 1) * FR.NF) % FR.NF, spr = FR.spr(view, vi, fi, o.ls || 'L');
    const P = FROG.pose(ph), k = s * 130 / size, dir = o.dir || 1, sx = o.sx || 1;
    if (o.shadow !== false) {
        const gy = y + (o.lift || 0), up = clamp((o.lift || 0) / (90 * s + 1));
        P4.contact(ctx, x + (view === 'side' ? 6 * s * dir : 0), gy + 1, (view === 'side' ? 62 : 68) * s * (1 - 0.35 * up) * (1 - P.lift / 50), 11 * s * (1 - 0.3 * up), (o.shadowA ?? 0.55) * (1 - 0.6 * up));
    }
    ctx.save(); ctx.translate(x, y); const rr = (o.rot || 0) + (view === 'side' ? pr * dir * sx : 0); if (rr) ctx.rotate(rr); ctx.scale(k * dir * sx, k);
    if (o.alpha != null) ctx.globalAlpha = o.alpha;
    if (o.blur) ctx.filter = `blur(${o.blur / Math.max(0.2, k)}px)`;
    ctx.drawImage(spr, -(view === 'side' ? size * 0.62 : size * 0.8), -size * 1.05);
    ctx.restore();
};
// a hero frog painted live (no cache): the shot's exact light, a cast shadow along the light, optional defocus
FR.hero = function (ctx, x, y, s, view, vi, ph, t, o = {}) {
    const V = FR.V[vi % FR.NV], dir = o.dir || 1, lift = o.lift || 0;
    // contact + a soft cast shadow thrown away from the key light, flattened onto the ground. V5 perf: the cast shadow
    // is a gradient ellipse and a blurred / brightened frog is filtered in a small scratch canvas (a ctx.filter on the
    // full frame cost ~0.5 s per frog)
    const up = clamp(lift / (100 * s + 1));
    P4.contact(ctx, x + 8 * s * dir, y + lift + 2, 74 * s * (1 - 0.3 * up), 13 * s, (o.shadowA ?? 0.6) * (1 - 0.6 * up), o.shC || '#2a1a0c');
    if (o.cast !== false) P4.contact(ctx, x + (o.castX ?? 46) * s, y + lift + 4 * s, 92 * s, 13 * s, 0.3 * (1 - up), o.shC || '#3a2414');
    const oo = { seed: o.seed || vi * 13 + 5, shadow: false, L: o.L, rim: o.rim, dir, blink: o.blink, throat: o.throat, look: o.look };
    const body = c => { c.translate(x, y); if (o.rot) c.rotate(o.rot); if (view === 'side') FROG.side(c, 0, 0, s, V, ph, t, oo); else FROG.front(c, 0, 0, s, V, ph, t, oo); };
    if (!(o.blur || o.bright)) { ctx.save(); body(ctx); ctx.restore(); return; }
    const m = ctx.getTransform(), ds = Math.hypot(m.a, m.b), R = 230 * s * ds, bp = Math.ceil((o.blur || 0) * 2.2 + 4);
    const X = m.a * x + m.c * y + m.e, Y = m.b * x + m.d * y + m.f;
    const x0 = Math.floor(X - R - bp), y0 = Math.floor(Y - R - bp), w = Math.ceil(2 * (R + bp)), h = w;
    if (x0 > W || y0 > H || x0 + w < 0 || y0 + h < 0) return;
    const k = P4.bk(w, h), c1 = pooled('FR_hb1' + k, w, h), x1 = c1.getContext('2d'), c2 = pooled('FR_hb2' + k, w, h), x2 = c2.getContext('2d');
    x1.setTransform(1, 0, 0, 1, 0, 0); x1.clearRect(0, 0, w, h); x1.setTransform(m.a, m.b, m.c, m.d, m.e - x0, m.f - y0); x1.save(); body(x1); x1.restore();
    x2.setTransform(1, 0, 0, 1, 0, 0); x2.clearRect(0, 0, w, h); x2.filter = (o.blur ? `blur(${o.blur}px) ` : '') + (o.bright ? `brightness(${o.bright})` : ''); x2.drawImage(c1, 0, 0, w, h, 0, 0, w, h); x2.filter = 'none';
    ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.drawImage(c2, 0, 0, w, h, x0, y0, w, h); ctx.restore();
};
// V5 perf: a person drawn at resolution q (< 1) in a scratch canvas and scaled up (a full-res figure costs 0.4-0.7 s)
FR.human = function (ctx, x, y, s, P, poseFn, LT, t, o = {}, q = 0.85, box = [-640, -1560, 640, 120]) {
    if (q >= 0.99) return QT.humanLive(ctx, x, y, s, P, poseFn, LT, t, o);
    const m = ctx.getTransform();
    const cs = [[box[0], box[1]], [box[2], box[1]], [box[0], box[3]], [box[2], box[3]]].map(([u, v]) => { const X = x + u * s, Y = y + v * s; return [m.a * X + m.c * Y + m.e, m.b * X + m.d * Y + m.f]; });
    const x0 = Math.max(-100, Math.floor(Math.min(...cs.map(p => p[0])))), y0 = Math.max(-100, Math.floor(Math.min(...cs.map(p => p[1]))));
    const x1 = Math.min(W + 100, Math.ceil(Math.max(...cs.map(p => p[0])))), y1 = Math.min(H + 100, Math.ceil(Math.max(...cs.map(p => p[1]))));
    const w = Math.ceil((x1 - x0) * q), h = Math.ceil((y1 - y0) * q); if (w < 2 || h < 2) return;
    const c = pooled('FR_hum' + P4.bk(w, h), w, h), cx = c.getContext('2d');
    cx.setTransform(1, 0, 0, 1, 0, 0); cx.globalAlpha = 1; cx.globalCompositeOperation = 'source-over'; cx.filter = 'none'; cx.clearRect(0, 0, w, h);
    cx.setTransform(q * m.a, q * m.b, q * m.c, q * m.d, q * (m.e - x0), q * (m.f - y0));
    QT.humanLive(cx, x, y, s, P, poseFn, LT, t, o);
    ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.imageSmoothingEnabled = true; ctx.imageSmoothingQuality = 'high'; ctx.drawImage(c, 0, 0, w, h, x0, y0, x1 - x0, y1 - y0); ctx.restore();
};
// V5 perf: QT.shadow (a full-frame ctx.filter blur) done at half resolution in scratch canvases: same look, ~5x cheaper
FR.shadow = function (ctx, layer, gy, o = {}) {
    const w = W / 2, h = H / 2, a = pooled('FR_sh1', w, h), ax = a.getContext('2d'), b = pooled('FR_sh2', w, h), bx = b.getContext('2d');
    ax.setTransform(1, 0, 0, 1, 0, 0); ax.globalCompositeOperation = 'source-over'; ax.clearRect(0, 0, w, h); ax.drawImage(layer, 0, 0, W, H, 0, 0, w, h);
    ax.globalCompositeOperation = 'source-in'; ax.fillStyle = o.c || 'rgb(70,44,52)'; ax.fillRect(0, 0, w, h); ax.globalCompositeOperation = 'source-over';
    bx.setTransform(1, 0, 0, 1, 0, 0); bx.clearRect(0, 0, w, h); bx.filter = `blur(${(o.blur ?? 5) / 2}px)`; bx.drawImage(a, 0, 0); bx.filter = 'none';
    const k = o.k ?? 0.22, sk = o.skew ?? 0.9;
    ctx.save(); ctx.setTransform(1, 0, -sk, -k, sk * gy, gy + k * gy); ctx.globalCompositeOperation = 'multiply'; ctx.globalAlpha = o.a ?? 0.5;
    ctx.drawImage(b, 0, 0, w, h, 0, 0, W, H); ctx.restore();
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
    return { pts, hops, vi: o.vi ?? Math.floor(r() * FR.NV), k: (o.k ?? 1) * (0.78 + r() * 0.44), dir0: r() < 0.5 ? -1 : 1, rot: (r() - 0.5) * 0.12, ph0: r() * 0.06, scale: o.scale, seed, front: r() < (o.front ?? 0.28), sq: 0.55 + r() * 0.3 };
};
// how a frog moving by (dx, dy) on screen is seen: toward us = the front view (for some frogs) or a side view squashed
// into a 3/4; across = a side view facing its way
FR.view = function (f, dx, dy) {
    const L = Math.hypot(dx, dy) || 1, dir = Math.abs(dx) > 1 ? Math.sign(dx) : f.dir0;
    if (dy > 0 && Math.abs(dx) < dy * 0.5 && f.front) return { view: 'front', dir: 1, sx: 1 };
    return { view: 'side', dir, sx: dy > 0 ? clamp(f.sq + 0.6 * Math.abs(dx) / L, 0.5, 1) : 1 };
};
FR.at = function (f, t) {
    const H = f.hops, P = f.pts;
    const mv = (i, extra) => { const a = P[i], b = P[i + 1], v = FR.view(f, b[0] - a[0], b[1] - a[1]); return Object.assign(v, extra); };
    if (!H.length || t < H[0].ta) return mv(0, { x: P[0][0], y: P[0][1], gy: P[0][1], ph: 0.9 + f.ph0, s: f.scale(P[0][1]) * f.k, air: false, before: true, hop: -1 });
    for (let i = 0; i < H.length; i++) {
        const h = H[i], a = P[i], b = P[i + 1];
        if (t < h.ta + h.hd) {
            const A = FROG.hopArc(t, h.ta, h.hd, a[0], a[1], b[0], b[1], h.h), gy = lerp(a[1], b[1], A.fu);
            return mv(i, { x: A.x, y: A.y, gy, ph: A.ph, s: f.scale(gy) * f.k, air: A.ph > 0.16 && A.ph < 0.68, hop: i, u: (t - h.ta) / h.hd });
        }
        if (i + 1 < H.length && t < H[i + 1].ta) return mv(i, { x: b[0], y: b[1], gy: b[1], ph: 0.98, s: f.scale(b[1]) * f.k, air: false, hop: i + 0.5 });
    }
    const n = H.length, b = P[n];
    return mv(n - 1, { x: b[0], y: b[1], gy: b[1], ph: 0.98, s: f.scale(b[1]) * f.k, air: false, done: true, hop: n });
};
// draw a list of journeys, depth sorted; o.clip(x,y) hides a frog; o.haze(gy) -> 0..1 tints far frogs (into a layer)
FR.crowd = function (ctx, t, list, o = {}) {
    const vis = [];
    for (const f of list) { const p = FR.at(f, t); if (o.hideBefore && p.before) continue; if (p.y > H + 80 || p.x < -120 || p.x > W + 120) continue; if (o.skip && o.skip(p, f)) continue; vis.push([p, f]); }
    vis.sort((a, b) => a[0].gy - b[0].gy);
    for (const [p, f] of vis) FR.draw(ctx, p.x, p.y, p.s, p.view, f.vi, p.ph, { dir: p.dir, sx: p.sx, rot: p.air ? 0 : f.rot, lift: p.gy - p.y, ls: o.ls, shadowA: o.shadowA, alpha: o.alpha, blur: o.blur ? o.blur(p) : 0 });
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
FR.wF = y => Math.max(0.03, (y - 600) * 0.00048);                    // a frog's scale on the water
FR.qG = p => { const Z = FR.Q.fh / Math.max(1, p[1] - 600); return [(p[0] - 540) * Z / FR.Q.f, Z]; };
FR.qP = (X, Z) => [540 + X * FR.Q.f / Z, 600 + FR.Q.fh / Z];
FR.wG = p => { const Z = 5154 / Math.max(1, p[1] - 600); return [(p[0] - 540) * Z / FR.Q.f, Z]; };
FR.wP = (X, Z) => [540 + X * FR.Q.f / Z, 600 + 5154 / Z];
// the street: hops of 0.28-0.5 m toward the camera, arcs about 0.15 m high
FR.qNext = (p, i, r, len, a) => { const [X, Z] = FR.qG(p), L = 0.26 + r() * 0.24; return FR.qP(X + Math.cos(a) * L, Math.max(0.9, Z - Math.sin(a) * L)); };
FR.qHgt = (p, q, r) => 0.075 * (Math.max(p[1], q[1]) - 600) * (0.75 + r() * 0.5);
FR.wNext = (p, i, r, len, a) => { const [X, Z] = FR.wG(p), L = 0.7 + r() * 0.9; return FR.wP(X + Math.cos(a) * L * 0.6, Math.max(7.2, Z - Math.sin(a) * L)); };
FR.wHgt = (p, q, r) => 0.2 * (Math.max(p[1], q[1]) - 600) * (0.7 + r() * 0.6);

// a Nile felucca: a dark plank hull, a mast, a long slanted yard and a great triangular sail (lit from the left)
FR.felucca = function (x, bx, by, s, fl, Lw, refl) {
    x.save(); x.translate(bx, by); x.scale(s * fl, refl ? -s * 0.8 : s);
    if (refl) { x.globalAlpha = 0.28; x.filter = 'blur(1.5px)'; }
    const sail = P4.path([[-6, -12], [120, -300], [138, -296], [104, -40], [60, -22]], true, 0.25);
    x.fillStyle = lg(x, -10, -300, 140, 0, [[0, '#fff6e4'], [0.55, '#efe2c8'], [1, '#c8b8a0']]); x.fill(sail);
    x.strokeStyle = 'rgba(120,100,80,0.45)'; x.lineWidth = 2.2; x.stroke(sail);
    x.strokeStyle = 'rgba(150,130,110,0.4)'; x.lineWidth = 1.6; for (let i = 1; i < 5; i++) { x.beginPath(); x.moveTo(lerp(-6, 120, i / 5), lerp(-12, -300, i / 5)); x.lineTo(lerp(60, 104, i / 5) + 10, lerp(-22, -40, i / 5) - 6); x.stroke(); }
    x.strokeStyle = '#4a3424'; x.lineWidth = 4; x.beginPath(); x.moveTo(-20, 8); x.lineTo(138, -300); x.stroke();
    x.lineWidth = 5; x.beginPath(); x.moveTo(40, -4); x.lineTo(46, -200); x.stroke();
    x.fillStyle = '#5a3e2a'; x.beginPath(); x.moveTo(-110, -10); x.quadraticCurveTo(-30, 18, 120, 2); x.lineTo(150, -16); x.quadraticCurveTo(20, 6, -120, -18); x.closePath(); x.fill();
    x.fillStyle = 'rgba(255,230,190,0.5)'; x.fillRect(-100, -14, 200, 2.5);
    x.restore();
};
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
        // two feluccas out on the river, their lateen sails catching the low sun, mirrored in the water
        for (const [bx, by, bs, fl] of [[250, 688, 0.42, 1], [640, 664, 0.3, -1]]) { FR.felucca(x, bx, by, bs, fl, Lw, true); FR.felucca(x, bx, by, bs, fl, Lw, false); }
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
    for (let i = 0; i < 60; i++) {
        const r = rngFrom(500 + i * 7.3), u = Math.pow(r(), 0.6), y = lerp(760, 996, u);
        let x = -10 + r() * 1100; if (y > 918 && (x < Q.op[0] + 10 || x > Q.op[1] - 10)) x = lerp(Q.op[0] + 14, Q.op[1] - 14, r());
        const f = FR.journey(700 + i, [x, y], { t0: lerp(T.a - 1.4, T.f2 - 0.2, (i + r() * 0.8) / 60), n: 4, ang: Math.PI / 2 + (540 - x) / 900 * 0.6, wob: 0.5, next: FR.wNext, hgt: FR.wHgt, hd: 0.5, gap: 0.12, pause: 0.1, scale: FR.wF, k: 1.1 });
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
    // under the wall and at the foot of the landing the water churns with frogs climbing out
    for (let i = 0; i < 40; i++) { const r = rngFrom(380 + i * 1.3), p = 0.45 + r() * 0.5, ph = r() * p, inOp = i % 3 === 0;
        const x = inOp ? lerp(Q.op[0] + 10, Q.op[1] - 10, r()) : r() * W, y = inOp ? lerp(930, 1000, r()) : lerp(880, 922, r()), e = ((t + ph) % p) / p * 0.8;
        FR.splash(ctx, x, y, 0.1 + (y - 860) * 0.0022, e, 90 + i * 5 + Math.floor((t + ph) / p)); }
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
            if (p.air) FR.draw(lx, p.x, p.y, s, 'side', f.vi, p.ph, { dir: p.dir, sx: p.sx, shadow: false });
            else { let e = t - f.te; for (const h of H0) if (t >= h.ta + 0.7 * h.hd) e = t - (h.ta + 0.7 * h.hd); FR.eyesUp(lx, p.x, p.gy, s * 1.4, e, V); }
        }
    }, '#c8c4aa', 0.1);
    ctx.restore();
};

// ---------------------------------------------------------------- F1 people
FR.CQ = {
    man: C5.citizen(207, { female: false, child: false, elder: false, over: { hair: 'crop', kohl: 0.1, stubble: 0.35 } }),
    wom: C5.citizen(318, { female: true, child: false, elder: false, over: { hair: 'bob', bobLen: 1.15, sash: '#a8322a', border: '#1f6a8a', collar: true, collarRows: 3, collarCols: [EG_TURQ, EG_GOLD, EG_CARN] } }),
    kid: C5.citizen(415, { female: false, child: true }),
    old: C5.citizen(522, { female: false, child: false, elder: true, over: { hair: 'shaved', grey: 0.7, stubble: 0.5, kohl: 0 } }),
};
FR.hang = sd => ({ w: [sd * 74, -344], hand: 'relax', bend: sd < 0 ? 1 : -1 });
// the man on the left: watching the river, sees the wave coming at him, recoils on the clap (12.985), snatches his
// right foot up as a frog hops under it (13.433), puts it down behind him and stares at them in disgust
FR.manPose = (() => {
    // V5: no akimbo. He stands loose, looking down at the frogs, flinches on the clap (12.985) with his near foot
    // snatched up and arms flared for balance, sets it down behind, steps away with the other foot, snatches the
    // foot up again as a second frog lands under it (13.433), then settles further left, arms half raised
    const m0 = { yaw: 0.3, lean: 0.08, x: 6, hipY: -440, legL: { f: [-60, 0] }, legR: { f: [56, 0] }, armL: FR.hang(-1), armR: { w: [80, -352], hand: 'relax', bend: -1 },
        head: { ex: { yaw: 0.3, pitch: 0.1, lookX: 0.5, lookY: 0.4, browUp: 0.35, browIn: 0.2, jaw: 0.06 } } };
    const m1 = Object.assign({}, m0, { lean: 0.03, x: 10, hipY: -444, armL: { w: [-110, -430], hand: 'open', bend: 1 }, armR: { w: [116, -440], hand: 'open', bend: -1 },
        head: { ex: { yaw: 0.28, pitch: 0.26, lookX: 0.4, lookY: 0.7, browUp: 0.8, browIn: 0.5, wide: 0.5, jaw: 0.22 } } });
    const m2 = Object.assign({}, m1, { yaw: 0.22, lean: -0.16, x: -10, hipY: -440, shrug: 0.7, legL: { f: [-64, 0] }, legR: { f: [34, -84], bend: -1 },
        armL: { w: [-160, -640], hand: 'open', bend: -1, ha: 0.3 }, armR: { w: [180, -660], hand: 'open', bend: 1, ha: -0.2 },
        head: { dy: 5, ex: { yaw: 0.18, pitch: 0.24, lookX: 0.35, lookY: 0.8, browUp: 1, browIn: 0.75, wide: 1, jaw: 0.55, breath: 1 } } });
    const m2b = Object.assign({}, m2, { x: -30, lean: -0.12, hipY: -440, legR: { f: [4, 0] }, armR: { w: [170, -620], hand: 'open', bend: 1, ha: -0.1 } });
    const m3 = Object.assign({}, m2b, { x: -44, lean: -0.08, hipY: -436, shrug: 0.5, legL: { f: [-104, -40], bend: 1 }, legR: { f: [4, 0] },
        armL: { w: [-200, -560], hand: 'open', bend: -1 }, armR: { w: [150, -620], hand: 'open', bend: 1 },
        head: { dy: 3, ex: { yaw: 0.22, pitch: 0.3, lookX: 0.3, lookY: 0.75, browUp: 0.85, browIn: 0.85, wide: 0.8, jaw: 0.32, breath: 1 } } });
    const m3b = Object.assign({}, m3, { x: -58, legL: { f: [-128, 0] }, hipY: -442 });
    const m4 = Object.assign({}, m3b, { lean: -0.15, x: -70, hipY: -438, shrug: 0.75, legR: { f: [-12, -96], bend: -1 }, armL: { w: [-236, -630], hand: 'spread', bend: -1 }, armR: { w: [176, -650], hand: 'spread', bend: 1 },
        head: { dy: 4, ex: { yaw: 0.2, pitch: 0.36, lookX: 0.2, lookY: 0.95, browIn: 1, browUp: 0.8, wide: 0.9, jaw: 0.42, breath: 1 } } });
    const m5 = Object.assign({}, m4, { x: -70, lean: -0.1, hipY: -440, legR: { f: [-30, -54], bend: -1 } });
    const m6 = Object.assign({}, m4, { x: -76, lean: -0.06, hipY: -442, shrug: 0.3, legL: { f: [-128, 0] }, legR: { f: [-40, 0] }, armL: { w: K => P4.add(K.face.mouth, [-4, 66]), hand: 'cover', bend: 1, front: true }, armR: { w: [96, -352], hand: 'relax', bend: -1 },
        head: { dy: 2, ex: { yaw: 0.26, pitch: 0.34, lookX: 0.25, lookY: 0.8, browIn: 1, browUp: 0.4, frown: 0.7, press: 0.3, squint: 0.35, jaw: 0.28, asym: 0.5, lift: 0.5 } } });
    return t => HU.seq([[12.30, m0], [12.66, m0], [12.86, m1], [12.985, m2], [13.12, m2], [13.20, m2b], [13.30, m3], [13.40, m3b], [13.45, m4], [13.62, m5], [13.74, m6], [13.9, m6]], t);
})();
// the woman with the water jar: walking up from the river, stops short, startles on the clap (a hand to her chest, the
// jar wobbles), grabs her dress at the thigh and lifts her front foot away from the frog at her feet
FR.JAR = K => { const e = K.face.eye, d = K.face.chin[1] - e[1]; return [e[0] - (K.face.mouth[0] - e[0]) * 0.55, e[1] - d * 1.12]; };
FR.womPose = (() => {
    const jarH = K => P4.add(FR.JAR(K), [34, -48]);
    const jar = (hand) => ({ w: jarH, hand, bend: -1, front: true });
    const w0 = { yaw: -0.28, lean: 0.04, hipY: -440, legL: { f: [-60, 0] }, legR: { f: [46, 0] }, armR: jar('cup'), armL: FR.hang(-1),
        head: { ex: { yaw: -0.24, pitch: 0.06, lookX: -0.3, lookY: 0.2, smile: 0.15 } } };
    const w1 = Object.assign({}, w0, { lean: 0.0, legL: { f: [-50, 0] }, armL: { w: [-70, -456], hand: 'open', bend: 1 },
        head: { ex: { yaw: -0.3, pitch: 0.28, lookX: -0.35, lookY: 0.6, browUp: 0.7, browIn: 0.4, wide: 0.5, jaw: 0.2 } } });
    const w2 = Object.assign({}, w1, { lean: -0.1, x: 20, hipY: -432, shrug: 0.6, legL: { f: [-44, -12] }, legR: { f: [58, 0] }, armR: jar('grip'),
        armL: { w: K => K.at(-16, 150), hand: 'cup', bend: 1, front: true, ha: -0.3 },
        head: { dy: 3, ex: { yaw: -0.22, pitch: 0.26, lookX: -0.4, lookY: 0.7, browUp: 1, browIn: 0.85, wide: 1, jaw: 0.5, breath: 1 } } });
    const w3 = Object.assign({}, w2, { x: 34, shrug: 0.45, legL: { f: [-36, -34] }, armL: { w: [-40, -372], hand: 'grip', bend: 1, front: true },
        head: { dy: 2, ex: { yaw: -0.3, pitch: 0.32, lookX: -0.4, lookY: 0.8, browUp: 0.9, browIn: 0.9, wide: 0.8, jaw: 0.36, breath: 1 } } });
    const w4 = Object.assign({}, w3, { lean: -0.12, x: 44, hipY: -444, shrug: 0.4, legL: { f: [-22, -78], bend: 1 }, armL: { w: [-36, -398], hand: 'grip', bend: 1, front: true },
        head: { dy: 2, ex: { yaw: -0.28, pitch: 0.38, lookX: -0.3, lookY: 0.85, browUp: 0.6, browIn: 1, frown: 0.5, squint: 0.35, press: 0.3, jaw: 0.2 } } });
    const w5 = Object.assign({}, w4, { legL: { f: [-18, -62], bend: 1 }, head: { dy: 2, ex: { yaw: -0.38, pitch: 0.36, lookX: -0.5, lookY: 0.8, browUp: 0.7, browIn: 1, frown: 0.6, squint: 0.3, jaw: 0.3 } } });
    return t => HU.seq([[12.30, w0], [12.56, w0], [12.76, w1], [12.973, w2], [13.25, w3], [13.433, w4], [13.86, w5]], t);
})();
// the boy left of the landing: points at the frogs coming over the lip, delighted; hops back when they reach him, then
// bends over, hands on his knees, to look at one (a child's curiosity against the adults' disgust)
FR.kidPose = (() => {
    const k0 = { yaw: 0.3, lean: 0.08, legL: { f: [-40, 0] }, legR: { f: [44, 0] }, armR: { w: [210, -540], hand: FR.POINT, bend: -1 }, armL: FR.hang(-1),
        head: { ex: { yaw: 0.3, pitch: 0.12, lookX: 0.6, lookY: 0.3, browUp: 0.9, smile: 0.6, jaw: 0.4, wide: 0.5 } } };
    const k1 = Object.assign({}, k0, { armR: { w: [200, -500], hand: FR.POINT, bend: -1 }, armL: { w: [-60, -440], hand: 'open', bend: 1 },
        head: { ex: { yaw: 0.34, pitch: 0.2, lookX: 0.5, lookY: 0.5, browUp: 1, smile: 0.7, jaw: 0.5, wide: 0.6 } } });
    const k2 = Object.assign({}, k1, { lean: -0.1, x: -28, y: -26, legL: { f: [-50, -14] }, legR: { f: [26, -20] }, armR: { w: K => K.at(10, 130), hand: 'fist', bend: -1, front: true }, armL: { w: K => K.at(-30, 130), hand: 'fist', bend: 1, front: true },
        head: { ex: { yaw: 0.3, pitch: 0.28, lookY: 0.7, lookX: 0.3, browUp: 1, smile: 0.5, jaw: 0.65, wide: 0.9 } } });
    const k3 = Object.assign({}, k2, { lean: -0.02, x: -36, y: 0, legL: { f: [-56, 0] }, legR: { f: [34, 0] }, head: { ex: { yaw: 0.3, pitch: 0.34, lookY: 0.8, lookX: 0.4, browUp: 0.9, smile: 0.7, jaw: 0.4 } } });
    const k4 = Object.assign({}, k3, { lean: 0.3, bend: 0.22, hipY: -410, legL: { f: [-58, 0] }, legR: { f: [52, 0] }, armR: { w: [40, -262], hand: 'cup', bend: -1 }, armL: { w: [-62, -262], hand: 'cup', bend: 1 },
        head: { ex: { yaw: 0.3, pitch: 0.42, lookY: 0.9, lookX: 0.4, browUp: 0.7, smile: 0.8, jaw: 0.25 } } });
    return t => HU.seq([[12.30, k0], [12.88, k1], [13.03, k2], [13.20, k3], [13.55, k4], [13.88, k4]], t);
})();
// the old boatman by his skiff right of the landing, a punting pole in his hands: backs off the lip, then jabs the
// pole at the frogs (the lower hand is the left one, the pole points down to his front-left)
FR.oldPose = t => HU.seq([
    [12.30, { yaw: -0.3, lean: 0.02, legL: { f: [-50, 0] }, legR: { f: [50, 0] }, armL: { w: [-70, -500], hand: 'grip', front: true }, armR: { w: [-20, -620], hand: 'grip', front: true }, head: { ex: { yaw: -0.4, pitch: 0.25, lookX: -0.6, lookY: 0.6, browIn: 0.7, browUp: 0.3, frown: 0.4 } } }],
    [12.985, { yaw: -0.26, lean: -0.1, x: 40, legL: { f: [-30, 0] }, legR: { f: [74, 0] }, armL: { w: [-56, -540], hand: 'grip', front: true }, armR: { w: [0, -640], hand: 'grip', front: true }, head: { ex: { yaw: -0.34, pitch: 0.36, lookX: -0.5, lookY: 0.8, browIn: 1, browUp: 0.6, wide: 0.6, jaw: 0.3 } } }],
    [13.30, { yaw: -0.26, lean: 0.06, x: 36, legL: { f: [-46, 0] }, legR: { f: [70, 0] }, armL: { w: [-130, -460], hand: 'grip', front: true }, armR: { w: [-60, -570], hand: 'grip', front: true }, head: { ex: { yaw: -0.34, pitch: 0.4, lookX: -0.5, lookY: 0.85, browIn: 1, frown: 0.8, press: 0.6, jaw: 0.1 } } }],
    [13.45, { yaw: -0.26, lean: 0.12, x: 30, legL: { f: [-56, 0] }, legR: { f: [70, 0] }, armL: { w: [-170, -420], hand: 'grip', front: true }, armR: { w: [-100, -530], hand: 'grip', front: true }, head: { ex: { yaw: -0.34, pitch: 0.42, lookX: -0.5, lookY: 0.9, browIn: 1, frown: 0.9, press: 0.2, jaw: 0.35 } } }],
    [13.86, { yaw: -0.26, lean: 0.0, x: 44, legL: { f: [-40, 0] }, legR: { f: [76, 0] }, armL: { w: [-110, -490], hand: 'grip', front: true }, armR: { w: [-40, -610], hand: 'grip', front: true }, head: { ex: { yaw: -0.36, pitch: 0.36, lookX: -0.6, lookY: 0.8, browIn: 1, frown: 0.7, press: 0.5, jaw: 0.1 } } }],
], t);
// a long pole held in two hands, its foot toward the ground in front of him (props hook, figure units)
FR.pole = function (c, K, arms, Lw) {
    const lo = C5.grip(arms.L, K.D.hand), up = C5.grip(arms.R, K.D.hand), d = P4.nrm(P4.sub(lo, up));
    W4.staff(c, P4.sub(up, P4.mul(d, 260)), P4.add(lo, P4.mul(d, 420)), Lw, 2.2, { c: '#7a5a36' });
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
        const u = p.u ?? 1;
        if (f.lip && p.hop === 0 && u < 0.5) p.clip = Q.lip + 2;           // rising from behind the lip
        if (f.wall && p.hop === 0) p.clip = Q.top - 4;                     // rising from behind the river wall
        if (f.wall && p.hop === 0 && u < 0.25) continue;
        vis.push([p, f]);
    }
    vis.sort((a, b) => a[0].gy - b[0].gy);
    const people = [
        { y: 1100, fn: c => FR.drawOld(c, t) }, { y: 1160, fn: c => FR.drawKid(c, t) },
        { y: 1566, fn: c => FR.drawWom(c, t) }, { y: 1806, fn: c => FR.drawMan(c, t) }];
    let pi = 0;
    const frog = (p, f) => {
        const blur = p.gy > 1720 ? clamp((p.gy - 1720) / 200) * 2.2 : 0;
        if (p.clip) { ctx.save(); ctx.beginPath(); ctx.rect(-100, -100, W + 200, p.clip + 100); ctx.clip(); }
        FR.draw(ctx, p.x, p.y, p.s, p.view, f.vi, p.ph, { dir: p.dir, sx: p.sx, rot: p.air ? 0 : f.rot, lift: p.gy - p.y, shadowA: 0.6, blur, shadow: !p.clip || p.gy > p.clip });
        if (p.clip) ctx.restore();
    };
    for (const [p, f] of vis) { while (pi < people.length && people[pi].y < p.gy) people[pi++].fn(ctx); frog(p, f); }
    while (pi < people.length) people[pi++].fn(ctx);
    // the hero frog: leaps in from the right and lands by the woman's feet on the clap, pumps its throat, then
    // hops at the lens as the shot ends
    FR.nearQ1(ctx, t);                 // V5: replaces FR.heroQ1 (kept below, unused)
    ctx.restore();
    // a frog crossing right in front of the lens, out of focus
    { const t0 = 13.10, d = 0.56; if (t > t0 && t < t0 + d) { const A = FROG.hopArc(t, t0, d, 1190, 1930, 790, 1975, 380), [ph, pr] = FR.air(A.ph); FR.hero(ctx, A.x, A.y, 1.6, 'side', 7, ph, t, { dir: -1, rot: -pr, blur: 4.5, bright: 0.85, cast: false, shadowA: 0, L: LT.L, rim: 'rgba(255,230,190,0.6)' }); } }
};
// V5: a frog on a path of hops (hops = [{ t: landing time, b: [x, y], d, h, s }]) from p0 at scale s0: x, y, gy, ph, s,
// lift, dir, e (time since the last landing, for dust)
FR.hopPath = function (t, p0, s0, hops) {
    let a = p0, sa = s0, land = -9;
    for (const H of hops) {
        const t0 = H.t - 0.7 * H.d;
        if (t < t0) { const pre = clamp((t - (t0 - 0.12)) / 0.12); return { x: a[0], y: a[1], gy: a[1], s: sa, ph: pre > 0 ? lerp(0, 0.1, pre) : 0.98, lift: 0, dir: Math.sign(H.b[0] - a[0]) || 1, e: t - land }; }
        if (t < H.t + 0.04) { const A = FROG.hopArc(t, t0, H.d, a[0], a[1], H.b[0], H.b[1], H.h), gy = lerp(a[1], H.b[1], A.fu); return { x: A.x, y: A.y, gy, s: lerp(sa, H.s, A.fu), ph: A.ph, lift: Math.max(0, gy - A.y), dir: Math.sign(H.b[0] - a[0]) || 1, e: -1 }; }
        a = H.b; sa = H.s; land = H.t;
    }
    const last = hops[hops.length - 1];
    return { x: a[0], y: a[1], gy: a[1], s: sa, ph: Math.min(0.99, 0.7 + (t - land) * 1.2), lift: 0, dir: Math.sign(last.b[0] - (hops.length > 1 ? hops[hops.length - 2].b[0] : p0[0])) || 1, e: t - land };
};
// dry dust kicked up by a landing (e = seconds since landing)
FR.dust = function (ctx, x, y, s, e, seed) {
    if (e < 0 || e > 0.6) return;
    const r = rngFrom(seed * 5.7 + 2), k = e / 0.6;
    ctx.save();
    for (let i = 0; i < 7; i++) { const sd = i % 2 ? 1 : -1, v = (60 + r() * 90) * s, px = x + sd * v * easeOut(k, 2) * (0.6 + r() * 0.6), py = y - (6 + r() * 18) * s * easeOut(k, 2), rr = (14 + r() * 18) * s * (0.5 + k);
        const g = ctx.createRadialGradient(px, py, 0, px, py, rr); g.addColorStop(0, `rgba(226,204,160,${0.42 * (1 - k)})`); g.addColorStop(1, 'rgba(226,204,160,0)');
        ctx.fillStyle = g; ctx.fillRect(px - rr, py - rr, rr * 2, rr * 2); }
    ctx.restore();
};
// pebbles and a few dry blades in front of a frog's feet: the ground overlaps it a little
FR.grit = function (ctx, x, y, s, seed) {
    const r = rngFrom(seed * 7.1 + 3);
    ctx.save(); ctx.lineCap = 'round';
    for (let i = 0; i < 6; i++) { const px = x + (r() - 0.5) * 150 * s, py = y + (2 + r() * 10) * s, rr = (3 + r() * 6) * s;
        ctx.fillStyle = r() < 0.5 ? '#b89a72' : '#8f7556'; ctx.beginPath(); ctx.ellipse(px, py, rr * 1.4, rr, r() - 0.5, 0, TAU); ctx.fill();
        ctx.fillStyle = 'rgba(255,240,210,0.45)'; ctx.beginPath(); ctx.ellipse(px - rr * 0.4, py - rr * 0.4, rr * 0.6, rr * 0.35, 0, 0, TAU); ctx.fill(); }
    for (let i = 0; i < 5; i++) { const px = x + (r() - 0.5) * 170 * s, py = y + (6 + r() * 8) * s, hh = (14 + r() * 22) * s, b = (r() - 0.5) * 14 * s;
        ctx.strokeStyle = r() < 0.5 ? '#9c8a52' : '#7e7040'; ctx.lineWidth = (1.6 + r() * 1.4) * s; ctx.beginPath(); ctx.moveTo(px, py); ctx.quadraticCurveTo(px + b * 0.3, py - hh * 0.6, px + b, py - hh); ctx.stroke(); }
    ctx.restore();
};
// the near frogs (in focus, big): one hops in from under the lens and lands at the man's foot on 13.433; one comes
// in from the right edge on the clap and turns to face us
FR.NEARQ1 = [
    { p0: [1010, 1828], s0: 1.95, vi: 3, view: 'side', seed: 21, hops: [{ t: 12.985, b: [704, 1806], d: 0.5, h: 210, s: 1.85 }, { t: 13.433, b: [410, 1816], d: 0.46, h: 190, s: 1.75 }] },
    { p0: [1230, 1722], s0: 1.4, vi: 8, view: 'side', seed: 34, hops: [{ t: 13.209, b: [990, 1730], d: 0.48, h: 160, s: 1.45 }, { t: 13.657, b: [850, 1764], d: 0.4, h: 110, s: 1.55 }] },
];
FR.nearQ1 = function (ctx, t) {
    const LT = FR.LQ;
    for (const F of FR.NEARQ1) {
        const p = FR.hopPath(t, F.p0, F.s0, F.hops);
        if (p.x < -200 || p.x > W + 200) continue;
        FR.dust(ctx, p.x, p.gy, p.s, p.e, F.seed);
        const [ph, pr] = FR.air(p.ph), frontV = F.view === 'side' && p.e > 0.35 && F.seed === 34;
        FR.hero(ctx, p.x, p.y, p.s, frontV ? 'front' : 'side', F.vi, ph, t, { dir: -1, rot: pr * -1, lift: p.lift, L: LT.L, rim: 'rgba(255,236,200,0.95)', castX: 44, shadowA: 0.62, throat: 0.5 + 0.5 * Math.sin(t * 12 + F.seed), seed: F.seed });
        if (p.lift < 4) FR.grit(ctx, p.x, p.gy, p.s, F.seed);
    }
};
FR.heroQ1 = function (ctx, t) {
    const LT = FR.LQ, t1 = 12.973, d1 = 0.56, t0 = t1 - 0.7 * d1, a = [1180, 1560], b = [668, 1742], c = [520, 1990];
    if (t < t0) return;
    const t2 = 13.657 - 0.16 * 0.52, d2 = 0.52;
    let x, y, ph, gy, s, dir = -1;
    if (t < t2) {
        const A = FROG.hopArc(t, t0, d1, a[0], a[1], b[0], b[1], 300);
        if (t < t1) { x = A.x; y = A.y; ph = A.ph; gy = lerp(a[1], b[1], A.fu); }
        else { x = b[0]; y = b[1]; gy = b[1]; ph = Math.min(0.99, 0.7 + (t - t1) * 1.1); }
        s = lerp(1.25, 1.1, smooth(clamp((t - t0) / (t1 - t0))));
    } else { const A = FROG.hopArc(t, t2, d2, b[0], b[1], c[0], c[1], 260); x = A.x; y = A.y; ph = A.ph; gy = lerp(b[1], c[1], A.fu); s = lerp(1.1, 1.5, A.fu); }
    const blur = Math.max(0, (gy - 1790) / 120) * 2, [ph2, pr] = FR.air(ph);
    FR.hero(ctx, x, y, s, 'side', 2, ph2, t, { dir, rot: pr * dir, lift: gy - y, L: LT.L, rim: 'rgba(255,236,200,0.95)', castX: 40, blur, throat: 0.5 + 0.5 * Math.sin(t * 13), blink: Math.abs(t - 13.36) < 0.05 ? 1 : 0, look: [-0.4, -0.3] });
};
// the people (each with a ground shadow thrown right, away from the sun)
FR.drawMan = function (ctx, t) {
    const LT = FR.LQ, x = 196, y = 1806, s = FR.qS(y) * 0.98;
    const [Lc, lx] = QT.layer('FR_man', ctx);
    FR.human(lx, x, y, s, FR.CQ.man, FR.manPose, LT, t, { live: { seed: 2.3 } }, 0.8);
    FR.shadow(ctx, Lc, y + 6, { a: 0.34, k: 0.16, skew: 0.9, blur: 7 });
    ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.drawImage(Lc, 0, 0); ctx.restore();
};
FR.drawWom = function (ctx, t) {
    const LT = FR.LQ, x = 884, y = 1566, s = FR.qS(y) * 0.95;
    const e = Math.max(0, t - 12.973), wob = 0.09 * Math.sin(e * 15) * Math.exp(-e * 3.2) * (e > 0 ? 1 : 0) + 0.035 * Math.sin(Math.max(0, t - 13.433) * 12) * Math.exp(-Math.max(0, t - 13.433) * 4);
    const [Lc, lx] = QT.layer('FR_wom', ctx);
    FR.human(lx, x, y, s, FR.CQ.wom, FR.womPose, LT, t, { live: { seed: 4.1 }, props: (c, K, arms, st) => { if (st !== 'back') return; const p = FR.JAR(K); c.save(); c.translate(p[0], p[1]); c.rotate(wob); W4.jar(c, 0, 0, 0.92, LT.Lw, { c: '#b8683c', band: '#2a5a7a', shadow: false }); c.restore(); } }, 0.75);
    FR.shadow(ctx, Lc, y + 4, { a: 0.32, k: 0.16, skew: 0.9, blur: 6 });
    ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.drawImage(Lc, 0, 0); ctx.restore();
};
FR.drawKid = function (ctx, t) {
    const LT = FR.LQ, x = 316, y = 1160, s = FR.qS(y);
    P4.contact(ctx, x + 10, y + 2, 70 * s, 12 * s, 0.45);
    FR.human(ctx, x, y, s, FR.CQ.kid, FR.kidPose, LT, t, { live: { seed: 6.7 } }, 0.62);
};
FR.drawOld = function (ctx, t) {
    const LT = FR.LQ, x = 770, y = 1100, s = FR.qS(y);
    P4.contact(ctx, x + 14, y + 2, 90 * s, 14 * s, 0.45);
    FR.human(ctx, x, y, s, FR.CQ.old, FR.oldPose, LT, t, { live: { seed: 8.9 }, props: (c, K, arms, st) => { if (st === 'back') FR.pole(c, K, arms, LT.Lw); } }, 0.62);
};
F5.shot(FR.T.a, FR.T.f2, FR.shotF1, { grade: 'rgba(90,80,50,0.12)', vig: 0.4, grain: 0.06 });

// ================================================================ F2 · HEMET'S HOUSE (13.881-15.672)
// The V4 room (QT.room) seen lower and closer: the camera at 1.5 m, the back wall 3.8 m away (shifted down 150 px so
// the ceiling beams fill the top). Hemet kneads dough at her work table by the door; frogs stream in over the threshold
// against the bright street. Floor plane: y = 740 + 2136 / Z.
FR.RM = { h0: 740, f: 1424, fh: 2136 };
FR.rP = (X, Z) => [540 + X * FR.RM.f / Z, FR.RM.h0 + FR.RM.fh / Z];
FR.rG = p => { const Z = FR.RM.fh / Math.max(1, p[1] - FR.RM.h0); return [(p[0] - 540) * Z / FR.RM.f, Z]; };
FR.rF = y => Math.max(0.2, (y - FR.RM.h0) * 0.00088);
FR.rPt = (X, Yh, Z) => [540 + X * FR.RM.f / Z, FR.RM.h0 + (1.5 - Yh) * FR.RM.f / Z];   // a point Yh metres up
FR.rNext = (p, i, r, len, a) => { const [X, Z] = FR.rG(p), L = 0.24 + r() * 0.22; return FR.rP(X + Math.cos(a) * L, Math.max(1.15, Z - Math.sin(a) * L)); };
FR.rHgt = (p, q, r) => 0.08 * (Math.max(p[1], q[1]) - FR.RM.h0) * (0.75 + r() * 0.5);
FR.roomBG = () => W4.cache('FR_room', W, H, x => {
    x.save(); x.translate(0, 150); QT.room(x); x.restore();
    // the floor continues to the bottom of the frame: beaten earth with straw, darker toward us
    x.save(); x.globalCompositeOperation = 'multiply';
    x.fillStyle = lg(x, 0, 1500, 0, H, [[0, 'rgba(140,110,110,0)'], [1, 'rgba(110,80,90,0.5)']]); x.fillRect(0, 1500, W, H - 1500);
    x.restore();
});
// the work table: a low wooden table (legs and stretchers), on it a clay bowl of dough, a board of loaves, onions
FR.TB = { x0: -0.55, x1: 0.05, z0: 2.35, z1: 2.95, top: 0.72 };
FR.tableImg = () => W4.cache('FR_table', W, H, x => {
    const Lw = QT.IL.Lw, T = FR.TB, P = (X, Y, Z) => FR.rPt(X, Y, Z);
    const look = W4.look(Lw, { tex: 'wood', texA: 0.45, texS: 0.6, core: 0.55, coreBlur: 10, hi: 0.3, hiBlur: 4 });
    const leg = (X, Z) => { const a = P(X, T.top - 0.04, Z), b = P(X, 0, Z), w = 0.035 * FR.RM.f / Z; return P4.poly([[a[0] - w, a[1]], [a[0] + w, a[1]], [b[0] + w * 0.8, b[1]], [b[0] - w * 0.8, b[1]]]); };
    // back legs, stretchers, front legs
    P4.paint(x, [150, 1050, 620, 1700], [leg(T.x0 + 0.04, T.z1 - 0.04), leg(T.x1 - 0.04, T.z1 - 0.04)], '#7a5434', look);
    for (const Z of [T.z0 + 0.04, T.z1 - 0.04]) { const a = P(T.x0 + 0.04, 0.16, Z), b = P(T.x1 - 0.04, 0.16, Z); x.strokeStyle = '#5a3c24'; x.lineWidth = 0.05 * FR.RM.f / Z; x.beginPath(); x.moveTo(a[0], a[1]); x.lineTo(b[0], b[1]); x.stroke(); }
    P4.contact(x, P(T.x0 + 0.04, 0, T.z0 + 0.04)[0], P(0, 0, T.z0 + 0.04)[1], 26, 6, 0.5); P4.contact(x, P(T.x1 - 0.04, 0, T.z0 + 0.04)[0], P(0, 0, T.z0 + 0.04)[1], 26, 6, 0.5);
    P4.paint(x, [150, 1050, 620, 1700], [leg(T.x0 + 0.04, T.z0 + 0.04), leg(T.x1 - 0.04, T.z0 + 0.04)], '#8a603a', look);
    // the top: a board seen from above, its front edge lit
    const tl = P(T.x0, T.top, T.z1), tr = P(T.x1, T.top, T.z1), fr = P(T.x1, T.top, T.z0), fl = P(T.x0, T.top, T.z0), fl2 = P(T.x0, T.top - 0.05, T.z0), fr2 = P(T.x1, T.top - 0.05, T.z0);
    P4.paint(x, [150, 1050, 620, 1260], [P4.poly([tl, tr, fr, fr2, fl2, fl])], '#a87a4c', look, a => {
        a.strokeStyle = 'rgba(80,50,26,0.4)'; a.lineWidth = 1.4; for (let i = 1; i < 5; i++) { const u = i / 5, p0 = P4.v(tl, fl, u), p1 = P4.v(tr, fr, u); a.beginPath(); a.moveTo(p0[0], p0[1]); a.lineTo(p1[0], p1[1]); a.stroke(); }
        a.fillStyle = 'rgba(60,36,20,0.55)'; a.beginPath(); a.moveTo(fl[0], fl[1]); a.lineTo(fr[0], fr[1]); a.lineTo(fr2[0], fr2[1]); a.lineTo(fl2[0], fl2[1]); a.closePath(); a.fill();
        a.strokeStyle = 'rgba(255,226,180,0.55)'; a.lineWidth = 2; a.beginPath(); a.moveTo(fl[0], fl[1]); a.lineTo(fr[0], fr[1]); a.stroke();
        a.fillStyle = 'rgba(240,230,210,0.35)'; a.beginPath(); a.ellipse(430, 1168, 70, 14, 0, 0, TAU); a.fill();   // flour dust
    });
    // the board of loaves at the back left, onions, the clay bowl of dough at the front right
    const bd = P4.poly([P(-0.5, T.top + 0.01, 2.88), P(-0.24, T.top + 0.01, 2.88), P(-0.24, T.top + 0.01, 2.62), P(-0.5, T.top + 0.01, 2.62)]);
    P4.paint(x, [200, 1080, 450, 1200], [bd], '#c8a070', look);
    for (const [X, Z, r] of [[-0.44, 2.8, 17], [-0.33, 2.78, 15], [-0.4, 2.68, 18], [-0.29, 2.66, 14]]) { const p = P(X, T.top + 0.03, Z);
        P4.paint(x, [p[0] - 30, p[1] - 30, p[0] + 30, p[1] + 20], [P4.path([[p[0] - r, p[1] + 3], [p[0] - r * 0.8, p[1] - r * 0.45], [p[0], p[1] - r * 0.62], [p[0] + r * 0.8, p[1] - r * 0.45], [p[0] + r, p[1] + 3], [p[0], p[1] + r * 0.3]], true, 0.4)], '#c8803c', W4.look(Lw, { core: 0.6, coreBlur: 6, hi: 0.45, hiBlur: 4 }), a => { a.strokeStyle = 'rgba(90,40,10,0.5)'; a.lineWidth = 1.4; a.beginPath(); a.moveTo(p[0] - r * 0.5, p[1] - r * 0.2); a.lineTo(p[0] + r * 0.4, p[1] - r * 0.35); a.stroke(); }); }
    for (const [X, Z] of [[-0.12, 2.86], [-0.07, 2.8], [-0.16, 2.78]]) { const p = P(X, T.top + 0.02, Z); x.fillStyle = rg(x, p[0] - 3, p[1] - 4, 1, 10, [[0, '#f0dcc0'], [1, '#b8885c']]); x.beginPath(); x.ellipse(p[0], p[1], 9, 8, 0, 0, TAU); x.fill(); x.strokeStyle = '#6a8a3a'; x.lineWidth = 2; x.beginPath(); x.moveTo(p[0], p[1] - 7); x.lineTo(p[0] + 4, p[1] - 18); x.stroke(); }
    {   const c = P(-0.14, T.top, 2.5), rx = 0.17 * FR.RM.f / 2.5, ry = rx * 0.32;
        P4.paint(x, [c[0] - rx - 20, c[1] - 60, c[0] + rx + 20, c[1] + 30], [P4.path([[c[0] - rx, c[1] - 24], [c[0] - rx * 0.86, c[1] + 2], [c[0], c[1] + ry * 1.2], [c[0] + rx * 0.86, c[1] + 2], [c[0] + rx, c[1] - 24], [c[0], c[1] - 24 + ry]], true, 0.35)], '#b0643a', W4.look(Lw, { tex: 'plaster', texA: 0.4, core: 0.7, coreBlur: 10, hi: 0.4 }));
        x.fillStyle = '#5a2a18'; x.beginPath(); x.ellipse(c[0], c[1] - 24, rx, ry, 0, 0, TAU); x.fill();
        P4.paint(x, [c[0] - rx, c[1] - 70, c[0] + rx, c[1]], [P4.path([[c[0] - rx * 0.82, c[1] - 24], [c[0] - rx * 0.5, c[1] - 46], [c[0], c[1] - 54], [c[0] + rx * 0.55, c[1] - 44], [c[0] + rx * 0.84, c[1] - 24], [c[0], c[1] - 16]], true, 0.4)], '#ecdcbc', W4.look(Lw, { core: 0.5, coreBlur: 10, hi: 0.5, hiBlur: 8 }));
    }
});
FR.BOWL = () => FR.rPt(-0.14, FR.TB.top + 0.06, 2.5);
// Hemet's reed hand-broom (figure units): a stick from the grip p along ang (0 = straight up), a tied bundle at the end
FR.broom = function (c, p, ang, Lw) {
    const d = [Math.sin(ang), -Math.cos(ang)], n = P4.perp(d), top = P4.add(p, P4.mul(d, -70)), tie = P4.add(p, P4.mul(d, 190)), end = P4.add(p, P4.mul(d, 330));
    W4.staff(c, top, tie, Lw, 2.0, { c: '#8a6a3a' });
    c.save();
    const fan = P4.poly([P4.add(tie, P4.mul(n, -13)), P4.add(tie, P4.mul(n, 13)), P4.add(end, P4.mul(n, 46)), P4.add(end, P4.mul(n, -46))]);
    P4.paint(c, [Math.min(tie[0], end[0]) - 70, Math.min(tie[1], end[1]) - 70, Math.max(tie[0], end[0]) + 70, Math.max(tie[1], end[1]) + 70], [fan], '#c8a860', W4.look(Lw, { tex: 'linen', texA: 0.5, core: 0.6, coreBlur: 8 }), a => {
        a.strokeStyle = 'rgba(110,80,36,0.6)'; a.lineWidth = 2; for (let i = 0; i < 13; i++) { const u = i / 12 - 0.5; a.beginPath(); a.moveTo(...P4.add(tie, P4.mul(n, u * 22))); a.lineTo(...P4.add(end, P4.mul(n, u * 92))); a.stroke(); } });
    c.strokeStyle = '#6a3a1a'; c.lineWidth = 7; c.beginPath(); c.moveTo(...P4.add(P4.add(tie, P4.mul(d, 22)), P4.mul(n, -16))); c.lineTo(...P4.add(P4.add(tie, P4.mul(d, 22)), P4.mul(n, 16))); c.stroke();
    c.restore();
};
// ---------------------------------------------------------------- F2 action
FR.HX = 700; FR.HY = 1560;                                   // Hemet's ground point (s = 1)
FR.BROOM0 = { grip: [566, 1262], ang: -0.62 };              // the broom leaning on the table's front leg (screen)
// Hemet: kneading; the frog lands by her hands (13.996) and she flinches; steps back on the downbeat (14.328), grabs
// the broom (14.50), raises it (14.68) and swats on the clap (14.776) - the frog has already leapt at the lens; she
// stares after it; a frog hops at her feet and she jumps back with a squeal (15.224), lands (15.44) and holds
FR.hemPose = (() => {
    const g = [FR.BROOM0.grip[0] - FR.HX, FR.BROOM0.grip[1] - FR.HY];
    const knead = { yaw: -0.3, lean: 0.16, bend: 0.1, hipY: -436, legL: { f: [-50, 0] }, legR: { f: [52, 0] }, armL: { w: [-250, -404], hand: 'cup', bend: 1, front: true }, armR: { w: [-205, -398], hand: 'cup', bend: -1, front: true },
        head: { ex: { yaw: -0.28, pitch: 0.36, lookX: -0.35, lookY: 0.6, smile: 0.12 } } };
    const flinch = { yaw: -0.24, lean: -0.06, bend: -0.02, x: 14, hipY: -434, shrug: 0.75, legL: { f: [-50, 0] }, legR: { f: [56, 0] },
        armL: { w: K => K.at(-14, 150), hand: 'cup', bend: 1, front: true, ha: -0.2 }, armR: { w: K => K.at(26, 128), hand: 'cup', bend: -1, front: true, ha: 0.2 },
        head: { dy: 4, ex: { yaw: -0.2, pitch: 0.18, roll: 0.05, lookX: -0.6, lookY: 0.55, browUp: 1, browIn: 0.8, wide: 1, jaw: 0.55, breath: 1 } } };
    const back = Object.assign({}, flinch, { x: 60, lean: -0.14, shrug: 0.55, legL: { f: [-24, 0] }, legR: { f: [74, 0] },
        head: { dy: 3, ex: { yaw: -0.26, pitch: 0.22, lookX: -0.65, lookY: 0.5, browIn: 1, browUp: 0.7, wide: 0.8, frown: 0.45, jaw: 0.3 } } });
    const grab = Object.assign({}, back, { x: 46, lean: 0.24, bend: 0.16, hipY: -418, shrug: 0.2, legL: { f: [-40, 0] }, legR: { f: [70, 0] },
        armL: { w: g, hand: 'grip', bend: 1, front: true }, head: { dy: 2, ex: { yaw: -0.28, pitch: 0.3, lookX: -0.6, lookY: 0.55, browIn: 1, browDown: 0.3, frown: 0.5, press: 0.4 } } });
    const raise = Object.assign({}, grab, { x: 50, lean: -0.08, bend: -0.04, hipY: -440, shrug: 0.3, armL: { w: [-70, -870], hand: 'grip', bend: 1, front: true }, armR: { w: [30, -600], hand: 'open', bend: -1, front: true },
        head: { dy: 1, ex: { yaw: -0.3, pitch: 0.24, lookX: -0.6, lookY: 0.5, browDown: 0.7, browIn: 1, press: 0.6, squint: 0.35 } } });
    const swat = Object.assign({}, raise, { x: 36, lean: 0.24, bend: 0.14, hipY: -424, shrug: 0.1, armL: { w: [-236, -440], hand: 'grip', bend: 1, front: true }, armR: { w: [-30, -500], hand: 'open', bend: -1, front: true },
        head: { dy: 3, ex: { yaw: -0.3, pitch: 0.36, lookX: -0.55, lookY: 0.65, browDown: 0.8, browIn: 1, squint: 0.45, jaw: 0.35 } } });
    const watch = Object.assign({}, swat, { x: 44, lean: -0.02, bend: 0, hipY: -438, shrug: 0.35, armL: { w: [-170, -450], hand: 'grip', bend: 1, front: true }, armR: { w: [20, -500], hand: 'open', bend: -1, front: true },
        head: { dy: 2, ex: { yaw: -0.06, pitch: 0.12, lookX: 0.05, lookY: 0.3, browUp: 0.9, browIn: 0.6, wide: 0.75, jaw: 0.3 } } });
    // V5: a second swat down at the frog by her feet on the doum (15.224); it hops at her: she jumps back with her
    // dress gathered up in her fist, steps up onto the stool and stands there, a hand over her mouth
    const raise2 = Object.assign({}, watch, { x: 48, lean: -0.1, bend: -0.04, hipY: -440, shrug: 0.35, armL: { w: [-40, -860], hand: 'grip', bend: 1, front: true }, armR: { w: [40, -560], hand: 'open', bend: -1, front: true },
        head: { dy: 2, ex: { yaw: -0.26, pitch: 0.4, lookX: -0.4, lookY: 0.9, browDown: 0.8, browIn: 1, press: 0.6, squint: 0.4 } } });
    const swat2 = Object.assign({}, raise2, { x: 30, lean: 0.34, bend: 0.22, hipY: -410, shrug: 0.1, legL: { f: [-70, 0] }, legR: { f: [60, 0] }, armL: { w: [-250, -230], hand: 'grip', bend: 1, front: true }, armR: { w: [10, -420], hand: 'open', bend: -1, front: true },
        head: { dy: 4, ex: { yaw: -0.3, pitch: 0.5, lookX: -0.4, lookY: 0.95, browDown: 0.9, browIn: 1, squint: 0.5, jaw: 0.45 } } });
    const hop = Object.assign({}, swat2, { x: 96, y: -70, lean: -0.12, bend: 0, hipY: -452, shrug: 0.8, legL: { f: [-26, -40], bend: 1 }, legR: { f: [50, -28] }, armL: { w: [-120, -560], hand: 'grip', bend: -1 }, armR: { w: [44, -318], hand: 'grip', bend: -1, front: true },
        head: { dy: 4, ex: { yaw: -0.18, pitch: 0.34, lookX: -0.3, lookY: 0.9, browUp: 1, browIn: 0.7, wide: 1, jaw: 0.7, breath: 1 } } });
    const up = Object.assign({}, hop, { x: 128, y: -96, lean: -0.04, hipY: -436, shrug: 0.6, legL: { f: [-30, 0] }, legR: { f: [60, -40], bend: -1 }, armR: { w: [50, -330], hand: 'grip', bend: -1, front: true } });
    const land = Object.assign({}, up, { x: 134, y: -132, lean: -0.02, hipY: -428, shrug: 0.55, legL: { f: [-40, 0] }, legR: { f: [44, 0] }, armL: { w: [-110, -420], hand: 'grip', bend: 1, front: true },
        head: { dy: 3, ex: { yaw: -0.22, pitch: 0.42, lookX: -0.35, lookY: 0.95, browIn: 1, browUp: 0.7, wide: 0.7, frown: 0.5, jaw: 0.35 } } });
    const hold = Object.assign({}, land, { hipY: -438, shrug: 0.45, armR: { w: K => P4.add(K.face.mouth, [-4, 100]), hand: 'cover', bend: 1, front: true },
        head: { dy: 2, ex: { yaw: -0.26, pitch: 0.4, lookX: -0.45, lookY: 0.9, browIn: 1, browUp: 0.75, wide: 0.6, squint: 0.2, jaw: 0.1 } } });
    const seq = [[13.80, knead], [13.996, knead], [14.10, flinch], [14.328, back], [14.50, grab], [14.66, raise], [14.752, swat], [14.86, swat], [14.98, raise2], [15.10, raise2], [15.21, swat2], [15.27, swat2], [15.36, hop], [15.46, up], [15.54, land], [15.62, hold], [15.70, hold]];
    return t => {
        const p = HU.seq(seq, t), k = clamp((13.996 - t) / 0.05);   // kneading: the heels of the hands push and roll
        if (k > 0) { const d = Math.sin(t * 11) * 16 * k; p.armL = Object.assign({}, p.armL, { w: [p.armL.w[0] + d, p.armL.w[1] - Math.abs(d) * 0.3] }); p.armR = Object.assign({}, p.armR, { w: [p.armR.w[0] - d, p.armR.w[1]] }); }
        return p;
    };
})();
FR.F2 = (() => {
    const T = FR.T, L = [];
    // frogs streaming in over the threshold from the bright street and fanning across the floor
    for (let i = 0; i < 90; i++) {
        const r = rngFrom(4100 + i * 2.3), X = lerp(-0.86, -0.38, r()), Z = lerp(3.85, 5.6, r()), p0 = FR.rP(X, Z);
        L.push(FR.journey(4400 + i, p0, { t0: lerp(T.a - 0.8, T.f3 - 0.2, (i + r()) / 90), n: 12, ang: lerp(0.15, 1.5, r()), wob: 0.7, next: FR.rNext, hgt: FR.rHgt, scale: FR.rF, hd: 0.42, gap: 0.14, pause: 0.2,
            stop: q => q[1] > H + 60 || q[0] > W + 60 }));
    }
    // and the frogs already all over the floor when we cut in, hopping every which way (mostly away from the door)
    for (let i = 0; i < 80; i++) {
        const r = rngFrom(5200 + i * 1.9), Z = lerp(1.25, 3.6, Math.pow(r(), 1.1)), X = (r() - 0.5) * 2 * (0.37 * Z + 0.1), p0 = FR.rP(X, Z);
        if (p0[0] > 560 && p0[0] < 860 && p0[1] > 1480 && p0[1] < 1640) continue;   // not inside Hemet's feet
        L.push(FR.journey(5600 + i, p0, { t0: T.f2 - 0.6 + r() * 0.8, n: 7, ang: r() < 0.7 ? lerp(0.1, 1.4, r()) : lerp(1.7, 3.0, r()), wob: 0.9, next: FR.rNext, hgt: FR.rHgt, scale: FR.rF, hd: 0.42, gap: 0.2, pause: 0.35,
            stop: q => q[1] > H + 60 || q[0] > W + 60 || q[0] < -60 }));
    }
    return { L };
})();
FR.F2sit = [[822, 1134, 0.44, 3, 1], [906, 1126, 0.42, 6, -1], [1004, 1136, 0.46, 8, -1], [1066, 1128, 0.4, 1, 1], [486, 1184, 0.48, 9, 1], [612, 1300, 0.5, 5, -1]];
// the frog on the table: lands by her hands (13.996), sits and pumps its throat, then leaps at the lens just before the
// broom comes down (14.76) and lands big and soft in the foreground
FR.tableFrog = function (ctx, t) {
    const LT = QT.IL, a = [150, 1566], b = [529, 1193], c = [168, 1884], d1 = 0.5, t1 = 13.996 - 0.7 * d1, t2 = 14.68, d2 = 0.5;
    let x, y, ph, gy, s, dir;
    if (t < t1 + d1 * 0.7) { const A = FROG.hopArc(t, t1, d1, a[0], a[1], b[0], b[1], 240); x = A.x; y = A.y; ph = A.ph; gy = lerp(a[1], 1213, A.fu); s = lerp(0.86, 0.74, A.fu); dir = 1; }
    else if (t < t2) { x = b[0]; y = b[1]; gy = y; ph = Math.min(0.99, 0.7 + (t - t1 - d1 * 0.7) * 1.2); if (t > t2 - 0.09) ph = lerp(0.99, 1.06, (t - t2 + 0.09) / 0.09) % 1; s = 0.74; dir = t < 14.3 ? 1 : -1; }
    else { const A = FROG.hopArc(t, t2, d2, b[0], b[1], c[0], c[1], 150); x = A.x; y = A.y; ph = t < t2 + d2 * 0.9 ? A.ph : 0.9 + Math.min(0.09, (t - t2 - d2 * 0.9)); gy = lerp(1213, c[1], A.fu); s = lerp(0.74, 1.75, A.fu * A.fu); dir = -1; }
    const blur = t > t2 ? clamp((t - t2 - 0.12) / 0.3) * 5 : 0, [ph2, pr] = FR.air(ph);
    FR.hero(ctx, x, y, s, 'side', 0, ph2, t, { dir, rot: pr * dir, lift: gy - y, L: LT.L, rim: 'rgba(255,228,180,0.9)', castX: 42, blur, shC: '#3a2414', throat: 0.5 + 0.5 * Math.sin(t * 14), blink: Math.abs(t - 14.33) < 0.05 ? 1 : 0, look: dir > 0 ? [0.5, -0.4] : [-0.3, 0.2], shadowA: t < t2 ? 0.55 : 0.5 });
};
// a frog climbing the front-left table leg, hop by hop
FR.legFrog = function (ctx, t) {
    const x = FR.rPt(FR.TB.x0 + 0.04, 0, FR.TB.z0 + 0.04)[0] - 10, ys = [1620, 1560, 1490, 1420, 1356, 1290], ts = [13.7, 14.05, 14.42, 14.8, 15.17, 15.52];
    let k = 0; while (k < ts.length - 1 && t > ts[k + 1]) k++;
    const u = clamp((t - ts[k]) / 0.3), y = k < ys.length - 1 ? lerp(ys[k], ys[k + 1], easeOut(u, 2)) : ys[k], ph = u < 1 ? 0.62 + 0.3 * u : 0.95;
    FR.draw(ctx, x, y, 0.62, 'side', 4, ph, { dir: 1, rot: -Math.PI / 2, shadow: false, raw: true });
};
// flour puffing off the table where the broom lands
FR.flour = function (ctx, x, y, t, t0) {
    const e = t - t0; if (e < 0 || e > 0.9) return;
    const r = rngFrom(77);
    for (let i = 0; i < 26; i++) { const a = -Math.PI * r(), v = 80 + r() * 260, px = x + Math.cos(a) * v * e * (1 - e * 0.4) * 1.2, py = y + Math.sin(a) * v * e * 0.5 + 40 * e * e, rr = 6 + r() * 14 + e * 30;
        ctx.fillStyle = `rgba(246,238,222,${0.5 * (1 - e / 0.9) * (0.5 + r() * 0.5)})`; ctx.beginPath(); ctx.arc(px, py, rr, 0, TAU); ctx.fill(); }
};
// V5 props for F2: a low stool to her right (she ends up standing on it), a pair of reed sandals by the wall with a
// frog sitting in one, a frog that climbs into the dough bowl and sits sunk to its chin in the dough
FR.STOOL = { x: FR.HX + 140, y: FR.HY + 6, w: 92, h: 128 };
FR.stoolImg = () => W4.cache('FR_stool', W, H, x => {
    const S = FR.STOOL, Lw = QT.IL.Lw, look = W4.look(Lw, { tex: 'wood', texA: 0.45, texS: 0.5, core: 0.55, coreBlur: 8, hi: 0.35, hiBlur: 4 });
    P4.contact(x, S.x + 10, S.y, S.w * 1.3, 16, 0.55);
    const leg = (dx, dz) => P4.poly([[S.x + dx - 8, S.y - S.h + 14 - dz], [S.x + dx + 8, S.y - S.h + 14 - dz], [S.x + dx * 1.12 + 7, S.y - dz], [S.x + dx * 1.12 - 7, S.y - dz]]);
    P4.paint(x, [S.x - 140, S.y - S.h - 60, S.x + 140, S.y + 20], [leg(-S.w * 0.62, 18), leg(S.w * 0.62, 18)], '#6e4a2c', look);
    P4.paint(x, [S.x - 140, S.y - S.h - 60, S.x + 140, S.y + 20], [leg(-S.w * 0.78, 0), leg(S.w * 0.78, 0)], '#8a603a', look);
    x.strokeStyle = '#5a3c24'; x.lineWidth = 7; x.beginPath(); x.moveTo(S.x - S.w * 0.85, S.y - 46); x.lineTo(S.x + S.w * 0.85, S.y - 46); x.stroke();
    const top = P4.path([[S.x - S.w, S.y - S.h], [S.x - S.w * 0.9, S.y - S.h - 26], [S.x + S.w * 0.9, S.y - S.h - 26], [S.x + S.w, S.y - S.h], [S.x + S.w, S.y - S.h + 14], [S.x - S.w, S.y - S.h + 14]], true, 0.2);
    P4.paint(x, [S.x - 140, S.y - S.h - 60, S.x + 140, S.y + 20], [top], '#a87a4c', look, a => { a.fillStyle = 'rgba(60,36,20,0.5)'; a.fillRect(S.x - S.w, S.y - S.h, S.w * 2, 14); a.strokeStyle = 'rgba(255,226,180,0.6)'; a.lineWidth = 2; a.beginPath(); a.moveTo(S.x - S.w, S.y - S.h); a.lineTo(S.x + S.w, S.y - S.h); a.stroke(); });
});
FR.SANDAL = [[948, 1712, -0.18], [1030, 1700, 0.12]];
FR.sandals = function (ctx, t) {
    const Lw = QT.IL.Lw;
    for (const [x, y, a] of FR.SANDAL) {
        ctx.save(); ctx.translate(x, y); ctx.rotate(a);
        P4.contact(ctx, 4, 6, 70, 18, 0.45);
        P4.paint(ctx, [-90, -40, 90, 40], [P4.path([[-62, 0], [-48, -18], [40, -22], [64, -8], [60, 10], [30, 20], [-46, 18]], true, 0.4)], '#c8a466', W4.look(Lw, { tex: 'linen', texA: 0.5, core: 0.45, coreBlur: 6 }), c => {
            c.strokeStyle = 'rgba(120,86,40,0.55)'; c.lineWidth = 1.6; for (let i = -3; i <= 3; i++) { c.beginPath(); c.moveTo(-50, i * 5); c.lineTo(56, i * 4.4 - 4); c.stroke(); } });
        ctx.strokeStyle = '#7a4a22'; ctx.lineWidth = 5; ctx.lineCap = 'round';
        ctx.beginPath(); ctx.moveTo(30, -18); ctx.quadraticCurveTo(10, -34, -14, -16); ctx.stroke(); ctx.beginPath(); ctx.moveTo(34, -6); ctx.lineTo(50, -14); ctx.stroke();
        ctx.restore();
    }
    // the frog that hops into the near sandal on the downbeat and sits in it
    const p = FR.hopPath(t, [1140, 1640], 0.86, [{ t: 14.328, b: [1030, 1690], d: 0.44, h: 90, s: 0.92 }]), [ph, pr] = FR.air(p.ph);
    FR.hero(ctx, p.x, p.y, p.s, p.e > 0.3 ? 'front' : 'side', 5, ph, t, { dir: -1, rot: -pr, lift: p.lift, L: QT.IL.L, rim: 'rgba(255,228,180,0.85)', castX: 40, shadowA: 0.5, throat: 0.5 + 0.5 * Math.sin(t * 12 + 1), seed: 51 });
};
FR.bowlFrog = function (ctx, t) {
    const T = FR.TB, c = FR.rPt(-0.14, T.top, 2.5), rx = 0.17 * FR.RM.f / 2.5, ry = rx * 0.32, rim = c[1] - 24;
    const a = FR.rPt(0.02, T.top, 2.42), b = [c[0] + 6, rim + 4];
    const p = FR.hopPath(t, a, 0.52, [{ t: 14.328, b, d: 0.4, h: 70, s: 0.5 }]), [ph, pr] = FR.air(p.ph);
    const inside = p.e >= 0;
    ctx.save();
    if (inside || p.y > rim - 10) { ctx.beginPath(); ctx.rect(c[0] - 260, rim - 400, 520, 400); ctx.ellipse(c[0], rim, rx * 0.96, ry * 0.9, 0, 0, TAU); ctx.clip(); }
    const sink = inside ? 16 * smooth(clamp(p.e / 0.3)) : 0;
    FR.hero(ctx, p.x, p.y + sink, p.s, inside && p.e > 0.25 ? 'front' : 'side', 9, ph, t, { dir: -1, rot: -pr, lift: p.lift, L: QT.IL.L, rim: 'rgba(255,228,180,0.85)', shadowA: inside ? 0 : 0.5, cast: !inside, seed: 63, throat: 0.5 + 0.5 * Math.sin(t * 13) });
    ctx.restore();
    if (inside && p.e < 0.6) FR.flour(ctx, b[0], rim, t, 14.328);
};
FR.shotF2 = function (ctx, t, lt, dur) {
    const LT = QT.IL;
    // camera: a slow push toward Hemet's face; it eases back a touch when the frog leaps at the lens
    const z = 1 + 0.05 * smooth(clamp(lt / dur)) - 0.012 * smooth(clamp((t - 14.76) / 0.3)), cx = 690, cy = 880;
    ctx.save(); ctx.translate(cx, cy); ctx.scale(z, z); ctx.translate(-cx, -cy);
    ctx.drawImage(FR.roomBG(), 0, 0);
    // frogs settled on the bed and the jar stand, breathing; one climbs onto the bed
    for (const [x, y, s, vi, d] of FR.F2sit) FR.draw(ctx, x, y, s, 'side', vi, 0.86 + 0.1 * (0.5 + 0.5 * Math.sin(t * 3 + x)), { dir: d, shadowA: 0.35, raw: true });
    // the floor frogs: those still outside are dark against the bright street, clipped to the doorway
    const vis = [];
    for (const f of FR.F2.L) { const p = FR.at(f, t); if (p.y > H + 80 || p.x > W + 80) continue; vis.push([p, f]); }
    vis.sort((a, b) => a[0].gy - b[0].gy);
    const out = vis.filter(v => v[0].gy < 1306), inn = vis.filter(v => v[0].gy >= 1306);
    {   const [Lc, lx] = QT.layer('FR_door', ctx);
        lx.save(); lx.beginPath(); lx.rect(206, 690, 208, 616); lx.clip();
        for (const [p, f] of out) FR.draw(lx, p.x, p.y, p.s, p.view, f.vi, p.ph, { dir: p.dir, sx: p.sx, lift: p.gy - p.y, shadowA: 0.3 });
        lx.restore(); lx.save(); lx.setTransform(1, 0, 0, 1, 0, 0); lx.globalCompositeOperation = 'source-atop'; lx.fillStyle = 'rgba(60,44,34,0.62)'; lx.fillRect(0, 0, W, H); lx.restore();
        ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.drawImage(Lc, 0, 0); ctx.restore(); }
    const tableY = FR.rP(0, FR.TB.z1)[1];   // the table goes in at its back edge: Hemet's broom must land on it
    let tableDone = false, hemDone = false;
    const drawTable = () => { ctx.drawImage(FR.tableImg(), 0, 0); if (t < 14.5) { ctx.save(); ctx.scale(1, 1); FR.broomLean(ctx); ctx.restore(); } FR.legFrog(ctx, t); FR.bowlFrog(ctx, t); tableDone = true; };
    const drawHem = () => { ctx.drawImage(FR.stoolImg(), 0, 0); FR.drawHemet(ctx, t); hemDone = true; };
    for (const [p, f] of inn) {
        if (!hemDone && p.gy > FR.HY) drawHem();
        if (!tableDone && p.gy > tableY) drawTable();
        const blur = p.gy > 1760 ? clamp((p.gy - 1760) / 160) * 2.5 : 0;
        FR.draw(ctx, p.x, p.y, p.s, p.view, f.vi, p.ph, { dir: p.dir, sx: p.sx, rot: p.air ? 0 : f.rot, lift: p.gy - p.y, shadowA: 0.55, blur });
    }
    if (!hemDone) drawHem(); if (!tableDone) drawTable();
    FR.sandals(ctx, t);
    FR.flour(ctx, 520, 1180, t, 14.776);
    FR.tableFrog(ctx, t);
    ctx.save(); ctx.translate(0, 150); QT.sunBeam(ctx, t); ctx.restore();
    ctx.restore();
    // a frog hopping across right in front of the lens
    { const t0 = 14.22, d = 0.56; if (t > t0 && t < t0 + d) { const A = FROG.hopArc(t, t0, d, 1200, 1960, 840, 1990, 360), [ph, pr] = FR.air(A.ph); FR.hero(ctx, A.x, A.y, 1.7, 'side', 5, ph, t, { dir: -1, rot: -pr, blur: 5, bright: 0.8, cast: false, shadowA: 0, L: LT.L, rim: 'rgba(255,226,180,0.6)' }); } }
};
FR.broomLean = function (ctx) { ctx.save(); const g = FR.BROOM0.grip; ctx.translate(g[0], g[1]); FR.broom(ctx, [0, 0], Math.PI + FR.BROOM0.ang, QT.IL.Lw); ctx.restore(); };
FR.drawHemet = function (ctx, t) {
    const LT = QT.IL, held = t >= 14.5;
    const [Lc, lx] = QT.layer('FR_hem', ctx);
    FR.human(lx, FR.HX, FR.HY, 1.0, C4.hemet, FR.hemPose, LT, t, { live: { seed: 1.7, lagK: 0.6 }, props: (c, K, arms, st) => {
        if (st !== 'back' || !held) return;
        const A = arms.L, g = C5.grip(A, K.D.hand), fd = P4.nrm(P4.sub(A.Wr, A.E)), v = P4.rot(fd, -0.4);
        FR.broom(c, g, Math.atan2(v[0], -v[1]), LT.Lw);
    } }, 0.85);
    FR.shadow(ctx, Lc, FR.HY + 4, { a: 0.3, k: 0.14, skew: 0.8, blur: 7 });
    ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.drawImage(Lc, 0, 0); ctx.restore();
};
F5.shot(FR.T.f2, FR.T.f3, FR.shotF2, { grade: 'rgba(90,70,40,0.12)', vig: 0.45, grain: 0.06 });

// ================================================================ F3 · INSERTS: "into thine ovens, and into thy kneadingtroughs ... and upon thy bed"
// F3a 15.672-16.119: looking down into the kneading trough: one frog sits sunk to its thighs in the dough, one lands in
// it with a puff of flour on the riq (15.787), one hauls itself over the rim.
FR.LK = QT.lit(-0.6, '#ffd8a8', '#3a2a30', '#ffe8c8', { rimK: 0.8, rimA: 0.55 });
FR.troughBGPaint = x => {
    const Lw = FR.LK.Lw;
    // the reed mat and the beaten floor around the trough, a spilled flour sack, the oven's glow at the top
    x.fillStyle = lg(x, 0, 0, 0, H, [[0, '#8a6a4c'], [0.5, '#a88660'], [1, '#7a5a40']]); x.fillRect(0, 0, W, H);
    P4.texAtop(x, 'sand', 0.5, 'overlay', 0.6);
    x.save(); x.translate(540, 1500); x.rotate(-0.08);
    x.fillStyle = '#c8a860'; x.fillRect(-640, -420, 1280, 900);
    x.strokeStyle = 'rgba(110,80,40,0.45)'; x.lineWidth = 3; for (let i = -40; i <= 40; i++) { x.beginPath(); x.moveTo(i * 16, -420); x.lineTo(i * 16, 480); x.stroke(); }
    x.strokeStyle = 'rgba(150,60,40,0.5)'; x.lineWidth = 10; x.beginPath(); x.moveTo(-640, -380); x.lineTo(640, -380); x.stroke();
    x.restore();
    P4.texAtop(x, 'linen', 0.25, 'overlay', 0.8);
    x.save(); x.globalCompositeOperation = 'screen'; x.fillStyle = rg(x, 120, -80, 10, 700, [[0, 'rgba(255,170,90,0.55)'], [1, 'rgba(255,150,80,0)']]); x.fillRect(0, 0, W, 800); x.restore();
    // flour sack slumped at the top right, spilled flour
    P4.paint(x, [760, 180, 1120, 560], [P4.path([[800, 520], [780, 380], [840, 250], [930, 210], [1030, 240], [1100, 360], [1090, 520], [940, 548]], true, 0.4)], '#d8c8a4', W4.look(Lw, { tex: 'linen', texA: 0.6, core: 0.7, coreBlur: 20 }), a => {
        a.strokeStyle = 'rgba(120,96,70,0.45)'; a.lineWidth = 3; a.beginPath(); a.moveTo(850, 270); a.quadraticCurveTo(930, 300, 1010, 260); a.stroke(); });
    x.fillStyle = 'rgba(248,242,230,0.75)'; x.beginPath(); x.ellipse(800, 560, 130, 34, -0.2, 0, TAU); x.fill();
    // the trough: an oval wooden tub seen from above, thick rim, dark inner wall, the dough mound
    const cx = 520, cy = 860, rx = 470, ry = 330;
    P4.contact(x, cx + 30, cy + ry * 0.92, rx * 1.05, 60, 0.6);
    const outer = P4.path(Array.from({ length: 40 }, (_, i) => { const a = i / 40 * TAU; return [cx + Math.cos(a) * rx, cy + Math.sin(a) * ry + (Math.sin(a) > 0 ? Math.sin(a) * 46 : 0)]; }), true, 0.5);
    P4.paint(x, [cx - rx - 40, cy - ry - 40, cx + rx + 40, cy + ry + 90], [outer], '#9a6a3c', W4.look(Lw, { tex: 'wood', texA: 0.55, texS: 0.8, core: 0.5, coreBlur: 24, hi: 0.35, hiBlur: 10 }), a => {
        a.strokeStyle = 'rgba(70,44,22,0.35)'; a.lineWidth = 2; for (let k = 0; k < 9; k++) { a.beginPath(); a.ellipse(cx, cy + 10, rx - 6 - k * 3, ry - 6 - k * 2.5, 0, 0.2, Math.PI - 0.2); a.stroke(); }
        const inner = new Path2D(); inner.ellipse(cx, cy - 6, rx - 52, ry - 46, 0, 0, TAU);
        a.fillStyle = lg(a, 0, cy - ry, 0, cy + ry, [[0, '#3a2414'], [0.5, '#5a3a20'], [1, '#6a4628']]); a.fill(inner);
        a.strokeStyle = 'rgba(255,226,180,0.55)'; a.lineWidth = 4; a.beginPath(); a.ellipse(cx, cy - 6, rx - 50, ry - 44, 0, Math.PI * 0.95, Math.PI * 1.6); a.stroke();
    });
    // the dough: a soft, pale mound with fist dents and flour
    const dough = P4.path(Array.from({ length: 36 }, (_, i) => { const a = i / 36 * TAU, k = 1 + 0.05 * Math.sin(a * 3 + 1) + 0.03 * Math.sin(a * 7); return [cx + Math.cos(a) * (rx - 74) * k, cy + 20 + Math.sin(a) * (ry - 80) * k]; }), true, 0.5);
    P4.paint(x, [cx - rx, cy - ry, cx + rx, cy + ry], [dough], '#eadcbc', W4.look(Lw, { core: 0.45, coreBlur: 40, hi: 0.5, hiBlur: 30, form: 0.9 }), a => {
        for (const [dx, dy, r] of [[-180, -40, 60], [40, 60, 70], [200, -70, 54], [-60, 140, 50]]) { a.fillStyle = rg(a, cx + dx + 8, cy + dy + 8, 2, r, [[0, 'rgba(150,120,80,0.35)'], [1, 'rgba(150,120,80,0)']]); a.beginPath(); a.ellipse(cx + dx, cy + dy, r, r * 0.7, 0, 0, TAU); a.fill();
            a.strokeStyle = 'rgba(255,250,236,0.6)'; a.lineWidth = 3; a.beginPath(); a.ellipse(cx + dx, cy + dy, r, r * 0.7, 0, Math.PI * 0.9, Math.PI * 1.5); a.stroke(); }
        P4.texAtop(a, 'plaster', 0.25, 'overlay', 0.6);
    });
    const r = rngFrom(91); for (let i = 0; i < 260; i++) { const a = r() * TAU, d = Math.sqrt(r()); x.fillStyle = `rgba(255,252,244,${0.2 + r() * 0.4})`; x.beginPath(); x.arc(cx + Math.cos(a) * (rx - 30) * d, cy + Math.sin(a) * (ry - 20) * d, 1 + r() * 3, 0, TAU); x.fill(); }
    // a wooden scraper resting on the rim
    W4.staff(x, [140, 1060], [330, 900], Lw, 2.6, { c: '#b08850' });
};
// V5: the insert is framed closer: the set is painted at 1.5x into the cache (sharp), the frogs drawn live under the same zoom
FR.troughBG = () => W4.cache('FR_troughZ', W, H, x => { x.save(); x.translate(540, 960); x.scale(1.5, 1.5); x.translate(-540, -840); FR.troughBGPaint(x); x.restore(); });
FR.shotF3a = function (ctx, t, lt, dur) {
    const LT = FR.LK, cx = 520, cy = 860;
    const z = 1.04 - 0.04 * easeOut(clamp(lt / dur), 2);
    ctx.save(); ctx.translate(540, 960); ctx.scale(z, z); ctx.translate(-540, -960);
    ctx.drawImage(FR.troughBG(), 0, 0);
    ctx.translate(540, 960); ctx.scale(1.5, 1.5); ctx.translate(-540, -840);
    // frog A, sunk to the thighs in the dough, pumping its throat and dragging a leg free
    {   const x = 330, y = 820, s = 1.05; ctx.save(); ctx.translate(x, y); ctx.scale(1.35, 1.35); ctx.translate(-x, -y);
        FR.hero(ctx, x, y, s, 'side', 6, 0.97, t, { dir: 1, L: LT.L, rim: 'rgba(255,232,196,0.9)', cast: false, shadowA: 0.35, shC: '#8a7050', throat: 0.5 + 0.5 * Math.sin(t * 12), look: [0.4, -0.2] });
        ctx.save(); P4.paint(ctx, [x - 80, y - 40, x + 140, y + 50], [P4.path([[x - 70, y + 8], [x - 30, y - 22 + 6 * Math.sin(t * 6)], [x + 40, y - 26], [x + 110, y - 6], [x + 120, y + 30], [x - 60, y + 34]], true, 0.5)], '#eadcbc', W4.look(LT.Lw, { core: 0.18, coreBlur: 18, hi: 0.35, hiBlur: 12, form: 0.35, inkW: 0, occ: 0 }), a => { a.strokeStyle = 'rgba(150,120,80,0.35)'; a.lineWidth = 3; a.beginPath(); a.moveTo(x - 50, y + 2); a.quadraticCurveTo(x + 20, y - 18, x + 100, y + 2); a.stroke(); }); ctx.restore(); ctx.restore(); }
    // frog B: drops in from the top right and lands in the dough on the riq (15.787), a puff of flour, the squash
    {   const t1 = 15.787, d = 0.46, t0 = t1 - 0.7 * d, A = FROG.hopArc(t, t0, d, 1150, 420, 720, 900, 160), [ph, pr] = FR.air(A.ph);
        const s = lerp(2.0, 1.65, A.fu), land = t > t1 ? t - t1 : -1;
        if (land >= 0) { ctx.save(); ctx.globalAlpha = 0.6; P4.contact(ctx, 740, 916, 150, 28, 0.45, '#8a7050'); ctx.restore(); }
        FR.hero(ctx, A.x, A.y, s, 'side', 3, t < t0 + d ? ph : 0.98, t, { dir: -1, rot: pr * -1, lift: Math.max(0, 900 - A.y) * (t < t1 ? 1 : 0), L: LT.L, rim: 'rgba(255,232,196,0.9)', castX: 50, shC: '#8a7050', shadowA: 0.4, throat: 0.4 });
        FR.flour(ctx, 740, 900, t, t1 - 0.012); }
    // frog C hauls itself over the near rim: front legs on the wood, back legs kicking, then tips in
    // V5: (now over the far rim, clear of the caption band) head first, back legs still kicking outside the tub
    {   const u = clamp((t - 15.70) / 0.38), x = 760 - 26 * u, y = 532 + 46 * easeOut(u, 2), rot = lerp(1.0, 0.35, u);
        FR.hero(ctx, x, y, 1.45, 'side', 8, 0.62 + 0.3 * u, t, { dir: -1, rot: -rot, cast: false, shadowA: 0, L: LT.L, rim: 'rgba(255,232,196,0.9)' }); }
    // frog D sits on the far rim, watching
    FR.hero(ctx, 400, 548, 1.12, 'side', 9, 0.98, t, { dir: 1, L: LT.L, rim: 'rgba(255,232,196,0.9)', castX: 40, shadowA: 0.5, throat: 0.5 + 0.5 * Math.sin(t * 9 + 1), look: [-0.2, 0.3] });
    ctx.restore();
};
F5.shot(FR.T.f3, FR.T.f3b, FR.shotF3a, { grade: 'rgba(110,70,30,0.14)', vig: 0.5, grain: 0.06 });

// F3b 16.119-16.567: at the height of the bed: frogs on the linen and in the curve of the headrest, one climbing the
// bull's-foot leg, one leaping up onto the bed on the hat (16.343); a shaft of light from the high window
FR.LB = QT.lit(0.45, '#ffdcae', '#33263a', '#ffe8c8', { rimK: 0.85, rimA: 0.6 });
FR.bedBGPaint = x => {
    const Lw = FR.LB.Lw;
    // the bedroom wall: plaster above a red dado, a niche with a lamp
    P4.paint(x, [0, 0, W, 1320], [P4.poly([[0, 0], [W, 0], [W, 1320], [0, 1320]])], '#d8c09a', W4.look(Lw, { tex: 'plaster', texA: 0.7, texS: 1.1, core: 0, occ: 0, hi: 0, inkW: 0, form: 0.2 }));
    P4.texAtop(x, 'wash', 0.35, 'soft-light', 1.4);
    x.fillStyle = '#a85634'; x.fillRect(0, 780, W, 540); x.fillStyle = '#1e1612'; x.fillRect(0, 770, W, 10); x.fillStyle = '#2e5a8a'; x.fillRect(0, 788, W, 7);
    P4.texAtop(x, 'plaster', 0.3, 'overlay', 1.3);
    QT.lotusBand(x, 0, W, 380, 64);
    // the floor: beaten earth, darker under the bed
    x.fillStyle = lg(x, 0, 1300, 0, H, [[0, '#9a7a58'], [1, '#6a4e38']]); x.fillRect(0, 1300, W, H - 1300);
    P4.texAtop(x, 'sand', 0.4, 'overlay', 0.5);
    x.fillStyle = 'rgba(30,18,14,0.6)'; x.fillRect(0, 1298, W, 5);
    x.save(); x.globalCompositeOperation = 'multiply'; x.fillStyle = lg(x, 0, 1010, 0, 1420, [[0, 'rgba(60,40,40,0.75)'], [1, 'rgba(90,60,60,0.1)']]); x.fillRect(-20, 1010, 960, 410); x.restore();
    // the bed: the far rail, the bull's-foot legs on drums, the near rail, the linen with its blue-striped hem
    const look = W4.look(Lw, { tex: 'wood', texA: 0.45, texS: 0.7, core: 0.55, coreBlur: 10, hi: 0.35, hiBlur: 5 });
    const legP = (lx) => P4.path([[lx - 22, 1010], [lx + 22, 1010], [lx + 20, 1080], [lx + 12, 1140], [lx + 16, 1200], [lx + 30, 1246], [lx + 34, 1272], [lx - 26, 1276], [lx - 30, 1240], [lx - 14, 1196], [lx - 12, 1140], [lx - 20, 1080]], true, 0.35);
    for (const lx of [126, 830]) { P4.contact(x, lx + 4, 1302, 60, 10, 0.55);
        P4.paint(x, [lx - 60, 990, lx + 60, 1310], [legP(lx)], '#8a5a30', look, a => { a.strokeStyle = 'rgba(60,34,16,0.55)'; a.lineWidth = 2; for (let k = 0; k < 4; k++) { a.beginPath(); a.moveTo(lx - 16, 1030 + k * 14); a.lineTo(lx + 16, 1030 + k * 14); a.stroke(); } });
        P4.paint(x, [lx - 60, 1260, lx + 60, 1310], [P4.path([[lx - 34, 1272], [lx + 38, 1272], [lx + 40, 1300], [lx - 36, 1300]], true, 0.2)], '#6a4024', look); }
    P4.paint(x, [-40, 960, 1000, 1030], [P4.poly([[-40, 984], [900, 1000], [900, 1024], [-40, 1010]])], '#7a4c28', look);
    // the footboard at the foot end: a panel with an inlaid lotus
    P4.paint(x, [860, 560, 1010, 1030], [P4.path([[880, 1020], [876, 620], [900, 590], [970, 598], [990, 630], [986, 1020]], true, 0.2)], '#9a6838', look, a => {
        a.strokeStyle = 'rgba(240,210,150,0.6)'; a.lineWidth = 3; a.strokeRect(898, 650, 70, 300);
        a.fillStyle = 'rgba(40,110,130,0.6)'; a.beginPath(); a.moveTo(933, 700); a.quadraticCurveTo(905, 760, 933, 820); a.quadraticCurveTo(961, 760, 933, 700); a.fill(); });
    // the linen: a thick pallet of folded sheets, sagging over the rail in soft folds
    const lin = P4.path([[-40, 846], [300, 856], [600, 866], [880, 878], [884, 992], [820, 1002], [700, 992], [560, 1000], [420, 990], [260, 998], [100, 988], [-40, 996]], true, 0.4);
    P4.paint(x, [-60, 820, 900, 1020], [lin], '#efe6d2', W4.look(Lw, { tex: 'linen', texA: 0.4, texS: 0.8, core: 0.45, coreBlur: 18, hi: 0.35, hiBlur: 12 }), a => {
        a.strokeStyle = 'rgba(140,120,100,0.4)'; a.lineWidth = 2.5; for (const fx of [120, 260, 420, 560, 700, 820]) { a.beginPath(); a.moveTo(fx, 890); a.quadraticCurveTo(fx + 14, 950, fx - 6, 996); a.stroke(); }
        a.strokeStyle = '#2e5a8a'; a.lineWidth = 6; a.beginPath(); a.moveTo(-40, 978); a.quadraticCurveTo(400, 988, 884, 978); a.stroke();
        a.strokeStyle = 'rgba(255,250,236,0.7)'; a.lineWidth = 3; a.beginPath(); a.moveTo(-40, 850); a.quadraticCurveTo(400, 858, 880, 880); a.stroke();
    });
    // the headrest: a curved support on a fluted stem, standing on the linen at the head end
    P4.paint(x, [70, 660, 300, 880], [P4.path([[110, 704], [150, 760], [176, 770], [170, 836], [140, 852], [236, 852], [206, 836], [200, 770], [226, 760], [266, 704], [250, 700], [188, 748], [126, 700]], true, 0.3)], '#c8a060', look, a => {
        a.strokeStyle = 'rgba(90,60,30,0.5)'; a.lineWidth = 2; for (let k = 0; k < 4; k++) { a.beginPath(); a.moveTo(178 + k * 6, 776); a.lineTo(178 + k * 6, 834); a.stroke(); } });
    P4.contact(x, 188, 852, 60, 8, 0.4);
};
// V5: the insert is framed closer: the set is painted at 1.6x into the cache (sharp), the frogs drawn live under the same zoom
FR.bedBG = () => W4.cache('FR_bedZ', W, H, x => { x.save(); x.translate(540, 960); x.scale(1.6, 1.6); x.translate(-480, -900); FR.bedBGPaint(x); x.restore(); });
FR.shotF3b = function (ctx, t, lt, dur) {
    const LT = FR.LB, L = LT.L, rim = 'rgba(255,232,196,0.9)';
    const z = 1 + 0.035 * smooth(clamp(lt / dur)), px = -14 * smooth(clamp(lt / dur));
    ctx.save(); ctx.translate(540 + px, 960); ctx.scale(z, z); ctx.translate(-540, -960);
    ctx.drawImage(FR.bedBG(), 0, 0);
    ctx.translate(540, 960); ctx.scale(1.6, 1.6); ctx.translate(-480, -900);
    // frogs under the bed in the shadow, and on the floor in front
    for (const [x, y, s, vi, d, ph] of [[300, 1290, 0.7, 4, 1, 0.98], [520, 1300, 0.62, 7, -1, 0.9], [980, 1420, 1.0, 2, -1, 0.98], [60, 1450, 1.05, 9, 1, 0.95]]) FR.draw(ctx, x, y, s, 'side', vi, ph, { dir: d, shadowA: 0.5, raw: true, ls: 'R' });
    // on the linen: one in the curve of the headrest, three on the sheet (each its own colour, size and turn)
    FR.hero(ctx, 196, 742, 0.74, 'side', 5, 0.98, t, { dir: 1, L, rim, cast: false, shadowA: 0.3, throat: 0.5 + 0.5 * Math.sin(t * 10), look: [0.4, -0.2] });
    FR.hero(ctx, 380, 862, 1.12, 'side', 1, 0.97, t, { dir: 1, L, rim, castX: -40, shadowA: 0.4, throat: 0.5 + 0.5 * Math.sin(t * 13 + 2), look: [0.5, -0.1] });
    FR.hero(ctx, 566, 870, 1.0, 'front', 7, 0.98, t, { L, rim, castX: -40, shadowA: 0.4, throat: 0.4 });
    // the leaper: up from the floor onto the foot of the bed, landing on the hat (16.343)
    {   const t1 = 16.343, d = 0.44, t0 = t1 - 0.7 * d, A = FROG.hopArc(t, t0, d, 700, 1330, 712, 880, 140), [ph, pr] = FR.air(A.ph);
        FR.hero(ctx, A.x, A.y, lerp(1.25, 1.1, A.fu), 'side', 8, t < t0 + d ? ph : 0.98, t, { dir: 1, rot: pr, lift: t < t1 ? Math.max(0, lerp(1330, 880, A.fu) - A.y) : 0, L, rim, castX: -40, shadowA: t > t1 ? 0.4 : 0.15 }); }
    // the climber on the head leg
    // V5: (the legs are out of the closer frame) one climbs the hanging hem of the sheet, paw over paw
    {   const u = clamp((t - 16.12) / 0.45), y = lerp(1100, 1006, easeOut(u, 1.6)), ph = 0.62 + 0.36 * ((u * 2.2) % 1);
        FR.hero(ctx, 268, y, 0.86, 'side', 0, ph, t, { dir: 1, rot: -Math.PI / 2 + 0.1, cast: false, shadowA: 0, L, rim }); }
    // V5: the near floor, in front of the bed: big frogs in the light, one turning to us, one hopping in on the hat 16.343
    FR.hero(ctx, 170, 1418, 1.2, 'side', 4, 0.97, t, { dir: 1, L, rim, castX: -44, shadowA: 0.55, throat: 0.5 + 0.5 * Math.sin(t * 11), seed: 71 });
    FR.hero(ctx, 470, 1462, 1.32, 'front', 2, 0.98, t, { L, rim, castX: -44, shadowA: 0.55, throat: 0.5 + 0.5 * Math.sin(t * 9 + 1), seed: 72 });
    {   const p = FR.hopPath(t, [960, 1450], 1.3, [{ t: 16.343, b: [776, 1420], d: 0.42, h: 110, s: 1.25 }]), [ph, pr] = FR.air(p.ph);
        FR.hero(ctx, p.x, p.y, p.s, 'side', 6, ph, t, { dir: -1, rot: -pr, lift: p.lift, L, rim, castX: -44, shadowA: 0.55, seed: 73 }); }
    // the window's light across the wall and the linen, dust in it
    P4.shaft(ctx, [980, -40], [1140, -40], [380, 1100], [620, 1120], '#ffdcae', 0.22, 57, t);
    for (let i = 0; i < 30; i++) { const r = rngFrom(800 + i), u = (r() + t * 0.05 * (0.5 + r())) % 1, xx = lerp(1060, 500, u) + (r() - 0.5) * 120, yy = lerp(0, 1100, u) + Math.sin(t + i) * 10; ctx.fillStyle = `rgba(255,240,210,${0.35 * r()})`; ctx.beginPath(); ctx.arc(xx, yy, 1.5 + r() * 2, 0, TAU); ctx.fill(); }
    ctx.restore();
};
F5.shot(FR.T.f3b, FR.T.f4, FR.shotF3b, { grade: 'rgba(80,60,60,0.14)', vig: 0.5, grain: 0.06 });

// ================================================================ F4 · PHARAOH'S THRONE (16.567-17.910)
// "and upon thy people, and upon all thy servants" (8:4). A 3/4 medium shot at the height of the dais, lit by the hall
// door on the left. Pharaoh sits facing left, his near hand on the armrest. A frog on the footstool crouches (16.79) and
// leaps onto the armrest beside his hand on the doum 17.015: he snatches the hand back to his chest and leans away, his
// eyes on it, and his lip curls. The camera eases back to show his feet: on the clap 17.463 a frog hops onto the
// footstool and he lifts his foot clear and snaps at the fan-bearer, who sweeps at the frogs; on the glissando
// (17.48-17.90) the frogs climb the dais one step per note.
// Figure space of the throne: (fx, fy) -> (TH.px + fx * s, TH.py + fy * s); fy = 0 is the footstool top (his soles).
FR.LH = QT.lit(-0.55, '#ffd8a4', '#2a1e2c', '#ffe6bc', { rimK: 0.9, rimA: 0.62 });
FR.TH = { px: 540, py: 1236, s: 1.22 };
FR.tP = (fx, fy) => [FR.TH.px + fx * FR.TH.s, FR.TH.py + fy * FR.TH.s];
FR.STEP = [1330, 1430, 1548, 1690];        // front edges (screen y) of the platform and the steps below it; floor below the last
FR.hallBG = () => W4.cache('FR_hall', W, H, x => {
    const Lw = FR.LH.Lw, gold = '#c8963c', P = FR.tP;
    // the back wall: painted plaster in the shade of the hall, a khekher frieze, glyph columns, a darker panel behind
    // the throne so his head reads against it
    P4.paint(x, [-20, -20, W + 20, 1200], [P4.poly([[-20, -20], [W + 20, -20], [W + 20, 1200], [-20, 1200]])], '#8a6e56', W4.look(Lw, { tex: 'plaster', texA: 0.55, texS: 1.0, core: 0, occ: 0, hi: 0, inkW: 0, form: 0.15 }));
    x.save(); x.globalCompositeOperation = 'multiply'; x.fillStyle = lg(x, 0, 0, W, 0, [[0, 'rgba(255,240,220,1)'], [0.35, 'rgba(200,170,170,1)'], [1, 'rgba(110,84,100,1)']]); x.fillRect(0, 0, W, 1200); x.restore();
    QT.khekher(x, 0, W, 96, 70); x.fillStyle = QT.GC.blue; x.fillRect(0, 166, W, 12); x.fillStyle = QT.GC.red; x.fillRect(0, 178, W, 6); x.fillStyle = gold; x.fillRect(0, 184, W, 5);
    x.save(); x.globalAlpha = 0.62; for (const cx of [330, 450, 790, 910]) QT.glyphColumn(x, cx, 380, 1090, 50 + cx, 1.0); x.restore();
    x.fillStyle = 'rgba(40,24,22,0.45)'; x.fillRect(560, 300, 190, 830);
    QT.serekh(x, 600, 720, 360, 120);
    x.fillStyle = '#4a3a3a'; x.fillRect(0, 1090, W, 80); x.fillStyle = QT.GC.red; x.fillRect(0, 1084, W, 6); x.fillStyle = gold; x.fillRect(0, 1080, W, 4);
    // the great door on the left: the sunlit court beyond, a palm, the white glare
    x.save(); x.beginPath(); x.rect(0, 410, 236, 760); x.clip();
    x.fillStyle = lg(x, 0, 410, 0, 1170, [[0, '#fff4dc'], [0.55, '#ffe8c4'], [1, '#f0d2a0']]); x.fillRect(0, 410, 236, 760);
    x.globalAlpha = 0.55; W4.pylon(x, 110, 1060, 0.3, Lw, { c: '#f2dcb8' }); W4.palm(x, 190, 1080, 0.42, 7, 0, { L: Lw }); x.globalAlpha = 1;
    x.fillStyle = 'rgba(255,250,236,0.6)'; x.fillRect(0, 1000, 236, 170); x.restore();
    P4.paint(x, [220, 380, 300, 1180], [P4.poly([[236, 1170], [236, 410], [288, 396], [288, 1170]])], '#6a4e3a', W4.look(Lw, { tex: 'plaster', texA: 0.4, core: 0.5, coreBlur: 10, hi: 0.4 }));
    P4.paint(x, [-20, 330, 320, 420], [P4.poly([[-20, 370], [300, 370], [310, 410], [-20, 410]])], '#7a5a44', W4.look(Lw, { tex: 'plaster', texA: 0.4, core: 0.5, coreBlur: 8 }));
    // the floor of the hall beside the dais: polished stone, the door's light lying on it
    x.fillStyle = lg(x, 0, 1170, 0, 1340, [[0, '#6a5444'], [1, '#4a3a30']]); x.fillRect(0, 1170, W, 170);
    x.save(); x.globalCompositeOperation = 'screen'; x.filter = 'blur(16px)'; x.fillStyle = 'rgba(255,214,160,0.55)'; x.beginPath(); x.moveTo(0, 1172); x.lineTo(236, 1172); x.lineTo(700, 1330); x.lineTo(0, 1330); x.closePath(); x.fill(); x.restore(); x.filter = 'none';
    x.save(); x.globalAlpha = 0.25; x.fillStyle = '#ffe8c4'; x.fillRect(20, 1176, 200, 60); x.restore();
    // a lamp stand and a flabellum standard behind the throne (right)
    FR.lampTop = QT.lampStand(x, 760, 1180, 520, Lw); P4.contact(x, 760, 1180, 50, 6, 0.5);
    QT.flabellum(x, [690, 1176], [672, 640], Lw);
    // the dais: the platform's top and its stepped front, gilded edges, blue and red bands; the door's light across it
    const look = W4.look(Lw, { tex: 'plaster', texA: 0.45, texS: 0.8, core: 0.3, coreBlur: 20, occ: 0.3, hi: 0.25 });
    const S = FR.STEP;
    P4.paint(x, [-20, 1200, W + 20, S[0] + 4], [P4.poly([[-20, S[0]], [-20, 1236], [W + 20, 1224], [W + 20, S[0]]])], '#b8a080', look);
    for (let k = 0; k < S.length - 1; k++) {
        const y0 = S[k], y1 = S[k + 1], tr = 24 + k * 10;     // the riser below edge k, then the tread of the next step
        P4.paint(x, [-20, y0 - 4, W + 20, y1 + 4], [P4.poly([[-20, y0], [W + 20, y0], [W + 20, y1 - tr], [-20, y1 - tr]])], '#9a8066', look, a => {
            a.fillStyle = QT.GC.blue; a.fillRect(-20, y0 + 10, W + 40, 6 + k * 2); a.fillStyle = QT.GC.red; a.fillRect(-20, y0 + 18 + k * 2, W + 40, 4 + k);
            a.fillStyle = 'rgba(40,24,16,0.35)'; a.fillRect(-20, y1 - tr - 10, W + 40, 10);
        });
        P4.paint(x, [-20, y1 - tr - 2, W + 20, y1 + 2], [P4.poly([[-20, y1 - tr], [W + 20, y1 - tr], [W + 20, y1], [-20, y1]])], '#c8b090', look);
        x.fillStyle = gold; x.fillRect(-20, y0 - 3, W + 40, 5); x.fillStyle = 'rgba(255,240,200,0.55)'; x.fillRect(-20, y0 - 3, W + 40, 2);
    }
    x.fillStyle = gold; x.fillRect(-20, S[S.length - 1] - 3, W + 40, 5);
    x.fillStyle = lg(x, 0, S[S.length - 1], 0, H, [[0, '#5a4636'], [1, '#2a2018']]); x.fillRect(0, S[S.length - 1] + 2, W, H - S[S.length - 1]);
    x.save(); x.globalCompositeOperation = 'screen'; x.filter = 'blur(26px)'; x.fillStyle = 'rgba(255,210,150,0.28)'; x.beginPath(); x.moveTo(-20, 1240); x.lineTo(500, 1240); x.lineTo(980, H); x.lineTo(-20, H); x.closePath(); x.fill(); x.restore(); x.filter = 'none';
    x.save(); x.globalCompositeOperation = 'multiply'; x.fillStyle = lg(x, 0, 1400, 0, H, [[0, 'rgba(90,70,90,0)'], [1, 'rgba(60,40,60,0.7)']]); x.fillRect(0, 1400, W, H - 1400); x.restore();
    // ---- the throne, its far parts: the back panel (seen at an angle), the cushion, the far armrest, the far legs
    const bp = [P(36, -638), P(140, -666), P(150, -224), P(44, -216)];
    P4.paint(x, [P(30, -678)[0], P(30, -678)[1], P(160, -208)[0], P(160, -208)[1]], [P4.path(bp, true, 0.08)], gold, W4.look(Lw, { tex: 'wood', texA: 0.3, core: 0.6, coreBlur: 14, hi: 0.7, hiBlur: 8, inkW: 1.4 }), a => {
        // the inlaid feathers of the backrest: rows of blue, turquoise and red scales in a gold frame
        const cols = [QT.GC.blue, QT.GC.turq, QT.GC.red];
        for (let r = 0; r < 14; r++) for (let c = 0; c < 4; c++) { const u = (c + 0.5 + (r % 2) * 0.5) / 4.5, v = 0.08 + r / 15;
            const p = P4.v(P4.v(bp[0], bp[1], u), P4.v(bp[3], bp[2], u), v); a.fillStyle = cols[(r + c) % 3]; a.beginPath(); a.ellipse(p[0], p[1], 9, 12, 0, 0, Math.PI); a.fill(); }
        a.strokeStyle = 'rgba(255,236,190,0.7)'; a.lineWidth = 3; a.beginPath(); a.moveTo(bp[0][0], bp[0][1]); a.lineTo(bp[1][0], bp[1][1]); a.stroke();
    });
    // the side edge of the backrest (its thickness, in shade)
    P4.paint(x, [bp[1][0] - 4, bp[1][1] - 4, bp[1][0] + 40, bp[2][1] + 4], [P4.poly([bp[1], [bp[1][0] + 22, bp[1][1] + 14], [bp[2][0] + 20, bp[2][1] + 6], bp[2]])], '#8a5a24', W4.look(Lw, { tex: 'wood', texA: 0.3, core: 0.4 }));
    // the far legs (dark, behind) and the seat's front rail
    QT.lionLeg(x, P(-118, 0)[0], P(0, -234)[1], P(0, 16)[1], -1, false, Lw, '#7a5a2a');
    QT.lionLeg(x, P(150, 0)[0], P(0, -224)[1], P(0, 6)[1], 1, true, Lw, '#6a4a22');
    P4.paint(x, [P(-140, 0)[0], P(0, -252)[1], P(60, 0)[0], P(0, -208)[1]], [P4.poly([P(-136, -244), P(40, -234), P(44, -214), P(-134, -222)])], gold, W4.look(Lw, { tex: 'wood', texA: 0.3, core: 0.6, coreBlur: 8, hi: 0.7 }), a => {
        for (let i = 0; i < 9; i++) { const p = P(-126 + i * 19, -192); a.fillStyle = i % 2 ? QT.GC.blue : QT.GC.red; a.fillRect(p[0], p[1] - 4, 12, 8); } });
    // the cushion on the seat (linen over a stuffed pad)
    P4.paint(x, [P(-150, 0)[0], P(0, -298)[1], P(150, 0)[0], P(0, -224)[1]], [P4.path([P(-134, -248), P(-120, -274), P(0, -284), P(120, -274), P(128, -244), P(0, -236)], true, 0.45)], '#efe6d2', W4.look(Lw, { tex: 'linen', texA: 0.45, core: 0.5, coreBlur: 10, hi: 0.4 }));
    // the footstool: a low gilded box, its front painted with the bound enemies (the "nine bows" as a band of bows)
    const fs = [P(-310, -10), P(-40, -16), P(-26, 4), P(-298, 10)];
    P4.paint(x, [fs[0][0] - 10, fs[1][1] - 10, fs[2][0] + 10, P(0, 70)[1]], [P4.poly([fs[0], fs[1], fs[2], fs[3]])], '#d8b46a', W4.look(Lw, { tex: 'wood', texA: 0.3, core: 0.3, hi: 0.6 }));
    P4.paint(x, [fs[3][0] - 10, fs[3][1] - 4, fs[2][0] + 10, P(0, 70)[1]], [P4.poly([fs[3], fs[2], P(-26, 62), P(-298, 64)])], '#3a2a20', W4.look(Lw, { tex: 'wood', texA: 0.4, core: 0.5, coreBlur: 8, hi: 0.3 }), a => {
        a.strokeStyle = gold; a.lineWidth = 3; a.strokeRect(fs[3][0] + 6, fs[3][1] + 8, fs[2][0] - fs[3][0] - 12, P(0, 56)[1] - fs[3][1] - 8);
        a.lineWidth = 2.4; for (let i = 0; i < 9; i++) { const c = P(-280 + i * 29, 36); a.beginPath(); a.arc(c[0], c[1] + 14, 15, Math.PI * 1.15, Math.PI * 1.85); a.stroke(); a.beginPath(); a.moveTo(c[0] - 12, c[1] + 6); a.lineTo(c[0] + 12, c[1] + 6); a.stroke(); }
    });
    x.fillStyle = 'rgba(255,240,200,0.6)'; x.fillRect(fs[3][0], fs[3][1] - 1, fs[2][0] - fs[3][0], 2.5);
    P4.contact(x, P(-170, 0)[0], P(0, 66)[1], 200, 12, 0.55);
});
// the near side of the throne (drawn over him): the armrest with its papyrus-scroll end on a front post, the seat rail,
// the sema-tawy openwork under the seat (the lung and windpipe bound with papyrus and lotus), the near lion legs
FR.thrNear = () => W4.cache('FR_thrNear', W, H, x => {
    const Lw = FR.LH.Lw, gold = '#c8963c', P = FR.tP;
    const lookG = W4.look(Lw, { tex: 'wood', texA: 0.28, core: 0.6, coreBlur: 10, hi: 0.75, hiBlur: 6, inkW: 1.4 });
    // the openwork between the near legs, under the seat
    {   const c = P(30, -150), bx = [P(-80, -214), P(150, -208)];
        x.save(); x.strokeStyle = gold; x.lineCap = 'round';
        x.lineWidth = 9; x.beginPath(); x.moveTo(c[0], P(0, -210)[1]); x.lineTo(c[0], P(0, -78)[1]); x.stroke();
        x.fillStyle = gold; x.beginPath(); x.ellipse(c[0], c[1] + 12, 18, 26, 0, 0, TAU); x.fill();
        x.lineWidth = 6; for (const sd of [-1, 1]) { x.beginPath(); x.moveTo(c[0], c[1] + 10); x.quadraticCurveTo(c[0] + sd * 70, c[1] + 4, c[0] + sd * 108, c[1] - 40); x.stroke();
            x.fillStyle = sd < 0 ? '#e8dcb0' : '#5aa080'; x.beginPath(); x.ellipse(c[0] + sd * 112, c[1] - 46, 14, 9, sd * 0.6, 0, TAU); x.fill(); }
        x.lineWidth = 8; x.strokeStyle = '#a8782a'; x.beginPath(); x.moveTo(...P(-86, -82)); x.lineTo(...P(160, -78)); x.stroke();
        x.restore(); P4.contact(x, c[0], P(0, 18)[1], 160, 10, 0.35); }
    QT.lionLeg(x, P(-94, 0)[0], P(0, -224)[1], P(0, 30)[1], -1, false, Lw, gold);
    QT.lionLeg(x, P(168, 0)[0], P(0, -218)[1], P(0, 18)[1], 1, true, Lw, '#b8862a');
    // the seat rail: gilded, inlaid blue and red
    P4.paint(x, [P(-130, 0)[0], P(0, -252)[1], P(200, 0)[0], P(0, -208)[1]], [P4.poly([P(-120, -242), P(186, -236), P(188, -214), P(-118, -218)])], gold, lookG, a => {
        for (let i = 0; i < 12; i++) { const p = P(-108 + i * 24, -191); a.fillStyle = i % 2 ? QT.GC.blue : QT.GC.red; a.fillRect(p[0], p[1] - 5, 16, 10); } });
    // the front post under the armrest's scroll, and a brace back to the seat rail
    P4.paint(x, [P(-200, 0)[0], P(0, -368)[1], P(-120, 0)[0], P(0, -208)[1]], [P4.poly([P(-186, -354), P(-170, -354), P(-160, -234), P(-178, -234)])], gold, lookG);
    // the cushion's near bolster, bulging over the seat rail: striped linen, tasselled
    P4.paint(x, [P(-170, 0)[0], P(0, -290)[1], P(200, 0)[0], P(0, -220)[1]], [P4.path([P(-150, -262), P(-140, -282), P(0, -286), P(150, -282), P(178, -266), P(170, -244), P(0, -238), P(-140, -242)], true, 0.45)], '#e8dcc4', W4.look(Lw, { tex: 'linen', texA: 0.45, core: 0.55, coreBlur: 10, hi: 0.4, inkW: 1.2 }), a => {
        for (let i = 0; i < 7; i++) { const p0 = P(-130 + i * 46, -284), p1 = P(-130 + i * 46, -240); a.strokeStyle = i % 2 ? 'rgba(36,72,154,0.55)' : 'rgba(168,58,38,0.5)'; a.lineWidth = 6; a.beginPath(); a.moveTo(p0[0], p0[1]); a.lineTo(p1[0] + 4, p1[1]); a.stroke(); } });
    for (const fx of [-150, 172]) { const p = P(fx, -252); x.strokeStyle = '#c8963c'; x.lineWidth = 4; x.beginPath(); x.moveTo(p[0], p[1]); x.lineTo(p[0] - 4, p[1] + 34); x.stroke(); x.fillStyle = QT.GC.red; x.beginPath(); x.ellipse(p[0] - 4, p[1] + 40, 6, 10, 0, 0, TAU); x.fill(); }
    // the armrest: a rounded gilded bar ending in a scroll at the front
    const ar = P4.path([P(-206, -360), P(-190, -376), P(180, -364), P(186, -350), P(176, -340), P(-188, -348), P(-210, -350)], true, 0.3);
    P4.paint(x, [P(-230, 0)[0], P(0, -398)[1], P(200, 0)[0], P(0, -328)[1]], [ar], '#d6a646', lookG, a => {
        a.strokeStyle = 'rgba(255,244,210,0.8)'; a.lineWidth = 3; a.beginPath(); a.moveTo(...P(-190, -374)); a.lineTo(...P(178, -362)); a.stroke();
        a.strokeStyle = 'rgba(90,60,20,0.6)'; a.lineWidth = 2; const sc = P(-200, -356); a.beginPath(); a.arc(sc[0], sc[1], 9, 0, Math.PI * 1.6); a.stroke();
        for (let i = 0; i < 9; i++) { const p = P(-160 + i * 36, -320); a.fillStyle = i % 2 ? 'rgba(36,72,154,0.8)' : 'rgba(168,58,38,0.7)'; a.fillRect(p[0], p[1], 14, 5); }
    });
});
// ---------------------------------------------------------------- F4 people
// Pharaoh (fd -1, a near profile): armR is the near arm on the armrest, armL the far hand with the crook at his chest
FR.phPose4 = (() => {
    const rest = [-104, -388];
    const base = { fd: -1, yaw: -0.42, lean: 0.06, bend: 0.06, hipY: -300, shrug: 0.05, legL: { f: [-200, 0], bend: 1 }, legR: { f: [-140, 0], bend: 1 },
        armR: { w: rest, hand: 'relax', bend: -1, ha: -0.3, front: true }, armL: { w: [-176, -318], hand: 'grip', bend: -1, front: true },
        head: { ex: { yaw: -0.34, pitch: -0.06, lookX: -0.55, lookY: 0.0, browDown: 0.45, press: 0.45 } } };
    const notice = Object.assign({}, base, { head: { ex: { yaw: -0.32, pitch: 0.06, lookX: -0.45, lookY: 0.6, browDown: 0.25, browIn: 0.35, press: 0.3 } } });
    const snatch = Object.assign({}, base, { lean: -0.13, bend: -0.04, shrug: 0.75, x: 8,
        armR: { w: K => P4.add(K.at(30, 178), [20, 0]), hand: 'cup', bend: -1, ha: -0.6, front: true },
        head: { dy: -5, ex: { yaw: -0.2, pitch: -0.14, lookX: -0.7, lookY: 0.7, wide: 0.75, browUp: 0.7, browIn: 0.8, jaw: 0.24, breath: 1 } } });
    const curl = Object.assign({}, snatch, { lean: -0.09, shrug: 0.45,
        armR: { w: K => P4.add(K.at(26, 160), [26, 6]), hand: 'fist', bend: -1, ha: -0.35, front: true },
        head: { dy: -2, ex: { yaw: -0.12, pitch: -0.14, lookX: -0.85, lookY: 0.75, asym: 1, lift: 1, nostril: 1, frown: 0.5, squint: 0.55, browDown: 0.9, browIn: 1, jaw: 0.08 } } });
    const lift = Object.assign({}, curl, { lean: -0.15, shrug: 0.5, legR: { f: [-116, -80], bend: 1 },
        armL: { w: [-270, -430], hand: 'grip', bend: -1, ha: -0.2, front: true },
        head: { dy: -3, ex: { yaw: -0.36, pitch: 0.02, lookX: -0.8, lookY: 0.35, asym: 0.5, lift: 0.4, nostril: 0.7, frown: 0.9, browDown: 0.85, browIn: 1, jaw: 0.36, wide: 0.3 } } });
    const hold = Object.assign({}, lift, { legR: { f: [-120, -68], bend: 1 }, armL: { w: [-200, -400], hand: 'grip', bend: -1, ha: -0.1, front: true },
        head: { dy: -2, ex: { yaw: -0.26, pitch: 0.1, lookX: -0.6, lookY: 0.75, asym: 0.9, lift: 0.9, nostril: 1, frown: 0.6, squint: 0.4, browDown: 0.8, browIn: 1, jaw: 0.06 } } });
    const seq = [[16.50, base], [16.74, base], [16.86, notice], [17.03, notice], [17.10, snatch], [17.24, curl], [17.40, curl], [17.475, lift], [17.66, lift], [17.82, hold]];
    return t => HU.seq(seq, t);
})();
// the crook (heqa) in his far hand: a short rod banded blue and gold, hooked at the top (figure units)
FR.crook = function (c, g, ang) {
    const d = [Math.sin(ang), -Math.cos(ang)], n = P4.perp(d), top = P4.add(g, P4.mul(d, 150)), bot = P4.sub(g, P4.mul(d, 120));
    c.save(); c.lineCap = 'butt';
    for (let i = 0; i < 12; i++) { const a = P4.v(bot, top, i / 12), b = P4.v(bot, top, (i + 1) / 12); c.strokeStyle = i % 2 ? '#2a4a9a' : '#d8a640'; c.lineWidth = 11; c.beginPath(); c.moveTo(a[0], a[1]); c.lineTo(b[0], b[1]); c.stroke(); }
    c.lineCap = 'round'; c.strokeStyle = '#d8a640'; c.lineWidth = 11; c.beginPath(); c.moveTo(top[0], top[1]);
    const h1 = P4.add(top, P4.add(P4.mul(d, 34), P4.mul(n, 6))), h2 = P4.add(top, P4.add(P4.mul(d, 30), P4.mul(n, 40))), h3 = P4.add(top, P4.add(P4.mul(d, 4), P4.mul(n, 44)));
    c.bezierCurveTo(h1[0], h1[1], h2[0], h2[1], h3[0], h3[1]); c.stroke();
    c.strokeStyle = 'rgba(255,240,200,0.6)'; c.lineWidth = 3; c.beginPath(); c.moveTo(bot[0] - n[0] * 3, bot[1] - n[1] * 3); c.lineTo(top[0] - n[0] * 3, top[1] - n[1] * 3); c.stroke();
    c.restore();
};
// the fan-bearer in the bright doorway: he sweeps the frogs back out of the door with his long ostrich-feather fan
FR.fanA = t => { const k = [[16.4, -2.6], [16.52, -2.9], [16.78, -0.75], [17.0, -2.85], [17.25, -0.8], [17.46, -2.9], [17.58, -1.1], [17.69, -2.85], [17.80, -1.2], [17.92, -2.85]];
    if (t <= k[0][0]) return k[0][1]; for (let i = 1; i < k.length; i++) if (t < k[i][0]) return lerp(k[i - 1][1], k[i][1], smooth((t - k[i - 1][0]) / (k[i][0] - k[i - 1][0]))); return k[k.length - 1][1]; };
FR.servPose4 = t => {
    const a = FR.fanA(t), d = [Math.sin(a), -Math.cos(a)], B = [-10, -600], dn = clamp((-a - 0.75) / 2.1);
    return { fd: -1, yaw: -0.28, lean: 0.06 + 0.2 * dn, bend: 0.05 + 0.14 * dn, hipY: -442 + 30 * dn, legL: { f: [-74, 0] }, legR: { f: [64, 0] },
        armR: { w: P4.add(B, P4.mul(d, -20)), hand: 'grip', bend: dn > 0.5 ? -1 : 1, front: true }, armL: { w: P4.add(B, P4.mul(d, 130)), hand: 'grip', bend: dn > 0.5 ? 1 : -1, front: true },
        head: { ex: { yaw: -0.3, pitch: 0.15 + 0.25 * dn, lookX: -0.5, lookY: 0.4 + 0.4 * dn, browIn: 0.7, browDown: 0.4, press: 0.5, jaw: 0.08 } } };
};
// ---------------------------------------------------------------- F4 frogs
// the climbers on the dais: each sits on a step and hops up one riser at its own moments (a riq or hat note while the
// shot opens, one glissando note each at the end); different sizes, colours, views and turns
FR.F4C = (() => {
    const S = FR.STEP, gl = (BM.events.gliss || []).map(e => typeof e === 'number' ? e : e.t), L = [];
    const notes = [16.683, 16.791, 16.906, 17.130, 17.239, 17.354];
    for (let i = 0; i < 16; i++) {
        const r = rngFrom(8800 + i * 3.7), k0 = 1 + Math.floor(r() * 3), x = 40 + ((i * 0.618034 + r() * 0.2) % 1) * 1000;
        if (x > 130 && x < 420 && k0 === 1) continue;
        const ys = k => k === 0 ? S[0] - 10 - r() * 40 : k < S.length ? S[k] - 22 - k * 8 + r() * 10 : S[S.length - 1] + 60 + r() * 120;
        const hops = [], pts = [[x, ys(k0)]]; let k = k0, px = x;
        const first = notes[Math.floor(r() * notes.length)] - 0.012;
        if (r() < 0.7) { hops.push(first - 0.16 * 0.46); k--; px += (r() - 0.5) * 60; pts.push([px, ys(k)]); }
        const g = gl[i % gl.length] - 0.012; if (k > 0) { hops.push(g - 0.16 * 0.4 - (hops.length ? 0 : 0)); k--; px += (r() - 0.5) * 50; pts.push([px, ys(k)]); }
        L.push({ pts, hops, vi: (i * 7 + 3) % FR.NV, dir: r() < 0.5 ? -1 : 1, view: r() < 0.25 ? 'front' : 'side', rot: (r() - 0.5) * 0.14, sk: 0.86 + r() * 0.3, ph: r(), seed: i });
    }
    return L;
})();
FR.f4Scale = y => lerp(0.62, 1.22, clamp((y - 1240) / 560));
FR.f4Frog = function (ctx, f, t) {
    let p = f.pts[0], ph = 0.9 + 0.08 * (0.5 + 0.5 * Math.sin(t * 3 + f.ph * 9)), lift = 0, x = p[0], y = p[1], gy = p[1];
    for (let i = 0; i < f.hops.length; i++) {
        const a = f.pts[i], b = f.pts[i + 1], d = i === f.hops.length - 1 && f.hops[i] > 17.4 ? 0.4 : 0.46;
        if (t >= f.hops[i]) { const A = FROG.hopArc(t, f.hops[i], d, a[0], a[1], b[0], b[1], 40 + (a[1] - b[1]) * 0.9);
            if (t < f.hops[i] + d) { x = A.x; y = A.y; ph = A.ph; gy = lerp(a[1], b[1], A.fu); lift = gy - y; } else { x = b[0]; y = b[1]; gy = y; ph = 0.98; lift = 0; } }
    }
    const s = FR.f4Scale(gy) * f.sk;
    FR.draw(ctx, x, y, s, f.view, f.vi, ph, { dir: f.dir, rot: lift > 2 ? 0 : f.rot, lift, shadowA: 0.55, sx: f.view === 'side' ? 0.92 : 1 });
};
// the hero: on the footstool, crouches (16.79), leaps onto the armrest by his hand on the doum 17.015
FR.f4Hero = function (ctx, t) {
    const LT = FR.LH, a = FR.tP(-70, -2), b = FR.tP(-222, -374), t1 = 17.015 - 0.012, d = 0.5, t0 = t1 - 0.7 * d;
    let x, y, ph, gy, s, lift = 0;
    if (t < t0) { x = a[0]; y = a[1]; gy = y; s = 0.92; ph = t < 16.74 ? 0.98 : lerp(0.0, 0.08, clamp((t - 16.74) / (t0 - 16.74))); }
    else if (t < t1) { const A = FROG.hopArc(t, t0, d, a[0], a[1], b[0], b[1], 150); x = A.x; y = A.y; ph = A.ph; gy = lerp(a[1], b[1], A.fu); lift = Math.max(0, gy - y); s = lerp(0.92, 0.88, A.fu); }
    else if (t < 17.52) { x = b[0]; y = b[1]; gy = y; s = 0.88; ph = Math.min(0.99, 0.7 + (t - t1) * 1.3); if (t > 17.44) ph = lerp(0.99, 1.08, (t - 17.44) / 0.08) % 1; }
    else { const c = FR.tP(-372, 44), A = FROG.hopArc(t, 17.52, 0.5, b[0], b[1], c[0], c[1], 90); x = A.x; y = A.y; ph = t < 18.0 ? A.ph : 0.98; gy = lerp(b[1], c[1], A.fu); lift = Math.max(0, gy - y); s = lerp(0.88, 1.0, A.fu); }
    const [ph2, pr] = FR.air(ph), dir = t < 17.52 ? 1 : -1;
    FR.hero(ctx, x, y, s, 'side', 1, ph2, t, { dir, rot: pr * dir, lift, L: LT.L, rim: 'rgba(255,232,190,0.9)', castX: 30, shadowA: t >= t1 ? 0.5 : 0.55, throat: 0.5 + 0.5 * Math.sin(t * 13), blink: Math.abs(t - 17.36) < 0.05 ? 1 : 0, look: [0.5, -0.4] });
};
// the second: off the step onto the footstool in front of his toes on the clap 17.463
FR.f4Stool = function (ctx, t) {
    const LT = FR.LH, a = [150, FR.STEP[1] - 30], b = FR.tP(-246, -4), t1 = 17.463 - 0.012, d = 0.46, t0 = t1 - 0.7 * d;
    let x = a[0], y = a[1], ph = 0.97, gy = a[1], lift = 0;
    if (t >= t0 && t < t1 + 0.3 * d) { const A = FROG.hopArc(t, t0, d, a[0], a[1], b[0], b[1], 120); x = A.x; y = A.y; ph = A.ph; gy = lerp(a[1], b[1], A.fu); lift = Math.max(0, gy - y); }
    else if (t >= t1) { x = b[0]; y = b[1]; gy = y; ph = Math.min(0.99, 0.7 + (t - t1) * 1.2); }
    const [ph2, pr] = FR.air(ph), s = lerp(1.0, 0.9, clamp((a[1] - gy) / (a[1] - b[1])));
    FR.hero(ctx, x, y, s, 'side', 7, ph2, t, { dir: 1, rot: pr, lift, L: LT.L, rim: 'rgba(255,232,190,0.9)', castX: 34, shadowA: 0.55, throat: 0.5 + 0.5 * Math.sin(t * 11 + 2) });
};
// one climbing the near front leg of the throne, paw over paw
FR.f4Leg = function (ctx, t) {
    const x = FR.tP(-94, 0)[0] - 30, ys = [1210, 1160, 1108, 1060], ts = [16.62, 16.95, 17.30, 17.62];
    let k = 0; while (k < ts.length - 1 && t > ts[k + 1]) k++;
    const u = clamp((t - ts[k]) / 0.26), y = k < ys.length - 1 ? lerp(ys[k], ys[k + 1], easeOut(u, 2)) : ys[k];
    FR.draw(ctx, x, y, 0.64, 'side', 6, u < 1 ? 0.62 + 0.3 * u : 0.95, { dir: 1, rot: -Math.PI / 2 + 0.08, shadow: false, raw: true });
};
FR.shotF4 = function (ctx, t, lt, dur) {
    const LT = FR.LH, T = FR.TH;
    // camera: medium on his upper body and the armrest for the landing, then it eases back (17.12-17.52) to show his
    // feet and the dais as he looks down at them; then a slow push on the glissando
    const k = smooth(clamp((t - 17.12) / 0.4)), z = lerp(1.22, 1.0, k) * (1 + 0.014 * smooth(clamp((t - 17.52) / 0.4))), cx = lerp(500, 540, k), cy = lerp(846, 960, k);
    ctx.save(); ctx.translate(540, 960); ctx.scale(z, z); ctx.translate(-cx, -cy);
    ctx.drawImage(FR.hallBG(), 0, 0);
    QT.lampFlame(ctx, FR.lampTop, t, 41, 1, 0.08 * Math.sin(t * 2), 1.1);
    // the frogs he sweeps back toward the door: they sit, then hop off to the left as the fan comes down
    for (const [x, y, vi, s, tg] of [[230, 1236, 2, 0.56, 16.52], [80, 1228, 8, 0.5, 17.0], [300, 1250, 4, 0.6, 17.46], [170, 1248, 0, 0.58, 17.0], [40, 1240, 6, 0.5, 17.69]]) {
        let px = x, py = y, ph = 0.94 + 0.04 * Math.sin(t * 4 + x), lift = 0, dir = 1;
        if (t > tg - 0.08) { const A = FROG.hopArc(t, tg - 0.08, 0.42, x, y, x - 170, y - 6, 60); px = A.x; py = A.y; ph = A.ph; lift = Math.max(0, lerp(y, y - 6, A.fu) - py); dir = -1; }
        FR.draw(ctx, px, py, s, 'side', vi, ph, { dir, lift, shadowA: 0.45, raw: t <= tg - 0.08 });
    }
    // the fan-bearer, against the bright doorway
    {   const [Lc, lx] = QT.layer('FR_srv', ctx);
        FR.human(lx, 150, 1214, 0.66, C4.servant, FR.servPose4, LT, t, { live: { seed: 3.3 }, props: (c, K, arms, st) => {
            if (st !== 'front') return; const lo = C5.grip(arms.R, K.D.hand), hi = C5.grip(arms.L, K.D.hand), d = P4.nrm(P4.sub(hi, lo));
            QT.flabellum(c, P4.sub(lo, P4.mul(d, 30)), P4.add(hi, P4.mul(d, 300)), LT.Lw); } }, 0.72, [-700, -1700, 700, 120]);
        FR.shadow(ctx, Lc, 1214, { a: 0.3, k: 0.12, skew: 0.8, blur: 6 });
        ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.drawImage(Lc, 0, 0); ctx.restore(); }
    // Pharaoh, his crook in the far hand
    FR.human(ctx, T.px, T.py, T.s, C4.pharaoh, FR.phPose4, LT, t, { live: { seed: 6.6, lagK: 0.8 }, props: (c, K, arms, st) => {
        if (st !== 'front') return; const A = arms.L, g = C5.grip(A, K.D.hand), fd = P4.nrm(P4.sub(A.Wr, A.E)), jab = smooth(clamp((t - 17.40) / 0.1)) * (1 - 0.5 * smooth(clamp((t - 17.7) / 0.2)));
        FR.crook(c, g, lerp(-0.55, Math.atan2(fd[0], -fd[1]), jab)); } }, 0.85, [-700, -1300, 500, 120]);
    ctx.drawImage(FR.thrNear(), 0, 0);
    FR.f4Leg(ctx, t);
    FR.f4Hero(ctx, t);
    // the climbers, depth sorted, then the one that jumps onto the footstool
    const cl = FR.F4C.slice().sort((a, b) => a.pts[0][1] - b.pts[0][1]);
    for (const f of cl) FR.f4Frog(ctx, f, t);
    FR.f4Stool(ctx, t);
    // the door's light across the hall, dust in it
    P4.shaft(ctx, [236, 420], [236, 1160], [1000, 1100], [1100, 1700], '#ffdcaa', 0.12, 61, t);
    ctx.restore();
    // a big frog right at the lens, soft, landing on the floor on the clap 17.463
    {   const t1 = 17.463 - 0.012, d = 0.5, t0 = t1 - 0.7 * d; if (t > t0) { const A = FROG.hopArc(t, t0, d, 1200, 1760, 930, 1830, 220), [ph, pr] = FR.air(t < t0 + d ? A.ph : 0.98);
        FR.hero(ctx, A.x, A.y, 1.9, 'side', 3, ph, t, { dir: -1, rot: -pr, blur: 5, bright: 0.75, cast: false, shadowA: 0.45, lift: Math.max(0, lerp(1760, 1830, A.fu) - A.y), L: LT.L, rim: 'rgba(255,226,180,0.6)' }); } }
};
F5.shot(FR.T.f4, FR.T.b, FR.shotF4, { grade: 'rgba(90,60,50,0.14)', vig: 0.5, grain: 0.06 });
