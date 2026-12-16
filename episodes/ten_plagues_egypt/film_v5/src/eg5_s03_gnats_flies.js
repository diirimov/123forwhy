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
    const c = pooled('GF_hum' + (w * h > 360000 ? 'L' : 'S'), w, h), cx = c.getContext('2d');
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
GF.g1FG = () => W4.cache('GF_g1fg2', W + 160, H, x => {
    const Lw = GF.L1.Lw; x.filter = 'blur(9px)';
    // the grain heap: a broad mound, gold on its sunlit rim, grains and chaff on it
    x.fillStyle = lg(x, 0, 1560, 0, H, [[0, '#d8a858'], [0.25, '#a87838'], [1, '#5a3a1c']]);
    x.beginPath(); x.moveTo(-80, H); x.lineTo(-80, 1700); x.quadraticCurveTo(60, 1560, 200, 1590); x.quadraticCurveTo(340, 1640, 470, H); x.closePath(); x.fill();
    x.strokeStyle = 'rgba(255,224,150,0.8)'; x.lineWidth = 10; x.beginPath(); x.moveTo(-40, 1680); x.quadraticCurveTo(60, 1568, 200, 1594); x.stroke();
    for (let i = 0; i < 420; i++) { const r = rngFrom(i * 3 + 7), u = r(), px = -60 + u * 520, top = 1600 + Math.abs(u - 0.4) * 260; x.fillStyle = r() < 0.6 ? 'rgba(255,214,130,0.75)' : 'rgba(90,60,30,0.6)'; x.fillRect(px, top + r() * (H - top), 5, 4); }
    // a wooden shovel stuck in the heap
    x.strokeStyle = '#4a2e1a'; x.lineWidth = 18; x.lineCap = 'round'; x.beginPath(); x.moveTo(150, 1640); x.lineTo(40, 1180); x.stroke();
    x.fillStyle = '#6a4626'; x.beginPath(); x.moveTo(110, 1600); x.lineTo(200, 1590); x.lineTo(214, 1720); x.lineTo(124, 1740); x.fill();
    // sheaves leaning (right) and the winnowing fork across them
    W4.basket(x, 1090, 1990, 2.4, Lw, 12, { fill: '#a88a48' });
    x.strokeStyle = '#5a3a22'; x.lineWidth = 16; x.beginPath(); x.moveTo(1260, 1600); x.lineTo(900, 1990); x.stroke();
    x.lineWidth = 7; for (let k = -2; k <= 2; k++) { x.beginPath(); x.moveTo(1260, 1600); x.quadraticCurveTo(1290 + k * 12, 1550, 1310 + k * 24, 1490); x.stroke(); }
    W4.tufts(x, -40, 1840, W + 160, 1920, 10, 29, '#6a5a2a', 0, 0.3);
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
        armR: { w: [220, -720], hand: 'grip', bend: 1, front: true, ha: 0.1 }, armL: { w: [-110, -540], hand: 'open', bend: 1, ha: 0.2 }, head: { ex: ex0 } };   // V5: his free arm on his own side (it crossed his chest and face)
    const coil = { fd: 1, yaw: 0.32, lean: -0.12, hipY: -432, legL: { f: [-78, 0] }, legR: { f: [70, 0] },
        armR: { w: [220, -840], hand: 'grip', bend: 1, front: true, ha: 0.15 }, armL: { w: [-190, -690], hand: 'open', bend: -1, ha: 0.4 },
        head: { ex: { yaw: 0.2, pitch: 0.02, browDown: 0.95, press: 0.9, lookY: 0.35, lookX: 0.5 } } };
    const strike = { fd: 1, yaw: 0.34, lean: 0.3, bend: 0.14, hipY: -410, legL: { f: [-92, 0] }, legR: { f: [92, 0] },
        armR: { w: [200, -570], hand: 'grip', bend: 1, front: true, ha: -0.1 }, armL: { w: [-230, -600], hand: 'spread', bend: 1, ha: 0.3 },
        head: { ex: { yaw: 0.24, pitch: 0.3, browDown: 1, jaw: 0.3, squint: 0.4, lookY: 0.6, lookX: 0.4 } } };
    const hold = Object.assign({}, strike, { lean: 0.26, hipY: -414, head: { ex: { yaw: 0.24, pitch: 0.22, browDown: 0.4, browUp: 0.3, jaw: 0.15, lookY: 0.45, lookX: 0.45 } } });
    const look = Object.assign({}, strike, { lean: 0.06, bend: 0.06, hipY: -428, armR: { w: [186, -600], hand: 'grip', bend: 1, front: true }, armL: { w: [-150, -560], hand: 'open', bend: 1, ha: 0.2 },
        head: { ex: { yaw: 0.12, pitch: -0.2, browUp: 0.9, browIn: 0.4, wide: 0.5, jaw: 0.2, lookY: -0.5, lookX: 0.35 } } });
    return HU.seq([[17.70, up], [18.18, coil], [18.30, strike], [18.5, hold], [18.95, look]], t);
};
GF.aaronStaffAng = t => t < 18.18 ? 0.02 - 0.06 * smooth(GF.k(t, 17.9, 18.18)) : t < 18.33 ? lerp(-0.04, -0.2, smooth(GF.k(t, 18.2, 18.33))) : -0.2 + 0.07 * smooth(GF.k(t, 18.5, 19.0));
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
    // camera: waist height and close (the DP staging): the brothers fill half the frame, the horizon crosses at their
    // waists; a small push after the strike (motivated by the impact), a 4 px jolt on it
    const z = 1 + 0.04 * smooth(GF.k(t, 18.33, 19.25)), j = GF.hit(t, 18.346, 0.05) * 4, cx = 540, cy = 1300;
    ctx.save(); ctx.translate(cx, cy + j); ctx.scale(z, z); ctx.translate(-cx, -cy);
    ctx.drawImage(GF.g1BG(), -126 - lt * 9, 0, (W + 120) * 1.1, H * 1.1);
    // the overseer and two labourers further back (left), flinching as the wave reaches them
    const on = [[C5.citizen(318, { female: true }), -10, 1352, 0.5, 18.66, 2], [C5.citizen(305, { female: false, elder: true }), 76, 1340, 0.48, 18.62, 0], [C5.citizen(312, { female: false }), 166, 1360, 0.5, 18.58, 1]];
    for (const [P, ox, oy, os, tf, k] of on) { GF.feet(ctx, ox, oy, os, 0.35);
        GF.human(ctx, ox, oy, os, P, tt => GF.onlooker(k, tt, tf), LT, t, { live: { seed: P.seed * 0.1 }, props: k === 1 ? (c, K, arms, st) => { if (st === 'front') W4.basket(c, arms.R.Wr[0] - 10, arms.R.Wr[1] + 30, 1.3, LT.Lw, 9, { fill: '#9a8040' }); } : null }, 0.7); }
    const sx = 694, sy = 1716;
    GF.dustWave(ctx, t, 18.346, sx, sy, 1.35, true);
    // Moses (right, a step behind), staff planted
    const mx = 880, my = 1690, ms = 0.98;
    GF.feet(ctx, mx, my, ms, 0.4);
    GF.human(ctx, mx, my, ms, C5.moses, GF.mosesPose1, LT, t, { live: { seed: 3.1 }, props: (c, K, arms, st) => { if (st === 'front') GF.staffAt(c, C5.grip(arms.L, K.D.hand), 0.03, 960, 0.66, { L: LT.L, crook: -1 }); } }, 0.46);   // V5: q 0.85 (was 0.42: soft on a phone)
    // Aaron, the strike
    const ax = 330, ay = 1720, as = 1.16;
    GF.feet(ctx, ax + 20, ay, as, 0.5, 1.2);
    GF.human(ctx, ax, ay, as, C5.aaron, GF.aaronPose, LT, t, { live: { seed: 5.7 }, props: (c, K, arms, st) => { if (st === 'front') GF.staffAt(c, C5.grip(arms.R, K.D.hand), GF.aaronStaffAng(t), 860, 0.8, { L: LT.L, crook: 1 }); } }, 0.62);
    GF.dustWave(ctx, t, 18.346, sx, sy, 1.35, false);
    W4.dust(ctx, sx, sy, 1.75, t, 18.346, 61, '#f0cc98', { n: 18, life: 1.6, spread: 1.5 });
    GF.motes1(ctx, t, sx, sy - 40);
    W4.tufts(ctx, -40, 1760, W + 40, 1920, 12, 23, '#7a6a3a', t, 0.3);
    ctx.restore();
    // the soft foreground at the lens (more parallax than the set)
    ctx.drawImage(GF.g1FG(), -60 - lt * 30, 0);
    // the sun's bloom behind them, and a warm pulse on the strike
    P4.light(ctx, 611, 836, 560, '#ffd8a0', 0.35 + 0.25 * GF.hit(t, 18.346, 0.35), 'screen', 0.8);
    const dw = smooth(GF.k(t, 18.5, 19.25)); if (dw > 0) { ctx.save(); ctx.globalCompositeOperation = 'screen'; ctx.fillStyle = lg(ctx, 0, 1000, 0, 1920, [[0, 'rgba(255,214,160,0)'], [1, `rgba(240,200,150,${0.3 * dw})`]]); ctx.fillRect(0, 1000, W, 920); ctx.restore(); }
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
    const rod = { w: [-120, -380], hand: 'grip', bend: 1 };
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
        armR: { w: [-230, -990], hand: GF.POINT, front: false, bend: -1, ha: 0.25 }, head: { ex: { yaw: -0.5, pitch: -0.08, browUp: 1, browIn: 0.9, wide: 0.6, jaw: 0.42, lookX: -0.8, lookY: -0.1 } } };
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

