'use strict';
// ============================================================================
// WHAT ADHD FEELS LIKE · full film · INSIDE HIS MIND (three shots)
//   15.000 - 22.059  the flight: he reaches for the homework, a rocket steals him, unfinished tasks / imagined voices /
//                    discoveries / memories fly past, each driven by one instrument; the dive into the classroom board
//                    ends exactly on adChalkFrame (the match frame of the cut to the real classroom).
//   47.206 - 49.412  the climax: he clutches the homework while every other world pulls at him.
//   54.265 - 56.471  understanding: the same worlds, now on calm orbits, the first question ticked.
// Continues mwWorld (ad_mind_v2.js) seamlessly at 15.000: same camera, sky, light, worlds (projection generalised from
// sc = 1 / (1 - V (t - Tp)) to sc = 1 / (1 - (D(t) - Dp)) with D(t) = V t up to 15 s), same Theo pose (m2Act blended out).
// Every frame is a pure function of t.
// ============================================================================
const m3K = k => (k === 'kick' ? BM.kicks : BM.t[k]);
const m3P = (k, t, d = 0.14) => pulseAt(m3K(k), t, d);
const m3Recent = (k, t, win) => m3K(k).filter(e => e <= t && e > t - win);
function m3Curve(keys) {   // C1 curve through [t, v] keys (Catmull-Rom tangents, flat ends)
    const n = keys.length, m = keys.map((k, i) => (i === 0 || i === n - 1) ? 0 : (keys[i + 1][1] - keys[i - 1][1]) / (keys[i + 1][0] - keys[i - 1][0]));
    return t => { if (t <= keys[0][0]) return keys[0][1]; if (t >= keys[n - 1][0]) return keys[n - 1][1]; let i = 0; while (keys[i + 1][0] < t) i++;
        const [t0, v0] = keys[i], [t1, v1] = keys[i + 1], h = t1 - t0, u = (t - t0) / h, u2 = u * u, u3 = u2 * u;
        return (2 * u3 - 3 * u2 + 1) * v0 + (u3 - 2 * u2 + u) * h * m[i] + (-2 * u3 + 3 * u2) * v1 + (u3 - u2) * h * m[i + 1]; };
}
// ---------------------------------------------------------------- the flight path
// distance travelled: V t until 15 s; the camera then brakes in front of the notebook (the reach), and takes off after the rocket
const M3_VK = m3Curve([[15, 0], [15.6, 0.03], [16.24, 0.03], [16.7, 1.5], [17.45, 1.4], [17.85, 1.0], [18.3, 1.2], [20.1, 1.25], [20.6, 1.8], [21.3, 2.0], [22.1, 2.6]]);
const M3_D = (() => { const dt = 1 / 240, n = Math.ceil(7.3 / dt), a = new Float64Array(n + 1); a[0] = M2.V * 15; for (let i = 0; i < n; i++) { const t = 15 + (i + 0.5) * dt; a[i + 1] = a[i] + (M2.V * Math.exp(-(t - 15) / 0.3) + M3_VK(t)) * dt; } return a; })();
function m3Dist(t) { if (t <= 15) return M2.V * t; const f = Math.min((t - 15) * 240, M3_D.length - 1.001), i = Math.floor(f); return lerp(M3_D[i], M3_D[i + 1], f - i); }
// memory frames: one per note of the bell cascade (20.29 ...), a tunnel we fly through
const M3_BELL = BM.t.bell_Y.filter(e => e > 20.2 && e < 21.2).slice(0, 8);
const M3_FR = M3_BELL.map((e, i) => ({ bell: e, Tp: 20.64 + i * 0.105, X: [60, -70, 80, -50, 70, -80, 40, 0][i], Y: [-60, -10, -90, -30, -70, -20, -60, -40][i], rot: [0.07, -0.06, 0.05, -0.08, 0.06, -0.05, 0.04, 0][i], m: i }));
const M3_CX = m3Curve([[14.5, 0], [15, 0], [16.25, 0], [16.9, 150], [17.42, -40], [17.95, 130], [18.5, 110], [19.0, -110], [19.5, 100], [20.05, -90], [20.45, 20]].concat(M3_FR.map(f => [f.Tp, f.X])).concat([[21.7, 0], [22.1, 0]]));
const M3_CY = m3Curve([[14.5, 0], [15, 0], [15.9, 40], [16.28, 50], [16.8, 40], [17.3, 0], [17.85, -70], [18.5, 0], [19.2, 30], [20.0, -40], [20.45, -30]].concat(M3_FR.map(f => [f.Tp, f.Y])).concat([[21.7, 0], [22.1, 0]]));
function m3Cam(t) { const cx = M3_CX(t), bank = clamp((M3_CX(t + 0.04) - M3_CX(t - 0.04)) / 0.08 * 0.00022, -0.085, 0.085); return { D: m3Dist(t), cx, cy: M3_CY(t), bank }; }
function m3Proj(w, t, C) { const d = 1 - (C.D - w.Dp), sc = d <= 0.04 ? 25 : 1 / d; return { sc, x: M2.vp[0] + (w.X - C.cx) * sc + Math.sin(t * 0.8 + w.i * 2) * 8 * sc, y: M2.vp[1] + (w.Y - C.cy) * sc + Math.sin(t * 1.2 + w.i * 1.7) * 10 * sc }; }

