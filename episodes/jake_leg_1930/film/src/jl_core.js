// ============================================================================
// JAKE LEG (1930) · a free camera for the house engine. World: x right, y up, z into the street (metres).
//   JC: position, yaw, focal length (px), principal point. Verticals stay vertical (a shifted lens, no tilt), so
//   facades can be laid in exact perspective column by column while the camera cranes, tracks and turns.
//   Actors work in camera space: jlCam() also points the older street camera (GSV) at the same view, so the
//   Great Smog actor (gsActor) and the new Jake-walk actor (jlActor) share one projection.
// Heading h: 0 = towards -z, +PI/2 = towards +x. Seen from a camera with yaw a it becomes h + a.
// ============================================================================
'use strict';
const JC = { x: 0, y: 1.5, z: 0, yaw: 0, f: 1400, cx: 540, cy: 900, cs: 1, sn: 0 };
function jlCam(o) { Object.assign(JC, o); JC.cs = Math.cos(JC.yaw); JC.sn = Math.sin(JC.yaw); GSV.vx = JC.cx; GSV.vy = JC.cy; GSV.f = JC.f; GSV.eye = JC.y; GSV.camX = 0; GSV.camZ = 0; }
const jC = p => { const dx = p[0] - JC.x, dz = p[2] - JC.z; return [dx * JC.cs - dz * JC.sn, p[1], dx * JC.sn + dz * JC.cs]; };   // world -> camera space
const jS = c => { const z = Math.max(0.05, c[2]), s = JC.f / z; return [JC.cx + c[0] * s, JC.cy + (JC.y - c[1]) * s, s]; };      // camera space -> screen
const jP = p => jS(jC(p));
// ---------------------------------------------------------------- the air: a warm haze that eats distance
const JAIR = { col: '#cfa884', vis: 95, max: 0.92 };
const jHaze = z => Math.min(JAIR.max, 1 - Math.exp(-Math.max(0, z - 6) / JAIR.vis));
const jHazeC = (c, z) => ttHex(mix(c, JAIR.col, jHaze(z)));
// a polygon in the world, clipped at the near plane
function jPoly(ctx, pts, fill, stroke, lw, near = 0.12) { const C = pts.map(jC), Q = []; for (let i = 0; i < C.length; i++) { const a = C[i], b = C[(i + 1) % C.length], ia = a[2] > near, ib = b[2] > near; if (ia) Q.push(a); if (ia !== ib) { const k = (near - a[2]) / (b[2] - a[2]); Q.push([lerp(a[0], b[0], k), lerp(a[1], b[1], k), near + 1e-4]); } }
    if (Q.length < 3) return null; const S = Q.map(jS); ctx.beginPath(); S.forEach((p, i) => i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])); ctx.closePath(); if (fill) { ctx.fillStyle = fill; ctx.fill(); } if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = lw || 1; ctx.stroke(); } return S; }
function jLine(ctx, a, b, near = 0.12) { let p = jC(a), q = jC(b); if (p[2] < near && q[2] < near) return false; if (p[2] < near || q[2] < near) { const k = (near - p[2]) / (q[2] - p[2]), m = [lerp(p[0], q[0], k), lerp(p[1], q[1], k), near + 1e-4]; if (p[2] < near) p = m; else q = m; } const s = jS(p), e = jS(q); ctx.moveTo(s[0], s[1]); ctx.lineTo(e[0], e[1]); return true; }
// a vertical textured wall from A[x, z] to B[x, z], base y0, height hM: exact perspective in 2 px columns
function jWall(ctx, tex, A, B, y0, hM, o = {}) {
    const a = jC([A[0], 0, A[1]]), b = jC([B[0], 0, B[1]]), dx = b[0] - a[0], dz = b[2] - a[2], near = o.near ?? 0.3; if (a[2] < near && b[2] < near) return;
    const col_ = u => { const z = a[2] + u * dz; return z > near ? JC.cx + (a[0] + u * dx) * JC.f / z : null; };
    let u0 = 0, u1 = 1; if (a[2] < near) u0 = (near - a[2]) / dz + 1e-5; if (b[2] < near) u1 = (near - a[2]) / dz - 1e-5; const s0 = col_(u0), s1 = col_(u1); if (s0 == null || s1 == null) return;
    const lo = Math.max(-24, Math.floor(Math.min(s0, s1) / 2) * 2), hi = Math.min(W + 24, Math.max(s0, s1)), st = o.step || 2; if (hi <= lo) return;
    ctx.imageSmoothingQuality = 'high'; const sol = sx => { const X = (sx - JC.cx) / JC.f; return clamp((X * a[2] - a[0]) / (dx - X * dz), u0, u1); };
    for (let sx = lo; sx < hi; sx += st) { const ua = sol(sx), ub = sol(sx + st), um = (ua + ub) / 2, z = a[2] + um * dz, s = JC.f / z, yT = JC.cy + (JC.y - y0 - hM) * s, h = hM * s; const l = Math.min(ua, ub) * tex.width, w = Math.max(0.6, Math.abs(ub - ua) * tex.width);
        ctx.drawImage(tex, clamp(l, 0, tex.width - 1), 0, Math.min(w, tex.width - l), tex.height, sx, yT, st + 0.7, h);
        const hz = o.haze === false ? 0 : jHaze(z); if (hz > 0.01) { ctx.globalAlpha = hz; ctx.fillStyle = JAIR.col; ctx.fillRect(sx, yT, st, h); ctx.globalAlpha = 1; } } }
