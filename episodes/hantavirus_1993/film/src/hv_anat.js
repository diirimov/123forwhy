// ============================================================================
// HANTAVIRUS 1993 · the medical layer: chest cutaway (lungs, bronchi, heart), the alveoli and their capillary net,
// one air sac in cross-section (how fluid takes the place of air), the airway fly-through, the virion (EM view),
// the deer mouse, dust motes, the map of the United States with yearly cases.
// Medically general on purpose: capillaries in the lungs leak plasma into the air sacs, oxygen can no longer cross.
// ============================================================================
'use strict';
const HV_LUNG = { pink: '#e88a8a', pinkD: '#b85a6a', pinkL: '#ffc0b8', blood: '#c82a3a', vein: '#4a5ab8', fluid: '#8ac0d8', fluidD: '#4a7a9a' };

// a lung outline (right lung when side = 1, drawn mirrored); unit size ~ 1 (height 2)
function hvLungPath(ctx, side, sc = 1) {
    ctx.beginPath();
    ctx.moveTo(side * 0.12 * sc, -0.92 * sc);
    ctx.bezierCurveTo(side * 0.45 * sc, -1.0 * sc, side * 0.78 * sc, -0.3 * sc, side * 0.82 * sc, 0.55 * sc);
    ctx.bezierCurveTo(side * 0.84 * sc, 0.95 * sc, side * 0.5 * sc, 1.0 * sc, side * 0.12 * sc, 0.82 * sc);
    ctx.bezierCurveTo(side * (side > 0 ? 0.18 : 0.3) * sc, 0.5 * sc, side * 0.05 * sc, 0.2 * sc, side * 0.1 * sc, -0.1 * sc);
    ctx.bezierCurveTo(side * 0.05 * sc, -0.4 * sc, side * 0.06 * sc, -0.7 * sc, side * 0.12 * sc, -0.92 * sc);
    ctx.closePath();
}
// recursive bronchial tree (deterministic); draws into the current path style
function hvBronchi(ctx, x, y, a, len, w, depth, seed, o = {}) {
    if (depth <= 0 || len < 4) return;
    const x2 = x + Math.cos(a) * len, y2 = y + Math.sin(a) * len;
    ctx.lineWidth = w; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x2, y2); ctx.stroke();
    const r = hash(seed * 7.3 + depth), sp = 0.42 + r * 0.25;
    hvBronchi(ctx, x2, y2, a - sp, len * (0.72 + r * 0.1), w * 0.7, depth - 1, seed * 2 + 1, o);
    hvBronchi(ctx, x2, y2, a + sp * 0.9, len * (0.68 + r * 0.1), w * 0.7, depth - 1, seed * 2 + 2, o);
}
// the chest cutaway: a translucent torso with the lungs breathing, bronchi, the heart beating on the kick
// o: breath 0..1, fluid 0..1 (fills both lungs from the bases), leak 0..1 (sparkling leaks), heart (pulse), skin colour
function hvChest(ctx, x, y, s, t, o = {}) {
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    const br = o.breath ?? 0.5, ls = 1 + br * 0.06, fluid = o.fluid || 0;
    // torso silhouette (the body we look into), skin faintly visible
    const torso = () => { ctx.beginPath(); ctx.moveTo(-160, -620); ctx.bezierCurveTo(-170, -560, -380, -560, -420, -480); ctx.bezierCurveTo(-450, -300, -400, 0, -360, 300); ctx.lineTo(-330, 560); ctx.lineTo(330, 560); ctx.lineTo(360, 300); ctx.bezierCurveTo(400, 0, 450, -300, 420, -480); ctx.bezierCurveTo(380, -560, 170, -560, 160, -620); ctx.closePath(); };
    torso(); ctx.fillStyle = col(o.skin || '#b07a52', 0.55); ctx.fill(); ctx.strokeStyle = col(HVINK, 0.9); ctx.lineWidth = 5; ctx.stroke();
    ctx.save(); torso(); ctx.clip();
    ctx.fillStyle = rg(ctx, 0, -80, 50, 600, [[0, 'rgba(40,10,20,0.55)'], [1, 'rgba(20,6,12,0.85)']]); ctx.fillRect(-500, -700, 1000, 1300);
    // ribs (behind the lungs, faint) and spine
    ctx.strokeStyle = 'rgba(255,240,220,0.22)'; ctx.lineWidth = 14; for (let i = 0; i < 9; i++) { const yy = -420 + i * 82; [-1, 1].forEach(sd => { ctx.beginPath(); ctx.moveTo(sd * 20, yy); ctx.bezierCurveTo(sd * 220, yy - 50, sd * 380, yy + 20, sd * 360, yy + 120); ctx.stroke(); }); }
    // trachea
    ctx.fillStyle = '#e8b0a8'; ctx.fillRect(-26, -640, 52, 300); ctx.strokeStyle = 'rgba(120,40,50,0.6)'; ctx.lineWidth = 3; for (let k = 0; k < 10; k++) { ctx.beginPath(); ctx.moveTo(-26, -620 + k * 28); ctx.lineTo(26, -620 + k * 28); ctx.stroke(); }
    // lungs
    [-1, 1].forEach(side => {
        ctx.save(); ctx.translate(side * 30, -60); ctx.scale(380 * ls, 400 * ls);
        hvLungPath(ctx, side); ctx.fillStyle = lg(ctx, 0, -1, 0, 1, [[0, HV_LUNG.pinkL], [0.5, HV_LUNG.pink], [1, HV_LUNG.pinkD]]); ctx.fill();
        ctx.save(); hvLungPath(ctx, side); ctx.clip();
        // mottled texture
        for (let k = 0; k < 60; k++) { ctx.fillStyle = `rgba(180,60,80,${0.08 + hash(k * 3 + side) * 0.1})`; ellipse(ctx, side * (0.1 + hash(k) * 0.75), -0.9 + hash(k + 7) * 1.9, 0.04 + hash(k + 2) * 0.05, 0.03 + hash(k + 5) * 0.04); ctx.fill(); }
        // fluid rising from the base, a wavy surface
        if (fluid > 0) { const lv = 1 - fluid * 1.9; ctx.beginPath(); ctx.moveTo(-1, 1.2); for (let k = 0; k <= 30; k++) { const xx = -1 + k / 15; ctx.lineTo(xx, lv + Math.sin(xx * 9 + t * 5) * 0.018 + Math.sin(xx * 23 - t * 7) * 0.008); } ctx.lineTo(1, 1.2); ctx.closePath();
            ctx.fillStyle = lg(ctx, 0, lv, 0, 1, [[0, 'rgba(170,220,240,0.78)'], [1, 'rgba(60,120,170,0.9)']]); ctx.fill();
            ctx.strokeStyle = 'rgba(230,250,255,0.9)'; ctx.lineWidth = 0.012; ctx.beginPath(); for (let k = 0; k <= 30; k++) { const xx = -1 + k / 15; const yy = lv + Math.sin(xx * 9 + t * 5) * 0.018 + Math.sin(xx * 23 - t * 7) * 0.008; k ? ctx.lineTo(xx, yy) : ctx.moveTo(xx, yy); } ctx.stroke();
            // bubbles in the fluid
            for (let k = 0; k < 14; k++) { const u = (t * 0.4 + hash(k + side * 20)) % 1, bx = side * (0.15 + hash(k * 5) * 0.6), by = 1 - u * (1 - lv); if (by < lv) continue; ctx.strokeStyle = 'rgba(255,255,255,0.7)'; ctx.lineWidth = 0.006; ctx.beginPath(); ctx.arc(bx, by, 0.012 + hash(k) * 0.015, 0, TAU); ctx.stroke(); } }
        ctx.restore();
        // the bronchial tree
        ctx.strokeStyle = 'rgba(255,235,225,0.85)'; ctx.lineCap = 'round';
        hvBronchi(ctx, side * 0.1, -0.55, side > 0 ? 1.2 : Math.PI - 1.2, 0.34, 0.06, 6, side > 0 ? 3 : 5);
        hvLungPath(ctx, side); ctx.strokeStyle = HVINK; ctx.lineWidth = 0.012; ctx.stroke();
        // rim light
        ctx.strokeStyle = 'rgba(255,220,210,0.55)'; ctx.lineWidth = 0.02; ctx.beginPath(); ctx.arc(side * 0.4, 0.1, 0.62, side > 0 ? -1.2 : Math.PI + 0.2, side > 0 ? -0.2 : Math.PI + 1.2); ctx.stroke();
        ctx.restore();
    });
    // the heart: beats on the kick (o.heart), between and in front of the lungs
    const hb = o.heart ?? decayFrom('kick', t, 0.12);
    ctx.save(); ctx.translate(70, 190); ctx.rotate(-0.4); ctx.scale(0.62 * (1 + hb * 0.09), 0.62 * (1 + hb * 0.09));
    const heart = () => { ctx.beginPath(); ctx.moveTo(0, -120); ctx.bezierCurveTo(-90, -170, -170, -60, -110, 30); ctx.bezierCurveTo(-60, 100, 0, 140, 20, 170); ctx.bezierCurveTo(60, 110, 150, 60, 140, -30); ctx.bezierCurveTo(130, -140, 40, -150, 0, -120); ctx.closePath(); };
    heart(); ctx.fillStyle = lg(ctx, -100, -120, 100, 150, [[0, '#ff6a6a'], [1, '#8a1424']]); ctx.fill(); ctx.strokeStyle = HVINK; ctx.lineWidth = 4; ctx.stroke();
    ctx.strokeStyle = 'rgba(70,90,200,0.8)'; ctx.lineWidth = 8; ctx.beginPath(); ctx.moveTo(-40, -110); ctx.bezierCurveTo(-30, -40, 20, 0, 40, 90); ctx.stroke();
    ctx.fillStyle = '#c82a3a'; ctx.fillRect(-20, -190, 40, 80); ctx.restore();
    if (hb > 0.2) glow(ctx, 40, 170, 260, '#ff3a3a', 0.25 * hb);
    // leaks: sparkles of plasma along the vessels
    if (o.leak) for (let k = 0; k < 40; k++) { const side = k % 2 ? 1 : -1, ph = (t * 1.3 + hash(k)) % 1; const px = side * (90 + hash(k * 3) * 260), py = -380 + hash(k * 7) * 700; ctx.fillStyle = `rgba(200,240,255,${0.8 * o.leak * Math.sin(ph * Math.PI)})`; ellipse(ctx, px, py + ph * 30, 6, 9); ctx.fill(); }
    ctx.restore();
    torso(); ctx.strokeStyle = col(o.rim || '#ffd8b0', 0.5); ctx.lineWidth = 3; ctx.stroke();
    ctx.restore();
}

