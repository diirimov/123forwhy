// ============================================================================
// THE TEN PLAGUES OF EGYPT · V5 · PLAGUES III and IV: GNATS and FLIES (17.910-25.075, MAIN DANCE 2)
// Exodus 8:16-19 (gnats: "smite the dust of the land, that it may become lice"; the magicians "could not ... This is
// the finger of God") and 8:21-24 (flies: "the houses of the Egyptians shall be full of swarms of flies ... I will
// sever in that day the land of Goshen, in which my people dwell, that no swarms of flies shall be there").
//
// Two plagues, two insects with their own identities:
//   GNATS  tiny midges that ARE the dust: they shimmer in Brownian clouds, rise from the ground and catch the low sun
//          as sparks; people itch and scratch.
//   FLIES  big, dark, heavy, buzzing: swarms that darken the town like smoke, darting looping flight, flies landing and
//          walking on bread and jars; people swat and cover.
// Shots (master time; cuts on the bar / beat lines of the beat map):
//   G1  17.910-19.254  Aaron raises the staff (Moses beside him) and smites the dust on the clap 18.358: a golden
//                      backlit dust wave rolls over the threshing floor; the onlookers flinch; the motes begin to swarm
//   G2  19.254-20.149  macro at ground level, into the sun: the floating motes unfold wings and become gnats; the hero
//                      gnat opens its wings on the doum 19.701 and the swarm lifts off
//   G3  20.149-21.493  the palace forecourt: the court magician Djedi throws his dust and nothing happens (20.597);
//                      gnats crawl on his arm, he scratches; Rensi turns to Pharaoh and points up on the clap 21.045:
//                      "This is the finger of God"; guards and fan-bearers scratch and flap in the sunlit haze
//   FL1 21.493-23.284  over the flat roofs of the town: a black swarm rolls in like smoke and its shadow darkens the
//                      roofs, people dive for the stairs; across the canal Goshen stays in clear sunlight
//   FL2 23.284-24.627  a family at their meal: flies on the bread, the father swats with a fly whisk, the mother throws a
//                      linen cloth over the baby; the full swing lands on 24.627 and the driver freezes it (stop accent)
// ============================================================================
'use strict';
const GF = {};
GF.T = { a: 17.9104, g2: 19.2537, g3: 20.1493, f1: 21.4925, f2: 23.2836, fz: 24.6269, b: 25.0746 };
GF.hit = (t, t0, tau = 0.12) => (t >= t0 ? Math.exp(-(t - t0) / tau) : 0);
GF.k = (t, a, b) => clamp((t - a) / (b - a));
GF.h2 = (i, j, s) => hash(i * 157.31 + j * 311.73 + s * 71.37);
GF.vn = (x, y, s) => { const i = Math.floor(x), j = Math.floor(y), fx = x - i, fy = y - j, u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    return lerp(lerp(GF.h2(i, j, s), GF.h2(i + 1, j, s), u), lerp(GF.h2(i, j + 1, s), GF.h2(i + 1, j + 1, s), u), v); };
GF.fbm2 = (x, y, s) => GF.vn(x, y, s) * 0.55 + GF.vn(x * 2.1, y * 2.1, s + 3) * 0.3 + GF.vn(x * 4.3, y * 4.3, s + 7) * 0.15;
// Brownian wander: three octaves of seeded sines (a pure function of t)
GF.brown = (i, t, seed, A) => {
    let dx = 0, dy = 0;
    for (let k = 0; k < 3; k++) {
        const h = n => hash(i * 13.17 + k * 5.31 + n * 1.913 + seed * 0.77), w = [1.7, 5.3, 15][k] * (0.7 + 0.6 * h(1)), a = [1, 0.34, 0.12][k] * A;
        dx += a * Math.sin(t * w + h(2) * TAU); dy += a * 0.8 * Math.sin(t * w * 1.13 + h(3) * TAU);
    }
    return [dx, dy];
};
// a pointing hand (index straight, the others curled), for HU arms
GF.POINT = { c: [[0.04, 0.06, 0.04], [1.45, 1.55, 1.05], [1.5, 1.6, 1.1], [1.45, 1.55, 1.1]], sp: 0.04, th: [0.25, 0.85], thc: 0.85 };
GF.SCRATCH = { c: [[0.7, 0.9, 0.6], [0.75, 0.95, 0.6], [0.8, 0.95, 0.65], [0.85, 0.95, 0.65]], sp: 0.1, th: [0.6, 0.4], thc: 0.4 };
// a figure on the ground: a soft contact shadow under each foot and one under the body
GF.feet = function (ctx, x, y, s, a = 0.45, w = 1) {
    P4.contact(ctx, x, y + 2 * s, 150 * s * w, 26 * s, a * 0.7);
    P4.contact(ctx, x, y + 2 * s, 70 * s * w, 12 * s, a);
};

// a figure painted at a reduced internal resolution (q) and scaled up: the painted-material rig costs ≈ 0.5–1 s per
// large figure at full resolution; q 0.6–0.75 keeps the look (grain and the encode hide the softness) at half the cost
GF.human = function (ctx, x, y, s, P, poseFn, LT, t, o = {}, q = 0.72, box = [-600, -1500, 600, 100]) {
    if (q >= 0.99) return QT.humanLive(ctx, x, y, s, P, poseFn, LT, t, o);
    const m = ctx.getTransform();
    const cs = [[box[0], box[1]], [box[2], box[1]], [box[0], box[3]], [box[2], box[3]]].map(([u, v]) => { const X = x + u * s, Y = y + v * s; return [m.a * X + m.c * Y + m.e, m.b * X + m.d * Y + m.f]; });
    const x0 = Math.max(-100, Math.floor(Math.min(...cs.map(p => p[0])))), y0 = Math.max(-100, Math.floor(Math.min(...cs.map(p => p[1]))));
    const x1 = Math.min(W + 100, Math.ceil(Math.max(...cs.map(p => p[0])))), y1 = Math.min(H + 100, Math.ceil(Math.max(...cs.map(p => p[1]))));
    const w = Math.ceil((x1 - x0) * q), h = Math.ceil((y1 - y0) * q); if (w < 2 || h < 2) return;
    const c = pooled('GF_hum', w, h), cx = c.getContext('2d');
    cx.setTransform(q * m.a, q * m.b, q * m.c, q * m.d, q * (m.e - x0), q * (m.f - y0));
    QT.humanLive(cx, x, y, s, P, poseFn, LT, t, o);
    ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.imageSmoothingQuality = 'high'; ctx.drawImage(c, 0, 0, w, h, x0, y0, x1 - x0, y1 - y0); ctx.restore();
};
// a staff held at fraction f of its length from the foot (f = 0.58 is C5.staff's own grip), angle from vertical;
// the foot is clipped at the ground line y = gy (figure space) so it rests in the dust
GF.staffAt = function (c, g, ang, len, f, o = {}) {
    const d = [Math.sin(ang), -Math.cos(ang)];
    let top = P4.add(g, P4.mul(d, len * (1 - f))), bot = P4.sub(g, P4.mul(d, len * f));
    const gy = o.gy ?? 0; if (bot[1] > gy) { const k = (gy - g[1]) / (bot[1] - g[1]); bot = P4.v(g, bot, clamp(k)); }
    const L = Math.hypot(top[0] - bot[0], top[1] - bot[1]);
    return C5.staff(c, P4.v(bot, top, 0.58), ang, L, Object.assign({ w: 13 }, o));
};