// ---------------------------------------------------------------- new worlds (local units; origin = centre of the ground)
function m3Sign(g, x, y, txt, c, fs = 30, bg = '#fbf6ea') { g.save(); g.translate(x, y); g.font = `800 ${fs}px Inter`; const w = g.measureText(txt).width + 26; g.beginPath(); g.roundRect(-w / 2, -fs * 0.8, w, fs * 1.5, 8); g.fillStyle = bg; g.fill(); g.strokeStyle = CS_INK; g.lineWidth = 4; g.stroke(); g.fillStyle = c; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(txt, 0, 0); g.restore(); }
const M3_SCENE = {
    // UNFINISHED TASKS (whistle): a to-do board with empty boxes, a teetering tower of sticky notes peeling off on every whistle
    // note, an overflowing laundry basket, a half-built model plane, a drooping plant
    tasks(g, t) {
        const wp = m3P('whistle_W', t, 0.3);
        mwRock(g, 430, 290, '#8f86b8', 61, { c1: '#5a4a88', c2: '#201848' });
        m2Glow(g, -60, -260, 460, '#7ff0ff', 0.16 + 0.2 * wp);
        // the board
        g.save(); g.translate(-250, -40); g.rotate(-0.04 + 0.015 * Math.sin(t * 2)); g.strokeStyle = CS_INK; g.lineWidth = 9; g.beginPath(); g.moveTo(-70, 0); g.lineTo(-50, -330); g.moveTo(70, 0); g.lineTo(50, -330); g.stroke();
        g.beginPath(); g.roundRect(-128, -420, 256, 300, 12); g.fillStyle = '#fbf6ea'; g.fill(); g.lineWidth = 6; g.stroke(); g.fillStyle = '#e8352a'; g.fillRect(-128, -420, 256, 58); g.strokeRect(-128, -420, 256, 58);
        g.fillStyle = '#fff'; g.font = '900 40px Inter'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('TO DO', 0, -390);
        for (let i = 0; i < 5; i++) { const yy = -336 + i * 42; g.strokeStyle = CS_INK; g.lineWidth = 4; g.strokeRect(-104, yy, 26, 26); g.strokeStyle = 'rgba(42,74,168,0.75)'; g.lineWidth = 6; g.lineCap = 'round'; g.beginPath(); g.moveTo(-60, yy + 14); g.lineTo(-60 + 110 + hash(i * 3.1) * 50, yy + 14); g.stroke();
            if (i === 4) { g.strokeStyle = '#3a9a5a'; g.lineWidth = 6; g.beginPath(); g.moveTo(-100, yy + 12); g.lineTo(-92, yy + 22); g.lineTo(-74, yy - 4); g.stroke(); }
            else if (hash(i * 9.7 + Math.floor(t * 3)) > 0.5 - 0.4 * wp) { g.fillStyle = '#e8352a'; g.font = '900 30px Inter'; g.fillText('!', 112 - 14, yy + 14); } }
        g.restore();
        // sticky-note tower
        const sway = Math.sin(t * 2.3) * 0.05 + 0.04 * wp * Math.sin(t * 30);
        for (let i = 0; i < 13; i++) { const c = ['#ffd27a', '#ff9ab0', '#7ff0c0', '#9ad0ff'][i % 4]; g.save(); g.translate(10 + Math.sin(i * 0.9 + t * 2.3) * i * 1.6, -24 - i * 21); g.rotate(sway * i * 0.35 + (hash(i * 4.4) - 0.5) * 0.3); g.fillStyle = c; g.strokeStyle = CS_INK; g.lineWidth = 3.5; g.beginPath(); g.rect(-50, -10, 100, 20); g.fill(); g.stroke(); g.fillStyle = csMix(c, '#ffffff', 0.45); g.fillRect(-50, -10, 100, 6); g.restore(); }
        for (const e of m3Recent('whistle_W', t, 1.5)) { const u = (t - e) / 1.5, k = Math.round(e * 7) % 4, c = ['#ffd27a', '#ff9ab0', '#7ff0c0', '#9ad0ff'][k]; g.save(); g.translate(20 + Math.sin(u * 7 + e) * 60 + u * (k % 2 ? 150 : -120), -300 - easeOut(u, 2) * 330); g.rotate(u * 5 + e); g.scale(1, 0.4 + 0.6 * Math.abs(Math.cos(u * 9 + e))); g.globalAlpha = 1 - u * u; g.fillStyle = c; g.strokeStyle = CS_INK; g.lineWidth = 3.5; g.beginPath(); g.rect(-46, -46, 92, 92); g.fill(); g.stroke(); g.strokeStyle = 'rgba(40,40,80,0.6)'; g.lineWidth = 5; for (let j = 0; j < 3; j++) { g.beginPath(); g.moveTo(-30, -22 + j * 20); g.lineTo(30 - j * 14, -22 + j * 20); g.stroke(); } g.restore(); }
        // laundry
        g.save(); g.translate(250, -6); g.fillStyle = '#e8dcc0'; g.strokeStyle = CS_INK; g.lineWidth = 5; for (const [dx, dy, r, c] of [[-40, -96, 44, '#e8603c'], [26, -104, 50, '#7a6ad8'], [-4, -140, 40, '#ffd27a'], [60, -80, 34, '#3a8f8a']]) { g.beginPath(); g.arc(dx, dy + Math.sin(t * 2 + dx) * 2, r, 0, TAU); g.fillStyle = c; g.fill(); g.stroke(); }
        g.beginPath(); g.moveTo(-96, -96); g.lineTo(96, -96); g.lineTo(76, 6); g.lineTo(-76, 6); g.closePath(); g.fillStyle = '#d8a86a'; g.fill(); g.stroke(); g.lineWidth = 3; for (let i = -3; i <= 3; i++) { g.beginPath(); g.moveTo(i * 26, -96); g.lineTo(i * 21, 6); g.stroke(); } g.beginPath(); g.moveTo(-90, -62); g.lineTo(90, -62); g.moveTo(-84, -30); g.lineTo(84, -30); g.stroke();
        g.save(); g.translate(92, -92); g.rotate(0.3 + Math.sin(t * 3) * 0.12); g.fillStyle = '#fbf6ea'; g.lineWidth = 4; g.beginPath(); g.roundRect(-12, 0, 24, 74, 10); g.fill(); g.stroke(); g.fillStyle = '#e8352a'; g.fillRect(-12, 8, 24, 9); g.restore(); g.restore();
        // the half-built model plane on its stand, pieces around it
        g.save(); g.translate(96, 44); g.strokeStyle = CS_INK; g.lineWidth = 5; g.fillStyle = '#c8d0d8'; g.beginPath(); g.moveTo(-70, -30); g.quadraticCurveTo(0, -60, 78, -34); g.quadraticCurveTo(0, -14, -70, -30); g.fill(); g.stroke(); g.fillStyle = '#e8352a'; g.beginPath(); g.moveTo(-10, -40); g.lineTo(-40, -92); g.lineTo(6, -44); g.fill(); g.stroke(); g.setLineDash([9, 8]); g.beginPath(); g.moveTo(10, -30); g.lineTo(44, 14); g.lineTo(74, -30); g.stroke(); g.setLineDash([]);
        g.fillStyle = '#8a5a3a'; g.fillRect(-6, -22, 12, 30); g.strokeRect(-6, -22, 12, 30); g.fillStyle = '#c8d0d8'; for (const [dx, dy, r] of [[-110, 6, 0.4], [-84, 26, 1.2], [124, 14, 2.2]]) { g.save(); g.translate(dx, dy); g.rotate(r); g.fillRect(-16, -5, 32, 10); g.strokeRect(-16, -5, 32, 10); g.restore(); } g.restore();
        // a plant that needed water yesterday
        g.save(); g.translate(-90, 30); g.fillStyle = '#c8603c'; g.strokeStyle = CS_INK; g.lineWidth = 5; g.beginPath(); g.moveTo(-30, -50); g.lineTo(30, -50); g.lineTo(22, 4); g.lineTo(-22, 4); g.closePath(); g.fill(); g.stroke(); g.strokeStyle = '#4f7a3a'; g.lineWidth = 7; for (const sd of [-1, 0.2, 1]) { g.beginPath(); g.moveTo(0, -50); g.quadraticCurveTo(sd * 30, -120, sd * 62, -70 + Math.sin(t * 2 + sd) * 4); g.stroke(); } g.restore();
    },
    // IMAGINED CONVERSATIONS (pluck): two heads that keep talking; every plucked note pops a new speech bubble
    voices(g, t) {
        const pp = m3P('pluck_X', t, 0.14);
        mwRock(g, 300, 230, '#6a6a9a', 71, { c1: '#4a3a88', c2: '#181040' }); m2Glow(g, 0, -200, 420, '#3fe0ff', 0.2 + 0.25 * pp);
        const ev = m3Recent('pluck_X', t, 1.6), n = m3K('pluck_X').filter(e => e <= t).length, turn = n % 2, sp = 0.5 + 0.5 * Math.sin(t * 24), ge = Math.sin(t * 9);
        m2Folk(g, -84, 4, { h: 200, dir: 1, shirt: '#ff8a3c', pants: '#2a3a6a', hair: '#2a1c14', t, talk: turn === 0 ? sp : 0, lean: turn === 0 ? 0.08 : -0.03, armR: turn === 0 ? [-1.5 + ge * 0.4, -2.3 + ge * 0.5] : [0.1, 0.3], armL: [0.2, 0.5] });
        m2Folk(g, 84, 4, { h: 186, dir: -1, shirt: '#c9a0ff', pants: '#3a3250', hair: '#8a4a2a', longHair: 1, t, talk: turn === 1 ? sp : 0, lean: turn === 1 ? 0.08 : -0.03, armR: turn === 1 ? [-1.3 + ge * 0.5, -2.5 + ge * 0.4] : [0.5, 2.0], armL: [0.2, 0.4] });
        ev.forEach(e => { const u = (t - e) / 1.6, id = Math.round(e * 9.07), sd = id % 2 ? 1 : -1, k = backOut(clamp((t - e) / 0.14), 2.4), x = sd * (120 + hash(id) * 90) + sd * u * 60, y = -300 - hash(id * 1.7) * 120 - u * 190, w = 170 + hash(id * 2.9) * 70, h = 104, c = ['#ff8a3c', '#8a5ad8', '#3a8f8a', '#e8352a'][id % 4];
            g.save(); g.translate(x, y); g.rotate(sd * 0.08 + Math.sin(u * 5 + id) * 0.05); g.scale(k, k); g.globalAlpha = clamp((1 - u) * 2.5); g.beginPath(); g.roundRect(-w / 2, -h / 2, w, h, 28); g.fillStyle = '#fbf8f0'; g.fill(); g.strokeStyle = CS_INK; g.lineWidth = 5; g.stroke();
            g.beginPath(); g.moveTo(-sd * 16, h / 2 - 2); g.lineTo(-sd * 44, h / 2 + 36); g.lineTo(-sd * 50, h / 2 - 2); g.fill(); g.stroke(); g.fillStyle = c; g.strokeStyle = c; g.lineWidth = 6; g.lineCap = 'round';
            const kind = id % 4; if (kind === 0) { g.font = '900 64px Inter'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('?!', 0, 4); } else if (kind === 1) for (let i = 0; i < 3; i++) { g.beginPath(); g.arc(-30 + i * 30, Math.sin(t * 12 - i * 1.2) * 8, 9, 0, TAU); g.fill(); }
            else if (kind === 2) { g.font = '900 46px Inter'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('HA HA', 0, 4); } else for (let i = 0; i < 3; i++) { g.beginPath(); for (let x2 = 0; x2 <= (w - 54) * (i === 2 ? 0.6 : 1); x2 += 8) g.lineTo(-w / 2 + 27 + x2, -26 + i * 24 + Math.sin(x2 * 0.3 + i) * 4); g.stroke(); }
            g.restore(); });
    },
    // DISCOVERIES (chip): the observatory; the telescope slews a step on every chip note and throws a beam
    scope(g, t) {
        const cp = m3P('chip_Z', t, 0.22), n = m3K('chip_Z').filter(e => e <= t).length, le = m3Recent('chip_Z', t, 9).pop() ?? 0, st = easeOut(clamp((t - le) / 0.22), 3), ang = -0.95 + 0.26 * ((n - 1 + st) % 4) - 0.3;
        mwRock(g, 400, 280, '#4a5a8a', 83, { c1: '#4a3a88', c2: '#181040' }); m2Glow(g, 0, -260, 480, '#7ff0ff', 0.14 + 0.2 * cp);
        g.strokeStyle = CS_INK; g.lineWidth = 6; g.fillStyle = lgr(g, -170, 0, 170, 0, [[0, '#f2f4fa'], [1, '#9aa6c8']]); g.beginPath(); g.rect(-170, -130, 340, 136); g.fill(); g.stroke();
        g.beginPath(); g.arc(0, -130, 170, Math.PI, TAU); g.closePath(); g.fillStyle = lgr(g, -170, -300, 170, -130, [[0, '#ffffff'], [1, '#8a96c0']]); g.fill(); g.stroke();
        g.fillStyle = '#1a1a40'; g.beginPath(); g.moveTo(-36, -130); g.lineTo(-30, -296); g.lineTo(30, -296); g.lineTo(36, -130); g.closePath(); g.fill(); g.stroke();
        g.fillStyle = '#ffd27a'; g.fillRect(-120, -90, 40, 50); g.strokeRect(-120, -90, 40, 50); g.fillStyle = '#8a5a3a'; g.fillRect(70, -74, 50, 80); g.strokeRect(70, -74, 50, 80);
        g.save(); g.translate(0, -180); g.rotate(ang); g.save(); g.globalCompositeOperation = 'lighter'; g.fillStyle = lgr(g, 0, 0, 0, -900, [[0, col('#bff4ff', 0.18 + 0.5 * cp)], [1, col('#bff4ff', 0)]]); g.beginPath(); g.moveTo(-30, -200); g.lineTo(-170, -900); g.lineTo(170, -900); g.lineTo(30, -200); g.fill(); g.restore();
        g.fillStyle = lgr(g, -34, 0, 34, 0, [[0, '#e8ecf6'], [1, '#6a7498']]); g.beginPath(); g.roundRect(-30, -210, 60, 250, 10); g.fill(); g.stroke(); g.fillStyle = '#ffb45a'; g.fillRect(-36, -214, 72, 26); g.strokeRect(-36, -214, 72, 26); g.fillRect(-34, -60, 68, 16); g.strokeRect(-34, -60, 68, 16); g.restore();
        m2Folk(g, 230, 2, { h: 110, dir: -1, shirt: '#e8603c', pants: '#2a3a6a', hair: '#2a1c14', t, armR: [-1.9 + 0.2 * Math.sin(t * 5), -2.6], armL: [0.2, 0.6] });
        for (let i = 0; i < 9; i++) { const a = hash(i * 3.7) * TAU, tw = 0.5 + 0.5 * Math.sin(t * 6 + i * 2); g.fillStyle = `rgba(255,255,255,${0.4 + 0.6 * tw})`; g.beginPath(); g.arc(Math.cos(a) * 360 + (i - 4) * 20, -420 - hash(i * 1.3) * 260, 4 + 3 * tw + 5 * cp, 0, TAU); g.fill(); }
    },
    // DISCOVERIES: an octopus in a tank (three hearts!), changing colour on every chip note
    octo(g, t) {
        const cp = m3P('chip_Z', t, 0.3), n = m3K('chip_Z').filter(e => e <= t).length, C = ['#ff7aa8', '#ffb45a', '#7ff0c0', '#b48cff'], oc = csMix(C[(n + 3) % 4], C[n % 4], easeOut(1 - cp, 2));
        mwRock(g, 380, 270, '#5a6a9a', 97, { c1: '#4a3a88', c2: '#181040' }); m2Glow(g, 0, -230, 460, oc, 0.22 + 0.25 * cp);
        g.fillStyle = '#3a3250'; g.strokeStyle = CS_INK; g.lineWidth = 6; g.beginPath(); g.roundRect(-250, -40, 500, 50, 10); g.fill(); g.stroke();
        g.save(); g.beginPath(); g.roundRect(-230, -450, 460, 412, 26); g.fillStyle = lgr(g, 0, -450, 0, -40, [[0, '#2a78b8'], [1, '#143a78']]); g.fill(); g.clip();
        g.fillStyle = 'rgba(160,230,255,0.13)'; for (let i = 0; i < 4; i++) { g.beginPath(); g.moveTo(-230 + i * 130 + Math.sin(t + i) * 20, -450); g.lineTo(-150 + i * 130, -450); g.lineTo(-240 + i * 130, -40); g.lineTo(-330 + i * 130, -40); g.fill(); }
        g.fillStyle = '#d8c89a'; g.beginPath(); g.ellipse(0, -30, 260, 40, 0, 0, TAU); g.fill();
        for (const [sx, h] of [[-190, 120], [-160, 90], [180, 140], [205, 100]]) { g.strokeStyle = '#3f9a6a'; g.lineWidth = 12; g.lineCap = 'round'; g.beginPath(); g.moveTo(sx, -40); g.quadraticCurveTo(sx + Math.sin(t * 2 + sx) * 24, -40 - h * 0.5, sx + Math.sin(t * 2.4 + sx) * 16, -40 - h); g.stroke(); }
        const ox = Math.sin(t * 1.3) * 34, oy = -270 + Math.sin(t * 2.6) * 16 - 26 * cp;
        g.lineCap = 'round'; for (let i = 0; i < 8; i++) { const a = -1.25 + i * 0.36, L = 150 + 20 * Math.sin(i * 2.1), ph = t * 4.2 + i * 0.8; g.beginPath(); g.moveTo(ox + Math.sin(a) * 40, oy + 40);
            g.bezierCurveTo(ox + Math.sin(a) * 90 + Math.sin(ph) * 26, oy + 90, ox + Math.sin(a) * L * 1.2 + Math.sin(ph + 1) * 34, oy + 110 + Math.cos(ph) * 14, ox + Math.sin(a) * L * 1.5 + Math.sin(ph + 2) * 40, oy + 150 - Math.abs(Math.cos(a)) * 30 + Math.cos(ph + 1) * 30 * (1 + cp)); g.strokeStyle = CS_INK; g.lineWidth = 27; g.stroke(); g.strokeStyle = i % 2 ? oc : csMix(oc, '#000000', 0.16); g.lineWidth = 19; g.stroke(); }
        g.beginPath(); g.ellipse(ox, oy - 8, 84 * (1 + 0.05 * Math.sin(t * 5)), 94, 0, 0, TAU); g.fillStyle = rgr(g, ox - 24, oy - 44, 8, 120, [[0, csMix(oc, '#ffffff', 0.5)], [1, oc]]); g.fill(); g.strokeStyle = CS_INK; g.lineWidth = 6; g.stroke();
        for (const sd of [-1, 1]) { g.fillStyle = '#fff'; g.beginPath(); g.ellipse(ox + sd * 32, oy + 22, 18, 22, 0, 0, TAU); g.fill(); g.lineWidth = 4; g.stroke(); g.fillStyle = CS_INK; g.beginPath(); g.arc(ox + sd * 32 + Math.sin(t * 1.7) * 6, oy + 26, 9, 0, TAU); g.fill(); }
        g.strokeStyle = CS_INK; g.lineWidth = 4; g.beginPath(); g.arc(ox, oy + 44, 14, 0.2, Math.PI - 0.2); g.stroke();
        for (let i = 0; i < 12; i++) { const u = (t * 0.45 + hash(i * 2.9)) % 1; g.strokeStyle = `rgba(220,250,255,${0.8 * (1 - u)})`; g.lineWidth = 3; g.beginPath(); g.arc(-200 + hash(i * 5.3) * 400 + Math.sin(u * 9 + i) * 10, -50 - u * 390, 5 + hash(i) * 9, 0, TAU); g.stroke(); }
        g.restore(); g.beginPath(); g.roundRect(-230, -450, 460, 412, 26); g.strokeStyle = CS_INK; g.lineWidth = 7; g.stroke(); g.strokeStyle = 'rgba(255,255,255,0.5)'; g.lineWidth = 6; g.beginPath(); g.moveTo(-200, -410); g.lineTo(-200, -230); g.stroke();
        m3Sign(g, 0, -480, '3 HEARTS!', '#e8352a', 34);
    },
    // DISCOVERIES: a volcano cut open; every chip note throws a burst of lava
    volcano(g, t) {
        const cp = m3P('chip_Z', t, 0.25);
        mwRock(g, 420, 280, '#6a5a4a', 109, { c1: '#5a4a88', c2: '#201848' }); m2Glow(g, 0, -330, 480, '#ff6a2a', 0.2 + 0.4 * cp);
        g.strokeStyle = CS_INK; g.lineWidth = 6; g.beginPath(); g.moveTo(-340, 0); g.quadraticCurveTo(-150, -120, -66, -390); g.lineTo(66, -390); g.quadraticCurveTo(150, -120, 340, 0); g.closePath(); g.fillStyle = lgr(g, -340, 0, 340, 0, [[0, '#8a6a52'], [0.5, '#6a4a3a'], [1, '#3a2a2a']]); g.fill(); g.stroke();
        // the cut: layers of rock, the chamber and the conduit
        g.save(); g.beginPath(); g.moveTo(0, 0); g.lineTo(0, -390); g.lineTo(66, -390); g.quadraticCurveTo(150, -120, 340, 0); g.closePath(); g.clip(); g.fillStyle = '#4a2a2a'; g.fillRect(0, -400, 350, 410);
        for (let i = 0; i < 6; i++) { g.strokeStyle = i % 2 ? '#7a4a3a' : '#5a3430'; g.lineWidth = 22; g.beginPath(); g.moveTo(0, -30 - i * 58); g.quadraticCurveTo(140, -50 - i * 52, 340, -10 - i * 40); g.stroke(); }
        const lv = lgr(g, 0, -400, 0, 0, [[0, '#ffd27a'], [0.5, '#ff7a2a'], [1, '#e8352a']]); g.fillStyle = lv; g.beginPath(); g.ellipse(40, -40, 150 + 10 * cp, 56 + 8 * Math.sin(t * 4), 0, 0, TAU); g.fill(); g.beginPath(); g.moveTo(-4, -40); g.lineTo(-4, -400); g.lineTo(34 + 8 * cp, -400); g.quadraticCurveTo(26, -200, 64, -60); g.fill();
        g.fillStyle = 'rgba(255,240,180,0.7)'; for (let i = 0; i < 7; i++) { const u = (t * 0.8 + i / 7) % 1; g.beginPath(); g.arc(10 + Math.sin(i * 3 + t * 3) * 8, -40 - u * 350, 5 + 3 * Math.sin(i), 0, TAU); g.fill(); } g.restore();
        g.strokeStyle = CS_INK; g.lineWidth = 5; g.beginPath(); g.moveTo(0, 0); g.lineTo(0, -390); g.stroke();
        g.fillStyle = '#fbf6ea'; g.beginPath(); g.moveTo(-150, -150); g.lineTo(-120, -210); g.lineTo(-96, -168); g.fill(); g.beginPath(); g.moveTo(-66, -390); g.lineTo(-110, -300); g.lineTo(-84, -320); g.lineTo(-60, -280); g.lineTo(-30, -330); g.lineTo(0, -300); g.lineTo(0, -390); g.fillStyle = 'rgba(255,255,255,0.85)'; g.fill();
        // bursts
        for (const e of m3Recent('chip_Z', t, 1.1)) { const u = t - e; for (let i = 0; i < 12; i++) { const id = e * 31 + i * 7.3, vx = (hash(id) - 0.5) * 520, vy = -520 - hash(id + 1) * 420, x = 16 + vx * u, y = -396 + vy * u + 900 * u * u, r = (7 + hash(id + 2) * 10) * (1 - u / 1.1); if (y > -20) continue;
            g.save(); g.globalCompositeOperation = 'lighter'; g.fillStyle = rgr(g, x, y, 1, r * 3.4, [[0, 'rgba(255,200,90,0.9)'], [1, 'rgba(255,90,20,0)']]); g.fillRect(x - r * 4, y - r * 4, r * 8, r * 8); g.restore(); g.fillStyle = '#fff2c0'; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); } }
        for (let i = 0; i < 6; i++) { const u = (t * 0.4 + i / 6) % 1; g.fillStyle = `rgba(210,200,220,${0.5 * (1 - u)})`; g.beginPath(); g.arc(-20 + Math.sin(u * 4 + i) * 40 - u * 90, -420 - u * 330, 34 + u * 70, 0, TAU); g.fill(); }
        m3Sign(g, 220, -250, 'MAGMA', '#e8352a', 30);
    },
    // DISCOVERIES: the dinosaur skeleton; it turns its skull and snaps on the chip notes
    dino(g, t) {
        const cp = m3P('chip_Z', t, 0.25), bone = '#f6ecd4', bd = '#b8a680';
        mwRock(g, 420, 280, '#7a6a8a', 127, { c1: '#5a4a88', c2: '#201848' }); m2Glow(g, 40, -300, 480, '#ffe2a0', 0.22 + 0.2 * cp);
        g.fillStyle = '#5a3a4a'; g.strokeStyle = CS_INK; g.lineWidth = 6; g.beginPath(); g.roundRect(-300, -46, 600, 56, 10); g.fill(); g.stroke(); g.fillStyle = '#ffd27a'; g.fillRect(-70, -34, 140, 30); g.strokeRect(-70, -34, 140, 30);
        const bn = (pts, w) => { g.lineCap = 'round'; g.lineJoin = 'round'; g.beginPath(); pts.forEach((p, i) => i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])); g.strokeStyle = CS_INK; g.lineWidth = w + 7; g.stroke(); g.strokeStyle = bone; g.lineWidth = w; g.stroke(); };
        const sw = Math.sin(t * 2.2) * 0.05, hip = [-40, -250], sh = [130, -280 + sw * 40];
        // tail, spine, neck (points along curves)
        const tail = []; for (let i = 0; i <= 9; i++) { const u = i / 9; tail.push([hip[0] - u * 300, hip[1] + 30 * u + 120 * u * u + Math.sin(t * 3 - u * 4) * 16 * u]); } bn(tail, 14);
        tail.forEach((p, i) => { if (i % 1 === 0 && i > 0) bn([[p[0], p[1] - 14 + i], [p[0] + 4, p[1] + 16 - i]], 6); });
        bn([hip, [40, -300], sh], 18);
        for (let i = 0; i < 7; i++) { const u = i / 6, x = lerp(hip[0] + 14, sh[0] - 6, u), y = lerp(hip[1], sh[1], u) - Math.sin(u * Math.PI) * 44; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x - 36, y + 80, x + 10 - u * 10, y + 130 - Math.abs(u - 0.5) * 60); g.strokeStyle = CS_INK; g.lineWidth = 13; g.stroke(); g.strokeStyle = bone; g.lineWidth = 7; g.stroke(); }
        for (const [hx, ph, L] of [[hip[0], 0, 1], [hip[0] + 20, 1.6, 1]]) { const k = [hx + 40 + Math.sin(t * 2.2 + ph) * 8, -150], f = [hx - 10 + Math.sin(t * 2.2 + ph) * 6, -60]; bn([[hx, hip[1] + 10], k, f, [f[0] + 60, -48]], 16 * L); }
        bn([[sh[0], sh[1] + 20], [sh[0] + 30, sh[1] + 80], [sh[0] + 60, sh[1] + 70]], 9);
        const na = -0.9 + sw + 0.25 * cp, nk = [sh[0] + Math.cos(na) * 150, sh[1] + Math.sin(na) * 150]; bn([sh, [sh[0] + 50, sh[1] - 80], nk], 14);
        g.save(); g.translate(nk[0], nk[1]); g.rotate(0.25 - 0.5 * cp + sw * 2); const jaw = 0.12 + 0.5 * cp + 0.06 * Math.sin(t * 5);
        g.fillStyle = bone; g.strokeStyle = CS_INK; g.lineWidth = 6; g.save(); g.rotate(jaw); g.beginPath(); g.moveTo(-10, 16); g.lineTo(150, 30); g.lineTo(146, 48); g.lineTo(-4, 50); g.closePath(); g.fill(); g.stroke(); g.fillStyle = '#fff'; for (let i = 0; i < 6; i++) { g.beginPath(); g.moveTo(30 + i * 20, 30); g.lineTo(38 + i * 20, 12); g.lineTo(46 + i * 20, 30); g.fill(); g.stroke(); } g.restore();
        g.fillStyle = bone; g.beginPath(); g.moveTo(-30, -40); g.quadraticCurveTo(40, -80, 120, -40); g.lineTo(168, -10); g.lineTo(160, 22); g.lineTo(-10, 22); g.quadraticCurveTo(-44, 0, -30, -40); g.fill(); g.stroke(); g.fillStyle = '#2a1c40'; g.beginPath(); g.ellipse(30, -22, 20, 17, 0, 0, TAU); g.fill(); g.beginPath(); g.ellipse(120, -16, 12, 9, 0, 0, TAU); g.fill();
        g.fillStyle = '#fff'; for (let i = 0; i < 7; i++) { g.beginPath(); g.moveTo(24 + i * 20, 20); g.lineTo(32 + i * 20, 40); g.lineTo(40 + i * 20, 20); g.fill(); g.stroke(); }
        if (cp > 0.3) { g.save(); g.globalCompositeOperation = 'lighter'; g.fillStyle = rgr(g, 30, -22, 1, 40, [[0, col('#ff8a3c', cp)], [1, col('#ff8a3c', 0)]]); g.fillRect(-20, -70, 100, 100); g.restore(); } g.restore();
        g.strokeStyle = bd; g.lineWidth = 2; m3Sign(g, 0, -19, 'T. REX', '#5a3a2a', 22, '#ffd27a');
        m2Folk(g, 250, 6, { h: 84, dir: -1, shirt: '#3a8f8a', pants: '#3a3250', hair: '#c98a3a', t, armR: [-2.2, -2.8 + 0.2 * Math.sin(t * 8)], armL: [0.3, 0.6] });
    },
    // the miniature classroom whose board is THE board (adChalkBoard): the dive target
    class3(g, t, o = {}) {
        mwRock(g, 440, 300, '#b8845a', 11, { c1: '#5a4a88', c2: '#201848' });
        g.save(); g.beginPath(); g.ellipse(0, 0, 436, 112, 0, 0, TAU); g.clip(); g.strokeStyle = 'rgba(70,40,20,0.35)'; g.lineWidth = 4; for (let i = -8; i <= 8; i++) { g.beginPath(); g.moveTo(i * 34, -120); g.lineTo(i * 64, 120); g.stroke(); } g.restore();
        g.beginPath(); g.roundRect(-400, -520, 800, 502, 14); g.fillStyle = lgr(g, 0, -520, 0, -18, [[0, '#f7e6c6'], [1, '#e2c79c']]); g.fill(); g.strokeStyle = CS_INK; g.lineWidth = 6; g.stroke();
        g.fillStyle = '#b8845a'; g.fillRect(-400, -70, 800, 52); g.strokeRect(-400, -70, 800, 52);
        g.save(); g.beginPath(); g.roundRect(246, -440, 124, 200, 8); g.clip(); g.fillStyle = lgr(g, 0, -440, 0, -240, [[0, '#6ab8ff'], [1, '#d8f0ff']]); g.fillRect(246, -440, 124, 200); g.fillStyle = '#ffffff'; const cx = 246 + ((t * 22) % 200) - 30; ellipse(g, cx, -390, 34, 14); g.fill(); ellipse(g, cx + 26, -400, 24, 14); g.fill(); g.restore();
        g.strokeStyle = '#8a5a3a'; g.lineWidth = 9; g.strokeRect(246, -440, 124, 200); g.lineWidth = 5; g.beginPath(); g.moveTo(308, -440); g.lineTo(308, -240); g.moveTo(246, -340); g.lineTo(370, -340); g.stroke();
        g.beginPath(); g.arc(-356, -468, 28, 0, TAU); g.fillStyle = '#fbf6ea'; g.fill(); g.strokeStyle = CS_INK; g.lineWidth = 5; g.stroke(); g.lineWidth = 3.5; g.beginPath(); g.moveTo(-356, -468); g.lineTo(-356 + Math.sin(t * 3) * 20, -468 - Math.cos(t * 3) * 20); g.moveTo(-356, -468); g.lineTo(-345, -476); g.stroke();
        adChalkBoard(g, M3_BD.x, M3_BD.y, M3_BD.s);
        // the teacher beside the board, tapping the equation with a pointer
        const tap = Math.sin(t * 9) * 0.06; m2Folk(g, -330, -18, { h: 210, dir: 1, shirt: '#3a8f8a', pants: '#3a3250', hair: '#6a3a2a', longHair: 1, t, lean: 0.03, armR: [-1.75 + tap, -1.95 + tap], armL: [0.3, 1.6] });
        g.strokeStyle = CS_INK; g.lineWidth = 5; g.lineCap = 'round'; g.beginPath(); g.moveTo(-290, -252 + tap * 40); g.lineTo(-180, -300 + tap * 120); g.stroke();
        [-250, -40, 170].forEach((x, i) => { const y = 46 + (i === 1 ? 14 : 0); m2Folk(g, x, y - 6, { h: 104, back: 1, shirt: ['#e8603c', '#f2d27a', '#7a6ad8'][i], hair: ['#2a1c14', '#c98a3a', '#4a2c1a'][i], t, armR: i === 0 ? [2.7 + Math.sin(t * 9) * 0.25, 3.0 + Math.sin(t * 9) * 0.35] : null, armL: [0.3, 1.4] });
            g.beginPath(); g.roundRect(x - 66, y - 44, 132, 22, 6); g.fillStyle = '#d8a86a'; g.fill(); g.strokeStyle = CS_INK; g.lineWidth = 4.5; g.stroke(); g.fillStyle = '#8a5a3a'; g.fillRect(x - 56, y - 22, 10, 46); g.fillRect(x + 46, y - 22, 10, 46); g.fillStyle = '#fffaf0'; g.fillRect(x - 30, y - 50, 40, 8); });
        if ((o.glow ?? 1) > 0.01) m2Glow(g, 0, -300, 520, '#ffd9a0', 0.18 * (o.glow ?? 1));
    },
};
const M3_BD = { x: -300, y: -436, s: 0.19 };   // the miniature board (2600 x 1400 logical) inside class3
// ---------------------------------------------------------------- memories: eight snapshots (static, cached)
const _m3Mem = {};
function m3Mem(i) {
    if (_m3Mem[i]) return _m3Mem[i]; const c = mkCanvas(520, 620), g = c.getContext('2d'); g.lineJoin = 'round'; g.lineCap = 'round'; g.strokeStyle = CS_INK; g.lineWidth = 6;
    const sky = (a, b) => { g.fillStyle = lgr(g, 0, 0, 0, 620, [[0, a], [1, b]]); g.fillRect(0, 0, 520, 620); }, ground = (y, c1) => { g.fillStyle = c1; g.beginPath(); g.moveTo(0, y); g.quadraticCurveTo(260, y - 40, 520, y); g.lineTo(520, 620); g.lineTo(0, 620); g.fill(); g.stroke(); };
    const kid = (x, y, h, o) => m2Folk(g, x, y, Object.assign({ h, t: 0 }, o));
    if (i === 0) { sky('#3a2a6a', '#7a4a8a'); g.fillStyle = '#8a5a3a'; g.fillRect(0, 470, 520, 150); g.strokeRect(-10, 470, 540, 160); g.fillStyle = '#fbf6ea'; g.beginPath(); g.roundRect(130, 330, 260, 150, 16); g.fill(); g.stroke(); g.fillStyle = '#ff9ab0'; g.beginPath(); g.roundRect(130, 330, 260, 46, 16); g.fill(); g.stroke();
        for (let k = 0; k < 6; k++) { const x = 160 + k * 40; g.fillStyle = ['#7ff0ff', '#ffd27a', '#c9a0ff'][k % 3]; g.fillRect(x - 6, 270, 12, 62); g.strokeRect(x - 6, 270, 12, 62); g.fillStyle = '#ffb45a'; g.beginPath(); g.ellipse(x, 250, 10, 18, 0, 0, TAU); g.fill(); g.fillStyle = rgr(g, x, 250, 2, 70, [[0, 'rgba(255,220,140,0.6)'], [1, 'rgba(255,220,140,0)']]); g.fillRect(x - 70, 180, 140, 140); }
        for (let k = 0; k < 5; k++) { g.fillStyle = ['#e8352a', '#3fe0ff', '#ffd27a', '#7ff0c0', '#c9a0ff'][k]; g.beginPath(); g.ellipse(60 + k * 100, 90 + (k % 2) * 50, 38, 48, 0, 0, TAU); g.fill(); g.stroke(); g.lineWidth = 3; g.beginPath(); g.moveTo(60 + k * 100, 138 + (k % 2) * 50); g.lineTo(70 + k * 100, 260); g.stroke(); g.lineWidth = 6; } }
    else if (i === 1) { sky('#58c8ff', '#d8f4ff'); g.fillStyle = '#fff6c0'; g.beginPath(); g.arc(400, 110, 60, 0, TAU); g.fill(); g.fillStyle = '#2a8ad8'; g.fillRect(0, 300, 520, 120); g.strokeRect(-10, 300, 540, 130); g.strokeStyle = '#fff'; for (let k = 0; k < 4; k++) { g.beginPath(); g.moveTo(40 + k * 120, 340 + (k % 2) * 30); g.quadraticCurveTo(80 + k * 120, 325 + (k % 2) * 30, 120 + k * 120, 340 + (k % 2) * 30); g.stroke(); } g.strokeStyle = CS_INK; ground(430, '#f2d89a');
        g.fillStyle = '#e8c07a'; g.beginPath(); g.moveTo(250, 520); g.lineTo(270, 420); g.lineTo(300, 420); g.lineTo(300, 380); g.lineTo(340, 380); g.lineTo(340, 420); g.lineTo(370, 420); g.lineTo(390, 520); g.closePath(); g.fill(); g.stroke(); g.fillStyle = '#e8352a'; g.beginPath(); g.moveTo(320, 380); g.lineTo(320, 330); g.lineTo(356, 346); g.lineTo(320, 360); g.fill(); g.stroke(); kid(140, 540, 150, { shirt: '#ffd27a', pants: '#e8352a', armR: [-1.2, -1.8] }); }
    else if (i === 2) { sky('#ffb45a', '#ffe2a0'); ground(470, '#8a8a9a'); g.save(); g.translate(300, 450); g.rotate(1.1); g.lineWidth = 9; for (const x of [-70, 70]) { g.beginPath(); g.arc(x, 0, 48, 0, TAU); g.stroke(); } g.strokeStyle = '#e8352a'; g.beginPath(); g.moveTo(-70, 0); g.lineTo(-10, -60); g.lineTo(50, -60); g.lineTo(70, 0); g.moveTo(-10, -60); g.lineTo(10, 0); g.lineTo(-70, 0); g.stroke(); g.restore(); g.strokeStyle = CS_INK; g.lineWidth = 6;
        kid(150, 520, 140, { shirt: '#3a8f8a', pants: '#2a3a6a', armR: [0.9, 2.2], lean: 0.2 }); g.fillStyle = '#e8352a'; g.beginPath(); g.arc(170, 480, 9, 0, TAU); g.fill(); g.fillStyle = '#ffd27a'; for (const [x, y] of [[90, 330], [210, 310], [150, 290]]) { g.beginPath(); for (let k = 0; k < 10; k++) { const a = k * Math.PI / 5, r = k % 2 ? 9 : 22; g.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r); } g.closePath(); g.fill(); g.stroke(); } }
    else if (i === 3) { sky('#9ad0ff', '#eef8ff'); ground(480, '#ffffff'); g.fillStyle = '#fff'; for (const [y, r] of [[430, 80], [320, 58], [240, 40]]) { g.beginPath(); g.arc(260, y, r, 0, TAU); g.fill(); g.stroke(); } g.fillStyle = '#ff8a3c'; g.beginPath(); g.moveTo(262, 240); g.lineTo(320, 250); g.lineTo(262, 256); g.fill(); g.stroke(); g.fillStyle = CS_INK; for (const x of [246, 274]) { g.beginPath(); g.arc(x, 228, 5, 0, TAU); g.fill(); } g.fillStyle = '#e8352a'; g.fillRect(214, 268, 92, 20); g.strokeRect(214, 268, 92, 20);
        g.fillStyle = '#fff'; for (let k = 0; k < 40; k++) { g.beginPath(); g.arc(hash(k * 3.1) * 520, hash(k * 7.7) * 460, 3 + hash(k) * 4, 0, TAU); g.fill(); } kid(420, 540, 130, { shirt: '#7a6ad8', pants: '#3a3250', dir: -1, armR: [-1.6, -2.2] }); }
    else if (i === 4) { sky('#7fd8a0', '#d8f8c0'); ground(450, '#6aa84f'); kid(130, 530, 150, { shirt: '#e8603c', pants: '#2a3a6a', armR: [-1.9, -2.4] }); g.fillStyle = '#f2e2c4'; g.save(); g.translate(360, 430); g.beginPath(); g.ellipse(0, 0, 64, 32, -0.2, 0, TAU); g.fill(); g.stroke(); g.beginPath(); g.arc(62, -34, 28, 0, TAU); g.fill(); g.stroke(); g.fillStyle = '#8a5a3a'; g.beginPath(); g.ellipse(52, -56, 10, 22, -0.5, 0, TAU); g.fill(); g.lineWidth = 12; g.beginPath(); g.moveTo(-60, -10); g.quadraticCurveTo(-96, -50, -84, -70); g.moveTo(-30, 24); g.lineTo(-44, 70); g.moveTo(30, 22); g.lineTo(50, 66); g.stroke(); g.restore(); g.lineWidth = 6; g.fillStyle = '#ffd27a'; g.beginPath(); g.arc(250, 250, 22, 0, TAU); g.fill(); g.stroke(); }
    else if (i === 5) { sky('#141a4a', '#3a2a6a'); ground(520, '#1a1a3a'); for (const [x, y, c] of [[150, 190, '#ff6ab0'], [360, 140, '#7ff0ff'], [270, 300, '#ffd27a']]) { g.strokeStyle = c; g.lineWidth = 6; for (let k = 0; k < 14; k++) { const a = k / 14 * TAU; g.beginPath(); g.moveTo(x + Math.cos(a) * 24, y + Math.sin(a) * 24); g.lineTo(x + Math.cos(a) * 96, y + Math.sin(a) * 96); g.stroke(); } g.fillStyle = rgr(g, x, y, 4, 130, [[0, col(c, 0.5)], [1, col(c, 0)]]); g.fillRect(x - 130, y - 130, 260, 260); } g.strokeStyle = CS_INK; kid(200, 570, 120, { back: 1, shirt: '#e8603c', hair: '#2a1c14', armR: [2.6, 3.0] }); kid(300, 574, 170, { back: 1, shirt: '#3a8f8a', hair: '#6a3a2a' }); }
    else if (i === 6) { sky('#1e1250', '#5a3a7a'); ground(470, '#3f6a4a'); g.fillStyle = '#e8603c'; g.beginPath(); g.moveTo(60, 470); g.lineTo(190, 250); g.lineTo(320, 470); g.closePath(); g.fill(); g.stroke(); g.fillStyle = '#3a2a4a'; g.beginPath(); g.moveTo(160, 470); g.lineTo(190, 380); g.lineTo(220, 470); g.fill(); g.stroke(); g.fillStyle = rgr(g, 400, 450, 4, 170, [[0, 'rgba(255,190,90,0.7)'], [1, 'rgba(255,190,90,0)']]); g.fillRect(230, 280, 340, 340); g.fillStyle = '#ffb45a'; g.beginPath(); g.moveTo(370, 480); g.quadraticCurveTo(360, 420, 400, 380); g.quadraticCurveTo(440, 420, 430, 480); g.fill(); g.stroke(); g.lineWidth = 10; g.beginPath(); g.moveTo(350, 490); g.lineTo(450, 470); g.moveTo(350, 470); g.lineTo(450, 490); g.stroke(); g.lineWidth = 6; g.fillStyle = '#fff'; for (let k = 0; k < 30; k++) { g.beginPath(); g.arc(hash(k * 2.3) * 520, hash(k * 5.9) * 240, 2 + hash(k) * 3, 0, TAU); g.fill(); } }
    else { sky('#ffd9a0', '#fff2d8'); ground(520, '#b8b8c8'); g.fillStyle = '#e2c79c'; g.fillRect(120, 140, 330, 390); g.strokeRect(120, 140, 330, 390); g.fillStyle = '#d8503c'; g.beginPath(); g.moveTo(90, 150); g.lineTo(285, 50); g.lineTo(480, 150); g.closePath(); g.fill(); g.stroke(); g.fillStyle = '#8a5a3a'; g.beginPath(); g.roundRect(230, 350, 110, 180, [50, 50, 0, 0]); g.fill(); g.stroke(); g.fillStyle = '#bfe6ff'; for (const x of [150, 370]) { g.fillRect(x, 220, 60, 70); g.strokeRect(x, 220, 60, 70); } g.fillStyle = '#fbf6ea'; g.beginPath(); g.arc(285, 200, 34, 0, TAU); g.fill(); g.stroke(); g.lineWidth = 4; g.beginPath(); g.moveTo(285, 200); g.lineTo(285, 176); g.moveTo(285, 200); g.lineTo(302, 208); g.stroke(); g.lineWidth = 6; kid(110, 580, 130, { back: 1, shirt: '#4d918c', hair: '#5a3620' }); g.fillStyle = '#e8352a'; g.beginPath(); g.roundRect(86, 470, 48, 60, 10); g.fill(); g.stroke(); }
    g.fillStyle = lgr(g, 0, 0, 520, 620, [[0, 'rgba(255,240,210,0.22)'], [0.5, 'rgba(255,240,210,0)'], [1, 'rgba(60,30,90,0.25)']]); g.fillRect(0, 0, 520, 620);
    return (_m3Mem[i] = c);
}
function m3FrameDraw(ctx, S, t, A, w) {
    if (t < w.bell) return; const sc = S.sc * (0.6 + 0.4 * backOut(clamp((t - w.bell) / 0.16), 2.4)), a = A * clamp((t - w.bell) / 0.05) * clamp((5.5 - S.sc) / 2), film = clamp((0.95 - S.sc) / 0.4), ring = Math.exp(-(t - w.bell) / 0.22);
    if (a <= 0.01) return;
    ctx.save(); ctx.translate(S.x, S.y); ctx.rotate(w.rot + Math.sin(t * 2 + w.m) * 0.015); ctx.scale(sc, sc);
    if (film > 0.01) { ctx.globalAlpha = a * film * 0.92; ctx.drawImage(m3Mem(w.m), -260, -310); }
    ctx.globalAlpha = a; ctx.beginPath(); ctx.roundRect(-304, -354, 608, 790, 16); ctx.rect(-260, -310, 520, 620); ctx.fillStyle = lgr(ctx, -300, -350, 300, 430, [[0, '#fffdf4'], [1, '#e6dcc8']]); ctx.fill('evenodd'); ctx.strokeStyle = CS_INK; ctx.lineWidth = 6; ctx.stroke();
    ctx.fillStyle = 'rgba(60,50,90,0.55)'; ctx.font = 'italic 600 44px Georgia'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(['7th birthday', 'the sea', 'first bike', 'snow day', 'Biscuit', 'New Year', 'camping', 'first day'][w.m], 0, 374);
    if (ring > 0.02) { ctx.globalCompositeOperation = 'lighter'; ctx.strokeStyle = col('#ffe9b0', 0.9 * ring); ctx.lineWidth = 14 + 40 * ring; ctx.strokeRect(-282, -332, 564, 746); }
    ctx.restore();
}
// ---------------------------------------------------------------- the giant ringed planet (three depth planes: front arc, body, back arc)
function m3RingArc(ctx, S, t, A, front) {
    const a = A * clamp((S.sc - 0.08) / 0.1) * clamp((7 - S.sc) / 3); if (a <= 0.01) return; const fl = pulseAt([17.647], t, 0.3);
    ctx.save(); ctx.translate(S.x, S.y); ctx.rotate(-0.2); ctx.scale(S.sc, S.sc); ctx.globalAlpha = a; ctx.lineCap = 'butt';
    const a0 = front ? 0.02 : Math.PI + 0.02, a1 = front ? Math.PI - 0.02 : TAU - 0.02;
    [[760, 60, '#ffd9a0', 0.8], [690, 34, '#c9a0ff', 0.7], [640, 22, '#7ff0ff', 0.65], [590, 40, '#ff9ab0', 0.55], [840, 14, '#ffffff', 0.5]].forEach(([R, w, c, al]) => { ctx.strokeStyle = col(csMix(c, '#ffffff', 0.5 * fl), al * (front ? 1 : 0.7)); ctx.lineWidth = w; ctx.beginPath(); ctx.ellipse(0, 0, R, R * 0.3, 0, a0, a1); ctx.stroke(); });
    for (let i = 0; i < 26; i++) { const an = hash(i * 3.3) * TAU + t * (0.5 + hash(i) * 0.4), sn = Math.sin(an); if ((sn > 0) !== front) continue; const R = 600 + hash(i * 7.1) * 230, r = 6 + hash(i * 1.9) * 13; ctx.fillStyle = ['#fff6dc', '#bfe6ff', '#e8d0ff'][i % 3]; ctx.strokeStyle = 'rgba(24,16,60,0.8)'; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.arc(Math.cos(an) * R, sn * R * 0.3, r, 0, TAU); ctx.fill(); ctx.stroke(); }
    if (fl > 0.02) { ctx.globalCompositeOperation = 'lighter'; ctx.strokeStyle = col('#fff2d0', 0.8 * fl); ctx.lineWidth = 30 + 60 * fl; ctx.beginPath(); ctx.ellipse(0, 0, 720, 216, 0, a0, a1); ctx.stroke(); }
    ctx.restore();
}
function m3PlanetBody(ctx, S, t, A) {
    const a = A * clamp((S.sc - 0.08) / 0.1) * clamp((6 - S.sc) / 2.5); if (a <= 0.01) return; const R = 330, cp = m3P('chip_Z', t, 0.3);
    ctx.save(); ctx.translate(S.x, S.y); ctx.scale(S.sc, S.sc); ctx.globalAlpha = a;
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = rgr(ctx, 0, 0, R * 0.8, R * 2.2, [[0, col('#ff9a5a', 0.3 + 0.2 * cp)], [1, col('#ff9a5a', 0)]]); ctx.fillRect(-R * 2.2, -R * 2.2, R * 4.4, R * 4.4); ctx.restore();
    ctx.beginPath(); ctx.arc(0, 0, R, 0, TAU); ctx.fillStyle = rgr(ctx, -R * 0.4, -R * 0.45, R * 0.1, R * 1.45, [[0, '#ffd9a0'], [0.45, '#ff8a5a'], [1, '#6a2a7a']]); ctx.fill(); ctx.strokeStyle = 'rgba(24,16,60,0.95)'; ctx.lineWidth = 6; ctx.stroke();
    ctx.save(); ctx.clip(); ctx.rotate(-0.2);
    [[-220, 50, '#c9508a', 0.5], [-130, 70, '#ffb45a', 0.55], [-30, 44, '#8a4dff', 0.4], [60, 80, '#ff6a5a', 0.45], [170, 60, '#5a2a8a', 0.5], [250, 50, '#ffd27a', 0.35]].forEach(([y, h, c, al], i) => { ctx.fillStyle = col(c, al); ctx.beginPath(); ctx.moveTo(-R, y); for (let x = -R; x <= R; x += 30) ctx.lineTo(x, y + Math.sin(x * 0.012 + t * (0.8 + i * 0.2) + i) * 12); for (let x = R; x >= -R; x -= 30) ctx.lineTo(x, y + h + Math.sin(x * 0.014 - t * 0.7 + i * 2) * 10); ctx.fill(); });
    { const sx = ((t * 40) % (2.6 * R)) - 1.3 * R; ctx.fillStyle = 'rgba(255,240,220,0.75)'; ctx.beginPath(); ctx.ellipse(sx, 90, 70, 34, 0, 0, TAU); ctx.fill(); ctx.strokeStyle = 'rgba(200,80,90,0.8)'; ctx.lineWidth = 6; ctx.beginPath(); ctx.ellipse(sx, 90, 44, 20, 0, 0, TAU); ctx.stroke(); }
    ctx.rotate(0.2); ctx.fillStyle = rgr(ctx, R * 0.55, R * 0.6, R * 0.2, R * 1.5, [[0, 'rgba(20,8,60,0.75)'], [1, 'rgba(20,8,60,0)']]); ctx.fillRect(-R, -R, 2 * R, 2 * R); ctx.fillStyle = rgr(ctx, -R * 0.45, -R * 0.5, 2, R * 0.7, [[0, 'rgba(255,255,255,0.4)'], [1, 'rgba(255,255,255,0)']]); ctx.fillRect(-R, -R, 2 * R, 2 * R); ctx.restore();
    ctx.restore();
}
// ---------------------------------------------------------------- the worlds of the flight
const M3_HALO = { tasks: '#7ff0ff', voices: '#3fe0ff', scope: '#9ad0ff', octo: '#ff7aa8', volcano: '#ff7a3c', dino: '#ffe2a0', child: '#ffd27a', city: '#58c8ff' };
const M3_WORLDS = (() => {
    const L = M2_W.slice(2).map(([key, Tp, X, Y, k, halo], j) => ({ key, i: j + 2, Dp: M2.V * Tp, X, Y, k, halo, scene: M2_SCENE[key], sharp: key === 'note' }));
    const add = (key, Tp, X, Y, k, o = {}) => L.push(Object.assign({ key, i: L.length + 3, Dp: m3Dist(Tp), X, Y, k, halo: M3_HALO[key] || '#b48cff', scene: M3_SCENE[key] || M2_SCENE[key] }, o));
    add('tasks', 17.02, -300, -150, 0.8); add('voices', 17.42, 330, -240, 0.72);
    add('ringF', 17.62, 150, -520, 1, { draw: (c, S, t, A) => m3RingArc(c, S, t, A, true), light: '#ffd9a0' });
    add('planet', 17.9, 150, -520, 1, { draw: m3PlanetBody, light: '#ff9a5a' });
    add('ringB', 18.16, 150, -520, 1, { draw: (c, S, t, A) => m3RingArc(c, S, t, A, false) });
    add('scope', 18.5, -310, -150, 0.8); add('octo', 19.02, 310, -120, 0.8); add('volcano', 19.5, -320, -130, 0.8); add('dino', 20.02, 320, -180, 0.8);
    add('city', 20.34, -640, 250, 0.85); add('city', 20.34, 640, 250, 0.85, { tOff: 3.7 });
    M3_FR.forEach(f => add('frame', f.Tp, f.X, f.Y, 1, Object.assign({ draw: m3FrameDraw, light: '#ffe9b0' }, f)));
    add('voices', 21.3, -400, -80, 0.7, { fade: 1 }); add('child', 21.38, 470, 40, 0.7, { fade: 1 });
    return L;
})();
function m3DrawWorld(ctx, w, S, t, A) {
    const sc = S.sc; if (w.draw) { if (sc < 0.07 || sc > 9) return; w.draw(ctx, S, t, A, w); return; }
    if (sc > 5 || sc < 0.1) return;
    const a = clamp((sc - 0.1) / 0.1) * clamp((4.6 - sc) / 1.4) * A, near = Math.max(0, sc - 1.3), blur = w.sharp ? 0 : near * 7 + (sc < 0.4 ? 1.2 : 0); if (a <= 0.005) return;
    const fn = c => { c.save(); c.translate(S.x, S.y); c.scale(sc * w.k, sc * w.k); c.rotate(Math.sin(t * 0.7 + w.i) * 0.02); c.lineJoin = 'round'; w.scene(c, t + (w.tOff || 0)); c.restore(); };
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; const hr = 520 * sc * w.k; ctx.fillStyle = rgr(ctx, S.x, S.y - 150 * sc * w.k, 10, hr, [[0, col(w.halo, 0.2 * a)], [0.5, col(w.halo, 0.06 * a)], [1, col(w.halo, 0)]]); ctx.fillRect(S.x - hr, S.y - 150 * sc * w.k - hr, hr * 2, hr * 2); ctx.restore();
    if (blur > 0.5 || a < 0.995) csAlphaGroup(ctx, 'm3W', a, fn, `blur(${Math.min(16, blur).toFixed(1)}px)`); else fn(ctx);
    if (sc < 0.6) { ctx.save(); ctx.fillStyle = rgr(ctx, S.x, S.y - 150 * sc * w.k, 10, hr * 0.9, [[0, `rgba(70,56,170,${0.34 * (0.6 - sc) / 0.5 * A})`], [1, 'rgba(70,56,170,0)']]); ctx.fillRect(S.x - hr, S.y - 150 * sc * w.k - hr, hr * 2, hr * 2); ctx.restore(); }
}
// ---------------------------------------------------------------- the rocket that steals him (screen-space path)
const M3_RK = { x: m3Curve([[16.0, 600], [16.16, 380], [16.3, 470], [16.4, 820], [16.5, 1180], [16.66, 1150], [16.9, 900], [17.25, 760], [17.62, 700]]), y: m3Curve([[16.0, 250], [16.16, 420], [16.3, 700], [16.4, 930], [16.5, 1020], [16.66, 760], [16.9, 560], [17.25, 440], [17.62, 380]]),
    s: m3Curve([[16.0, 0.03], [16.16, 0.2], [16.3, 0.8], [16.4, 1.5], [16.5, 1.7], [16.66, 0.9], [16.9, 0.36], [17.25, 0.15], [17.62, 0.05]]) };
