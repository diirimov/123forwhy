// stage.js — painted sets, camera, actors, effects, grading, captions
const BW = 1350, BH = 2400; // FIG_PPM comes from underpaint/lib.js
// P3 (camera projection) comes from underpaint/lib.js
const IMG = {}, META = {};
const SETS = {
    street_day: ['far', 'street', 'near'], street_dusk: ['far', 'street', 'near'], street_empty: ['far', 'street', 'near'],
    home_day: ['room', 'shaft', 'furn'], home_night: ['room', 'furn'], home_morning: ['room', 'shaft', 'furn'], home_relapse: ['room', 'furn'],
    wharf_day: ['far', 'wharf', 'near'], market_day: ['far', 'shed', 'near'], ward_night: ['ward'], grave_dusk: ['far', 'ground'],
    skyline_gold: ['sky', 'city', 'water'], skyline_black: ['sky', 'city', 'water'],
};
// parallax depth per layer: anything that rests on the ground plane must stay at 1 or it slides off the floor
const DEPTH = { far: 0.7, sky: 0.15, city: 0.45, water: 0.8, street: 1, room: 1, wharf: 1, shed: 1, ward: 1, ground: 1, shaft: 1, furn: 1, near: 1 };
function loadImg(src) { return new Promise((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = () => rej(src); i.src = src; }); }
async function loadSets() {
    const jobs = [];
    for (const s in SETS) {
        for (const l of SETS[s]) jobs.push(loadImg(`assets/baked/${s}_${l}.webp`).then(i => IMG[s + '_' + l] = i));
        jobs.push(fetch(`assets/baked/${s}.json`).then(r => r.json()).then(j => META[s] = j).catch(() => { META[s] = {}; }));
    }
    await Promise.all(jobs);
}
// ---------------------------------------------------------------- view: (x, y) = bake point at the frame centre, z = zoom, r = roll
function V(x, y, z = 1, r = 0) { return { x, y, z, r }; }
function lerpV(a, b, k) { return { x: lerp(a.x, b.x, k), y: lerp(a.y, b.y, k), z: lerp(a.z, b.z, k), r: lerp(a.r || 0, b.r || 0, k) }; }
function shakeV(v, amt, t, seed = 1) { return { x: v.x + noise1(t * 9, seed) * amt, y: v.y + noise1(t * 9, seed + 5) * amt, z: v.z, r: (v.r || 0) + noise1(t * 7, seed + 9) * amt * 0.0008 }; }
function viewXf(ctx, v, d = 1) {
    // layer at depth d: parallax shifts the effective camera toward the bake centre
    const cx = BW / 2 + (v.x - BW / 2) * d, cy = BH / 2 + (v.y - BH / 2) * d, z = 1 + (v.z - 1) * (0.55 + 0.45 * d);
    ctx.translate(W / 2, H / 2); if (v.r) ctx.rotate(v.r); ctx.scale(z, z); ctx.translate(-cx, -cy);
}
function toScreen(v, p, d = 1) {
    const cx = BW / 2 + (v.x - BW / 2) * d, cy = BH / 2 + (v.y - BH / 2) * d, z = 1 + (v.z - 1) * (0.55 + 0.45 * d);
    let x = (p[0] - cx) * z, y = (p[1] - cy) * z; if (v.r) { const c = Math.cos(v.r), s = Math.sin(v.r); [x, y] = [x * c - y * s, x * s + y * c]; }
    return [W / 2 + x, H / 2 + y, z];
}
// pre-blurred copies of the set layers: a canvas blur radius is in screen pixels, so the source-space radius is blur / zoom.
// Quantised and cached (LRU) — blurring a 1350×2400 layer every frame is the most expensive thing the renderer could do.
const BLURC = new Map();
function blurredLayer(key, img, r) {
    const q = Math.max(0.5, Math.round(r * 2) / 2), k = key + '@' + q;
    let c = BLURC.get(k);
    if (c) { BLURC.delete(k); BLURC.set(k, c); return c; }
    const pad = Math.ceil(q * 3); c = mkCanvas(img.width, img.height);
    const x = c.getContext('2d'); x.filter = `blur(${q}px)`;
    // edge-extend so the blur does not darken the borders
    x.drawImage(img, 0, 0); x.filter = 'none';
    BLURC.set(k, c); if (BLURC.size > 28) BLURC.delete(BLURC.keys().next().value);
    return c;
}
function drawLayer(ctx, set, layer, v, o = {}) {
    let img = IMG[set + '_' + layer]; if (!img) return;
    const d = o.d ?? DEPTH[layer] ?? 1, z = 1 + (v.z - 1) * (0.55 + 0.45 * d);
    if (o.blur > 0.3) img = blurredLayer(set + '_' + layer, img, o.blur / z);
    ctx.save(); viewXf(ctx, v, d);
    if (o.alpha != null) ctx.globalAlpha = o.alpha;
    if (o.mode) ctx.globalCompositeOperation = o.mode;
    ctx.drawImage(img, 0, 0); ctx.restore();
}
// draw all layers of a set; o.blur = {layer: px}, o.between = {layer: fn} drawn after that layer (actors)
function drawSet(ctx, set, v, o = {}) {
    for (const l of SETS[set]) {
        if (o.skip && o.skip.includes(l)) continue;
        drawLayer(ctx, set, l, v, { blur: (o.blur || {})[l] ?? o.blurAll ?? 0, alpha: (o.alpha || {})[l] });
        if (o.between && o.between[l]) o.between[l]();
    }
}
// world X at depth Z that lands on screen x = fx * W (so actors can be placed by composition, never off-frame)
function Xat(set, v, fx, Z) {
    const cam = META[set].cam, z = v.z, cx = v.x;           // d = 1 layer: screen x = W/2 + (bx - v.x) * z
    const bx = v.x + (fx * W - W / 2) / z; return (bx - cam.cx) * Z / cam.f;
}
// screen point of a world point through the view
function wp(set, v, X, Y, Z) { return toScreen(v, P3(META[set].cam, X, Y, Z)); }
// pixels per metre on screen at depth Z
function ppm(set, v, Z) { return META[set].cam.f / Z * v.z; }
// a character standing at world (X, Z) of a set, drawn through the view
function actor(ctx, set, v, C, pose, X, Z, L, t, o = {}) {
    const cam = META[set].cam, p = P3(cam, X, o.Y || 0, Z), s = cam.f / Z / FIG_PPM * (C.h / 760) * (C.child ? 1.0 : 1) ;
    const sc = toScreen(v, p, o.d ?? 1);
    const scale = cam.f / Z / FIG_PPM * sc[2];
    ctx.save(); if (o.blur > 0.3) ctx.filter = `blur(${o.blur.toFixed(1)}px)`;
    const r = figure(ctx, C, mergeP(pose, { x: sc[0], y: sc[1], s: scale * (o.sMul || 1) }), L, t, o);
    ctx.restore(); return r;
}
// draw fn into an offscreen layer (only the box [x, y, w, h]) and composite it with ONE blur —
// never set ctx.filter around many primitives: every path would be blurred on its own (seconds per frame)
const BLURPOOL = {};
function blurDraw(ctx, r, fn, box = [0, 0, W, H]) {
    if (r < 0.3) { fn(ctx); return; }
    const [bx, by, bw, bh] = box.map(Math.round), pad = Math.ceil(r * 3), w = bw + pad * 2, h = bh + pad * 2, key = w + 'x' + h;
    const c = BLURPOOL[key] || (BLURPOOL[key] = mkCanvas(w, h)), x = c.getContext('2d');
    x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, w, h); x.setTransform(new DOMMatrix().translateSelf(pad - bx, pad - by).multiplySelf(ctx.getTransform()));   // box is in screen space; drawing keeps the caller's transform
    fn(x);
    ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.filter = `blur(${r.toFixed(1)}px)`; ctx.drawImage(c, bx - pad, by - pad); ctx.restore();
}
// ---------------------------------------------------------------- effects
function grain(ctx, t, a = 0.07) {
    const k = Math.floor(t * 24) % 4, tex = TEX['grain' + k]; if (!tex) return;
    ctx.save(); ctx.globalCompositeOperation = 'overlay'; ctx.globalAlpha = a;
    const p = ctx.createPattern(tex, 'repeat'); p.setTransform(new DOMMatrix().translateSelf((k * 137) % 256, (k * 71) % 256)); ctx.fillStyle = p; ctx.fillRect(0, 0, W, H); ctx.restore();
}
function vignette(ctx, a = 0.55, color = '10,6,8', r0 = 0.45) {
    ctx.save(); ctx.fillStyle = rg(ctx, W / 2, H * 0.46, H * r0 * 0.5, H * 0.78, [[0, `rgba(${color},0)`], [1, `rgba(${color},${a})`]]); ctx.fillRect(0, 0, W, H); ctx.restore();
}
// colour script: grade looks applied over the composed frame
const LOOKS = {
    opening: { soft: ['#ffb040', 0.35], mul: ['#5a3a20', 0.18], scr: ['#2a1400', 0.0], vig: 0.7, sat: 0.0 },
    day: { soft: ['#ffd8a0', 0.22], mul: ['#ffffff', 0], vig: 0.35, sat: -0.0 },
    sick: { soft: ['#c8c860', 0.25], mul: ['#a8b090', 0.2], vig: 0.5, sat: 0.12 },
    hospital: { soft: ['#5a7ab0', 0.3], mul: ['#8090b0', 0.2], vig: 0.62, sat: 0.1 },
    hope: { soft: ['#ffe0b0', 0.3], scr: ['#ffe8c8', 0.08], vig: 0.3, sat: 0 },
    relapse: { soft: ['#e8d030', 0.32], mul: ['#6a6070', 0.25], vig: 0.7, sat: 0.15, con: 0.15 },
    empty: { soft: ['#3a6a68', 0.4], mul: ['#6a8a88', 0.25], vig: 0.62, sat: 0.35, amber: 0.15 },
    finale: { soft: ['#ffb020', 0.4], mul: ['#2a1a10', 0.15], vig: 0.75, sat: 0.1, con: 0.2 },
};
function mixLook(a, b, k) { // blend two looks by k
    const A = LOOKS[a] || a, B = LOOKS[b] || b, r = {};
    for (const key of new Set([...Object.keys(A), ...Object.keys(B)])) {
        const x = A[key], y = B[key];
        if (Array.isArray(x) || Array.isArray(y)) { const xx = x || [y[0], 0], yy = y || [x[0], 0]; r[key] = [col(mix(xx[0], yy[0], k)).replace(/rgba\((\d+),(\d+),(\d+),[^)]+\)/, (m, r1, g1, b1) => '#' + [r1, g1, b1].map(q => (+q).toString(16).padStart(2, '0')).join('')), lerp(xx[1], yy[1], k)]; }
        else r[key] = lerp(x || 0, y || 0, k);
    }
    return r;
}
function grade(ctx, look, o = {}) {
    const L = typeof look === 'string' ? LOOKS[look] : look;
    ctx.save();
    if (L.sat > 0) { ctx.globalCompositeOperation = 'saturation'; ctx.globalAlpha = L.sat; ctx.fillStyle = '#808080'; ctx.fillRect(0, 0, W, H); }
    if (L.con > 0) { ctx.globalCompositeOperation = 'soft-light'; ctx.globalAlpha = L.con; ctx.fillStyle = lg(ctx, 0, 0, 0, H, [[0, '#000'], [0.5, '#808080'], [1, '#000']]); ctx.globalAlpha = L.con; ctx.fillStyle = '#404040'; ctx.fillRect(0, 0, W, H); }
    if (L.mul && L.mul[1] > 0) { ctx.globalCompositeOperation = 'multiply'; ctx.globalAlpha = L.mul[1]; ctx.fillStyle = L.mul[0]; ctx.fillRect(0, 0, W, H); }
    if (L.soft && L.soft[1] > 0) { ctx.globalCompositeOperation = 'soft-light'; ctx.globalAlpha = L.soft[1]; ctx.fillStyle = L.soft[0]; ctx.fillRect(0, 0, W, H); }
    if (L.scr && L.scr[1] > 0) { ctx.globalCompositeOperation = 'screen'; ctx.globalAlpha = L.scr[1]; ctx.fillStyle = L.scr[0]; ctx.fillRect(0, 0, W, H); }
    if (L.amber > 0) { ctx.globalCompositeOperation = 'soft-light'; ctx.globalAlpha = L.amber; ctx.fillStyle = rg(ctx, W * 0.5, H * 0.3, 0, H * 0.6, [[0, '#ffa030'], [1, '#203040']]); ctx.fillRect(0, 0, W, H); }
    ctx.restore();
    if (L.vig) vignette(ctx, L.vig);
}
// candle: flame + glow (additive); flicker on t
function candle(ctx, x, y, s, t, o = {}) {
    const fl = 1 + Math.sin(t * 13) * 0.06 + noise1(t * 7, o.seed || 1) * 0.1;
    glow(ctx, x, y - 14 * s, 260 * s * fl * (o.glow ?? 1), '#ff9a40', 0.32 * (o.ga ?? 1));
    glow(ctx, x, y - 14 * s, 70 * s * fl, '#ffd890', 0.5 * (o.ga ?? 1));
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    const sway = noise1(t * 5, (o.seed || 1) + 3) * 2;
    ctx.fillStyle = 'rgba(255,170,60,0.9)'; ctx.beginPath(); ctx.moveTo(-5, -2); ctx.quadraticCurveTo(-6, -18, sway, -32 * fl); ctx.quadraticCurveTo(6, -18, 5, -2); ctx.quadraticCurveTo(0, 3, -5, -2); ctx.fill();
    ctx.fillStyle = 'rgba(255,248,220,0.95)'; ctx.beginPath(); ctx.moveTo(-2.5, -3); ctx.quadraticCurveTo(-3, -12, sway * 0.6, -20 * fl); ctx.quadraticCurveTo(3, -12, 2.5, -3); ctx.fill();
    ctx.fillStyle = 'rgba(60,80,200,0.6)'; ctx.beginPath(); ctx.ellipse(0, -3, 2.5, 3, 0, 0, TAU); ctx.fill();
    ctx.restore();
}
// fire in an iron basket / barrel (tar fires), with smoke column
function fire(ctx, x, y, s, t, o = {}) {
    const seed = o.seed || 1;
    glow(ctx, x, y - 60 * s, 520 * s, '#ff7020', 0.4 * (o.ga ?? 1));
    for (let i = 0; i < 14; i++) {
        const ph = (t * (1.6 + (i % 3) * 0.3) + i * 0.137 + seed) % 1, bx = x + (hash(i + seed) - 0.5) * 70 * s, h = (90 + hash(i * 3 + seed) * 90) * s;
        const yy = y - ph * h, w = (1 - ph) * (26 + hash(i * 7) * 14) * s, sw = noise1(t * 3 + i, seed) * 18 * s;
        ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = (1 - ph) * 0.55;
        ctx.fillStyle = ph < 0.3 ? '#ffe0a0' : ph < 0.6 ? '#ff9a30' : '#d84a10';
        ctx.beginPath(); ctx.moveTo(bx - w, yy + w); ctx.quadraticCurveTo(bx - w * 0.6 + sw, yy - w * 1.6, bx + sw * 1.4, yy - w * 2.6); ctx.quadraticCurveTo(bx + w * 0.6 + sw, yy - w * 1.6, bx + w, yy + w); ctx.closePath(); ctx.fill(); ctx.restore();
    }
    if (o.smoke !== false) smoke(ctx, x, y - 150 * s, t, { s: s * 1.4, n: 10, color: o.smokeC || '#2a2224', a: 0.5, rise: 420 * s, seed });
    // sparks
    for (let i = 0; i < 10; i++) { const ph = (t * 0.7 + hash(i * 11 + seed)) % 1, sx = x + (hash(i + 4) - 0.5) * 90 * s + Math.sin(ph * 9 + i) * 20 * s, sy = y - 60 * s - ph * 340 * s; ctx.fillStyle = `rgba(255,200,120,${(1 - ph) * 0.9})`; ctx.fillRect(sx, sy, 3 * s, 3 * s); }
}
// a swarm: n mosquitoes orbiting a centre with noise; s = size of each
function swarm(ctx, cx, cy, n, rad, s, t, o = {}) {
    for (let i = 0; i < n; i++) {
        const a = hash(i * 3.1 + (o.seed || 0)) * TAU + t * (0.8 + hash(i) * 1.4) * (i % 2 ? 1 : -1);
        const r = rad * (0.25 + hash(i * 7.7) * 0.75);
        const x = cx + Math.cos(a) * r + noise1(t * 2 + i, 3) * rad * 0.2, y = cy + Math.sin(a * 1.3) * r * 0.6 + noise1(t * 2 + i, 9) * rad * 0.2;
        const ss = s * (0.6 + hash(i * 1.3) * 0.8);
        mqDot(ctx, x, y, ss, t, i, o.a ?? 1);
    }
}
function dust(ctx, t, n = 40, color = '255,230,190', a = 0.5, region = [0, 0, W, H]) {
    for (let i = 0; i < n; i++) { const x = region[0] + ((hash(i * 3.3) * region[2] + t * (8 + hash(i) * 14)) % region[2]), y = region[1] + ((hash(i * 7.1) * region[3] - t * (4 + hash(i * 2) * 10)) % region[3] + region[3]) % region[3], r = 1 + hash(i * 5) * 2.5; ctx.fillStyle = `rgba(${color},${a * (0.4 + 0.6 * Math.sin(t * 2 + i) ** 2)})`; ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill(); }
}
function flash(ctx, a, color = '#fff0d0') { if (a <= 0.005) return; ctx.save(); ctx.globalCompositeOperation = 'screen'; ctx.globalAlpha = clamp(a); ctx.fillStyle = color; ctx.fillRect(0, 0, W, H); ctx.restore(); }
function black(ctx, a) { if (a <= 0.005) return; ctx.save(); ctx.globalAlpha = clamp(a); ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H); ctx.restore(); }
// ---------------------------------------------------------------- captions & titles
function caption(ctx, lines, t, t0, t1, o = {}) {
    if (t < t0 - 0.05 || t > t1 + 0.3) return;
    const fin = easeOut(span(t, t0, t0 + 0.22)), fout = 1 - span(t, t1, t1 + 0.25), a = fin * fout;
    if (a <= 0) return;
    const fs = o.fs || 60, y0 = o.y || 1500, lh = fs * 1.18;
    ctx.save(); ctx.textAlign = 'center'; ctx.textBaseline = 'alphabetic'; ctx.font = `600 ${fs}px "Cormorant Garamond", serif`;
    const wmax = Math.max(...lines.map(l => ctx.measureText(l).width));
    // soft dark band behind for legibility
    ctx.globalAlpha = a * 0.55; ctx.fillStyle = rg(ctx, W / 2, y0 + (lines.length - 1) * lh / 2 - fs * 0.3, 0, wmax * 0.75, [[0, 'rgba(8,6,6,0.85)'], [0.7, 'rgba(8,6,6,0.45)'], [1, 'rgba(8,6,6,0)']]);
    ctx.save(); ctx.translate(W / 2, y0 + (lines.length - 1) * lh / 2 - fs * 0.3); ctx.scale(1, (lines.length * lh + fs) / (wmax * 1.5)); ctx.beginPath(); ctx.arc(0, 0, wmax * 0.75, 0, TAU); ctx.restore(); ctx.fill();
    lines.forEach((l, i) => {
        const la = a * easeOut(span(t, t0 + i * 0.12, t0 + i * 0.12 + 0.25));
        const dy = (1 - easeOut(span(t, t0 + i * 0.12, t0 + i * 0.12 + 0.3))) * 14;
        ctx.globalAlpha = la; ctx.shadowColor = 'rgba(0,0,0,0.85)'; ctx.shadowBlur = 14; ctx.shadowOffsetY = 3;
        ctx.fillStyle = o.color || '#f6efe2'; ctx.fillText(l, W / 2, y0 + i * lh + dy);
    });
    ctx.restore();
}
function title(ctx, text, t, t0, t1, o = {}) {
    if (t < t0 || t > t1 + 0.4) return;
    const k = easeOut(span(t, t0, t0 + 0.3)), out = 1 - span(t, t1, t1 + 0.35), a = k * out;
    const fs = o.fs || 86, y = o.y || H * 0.42;
    ctx.save(); ctx.textAlign = 'center'; ctx.font = `700 ${fs}px Cinzel, serif`;
    const words = text.split('\n');
    words.forEach((w, i) => {
        const wk = easeOut(span(t, t0 + i * 0.1, t0 + i * 0.1 + 0.35));
        ctx.globalAlpha = a * wk; ctx.save(); ctx.translate(W / 2, y + i * fs * 1.15); ctx.scale(1 + (1 - wk) * 0.15, 1 + (1 - wk) * 0.15);
        ctx.shadowColor = o.glow || 'rgba(0,0,0,0.9)'; ctx.shadowBlur = 24;
        ctx.fillStyle = o.color || '#f2d48a'; if (o.spacing) ctx.letterSpacing = o.spacing + 'px'; ctx.fillText(w, 0, 0); ctx.restore();
    });
    ctx.restore();
}
// ---------------------------------------------------------------- the patient in bed: pillow, head lying, quilt over the body, optional arm
function bedPatient(ctx, x, y, s, C, ex, L, t, o = {}) {
    // (x, y) = head centre on the pillow; s = head size px; body extends to +x (o.dir)
    const dir = o.dir ?? 1;
    ctx.save();
    // pillow
    ctx.fillStyle = col('#ece6d8'); ctx.beginPath(); ctx.ellipse(x - dir * s * 0.1, y + s * 0.28, s * 0.95, s * 0.42, 0, 0, TAU); ctx.fill();
    ctx.fillStyle = col('#b8ae9a', 0.55); ctx.beginPath(); ctx.ellipse(x - dir * s * 0.05, y + s * 0.42, s * 0.7, s * 0.16, 0, 0, TAU); ctx.fill();
    // head (lying: rotated so the face looks up/toward camera)
    ctx.save(); ctx.translate(x, y); ctx.rotate(dir * (o.roll ?? -1.25)); head(ctx, 0, 0, s, C, ex, L, { t, detail: 1 }); ctx.restore();
    // quilt over the body
    const breath = Math.sin(t * (o.breathRate || 2.4)) * s * 0.03 * (o.breath ?? 1);
    const qc = o.quilt || '#8a3a30';
    const q = [[x + dir * s * 0.45, y + s * 0.55], [x + dir * s * 0.7, y + s * 0.05 - breath], [x + dir * s * 1.6, y - s * 0.12 - breath], [x + dir * s * 2.8, y - s * 0.02], [x + dir * s * 4.2, y + s * 0.1], [x + dir * s * 4.4, y + s * 1.4], [x + dir * s * 0.3, y + s * 1.4]];
    ctx.fillStyle = col(qc); smoothPath(ctx, q, true, 0.35); ctx.fill();
    ctx.save(); smoothPath(ctx, q, true, 0.35); ctx.clip();
    for (let i = 0; i < 6; i++) for (let j = 0; j < 3; j++) if ((i + j) % 2) { ctx.fillStyle = col(['#c8a868', '#4a5a6a', '#e0d4bc', '#6a3a2a'][(i + j * 2) % 4], 0.85); ctx.fillRect(x + dir * s * (0.5 + i * 0.65), y - s * 0.3 + j * s * 0.55, dir * s * 0.62, s * 0.52); }
    ctx.fillStyle = lg(ctx, 0, y - s * 0.3, 0, y + s * 1.4, [[0, 'rgba(255,240,210,0.25)'], [1, 'rgba(0,0,0,0.4)']]); ctx.fillRect(x - s * 5, y - s, s * 10, s * 3);
    for (let i = 0; i < 5; i++) taperCurve(ctx, [x + dir * s * (1 + i * 0.6), y - s * 0.05], [x + dir * s * (1.2 + i * 0.6), y + s * 0.5], [x + dir * s * (1.0 + i * 0.65), y + s * 1.3], s * 0.03, s * 0.01, '#2a1410', 0.4);
    ctx.restore();
    // turned-down sheet edge
    taper(ctx, [[x + dir * s * 0.5, y + s * 0.5], [x + dir * s * 0.75, y + s * 0.02 - breath], [x + dir * s * 1.6, y - s * 0.1 - breath]], s * 0.1, s * 0.08, '#ece6d8', 1);
    if (o.arm) o.arm(ctx, x, y, s);
    ctx.restore();
}
// rig hand drawn big for inserts
function bigHand(ctx, x, y, a, size, pose, C, L, t, o = {}) {
    const sk = (o.sick || 0) > 0 ? mix(C.skin.base, C.skin.jaundice || mix(C.skin.base, '#d2b448', 0.6), o.sick * 0.7) : hex2rgb(C.skin.base);
    // forearm + sleeve
    const back = [x - Math.cos(a) * size * 2.2, y - Math.sin(a) * size * 2.2];
    limb(ctx, [back, [x, y]], [size * 0.62, size * 0.5], sk, L, { inkW: size * 0.02, capS: false, inkC: shadowOf(C.skin.base, 0.7) });
    if (o.sleeve) limb(ctx, [[x - Math.cos(a) * size * 3.4, y - Math.sin(a) * size * 3.4], [x - Math.cos(a) * size * 1.4, y - Math.sin(a) * size * 1.4]], [size * 0.85, size * 0.78], o.sleeve, L, { inkW: size * 0.02 });
    hand(ctx, [x, y], a, size, pose, o.mirror ?? 1, sk, L, { view: o.view || 'back', t, tremble: o.tremble });
}