// ================================================================ INSECTS
// ---- the gnat: a midge seen from the side, facing +x (dir -1 mirrors), body ≈ 40 px at s = 1.
// o: { wing (phase 0..1), buzz (0..1: blurred wing fans), glow (backlit rim 0..1), a, unfold (0..1: wings / legs grow),
//      body colour, detail (extra hairs and veins for macro) }
GF.gnat = function (ctx, x, y, s, ang, dir, o = {}) {
    const un = o.unfold ?? 1, glow = o.glow ?? 0, wph = (o.wing ?? 0) * TAU, buzz = o.buzz ?? 0, det = o.detail || 0;
    ctx.save(); ctx.translate(x, y); ctx.scale(s * dir, s); ctx.rotate(ang); if (o.a != null) ctx.globalAlpha *= o.a;
    ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    const bc = o.body || '#2e2218';
    // legs (long, hanging; the front pair raised like a midge's)
    ctx.strokeStyle = col(bc, 0.85); ctx.lineWidth = 0.9 + det * 0.3;
    const L = (p, q, r_) => { ctx.beginPath(); ctx.moveTo(p[0], p[1]); ctx.lineTo(lerp(p[0], q[0], un), lerp(p[1], q[1], un)); ctx.lineTo(lerp(p[0], r_[0], un), lerp(p[1], r_[1], un)); ctx.stroke(); };
    L([5, 3], [13, -4], [22, -2]); L([3, 4], [6, 14], [3, 24]); L([1, 4], [-4, 14], [-10, 23]);
    if (det) { L([4, 3], [10, 10], [17, 18]); L([2, 4], [-2, 12], [-16, 18]); }
    // abdomen: slender, tapering, a little curved; segment rings
    ctx.fillStyle = bc; ctx.beginPath(); ctx.moveTo(0, -3); ctx.quadraticCurveTo(-13, -3.2, -26 + 6 * (1 - un), 2.5); ctx.quadraticCurveTo(-27.5 + 6 * (1 - un), 5, -25 + 6 * (1 - un), 5.2); ctx.quadraticCurveTo(-12, 3.6, 0, 3.4); ctx.closePath(); ctx.fill();
    if (det) { ctx.strokeStyle = 'rgba(160,130,90,0.35)'; ctx.lineWidth = 0.6; for (let k = 1; k < 7; k++) { const xx = -k * 3.4; ctx.beginPath(); ctx.moveTo(xx, -2.8 + k * 0.4); ctx.lineTo(xx - 0.6, 3.4); ctx.stroke(); } }
    // thorax (humped) and head; the eye
    ctx.fillStyle = shade(bc, 0.15); ctx.beginPath(); ctx.ellipse(4.5, -1.2, 6.8, 5.6, -0.15, 0, TAU); ctx.fill();
    ctx.fillStyle = bc; ctx.beginPath(); ctx.arc(11.5, 1.2, 3.3, 0, TAU); ctx.fill();
    ctx.fillStyle = '#120c08'; ctx.beginPath(); ctx.arc(12.4, 0.6, 2.0, 0, TAU); ctx.fill();
    // plumed antennae
    ctx.strokeStyle = col(bc, 0.9); ctx.lineWidth = 0.7;
    for (const [ex, ey] of [[20, -8], [21, -4]]) { ctx.beginPath(); ctx.moveTo(13, -0.6); ctx.lineTo(lerp(13, ex, un), lerp(-0.6, ey, un)); ctx.stroke();
        if (det || s > 1.2) for (let k = 1; k < 5; k++) { const u = k / 5 * un, px = lerp(13, ex, u), py = lerp(-0.6, ey, u); ctx.beginPath(); ctx.moveTo(px - 1.6, py - 1.8); ctx.lineTo(px + 1.6, py + 1.8); ctx.stroke(); } }
    // wings: buzzing fans + the wing at its phase, translucent, catching the light
    if (un > 0.02) {
        const w0 = [3.5, -4.2];
        if (buzz > 0.01) {
            ctx.fillStyle = `rgba(230,236,255,${0.13 * buzz})`;
            for (const [a0, a1] of [[-2.85, -1.75], [-2.6, -1.55]]) { ctx.beginPath(); ctx.moveTo(w0[0], w0[1]); ctx.arc(w0[0], w0[1], 23 * un, a0, a1); ctx.closePath(); ctx.fill(); }
        }
        for (let k = 0; k < 2; k++) {
            const a = -2.3 + 0.55 * Math.sin(wph + k * 0.5) * (1 - 0.6 * (1 - buzz)) - 0.25 * k + (1 - un) * 1.2, Lw_ = 23 * un, Ww = 5.2 * un;
            ctx.save(); ctx.translate(w0[0], w0[1]); ctx.rotate(a);
            ctx.fillStyle = `rgba(232,238,255,${0.26 - 0.06 * k})`; ctx.beginPath(); ctx.ellipse(Lw_ * 0.5, 0, Lw_ * 0.5, Ww * 0.5, 0, 0, TAU); ctx.fill();
            ctx.strokeStyle = 'rgba(255,255,255,0.5)'; ctx.lineWidth = 0.6; ctx.stroke();
            if (det) { ctx.strokeStyle = 'rgba(80,70,60,0.35)'; ctx.lineWidth = 0.4; ctx.beginPath(); ctx.moveTo(1, 0); ctx.lineTo(Lw_ * 0.95, -0.4); ctx.moveTo(3, 0.6); ctx.lineTo(Lw_ * 0.8, 1.6); ctx.moveTo(4, -0.6); ctx.lineTo(Lw_ * 0.7, -1.8); ctx.stroke();
                ctx.fillStyle = 'rgba(255,170,220,0.12)'; ctx.beginPath(); ctx.ellipse(Lw_ * 0.6, 0.5, Lw_ * 0.3, Ww * 0.3, 0, 0, TAU); ctx.fill(); }
            if (glow > 0) { ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = `rgba(255,200,120,${0.35 * glow})`; ctx.beginPath(); ctx.ellipse(Lw_ * 0.55, 0, Lw_ * 0.42, Ww * 0.36, 0, 0, TAU); ctx.fill(); ctx.globalCompositeOperation = 'source-over'; }
            ctx.restore();
        }
    }
    // backlit rim on the body
    if (glow > 0) { ctx.globalCompositeOperation = 'lighter'; ctx.strokeStyle = `rgba(255,196,110,${0.55 * glow})`; ctx.lineWidth = 1.1;
        ctx.beginPath(); ctx.ellipse(4.5, -1.2, 6.8, 5.6, -0.15, Math.PI * 1.05, Math.PI * 1.85); ctx.stroke(); ctx.beginPath(); ctx.moveTo(0, -3); ctx.quadraticCurveTo(-13, -3.2, -25, 2.5); ctx.stroke(); }
    ctx.restore();
};
// gnat sprites for crowds: 4 wing phases × 3 focus levels (0 sharp, 1 soft, 2 bokeh)
GF.gnatSpr = (ph, f) => P4.sprite('GF_gn' + ph + '_' + f, 76, 76, x => {
    if (f) x.filter = `blur(${f === 1 ? 1.6 : 3.6}px)`;
    GF.gnat(x, 40, 38, 1, -0.08, 1, { wing: ph / 4, buzz: 0.8, glow: 0.8 });
});
// one crowd gnat at screen (x, y): size s, facing dir, focus level from depth; wing phase strobes with time
GF.gnatAt = function (ctx, x, y, s, dir, t, i, focus) {
    if (s < 0.12) {   // far: a speck with a spark
        ctx.fillStyle = 'rgba(40,28,18,0.7)'; ctx.fillRect(x - 1, y - 0.7, 2.2, 1.5);
        if ((i + Math.floor(t * 30)) % 5 === 0) { ctx.fillStyle = 'rgba(255,226,160,0.8)'; ctx.fillRect(x - 0.5, y - 1.6, 1.4, 1.4); }
        return;
    }
    const ph = (i + Math.floor(t * 60)) & 3, sp = GF.gnatSpr(ph, focus), w = 76 * s;
    ctx.save(); ctx.translate(x, y); if (dir < 0) ctx.scale(-1, 1); ctx.drawImage(sp, -w * 0.53, -w * 0.5, w, w); ctx.restore();
};