function m3RocketAt(t) { return { x: M3_RK.x(t), y: M3_RK.y(t), s: Math.max(0.02, M3_RK.s(t)) }; }
function m3Rocket(ctx, t, front) {
    if (t < 16.0 || t > 17.66) return; const R = m3RocketAt(t); if ((R.s > 0.75) !== front) return; const R2 = m3RocketAt(t - 0.012), ang = Math.atan2(R.y - R2.y, R.x - R2.x), a = clamp((t - 16.0) / 0.08) * clamp((17.66 - t) / 0.08);
    ctx.save(); ctx.globalAlpha = a; ctx.globalCompositeOperation = 'lighter'; ctx.lineCap = 'round';
    for (let k = 26; k >= 1; k--) { const tk = t - k * 0.012; if (tk < 16.0) continue; const P = m3RocketAt(tk), Q = m3RocketAt(tk + 0.012), u = k / 26; ctx.strokeStyle = col(csMix('#fff2c0', '#ff6a2a', u), 0.5 * (1 - u)); ctx.lineWidth = 60 * P.s * (1 - u * 0.6) + 2; ctx.beginPath(); ctx.moveTo(P.x, P.y); ctx.lineTo(Q.x, Q.y); ctx.stroke(); }
    for (let k = 0; k < 16; k++) { const tk = t - 0.02 - hash(k * 5.1) * 0.5; if (tk < 16.0) continue; const P = m3RocketAt(tk), age = t - tk, r = (3 + hash(k) * 5) * (0.5 + P.s); ctx.fillStyle = col('#ffe2a0', 0.9 * (1 - age / 0.52)); ctx.beginPath(); ctx.arc(P.x + (hash(k * 2.3) - 0.5) * 160 * P.s * age * 4, P.y + (hash(k * 3.7) - 0.5) * 160 * P.s * age * 4 + 60 * age * age, r, 0, TAU); ctx.fill(); }
    ctx.fillStyle = rgr(ctx, R.x, R.y, 4, 300 * R.s + 30, [[0, 'rgba(255,230,170,0.55)'], [1, 'rgba(255,160,60,0)']]); ctx.fillRect(R.x - 400 * R.s - 40, R.y - 400 * R.s - 40, 800 * R.s + 80, 800 * R.s + 80);
    ctx.globalCompositeOperation = 'source-over'; ctx.translate(R.x, R.y); ctx.rotate(ang); ctx.scale(R.s, R.s); if (R.s > 1.1) ctx.filter = `blur(${((R.s - 1.1) * 7).toFixed(1)}px)`; ctx.lineJoin = 'round';
    ctx.fillStyle = lgr(ctx, -210, 0, -70, 0, [[0, 'rgba(255,120,40,0)'], [0.6, '#ffb45a'], [1, '#fff6d0']]); ctx.beginPath(); ctx.moveTo(-70, -30); ctx.quadraticCurveTo(-150 - 30 * Math.sin(t * 60), 0, -230 - 20 * Math.sin(t * 47), 0); ctx.quadraticCurveTo(-150, 0, -70, 30); ctx.fill();
    ctx.strokeStyle = CS_INK; ctx.lineWidth = 6; ctx.fillStyle = '#e8352a'; for (const sd of [-1, 1]) { ctx.beginPath(); ctx.moveTo(-40, sd * 30); ctx.lineTo(-96, sd * 78); ctx.lineTo(-74, sd * 26); ctx.closePath(); ctx.fill(); ctx.stroke(); }
    ctx.beginPath(); ctx.moveTo(110, 0); ctx.bezierCurveTo(60, -52, -30, -46, -76, -34); ctx.lineTo(-76, 34); ctx.bezierCurveTo(-30, 46, 60, 52, 110, 0); ctx.fillStyle = lgr(ctx, 0, -46, 0, 46, [[0, '#ffffff'], [0.6, '#dfe6f2'], [1, '#8a96b8']]); ctx.fill(); ctx.stroke();
    ctx.save(); ctx.clip(); ctx.fillStyle = '#e8352a'; ctx.fillRect(56, -60, 80, 120); ctx.fillRect(-80, -60, 22, 120); ctx.restore(); ctx.beginPath(); ctx.arc(10, 0, 19, 0, TAU); ctx.fillStyle = '#58c8ff'; ctx.fill(); ctx.lineWidth = 5; ctx.stroke(); ctx.fillStyle = 'rgba(255,255,255,0.7)'; ctx.beginPath(); ctx.arc(4, -6, 6, 0, TAU); ctx.fill();
    ctx.restore();
}
// ---------------------------------------------------------------- Theo in the mind (shared by the three shots)
function m3InvBody(x, y, s, ex, P) {   // a screen point -> the figure's own space (so a hand lands where it should after adBody)
    const lean = ex.lean || 0, px = x, py = y + 620 * s, qx = P[0] - px - (ex.bodyDx || 0) * s, qy = P[1] - py - (ex.bodyDy || 0) * s, c = Math.cos(-lean), sn = Math.sin(-lean), sq = ex.squash || 0;
    return [px + (qx * c - qy * sn) / (1 + sq * 0.5), py + (qx * sn + qy * c) / (1 - sq)];
}
const m3Act = csActor(csKeys([
    [15.0, { yaw: 0.04, pitch: -0.32, roll: 0, lookX: 0.04, lookY: -0.9, smile: 0, sad: 0.5, browUp: 0.7, browIn: 0.8, wide: 0.8, jaw: 0.3, oh: 0.35, headDx: 0, cheek: 0, press: 0, tense: 0, squint: 0, browUpR: 0 }],
    [15.24, { pitch: -0.2, jaw: 0.06, oh: 0, press: 0.5, browIn: 0.9, browUp: 0.35, sad: 0.2, wide: 0.35 }, 'io'],                       // he gathers himself
    [15.66, { yaw: 0.12, pitch: -0.4, roll: 0.05, lookX: 0.14, lookY: -0.95, press: 0.6, tense: 0.4, browUp: 0.5, browIn: 0.7, wide: 0.5, squint: 0.1, sad: 0.1, headDx: 6 }, 'io'],
    [16.12, { pitch: -0.45, press: 0.75, tense: 0.6, squint: 0.3, browIn: 0.9 }, 'io'], [16.3, { pitch: -0.46 }, 'l'],
    [16.34, { lookX: 0.2, lookY: 0.1 }, 's'],                                                                                            // the rocket crosses his eyeline
    [16.5, { yaw: 0.34, pitch: -0.02, roll: 0.07, lookX: 0.72, lookY: 0.1, wide: 1, browUp: 1, browIn: 0, sad: 0, press: 0, tense: 0, squint: 0, jaw: 0.36, oh: 0.35, smile: 0.25, headDx: 14 }, 'io'],
    [16.9, { yaw: 0.3, pitch: -0.14, lookX: 0.6, lookY: -0.4, smile: 0.65, cheek: 0.5, jaw: 0.26, oh: 0.1, wide: 0.7 }, 'io'],
    [17.1, { lookX: 0.56, lookY: -0.45 }, 'io'], [17.14, { lookX: -0.2, lookY: -0.2 }, 's'], [17.3, { yaw: 0.16, lookX: 0.5, lookY: -0.5 }, 'io'],
    [17.42, { lookX: 0.2, lookY: -0.85 }, 's'],
    [17.62, { yaw: 0.1, pitch: -0.4, roll: 0, lookX: 0.14, lookY: -0.9, jaw: 0.42, oh: 0.5, wide: 1, browUp: 1, smile: 0.2, cheek: 0.2, headDx: 4 }, 'io'],
    [17.95, { pitch: -0.5, lookY: -0.95, smile: 0.35 }, 'io'], [18.14, { pitch: -0.4 }, 'io'], [18.18, { lookX: -0.7, lookY: -0.15 }, 's'],
    [18.36, { yaw: -0.32, pitch: -0.08, roll: -0.05, lookX: -0.7, lookY: -0.2, smile: 0.65, cheek: 0.5, jaw: 0.2, oh: 0, wide: 0.6, browUp: 0.7, headDx: -12 }, 'io'],
    [18.7, { yaw: -0.28, lookX: -0.6 }, 'io'], [18.74, { lookX: 0.7, lookY: 0.05 }, 's'],
    [18.92, { yaw: 0.34, pitch: 0, roll: 0.06, lookX: 0.72, lookY: 0.05, smile: 0.8, cheek: 0.7, jaw: 0.32, browUpR: 0.3, wide: 0.7, headDx: 14 }, 'io'],
    [19.06, { yaw: 0.3 }, 'io'], [19.1, { lookX: -0.7, lookY: 0.1 }, 's'],
    [19.26, { yaw: -0.34, pitch: 0.03, roll: -0.06, lookX: -0.72, lookY: 0.1, squint: 0.45, jaw: 0.5, oh: 0.25, smile: 0.6, cheek: 0.6, browUp: 0.9, browUpR: 0, wide: 0.3, headDx: -14 }, 'io'],
    [19.5, { squint: 0.05, wide: 0.7, jaw: 0.3, smile: 0.7 }, 'io'], [19.72, { yaw: -0.26 }, 'io'], [19.76, { lookX: 0.66, lookY: -0.5 }, 's'],
    [19.92, { yaw: 0.3, pitch: -0.26, roll: 0.05, lookX: 0.66, lookY: -0.5, wide: 0.95, jaw: 0.4, oh: 0.4, smile: 0.3, cheek: 0.2, browUp: 1, headDx: 12 }, 'io'],
    [20.24, { yaw: 0.2, lookX: 0.5 }, 'io'], [20.29, { lookX: 0.1, lookY: -0.55 }, 's'],
    [20.46, { yaw: 0.04, pitch: -0.2, roll: 0, lookX: 0.1, lookY: -0.5, smile: 0.4, cheek: 0.35, jaw: 0.1, oh: 0, wide: 0.35, browUp: 0.65, browIn: 0.4, headDx: 0 }, 'io'],
    [20.62, { lookX: -0.4, lookY: -0.3, yaw: -0.08 }, 'io'], [20.8, { lookX: 0.42, lookY: -0.4, yaw: 0.08 }, 'io'], [20.98, { lookX: -0.3, lookY: -0.5, yaw: -0.04, smile: 0.5 }, 'io'],
    [21.14, { lookX: 0, lookY: -0.6 }, 'io'],
    [21.3, { yaw: 0, pitch: -0.3, lookX: 0, lookY: -0.75, smile: 0, cheek: 0, browIn: 0.8, sad: 0.35, jaw: 0.3, oh: 0.35, wide: 0.85, browUp: 0.8 }, 'io']]),
    { blinks: [[16.33, 0.1, 1], [17.15, 0.09, 1], [18.19, 0.1, 1], [18.75, 0.09, 1], [19.11, 0.1, 1], [19.77, 0.1, 1], [20.3, 0.1, 1], [21.16, 0.1, 1]], breath: { rate: 20, amp: 1.2 }, drift: 0.006, lag: 1.8, seed: 41 });
