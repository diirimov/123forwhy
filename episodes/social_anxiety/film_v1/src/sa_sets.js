// ============================================================================
// WHAT SOCIAL ANXIETY FEELS LIKE · light rigs, grades and shared set helpers.
// Colour progression (brief): HOME warm sun; SCHOOL rich natural daylight; ANXIETY colder, more contrast, selective
// focus; NIGHT deep blue moonlight with warm phone/lamp reflections; REALITY balanced.
// ============================================================================
'use strict';
const LT_SA_HOME = { x: 0.62, key: '#ffe2b8', amb: '#4a3040', rim: '#ffd49a', rimK: 1.0, k: 1 };
const LT_SA_SCHOOL = { x: -0.5, key: '#fff4e6', amb: '#34384a', rim: '#fff0d8', rimK: 0.8, k: 1 };
const LT_SA_ANX = { x: -0.55, key: '#dfe8ff', amb: '#1a2238', rim: '#b8ccff', rimK: 1.0, k: 0.9 };
const LT_SA_NIGHT = { x: 0.5, key: '#a9bcff', amb: '#0b1230', rim: '#ffb070', rimK: 1.1, k: 0.6 };
// grades passed to post(): soft-light fills
const SA_GRADE = { home: 'rgba(120,70,30,0.16)', school: 'rgba(60,70,90,0.12)', anx: 'rgba(30,50,110,0.26)', night: 'rgba(20,30,90,0.3)', real: 'rgba(70,70,80,0.1)' };
// a 0..1 subjective amount -> grade colour between school and anxiety
function saGradeMix(k) { const a = [60, 70, 90, 0.12], b = [24, 44, 120, 0.3]; return `rgba(${a.map((v, i) => i < 3 ? Math.round(lerp(v, b[i], k)) : lerp(v, b[i], k).toFixed(3)).join(',')})`; }
// soft blurred copy of a drawing, cached by key (static set parts drawn once)
const SA_CACHE = {};
function saCached(key, w, h, fn) { let c = SA_CACHE[key]; if (!c) { c = SA_CACHE[key] = mkCanvas(w, h); fn(c.getContext('2d')); } return c; }
// draw fn into a pooled layer, blurred by b px (depth of field), then composite
function saBlurLayer(ctx, key, b, fn, alpha = 1) {
    if (b < 0.3) { fn(ctx); return; }
    const c = pooled('saBL' + key, W, H), x = c.getContext('2d'); x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, W, H); x.setTransform(ctx.getTransform()); fn(x);
    ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha *= alpha; ctx.filter = `blur(${b}px)`; ctx.drawImage(c, 0, 0); ctx.restore();
}
// ---------------------------------------------------------------- a real camera for sets in metres
// world: X right, Y up, Z forward (into the set). yaw > 0 turns the camera toward +X, pitch > 0 looks up.
function saCam(o = {}) {
    const yaw = o.yaw || 0, pitch = o.pitch || 0;
    return { pos: o.pos || [0, 1.6, 0], yaw, pitch, f: o.f ?? 1000, cx: o.cx ?? 540, cy: o.cy ?? 960, roll: o.roll || 0,
        c1: Math.cos(yaw), s1: Math.sin(yaw), c2: Math.cos(pitch), s2: Math.sin(pitch) };
}
function saToCam(C, X, Y, Z) { if (C.nw) { const k = clamp((Z - C.nw.z0) / C.nw.len); X = C.nw.xc + (X - C.nw.xc) * (1 - C.nw.n * k * k); Y = C.nw.yc + (Y - C.nw.yc) * (1 - C.nw.n * 0.6 * k * k); }   // C.nw: the corridor narrowing (subjective)
    const dx = X - C.pos[0], dy = Y - C.pos[1], dz = Z - C.pos[2];
    const x1 = dx * C.c1 - dz * C.s1, z1 = dx * C.s1 + dz * C.c1; return [x1, dy * C.c2 - z1 * C.s2, dy * C.s2 + z1 * C.c2]; }
