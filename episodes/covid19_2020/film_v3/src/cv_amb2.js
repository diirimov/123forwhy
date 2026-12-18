// ============================================================================
// COVID-19 V2 · S04's ambulance as a real vehicle: a van cab with a box body, seen in three-quarter perspective.
// Every point goes through the street camera (cvP). The side liveries (doors, seams, stripes, lettering, the star of
// life, lamp bezels, the cab window) are painted once into textures in metres and laid onto the panels in thin
// perspective strips. Faces carry night shading: sky light from above, occlusion toward the road, falloff toward the
// rear, rounded edges catching the light, the strobes' red and blue spilling over the paint. Glass reflects with the
// crew behind it; wheels have tyres, steel rims, hubs, nuts and spin blur; headlights have housings, projectors and
// daytime strips, beams on the wet road, a flare and their reflections. The vehicle is mirrored into the wet asphalt.
//   cvAmb2(ctx, C, o)   o: { X, Z (centre on the ground), yaw (0 = driving at the lens, + = toward screen-right),
//                            t, dist (metres driven), st (cvStrobe), roll, heave, wet (reflection strength) }
// Only the configuration the shot uses is fully dressed: the front and the vehicle's right flank (-u) toward the lens.
// ============================================================================
'use strict';
const AMB2 = { hl: 3.3, bw: 1.17, cw: 1.0, b0: 0.6, b1: 2.95, bF: 1.25, axF: 2.52, axR: -1.55, R: 0.4, K: 240 };
const AMB2_TEX = {};
const AMB2_WHITE = '#eef1f5', AMB2_RED = '#c62a22', AMB2_BLUE = '#1f4cae';
// points over the top of an arch (rear to front) between its crossings of the line v = vCut
function amb2Arch(wc, vc, r, vCut, n = 16) {
    const a0 = Math.asin(clamp((vCut - vc) / r, -1, 1)), out = [];
    for (let i = 0; i <= n; i++) { const a = Math.PI - a0 - (Math.PI - 2 * a0) * i / n; out.push([wc + r * Math.cos(a), vc + r * Math.sin(a)]); }
    return out;
}
// side profiles in (w, v): the cab (round the front wheel arch, up the fender, the hood line, the A-pillar, the roof)
// and the box (round the rear arch)
const AMB2_CAB = [[1.25, 0.5], ...amb2Arch(2.52, 0.4, 0.54, 0.5), [3.3, 0.5], [3.36, 0.64], [3.34, 0.98], [3.28, 1.07], [2.5, 1.25], [1.86, 2.06], [1.76, 2.14], [1.62, 2.17], [1.25, 2.17]];
const AMB2_BOXP = [[-3.3, 0.6], ...amb2Arch(-1.55, 0.4, 0.6, 0.6), [1.25, 0.6], [1.25, 2.95], [-3.3, 2.95]];
const AMB2_WIN = [[1.40, 1.33], [2.34, 1.33], [1.82, 1.98], [1.40, 1.98]];
const AMB2_DOOR = (() => { const p = [[1.32, 0.6]]; for (let i = 0; i <= 10; i++) { const a = 2.80 - (2.80 - 1.946) * i / 10; p.push([2.52 + 0.6 * Math.cos(a), 0.4 + 0.6 * Math.sin(a)]); }
    return [...p, [2.38, 1.25], [1.84, 2.03], [1.32, 2.06]]; })();