// draws Theo as one group: body + deferred arms + hands (fn) inside adBody, then light painted only on him (lights(c))
function m3Theo(ctx, t, x, y, s, ex, o = {}) {
    const B = adBody(x, y, s, ex), fig = Object.assign({ outfit: 'hoodie', t, twist: (ex.yaw || 0) * 0.5, stringLag: Math.sin(t * 1.6) * 14 - (ex.yaw || 0) * 30 }, o.fig || {});
    csAlphaGroup(ctx, o.key || 'm3Theo', o.alpha ?? 1, c => {
        c.save(); B.apply(c); if (o.under) o.under(c);
        csFig(c, x, y, s, CS_PERS.theo, ex, o.Lt || CS_LT.mind, t, fig);
        if (o.mid) o.mid(c); for (const A of fig.deferred || []) csArm(c, A); if (o.hands) o.hands(c);
        c.restore();
        c.save(); c.globalCompositeOperation = 'source-atop'; if (o.lights) o.lights(c); c.restore();
    }, 'blur(0px)');
}
// ---------------------------------------------------------------- shot 1: the flight
function m3Flight(ctx, t) {
    const C = m3Cam(t), dive = smoother(span(t, 21.1, 21.8)), out = 1 - smoother(span(t, 21.55, 21.82)), outF = 1 - smoother(span(t, 21.36, 21.6));
    const cam = { x: Math.sin(t * 0.5) * 10 * (1 - dive), y: Math.cos(t * 0.4) * 6 * (1 - dive), z: 1 + 0.05 * (1 - dive), r: (Math.sin(t * 0.45) * 0.008 + C.bank) * (1 - dive) };
    // the sky: slowly toward us, sliding a little against the weave
    layer(ctx, cam, 0.25, () => { const z = 1.07 + 0.2 * smoother(span(t, 15, 22)); ctx.save(); ctx.translate(540, 760); ctx.scale(z, z); ctx.rotate(C.bank * 0.5); ctx.translate(-540 - C.cx * 0.1, -760 - C.cy * 0.1); ctx.drawImage(mwSky(), -160, -190); ctx.restore(); });
    layer(ctx, cam, 0.4, () => {
        ctx.save(); ctx.globalAlpha = out; csShafts(ctx, t, [{ x0: 1180, y0: 120, x1: 200, y1: 1500, w0: 60, w1: 380, a: 0.2, col: '#8a4dff' }, { x0: -100, y0: 260, x1: 760, y1: 1700, w0: 50, w1: 320, a: 0.15, col: '#3fe0ff', ph: 2 }, { x0: 700, y0: -100, x1: 480, y1: 1300, w0: 40, w1: 260, a: 0.12 + 0.1 * m3P('whistle_W', t, 0.4), col: '#ff8a3c', ph: 4 }]);
        csDust(ctx, t, { x: -60, y: -60, w: W + 120, h: H + 120, n: 110, seed: 77, a: 0.7 * out, size: 2.4 }); ctx.restore(); });
    // the little solar system from the opening: left behind as we go
    const si = mwIdx('solar'), HS0 = mwIslState(si, t), sysA = 1 - smoother(span(t, 16.5, 17.5));
    if (sysA > 0.01) { const HS = Object.assign({}, HS0, { x: HS0.x - C.cx * 0.45, y: HS0.y - C.cy * 0.45 - 140 * easeIn(span(t, 16.3, 17.5), 2), a: sysA });
        layer(ctx, cam, 0.7, () => { m2Planets(ctx, t, HS, sysA, false); mwIsland(ctx, si, t, { state: HS }); m2Planets(ctx, t, HS, sysA, true); }); }
    const WS = M3_WORLDS.map(w => m3Proj(w, t, C)), order = WS.map((_, i) => i).sort((a, b) => WS[a].sc - WS[b].sc);
    // the classroom at the end of everything: its own exponential dive onto the board
    const cu = span(t, 20.55, 21.94), ce = lerp(cu, smoother(cu), 0.65) * 0.9965 + 0.0035 * span(t, 21.94, 22.04), K1 = 1.5 / M3_BD.s, K = Math.exp(lerp(Math.log(0.055), Math.log(K1), ce));
    const p0 = [540 - C.cx * 0.05 * (1 - ce), 800 - C.cy * 0.05 * (1 - ce)], pc = [M3_BD.x + 1227 * M3_BD.s, M3_BD.y + 700 * M3_BD.s], sx = lerp(p0[0], 540.5, ce), sy = lerp(p0[1], 960, ce);
    const drawClass = () => { if (cu <= 0) return; ctx.save(); ctx.globalAlpha = clamp(cu / 0.12); ctx.translate(sx - pc[0] * K, sy - pc[1] * K); ctx.scale(K, K); ctx.lineJoin = 'round'; M3_SCENE.class3(ctx, t, { glow: 1 - smoother(span(t, 21.3, 21.8)) }); ctx.restore();
        if (K < 0.5) { ctx.save(); ctx.fillStyle = rgr(ctx, sx, sy, 10, 420 * K + 30, [[0, `rgba(70,56,170,${0.4 * clamp((0.5 - K) / 0.4)})`], [1, 'rgba(70,56,170,0)']]); ctx.fillRect(sx - 500 * K - 40, sy - 500 * K - 40, 1000 * K + 80, 1000 * K + 80); ctx.restore(); } };
    layer(ctx, cam, 1, () => { ctx.save(); ctx.translate(M2.vp[0], M2.vp[1]); ctx.rotate(0); ctx.translate(-M2.vp[0], -M2.vp[1]);
        ctx.save(); ctx.globalAlpha = out; m2Debris(ctx, t, false); ctx.restore(); drawClass();
        for (const i of order) if (WS[i].sc <= 1.0) m3DrawWorld(ctx, M3_WORLDS[i], WS[i], t, M3_WORLDS[i].fade ? outF : out);
        m3Rocket(ctx, t, false); ctx.restore(); });
    // ---- Theo
    const T = MW.theo, k0 = smoother(span(t, 15.0, 15.4)), rise = easeInOut(span(t, 15.22, 16.08), 2), sink = easeIn(span(t, 20.16, 20.62), 2.2);
    if (sink < 1) layer(ctx, cam, 1, () => {
        const ex = csMixEx(m2Act(t), m3Act(t), k0), lk = smoother(span(t, 15.0, 15.6)), s = T.s * lerp(1, 0.8, rise) * (1 + 0.25 * sink);
        const NI = M3_WORLDS.findIndex(w => w.key === 'note'), N = WS[NI], RK = m3RocketAt(clamp(t, 16.0, 17.6)), rkK = clamp((t - 16.05) / 0.2) * clamp((16.9 - t) / 0.4);
        ex.yaw = (ex.yaw || 0) * lerp(1, 0.58, k0); ex.headDx = (ex.headDx || 0) * lerp(1, 0.7, k0); ex.wind = 0.3 + 0.08 * Math.sin(t * 1.3) + 0.08 * smoother(span(t, 16.3, 16.8)); ex.hairLag = clamp((ex.hairLag || 0) + C.bank * 160, -16, 16); ex.hairLift = lerp(0.3, 0.12, lk) + 0.1 * Math.sin(t * 1.7); ex.pupil = 0.5 + 0.3 * m3P('kick', t, 0.2);
        // the reach: anticipation (a small dip), the stretch up through the spine, the strain; then the hand left hanging
        const antic = Math.sin(span(t, 15.12, 15.4) * Math.PI), reach = easeInOut(span(t, 15.3, 15.98), 2.2), strain = smoother(span(t, 15.9, 16.28)) * (1 - smoother(span(t, 16.34, 16.6))), gone = smoother(span(t, 16.34, 16.56)), away = easeInOut(span(t, 16.48, 17.0), 2);
        ex.lean = (ex.yaw || 0) * 0.16 + 0.06 * reach * (1 - away) - C.bank * 1.6; ex.bodyDx = (ex.yaw || 0) * 40 + 10 * reach * (1 - away);
        ex.bodyDy = 10 * (1 - k0) + 14 * antic - 22 * reach * (1 - away) - 16 * strain + adWobble(t, 16.36, 3.2, 5) * 10; ex.squash = 0.02 * antic - 0.02 * reach * (1 - away) - 0.02 * strain;
        ex.shoulders = (ex.shoulders || 0) + 0.25 * (1 - k0); ex.shrugR = 0.55 * reach * (1 - away) + 0.2 * strain; ex.trem = 0.3 * strain; ex.roll = (ex.roll || 0) - 0.07 * reach * (1 - away); ex.headDx = (ex.headDx || 0) - 10 * reach * (1 - away);   // the head tips away from the raised arm
        const y = T.y + Math.sin(t * 1.5) * 8 - 172 * rise - 26 * Math.sin(span(t, 19.95, 20.2) * Math.PI) + 1150 * sink, x = T.x + Math.sin(t * 0.9) * 5 - C.bank * 500;
        // the wrist: from hanging at his side, up in an arc, to just short of the notebook's lower edge; after 16.34 it stays where the notebook WAS
        const tn = Math.min(t, 16.33), Nn = m3Proj(M3_WORLDS[NI], tn, m3Cam(tn)), gap = lerp(70, -16, smoother(span(tn, 15.86, 16.3))), hs = s * lerp(1.0, 0.86, reach);
        const tipT = [Nn.x + 190 * Nn.sc, Nn.y + 232 * Nn.sc + gap], hrotT = -0.1, wT = [tipT[0] + Math.sin(hrotT) * -205 * hs, tipT[1] + Math.cos(hrotT) * 205 * hs];
        // an arm of fixed length that grows from his shoulder: what it cannot cover, the body covers by rising
        const LU = 400, LF = 300, maxL = (LU + LF) * s * 0.9, shP = csShoulderPt(x, y, s, CS_PERS.theo, { shrugR: (ex.shoulders || 0) + ex.shrugR, shrugL: ex.shoulders || 0, twist: (ex.yaw || 0) * 0.5 }, 1), up = reach * (1 - away);
        let wF = m3InvBody(x, y, s, ex, wT); for (let it = 0; it < 3; it++) { const d = Math.hypot(wF[0] - shP[0], wF[1] - shP[1]); if (d <= maxL) break; ex.bodyDy -= Math.min(150, (d - maxL) * 1.02) / s * up; wF = m3InvBody(x, y, s, ex, wT); }
        const wR = [x + 430 * s, y + 590 * s], wm = [x + 470 * s, y + 230 * s], u = reach;
        let wx = (1 - u) * (1 - u) * wR[0] + 2 * u * (1 - u) * wm[0] + u * u * wF[0], wy = (1 - u) * (1 - u) * wR[1] + 2 * u * (1 - u) * wm[1] + u * u * wF[1];
        wx += Math.sin(t * 43) * 1.6 * strain + adWobble(t, 16.34, 4, 6) * 12; wy += Math.cos(t * 37) * 1.6 * strain + 26 * gone * (1 - away);
        wx = lerp(wx, wR[0] + 340 * s, away) + Math.sin(away * Math.PI) * 50 * s; wy = lerp(wy, wR[1], away);
        { const dx = wx - shP[0], dy = wy - shP[1], d = Math.hypot(dx, dy); if (d > maxL) { wx = shP[0] + dx / d * maxL; wy = shP[1] + dy / d * maxL; } }
        // the hand continues the forearm (same 2-bone solve as the sleeve, elbow low); at full stretch the wrist extends toward the page,
        // when the reach fails it droops, and on the way down the hand trails behind the falling forearm
        const eA = ik(shP[0], shP[1], wx, wy, LU * s, LF * s, 1), eB = ik(shP[0], shP[1], wx, wy, LU * s, LF * s, -1), eP = eA[0] >= eB[0] ? eA : eB, fore = Math.atan2(wy - eP[1], wx - eP[0]) + Math.PI / 2;
        const dT = ((hrotT - fore + Math.PI * 3) % TAU) - Math.PI, hrot = fore + dT * 0.4 * up + 0.2 * gone * (1 - away) - 0.45 * Math.sin(away * Math.PI);
        const Hh = adOpenArmH(wx, wy, hs, hrot), armOn = t > 15.14;
        const openK = smoother(span(t, 15.6, 15.98)), grasp = 0.6 * smoother(span(t, 16.36, 16.5)) * (1 - smoother(span(t, 16.56, 16.82))) + 0.28 * away, cu0 = lerp(0.55, 0.06, openK) - 0.04 * strain;
        let lxa = 0, lxb = 0.4; M3_WORLDS.forEach((w, i) => { const S = WS[i], k = clamp(1 - Math.abs(Math.log(S.sc)) / 0.9) * (w.draw && !w.light ? 0 : 1); if (k > 0) { lxa += k * clamp((S.x - x) / 400, -1, 1); lxb += k; } }); const lx = lxa / lxb;
        ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = rgr(ctx, x, y - 120, 30, 620, [[0, 'rgba(120,90,255,0.22)'], [1, 'rgba(120,90,255,0)']]); ctx.fillRect(0, 300, W, 1700); ctx.restore();
        m3Theo(ctx, t, x, y, s, ex, {
            Lt: Object.assign({}, CS_LT.mind, { rimK: lerp(1.25, 0.45, lk), rim: csMix('#7ce8ff', '#ffd6b0', lk), k: lerp(0.9, 1.02, lk), amb: csMix('#2a1c58', '#3a2850', lk) }),
            fig: { arms: armOn ? [{ sd: 1, hand: Hh, defer: true, noHand: true, Lu: LU, Lf: LF, bend: 'right' }] : [] },
            hands: c => { if (!armOn) return;
                // cloth: folds bunching in the crook of the elbow and under the armpit as the arm goes up
                { const fk = clamp(up * 1.4), ux = (eP[0] - shP[0]), uy = (eP[1] - shP[1]), ul = Math.hypot(ux, uy) || 1, fx = (wx - eP[0]), fy = (wy - eP[1]), fl2 = Math.hypot(fx, fy) || 1;
                  const bx = -(ux / ul + -fx / fl2), by = -(uy / ul + -fy / fl2), bl = Math.hypot(bx, by) || 1, ix = bx / bl, iy = by / bl;   // toward the inside of the bend
                  c.save(); c.lineCap = 'round'; c.strokeStyle = `rgba(14,48,58,${0.5 * fk})`; c.lineWidth = 3.2 * s;
                  for (let k = -1; k <= 1; k++) { const ox = eP[0] - ix * 34 * s + (ux / ul) * k * 16 * s, oy = eP[1] - iy * 34 * s + (uy / ul) * k * 16 * s; c.beginPath(); c.moveTo(ox, oy); c.quadraticCurveTo(ox + ix * 30 * s - iy * k * 10 * s, oy + iy * 30 * s + ix * k * 10 * s, ox + ix * 62 * s, oy + iy * 62 * s); c.stroke(); }
                  c.lineWidth = 2.8 * s; for (let k = 0; k < 2; k++) { const ax = shP[0] + (ux / ul) * (60 + k * 26) * s, ay = shP[1] + (uy / ul) * (60 + k * 26) * s + 40 * s; c.beginPath(); c.moveTo(ax - 34 * s, ay + 8 * s); c.quadraticCurveTo(ax - 6 * s, ay - 10 * s, ax + 22 * s, ay - 2 * s); c.stroke(); }
                  c.restore(); }
                // a reaching hand: fingers long and only a little apart, index and middle leading, ring and little finger a touch behind;
                // when the page is gone they close on nothing one after another, little finger first
                const g = i => 0.8 * smoother(span(t, 16.34 + (3 - i) * 0.04, 16.47 + (3 - i) * 0.04)) * (1 - smoother(span(t, 16.62, 16.9))) + 0.32 * away;
                adHandOpen(c, wx, wy, hs, hrot, { flip: true, spread: lerp(0.18, 0.4, openK) * (1 - 0.6 * g(1)) + 0.06 * strain, curl: [cu0 + g(0), cu0 * 0.8 + 1.05 * g(1), cu0 + 0.05 + 0.14 * openK + 1.1 * g(2), cu0 + 0.1 + 0.26 * openK + 1.15 * g(3)], thumb: lerp(0.45, 0.72, openK) * (1 - 0.6 * g(0)), thumbCurl: 0.22 + 0.5 * g(0) }); },
            lights: c => {
                if (up > 0.05) { c.fillStyle = rgr(c, x + 165 * s, y + 130 * s, 16, 210 * s, [[0, `rgba(22,12,56,${0.24 * up})`], [1, 'rgba(22,12,56,0)']]); c.fillRect(0, 0, W, H); }   // the raised arm's shadow on his hood and the side of his head
                if (lk > 0.01 && Math.abs(lx) > 0.02) { const sd = Math.sign(lx), a = 0.3 * lk * Math.min(1, Math.abs(lx) * 1.4); c.fillStyle = lgr(c, x + sd * 120 * s, 0, x - sd * 300 * s, 0, [[0, 'rgba(26,14,64,0)'], [1, `rgba(26,14,64,${a})`]]); c.fillRect(0, 0, W, H); c.fillStyle = lgr(c, x - sd * 40 * s, 0, x + sd * 300 * s, 0, [[0, 'rgba(255,214,170,0)'], [1, `rgba(255,214,170,${a * 0.4})`]]); c.fillRect(0, 0, W, H); }
                M3_WORLDS.forEach((w, i) => { const S = WS[i], k = clamp(1 - Math.abs(Math.log(S.sc)) / 0.9) * (w.draw && !w.light ? 0 : 1) * out; if (k <= 0) return; const hc = w.light || w.halo; c.fillStyle = rgr(c, lerp(x, S.x, 0.6), lerp(y - 260, S.y, 0.5), 30, 640, [[0, col(hc, 0.1 * lerp(1, 0.5, lk) * k * (w.key === 'frame' ? 0.5 : 1))], [1, col(hc, 0)]]); c.fillRect(0, 0, W, H); });
                const nk = clamp((N.sc - 0.62) / 0.2) * clamp((2.2 - N.sc) / 1.2) * (0.6 + 0.4 * m3P('whistle_W', t, 0.3)); if (nk > 0.01) { c.fillStyle = rgr(c, N.x, N.y + 100, 60, 900, [[0, col('#ffb070', 0.2 * nk)], [1, col('#ffb070', 0)]]); c.fillRect(0, 0, W, H); }
                if (rkK > 0.01) { c.fillStyle = rgr(c, RK.x, RK.y, 20, 300 + 500 * RK.s, [[0, col('#ffd9a0', 0.42 * rkK)], [1, col('#ffd9a0', 0)]]); c.fillRect(0, 0, W, H); }
                const fl = pulseAt([17.647], t, 0.4); if (fl > 0.02) { c.fillStyle = lgr(c, 0, y - 400, 0, y + 300, [[0, col('#fff2d0', 0.3 * fl)], [1, col('#fff2d0', 0)]]); c.fillRect(0, 0, W, H); }
                c.fillStyle = lgr(c, 0, 1500, 0, H, [[0, 'rgba(20,20,90,0)'], [1, 'rgba(20,20,90,0.55)']]); c.fillRect(0, 1500, W, 420);
            } });
        // the almost: a thread of light between his fingertips and the page
        const al = smoother(span(t, 16.0, 16.26)) * (1 - span(t, 16.3, 16.4)); if (al > 0.01) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; const fx = tipT[0], fy = tipT[1] - gap * 0.5; ctx.fillStyle = rgr(ctx, fx, fy, 2, 90, [[0, col('#fff2d0', 0.75 * al)], [0.3, col('#ffb070', 0.3 * al)], [1, col('#ffb070', 0)]]); ctx.fillRect(fx - 90, fy - 90, 180, 180); ctx.restore(); }
    });
    // what has passed him: big, soft, leaving the frame
    layer(ctx, cam, 1, () => { for (const i of order) if (WS[i].sc > 1.0) m3DrawWorld(ctx, M3_WORLDS[i], WS[i], t, M3_WORLDS[i].fade ? outF : out); m3Rocket(ctx, t, true); ctx.save(); ctx.globalAlpha = out; m2Debris(ctx, t, true); ctx.restore(); });
    if (out > 0.01) layer(ctx, cam, 1.6, () => { csBokeh(ctx, t, { x: -100, y: 900, w: W + 200, h: 1100, n: 8, r: 80, a: 0.1 * out, cols: ['#8a4dff', '#3fe0ff', '#ff8a3c'], seed: 91 }); });
    // speed lines of the dive, then the match frame itself
    const sp = smoother(span(t, 21.15, 21.5)) * out; if (sp > 0.01) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.lineCap = 'round'; for (let i = 0; i < 40; i++) { const a = hash(i * 3.3) * TAU, ph = (t * 2.6 + hash(i * 7.7)) % 1, r0 = 300 + ph * 900, r1 = r0 + 80 + ph * 260; ctx.strokeStyle = col(['#ffe9b0', '#bfe6ff', '#e8d0ff'][i % 3], 0.3 * sp * Math.sin(ph * Math.PI)); ctx.lineWidth = 3 + ph * 6; ctx.beginPath(); ctx.moveTo(540 + Math.cos(a) * r0, 900 + Math.sin(a) * r0 * 1.3); ctx.lineTo(540 + Math.cos(a) * r1, 900 + Math.sin(a) * r1 * 1.3); ctx.stroke(); } ctx.restore(); }
    const mf = smoother(span(t, 21.92, 22.03)); if (mf > 0) { ctx.save(); ctx.globalAlpha = mf; adChalkFrame(ctx); ctx.restore(); }
}
shot(15.0, 22.059, (ctx, u, t) => m3Flight(ctx, t), { post: {
    bloom: t => lerp(0.34 + 0.3 * pulseAt([14.118], t, 0.35) + 0.06 * m3P('kick', t, 0.15) + 0.2 * pulseAt([16.32, 17.647], t, 0.3) + 0.1 * pulseAt(M3_BELL, t, 0.12), 0.05, smoother(span(t, 21.5, 22.0))),
    grade: t => { const k = smoother(span(t, 21.5, 22.0)); return `rgba(${Math.round(lerp(130, 255, k))},${Math.round(lerp(110, 214, k))},${Math.round(lerp(255, 150, k))},${lerp(0.08, 0.07, k).toFixed(3)})`; },
    vig: t => lerp(0.72, 0.2, smoother(span(t, 21.5, 22.0))), grain: 0.045 } });

