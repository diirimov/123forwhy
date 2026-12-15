// eg4_storm.js — the seventh plague's weather: a storm deck that rolls and lights from within, branching lightning,
// hail that falls, bounces, shatters and piles up, fire that runs along the ground, smoke and embers.
// Everything is a pure function of t (seeded hashes per stone, per flame, per puff); no state between frames.
const ST4 = { G: {} };

// ---------------------------------------------------------------- lightning
// envelope of one strike at t0: the main return stroke, two re-strokes, then nothing
ST4.strike = (t, t0) => {
    const d = t - t0; if (d < -0.005 || d > 0.55) return 0;
    return Math.max(Math.exp(-Math.max(0, d) / 0.04), 0.85 * Math.exp(-Math.abs(d - 0.1) / 0.025), 0.55 * Math.exp(-Math.abs(d - 0.22) / 0.03));
};
// a branching channel (midpoint displacement, then side branches that fork once more); cached per key
ST4.boltGeo = function (key, a, b, seed, o = {}) {
    if (ST4.G[key]) return ST4.G[key];
    const r = rngFrom(seed), segs = [];
    const chan = (p0, p1, w, depth) => {
        let pts = [p0, p1];
        for (let it = 0; it < 7; it++) {
            const np = [pts[0]];
            for (let i = 0; i < pts.length - 1; i++) {
                const p = pts[i], q = pts[i + 1], L = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1, n = [-(q[1] - p[1]) / L, (q[0] - p[0]) / L], off = (r() - 0.5) * L * (o.disp ?? 0.42);
                np.push([(p[0] + q[0]) / 2 + n[0] * off, (p[1] + q[1]) / 2 + n[1] * off], q);
            }
            pts = np;
        }
        segs.push({ pts, w });
        if (depth < 2) {
            const nb = depth === 0 ? (o.branches ?? 5) : 2;
            for (let k = 0; k < nb; k++) {
                const i = Math.floor((0.08 + r() * 0.7) * (pts.length - 1)), p = pts[i];
                const ang = Math.atan2(p1[1] - p0[1], p1[0] - p0[0]) + (r() < 0.5 ? -1 : 1) * (0.35 + r() * 0.7);
                const L = Math.hypot(p1[0] - p0[0], p1[1] - p0[1]) * (0.18 + r() * 0.3) * (depth ? 0.55 : 1);
                chan(p, [p[0] + Math.cos(ang) * L, p[1] + Math.sin(ang) * L], w * 0.42, depth + 1);
            }
        }
    };
    chan(a, b, 1, 0);
    return ST4.G[key] = segs;
};
ST4.bolt = function (ctx, segs, a, s = 1) {
    if (a <= 0.01) return;
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.lineJoin = 'round'; ctx.lineCap = 'round';
    for (const [lw, c, al] of [[30, '120,130,255', 0.12], [12, '170,180,255', 0.3], [5, '220,226,255', 0.7], [2, '255,255,255', 1]]) {
        for (const sg of segs) {
            ctx.strokeStyle = `rgba(${c},${al * a * (sg.w < 1 ? 0.75 : 1)})`; ctx.lineWidth = Math.max(0.8, lw * Math.sqrt(sg.w) * s);
            ctx.beginPath(); sg.pts.forEach((p, i) => i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])); ctx.stroke();
        }
    }
    ctx.restore();
};

