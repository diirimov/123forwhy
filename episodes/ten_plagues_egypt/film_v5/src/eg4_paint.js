// ============================================================================
// THE TEN PLAGUES OF EGYPT · V4 painter. One art language for people, animals, frogs, props and sets.
//
// Why V3 looked like cardboard: every limb, torso and leg was its own outlined, separately shaded piece, so each joint
// showed a seam and every body read as hinged flat parts. Here a body (or an ox, a frog, a jar) is painted as ONE
// material: its parts are filled into an offscreen layer as a single union silhouette, then that silhouette is shaded
// as a volume:
//   1. base colours and caller details (coat patches, pleats, muscle shapes) painted 'source-atop';
//   2. form light: a broad gradient along the key-light direction (lit side warm, far side cooled and darkened);
//   3. core shadow: a soft inner shadow hugging the edges that face away from the key (blurred, tinted by the ambient);
//   4. bounce: a faint warm fill on the shadow side's very edge (ground bounce), so dark sides never go dead;
//   5. rim light: a thin bright inner glow on the edges that face the rim light (the backlight);
//   6. ink: a thin, warm, semi-transparent contour drawn by dilating the silhouette (never pure black, never thick).
// Everything is a pure function of its inputs; offscreen canvases are pooled (no state between frames).
// Also here: procedural textures (plaster, mud brick, sand, linen, wood, wash), Catmull-Rom paths, skinned limbs
// (one smooth outline along a joint chain with a muscle profile), soft contact shadows, a sprite cache for static art.
// ============================================================================
'use strict';
const P4 = {};
// ---------------------------------------------------------------- small utilities
P4.dev = ctx => { const m = ctx.getTransform(); return { m, s: Math.hypot(m.a, m.b) }; };
P4.v = (a, b, t) => [lerp(a[0], b[0], t), lerp(a[1], b[1], t)];
P4.rot = (p, a) => [p[0] * Math.cos(a) - p[1] * Math.sin(a), p[0] * Math.sin(a) + p[1] * Math.cos(a)];
P4.add = (a, b) => [a[0] + b[0], a[1] + b[1]];
P4.sub = (a, b) => [a[0] - b[0], a[1] - b[1]];
P4.mul = (a, k) => [a[0] * k, a[1] * k];
P4.len = a => Math.hypot(a[0], a[1]);
P4.nrm = a => { const l = Math.hypot(a[0], a[1]) || 1; return [a[0] / l, a[1] / l]; };
P4.perp = a => [-a[1], a[0]];
P4.mixc = (a, b, t) => col(mix(a, b, clamp(t)));
P4.shade = (c, k) => k >= 0 ? col(mix(c, '#fff4e0', k)) : col(mix(c, '#140a06', -k));   // lighten (k>0) / darken (k<0)

// Catmull-Rom through points into a Path2D (or a context). closed: wrap around. Smooth, passes through every point.
P4.cr = function (p, pts, closed = true, tension = 0.5, move = true) {
    const n = pts.length; if (n < 2) return p;
    const P = i => closed ? pts[(i + n) % n] : pts[clamp(i, 0, n - 1)];
    if (move) p.moveTo(pts[0][0], pts[0][1]); else p.lineTo(pts[0][0], pts[0][1]);
    const last = closed ? n : n - 1;
    for (let i = 0; i < last; i++) {
        const p0 = P(i - 1), p1 = P(i), p2 = P(i + 1), p3 = P(i + 2), k = tension / 3 * 2;
        p.bezierCurveTo(p1[0] + (p2[0] - p0[0]) * k / 2, p1[1] + (p2[1] - p0[1]) * k / 2, p2[0] - (p3[0] - p1[0]) * k / 2, p2[1] - (p3[1] - p1[1]) * k / 2, p2[0], p2[1]);
    }
    if (closed) p.closePath();
    return p;
};
P4.path = (pts, closed = true, tension = 0.5) => P4.cr(new Path2D(), pts, closed, tension);
P4.poly = (pts) => { const p = new Path2D(); pts.forEach((q, i) => i ? p.lineTo(q[0], q[1]) : p.moveTo(q[0], q[1])); p.closePath(); return p; };

