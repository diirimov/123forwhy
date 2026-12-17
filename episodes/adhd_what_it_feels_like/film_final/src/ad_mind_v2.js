'use strict';
// WHAT ADHD FEELS LIKE - V2 inner world (replaces mwWorld of ad_shot_mind.js; the eye transition is untouched).
// The camera FLIES FORWARD through his mind. Worlds live at a depth; each one comes out of the distance, passes Theo
// (who travels with the camera), swells into the out-of-focus foreground and leaves the frame.
//   projection: sc = 1 / (1 - V * (t - Tp))  (Tp = the moment the world is level with Theo), screen = VP + (X, Y) * sc
// classroom (a teacher writing on the board) -> childhood (kids running with a kite) -> the city at night (traffic) ->
// two people talking under a lamp -> and, growing ahead of him the whole time, the notebook with the homework.
const M2 = { vp: [540, 830], V: 0.9 };
const m2Sc = (t, Tp) => { const d = 1 - M2.V * (t - Tp); return d <= 0.04 ? 25 : 1 / d; };
// [key, Tp, X, Y, scene scale, halo]
const M2_W = [['class', 13.25, -330, -10, 0.62, '#ffb45a'], ['child', 13.75, 335, -150, 0.6, '#ffd27a'], ['city', 14.25, -345, 70, 0.62, '#58c8ff'], ['talk', 14.75, 340, -20, 0.62, '#3fe0ff'], ['note', 15.62, 30, -350, 1.0, '#ff8a5a']];

// ---------------------------------------------------------------- small people
function m2Limb(g, x0, y0, a1, l1, a2, l2, lw, c) {   // two segments, angles from straight down (+ = toward +x)
    const x1 = x0 + Math.sin(a1) * l1, y1 = y0 + Math.cos(a1) * l1, x2 = x1 + Math.sin(a2) * l2, y2 = y1 + Math.cos(a2) * l2;
    g.lineCap = 'round'; g.lineJoin = 'round'; g.strokeStyle = CS_INK; g.lineWidth = lw + 5; g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.lineTo(x2, y2); g.stroke();
    g.strokeStyle = c; g.lineWidth = lw; g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.lineTo(x2, y2); g.stroke(); return [x2, y2];
}
// o: { h, shirt, pants, hair, skin, run (phase, rad) | null, dir (1/-1), armL / armR: [a1, a2] override, back (seen from behind), talk (0..1 mouth), longHair }
function m2Folk(g, x, y, o = {}) {
    const h = o.h || 120, dir = o.dir || 1, run = o.run, k = h / 120, skin = o.skin || '#f2c9a0', shirt = o.shirt || '#e8603c', pants = o.pants || '#2a3a6a', hair = o.hair || '#4a2c1a';
    const bob = run != null ? -Math.abs(Math.sin(run)) * 7 * k : Math.sin((o.t || 0) * 2 + x) * 1.2 * k, lean = run != null ? 0.2 : (o.lean || 0);
    g.save(); g.translate(x, y + bob); g.scale(dir, 1);
    const hipY = -52 * k, shY = -92 * k;
    // legs
    const leg = ph => { if (run == null) return [0.06, 0.02]; const s = Math.sin(ph), c = Math.cos(ph); return [s * 0.95, s * 0.95 - Math.max(0, c) * 1.25 - 0.15]; };
    const lA = leg(run), lB = leg(run != null ? run + Math.PI : 0);
    m2Limb(g, -4 * k, hipY, lB[0] - (run == null ? 0.12 : 0), 27 * k, lB[1] - (run == null ? 0.12 : 0), 27 * k, 9 * k, csMix(pants, '#000000', 0.25));
    // far arm
    const arm = ph => run != null ? [-Math.sin(ph) * 1.0, -Math.sin(ph) * 1.0 + 1.1] : [0.1, 0.25];
    const aB = o.armL || arm(run != null ? run + Math.PI : 0), aA = o.armR || arm(run);
    g.save(); g.rotate(lean); m2Limb(g, 0, shY, aB[0], 21 * k, aB[1], 20 * k, 7 * k, csMix(shirt, '#000000', 0.25)); g.restore();
    m2Limb(g, 4 * k, hipY, lA[0] + (run == null ? 0.1 : 0), 27 * k, lA[1] + (run == null ? 0.1 : 0), 27 * k, 9 * k, pants);
    g.save(); g.rotate(lean);
    // torso
    g.beginPath(); g.roundRect(-15 * k, shY - 4 * k, 30 * k, 50 * k, 11 * k); g.strokeStyle = CS_INK; g.lineWidth = 4.5; g.stroke(); g.fillStyle = lgr(g, -15 * k, 0, 15 * k, 0, [[0, csMix(shirt, '#ffffff', 0.22)], [1, csMix(shirt, '#000000', 0.2)]]); g.fill();
    // head
    const hy = shY - 22 * k; g.beginPath(); g.arc(0, hy, 17 * k, 0, TAU); g.strokeStyle = CS_INK; g.lineWidth = 4.5; g.stroke(); g.fillStyle = o.back ? hair : skin; g.fill();
    if (!o.back) { g.fillStyle = hair; g.beginPath(); g.arc(0, hy - 3 * k, 17.5 * k, Math.PI * 0.95, Math.PI * 2.1); g.quadraticCurveTo(4 * k, hy - 8 * k, -16 * k, hy - 1 * k); g.fill();
        g.fillStyle = CS_INK; g.beginPath(); g.arc(8 * k, hy + 1 * k, 2.2 * k, 0, TAU); g.fill(); if (o.talk != null) { g.beginPath(); g.ellipse(9 * k, hy + 9 * k, 3.4 * k, (1 + 3.4 * o.talk) * k, 0, 0, TAU); g.fill(); } else { g.strokeStyle = CS_INK; g.lineWidth = 2; g.beginPath(); g.arc(8 * k, hy + 7 * k, 4 * k, 0.3, 1.9); g.stroke(); } }
    if (o.longHair) { g.fillStyle = hair; g.beginPath(); g.moveTo(-17 * k, hy - 4 * k); g.quadraticCurveTo(-30 * k, hy + 16 * k, -18 * k - (run != null ? 14 * k : 0), hy + 34 * k); g.lineTo(-6 * k, hy + 14 * k); g.fill(); }
    // near arm
    const hand = m2Limb(g, 0, shY, aA[0], 21 * k, aA[1], 20 * k, 7 * k, shirt); g.fillStyle = skin; g.beginPath(); g.arc(hand[0], hand[1], 5 * k, 0, TAU); g.fill(); g.strokeStyle = CS_INK; g.lineWidth = 2.5; g.stroke();
    g.restore(); g.restore(); return hand;
}
function m2Glow(g, x, y, r, c, a) { g.save(); g.globalCompositeOperation = 'lighter'; g.fillStyle = rgr(g, x, y, r * 0.05, r, [[0, col(c, a)], [0.4, col(c, a * 0.35)], [1, col(c, 0)]]); g.fillRect(x - r, y - r, 2 * r, 2 * r); g.restore(); }