// ---------------------------------------------------------------- textures (painted once, metres -> pixels)
function amb2Seam(g, path, K) {   // a shut line: a dark groove with the light catching its lower lip
    g.save(); g.lineJoin = 'round'; g.lineWidth = 0.012 * K; g.strokeStyle = 'rgba(64,72,92,0.8)'; path(); g.stroke();
    g.translate(0, 0.008 * K); g.lineWidth = 0.007 * K; g.strokeStyle = 'rgba(255,255,255,0.85)'; path(); g.stroke(); g.restore();
}
function amb2Star(g, x, y, a) {   // the star of life: a blue six-armed cross, white edged, with the rod and serpent
    g.save(); g.translate(x, y);
    g.fillStyle = '#ffffff'; for (let q = 0; q < 3; q++) { g.save(); g.rotate(q * Math.PI / 3); g.beginPath(); g.roundRect(-a * 0.2, -a * 0.56, a * 0.4, a * 1.12, a * 0.04); g.fill(); g.restore(); }
    g.fillStyle = AMB2_BLUE; for (let q = 0; q < 3; q++) { g.save(); g.rotate(q * Math.PI / 3); g.beginPath(); g.roundRect(-a * 0.16, -a * 0.5, a * 0.32, a * 1.0, a * 0.03); g.fill(); g.restore(); }
    g.fillStyle = '#ffffff'; g.fillRect(-a * 0.024, -a * 0.38, a * 0.048, a * 0.76); g.beginPath(); g.ellipse(0, -a * 0.37, a * 0.05, a * 0.035, 0, 0, TAU); g.fill();
    g.strokeStyle = '#ffffff'; g.lineWidth = a * 0.034; g.lineCap = 'round'; g.beginPath(); for (let i = 0; i <= 24; i++) { const yy = -a * 0.27 + i / 24 * a * 0.58, xx = Math.sin(i / 24 * Math.PI * 3.2) * a * 0.075 * (1 - i / 40); i ? g.lineTo(xx, yy) : g.moveTo(xx, yy); } g.stroke();
    g.restore();
}
function amb2Bezel(g, x, y, w, h, r) {   // a chrome lamp bezel (the lens itself is drawn live, so it can flash)
    g.fillStyle = lg(g, x, y, x, y + h, [[0, '#f4f6fa'], [0.45, '#9aa2ae'], [0.55, '#6c7480'], [1, '#c8ced6']]); g.beginPath(); g.roundRect(x, y, w, h, r); g.fill();
    g.strokeStyle = 'rgba(40,44,52,0.6)'; g.lineWidth = 1.2; g.stroke();
}
function amb2BoxTex() {
    if (AMB2_TEX.box) return AMB2_TEX.box;
    const K = AMB2.K, w0 = -AMB2.hl, w1 = AMB2.bF, v0 = AMB2.b0, v1 = AMB2.b1;
    const c = mkCanvas(Math.ceil((w1 - w0) * K), Math.ceil((v1 - v0) * K)), g = c.getContext('2d');
    const X = w => (w - w0) * K, Y = v => (v1 - v) * K, R = (wa, wb, va, vb) => [X(wa), Y(vb), (wb - wa) * K, (vb - va) * K];
    g.fillStyle = AMB2_WHITE; g.fillRect(0, 0, c.width, c.height);
    // panels are never perfectly flat: long soft waves in the paint
    for (let i = 0; i < 7; i++) { const x = X(-3.1 + i * 0.68), hw = 0.3 * K; g.fillStyle = lg(g, x - hw, 0, x + hw, 0, [[0, 'rgba(255,255,255,0)'], [0.5, i % 2 ? 'rgba(255,255,255,0.5)' : 'rgba(70,80,104,0.06)'], [1, 'rgba(255,255,255,0)']]); g.fillRect(x - hw, 0, hw * 2, c.height); }
    // the lower rub rail
    g.fillStyle = '#2e3239'; g.fillRect(...R(w0, w1, v0, 0.72)); g.fillStyle = 'rgba(255,255,255,0.4)'; g.fillRect(...R(w0, w1, 0.712, 0.72)); g.fillStyle = 'rgba(0,0,0,0.25)'; g.fillRect(...R(w0, w1, 0.722, 0.735));
    // the stripes
    g.fillStyle = AMB2_RED; g.fillRect(...R(w0, w1, 1.06, 1.28)); g.fillStyle = 'rgba(255,255,255,0.16)'; g.fillRect(...R(w0, w1, 1.255, 1.28)); g.fillStyle = 'rgba(60,0,0,0.18)'; g.fillRect(...R(w0, w1, 1.06, 1.08));
    g.fillStyle = AMB2_BLUE; g.fillRect(...R(w0, w1, 1.33, 1.375));
    // the side entry door (front of the box): frosted window lit from inside, the star of life, a paddle handle
    amb2Seam(g, () => { g.beginPath(); g.roundRect(...R(0.2, 1.1, 0.74, 2.8), 0.05 * K); }, K);
    g.fillStyle = '#131418'; g.beginPath(); g.roundRect(...R(0.3, 1.0, 1.98, 2.62), 0.07 * K); g.fill();
    { const [x, y, w, h] = R(0.33, 0.97, 2.01, 2.59); g.fillStyle = lg(g, x, y, x, y + h, [[0, '#e8eef6'], [0.5, '#d6dde8'], [1, '#b4bfcf']]); g.beginPath(); g.roundRect(x, y, w, h, 0.05 * K); g.fill();
      g.fillStyle = rg(g, x + w * 0.5, y + h * 0.55, 4, w * 0.6, [[0, 'rgba(255,246,220,0.95)'], [1, 'rgba(255,246,220,0)']]); g.fill();
      g.fillStyle = 'rgba(120,130,150,0.18)'; g.fillRect(x + w * 0.62, y + h * 0.2, w * 0.18, h * 0.8);   // a cabinet's shadow through the frosting
      g.fillStyle = 'rgba(255,255,255,0.5)'; g.fillRect(x + 3, y + 3, w - 6, 2); }
    amb2Star(g, X(0.65), Y(1.66), 0.4 * K);
    { const [x, y, w, h] = R(0.3, 0.44, 1.44, 1.5); g.fillStyle = lg(g, x, y, x, y + h, [[0, '#dfe3ea'], [1, '#6e7682']]); g.beginPath(); g.roundRect(x, y, w, h, 3); g.fill(); g.fillStyle = 'rgba(20,22,28,0.7)'; g.fillRect(x + 3, y + h - 3, w - 6, 2); }
    // a grab handle beside the door
    { const [x, y, w, h] = R(0.1, 0.14, 1.2, 2.0); g.fillStyle = lg(g, x, 0, x + w, 0, [[0, '#7a828e'], [0.4, '#f2f4f8'], [1, '#8a929e']]); g.beginPath(); g.roundRect(x, y, w, h, w / 2); g.fill(); g.fillStyle = 'rgba(30,34,40,0.35)'; g.fillRect(x + w + 1, y + 4, 3, h - 4); }
    // compartment doors, each with a recessed latch
    for (const [wa, wb] of [[-1.05, 0.05], [-3.15, -2.25]]) { amb2Seam(g, () => { g.beginPath(); g.roundRect(...R(wa, wb, 0.78, 2.66), 0.04 * K); }, K);
        const [x, y, w, h] = R(wa + 0.1, wa + 0.26, 0.86, 0.94); g.fillStyle = '#20232a'; g.beginPath(); g.roundRect(x - 3, y - 3, w + 6, h + 6, 4); g.fill(); g.fillStyle = lg(g, x, y, x, y + h, [[0, '#f0f2f6'], [1, '#7a828c']]); g.beginPath(); g.roundRect(x, y, w, h, 3); g.fill(); }
    // a louvred vent high at the back, a fuel flap low
    { for (let q = 0; q < 6; q++) { const [x, y, w] = R(-2.95, -2.55, 2.24 + q * 0.035, 2.25 + q * 0.035); g.fillStyle = 'rgba(40,46,58,0.7)'; g.fillRect(x, y, w, 2.5); g.fillStyle = 'rgba(255,255,255,0.8)'; g.fillRect(x, y + 2.5, w, 1.2); } }
    amb2Seam(g, () => { g.beginPath(); g.arc(X(-2.6), Y(0.92), 0.07 * K, 0, TAU); }, K);
    // lettering
    { g.save(); g.font = `900 ${0.5 * K}px Inter`; g.textAlign = 'center'; g.textBaseline = 'alphabetic'; const tw = g.measureText('AMBULANCE').width, maxw = 3.0 * K, sx = Math.min(1, maxw / tw);
      g.translate(X(-1.5), Y(1.5)); g.scale(sx, 1); g.fillStyle = 'rgba(80,10,10,0.25)'; g.fillText('AMBULANCE', 1.5, 2); g.fillStyle = AMB2_RED; g.fillText('AMBULANCE', 0, 0); g.restore(); }
    // lamp bezels: the warning lamps at the top corners, the scene light, two clearance markers
    for (const [wa, wb] of [[0.92, 1.17], [-3.25, -3.0]]) amb2Bezel(g, ...R(wa, wb, 2.64, 2.88), 0.03 * K);
    amb2Bezel(g, ...R(-0.62, -0.14, 2.6, 2.84), 0.03 * K); { const [x, y, w, h] = R(-0.6, -0.16, 2.62, 2.82); g.fillStyle = lg(g, x, y, x, y + h, [[0, '#d8dee8'], [1, '#8e98a8']]); g.fillRect(x, y, w, h); g.strokeStyle = 'rgba(255,255,255,0.5)'; g.lineWidth = 1; for (let q = 1; q < 6; q++) { g.beginPath(); g.moveTo(x + w * q / 6, y); g.lineTo(x + w * q / 6, y + h); g.stroke(); } }
    // rounded edges: the roof edge rolls toward the sky, the front edge toward the lens, the rear edge away
    g.fillStyle = lg(g, 0, 0, 0, 0.1 * K, [[0, 'rgba(255,255,255,0.95)'], [0.4, 'rgba(255,255,255,0.35)'], [0.7, 'rgba(40,50,70,0.14)'], [1, 'rgba(40,50,70,0)']]); g.fillRect(0, 0, c.width, 0.1 * K);
    g.fillStyle = lg(g, c.width, 0, c.width - 0.09 * K, 0, [[0, 'rgba(255,255,255,0.9)'], [0.5, 'rgba(255,255,255,0.3)'], [1, 'rgba(255,255,255,0)']]); g.fillRect(c.width - 0.09 * K, 0, 0.09 * K, c.height);
    g.fillStyle = lg(g, 0, 0, 0.12 * K, 0, [[0, 'rgba(26,32,48,0.5)'], [1, 'rgba(26,32,48,0)']]); g.fillRect(0, 0, 0.12 * K, c.height);
    // the wheel arch: cut through, edged with a black flare
    g.globalCompositeOperation = 'destination-out'; g.fillStyle = '#000000'; g.beginPath(); g.arc(X(AMB2.axR), Y(0.4), 0.6 * K, 0, TAU); g.fill(); g.globalCompositeOperation = 'source-over';
    g.strokeStyle = '#1e2025'; g.lineWidth = 0.075 * K; g.beginPath(); g.arc(X(AMB2.axR), Y(0.4), 0.64 * K, Math.PI, TAU); g.stroke();
    g.strokeStyle = 'rgba(255,255,255,0.22)'; g.lineWidth = 0.012 * K; g.beginPath(); g.arc(X(AMB2.axR), Y(0.4), 0.675 * K, Math.PI * 1.08, Math.PI * 1.92); g.stroke();
    return AMB2_TEX.box = c;
}
function amb2CabTex() {
    if (AMB2_TEX.cab) return AMB2_TEX.cab;
    const K = AMB2.K, w0 = 1.25, w1 = 3.42, v0 = 0.3, v1 = 2.2;
    const c = mkCanvas(Math.ceil((w1 - w0) * K), Math.ceil((v1 - v0) * K)), g = c.getContext('2d');
    const X = w => (w - w0) * K, Y = v => (v1 - v) * K;
    const path = (L, close = true) => { g.beginPath(); L.forEach(([w, v], i) => i ? g.lineTo(X(w), Y(v)) : g.moveTo(X(w), Y(v))); if (close) g.closePath(); };
    g.save(); path(AMB2_CAB); g.clip();
    g.fillStyle = AMB2_WHITE; g.fillRect(0, 0, c.width, c.height);
    // a soft crease along the flank and the fender's swell over the wheel
    g.fillStyle = lg(g, 0, Y(1.32), 0, Y(1.16), [[0, 'rgba(255,255,255,0)'], [0.5, 'rgba(255,255,255,0.6)'], [0.56, 'rgba(70,80,104,0.16)'], [1, 'rgba(70,80,104,0)']]); g.fillRect(0, Y(1.32), c.width, 0.16 * K);
    g.fillStyle = rg(g, X(2.52), Y(0.62), 0.2 * K, 0.75 * K, [[0, 'rgba(255,255,255,0.45)'], [1, 'rgba(255,255,255,0)']]); g.fillRect(0, 0, c.width, c.height);
    // the step under the door
    g.fillStyle = '#272a30'; path([[1.2, 0.45], [2.02, 0.45], [1.99, 0.63], [1.2, 0.63]]); g.fill(); g.fillStyle = 'rgba(255,255,255,0.3)'; g.fillRect(X(1.25), Y(0.632), X(1.98) - X(1.25), 2);
    // the stripe sweeping down the fender to the lamp, the pinstripe over it
    g.fillStyle = AMB2_RED; path([[1.2, 1.06], [2.28, 1.06], [3.42, 0.84], [3.42, 1.03], [2.32, 1.28], [1.2, 1.28]]); g.fill();
    g.fillStyle = AMB2_BLUE; path([[1.2, 1.33], [2.32, 1.33], [3.42, 1.08], [3.42, 1.12], [2.34, 1.375], [1.2, 1.375]]); g.fill();
    // the door's shut lines
    amb2Seam(g, () => path(AMB2_DOOR), K);
    // the window: rubber surround, then glass with the cab's dark inside, a head-rest and the passenger in it
    g.fillStyle = '#121317'; g.lineJoin = 'round'; g.lineWidth = 0.05 * K; g.strokeStyle = '#121317'; path(AMB2_WIN); g.fill(); g.stroke();
    g.save(); path(AMB2_WIN); g.clip();
    g.fillStyle = lg(g, 0, Y(1.98), 0, Y(1.33), [[0, '#33405e'], [0.45, '#1a2236'], [1, '#0b0f18']]); g.fillRect(0, 0, c.width, c.height);
    g.fillStyle = '#070a10'; g.beginPath(); g.ellipse(X(1.66), Y(1.76), 0.11 * K, 0.13 * K, -0.1, 0, TAU); g.fill();
    g.beginPath(); g.moveTo(X(1.4), Y(1.33)); g.quadraticCurveTo(X(1.45), Y(1.6), X(1.62), Y(1.62)); g.lineTo(X(1.8), Y(1.6)); g.quadraticCurveTo(X(1.98), Y(1.52), X(2.04), Y(1.33)); g.closePath(); g.fill();
    g.fillStyle = 'rgba(110,170,240,0.22)'; g.beginPath(); g.ellipse(X(1.75), Y(1.74), 0.025 * K, 0.08 * K, 0, 0, TAU); g.fill();   // dash light on the cheek
    g.fillStyle = lg(g, X(1.5), Y(1.98), X(2.1), Y(1.33), [[0, 'rgba(180,200,240,0)'], [0.42, 'rgba(180,200,240,0)'], [0.47, 'rgba(180,200,240,0.22)'], [0.6, 'rgba(180,200,240,0.08)'], [0.64, 'rgba(180,200,240,0)']]); g.fillRect(0, 0, c.width, c.height);
    g.fillStyle = 'rgba(255,255,255,0.12)'; g.fillRect(X(1.4), Y(1.98), X(2.3) - X(1.4), 0.03 * K);
    g.restore();
    // the mirror's base, the door handle, the side marker, the wheel arch's flare
    g.fillStyle = '#16171b'; path([[2.2, 1.33], [2.36, 1.33], [2.3, 1.48]]); g.fill();
    g.fillStyle = '#25282e'; g.beginPath(); g.roundRect(X(1.44), Y(1.215), 0.17 * K, 0.05 * K, 0.02 * K); g.fill(); g.fillStyle = 'rgba(255,255,255,0.35)'; g.fillRect(X(1.46), Y(1.212), 0.13 * K, 1.5);
    g.fillStyle = '#c87a1c'; g.beginPath(); g.roundRect(X(3.02), Y(0.93), 0.14 * K, 0.05 * K, 0.02 * K); g.fill();
    g.strokeStyle = '#1e2025'; g.lineWidth = 0.07 * K; g.beginPath(); g.arc(X(2.52), Y(0.4), 0.575 * K, Math.PI, TAU); g.stroke();
    g.strokeStyle = 'rgba(255,255,255,0.2)'; g.lineWidth = 0.012 * K; g.beginPath(); g.arc(X(2.52), Y(0.4), 0.61 * K, Math.PI * 1.08, Math.PI * 1.92); g.stroke();
    // rounded edges: the A-pillar and roof roll toward the sky; the nose rolls round to the grille
    g.lineWidth = 0.06 * K; g.strokeStyle = 'rgba(255,255,255,0.8)'; path([[2.5, 1.25], [1.86, 2.06], [1.76, 2.14], [1.62, 2.17], [1.2, 2.17]], false); g.stroke();
    g.fillStyle = lg(g, X(3.38), 0, X(3.18), 0, [[0, 'rgba(255,255,255,0.75)'], [1, 'rgba(255,255,255,0)']]); g.fillRect(X(3.18), 0, X(3.42) - X(3.18), c.height);
    g.fillStyle = lg(g, X(1.25), 0, X(1.36), 0, [[0, 'rgba(26,32,48,0.35)'], [1, 'rgba(26,32,48,0)']]); g.fillRect(X(1.25), 0, 0.11 * K, c.height);
    g.restore();
    return AMB2_TEX.cab = c;
}