// ---------------------------------------------------------------- skinned limb
// One smooth outline along a joint chain. J: joints [[x,y],...]; prof(u, side) gives the half width at arc fraction u
// (0 at J[0], 1 at the last joint) on side -1 (left of travel) / +1 (right). Round end caps. The inner side of a
// strongly bent joint is filleted (points that would cross back are pulled to the joint), so knees and elbows bend
// as one piece of flesh instead of two hinged boards.
P4.limb = function (J, prof, o = {}) {
    const seg = [], L = [0];
    for (let i = 0; i < J.length - 1; i++) { const d = P4.sub(J[i + 1], J[i]); seg.push(d); L.push(L[i] + P4.len(d)); }
    const tot = L[L.length - 1] || 1, N = o.n || Math.max(10, Math.round(J.length * 9));
    const left = [], right = [];
    for (let k = 0; k <= N; k++) {
        const s = k / N * tot; let i = 0; while (i < seg.length - 1 && s > L[i + 1]) i++;
        const f = clamp((s - L[i]) / ((L[i + 1] - L[i]) || 1)), p = P4.add(J[i], P4.mul(seg[i], f));
        // normal: blend the two segment normals near a joint so the outline turns smoothly
        let dir = P4.nrm(seg[i]);
        const blendW = o.blend ?? 0.28;
        if (f > 1 - blendW && i < seg.length - 1) dir = P4.nrm(P4.v(dir, P4.nrm(seg[i + 1]), (f - (1 - blendW)) / blendW * 0.5));
        if (f < blendW && i > 0) dir = P4.nrm(P4.v(dir, P4.nrm(seg[i - 1]), (blendW - f) / blendW * 0.5));
        const nx = P4.perp(dir), u = s / tot;
        left.push(P4.add(p, P4.mul(nx, -prof(u, -1))));
        right.push(P4.add(p, P4.mul(nx, prof(u, 1))));
    }
    const pts = [];
    // start cap
    const c0 = J[0], d0 = P4.nrm(seg[0]), r0 = (prof(0, -1) + prof(0, 1)) / 2;
    const c1 = J[J.length - 1], d1 = P4.nrm(seg[seg.length - 1]), r1 = (prof(1, -1) + prof(1, 1)) / 2;
    for (const q of left) pts.push(q);
    const CN = o.capN || 12;
    if (o.capEnd !== false) for (let a = 1; a < CN; a++) { const th = a / CN * Math.PI, v = P4.add(P4.mul(P4.perp(d1), -Math.cos(th)), P4.mul(d1, Math.sin(th))); pts.push(P4.add(c1, P4.mul(v, r1 * (o.capK1 ?? 1)))); }
    for (let k = right.length - 1; k >= 0; k--) pts.push(right[k]);
    if (o.capStart !== false) for (let a = 1; a < CN; a++) { const th = a / CN * Math.PI, v = P4.add(P4.mul(P4.perp(d0), Math.cos(th)), P4.mul(d0, -Math.sin(th))); pts.push(P4.add(c0, P4.mul(v, r0 * (o.capK0 ?? 1)))); }
    const p = new Path2D(); pts.forEach((q, i) => i ? p.lineTo(q[0], q[1]) : p.moveTo(q[0], q[1])); p.closePath();
    p.left = left; p.right = right;
    return p;
};
// a muscle profile from keyed widths: keys [[u, wLeft, wRight], ...] -> smooth interpolation
P4.prof = keys => (u, side) => {
    let i = 0; while (i < keys.length - 2 && u > keys[i + 1][0]) i++;
    const a = keys[i], b = keys[i + 1], f = smooth(clamp((u - a[0]) / ((b[0] - a[0]) || 1)));
    return side < 0 ? lerp(a[1], b[1], f) : lerp(a[2], b[2], f);
};

// ---------------------------------------------------------------- textures (cached, seeded)
P4.TEX = {};
P4.valueNoise = function (w, h, cell, seed) {   // tileable smooth value noise in [0,1]
    const gw = Math.ceil(w / cell), gh = Math.ceil(h / cell), g = [], r = rngFrom(seed);
    for (let i = 0; i < gw * gh; i++) g.push(r());
    const out = new Float32Array(w * h);
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
        const fx = x / cell, fy = y / cell, ix = Math.floor(fx), iy = Math.floor(fy), tx = fx - ix, ty = fy - iy;
        const sx = tx * tx * (3 - 2 * tx), sy = ty * ty * (3 - 2 * ty);
        const a = g[(iy % gh) * gw + ix % gw], b = g[(iy % gh) * gw + (ix + 1) % gw], c = g[((iy + 1) % gh) * gw + ix % gw], d = g[((iy + 1) % gh) * gw + (ix + 1) % gw];
        out[y * w + x] = lerp(lerp(a, b, sx), lerp(c, d, sx), sy);
    }
    return out;
};
P4.fbmTex = function (w, h, seed, cells = [96, 40, 16, 6], amps = [0.5, 0.27, 0.15, 0.08]) {
    const acc = new Float32Array(w * h);
    cells.forEach((c, k) => { const n = P4.valueNoise(w, h, c, seed + k * 17); for (let i = 0; i < acc.length; i++) acc[i] += n[i] * amps[k]; });
    return acc;
};
// a grey texture canvas (mid grey = no change) to be used with 'overlay' / 'soft-light' / 'multiply'
P4.tex = function (kind, size = 512) {
    const key = kind + size; if (P4.TEX[key]) return P4.TEX[key];
    const c = mkCanvas(size, size), x = c.getContext('2d'), id = x.createImageData(size, size), D = id.data;
    const r = rngFrom(kind.length * 131 + size);
    let f;
    if (kind === 'plaster') {
        const n = P4.fbmTex(size, size, 11, [128, 48, 18, 5], [0.45, 0.3, 0.17, 0.08]);
        f = i => 128 + (n[i] - 0.5) * 70 + (r() - 0.5) * 14;
    } else if (kind === 'sand') {
        const n = P4.fbmTex(size, size, 23, [160, 60, 14, 3], [0.4, 0.3, 0.15, 0.15]);
        f = i => 128 + (n[i] - 0.5) * 60 + (r() - 0.5) * 34;
    } else if (kind === 'linen') {
        const n = P4.fbmTex(size, size, 5, [64, 8, 3], [0.5, 0.3, 0.2]);
        f = i => { const xx = i % size, yy = (i / size) | 0; return 128 + (n[i] - 0.5) * 26 + 10 * Math.sin(xx * 1.9) * 0.6 + 8 * Math.sin(yy * 2.3) * 0.6 + (r() - 0.5) * 10; };
    } else if (kind === 'wood') {
        const n = P4.fbmTex(size, size, 31, [256, 64, 12], [0.6, 0.3, 0.1]);
        f = i => { const xx = i % size, yy = (i / size) | 0; return 128 + 30 * Math.sin((xx * 0.05 + n[i] * 9)) + (n[i] - 0.5) * 40 + (r() - 0.5) * 8 + 0 * yy; };
    } else if (kind === 'wash') {          // large soft blotches: watercolour wash for walls and skies
        const n = P4.fbmTex(size, size, 41, [256, 128, 48], [0.55, 0.3, 0.15]);
        f = i => 128 + (n[i] - 0.5) * 90;
    } else if (kind === 'skin') {
        const n = P4.fbmTex(size, size, 61, [64, 18, 4], [0.5, 0.3, 0.2]);
        f = i => 128 + (n[i] - 0.5) * 22 + (r() - 0.5) * 6;
    } else if (kind === 'hide') {          // short animal coat: directional fibre noise
        const n = P4.fbmTex(size, size, 71, [96, 20, 5], [0.45, 0.35, 0.2]);
        f = i => { const xx = i % size, yy = (i / size) | 0; return 128 + (n[i] - 0.5) * 40 + 14 * Math.sin(xx * 0.9 + yy * 0.25 + n[i] * 20) * (r() * 0.6 + 0.4); };
    } else if (kind === 'brick') {
        const n = P4.fbmTex(size, size, 83, [128, 32, 6], [0.5, 0.3, 0.2]);
        f = i => { const xx = i % size, yy = (i / size) | 0, row = Math.floor(yy / 32), bx = (xx + (row % 2) * 40) % 80, by = yy % 32;
            const mortar = (bx < 3 || by < 3) ? -38 : 0, brickTone = (hash(row * 13 + Math.floor((xx + (row % 2) * 40) / 80) * 7) - 0.5) * 30;
            return 128 + mortar + brickTone + (n[i] - 0.5) * 40 + (r() - 0.5) * 12; };
    } else {
        f = () => 128 + (r() - 0.5) * 40;
    }
    for (let i = 0; i < size * size; i++) { const v = clamp(f(i), 0, 255); D[i * 4] = D[i * 4 + 1] = D[i * 4 + 2] = v; D[i * 4 + 3] = 255; }
    x.putImageData(id, 0, 0);
    return P4.TEX[key] = c;
};
// paint a texture inside a path (or the whole current clip) with a blend mode, in user space, scaled by sc
P4.texFill = function (ctx, path, kind, a = 0.35, mode = 'overlay', sc = 1, ox = 0, oy = 0) {
    if (a <= 0) return;
    const tc = P4.tex(kind), pat = ctx.createPattern(tc, 'repeat');
    pat.setTransform(new DOMMatrix().translate(ox, oy).scale(sc, sc));
    ctx.save(); ctx.globalCompositeOperation = mode; ctx.globalAlpha = a; ctx.fillStyle = pat;
    if (path) ctx.fill(path); else ctx.fillRect(-1e4, -1e4, 2e4, 2e4);
    ctx.restore();
};

