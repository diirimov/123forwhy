// ============================================================================
// YELLOW FEVER V2 · paint: the illustration toolkit used by characters, props and live set elements.
//   * cel shading with painted terminators (shape offset toward the light → shadow crescent)
//   * highlights on the lit side, variable-weight ink (heavier on the shadow side)
//   * texture passes (brush streaks + pigment mottling) so no fill is ever flat
//   * rim light and cast shadows from silhouettes
// ============================================================================
'use strict';
// a light description for a shot: l = unit vector (screen) pointing from the subject toward the light
function mkLight(o = {}) {
    const L = Object.assign({
        dx: -0.55, dy: -0.8, shadow: '#3b2740', shadowA: 0.42, mid: 0.5, key: '#fff1d6', keyA: 0.16,
        rim: '#ffd8a0', rimA: 0.0, rimW: 3, amb: null, ambA: 0, ink: '#2a1810', inkA: 0.85, tex: 0.32, depth: 0.09,
    }, o);
    const n = Math.hypot(L.dx, L.dy) || 1; L.dx /= n; L.dy /= n; return L;
}
// fill a path with cel shading. pathFn(ctx) builds the path (no fill). size = rough size of the shape (for offsets)
function celFill(ctx, pathFn, base, L, size, o = {}) {
    const d = size * (o.depth ?? L.depth), sh = o.shadow || shadowOf(base, o.shadowK ?? 0.42, L.shadow);
    const mid = mix(base, sh, 0.5);
    ctx.save();
    pathFn(ctx); ctx.clip();
    ctx.fillStyle = col(sh); ctx.fill();
    if (!o.noShade) {
        ctx.save(); ctx.translate(L.dx * d * 0.55, L.dy * d * 0.55); pathFn(ctx); ctx.fillStyle = col(mid); ctx.fill(); ctx.restore();
        ctx.save(); ctx.translate(L.dx * d, L.dy * d); pathFn(ctx); ctx.fillStyle = col(base); ctx.fill(); ctx.restore();
        // highlight band on the light side: region of the shape NOT covered by the shape shifted away from the light
        if ((o.hi ?? 0.22) > 0) {
            ctx.save(); ctx.beginPath(); ctx.rect(-1e4, -1e4, 2e4, 2e4); ctx.translate(-L.dx * d * 0.7, -L.dy * d * 0.7); pathFn(ctx, true);
            ctx.globalAlpha = o.hi ?? 0.22; ctx.fillStyle = col(lightOf(base, 0.5, L.key)); ctx.fill('evenodd'); ctx.restore();
        }
    } else { ctx.fillStyle = col(base); pathFn(ctx); ctx.fill(); }
    if (o.after) o.after(ctx);
    ctx.restore();
}
// ink outline: a base stroke plus a heavier pass offset toward the shadow side
function ink(ctx, pathFn, w, color, a = 0.85, L = null) {
    if (w <= 0) return;
    ctx.save(); ctx.lineJoin = 'round'; ctx.lineCap = 'round'; ctx.strokeStyle = col(color, a); ctx.lineWidth = w;
    pathFn(ctx); ctx.stroke();
    if (L) { ctx.translate(-L.dx * w * 0.45, -L.dy * w * 0.45); ctx.lineWidth = w * 0.9; ctx.strokeStyle = col(color, a * 0.6); pathFn(ctx); ctx.stroke(); }
    ctx.restore();
}
// a tapered stroke along a polyline (fold lines, brows, lash lines, hair strands)
function taper(ctx, pts, w0, w1, color, a = 1, wMid = null) {
    if (pts.length < 2) return;
    const n = pts.length, L = [], R = [];
    for (let i = 0; i < n; i++) {
        const p = pts[i], q = pts[Math.min(n - 1, i + 1)], o = pts[Math.max(0, i - 1)];
        let tx = q[0] - o[0], ty = q[1] - o[1]; const m = Math.hypot(tx, ty) || 1; tx /= m; ty /= m;
        const u = i / (n - 1), w = (wMid == null ? lerp(w0, w1, u) : (u < .5 ? lerp(w0, wMid, u * 2) : lerp(wMid, w1, u * 2 - 2 + 1))) / 2;
        L.push([p[0] - ty * w, p[1] + tx * w]); R.push([p[0] + ty * w, p[1] - tx * w]);
    }
    ctx.save(); ctx.fillStyle = col(color, a); ctx.beginPath(); ctx.moveTo(L[0][0], L[0][1]);
    for (let i = 1; i < n; i++) ctx.lineTo(L[i][0], L[i][1]);
    for (let i = n - 1; i >= 0; i--) ctx.lineTo(R[i][0], R[i][1]);
    ctx.closePath(); ctx.fill(); ctx.restore();
}
function taperCurve(ctx, p0, c, p1, w0, w1, color, a = 1, wMid = null, steps = 10) {
    const pts = []; for (let i = 0; i <= steps; i++) { const u = i / steps, v = 1 - u; pts.push([v * v * p0[0] + 2 * v * u * c[0] + u * u * p1[0], v * v * p0[1] + 2 * v * u * c[1] + u * u * p1[1]]); }
    taper(ctx, pts, w0, w1, color, a, wMid);
}
// sample a quadratic / cubic
function qpt(p0, c, p1, u) { const v = 1 - u; return [v * v * p0[0] + 2 * v * u * c[0] + u * u * p1[0], v * v * p0[1] + 2 * v * u * c[1] + u * u * p1[1]]; }
// subdivide a polyline with Catmull-Rom for organic limb centre lines
function crSample(pts, per = 6) {
    const out = [], n = pts.length;
    if (n < 3) { for (let i = 0; i <= per; i++) out.push([lerp(pts[0][0], pts[1][0], i / per), lerp(pts[0][1], pts[1][1], i / per)]); return out; }
    const P = i => pts[clamp(i, 0, n - 1)];
    for (let i = 0; i < n - 1; i++) {
        const p0 = P(i - 1), p1 = P(i), p2 = P(i + 1), p3 = P(i + 2);
        for (let k = 0; k < per; k++) {
            const t = k / per, t2 = t * t, t3 = t2 * t;
            out.push([0, 1].map(j => 0.5 * ((2 * p1[j]) + (-p0[j] + p2[j]) * t + (2 * p0[j] - 5 * p1[j] + 4 * p2[j] - p3[j]) * t2 + (-p0[j] + 3 * p1[j] - 3 * p2[j] + p3[j]) * t3)));
        }
    }
    out.push(pts[n - 1].slice()); return out;
}
// outline of a limb: centre points + width function w(u) (u 0..1 along the limb). Returns closed point list.
function limbOutline(center, wfn, capStart = true, capEnd = true) {
    const n = center.length, Lp = [], Rp = [];
    // arc length param
    const acc = [0]; for (let i = 1; i < n; i++) acc.push(acc[i - 1] + Math.hypot(center[i][0] - center[i - 1][0], center[i][1] - center[i - 1][1]));
    const tot = acc[n - 1] || 1;
    for (let i = 0; i < n; i++) {
        const p = center[i], q = center[Math.min(n - 1, i + 1)], o = center[Math.max(0, i - 1)];
        let tx = q[0] - o[0], ty = q[1] - o[1]; const m = Math.hypot(tx, ty) || 1; tx /= m; ty /= m;
        const u = acc[i] / tot, wl = wfn(u, -1) / 2, wr = wfn(u, 1) / 2;
        Lp.push([p[0] - ty * wl, p[1] + tx * wl]); Rp.push([p[0] + ty * wr, p[1] - tx * wr]);
    }
    const out = [];
    if (capStart) { const p = center[0], a = Lp[0], b = Rp[0]; const mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2; const dx = p[0] - center[1][0], dy = p[1] - center[1][1], m = Math.hypot(dx, dy) || 1, r = Math.hypot(a[0] - b[0], a[1] - b[1]) / 2; out.push([mx + dx / m * r * 0.55, my + dy / m * r * 0.55]); }
    for (let i = 0; i < n; i++) out.push(Lp[i]);
    if (capEnd) { const p = center[n - 1], a = Lp[n - 1], b = Rp[n - 1]; const dx = p[0] - center[n - 2][0], dy = p[1] - center[n - 2][1], m = Math.hypot(dx, dy) || 1, r = Math.hypot(a[0] - b[0], a[1] - b[1]) / 2; out.push([(a[0] + b[0]) / 2 + dx / m * r * 0.6, (a[1] + b[1]) / 2 + dy / m * r * 0.6]); }
    for (let i = n - 1; i >= 0; i--) out.push(Rp[i]);
    return out;
}
const pathOf = (pts, closed = true, tension = 0.5) => (ctx, nob) => smoothPath(ctx, pts, closed, tension, !nob);
const polyOf = pts => (ctx, nob) => poly(ctx, pts, true, !nob);