// the alveoli: a grape cluster of air sacs at the end of a bronchiole, wrapped in capillaries; o.leak 0..1, o.fill 0..1
function hvAlveoli(ctx, x, y, s, t, o = {}) {
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    const r = rngFrom(5), sacs = [];
    // packing: a rough hemisphere of circles
    for (let ring = 0; ring < 4; ring++) { const n = [1, 6, 10, 12][ring]; for (let k = 0; k < n; k++) { const a = k / n * TAU + ring * 0.3, d = ring * 150; sacs.push([Math.cos(a) * d * 1.05 + (r() - 0.5) * 30, Math.sin(a) * d * 0.95 + (r() - 0.5) * 30, 95 + r() * 30 - ring * 6, ring]); } }
    sacs.sort((a, b) => b[3] - a[3]);
    const br = 1 + Math.sin(t / (BEAT * 2) * TAU) * 0.03 * (1 - (o.fill || 0));
    // the bronchiole stem
    ctx.fillStyle = HV_LUNG.pinkL; ctx.strokeStyle = HVINK; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(-70, -1100); ctx.lineTo(70, -1100); ctx.lineTo(46, -380); ctx.lineTo(-46, -380); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.strokeStyle = 'rgba(160,60,70,0.5)'; ctx.lineWidth = 3; for (let k = 0; k < 14; k++) { ctx.beginPath(); ctx.moveTo(-66 + k * 0.8, -1080 + k * 50); ctx.lineTo(66 - k * 0.8, -1080 + k * 50); ctx.stroke(); }
    sacs.forEach(([sx, sy, sr, ring], i) => {
        const R = sr * br;
        ctx.save(); ctx.translate(sx, sy);
        ctx.beginPath(); ctx.arc(0, 0, R, 0, TAU); ctx.fillStyle = rg(ctx, -R * 0.3, -R * 0.35, R * 0.1, R, [[0, '#ffd8d0'], [0.6, '#f0a0a0'], [1, '#c86a7a']]); ctx.fill();
        // fluid in the sac (from the bottom up)
        const f = clamp((o.fill || 0) * 1.4 - hash(i) * 0.4);
        if (f > 0) { ctx.save(); ctx.beginPath(); ctx.arc(0, 0, R - 3, 0, TAU); ctx.clip(); const lv = R - f * 2 * R; ctx.fillStyle = 'rgba(120,190,220,0.8)'; ctx.fillRect(-R, lv + Math.sin(t * 4 + i) * 3, 2 * R, 2 * R); ctx.strokeStyle = 'rgba(230,250,255,0.9)'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(-R, lv + Math.sin(t * 4 + i) * 3); ctx.lineTo(R, lv + Math.sin(t * 4 + i) * 3); ctx.stroke(); ctx.restore(); }
        // capillary net over the sac: red (oxygenated) and blue vessels, branching curves
        ctx.save(); ctx.beginPath(); ctx.arc(0, 0, R, 0, TAU); ctx.clip();
        for (let k = 0; k < 4; k++) { const a0 = hash(i * 9 + k) * TAU; ctx.strokeStyle = k % 2 === 0 ? col(HV_LUNG.vein, 0.55) : col(HV_LUNG.blood, 0.6); ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(Math.cos(a0) * R * 1.1, Math.sin(a0) * R * 1.1); ctx.quadraticCurveTo(Math.cos(a0 + 1.6) * R * 0.3, Math.sin(a0 + 1.6) * R * 0.3, Math.cos(a0 + 2.6) * R * 1.1, Math.sin(a0 + 2.6) * R * 1.1); ctx.stroke(); }
        ctx.restore();
        ctx.beginPath(); ctx.arc(0, 0, R, 0, TAU); ctx.strokeStyle = HVINK; ctx.lineWidth = 3.5; ctx.stroke();
        ctx.strokeStyle = 'rgba(255,240,235,0.7)'; ctx.lineWidth = 5; ctx.beginPath(); ctx.arc(0, 0, R - 8, -2.6, -1.4); ctx.stroke();
        // leaking: plasma droplets bead out of the vessels and run into the sac
        if (o.leak) for (let k = 0; k < 3; k++) { const ph = (t * (0.9 + hash(i + k) * 0.6) + hash(i * 3 + k)) % 1, a = hash(i * 5 + k) * TAU, dd = R * (0.75 - ph * 0.5);
            ctx.fillStyle = `rgba(210,245,255,${0.9 * o.leak * (1 - ph)})`; ctx.beginPath(); ctx.ellipse(Math.cos(a) * dd, Math.sin(a) * dd + ph * 20, 9, 13, 0, 0, TAU); ctx.fill(); ctx.strokeStyle = `rgba(40,90,130,${0.6 * o.leak * (1 - ph)})`; ctx.lineWidth = 2; ctx.stroke(); }
        ctx.restore();
    });
    // red blood cells flowing along a big arteriole across the front
    const path = t2 => [-700 + t2 * 1400, 520 + Math.sin(t2 * 5) * 60];
    ctx.strokeStyle = col(HV_LUNG.blood, 0.9); ctx.lineWidth = 60; ctx.lineCap = 'round'; ctx.beginPath(); for (let k = 0; k <= 40; k++) { const p = path(k / 40); k ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1]); } ctx.stroke();
    ctx.strokeStyle = 'rgba(255,190,190,0.5)'; ctx.lineWidth = 10; ctx.stroke();
    for (let k = 0; k < 18; k++) { const u = (k / 18 + t * 0.12) % 1, p = path(u); hvRBC(ctx, p[0], p[1], 20, hash(k) * 3); }
    ctx.restore();
}
function hvRBC(ctx, x, y, r, rot) { ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.fillStyle = '#d8283a'; ellipse(ctx, 0, 0, r, r * 0.78); ctx.fill(); ctx.fillStyle = '#9a1424'; ellipse(ctx, 0, 0, r * 0.45, r * 0.32); ctx.fill(); ctx.strokeStyle = '#5a0a14'; ctx.lineWidth = 2; ellipse(ctx, 0, 0, r, r * 0.78); ctx.stroke(); ctx.restore(); }

