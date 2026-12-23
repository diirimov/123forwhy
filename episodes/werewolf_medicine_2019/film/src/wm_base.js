// THE WEREWOLF MEDICINE · the clock of the score, keys, light, and small tools shared by every scene.
// Bars are counted from 0 as in music/full/source/song_full.py; steps are 16ths, swung .59 like the band.
'use strict';
const WB = 60 / 112, WBAR = 4 * WB, WSW = 0.59, WEND = 67.5;
const wt = (b, s = 0) => { const g = b * 16 + s, e = Math.floor(g / 2), r = g - 2 * e; return (e + (r <= 1 ? r * WSW : WSW + (r - 1) * (1 - WSW))) * WB / 2; };
const wbeat = (t, ph = 0, k = 7) => { const u = ((t / WB - ph) % 1 + 1) % 1; return Math.exp(-u * k); };            // 1 on the beat, falling
const wbob = (t, ph = 0) => { const u = ((t / WB - ph) % 1 + 1) % 1; return Math.sin(Math.PI * Math.min(1, u * 1.15)) ** 1.4; };
const hit = (t, t0, k = 9) => t < t0 ? 0 : Math.exp(-(t - t0) * k);                                                     // a struck value that falls
const hits = (t, L, k = 9) => { let v = 0; for (const a of L) v = Math.max(v, hit(t, a, k)); return v; };
const act = (t, t0, d = 0.16, an = 0.07) => { const u = t - t0; return u < -an ? 0 : u < 0 ? -0.16 * Math.sin(Math.PI * (u + an) / an) : u < d ? backOut(u / d, 1.4) : 1; };  // anticipation, contact, follow-through
const steps = (t, L, d = 0.16) => L.reduce((s, a) => s + act(t, a, d), 0);                                                // counts notes, each with its own small overshoot
const ghowl = (t, a, b) => { const u = clamp((t - a) / (b - a)); return u <= 0 || u >= 1 ? 0 : Math.min(1, smooth(u / 0.16)) * (1 - smooth((u - 0.78) / 0.22)); };   // the shape of the sax: climbs, holds, slides away
const inShot = (t, L) => L.find(([a, b]) => t >= a && t < b);
// light rigs (x: where the key comes from, -1..1)
const WL = { moon: { x: -0.55, rim: '#a9c4ff', amb: '#1a2348', rimK: 1.1, sh: 1.05, glint: '#cfe0ff' }, day: { x: 0.55, rim: '#fff2d8', amb: '#5a4a58', rimK: 0.75, sh: 0.8, glint: '#fff4dc' }, dayL: { x: -0.55, rim: '#fff2d8', amb: '#5a4a58', rimK: 0.75, sh: 0.8, glint: '#fff4dc' }, lamp: { x: 0.45, rim: '#ffcf8c', amb: '#3a2438', rimK: 0.9, sh: 0.95, glint: '#ffe2b0' }, clinic: { x: 0.35, rim: '#e6f6ff', amb: '#2c3a48', rimK: 0.85, sh: 0.85, glint: '#ffffff' }, phone: { x: 0.1, rim: '#8ec4ff', amb: '#141830', rimK: 1.1, sh: 1.1, glint: '#dcecff' }, green: { x: -0.5, rim: '#6cf0a0', amb: '#16242c', rimK: 1.0, sh: 1.0, glint: '#c8ffe0' }, sun: { x: 0.6, rim: '#ffe6b0', amb: '#7a5a50', rimK: 1.05, sh: 0.62, glint: '#fff6e0' } };
// a finished layer graded as one piece: night over a painted room, etc.
const wmul = (ctx, c, a = 1) => grade(ctx, c, a);
const wfull = full;
// soft focus: draw a layer into a pooled canvas, blur it once, put it back
function wsoft(ctx, key, blur, fn, a = 1) { const c = pooled('ws' + key, W, H), x = c.getContext('2d'); x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, W, H); x.save(); fn(x); x.restore(); ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = a; ctx.filter = `blur(${blur}px)`; ctx.drawImage(c, 0, 0); ctx.restore(); }
// cast shadow of anything drawn by fn, offset and blurred (contact and depth)
function wshadow(ctx, key, dx, dy, blur, a, fn, c = '#120608') { const q = pooled('wsh' + key, W, H), x = q.getContext('2d'); x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, W, H); x.save(); fn(x); x.restore(); x.setTransform(1, 0, 0, 1, 0, 0); x.globalCompositeOperation = 'source-in'; x.fillStyle = c; x.fillRect(0, 0, W, H); x.globalCompositeOperation = 'source-over'; ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = a; ctx.filter = `blur(${blur}px)`; ctx.drawImage(q, dx, dy); ctx.restore(); }
// dust in the light
function wdust(ctx, t, n, c, a, box = [0, 0, W, H], sd = 1, sp = 14) { const r = rngFrom(sd * 97 + 3); ctx.save(); ctx.globalCompositeOperation = 'lighter'; for (let i = 0; i < n; i++) { const x0 = r() * box[2], y0 = r() * box[3], v = sp * (0.4 + r()), z = 1 + 2.4 * r() ** 2, ph = r() * 6, x = box[0] + ((x0 + v * t * 0.6 + 20 * Math.sin(t * 0.5 + ph)) % box[2] + box[2]) % box[2], y = box[1] + ((y0 - v * t) % box[3] + box[3]) % box[3]; ctx.globalAlpha = a * (0.3 + 0.7 * (0.5 + 0.5 * Math.sin(t * 1.3 + ph))); ctx.fillStyle = c; ellipse(ctx, x, y, z, z); ctx.fill(); } ctx.restore(); }
// the persiana: moon or sun through the small slots of a Spanish roller blind. P: quad on the lit surface, open 0..1 how far it is raised
function wslats(ctx, P, o = {}) { const { rows = 15, cols = 11, c = '#c4d6ff', a = 0.5, blur = 3, open = 0, dx = 0 } = o, at = (u, v) => [lerp(lerp(P[0][0], P[1][0], u), lerp(P[3][0], P[2][0], u), v), lerp(lerp(P[0][1], P[1][1], u), lerp(P[3][1], P[2][1], u), v)]; ctx.save(); ctx.globalCompositeOperation = o.mode || 'screen'; ctx.globalAlpha = a; ctx.fillStyle = c; ctx.filter = `blur(${blur}px)`; ctx.beginPath();
    for (let j = 0; j < rows; j++) { const v0 = (j + 0.22) / rows, v1 = (j + 0.68) / rows; if (1 - v0 < open) continue; for (let i = 0; i < cols; i++) { const u0 = (i + 0.10 + (j % 2) * 0.32 + dx) / cols, u1 = u0 + 0.66 / cols; if (u1 > 1.02) continue; const q = [at(u0, v0), at(u1, v0), at(u1, v1), at(u0, v1)]; ctx.moveTo(q[0][0], q[0][1]); for (const p of q.slice(1)) ctx.lineTo(p[0], p[1]); ctx.closePath(); } }
    if (open > 0) { const q = [at(0, 1 - open), at(1, 1 - open), at(1, 1), at(0, 1)]; ctx.moveTo(q[0][0], q[0][1]); for (const p of q.slice(1)) ctx.lineTo(p[0], p[1]); ctx.closePath(); } ctx.fill(); ctx.restore(); }
// screen-space camera kept simple: x, y offset in px, z zoom about the middle, r roll
const wcam = (t, K) => { const c = camAt(t, K); c.x += fbm(t * 0.33, 5) * 3; c.y += fbm(t * 0.29, 9) * 3; return c; };
