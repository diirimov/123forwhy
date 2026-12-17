// ============================================================================
// WHAT ADHD FEELS LIKE · "ENTER HIS MIND" 12.000 - 15.000
//   Part 1 (12.00 -> ~12.8): the push from the desk shot continues into his right eye. The planet reflected in the pupil
//           is a window: the pupil's black opens onto the world behind it and grows until it is the whole frame.
//   Part 2: an enormous inner space. Six illustrated island-worlds drift round him at different depths, each one moved
//           by a different voice of the music:
//             classroom (bass) · childhood backyard (bell_Y) · solar system (chip_Z) · a conversation that never
//             happened (pluck_X) · a world made of music (pluck_X + kicks) · the forgotten morning routine (beats/whistle)
//           He follows one, another catches him (13.9), then another (14.3), and the preview ends mid-turn (15.0).
// ============================================================================
'use strict';
const MW = { t0: 12.0, cx: 540, cy: 960, theo: { x: 540, y: 1452, s: 1.14 }, c: 3.41, r0: 2.46 };
const mwIn = k => BM.t[k].filter(e => e > 11.9 && e < 15.4);
const MW_E = { bass: mwIn('bass'), bell: mwIn('bell_Y'), chip: mwIn('chip_Z'), pluck: mwIn('pluck_X'), whistle: mwIn('whistle_W'), kick: BM.kicks.filter(e => e > 11.9 && e < 15.4), beat: BM.beats.filter(e => e > 11.9 && e < 15.4) };
const mwP = (k, t, d = 0.14) => pulseAt(MW_E[k], t, d);
const mwCount = (k, t) => { let n = 0; for (const e of MW_E[k]) if (e <= t) n++; return n; };
// islands: [key, home x, home y, scale, depth (0 far .. 1 near), enter time, halo colour, blur px]
const MW_ISL = [
    ['class', 214, 520, 0.70, 0.15, 12.794, '#ffb45a', 1.2], ['child', 862, 452, 0.66, 0.1, 13.235, '#ffcf7a', 1.4],
    ['solar', 540, 236, 0.82, 0.45, 12.0, '#8a4dff', 0], ['talk', 872, 900, 0.84, 0.6, 13.235, '#3fe0ff', 0],
    ['music', 206, 936, 0.88, 0.65, 12.794, '#ff8a3c', 0], ['morning', 1000, 1590, 0.8, 1.0, 13.676, '#7ff0ff', 1.8]];
const mwIdx = k => MW_ISL.findIndex(i => i[0] === k);