// ---------------------------------------------------------------- the vehicle's frame and projection
function amb2Frame(C, o) {
    const sy = Math.sin(o.yaw), cy = Math.cos(o.yaw), hx = sy, hz = -cy, ux = cy, uz = sy;
    const roll = o.roll || 0, cr = Math.cos(roll), sr = Math.sin(roll), heave = o.heave || 0, pitch = o.pitch || 0, mir = o.mirror ? -1 : 1;
    // roll leans the body (positive: the top toward -u) about a centre 0.7 m up; wheels pass body = false
    const W3 = (u, v, w, body = true) => { if (body) { const dv = v - 0.7, u2 = u * cr - dv * sr; v = 0.7 + u * sr + dv * cr + heave + w * pitch; u = u2; } return [o.X + w * hx + u * ux, v, o.Z + w * hz + u * uz]; };
    const P = (u, v, w, body = true) => { const p = W3(u, v, w, body); return cvP(C, p[0], mir * p[1], p[2]); };
    const N = (nu, nv, nw) => [nw * hx + nu * ux, nv, nw * hz + nu * uz];
    const vis = (n, pt) => { const q = W3(...pt), m = N(...n); return m[0] * (C.X - q[0]) + m[1] * (C.Y - q[1]) - m[2] * q[2] > 0; };
    const scale = (u, v, w) => C.f / W3(u, v, w)[2];   // pixels per metre at a point
    return { P, W3, N, vis, scale, hx, hz, ux, uz };
}
// a texture laid on the plane u = const, in vertical strips (each strip an affine map: vertical lines keep their
// depth, so only the run along w needs cutting); texture x = (w - w0)·K, y = (v1 - v)·K
function amb2Warp(g, F, tex, u, w0, v1, wa, wb, va, vb) {
    // strips about 2.5 px wide on screen keep the parallelogram error under a fifth of a pixel; each overlaps the next
    // by a pixel so no seam shows
    const K = AMB2.K, pa = F.P(u, vb, wa), pb = F.P(u, vb, wb), len = Math.hypot(pb[0] - pa[0], pb[1] - pa[1]), n = clamp(Math.ceil(len / 2.5), 8, 400), dw = (wb - wa) / n, ov = (wb - wa) / Math.max(1, len) * 1.2;
    for (let j = 0; j < n; j++) {
        const wj = wa + j * dw, wk = Math.min(wb, wj + dw + ov), O = F.P(u, vb, wj), Px = F.P(u, vb, wk), Py = F.P(u, va, wj);
        const sx = (wj - w0) * K, sw = Math.min((wk - wj) * K, tex.width - sx), sy = (v1 - vb) * K, sh = (vb - va) * K;
        if (sw <= 0.05) continue;
        g.save(); g.transform((Px[0] - O[0]) / ((wk - wj) * K), (Px[1] - O[1]) / ((wk - wj) * K), (Py[0] - O[0]) / sh, (Py[1] - O[1]) / sh, O[0], O[1]);
        g.drawImage(tex, sx, sy, sw, sh, 0, 0, sw, sh); g.restore();
    }
}
// a wheel on its own plane (u = const): the tyre as a short cylinder, the sidewall, a steel rim with hand holes,
// a hub with nuts; holes and nuts are smeared over the spin of one shutter
function amb2Wheel(g, F, uo, ui, w, R, rot, o = {}) {
    const E = (u) => { const c = F.P(u, R, w, false), a = F.P(u, R, w + R, false), b = F.P(u, 2 * R, w, false); return [a[0] - c[0], a[1] - c[1], b[0] - c[0], b[1] - c[1], c[0], c[1]]; };
    const inT = (u, fn) => { const e = E(u); g.save(); g.transform(...e); fn(); g.restore(); };
    const disc = (r) => { g.beginPath(); g.arc(0, 0, r, 0, TAU); };
    const n = 8; for (let k = 0; k <= n; k++) inT(lerp(ui, uo, k / n), () => { disc(1); g.fillStyle = o.dark ? '#08090a' : k === n ? '#16171a' : k % 3 === 1 ? '#121315' : '#0c0d0f'; g.fill(); });
    if (o.dark) return;
    inT(uo, () => {
        let q = g.createRadialGradient(0, 0, 0.6, 0, 0, 1); q.addColorStop(0, '#2c2e33'); q.addColorStop(0.3, '#1e1f23'); q.addColorStop(0.85, '#17181b'); q.addColorStop(1, '#0b0b0d'); g.fillStyle = q; disc(1); g.fill();
        g.strokeStyle = 'rgba(150,170,215,0.2)'; g.lineWidth = 0.07; g.beginPath(); g.arc(0, 0, 0.88, 0.25, 2.0); g.stroke();
        g.strokeStyle = 'rgba(0,0,0,0.5)'; g.lineWidth = 0.04; disc(0.66); g.stroke();
        q = g.createRadialGradient(-0.1, 0.16, 0.04, 0, 0, 0.64); q.addColorStop(0, '#a3aab4'); q.addColorStop(0.5, '#7b818b'); q.addColorStop(0.82, '#b2b9c3'); q.addColorStop(1, '#4b5058'); g.fillStyle = q; disc(0.64); g.fill();
        g.strokeStyle = '#d0d6de'; g.lineWidth = 0.03; disc(0.615); g.stroke(); g.strokeStyle = 'rgba(28,30,36,0.55)'; g.lineWidth = 0.025; disc(0.545); g.stroke();
        const ns = 5, bl = o.blur || 0;
        for (let s_ = 0; s_ < ns; s_++) { const a0 = rot + bl * (s_ / (ns - 1) - 0.5); g.globalAlpha = 1.7 / ns;
            g.fillStyle = '#121316'; for (let h = 0; h < 8; h++) { const a = a0 + h * TAU / 8; g.save(); g.rotate(a); g.beginPath(); g.ellipse(0.41, 0, 0.11, 0.07, 0, 0, TAU); g.fill(); g.restore(); }
            g.fillStyle = '#d6dae0'; for (let h = 0; h < 8; h++) { const a = a0 + 0.2 + h * TAU / 8; g.beginPath(); g.arc(Math.cos(a) * 0.2, Math.sin(a) * 0.2, 0.03, 0, TAU); g.fill(); } }
        g.globalAlpha = 1;
        q = g.createRadialGradient(-0.05, 0.07, 0.02, 0, 0, 0.27); q.addColorStop(0, '#c4c9d0'); q.addColorStop(0.7, '#80868f'); q.addColorStop(1, '#3e4248'); g.fillStyle = q; disc(0.27); g.fill();
        g.strokeStyle = 'rgba(20,22,26,0.5)'; g.lineWidth = 0.02; disc(0.27); g.stroke();
        for (let h = 0; h < 8; h++) { const a = rot + 0.2 + h * TAU / 8; g.fillStyle = 'rgba(214,218,224,0.55)'; g.beginPath(); g.arc(Math.cos(a) * 0.2, Math.sin(a) * 0.2, 0.032, 0, TAU); g.fill(); }
    });
    if (o.dual) inT(uo - 0.07, () => { const q = g.createRadialGradient(-0.03, 0.05, 0.01, 0, 0, 0.17); q.addColorStop(0, '#d2d6dc'); q.addColorStop(1, '#5a5f67'); g.fillStyle = q; disc(0.17); g.fill(); g.fillStyle = '#2a2d33'; disc(0.07); g.fill(); });
    else inT(uo - 0.02, () => { g.fillStyle = '#30343b'; disc(0.1); g.fill(); g.fillStyle = 'rgba(255,255,255,0.35)'; g.beginPath(); g.arc(0, 0, 0.08, 0.6, 2.2); g.lineWidth = 0.02; g.strokeStyle = 'rgba(255,255,255,0.35)'; g.stroke(); });
}