// ============================================================================ shots 2 + 3: shared pieces
function m3Mini(ctx, scene, x, y, k, t, a = 1, halo = '#b48cff', hk = 0.2) {
    if (a <= 0.01) return; ctx.save(); ctx.globalAlpha *= a;
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; const hr = 520 * k; ctx.fillStyle = rgr(ctx, x, y - 150 * k, 6, hr, [[0, col(halo, hk)], [1, col(halo, 0)]]); ctx.fillRect(x - hr, y - 150 * k - hr, 2 * hr, 2 * hr); ctx.restore();
    ctx.translate(x, y); ctx.scale(k, k); ctx.lineJoin = 'round'; scene(ctx, t); ctx.restore();
}
function m3Sky(ctx, cam, dark) { layer(ctx, cam, 0.25, () => { ctx.drawImage(mwSky(), -160, -190); if (dark > 0) { ctx.fillStyle = `rgba(8,5,26,${dark})`; ctx.fillRect(-200, -200, W + 400, H + 400); } }); }
const M3_LT_WARM = Object.assign({}, CS_LT.mind, { x: -0.35, key: '#ffdcb6', amb: '#4c2c42', rim: '#ffc890', rimK: 0.8, cool: '#b88ad0', warm: 0.95, k: 1.0 });
// ---------------------------------------------------------------- shot 2: holding on (47.206 - 49.412)
// every whistle note is another world pulling; he is dragged toward it, and drags himself back to the page
const M3_PULL = [[47.206, 0], [47.647, 1], [48.088, 2], [48.309, 3], [48.529, 4], [48.75, 5], [48.971, 0], [49.191, 2]];
// the worlds round the edge of the dark: [scene, x, y, k, colour, anchor on him (figure units: dx, dy)]
const M3_TUG = [['child', 150, 330, 0.3, '#ffd27a', [-150, -250]], ['city', 930, 300, 0.3, '#58c8ff', [170, -230]], ['octo', 130, 1010, 0.26, '#ff7aa8', [-250, 330]],
    ['planet', 560, 170, 0.3, '#ff9a5a', [10, -330]], ['voices', 960, 930, 0.3, '#3fe0ff', [250, 350]], ['dino', 900, 1330, 0.24, '#ffe2a0', [150, 520]]];