// ---- the fly: a dog-fly / house-fly, body ≈ 46 px at s = 1. view 'top' (landed, head toward -y, rotated by ang) or
// 'side' (flying, facing +x, dir mirrors, pitched by ang). o: { wing phase, buzz, a, rim (light colour), rimA }
GF.fly = function (ctx, x, y, s, ang, o = {}) {
    const view = o.view || 'top', dir = o.dir || 1;
    ctx.save(); ctx.translate(x, y); ctx.scale(s * (view === 'side' ? dir : 1), s); ctx.rotate(ang); if (o.a != null) ctx.globalAlpha *= o.a;
    ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    const leg = '#15100c';
    if (view === 'top') {
        ctx.strokeStyle = leg; ctx.lineWidth = 1.9; const wk = o.walk || 0;
        for (const sd of [-1, 1]) for (const [a, b, c] of [[[0, -9], [11, -15], [14, -25]], [[0, -3], [16, -1], [22, 6]], [[0, 3], [13, 12], [17, 24]]]) {
            const j = Math.sin(wk * TAU + (sd > 0 ? 0 : Math.PI) + a[1]) * 1.8;
            ctx.beginPath(); ctx.moveTo(sd * a[0], a[1]); ctx.lineTo(sd * b[0], b[1] + j); ctx.lineTo(sd * c[0], c[1] + j * 1.4); ctx.stroke(); }
        // abdomen: dark with a chequered sheen, bristles
        ctx.fillStyle = '#2a241e'; ctx.beginPath(); ctx.ellipse(0, 9, 9.6, 12.5, 0, 0, TAU); ctx.fill();
        ctx.fillStyle = 'rgba(170,160,140,0.32)'; for (const [px, py] of [[-4, 4], [4, 9], [-4, 13], [4, 16]]) { ctx.beginPath(); ctx.ellipse(px, py, 3.2, 2.4, 0, 0, TAU); ctx.fill(); }
        // thorax: grey with four dark stripes
        ctx.fillStyle = '#5c5850'; ctx.beginPath(); ctx.ellipse(0, -6, 8.8, 8.4, 0, 0, TAU); ctx.fill();
        ctx.strokeStyle = 'rgba(20,16,12,0.7)'; ctx.lineWidth = 1.5; for (const sx of [-4.5, -1.5, 1.5, 4.5]) { ctx.beginPath(); ctx.moveTo(sx, -12); ctx.lineTo(sx * 0.8, -0.5); ctx.stroke(); }
        // head and the big red-brown eyes
        ctx.fillStyle = '#3a3026'; ctx.beginPath(); ctx.ellipse(0, -16, 9.2, 6, 0, 0, TAU); ctx.fill();
        for (const sd of [-1, 1]) { ctx.fillStyle = '#7e2616'; ctx.beginPath(); ctx.ellipse(sd * 5.2, -16.4, 5, 5.6, sd * 0.3, 0, TAU); ctx.fill(); ctx.fillStyle = 'rgba(255,190,160,0.45)'; ctx.beginPath(); ctx.ellipse(sd * 4.2, -18, 1.6, 1.2, 0, 0, TAU); ctx.fill(); }
        // wings folded back over the abdomen: smoky, veined
        for (const sd of [-1, 1]) {
            ctx.save(); ctx.translate(sd * 3, -4); ctx.rotate(sd * -0.36);
            ctx.fillStyle = 'rgba(196,204,214,0.36)'; ctx.beginPath(); ctx.ellipse(0, 16, 6.6, 17, 0, 0, TAU); ctx.fill();
            ctx.strokeStyle = 'rgba(30,30,34,0.42)'; ctx.lineWidth = 0.8; ctx.stroke();
            ctx.strokeStyle = 'rgba(30,30,34,0.3)'; ctx.lineWidth = 0.6; ctx.beginPath(); ctx.moveTo(0, 2); ctx.lineTo(-2, 30); ctx.moveTo(0, 2); ctx.lineTo(3, 28); ctx.moveTo(0, 8); ctx.lineTo(5, 18); ctx.stroke();
            ctx.restore();
        }
        if (o.rim) { ctx.globalCompositeOperation = 'lighter'; ctx.strokeStyle = col(o.rim, o.rimA ?? 0.35); ctx.lineWidth = 1.2; ctx.beginPath(); ctx.ellipse(0, -6, 8.8, 8.4, 0, -2.4, -0.7); ctx.stroke(); ctx.globalCompositeOperation = 'source-over'; }
    } else {
        // flying, seen from the side: legs dangling, a stout body, wings a buzzing blur above
        ctx.strokeStyle = leg; ctx.lineWidth = 1.7;
        for (const [a, b, c] of [[[8, 4], [12, 12], [10, 19]], [[3, 5], [4, 14], [0, 21]], [[-2, 5], [-6, 13], [-12, 19]]]) { ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.lineTo(c[0], c[1]); ctx.stroke(); }
        ctx.fillStyle = '#28221c'; ctx.beginPath(); ctx.ellipse(-8, 2, 11.5, 8, 0.12, 0, TAU); ctx.fill();
        ctx.fillStyle = 'rgba(170,160,140,0.3)'; ctx.beginPath(); ctx.ellipse(-8, -1, 6, 3, 0.1, 0, TAU); ctx.fill();
        ctx.fillStyle = '#56524a'; ctx.beginPath(); ctx.ellipse(5, -1, 8.4, 7.6, 0, 0, TAU); ctx.fill();
        ctx.fillStyle = '#3a3026'; ctx.beginPath(); ctx.ellipse(14.5, 0.5, 5.2, 6.8, 0, 0, TAU); ctx.fill();
        ctx.fillStyle = '#7e2616'; ctx.beginPath(); ctx.ellipse(15.4, -0.6, 4.4, 5.8, 0.2, 0, TAU); ctx.fill();
        ctx.fillStyle = 'rgba(255,190,160,0.45)'; ctx.beginPath(); ctx.ellipse(16.4, -3, 1.4, 1.1, 0, 0, TAU); ctx.fill();
        const buzz = o.buzz ?? 1, ph = (o.wing ?? 0) * TAU;
        ctx.fillStyle = `rgba(206,212,222,${0.16 * buzz})`;
        for (const [a0, a1] of [[-2.75, -1.25], [-2.55, -1.05]]) { ctx.beginPath(); ctx.moveTo(4, -6); ctx.arc(4, -6, 30, a0, a1); ctx.closePath(); ctx.fill(); }
        for (let k = 0; k < 2; k++) { const a = -2.0 + 0.7 * Math.sin(ph + k * 0.4); ctx.save(); ctx.translate(4, -6); ctx.rotate(a);
            ctx.fillStyle = `rgba(200,208,218,${0.34 - 0.08 * k})`; ctx.beginPath(); ctx.ellipse(15, 0, 15, 5.8, 0, 0, TAU); ctx.fill(); ctx.strokeStyle = 'rgba(30,30,34,0.35)'; ctx.lineWidth = 0.7; ctx.stroke(); ctx.restore(); }
        if (o.rim) { ctx.globalCompositeOperation = 'lighter'; ctx.strokeStyle = col(o.rim, o.rimA ?? 0.4); ctx.lineWidth = 1.3; ctx.beginPath(); ctx.ellipse(5, -1, 8.4, 7.6, 0, -2.8, -0.6); ctx.stroke(); ctx.beginPath(); ctx.ellipse(-8, 2, 11.5, 8, 0.12, -2.6, -0.9); ctx.stroke(); ctx.globalCompositeOperation = 'source-over'; }
    }
    ctx.restore();
};
// fly sprites: side view (2 wing phases × 3 focus levels), top view (2 walk phases)
GF.flySpr = (view, ph, f, rim) => P4.sprite('GF_fl' + view + ph + '_' + f + (rim ? 'r' : ''), 110, 110, x => {
    if (f) x.filter = `blur(${f === 1 ? 2 : 5}px)`;
    GF.fly(x, 55, 58, 1.35, 0, { view, wing: ph / 2, walk: ph / 2, buzz: 1, rim: rim ? '#ffd8a0' : null, rimA: 0.45 });
});
// draw a sprite fly (screen space); vel streak for fast flies; top-view flies get a contact shadow
GF.flyAt = function (ctx, x, y, s, t, i, o = {}) {
    const view = o.view || 'side', f = o.focus || 0, dir = o.dir || 1, ph = (i + Math.floor(t * 60)) & 1, sp = GF.flySpr(view, ph, f, o.rim), w = 110 * s / 1.35;
    ctx.save();
    if (view === 'top') { ctx.fillStyle = 'rgba(30,20,12,0.28)'; ctx.beginPath(); ctx.ellipse(x + 3 * s, y + 6 * s, 16 * s, 20 * s, o.ang || 0, 0, TAU); ctx.fill(); }
    const v = o.vel, n = v ? Math.min(4, Math.floor(Math.hypot(v[0], v[1]) / 900 * 4)) : 0;
    for (let k = n; k >= 0; k--) {
        ctx.save(); ctx.globalAlpha = (o.a ?? 1) * (k ? 0.22 / k : 1);
        ctx.translate(x - (v ? v[0] : 0) * k * 0.006, y - (v ? v[1] : 0) * k * 0.006); ctx.rotate(o.ang || 0); if (view === 'side' && dir < 0) ctx.scale(-1, 1);
        ctx.drawImage(sp, -w * 0.5, -w * 0.53, w, w); ctx.restore();
    }
    ctx.restore();
};
// darting flight around an anchor: a dash to a new seeded point, then a jittery hover (pure function of t)
GF.dart = function (i, t, seed, anchor, R, o = {}) {
    const d = (o.d || 0.22) * (0.7 + 0.6 * hash(i * 3.3 + seed)), off = hash(i * 7.1 + seed) * 5, q = (t + off) / d, k = Math.floor(q), f = q - k;
    const P = n => [anchor[0] + (hash(i * 31.7 + n * 3.11 + seed) - 0.5) * 2 * R[0], anchor[1] + (hash(i * 17.9 + n * 5.71 + seed + 1) - 0.5) * 2 * R[1]];
    const a = P(k), b = P(k + 1), e = smooth(clamp(f / 0.45)), jit = GF.brown(i, t, seed + 9, 4);
    const x = lerp(a[0], b[0], e) + jit[0], y = lerp(a[1], b[1], e) + jit[1];
    const de = f < 0.45 ? 6 * (f / 0.45) * (1 - f / 0.45) / (0.45 * d) : 0;
    return { x, y, vel: [(b[0] - a[0]) * de, (b[1] - a[1]) * de], dir: b[0] >= a[0] ? 1 : -1 };
};