// ================================================================ FL1 FLIES OVER THE CITY, NOT GOSHEN (21.493 → 23.284)
// From a high roof terrace across the flat roofs of the city in the hot white noon. A black, living cloud of flies rolls
// in from the upper left and pours over the roofs, its shadow running ahead of it; across the canal, Goshen (the
// Hebrews' quarter, right) stays in clear sunlight (8:22). On the terrace a woman is taking in her linen: she turns on
// the clap 21.940, the cloud engulfs the near roofs on the doum 22.388 and she throws the sheet over her head; her son
// runs for the stair hatch and drops through it on the clap 22.836. Flies whip past the lens.
GF.L4 = QT.lit(0.55, '#fff0d4', '#4a3a40', '#fff4dc', { rimK: 0.8, rimA: 0.6 });
GF.PR = (X, Y, Z) => { const yc = (26 - Y) * 0.848 - Z * 0.53, zc = Z * 0.848 + (26 - Y) * 0.53; return [540 + 1100 * X / zc, 960 + 1100 * yc / zc, 1100 / zc]; };
GF.canalX = Z => 20 + (Z - 20) * 0.12;
GF.f1Box = function (x, X0, X1, Z0, Z1, h, seed, goshen) {
    const P = GF.PR, r = rngFrom(seed), sun = goshen ? 1.12 : 1;
    const A = P(X0, h, Z0), B = P(X1, h, Z0), C = P(X1, h, Z1), D = P(X0, h, Z1), A0 = P(X0, 0, Z0), B0 = P(X1, 0, Z0), C0 = P(X1, 0, Z1), D0 = P(X0, 0, Z1);
    if (Math.max(A[0], B[0], C[0]) < -40 || Math.min(A[0], D[0]) > W + 40) return;
    const ppm = A[2], poly = (pts, c) => { x.fillStyle = c; x.beginPath(); pts.forEach((p, i) => i ? x.lineTo(p[0], p[1]) : x.moveTo(p[0], p[1])); x.closePath(); x.fill(); };
    const pl = W4.PLASTER[Math.floor(r() * W4.PLASTER.length)], base = hex2rgb(pl);
    const tone = k => `rgb(${base.map(v => Math.round(clamp(v * k * sun, 0, 255))).join(',')})`;
    // cast shadow toward the camera-left
    const off = [-0.55 * h, 0, -0.45 * h], S = [P(X0 + off[0], 0, Z0 + off[2]), P(X1 + off[0], 0, Z0 + off[2]), P(X1 + off[0], 0, Z1 + off[2])];
    x.save(); x.globalCompositeOperation = 'multiply'; poly([A0, S[0], S[1], S[2], C0, B0], 'rgba(150,120,130,0.55)'); x.restore();
    if (X1 < 0) poly([B, C, C0, B0], tone(1.02));        // right side wall, lit
    if (X0 > 0) poly([A, D, D0, A0], tone(0.62));        // left side wall, shade
    poly([A, B, B0, A0], tone(0.72));                    // front wall, toward us (shade)
    x.fillStyle = 'rgba(60,40,30,0.25)'; x.fillRect(Math.min(A0[0], B0[0]), A0[1] - ppm * 0.5, Math.abs(B0[0] - A0[0]), ppm * 0.5);   // mud dado
    // windows: small dark slits high in the front wall
    if (ppm > 6) for (let k = 0; k < 2; k++) if (r() < 0.7) { const u = 0.2 + r() * 0.6, p = P(lerp(X0, X1, u), h * 0.72, Z0); x.fillStyle = 'rgba(40,24,20,0.85)'; x.fillRect(p[0] - ppm * 0.3, p[1], ppm * 0.6, ppm * 0.5); }
    // the roof and its parapet
    poly([A, B, C, D], tone(1.1));
    const i = 0.4, a = P(X0 + i, h, Z0 + i), b = P(X1 - i, h, Z0 + i), c = P(X1 - i, h, Z1 - i), d = P(X0 + i, h, Z1 - i);
    poly([a, b, c, d], tone(0.98));
    x.strokeStyle = 'rgba(255,250,236,0.55)'; x.lineWidth = Math.max(1, ppm * 0.08); x.beginPath(); x.moveTo(A[0], A[1]); x.lineTo(B[0], B[1]); x.stroke();
    x.strokeStyle = 'rgba(90,60,50,0.35)'; x.beginPath(); x.moveTo(d[0], d[1]); x.lineTo(a[0], a[1]); x.lineTo(b[0], b[1]); x.stroke();
    if (ppm < 3.2) return;
    // roof life: a stair hatch, jars, flax drying, a reed shade, laundry
    const R = (u, v, y = h) => P(lerp(X0 + 0.8, X1 - 0.8, u), y, lerp(Z0 + 0.8, Z1 - 0.8, v));
    const hu = r() * 0.6; poly([R(hu, 0.7), R(hu + 0.18, 0.7), R(hu + 0.18, 0.95), R(hu, 0.95)], 'rgba(40,24,18,0.9)');
    const k = r();
    if (k < 0.35) { for (let j = 0; j < 6; j++) { const p0 = R(0.1 + j * 0.07, 0.15), p1 = R(0.1 + j * 0.07, 0.55); x.strokeStyle = j % 2 ? '#d8c070' : '#c8a850'; x.lineWidth = ppm * 0.4; x.beginPath(); x.moveTo(p0[0], p0[1]); x.lineTo(p1[0], p1[1]); x.stroke(); } }
    else if (k < 0.6) { poly([R(0.45, 0.1, h + 2.2), R(0.95, 0.1, h + 2.2), R(0.95, 0.6, h + 2.2), R(0.45, 0.6, h + 2.2)], 'rgba(150,130,80,0.92)');
        x.strokeStyle = 'rgba(90,70,40,0.6)'; x.lineWidth = 1; for (let j = 0; j < 7; j++) { const p0 = R(0.45 + j * 0.07, 0.1, h + 2.2), p1 = R(0.45 + j * 0.07, 0.6, h + 2.2); x.beginPath(); x.moveTo(p0[0], p0[1]); x.lineTo(p1[0], p1[1]); x.stroke(); }
        for (const u of [0.47, 0.93]) { const p0 = R(u, 0.12, h), p1 = R(u, 0.12, h + 2.2); x.strokeStyle = '#6a4a30'; x.lineWidth = Math.max(1, ppm * 0.12); x.beginPath(); x.moveTo(p0[0], p0[1]); x.lineTo(p1[0], p1[1]); x.stroke(); } }
    else if (k < 0.8) { const p0 = R(0.1, 0.4, h + 1.6), p1 = R(0.9, 0.4, h + 1.6); x.strokeStyle = 'rgba(80,60,40,0.7)'; x.lineWidth = 1; x.beginPath(); x.moveTo(p0[0], p0[1]); x.lineTo(p1[0], p1[1]); x.stroke();
        for (let j = 0; j < 3; j++) { const q = P4.v(p0, p1, 0.2 + j * 0.28); x.fillStyle = ['#f4eee0', '#e8dcc4', '#dcc89a'][j]; x.fillRect(q[0] - ppm * 0.45, q[1], ppm * 0.9, ppm * 1.1); } }
    for (let j = 0, n = 1 + Math.floor(r() * 3); j < n; j++) { const p = R(0.75 + r() * 0.2, 0.2 + r() * 0.5); W4.jar(x, p[0], p[1], ppm * 0.011, GF.L4.Lw, { c: ['#b8683c', '#a85a30', '#c88a58'][j % 3] }); }
};
GF.f1BG = function () {
    return W4.cache('GF_f1bg', W, H, (x) => {
        const P = GF.PR, Lw = GF.L4.Lw;
        // the hot white sky and the desert scarp on the horizon
        x.fillStyle = lg(x, 0, 0, 0, 300, [[0, '#cfc2b0'], [0.7, '#efe2c8'], [1, '#f6ead2']]); x.fillRect(0, 0, W, 300);
        x.fillStyle = '#c8aa84'; x.beginPath(); x.moveTo(0, 270); for (let i = 0; i <= 24; i++) x.lineTo(i * 45, 256 - 14 * GF.fbm2(i * 0.4, 1, 3) - (i > 14 ? 10 : 0)); x.lineTo(W, 300); x.lineTo(0, 300); x.fill();
        // the ground plane: fields far, dust near
        x.fillStyle = lg(x, 0, 272, 0, H, [[0, '#c8b48a'], [0.2, '#b89c74'], [1, '#9a7a58']]); x.fillRect(0, 272, W, H - 272);
        // the canal, from the horizon down to the right edge; Goshen's fields beyond it
        x.save(); x.beginPath(); for (let Z = 600; Z >= 14; Z -= 6) { const p = P(GF.canalX(Z) + 7, 0, Z); x.lineTo(p[0], p[1]); } x.lineTo(W + 10, H); x.lineTo(W + 10, 272); x.closePath();
        x.fillStyle = lg(x, 0, 272, 0, 900, [[0, '#a8b070'], [0.5, '#7a9a4a'], [1, '#6a8a40']]); x.fill(); x.clip();
        for (let k = 0; k < 14; k++) { const Z = 40 + k * 26, a = P(GF.canalX(Z) + 7, 0, Z), b = P(GF.canalX(Z) + 90, 0, Z); x.strokeStyle = k % 2 ? 'rgba(220,210,120,0.35)' : 'rgba(60,90,40,0.25)'; x.lineWidth = Math.max(2, a[2] * 4); x.beginPath(); x.moveTo(a[0], a[1]); x.lineTo(b[0], b[1]); x.stroke(); }
        x.restore();
        x.beginPath(); for (let Z = 600; Z >= 14; Z -= 6) { const p = P(GF.canalX(Z), 0, Z); x.lineTo(p[0], p[1]); } for (let Z = 14; Z <= 600; Z += 6) { const p = P(GF.canalX(Z) + 7, 0, Z); x.lineTo(p[0], p[1]); } x.closePath();
        x.fillStyle = lg(x, 0, 272, 0, 1200, [[0, '#d8e4e8'], [0.4, '#7aa0b0'], [1, '#4a7a90']]); x.fill();
        // Goshen: low houses among palms, sheep on the grass (beyond the canal)
        const gh = [];
        for (let k = 0; k < 40; k++) { const Z = 60 + hash(k * 3.1) * 420, X = GF.canalX(Z) + 12 + hash(k * 5.7) * 40; gh.push([X, Z, 5 + hash(k) * 5, 5 + hash(k * 9) * 5, 2.6 + hash(k * 2) * 1.6, 900 + k]); }
        gh.sort((a, b) => b[1] - a[1]);
        for (const [X, Z, w, d, h, sd] of gh) GF.f1Box(x, X, X + w, Z, Z + d, h, sd, true);
        for (let k = 0; k < 16; k++) { const Z = 50 + hash(k * 7.7) * 300, X = GF.canalX(Z) + 9 + hash(k * 1.9) * 30, p = P(X, 0, Z); x.save(); W4.palm(x, p[0], p[1], p[2] * 0.016, 300 + k, 0, { L: Lw }); x.restore(); }
        for (let k = 0; k < 60; k++) { const Z = 30 + hash(k * 4.3) * 160, X = GF.canalX(Z) + 9 + hash(k * 6.1) * 18, p = P(X, 0, Z); x.fillStyle = '#f4f0e4'; x.beginPath(); x.ellipse(p[0], p[1], p[2] * 0.6, p[2] * 0.4, 0, 0, TAU); x.fill(); x.fillStyle = 'rgba(40,40,30,0.4)'; x.fillRect(p[0] - p[2] * 0.5, p[1] + p[2] * 0.3, p[2], p[2] * 0.12); }
        // the city: blocks of flat-roofed houses on the near bank, painted far to near
        const city = []; const r = rngFrom(4411);
        for (let Z = 24; Z < 520;) { const dz = 8 + r() * 5;
            for (let X = -140; X < GF.canalX(Z) - 3;) { const w = 6 + r() * 7; if (X + w < GF.canalX(Z) - 1) city.push([X, X + w, Z, Z + dz, 3.5 + r() * 4 + (r() < 0.08 ? 4 : 0), Math.floor(r() * 1e4)]); X += w + (r() < 0.3 ? 3 + r() * 2 : 0.6); }
            Z += dz + 2.5 + r() * 2; }
        city.sort((a, b) => b[2] - a[2]);
        for (const [X0, X1, Z0, Z1, h, sd] of city) {
            GF.f1Box(x, X0, X1, Z0, Z1, h, sd, false);
            if (hash(sd) < 0.12) { const p = P(X1 + 1, 0, Z0 - 0.5); W4.palm(x, p[0], p[1], p[2] * 0.016, sd, 0, { L: Lw }); }
        }
        // a temple pylon among the roofs (far left)
        const pp = P(-60, 0, 330); W4.pylon(x, pp[0], pp[1], pp[2] * 0.06, Lw, {});
        W4.haze(x, 272, 700, '#efe2c8', 0.55);
        // Goshen gets the clear sun: a warm lift over the far bank
        x.save(); x.globalCompositeOperation = 'screen'; x.fillStyle = rg(x, 960, 520, 0, 520, [[0, 'rgba(255,240,190,0.5)'], [1, 'rgba(255,240,190,0)']]); x.fillRect(0, 0, W, H); x.restore();
    });
};
// the near terrace (the roof we stand on): floor, parapet, jars, a mat of drying grain, the stair hatch
GF.f1Terrace = function () {
    return W4.cache('GF_f1ter2', W, H, (x) => {
        const Lw = GF.L4.Lw;
        x.fillStyle = lg(x, 0, 1300, 0, H, [[0, '#d8c09a'], [0.35, '#cdb08a'], [1, '#a88a66']]); x.beginPath(); x.moveTo(0, 1330); x.lineTo(W, 1300); x.lineTo(W, H); x.lineTo(0, H); x.fill();
        P4.texAtop(x, 'plaster', 0.45, 'overlay', 1.3);
        // the parapet: its inner face in shade and its sunlit coping
        x.fillStyle = '#b89a74'; x.beginPath(); x.moveTo(0, 1272); x.lineTo(W, 1244); x.lineTo(W, 1302); x.lineTo(0, 1332); x.fill();
        x.fillStyle = '#f2e2c2'; x.beginPath(); x.moveTo(0, 1262); x.lineTo(W, 1234); x.lineTo(W, 1248); x.lineTo(0, 1278); x.fill();
        x.fillStyle = 'rgba(90,60,40,0.25)'; x.fillRect(0, 1330, W, 18);
        // the stair hatch (right, a few steps back) with the top steps going down
        x.fillStyle = '#2a1a14'; x.beginPath(); x.moveTo(760, 1452); x.lineTo(985, 1446); x.lineTo(1000, 1560); x.lineTo(770, 1568); x.fill();
        x.fillStyle = '#6a4a34'; for (let k = 0; k < 3; k++) x.fillRect(776 + k * 4, 1478 + k * 28, 214 - k * 6, 10);
        x.fillStyle = 'rgba(255,240,210,0.7)'; x.fillRect(758, 1449, 228, 4);
        // jars along the parapet, a basket, a stool
        for (const [jx, jy, js] of [[70, 1420, 1.3], [150, 1404, 1.05], [1010, 1380, 1.0]]) { P4.contact(x, jx, jy, 54 * js, 11 * js, 0.4); W4.jar(x, jx, jy, js, Lw, {}); }
        W4.basket(x, 640, 1420, 1.2, Lw, 7, { fill: '#b89a58' });
        // the line posts, near the lens (left and right edges)
        for (const [px, py, w] of [[38, 1720, 18], [1046, 1700, 18]]) { x.strokeStyle = '#5a3a24'; x.lineWidth = w; x.beginPath(); x.moveTo(px, py); x.lineTo(px + 6, 760); x.stroke(); P4.contact(x, px, py, 40, 9, 0.5); }
    });
};
// the swarm's density over the screen: a front that rolls in from the upper left; Goshen (right of the canal) is spared
GF.swarmD = function (x, y, t) {
    const F = (t - 21.25) * 900, u = x * 0.7 + y * 0.55 - F;                 // the front line advances along (0.7, 0.55)
    const n = GF.fbm2(x * 0.0045 + t * 0.35, y * 0.0045 - t * 0.2, 11), front = clamp((-u + 220 * (n - 0.5)) / 240);
    const ex = (880 - (y - 300) * 0.24) + 60 * (GF.fbm2(y * 0.006, t * 0.8, 17) - 0.5);   // the canal: Goshen side (right) spared
    const gos = clamp((x - ex) / 70);
    return clamp(front * (0.2 + 1.3 * Math.pow(n, 1.4)) * (1 - gos));
};
GF.swarmLayer = function (ctx, t, a = 1) {
    const gw = 54, gh = 96, c = pooled('GF_swd', gw, gh), cx = c.getContext('2d'), img = cx.createImageData(gw, gh), d = img.data;   // V5: 20 px cells (a soft haze; 4x cheaper)
    for (let j = 0; j < gh; j++) for (let i = 0; i < gw; i++) { const v = GF.swarmD(i * 20 + 10, j * 20 + 10, t), k = (j * gw + i) * 4;
        d[k] = 24; d[k + 1] = 18; d[k + 2] = 14; d[k + 3] = Math.round(255 * Math.pow(v, 2.0) * 0.3 * a); }
    cx.putImageData(img, 0, 0);
    ctx.save(); ctx.imageSmoothingEnabled = true; ctx.imageSmoothingQuality = 'high'; ctx.drawImage(c, 0, 0, W, H); ctx.restore();   // V5: no full-frame ctx.filter (cost)
};
// thousands of specks inside the cloud: each a fly, jittering, the density decides whether it is shown
GF.swarmSpecks = function (ctx, t, y0, y1, n) {
    // each fly: drifting with the cloud plus its own jitter; drawn as a short streak along its velocity (1/60 s blur),
    // shown with a probability that follows the density (dense core, ragged edges)
    const P = [new Path2D(), new Path2D(), new Path2D()], D = [new Path2D(), new Path2D(), new Path2D()];   // V5: streak + a dark body dot
    for (let i = 0; i < n; i++) {
        const h = k => hash(i * 9.13 + k * 1.71 + 4), sp = 240 + h(2) * 160, x = h(1) * (W + 200) - 100 + (t - 21.4) * sp, y = y0 + h(3) * (y1 - y0) + (t - 21.4) * 80 * h(4);
        const b0 = GF.brown(i, t * 1.8, 5, 16), b1 = GF.brown(i, t * 1.8 + 0.04, 5, 16), X = ((x + b0[0]) % (W + 200) + W + 200) % (W + 200) - 100, Y = y + b0[1];
        const v = GF.swarmD(X, Y, t); if (v < 0.05 + h(5) * 0.75) continue;
        const d = (Y - y0) / (y1 - y0), vx = sp + (b1[0] - b0[0]) * 45, vy = 80 * h(4) + (b1[1] - b0[1]) * 45, m = Math.hypot(vx, vy) || 1, L = 2 + d * 5 + (h(6) < 0.2 ? 4 : 0);
        const g = d < 0.35 ? 0 : d < 0.7 ? 1 : 2, rr = [1.1, 1.6, 2.2][g]; P[g].moveTo(X - vx / m * L, Y - vy / m * L); P[g].lineTo(X, Y); D[g].moveTo(X + rr, Y); D[g].arc(X, Y, rr, 0, TAU);
    }
    ctx.save(); ctx.lineCap = 'round'; ctx.strokeStyle = 'rgba(16,12,10,0.62)';
    ctx.lineWidth = 1.2; ctx.stroke(P[0]); ctx.lineWidth = 1.7; ctx.stroke(P[1]); ctx.lineWidth = 2.3; ctx.stroke(P[2]);
    ctx.fillStyle = 'rgba(14,10,8,0.95)'; ctx.fill(D[0]); ctx.fill(D[1]); ctx.fill(D[2]); ctx.restore();
    // mid-distance flies big enough to read as flies, inside the dense cores
    for (let i = 0; i < 150; i++) {
        const h = k => hash(i * 4.77 + k * 2.13 + 8), X = ((h(1) * (W + 200) + (t - 21.4) * (300 + h(2) * 200) + GF.brown(i, t * 2, 8, 30)[0]) % (W + 200)) - 100, Y = y0 + h(3) * (y1 - y0) + GF.brown(i, t * 2, 8, 30)[1];
        if (GF.swarmD(X, Y, t) < 0.35 + h(4) * 0.4) continue;
        GF.flyAt(ctx, X, Y, 0.12 + 0.2 * (Y - y0) / (y1 - y0) + h(5) * 0.08, t, i, { view: 'side', dir: 1, ang: (h(6) - 0.5) * 0.6 });
    }
};
// V5 FL1: a medium 3/4 shot of the mother (cut at the knees), facing the swarm on the left. She yanks the sheet off the
// line (21.75), turns to the cloud, winds up and swings the sheet at it on the doum 22.388, raises it overhead and
// cracks it down at the cloud on the clap 22.836, then holds it over her head as a shelter. The sheet is always drawn
// behind her (stage 'back'), so it never hides her face.
GF.M4 = { x: 640, y: 2060, s: 1.55, lineY: 646 };
GF.CIT4 = C5.citizen(337, { female: true });
GF.mother4 = (() => {
    const fear = { yaw: -0.45, pitch: -0.12, lookX: -0.85, lookY: -0.35, browUp: 1, browIn: 0.8, wide: 1, jaw: 0.45, breath: 1 };
    const fight = { yaw: -0.42, pitch: -0.08, lookX: -0.8, lookY: -0.3, browDown: 0.9, browIn: 1, squint: 0.5, frown: 0.7, jaw: 0.4 };
    const base = { fd: -1, yaw: -0.36, lean: 0.0, hipY: -442, legL: { f: [-70, 0] }, legR: { f: [60, 0] } };
    const reach = Object.assign({}, base, { lean: -0.04, armL: { w: [-150, -930], hand: 'grip', bend: -1 }, armR: { w: [190, -920], hand: 'grip', bend: 1 },
        head: { ex: { yaw: -0.3, pitch: -0.3, lookX: -0.3, lookY: -0.75, browUp: 0.35 } } });
    const yank = Object.assign({}, base, { lean: 0.08, hipY: -430, shrug: 0.3, armL: { w: [-270, -830], hand: 'grip', bend: -1 }, armR: { w: [250, -840], hand: 'grip', bend: 1 },
        head: { ex: { yaw: -0.36, pitch: -0.1, lookX: -0.5, lookY: -0.2, browUp: 0.6, browIn: 0.4 } } });
    const see = Object.assign({}, yank, { lean: -0.06, hipY: -440, shrug: 0.7, head: { dy: 4, ex: fear } });
    const wind = Object.assign({}, see, { lean: -0.14, twist: 0.12, hipY: -436, shrug: 0.4, legL: { f: [-60, 0] }, legR: { f: [80, 0] }, armL: { w: [30, -900], hand: 'grip', bend: -1 }, armR: { w: [280, -830], hand: 'grip', bend: 1 },
        head: { ex: Object.assign({}, fight, { jaw: 0.1, press: 0.6 }) } });
    const swing = Object.assign({}, wind, { lean: 0.2, twist: -0.1, hipY: -428, shrug: 0.2, legL: { f: [-120, 0] }, legR: { f: [60, 0] }, armL: { w: [-340, -820], hand: 'grip', bend: -1 }, armR: { w: [-150, -880], hand: 'grip', bend: 1 },
        head: { dy: 2, ex: fight } });
    const follow = Object.assign({}, swing, { lean: 0.14, armL: { w: [-330, -640], hand: 'grip', bend: -1 }, armR: { w: [-190, -690], hand: 'grip', bend: 1 } });
    const up = Object.assign({}, follow, { lean: -0.1, twist: 0.05, hipY: -444, shrug: 0.5, armL: { w: [-70, -990], hand: 'grip', bend: -1 }, armR: { w: [120, -1000], hand: 'grip', bend: 1 },
        head: { ex: Object.assign({}, fight, { squint: 0.3, jaw: 0.15, press: 0.5 }) } });
    const chop = Object.assign({}, up, { lean: 0.24, bend: 0.1, twist: -0.06, hipY: -424, shrug: 0.15, armL: { w: [-320, -600], hand: 'grip', bend: -1 }, armR: { w: [-170, -650], hand: 'grip', bend: 1 },
        head: { dy: 3, ex: Object.assign({}, fight, { jaw: 0.55, squint: 0.7 }) } });
    const chop2 = Object.assign({}, chop, { lean: 0.18, armL: { w: [-310, -540], hand: 'grip', bend: -1 }, armR: { w: [-180, -580], hand: 'grip', bend: 1 } });
    // she ducks under it: knees give, shoulders up, the hands drawn in over her head (not a wide V, which reads as cheering)
    // (a shallow dip, feet under her: a deep knee bend spreads the sheath dress into a bell; eyes open on the swarm)
    const shelter = Object.assign({}, base, { lean: 0.1, bend: 0.1, hipY: -426, shrug: 1, legL: { f: [-64, 0] }, legR: { f: [56, 0] }, armL: { w: [-120, -880], hand: 'grip', bend: -1 }, armR: { w: [104, -890], hand: 'grip', bend: 1 },
        head: { dy: 10, ex: { yaw: -0.34, pitch: 0.2, lookX: -0.75, lookY: -0.7, browIn: 1, browUp: 1, wide: 0.5, frown: 0.3, jaw: 0.35, asym: 0.3, breath: 1 } } });
    const seq = [[21.40, reach], [21.62, reach], [21.76, yank], [21.86, yank], [22.0, see], [22.10, see], [22.24, wind], [22.30, wind], [22.388, swing], [22.48, follow], [22.58, follow], [22.72, up], [22.79, up], [22.836, chop], [22.93, chop2], [23.06, shelter], [23.4, shelter]];
    return t => HU.seq(seq, t);
})();
// the sheet's hanging direction (angle from straight down, + = toward screen right), keyed to the swings: it trails
// behind each swing and whips past the hands at the hit. The free end lags in time (theta at t - v * lag).
GF.SH4 = [[21.40, 0.06], [21.62, 0.02], [21.76, -0.14], [21.9, 0.12], [22.08, -0.04], [22.2, -0.3], [22.3, 1.1], [22.388, -0.5], [22.44, -1.45], [22.56, -1.0], [22.66, -0.3], [22.74, 0.5], [22.80, 1.4], [22.836, 0.3], [22.88, -1.2], [22.98, -0.7], [23.12, -0.1], [23.4, 0.05]];
GF.shAng = t => { const K = GF.SH4; if (t <= K[0][0]) return K[0][1]; for (let i = 1; i < K.length; i++) if (t < K[i][0]) { const u = smooth((t - K[i - 1][0]) / (K[i][0] - K[i - 1][0])); return lerp(K[i - 1][1], K[i][1], u); } return K[K.length - 1][1]; };
// the sheet: real cloth between the two grips a, b (figure units): columns hang from the top edge along the lagged
// direction, ripple and fold (folds deepen when the hands come together); each strip shaded by its fold slope, a blue
// hem near the free edge, an ink contour
GF.sheet4 = function (c, a, b, t, Lw) {
    const NU = 12, NV = 9, L = 560, W0 = 420, lag = 0.12, d = Math.hypot(b[0] - a[0], b[1] - a[1]), comp = Math.sqrt(Math.max(0, W0 * W0 - d * d)) / W0;
    const flut = 0.35 + 0.65 * clamp(Math.abs(GF.shAng(t) - GF.shAng(t - 0.06)) * 3);
    const col = [];
    for (let i = 0; i <= NU; i++) {
        const u = i / NU, p = [lerp(a[0], b[0], u), lerp(a[1], b[1], u)], pts = [p.slice()];
        let q = p.slice();
        for (let j = 1; j <= NV; j++) {
            const v = j / NV, th = GF.shAng(t - v * lag) + 0.18 * Math.sin(t * 7 + v * 3 + u * 2) * v * flut, dv = [Math.sin(th), Math.cos(th)], nv = [dv[1], -dv[0]];
            const fold = (14 + 40 * comp) * Math.sin(u * Math.PI * (3 + 2 * comp) + v * 1.6 + t * 2.2) * (0.3 + v), wave = 26 * flut * Math.sin(v * 5.5 - t * 16 + u * 2.4) * v;
            q = [q[0] + dv[0] * L / NV, q[1] + dv[1] * L / NV];
            pts.push([q[0] + nv[0] * (wave + fold * 0.35) + (b[0] - a[0]) / (d || 1) * fold * 0.6, q[1] + nv[1] * (wave + fold * 0.35) + (b[1] - a[1]) / (d || 1) * fold * 0.6]);
        }
        col.push(pts);
    }
    const sil = new Path2D(); col[0].forEach((p, j) => j ? sil.lineTo(p[0], p[1]) : sil.moveTo(p[0], p[1]));
    for (let i = 1; i <= NU; i++) sil.lineTo(col[i][NV][0], col[i][NV][1]); for (let j = NV; j >= 0; j--) sil.lineTo(col[NU][j][0], col[NU][j][1]);
    sil.closePath();
    c.save();
    // the side we see: the front (sunlit cream) or the back (shaded) by the winding of the top edge vs the hang
    const th0 = GF.shAng(t), back = ((b[0] - a[0]) * Math.cos(th0) - (b[1] - a[1]) * Math.sin(th0)) < 0;
    c.fillStyle = back ? '#d8ccb8' : '#f2ebdc'; c.fill(sil);
    c.save(); c.clip(sil);
    for (let i = 0; i < NU; i++) for (let j = 0; j < NV; j++) {
        const u = (i + 0.5) / NU, v = (j + 0.5) / NV, sl = Math.cos(u * Math.PI * (3 + 2 * comp) + v * 1.6 + t * 2.2) * (0.3 + v) * (0.5 + comp) + 0.4 * Math.cos(v * 5.5 - t * 16 + u * 2.4) * v * flut;
        const p0 = col[i][j], p1 = col[i + 1][j], p2 = col[i + 1][j + 1], p3 = col[i][j + 1];
        c.fillStyle = sl > 0 ? `rgba(255,252,242,${clamp(sl * 0.5, 0, 0.55)})` : `rgba(110,90,96,${clamp(-sl * 0.42, 0, 0.5)})`;
        c.beginPath(); c.moveTo(p0[0], p0[1]); c.lineTo(p1[0], p1[1]); c.lineTo(p2[0], p2[1]); c.lineTo(p3[0], p3[1]); c.closePath(); c.fill();
    }
    // the hem: a blue band and a white edge near the free end, the selvedge along the top
    c.lineCap = 'round'; c.lineJoin = 'round';
    const row = (v, w, s) => { c.strokeStyle = s; c.lineWidth = w; c.beginPath(); for (let i = 0; i <= NU; i++) { const j = Math.min(NV - 1, Math.floor(v * NV)), f = v * NV - j, p = P4.v(col[i][j], col[i][j + 1], f); i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1]); } c.stroke(); };
    row(0.9, 10, 'rgba(46,90,138,0.75)'); row(0.945, 4, 'rgba(46,90,138,0.6)'); row(0.02, 5, 'rgba(160,140,110,0.45)');
    c.restore();
    c.strokeStyle = 'rgba(70,50,40,0.7)'; c.lineWidth = 2.4; c.stroke(sil);
    c.restore();
};
// the corner of linen bunched in a fist at grip p (figure units), drawn behind the hand: it pokes up past the knuckles
// and flutters; q is the other grip (the top edge runs toward it), sd the side
GF.grab = function (c, p, q, t, sd) {
    const th = GF.shAng(t - 0.03), up = [-Math.sin(th), -Math.cos(th)], e = P4.nrm(P4.sub(q, p)), fl = Math.sin(t * 17 + sd * 1.7);
    // the free corner flops out of the fist and droops outward (a standing point read as an ear)
    const tip = P4.add(p, P4.add(P4.mul(up, -20 + 4 * fl), P4.mul(e, -42 + 5 * fl))), b0 = P4.add(p, P4.add(P4.mul(up, 16), P4.mul(e, 6))), b1 = P4.add(p, P4.add(P4.mul(up, -14), P4.mul(e, 6)));
    const m0 = P4.add(p, P4.add(P4.mul(up, 14), P4.mul(e, -30))), m1 = P4.add(p, P4.add(P4.mul(up, -26), P4.mul(e, -20)));
    c.save(); c.lineJoin = 'round'; c.lineCap = 'round';
    c.fillStyle = '#e9e0cc'; c.strokeStyle = 'rgba(70,50,40,0.75)'; c.lineWidth = 2.4;
    c.beginPath(); c.moveTo(b0[0], b0[1]); c.quadraticCurveTo(m0[0], m0[1], tip[0], tip[1]); c.quadraticCurveTo(m1[0], m1[1], b1[0], b1[1]); c.closePath(); c.fill(); c.stroke();
    c.strokeStyle = 'rgba(110,90,96,0.45)'; c.lineWidth = 3; const f0 = P4.add(p, P4.mul(e, -6)); c.beginPath(); c.moveTo(f0[0], f0[1]); c.lineTo(lerp(p[0], tip[0], 0.75), lerp(p[1], tip[1], 0.75)); c.stroke();
    c.restore();
};
GF.boyRun = function (t) {
    const ph = t * 3.4, s1 = Math.sin(ph * TAU), run = { fd: 1, yaw: 0.25, lean: 0.22, hipY: -420 + Math.abs(s1) * 18, legL: { f: [s1 * 110, Math.max(0, s1) * -60] }, legR: { f: [-s1 * 110, Math.max(0, -s1) * -60] },
        armL: { w: [-s1 * 120 - 20, -560], hand: 'fist', bend: 1 }, armR: { w: [s1 * 120 + 20, -560], hand: 'fist', bend: -1, front: true },
        head: { ex: { yaw: 0.1, pitch: 0.1, browIn: 0.9, wide: 0.7, jaw: 0.35, lookX: 0.6 } } };
    return run;
};
// V5 lens flies: a sharp fly (vector) with a short streak behind it; a defocused near fly as a dark smeared body
GF.sharpFly = function (ctx, x, y, s, dir, ang, vel, t, i) {
    const sp = Math.hypot(vel[0], vel[1]);
    if (sp > 300) { const k = Math.min(1, sp / 2000), ux = vel[0] / sp, uy = vel[1] / sp, L = 70 * s * k; ctx.save(); ctx.lineCap = 'round';
        const g = ctx.createLinearGradient(x, y, x - ux * L, y - uy * L); g.addColorStop(0, 'rgba(20,14,10,0.55)'); g.addColorStop(1, 'rgba(20,14,10,0)');
        ctx.strokeStyle = g; ctx.lineWidth = 9 * s; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - ux * L, y - uy * L); ctx.stroke(); ctx.restore(); }
    GF.fly(ctx, x, y, s, ang, { view: 'side', dir, wing: (t * 9 + i * 0.37) % 1, buzz: 1, rim: '#fff0d0', rimA: 0.5 });
};
GF.blurFly = function (ctx, x, y, r, vel) {
    const sp = Math.hypot(vel[0], vel[1]), a = Math.atan2(vel[1], vel[0]), st = 1 + Math.min(1.6, sp / 1200);
    ctx.save(); ctx.translate(x, y); ctx.rotate(a); ctx.scale(st, 1);
    const g = ctx.createRadialGradient(0, 0, 0, 0, 0, r); g.addColorStop(0, 'rgba(22,16,12,0.78)'); g.addColorStop(0.45, 'rgba(26,20,16,0.5)'); g.addColorStop(1, 'rgba(30,24,20,0)');
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, r, 0, TAU); ctx.fill();
    const g2 = ctx.createRadialGradient(-r * 0.2, -r * 0.7, 0, -r * 0.2, -r * 0.7, r * 0.9); g2.addColorStop(0, 'rgba(210,214,220,0.16)'); g2.addColorStop(1, 'rgba(210,214,220,0)');
    ctx.fillStyle = g2; ctx.beginPath(); ctx.arc(-r * 0.2, -r * 0.7, r * 0.9, 0, TAU); ctx.fill();
    ctx.restore();
};
GF.shotFL1 = function (ctx, t, lt) {
    const LT = GF.L4, z = 1 + 0.03 * lt, j = GF.hit(t, 22.388, 0.08) * 3;
    ctx.save(); ctx.translate(540, 900 + j); ctx.scale(z, z); ctx.translate(-540, -900);
    ctx.drawImage(GF.f1BG(), 0, 0);
    // the swarm's shadow running over the roofs ahead of it
    ctx.save(); ctx.globalCompositeOperation = 'multiply'; ctx.translate(-70, 60); ctx.globalAlpha = 0.9; GF.swarmLayer(ctx, t + 0.12, 0.8); ctx.restore();
    GF.swarmLayer(ctx, t, 0.5);                      // V5: thinner haze; the specks carry the cloud
    GF.swarmSpecks(ctx, t, 200, 1300, 10000);
    ctx.restore();
    // the terrace (not scaled: we stand on it); the cloud's shade reaches it
    ctx.drawImage(GF.f1Terrace(), 0, 0);
    const dk = clamp(GF.swarmD(300, 1260, t) * 1.2); if (dk > 0) { ctx.save(); ctx.globalCompositeOperation = 'multiply'; ctx.fillStyle = `rgba(160,140,150,${0.5 * dk})`; ctx.fillRect(0, 1230, W, 690); ctx.restore(); }
    // the linen line high across the frame; one sheet still on it at the left (it shakes as the cloud arrives); the line
    // bounces when she yanks hers off (21.75)
    const M = GF.M4, lb = GF.k(t, 21.72, 21.73) > 0 ? Math.sin((t - 21.72) * 28) * 26 * Math.exp(-(t - 21.72) * 6) : 0, ly = M.lineY;
    ctx.strokeStyle = 'rgba(70,50,36,0.85)'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(44, ly - 20); ctx.quadraticCurveTo(540, ly + 60 + lb, 1050, ly - 30); ctx.stroke();
    {   const sx = 96, sw = 160, y0 = ly - 6, fl = Math.sin(t * 9 + 1) * 12 + GF.swarmD(sx, 900, t) * 36 * Math.sin(t * 23 + 1);
        ctx.fillStyle = '#f4eee2'; ctx.beginPath(); ctx.moveTo(sx, y0); ctx.lineTo(sx + sw, y0 + 10); ctx.quadraticCurveTo(sx + sw + fl, y0 + 170, sx + sw + fl * 1.4, y0 + 330); ctx.lineTo(sx + fl * 1.2, y0 + 320); ctx.quadraticCurveTo(sx + fl, y0 + 160, sx, y0); ctx.fill();
        ctx.fillStyle = 'rgba(120,100,80,0.2)'; ctx.fillRect(sx + sw * 0.6, y0 + 8, sw * 0.4, 320); }
    // the boy, a few steps behind her: runs across and drops through the hatch on the clap 22.836
    const bu = GF.k(t, 22.0, 22.78), bx = lerp(-80, 872, bu), drop = smooth(GF.k(t, 22.78, 23.0)), by = 1486 + drop * 300;
    if (t > 21.98 && drop < 1) { ctx.save(); if (drop > 0) { ctx.beginPath(); ctx.rect(0, 0, W, 1447); ctx.moveTo(760, 1452); ctx.lineTo(985, 1446); ctx.lineTo(1000, 1560); ctx.lineTo(770, 1568); ctx.closePath(); ctx.clip(); }
        GF.feet(ctx, bx, 1486, 0.6, 0.4 * (1 - drop)); GF.human(ctx, bx, by, 0.6, C5.citizen(341, { child: true }), GF.boyRun, LT, t, { live: { seed: 6.6 } }, 0.75); ctx.restore(); }
    // the mother with the sheet: a medium 3/4 shot at full resolution (she is 60 % of the frame)
    // she is drawn into a layer first (the props hook records her grips and the figure transform), then the sheet goes
    // in behind her, then she goes over it
    {   const [Lc, lx] = QT.layer('GF_m4', ctx); let G = null;
        GF.human(lx, M.x, M.y, M.s, GF.CIT4, GF.mother4, LT, t, { live: { seed: 7.3 }, props: (c, K, arms, st) => {
            if (st === 'back') G = { m: c.getTransform(), a: C5.grip(arms.L, K.D.hand), b: C5.grip(arms.R, K.D.hand) }; } }, 1);
        // the sheet, and the corner of linen bunched in each fist poking up behind the knuckles (so the hands read as
        // gripping cloth, not as bare round fists in front of it)
        if (G) { ctx.save(); ctx.setTransform(G.m); GF.sheet4(ctx, G.a, G.b, t, LT.Lw); GF.grab(ctx, G.a, G.b, t, 1); GF.grab(ctx, G.b, G.a, t, -1); ctx.restore(); }
        ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.drawImage(Lc, 0, 0); ctx.restore(); }
    // flies at the lens (V5): sharp ones drawn as vector flies with a short motion streak; the nearest out of focus as
    // dark soft bodies smeared along their flight (no pale sprite puffs)
    const nn = Math.floor(lerp(0, 26, smooth(GF.k(t, 21.9, 22.6))));
    for (let i = 0; i < nn; i++) { const q = GF.dart(i, t, 71, [540, 860], [620, 700], { d: 0.2 }), sc = 0.5 + hash(i * 3.3) * 1.5, ang = clamp(q.vel[1] / 3000, -0.5, 0.5);
        if (sc > 1.45) GF.blurFly(ctx, q.x, q.y, 16 * sc, q.vel);
        else GF.sharpFly(ctx, q.x, q.y, sc * 1.1, q.dir, ang, q.vel, t, i); }
    for (let i = 0; i < 5; i++) { const t0 = 21.95 + i * 0.26, u = t - t0; if (u < 0 || u > 0.7) continue; const dir = i % 2 ? -1 : 1, vx = dir * 1900, vy = (hash(i * 7) - 0.5) * 500;
        const x = (dir > 0 ? -120 : W + 120) + vx * u, y = 420 + hash(i * 3.1) * 700 + vy * u + Math.sin(u * 30 + i) * 14;
        if (i === 2) GF.blurFly(ctx, x, y, 44, [vx, vy]); else GF.sharpFly(ctx, x, y, 1.3 + hash(i) * 0.5, dir, clamp(vy / 3000, -0.4, 0.4) * dir, [vx, vy], t, i); }
    // noon glare
    P4.light(ctx, 980, 200, 600, '#fff4dc', 0.25, 'screen', 1);
};