const m3Act2 = csActor(csKeys([
    [47.1, { yaw: -0.08, pitch: 0.24, roll: -0.03, lookX: 0, lookY: 0.6, browUp: 0.75, browIn: 1, sad: 0.8, press: 0.6, tense: 0.6, wet: 0.8, trem: 0.4, chin: 0.6, squint: 0.3, jaw: 0, wide: 0, lidL: 0, lidR: 0, tear: 0.3, headDx: 0, oh: 0 }],
    [47.3, { yaw: -0.2, pitch: 0.1, lookX: -0.6, lookY: -0.3, wide: 0.4, squint: 0, jaw: 0.14, press: 0.2 }, 's'],
    [47.56, { yaw: -0.04, pitch: 0.26, lookX: 0, lookY: 0.65, wide: 0, squint: 0.3, jaw: 0, press: 0.7 }, 'io'],
    [47.7, { lookX: 0.6, lookY: -0.3 }, 's'], [47.8, { yaw: 0.22, pitch: 0.08, wide: 0.5, squint: 0, jaw: 0.2, press: 0.1, roll: 0.05, headDx: 8 }, 'io'],
    [48.04, { yaw: 0.02, pitch: 0.28, lookX: 0, lookY: 0.7, wide: 0, squint: 0.4, jaw: 0, press: 0.8, roll: 0, headDx: 0, tear: 0.6 }, 'io'],
    [48.14, { lookX: -0.5, lookY: 0.4 }, 's'], [48.24, { yaw: -0.18, roll: -0.05, jaw: 0.16, press: 0.2 }, 'io'],
    [48.36, { lookX: 0.1, lookY: -0.7 }, 's'], [48.46, { yaw: 0.04, pitch: -0.06, roll: 0, wide: 0.5, squint: 0, browUp: 1 }, 'io'],
    [48.62, { pitch: 0.2, lookX: 0.4, lookY: 0.3, yaw: 0.14, wide: 0.1, squint: 0.4, press: 0.6, jaw: 0 }, 'io'],
    [48.84, { yaw: 0, pitch: 0.3, lookX: 0, lookY: 0.7, lidL: 0.5, lidR: 0.5, squint: 0.7, press: 0.9, tense: 0.9, trem: 0.8, tear: 0.9, browUp: 0.6 }, 'io'],
    [49.1, { pitch: 0.38, lidL: 1, lidR: 1, squint: 1, trem: 1, tear: 1, chin: 0.9, roll: -0.04 }, 'io'], [49.42, { pitch: 0.42 }, 'io']]),
    { blinks: [[47.72, 0.1, 1], [48.37, 0.1, 1]], breath: { rate: 34, amp: 1.5 }, drift: 0.005, lag: 2.2, seed: 53 });