// ---------------------------------------------------------------- the body (drawn twice: once mirrored for the wet road)
function cvAmb2Body(g, C, o) {
    const F = amb2Frame(C, o), P = F.P, A = AMB2, st = o.st || { r: 0, b: 0 }, mir = !!o.mirror, out = [];
    const poly = (L, body = true) => { g.beginPath(); L.forEach((q, i) => { const p = P(q[0], q[1], q[2], body); i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1]); }); g.closePath(); };
    const side = (u, prof) => prof.map(([w, v]) => [u, v, w]);
    const shade = (L, a3, b3, stops) => { g.save(); poly(L); g.clip(); g.globalCompositeOperation = 'multiply'; const a = P(...a3), b = P(...b3); g.fillStyle = lg(g, a[0], a[1], b[0], b[1], stops); g.fillRect(0, 0, W, H); g.restore(); };
    const fillP = (L, f) => { poly(L); g.fillStyle = f; g.fill(); };
    const strokeL = (L, c, lw) => { g.beginPath(); L.forEach((q, i) => { const p = P(...q); i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1]); }); g.strokeStyle = c; g.lineWidth = lw; g.lineCap = 'round'; g.lineJoin = 'round'; g.stroke(); };
    const k0 = F.scale(0, 1.5, 1.0), lens = (L, c, on, cOff) => { poly(L); const a = P(...L[0]), b = P(...L[2]); g.fillStyle = lg(g, a[0], a[1], b[0], b[1], [[0, col(mix(cOff, c, on))], [0.5, col(mix(mix(cOff, c, on), '#ffffff', 0.75 * on))], [1, col(mix(cOff, c, on))]]); g.fill(); };
    const rot = -(o.dist || 0) / A.R, blur = o.blur ?? 0.25;
    const SKY = [[0, '#c9d2ea'], [0.5, '#a3aecb'], [1, '#565e77']];

    // far-side wheels (seen under the body) and the far mirror
    amb2Wheel(g, F, 0.99, 0.74, A.axF, A.R, rot, { dark: true }); amb2Wheel(g, F, 1.1, 0.56, A.axR, A.R, rot, { dark: true });
    const mirrorRig = (s) => { const head = [[s * 1.25, 1.42, 2.36], [s * 1.37, 1.42, 2.3], [s * 1.37, 1.98, 2.3], [s * 1.25, 1.98, 2.36]];
        strokeL([[s * 1.0, 1.52, 2.33], [s * 1.28, 1.58, 2.32]], '#141518', Math.max(1.5, 0.035 * k0)); strokeL([[s * 1.0, 1.9, 2.3], [s * 1.28, 1.88, 2.32]], '#141518', Math.max(1.5, 0.035 * k0));
        fillP(head, '#18191d'); const a = P(s * 1.31, 1.98, 2.33), b = P(s * 1.31, 1.42, 2.33); g.fillStyle = lg(g, a[0], a[1], b[0], b[1], [[0, 'rgba(120,130,160,0.35)'], [0.15, 'rgba(120,130,160,0.08)'], [1, 'rgba(0,0,0,0)']]); poly(head); g.fill();
        fillP([[s * 1.37, 1.42, 2.3], [s * 1.37, 1.42, 2.18], [s * 1.37, 1.98, 2.18], [s * 1.37, 1.98, 2.3]], '#0f1013'); };
    mirrorRig(1);

    // ---- the box
    fillP(side(-A.bw + 0.04, amb2Arch(A.axR, 0.4, 0.6, 0.6).concat([[A.axR + 0.6, 0.6], [A.axR - 0.6, 0.6]])), '#060608');
    amb2Wheel(g, F, -1.1, -0.56, A.axR, A.R, rot, { dual: true, blur });
    fillP([[-1.06, 0.12, -2.34], [-1.06, 0.12, -2.24], [-1.06, 0.6, -2.24], [-1.06, 0.6, -2.34]], '#101114');   // mud flap
    amb2Warp(g, F, amb2BoxTex(), -A.bw, -A.hl, A.b1, -A.hl, A.bF, A.b0, A.b1);
    const boxS = side(-A.bw, AMB2_BOXP);
    shade(boxS, [-A.bw, A.b1, -1], [-A.bw, A.b0, -1], SKY);
    shade(boxS, [-A.bw, 1.8, A.bF], [-A.bw, 1.8, -A.hl], [[0, '#ffffff'], [1, '#949db6']]);
    // the box front above and beside the cab
    const boxF = [[-A.bw, A.b0, A.bF], [A.bw, A.b0, A.bF], [A.bw, A.b1, A.bF], [-A.bw, A.b1, A.bF]];
    fillP(boxF, AMB2_WHITE); shade(boxF, [0, A.b1, A.bF], [0, A.b0, A.bF], [[0, '#dbe1f2'], [0.35, '#bcc5de'], [1, '#7e88a6']]);
    shade(boxF, [-A.bw, 2.5, A.bF], [A.bw, 2.5, A.bF], [[0, '#ffffff'], [1, '#c2c9dc']]);
    { const y0 = A.b1; for (const [ua, ub, c, on] of [[-1.1, -0.82, '#ff2a20', st.r], [0.82, 1.1, '#ff2a20', st.b], [-0.2, 0.2, '#fff4e0', st.b * 0.8]]) {
        fillP([[ua - 0.02, y0 - 0.33, A.bF + 0.005], [ub + 0.02, y0 - 0.33, A.bF + 0.005], [ub + 0.02, y0 - 0.07, A.bF + 0.005], [ua - 0.02, y0 - 0.07, A.bF + 0.005]], '#9aa2ae');
        lens([[ua, y0 - 0.31, A.bF + 0.01], [ub, y0 - 0.31, A.bF + 0.01], [ub, y0 - 0.09, A.bF + 0.01], [ua, y0 - 0.09, A.bF + 0.01]], c, on, c === '#fff4e0' ? '#8a8a84' : '#4a1210');
        out.push({ p: P((ua + ub) / 2, y0 - 0.2, A.bF + 0.02), c, k: on, r: 0.9 }); }
      for (const s of [-1, 1]) { lens([[s * 0.4, 2.895, A.bF + 0.01], [s * 0.5, 2.895, A.bF + 0.01], [s * 0.5, 2.93, A.bF + 0.01], [s * 0.4, 2.93, A.bF + 0.01]], '#ffb020', 0.8, '#7a4a10'); out.push({ p: P(s * 0.45, 2.91, A.bF), c: '#ffb020', k: 0.5, r: 0.12 }); }
      // the star of life over the cab
      const c0 = P(0, 2.5, A.bF + 0.01), cu = P(0.15, 2.5, A.bF + 0.01), cv = P(0, 2.65, A.bF + 0.01); g.save(); g.transform((cu[0] - c0[0]) / 0.15, (cu[1] - c0[1]) / 0.15, -(cv[0] - c0[0]) / 0.15, -(cv[1] - c0[1]) / 0.15, c0[0], c0[1]);
      amb2Star(g, 0, 0, 0.3); g.restore(); }
    // side warning lamps and clearance markers (live lenses in the bezels)
    for (const [wa, wb, on] of [[0.94, 1.15, st.r], [-3.23, -3.02, st.b]]) { lens([[-A.bw - 0.012, 2.66, wa], [-A.bw - 0.012, 2.66, wb], [-A.bw - 0.012, 2.86, wb], [-A.bw - 0.012, 2.86, wa]], '#ff2a20', on, '#4a1210'); out.push({ p: P(-A.bw - 0.02, 2.76, (wa + wb) / 2), c: '#ff2a20', k: on, r: 0.8 }); }
    for (const w of [-0.95, -2.05]) { lens([[-A.bw - 0.01, 2.885, w - 0.06], [-A.bw - 0.01, 2.885, w + 0.06], [-A.bw - 0.01, 2.925, w + 0.06], [-A.bw - 0.01, 2.925, w - 0.06]], '#ffb020', 0.8, '#7a4a10'); out.push({ p: P(-A.bw - 0.01, 2.905, w), c: '#ffb020', k: 0.45, r: 0.1 }); }
    // the box's rounded front corner and roof edge catch the light
    strokeL([[-A.bw, A.b0 + 0.02, A.bF], [-A.bw, A.b1 - 0.02, A.bF]], 'rgba(255,255,255,0.75)', Math.max(1.5, 0.03 * k0));
    strokeL([[-A.bw + 0.02, A.b1, A.bF], [A.bw - 0.02, A.b1, A.bF]], 'rgba(255,255,255,0.6)', Math.max(1.2, 0.022 * k0));

    // ---- the cab
    fillP(side(-A.cw + 0.04, amb2Arch(A.axF, 0.4, 0.54, 0.5).concat([[A.axF + 0.54, 0.5], [A.axF - 0.54, 0.5]])), '#060608');
    amb2Wheel(g, F, -0.99, -0.74, A.axF, A.R, rot, { blur });
    amb2Warp(g, F, amb2CabTex(), -A.cw, 1.25, 2.2, 1.25, 3.42, 0.3, 2.2);
    const cabS = side(-A.cw, AMB2_CAB);
    shade(cabS, [-A.cw, 2.17, 2.2], [-A.cw, 0.5, 2.2], SKY);
    shade(cabS, [-A.cw, 1.3, 3.4], [-A.cw, 1.3, 1.25], [[0, '#ffffff'], [1, '#dde2ec']]);
    // the nose: grille panel (it leans back a little), the bumper wrapping round, lamps, grille, plate
    const wF = (v) => 3.36 - (v - 0.64) * 0.19, FP = (u, v) => [u, v, wF(v)];
    const nose = [FP(-1.0, 0.64), FP(1.0, 0.64), FP(0.97, 1.0), FP(0.93, 1.07), FP(-0.93, 1.07), FP(-0.97, 1.0)];
    fillP(nose, AMB2_WHITE); shade(nose, FP(0, 1.07), FP(0, 0.64), [[0, '#d6dcee'], [1, '#7e88a5']]); shade(nose, FP(-1, 0.85), FP(1, 0.85), [[0, '#ffffff'], [1, '#c8cfe0']]);
    // the grille: a dark mesh, chrome slats and surround, a plain round badge (no maker's mark)
    const gr = [FP(-0.55, 0.68), FP(0.55, 0.68), FP(0.52, 1.0), FP(-0.52, 1.0)];
    fillP(gr.map(q => [q[0] * 1.04, q[1] + (q[1] > 0.8 ? 0.015 : -0.015), q[2] + 0.005]), '#a6aeba'); fillP(gr, '#0e1014');
    for (let s_ = 0; s_ < 4; s_++) { const v = 0.72 + s_ * 0.075; poly([FP(-0.53, v), FP(0.53, v), FP(0.53, v + 0.022), FP(-0.53, v + 0.022)]); const a = P(...FP(0, v + 0.022)), b = P(...FP(0, v)); g.fillStyle = lg(g, a[0], a[1], b[0], b[1], [[0, '#f0f3f8'], [1, '#5d6570']]); g.fill(); }
    { const c0 = P(...FP(0, 0.84)), r = 0.07 * F.scale(0, 0.84, 3.3); g.fillStyle = rg(g, c0[0] - r * 0.3, c0[1] - r * 0.3, 1, r, [[0, '#f4f6fa'], [1, '#7a828e']]); ellipse(g, c0[0], c0[1], r * Math.abs(Math.cos(o.yaw)) + 0.5, r * 0.8); g.fill(); g.strokeStyle = '#2a2e36'; g.lineWidth = 1.2; g.stroke(); }
    // headlights: housing, chrome reflector, projector, a daytime strip along the top, the indicator at the corner
    const hlOn = o.lights ?? 1;
    for (const s of [-1, 1]) { const ui = s * 0.6, uo = s * 0.985, H_ = [FP(ui, 0.82), FP(uo, 0.84), FP(uo, 1.0), FP(s * 0.64, 1.035)];
        fillP(H_, '#1a1d24'); poly(H_); const a = P(...FP(s * 0.79, 1.02)), b = P(...FP(s * 0.79, 0.82)); g.fillStyle = lg(g, a[0], a[1], b[0], b[1], [[0, '#59606c'], [0.5, '#262a32'], [1, '#3a404a']]); g.fill();
        const pc = P(...FP(s * 0.75, 0.92)), pr = 0.058 * F.scale(s * 0.75, 0.92, 3.3);
        g.fillStyle = rg(g, pc[0], pc[1], 0, pr * 1.6, [[0, '#ffffff'], [0.5, hlOn ? '#fff6e4' : '#9aa2ae'], [1, 'rgba(160,170,190,0)']]); ellipse(g, pc[0], pc[1], pr * 1.6 * Math.max(0.5, Math.cos(o.yaw)), pr * 1.5); g.fill();
        g.fillStyle = hlOn ? '#ffffff' : '#c8d0dc'; ellipse(g, pc[0], pc[1], pr * Math.max(0.5, Math.cos(o.yaw)), pr); g.fill();
        const pc2 = P(...FP(s * 0.9, 0.92)); g.fillStyle = rg(g, pc2[0], pc2[1], 0, pr * 1.3, [[0, hlOn ? '#fffaf0' : '#b8c0cc'], [1, 'rgba(200,210,230,0)']]); ellipse(g, pc2[0], pc2[1], pr * 1.2 * Math.max(0.5, Math.cos(o.yaw)), pr * 1.1); g.fill();
        strokeL([FP(s * 0.63, 1.015), FP(s * 0.96, 0.99)], hlOn ? '#ffffff' : '#dfe4ec', Math.max(1.5, 0.022 * k0));
        fillP([FP(s * 0.95, 0.85), FP(s * 0.985, 0.845), FP(s * 0.985, 0.95), FP(s * 0.95, 0.95)], '#e08a24');
        g.strokeStyle = 'rgba(220,228,240,0.55)'; g.lineWidth = 1.2; poly(H_); g.stroke();
        out.push({ p: pc, c: '#fff4dc', k: hlOn, r: 1, head: s }); }
    // the headlight wraps round the corner onto the near flank
    fillP([[-1.002, 0.84, 3.16], [-1.002, 0.84, 3.33], [-1.002, 1.0, 3.3], [-1.002, 1.02, 3.2]], '#262a32'); fillP([[-1.004, 0.86, 3.22], [-1.004, 0.86, 3.3], [-1.004, 0.95, 3.3], [-1.004, 0.95, 3.22]], '#e08a24');
    // the bumper
    const bmp = [[-0.92, 0.33, 3.45], [0.92, 0.33, 3.45], [0.92, 0.64, 3.43], [-0.92, 0.64, 3.43]];
    fillP([[-1.05, 0.33, 3.28], [-0.92, 0.33, 3.45], [-0.92, 0.64, 3.43], [-1.05, 0.64, 3.28]], '#22252a');
    if (F.vis([0, 1, 0], [0, 0.64, 3.36])) fillP([[-1.05, 0.64, 3.28], [-0.92, 0.64, 3.43], [0.92, 0.64, 3.43], [1.05, 0.64, 3.28]], '#50555e');
    fillP(bmp, '#2e3137'); shade(bmp, [0, 0.64, 3.44], [0, 0.33, 3.44], [[0, '#d2d8e8'], [1, '#6a7286']]);
    strokeL([[-0.92, 0.62, 3.435], [0.92, 0.62, 3.435]], 'rgba(200,210,230,0.35)', Math.max(1, 0.012 * k0));
    fillP([[-0.6, 0.355, 3.452], [0.6, 0.355, 3.452], [0.6, 0.39, 3.452], [-0.6, 0.39, 3.452]], '#121316');
    fillP([[-0.25, 0.41, 3.455], [0.25, 0.41, 3.455], [0.25, 0.53, 3.455], [-0.25, 0.53, 3.455]], '#e2e5ea');
    g.strokeStyle = '#2a2d33'; g.lineWidth = Math.max(1, 0.01 * k0); poly([[-0.24, 0.415, 3.457], [0.24, 0.415, 3.457], [0.24, 0.525, 3.457], [-0.24, 0.525, 3.457]]); g.stroke();
    for (const s of [-1, 1]) { const c0 = P(s * 0.76, 0.48, 3.452), r = 0.055 * F.scale(s * 0.76, 0.48, 3.45), sx = Math.max(0.5, Math.cos(o.yaw));
        g.fillStyle = '#8a929e'; ellipse(g, c0[0], c0[1], r * 1.25 * sx, r * 1.25); g.fill(); g.fillStyle = rg(g, c0[0], c0[1], 0, r, [[0, '#ffffff'], [0.6, '#fff0d0'], [1, '#c8b890']]); ellipse(g, c0[0], c0[1], r * sx, r); g.fill();
        out.push({ p: c0, c: '#ffe8c0', k: 0.6, r: 0.35 }); }
    // the hood (only from above)
    if (F.vis([0, 0.98, 0.2], [0, 1.15, 2.9])) { const hood = [FP(-0.93, 1.07), FP(0.93, 1.07), [0.98, 1.25, 2.5], [-0.98, 1.25, 2.5]]; fillP(hood, AMB2_WHITE); shade(hood, FP(0, 1.07), [0, 1.25, 2.5], [[0, '#c4cce4'], [1, '#e8ecf6']]); }
    // the windscreen: its frame in the paint, then the cab inside (dash glow, the crew), then the glass's reflections
    const WFr = [[-1.0, 1.25, 2.5], [1.0, 1.25, 2.5], [0.98, 2.06, 1.86], [0.93, 2.15, 1.75], [-0.93, 2.15, 1.75], [-0.98, 2.06, 1.86]];
    fillP(WFr, AMB2_WHITE); shade(WFr, [0, 2.15, 1.75], [0, 1.25, 2.5], [[0, '#c3cbe4'], [1, '#a2acc8']]);
    const WS = [[-0.87, 1.29, 2.465], [0.87, 1.29, 2.465], [0.82, 2.03, 1.885], [-0.82, 2.03, 1.885]];
    g.save(); poly(WS); g.clip();
    { const a = P(0, 2.03, 1.885), b = P(0, 1.29, 2.465); g.fillStyle = lg(g, a[0], a[1], b[0], b[1], [[0, '#080b14'], [1, '#04050a']]); g.fillRect(0, 0, W, H); }
    fillP([[-0.98, 1.3, 2.4], [0.98, 1.3, 2.4], [0.98, 1.46, 2.18], [-0.98, 1.46, 2.18]], '#0b0d13');
    { const c0 = P(0.45, 1.48, 2.18); glow(g, c0[0], c0[1], 0.35 * F.scale(0.45, 1.48, 2.18), '#4aa0ff', 0.4, 'source-over'); }
    for (const [u, hv, tilt] of [[0.45, 1.8, 0.05], [-0.47, 1.77, -0.12]]) { const k = F.scale(u, hv, 1.55), hc = P(u, hv, 1.55);
        poly([[u - 0.27, 1.3, 1.5], [u + 0.27, 1.3, 1.5], [u + 0.2, 1.6, 1.52], [u + 0.07, 1.67, 1.53], [u - 0.07, 1.67, 1.53], [u - 0.2, 1.6, 1.52]]); g.fillStyle = '#121722'; g.fill();
        g.fillStyle = '#141a26'; ellipse(g, hc[0], hc[1], 0.1 * k * Math.max(0.6, Math.cos(o.yaw)), 0.125 * k, tilt); g.fill();
        g.strokeStyle = 'rgba(90,150,235,0.28)'; g.lineWidth = Math.max(1, 0.012 * k); g.beginPath(); g.ellipse(hc[0], hc[1], 0.1 * k * Math.max(0.6, Math.cos(o.yaw)), 0.125 * k, tilt, 0.2, 1.3); g.stroke(); }
    { const a = P(-0.1, 1.95, 1.93), b = P(0.1, 1.89, 1.95); g.fillStyle = '#0a0b0e'; g.fillRect(Math.min(a[0], b[0]), Math.min(a[1], b[1]), Math.abs(b[0] - a[0]) + 1, Math.abs(b[1] - a[1]) + 1); strokeL([[0, 1.95, 1.93], [0, 2.03, 1.885]], '#0a0b0e', Math.max(1, 0.015 * k0)); }
    g.globalCompositeOperation = 'screen';
    { const a = P(0, 2.03, 1.885), b = P(0, 1.29, 2.465); g.fillStyle = lg(g, a[0], a[1], b[0], b[1], [[0, 'rgba(110,126,180,0.42)'], [0.3, 'rgba(60,70,108,0.16)'], [1, 'rgba(20,24,38,0.06)']]); g.fillRect(0, 0, W, H);
      const l0 = P(-0.9, 2.03, 1.885), l1 = P(0.2, 1.29, 2.465); const d = [l1[0] - l0[0], l1[1] - l0[1]];
      g.fillStyle = lg(g, l0[0], l0[1], l0[0] + d[1] * 0.9 + d[0] * 0.5, l0[1] - d[0] * 0.9 + d[1] * 0.5, [[0, 'rgba(255,255,255,0)'], [0.3, 'rgba(255,255,255,0)'], [0.36, 'rgba(255,255,255,0.16)'], [0.48, 'rgba(255,255,255,0.05)'], [0.55, 'rgba(255,255,255,0.12)'], [0.58, 'rgba(255,255,255,0)'], [1, 'rgba(255,255,255,0)']]); g.fillRect(0, 0, W, H);
      for (const [u, v, c, a_] of [[-0.45, 1.95, '#ffcf8a', 0.35], [0.55, 1.9, '#ffcf8a', 0.25], [0, 1.85, st.r > st.b ? '#ff3a2a' : '#3a6aff', 0.22 * Math.max(st.r, st.b)]]) { const q = P(u, v, 1.93); glow(g, q[0], q[1], 0.35 * F.scale(u, v, 1.93), c, a_, 'screen'); } }
    g.restore();
    g.strokeStyle = '#0a0b0e'; g.lineJoin = 'round'; g.lineWidth = Math.max(1.5, 0.045 * k0); poly(WS); g.stroke();
    strokeL([[-0.84, 1.315, 2.445], [-0.12, 1.305, 2.452]], '#0b0c10', Math.max(1.5, 0.02 * k0)); strokeL([[0.04, 1.315, 2.445], [0.78, 1.305, 2.452]], '#0b0c10', Math.max(1.5, 0.02 * k0));
    // the nose's rounded corner and the A-pillar edge
    strokeL([[-0.995, 0.66, 3.355], [-0.99, 1.0, 3.29], [-0.95, 1.07, 3.27]], 'rgba(255,255,255,0.8)', Math.max(1.5, 0.026 * k0));
    strokeL([[-0.995, 1.26, 2.49], [-0.97, 2.06, 1.86]], 'rgba(255,255,255,0.55)', Math.max(1.2, 0.02 * k0));
    // the light bar on the cab roof: chrome base, eight lenses (red on the near half, blue on the far), an end lens
    { const u0 = -0.8, u1 = 0.8, v0 = 2.15, v1 = 2.32, w0 = 1.3, w1 = 1.64;
      fillP([[u0, v0, w0], [u0, v0, w1], [u0, v1, w1], [u0, v1, w0]], '#16181c'); lens([[u0 - 0.003, v0 + 0.03, w0 + 0.03], [u0 - 0.003, v0 + 0.03, w1 - 0.03], [u0 - 0.003, v1 - 0.02, w1 - 0.03], [u0 - 0.003, v1 - 0.02, w0 + 0.03]], '#ff2a20', st.r, '#4a1210');
      fillP([[u0, v0, w1], [u1, v0, w1], [u1, v1, w1], [u0, v1, w1]], '#14161a');
      for (let k = 0; k < 8; k++) { const ua = lerp(u0 + 0.03, u1 - 0.03, k / 8) + 0.008, ub = lerp(u0 + 0.03, u1 - 0.03, (k + 1) / 8) - 0.008, red = k < 4, on = red ? st.r : st.b;
          lens([[ua, v0 + 0.035, w1 + 0.004], [ub, v0 + 0.035, w1 + 0.004], [ub, v1 - 0.025, w1 + 0.004], [ua, v1 - 0.025, w1 + 0.004]], red ? '#ff2a20' : '#2a5aff', on, red ? '#4a1210' : '#101a4a'); }
      strokeL([[u0, v1, w1], [u1, v1, w1]], '#aab2be', Math.max(1, 0.014 * k0)); strokeL([[u0, v0 + 0.01, w1], [u1, v0 + 0.01, w1]], '#3a3e46', Math.max(1, 0.014 * k0));
      out.push({ p: P(-0.4, 2.24, w1 + 0.02), c: '#ff2a20', k: st.r, r: 1.4, bar: 1 }, { p: P(0.4, 2.24, w1 + 0.02), c: '#2a5aff', k: st.b, r: 1.4, bar: 1 }); }
    // the near mirror last: it stands proud of everything on this side
    mirrorRig(-1);
    return { lamps: out, F };
}