// one air sac in cross-section (a big circle) with the capillary along its floor.
// o.fill 0..1: fluid level; oxygen (blue dots) crosses into the red cells while the wall is dry, bounces off once flooded
function hvAirSac(ctx, x, y, R, t, o = {}) {
    ctx.save(); ctx.translate(x, y);
    const fill = o.fill || 0, lv = R - fill * 2 * R * 0.92;
    // the tissue around (pink, cellular)
    ctx.fillStyle = '#c86a7a'; ctx.fillRect(-W, -H, 2 * W, 2 * H);
    for (let k = 0; k < 80; k++) { const a = hash(k) * TAU, d = R + 40 + hash(k + 3) * 600; ctx.fillStyle = `rgba(255,190,190,${0.12 + hash(k + 5) * 0.12})`; ellipse(ctx, Math.cos(a) * d, Math.sin(a) * d, 30 + hash(k + 1) * 40, 20 + hash(k + 2) * 30, a); ctx.fill(); ctx.fillStyle = 'rgba(120,30,60,0.35)'; ellipse(ctx, Math.cos(a) * d, Math.sin(a) * d, 8, 6); ctx.fill(); }
    // the sac (air: pale, almost white-blue)
    ctx.beginPath(); ctx.arc(0, 0, R, 0, TAU); ctx.fillStyle = rg(ctx, -R * 0.2, -R * 0.3, R * 0.1, R, [[0, '#fff6f0'], [1, '#f4c8c8']]); ctx.fill();
    // the fluid
    if (fill > 0) { ctx.save(); ctx.beginPath(); ctx.arc(0, 0, R - 10, 0, TAU); ctx.clip();
        ctx.beginPath(); ctx.moveTo(-R, R); for (let k = 0; k <= 40; k++) { const xx = -R + k / 40 * 2 * R; ctx.lineTo(xx, lv + Math.sin(xx * 0.03 + t * 4) * 8 + Math.sin(xx * 0.07 - t * 6) * 4); } ctx.lineTo(R, R); ctx.closePath();
        ctx.fillStyle = lg(ctx, 0, lv, 0, R, [[0, 'rgba(160,220,240,0.92)'], [1, 'rgba(60,120,170,0.95)']]); ctx.fill();
        ctx.strokeStyle = '#ecfaff'; ctx.lineWidth = 5; ctx.beginPath(); for (let k = 0; k <= 40; k++) { const xx = -R + k / 40 * 2 * R; const yy = lv + Math.sin(xx * 0.03 + t * 4) * 8 + Math.sin(xx * 0.07 - t * 6) * 4; k ? ctx.lineTo(xx, yy) : ctx.moveTo(xx, yy); } ctx.stroke();
        for (let k = 0; k < 16; k++) { const u = (t * 0.35 + hash(k)) % 1, bx = -R * 0.8 + hash(k * 3) * R * 1.6, by = R - u * (R - lv); if (by < lv + 6) continue; ctx.strokeStyle = 'rgba(255,255,255,0.8)'; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.arc(bx, by, 5 + hash(k + 2) * 8, 0, TAU); ctx.stroke(); }
        ctx.restore(); }
    // the wall
    ctx.beginPath(); ctx.arc(0, 0, R, 0, TAU); ctx.strokeStyle = '#7a2a3a'; ctx.lineWidth = 14 + fill * 16; ctx.stroke(); ctx.strokeStyle = HVINK; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(0, 0, R + 7 + fill * 8, 0, TAU); ctx.stroke();
    // the capillary hugging the bottom of the sac: a tube with red cells moving right
    const cy = R + 60, cap = (u) => [-W + u * 2 * W, cy + Math.sin(u * 4) * 10];
    ctx.strokeStyle = '#a81a2a'; ctx.lineWidth = 90; ctx.lineCap = 'butt'; ctx.beginPath(); ctx.moveTo(-W, cy); ctx.lineTo(W, cy); ctx.stroke();
    ctx.strokeStyle = 'rgba(255,160,160,0.45)'; ctx.lineWidth = 70; ctx.stroke();
    ctx.strokeStyle = HVINK; ctx.lineWidth = 3; [-45, 45].forEach(d => { ctx.beginPath(); ctx.moveTo(-W, cy + d); ctx.lineTo(W, cy + d); ctx.stroke(); });
    for (let k = 0; k < 22; k++) { const u = (k / 22 + t * 0.08) % 1; const xx = -W + u * 2 * W; hvRBC(ctx, xx, cy + Math.sin(k * 2) * 12, 30, k + t); }
    // leaking plasma from the capillary into the sac (o.leak)
    if (o.leak) for (let k = 0; k < 10; k++) { const ph = (t * 0.8 + hash(k * 7)) % 1, xx = -R * 0.6 + hash(k) * R * 1.2; ctx.fillStyle = `rgba(200,240,255,${o.leak * 0.9 * Math.sin(ph * Math.PI)})`; ctx.beginPath(); ctx.ellipse(xx, R - 10 - ph * 120, 10, 14, 0, 0, TAU); ctx.fill(); }
    // oxygen molecules: pairs of blue dots falling through the air; cross the wall into the cells if dry; bounce on the fluid
    for (let k = 0; k < 22; k++) { const ph = (t * 0.45 + hash(k * 13)) % 1, xx = -R * 0.7 + hash(k * 3) * R * 1.4;
        let yy = -R * 0.8 + ph * (R * 1.8 + 80); let a = 1;
        if (fill > 0.05 && yy > lv - 10) { const back = yy - (lv - 10); yy = lv - 10 - back * 0.6; a = clamp(1 - back / 200); }
        if (yy > R + 60) a = 0;
        if (a <= 0.02) continue;
        ctx.fillStyle = col('#3a8aff', a); ctx.strokeStyle = col('#0a2a6a', a); ctx.lineWidth = 2; [-9, 9].forEach(d => { ctx.beginPath(); ctx.arc(xx + d, yy, 10, 0, TAU); ctx.fill(); ctx.stroke(); }); }
    // labels
    if (o.labels) { ctx.font = '800 34px Inter'; ctx.textAlign = 'left'; ctx.fillStyle = col('#ffffff', o.labels); ctx.strokeStyle = col('#000', 0.7 * o.labels); ctx.lineWidth = 6; ctx.lineJoin = 'round';
        [['AIR SAC', -R * 0.5, -R * 0.55], ['CAPILLARY', -R * 0.9, cy + 100], ['O₂', R * 0.55, -R * 0.2]].forEach(([s2, lx, ly]) => { ctx.strokeText(s2, lx, ly); ctx.fillText(s2, lx, ly); });
        if (fill > 0.15) { ctx.fillStyle = col('#bff0ff', o.labels); ctx.strokeText('FLUID', -60, R * 0.6); ctx.fillText('FLUID', -60, R * 0.6); } }
    ctx.restore();
}

