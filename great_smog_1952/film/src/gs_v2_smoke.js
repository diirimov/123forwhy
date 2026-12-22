// ============================================================================
// V2 · the smoke under the lid (12.537 - 16.119). The five chimneys' smoke is a small particle fluid, stepped once at 60 steps a
// second from three seconds before the shot and kept, so any frame can be drawn in any order: warm smoke rises in uneven puffs,
// is folded by a turbulent field (the curl of a moving noise), leans on the wind, slows as it cools. When the warm lid
// passes over, it can no longer rise: it mushrooms, crowds, and is pushed out sideways by its own density, thickening downwards.
// ============================================================================
'use strict';
const GS_TRAP = { a: GS_T(8, 1), pre: 3.2, lidA: 0.22, lidB: 1.08, top: GS_LID + 46 };
// where the lid's front edge is, and how far over a given x it has closed (0..1)
const gsLidEdge = lt => lerp(-420, W + 460, smooth(span(lt, GS_TRAP.lidA, GS_TRAP.lidB)));
const gsLidOver = (x, lt) => smooth(clamp((gsLidEdge(lt) - x) / 240));
let GS_SIM = null;
function gsTrapSim(pots) { if (GS_SIM) return GS_SIM;
    const dt = 1 / 60, dur = 2.3, n = Math.ceil((GS_TRAP.pre + dur) / dt), rnd = rngFrom(4127), P = [], frames = [], CW = 54, GX = 26, GY = 34, x0 = -160, y0 = -420, den = new Float32Array(GX * GY), psi = (x, y, z) => gsN2(x + z * 0.6, y - z * 0.35, 3) + 0.5 * gsN2(x * 2.3 - z, y * 2.3 + z * 0.8, 8);
    const at = (i, j) => den[clamp(j, 0, GY - 1) * GX + clamp(i, 0, GX - 1)];
    // the pots do not smoke alike: some are banked and lazy, one has just had coal thrown on
    const pot = pots.map((p, i) => ({ x: p[0], y: p[1], rate: [0.7, 1.15, 0.6, 1.3, 0.85][i], up: [215, 285, 190, 300, 240][i], w: [15, 22, 14, 24, 18][i], acc: 0 }));
    for (let s = 0; s < n; s++) { const lt = s * dt - GS_TRAP.pre, T = s * dt;
        pot.forEach((q, i) => { const gust = Math.pow(0.35 + 1.3 * gsN2(T * 1.9 + i * 11, i * 3.7, 2), 2); q.acc += dt * 46 * q.rate * gust; while (q.acc > 1) { q.acc--; P.push({ x: q.x + (rnd() - 0.5) * q.w * 2, y: q.y + rnd() * 8, vx: (rnd() - 0.5) * 34, vy: -q.up * (0.75 + 0.55 * rnd()) * (0.75 + 0.35 * gust), a: 0, h: 0.75 + 0.5 * rnd(), r: 15 + 15 * rnd(), g: 0.7 + 0.8 * rnd(), k: Math.floor(rnd() * 6), rot: rnd() * TAU, w: (rnd() - 0.5) * 2.2, id: P.length }); } });
        den.fill(0); for (const p of P) { const fx = (p.x - x0) / CW - 0.5, fy = (p.y - y0) / CW - 0.5, i = Math.floor(fx), j = Math.floor(fy), u = fx - i, v = fy - j; if (i < 0 || j < 0 || i >= GX - 1 || j >= GY - 1) continue; den[j * GX + i] += (1 - u) * (1 - v); den[j * GX + i + 1] += u * (1 - v); den[(j + 1) * GX + i] += (1 - u) * v; den[(j + 1) * GX + i + 1] += u * v; }
        for (const p of P) { const e = 6, c = 1 / 105, z = T * 0.9, amp = 150 * smooth(clamp(p.a / 0.75)) + 26, cx = (psi(p.x * c, (p.y + e) * c, z) - psi(p.x * c, (p.y - e) * c, z)) / (2 * e * c), cy = -(psi((p.x + e) * c, p.y * c, z) - psi((p.x - e) * c, p.y * c, z)) / (2 * e * c);
            const lid = gsLidOver(p.x, lt), over = clamp((GS_TRAP.top + 26 * Math.sin(p.x * 0.013 + T) + p.r * 0.55 - p.y) / 60, 0, 3) * lid, fx = (p.x - x0) / CW - 0.5, fy = (p.y - y0) / CW - 0.5, i = Math.round(fx), j = Math.round(fy), gx = at(i - 1, j) - at(i + 1, j), gy = at(i, j - 1) - at(i, j + 1), near = lid * smooth(clamp((GS_TRAP.top + 330 - p.y) / 240)), wind = 46 * (1 - lid) * clamp(p.a);
            const tvx = cx * amp * (1 + 0.25 * near) + wind + gx * 17 * near + (p.x > 540 ? 1 : -1) * 0, tvy = -p.h * 265 * Math.exp(-p.a * 0.36) * (1 - near * 0.8) + cy * amp * (1 - 0.35 * near) + Math.max(0, gy) * 9 * near + over * 420, dr = lerp(3.1, 4.6, near);
            p.vx += (tvx - p.vx) * dr * dt; p.vy += (tvy - p.vy) * dr * dt * (1 + over); p.x += p.vx * dt; p.y += p.vy * dt; p.a += dt; p.rot += p.w * dt; }
        for (let q = P.length - 1; q >= 0; q--) if (P[q].a > 4.4 || P[q].y < -420) P.splice(q, 1);
        if (lt >= -dt) { const f = new Float32Array(P.length * 6); P.forEach((p, q) => { f[q * 6] = p.x; f[q * 6 + 1] = p.y; f[q * 6 + 2] = p.r + 74 * p.g * Math.pow(p.a / 2.6, 0.72); f[q * 6 + 3] = p.a; f[q * 6 + 4] = p.k; f[q * 6 + 5] = p.rot; }); frames.push(f); } }
    return GS_SIM = frames; }