// --------------------------------------------------------------- texture passes over a finished sprite
// overlay brush texture + mottling, masked to the sprite's own alpha
function texturize(cv, strength = 0.32, ox = 0, oy = 0, scale = 1) {
    if (strength <= 0) return;
    const w = cv.width, h = cv.height, tmp = pooled('texz', w, h), tx = tmp.getContext('2d');
    tx.save(); tx.scale(scale, scale);
    const p1 = tx.createPattern(TEX.brush, 'repeat'); p1.setTransform(new DOMMatrix().translateSelf(ox, oy));
    tx.fillStyle = p1; tx.fillRect(0, 0, w / scale, h / scale);
    tx.globalCompositeOperation = 'overlay'; tx.globalAlpha = 0.7;
    const p2 = tx.createPattern(TEX.paper, 'repeat'); p2.setTransform(new DOMMatrix().translateSelf(ox * 0.7, oy * 0.7));
    tx.fillStyle = p2; tx.fillRect(0, 0, w / scale, h / scale);
    tx.restore();
    tx.globalCompositeOperation = 'destination-in'; tx.globalAlpha = 1; tx.drawImage(cv, 0, 0);
    const c = cv.getContext('2d'); c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.globalCompositeOperation = 'overlay'; c.globalAlpha = strength; c.drawImage(tmp, 0, 0); c.restore();
}
// rim light: crescent of the silhouette on the side facing the light
function rimLight(cv, L, color, a, w) {
    if (a <= 0.01) return;
    const tmp = pooled('rim', cv.width, cv.height), x = tmp.getContext('2d');
    x.drawImage(cv, 0, 0); x.globalCompositeOperation = 'source-in'; x.fillStyle = color; x.fillRect(0, 0, tmp.width, tmp.height);
    x.globalCompositeOperation = 'destination-out'; x.drawImage(cv, -L.dx * w, -L.dy * w);
    const c = cv.getContext('2d'); c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.globalCompositeOperation = 'source-atop'; c.globalAlpha = a; c.drawImage(tmp, 0, 0); c.restore();
}
// tint a whole sprite toward a colour (fog/depth/ambient), keeping its alpha
function tintSprite(cv, color, a, mode = 'source-atop') {
    if (a <= 0.005) return; const c = cv.getContext('2d'); c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.globalCompositeOperation = mode; c.globalAlpha = a; c.fillStyle = color; c.fillRect(0, 0, cv.width, cv.height); c.restore();
}
// cast shadow: the silhouette squashed onto the ground, darkened and softened (shadowBlur is fast)
function castShadow(ctx, cv, ox, oy, footX, footY, o = {}) {
    const a = o.a ?? 0.35, sk = o.skew ?? 0.6, sq = o.squash ?? 0.22, blur = o.blur ?? 8, c = o.color || 'rgba(20,10,20,1)';
    const tmp = pooled('shd', cv.width, cv.height), x = tmp.getContext('2d');
    x.drawImage(cv, 0, 0); x.globalCompositeOperation = 'source-in'; x.fillStyle = c; x.fillRect(0, 0, tmp.width, tmp.height);
    ctx.save(); ctx.globalAlpha = a; ctx.filter = `blur(${blur}px)`;
    ctx.translate(footX, footY); ctx.transform(1, 0, sk, sq, 0, 0); ctx.translate(-footX, -footY);
    ctx.drawImage(tmp, ox, oy); ctx.restore();
}
// soft contact shadow under feet / objects
function contact(ctx, x, y, rx, ry, a = 0.45) { soft(ctx, x, y, rx, ry, '#140a10', a); }