// ---------------------------------------------------------------- the whole vehicle in the street
function cvAmb2(ctx, C, o) {
    const F = amb2Frame(C, o), P = F.P, A = AMB2, st = o.st || { r: 0, b: 0 };
    // 1 · the reflection in the wet asphalt (the mirrored body, faded and softened away from the tyres)
    if (o.wet) { const Rc = pooled('amb2R', W, H), r = Rc.getContext('2d'); cvAmb2Body(r, C, Object.assign({}, o, { mirror: true }));
        const gy = P(0, 0, 0, false)[1]; r.globalCompositeOperation = 'destination-in'; r.fillStyle = lg(r, 0, gy - 20, 0, gy + 420, [[0, 'rgba(0,0,0,0.75)'], [0.4, 'rgba(0,0,0,0.3)'], [1, 'rgba(0,0,0,0)']]); r.fillRect(0, 0, W, H); r.globalCompositeOperation = 'source-over';
        ctx.save(); ctx.filter = 'blur(5px)'; ctx.globalAlpha = o.wet; ctx.drawImage(Rc, 0, 0); ctx.restore(); }
    // 2 · the shadow under it and the tyres' contact
    { ctx.save(); ctx.filter = `blur(${Math.max(2, F.scale(0, 0, 0) * 0.12)}px)`; ctx.beginPath(); for (const [i, [u, w]] of [[-1.3, -3.4], [1.3, -3.4], [1.25, 3.5], [-1.25, 3.5]].entries()) { const p = P(u, 0, w, false); i ? ctx.lineTo(...p) : ctx.moveTo(...p); } ctx.closePath(); ctx.fillStyle = 'rgba(0,0,2,0.7)'; ctx.fill(); ctx.restore();
      for (const [u, w] of [[-0.87, A.axF], [-0.83, A.axR], [0.87, A.axF], [0.83, A.axR]]) { const p = P(u, 0, w, false), k = F.scale(u, 0, w); ctx.fillStyle = 'rgba(0,0,0,0.6)'; ellipse(ctx, p[0], p[1], 0.32 * k, 0.06 * k); ctx.fill(); } }
    // 3 · the headlight beams on the road ahead (cut before they reach the lens)
    const hk = o.lights ?? 1, bq = (s, L) => [[s * 0.75 - 0.3, 3.5], [s * 0.75 + 0.3, 3.5], [s * (0.75 + 0.18 * L) + 0.22 * L, 3.5 + L], [s * (0.75 + 0.18 * L) - 0.22 * L, 3.5 + L]];
    if (hk > 0) for (const s of [-1, 1]) { let L = 10; while (L > 0.6 && bq(s, L).some(([u, w]) => F.W3(u, 0, w, false)[2] < 1.6)) L -= 0.4; if (L <= 0.6) continue;
        const q = bq(s, L).map(([u, w]) => P(u, 0, w, false)), b0 = P(s * 0.75, 0, 3.5, false), e = P(s * 0.9, 0, 3.5 + L, false);
        ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.filter = 'blur(16px)'; ctx.beginPath(); q.forEach((p, i) => i ? ctx.lineTo(...p) : ctx.moveTo(...p)); ctx.closePath();
        ctx.fillStyle = lg(ctx, b0[0], b0[1], e[0], e[1], [[0, col('#fff0d4', 0.11 * hk)], [0.45, col('#fff0d4', 0.035 * hk)], [1, col('#fff0d4', 0)]]); ctx.fill(); ctx.restore(); }
    // 4 · the body on its own layer; the strobes' and lamps' light spills over its paint
    const V = pooled('amb2V', W, H), g = V.getContext('2d'), B = cvAmb2Body(g, C, o);
    { const S = pooled('amb2S', W, H), s = S.getContext('2d'); s.globalCompositeOperation = 'lighter';
      for (const l of B.lamps) { if (l.k < 0.05 || l.r < 0.5) continue; const rr = l.r * 0.95 * F.scale(0, 2, 1); s.fillStyle = rg(s, l.p[0], l.p[1], 0, rr, [[0, col(l.c, 0.3 * l.k)], [0.35, col(l.c, 0.09 * l.k)], [1, col(l.c, 0)]]); s.fillRect(l.p[0] - rr, l.p[1] - rr, rr * 2, rr * 2); }
      s.globalCompositeOperation = 'destination-in'; s.drawImage(V, 0, 0); g.save(); g.globalCompositeOperation = 'lighter'; g.drawImage(S, 0, 0); g.restore(); }
    ctx.drawImage(V, 0, 0);
    // 5 · glows: strobes, markers, fog lamps, headlights with a flare; their streaks in the wet road
    const fwd = F.N(0, 0, 1), toward = (p3) => { const d = [C.X - p3[0], C.Y - p3[1], -p3[2]], n = Math.hypot(...d); return clamp((fwd[0] * d[0] + fwd[1] * d[1] + fwd[2] * d[2]) / n); };
    const ks = F.scale(0, 1, 2);
    for (const l of B.lamps) { if (l.k < 0.03) continue; const rr = l.r * ks;
        if (l.head) { const f = Math.pow(toward(F.W3(l.head * 0.75, 0.92, 3.3)), 3) * l.k, kh = F.scale(l.head * 0.75, 0.92, 3.3);
            glow(ctx, l.p[0], l.p[1], 0.24 * kh, '#ffffff', 0.85 * f); glow(ctx, l.p[0], l.p[1], 0.75 * kh, '#fff0d8', 0.38 * f); glow(ctx, l.p[0], l.p[1], 2.0 * kh, '#ffe2b0', 0.1 * f);
            ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.translate(l.p[0], l.p[1]); ctx.scale(1, 0.03); glow(ctx, 0, 0, 3.4 * kh, '#9ab8ff', 0.32 * f); ctx.restore();
            const ry = P(l.head * 0.75, -0.92, 3.3)[1]; ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.filter = 'blur(6px)'; ctx.fillStyle = lg(ctx, 0, ry - 0.5 * kh, 0, ry + 2.5 * kh, [[0, col('#fff0d8', 0.4 * f)], [1, col('#fff0d8', 0)]]); ctx.fillRect(l.p[0] - 0.1 * kh, ry - 0.5 * kh, 0.2 * kh, 3 * kh); ctx.restore(); continue; }
        glow(ctx, l.p[0], l.p[1], rr * (l.bar ? 1.15 : 0.8), l.c, 0.42 * l.k); glow(ctx, l.p[0], l.p[1], rr * 0.28, '#ffffff', 0.45 * l.k);
        if (l.r >= 0.5) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.filter = 'blur(7px)'; const y0 = P(0, -2.3, 1, false)[1]; ctx.fillStyle = lg(ctx, 0, y0, 0, y0 + 3 * ks, [[0, col(l.c, 0.32 * l.k)], [1, col(l.c, 0)]]); ctx.fillRect(l.p[0] - 0.12 * ks, y0, 0.24 * ks, 3 * ks); ctx.restore(); } }
    return B.lamps.filter(l => l.k > 0.3 && (l.bar || l.r >= 0.8)).map(l => ({ x: l.p[0], y: l.p[1], c: l.c, k: l.k }));
}