// paint a texture only over what is already drawn on ctx (like source-atop, but with a blend mode)
P4.texAtop = function (ctx, kind, a = 0.35, mode = 'overlay', sc = 1, ox = 0, oy = 0) {
    if (a <= 0) return;
    const cv = ctx.canvas, tmp = pooled('p4texatop', cv.width, cv.height), tx = tmp.getContext('2d'), m = ctx.getTransform();
    tx.setTransform(1, 0, 0, 1, 0, 0); tx.globalCompositeOperation = 'source-over'; tx.globalAlpha = 1; tx.drawImage(cv, 0, 0);
    tx.globalCompositeOperation = 'source-in'; const pat = tx.createPattern(P4.tex(kind), 'repeat');
    pat.setTransform(new DOMMatrix([m.a, m.b, m.c, m.d, m.e, m.f]).translate(ox, oy).scale(sc, sc)); tx.fillStyle = pat; tx.fillRect(0, 0, cv.width, cv.height);
    tx.globalCompositeOperation = 'source-over';
    ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalCompositeOperation = mode; ctx.globalAlpha = a; ctx.drawImage(tmp, 0, 0); ctx.restore();
};
// ---------------------------------------------------------------- the material layer
// M = P4.mat(ctx, [x0,y0,x1,y1])  -> M.x is an offscreen context in the SAME user space as ctx (clipped to the box).
//   draw the silhouette (any fills; colour = base colour), then M.atop(fn) for details, then M.end(look).
// look: { L: light dir in screen space [dx,dy] (pointing FROM the light), key, shadow, rim, rimDir, ink, inkW,
//         form (0..1), core (0..1), coreBlur, rimA, bounce, tex, texA, alpha }
P4.matN = 0;
// size bucket for pooled scratch canvases: a pooled canvas only grows and is cleared and snapshotted whole on every
// use, so one shared key meant every small part paid for a full-frame copy. Keys carry a geometric size bucket.
P4.BK = [64, 96, 128, 192, 256, 384, 512, 768, 1024, 1280, 1536, 2048, 2560, 3072, 4096];
P4.bk = function (w, h) { const f = v => { for (const b of P4.BK) if (v <= b) return b; return Math.ceil(v / 1024) * 1024; }; return '_' + f(w) + 'x' + f(h); };
P4.mat = function (ctx, box, o = {}) {
    const { m, s } = P4.dev(ctx);
    const cs = [[box[0], box[1]], [box[2], box[1]], [box[0], box[3]], [box[2], box[3]]].map(p => [m.a * p[0] + m.c * p[1] + m.e, m.b * p[0] + m.d * p[1] + m.f]);
    const pad = Math.ceil(8 + (o.pad || 0));
    let x0 = Math.floor(Math.min(...cs.map(p => p[0]))) - pad, y0 = Math.floor(Math.min(...cs.map(p => p[1]))) - pad;
    let x1 = Math.ceil(Math.max(...cs.map(p => p[0]))) + pad, y1 = Math.ceil(Math.max(...cs.map(p => p[1]))) + pad;
    x0 = Math.max(x0, -400); y0 = Math.max(y0, -400); x1 = Math.min(x1, W + 400); y1 = Math.min(y1, H + 400);
    const w = Math.max(2, x1 - x0), h = Math.max(2, y1 - y0);
    const id = (o.key || 'm') + (P4.matN++ % 6) + P4.bk(w, h);
    const c = pooled('p4' + id, w, h), x = c.getContext('2d');
    x.setTransform(m.a, m.b, m.c, m.d, m.e - x0, m.f - y0);
    return { ctx, c, x, x0, y0, w, h, s, m, id,
        atop(fn) { x.save(); x.globalCompositeOperation = 'source-atop'; fn(x); x.restore(); },
        end(look = {}) { P4.matEnd(this, look); } };
};
P4.inv = function (M) {           // the inverse mask (everything outside the silhouette), for inner shadows
    const c = pooled('p4inv' + M.id, M.w + 200, M.h + 200), x = c.getContext('2d');
    x.fillStyle = '#000'; x.fillRect(0, 0, M.w + 200, M.h + 200);
    x.globalCompositeOperation = 'destination-out'; x.drawImage(M.c, 0, 0, M.w, M.h, 100, 100, M.w, M.h);
    x.globalCompositeOperation = 'source-over';
    return c;
};
// an inner glow / shadow along the edges of the silhouette that face direction d (device pixels): colour c, blur b
// V5: a blur of 6 px or more is computed at 1/2 (30 px or more: 1/4) resolution and scaled back up; the result is
// smooth, so the pixels barely change (max 10/255 at rim edges) while a figure draws about a third faster
P4.inner = function (M, inv, c, b, d, a = 1) {
    if (a <= 0) return;
    const x = M.x, OFF = 20000, q = b >= 30 ? 4 : b >= 6 ? 2 : 1;
    if (q === 1) {
        x.save(); x.setTransform(1, 0, 0, 1, 0, 0); x.globalCompositeOperation = 'source-atop'; x.globalAlpha = clamp(a);
        x.shadowColor = c; x.shadowBlur = b; x.shadowOffsetX = OFF - d[0]; x.shadowOffsetY = -d[1];
        x.drawImage(inv, -100 - OFF, -100);
        x.restore(); return;
    }
    // a wide blur is computed at 1/q resolution and scaled back up (it is smooth, so nothing is lost)
    const w = Math.ceil(M.w / q) + 2, h = Math.ceil(M.h / q) + 2, sc = pooled('p4inq' + P4.bk(w, h), w, h), sx = sc.getContext('2d');
    sx.setTransform(1, 0, 0, 1, 0, 0); sx.globalCompositeOperation = 'source-over'; sx.globalAlpha = 1; sx.clearRect(0, 0, w, h);
    sx.shadowColor = c; sx.shadowBlur = b / q; sx.shadowOffsetX = OFF - d[0] / q; sx.shadowOffsetY = -d[1] / q;
    sx.drawImage(inv, -100 / q - OFF, -100 / q, inv.width / q, inv.height / q);
    sx.shadowColor = 'rgba(0,0,0,0)'; sx.shadowBlur = 0; sx.shadowOffsetX = 0; sx.shadowOffsetY = 0;
    x.save(); x.setTransform(1, 0, 0, 1, 0, 0); x.globalCompositeOperation = 'source-atop'; x.globalAlpha = clamp(a);
    x.imageSmoothingEnabled = true; x.imageSmoothingQuality = 'medium';
    x.drawImage(sc, 0, 0, w, h, 0, 0, w * q, h * q);
    x.restore();
};
P4.matEnd = function (M, k) {
    const x = M.x, s = M.s, L = P4.nrm(k.L || [-0.55, 0.83]);        // light travels down-right from upper-left by default
    const SH = k.shadow || 'rgba(40,22,40,0.55)', KEY = k.key || 'rgba(255,226,180,0.22)';
    x.save(); x.setTransform(1, 0, 0, 1, 0, 0);
    // texture
    if (k.tex) {
        // texture anchored to the object's own origin (it travels with the body), blended in a temp, alpha restored
        const tc = pooled('p4tex' + M.id, M.w, M.h), tx = tc.getContext('2d'); tx.drawImage(M.c, 0, 0, M.w, M.h, 0, 0, M.w, M.h);
        const pat = tx.createPattern(P4.tex(k.tex), 'repeat');
        pat.setTransform(new DOMMatrix().translate(M.m.e - M.x0, M.m.f - M.y0).scale(M.s * (k.texS || 1)));
        tx.globalCompositeOperation = k.texMode || 'overlay'; tx.globalAlpha = k.texA ?? 0.25; tx.fillStyle = pat; tx.fillRect(0, 0, M.w, M.h);
        tx.globalCompositeOperation = 'destination-in'; tx.globalAlpha = 1; tx.drawImage(M.c, 0, 0, M.w, M.h, 0, 0, M.w, M.h);
        x.save(); x.globalCompositeOperation = 'copy'; x.drawImage(tc, 0, 0, M.w, M.h, 0, 0, M.w, M.h); x.restore();
    }
    // form light: a broad gradient across the silhouette along the light direction
    const cx = M.w / 2, cy = M.h / 2, R = Math.hypot(M.w, M.h) / 2 * (k.formR || 1);
    const ff = k.form ?? 0.7;
    if (ff > 0) {
        const g = x.createLinearGradient(cx - L[0] * R, cy - L[1] * R, cx + L[0] * R, cy + L[1] * R);
        g.addColorStop(0, KEY); g.addColorStop(0.45, 'rgba(0,0,0,0)'); g.addColorStop(1, SH);
        x.globalCompositeOperation = 'source-atop'; x.globalAlpha = ff; x.fillStyle = g; x.fillRect(0, 0, M.w, M.h);
    }
    const inv = P4.inv(M);
    // core shadow on edges facing away from the light; wide and soft
    const core = k.core ?? 0.85, cb = (k.coreBlur ?? 26) * s;
    if (core > 0) P4.inner(M, inv, k.coreC || SH, cb, [L[0] * cb * 0.9, L[1] * cb * 0.9], core);
    // occlusion: a tight dark edge all round (gives volume at the silhouette, like soft cel ink)
    if ((k.occ ?? 0.35) > 0) P4.inner(M, inv, k.occC || 'rgba(30,14,10,0.5)', (k.occBlur ?? 6) * s, [0, 0], k.occ ?? 0.35);
    // bounce: warm reflected light right at the shadow-side edge
    if (k.bounce) P4.inner(M, inv, k.bounceC || 'rgba(255,170,110,0.5)', 5 * s, [L[0] * 3 * s, L[1] * 3 * s], k.bounce);
    // key highlight band along the lit edge
    if ((k.hi ?? 0.5) > 0) P4.inner(M, inv, k.hiC || 'rgba(255,240,210,0.6)', (k.hiBlur ?? 14) * s, [-L[0] * 10 * s, -L[1] * 10 * s], k.hi ?? 0.5);
    // rim light from the back light
    if (k.rim) { const R2 = P4.nrm(k.rimDir || [-L[0], -L[1]]); P4.inner(M, inv, k.rim, (k.rimBlur ?? 4) * s, [R2[0] * (k.rimW ?? 4) * s, R2[1] * (k.rimW ?? 4) * s], k.rimA ?? 0.9); }
    x.restore();
    // fade: the part melts into what lies under it around a point (an arm into the shoulder it grows from), so the
    // join has no seam: [point (user space), r0 (fully transparent), r1 (fully opaque)]
    let fm = null;
    if (k.fade) {
        const [fp, r0, r1] = k.fade, m = M.m, dx = m.a * fp[0] + m.c * fp[1] + m.e - M.x0, dy = m.b * fp[0] + m.d * fp[1] + m.f - M.y0;
        fm = pooled('p4fm' + M.id, M.w, M.h); const fx = fm.getContext('2d'); fx.fillStyle = '#fff'; fx.fillRect(0, 0, M.w, M.h);
        const g = fx.createRadialGradient(dx, dy, r0 * s, dx, dy, Math.max(r0 + 1, r1) * s); g.addColorStop(0, 'rgba(0,0,0,1)'); g.addColorStop(1, 'rgba(0,0,0,0)');
        fx.globalCompositeOperation = 'destination-out'; fx.fillStyle = g; fx.fillRect(0, 0, M.w, M.h); fx.globalCompositeOperation = 'source-over';
    }
    // composite onto the target with an ink contour (into a temp first when the part fades into what lies under it)
    const ctx0 = M.ctx; let ctx = ctx0, ft = null;
    if (fm) { ft = pooled('p4ft' + M.id, M.w, M.h); ctx = ft.getContext('2d'); ctx.translate(-M.x0, -M.y0); }
    ctx.save(); if (!fm) ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = fm ? 1 : (k.alpha ?? 1);
    const iw = (k.inkW ?? 1.6) * s;
    // drop shadow of this part onto whatever lies under it (a leg over a flank, an arm over a chest)
    if (k.drop) {
        const dc = pooled('p4drop' + M.id, M.w, M.h), dx = dc.getContext('2d'); dx.drawImage(M.c, 0, 0, M.w, M.h, 0, 0, M.w, M.h); dx.globalCompositeOperation = 'source-in'; dx.fillStyle = k.dropC || 'rgba(30,16,10,1)'; dx.fillRect(0, 0, M.w, M.h);
        const dd = (k.dropD ?? 6) * s;
        if (fm) { dx.globalCompositeOperation = 'destination-in'; dx.drawImage(fm, 0, 0); }
        ctx0.save(); ctx0.setTransform(1, 0, 0, 1, 0, 0); ctx0.globalCompositeOperation = 'multiply'; ctx0.globalAlpha = (k.alpha ?? 1) * k.drop; ctx0.filter = `blur(${Math.max(0.5, (k.dropBlur ?? 6) * s)}px)`;
        ctx0.drawImage(dc, 0, 0, M.w, M.h, M.x0 + L[0] * dd, M.y0 + L[1] * dd, M.w, M.h); ctx0.restore();
    }
    if (iw > 0.25 && k.ink !== false) {
        const ic = pooled('p4ink' + M.id, M.w, M.h), ix = ic.getContext('2d'); ix.drawImage(M.c, 0, 0, M.w, M.h, 0, 0, M.w, M.h); ix.globalCompositeOperation = 'source-in'; ix.fillStyle = k.ink || 'rgba(36,18,12,0.75)'; ix.fillRect(0, 0, M.w, M.h);
        const n = iw > 2.5 ? 12 : 8;
        for (let i = 0; i < n; i++) { const a = i / n * TAU; ctx.drawImage(ic, 0, 0, M.w, M.h, M.x0 + Math.cos(a) * iw, M.y0 + Math.sin(a) * iw, M.w, M.h); }
    }
    if (k.blend && !fm) ctx.globalCompositeOperation = k.blend;
    ctx.drawImage(M.c, 0, 0, M.w, M.h, M.x0, M.y0, M.w, M.h);
    ctx.restore();
    if (fm) {
        ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalCompositeOperation = 'destination-in'; ctx.drawImage(fm, 0, 0); ctx.globalCompositeOperation = 'source-over';
        ctx0.save(); ctx0.setTransform(1, 0, 0, 1, 0, 0); ctx0.globalAlpha = k.alpha ?? 1; if (k.blend) ctx0.globalCompositeOperation = k.blend;
        ctx0.drawImage(ft, 0, 0, M.w, M.h, M.x0, M.y0, M.w, M.h); ctx0.restore();
    }
};
// ---------------------------------------------------------------- soft (blurred) details, blurred once in a small temp
// A canvas filter on a large canvas is applied to a layer the size of that whole canvas, for every single fill or
// stroke: forty blurred anatomy strokes inside a close-up figure cost seconds. P4.soft(a, blurPx, fn) runs fn once
// against a recorder to find the device-space bounds of what it draws, draws it unfiltered into a temp of that size,
// blurs the temp once and lays it on `a` through a's clip and compositing mode. fn must draw with paths (no Path2D
// fills, no setTransform) and have no side effects (it runs twice). blurPx is in device pixels, like ctx.filter.
P4.boundsOf = function (m0, fn, cw, ch) {
    let m = DOMMatrix.fromMatrix(m0), lw = 1, pad = 0, open = false; const stack = [], bb = [Infinity, Infinity, -Infinity, -Infinity];
    const sc = () => Math.sqrt(Math.abs(m.a * m.d - m.b * m.c));
    const pt = (x, y, r = 0) => { const p = m.transformPoint(new DOMPoint(x, y)), rr = r * sc();
        bb[0] = Math.min(bb[0], p.x - rr); bb[1] = Math.min(bb[1], p.y - rr); bb[2] = Math.max(bb[2], p.x + rr); bb[3] = Math.max(bb[3], p.y + rr); };
    const dummy = { addColorStop() {}, setTransform() {} }, noop = () => dummy;
    const st = { lineWidth: 1, globalAlpha: 1, filter: 'none', globalCompositeOperation: 'source-over', lineCap: 'butt', lineJoin: 'miter', canvas: { width: cw, height: ch } };
    const H = {
        save() { stack.push([m, lw]); }, restore() { const s = stack.pop(); if (s) [m, lw] = s; },
        translate(x, y) { m = m.translate(x, y); }, rotate(r) { m = m.rotate(r * 180 / Math.PI); }, scale(x, y) { m = m.scale(x, y ?? x); },
        transform(a, b, c, d, e, f) { m = m.multiply(new DOMMatrix([a, b, c, d, e, f])); }, setTransform() { open = true; }, resetTransform() { open = true; },
        getTransform() { return DOMMatrix.fromMatrix(m); },
        moveTo(x, y) { pt(x, y); }, lineTo(x, y) { pt(x, y); }, quadraticCurveTo(a, b, x, y) { pt(a, b); pt(x, y); },
        bezierCurveTo(a, b, c, d, x, y) { pt(a, b); pt(c, d); pt(x, y); }, arcTo(a, b, c, d) { pt(a, b); pt(c, d); },
        arc(x, y, r) { pt(x, y, r); }, ellipse(x, y, rx, ry) { pt(x, y, Math.max(rx, ry)); },
        rect(x, y, w, h) { pt(x, y); pt(x + w, y + h); pt(x + w, y); pt(x, y + h); }, fillRect(x, y, w, h) { H.rect(x, y, w, h); }, strokeRect(x, y, w, h) { H.rect(x, y, w, h); pad = Math.max(pad, lw * sc()); },
        fill(p) { if (p && typeof p === 'object') open = true; }, stroke(p) { if (p && typeof p === 'object') open = true; pad = Math.max(pad, lw * sc() + 2); },
        drawImage(img, ...v) { if (v.length === 2) H.rect(v[0], v[1], img.width, img.height); else if (v.length === 4) H.rect(v[0], v[1], v[2], v[3]); else if (v.length === 8) H.rect(v[4], v[5], v[6], v[7]); else open = true; }, fillText() { open = true; }, strokeText() { open = true; }, putImageData() { open = true; },
        createLinearGradient: noop, createRadialGradient: noop, createConicGradient: noop, createPattern: noop,
    };
    const px = new Proxy({}, {
        get(_, k) { if (k in H) return H[k]; if (k in st) return st[k]; return noop; },
        set(_, k, v) { st[k] = v; if (k === 'lineWidth') lw = v; return true; },
    });
    fn(px);
    if (open || !(bb[2] > bb[0])) return open ? [0, 0, cw, ch] : null;
    return [bb[0] - pad, bb[1] - pad, bb[2] + pad, bb[3] + pad];
};
P4.softN = 0;
P4.soft = function (a, blur, fn) {
    const m = a.getTransform(), cw = a.canvas.width, ch = a.canvas.height;
    const B = P4.boundsOf(m, fn, cw, ch); if (!B) return;
    const pad = Math.ceil(blur * 3 + 2);
    const x0 = Math.max(Math.floor(B[0]) - pad, -pad), y0 = Math.max(Math.floor(B[1]) - pad, -pad);
    const x1 = Math.min(Math.ceil(B[2]) + pad, cw + pad), y1 = Math.min(Math.ceil(B[3]) + pad, ch + pad);
    const w = x1 - x0, h = y1 - y0; if (w <= 0 || h <= 0) return;
    const bk = P4.bk(w, h), c1 = pooled('p4s1' + bk, w, h), t1 = c1.getContext('2d');
    t1.setTransform(m.a, m.b, m.c, m.d, m.e - x0, m.f - y0);
    t1.lineCap = a.lineCap; t1.lineJoin = a.lineJoin; t1.lineWidth = a.lineWidth; t1.strokeStyle = a.strokeStyle; t1.fillStyle = a.fillStyle;
    fn(t1);
    const c2 = pooled('p4s2' + bk, w, h), t2 = c2.getContext('2d');
    t2.filter = `blur(${blur}px)`; t2.drawImage(c1, 0, 0, w, h, 0, 0, w, h); t2.filter = 'none';
    a.save(); a.setTransform(1, 0, 0, 1, 0, 0); a.filter = 'none'; a.drawImage(c2, 0, 0, w, h, x0, y0, w, h); a.restore();
    P4.softN++;
};
// composite a finished material again (e.g. clipped to a forearm, over a head drawn after the body): same pixels
P4.recomposite = function (M, k) {
    const ctx = M.ctx, s = M.s; ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = k.alpha ?? 1;
    const iw = (k.inkW ?? 1.6) * s;
    if (iw > 0.25 && k.ink !== false) {
        const ic = pooled('p4ink' + M.id, M.w, M.h), ix = ic.getContext('2d'); ix.clearRect(0, 0, M.w, M.h); ix.globalCompositeOperation = 'source-over'; ix.drawImage(M.c, 0, 0, M.w, M.h, 0, 0, M.w, M.h); ix.globalCompositeOperation = 'source-in'; ix.fillStyle = k.ink || 'rgba(36,18,12,0.75)'; ix.fillRect(0, 0, M.w, M.h); ix.globalCompositeOperation = 'source-over';
        const n = iw > 2.5 ? 12 : 8;
        for (let i = 0; i < n; i++) { const a = i / n * TAU; ctx.drawImage(ic, 0, 0, M.w, M.h, M.x0 + Math.cos(a) * iw, M.y0 + Math.sin(a) * iw, M.w, M.h); }
    }
    ctx.drawImage(M.c, 0, 0, M.w, M.h, M.x0, M.y0, M.w, M.h);
    ctx.restore();
};
// composite only the part of a finished material inside a mask (drawn by fillMask in the material's user space),
// with its own ink contour around the mask: an arm of a shared skin laid again over clothing or a head
P4.recompositeMask = function (M, k, fillMask, inkMask) {
    const mc = pooled('p4rm' + P4.bk(M.w, M.h), M.w, M.h), mx = mc.getContext('2d');
    mx.setTransform(M.m.a, M.m.b, M.m.c, M.m.d, M.m.e - M.x0, M.m.f - M.y0); mx.fillStyle = '#000'; fillMask(mx);
    mx.setTransform(1, 0, 0, 1, 0, 0); mx.globalCompositeOperation = 'source-in'; mx.drawImage(M.c, 0, 0, M.w, M.h, 0, 0, M.w, M.h); mx.globalCompositeOperation = 'source-over';
    const ctx = M.ctx, s = M.s; ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = k.alpha ?? 1;
    const iw = (k.inkW ?? 1.6) * s;
    if (iw > 0.25 && k.ink !== false) {
        // ink from the uncut silhouette (inkMask), dilated, kept only near the recomposited region: no line on the cut
        const n = iw > 2.5 ? 12 : 8;
        const ic = pooled('p4rmi' + P4.bk(M.w, M.h), M.w, M.h), ix = ic.getContext('2d');
        if (inkMask) { ix.setTransform(M.m.a, M.m.b, M.m.c, M.m.d, M.m.e - M.x0, M.m.f - M.y0); ix.fillStyle = '#000'; inkMask(ix); ix.setTransform(1, 0, 0, 1, 0, 0); } else ix.drawImage(mc, 0, 0, M.w, M.h, 0, 0, M.w, M.h);
        ix.globalCompositeOperation = 'source-in'; ix.fillStyle = k.ink || 'rgba(36,18,12,0.75)'; ix.fillRect(0, 0, M.w, M.h); ix.globalCompositeOperation = 'source-over';
        const dl = pooled('p4rmo' + P4.bk(M.w, M.h), M.w, M.h), dlx = dl.getContext('2d');
        for (let i = 0; i < n; i++) { const a = i / n * TAU; dlx.drawImage(ic, Math.cos(a) * iw, Math.sin(a) * iw); }
        if (inkMask) { const gm = pooled('p4rmg' + P4.bk(M.w, M.h), M.w, M.h), gx = gm.getContext('2d'); for (let i = 0; i < n; i++) { const a = i / n * TAU; gx.drawImage(mc, Math.cos(a) * iw * 1.6, Math.sin(a) * iw * 1.6); } gx.drawImage(mc, 0, 0, M.w, M.h, 0, 0, M.w, M.h);
            dlx.globalCompositeOperation = 'destination-in'; dlx.drawImage(gm, 0, 0);
            dlx.globalCompositeOperation = 'destination-out'; dlx.drawImage(ic, 0, 0); dlx.globalCompositeOperation = 'source-over'; }   // only the ring outside the limb
        ctx.drawImage(dl, 0, 0, M.w, M.h, M.x0, M.y0, M.w, M.h);
    }
    if (k.drop) { ctx.save(); ctx.globalCompositeOperation = 'multiply'; ctx.globalAlpha = k.drop; ctx.filter = `blur(${Math.max(0.5, (k.dropBlur ?? 6) * s)}px)`; const L = P4.nrm(k.L || [-0.55, 0.83]), dd = (k.dropD ?? 6) * s;
        const dc = pooled('p4rmd' + P4.bk(M.w, M.h), M.w, M.h), dx = dc.getContext('2d'); dx.drawImage(mc, 0, 0, M.w, M.h, 0, 0, M.w, M.h); dx.globalCompositeOperation = 'source-in'; dx.fillStyle = k.dropC || 'rgba(30,16,10,1)'; dx.fillRect(0, 0, M.w, M.h);
        ctx.drawImage(dc, 0, 0, M.w, M.h, M.x0 + L[0] * dd, M.y0 + L[1] * dd, M.w, M.h); ctx.restore(); }
    ctx.drawImage(mc, 0, 0, M.w, M.h, M.x0, M.y0, M.w, M.h);
    ctx.restore();
};
// shortcut: paint a list of paths as one material
P4.paint = function (ctx, box, paths, base, look, atop) {
    const M = P4.mat(ctx, box, look);
    M.x.fillStyle = base; for (const p of paths) M.x.fill(p);
    if (atop) M.atop(atop);
    M.end(look);
};
// ---------------------------------------------------------------- shadows on the ground
// a soft contact shadow ellipse (multiply), and a projected cast shadow of a path (squashed along the light)
P4.contact = function (ctx, x, y, rx, ry, a = 0.5, c = '#2a1608') {
    ctx.save(); ctx.globalCompositeOperation = 'multiply';
    const g = ctx.createRadialGradient(x, y, 0, x, y, rx); g.addColorStop(0, col(c, a)); g.addColorStop(0.55, col(c, a * 0.55)); g.addColorStop(1, col(c, 0));
    ctx.translate(x, y); ctx.scale(1, ry / rx); ctx.translate(-x, -y); ctx.fillStyle = g; ctx.fillRect(x - rx, y - rx, rx * 2, rx * 2); ctx.restore();
};
P4.cast = function (ctx, drawSil, gx, gy, sx, sk, a = 0.45, blur = 8, c = 'rgba(40,20,10,1)') {
    // drawSil(ctx) draws the caster's silhouette in its own space with the ground at y = gy; the shadow is the silhouette
    // flattened onto the ground (scaleY sx), skewed by sk along x, blurred, multiplied
    const { s } = P4.dev(ctx);
    ctx.save(); ctx.globalCompositeOperation = 'multiply'; ctx.globalAlpha = a; ctx.filter = `blur(${Math.max(0.5, blur * s)}px)`;
    ctx.translate(gx, gy); ctx.transform(1, 0, sk, sx, 0, 0); ctx.translate(-gx, -gy);
    ctx.fillStyle = c; drawSil(ctx);
    ctx.restore();
};
// ---------------------------------------------------------------- a sprite cache for static art
P4.SPR = {};
P4.sprite = function (key, w, h, fn) {
    if (P4.SPR[key]) return P4.SPR[key];
    const c = mkCanvas(Math.ceil(w), Math.ceil(h)), x = c.getContext('2d'); fn(x, c);
    return P4.SPR[key] = c;
};
// ---------------------------------------------------------------- light helpers
P4.light = function (ctx, x, y, r, c, a = 1, mode = 'screen', sy = 1) {
    if (a <= 0.003) return;
    ctx.save(); ctx.globalCompositeOperation = mode; ctx.globalAlpha = clamp(a);
    ctx.translate(x, y); ctx.scale(1, sy);
    const g = ctx.createRadialGradient(0, 0, 0, 0, 0, r); const cc = hex2rgb(c);
    g.addColorStop(0, rgba(cc, 1)); g.addColorStop(0.3, rgba(cc, 0.5)); g.addColorStop(0.7, rgba(cc, 0.12)); g.addColorStop(1, rgba(cc, 0));
    ctx.fillStyle = g; ctx.fillRect(-r, -r, 2 * r, 2 * r); ctx.restore();
};
// a volumetric shaft from a window/door: quad from the opening to the floor, soft
P4.shaft = function (ctx, a0, a1, b0, b1, c = '#ffd9a0', a = 0.25, seed = 1, t = 0) {
    ctx.save(); ctx.globalCompositeOperation = 'screen';
    const g = ctx.createLinearGradient((a0[0] + a1[0]) / 2, (a0[1] + a1[1]) / 2, (b0[0] + b1[0]) / 2, (b0[1] + b1[1]) / 2);
    const cc = hex2rgb(c); g.addColorStop(0, rgba(cc, a)); g.addColorStop(0.6, rgba(cc, a * 0.45)); g.addColorStop(1, rgba(cc, 0));
    ctx.filter = 'blur(10px)'; ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(a0[0], a0[1]); ctx.lineTo(a1[0], a1[1]); ctx.lineTo(b1[0], b1[1]); ctx.lineTo(b0[0], b0[1]); ctx.closePath(); ctx.fill();
    ctx.filter = 'none';
    // dust motes inside the shaft
    const r = rngFrom(seed);
    for (let i = 0; i < 46; i++) {
        const u = r(), v = (r() + t * (0.02 + r() * 0.03)) % 1, p = P4.v(P4.v(a0, a1, u), P4.v(b0, b1, u), v);
        const tw = 0.5 + 0.5 * Math.sin(t * (1.3 + r() * 2) + i);
        ctx.globalAlpha = a * 1.6 * tw * (1 - v); ctx.fillStyle = c; ctx.beginPath(); ctx.arc(p[0] + Math.sin(t * 0.7 + i) * 6, p[1], 1 + r() * 2.2, 0, TAU); ctx.fill();
    }
    ctx.restore();
};