function saScr(C, v) { return [C.cx + C.f * v[0] / v[2], C.cy - C.f * v[1] / v[2]]; }
function saP(C, X, Y, Z) { const v = saToCam(C, X, Y, Z); return [C.cx + C.f * v[0] / Math.max(1e-3, v[2]), C.cy - C.f * v[1] / Math.max(1e-3, v[2]), v[2]]; }
const SA_NEAR = 0.06;
// a polygon in world space, clipped at the near plane; returns false when nothing is in front of the lens
function saPath(ctx, C, pts) {
    const V = pts.map(p => saToCam(C, p[0], p[1], p[2])), out = [];
    for (let i = 0; i < V.length; i++) { const a = V[i], b = V[(i + 1) % V.length], ia = a[2] > SA_NEAR, ib = b[2] > SA_NEAR;
        if (ia) out.push(a); if (ia !== ib) { const k = (SA_NEAR - a[2]) / (b[2] - a[2]); out.push([lerp(a[0], b[0], k), lerp(a[1], b[1], k), SA_NEAR]); } }
    if (out.length < 3) return false;
    ctx.beginPath(); out.forEach((v, i) => { const p = saScr(C, v); i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1]); }); ctx.closePath(); return true;
}
function saFill(ctx, C, pts, fill) { if (saPath(ctx, C, pts)) { ctx.fillStyle = fill; ctx.fill(); return true; } return false; }
// axis-aligned box: x0..x1, y0..y1, z0..z1; faces drawn back to front with per-face colours {top, front, side, back}
function saBox(ctx, C, x0, x1, y0, y1, z0, z1, c) {
    const cam = C.pos, faces = [];
    if (cam[1] > y1 && c.top) faces.push([[x0, y1, z0], [x1, y1, z0], [x1, y1, z1], [x0, y1, z1], c.top]);
    if (cam[1] < y0 && c.bottom) faces.push([[x0, y0, z0], [x1, y0, z0], [x1, y0, z1], [x0, y0, z1], c.bottom]);
    if (cam[2] < z0 && c.front) faces.push([[x0, y0, z0], [x1, y0, z0], [x1, y1, z0], [x0, y1, z0], c.front]);
    if (cam[2] > z1 && (c.back || c.front)) faces.push([[x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1], c.back || c.front]);
    if (cam[0] < x0 && c.side) faces.push([[x0, y0, z0], [x0, y0, z1], [x0, y1, z1], [x0, y1, z0], c.side]);
    if (cam[0] > x1 && c.side) faces.push([[x1, y0, z0], [x1, y0, z1], [x1, y1, z1], [x1, y1, z0], c.side2 || c.side]);
    for (const f of faces) { saFill(ctx, C, f.slice(0, 4), f[4]); if (c.edge) { ctx.strokeStyle = c.edge; ctx.lineWidth = c.ew || 1.2; ctx.stroke(); } }
}
// the screen scale of a face unit (bust/face frame) at world depth: a teen head (crown..chin, 442 units) ~ 0.235 m
const SA_U = 0.000532;
function saScaleAt(C, X, Y, Z) { const v = saToCam(C, X, Y, Z); return C.f * SA_U / Math.max(0.05, v[2]); }
// heading (radians in XZ, from +Z toward +X)
function saHead(dx, dz) { return Math.atan2(dx, dz); }
function saWrap(a) { while (a > Math.PI) a -= TAU; while (a < -Math.PI) a += TAU; return a; }
// a face yaw for the rig: the angle between where a person looks and the ray to the lens (seen from the lens:
// turning toward world +X moves the features to screen right when the person faces the lens)
function saYawTo(C, X, Z, tx, tz) { const hc = saHead(C.pos[0] - X, C.pos[2] - Z), hg = saHead(tx - X, tz - Z); return clamp(-saWrap(hg - hc) * 0.85, -0.5, 0.5); }