// ================================================================ G1 THE DUST OF THE LAND (17.910 → 19.254)
// Late afternoon on the threshing floor outside the city, the sun low behind the brothers (backlight: rim light on the
// robes, the dust glows gold). Aaron's staff comes down on the clap 18.358; the dust wave rolls toward the lens; the
// overseer and his men behind flinch; on the doum 18.806 the glinting motes start to move by themselves.
GF.L1 = QT.lit(0.3, '#ffd49a', '#4a3040', '#fff0c4', { rimK: 1.0, rimA: 0.85, keyA: 'rgba(255,214,150,0.22)' });
GF.SUN1 = [610, 760];
GF.g1BG = function () {
    const Lw = GF.L1.Lw;
    return W4.cache('GF_g1bg', W + 120, H, (x) => {
        x.translate(60, 0);
        W4.sky(x, -60, 0, W + 120, 1100, [[0, '#6e7290'], [0.3, '#b49a94'], [0.62, '#f0c48a'], [0.85, '#ffdca0'], [1, '#ffe6b4']], { wash: 0.3, sun: [GF.SUN1[0], GF.SUN1[1], 54, '#fff6dc', 1] });
        x.drawImage(W4.cloudField('GF_g1hi', W + 120, 420, 17, { oct: [[480, 70, 0.5], [180, 30, 0.3], [64, 12, 0.2]], env: v => 0.7 + 0.4 * Math.sin(v * Math.PI), th: 0.52, soft: 0.16, sun: [GF.SUN1[0] + 60, 700], off: 30, light: '#ffe8c4', base: '#c8a49a', shade: '#8a7480', amb: 0.55, edgeK: 1.1, thickK: 0.8, alpha: 0.75 }), -60, 60);
        x.drawImage(W4.streaks('GF_g1s', W + 120, 260, 9, '#ffe2b0', 0.5), -60, 560);
        // the city on the horizon in backlit haze: walls with rounded buttresses, a pylon, two gilded obelisks, palms
        const far = '#c8a088', far2 = '#b08c7c';
        x.fillStyle = far2; for (let i = 0; i < 14; i++) { const bx = -60 + i * 86 + (i % 3) * 10, bh = 40 + (i * 31 % 50); x.fillRect(bx, 1010 - bh, 70 + (i % 2) * 22, bh); }
        x.save(); x.globalAlpha = 0.9; W4.pylon(x, 250, 1016, 0.42, Lw, { c: '#c8a490' }); x.restore();
        for (const ox of [372, 410]) { x.fillStyle = far; x.beginPath(); x.moveTo(ox - 9, 1012); x.lineTo(ox - 5, 820); x.lineTo(ox, 806); x.lineTo(ox + 5, 820); x.lineTo(ox + 9, 1012); x.fill(); x.fillStyle = '#ffe4a0'; x.beginPath(); x.moveTo(ox - 5, 820); x.lineTo(ox, 806); x.lineTo(ox + 5, 820); x.fill(); }
        x.fillStyle = far; x.fillRect(-60, 990, W + 120, 30);
        for (let i = 0; i < 9; i++) { const bx = -60 + i * 140; x.beginPath(); x.ellipse(bx + 40, 992, 24, 30, 0, Math.PI, 0); x.fill(); }
        for (let i = 0; i < 12; i++) { const px = -40 + i * 104 + (i * 41 % 60); x.save(); x.globalAlpha = 0.7; W4.palm(x, px, 1006, 0.24 + (i % 3) * 0.04, 300 + i, 0, { L: Lw.L, noDates: true, frond: '#8a7a60', trunk: '#9a8070' }); x.restore(); }
        W4.fade(x, -60, 700, W + 120, 330, '#ffd8a8', 0.42);
        // the threshing floor wall and granaries in the middle distance (left), a sycamore-fig shade (right)
        W4.granaries(x, 40, 1086, 0.55, 3, Lw, 7);
        W4.wall(x, -60, 1090, 640, 1084, 54, 46, Lw, 5, {});
        for (let i = 0; i < 3; i++) { x.save(); x.globalAlpha = 0.9; W4.palm(x, 860 + i * 90, 1092, 0.5 + i * 0.06, 320 + i, 0, { L: Lw.L, noDates: i !== 1 }); x.restore(); }
        W4.fade(x, -60, 860, W + 120, 240, '#ffd8a8', 0.2);
        // the floor: trodden earth, chaff, hoof and foot prints; cracked dry crust toward the lens
        W4.ground(x, -60, 1086, W + 120, H, '#e2bc88', '#8a6a48', 13, {});
        W4.straw(x, -60, 1100, W + 60, 1400, 160, 3, 'rgba(240,206,140,0.75)');
        const r = rngFrom(41);
        x.save(); x.strokeStyle = 'rgba(80,52,30,0.32)'; x.lineWidth = 2;
        for (let i = 0; i < 70; i++) { const cx = -60 + r() * (W + 120), cy = 1380 + r() * 540, k = 0.5 + (cy - 1380) / 540; x.beginPath(); x.moveTo(cx, cy); for (let j = 0; j < 3; j++) x.lineTo(cx + (r() - 0.5) * 120 * k, cy + (r() - 0.5) * 34 * k); x.stroke(); }
        x.restore();
        x.fillStyle = 'rgba(255,230,180,0.25)'; for (let i = 0; i < 90; i++) { const cx = -60 + r() * (W + 120), cy = 1100 + r() * 800, k = 0.4 + (cy - 1100) / 700; x.beginPath(); x.ellipse(cx, cy, 6 * k, 2.4 * k, 0, 0, TAU); x.fill(); }
        // the sun's glare across the floor (the floor shines toward the light)
        x.save(); x.globalCompositeOperation = 'screen'; x.fillStyle = rg(x, GF.SUN1[0], 1090, 10, 520, [[0, 'rgba(255,226,170,0.75)'], [0.5, 'rgba(255,200,140,0.22)'], [1, 'rgba(255,200,140,0)']]); x.fillRect(-60, 980, W + 120, 700); x.restore();
    });
};
// out-of-focus foreground near the lens: sheaves of barley (left), a basket and a winnowing fork (right)
GF.g1FG = () => W4.cache('GF_g1fg', W + 120, H, x => {
    const Lw = GF.L1.Lw; x.filter = 'blur(10px)';
    W4.barley(x, -40, 300, 1990, 560, 34, 17, 0, { wind: 0.25, c0: '#d8b868', c1: '#8a7a3a', bend: 0.12 });
    W4.barley(x, 900, 1200, 1990, 420, 22, 19, 0, { wind: 0.25, c0: '#c8a858', c1: '#7a6a32', bend: -0.1 });
    W4.basket(x, 1000, 1960, 3.0, Lw, 12, { fill: '#a88a48' });
});
// the dust wave: a ring of puffs rolling out from the strike point (sx, sy) and fine glinting motes rising
GF.dustWave = function (ctx, t, t0, sx, sy, s, back) {
    const u = t - t0; if (u < 0) return;
    const R = 520 * s * (1 - Math.exp(-u / 0.32)), fade = Math.exp(-u / 1.4);
    ctx.save();
    for (let i = 0; i < 26; i++) {
        const a = (i / 26) * TAU + hash(i + 3) * 0.2, sn = Math.sin(a);
        if (back ? sn > 0.05 : sn <= 0.05) continue;
        const rr = R * (0.85 + hash(i * 3.1) * 0.3), x = sx + Math.cos(a) * rr, y = sy + sn * rr * 0.22 - (40 + 140 * hash(i * 5.7)) * s * (1 - Math.exp(-u / 0.5)), pr = (60 + 80 * hash(i * 2.3)) * s * (0.6 + u * 0.9);
        ctx.fillStyle = rg(ctx, x, y, 0, pr, [[0, `rgba(240,204,150,${0.42 * fade})`], [0.6, `rgba(226,186,130,${0.18 * fade})`], [1, 'rgba(226,186,130,0)']]); ctx.fillRect(x - pr, y - pr, pr * 2, pr * 2);
    }
    if (!back) {   // the column over the strike, lit from behind
        const ch = 380 * s * (1 - Math.exp(-u / 0.35)), cw = 150 * s * (0.6 + u);
        ctx.globalCompositeOperation = 'screen';
        ctx.fillStyle = rg(ctx, sx, sy - ch * 0.5, 0, Math.max(cw, ch * 0.6), [[0, `rgba(255,214,150,${0.55 * fade})`], [0.5, `rgba(255,196,130,${0.22 * fade})`], [1, 'rgba(255,196,130,0)']]);
        ctx.fillRect(sx - 600, sy - ch - 400, 1200, ch + 600);
    }
    ctx.restore();
};
// the glinting motes over the floor: after the strike they hang; after 18.806 they twitch and wander (they are alive)
GF.motes1 = function (ctx, t, sx, sy) {
    const u = t - 18.346; if (u < 0) return;
    const live = smooth(GF.k(t, 18.78, 19.2));
    for (let i = 0; i < 260; i++) {
        const h = n => hash(i * 9.13 + n * 2.7 + 11), a = h(1) * TAU, rr = 40 + h(2) * 560, rise = (80 + h(3) * 380) * (1 - Math.exp(-u / 0.6));
        const bx = sx + Math.cos(a) * rr * (1 - Math.exp(-u / 0.4)), by = sy + Math.sin(a) * rr * 0.25 - rise - 30;
        const b = GF.brown(i, t, 3, 26 * live), x = bx + b[0], y = by + b[1], depth = h(4), s = 0.06 + depth * 0.22;
        if (live > 0.2 && s > 0.12) GF.gnatAt(ctx, x, y, s, b[0] > 0 ? 1 : -1, t, i, depth > 0.85 ? 1 : 0);
        else { const g = 0.5 + 0.5 * Math.sin(t * 9 + i); ctx.fillStyle = `rgba(255,230,170,${(0.35 + 0.5 * g) * Math.min(1, u * 4)})`; const r_ = 1 + depth * 2.2; ctx.fillRect(x - r_ / 2, y - r_ / 2, r_, r_); }
    }
};
GF.aaronPose = function (t) {
    const ex0 = { yaw: 0.2, pitch: 0.12, browDown: 0.6, press: 0.5, lookY: 0.4, lookX: 0.45 };
    const up = { fd: 1, yaw: 0.32, lean: -0.03, hipY: -438, legL: { f: [-70, 0] }, legR: { f: [64, 0] },
        armR: { w: [200, -740], hand: 'grip', bend: -1, front: true, ha: 0.1 }, armL: { w: [150, -580], hand: 'open', bend: 1, front: true, ha: -0.5 }, head: { ex: ex0 } };
    const coil = { fd: 1, yaw: 0.32, lean: -0.12, hipY: -432, legL: { f: [-78, 0] }, legR: { f: [70, 0] },
        armR: { w: [190, -830], hand: 'grip', bend: -1, front: true, ha: 0.15 }, armL: { w: [170, -620], hand: 'open', bend: 1, front: true, ha: -0.5 },
        head: { ex: { yaw: 0.2, pitch: 0.02, browDown: 0.95, press: 0.9, lookY: 0.35, lookX: 0.5 } } };
    const strike = { fd: 1, yaw: 0.34, lean: 0.3, bend: 0.14, hipY: -410, legL: { f: [-92, 0] }, legR: { f: [92, 0] },
        armR: { w: [190, -560], hand: 'grip', bend: -1, front: true, ha: -0.1 }, armL: { w: [300, -660], hand: 'open', bend: 1, front: true, ha: -0.4 },
        head: { ex: { yaw: 0.24, pitch: 0.3, browDown: 1, jaw: 0.3, squint: 0.4, lookY: 0.6, lookX: 0.4 } } };
    const hold = Object.assign({}, strike, { lean: 0.26, hipY: -414, head: { ex: { yaw: 0.24, pitch: 0.22, browDown: 0.4, browUp: 0.3, jaw: 0.15, lookY: 0.45, lookX: 0.45 } } });
    const look = Object.assign({}, strike, { lean: 0.06, bend: 0.06, hipY: -428, armR: { w: [176, -600], hand: 'grip', bend: -1, front: true }, armL: { w: [330, -700], hand: 'spread', bend: 1, front: true, ha: -0.2 },
        head: { ex: { yaw: 0.12, pitch: -0.2, browUp: 0.9, browIn: 0.4, wide: 0.5, jaw: 0.2, lookY: -0.5, lookX: 0.35 } } });
    return HU.seq([[17.70, up], [18.18, coil], [18.30, strike], [18.5, hold], [18.95, look]], t);
};
GF.aaronStaffAng = t => t < 18.18 ? 0.02 - 0.06 * smooth(GF.k(t, 17.9, 18.18)) : t < 18.33 ? lerp(-0.04, -0.3, smooth(GF.k(t, 18.2, 18.33))) : -0.3 + 0.08 * smooth(GF.k(t, 18.5, 19.0));
GF.mosesPose1 = t => HU.seq([
    [17.70, { fd: -1, yaw: -0.32, lean: 0.02, legL: { f: [-54, 0] }, legR: { f: [56, 0] }, armL: { w: [-120, -640], hand: 'grip', bend: 1, front: true }, armR: { w: [70, -380], hand: 'relax' }, head: { ex: { yaw: -0.25, pitch: 0.12, browIn: 0.4, lookX: -0.4, lookY: 0.25 } } }],
    [18.42, { fd: -1, yaw: -0.32, lean: 0.07, legL: { f: [-54, 0] }, legR: { f: [56, 0] }, armL: { w: [-120, -650], hand: 'grip', bend: 1, front: true }, armR: { w: [40, -420], hand: 'relax' }, head: { ex: { yaw: -0.32, pitch: 0.2, browIn: 0.6, browUp: 0.4, lookX: -0.5, lookY: 0.45 } } }],
    [19.0, { fd: -1, yaw: -0.3, lean: -0.03, legL: { f: [-54, 0] }, legR: { f: [56, 0] }, armL: { w: [-120, -670], hand: 'grip', bend: 1, front: true }, armR: { w: [10, -470], hand: 'open' }, head: { ex: { yaw: -0.2, pitch: -0.2, browUp: 0.8, browIn: 0.5, lookX: -0.3, lookY: -0.5, wide: 0.3 } } }],
], t);
GF.onlooker = (k, t, t0) => {   // the overseer shades his eyes, the labourer carries a basket, the woman watches; the dust wave makes them flinch
    const f = smooth(GF.k(t, t0, t0 + 0.2)) * (1 - 0.35 * smooth(GF.k(t, t0 + 0.55, t0 + 1.0)));
    const idle = [
        { fd: 1, yaw: 0.3, lean: 0.04, legL: { f: [-40, 0] }, legR: { f: [52, 0] }, armL: { w: [-110, -410], hand: 'relax' }, armR: { w: K => P4.add(K.face.brow, [20, -4]), hand: 'open', front: true, bend: -1, ha: 0.3 }, head: { ex: { yaw: 0.25, squint: 0.6, browDown: 0.4, lookX: 0.5 } } },
        { fd: 1, yaw: 0.22, lean: -0.02, legL: { f: [-46, 0] }, legR: { f: [50, 0] }, armR: { w: [70, -840], hand: 'grip', bend: -1 }, armL: { w: [-120, -420], hand: 'relax' }, head: { ex: { yaw: 0.3, roll: 0.06, browUp: 0.3, lookX: 0.6 } } },
        { fd: 1, yaw: 0.35, lean: 0.02, legL: { f: [-36, 0] }, legR: { f: [40, 0] }, armL: { w: K => P4.add(K.S.shR, [-10, 70]), hand: 'relax', front: true }, armR: { w: [90, -440], hand: 'relax' }, head: { ex: { yaw: 0.3, browIn: 0.4, lookX: 0.5 } } }][k];
    const fl = { fd: 1, yaw: 0.1, lean: -0.15, legL: { f: [-74, 0] }, legR: { f: [50, 0] }, armL: { w: K => P4.add(K.face.brow, [6, 10]), hand: 'cover', front: true, bend: 1 }, armR: k === 1 ? idle.armR : { w: [150, -500], hand: 'open', bend: -1 }, head: { ex: { yaw: -0.25, pitch: -0.12, browIn: 1, squint: 1, frown: 0.6 } } };
    return HU.mix(idle, fl, f);
};
GF.shotG1 = function (ctx, t, lt) {
    const LT = GF.L1, Lw = LT.Lw;
    // camera: steady, a small push after the strike (motivated by the impact), a 4 px jolt on it
    const z = 1 + 0.045 * smooth(GF.k(t, 18.33, 19.25)), j = GF.hit(t, 18.346, 0.05) * 4, cx = 520, cy = 1150;
    ctx.save(); ctx.translate(cx, cy + j); ctx.scale(z, z); ctx.translate(-cx, -cy);
    ctx.drawImage(GF.g1BG(), -60 - lt * 8, 0);
    // the overseer and two labourers behind (left), flinching as the wave reaches them
    const on = [[C5.citizen(305, { female: false, elder: true }), 150, 1100, 0.4, 18.62, 0], [C5.citizen(312, { female: false }), 236, 1106, 0.42, 18.58, 1], [C5.citizen(318, { female: true }), 76, 1112, 0.43, 18.66, 2]];
    for (const [P, ox, oy, os, tf, k] of on) { GF.feet(ctx, ox, oy, os, 0.35);
        GF.human(ctx, ox, oy, os, P, tt => GF.onlooker(k, tt, tf), LT, t, { live: { seed: P.seed * 0.1 }, props: k === 1 ? (c, K, arms, st) => { if (st === 'front') W4.basket(c, arms.R.Wr[0] - 10, arms.R.Wr[1] + 30, 1.3, LT.Lw, 9, { fill: '#9a8040' }); } : null }, 1); }
    const sx = 716, sy = 1236;
    GF.dustWave(ctx, t, 18.346, sx, sy, 1, true);
    // Moses (right, behind), staff planted
    const mx = 860, my = 1180, ms = 0.74;
    GF.feet(ctx, mx, my, ms, 0.4);
    GF.human(ctx, mx, my, ms, C5.moses, GF.mosesPose1, LT, t, { live: { seed: 3.1 }, props: (c, K, arms, st) => { if (st === 'front') GF.staffAt(c, C5.grip(arms.L, K.D.hand), 0.03, 960, 0.66, { L: LT.L, crook: -1 }); } }, 0.64);
    // Aaron, the strike
    const ax = 430, ay = 1236, as = 0.86;
    GF.feet(ctx, ax + 20, ay, as, 0.5, 1.2);
    GF.human(ctx, ax, ay, as, C5.aaron, GF.aaronPose, LT, t, { live: { seed: 5.7 }, props: (c, K, arms, st) => { if (st === 'front') GF.staffAt(c, C5.grip(arms.R, K.D.hand), GF.aaronStaffAng(t), 860, 0.8, { L: LT.L, crook: 1 }); } }, 0.66);
    GF.dustWave(ctx, t, 18.346, sx, sy, 1, false);
    W4.dust(ctx, sx, sy, 1.3, t, 18.346, 61, '#f0cc98', { n: 18, life: 1.6, spread: 1.5 });
    GF.motes1(ctx, t, sx, sy);
    // foreground: pebbles and chaff close to the lens, the rolling dust reaches us last
    W4.tufts(ctx, -40, 1640, W + 40, 1900, 14, 23, '#7a6a3a', t, 0.3);
    ctx.drawImage(GF.g1FG(), -30 - lt * 22, 0);
    ctx.restore();
    // the sun's bloom behind them, and a warm pulse on the strike
    P4.light(ctx, GF.SUN1[0], GF.SUN1[1], 520, '#ffd8a0', 0.35 + 0.25 * GF.hit(t, 18.346, 0.35), 'screen', 0.8);
    const dw = smooth(GF.k(t, 18.5, 19.25)); if (dw > 0) { ctx.save(); ctx.globalCompositeOperation = 'screen'; ctx.fillStyle = lg(ctx, 0, 900, 0, 1920, [[0, 'rgba(255,214,160,0)'], [1, `rgba(240,200,150,${0.3 * dw})`]]); ctx.fillRect(0, 900, W, 1020); ctx.restore(); }
};