// the airway fly-through: concentric cartilage rings, a pink tunnel, cilia; o.speed, o.fork (a split ahead)
function hvAirway(ctx, t, o = {}) {
    const cx = 540 + Math.sin(t * 0.8) * 40, cy = 900 + Math.cos(t * 0.6) * 30;
    ctx.fillStyle = rg(ctx, cx, cy, 0, 1300, [[0, '#1a0206'], [0.12, '#4a0a18'], [0.45, '#b84a5a'], [1, '#ffa8a8']]); ctx.fillRect(0, 0, W, H);
    const n = 22, adv = (t * (o.speed ?? 1.4)) % 1;
    for (let i = n; i >= 0; i--) {
        const z = (i - adv) / n; if (z <= 0) continue; const r = 1400 / (z * 9 + 0.6); if (r < 30) continue;
        const ox = (cx - 540) * (1 - z), oy = (cy - 900) * (1 - z), a = clamp(1.2 - z * 1.1);
        ctx.strokeStyle = col('#ffe0dc', 0.55 * a); ctx.lineWidth = Math.max(1.5, r * 0.09); ctx.beginPath(); ctx.ellipse(cx + ox, cy + oy, r, r * 1.08, 0, 0, TAU); ctx.stroke();
        ctx.strokeStyle = col('#5a0a18', 0.45 * a); ctx.lineWidth = Math.max(1, r * 0.03); ctx.beginPath(); ctx.ellipse(cx + ox, cy + oy, r * 1.06, r * 1.14, 0, 0, TAU); ctx.stroke();
    }
    // the fork ahead: two dark openings divided by a ridge (the carina)
    const fk = o.fork ?? 0.6; [-1, 1].forEach(sd => { ctx.fillStyle = rg(ctx, cx + sd * 90 * fk, cy, 0, 120 * fk + 40, [[0, '#060002'], [0.7, '#2a0410'], [1, 'rgba(60,8,20,0)']]); ctx.beginPath(); ctx.ellipse(cx + sd * 90 * fk, cy, 80 * fk + 30, 110 * fk + 30, sd * 0.2, 0, TAU); ctx.fill(); });
    ctx.strokeStyle = 'rgba(255,180,180,0.5)'; ctx.lineWidth = 10 * fk; ctx.beginPath(); ctx.moveTo(cx, cy - 100 * fk); ctx.lineTo(cx, cy + 100 * fk); ctx.stroke();
    // cilia waving along the walls
    ctx.strokeStyle = 'rgba(255,215,210,0.45)'; ctx.lineWidth = 3;
    for (let k = 0; k < 120; k++) { const a = k / 120 * TAU, rr = 620 + hash(k) * 400, x0 = cx + Math.cos(a) * rr, y0 = cy + Math.sin(a) * rr * 1.08, w = Math.sin(t * 9 + k * 0.7) * 0.35; ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x0 - Math.cos(a + w) * 46, y0 - Math.sin(a + w) * 46); ctx.stroke(); }
}