function m3Climax(ctx, t) {
    const u = span(t, 47.206, 49.412), surge = smoother(span(t, 48.9, 49.35));
    const cam = { x: Math.sin(t * 0.7) * 5, y: -10 * u, z: 1.04 + 0.24 * easeInOut(u, 1.5), r: -0.012 + 0.03 * u };
    m3Sky(ctx, cam, 0.5);
    // pull forces
    const T0 = { x: 540, y: 905, s: 0.86 };
    const pullAt = tt => { let qx = 0, qy = 0; const q = M3_TUG.map(() => 0), sg = smoother(span(tt, 48.9, 49.35));
        for (const [e, i] of M3_PULL) { const d = tt - e; if (d < 0) continue; const k = Math.exp(-d / 0.3) * Math.sin(Math.min(1, d / 0.07) * Math.PI / 2); q[i] = Math.max(q[i], k); }
        M3_TUG.forEach(([, wx, wy], i) => { const dx = wx - T0.x, dy = wy - (T0.y + 200), L = Math.hypot(dx, dy), k = q[i] + 0.35 * sg * (0.6 + 0.4 * Math.sin(tt * 31 + i * 2)); qx += dx / L * k; qy += dy / L * k; }); return [qx, qy, q]; };
    const [px, py, pk] = pullAt(t), [pxL] = pullAt(t - 0.2);   // pxL: where he was being dragged a moment ago (he hauls himself back against it)
    const ex = m3Act2(t); ex.yaw = clamp((ex.yaw || 0) * 0.85, -0.2, 0.2); const s = T0.s, x = T0.x + px * 46 + Math.sin(t * 47) * 1.5 * surge, y = T0.y + py * 26 + 14 * surge;
    ex.lean = px * 0.09 - pxL * 0.075 - 0.02 * Math.sin(t * 2.2); ex.bodyDx = px * 12 - pxL * 7; ex.squash = 0.03 * surge + 0.006 * Math.sin(t * 27) * (0.4 + surge);
    ex.bodyDy = (ex.bodyDy || 0) + Math.sin(t * 27) * 1.6 * (0.35 + surge) + 5 * Math.max(0, Math.sin(t * 7.4));   // the breath shudders
    ex.trem = Math.max(ex.trem || 0, 0.5 + 0.25 * Math.sin(t * 8.3)); ex.chin = Math.max(ex.chin || 0, 0.55); ex.shoulders = (ex.shoulders || 0) + 0.45 + 0.3 * surge; ex.wind = 0.5 + 0.3 * surge; ex.hairLag = clamp((ex.hairLag || 0) - px * 9, -18, 18); ex.hairLift = 0.4 + 0.5 * Math.max(0, -py); ex.pupil = 0.4;
    // the worlds, small and bright, and their threads (the part behind him)
    const anchors = M3_TUG.map(([, , , , , an]) => [x + an[0] * s + ex.bodyDx * s * 0.6, y + an[1] * s]);
    const thread = (c, i, part) => { const [key, wx, wy, k, cc] = M3_TUG[i], A = anchors[i], tk = clamp(pk[i] + surge * 0.8), sag = (1 - tk) * 110, mx = (wx + A[0]) / 2 + Math.sin(t * 3 + i * 1.3) * 16 * (1 - tk), my = (wy - 60 * k + A[1]) / 2 + sag;
        c.save(); c.globalCompositeOperation = 'lighter'; c.lineCap = 'round'; const P0 = [wx, wy - 150 * k];
        const path = () => { c.beginPath(); if (part === 'tip') { const qx = lerp(mx, A[0], 0.72), qy = lerp(my, A[1], 0.72); c.moveTo(qx, qy); c.lineTo(A[0], A[1]); } else { c.moveTo(P0[0], P0[1]); c.quadraticCurveTo(mx, my, A[0], A[1]); } };
        path(); c.strokeStyle = col(cc, 0.14 + 0.3 * tk); c.lineWidth = 34 + 22 * tk; c.stroke(); path(); c.strokeStyle = col(cc, 0.5 + 0.4 * tk); c.lineWidth = 12 + 4 * tk; c.stroke(); path(); c.strokeStyle = col('#ffffff', 0.5 + 0.4 * tk); c.lineWidth = 4; c.stroke();
        if (part !== 'tip') for (let j = 0; j < 5; j++) { const ph = (t * (0.9 + tk) + j / 5 + i * 0.13) % 1, q = 1 - ph, bx = q * q * A[0] + 2 * q * ph * mx + ph * ph * P0[0], by = q * q * A[1] + 2 * q * ph * my + ph * ph * P0[1]; c.fillStyle = col('#ffffff', 0.8 * Math.sin(ph * Math.PI)); c.beginPath(); c.arc(bx, by, 4 + 3 * tk, 0, TAU); c.fill(); }
        else { c.fillStyle = rgr(c, A[0], A[1], 2, 46 + 30 * tk, [[0, col('#ffffff', 0.8)], [0.3, col(cc, 0.5)], [1, col(cc, 0)]]); c.fillRect(A[0] - 80, A[1] - 80, 160, 160); }
        c.restore(); };
    layer(ctx, cam, 0.6, () => { csDust(ctx, t, { x: -60, y: -60, w: W + 120, h: H + 120, n: 70, seed: 31, a: 0.5, size: 2.2 }); });
    layer(ctx, cam, 0.85, () => { M3_TUG.forEach(([key, wx, wy, k, cc], i) => { const kk = k * (1 + 0.1 * pk[i] + 0.05 * surge), bx = wx + Math.sin(t * 1.1 + i * 2) * 8, by = wy + Math.cos(t * 0.9 + i) * 8;
        if (key === 'planet') { m3PlanetBody(ctx, { sc: kk * 0.9, x: bx, y: by - 100 * k }, t, 1); m3RingArc(ctx, { sc: kk * 0.9, x: bx, y: by - 100 * k }, 0, 1, true); }
        else m3Mini(ctx, (g, tt) => (M3_SCENE[key] || M2_SCENE[key])(g, tt), bx, by, kk, key === 'child' || key === 'city' ? t - 34 : t - 29, 1, cc, 0.25 + 0.3 * pk[i]); }); });
    layer(ctx, cam, 1, () => {
        M3_TUG.forEach((_, i) => thread(ctx, i, 'all'));
        // pages torn loose, streaming up the threads
        for (const [e, i] of M3_PULL) { const d = (t - e) / 1.0; if (d <= 0 || d >= 1) continue; const [, wx, wy, k] = M3_TUG[i], A = [x - 40 * s + (i % 3 - 1) * 60 * s, y + 380 * s], q = easeIn(d, 1.7), bx = lerp(A[0], wx, q) + Math.sin(d * 9 + i) * 30 * (1 - q), by = lerp(A[1], wy - 100 * k, q) - Math.sin(d * Math.PI) * 120;
            ctx.save(); ctx.translate(bx, by); ctx.rotate(d * 6 + i); ctx.scale(lerp(1, 0.25, q), lerp(1, 0.25, q) * (0.4 + 0.6 * Math.abs(Math.cos(d * 11 + i)))); ctx.globalAlpha = clamp(d * 8) * clamp((1 - d) * 4); ctx.fillStyle = '#fffaf0'; ctx.strokeStyle = 'rgba(30,24,60,0.8)'; ctx.lineWidth = 4; ctx.beginPath(); ctx.rect(-60, -78, 120, 156); ctx.fill(); ctx.stroke(); ctx.strokeStyle = 'rgba(42,74,168,0.6)'; ctx.lineWidth = 4; for (let j = 0; j < 5; j++) { ctx.beginPath(); ctx.moveTo(-42, -52 + j * 24); ctx.lineTo(42 - (j === 4 ? 40 : 0), -52 + j * 24); ctx.stroke(); } ctx.restore(); }
        // one hard light from above left, a pool of it round him
        ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = rgr(ctx, x - 60, y + 100, 40, 700, [[0, 'rgba(255,200,150,0.16)'], [1, 'rgba(255,200,150,0)']]); ctx.fillRect(0, 0, W, H); ctx.restore();
        // the notebook against his chest, both hands spread over it
        const nb = [x - 6 * s + px * 5, y + 468 * s + py * 6], nrot = -0.07 + px * 0.05 + Math.sin(t * 38) * 0.006 * surge, slip = pk[1] * 0.5 + pk[4] * 0.5;
        // he clutches it by its edges: the backs of the hands at the sides, fingers hooked over onto the page, thumbs on top; the right hand is torn loose on two of the pulls and grabs again
        const hw2 = 205 * s, hL = [nb[0] - hw2 - 18 * s, nb[1] + 46 * s - 14 * s * surge], hR = [nb[0] + hw2 + 18 * s + slip * 52 * s, nb[1] + 6 * s - slip * 44 * s - 10 * s * surge], rL = 1.18 - 0.1 * surge + nrot, rR = -1.2 + slip * 0.5 + nrot, hs = s * 0.98;
        const cuL = 0.82 + 0.14 * surge + 0.1 * Math.max(pk[0], pk[2]), cuR = 0.8 + 0.14 * surge - 0.6 * slip;
        m3Theo(ctx, t, x, y, s, ex, { key: 'm3Theo', Lt: M3_LT_WARM, fig: { arms: [{ sd: -1, hand: adOpenArmH(hL[0], hL[1], hs, rL), defer: true, noHand: true }, { sd: 1, hand: adOpenArmH(hR[0], hR[1], hs, rR), defer: true, noHand: true }], stringLag: -px * 30 },
            mid: c => { adShadow(c, nb[0], nb[1] + 20 * s, 250 * s, 170 * s, 0.4); adNotebook(c, nb[0], nb[1], 0.47 * s, nrot, { shadow: 0, glow: 0.35 + 0.2 * Math.sin(t * 5) });
                for (let j = 0; j < 3; j++) { const lift = clamp(pk[(j * 2) % 6] + surge * 0.7); c.save(); c.translate(nb[0] + (j - 1) * 110 * s, nb[1] - 132 * s); c.rotate(-0.3 + j * 0.3 + Math.sin(t * 20 + j) * 0.05 * lift); c.fillStyle = '#fffaf0'; c.strokeStyle = csA(CS_INK, 0.8); c.lineWidth = 3; c.beginPath(); c.moveTo(-50 * s, 0); c.quadraticCurveTo(-40 * s, -(40 + 90 * lift) * s, -30 * s + lift * 20, -(60 + 130 * lift) * s); c.lineTo(50 * s + lift * 20, -(50 + 120 * lift) * s); c.quadraticCurveTo(46 * s, -30 * s, 50 * s, 0); c.closePath(); c.fill(); c.stroke(); c.restore(); } },
            hands: c => { adShadow(c, hL[0] + 70 * s, hL[1] - 10 * s, 80 * s, 64 * s, 0.34); adShadow(c, hR[0] - 70 * s, hR[1] - 10 * s, 80 * s, 64 * s, 0.34 * (1 - slip));
                adHandOpen(c, hL[0], hL[1], hs, rL, { spread: 0.16, curl: [cuL, cuL + 0.04, cuL + 0.08, cuL + 0.12], thumb: 0.42, thumbCurl: 0.55 });
                adHandOpen(c, hR[0], hR[1], hs, rR, { flip: true, spread: 0.16 + 0.5 * slip, curl: [cuR, cuR + 0.04, cuR + 0.08, cuR + 0.12], thumb: 0.42 + 0.4 * slip, thumbCurl: 0.55 - 0.3 * slip }); },
            lights: c => { c.fillStyle = lgr(c, x - 420, y - 420, x + 380, y + 520, [[0, 'rgba(255,196,140,0.16)'], [0.4, 'rgba(255,196,140,0)'], [0.55, 'rgba(14,8,50,0)'], [1, 'rgba(34,12,40,0.5)']]); c.fillRect(0, 0, W, H);
                M3_TUG.forEach(([, wx, wy, , cc], i) => { const k = pk[i] + 0.3 * surge; if (k < 0.03) return; c.fillStyle = rgr(c, lerp(anchors[i][0], wx, 0.25), lerp(anchors[i][1], wy, 0.25), 10, 420, [[0, col(cc, 0.15 * k)], [1, col(cc, 0)]]); c.fillRect(0, 0, W, H); });
                c.fillStyle = rgr(c, nb[0], nb[1], 20, 380, [[0, 'rgba(255,190,120,0.16)'], [1, 'rgba(255,190,120,0)']]); c.fillRect(0, 0, W, H);
                c.fillStyle = lgr(c, 0, 1560, 0, H, [[0, 'rgba(10,8,40,0)'], [1, 'rgba(10,8,40,0.7)']]); c.fillRect(0, 1560, W, 360); } });
        M3_TUG.forEach((_, i) => thread(ctx, i, 'tip'));
    });
    layer(ctx, cam, 1.5, () => { csBokeh(ctx, t, { x: -100, y: 1100, w: W + 200, h: 900, n: 6, r: 90, a: 0.07, cols: ['#8a4dff', '#ff8a3c'], seed: 17 }); });
}
shot(47.206, 49.412, (ctx, u, t) => m3Climax(ctx, t), { post: { bloom: t => 0.3 + 0.1 * m3P('whistle_W', t, 0.2), grade: 'rgba(120,76,60,0.1)', vig: 0.95, grain: 0.06 } });