// ---------------------------------------------------------------- storm deck
// a cloud canvas lit from within at (bx,by): the deck copy gets a radial light painted only where there is cloud
ST4.litDeck = function (ctx, img, x, y, flashes, o = {}) {
    const c = pooled('stDeck' + (o.k || ''), img.width, img.height), cx = c.getContext('2d');
    cx.setTransform(1, 0, 0, 1, 0, 0); cx.globalCompositeOperation = 'source-over'; cx.globalAlpha = 1; cx.clearRect(0, 0, c.width, c.height);
    cx.drawImage(img, 0, 0);
    cx.globalCompositeOperation = 'source-atop';
    for (const f of flashes) if (f.a > 0.01) {
        cx.fillStyle = rg(cx, f.x - x, f.y - y, 0, f.r, [[0, `rgba(240,240,255,${0.95 * f.a})`], [0.35, `rgba(180,190,255,${0.55 * f.a})`], [1, 'rgba(120,130,220,0)']]);
        cx.fillRect(0, 0, c.width, c.height);
    }
    if (o.under) { cx.fillStyle = o.under; cx.fillRect(0, 0, c.width, c.height); }
    ctx.drawImage(c, x, y);
};

// ---------------------------------------------------------------- hail
// o: t0 (start), n stones, period (respawn), x0,x1, yTop, ground(z,x) -> landing y, r(z) -> radius, v (px/s at z=1),
// wind (dx per px fallen), seed, until (stop spawning), shatter (fraction), surf: [[x0,x1,y,z0,z1]] roofs,
// a (alpha), c (stone colour)
ST4.hail = function (ctx, t, o) {
    const n = o.n || 300, P = o.period || 0.8, seed = o.seed || 1, wind = o.wind ?? 0.22, A = o.a ?? 1;
    ctx.save(); ctx.lineCap = 'round';
    for (let i = 0; i < n; i++) {
        const tl = t - o.t0 - hash(i * 1.37 + seed) * P; if (tl < 0) continue;
        const cyc = Math.floor(tl / P), lt = tl - cyc * P, h = k => hash(i * 7.31 + cyc * 13.7 + seed * 3.1 + k * 0.917);
        if (o.until != null && o.t0 + hash(i * 1.37 + seed) * P + cyc * P > o.until) continue;
        const z = h(1), rad = o.r ? o.r(z) : lerp(1.6, 7, z * z), v = (o.v || 2600) * lerp(0.55, 1.05, z);
        let x = lerp(o.x0 ?? -100, o.x1 ?? W + 100, h(2)), yG = o.ground(z, x);
        if (o.surf) for (const [sx0, sx1, sy, z0, z1] of o.surf) { const xl = x + wind * (sy - o.yTop); if (xl > sx0 && xl < sx1 && z >= z0 && z <= z1 && sy < yG) { yG = sy; break; } }
        const T = (yG - o.yTop) / v;
        if (lt < T) {          // falling: a round white stone with a short motion trail
            const y = o.yTop + v * lt, xx = x + wind * (y - o.yTop), L = v * (o.trail ?? 0.013), dx = wind * L, dy = L;
            const g = ctx.createLinearGradient(xx - dx, y - dy, xx, y);
            g.addColorStop(0, 'rgba(230,240,255,0)'); g.addColorStop(1, `rgba(236,244,255,${(0.3 + 0.3 * z) * A})`);
            ctx.strokeStyle = g; ctx.lineWidth = rad * 1.5; ctx.beginPath(); ctx.moveTo(xx - dx, y - dy); ctx.lineTo(xx, y); ctx.stroke();
            ctx.fillStyle = `rgba(200,214,236,${(0.75 + 0.25 * z) * A})`; ctx.beginPath(); ctx.arc(xx, y, rad, 0, TAU); ctx.fill();
            ctx.fillStyle = `rgba(255,255,255,${(0.8 + 0.2 * z) * A})`; ctx.beginPath(); ctx.arc(xx - rad * 0.25, y - rad * 0.25, rad * 0.62, 0, TAU); ctx.fill();
            continue;
        }
        const xl = x + wind * (yG - o.yTop), q = lt - T;
        if (h(3) < (o.shatter ?? 0.3) * (0.5 + z)) {   // shatter into chips that spray out and fall back
            if (q > 0.35) continue;
            const k = 1 - q / 0.35;
            for (let j = 0; j < 5; j++) {
                const ang = -Math.PI / 2 + (hash(i * 3.3 + j * 1.7 + cyc) - 0.5) * 2.6, sp = (140 + 220 * hash(j * 9.1 + i + cyc)) * (0.5 + z);
                const px = xl + Math.cos(ang) * sp * q + wind * 60 * q, py = yG + Math.sin(ang) * sp * q + 1400 * q * q;
                if (py > yG + 2) continue;
                ctx.fillStyle = `rgba(240,248,255,${0.85 * k * A})`; ctx.beginPath(); ctx.arc(px, py, rad * 0.38, 0, TAU); ctx.fill();
            }
            continue;
        }
        const bt = 0.16 + 0.22 * z;            // bounce: one arc, then the stone rests until it melts into the pile
        if (q < bt) {
            const u = q / bt, hb = (14 + 46 * h(4)) * z * z + 4;
            const px = xl + (h(5) - 0.3) * 70 * z * u + wind * 40 * u, py = yG - 4 * hb * u * (1 - u);
            ctx.fillStyle = `rgba(244,250,255,${0.9 * A})`; ctx.beginPath(); ctx.ellipse(px, py, rad * 0.85, rad * 0.75, 0, 0, TAU); ctx.fill();
            ctx.fillStyle = `rgba(150,170,200,${0.5 * A})`; ctx.beginPath(); ctx.ellipse(px + rad * 0.2, py + rad * 0.25, rad * 0.5, rad * 0.35, 0, 0, TAU); ctx.fill();
        } else if (q < bt + 0.5) {
            const px = xl + (h(5) - 0.3) * 70 * z + wind * 40, k = 1 - (q - bt) / 0.5;
            ctx.fillStyle = `rgba(240,246,255,${0.85 * k * A})`; ctx.beginPath(); ctx.ellipse(px, yG, rad * 0.9, rad * 0.55, 0, 0, TAU); ctx.fill();
        }
    }
    ctx.restore();
};
// the white pellets that pile up: m seeded stones on a surface, each appears at its own time between t0 and t1
// pos(j) -> [x, y, z]
ST4.pile = function (ctx, t, t0, t1, m, seed, pos, o = {}) {
    if (t < t0) return;
    ctx.save();
    for (let j = 0; j < m; j++) {
        const ta = lerp(t0, t1, Math.pow(hash(j * 2.71 + seed), 0.8)); if (t < ta) continue;
        const [x, y, z] = pos(j), rad = (o.r ? o.r(z) : lerp(1.4, 5.2, z)) * (0.6 + 0.6 * hash(j * 5.3 + seed)), pop = Math.min(1, (t - ta) / 0.08);
        ctx.fillStyle = `rgba(60,70,100,${0.35 * pop})`; ctx.beginPath(); ctx.ellipse(x + rad * 0.3, y + rad * 0.3, rad, rad * 0.5, 0, 0, TAU); ctx.fill();
        ctx.fillStyle = `rgba(232,240,252,${0.92 * pop})`; ctx.beginPath(); ctx.ellipse(x, y, rad, rad * 0.62, 0, 0, TAU); ctx.fill();
        ctx.fillStyle = `rgba(255,255,255,${0.9 * pop})`; ctx.beginPath(); ctx.ellipse(x - rad * 0.3, y - rad * 0.18, rad * 0.35, rad * 0.22, 0, 0, TAU); ctx.fill();
    }
    ctx.restore();
};
// one big stone hitting something on a beat: the stone arriving (last 0.12 s), the burst of ice, fragments of what it
// hit (mud plaster, straw, pottery), a puff
ST4.impact = function (ctx, t, te, x, y, s, o = {}) {
    const d = t - te;
    if (d < -0.12 || d > 1.1) return;
    ctx.save();
    if (d < 0) {     // the stone coming in
        const u = -d / 0.12, sx = x - (o.wind ?? 0.22) * 2600 * 0.12 * u, sy = y - 2600 * 0.12 * u, L = 70;
        const g = ctx.createLinearGradient(sx - 0.22 * L, sy - L, sx, sy); g.addColorStop(0, 'rgba(230,240,255,0)'); g.addColorStop(1, 'rgba(250,252,255,0.95)');
        ctx.strokeStyle = g; ctx.lineWidth = 11 * s; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(sx - 0.22 * L, sy - L); ctx.lineTo(sx, sy); ctx.stroke();
        ctx.fillStyle = '#f6faff'; ctx.beginPath(); ctx.arc(sx, sy, 7 * s, 0, TAU); ctx.fill();
        ctx.restore(); return;
    }
    const k = Math.exp(-d / 0.08);
    if (k > 0.02) { ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = rg(ctx, x, y, 0, 60 * s, [[0, `rgba(230,240,255,${0.7 * k})`], [1, 'rgba(200,220,255,0)']]); ctx.fillRect(x - 60 * s, y - 60 * s, 120 * s, 120 * s); ctx.globalCompositeOperation = 'source-over'; }
    const frag = o.frag || [['#eef6ff', 10], ['#b89a70', 8]];
    let j = 0;
    for (const [c, nn] of frag) for (let i = 0; i < nn; i++, j++) {
        const hh = q => hash(j * 4.7 + q * 1.3 + (o.seed || 1) * 9.1);
        const ang = -Math.PI / 2 + (hh(1) - 0.5) * 2.8, sp = (180 + 420 * hh(2)) * s, rot = hh(3) * 20;
        const px = x + Math.cos(ang) * sp * d + (o.wind ?? 0.22) * 150 * d, py = y + Math.sin(ang) * sp * d + 1500 * d * d * s;
        if (py > (o.floor ?? y + 400 * s)) continue;
        const a = clamp(1 - d / 1.0), sz = (2 + 5 * hh(4)) * s;
        ctx.save(); ctx.translate(px, py); ctx.rotate(rot * d); ctx.fillStyle = col(c, a); ctx.beginPath();
        if (o.straw && i % 2) { ctx.fillRect(-sz * 2, -0.8 * s, sz * 4, 1.6 * s); } else { ctx.moveTo(-sz, -sz * 0.6); ctx.lineTo(sz * 0.8, -sz); ctx.lineTo(sz, sz * 0.5); ctx.lineTo(-sz * 0.4, sz); ctx.closePath(); ctx.fill(); }
        ctx.restore();
    }
    // a puff of dust and crushed ice
    for (let i = 0; i < 6; i++) {
        const hh = q => hash(i * 3.9 + q * 2.1 + (o.seed || 1) * 5.3), u = clamp(d / 1.0), r = (20 + 50 * u) * s * (0.6 + hh(1) * 0.6);
        ctx.fillStyle = rg(ctx, 0, 0, 0, r, [[0, `rgba(${o.dust || '200,190,180'},${0.35 * (1 - u)})`], [1, `rgba(${o.dust || '200,190,180'},0)`]]);
        ctx.save(); ctx.translate(x + (hh(2) - 0.5) * 60 * s + 80 * u * s, y - 10 * s - 50 * u * s * hh(3)); ctx.beginPath(); ctx.arc(0, 0, r, 0, TAU); ctx.fill(); ctx.restore();
    }
    ctx.restore();
};