// the virion as an electron micrograph would show it (false colour): a round particle with a lattice of spikes
function hvVirion(ctx, x, y, r, t, seed = 1, o = {}) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(t * 0.3 * (hash(seed) - 0.5) + seed);
    const c0 = o.c0 || '#d8a040', c1 = o.c1 || '#7a3a10', sp = o.spike || '#f0d080';
    // spikes (glycoprotein lattice) around the rim
    const n = 34; for (let k = 0; k < n; k++) { const a = k / n * TAU, w = Math.sin(t * 3 + k) * 0.02; ctx.strokeStyle = sp; ctx.lineWidth = r * 0.06; ctx.beginPath(); ctx.moveTo(Math.cos(a) * r * 0.9, Math.sin(a) * r * 0.9); ctx.lineTo(Math.cos(a + w) * r * 1.18, Math.sin(a + w) * r * 1.18); ctx.stroke(); ctx.fillStyle = sp; ctx.beginPath(); ctx.arc(Math.cos(a + w) * r * 1.2, Math.sin(a + w) * r * 1.2, r * 0.065, 0, TAU); ctx.fill(); }
    ctx.beginPath(); ctx.arc(0, 0, r, 0, TAU); ctx.fillStyle = rg(ctx, -r * 0.35, -r * 0.35, r * 0.1, r, [[0, hvMix(c0, '#ffffff', 0.35)], [0.7, c0], [1, c1]]); ctx.fill();
    ctx.strokeStyle = c1; ctx.lineWidth = r * 0.05; ctx.stroke();
    // surface lattice (the square grid of Gn/Gc spikes seen face-on)
    ctx.save(); ctx.beginPath(); ctx.arc(0, 0, r * 0.95, 0, TAU); ctx.clip(); ctx.fillStyle = col(c1, 0.35);
    for (let i = -6; i <= 6; i++) for (let j = -6; j <= 6; j++) { const px = i * r * 0.17, py = j * r * 0.17, d = Math.hypot(px, py) / r; if (d > 0.95) continue; ctx.beginPath(); ctx.arc(px * (1 - d * 0.15), py * (1 - d * 0.15), r * 0.045 * (1 - d * 0.5), 0, TAU); ctx.fill(); }
    ctx.restore();
    // inner RNA segments (three: S, M, L) faintly visible
    if (o.inner) { ctx.strokeStyle = 'rgba(255,90,70,0.6)'; ctx.lineWidth = r * 0.05; [[0.4, 0.2], [-0.3, 0.4], [0.1, -0.4]].forEach(([a, b], i) => { ctx.beginPath(); ctx.ellipse(a * r * 0.6, b * r * 0.6, r * 0.25, r * 0.12, i, 0, TAU); ctx.stroke(); }); }
    ctx.restore();
}

