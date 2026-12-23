// GELASTIC SEIZURES · set tools shared by every location: cached paint (sharp and out of focus), light, small props, extras.
'use strict';
const GSET = {};
// paint once into a canvas covering world rect x,y,w,h at S px per unit; blur > 0 keeps a second, soft copy
function gsSet(ctx, key, [x, y, w, h], S, paint, blur = 0) {
    const mk = (k, f) => { if (!GSET[k]) { const c = mkCanvas(Math.round(w * S), Math.round(h * S)), q = c.getContext('2d'); f(q); GSET[k] = c; } return GSET[k]; }, a = mk(key, q => { q.scale(S, S); q.translate(-x, -y); paint(q); });
    if (!blur) { ctx.drawImage(a, x, y, w, h); return; }
    const kb = key + blur; if (!GSET[kb]) { const c = mkCanvas(Math.round(w * 0.5), Math.round(h * 0.5)), q = c.getContext('2d'); q.filter = `blur(${blur * 0.5}px)`; q.drawImage(a, 0, 0, c.width, c.height); GSET[kb] = c; } ctx.drawImage(GSET[kb], x, y, w, h);
}
const full = (ctx, f) => { ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); f(); ctx.restore(); };
// light that falls off from a point (screen space): multiply outside, nothing inside
function gsPool(ctx, x, y, r0, r1, dark, mid = '#ffffff') { full(ctx, () => { ctx.globalCompositeOperation = 'multiply'; ctx.fillStyle = rg(ctx, x, y, r0, r1, [[0, '#ffffff'], [0.5, cm(mid, dark, 0.35)], [1, dark]]); ctx.fillRect(0, 0, W, H); }); }
function gsShaft(ctx, P, c, a, bl = 22, mode = 'screen') { ctx.save(); ctx.globalCompositeOperation = mode; ctx.filter = `blur(${bl}px)`; ctx.globalAlpha = a; ctx.fillStyle = c; pathPts(ctx, P); ctx.fill(); ctx.restore(); }
const gsInk = (ctx, w = 2.6, c = GD_INK) => { ctx.strokeStyle = c; ctx.lineWidth = w; ctx.lineJoin = 'round'; ctx.lineCap = 'round'; ctx.stroke(); };
const gsRR = (ctx, x, y, w, h, r, f, lw = 2.6, ink = GD_INK) => { ctx.beginPath(); ctx.roundRect(x, y, w, h, r); ctx.fillStyle = f; ctx.fill(); if (lw) gsInk(ctx, lw, ink); };
function gsBooks(ctx, x, y, w, seed, hh = 84, cols = ['#a83c30', '#2f6b6a', '#d8a13a', '#e6d8bc', '#5a7a4a', '#7a4a6a', '#c8683a', '#34506e']) { const r = rngFrom(seed); let X = x; while (X < x + w - 10) { const q = 13 + r() * 14, h = hh * (0.72 + 0.28 * r()), c = cols[Math.floor(r() * cols.length)], ln = r() < 0.12 && X + 40 < x + w; ctx.save(); ctx.translate(X, y); if (ln) ctx.rotate(0.16); ctx.fillStyle = lg(ctx, 0, 0, q, 0, [[0, cm(c, '#ffffff', 0.18)], [1, cm(c, '#000000', 0.35)]]); ctx.fillRect(0, -h, q, h); ctx.strokeStyle = GD_INK; ctx.lineWidth = 1.7; ctx.strokeRect(0, -h, q, h); ctx.fillStyle = 'rgba(255,232,180,0.55)'; ctx.fillRect(3, -h + 10, q - 6, 3); ctx.fillRect(3, -14, q - 6, 2.4); ctx.restore(); X += q + (ln ? 16 : 1); } }
// pencil held in the hand: tip at the page
function gsPencil(ctx, x, y, a, l = 86, c = '#e0a02a') { ctx.save(); ctx.translate(x, y); ctx.rotate(a); ctx.fillStyle = '#f0d0a0'; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(13, -5); ctx.lineTo(13, 5); ctx.closePath(); ctx.fill(); gsInk(ctx, 1.4); ctx.fillStyle = '#2a2020'; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(5, -2); ctx.lineTo(5, 2); ctx.fill(); ctx.fillStyle = lg(ctx, 0, -5, 0, 5, [[0, cm(c, '#ffffff', 0.4)], [0.5, c], [1, cm(c, '#000000', 0.35)]]); ctx.fillRect(13, -5, l, 10); ctx.strokeStyle = GD_INK; ctx.lineWidth = 1.5; ctx.strokeRect(13, -5, l, 10); ctx.fillStyle = '#c8c8c8'; ctx.fillRect(13 + l, -5, 7, 10); ctx.strokeRect(13 + l, -5, 7, 10); gsRR(ctx, 20 + l, -5, 10, 10, 4, '#d87a78', 1.5); ctx.restore(); }
// a beat clock: 1 on the beat, falling; ph shifts it (in beats)
const onBeat = (t, ph = 0, k = 7) => { const u = ((t / GB.beat - ph) % 1 + 1) % 1; return Math.exp(-u * k); };
const bob = (t, ph = 0) => { const u = ((t / GB.beat - ph) % 1 + 1) % 1; return Math.sin(Math.PI * Math.min(1, u * 1.15)) ** 1.4; };
// ---------------------------------------------------------------- acting for the later scenes
// an extra: calm, then (from t0) attention goes to `to` (yaw, look) with a small worry. Everyone has a seed, so nobody is in step
function gaKid(t, sd, o = {}) {
    const q = o.t0 === undefined ? 0 : easeOut(clamp((t - o.t0) / 0.2), 3), h = hash(sd * 3.7), bl = gaBl(t, [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19].map(i => [Math.floor(t / 40) * 40 + i * 2.3 + h * 2 + hash(sd + i)])), m = gzSacc(t, sd + 3, 0.04, 0.6), a = o.a || {}, b = o.b || {}, g = (k, d = 0) => lerp(a[k] ?? d, b[k] ?? a[k] ?? d, q), ov = Math.sin(Math.PI * clamp((t - (o.t0 ?? 1e9)) / 0.42)) * 0.06;
    const e = { blink: Math.max(bl, 0.75 * Math.sin(Math.PI * clamp((t - (o.t0 ?? 1e9) + 0.04) / 0.2))) }; for (const k of ['yaw', 'pitch', 'roll', 'lookX', 'lookY', 'smile', 'open', 'browIn', 'browOut', 'browPinch', 'browInL', 'browInR', 'lidL', 'press', 'cheek', 'sad', 'skew', 'upper', 'nose', 'flush', 'wet']) e[k] = g(k); e.lidU = g('lidU', 1); e.lookX += m[0]; e.lookY += m[1]; e.yaw += gaDrift(t, sd, 0.6, 0.02) + ov * Math.sign((b.yaw || 0) - (a.yaw || 0)); e.roll += gaDrift(t, sd + 40, 0.7, 0.016); e.pitch += gaDrift(t, sd + 80, 0.8, 0.012); e.hair = gaDrift(t, sd + 9, 1.3, 0.15) - 2.2 * ov;
    return { e, breath: 0.5 - 0.5 * Math.cos(t * 2.2 + sd), shrug: 0.25 * ov * 10 * 0.3, turn: e.yaw * 0.8, lean: gaDrift(t, sd + 5, 0.5, 0.012) + g('lean'), dx: gaDrift(t, sd + 6, 0.4, 5), head: [e.yaw * 22, g('drop')], q };
}
// the boy in a seizure, anywhere: v from the recording; f 0..1 fear; o overrides eyes and head
function gaFit(t, f, o = {}) {
    const v = gvAt('boy', t), sl = gvBody('boy', t), h = o.hold || 0, m = gzSacc(t, o.sd || 4, 0.05, 0.3), ep = o.ep ?? 1, g = o.gaze || [0, 0], yaw = (o.yaw || 0) + gaDrift(t, 1, 0.8, 0.02);
    const e = { yaw, roll: (o.roll || 0) + gaDrift(t, 2, 0.9, 0.02) + 0.014 * sl, pitch: (o.pitch || 0) - 0.05 * sl + gaDrift(t, 5, 1.1, 0.012), lookX: g[0] + m[0], lookY: g[1] + m[1], blink: o.blink || 0,
        smile: lerp(o.calm ?? 0.05, (lerp(0.74, 0.92, f) + 0.08 * v) * (1 - 0.5 * h), ep), open: ep * (1 - h) * (lerp(0.16, 0.24, f) + 0.54 * v) + (o.open || 0), press: 0.95 * h, upper: 0.5 * ep * (1 - h), skew: ep * f * 0.3 * Math.sin(t * 5.3), wide: 0.35 * f * ep, cheek: ep * (lerp(0.75, 0.45, f) + 0.18 * v), nose: ep * (0.12 + 0.3 * f + 0.2 * v), clench: 0.6 * f * ep,
        lidU: lerp(lerp(1, 0.8, ep), 1.3 + gaDrift(t, 7, 3, 0.04), f), lidL: ep * lerp(0.62 + 0.2 * v, 0.1 + 0.1 * v, f), browIn: 0.12 * ep + f * (1.02 + 0.1 * Math.sin(t * 2.3)), browInL: 0.1 * f * Math.sin(t * 1.7), browOut: (1 - f) * 0.3 * ep, browPinch: f, wet: o.wet ?? 0.8 * f, tearR: o.tearR ?? 0.6 * f, tearL: o.tearL ?? 0.6 * f, dropR: o.dropR || 0, dropL: o.dropL || 0, flush: 0.1 + 0.3 * f * ep, tremble: 0.4 * f * ep, hair: 0.35 * sl + gaDrift(t, 9, 1.4, 0.14) - yaw * 0.4, sad: o.sad || 0 }; gaUncanny(t, Object.assign(e, { lidUL: 0, lidUR: 0, lidLL: 0, lidLR: 0, browInR: 0 }), f, ep, h);
    return { e, breath: 0.45 + 0.4 * Math.sin(t * 5.1) * f + 0.35 * sl, shrug: ep * (0.12 + 0.5 * f) + 0.32 * sl * ep, shL: gaDrift(t, 11, 0.7, 0.3), shR: gaDrift(t, 12, 0.6, 0.3), strain: 0.7 * f * ep, turn: yaw * 0.7, lean: (o.lean || 0) + gaDrift(t, 13, 0.5, 0.015) - 0.014 * sl, dx: gaDrift(t, 14, 0.45, 6), dy: -6 * sl * ep, head: [yaw * 24, -3 * sl + 5 * f], v, sl };
}