// ---------------------------------------------------------------- the void (static painted nebula) and far silhouettes
let _mwSky = null;
function mwSky() {
    if (_mwSky) return _mwSky; const w = 1400, h = 2300, c = mkCanvas(w, h), g = c.getContext('2d'), r = rngFrom(9113);
    g.fillStyle = lgr(g, 0, 0, w * 0.4, h, [[0, '#0a0c30'], [0.45, '#141a4a'], [0.8, '#1e1250'], [1, '#0c0828']]); g.fillRect(0, 0, w, h);
    g.globalCompositeOperation = 'lighter';
    const cloud = (cx, cy, n, sx, sy, rad, cols, a) => { for (let i = 0; i < n; i++) { const an = r() * TAU, d = Math.pow(r(), 0.6), x = cx + Math.cos(an) * d * sx, y = cy + Math.sin(an) * d * sy, rr = rad * (0.4 + r()), cc = cols[i % cols.length];
        g.fillStyle = rgr(g, x, y, 0, rr, [[0, col(cc, a * (0.4 + r() * 0.6))], [1, col(cc, 0)]]); g.fillRect(x - rr, y - rr, rr * 2, rr * 2); } };
    cloud(380, 620, 60, 420, 330, 260, ['#8a4dff', '#5a36d8', '#3fe0ff'], 0.1); cloud(1060, 980, 54, 360, 420, 250, ['#ff8a3c', '#ff5a8a', '#8a4dff'], 0.085);
    cloud(700, 300, 40, 520, 200, 200, ['#3fe0ff', '#2a6cff', '#8a4dff'], 0.08); cloud(300, 1500, 46, 380, 360, 240, ['#3fe0ff', '#5a36d8'], 0.075); cloud(980, 1880, 40, 400, 300, 240, ['#8a4dff', '#ff8a3c'], 0.07);
    // a bright seam across the middle (like a galaxy's arm)
    for (let i = 0; i < 90; i++) { const u = i / 90, x = u * w, y = 1280 - u * 560 + Math.sin(u * 9) * 60 + (r() - 0.5) * 80, rr = 40 + r() * 90; g.fillStyle = rgr(g, x, y, 0, rr, [[0, col(['#ffd7a0', '#b48cff', '#7ff0ff'][i % 3], 0.07)], [1, 'rgba(0,0,0,0)']]); g.fillRect(x - rr, y - rr, rr * 2, rr * 2); }
    g.globalCompositeOperation = 'source-over';
    for (let i = 0; i < 26; i++) { const x = r() * w, y = r() * h, rr = 90 + r() * 180; g.fillStyle = rgr(g, x, y, 0, rr, [[0, 'rgba(6,6,30,0.26)'], [1, 'rgba(6,6,30,0)']]); g.fillRect(x - rr, y - rr, rr * 2, rr * 2); }
    for (let i = 0; i < 1500; i++) { const x = r() * w, y = r() * h, s = r(); g.fillStyle = `rgba(${215 + r() * 40 | 0},${215 + r() * 40 | 0},255,${0.2 + s * 0.7})`; g.beginPath(); g.arc(x, y, 0.5 + s * s * 2.2, 0, TAU); g.fill(); }
    g.globalCompositeOperation = 'lighter';
    for (let i = 0; i < 30; i++) { const x = r() * w, y = r() * h, rr = 10 + r() * 26, cc = ['#ffffff', '#bfe6ff', '#ffd9a0', '#d8b8ff'][i % 4]; g.fillStyle = rgr(g, x, y, 0, rr, [[0, col(cc, 0.9)], [0.2, col(cc, 0.28)], [1, col(cc, 0)]]); g.fillRect(x - rr, y - rr, rr * 2, rr * 2);
        g.strokeStyle = col(cc, 0.45); g.lineWidth = 1.5; g.beginPath(); g.moveTo(x - rr * 1.6, y); g.lineTo(x + rr * 1.6, y); g.moveTo(x, y - rr * 1.6); g.lineTo(x, y + rr * 1.6); g.stroke(); }
    return (_mwSky = c);
}
// ---------------------------------------------------------------- shared island pieces
function mwRock(g, rw, depth, top, seed, o = {}) {
    const r = rngFrom(seed), ry = rw * 0.26, c1 = o.c1 || '#4a3a78', c2 = o.c2 || '#1c1440';
    // underside: faceted rock tapering to hanging points
    const pts = [[-rw, 0]]; const n = 7; for (let i = 1; i < n; i++) { const u = i / n, x = lerp(-rw, rw, u) + (r() - 0.5) * rw * 0.12, d = depth * (0.45 + 0.55 * Math.sin(u * Math.PI)) * (0.7 + r() * 0.5) * (i % 2 ? 1 : 0.62); pts.push([x, d]); } pts.push([rw, 0]);
    g.beginPath(); g.moveTo(-rw, 0); for (const p of pts.slice(1)) g.lineTo(p[0], p[1]); g.closePath(); g.fillStyle = lgr(g, -rw, 0, rw, depth, [[0, c1], [1, c2]]); g.fill(); g.strokeStyle = CS_INK; g.lineWidth = 5; g.lineJoin = 'round'; g.stroke();
    g.save(); g.clip();
    for (let i = 1; i < pts.length - 1; i++) { g.fillStyle = i % 2 ? 'rgba(255,255,255,0.07)' : 'rgba(0,0,20,0.22)'; g.beginPath(); g.moveTo(pts[i][0], pts[i][1]); g.lineTo(pts[i + 1][0], pts[i + 1][1]); g.lineTo((pts[i][0] + pts[i + 1][0]) / 2 + 10, -10); g.fill();
        g.strokeStyle = 'rgba(10,6,30,0.5)'; g.lineWidth = 2.5; g.beginPath(); g.moveTo(pts[i][0], pts[i][1]); g.lineTo(pts[i][0] * 0.8, 0); g.stroke(); }
    g.fillStyle = lgr(g, 0, 0, 0, depth * 0.5, [[0, 'rgba(0,0,20,0.5)'], [1, 'rgba(0,0,20,0)']]); g.fillRect(-rw, 0, rw * 2, depth * 0.5);
    g.restore();
    // glowing crystals under it
    for (let i = 0; i < 5; i++) { const x = (r() - 0.5) * rw * 1.4, y = depth * (0.3 + r() * 0.3), L = 26 + r() * 40, cc = ['#3fe0ff', '#b48cff', '#ff8a3c'][i % 3]; g.save(); g.translate(x, y); g.rotate((r() - 0.5) * 0.5);
        g.fillStyle = cc; g.strokeStyle = CS_INK; g.lineWidth = 3; g.beginPath(); g.moveTo(-9, 0); g.lineTo(9, 0); g.lineTo(3, L); g.lineTo(-3, L); g.closePath(); g.fill(); g.stroke(); g.fillStyle = 'rgba(255,255,255,0.5)'; g.beginPath(); g.moveTo(-9, 0); g.lineTo(-2, 0); g.lineTo(-3, L); g.fill();
        g.globalCompositeOperation = 'lighter'; g.fillStyle = rgr(g, 0, L * 0.5, 0, 60, [[0, col(cc, 0.4)], [1, col(cc, 0)]]); g.fillRect(-60, -30, 120, 120); g.restore(); }
    // roots / drips of earth
    g.strokeStyle = 'rgba(20,14,50,0.8)'; g.lineWidth = 4; g.lineCap = 'round'; for (let i = 0; i < 4; i++) { const x = (r() - 0.5) * rw * 1.5; g.beginPath(); g.moveTo(x, 8); g.quadraticCurveTo(x + (r() - 0.5) * 30, 40, x + (r() - 0.5) * 20, 60 + r() * 50); g.stroke(); }
    // the top surface
    g.beginPath(); g.ellipse(0, 0, rw, ry, 0, 0, TAU); g.fillStyle = top; g.fill(); g.strokeStyle = CS_INK; g.lineWidth = 5; g.stroke();
    return ry;
}
function mwNoteGlyph(ctx, x, y, s, rot, c, two) {   // a drawn eighth note (or a beamed pair)
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s); ctx.fillStyle = c; ctx.strokeStyle = c; ctx.lineCap = 'round';
    const head = hx => { ctx.save(); ctx.translate(hx, 0); ctx.rotate(-0.4); ctx.beginPath(); ctx.ellipse(0, 0, 11, 8, 0, 0, TAU); ctx.fill(); ctx.restore(); ctx.lineWidth = 3.4; ctx.beginPath(); ctx.moveTo(hx + 9.5, -2); ctx.lineTo(hx + 9.5, -46); ctx.stroke(); };
    head(0); if (two) { head(30); ctx.beginPath(); ctx.moveTo(8, -48); ctx.lineTo(41, -54); ctx.lineTo(41, -44); ctx.lineTo(8, -38); ctx.closePath(); ctx.fill(); }
    else { ctx.lineWidth = 3.4; ctx.beginPath(); ctx.moveTo(9.5, -46); ctx.bezierCurveTo(26, -38, 28, -26, 20, -14); ctx.stroke(); }
    ctx.restore();
}
function mwKid(g, x, y, s, o = {}) {   // a small standing figure, painted (not a pictogram): hair, face plane, clothes, limbs
    g.save(); g.translate(x, y); g.scale(s * (o.flip ? -1 : 1), s); g.lineJoin = 'round'; g.lineCap = 'round'; const sk = o.skin || '#f0c8a8', sh = o.shirt || '#4d918c', hr = o.hair || '#3e2618', pa = o.pants || '#2a3458';
    g.strokeStyle = CS_INK; g.lineWidth = 4;
    g.fillStyle = pa; g.beginPath(); g.moveTo(-13, -44); g.lineTo(-15, 0); g.lineTo(-3, 0); g.lineTo(0, -30); g.lineTo(3, 0); g.lineTo(15, 0); g.lineTo(13, -44); g.closePath(); g.fill(); g.stroke();
    g.fillStyle = '#f4f0e6'; g.beginPath(); g.ellipse(-10, 1, 9, 4, 0, 0, TAU); g.fill(); g.stroke(); g.beginPath(); g.ellipse(10, 1, 9, 4, 0, 0, TAU); g.fill(); g.stroke();
    const ar = o.arm ?? 0.3; g.strokeStyle = CS_INK; g.lineWidth = 12; g.beginPath(); g.moveTo(12, -78); g.lineTo(12 + Math.cos(ar - 0.4) * 30, -78 - Math.sin(ar - 0.4) * 30 + 22); g.stroke(); g.strokeStyle = sh; g.lineWidth = 7; g.stroke();
    g.strokeStyle = CS_INK; g.lineWidth = 4; g.fillStyle = sh; g.beginPath(); g.roundRect(-17, -86, 34, 46, 9); g.fill(); g.stroke();
    g.strokeStyle = CS_INK; g.lineWidth = 12; g.beginPath(); g.moveTo(-12, -78); g.quadraticCurveTo(-30, -70 - ar * 30, -20 - ar * 26, -92 - ar * 44); g.stroke(); g.strokeStyle = sh; g.lineWidth = 7; g.stroke();
    g.fillStyle = sk; g.strokeStyle = CS_INK; g.lineWidth = 3; g.beginPath(); g.arc(-20 - ar * 26, -92 - ar * 44, 6, 0, TAU); g.fill(); g.stroke();
    g.lineWidth = 4; g.beginPath(); g.arc(0, -104, 19, 0, TAU); g.fill(); g.stroke();
    g.fillStyle = hr; g.beginPath(); g.moveTo(-21, -104); g.bezierCurveTo(-26, -130, 26, -132, 21, -104); g.bezierCurveTo(14, -116, 2, -112, -4, -118); g.bezierCurveTo(-8, -110, -16, -112, -21, -104); g.closePath(); g.fill(); g.stroke();
    if (o.tufts) { for (const [a, L] of [[-2.2, 14], [-1.7, 18], [-1.2, 15], [-0.8, 12]]) { g.beginPath(); g.moveTo(Math.cos(a) * 16 - 5, -106 + Math.sin(a) * 16); g.lineTo(Math.cos(a) * (18 + L), -106 + Math.sin(a) * (18 + L)); g.lineTo(Math.cos(a) * 16 + 6, -106 + Math.sin(a) * 16); g.fill(); g.stroke(); } }
    if (o.tail) { g.beginPath(); g.moveTo(-16, -112); g.bezierCurveTo(-40, -112, -38, -84, -30, -72); g.bezierCurveTo(-28, -90, -22, -98, -16, -100); g.fill(); g.stroke(); }
    g.fillStyle = CS_INK; g.beginPath(); g.arc(8, -103, 2.2, 0, TAU); g.fill(); g.strokeStyle = CS_INK; g.lineWidth = 2; g.beginPath(); g.arc(9, -96, 4, 0.2, 2.2); g.stroke();
    g.restore();
}
// ---------------------------------------------------------------- the six islands: static art (cached) + live layer
const MW_ART = {
    class(g) {
        mwRock(g, 250, 210, '#b8845a', 11, { c1: '#5a4a88', c2: '#201848' });
        g.save(); g.beginPath(); g.ellipse(0, 0, 246, 62, 0, 0, TAU); g.clip(); g.strokeStyle = 'rgba(70,40,20,0.4)'; g.lineWidth = 3; for (let i = -6; i <= 6; i++) { g.beginPath(); g.moveTo(i * 26, -70); g.lineTo(i * 46, 70); g.stroke(); } g.fillStyle = 'rgba(255,220,160,0.25)'; g.beginPath(); g.ellipse(-60, -10, 150, 30, 0, 0, TAU); g.fill(); g.restore();
        // back wall with the chalkboard, a clock, a window
        g.fillStyle = lgr(g, 0, -300, 0, -30, [[0, '#e8d8b8'], [1, '#c8b090']]); g.strokeStyle = CS_INK; g.lineWidth = 5; g.beginPath(); g.moveTo(-216, -30); g.lineTo(-216, -290); g.lineTo(216, -290); g.lineTo(216, -30); g.closePath(); g.fill(); g.stroke();
        g.fillStyle = '#6a4a30'; g.fillRect(-176, -262, 268, 156); g.fillStyle = lgr(g, -170, -256, 90, -110, [[0, '#3a6a56'], [1, '#234a3c']]); g.fillRect(-168, -254, 252, 140); g.strokeRect(-176, -262, 268, 156);
        g.strokeStyle = 'rgba(255,255,255,0.85)'; g.fillStyle = 'rgba(255,255,255,0.9)'; g.lineWidth = 2.6; g.font = 'italic 600 26px Georgia, serif'; g.textAlign = 'left'; g.textBaseline = 'alphabetic';
        g.fillText('x\u00b2 \u2212 9 =', -152, -212); g.fillText('2(y \u2212 4) = 10', -152, -176); g.font = 'italic 600 20px Georgia, serif'; g.fillText('y =', -152, -142);
        g.beginPath(); g.moveTo(10, -138); g.lineTo(64, -138); g.lineTo(64, -200); g.closePath(); g.stroke(); g.fillStyle = 'rgba(255,255,255,0.3)'; g.fillRect(-168, -124, 252, 6);
        g.fillStyle = '#f4f0e6'; g.strokeStyle = CS_INK; g.lineWidth = 4; g.beginPath(); g.arc(156, -224, 34, 0, TAU); g.fill(); g.stroke(); for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; g.fillStyle = CS_INK; g.fillRect(156 + Math.cos(a) * 27 - 1.5, -224 + Math.sin(a) * 27 - 1.5, 3, 3); }
        g.fillStyle = '#ffcf7a'; g.fillRect(124, -164, 70, 80); g.strokeRect(124, -164, 70, 80); g.beginPath(); g.moveTo(159, -164); g.lineTo(159, -84); g.moveTo(124, -124); g.lineTo(194, -124); g.stroke();
        // three desks with chairs, each with an unfinished stack
        for (const [dx, dy, sc] of [[-140, -6, 0.92], [8, 16, 1.06], [150, -4, 0.92]]) { g.save(); g.translate(dx, dy); g.scale(sc, sc); g.strokeStyle = CS_INK; g.lineWidth = 4;
            g.fillStyle = '#3a6a8a'; g.beginPath(); g.roundRect(-30, -96, 60, 44, 8); g.fill(); g.stroke(); g.fillStyle = '#5a6278'; g.fillRect(-26, -54, 6, 50); g.fillRect(20, -54, 6, 50);
            g.fillStyle = '#5a6278'; g.fillRect(-50, -44, 8, 48); g.fillRect(42, -44, 8, 48); g.strokeRect(-50, -44, 8, 48); g.strokeRect(42, -44, 8, 48);
            g.fillStyle = lgr(g, -60, -58, 60, -40, [[0, '#e8b880'], [1, '#b8845a']]); g.beginPath(); g.moveTo(-52, -62); g.lineTo(52, -62); g.lineTo(62, -40); g.lineTo(-62, -40); g.closePath(); g.fill(); g.stroke();
            for (let i = 0; i < 4; i++) { g.fillStyle = i === 3 ? '#ffffff' : '#e8e4da'; g.save(); g.translate(-8 + i * 2, -52 - i * 3); g.rotate((i - 1.5) * 0.08); g.fillRect(-22, -6, 44, 12); g.strokeStyle = 'rgba(30,30,60,0.5)'; g.lineWidth = 1.5; g.strokeRect(-22, -6, 44, 12); g.restore(); }
            g.fillStyle = '#ffd24a'; g.save(); g.translate(34, -52); g.rotate(0.5); g.fillRect(-14, -2, 28, 4); g.restore(); g.restore(); }
    },
    child(g) {
        mwRock(g, 250, 200, '#6cc070', 23, { c1: '#6a5a4a', c2: '#2a2040' });
        g.save(); g.beginPath(); g.ellipse(0, 0, 246, 62, 0, 0, TAU); g.clip(); g.fillStyle = 'rgba(255,230,140,0.35)'; g.beginPath(); g.ellipse(70, -20, 170, 34, 0, 0, TAU); g.fill();
        const r = rngFrom(5); g.strokeStyle = 'rgba(30,90,50,0.6)'; g.lineWidth = 2.5; for (let i = 0; i < 70; i++) { const x = (r() - 0.5) * 460, y = (r() - 0.5) * 110; g.beginPath(); g.moveTo(x, y); g.lineTo(x + 3, y - 9); g.stroke(); } g.restore();
        // the low sun of a remembered evening
        g.save(); g.globalCompositeOperation = 'lighter'; g.fillStyle = rgr(g, 120, -150, 10, 240, [[0, 'rgba(255,200,110,0.6)'], [1, 'rgba(255,200,110,0)']]); g.fillRect(-140, -400, 500, 460); g.restore();
        // house
        g.save(); g.translate(140, -22); g.strokeStyle = CS_INK; g.lineWidth = 4; g.fillStyle = lgr(g, -50, 0, 50, 0, [[0, '#f4e2c0'], [1, '#c8a880']]); g.fillRect(-52, -78, 104, 80); g.strokeRect(-52, -78, 104, 80);
        g.fillStyle = '#d8573c'; g.beginPath(); g.moveTo(-66, -76); g.lineTo(0, -132); g.lineTo(66, -76); g.closePath(); g.fill(); g.stroke(); g.fillStyle = '#8a4a30'; g.fillRect(-10, -40, 24, 42); g.strokeRect(-10, -40, 24, 42);
        g.fillStyle = '#ffe08a'; g.fillRect(-40, -62, 22, 22); g.strokeRect(-40, -62, 22, 22); g.fillRect(22, -62, 22, 22); g.strokeRect(22, -62, 22, 22); g.fillStyle = '#8a5a4a'; g.fillRect(26, -128, 16, 34); g.strokeRect(26, -128, 16, 34); g.restore();
        // picket fence
        g.fillStyle = '#f4f0e6'; g.strokeStyle = CS_INK; g.lineWidth = 2.5; for (let i = 0; i < 9; i++) { const x = -236 + i * 20, y = -8 + Math.abs(i - 4) * -1.2; g.beginPath(); g.moveTo(x, y); g.lineTo(x, y - 30); g.lineTo(x + 6, y - 38); g.lineTo(x + 12, y - 30); g.lineTo(x + 12, y); g.closePath(); g.fill(); g.stroke(); }
        // the tree (canopy in clumps), the branch the swing hangs from
        g.strokeStyle = CS_INK; g.lineWidth = 5; g.fillStyle = lgr(g, -90, 0, -40, 0, [[0, '#7a5236'], [1, '#4a2e20']]); g.beginPath(); g.moveTo(-88, 6); g.bezierCurveTo(-78, -60, -84, -120, -96, -180); g.lineTo(-52, -186); g.bezierCurveTo(-50, -150, -20, -150, 34, -160); g.lineTo(36, -144); g.bezierCurveTo(-10, -128, -44, -110, -42, 6); g.closePath(); g.fill(); g.stroke();
        for (const [x, y, rr, c] of [[-130, -214, 62, '#3f9a5a'], [-40, -250, 74, '#4fb06a'], [-96, -280, 60, '#5cc07a'], [20, -210, 52, '#3f9a5a'], [-150, -160, 40, '#358a50']]) { g.fillStyle = c; g.beginPath(); g.arc(x, y, rr, 0, TAU); g.fill(); g.stroke(); g.fillStyle = 'rgba(255,240,150,0.3)'; g.beginPath(); g.arc(x + rr * 0.3, y - rr * 0.3, rr * 0.5, 0, TAU); g.fill(); }
        // a ball and a toy wagon left in the grass
        g.fillStyle = '#ff5a5a'; g.strokeStyle = CS_INK; g.lineWidth = 3; g.beginPath(); g.arc(-190, 20, 13, 0, TAU); g.fill(); g.stroke(); g.strokeStyle = '#ffffff'; g.beginPath(); g.arc(-190, 20, 13, -0.5, 1.2); g.stroke();
    },
    solar(g) { },
    talk(g) {
        mwRock(g, 240, 190, '#5a6a8a', 37, { c1: '#3a4a7a', c2: '#141a40' });
        g.save(); g.beginPath(); g.ellipse(0, 0, 236, 60, 0, 0, TAU); g.clip(); g.strokeStyle = 'rgba(20,26,60,0.5)'; g.lineWidth = 2.5; for (let j = -3; j <= 3; j++) for (let i = -8; i <= 8; i++) { g.beginPath(); g.ellipse(i * 30 + (j % 2 ? 15 : 0), j * 17, 14, 7, 0, 0, TAU); g.stroke(); }
        g.fillStyle = 'rgba(255,220,150,0.28)'; g.beginPath(); g.ellipse(-120, 6, 130, 30, 0, 0, TAU); g.fill(); g.restore();
        // street lamp
        g.strokeStyle = CS_INK; g.lineWidth = 13; g.lineCap = 'round'; g.beginPath(); g.moveTo(-170, 4); g.lineTo(-170, -230); g.quadraticCurveTo(-170, -262, -136, -262); g.stroke(); g.strokeStyle = '#2a3458'; g.lineWidth = 7; g.stroke();
        g.fillStyle = '#ffe6a0'; g.strokeStyle = CS_INK; g.lineWidth = 4; g.beginPath(); g.moveTo(-150, -262); g.lineTo(-110, -262); g.lineTo(-118, -226); g.lineTo(-142, -226); g.closePath(); g.fill(); g.stroke();
        g.save(); g.globalCompositeOperation = 'lighter'; g.fillStyle = rgr(g, -130, -236, 4, 150, [[0, 'rgba(255,220,140,0.6)'], [1, 'rgba(255,220,140,0)']]); g.fillRect(-290, -390, 320, 320); g.fillStyle = lgr(g, 0, -226, 0, 0, [[0, 'rgba(255,220,140,0.2)'], [1, 'rgba(255,220,140,0)']]); g.beginPath(); g.moveTo(-142, -226); g.lineTo(-118, -226); g.lineTo(-20, 10); g.lineTo(-240, 10); g.fill(); g.restore();
        // bench
        g.fillStyle = '#8a5a3c'; g.strokeStyle = CS_INK; g.lineWidth = 4; g.fillRect(96, -70, 120, 12); g.strokeRect(96, -70, 120, 12); g.fillRect(96, -50, 120, 12); g.strokeRect(96, -50, 120, 12); g.fillRect(90, -30, 132, 14); g.strokeRect(90, -30, 132, 14); g.fillStyle = '#2a3458'; g.fillRect(100, -18, 8, 26); g.fillRect(204, -18, 8, 26);
    },
    music(g) {
        mwRock(g, 250, 200, '#14121e', 41, { c1: '#5a2a6a', c2: '#1c1038' });
        // equaliser towers at the back: bases only (the live layer grows them)
        g.fillStyle = '#241a48'; g.strokeStyle = CS_INK; g.lineWidth = 4; g.beginPath(); g.ellipse(0, -30, 190, 26, 0, Math.PI, TAU); g.fill();
    },
    morning(g) {
        mwRock(g, 250, 210, '#7cc0c0', 59, { c1: '#4a6a8a', c2: '#182848' });
        g.save(); g.beginPath(); g.ellipse(0, 0, 246, 62, 0, 0, TAU); g.clip(); for (let j = -4; j <= 4; j++) for (let i = -9; i <= 9; i++) { if ((i + j) & 1) { g.fillStyle = 'rgba(255,255,255,0.3)'; g.beginPath(); g.moveTo(i * 30 + j * 6, j * 15); g.lineTo(i * 30 + 30 + j * 6, j * 15); g.lineTo(i * 30 + 36 + j * 6, j * 15 + 15); g.lineTo(i * 30 + 6 + j * 6, j * 15 + 15); g.fill(); } } g.restore();
        // a wall fragment with the round mirror and a shelf
        g.fillStyle = lgr(g, 0, -330, 0, -40, [[0, '#f0e6d2'], [1, '#d2c4a8']]); g.strokeStyle = CS_INK; g.lineWidth = 5; g.beginPath(); g.moveTo(-150, -34); g.lineTo(-150, -300); g.lineTo(-110, -334); g.lineTo(60, -326); g.lineTo(150, -290); g.lineTo(150, -34); g.closePath(); g.fill(); g.stroke();
        g.fillStyle = '#4d918c'; g.fillRect(-150, -120, 300, 86); g.strokeRect(-150, -120, 300, 86); g.strokeStyle = 'rgba(20,60,70,0.5)'; g.lineWidth = 2; for (let i = 1; i < 8; i++) { g.beginPath(); g.moveTo(-150 + i * 37.5, -120); g.lineTo(-150 + i * 37.5, -34); g.stroke(); } g.beginPath(); g.moveTo(-150, -78); g.lineTo(150, -78); g.stroke();
        g.strokeStyle = CS_INK; g.lineWidth = 6; g.fillStyle = '#e8b85a'; g.beginPath(); g.arc(0, -224, 78, 0, TAU); g.fill(); g.stroke(); g.fillStyle = lgr(g, -60, -290, 60, -160, [[0, '#d8f4ff'], [0.5, '#8ac8e0'], [1, '#b8a0ff']]); g.beginPath(); g.arc(0, -224, 66, 0, TAU); g.fill(); g.lineWidth = 3; g.stroke();
        g.strokeStyle = 'rgba(255,255,255,0.7)'; g.lineWidth = 7; g.lineCap = 'round'; g.beginPath(); g.moveTo(-34, -252); g.lineTo(-6, -278); g.moveTo(-20, -222); g.lineTo(18, -258); g.stroke();
        // washbasin on a pedestal, chrome tap
        g.strokeStyle = CS_INK; g.lineWidth = 5; g.fillStyle = lgr(g, -30, 0, 30, 0, [[0, '#ffffff'], [1, '#c2cad8']]); g.beginPath(); g.moveTo(-26, -70); g.lineTo(26, -70); g.lineTo(34, 14); g.lineTo(-34, 14); g.closePath(); g.fill(); g.stroke();
        g.beginPath(); g.moveTo(-96, -112); g.lineTo(96, -112); g.bezierCurveTo(92, -62, 40, -56, 0, -56); g.bezierCurveTo(-40, -56, -92, -62, -96, -112); g.closePath(); g.fill(); g.stroke(); g.fillStyle = '#b8d8e8'; g.beginPath(); g.ellipse(0, -112, 86, 15, 0, 0, TAU); g.fill(); g.stroke();
        g.strokeStyle = CS_INK; g.lineWidth = 15; g.beginPath(); g.moveTo(-50, -118); g.lineTo(-50, -164); g.quadraticCurveTo(-50, -186, -22, -186); g.lineTo(-12, -186); g.stroke(); g.strokeStyle = '#d8e0ec'; g.lineWidth = 9; g.stroke();
        // cup + toothpaste on the floor tiles; a towel on a hook
        g.strokeStyle = CS_INK; g.lineWidth = 4; g.fillStyle = lgr(g, 116, 0, 176, 0, [[0, '#9adce0'], [1, '#3a8a9a']]); g.beginPath(); g.moveTo(118, -60); g.lineTo(178, -60); g.lineTo(170, 14); g.lineTo(126, 14); g.closePath(); g.fill(); g.stroke();
        g.save(); g.translate(-172, 0); g.rotate(-0.5); g.fillStyle = '#f4f0e6'; g.beginPath(); g.roundRect(-16, -70, 32, 74, 8); g.fill(); g.stroke(); g.fillStyle = '#3fa8e0'; g.fillRect(-16, -50, 32, 20); g.fillStyle = '#e2573c'; g.fillRect(-9, -84, 18, 16); g.strokeRect(-9, -84, 18, 16); g.restore();
        g.fillStyle = '#ff9a5a'; g.beginPath(); g.moveTo(104, -284); g.lineTo(146, -284); g.lineTo(148, -160); g.lineTo(100, -160); g.closePath(); g.fill(); g.stroke(); g.fillStyle = '#ffffff'; g.fillRect(101, -260, 46, 12); g.fillRect(101, -220, 46, 12); g.fillRect(101, -184, 46, 12);
    }
};
const MW_CACHE = {};
function mwArt(key) { if (MW_CACHE[key]) return MW_CACHE[key]; const c = mkCanvas(760, 860), g = c.getContext('2d'); g.translate(380, 520); g.lineJoin = 'round'; MW_ART[key](g); return (MW_CACHE[key] = c); }
const MW_LIVE = {
    class(ctx, t) {
        const b = mwP('bass', t, 0.16), n = mwCount('bass', t);
        // the clock runs far too fast
        ctx.strokeStyle = CS_INK; ctx.lineCap = 'round'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(156, -224); ctx.lineTo(156 + Math.cos(t * 9) * 22, -224 + Math.sin(t * 9) * 22); ctx.stroke(); ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(156, -224); ctx.lineTo(156 + Math.cos(t * 0.9) * 14, -224 + Math.sin(t * 0.9) * 14); ctx.stroke();
        // the unfinished answer glows on every bass note
        ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = rgr(ctx, -44, -220, 2, 60, [[0, `rgba(255,230,160,${0.25 + 0.6 * b})`], [1, 'rgba(255,230,160,0)']]); ctx.fillRect(-110, -280, 130, 120);
        ctx.fillStyle = `rgba(255,255,255,${0.5 + 0.5 * Math.sin(t * 9)})`; ctx.fillRect(-52, -232, 3, 24); ctx.restore();
        // sheets lifting off the desks in a spiral, one more each bass note
        for (let i = 0; i < 14; i++) { const born = MW_E.bass[i % MW_E.bass.length] ?? 12, life = ((t - 12 + i * 0.37) % 2.6) / 2.6, a = i * 2.4 + t * 1.3, rad = 60 + life * 170, x = [-140, 8, 150][i % 3] * (1 - life) + Math.cos(a) * rad * life, y = -70 - life * 300 - Math.sin(life * Math.PI) * 30;
            ctx.save(); ctx.translate(x, y); ctx.rotate(a * 1.3); ctx.scale(1, 0.4 + 0.6 * Math.abs(Math.sin(a * 1.7))); ctx.globalAlpha = Math.sin(life * Math.PI) * (0.75 + 0.25 * b); ctx.fillStyle = '#ffffff'; ctx.strokeStyle = 'rgba(30,30,70,0.7)'; ctx.lineWidth = 2; ctx.fillRect(-17, -22, 34, 44); ctx.strokeRect(-17, -22, 34, 44);
            ctx.strokeStyle = 'rgba(40,60,160,0.6)'; ctx.lineWidth = 1.6; for (let k = 0; k < 4; k++) { ctx.beginPath(); ctx.moveTo(-11, -13 + k * 8); ctx.lineTo(i % 2 && k > 1 ? -2 : 11, -13 + k * 8); ctx.stroke(); } ctx.restore(); }
        ctx.globalAlpha = 1; void n;
    },
    child(ctx, t) {
        const b = mwP('bell', t, 0.22);
        // tire swing: a pendulum from the branch, pushed by each bell note
        const a = Math.sin(t * 2.6) * (0.3 + 0.25 * b), px = 16, py = -152, L = 112; ctx.save(); ctx.translate(px, py); ctx.rotate(a); ctx.strokeStyle = '#d8c8a0'; ctx.lineWidth = 3.5; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, L - 22); ctx.stroke();
        ctx.strokeStyle = CS_INK; ctx.lineWidth = 17; ctx.beginPath(); ctx.ellipse(0, L, 20, 25, 0, 0, TAU); ctx.stroke(); ctx.strokeStyle = '#2a2a34'; ctx.lineWidth = 10; ctx.stroke(); ctx.restore();
        // small him, running with the kite string
        const run = Math.sin(t * 9); mwKid(ctx, -30 + Math.sin(t * 1.2) * 16, 34 + Math.abs(run) * -5, 0.6, { tufts: 1, arm: 0.9, shirt: '#e2573c' });
        // the red kite, its string and bows
        const kx = 150 + Math.sin(t * 1.7) * 30, ky = -330 + Math.cos(t * 2.3) * 18 - b * 16, hx = -30 + Math.sin(t * 1.2) * 16 - 26, hy = 34 - 80;
        ctx.strokeStyle = 'rgba(255,255,255,0.8)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(hx, hy); ctx.quadraticCurveTo((hx + kx) / 2 + 40, (hy + ky) / 2 + 60, kx, ky + 30); ctx.stroke();
        ctx.save(); ctx.translate(kx, ky); ctx.rotate(0.3 + Math.sin(t * 2.3) * 0.15); ctx.strokeStyle = CS_INK; ctx.lineWidth = 4; ctx.lineJoin = 'round'; ctx.beginPath(); ctx.moveTo(0, -46); ctx.lineTo(32, 0); ctx.lineTo(0, 46); ctx.lineTo(-32, 0); ctx.closePath(); ctx.fillStyle = '#ff4a4a'; ctx.fill(); ctx.stroke(); ctx.fillStyle = 'rgba(255,255,255,0.3)'; ctx.beginPath(); ctx.moveTo(0, -46); ctx.lineTo(32, 0); ctx.lineTo(0, 0); ctx.fill(); ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(0, -46); ctx.lineTo(0, 46); ctx.moveTo(-32, 0); ctx.lineTo(32, 0); ctx.stroke();
        ctx.strokeStyle = '#ffd24a'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(0, 46); for (let i = 1; i <= 5; i++) ctx.lineTo(Math.sin(t * 6 + i) * 12, 46 + i * 18); ctx.stroke(); for (let i = 1; i <= 4; i++) { ctx.fillStyle = ['#3fe0ff', '#ffd24a', '#ffffff', '#3fe0ff'][i - 1]; ctx.beginPath(); ctx.arc(Math.sin(t * 6 + i) * 12, 46 + i * 18, 5, 0, TAU); ctx.fill(); } ctx.restore();
        // fireflies answering the bells; the windows' warmth
        ctx.save(); ctx.globalCompositeOperation = 'lighter'; for (let i = 0; i < 12; i++) { const x = -200 + hash(i * 3.3) * 400 + Math.sin(t * 1.1 + i) * 14, y = -40 - hash(i * 7.1) * 220 + Math.cos(t * 1.4 + i * 2) * 12, k = 0.35 + 0.65 * (i % 3 === mwCount('bell', t) % 3 ? b : 0.3); ctx.fillStyle = rgr(ctx, x, y, 0, 16, [[0, `rgba(255,240,150,${k})`], [1, 'rgba(255,240,150,0)']]); ctx.fillRect(x - 16, y - 16, 32, 32); } ctx.restore();
    },
    solar(ctx, t, o = {}) {
        const c = mwP('chip', t, 0.18), al = o.sysAlpha ?? 1;
        const orb = (front) => { for (const [i, rr, sp, pr, pc, ph] of [[0, 150, 1.7, 13, '#3fe0ff', 0], [1, 215, 1.1, 18, '#ff8a3c', 2], [2, 285, 0.7, 12, '#ff7ab0', 4]]) { const a = t * sp + ph + c * 0.25 * (i + 1); ctx.save(); ctx.rotate(-0.2); ctx.scale(1, 0.34);
                ctx.globalAlpha = al; ctx.strokeStyle = `rgba(190,170,255,${0.35 + 0.3 * c})`; ctx.lineWidth = 2.5; ctx.setLineDash([10, 9]); ctx.beginPath(); ctx.arc(0, 0, rr, front ? 0 : Math.PI, front ? Math.PI : TAU); ctx.stroke(); ctx.setLineDash([]);
                if ((Math.sin(a) > 0) === front) { const x = Math.cos(a) * rr, y = Math.sin(a) * rr; ctx.scale(1, 1 / 0.34); const yy = y * 0.34; ctx.fillStyle = rgr(ctx, x - pr * 0.3, yy - pr * 0.3, 1, pr * 1.3, [[0, '#ffffff'], [0.3, pc], [1, csMix(pc, '#1a1040', 0.7)]]); ctx.strokeStyle = CS_INK; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(x, yy, pr * (1 + 0.25 * c), 0, TAU); ctx.fill(); ctx.stroke();
                    if (i === 1) { ctx.strokeStyle = '#ffe2b0'; ctx.lineWidth = 3; ctx.beginPath(); ctx.ellipse(x, yy, pr * 1.8, pr * 0.5, -0.3, 0, TAU); ctx.stroke(); }
                    ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = rgr(ctx, x, yy, 0, pr * 3, [[0, col(pc, 0.35 + 0.4 * c)], [1, col(pc, 0)]]); ctx.fillRect(x - pr * 3, yy - pr * 3, pr * 6, pr * 6); }
                ctx.restore(); } };
        orb(false); adPlanet(ctx, 0, 0, 95, t, { glow: 0.5, moon: 0, spin: 0.25, tilt: -0.32 }); orb(true);
        // a comet with a drawn tail
        const ca = t * 0.9 + 1, cx = Math.cos(ca) * 330, cy = Math.sin(ca) * 110 - 40; ctx.save(); ctx.globalAlpha = al; ctx.translate(cx, cy); ctx.rotate(ca + Math.PI / 2 + 0.3); ctx.fillStyle = lgr(ctx, 0, 0, 0, 120, [[0, 'rgba(200,240,255,0.9)'], [1, 'rgba(200,240,255,0)']]); ctx.beginPath(); ctx.moveTo(-7, 0); ctx.lineTo(7, 0); ctx.lineTo(0, 120); ctx.fill(); ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.arc(0, 0, 8, 0, TAU); ctx.fill(); ctx.restore();
    },
    talk(ctx, t) {
        const p = mwP('pluck', t, 0.16), n = mwCount('pluck', t), turn = n % 2;
        mwKid(ctx, -50, 30, 1.0, { tufts: 1, arm: turn ? 0.15 : 0.5 + 0.5 * p, shirt: '#4d918c' });
        mwKid(ctx, 60, 30, 1.0, { flip: 1, tail: 1, arm: turn ? 0.5 + 0.5 * p : 0.15, shirt: '#b45ac8', hair: '#7a3a20', pants: '#3a2a58' });
        // ribbons of light between them
        ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.lineCap = 'round';
        for (let k = 0; k < 3; k++) { ctx.strokeStyle = col(['#3fe0ff', '#ff8a3c', '#c9a0ff'][k], 0.5 + 0.4 * p); ctx.lineWidth = 3.5 - k * 0.6; ctx.beginPath(); for (let i = 0; i <= 24; i++) { const u = i / 24, x = lerp(-36, 46, u), y = -74 + Math.sin(u * 7 + t * (5 + k) * (turn ? -1 : 1) + k * 2) * (10 + 8 * p) * Math.sin(u * Math.PI) - Math.sin(u * Math.PI) * (16 + k * 12); i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); } ctx.stroke(); }
        ctx.restore();
        // speech bubbles: one per pluck, alternating sides, each holding a scribbled line (words he rehearses)
        for (let j = 0; j < 3; j++) { const e = MW_E.pluck[n - 1 - j]; if (e === undefined) break; const age = t - e, side = (n - 1 - j) % 2 ? 1 : -1, k = backOut(clamp(age / 0.14), 2.4), al = clamp(1.5 - age * 1.3) * (1 - j * 0.3); if (al <= 0) continue;
            const bx = side * (118 + j * 26) + 6, by = -190 - j * 62 - age * 26, w = 108 - j * 12, h = 58 - j * 6;
            ctx.save(); ctx.translate(bx, by); ctx.scale(k, k); ctx.globalAlpha = al; ctx.fillStyle = '#fffaf0'; ctx.strokeStyle = CS_INK; ctx.lineWidth = 4; ctx.lineJoin = 'round'; ctx.beginPath(); ctx.roundRect(-w / 2, -h / 2, w, h, 22); ctx.fill(); ctx.stroke();
            ctx.beginPath(); ctx.moveTo(-side * 14, h / 2 - 2); ctx.lineTo(-side * 34, h / 2 + 22); ctx.lineTo(-side * 30, h / 2 - 2); ctx.fill(); ctx.stroke(); ctx.fillRect(-side * 30 - 6, h / 2 - 8, 22, 7);
            ctx.strokeStyle = ['#3a4a8a', '#b45ac8', '#2a8a8c'][(n + j) % 3]; ctx.lineWidth = 3.5; ctx.lineCap = 'round'; for (let q = 0; q < 2; q++) { ctx.beginPath(); for (let i = 0; i <= 12; i++) { const x = -w / 2 + 16 + i * (w - 32 - q * 22) / 12, y = -9 + q * 17 + Math.sin(i * 1.9 + j + q * 2 + n) * 4; i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); } ctx.stroke(); } ctx.restore(); }
    },
    music(ctx, t) {
        const p = mwP('pluck', t, 0.14), k = mwP('kick', t, 0.2), n = mwCount('pluck', t);
        // equaliser towers (windows lit), heights on the music
        for (let i = 0; i < 7; i++) { const x = -150 + i * 50, h = 70 + 130 * (0.35 + 0.65 * Math.abs(Math.sin(i * 1.7 + n * 0.9))) * (0.55 + 0.45 * Math.max(k, p * 0.8)) + 20 * Math.sin(t * 4 + i), cc = ['#8a4dff', '#3fe0ff', '#ff8a3c'][i % 3];
            ctx.fillStyle = lgr(ctx, 0, -40 - h, 0, -40, [[0, cc], [1, csMix(cc, '#140c30', 0.75)]]); ctx.strokeStyle = CS_INK; ctx.lineWidth = 4; ctx.beginPath(); ctx.roundRect(x - 19, -40 - h, 38, h + 6, [8, 8, 0, 0]); ctx.fill(); ctx.stroke();
            ctx.fillStyle = 'rgba(255,255,255,0.75)'; for (let y = -34 - h + 12; y < -52; y += 20) { ctx.fillRect(x - 11, y, 8, 9); ctx.fillRect(x + 3, y, 8, 9); } }
        // the vinyl lake (top surface): grooves and a turning highlight
        ctx.save(); ctx.scale(1, 0.26); ctx.beginPath(); ctx.arc(0, 0, 244, 0, TAU); ctx.clip(); for (let r = 60; r < 244; r += 14) { ctx.strokeStyle = 'rgba(255,255,255,0.09)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(0, 0, r, 0, TAU); ctx.stroke(); }
        ctx.rotate(t * 2.2); ctx.fillStyle = 'rgba(255,255,255,0.13)'; for (const a of [0, Math.PI]) { ctx.beginPath(); ctx.moveTo(0, 0); ctx.arc(0, 0, 244, a - 0.22, a + 0.22); ctx.fill(); }
        ctx.fillStyle = '#ff8a3c'; ctx.beginPath(); ctx.arc(0, 0, 52, 0, TAU); ctx.fill(); ctx.fillStyle = '#3a1a48'; ctx.fillRect(-36, -5, 72, 10); ctx.fillStyle = '#14121e'; ctx.beginPath(); ctx.arc(0, 0, 8, 0, TAU); ctx.fill(); ctx.restore();
        // a road of piano keys spiralling up off the record; each pluck lights the next key
        const K = 16; for (let i = 0; i < K; i++) { const u = i / K, a = 2.6 - u * 4.4, rad = 170 - u * 70, x = Math.cos(a) * rad, y = 26 + Math.sin(a) * rad * 0.26 - u * 300, x2 = Math.cos(a - 0.26) * (rad - 4), y2 = 26 + Math.sin(a - 0.26) * (rad - 4) * 0.26 - (u + 1 / K) * 300, lit = (n % K) === i ? Math.max(p, 0.3) : 0, w = 34 - u * 10;
            ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x2, y2); ctx.lineTo(x2 + w * Math.cos(a) * 0.9, y2 + w * 0.5); ctx.lineTo(x + w * Math.cos(a) * 0.9, y + w * 0.5); ctx.closePath(); ctx.fillStyle = lit ? csMix('#fffaf0', '#ffb45a', lit) : (i % 5 === 1 || i % 5 === 3 ? '#1c1a2a' : '#fffaf0'); ctx.strokeStyle = CS_INK; ctx.lineWidth = 3; ctx.lineJoin = 'round'; ctx.fill(); ctx.stroke();
            if (lit) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = rgr(ctx, x, y, 0, 70, [[0, `rgba(255,180,90,${0.7 * lit})`], [1, 'rgba(255,180,90,0)']]); ctx.fillRect(x - 70, y - 70, 140, 140); ctx.restore(); } }
        // a staff ribbon flowing away with drawn notes riding it
        ctx.strokeStyle = 'rgba(255,240,220,0.55)'; ctx.lineWidth = 2; for (let l = 0; l < 5; l++) { ctx.beginPath(); for (let i = 0; i <= 30; i++) { const u = i / 30, x = -40 - u * 250, y = -250 - l * 9 - u * 80 + Math.sin(u * 6 + t * 3) * 16; i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); } ctx.stroke(); }
        for (let i = 0; i < 6; i++) { const u = ((t * 0.45 + i / 6) % 1), x = -40 - u * 250, y = -250 - (i % 4) * 9 - u * 80 + Math.sin(u * 6 + t * 3) * 16; ctx.globalAlpha = Math.sin(u * Math.PI); mwNoteGlyph(ctx, x, y, 0.95 + 0.3 * p * (i === n % 6 ? 1 : 0), Math.sin(t * 3 + i) * 0.2, ['#fff6e0', '#7ff0ff', '#ffb45a'][i % 3], i % 2); } ctx.globalAlpha = 1;
    },
    morning(ctx, t) {
        const b = mwP('beat', t, 0.18), w = mwP('whistle', t, 0.3);
        // water: tap -> basin -> over the lip -> a long fall off the island
        ctx.save(); ctx.lineCap = 'round';
        ctx.strokeStyle = 'rgba(190,240,255,0.9)'; ctx.lineWidth = 9; ctx.beginPath(); ctx.moveTo(-12, -180); ctx.lineTo(-12 + Math.sin(t * 30) * 0.8, -116); ctx.stroke(); ctx.strokeStyle = 'rgba(255,255,255,0.9)'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(-14, -180); ctx.lineTo(-14, -118); ctx.stroke();
        for (let i = 0; i < 3; i++) { const u = (t * 1.6 + i / 3) % 1; ctx.strokeStyle = `rgba(255,255,255,${0.7 * (1 - u)})`; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.ellipse(-12, -112, 10 + u * 50, 2 + u * 9, 0, 0, TAU); ctx.stroke(); }
        const fall = ctx.createLinearGradient(0, -108, 0, 420); fall.addColorStop(0, 'rgba(170,235,255,0.95)'); fall.addColorStop(0.5, 'rgba(120,210,255,0.7)'); fall.addColorStop(1, 'rgba(120,210,255,0)');
        ctx.fillStyle = fall; ctx.beginPath(); ctx.moveTo(40, -108); ctx.bezierCurveTo(70, -110, 84, -60, 84, 0); ctx.lineTo(92 + Math.sin(t * 3) * 6, 420); ctx.lineTo(40 + Math.sin(t * 3 + 1) * 6, 420); ctx.lineTo(52, 0); ctx.bezierCurveTo(52, -50, 44, -90, 40, -108); ctx.fill();
        ctx.strokeStyle = 'rgba(255,255,255,0.75)'; ctx.lineWidth = 3; for (let i = 0; i < 5; i++) { const u = (t * 1.9 + i * 0.2) % 1, x = 58 + i * 6; ctx.beginPath(); ctx.moveTo(x, -20 + u * 380); ctx.lineTo(x + 1, 20 + u * 380); ctx.globalAlpha = 1 - u; ctx.stroke(); } ctx.globalAlpha = 1;
        for (let i = 0; i < 9; i++) { const u = (t * 0.9 + i / 9) % 1, x = 66 + (hash(i) - 0.5) * 110 * u, y = 240 + u * 190; ctx.fillStyle = `rgba(200,245,255,${0.7 * (1 - u)})`; ctx.beginPath(); ctx.ellipse(x, y, 4, 6, 0, 0, TAU); ctx.fill(); }
        ctx.restore();
        // the toothbrush he left: standing in the cup, enormous, still foaming; it rocks on the beat
        adToothbrush(ctx, 150 + b * 4, -40, 0.62, 0.16 + Math.sin(t * 2.2) * 0.03 + b * 0.05, { foam: 1 });
        // toothpaste ribbon curling out of the tube
        ctx.strokeStyle = '#eafcff'; ctx.lineWidth = 9; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(-214, -66); ctx.bezierCurveTo(-250, -90, -260, -40, -236, -30); ctx.bezierCurveTo(-216, -22, -228, -2, -246, -6); ctx.stroke(); ctx.strokeStyle = '#3fa8e0'; ctx.lineWidth = 2.5; ctx.stroke();
        // soap bubbles rising, a new burst on each beat; they catch the whistle's light
        for (let i = 0; i < 16; i++) { const u = (t * 0.5 + hash(i * 5.3)) % 1, x = -60 + (hash(i * 2.1) - 0.5) * 260 + Math.sin(t * 2 + i) * 12, y = -120 - u * 330, rr = (6 + hash(i * 9.7) * 15) * (1 + 0.25 * b);
            ctx.globalAlpha = Math.sin(u * Math.PI) * 0.9; ctx.strokeStyle = 'rgba(220,250,255,0.9)'; ctx.lineWidth = 2.2; ctx.fillStyle = `rgba(160,230,255,${0.14 + 0.2 * w})`; ctx.beginPath(); ctx.arc(x, y, rr, 0, TAU); ctx.fill(); ctx.stroke(); ctx.strokeStyle = 'rgba(255,255,255,0.9)'; ctx.beginPath(); ctx.arc(x, y, rr * 0.62, -2.2, -1.3); ctx.stroke(); } ctx.globalAlpha = 1;
        // "7:42" still hanging in the mirror
        ctx.fillStyle = 'rgba(30,40,90,0.75)'; ctx.font = '800 34px Inter'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('7:42', 6, -214);
    }
};
// where an island is at time t (home + slow orbit about the centre + bob), and how far in it has come
function mwIslState(i, t) {
    const [key, hx, hy, sc, dep, te, , blur] = MW_ISL[i], u = clamp((t - te) / 0.55), k = backOut(u, 1.25), a = 0.085 * (t - 13.7) * (0.6 + dep), ox = 540, oy = 840;
    const dx = hx - ox, dy = hy - oy, c = Math.cos(a), s = Math.sin(a);
    let x = ox + dx * c - dy * s * 1.2, y = oy + dx * s * 0.55 + dy * c; x += Math.sin(t * 0.8 + i * 1.9) * 8; y += Math.sin(t * 1.3 + i * 2.6) * 12;
    // fly-in: from deep behind the centre
    const sx = 540 + (hx - 540) * 0.2, sy = 760 + (hy - 760) * 0.2;
    return { key, x: lerp(sx, x, k), y: lerp(sy, y, k), s: sc * lerp(0.05, 1, k), a: clamp(u * 2.5), dep, blur: blur + (1 - u) * 3, k: u };
}
function mwIsland(ctx, i, t, o = {}) {
    const S = o.state || mwIslState(i, t); if (S.a <= 0) return; const [key, , , , dep, , halo] = MW_ISL[i];
    const E = { class: mwP('bass', t), child: mwP('bell', t, 0.2), solar: mwP('chip', t), talk: mwP('pluck', t), music: Math.max(mwP('pluck', t), mwP('kick', t)), morning: mwP('beat', t) }[key];
    ctx.save(); ctx.translate(S.x, S.y); ctx.globalAlpha *= S.a;
    // its own light in the void
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; const hr = 420 * S.s; ctx.fillStyle = rgr(ctx, 0, -80 * S.s, 10, hr, [[0, col(halo, 0.2 + 0.16 * E)], [0.5, col(halo, 0.06)], [1, col(halo, 0)]]); ctx.fillRect(-hr, -hr - 80 * S.s, hr * 2, hr * 2); ctx.restore();
    const c = pooled('mwI' + key, 760, 1000), g = c.getContext('2d');
    g.save(); g.translate(380, 520); g.lineJoin = 'round';
    if (key !== 'solar') g.drawImage(mwArt(key), -380, -520);
    MW_LIVE[key](g, t, o);
    g.restore();
    // aerial perspective: far islands sink toward the void's colour
    if (dep < 0.4) { g.globalCompositeOperation = 'source-atop'; g.fillStyle = `rgba(60,50,150,${0.34 - dep * 0.6})`; g.fillRect(0, 0, 760, 1000); g.globalCompositeOperation = 'source-over'; }
    ctx.scale(S.s * (1 + 0.02 * E), S.s * (1 + 0.02 * E)); ctx.rotate(Math.sin(t * 0.7 + i) * 0.025);
    if (S.blur > 0.4) ctx.filter = `blur(${(S.blur * Math.max(0.5, S.s)).toFixed(1)}px)`;
    ctx.drawImage(c, -380, -520); ctx.filter = 'none';
    ctx.restore();
}
// which world has him right now
function mwTarget(t) { return t < 13.02 ? 'solar' : t < 13.9 ? 'music' : t < 14.3 ? 'solar' : t < 14.72 ? 'talk' : 'child'; }
const mwAct = csActor(csKeys([
    [12.7, { yaw: 0, pitch: -0.2, roll: 0, lookX: 0, lookY: -0.7, wide: 0.9, browUp: 0.95, jaw: 0.3, oh: 0.5, smile: 0.1, shoulders: 0.2, headDx: 0 }],
    [13.02, { pitch: -0.22, lookY: -0.8, jaw: 0.34 }, 'io'],
    [13.14, { yaw: -0.24, pitch: -0.04, roll: -0.05, lookX: -0.9, lookY: -0.5, smile: 0.5, cheek: 0.4, jaw: 0.2, oh: 0.1, browUp: 0.7, wide: 0.6, headDx: -14 }, 's'],
    [13.7, { yaw: -0.3, lookX: -0.95, lookY: -0.56, smile: 0.62, cheek: 0.5, headDx: -22, roll: -0.07 }, 'io'],
    [13.9, { yaw: -0.28, lookX: -0.2, lookY: -0.95 }, 'h'],
    [14.0, { yaw: -0.04, pitch: -0.26, roll: 0.02, lookX: 0, lookY: -1, smile: 0.2, cheek: 0.1, jaw: 0.32, oh: 0.4, browUp: 1, wide: 0.95, headDx: 0 }, 's'],
    [14.3, { lookX: 0.5, lookY: -0.6 }, 'h'],
    [14.4, { yaw: 0.26, pitch: -0.04, roll: 0.05, lookX: 0.9, lookY: -0.52, smile: 0.4, cheek: 0.3, jaw: 0.16, oh: 0.1, browUp: 0.6, browUpL: 0.3, wide: 0.55, headDx: 16 }, 's'],
    [14.72, { lookX: 0.8, lookY: -0.95 }, 'h'],
    [14.86, { yaw: 0.22, pitch: -0.2, lookX: 0.7, lookY: -1, browUp: 0.9, wide: 0.85, jaw: 0.24, smile: 0.25 }, 's'],
    [15.2, { yaw: 0.2, pitch: -0.28, roll: 0.0, headDx: 8 }, 'io']]),
    { blinks: [[13.08, 0.1, 1], [14.34, 0.1, 1]], breath: { rate: 20, amp: 1.2 }, drift: 0.006, lag: 1.8, seed: 41 });