// ================================================================ FL2 FLIES IN THE HOUSE (23.284 → 25.075, frozen 24.627)
// A family's reception room at noon, the courtyard door blazing on the left, its light slanting across a low table
// laid with bread, fish, figs and beer. Flies walk on the loaves and cloud the air. The father swats at the bread with
// his horsehair whisk on the clap 23.731 (the flies burst up), the mother, bent over the baby's basket, throws a linen
// cloth over it on the doum 24.179 and shields it; the father's big swing peaks on the stop 24.627: the frame freezes
// with the whisk fanned out and the flies hanging in the light. A servant swats in the bright doorway behind.
GF.L5 = QT.lit(-0.72, '#ffdcaa', '#3a2a32', '#ffe8c4', { rimK: 0.9, rimA: 0.75 });
GF.f2BG = function () {
    return W4.cache('GF_f2bg', W, H, (x) => {
        const Lw = GF.L5.Lw;
        // back wall in shade, a painted dado and a frieze
        x.fillStyle = lg(x, 0, 120, 0, 1140, [[0, '#4a3428'], [0.5, '#7a5a42'], [1, '#8a6a4c']]); x.fillRect(0, 0, W, 1140);
        P4.texAtop(x, 'plaster', 0.4, 'overlay', 1);
        x.fillStyle = '#7a2e22'; x.fillRect(0, 900, W, 150); x.fillStyle = '#c8902a'; x.fillRect(0, 892, W, 8); x.fillStyle = '#2a4a7a'; x.fillRect(0, 1040, W, 10);
        QT.khekher(x, 0, W, 150, 60); QT.lotusBand(x, 0, W, 216, 40);
        // the ceiling beams
        x.fillStyle = '#2a1a14'; x.fillRect(0, 0, W, 130); for (let i = 0; i < 7; i++) { x.fillStyle = i % 2 ? '#3a2418' : '#4a2e1e'; x.fillRect(i * 170 - 20, 0, 60, 132); }
        x.fillStyle = 'rgba(40,70,140,0.5)'; for (let i = 0; i < 6; i++) x.fillRect(40 + i * 170, 20, 110, 90);
        x.fillStyle = 'rgba(230,190,80,0.7)'; for (let i = 0; i < 40; i++) { const r = rngFrom(i + 3); x.fillRect(40 + Math.floor(r() * 6) * 170 + r() * 100, 26 + r() * 76, 4, 4); }
        // clerestory grilles high on the right: slots of sky
        for (let i = 0; i < 2; i++) { const gx = 700 + i * 200; x.fillStyle = '#d8c4a0'; x.fillRect(gx, 290, 150, 90); for (let k = 0; k < 5; k++) { x.fillStyle = '#fff4dc'; x.fillRect(gx + 14 + k * 26, 302, 14, 66); } }
        // a niche with jars on the right wall
        x.fillStyle = '#3a2620'; x.fillRect(880, 520, 180, 240); x.fillStyle = '#5a3e2e'; x.fillRect(880, 640, 180, 10);
        for (const [jx, jy, js, c] of [[920, 640, 0.7, '#b8683c'], [990, 640, 0.6, '#c88a58'], [940, 760, 0.8, '#a85a30'], [1020, 760, 0.62, '#b8683c']]) W4.jar(x, jx, jy, js, Lw, { c });
        // the courtyard door on the left, blazing
        x.save(); x.beginPath(); x.rect(30, 380, 250, 720); x.clip();
        x.fillStyle = lg(x, 0, 380, 0, 1100, [[0, '#fff6e0'], [0.6, '#ffe8c0'], [1, '#e8c898']]); x.fillRect(30, 380, 250, 720);
        x.fillStyle = 'rgba(220,190,150,0.8)'; x.fillRect(30, 560, 250, 420); x.globalAlpha = 0.7; W4.palm(x, 200, 980, 0.36, 41, 0, { L: Lw }); x.globalAlpha = 1;
        x.fillStyle = 'rgba(255,250,236,0.6)'; x.fillRect(30, 980, 250, 120); x.restore();
        x.fillStyle = '#3a2620'; x.fillRect(10, 350, 30, 760); x.fillRect(272, 350, 30, 760); x.fillRect(10, 340, 292, 34);
        // the floor
        x.fillStyle = lg(x, 0, 1100, 0, H, [[0, '#9a7a58'], [0.4, '#7a5a40'], [1, '#4a3424']]); x.fillRect(0, 1100, W, H - 1100);
        P4.texAtop(x, 'sand', 0.3, 'overlay', 1.3);
        // the door's light on the floor (a long slanting patch)
        x.save(); x.globalCompositeOperation = 'screen'; x.filter = 'blur(14px)'; x.fillStyle = 'rgba(255,214,160,0.5)';
        x.beginPath(); x.moveTo(40, 1100); x.lineTo(290, 1100); x.lineTo(1080, 1560); x.lineTo(1080, 1900); x.lineTo(380, 1920); x.closePath(); x.fill(); x.restore(); x.filter = 'none';
        // a reed mat under the table
        x.fillStyle = 'rgba(200,170,100,0.55)'; x.beginPath(); x.moveTo(40, 1240); x.lineTo(860, 1220); x.lineTo(960, 1600); x.lineTo(-20, 1640); x.fill();
        x.strokeStyle = 'rgba(120,90,50,0.35)'; x.lineWidth = 2; for (let i = 0; i < 26; i++) { const u = i / 25; x.beginPath(); x.moveTo(lerp(40, -20, u) + u * 0, lerp(1240, 1640, u)); x.lineTo(lerp(860, 960, u), lerp(1220, 1600, u)); x.stroke(); }
        // the column between them (behind the table)
        QT.papyrusColumn(x, 600, 300, 1110, 46, Lw, 12);
        x.save(); x.globalCompositeOperation = 'multiply'; x.fillStyle = 'rgba(130,100,100,0.5)'; x.fillRect(540, 260, 120, 860); x.restore();
        P4.contact(x, 600, 1112, 80, 12, 0.5);
    });
};
GF.TB = { bk: 1052, fr: 1172, x0: 70, x1: 800, ap: 1236, floor: 1452 };
// the table and its food (in front of the people)
GF.f2Table = function () {
    return W4.cache('GF_f2tab', W, H, (x) => {
        const Lw = GF.L5.Lw, T = GF.TB;
        const top = P4.poly([[T.x0 + 30, T.bk], [T.x1 - 20, T.bk], [T.x1 + 10, T.fr], [T.x0, T.fr]]);
        // legs (back pair darker), the apron, the top
        for (const [lx, ly0, ly1, c] of [[T.x0 + 60, T.bk, 1330, '#3a2216'], [T.x1 - 40, T.bk, 1330, '#3a2216'], [T.x0 + 20, T.fr, T.floor, '#5a3420'], [T.x1 - 10, T.fr, T.floor, '#5a3420']]) { x.fillStyle = c; x.fillRect(lx - 12, ly0, 24, ly1 - ly0); x.fillStyle = 'rgba(255,220,170,0.25)'; x.fillRect(lx - 12, ly0, 5, ly1 - ly0); }
        P4.contact(x, T.x0 + 20, T.floor, 40, 8, 0.6); P4.contact(x, T.x1 - 10, T.floor, 40, 8, 0.6);
        x.fillStyle = '#6a3e24'; x.fillRect(T.x0, T.fr, T.x1 + 10 - T.x0, T.ap - T.fr);
        x.fillStyle = 'rgba(200,140,60,0.5)'; x.fillRect(T.x0, T.fr + 14, T.x1 + 10 - T.x0, 6); x.fillStyle = 'rgba(40,70,140,0.6)'; x.fillRect(T.x0, T.fr + 40, T.x1 + 10 - T.x0, 6);
        x.fillStyle = lg(x, 0, T.bk, 0, T.fr, [[0, '#8a5a34'], [1, '#b07a4a']]); x.fill(top);
        x.fillStyle = 'rgba(255,236,200,0.5)'; x.fillRect(T.x0, T.fr - 3, T.x1 + 10 - T.x0, 4);
        // food: conical and round loaves, a fish platter, figs, a beer jug and cups, grapes
        const loaf = (cx, cy, w, h, cone) => { x.fillStyle = 'rgba(40,20,10,0.35)'; x.beginPath(); x.ellipse(cx + 6, cy + 4, w * 0.6, h * 0.18, 0, 0, TAU); x.fill();
            x.fillStyle = lg(x, cx - w / 2, cy - h, cx + w / 2, cy, [[0, '#e8b878'], [0.5, '#c88a48'], [1, '#8a5428']]); x.beginPath();
            if (cone) { x.moveTo(cx - w / 2, cy); x.quadraticCurveTo(cx - w * 0.2, cy - h * 0.5, cx, cy - h); x.quadraticCurveTo(cx + w * 0.2, cy - h * 0.5, cx + w / 2, cy); x.quadraticCurveTo(cx, cy + h * 0.12, cx - w / 2, cy); }
            else x.ellipse(cx, cy - h * 0.35, w / 2, h * 0.42, 0, 0, TAU);
            x.fill(); x.strokeStyle = 'rgba(70,36,16,0.5)'; x.lineWidth = 1.5; x.stroke(); x.fillStyle = 'rgba(255,236,190,0.4)'; x.beginPath(); x.ellipse(cx - w * 0.15, cy - h * 0.55, w * 0.12, h * 0.15, 0, 0, TAU); x.fill(); };
        // the platter with two fish
        x.fillStyle = '#c8b090'; x.beginPath(); x.ellipse(540, 1112, 120, 34, 0, 0, TAU); x.fill(); x.strokeStyle = 'rgba(90,70,50,0.6)'; x.lineWidth = 2; x.stroke();
        for (const [fx, fy, s] of [[510, 1104, 1], [570, 1118, -1]]) { x.save(); x.translate(fx, fy); x.scale(s, 1); x.fillStyle = lg(x, 0, -14, 0, 14, [[0, '#8a9aa8'], [0.5, '#c8ccc8'], [1, '#e8e0d0']]);
            x.beginPath(); x.moveTo(-70, 0); x.quadraticCurveTo(-10, -26, 50, -4); x.lineTo(80, -18); x.lineTo(72, 0); x.lineTo(80, 18); x.lineTo(50, 4); x.quadraticCurveTo(-10, 22, -70, 0); x.fill();
            x.fillStyle = '#1a1410'; x.beginPath(); x.arc(-52, -3, 3, 0, TAU); x.fill(); x.strokeStyle = 'rgba(60,70,80,0.4)'; x.lineWidth = 1.2; x.beginPath(); x.moveTo(-40, -10); x.quadraticCurveTo(-38, 0, -40, 10); x.stroke(); x.restore(); }
        loaf(200, 1100, 90, 120, true); loaf(268, 1110, 80, 96, true); loaf(360, 1120, 110, 40, false); loaf(400, 1150, 100, 36, false); loaf(700, 1150, 96, 38, false);
        // figs in a bowl, grapes, the jug and cups
        x.fillStyle = '#5a3a24'; x.beginPath(); x.ellipse(690, 1090, 62, 20, 0, 0, TAU); x.fill();
        for (let i = 0; i < 9; i++) { const r = rngFrom(i + 11); x.fillStyle = r() < 0.5 ? '#5a2a4a' : '#6a3a5a'; x.beginPath(); x.arc(650 + r() * 80, 1082 - r() * 18, 12, 0, TAU); x.fill(); x.fillStyle = 'rgba(255,220,240,0.3)'; x.beginPath(); x.arc(646 + r() * 80, 1078 - r() * 18, 4, 0, TAU); x.fill(); }
        for (let i = 0; i < 16; i++) { const r = rngFrom(i + 41); x.fillStyle = r() < 0.5 ? '#6a8a3a' : '#7a9a44'; x.beginPath(); x.arc(450 + r() * 40 - i * 1.5, 1080 + i * 4 + r() * 6, 8, 0, TAU); x.fill(); }
        W4.jar(x, 130, 1150, 0.9, Lw, { c: '#c88a58' });
        for (const cx of [770, 300]) { x.fillStyle = '#4a7aa0'; x.beginPath(); x.moveTo(cx - 20, 1130); x.lineTo(cx + 20, 1130); x.lineTo(cx + 13, 1162); x.lineTo(cx - 13, 1162); x.fill(); x.fillStyle = 'rgba(255,255,255,0.35)'; x.fillRect(cx - 16, 1132, 5, 26); }
    });
};
// the baby's basket on its stand, and the linen cloth that lands on it
GF.basket5 = function (ctx, t, Lw) {
    const bx = 820, by = 900;
    ctx.fillStyle = '#4a2e1c'; ctx.fillRect(bx - 80, by + 60, 14, 300); ctx.fillRect(bx + 70, by + 60, 14, 300); ctx.fillRect(bx - 80, by + 200, 164, 10); P4.contact(ctx, bx, by + 360, 110, 12, 0.5);
    ctx.fillStyle = lg(ctx, 0, by - 30, 0, by + 80, [[0, '#d8b070'], [1, '#8a6a3a']]); ctx.beginPath(); ctx.moveTo(bx - 110, by - 20); ctx.quadraticCurveTo(bx, by - 40, bx + 110, by - 20); ctx.lineTo(bx + 96, by + 66); ctx.quadraticCurveTo(bx, by + 84, bx - 96, by + 66); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = 'rgba(100,70,30,0.6)'; ctx.lineWidth = 2; for (let i = 0; i < 6; i++) { ctx.beginPath(); ctx.moveTo(bx - 104 + i * 3, by - 6 + i * 13); ctx.quadraticCurveTo(bx, by + i * 13 - 10, bx + 104 - i * 3, by - 6 + i * 13); ctx.stroke(); }
    // the swaddled baby (head and a fist), asleep
    ctx.fillStyle = '#f2ece0'; ctx.beginPath(); ctx.ellipse(bx + 10, by - 26, 80, 22, 0, Math.PI, 0); ctx.fill();
    ctx.fillStyle = '#a8724a'; ctx.beginPath(); ctx.arc(bx - 52, by - 30, 24, 0, TAU); ctx.fill(); ctx.fillStyle = '#1e1410'; ctx.beginPath(); ctx.arc(bx - 56, by - 40, 22, Math.PI * 1.05, Math.PI * 1.95); ctx.fill();
    ctx.strokeStyle = '#3a2016'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(bx - 60, by - 28, 5, 0.2, Math.PI - 0.2); ctx.stroke(); ctx.beginPath(); ctx.arc(bx - 46, by - 28, 5, 0.2, Math.PI - 0.2); ctx.stroke();
    ctx.fillStyle = '#a8724a'; ctx.beginPath(); ctx.arc(bx - 20, by - 36, 9, 0, TAU); ctx.fill();
    // the cloth: thrown on the doum 24.179, it settles over the basket
    const u = GF.k(t, 24.1, 24.42); if (u <= 0) return;
    const e = smooth(u), w = Math.sin(t * 20) * 14 * (1 - e), top = lerp(by - 170, by - 40, e);
    ctx.fillStyle = '#f4efe4'; ctx.beginPath(); ctx.moveTo(bx - lerp(60, 120, e), top + 10); ctx.quadraticCurveTo(bx + w, top - 40 + 30 * e, bx + lerp(60, 124, e), top + 6);
    ctx.quadraticCurveTo(bx + 130, by + lerp(-60, 40, e), bx + lerp(80, 116, e) + w, by + lerp(-40, 70, e)); ctx.quadraticCurveTo(bx, by + lerp(-30, 86, e), bx - lerp(80, 112, e) - w, by + lerp(-50, 70, e));
    ctx.quadraticCurveTo(bx - 130, by + lerp(-60, 30, e), bx - lerp(60, 120, e), top + 10); ctx.fill();
    ctx.fillStyle = 'rgba(140,120,100,0.25)'; ctx.beginPath(); ctx.ellipse(bx + 40, by + 20, 70, 40, 0.3, 0, TAU); ctx.fill();
    // V5: folds where it drapes over the rim and the baby, and the blue hem along its edge
    ctx.save(); ctx.lineCap = 'round';
    for (const [x0, k] of [[-80, -0.5], [-30, -0.2], [30, 0.2], [84, 0.5]]) { const xt = bx + x0 * lerp(0.6, 1, e), yt = top + 20 * e, yb = by + lerp(-30, 76, e);
        ctx.strokeStyle = 'rgba(120,100,90,0.4)'; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(xt, yt); ctx.quadraticCurveTo(xt + k * 30 + w, (yt + yb) / 2, xt + k * 46, yb); ctx.stroke();
        ctx.strokeStyle = 'rgba(255,252,244,0.6)'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(xt + 7, yt + 6); ctx.quadraticCurveTo(xt + 7 + k * 30 + w, (yt + yb) / 2, xt + 7 + k * 46, yb - 6); ctx.stroke(); }
    ctx.strokeStyle = 'rgba(46,90,138,0.7)'; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(bx - lerp(80, 112, e) - w, by + lerp(-50, 64, e)); ctx.quadraticCurveTo(bx, by + lerp(-30, 80, e), bx + lerp(80, 116, e) + w, by + lerp(-40, 64, e)); ctx.stroke();
    ctx.restore();
};
GF.CIT5F = C5.citizen(361, { female: false }); GF.CIT5M = C5.citizen(366, { female: true });
GF.father5 = function (t) {
    // V5: the whisk in armR (his shoulder on the right: the raised swing clears his face); the free hand (armL) out to his
    // left at chest height, never across his chin
    const base = { fd: 1, yaw: 0.28, legL: { f: [-50, 0] }, legR: { f: [50, 0] } };
    const P = (o) => Object.assign({}, base, o);
    const ready = P({ lean: 0.08, armR: { w: [270, -720], hand: 'grip', bend: -1, front: true }, armL: { w: [-200, -600], hand: 'open', bend: 1, front: true, ha: 0.3 },
        head: { ex: { yaw: 0.3, pitch: 0.35, browDown: 0.8, frown: 0.6, lookX: 0.5, lookY: 0.8 } } });
    const up = P({ lean: -0.04, armR: { w: [260, -900], hand: 'grip', bend: -1, front: true }, armL: { w: [-210, -620], hand: 'open', bend: 1, front: true, ha: 0.3 },
        head: { ex: { yaw: 0.3, pitch: 0.3, browDown: 1, press: 0.8, lookX: 0.6, lookY: 0.8 } } });
    const swat = P({ lean: 0.26, bend: 0.12, hipY: -420, armR: { w: [360, -560], hand: 'grip', bend: -1, front: true }, armL: { w: [-80, -500], hand: 'open', bend: 1, front: true },
        head: { ex: { yaw: 0.35, pitch: 0.4, browDown: 1, jaw: 0.3, squint: 0.6, lookX: 0.7, lookY: 0.9 } } });
    const look = P({ lean: 0.04, armR: { w: [280, -660], hand: 'grip', bend: -1, front: true }, armL: { w: [-120, -580], hand: 'open', bend: 1, front: true, ha: 0.4 },
        head: { ex: { yaw: 0.25, pitch: -0.25, browUp: 0.7, browIn: 0.8, jaw: 0.2, lookX: 0.4, lookY: -0.7 } } });
    const back = P({ lean: -0.1, twist: -0.2, armR: { w: [220, -960], hand: 'grip', bend: -1, front: true }, armL: { w: [-150, -600], hand: 'open', bend: 1, front: true, ha: 0.2 },
        head: { ex: { yaw: 0.35, pitch: -0.1, browDown: 1, press: 0.9, squint: 0.5, lookX: 0.8, lookY: -0.3 } } });
    const swing = P({ lean: 0.18, twist: 0.15, armR: { w: [400, -860], hand: 'grip', bend: -1, front: true }, armL: { w: [-130, -540], hand: 'fist', bend: 1, front: true },
        head: { ex: { yaw: 0.4, pitch: -0.08, browDown: 1, squint: 0.8, jaw: 0.55, frown: 0.7, lookX: 0.9, lookY: -0.3 } } });
    return HU.seq([[23.2, ready], [23.56, up], [23.70, swat], [23.9, swat], [24.1, look], [24.42, back], [24.61, swing], [25.2, swing]], t);
};
// the whisk: handle angle (from vertical) follows the swing; the horsehair trails behind it
GF.WH = [[23.2, -0.5], [23.56, -0.9], [23.70, 1.6], [23.9, 1.4], [24.1, 0.5], [24.42, -2.1], [24.61, 1.2], [25.2, 1.35]];
GF.whiskA = t => { const K = GF.WH; if (t <= K[0][0]) return K[0][1]; for (let i = 1; i < K.length; i++) if (t <= K[i][0]) return lerp(K[i - 1][1], K[i][1], smooth((t - K[i - 1][0]) / (K[i][0] - K[i - 1][0]))); return K[K.length - 1][1]; };
GF.whisk = function (c, g, t, L) {
    const a = GF.whiskA(t), da = (GF.whiskA(t) - GF.whiskA(t - 0.05)) / 0.05, lag = clamp(-da * 0.12, -1.3, 1.3);
    const dir = [Math.sin(a), -Math.cos(a)], tip = [g[0] + dir[0] * 130, g[1] + dir[1] * 130], base = [g[0] - dir[0] * 34, g[1] - dir[1] * 34];
    c.save(); c.lineCap = 'round';
    c.strokeStyle = '#3a2214'; c.lineWidth = 15; c.beginPath(); c.moveTo(base[0], base[1]); c.lineTo(tip[0], tip[1]); c.stroke();
    c.strokeStyle = '#c8902a'; c.lineWidth = 6; c.beginPath(); c.moveTo(tip[0] - dir[0] * 16, tip[1] - dir[1] * 16); c.lineTo(tip[0], tip[1]); c.stroke();
    const fan = 0.12 + Math.min(0.4, Math.abs(da) * 0.03);
    for (let i = 0; i < 18; i++) { const u = i / 17 - 0.5, h = hash(i * 3.3), aa = a + u * fan * 2 + lag * (0.6 + 0.4 * h), Ls = 210 * (0.85 + 0.3 * h);
        const mid = [tip[0] + Math.sin(a + u * fan + lag * 0.4) * Ls * 0.5, tip[1] - Math.cos(a + u * fan + lag * 0.4) * Ls * 0.5], end = [tip[0] + Math.sin(aa) * Ls, tip[1] - Math.cos(aa) * Ls];
        c.strokeStyle = i % 3 ? 'rgba(236,226,206,0.9)' : 'rgba(200,186,160,0.9)'; c.lineWidth = 3.2; c.beginPath(); c.moveTo(tip[0], tip[1]); c.quadraticCurveTo(mid[0], mid[1], end[0], end[1]); c.stroke(); }
    c.restore();
};
GF.mother5 = function (t) {
    const fanS = Math.sin(t * TAU * 3);
    const base = { fd: -1, yaw: -0.3, legL: { f: [-60, 0] }, legR: { f: [50, 0] } };
    const P = (o) => Object.assign({}, base, o);
    const fan = P({ lean: 0.34, bend: 0.22, hipY: -420, armR: { w: [-220 + 60 * fanS, -560 + 20 * Math.abs(fanS)], hand: 'open', bend: -1, front: true, ha: 0.4 * fanS }, armL: { w: [-30, -560], hand: 'grip', bend: 1, front: true },
        head: { ex: { yaw: -0.3, pitch: 0.4, browIn: 0.9, browUp: 0.6, jaw: 0.15, lookX: -0.6, lookY: 0.9 } } });
    const lift = P({ lean: 0.12, bend: 0.1, armR: { w: [-160, -860], hand: 'grip', bend: -1, front: true }, armL: { w: [-60, -880], hand: 'grip', bend: 1, front: true },
        head: { ex: { yaw: -0.35, pitch: 0.3, browIn: 1, press: 0.7, lookX: -0.7, lookY: 0.8 } } });
    const throwP = P({ lean: 0.42, bend: 0.25, hipY: -414, armR: { w: [-320, -520], hand: 'open', bend: -1, front: true }, armL: { w: [-220, -520], hand: 'open', bend: 1, front: true },
        head: { ex: { yaw: -0.35, pitch: 0.45, browIn: 1, jaw: 0.2, lookX: -0.7, lookY: 0.9 } } });
    const shield = P({ lean: 0.5, bend: 0.34, hipY: -400, shrug: 0.6, armR: { w: [-300, -384], hand: 'open', bend: -1, front: true, ha: 0.45 }, armL: { w: [-168, -392], hand: 'open', bend: 1, front: true, ha: 0.45 },
        head: { ex: { yaw: -0.25, pitch: 0.3, browIn: 1, browUp: 0.6, frown: 0.8, jaw: 0.08, press: 0.5, wide: 0.3, lookX: -0.8, lookY: 0.6 } } });
    return HU.seq([[23.2, fan], [23.9, fan], [24.08, lift], [24.2, throwP], [24.36, throwP], [24.56, shield], [25.2, shield]], t);
};
GF.servant5 = function (t) {
    const s1 = Math.sin(t * TAU * 2.6);
    return { fd: 1, yaw: 0.2, lean: 0.02, legL: { f: [-40, 0] }, legR: { f: [44, 0] }, armR: { w: [150 + 90 * s1, -900 + 40 * Math.abs(s1)], hand: 'open', bend: -1, front: true, ha: 0.5 * s1 }, armL: { w: K => P4.add(K.face.mouth, [-10, 20]), hand: 'cover', bend: 1, front: true },
        head: { ex: { yaw: 0.2, pitch: -0.1, squint: 1, browIn: 0.8, lookX: 0.4, lookY: -0.4 } } };
};
// flies on the food: they walk, lift off when the whisk comes (group A on 23.731, group B on the stop 24.627)
GF.FOOD = (() => { const a = []; const spots = [[200, 1060, 30, 0], [268, 1080, 26, 0], [360, 1100, 40, 0], [400, 1128, 36, 1], [520, 1100, 60, 1], [575, 1112, 50, 1], [690, 1080, 40, 1], [700, 1136, 36, 1], [460, 1090, 20, 1]];
    for (let i = 0; i < 34; i++) { const s = spots[i % spots.length]; a.push({ x: s[0] + (hash(i * 3.1) - 0.5) * s[2] * 2, y: s[1] + (hash(i * 5.3) - 0.5) * 18, g: (s[0] < 440 && hash(i) < 0.8) ? 0 : 1, ang: hash(i * 7.7) * TAU }); }
    return a; })();