// ================================================================ G2 THE DUST BECOMES GNATS (19.254 → 20.149)
// Ground level, into the low sun: out-of-focus gold, Aaron's robe and staff a dark blur far behind; the floating
// motes in the plane of focus unfold legs and wings, the hero mote in the centre opens its wings on the doum 19.701,
// and the whole cloud lifts off, more of them rising from the cracks.
GF.g2BG = function () {
    return W4.cache('GF_g2bg', W, H, (x) => {
        x.fillStyle = lg(x, 0, 0, 0, H, [[0, '#4a3226'], [0.35, '#b07a4a'], [0.55, '#f0b670'], [0.66, '#ffd89a'], [0.72, '#c8905a'], [1, '#3a2416']]); x.fillRect(0, 0, W, H);
        // the sun's glare (upper right) and its bloom
        x.save(); x.globalCompositeOperation = 'screen'; x.fillStyle = rg(x, 800, 1060, 0, 700, [[0, 'rgba(255,246,220,1)'], [0.15, 'rgba(255,220,160,0.8)'], [0.5, 'rgba(255,180,110,0.25)'], [1, 'rgba(255,160,90,0)']]); x.fillRect(0, 0, W, H); x.restore();
        // out of focus far: Aaron's robe and staff, Moses's mantle, as soft dark shapes against the sun
        x.save(); x.filter = 'blur(26px)';
        x.fillStyle = 'rgba(40,30,40,0.75)'; x.beginPath(); x.moveTo(250, 1120); x.quadraticCurveTo(240, 760, 330, 560); x.quadraticCurveTo(400, 500, 430, 600); x.quadraticCurveTo(460, 860, 470, 1120); x.fill();
        x.fillStyle = 'rgba(40,24,18,0.8)'; x.fillRect(450, 640, 26, 500);
        x.fillStyle = 'rgba(50,30,24,0.6)'; x.beginPath(); x.moveTo(980, 1120); x.quadraticCurveTo(960, 820, 1020, 700); x.lineTo(1090, 700); x.lineTo(1090, 1120); x.fill();
        x.restore();
        // the horizon of the floor, blurred
        x.save(); x.filter = 'blur(14px)'; x.fillStyle = 'rgba(120,80,50,0.55)'; x.fillRect(-40, 1150, W + 80, 60); x.restore();
        // bokeh discs (out-of-focus motes and glints)
        const r = rngFrom(77);
        for (let i = 0; i < 46; i++) { const bx = r() * W, by = 380 + r() * 900, br = 20 + r() * 70, a = 0.05 + r() * 0.12;
            x.fillStyle = rg(x, bx, by, br * 0.6, br, [[0, `rgba(255,226,170,${a})`], [0.85, `rgba(255,226,170,${a * 1.4})`], [1, 'rgba(255,226,170,0)']]); x.beginPath(); x.arc(bx, by, br, 0, TAU); x.fill(); }
        // the ground in focus: cracked crust plates with lit rims (the sun is behind them), grains, a pebble
        const gy = 1190;
        x.fillStyle = lg(x, 0, gy, 0, H, [[0, '#8a6040'], [0.25, '#6a4428'], [1, '#2a180e']]); x.fillRect(0, gy, W, H - gy);
        for (let i = 0; i < 40; i++) {
            const cx = -40 + (i % 10) * 124 + r() * 60, cy = gy + 20 + Math.floor(i / 10) * (60 + Math.floor(i / 10) * 40) + r() * 20, w = 90 + r() * 80 + Math.floor(i / 10) * 50, h = 18 + Math.floor(i / 10) * 22;
            const pts = []; for (let k = 0; k < 7; k++) { const a = k / 7 * TAU; pts.push([cx + Math.cos(a) * w * (0.4 + r() * 0.15), cy + Math.sin(a) * h * (0.5 + r() * 0.2)]); }
            x.fillStyle = col(mix('#a07450', '#6a4630', r())); x.beginPath(); smoothPath(x, pts, true, 0.2); x.fill();
            x.strokeStyle = 'rgba(255,214,150,0.55)'; x.lineWidth = 2; x.beginPath(); smoothPath(x, pts.slice(3, 7), false, 0.3); x.stroke();
            x.strokeStyle = 'rgba(30,16,8,0.6)'; x.lineWidth = 3; x.beginPath(); smoothPath(x, pts, true, 0.2); x.stroke();
        }
        x.fillStyle = 'rgba(255,220,160,0.45)'; for (let i = 0; i < 400; i++) { const cx = r() * W, cy = gy + 6 + Math.pow(r(), 1.6) * 600, k = 0.5 + (cy - gy) / 300; x.fillRect(cx, cy, 1.5 * k, 1.2 * k); }
        // foreground ground out of focus
        x.save(); x.filter = 'blur(10px)'; x.fillStyle = 'rgba(30,18,10,0.7)'; x.beginPath(); x.moveTo(0, 1560); x.quadraticCurveTo(500, 1500, W, 1580); x.lineTo(W, H); x.lineTo(0, H); x.fill(); x.restore();
    });
};
// the motes of the plane of focus: each one is a dust grain until its moment, then legs and wings unfold
GF.G2N = 70;
GF.g2Mote = function (i, t) {
    const h = n => hash(i * 7.31 + n * 1.73 + 51);
    const t0 = lerp(19.33, 19.78, h(1)), lift = smooth(GF.k(t, 19.701 + h(2) * 0.12, 20.15));
    const bx = 60 + h(3) * 960, by = 560 + h(4) * 640, z = h(5);
    const b = GF.brown(i, t, 5, 10 + 40 * lift);
    return { x: bx + b[0] + (h(6) - 0.5) * 200 * lift, y: by + b[1] - (60 + 260 * h(7)) * lift - (t - 19.25) * 30, s: 0.5 + z * 0.9, un: smooth(GF.k(t, t0, t0 + 0.22)), z, t0 };
};
GF.grain = function (ctx, x, y, r, seed, a) {   // a backlit dust grain: an irregular shard with a bright rim
    const R = rngFrom(seed); ctx.save(); ctx.globalAlpha *= a; ctx.translate(x, y); ctx.rotate(R() * TAU);
    const pts = []; for (let k = 0; k < 6; k++) { const an = k / 6 * TAU; pts.push([Math.cos(an) * r * (0.6 + R() * 0.5), Math.sin(an) * r * (0.5 + R() * 0.5)]); }
    ctx.fillStyle = '#6a4a30'; ctx.beginPath(); smoothPath(ctx, pts, true, 0.1); ctx.fill();
    ctx.globalCompositeOperation = 'lighter'; ctx.strokeStyle = 'rgba(255,210,140,0.8)'; ctx.lineWidth = Math.max(1, r * 0.25); ctx.beginPath(); smoothPath(ctx, pts.slice(0, 4), false, 0.1); ctx.stroke();
    ctx.restore();
};
GF.shotG2 = function (ctx, t, lt) {
    // camera: a slow crane up with the rising swarm
    const cy = -40 * smooth(GF.k(t, 19.6, 20.15)), z = 1 + 0.05 * GF.k(t, 19.25, 20.15);
    ctx.save(); ctx.translate(540, 900); ctx.scale(z, z); ctx.translate(-540, -900 - cy);
    ctx.drawImage(GF.g2BG(), 0, 0);
    // gnats far behind (bokeh-soft), already swarming over the floor
    for (let i = 0; i < 160; i++) { const h = n => hash(i * 3.7 + n * 2.1 + 9); const b = GF.brown(i, t, 8, 40); const lift = smooth(GF.k(t, 19.75, 20.15));
        GF.gnatAt(ctx, h(1) * W + b[0], 700 + h(2) * 480 + b[1] - lift * 200 * h(3), 0.14 + h(4) * 0.1, b[0] > 0 ? 1 : -1, t, i, 2); }
    // the plane of focus
    const L = []; for (let i = 0; i < GF.G2N; i++) L.push([GF.g2Mote(i, t), i]);
    L.sort((a, b) => a[0].z - b[0].z);
    for (const [m, i] of L) {
        if (m.un < 0.05) GF.grain(ctx, m.x, m.y, 4 + m.s * 5, i + 5, 1);
        else { if (m.un < 0.6) GF.grain(ctx, m.x, m.y, (4 + m.s * 5) * (1 - m.un), i + 5, 1 - m.un);
            GF.gnat(ctx, m.x, m.y, m.s * (0.5 + 0.5 * m.un), Math.sin(t * 3 + i) * 0.15, hash(i) > 0.5 ? 1 : -1, { unfold: m.un, wing: (t * 23 + i * 0.37) % 1, buzz: m.un > 0.9 ? 1 : 0, glow: 0.9, detail: 0 }); }
    }
    // the hero: centre, large; legs and antennae out by 19.55, wings snap open on the doum 19.701, it rises
    { const un = smooth(GF.k(t, 19.36, 19.62)), wings = GF.k(t, 19.66, 19.71), lift = smooth(GF.k(t, 19.75, 20.15)), b = GF.brown(3, t, 21, 6 + 24 * lift);
      const hx = 540 + b[0] + 60 * lift, hy = 930 + b[1] - 300 * lift, hs = 4.4 - 0.6 * lift;
      // its soft shadow-glow halo against the sun
      P4.light(ctx, hx, hy, 260, '#ffd8a0', 0.25, 'screen', 0.7);
      if (un < 0.7) GF.grain(ctx, hx, hy + 4, 22 * (1 - un), 99, 1 - un * 1.2);
      GF.gnat(ctx, hx, hy, hs * (0.45 + 0.55 * un), -0.06 + 0.12 * Math.sin(t * 2.4), 1, { unfold: Math.min(un, 0.35 + 0.65 * wings), wing: (t * 31) % 1, buzz: wings > 0.9 ? 1 : 0, glow: 1, detail: 1 }); }
    // new gnats rising from the cracks in little puffs
    for (let i = 0; i < 6; i++) { const t0 = 19.42 + i * 0.11; W4.dust(ctx, 120 + i * 170, 1215 + (i % 2) * 30, 0.5, t, t0, 90 + i, '#e8c088', { n: 6, life: 0.9, spread: 0.6 }); }
    // near motes out of focus crossing the lens
    for (let i = 0; i < 7; i++) { const h = n => hash(i * 5.1 + n * 1.7 + 33), b = GF.brown(i, t, 30, 30); GF.gnatAt(ctx, h(1) * W + b[0] - lt * 60, 400 + h(2) * 900 + b[1] - lt * 120, 1.6 + h(3) * 1.4, -1, t, i, 2); }
    ctx.restore();
};