// ---------------------------------------------------------------- the worlds (local units; origin = centre of the ground)
const M2_SCENE = {
    class(g, t) {
        mwRock(g, 440, 300, '#b8845a', 11, { c1: '#5a4a88', c2: '#201848' });
        g.save(); g.beginPath(); g.ellipse(0, 0, 436, 112, 0, 0, TAU); g.clip(); g.strokeStyle = 'rgba(70,40,20,0.35)'; g.lineWidth = 4; for (let i = -8; i <= 8; i++) { g.beginPath(); g.moveTo(i * 34, -120); g.lineTo(i * 64, 120); g.stroke(); } g.restore();
        // back wall with a window
        g.beginPath(); g.roundRect(-370, -470, 740, 452, 14); g.fillStyle = lgr(g, 0, -470, 0, -18, [[0, '#f7e6c6'], [1, '#e2c79c']]); g.fill(); g.strokeStyle = CS_INK; g.lineWidth = 6; g.stroke();
        g.fillStyle = '#b8845a'; g.fillRect(-370, -70, 740, 52); g.strokeRect(-370, -70, 740, 52);
        g.save(); g.beginPath(); g.roundRect(196, -420, 140, 190, 8); g.clip(); g.fillStyle = lgr(g, 0, -420, 0, -230, [[0, '#6ab8ff'], [1, '#d8f0ff']]); g.fillRect(196, -420, 140, 190); g.fillStyle = '#ffffff'; const cx = 196 + ((t * 22) % 200) - 30; ellipse(g, cx, -370, 34, 14); g.fill(); ellipse(g, cx + 26, -380, 24, 14); g.fill(); g.restore();
        g.strokeStyle = '#8a5a3a'; g.lineWidth = 9; g.strokeRect(196, -420, 140, 190); g.beginPath(); g.moveTo(266, -420); g.lineTo(266, -230); g.moveTo(196, -325); g.lineTo(336, -325); g.lineWidth = 5; g.stroke();
        // clock
        g.fillStyle = '#fbf6ea'; g.beginPath(); g.arc(266, -180 + 40, 0, 0, TAU); g.fill();
        g.beginPath(); g.arc(-322, -420, 30, 0, TAU); g.fillStyle = '#fbf6ea'; g.fill(); g.strokeStyle = CS_INK; g.lineWidth = 5; g.stroke(); g.lineWidth = 3.5; g.beginPath(); g.moveTo(-322, -420); g.lineTo(-322 + Math.sin(t * 3) * 22, -420 - Math.cos(t * 3) * 22); g.moveTo(-322, -420); g.lineTo(-310, -428); g.stroke();
        // the board
        g.beginPath(); g.roundRect(-290, -400, 450, 250, 8); g.fillStyle = '#8a5a3a'; g.fill(); g.strokeStyle = CS_INK; g.lineWidth = 5; g.stroke();
        g.beginPath(); g.rect(-276, -386, 422, 222); g.fillStyle = lgr(g, -276, -386, 146, -164, [[0, '#2f6a52'], [1, '#1f4a3c']]); g.fill();
        g.fillStyle = 'rgba(255,255,255,0.08)'; g.beginPath(); g.ellipse(-180, -300, 110, 40, -0.3, 0, TAU); g.fill();   // old wiped chalk
        // chalk being written, stroke by stroke
        const LN = [['3x + 7 = 22', -258, -322, 46, 250], ['3x = 15', -258, -262, 46, 160], ['x = ?', -258, -200, 50, 112]], total = 522, prog = clamp((t - 12.55) / 2.1) * total;
        let acc = 0, hx = -258, hy2 = -322; g.font = '700 46px Inter'; g.textAlign = 'left'; g.textBaseline = 'alphabetic';
        for (const [txt, x, y, fs, w] of LN) { const k = clamp((prog - acc) / w); if (k > 0) { g.save(); g.beginPath(); g.rect(x - 4, y - fs, w * k + 4, fs + 16); g.clip(); g.font = `700 ${fs}px Inter`; g.fillStyle = 'rgba(255,255,250,0.93)'; g.fillText(txt, x, y); g.restore(); if (k < 1) { hx = x + w * k; hy2 = y - 16; } } acc += w; if (prog >= acc) { hx = x + w; hy2 = y - 16; } }
        const jit = Math.sin(t * 46) * 9, chx = hx + 4, chy = hy2 + jit;
        for (let i = 0; i < 7; i++) { const u = (t * 1.6 + i / 7) % 1; g.fillStyle = `rgba(255,255,255,${0.6 * (1 - u)})`; ellipse(g, chx - 6 + hash(i) * 14, chy + 12 + u * 110, 2.6, 2.6); g.fill(); }   // chalk dust
        g.fillStyle = '#a87850'; g.fillRect(-276, -160, 422, 12); g.fillStyle = '#fff'; g.fillRect(-120, -168, 34, 9); g.fillStyle = '#ffb45a'; g.fillRect(-70, -168, 26, 9);
        // the teacher: arm up to the chalk, the other hand holding a book; the body sways with the writing
        const tx = chx + 64 + Math.sin(t * 2.2) * 3, sh = [tx, -18 - 92 * 1.75], dx = chx - sh[0], dy = chy - sh[1], aa = Math.atan2(dx, dy);
        m2Folk(g, tx, -18, { h: 210, dir: -1, shirt: '#3a8f8a', pants: '#3a3250', hair: '#6a3a2a', longHair: 1, t, lean: -0.05 + jit * 0.0015, armR: [-aa + 0.5, -aa - 0.35], armL: [0.5, 2.2] });
        g.fillStyle = '#ffffff'; g.strokeStyle = CS_INK; g.lineWidth = 2.5; g.beginPath(); g.roundRect(chx - 5, chy - 5, 16, 9, 3); g.fill(); g.stroke();
        // three desks, kids seen from behind; one has a hand up, one has just thrown a paper plane
        [-250, -40, 170].forEach((x, i) => { const y = 46 + (i === 1 ? 14 : 0); m2Folk(g, x, y - 6, { h: 104, back: 1, shirt: ['#e8603c', '#f2d27a', '#7a6ad8'][i], hair: ['#2a1c14', '#c98a3a', '#4a2c1a'][i], t, armR: i === 0 ? [2.7 + Math.sin(t * 9) * 0.25, 3.0 + Math.sin(t * 9) * 0.35] : null, armL: [0.3, 1.4] });
            g.beginPath(); g.roundRect(x - 66, y - 44, 132, 22, 6); g.fillStyle = '#d8a86a'; g.fill(); g.strokeStyle = CS_INK; g.lineWidth = 4.5; g.stroke(); g.fillStyle = '#8a5a3a'; g.fillRect(x - 56, y - 22, 10, 46); g.fillRect(x + 46, y - 22, 10, 46); g.fillStyle = '#fffaf0'; g.fillRect(x - 30, y - 50, 40, 8); });
        { const u = (t * 0.55) % 1, px = lerp(170, -330, u), py = -150 - Math.sin(u * Math.PI) * 120 + Math.sin(u * 14) * 8; g.save(); g.translate(px, py); g.rotate(-0.2 + Math.cos(u * Math.PI) * -0.5); g.fillStyle = '#fffaf0'; g.strokeStyle = CS_INK; g.lineWidth = 3; g.beginPath(); g.moveTo(-34, 0); g.lineTo(30, -12); g.lineTo(-8, 16); g.closePath(); g.fill(); g.stroke(); g.restore(); }
        m2Glow(g, 0, -300, 520, '#ffd9a0', 0.18);
    },
    child(g, t) {
        m2Glow(g, -40, -330, 420, '#ffcf7a', 0.5);
        g.fillStyle = rgr(g, -40, -330, 10, 150, [[0, '#fff6d0'], [0.8, '#ffd27a'], [1, 'rgba(255,200,110,0)']]); g.beginPath(); g.arc(-40, -330, 150, 0, TAU); g.fill();   // the low sun of a long afternoon
        mwRock(g, 440, 300, '#6aa84f', 23, { c1: '#5a4a88', c2: '#201848' });
        const hill = x => -70 - 70 * Math.sin((x + 420) / 840 * Math.PI) - 18 * Math.sin(x * 0.012);
        g.beginPath(); g.moveTo(-430, 0); for (let x = -430; x <= 430; x += 20) g.lineTo(x, hill(x)); g.lineTo(430, 20); g.quadraticCurveTo(0, 130, -430, 20); g.closePath(); g.fillStyle = lgr(g, 0, -160, 0, 60, [[0, '#9ad86a'], [1, '#4f9a4a']]); g.fill(); g.strokeStyle = CS_INK; g.lineWidth = 5; g.stroke();
        // house with a lit window and chimney smoke
        g.save(); g.translate(-290, hill(-290) + 6); g.fillStyle = '#f2e2c4'; g.beginPath(); g.rect(-60, -86, 120, 86); g.fill(); g.strokeStyle = CS_INK; g.lineWidth = 4.5; g.stroke(); g.fillStyle = '#d8503c'; g.beginPath(); g.moveTo(-76, -84); g.lineTo(0, -146); g.lineTo(76, -84); g.closePath(); g.fill(); g.stroke(); g.fillStyle = '#ffd27a'; g.fillRect(-40, -62, 30, 30); g.strokeRect(-40, -62, 30, 30); g.fillStyle = '#8a5a3a'; g.fillRect(10, -52, 28, 52); g.strokeRect(10, -52, 28, 52);
        for (let i = 0; i < 4; i++) { const u = (t * 0.5 + i / 4) % 1; g.fillStyle = `rgba(255,255,255,${0.6 * (1 - u)})`; ellipse(g, 40 + Math.sin(u * 5 + i) * 10 + u * 30, -150 - u * 110, 10 + u * 16, 9 + u * 12); g.fill(); } g.restore();
        // the tree, a tyre swing swinging under it
        const tx = 262, ty = hill(262); g.fillStyle = '#7a4a2c'; g.strokeStyle = CS_INK; g.lineWidth = 5; g.beginPath(); g.moveTo(tx - 22, ty + 4); g.quadraticCurveTo(tx - 8, ty - 120, tx - 26, ty - 230); g.lineTo(tx + 26, ty - 230); g.quadraticCurveTo(tx + 12, ty - 120, tx + 26, ty + 4); g.closePath(); g.fill(); g.stroke();
        g.beginPath(); g.moveTo(tx - 10, ty - 190); g.quadraticCurveTo(tx - 90, ty - 210, tx - 150, ty - 196); g.lineWidth = 16; g.strokeStyle = CS_INK; g.stroke(); g.lineWidth = 10; g.strokeStyle = '#7a4a2c'; g.stroke();
        const sw = Math.sin(t * 2.6) * 0.42, sx = tx - 128, sy = ty - 198; g.save(); g.translate(sx, sy); g.rotate(sw); g.strokeStyle = '#e8dcc0'; g.lineWidth = 4; g.beginPath(); g.moveTo(0, 0); g.lineTo(0, 120); g.stroke(); g.beginPath(); g.arc(0, 146, 26, 0, TAU); g.lineWidth = 15; g.strokeStyle = CS_INK; g.stroke(); g.lineWidth = 9; g.strokeStyle = '#3a3a4a'; g.stroke(); g.restore();
        for (const [dx, dy, r, c] of [[-70, -260, 84, '#3f8f4a'], [60, -250, 90, '#3f8f4a'], [0, -330, 96, '#58a85a'], [-110, -330, 60, '#58a85a'], [100, -330, 64, '#6fc06a']]) { g.beginPath(); g.arc(tx + dx + Math.sin(t * 1.4 + dx) * 3, ty + dy, r, 0, TAU); g.fillStyle = c; g.fill(); g.strokeStyle = CS_INK; g.lineWidth = 4.5; g.stroke(); }
        // three kids and a dog tearing across the hill; the first one flies the kite
        const KD = [['#e8352a', '#2a3a6a', '#2a1c14', 0], ['#ffd27a', '#3a8f8a', '#c98a3a', 1], ['#7a6ad8', '#3a3250', '#4a2c1a', 0]];
        let lead = null;
        KD.forEach(([shirt, pants, hair, lh], i) => { const x = ((t * 250 + 520 - i * 120) % 900) - 450, y = hill(clamp(x, -430, 430)) + 4; const hand = m2Folk(g, x, y, { h: 96 - i * 6, run: t * 15 + i * 2.1, dir: 1, shirt, pants, hair, longHair: lh, armR: i === 0 ? [-2.4, -2.9] : null }); if (i === 0) lead = [x - Math.sin(2.4) * 16 - 4, y - 96 * 0.77 - 40]; });
        { const x = ((t * 250 + 520 - 400) % 900) - 450, y = hill(clamp(x, -430, 430)), b = Math.abs(Math.sin(t * 15)) * 16; g.save(); g.translate(x, y - 20 - b); g.rotate(Math.sin(t * 15) * 0.2); g.fillStyle = '#f2e2c4'; g.strokeStyle = CS_INK; g.lineWidth = 4; g.beginPath(); g.ellipse(0, 0, 30, 15, 0, 0, TAU); g.fill(); g.stroke(); g.beginPath(); g.arc(30, -12, 13, 0, TAU); g.fill(); g.stroke(); g.fillStyle = '#8a5a3a'; g.beginPath(); g.ellipse(26, -22, 5, 10, -0.5, 0, TAU); g.fill(); g.lineWidth = 6; g.strokeStyle = CS_INK; g.beginPath(); g.moveTo(-28, -4); g.quadraticCurveTo(-46, -26 + Math.sin(t * 22) * 8, -42, -34); g.stroke(); g.lineWidth = 7; for (const lx of [-16, 14]) { g.beginPath(); g.moveTo(lx, 10); g.lineTo(lx + Math.sin(t * 15 + lx) * 14, 26); g.stroke(); } g.restore(); }
        if (lead) { const kx = lead[0] - 150 + Math.sin(t * 2.4) * 26, ky = lead[1] - 250 + Math.cos(t * 3.1) * 18; g.strokeStyle = 'rgba(60,40,30,0.8)'; g.lineWidth = 2.5; g.beginPath(); g.moveTo(lead[0], lead[1]); g.quadraticCurveTo(lead[0] - 40, ky + 150, kx, ky + 30); g.stroke();
            g.save(); g.translate(kx, ky); g.rotate(-0.3 + Math.sin(t * 2.4) * 0.15); g.fillStyle = '#e8352a'; g.strokeStyle = CS_INK; g.lineWidth = 4; g.beginPath(); g.moveTo(0, -44); g.lineTo(30, 0); g.lineTo(0, 52); g.lineTo(-30, 0); g.closePath(); g.fill(); g.stroke(); g.fillStyle = '#ffd27a'; g.beginPath(); g.moveTo(0, -44); g.lineTo(30, 0); g.lineTo(0, 0); g.fill(); g.lineWidth = 3; g.beginPath(); g.moveTo(0, 52); for (let k = 1; k <= 5; k++) g.lineTo(-k * 16, 52 + k * 14 + Math.sin(t * 9 - k) * 8); g.stroke(); g.restore(); }
        for (let i = 0; i < 12; i++) { const u = (t * 0.3 + hash(i * 3.3)) % 1; g.fillStyle = `rgba(255,255,255,${0.8 * Math.sin(u * Math.PI)})`; ellipse(g, -420 + u * 860, -40 - hash(i) * 380 + Math.sin(u * 9 + i) * 16, 3.2, 3.2); g.fill(); }   // dandelion seeds
    },
    city(g, t) {
        m2Glow(g, 0, -300, 560, '#3f8aff', 0.3);
        mwRock(g, 460, 300, '#2c2c4e', 37, { c1: '#4a3a88', c2: '#181040' });
        // far skyline
        g.fillStyle = '#2c2470'; for (let i = 0; i < 14; i++) { const x = -430 + i * 62, h = 180 + hash(i * 2.2) * 260; g.fillRect(x, -60 - h, 54, h); }
        for (let i = 0; i < 14; i++) for (let j = 0; j < 9; j++) { if (hash(i * 7.1 + j * 3.3 + Math.floor(t * 1.5 + hash(i + j) * 3) * 0.7) > 0.55) { g.fillStyle = 'rgba(255,214,150,0.5)'; g.fillRect(-424 + i * 62 + (j % 3) * 15, -90 - Math.floor(j / 3 + 1) * 46 - hash(i) * 60, 8, 12); } }
        // sweeping searchlights
        g.save(); g.globalCompositeOperation = 'lighter'; for (const [x, ph, c] of [[-260, 0, '120,200,255'], [210, 2, '200,140,255']]) { const a = -Math.PI / 2 + Math.sin(t * 1.3 + ph) * 0.5; g.fillStyle = lgr(g, x, -120, x + Math.cos(a) * 600, -120 + Math.sin(a) * 600, [[0, `rgba(${c},0.34)`], [1, `rgba(${c},0)`]]); g.beginPath(); g.moveTo(x, -120); g.lineTo(x + Math.cos(a - 0.08) * 620, -120 + Math.sin(a - 0.08) * 620); g.lineTo(x + Math.cos(a + 0.08) * 620, -120 + Math.sin(a + 0.08) * 620); g.fill(); } g.restore();
        // the near towers, windows flicking on and off, a neon sign, a beacon
        const TW = [[-380, 96, 300, '#3a2a8a', '#58c8ff'], [-268, 110, 420, '#2a4a9a', '#ff8a3c'], [-140, 92, 250, '#5a2a8a', '#ffd27a'], [-34, 120, 500, '#24407a', '#7ff0ff'], [100, 96, 330, '#6a2a7a', '#ff6ab0'], [210, 110, 440, '#2a3a8a', '#ffd27a'], [334, 92, 280, '#3a2a7a', '#58c8ff']];
        TW.forEach(([x, w, h, c, lc], i) => { g.beginPath(); g.roundRect(x, -40 - h, w, h + 10, 6); g.fillStyle = lgr(g, x, 0, x + w, 0, [[0, csMix(c, '#ffffff', 0.16)], [1, csMix(c, '#000000', 0.3)]]); g.fill(); g.strokeStyle = CS_INK; g.lineWidth = 5; g.stroke();
            const cols = Math.floor((w - 16) / 22), rows = Math.floor((h - 30) / 30); for (let a = 0; a < cols; a++) for (let b = 0; b < rows; b++) { const on = hash(i * 13.7 + a * 5.1 + b * 9.3 + Math.floor(t * 2.2 + hash(a * 3 + b + i) * 4) * 1.31) > 0.42; g.fillStyle = on ? col(lc, 0.92) : 'rgba(10,10,40,0.55)'; g.fillRect(x + 12 + a * 22, -40 - h + 18 + b * 30, 13, 18); }
            g.save(); g.globalCompositeOperation = 'lighter'; g.fillStyle = col(lc, 0.5 + 0.5 * Math.sin(t * 6 + i * 2)); g.beginPath(); g.arc(x + w / 2, -48 - h, 6, 0, TAU); g.fill(); g.restore(); g.strokeStyle = CS_INK; g.lineWidth = 4; g.beginPath(); g.moveTo(x + w / 2, -40 - h); g.lineTo(x + w / 2, -70 - h); g.stroke(); });
        { const on = Math.sin(t * 9) > -0.6; g.save(); g.translate(-208, -330); g.fillStyle = '#141034'; g.beginPath(); g.roundRect(-44, -24, 88, 48, 8); g.fill(); g.strokeStyle = col('#ff6ab0', on ? 1 : 0.25); g.lineWidth = 5; g.stroke(); g.fillStyle = col('#ff6ab0', on ? 1 : 0.25); g.font = '800 26px Inter'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('OPEN', 0, 2); if (on) m2Glow(g, 0, 0, 110, '#ff6ab0', 0.5); g.restore(); }
        // a monorail sliding between the towers
        { const u = (t * 0.42) % 1, x = lerp(-620, 560, u); g.strokeStyle = '#9aa6d8'; g.lineWidth = 7; g.beginPath(); g.moveTo(-460, -210); g.lineTo(460, -236); g.stroke(); g.save(); g.translate(x, -224 - (x + 460) * 0.028); g.rotate(-0.028); g.beginPath(); g.roundRect(-90, -34, 180, 34, 14); g.fillStyle = '#eef2ff'; g.fill(); g.strokeStyle = CS_INK; g.lineWidth = 4; g.stroke(); g.fillStyle = '#58c8ff'; for (let k = 0; k < 6; k++) g.fillRect(-76 + k * 26, -27, 18, 12); m2Glow(g, 90, -16, 70, '#fff2c0', 0.7); g.restore(); }
        // the road in front: two lanes of traffic, headlights and tail-light streaks, lamps
        const road = (u, lane) => [lerp(-470, 470, u), -6 + lane * 40 - Math.sin(u * Math.PI) * 30];
        g.beginPath(); g.moveTo(-470, -30); g.quadraticCurveTo(0, -92, 470, -30); g.lineTo(470, 58); g.quadraticCurveTo(0, -4, -470, 58); g.closePath(); g.fillStyle = '#1c1c38'; g.fill(); g.strokeStyle = CS_INK; g.lineWidth = 5; g.stroke();
        g.strokeStyle = 'rgba(255,220,150,0.7)'; g.lineWidth = 4; g.setLineDash([26, 22]); g.lineDashOffset = -t * 120; g.beginPath(); g.moveTo(-470, 14); g.quadraticCurveTo(0, -48, 470, 14); g.stroke(); g.setLineDash([]);
        for (let i = 0; i < 7; i++) { const x = -400 + i * 133, y = -44 - Math.sin((x + 470) / 940 * Math.PI) * 30; g.strokeStyle = CS_INK; g.lineWidth = 5; g.beginPath(); g.moveTo(x, y); g.lineTo(x, y - 86); g.lineTo(x + 20, y - 92); g.stroke(); m2Glow(g, x + 22, y - 88, 60 + 14 * Math.sin(t * 5 - i * 0.9), '#ffe2a0', 0.75); g.fillStyle = 'rgba(255,226,160,0.16)'; g.beginPath(); g.ellipse(x + 20, y + 24, 60, 14, 0, 0, TAU); g.fill(); }
        const CAR = [['#ff5a4a', 0.0, 0.62, 0], ['#ffd27a', 0.37, 0.5, 0], ['#58c8ff', 0.71, 0.7, 0], ['#c9a0ff', 0.15, -0.55, 1], ['#7ff0c0', 0.55, -0.66, 1], ['#ffffff', 0.85, -0.48, 1]];
        CAR.forEach(([c, off, sp, lane]) => { const u = (((t * sp + off) % 1) + 1) % 1, [x, y] = road(u, lane), d = sp > 0 ? 1 : -1, k = lane ? 1.12 : 0.95;
            g.save(); g.translate(x, y); g.scale(d * k, k);
            g.save(); g.globalCompositeOperation = 'lighter'; g.fillStyle = lgr(g, 40, 0, 220, 0, [[0, 'rgba(255,244,200,0.55)'], [1, 'rgba(255,244,200,0)']]); g.beginPath(); g.moveTo(40, -12); g.lineTo(220, -40); g.lineTo(220, 22); g.lineTo(40, -2); g.fill(); g.fillStyle = lgr(g, -150, 0, -40, 0, [[0, 'rgba(255,40,60,0)'], [1, 'rgba(255,40,60,0.6)']]); g.fillRect(-150, -12, 110, 7); g.restore();
            g.beginPath(); g.moveTo(-42, -4); g.lineTo(-40, -18); g.quadraticCurveTo(-30, -24, -22, -24); g.lineTo(-12, -40); g.lineTo(14, -40); g.lineTo(26, -24); g.quadraticCurveTo(42, -22, 44, -10); g.lineTo(44, -4); g.closePath(); g.fillStyle = c; g.fill(); g.strokeStyle = CS_INK; g.lineWidth = 4; g.stroke();
            g.fillStyle = '#bfe6ff'; g.beginPath(); g.moveTo(-8, -36); g.lineTo(10, -36); g.lineTo(18, -24); g.lineTo(-16, -24); g.closePath(); g.fill(); g.fillStyle = '#16162a'; for (const wx of [-24, 26]) { g.beginPath(); g.arc(wx, -3, 8, 0, TAU); g.fill(); } g.fillStyle = '#fff6c8'; g.fillRect(40, -16, 5, 7); g.restore(); });
    },
    talk(g, t) {
        mwRock(g, 340, 260, '#6a6a9a', 51, { c1: '#4a3a88', c2: '#181040' });
        g.save(); g.beginPath(); g.ellipse(0, 0, 336, 86, 0, 0, TAU); g.clip(); g.strokeStyle = 'rgba(30,30,70,0.35)'; g.lineWidth = 3; for (let i = -6; i <= 6; i++) { g.beginPath(); g.moveTo(i * 56, -90); g.lineTo(i * 56 + 30, 90); g.stroke(); g.beginPath(); g.moveTo(-340, i * 26); g.lineTo(340, i * 26); g.stroke(); } g.restore();
        // lamp
        g.strokeStyle = CS_INK; g.lineWidth = 12; g.beginPath(); g.moveTo(-230, 10); g.lineTo(-230, -330); g.stroke(); g.strokeStyle = '#3a3a5a'; g.lineWidth = 6; g.stroke(); g.fillStyle = '#fff2c0'; g.beginPath(); g.roundRect(-262, -384, 64, 60, 14); g.fill(); g.strokeStyle = CS_INK; g.lineWidth = 5; g.stroke(); m2Glow(g, -230, -350, 300, '#ffe2a0', 0.6);
        g.fillStyle = 'rgba(255,226,160,0.2)'; g.beginPath(); g.ellipse(-120, 20, 260, 56, 0, 0, TAU); g.fill();
        // bench
        g.fillStyle = '#b8845a'; g.strokeStyle = CS_INK; g.lineWidth = 4.5; for (const y of [-76, -54, -22]) { g.beginPath(); g.roundRect(120, y, 190, 14, 5); g.fill(); g.stroke(); } g.fillRect(134, -22, 10, 40); g.fillRect(286, -22, 10, 40);
        // two people, taking turns
        const turn = Math.floor(mwCount('pluck', t) / 2) % 2, sp = 0.5 + 0.5 * Math.sin(t * 22), ge = Math.sin(t * 9);
        m2Folk(g, -70, 4, { h: 190, dir: 1, shirt: '#ff8a3c', pants: '#2a3a6a', hair: '#2a1c14', t, talk: turn === 0 ? sp : 0, lean: turn === 0 ? 0.06 : -0.03, armR: turn === 0 ? [-1.5 + ge * 0.4, -2.3 + ge * 0.5] : [0.1, 0.3], armL: turn === 0 ? [-0.9 - ge * 0.3, -1.9] : [0.2, 0.5] });
        m2Folk(g, 70, 4, { h: 178, dir: -1, shirt: '#c9a0ff', pants: '#3a3250', hair: '#8a4a2a', longHair: 1, t, talk: turn === 1 ? sp : 0, lean: turn === 1 ? 0.06 : -0.04 + 0.03 * Math.sin(t * 7), armR: turn === 1 ? [-1.3 + ge * 0.5, -2.5 + ge * 0.4] : [0.5, 2.0], armL: [0.2, 0.4] });
        // speech bubbles with moving scribbles; an old one drifting up and fading
        const bub = (x, y, w, h, tail, k, c, kind) => { if (k <= 0) return; const s = backOut(clamp(k), 2); g.save(); g.translate(x, y); g.scale(s, s); g.beginPath(); g.roundRect(-w / 2, -h / 2, w, h, 26); g.fillStyle = '#fbf8f0'; g.fill(); g.strokeStyle = CS_INK; g.lineWidth = 5; g.stroke(); g.beginPath(); g.moveTo(tail * 20, h / 2 - 2); g.lineTo(tail * 50, h / 2 + 34); g.lineTo(tail * 54, h / 2 - 2); g.fillStyle = '#fbf8f0'; g.fill(); g.stroke();
            g.strokeStyle = c; g.lineWidth = 6; g.lineCap = 'round'; if (kind === 0) { for (let i = 0; i < 3; i++) { const ww = (w - 50) * clamp(k * 2.4 - i * 0.5) * (i === 2 ? 0.6 : 1); if (ww > 2) { g.beginPath(); for (let x2 = 0; x2 <= ww; x2 += 8) g.lineTo(-w / 2 + 25 + x2, -h / 2 + 28 + i * 24 + Math.sin(x2 * 0.3 + i) * 4); g.stroke(); } } }
            else if (kind === 1) { for (let i = 0; i < 3; i++) { g.fillStyle = c; g.beginPath(); g.arc(-30 + i * 30, Math.sin(t * 10 - i * 1.2) * 8, 9, 0, TAU); g.fill(); } }
            else { g.font = '800 70px Inter'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = c; g.fillText('?!', 0, 4); } g.restore(); };
        const lastP = MW_E.pluck.filter(e => e <= t).pop() || 12, kk = (t - lastP) / 0.2;
        bub(-150, -300, 220, 120, 1, turn === 0 ? kk + 0.6 : 1, '#ff8a3c', 0);
        bub(170, -280, 170, 100, -1, turn === 1 ? kk + 0.6 : 1, '#8a5ad8', turn === 1 ? 2 : 1);
        { const u = (t * 0.45) % 1; g.save(); g.globalAlpha = 0.6 * (1 - u); bub(20, -420 - u * 120, 130, 80, 1, 1, '#3a8f8a', 0); g.restore(); }
    },
    note(g, t) {
        const ping = mwP('kick', t, 0.16);
        m2Glow(g, 0, 0, 760, '#ff6a4a', 0.2 + 0.12 * ping);
        adNotebook(g, 0, 0, 0.78, -0.1, { glow: 0.5 + 0.3 * ping, shadow: 0 });
        g.save(); g.rotate(-0.1);
        // the page that is still empty: three numbered lines, a pencil hesitating over the first, a red question mark
        g.strokeStyle = 'rgba(42,74,168,0.85)'; g.lineWidth = 5; g.lineCap = 'round'; const wr = clamp((t - 13.6) / 1.5);
        g.beginPath(); for (let k = 0; k <= 16 * wr; k++) { const xx = 60 + k * 9, yy = 60 + Math.sin(k * 1.7) * 7; k ? g.lineTo(xx, yy) : g.moveTo(xx, yy); } g.stroke();
        const px = 60 + 16 * wr * 9, py = 60 + Math.sin(t * 30) * 5; g.save(); g.translate(px, py); g.rotate(0.6 + Math.sin(t * 30) * 0.05); g.beginPath(); g.moveTo(0, 0); g.lineTo(12, -30); g.lineTo(36, -190); g.lineTo(-4, -196); g.lineTo(-12, -30); g.closePath(); g.fillStyle = '#ffc23c'; g.fill(); g.strokeStyle = CS_INK; g.lineWidth = 5; g.stroke(); g.fillStyle = '#f2d8b0'; g.beginPath(); g.moveTo(0, 0); g.lineTo(12, -30); g.lineTo(-12, -30); g.fill(); g.stroke(); g.fillStyle = '#ff7a8a'; g.fillRect(-4, -222, 40, 28); g.strokeRect(-4, -222, 40, 28); g.restore();
        g.font = '900 150px Inter'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = col('#e8352a', 0.75 + 0.25 * ping); g.save(); g.translate(240, 150); g.rotate(0.2 + 0.06 * Math.sin(t * 5)); g.scale(1 + 0.12 * ping, 1 + 0.12 * ping); g.fillText('?', 0, 0); g.restore();
        g.restore();
        // an alarm clock rattling beside it
        g.save(); g.translate(-330, -250); g.rotate(Math.sin(t * 50) * 0.08); g.fillStyle = '#e8352a'; g.strokeStyle = CS_INK; g.lineWidth = 6; for (const sd of [-1, 1]) { g.beginPath(); g.arc(sd * 44, -62, 24, Math.PI, TAU); g.fill(); g.stroke(); } g.beginPath(); g.arc(0, 0, 70, 0, TAU); g.fill(); g.stroke(); g.fillStyle = '#fbf6ea'; g.beginPath(); g.arc(0, 0, 54, 0, TAU); g.fill(); g.lineWidth = 6; g.beginPath(); g.moveTo(0, 0); g.lineTo(0, -40); g.moveTo(0, 0); g.lineTo(26, 12); g.stroke();
        g.strokeStyle = col('#ffd27a', 0.9); g.lineWidth = 5; for (const a of [-2.5, -2.1, -1.0, -0.6]) { g.beginPath(); g.moveTo(Math.cos(a) * 96, Math.sin(a) * 96); g.lineTo(Math.cos(a) * (116 + 10 * Math.sin(t * 40)), Math.sin(a) * (116 + 10 * Math.sin(t * 40))); g.stroke(); } g.restore();
    },
};
function m2WorldState(i, t) { const [key, Tp, X, Y, k, halo] = M2_W[i], sc = m2Sc(t, Tp); return { key, sc, x: M2.vp[0] + X * sc + Math.sin(t * 0.8 + i * 2) * 8 * sc, y: M2.vp[1] + Y * sc + Math.sin(t * 1.2 + i * 1.7) * 10 * sc, k, halo, Tp }; }
function m2DrawWorld(ctx, i, t) {
    const S = m2WorldState(i, t), sc = S.sc; if (sc > 5 || sc < 0.1) return;
    const a = clamp((sc - 0.1) / 0.1) * clamp((4.6 - sc) / 1.4), near = Math.max(0, sc - 1.3), blur = S.key === 'note' ? 0 : near * 7 + (sc < 0.4 ? 1.2 : 0);
    const fn = c => { c.save(); c.translate(S.x, S.y); c.scale(sc * S.k, sc * S.k); c.rotate(Math.sin(t * 0.7 + i) * 0.02); c.lineJoin = 'round'; M2_SCENE[S.key](c, t);
        c.restore(); };
    // its light in the void
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; const hr = 520 * sc * S.k; ctx.fillStyle = rgr(ctx, S.x, S.y - 150 * sc * S.k, 10, hr, [[0, col(S.halo, 0.2 * a)], [0.5, col(S.halo, 0.06 * a)], [1, col(S.halo, 0)]]); ctx.fillRect(S.x - hr, S.y - 150 * sc * S.k - hr, hr * 2, hr * 2); ctx.restore();
    if (blur > 0.5 || a < 0.995) csAlphaGroup(ctx, 'm2W' + i, a, fn, `blur(${Math.min(16, blur).toFixed(1)}px)`); else fn(ctx);
    // far worlds sink into the colour of the void
    if (sc < 0.6) { ctx.save(); ctx.globalCompositeOperation = 'source-over'; ctx.fillStyle = rgr(ctx, S.x, S.y - 150 * sc * S.k, 10, hr * 0.9, [[0, `rgba(70,56,170,${0.34 * (0.6 - sc) / 0.5})`], [1, 'rgba(70,56,170,0)']]); ctx.fillRect(S.x - hr, S.y - 150 * sc * S.k - hr, hr * 2, hr * 2); ctx.restore(); }
}
// things streaming past: loose pages, sparks, pebbles, notes. Each loops out of the distance and past the lens.
function m2Debris(ctx, t, front) {
    const N = 26;
    for (let i = 0; i < N; i++) { const ph = (t * 0.5 + hash(i * 5.7)) % 1, sc = 0.09 / (1 - ph * 0.975); if ((sc > 1) !== front) continue;
        const an = hash(i * 9.1) * TAU, rad = 260 + hash(i * 2.3) * 420, x = M2.vp[0] + Math.cos(an) * rad * sc, y = M2.vp[1] + Math.sin(an) * rad * 0.9 * sc, a = clamp(ph * 8) * clamp((3.4 - sc) / 1.4), kind = i % 4;
        if (a <= 0.01 || x < -200 || x > W + 200 || y < -200 || y > H + 200) continue;
        ctx.save(); ctx.translate(x, y); ctx.scale(sc, sc); ctx.rotate(t * (1 + hash(i) * 2) + i); ctx.globalAlpha = a * (front ? 0.7 : 1);
        if (kind === 0) { ctx.scale(1, 0.35 + 0.65 * Math.abs(Math.cos(t * 3 + i))); ctx.fillStyle = '#fffaf0'; ctx.strokeStyle = 'rgba(30,24,60,0.7)'; ctx.lineWidth = 3; ctx.beginPath(); ctx.rect(-42, -54, 84, 108); ctx.fill(); ctx.stroke(); ctx.strokeStyle = 'rgba(90,140,200,0.6)'; ctx.lineWidth = 3; for (let k = 0; k < 5; k++) { ctx.beginPath(); ctx.moveTo(-30, -36 + k * 18); ctx.lineTo(30 - (k === 4 ? 26 : 0), -36 + k * 18); ctx.stroke(); } }
        else if (kind === 1) { ctx.globalCompositeOperation = 'lighter'; const c = ['#7ff0ff', '#ffd27a', '#c9a0ff'][i % 3]; ctx.fillStyle = rgr(ctx, 0, 0, 2, 60, [[0, col('#ffffff', 0.95)], [0.25, col(c, 0.5)], [1, col(c, 0)]]); ctx.fillRect(-60, -60, 120, 120); ctx.fillStyle = col('#ffffff', 0.9); ctx.beginPath(); ctx.moveTo(0, -70); ctx.lineTo(6, 0); ctx.lineTo(0, 70); ctx.lineTo(-6, 0); ctx.fill(); ctx.beginPath(); ctx.moveTo(-70, 0); ctx.lineTo(0, 6); ctx.lineTo(70, 0); ctx.lineTo(0, -6); ctx.fill(); }
        else if (kind === 2) { ctx.fillStyle = lgr(ctx, -40, -40, 40, 40, [[0, '#7a6ac8'], [1, '#241a58']]); ctx.strokeStyle = 'rgba(20,14,50,0.9)'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(-44, -10); ctx.lineTo(-16, -40); ctx.lineTo(30, -30); ctx.lineTo(46, 8); ctx.lineTo(14, 40); ctx.lineTo(-30, 30); ctx.closePath(); ctx.fill(); ctx.stroke(); }
        else mwNoteGlyph(ctx, 0, 0, 2.2, 0, ['#ffb45a', '#7ff0ff', '#c9a2ff'][i % 3], i % 2);
        ctx.restore(); }
}
// the planetary system round the hero planet: four more worlds on tilted orbits, in front of it and behind it
const M2_PL = [[250, 0.9, 30, ['#ffd27a', '#e8603c'], 0], [390, 0.62, 46, ['#7ff0ff', '#2a78b8'], 1.7], [540, 0.45, 26, ['#ff9ab0', '#a83a6a'], 3.4], [700, 0.34, 58, ['#c9f0a0', '#3f8f6a'], 5.0]];
function m2Planets(ctx, t, S, a, front) {
    if (a <= 0.01) return; ctx.save(); ctx.translate(S.x, S.y - 30 * S.s); ctx.scale(S.s, S.s); ctx.rotate(-0.32); ctx.globalAlpha *= a;
    M2_PL.forEach(([R, w, r, [c0, c1], ph], i) => { const an = t * w * 2.2 + ph, sn = Math.sin(an), isFront = sn > 0;
        if (!front) { ctx.strokeStyle = `rgba(190,170,255,${0.2})`; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.ellipse(0, 0, R, R * 0.3, 0, Math.PI, TAU); ctx.stroke(); } else { ctx.strokeStyle = 'rgba(190,170,255,0.2)'; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.ellipse(0, 0, R, R * 0.3, 0, 0, Math.PI); ctx.stroke(); }
        if (isFront !== front) return; const x = Math.cos(an) * R, y = sn * R * 0.3, rr = r * (1 + 0.22 * sn);
        ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = rgr(ctx, x, y, rr * 0.5, rr * 2.4, [[0, col(c0, 0.3)], [1, col(c0, 0)]]); ctx.fillRect(x - rr * 2.4, y - rr * 2.4, rr * 4.8, rr * 4.8); ctx.restore();
        ctx.beginPath(); ctx.arc(x, y, rr, 0, TAU); ctx.fillStyle = rgr(ctx, x - rr * 0.35, y - rr * 0.4, rr * 0.1, rr * 1.3, [[0, c0], [1, c1]]); ctx.fill(); ctx.strokeStyle = 'rgba(24,16,60,0.9)'; ctx.lineWidth = 3; ctx.stroke();
        ctx.save(); ctx.clip(); ctx.strokeStyle = 'rgba(255,255,255,0.25)'; ctx.lineWidth = rr * 0.16; for (let k = -1; k <= 1; k++) { ctx.beginPath(); ctx.moveTo(x - rr, y + k * rr * 0.45 + Math.sin(t * 2 + i) * 2); ctx.quadraticCurveTo(x, y + k * rr * 0.45 + rr * 0.18, x + rr, y + k * rr * 0.45); ctx.stroke(); } ctx.fillStyle = 'rgba(20,10,60,0.4)'; ctx.beginPath(); ctx.arc(x + rr * 0.6, y + rr * 0.5, rr * 1.1, 0, TAU); ctx.fill(); ctx.restore();
        if (i === 3) { const ma = t * 5; ctx.fillStyle = '#eef2ff'; ctx.beginPath(); ctx.arc(x + Math.cos(ma) * rr * 1.7, y + Math.sin(ma) * rr * 0.6, rr * 0.2, 0, TAU); ctx.fill(); } });
    ctx.restore();
}
// ---------------------------------------------------------------- Theo inside it
// 13.1 the classroom slides by on his right hand (screen left): he looks | 13.55 the kite! - he turns and REACHES for it |
// 14.12 the city roars past below on the other side: the reach falters, his head snaps round | 14.55 the voices |
// 14.75 the notebook has grown over everything: he looks up at it, the hand sinks.
const m2Act = csActor(csKeys([
    [12.7, { yaw: 0, pitch: -0.2, roll: 0, lookX: 0, lookY: -0.7, wide: 0.9, browUp: 0.95, jaw: 0.3, oh: 0.5, smile: 0.1, shoulders: 0.2, headDx: 0 }],
    [13.02, { pitch: -0.22, lookY: -0.8, jaw: 0.34 }, 'io'], [13.06, { lookX: -0.7, lookY: -0.3 }, 's'],
    [13.2, { yaw: -0.3, pitch: -0.05, roll: -0.05, lookX: -0.72, lookY: -0.25, smile: 0.4, cheek: 0.3, jaw: 0.16, oh: 0.1, browUp: 0.7, wide: 0.6, headDx: -12 }, 'io'],
    [13.5, { yaw: -0.34, lookX: -0.6, lookY: -0.1, roll: -0.06 }, 'io'], [13.54, { lookX: 0.6, lookY: -0.6 }, 's'],                // the eyes jump first
    [13.7, { yaw: 0.34, pitch: -0.2, roll: 0.07, lookX: 0.7, lookY: -0.6, smile: 0.7, cheek: 0.6, jaw: 0.34, oh: 0.2, browUp: 1, wide: 0.9, headDx: 16 }, 'io'],
    [14.08, { yaw: 0.38, pitch: -0.16, lookX: 0.76, lookY: -0.4, smile: 0.75 }, 'io'], [14.13, { lookX: -0.6, lookY: 0.5 }, 's'],
    [14.3, { yaw: -0.3, pitch: 0.12, roll: -0.06, lookX: -0.74, lookY: 0.5, smile: 0.2, cheek: 0.1, jaw: 0.3, oh: 0.45, browUp: 0.8, browUpL: 0.2, wide: 0.85, headDx: -14 }, 'io'],
    [14.52, { yaw: -0.26, lookX: -0.6, lookY: 0.4 }, 'io'], [14.56, { lookX: 0.62, lookY: -0.1 }, 's'],
    [14.7, { yaw: 0.26, pitch: -0.04, roll: 0.04, lookX: 0.66, lookY: -0.14, smile: 0.3, jaw: 0.14, oh: 0.1, browUp: 0.5, wide: 0.5, headDx: 10 }, 'io'],
    [14.78, { lookX: 0.1, lookY: -0.9 }, 's'],
    [14.94, { yaw: 0.04, pitch: -0.3, roll: 0, lookX: 0.04, lookY: -0.9, smile: 0, sad: 0.5, browUp: 0.7, browIn: 0.8, wide: 0.8, jaw: 0.3, oh: 0.35, headDx: 0 }, 'io'],
    [15.2, { pitch: -0.34 }, 'io']]),
    { blinks: [[13.08, 0.1, 1], [13.56, 0.09, 1], [14.15, 0.1, 1], [14.8, 0.1, 1]], breath: { rate: 20, amp: 1.2 }, drift: 0.006, lag: 1.8, seed: 41 });