// ---------------------------------------------------------------- fire
// one flame: three nested tongues whose outlines sway with noise (more at the tip), bent by the wind; two licks that
// break off the tip and rise. Drawn 'lighter'. k = size 0..1+, w,h in px.
ST4.flame = function (ctx, x, y, w, h, t, seed, k = 1, o = {}) {
    if (k <= 0.02) return;
    const wind = o.wind ?? 0.35, fl = 1 + 0.16 * (noise1(t * 7 + seed * 3) - 0.5) + 0.12 * (noise1(t * 13 + seed) - 0.5);
    h *= k * fl; w *= 0.55 + 0.45 * Math.min(1, k);
    const tongue = (sc, c0, c1, al, off) => {
        const N = 14, L = [], R = [], hh = h * sc;
        for (let i = 0; i <= N; i++) {
            const u = i / N, half = w * sc * 0.5 * Math.pow(1 - u, 0.72) * Math.min(1, 0.5 + u * 3.2);
            const sway = (noise1(t * 2.6 - u * 2.2 + seed + off) - 0.5) * w * 1.1 * Math.pow(u, 1.2) + wind * Math.pow(u, 1.6) * hh * 0.42;
            const wob = (noise1(t * 6 - u * 5 + seed * 2 + off) - 0.5) * w * 0.25 * u;
            L.push([x + sway - half + wob, y - u * hh]); R.push([x + sway + half + wob, y - u * hh]);
        }
        const g = ctx.createLinearGradient(0, y, 0, y - hh);
        g.addColorStop(0, col(c0, al)); g.addColorStop(0.55, col(c1, al * 0.85)); g.addColorStop(1, col(c1, 0));
        ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(L[0][0], L[0][1] + 4);
        for (let i = 1; i <= N; i++) ctx.lineTo(L[i][0], L[i][1]);
        for (let i = N; i >= 0; i--) ctx.lineTo(R[i][0], R[i][1]);
        ctx.closePath(); ctx.fill();
    };
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    tongue(1.0, '#e2481a', '#b8280c', 0.62, 0);
    tongue(0.8, '#ff9a34', '#f06a1c', 0.72, 4.1);
    tongue(0.52, '#fff0b0', '#ffc050', 0.8, 8.3);
    for (let j = 0; j < 2; j++) {   // licks that tear off and rise
        const c = (t * 1.9 + hash(j * 3.1 + seed)) % 1, ly = y - h * (0.75 + c * 0.55), lx = x + wind * h * (0.3 + c * 0.4) + (noise1(t * 3 + j + seed) - 0.5) * w * 0.6, s = w * 0.22 * (1 - c);
        ctx.fillStyle = `rgba(255,${150 + 60 * (1 - c)},60,${0.5 * (1 - c)})`; ctx.beginPath(); ctx.ellipse(lx, ly, s * 0.6, s * 1.4, wind * 0.6, 0, TAU); ctx.fill();
    }
    ctx.restore();
};
// fire running along the ground from x0 toward x1: the front advances from t0 over dur; each flame grows when the
// front reaches it and dies back to embers after its life; the burnt band is returned for the barley
ST4.fireRun = function (ctx, t, o) {
    const front = lerp(o.x0, o.x1, clamp((t - o.t0) / o.dur)), dir = Math.sign(o.x1 - o.x0) || 1, n = o.n || 24;
    for (let i = 0; i < n; i++) {
        const u = (i + hash(i * 3.7 + o.seed) * 0.8) / n, x = lerp(o.x0, o.x1, u), ta = o.t0 + u * o.dur, age = t - ta;
        if (age < 0) continue;
        const life = o.life || 1.6, grow = clamp(age / 0.25), die = age > life ? clamp(1 - (age - life) / 0.8) : 1, kk = grow * (0.35 + 0.65 * die);
        const y = o.y(x) + (hash(i * 5.1 + o.seed) - 0.5) * (o.dy || 16), hh = (o.h || 120) * (0.6 + 0.6 * hash(i * 9.7 + o.seed));
        if (o.glow !== false) glow(ctx, x, y - hh * 0.3, hh * 1.5, '#ff7a2a', 0.2 * kk, 'lighter');
        ST4.flame(ctx, x, y, (o.w || 54) * (0.7 + 0.5 * hash(i * 2.3 + o.seed)), hh, t, o.seed * 10 + i, kk, { wind: o.wind });
    }
    return front;
};
// rising smoke: soft puffs on a cycle, blown downwind, swelling and thinning; lit warm from below when o.fire
ST4.smoke = function (ctx, x, y, t, seed, o = {}) {
    const n = o.n || 12, rise = o.rise || 520, drift = o.drift || 380, R = o.r || 60, a0 = o.a ?? 0.5, rate = o.rate || 0.35;
    ctx.save();
    for (let i = 0; i < n; i++) {
        const c = ((t - (o.t0 || 0)) * rate + i / n) % 1; if (t - (o.t0 || 0) < c / rate) continue;
        const px = x + drift * Math.pow(c, 1.2) + (noise1(c * 3 + i + seed) - 0.5) * 60, py = y - rise * c, r = R * (0.5 + c * 1.6), a = a0 * Math.sin(Math.PI * Math.min(1, c * 1.3)) * (1 - c);
        const g = ctx.createRadialGradient(px, py - r * 0.2, 0, px, py, r);
        g.addColorStop(0, col(o.c || '#3a3034', a)); g.addColorStop(0.6, col(o.c || '#3a3034', a * 0.6)); g.addColorStop(1, col(o.c || '#3a3034', 0));
        ctx.fillStyle = g; ctx.beginPath(); ctx.arc(px, py, r, 0, TAU); ctx.fill();
        if (o.fire && c < 0.35) { ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = rg(ctx, px, py + r * 0.4, 0, r, [[0, `rgba(255,120,40,${0.25 * (1 - c / 0.35) * a0})`], [1, 'rgba(255,120,40,0)']]); ctx.beginPath(); ctx.arc(px, py, r, 0, TAU); ctx.fill(); ctx.globalCompositeOperation = 'source-over'; }
    }
    ctx.restore();
};
// sparks rising from a fire band, blown downwind, flickering out
ST4.embers = function (ctx, t, o) {
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    for (let i = 0; i < (o.n || 60); i++) {
        const h = q => hash(i * 6.1 + q * 1.9 + (o.seed || 1)), life = 0.8 + h(1) * 1.2, c = ((t + h(2) * 9) % life) / life;
        const x0 = lerp(o.x0, o.x1, h(3)); if (o.alive && !o.alive(x0, t)) continue;
        const x = x0 + (o.wind ?? 0.35) * 500 * c + Math.sin(t * 5 + i) * 10, y = o.y(x0) - (o.rise || 420) * c * (0.6 + h(4) * 0.6);
        const a = (1 - c) * (0.5 + 0.5 * Math.sin(t * 30 + i * 7)) * (o.a ?? 1), r = 1.2 + h(5) * 2;
        ctx.fillStyle = `rgba(255,${170 + 60 * h(6)},80,${a})`; ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill();
    }
    ctx.restore();
};
// a whole-frame storm grade: multiply toward a storm colour, eased off by the lightning (the flash shows true colour)
ST4.grade = function (ctx, dark, flash, o = {}) {
    ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0);
    const s = dark * (1 - (o.flashK ?? 0.82) * clamp(flash));
    const c = hex2rgb(o.c || '#4a5480'), m = v => Math.round(255 + (v - 255) * s);
    ctx.globalCompositeOperation = 'multiply'; ctx.fillStyle = `rgb(${m(c[0])},${m(c[1])},${m(c[2])})`; ctx.fillRect(0, 0, W, H);
    if (o.top) { ctx.fillStyle = lg(ctx, 0, 0, 0, H * 0.5, [[0, `rgba(40,44,70,${o.top * s})`], [1, 'rgba(40,44,70,0)']]); ctx.fillRect(0, 0, W, H * 0.5); }
    if (flash > 0.01 && o.flashC !== false) { ctx.globalCompositeOperation = 'screen'; ctx.fillStyle = `rgba(150,160,220,${0.22 * clamp(flash)})`; ctx.fillRect(0, 0, W, H); }
    ctx.restore();
};