// a luminous thread from his head to a world (brightest for the one he is on)
function mwThread(ctx, i, t, hx, hy) {
    const S = mwIslState(i, t); if (S.a <= 0.05) return; const on = MW_ISL[i][0] === mwTarget(t), c = MW_ISL[i][6], tx = S.x, ty = S.y + 60 * S.s;
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.lineCap = 'round';
    const mx = (hx + tx) / 2 + (ty - hy) * 0.18 + Math.sin(t * 1.3 + i) * 20, my = (hy + ty) / 2 - Math.abs(tx - hx) * 0.2 + Math.cos(t * 1.1 + i) * 14;
    for (const [w, a] of [[14, 0.05], [5, 0.16], [1.8, 0.6]]) { ctx.strokeStyle = col(c, a * S.a * (on ? 1.5 : 0.45)); ctx.lineWidth = w; ctx.beginPath(); ctx.moveTo(hx, hy); ctx.quadraticCurveTo(mx, my, tx, ty); ctx.stroke(); }
    // beads of light travelling outward
    for (let k = 0; k < 4; k++) { const u = (t * (on ? 1.2 : 0.5) + k / 4 + i * 0.13) % 1, x = (1 - u) * (1 - u) * hx + 2 * u * (1 - u) * mx + u * u * tx, y = (1 - u) * (1 - u) * hy + 2 * u * (1 - u) * my + u * u * ty, rr = on ? 12 : 7; ctx.fillStyle = rgr(ctx, x, y, 0, rr, [[0, col('#ffffff', 0.85 * S.a * Math.sin(u * Math.PI))], [1, col(c, 0)]]); ctx.fillRect(x - rr, y - rr, rr * 2, rr * 2); }
    ctx.restore();
}
// ---------------------------------------------------------------- the whole inner world, drawn in frame coordinates
function mwWorld(ctx, t, o = {}) {
    const wide = easeOut(span(t, 12.6, 14.118), 2.4), cam = { x: Math.sin(t * 0.5) * 10, y: -14 * wide + Math.cos(t * 0.4) * 6, z: 1.16 - 0.16 * wide + 0.02 * clamp((t - 14.118) / 0.9), r: Math.sin(t * 0.45) * 0.008 };
    // sky
    layer(ctx, cam, 0.25, () => { ctx.drawImage(mwSky(), -160, -190); });
    // god rays from the galaxy seam, and far motes
    layer(ctx, cam, 0.4, () => {
        csShafts(ctx, t, [{ x0: 1180, y0: 120, x1: 200, y1: 1500, w0: 60, w1: 380, a: 0.2, col: '#8a4dff' }, { x0: -100, y0: 260, x1: 760, y1: 1700, w0: 50, w1: 320, a: 0.15, col: '#3fe0ff', ph: 2 }, { x0: 700, y0: -100, x1: 480, y1: 1300, w0: 40, w1: 260, a: 0.12 + 0.1 * mwP('whistle', t, 0.4), col: '#ff8a3c', ph: 4 }]);
        // far, tiny worlds he has not reached yet (silhouettes with one lit detail each)
        for (const [x, y, s, c] of [[120, 180, 0.2, '#ffcf7a'], [960, 150, 0.16, '#7ff0ff'], [70, 1300, 0.22, '#c9a0ff'], [1010, 1240, 0.18, '#ff8a3c'], [420, 90, 0.12, '#7ff0ff'], [700, 620, 0.1, '#ffcf7a']]) { ctx.save(); ctx.translate(x + Math.sin(t * 0.5 + x) * 6, y + Math.cos(t * 0.6 + y) * 8); ctx.scale(s, s);
            ctx.fillStyle = 'rgba(52,44,130,0.9)'; ctx.beginPath(); ctx.moveTo(-200, 0); ctx.lineTo(-120, 110); ctx.lineTo(-40, 60); ctx.lineTo(30, 190); ctx.lineTo(110, 80); ctx.lineTo(200, 0); ctx.closePath(); ctx.fill(); ctx.beginPath(); ctx.ellipse(0, 0, 200, 46, 0, 0, TAU); ctx.fillStyle = 'rgba(86,74,170,0.95)'; ctx.fill();
            ctx.fillStyle = 'rgba(44,36,110,0.95)'; ctx.fillRect(-80, -150, 70, 150); ctx.beginPath(); ctx.moveTo(20, 0); ctx.lineTo(70, -190); ctx.lineTo(120, 0); ctx.fill(); ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = rgr(ctx, -44, -100, 0, 130, [[0, col(c, 0.9)], [1, col(c, 0)]]); ctx.fillRect(-180, -240, 280, 280); ctx.restore(); }
        csDust(ctx, t, { x: -60, y: -60, w: W + 120, h: H + 120, n: 110, seed: 77, a: 0.7, size: 2.4 });
    });
    const T = MW.theo, rise = easeOut(span(t, 12.72, 13.25), 2.6), hx = T.x, hy = T.y - 250 * T.s + (1 - rise) * 500;
    const order = MW_ISL.map((_, i) => i).sort((a, b) => MW_ISL[a][4] - MW_ISL[b][4]);
    // far and middle worlds (behind him), their threads
    for (const i of order) { if (MW_ISL[i][4] >= 0.9) continue; const dep = MW_ISL[i][4];
        layer(ctx, cam, 0.55 + dep * 0.5, () => { if (rise > 0.3) { ctx.save(); ctx.globalAlpha = clamp((rise - 0.3) * 2); mwThread(ctx, i, t, hx, hy + 40); ctx.restore(); }
            if (MW_ISL[i][0] === 'solar' && o.hero) mwIsland(ctx, i, t, { state: o.hero, sysAlpha: o.hero.sys }); else mwIsland(ctx, i, t); }); }
    // Theo, lit by whichever world has him
    if (rise > 0) layer(ctx, cam, 1, () => {
        const ex = mwAct(t), tg = mwIdx(mwTarget(t)), S = mwIslState(tg, t), hc = MW_ISL[tg][6];
        ex.wind = 0.3 + 0.12 * Math.sin(t * 1.3); ex.hairLift = 0.2 + 0.1 * Math.sin(t * 1.7); ex.pupil = 0.5 + 0.3 * mwP('kick', t, 0.2);
        const y = T.y + (1 - rise) * 520 + Math.sin(t * 1.5) * 8, x = T.x + Math.sin(t * 0.9) * 5;
        ctx.save(); ctx.globalAlpha = clamp(rise * 1.8);
        // a soft pool of light under him so he belongs to the space
        ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = rgr(ctx, x, y - 120, 30, 620, [[0, 'rgba(120,90,255,0.22)'], [1, 'rgba(120,90,255,0)']]); ctx.fillRect(0, 500, W, 1500); ctx.restore();
        csFig(ctx, x, y, T.s, CS_PERS.theo, ex, CS_LT.mind, t, { outfit: 'hoodie', t, twist: (ex.yaw || 0) * 0.5, stringLag: Math.sin(t * 1.6) * 14 - (ex.yaw || 0) * 30 });
        ctx.restore();
        ctx.save(); ctx.globalCompositeOperation = 'soft-light'; ctx.fillStyle = rgr(ctx, lerp(x, S.x, 0.55), lerp(y - 200, S.y, 0.55), 30, 720, [[0, col(hc, 0.3 * rise)], [1, col(hc, 0)]]); ctx.fillRect(0, 0, W, H);
        ctx.fillStyle = lgr(ctx, 0, 1500, 0, H, [[0, 'rgba(20,20,90,0)'], [1, 'rgba(20,20,90,0.5)']]); ctx.fillRect(0, 1500, W, 420); ctx.restore();
    });
    // the nearest world, in front of his shoulder and out of focus
    for (const i of order) { if (MW_ISL[i][4] < 0.9) continue; layer(ctx, cam, 1.3, () => mwIsland(ctx, i, t)); }
    // near-lens light: slow bokeh and a few bright motes
    layer(ctx, cam, 1.6, () => { csBokeh(ctx, t, { x: -100, y: 900, w: W + 200, h: 1100, n: 8, r: 80, a: 0.1, cols: ['#8a4dff', '#3fe0ff', '#ff8a3c'], seed: 91 }); csDust(ctx, t, { x: 0, y: 0, w: W, h: H, n: 26, seed: 5, a: 0.8, size: 4.5 }); });
}
// ---------------------------------------------------------------- part 1: through the eye
function mwZoom(tau) { return Math.exp(Math.log(3.4) + MW.r0 * tau + MW.c * tau * tau); }
const _mwPupil = { x: 0, y: 0, r: 0 };
function mwReflProbe(t, k) {   // the desk shot's reflection + records where the right pupil is on screen
    const base = dkRefl(t, k);
    return (ctx, sd, lx, ly, pr, ir, F) => { if (sd > 0) { const m = ctx.getTransform(), X = m.a * lx + m.c * ly + m.e, Y = m.b * lx + m.d * ly + m.f; _mwPupil.x = X; _mwPupil.y = Y; _mwPupil.r = pr * Math.sqrt(Math.abs(m.a * m.d - m.b * m.c)); } if (k > 0.01) base(ctx, sd, lx, ly, pr, ir, F); };
}
function mwEyeOffset(t, ex) {   // pupil position/radius of the right eye in figure units (dry run at scale 1 on a scratch canvas)
    const c = pooled('mwProbe', 64, 64), g = c.getContext('2d'); window.AD_REFL = mwReflProbe(t, 0); g.save(); g.beginPath(); g.rect(0, 0, 1, 1); g.clip();
    csFig(g, 0, 0, 1, CS_PERS.theo, ex, CS_LT.screen, t, { outfit: 'hoodie', t }); g.restore(); window.AD_REFL = null;
    return { dx: _mwPupil.x, dy: _mwPupil.y, pr: _mwPupil.r };
}
function mwHero(t) {   // the planet in his eye becomes the solar world: from pupil-filling to its place among the others
    const i = mwIdx('solar'), H = mwIslState(i, Math.max(t, 13.4)), k = easeInOut(span(t, 12.55, 13.3), 2.4);
    return { key: 'solar', x: lerp(498, H.x, k), y: lerp(1012, H.y, k), s: Math.exp(lerp(Math.log(2.3), Math.log(H.s), k)), a: 1, dep: 0.45, blur: 0, k: 1, sys: smoother(span(t, 12.8, 13.3)) };
}
shot(12.0, 15.0, (ctx, u, t) => {
    const tau = t - MW.t0, s = mwZoom(tau), ex = dkActB(t); ex.pupil = 0.65 + 0.35 * smoother(tau / 0.5); ex.wind = 0.15; ex.blink = 0; ex.lookX = 0; ex.lookY = 0;
    const hero = t < 13.3 ? mwHero(t) : null;
    const E = mwEyeOffset(t, ex), prPx = E.pr * s;
    if (prPx > 1320) { mwWorld(ctx, t, { hero }); return; }
    // where the pupil sits on screen: it leaves the desk shot's path smoothly and settles on the centre
    const P0 = [540 + E.dx * 3.4, 900 + E.dy * 3.4], v0 = [E.dx * 8.36, E.dy * 8.36 + 572], d = 0.12 * (1 - Math.exp(-tau / 0.12)), kk = smoother(clamp(tau / 0.6));
    const px = lerp(P0[0] + v0[0] * d, MW.cx, kk), py = lerp(P0[1] + v0[1] * d, MW.cy, kk);
    const open = smoother(span(tau, 0.04, 0.3)), ws = clamp(prPx / 520, 0.004, 1);
    // the world, seen through the pupil
    ctx.fillStyle = '#05040c'; ctx.fillRect(0, 0, W, H);
    ctx.save(); ctx.translate(px, py); ctx.scale(ws, ws); ctx.translate(-MW.cx, -MW.cy); ctx.beginPath(); ctx.rect(-200, -200, W + 400, H + 400); ctx.clip(); mwWorld(ctx, t, { hero }); ctx.restore();
    // his face, with the pupil cut open
    const A = pooled('mwFace', W, H), g = A.getContext('2d');
    adFrontClose(g, t, px - E.dx * s, py - E.dy * s, s, ex, { refl: 1 - open });
    g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'destination-out'; const rr = prPx * 1.0;
    g.fillStyle = rgr(g, px, py, rr * 0.8, rr, [[0, `rgba(0,0,0,${open})`], [0.7, `rgba(0,0,0,${open})`], [1, 'rgba(0,0,0,0)']]); g.beginPath(); g.arc(px, py, rr, 0, TAU); g.fill(); g.restore();
    ctx.drawImage(A, 0, 0);
    // a thin ring of light on the pupil's edge, so the opening reads as depth, not as a wipe
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.strokeStyle = `rgba(160,140,255,${0.4 * open * clamp(2 - prPx / 700)})`; ctx.lineWidth = Math.max(2, prPx * 0.03); ctx.beginPath(); ctx.arc(px, py, prPx * 0.97, 0, TAU); ctx.stroke(); ctx.restore();
}, { post: { bloom: t => 0.34 + 0.16 * pulseAt([12.353, 12.794], t, 0.2) + 0.3 * pulseAt([14.118], t, 0.35) + 0.06 * mwP('kick', t, 0.15), grade: 'rgba(130,110,255,0.08)', vig: 0.72, grain: 0.045 } });