function mwWorld(ctx, t, o = {}) {
    const cam = { x: Math.sin(t * 0.5) * 10, y: Math.cos(t * 0.4) * 6, z: 1.1 - 0.08 * easeOut(span(t, 12.6, 14.118), 2.4) + 0.03 * clamp((t - 14.118) / 0.9), r: Math.sin(t * 0.45) * 0.008 };
    // the sky drifts toward us too, slowly
    layer(ctx, cam, 0.25, () => { const z = 1 + 0.07 * clamp((t - 12.4) / 2.6); ctx.save(); ctx.translate(540, 760); ctx.scale(z, z); ctx.translate(-540, -760); ctx.drawImage(mwSky(), -160, -190); ctx.restore(); });
    layer(ctx, cam, 0.4, () => {
        csShafts(ctx, t, [{ x0: 1180, y0: 120, x1: 200, y1: 1500, w0: 60, w1: 380, a: 0.2, col: '#8a4dff' }, { x0: -100, y0: 260, x1: 760, y1: 1700, w0: 50, w1: 320, a: 0.15, col: '#3fe0ff', ph: 2 }, { x0: 700, y0: -100, x1: 480, y1: 1300, w0: 40, w1: 260, a: 0.12 + 0.1 * mwP('whistle', t, 0.4), col: '#ff8a3c', ph: 4 }]);
        csDust(ctx, t, { x: -60, y: -60, w: W + 120, h: H + 120, n: 110, seed: 77, a: 0.7, size: 2.4 });
    });
    const T = MW.theo, rise = easeOut(span(t, 12.72, 13.25), 2.6), si = mwIdx('solar');
    // the planetary system: the planet from his eye, and four more turning round it
    const HS = (o.hero) ? o.hero : mwIslState(si, t), sysA = o.hero ? o.hero.sys : 1;
    layer(ctx, cam, 0.7, () => { m2Planets(ctx, t, HS, sysA, false); if (o.hero) mwIsland(ctx, si, t, { state: o.hero, sysAlpha: o.hero.sys }); else mwIsland(ctx, si, t); m2Planets(ctx, t, HS, sysA, true); });
    // worlds and debris still ahead of him (far to near)
    const WS = M2_W.map((w, i) => m2WorldState(i, t)), order = WS.map((_, i) => i).sort((a, b) => WS[a].sc - WS[b].sc);
    layer(ctx, cam, 1, () => { m2Debris(ctx, t, false); for (const i of order) if (WS[i].sc <= 1.0) m2DrawWorld(ctx, i, t); });
    // Theo, carried along with the camera
    if (rise > 0) layer(ctx, cam, 1, () => {
        const ex = m2Act(t), s = T.s;
        ex.wind = 0.3 + 0.1 * Math.sin(t * 1.3); ex.hairLag = clamp(ex.hairLag || 0, -14, 14); ex.hairLift = 0.3 + 0.1 * Math.sin(t * 1.7); ex.pupil = 0.5 + 0.3 * mwP('kick', t, 0.2);
        const reach = easeInOut(span(t, 13.58, 13.86), 2) * (1 - 0.45 * smoother(span(t, 14.1, 14.28))) * (1 - smoother(span(t, 14.72, 15.0))), falter = adWobble(t, 14.12, 5, 7);
        ex.lean = (ex.yaw || 0) * 0.16 + 0.05 * reach; ex.bodyDx = (ex.yaw || 0) * 40 + 14 * reach; ex.bodyDy = -16 * reach + 10 * smoother(span(t, 14.8, 15.0)); ex.squash = -0.02 * reach; ex.shrugR = 0.5 * reach; ex.shoulders = (ex.shoulders || 0) + 0.25 * smoother(span(t, 14.8, 15.0));
        const y = T.y + (1 - rise) * 520 + Math.sin(t * 1.5) * 8, x = T.x + Math.sin(t * 0.9) * 5, B = adBody(x, y, s, ex);
        // the reaching hand (his left, screen right). He reaches INTO the scene, toward the homework world coming at him:
        // we see the back of the hand, the arm aims at the target, the wrist leads and the fingers open late, then the
        // whole thing falters when the next world steals his eyes.
        const NW = WS[4], shx = x + 215 * s, shy = y + 318 * s, dl = Math.hypot(NW.x - shx, NW.y - shy) || 1;
        let dx = (NW.x - shx) / dl, dy = (NW.y - shy) / dl; dx = clamp(dx, 0.1, 0.62); dy = -Math.sqrt(1 - dx * dx);
        const ext = lerp(40, 520, reach) + falter * 26, droop = Math.max(0, falter) * 0.25 + 0.5 * smoother(span(t, 14.1, 14.28));
        const wxh = shx + dx * ext * s + 30 * s * (1 - reach), wyh = shy + dy * ext * s + (1 - reach) * 20 * s + Math.sin(t * 7) * 3 * reach;
        const hs = s * lerp(1.0, 0.9, reach), hrot = Math.atan2(dx, -dy) + 0.1 * falter + 0.35 * droop - 0.25 * (1 - reach), Hh = adOpenArmH(wxh, wyh, hs, hrot);
        const open = easeOut(span(t, 13.7, 13.98), 2) * (1 - droop);   // the fingers open after the arm is already moving
        const fig = { outfit: 'hoodie', t, twist: (ex.yaw || 0) * 0.5, stringLag: Math.sin(t * 1.6) * 14 - (ex.yaw || 0) * 30, arms: reach > 0.02 ? [{ sd: 1, hand: Hh, defer: true, noHand: true, elbow: [lerp(shx, wxh, 0.5) + (-dy) * lerp(150, 46, reach) * s, lerp(shy, wyh, 0.5) + dx * lerp(150, 46, reach) * s + 40 * s * (1 - reach)] }] : [] };
        const tg = order.slice().sort((a, b) => Math.abs(Math.log(WS[a].sc)) - Math.abs(Math.log(WS[b].sc)))[0], near = WS[tg];
        ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = rgr(ctx, x, y - 120, 30, 620, [[0, `rgba(120,90,255,${0.22 * rise})`], [1, 'rgba(120,90,255,0)']]); ctx.fillRect(0, 500, W, 1500); ctx.restore();
        csAlphaGroup(ctx, 'm2Theo', clamp(rise * 1.8), c => {
            c.save(); B.apply(c);
            csFig(c, x, y, s, CS_PERS.theo, ex, CS_LT.mind, t, fig);
            for (const A of fig.deferred || []) csArm(c, A);
            if (reach > 0.02) adHandOpen(c, wxh, wyh, hs, hrot, { flip: true, spread: 0.25 + 0.55 * open, curl: [0.55 - 0.47 * open, 0.6 - 0.5 * open, 0.66 - 0.5 * open, 0.72 - 0.48 * open], thumb: 0.35 + 0.5 * open, thumbCurl: 0.5 - 0.35 * open });
            c.restore();
            // the passing worlds colour him; the void takes his lower half
            c.save(); c.globalCompositeOperation = 'source-atop';
            WS.forEach((w, i) => { const k = clamp(1 - Math.abs(Math.log(w.sc)) / 0.9); if (k <= 0) return; c.fillStyle = rgr(c, lerp(x, w.x, 0.6), lerp(y - 260, w.y, 0.5), 30, 640, [[0, col(w.halo, 0.1 * k)], [1, col(w.halo, 0)]]); c.fillRect(0, 0, W, H); });
            c.fillStyle = lgr(c, 0, 1500, 0, H, [[0, 'rgba(20,20,90,0)'], [1, 'rgba(20,20,90,0.55)']]); c.fillRect(0, 1500, W, 420);
            c.restore();
        }, 'blur(0px)');
    });
    // what has already passed him: big, soft, leaving the frame
    layer(ctx, cam, 1, () => { for (const i of order) if (WS[i].sc > 1.0) m2DrawWorld(ctx, i, t); m2Debris(ctx, t, true); });
    layer(ctx, cam, 1.6, () => { csBokeh(ctx, t, { x: -100, y: 900, w: W + 200, h: 1100, n: 8, r: 80, a: 0.1, cols: ['#8a4dff', '#3fe0ff', '#ff8a3c'], seed: 91 }); });
}