// ---------------------------------------------------------------- atmosphere helpers
// painted smoke puff sprite (several soft lobes), cached by seed
function puffSprite(seed, color = '#d8d0c4') {
    return cached('puff' + seed + color, 256, 256, (x, w, h) => {
        const r = rngFrom(seed);
        for (let i = 0; i < 14; i++) {
            const px = 128 + (r() - .5) * 120, py = 128 + (r() - .5) * 90, rad = 40 + r() * 60;
            const g = x.createRadialGradient(px, py, 0, px, py, rad); const c = hex2rgb(shade(color, (r() - .5) * 0.25));
            g.addColorStop(0, `rgba(${c},${0.35 + r() * 0.2})`); g.addColorStop(0.6, `rgba(${c},${0.12})`); g.addColorStop(1, `rgba(${c},0)`);
            x.fillStyle = g; x.beginPath(); x.arc(px, py, rad, 0, TAU); x.fill();
        }
        x.globalCompositeOperation = 'destination-in'; x.fillStyle = x.createRadialGradient(128, 128, 60, 128, 128, 128);
        const g2 = x.createRadialGradient(128, 128, 50, 128, 128, 128); g2.addColorStop(0, 'rgba(0,0,0,1)'); g2.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = g2; x.fillRect(0, 0, w, h);
    });
}
// a column of smoke rising from (x,y): wind bends it, puffs grow and fade. Pure function of t.
function smoke(ctx, x, y, t, o = {}) {
    const n = o.n ?? 14, life = o.life ?? 5, rise = o.rise ?? 90, wind = o.wind ?? 30, size = o.size ?? 60, color = o.color || '#cfc6ba', a0 = o.a ?? 0.5, seed = o.seed ?? 1;
    ctx.save();
    for (let i = 0; i < n; i++) {
        const ph = ((t / life + i / n + hash(seed + i) * 0.13) % 1 + 1) % 1, age = ph * life;
        const px = x + wind * age + Math.sin(age * 1.3 + i) * 10 * age, py = y - rise * age - age * age * 4;
        const s = size * (0.4 + ph * 1.8), a = a0 * Math.sin(Math.PI * Math.min(1, ph * 1.3)) * (1 - ph * 0.6);
        if (a < 0.01) continue;
        ctx.globalAlpha = a; ctx.save(); ctx.translate(px, py); ctx.rotate(hash(i + seed) * TAU + age * 0.3); ctx.drawImage(puffSprite(seed * 7 + (i % 4), color), -s, -s, s * 2, s * 2); ctx.restore();
    }
    ctx.restore();
}
// dust motes in a light beam (small! never oversized)
function motes(ctx, x0, y0, w, h, t, o = {}) {
    const n = o.n ?? 40, seed = o.seed ?? 3, c = o.color || '#fff0c8', a = o.a ?? 0.5, sz = o.size ?? 1.6;
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    for (let i = 0; i < n; i++) {
        const r1 = hash(seed + i * 3.1), r2 = hash(seed + i * 7.7), r3 = hash(seed + i * 1.3);
        const px = x0 + ((r1 * w + Math.sin(t * 0.3 + i) * 20 + t * 6 * (r3 - .5)) % w + w) % w, py = y0 + ((r2 * h - t * 8 * (0.3 + r3) + Math.cos(t * 0.4 + i * 2) * 14) % h + h) % h;
        const tw = 0.5 + 0.5 * Math.sin(t * (1 + r3 * 2) + i);
        ctx.globalAlpha = a * tw; ctx.fillStyle = c; ctx.beginPath(); ctx.arc(px, py, sz * (0.6 + r3 * 0.8), 0, TAU); ctx.fill();
    }
    ctx.restore();
}
// volumetric light shafts (soft, subtle)
function shafts(ctx, x, y, ang, len, spread, color, a, t = 0, n = 5, seed = 2) {
    ctx.save(); ctx.globalCompositeOperation = 'screen';
    for (let i = 0; i < n; i++) {
        const u = (i + 0.5) / n - 0.5, aa = ang + u * spread, w = 30 + hash(seed + i) * 80, flick = 0.7 + 0.3 * Math.sin(t * (0.3 + hash(i + seed) * 0.5) + i);
        const ex = x + Math.cos(aa) * len, ey = y + Math.sin(aa) * len, px = -Math.sin(aa), py = Math.cos(aa);
        const g = ctx.createLinearGradient(x, y, ex, ey); g.addColorStop(0, col(color, a * flick)); g.addColorStop(1, col(color, 0));
        ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(x + px * w * 0.15, y + py * w * 0.15); ctx.lineTo(ex + px * w, ey + py * w); ctx.lineTo(ex - px * w, ey - py * w); ctx.lineTo(x - px * w * 0.15, y - py * w * 0.15); ctx.closePath();
        ctx.filter = 'blur(10px)'; ctx.fill(); ctx.filter = 'none';
    }
    ctx.restore();
}