// the deer mouse (Peromyscus maniculatus): sharply bicoloured, big ears and eyes, a long bicoloured tail.
// o.look -1..1 (head turn toward camera), o.run 0..1 (gait), o.sniff, o.eyeGlow, o.flip, o.sit (upright on haunches)
function hvMouse(ctx, x, y, s, t, o = {}) {
    ctx.save(); ctx.translate(x, y); ctx.scale(s * (o.flip ? -1 : 1), s);
    const run = o.run || 0, ph = t * 14 * (o.runRate || 1), sit = o.sit || 0, look = o.look || 0, sn = o.sniff ?? 1;
    const top = o.night ? '#5a4a48' : '#9a6a44', topD = o.night ? '#2a2026' : '#5a3a24', belly = o.night ? '#c8c8d8' : '#f6f0e6';
    const bob = run * Math.abs(Math.sin(ph)) * -10;
    ctx.fillStyle = 'rgba(0,0,0,0.35)'; ellipse(ctx, 0, 6, 120, 16); ctx.fill();
    // tail: long, dark above, pale below, swishing
    const tw = Math.sin(t * 3) * 20 + run * Math.sin(ph * 0.5) * 30;
    ctx.lineCap = 'round'; ctx.strokeStyle = topD; ctx.lineWidth = 12; ctx.beginPath(); ctx.moveTo(-90, -20 + bob); ctx.bezierCurveTo(-180, -10, -230, 20 + tw, -330, -10 + tw * 1.4); ctx.stroke();
    ctx.strokeStyle = belly; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(-90, -14 + bob); ctx.bezierCurveTo(-180, -4, -230, 26 + tw, -326, -4 + tw * 1.4); ctx.stroke();
    // hind leg + foot (white feet)
    const hl = run * Math.sin(ph) * 22;
    hvInk(ctx, () => { ctx.beginPath(); ctx.ellipse(-50, -30 + bob, 44, 38, 0, 0, TAU); }, top, 3);
    ctx.fillStyle = belly; ellipse(ctx, -36 + hl, 0, 26, 8); ctx.fill(); ctx.strokeStyle = HVINK; ctx.lineWidth = 2; ctx.stroke();
    // body: an egg, sit raises the front
    ctx.save(); ctx.translate(0, bob); ctx.rotate(-sit * 0.9);
    const body = () => { ctx.beginPath(); ctx.ellipse(0, -48, 100, 54, 0, 0, TAU); };
    hvInk(ctx, body, top, 3.5);
    ctx.save(); body(); ctx.clip(); ctx.fillStyle = belly; ctx.beginPath(); ctx.ellipse(10, 4, 110, 34, 0, 0, TAU); ctx.fill();
    ctx.fillStyle = lg(ctx, 0, -110, 0, 0, [[0, 'rgba(255,220,180,0.3)'], [0.5, 'rgba(0,0,0,0)'], [1, 'rgba(0,0,0,0.15)']]); ctx.fillRect(-120, -110, 240, 120);
    ctx.strokeStyle = 'rgba(60,30,10,0.35)'; ctx.lineWidth = 2; for (let k = 0; k < 14; k++) { ctx.beginPath(); const fx = -80 + k * 12; ctx.moveTo(fx, -90 + Math.abs(k - 7) * 3); ctx.lineTo(fx + 8, -76 + Math.abs(k - 7) * 3); ctx.stroke(); }
    ctx.restore(); body(); ctx.strokeStyle = HVINK; ctx.lineWidth = 3.5; ctx.stroke();
    // front paws
    const fl = run * Math.sin(ph + Math.PI) * 22;
    ctx.fillStyle = belly; ellipse(ctx, 70 + fl, -4 + sit * -20, 16, 7); ctx.fill(); ctx.strokeStyle = HVINK; ctx.lineWidth = 2; ctx.stroke();
    // head (turns toward camera with look)
    ctx.save(); ctx.translate(92, -70 - sit * 10); ctx.rotate(Math.sin(t * 2.4) * 0.04 + (o.headRot || 0));
    const hx = look * -10;
    const ear = (ex, ey, sc2) => { hvInk(ctx, () => { ctx.beginPath(); ctx.ellipse(ex, ey, 26 * sc2, 32 * sc2, -0.3, 0, TAU); }, top, 3); ctx.fillStyle = '#e8a0a0'; ellipse(ctx, ex + 2, ey + 3, 15 * sc2, 21 * sc2, -0.3); ctx.fill(); };
    ear(-18 + hx * 2, -44, 1);
    hvInk(ctx, () => { ctx.beginPath(); ctx.moveTo(-40, -30); ctx.bezierCurveTo(-30, -62, 30, -60, 58 - look * 20, -14); ctx.bezierCurveTo(66 - look * 24, -4, 60 - look * 20, 8, 44 - look * 14, 12); ctx.bezierCurveTo(10, 30, -40, 20, -40, -30); ctx.closePath(); }, top, 3.5);
    ctx.fillStyle = belly; ctx.beginPath(); ctx.moveTo(-30, 8); ctx.bezierCurveTo(0, 30, 30, 24, 46 - look * 14, 10); ctx.bezierCurveTo(20, 14, -10, 10, -30, 8); ctx.fill();
    if (look > 0.2) ear(16 + hx, -48, 0.95);
    // eye: big, black, bright highlight (glows at night)
    const ex = 18 + look * 4, ey = -22;
    ctx.fillStyle = '#060404'; ellipse(ctx, ex, ey, 13, 14); ctx.fill();
    if (look > 0.3) { ctx.fillStyle = '#060404'; ellipse(ctx, ex - 36 * look, ey - 2, 11 * look, 13); ctx.fill(); }
    ctx.fillStyle = '#ffffff'; ellipse(ctx, ex - 4, ey - 5, 4.5, 4.5); ctx.fill(); ctx.fillStyle = 'rgba(255,255,255,0.6)'; ellipse(ctx, ex + 4, ey + 4, 2, 2); ctx.fill();
    if (o.eyeGlow) { glow(ctx, ex, ey, 70, '#ffe0a0', o.eyeGlow); if (look > 0.3) glow(ctx, ex - 36 * look, ey - 2, 70, '#ffe0a0', o.eyeGlow); }
    // nose + whiskers twitching
    const tw2 = Math.sin(t * 22) * 2 * sn;
    ctx.fillStyle = '#e88a9a'; ellipse(ctx, 60 - look * 22, -10 + tw2 * 0.4, 7, 6); ctx.fill(); ctx.strokeStyle = HVINK; ctx.lineWidth = 1.5; ctx.stroke();
    ctx.strokeStyle = 'rgba(30,20,20,0.7)'; ctx.lineWidth = 1.5; for (let k = -1; k <= 1; k++) { ctx.beginPath(); ctx.moveTo(48 - look * 18, -4); ctx.quadraticCurveTo(80, -8 + k * 12 + tw2, 110 - look * 30, -10 + k * 22 + tw2); ctx.stroke(); ctx.beginPath(); ctx.moveTo(44 - look * 18, -2); ctx.quadraticCurveTo(20, 4 + k * 10 - tw2, -10, 10 + k * 18 - tw2); ctx.stroke(); }
    ctx.restore();
    ctx.restore();
    ctx.restore();
}
// dust motes in a beam (o.k = how stirred; o.region; o.toward = [x, y] they drift toward, for the inhaled breath)
function hvDust(ctx, t, n, o = {}) {
    const [rx, ry, rw, rh] = o.region || [0, 0, W, H], k = o.k ?? 0.5, r = rngFrom(o.seed ?? 3);
    ctx.save(); ctx.globalCompositeOperation = o.mode || 'lighter';
    for (let i = 0; i < n; i++) {
        const sp = 6 + r() * 30, ph = r() * 100, sz = 1 + r() * r() * 5 * (o.size ?? 1);
        let x = rx + ((r() * rw + Math.sin(t * 0.4 + ph) * 60 * k + t * sp * k) % rw + rw) % rw, y = ry + ((r() * rh - t * sp * 0.6 * k + Math.cos(t * 0.5 + ph) * 40 * k) % rh + rh) % rh;
        if (o.toward) { const u = clamp(o.pull ?? 0) * (0.4 + 0.6 * hash(i)); x = lerp(x, o.toward[0], u); y = lerp(y, o.toward[1], u); }
        const tw = 0.5 + 0.5 * Math.sin(t * 3 + ph);
        ctx.fillStyle = col(o.color || '#ffe0b0', (o.a ?? 0.7) * tw); ctx.beginPath(); ctx.arc(x, y, sz, 0, TAU); ctx.fill();
    }
    ctx.restore();
}