// a camera-facing cut-out (tex with transparency), base centre at a world point; hz tints it towards the air
function jCard(ctx, tex, p, wM, hM, o = {}) { const q = jP(p), z = jC(p)[2]; if (z < 0.3) return; const w = wM * q[2], h = hM * q[2]; ctx.save(); ctx.translate(q[0], q[1]); if (o.flip) ctx.scale(-1, 1); ctx.drawImage(tex, -w / 2, -h, w, h); ctx.restore(); }
// monotone key curve: K = [[u, v], ...]
function jKey(K, u) { if (u <= K[0][0]) return K[0][1]; for (let i = 0; i < K.length - 1; i++) { const [a, va] = K[i], [b, vb] = K[i + 1]; if (u <= b) { const m = i2 => { if (i2 <= 0 || i2 >= K.length - 1) return 0; const d0 = (K[i2][1] - K[i2 - 1][1]) / (K[i2][0] - K[i2 - 1][0]), d1 = (K[i2 + 1][1] - K[i2][1]) / (K[i2 + 1][0] - K[i2][0]); return d0 * d1 <= 0 ? 0 : 2 * d0 * d1 / (d0 + d1); }; const h = b - a, x = (u - a) / h, x2 = x * x, x3 = x2 * x; return (2 * x3 - 3 * x2 + 1) * va + (x3 - 2 * x2 + x) * h * m(i) + (-2 * x3 + 3 * x2) * vb + (x3 - x2) * h * m(i + 1); } } return K[K.length - 1][1]; }
// draw fn through a blur (depth of field), one offscreen per slot
function jBlur(ctx, px, slot, fn) { if (px < 0.4) { fn(ctx); return; } const c = pooled('jblur' + slot, W, H), x = c.getContext('2d'); fn(x); ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.filter = `blur(${px.toFixed(2)}px)`; ctx.drawImage(c, 0, 0); ctx.filter = 'none'; ctx.restore(); }

// aim: put the world point [x, y, z] at screen (sx, sy), seen from distance d at camera height eye
function jlAim(o) { const { p, d, f, yaw = 0, eye = 1.5, sx = 540, sy = 900 } = o; const z = d, x = p[0] - Math.sin(yaw) * z, zz = p[2] - Math.cos(yaw) * z; jlCam({ x, y: eye, z: zz, yaw, f, cx: sx, cy: sy - (eye - p[1]) * f / d }); }
// a solid box, lit from the left: faces turned to us only
function jBox(ctx, x0, x1, y0, y1, z0, z1, c, o = {}) { const F = [[[x0, y1, z0], [x1, y1, z0], [x1, y1, z1], [x0, y1, z1], 0.24, JC.y > y1], [[x0, y0, z0], [x0, y1, z0], [x0, y1, z1], [x0, y0, z1], 0.12, JC.x < x0], [[x1, y0, z0], [x1, y1, z0], [x1, y1, z1], [x1, y0, z1], -0.42, JC.x > x1], [[x0, y0, z0], [x1, y0, z0], [x1, y1, z0], [x0, y1, z0], -0.05, JC.z < z0]]; const lw = o.lw ?? clamp(jP([x0, y0, z0])[2] * 0.004, 0.8, 3); for (const [a, b, d, e, k, v] of F) if (v) jPoly(ctx, [a, b, d, e], gsCol(k > 0 ? tint(c, k, '#ffdca8') : shade(c, -k)), o.ink === false ? null : 'rgba(22,10,8,0.85)', lw); }