// ================================================================ registration

// ================================================================ G3 THE MAGICIANS FAIL (20.149 → 21.493)
// Pharaoh's columned portico, the sun pouring in through the great door behind him. Gnats shimmer in every shaft.
// Djedi (left) chants over a palmful of dust and throws it: it only falls (20.45); on the doum 20.597 he stares at his
// empty hand, then the gnats get to him and he scratches his neck (20.82). Rensi (right) has been swatting at his face;
// he turns to Pharaoh and lifts one finger to heaven on the clap 21.045 ("This is the finger of God", 8:19).
// Pharaoh, scratching his forearm, turns his face away (his heart was hardened). A slow track right.
GF.L3 = QT.lit(-0.15, '#ffd8a4', '#3a2834', '#ffe6bc', { rimK: 1, rimA: 0.9 });
GF.DOOR = [372, 470, 712, 1138];
GF.g3BG = function () {
    return W4.cache('GF_g3bg', W + 160, H, (x) => {
        const Lw = GF.L3.Lw, [d0, dy0, d1, dy1] = GF.DOOR, r = rngFrom(733);
        // the back wall, in shade, its painted reliefs
        x.fillStyle = lg(x, 0, 0, 0, 1160, [[0, '#2e1e1c'], [0.45, '#5a3e30'], [1, '#6e5040']]); x.fillRect(0, 0, W + 160, 1160);
        for (let i = 0; i < 10; i++) { const cx = 30 + i * 128; if (cx > d0 - 40 && cx < d1 + 40) continue; x.globalAlpha = 0.55; QT.glyphColumn(x, cx, 380, 1100, 90 + i, 1.1); x.globalAlpha = 1; }
        x.fillStyle = 'rgba(30,18,14,0.5)'; x.fillRect(0, 340, W + 160, 6); x.fillRect(0, 1104, W + 160, 8);
        // the doorway: the sunlit court beyond
        x.save(); x.beginPath(); x.rect(d0, dy0, d1 - d0, dy1 - dy0); x.clip();
        x.fillStyle = lg(x, 0, dy0, 0, dy1, [[0, '#ffe8c0'], [0.55, '#fff4dc'], [0.62, '#f8dcae'], [1, '#e8c490']]); x.fillRect(d0, dy0, d1 - d0, dy1 - dy0);
        x.globalAlpha = 0.55; W4.pylon(x, 542, 930, 0.5, Lw, { c: '#f0dcb8' }); x.globalAlpha = 1;
        for (const [px, ps, sd] of [[400, 0.42, 3], [690, 0.48, 5]]) { x.globalAlpha = 0.6; W4.palm(x, px, 960, ps, sd, 0); x.globalAlpha = 1; }
        x.fillStyle = 'rgba(255,240,210,0.55)'; x.fillRect(d0, 900, d1 - d0, 240);
        x.restore();
        // jambs and the cavetto cornice with the winged sun
        x.fillStyle = '#5a3e30'; x.fillRect(d0 - 40, dy0 - 30, 40, dy1 - dy0 + 30); x.fillRect(d1, dy0 - 30, 40, dy1 - dy0 + 30);
        x.fillStyle = lg(x, 0, dy0 - 130, 0, dy0, [[0, '#7a5a44'], [0.6, '#4a3226'], [1, '#2e1e18']]); x.beginPath(); x.moveTo(d0 - 70, dy0 - 30); x.lineTo(d0 - 90, dy0 - 130); x.lineTo(d1 + 90, dy0 - 130); x.lineTo(d1 + 70, dy0 - 30); x.fill();
        QT.wingedSun(x, (d0 + d1) / 2, dy0 - 80, 330);
        // the floor: polished limestone, joints running to the door, the door's light lying on it
        x.fillStyle = lg(x, 0, 1138, 0, H, [[0, '#8a6a50'], [0.3, '#6a4e3a'], [1, '#3a281e']]); x.fillRect(0, 1138, W + 160, H - 1138);
        x.strokeStyle = 'rgba(30,18,12,0.35)'; x.lineWidth = 2; const vp = [(d0 + d1) / 2, 900];
        for (let i = -12; i <= 14; i++) { const bx = vp[0] + i * 120; x.beginPath(); x.moveTo(lerp(vp[0], bx, (1138 - vp[1]) / (H - vp[1])), 1138); x.lineTo(bx, H); x.stroke(); }
        for (let k = 0; k < 9; k++) { const y = 1138 + Math.pow(k / 8, 1.7) * (H - 1138); x.beginPath(); x.moveTo(0, y); x.lineTo(W + 160, y); x.stroke(); }
        x.save(); x.globalCompositeOperation = 'screen'; x.fillStyle = lg(x, 0, 1138, 0, H, [[0, 'rgba(255,226,170,0.75)'], [1, 'rgba(255,200,140,0.12)']]);
        x.beginPath(); x.moveTo(d0, 1138); x.lineTo(d1, 1138); x.lineTo(d1 + 420, H); x.lineTo(d0 - 330, H); x.closePath(); x.filter = 'blur(18px)'; x.fill(); x.restore(); x.filter = 'none';
        // the dais: two steps in the door's light
        for (const [y0, y1, e] of [[1112, 1140, 60], [1088, 1114, 30]]) { x.fillStyle = lg(x, 0, y0, 0, y1, [[0, '#e0c49a'], [1, '#8a6a4c']]); x.fillRect(d0 - e, y0, d1 - d0 + 2 * e, y1 - y0); x.fillStyle = 'rgba(255,236,200,0.6)'; x.fillRect(d0 - e, y0, d1 - d0 + 2 * e, 3); }
        // fan standards either side of the throne place
        QT.flabellum(x, [d0 + 26, 1090], [d0 + 46, 760], Lw); QT.flabellum(x, [d1 - 26, 1090], [d1 - 46, 760], Lw);
        // the columns that frame it (their shafts in shade, a rim of the door's light on the inner side)
        for (const [cx, rr, sd] of [[196, 70, 3], [890, 70, 5], [-60, 84, 7], [1150, 84, 9]]) {
            QT.papyrusColumn(x, cx, 150, 1190, rr, Lw, sd);
            x.save(); x.globalCompositeOperation = 'multiply'; x.fillStyle = 'rgba(120,90,90,0.55)'; x.fillRect(cx - rr * 1.8, 100, rr * 3.6, 1100); x.restore();
            const sdx = cx < 540 ? 1 : -1; x.save(); x.globalCompositeOperation = 'screen'; x.fillStyle = lg(x, cx + sdx * rr * 0.4, 0, cx + sdx * rr, 0, [[0, 'rgba(255,220,160,0)'], [1, 'rgba(255,220,160,0.45)']]);
            x.fillRect(Math.min(cx + sdx * rr * 0.4, cx + sdx * rr), 300, Math.abs(rr * 0.6), 880); x.restore();
            P4.contact(x, cx, 1192, rr * 1.6, 16, 0.5);
        }
    });
};
GF.pharaoh3 = function (t) {   // scratching his forearm, a flick at his face, then he turns his face away
    const sc = Math.sin(t * TAU * 7.5) * 12;
    const a = { fd: 1, yaw: 0.08, lean: -0.02, legL: { f: [-40, 0] }, legR: { f: [42, 0] },
        armL: { w: [70, -560], hand: 'relax', front: true, bend: 1 }, armR: { w: [80 + sc, -600 - sc * 0.4], hand: GF.SCRATCH, front: true, bend: -1, ha: 0.3 },
        head: { ex: { yaw: 0.05, pitch: 0.15, browDown: 0.8, frown: 0.6, squint: 0.5, lookY: 0.5, lookX: 0.1 } } };
    const b = Object.assign({}, a, { armR: { w: K => P4.add(K.face.eye, [70 + sc * 0.5, 10]), hand: 'open', front: true, bend: -1, ha: -0.2 }, head: { ex: { yaw: 0.2, squint: 1, browDown: 0.9, frown: 0.8, lookX: 0.3 } } });
    const c = { fd: 1, yaw: -0.18, lean: -0.05, legL: { f: [-40, 0] }, legR: { f: [42, 0] }, shrug: 0.1,
        armL: { w: [60, -520], hand: 'fist', front: true, bend: 1 }, armR: { w: [-40, -540], hand: 'fist', front: true, bend: -1 },
        head: { ex: { yaw: -0.45, pitch: -0.12, browDown: 1, frown: 0.9, press: 0.8, lookX: -0.7, lookY: -0.1 } } };
    return HU.seq([[20.1, a], [20.75, a], [20.9, b], [21.0, b], [21.2, c]], t);
};
GF.djedi3 = function (t) {
    const ch = 0.18 + 0.16 * Math.abs(Math.sin(t * TAU * 3.4));   // chanting jaw
    const sc = Math.sin(t * TAU * 8) * 10;
    const rod = { w: [-200, -520], hand: 'grip', bend: 1 };
    const chant = { fd: 1, yaw: 0.3, lean: -0.04, legL: { f: [-60, 0] }, legR: { f: [60, 0] }, armL: rod,
        armR: { w: [110, -600], hand: 'cup', front: true, bend: -1, ha: -0.8 }, head: { ex: { yaw: 0.25, pitch: 0.3, browDown: 0.7, browIn: 0.3, jaw: ch, lookY: 0.8, lookX: 0.3, lid: 0.4 } } };
    const wind = Object.assign({}, chant, { lean: -0.1, armR: { w: [20, -640], hand: 'cup', front: true, bend: -1, ha: -0.8 }, head: { ex: { yaw: 0.25, pitch: 0.05, browDown: 1, press: 0.8, lookX: 0.5 } } });
    const toss = Object.assign({}, chant, { lean: 0.12, armR: { w: [380, -880], hand: 'spread', front: true, bend: -1, ha: 0.2 }, head: { ex: { yaw: 0.35, pitch: -0.15, browUp: 0.5, jaw: 0.35, lookX: 0.7, lookY: -0.4 } } });
    const stare = Object.assign({}, chant, { lean: 0.06, bend: 0.08, armR: { w: [190, -560], hand: 'open', front: true, bend: -1, ha: -1.25 }, head: { ex: { yaw: 0.35, pitch: 0.45, browUp: 1, browIn: 0.8, wide: 0.6, jaw: 0.12, lookX: 0.5, lookY: 0.95 } } });
    const itch = Object.assign({}, stare, { lean: 0.02, shrug: 0.5, armR: { w: K => P4.add(K.face.chin, [-120 + sc, 20 + sc * 0.6]), hand: GF.SCRATCH, front: true, bend: -1, ha: 0.6 }, head: { ex: { yaw: 0.2, pitch: 0.2, roll: -0.12, squint: 0.8, browDown: 0.6, frown: 0.7, jaw: 0.1, lookX: 0.3, lookY: 0.3 } } });
    const turn = Object.assign({}, itch, { head: { ex: { yaw: 0.55, pitch: 0.0, roll: -0.05, browUp: 0.9, browIn: 0.6, wide: 0.7, jaw: 0.2, lookX: 0.9, lookY: 0.05 } } });
    return HU.seq([[20.10, chant], [20.32, wind], [20.44, toss], [20.62, stare], [20.80, stare], [20.92, itch], [21.04, itch], [21.16, turn]], t);
};
GF.rensi3 = function (t) {
    const sw = Math.sin(t * TAU * 3.1);
    const swat = { fd: -1, yaw: -0.3, lean: -0.06, legL: { f: [-56, 0] }, legR: { f: [60, 0] }, armL: { w: [40, -430], hand: 'relax', bend: 1 },
        armR: { w: K => P4.add(K.face.eye, [-40 + 80 * sw, -30 + 30 * Math.abs(sw)]), hand: 'open', front: true, bend: -1, ha: 0.4 * sw },
        head: { ex: { yaw: -0.2, pitch: 0.05, roll: 0.06 * sw, squint: 1, browDown: 0.7, frown: 0.6, jaw: 0.15, lookX: -0.2 } } };
    const watch = { fd: -1, yaw: -0.3, lean: -0.04, legL: { f: [-56, 0] }, legR: { f: [60, 0] }, armL: { w: [40, -440], hand: 'relax', bend: 1 },
        armR: { w: [-90, -600], hand: 'open', front: true, bend: -1, ha: 0.2 }, head: { ex: { yaw: -0.3, pitch: -0.3, browUp: 0.9, browIn: 0.5, wide: 0.5, jaw: 0.2, lookX: -0.4, lookY: -0.7 } } };
    const point = { fd: -1, yaw: -0.42, lean: 0.04, legL: { f: [-56, 0] }, legR: { f: [60, 0] }, armL: { w: [30, -470], hand: 'relax', bend: 1 },
        armR: { w: [-120, -1010], hand: GF.POINT, front: true, bend: -1, ha: 0.1 }, head: { ex: { yaw: -0.5, pitch: -0.08, browUp: 1, browIn: 0.9, wide: 0.6, jaw: 0.42, lookX: -0.8, lookY: -0.1 } } };
    const said = Object.assign({}, point, { head: { ex: { yaw: -0.5, pitch: -0.12, browUp: 0.8, browIn: 1, wide: 0.4, jaw: 0.05, press: 0.3, lookX: -0.8, lookY: -0.05 } } });
    return HU.seq([[20.10, swat], [20.62, swat], [20.78, watch], [20.95, watch], [21.03, point], [21.25, said]], t);
};
// gnats: a shimmering cloud through the shafts, tight clouds around each head, a few huge soft ones at the lens
GF.cloud3 = function (ctx, t) {
    for (let i = 0; i < 760; i++) {
        const h = n => hash(i * 7.13 + n * 1.37 + 0.3), d = h(1), x0 = h(2) * (W + 120) - 60, y0 = 280 + h(3) * 1150;
        const [bx, by] = GF.brown(i, t, 3, 26 + 30 * d), x = x0 + bx + Math.sin(t * 0.7 + i) * 30, y = y0 + by - (t - 20.1) * 30 * d;
        const inShaft = Math.max(0, 1 - Math.abs((x - (540 + (y - 1138) * 0.35)) / 260)) + Math.max(0, 1 - Math.abs((x - (40 + y * 0.42)) / 90)) * 0.8;
        const s = 0.06 + d * d * 0.2;
        if (s < 0.12) { ctx.fillStyle = `rgba(36,24,16,${0.4 + 0.3 * d})`; ctx.fillRect(x - 1.2, y - 0.8, 2.6 + d * 1.5, 1.7 + d);
            if (inShaft > 0.15 && (i + Math.floor(t * 30)) % 3 !== 0) { const a = Math.min(1, inShaft * 1.4); ctx.fillStyle = `rgba(255,236,180,${0.9 * a})`; ctx.fillRect(x - 1.5, y - 2, 3.2, 3.2);
                ctx.fillStyle = `rgba(255,220,150,${0.22 * a})`; ctx.fillRect(x - 4, y - 4.5, 8, 8); } }
        else GF.gnatAt(ctx, x, y, s, (i & 1) ? 1 : -1, t, i, 1);
    }
};
GF.heads3 = function (ctx, t, heads) {
    for (const [hx, hy, R, n, sd] of heads) for (let i = 0; i < n; i++) {
        const [bx, by] = GF.brown(i, t * 1.6, sd, R), a = t * (2 + hash(i + sd) * 3) + i * 2.4;
        GF.gnatAt(ctx, hx + bx + Math.cos(a) * R * 0.6, hy + by + Math.sin(a * 1.3) * R * 0.4, 0.15 + hash(i * 3 + sd) * 0.16, Math.cos(a) > 0 ? 1 : -1, t, i, 0);
    }
};
// the thrown dust: a fistful of grains that only falls (no life in it)
GF.toss = function (ctx, t, t0, x0, y0) {
    const u = t - t0; if (u < 0 || u > 1.2) return;
    ctx.save();
    for (let i = 0; i < 70; i++) {
        const h = n => hash(i * 3.71 + n * 0.93 + 9), vx = 260 + h(1) * 420, vy = -380 - h(2) * 300, dr = 1 + h(3) * 1.4;
        const x = x0 + vx * u / (1 + u * 2.2 * dr), y = y0 + vy * u / (1 + u * 1.5) + 900 * u * u * (0.6 + 0.4 * h(4));
        ctx.fillStyle = `rgba(232,196,140,${(1 - u / 1.2) * (0.7 + 0.3 * h(5))})`; const z = 4 + h(6) * 4; ctx.fillRect(x, y, z, z);
    }
    const g = 1 - u / 1.2; ctx.globalAlpha = 0.8 * g; W4.dust(ctx, x0 + 120, y0 - 40 + u * 160, 1.6, t, t0, 77, '#e0c090', { n: 16, life: 1.2, spread: 1.2 });
    ctx.restore();
};
GF.shotG3 = function (ctx, t, lt) {
    const LT = GF.L3, tr = lt * 34;
    ctx.drawImage(GF.g3BG(), -60 - tr * 0.5, 0);
    const pX = 542 - tr * 0.5, pY = 1092, pS = 0.42;
    GF.feet(ctx, pX, pY, pS, 0.4);
    GF.human(ctx, pX, pY, pS, C4.pharaoh, GF.pharaoh3, LT, t, { live: { seed: 8.2 } }, 1);
    // shafts through the clerestory (upper left) and the door, the gnats bright inside them
    P4.shaft(ctx, [-20, 0], [110, 0], [420, 1300], [600, 1300], '#ffdcaa', 0.18, 41, t);
    P4.shaft(ctx, [GF.DOOR[0] - tr * 0.5 - 60, 1138], [GF.DOOR[2] - tr * 0.5 - 60, 1138], [80, 1920], [1060, 1920], '#ffe0b0', 0.1, 43, t);
    const dX = 236 - tr, dY = 1850, dS = 1.08, rX = 870 - tr, rY = 1860, rS = 1.04;
    ctx.save(); ctx.translate(-tr * 0.5, 0); GF.cloud3(ctx, t); ctx.restore(); GF.heads3(ctx, t, [[pX, pY - 330, 40, 18, 5]]);
    // Djedi with his rod, the toss
    GF.feet(ctx, dX, dY, dS, 0.5);
    GF.human(ctx, dX, dY, dS, C5.djedi, GF.djedi3, LT, t, { live: { seed: 2.9 }, props: (c, K, arms, st) => { if (st === 'back') C5.staff(c, C5.grip(arms.L, K.D.hand), -0.06, 900, { L: LT.L, crook: 0, w: 12 }); } }, 0.52);
    GF.toss(ctx, t, 20.45, dX + 330 * dS, dY - 880 * dS);
    GF.feet(ctx, rX, rY, rS, 0.5);
    GF.human(ctx, rX, rY, rS, C5.rensi, GF.rensi3, LT, t, { live: { seed: 4.4 } }, 0.52);
    // gnats round the magicians' heads, the near ones soft and big
    GF.heads3(ctx, t, [[dX + 40, dY - 830 * dS, 60, 22, 7], [rX - 20, rY - 820 * rS, 70, 26, 9]]);
    for (let i = 0; i < 6; i++) { const [bx, by] = GF.brown(i, t, 21, 120), x = (hash(i * 5.1) * W + t * 60 * (i % 2 ? 1 : -1)) % (W + 200) - 100 + bx, y = 500 + hash(i * 2.3) * 900 + by;
        ctx.globalAlpha = 0.7; GF.gnatAt(ctx, x, y, 0.55 + hash(i) * 0.5, i % 2 ? 1 : -1, t, i, 2); ctx.globalAlpha = 1; }
    // the door's glow over everything, rim on the shaved heads
    P4.light(ctx, 542 - tr * 0.5, 820, 520, '#ffdcaa', 0.22, 'screen', 1.2);
};

F5.shot(GF.T.a, GF.T.g2, GF.shotG1, { grade: 'rgba(110,70,40,0.16)', vig: 0.55, grain: 0.06 });
F5.shot(GF.T.g2, GF.T.g3, GF.shotG2, { grade: 'rgba(110,70,40,0.18)', vig: 0.7, grain: 0.06 });
F5.shot(GF.T.g3, GF.T.f1, GF.shotG3, { grade: 'rgba(100,64,40,0.16)', vig: 0.6, grain: 0.06 });