// ---------------------------------------------------------------- shot 3: the same worlds, in order (54.265 - 56.471)
// [scene, ring radius, phase, size, instrument, colour]
const M3_ORB = [['class', 270, 0.4, 0.2, 'clock', '#ffb45a'], ['voices', 270, 3.54, 0.2, 'pluck_X', '#3fe0ff'], ['child', 400, 1.5, 0.21, 'bell_Y', '#ffd27a'], ['octo', 400, 3.6, 0.2, 'bell_Y', '#ff7aa8'], ['city', 400, 5.7, 0.21, 'bass', '#58c8ff'],
    ['tasks', 520, 2.5, 0.2, 'whistle_W', '#7ff0ff'], ['dino', 520, 5.2, 0.2, 'pluck_X', '#ffe2a0'], ['scope', 520, 0.3, 0.2, 'whistle_W', '#9ad0ff']];
const m3Act3 = csActor(csKeys([
    // still red-eyed; the long breath out comes first, the shoulders let go, and only then a small, tired, lopsided smile
    [54.2, { yaw: 0.02, pitch: 0.22, roll: 0, lookX: 0, lookY: 0.62, browUp: 0.55, browIn: 0.45, sad: 0.35, smile: 0, smileL: 0, cheek: 0, jaw: 0.02, wide: 0, wet: 0.6, lidLow: 0.4, squint: 0.12, shoulders: 0.3, press: 0.25, trem: 0.2, headDx: 0 }],
    [54.62, { jaw: 0.16, oh: 0.12, press: 0, trem: 0.1, browIn: 0.3 }, 'io'],                                                  // out ...
    [55.2, { pitch: 0.18, jaw: 0.04, oh: 0, shoulders: -0.1, sad: 0.2, browIn: 0.16, browUp: 0.5, trem: 0, wet: 0.5, squint: 0.08 }, 'io'],
    [55.5, { lookY: 0.56, smile: 0.08 }, 'io'], [55.55, { lookX: -0.22, lookY: -0.5 }, 's'],
    [55.8, { yaw: -0.08, pitch: -0.1, roll: -0.07, lookX: -0.26, lookY: -0.55, smile: 0.16, smileL: 0.06, cheek: 0.14, browUp: 0.6, sad: 0.12, headDx: -4 }, 'io'],
    [56.12, { yaw: 0.07, lookX: 0.26, lookY: -0.56, roll: 0.04, headDx: 3, smile: 0.24, smileL: 0.1, cheek: 0.22 }, 'io'], [56.5, { yaw: 0.09, pitch: -0.12, smile: 0.3, smileL: 0.12, cheek: 0.28, lidLow: 0.3, wet: 0.42 }, 'io']]),
    { blinks: [[54.7, 0.2, 1], [55.56, 0.13, 1], [56.2, 0.12, 0.7]], sighs: [54.45], breath: { rate: 13, amp: 1.3 }, drift: 0.008, lag: 1.6, seed: 61 });
function m3Order(ctx, t) {
    const u = span(t, 54.265, 56.471), cam = { x: lerp(-34, 34, easeInOut(u, 1.5)), y: lerp(14, -8, u), z: 1.07 - 0.07 * easeOut(u, 1.6), r: lerp(0.022, -0.012, easeInOut(u, 1.5)) };
    m3Sky(ctx, cam, 0);
    layer(ctx, cam, 0.4, () => { csShafts(ctx, t, [{ x0: -100, y0: 60, x1: 700, y1: 1700, w0: 60, w1: 420, a: 0.2, col: '#ffcf8a' }, { x0: 1180, y0: 200, x1: 300, y1: 1600, w0: 50, w1: 320, a: 0.12, col: '#8a4dff', ph: 2 }]); csDust(ctx, t, { x: -60, y: -60, w: W + 120, h: H + 120, n: 90, seed: 77, a: 0.6, size: 2.4 }); });
    const O = [540, 640], sq = 0.36, tilt = -0.1, settle = easeOut(span(t, 54.0, 55.3), 2.4);
    const st = M3_ORB.map(([key, R, ph, k, ins, cc], i) => { const w = 0.5 - R * 0.0005, an = ph + (t - 54.265) * w + (1 - settle) * (hash(i * 3.1) - 0.5) * 1.6, sn = Math.sin(an), wob = (1 - settle) * 40, p = m3P(ins, t, 0.2);
        const lx = Math.cos(an) * R + (hash(i * 7.7) - 0.5) * wob * 2, ly = sn * R * sq + (hash(i * 5.3) - 0.5) * wob, c = Math.cos(tilt), s2 = Math.sin(tilt);
        return { key, x: O[0] + lx * c - ly * s2, y: O[1] + lx * s2 + ly * c + Math.sin(t * 1.4 + i * 1.9) * 5, k: k * (1 + 0.16 * sn) * (1 + 0.14 * p), sn, cc, p, i }; }).sort((a, b) => a.sn - b.sn);
    const ringPath = (R, a0, a1) => { ctx.beginPath(); ctx.ellipse(0, 0, R, R * sq, 0, a0, a1); };
    const rings = front => { ctx.save(); ctx.translate(O[0], O[1]); ctx.rotate(tilt); ctx.globalCompositeOperation = 'lighter'; [270, 400, 520].forEach((R, j) => { const p = m3P(['pluck_X', 'bell_Y', 'whistle_W'][j], t, 0.25); ringPath(R, front ? 0 : Math.PI, front ? Math.PI : TAU); ctx.strokeStyle = col(['#bfe6ff', '#ffe2a0', '#d8b8ff'][j], (0.1 + 0.1 * p) * settle); ctx.lineWidth = 12; ctx.stroke(); ringPath(R, front ? 0 : Math.PI, front ? Math.PI : TAU); ctx.strokeStyle = col('#ffffff', (0.3 + 0.3 * p) * settle); ctx.lineWidth = 2.5; ctx.stroke(); }); ctx.restore(); };
    const world = S => { const sc = S.key === 'class' ? M2_SCENE.class : (M3_SCENE[S.key] || M2_SCENE[S.key]); m3Mini(ctx, sc, S.x, S.y + 60 * S.k, S.k, S.key === 'class' || S.key === 'child' || S.key === 'city' ? t - 40 : t, 1, S.cc, 0.22 + 0.3 * S.p); };
    layer(ctx, cam, 0.8, () => { rings(false); st.filter(S => S.sn <= 0).forEach(world);
        // the hub: his planet, calm
        m3RingArc(ctx, { sc: 0.2, x: O[0], y: O[1] - 10 }, 0, 1, false); m3PlanetBody(ctx, { sc: 0.2, x: O[0], y: O[1] - 10 }, t, 1); m3RingArc(ctx, { sc: 0.2, x: O[0], y: O[1] - 10 }, 0, 1, true); });
    layer(ctx, cam, 0.9, () => { rings(true); st.filter(S => S.sn > 0).forEach(world); });
    layer(ctx, cam, 1, () => {
        const ex = m3Act3(t), s = 0.92, x = 540 + Math.sin(t * 0.8) * 3, y = 1236 + Math.sin(t * 1.3) * 5 + 8 * smoother(span(t, 54.5, 55.3));
        const sgh = adWobble(t, 54.6, 1.5, 2.6); ex.wind = 0.12 + 0.12 * Math.abs(sgh); ex.hairLag = clamp((ex.hairLag || 0) + sgh * 9, -14, 14); ex.hairLift = 0.1 + 0.2 * Math.max(0, sgh); ex.lean = (ex.yaw || 0) * 0.1; ex.bodyDx = (ex.yaw || 0) * 20; ex.pupil = 0.55;
        const nb = [x + 4, y + 452 * s + Math.sin(t * 1.3 + 1) * 4], nrot = -0.035 + Math.sin(t * 0.9) * 0.008, ns = 0.56, hs = s * 0.98;
        const hL = [nb[0] - 450 * ns - 16, nb[1] + 86], hR = [nb[0] + 450 * ns + 16, nb[1] + 78], rL = 1.2 + nrot, rR = -1.2 + nrot, tick = easeOut(span(t, 54.45, 54.8), 2.2), tp = Math.exp(-Math.max(0, t - 54.8) / 0.5) * (t > 54.45 ? 1 : 0);
        ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = rgr(ctx, nb[0], nb[1], 40, 760, [[0, `rgba(255,196,120,${0.22 + 0.1 * tp})`], [1, 'rgba(255,196,120,0)']]); ctx.fillRect(0, 600, W, 1400); ctx.restore();
        m3Theo(ctx, t, x, y, s, ex, { Lt: Object.assign({}, M3_LT_WARM, { x: 0.25, rimK: 0.9 }), fig: { stringLag: Math.sin(t * 1.6) * 10 + sgh * 30 - (ex.yaw || 0) * 30, arms: [{ sd: -1, hand: adOpenArmH(hL[0], hL[1], hs, rL), defer: true, noHand: true }, { sd: 1, hand: adOpenArmH(hR[0], hR[1], hs, rR), defer: true, noHand: true }] },
            mid: c => { adNotebook(c, nb[0], nb[1], ns, nrot, { shadow: 0, glow: 0.7 + 0.3 * tp, k: 0.36 });
                c.save(); c.translate(nb[0], nb[1]); c.rotate(nrot); c.scale(ns, ns);   // question 1, done: the tick drawn large and green
                if (tick > 0) { c.lineCap = 'round'; c.lineJoin = 'round'; const P = [[-112, -150], [-78, -112], [-12, -206]], L1 = 51, L2 = 115, d = tick * (L1 + L2); c.beginPath(); c.moveTo(P[0][0], P[0][1]); const k1 = clamp(d / L1), k2 = clamp((d - L1) / L2); c.lineTo(lerp(P[0][0], P[1][0], k1), lerp(P[0][1], P[1][1], k1)); if (k2 > 0) c.lineTo(lerp(P[1][0], P[2][0], k2), lerp(P[1][1], P[2][1], k2));
                    c.strokeStyle = 'rgba(255,255,255,0.9)'; c.lineWidth = 30; c.stroke(); c.strokeStyle = '#2fa45a'; c.lineWidth = 17; c.stroke(); }
                c.restore(); },
            hands: c => { const rl = 0.06 * smoother(span(t, 54.6, 55.3));   // the grip eases as he breathes out
                adShadow(c, hL[0] + 70, hL[1] - 8, 76, 60, 0.3); adShadow(c, hR[0] - 70, hR[1] - 8, 76, 60, 0.3);
                adHandOpen(c, hL[0], hL[1], hs, rL, { spread: 0.18, curl: [0.74 - rl, 0.78 - rl, 0.82 - rl, 0.86 - rl], thumb: 0.45, thumbCurl: 0.5 }); adHandOpen(c, hR[0], hR[1], hs, rR, { flip: true, spread: 0.18, curl: [0.74 - rl, 0.78 - rl, 0.82 - rl, 0.86 - rl], thumb: 0.45, thumbCurl: 0.5 }); },
            lights: c => { c.fillStyle = rgr(c, nb[0], nb[1] - 40, 40, 900, [[0, `rgba(255,200,130,${0.13 + 0.1 * tp})`], [1, 'rgba(255,200,130,0)']]); c.fillRect(0, 0, W, H); c.fillStyle = lgr(c, 0, y - 420, 0, y, [[0, 'rgba(190,170,255,0.05)'], [1, 'rgba(190,170,255,0)']]); c.fillRect(0, 0, W, H); } });
        if (tp > 0.03) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; const tx = nb[0] - 40, ty = nb[1] - 96; for (let i = 0; i < 10; i++) { const a = i / 10 * TAU + 0.3, r = 40 + (1 - tp) * 190; ctx.fillStyle = col(['#7ff0c0', '#ffe9b0', '#ffffff'][i % 3], tp); ctx.beginPath(); ctx.arc(tx + Math.cos(a) * r, ty + Math.sin(a) * r * 0.8, 3 + 6 * tp, 0, TAU); ctx.fill(); } ctx.restore(); }
    });
    layer(ctx, cam, 1.5, () => { csBokeh(ctx, t, { x: -100, y: 1000, w: W + 200, h: 1000, n: 7, r: 80, a: 0.08, cols: ['#ffcf8a', '#3fe0ff', '#8a4dff'], seed: 23 }); });
}
shot(54.265, 56.471, (ctx, u, t) => m3Order(ctx, t), { post: { bloom: t => 0.36 + 0.08 * m3P('bell_Y', t, 0.15), grade: 'rgba(255,196,130,0.07)', vig: 0.62, grain: 0.045 } });