// the United States (lower 48, a hand-simplified outline) with case dots; o.k reveal of the dots (0..1), o.year label
const HV_US = [[-124.7, 48.4], [-124, 46.3], [-124.5, 42.8], [-124.2, 40.4], [-122.5, 37.8], [-120.6, 34.6], [-117.1, 32.5], [-114.7, 32.7], [-111, 31.3], [-108.2, 31.3], [-106.5, 31.8], [-104.5, 29.6], [-103, 29], [-101.4, 29.8], [-99.5, 27.5], [-97.4, 25.9], [-97.2, 27.8], [-94.7, 29.4], [-90, 29.1], [-89.4, 30.2], [-85.2, 29.7], [-83, 29], [-82.6, 27.5], [-81.1, 25.1], [-80.1, 26.5], [-80.6, 28.4], [-81.4, 30.7], [-79.2, 33.2], [-75.5, 35.2], [-76, 37], [-74, 40.5], [-70, 41.6], [-70.6, 43], [-69, 44], [-67, 44.8], [-67.8, 47.1], [-69.2, 47.4], [-71.5, 45], [-74.9, 45], [-76.8, 43.6], [-79, 43.3], [-79, 42.8], [-82.5, 41.7], [-83.5, 42.1], [-82.4, 43], [-82.5, 45.3], [-84.5, 46.5], [-88, 48], [-89.6, 48], [-95.2, 49], [-123.3, 49]];
const hvUSP = ([lo, la], k = 22) => [(lo + 96) * 0.78 * k, -(la - 38) * k];
function hvUSMap(ctx, x, y, s, t, o = {}) {
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    pathPts(ctx, HV_US.map(p => hvUSP(p))); ctx.fillStyle = o.land || '#2a2a3a'; ctx.fill(); ctx.strokeStyle = o.edge || '#8a8aaa'; ctx.lineWidth = 3; ctx.stroke();
    // state lines of the west (approximate straight borders)
    ctx.strokeStyle = 'rgba(160,160,190,0.35)'; ctx.lineWidth = 1.5;
    [[[-111, 49], [-111, 41], [-114, 41], [-114, 37]], [[-109.05, 41], [-109.05, 31.3]], [[-114, 37], [-102, 37]], [[-120, 42], [-111, 42]], [[-120, 49], [-120, 39], [-114.6, 35]], [[-104.05, 49], [-104.05, 31.8]], [[-111, 45], [-104, 45]], [[-117, 49], [-117, 42]], [[-114, 42], [-114, 41]], [[-102, 41], [-102, 37], [-103, 36.5], [-103, 32]], [[-111, 41], [-104, 41]], [[-116, 49], [-116, 44.5], [-117, 44]], [[-94.6, 37], [-94.6, 33.6]], [[-100, 40], [-95.3, 40]], [[-96.5, 49], [-96.5, 46]]].forEach(seg => { ctx.beginPath(); seg.forEach((p, i) => { const q = hvUSP(p); i ? ctx.lineTo(q[0], q[1]) : ctx.moveTo(q[0], q[1]); }); ctx.stroke(); });
    // case dots: weighted to the West, densest around the Four Corners
    const r = rngFrom(11), fc = hvUSP([-109.05, 37]), N = o.n ?? 160;
    for (let i = 0; i < N; i++) {
        let lo, la; const k = r();
        if (k < 0.3) { lo = -109 + (r() - 0.5) * 7; la = 37 + (r() - 0.5) * 5; } else if (k < 0.85) { lo = -124 + r() * 22; la = 32 + r() * 16; } else { lo = -104 + r() * 30; la = 30 + r() * 18; }
        const p = hvUSP([lo, la]); const t0 = i / N; const a = clamp(((o.k ?? 1) - t0) * 8); if (a <= 0) continue;
        ctx.fillStyle = col('#ff5a46', 0.85 * a); ctx.beginPath(); ctx.arc(p[0], p[1], 5 + 6 * (1 - a) * 2, 0, TAU); ctx.fill();
        if (a < 1) glow(ctx, p[0], p[1], 40, '#ff5a46', 0.5 * (1 - a));
    }
    ctx.fillStyle = '#ffd070'; ctx.beginPath(); ctx.arc(fc[0], fc[1], 9, 0, TAU); ctx.fill(); glow(ctx, fc[0], fc[1], 80, '#ffd070', 0.6 + 0.3 * Math.sin(t * 4));
    ctx.restore();
}