// a puff with its own billowed edge and a lit top, in the smoke's own browns; six kinds
const GS_BILLOW = {};
function gsBillow(col, v) { const id = col + v; if (GS_BILLOW[id]) return GS_BILLOW[id]; const N = 160, c = mkCanvas(N, N), x = c.getContext('2d'), im = x.createImageData(N, N), R = parseInt(col.slice(1, 3), 16), G = parseInt(col.slice(3, 5), 16), B = parseInt(col.slice(5, 7), 16), hgt = (i, j) => { const dx = (i - N / 2) / (N / 2), dy = (j - N / 2) / (N / 2), d = Math.hypot(dx, dy), n = gsN2(i * 0.036 + v * 9, j * 0.036, 5 + v) * 0.52 + gsN2(i * 0.085, j * 0.085 + v * 7, 9 + v) * 0.31 + gsN2(i * 0.19 + v, j * 0.19, 13 + v) * 0.17; return (1 - d) * 1.55 - (1 - n) * 0.98; };
    for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const h = hgt(i, j), a = clamp(h * 1.9), nx = (hgt(i + 2, j) - hgt(i - 2, j)) * 3.2, ny = (hgt(i, j + 2) - hgt(i, j - 2)) * 3.2, lit = clamp(0.86 + 0.34 * (ny * 0.85 - nx * 0.35), 0.55, 1.36), o = (j * N + i) * 4; im.data[o] = Math.min(255, R * lit); im.data[o + 1] = Math.min(255, G * lit); im.data[o + 2] = Math.min(255, B * lit); im.data[o + 3] = 255 * a * a * (3 - 2 * a); }
    x.putImageData(im, 0, 0); return GS_BILLOW[id] = c; }
function gsTrapSmoke(ctx, lt, pots) { const F = gsTrapSim(pots), q = clamp(lt * 60, 0, F.length - 1), f = F[Math.floor(q)]; ctx.save();
    for (let i = 0; i < f.length; i += 6) { const x = f[i], y = f[i + 1], r = f[i + 2], a = f[i + 3], k = f[i + 4], col = ['#4e473e', '#6a604a', '#5a5244', '#7c7050', '#605640', '#8a7c58'][k]; if (x < -260 || x > W + 260) continue; ctx.globalAlpha = 0.66 * smooth(clamp(a / 0.12)) * Math.pow(clamp(1 - a / 4.4), 0.7) * lerp(1, 0.62, clamp(a / 2.4)); ctx.setTransform(ctx.gsM.a, ctx.gsM.b, ctx.gsM.c, ctx.gsM.d, ctx.gsM.e, ctx.gsM.f); ctx.translate(x, y); ctx.rotate(Math.sin(f[i + 5]) * 0.6); ctx.drawImage(gsBillow(col, k % 4), -r, -r * 0.92, r * 2, r * 1.84); }
    ctx.restore(); }
// T1, with its smoke and lid front exchanged; the houses, the city and the labels are V1's
{ const T1 = SHOTS.find(s => Math.abs(s.a - GS_T(8, 1)) < 1e-4); let s = T1.fn.toString(); const i = s.indexOf('for (let h = 0; h < pots.length; h++) for (let k = 0; k < 120; k++)'), j = s.indexOf('ctx.globalAlpha = 1;', i); if (i < 0 || j < 0) console.error('gs_v2_smoke: T1');
  s = s.slice(0, i) + 'ctx.gsM = ctx.getTransform(); gsTrapSmoke(ctx, lt, pots); ' + s.slice(j);
  const rp = (a, b) => { if (!s.includes(a)) console.error('gs_v2_smoke:', a); s = s.replace(a, b); };
  rp('const shut = smooth(span(lt, 0.7, 1.79))', 'const shut = smooth(span(lt, GS_TRAP.lidA, GS_TRAP.lidB))');
  // the boundary: a soft bright shear layer with slow, uneven waves, not a ruled line
  { const a = s.indexOf('if (shut > 0.05) {'), b = s.indexOf('ctx.stroke(); }', a) + 'ctx.stroke(); }'.length; if (a < 0) console.error('gs_v2_smoke: lid line'); s = s.slice(0, a) + "if (shut > 0.05) { ctx.save(); ctx.lineCap = 'round'; for (const [w, al] of [[34, 0.07], [16, 0.13], [6, 0.3]]) { ctx.strokeStyle = `rgba(255,224,168,${al * shut})`; ctx.lineWidth = w; ctx.beginPath(); for (let k = -4; k <= 90; k++) { const px = k * 14; if (px > x1 - 60) break; ctx.lineTo(px, GS_LID + 4 + 44 * (gsN2(px * 0.0045 - t * 0.22, t * 0.25, 6) - 0.5) + 14 * (gsN2(px * 0.014 + t * 0.4, 3, 7) - 0.5)); } ctx.stroke(); } ctx.restore(); }" + s.slice(b); }
  T1.fn = (0, eval)('(' + s + ')'); T1.v2 = 1; }