GF.foodFlies = function (ctx, t) {
    for (let i = 0; i < GF.FOOD.length; i++) {
        const f = GF.FOOD[i], t0 = (f.g ? 24.5 : 23.69) + hash(i * 1.9) * 0.1, u = t - t0;
        if (u < 0) { const [wx, wy] = GF.brown(i, t * 0.4, 31, 7); const step = Math.floor(t * 6 + i) % 3 === 0;
            GF.flyAt(ctx, f.x + wx, f.y + wy * 0.4, 0.34, t, i, { view: 'top', ang: f.ang + Math.sin(t * 2 + i) * 0.6, rim: false }); continue; }
        // lift-off: up and away from the whisk, then darting
        const dx = (f.x - (f.g ? 300 : 500)) * 0.004 + (hash(i * 4.4) - 0.5) * 1.2, up = 1 - Math.exp(-u * 4);
        const q = GF.dart(i, t, 51 + f.g, [f.x + dx * 260 * up, f.y - 380 * up], [120 * up, 90 * up], { d: 0.18 });
        const vx = dx * 260 * 4 * Math.exp(-u * 4), vy = -380 * 4 * Math.exp(-u * 4);
        GF.flyAt(ctx, q.x, q.y, 0.36 + 0.1 * up, t, i, { view: 'side', dir: vx >= 0 ? 1 : -1, vel: [vx + q.vel[0], vy + q.vel[1]], rim: q.x < 700, ang: clamp(vy / 3000, -0.6, 0.6) * (vx >= 0 ? 1 : -1) });
    }
};
GF.shotFL2 = function (ctx, t, lt) {
    const LT = GF.L5, z = 1 + 0.035 * smooth(GF.k(t, 23.28, 24.63)), j = GF.hit(t, 23.731, 0.06) * 3;
    ctx.save(); ctx.translate(480, 900 + j); ctx.scale(z, z); ctx.translate(-480, -900);
    ctx.drawImage(GF.f2BG(), 0, 0);
    // the servant swatting in the bright doorway
    GF.human(ctx, 150, 1090, 0.4, C5.citizen(355, { female: false }), GF.servant5, LT, t, { live: { seed: 9.1 } }, 1);
    // air flies behind the people (in the door's light they glint)
    for (let i = 0; i < 30; i++) { const q = GF.dart(i, t, 61, [520, 700], [440, 260], { d: 0.24 }); GF.flyAt(ctx, q.x, q.y, 0.22 + hash(i) * 0.1, t, i, { view: 'side', dir: q.dir, vel: q.vel, rim: q.x < 600, a: 0.85 }); }
    // the father with his whisk, the mother at the basket
    // V5: the father stands BEHIND the table (his feet on the floor behind its back legs, seen under the apron, with
    // their contact shadow); the table top and apron hide his shins. Full resolution (he is 40 % of the frame).
    GF.feet(ctx, 262, 1306, 0.95, 0.5);
    GF.human(ctx, 262, 1306, 0.95, GF.CIT5F, GF.father5, LT, t, { live: { seed: 3.7 }, props: (c, K, arms, st) => { if (st === 'front') GF.whisk(c, C5.grip(arms.R, K.D.hand), t); } }, 1);
    GF.basket5(ctx, t, LT.Lw);
    GF.feet(ctx, 990, 1172, 0.78, 0.45);
    GF.human(ctx, 990, 1172, 0.78, GF.CIT5M, GF.mother5, LT, t, { live: { seed: 1.9 } }, 0.88);
    ctx.drawImage(GF.f2Table(), 0, 0);
    GF.foodFlies(ctx, t);
    // flies around the heads, and near the lens
    for (let i = 0; i < 26; i++) { const an = i < 13 ? [300, 360] : [930, 420], q = GF.dart(i, t, 81, an, [160, 120], { d: 0.2 }); GF.flyAt(ctx, q.x, q.y, 0.42 + hash(i * 2) * 0.16, t, i, { view: 'side', dir: q.dir, vel: q.vel, rim: true }); }
    ctx.restore();
    for (let i = 0; i < 6; i++) { const q = GF.dart(i, t, 91, [540, 1100], [600, 700], { d: 0.3 });   // V5: dark defocused bodies and sharp flies, not grey puffs
        if (i % 2) GF.blurFly(ctx, q.x, q.y, 26 + hash(i) * 24, q.vel); else GF.sharpFly(ctx, q.x, q.y, 1.2 + hash(i) * 0.5, q.dir, clamp(q.vel[1] / 3000, -0.4, 0.4), q.vel, t, i); }
    // the door's light across the room
    P4.shaft(ctx, [290, 380], [290, 1100], [1080, 900], [1080, 1700], '#ffdcaa', 0.12, 53, t);
};

F5.shot(GF.T.a, GF.T.g2, GF.shotG1, { grade: 'rgba(110,70,40,0.16)', vig: 0.55, grain: 0.06 });
F5.shot(GF.T.g2, GF.T.g3, GF.shotG2, { grade: 'rgba(110,70,40,0.18)', vig: 0.7, grain: 0.06 });
F5.shot(GF.T.g3, GF.T.f1, GF.shotG3, { grade: 'rgba(100,64,40,0.16)', vig: 0.6, grain: 0.06 });
F5.shot(GF.T.f1, GF.T.f2, GF.shotFL1, { grade: 'rgba(90,80,60,0.12)', vig: 0.5, grain: 0.06 });
F5.shot(GF.T.f2, GF.T.b, GF.shotFL2, { grade: 'rgba(100,66,44,0.16)', vig: 0.62, grain: 0.06 });
