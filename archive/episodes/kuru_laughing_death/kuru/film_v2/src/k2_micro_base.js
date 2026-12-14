// ============================================================================
// KURU · inside the brain: a stylised glowing brain, neurons that fire on the beat, spongy holes (vacuoles)
// eating the tissue, and the prion world (healthy folded proteins turned into misfolded copies, one by one).
// Cinematic, not a textbook: light, darkness, red corruption.
// ============================================================================
'use strict';
// brain in side view (front to the left), centred at (x,y), s = scale (1 => ~700 wide). o.decay 0..1, o.glow, o.t
const BRAIN_GYRI = (() => {   // fixed sulcus curves in brain-local coordinates
    const r = rngFrom(404), L = [];
    for (let i = 0; i < 34; i++) { const cx = -300 + r() * 600, cy = -200 + r() * 330, a = r() * TAU, len = 60 + r() * 120, pts = [];
        for (let k = 0; k <= 8; k++) { const u = k / 8; pts.push([cx + Math.cos(a) * len * (u - 0.5) + Math.sin(u * 9 + i) * 16, cy + Math.sin(a) * len * (u - 0.5) + Math.cos(u * 7 + i) * 16]); } L.push(pts); }
    return L;
})();
const BRAIN_FOLDS = (() => {   // meandering contours parallel to the outline give the gyri
    const L = [], outline = u => { const a = u * TAU; return [Math.cos(a) * 320, -60 + Math.sin(a) * 200 - Math.max(0, Math.sin(a)) * -10]; };
    for (let ring = 0; ring < 7; ring++) { const k = 0.93 - ring * 0.1; let pts = [];
        for (let i = 0; i <= 140; i++) { const u = i / 140, [x, y] = outline(u), w = Math.sin(u * TAU * (7 + ring) + ring) * 12 + Math.sin(u * TAU * (15 + ring) + ring * 3) * 4;
            const px = x * k + Math.cos(u * TAU) * w, py = -60 + (y + 60) * k + Math.sin(u * TAU) * w;
            if (hash(Math.floor(u * 11) + ring * 31) < 0.22) { if (pts.length > 2) L.push(pts); pts = []; continue; } pts.push([px, py]); }
        if (pts.length > 2) L.push(pts); }
    return L;
})();
const BRAIN_HOLES = (() => { const r = rngFrom(909), L = []; for (let i = 0; i < 70; i++) { const a = r() * TAU, rr = Math.sqrt(r()); L.push([Math.cos(a) * rr * 290 - 20, Math.sin(a) * rr * 170 - 50, 8 + r() * 26, r()]); } return L.sort((p, q) => p[3] - q[3]); })();
function brainShape(ctx) {
    ctx.beginPath();
    ctx.moveTo(-330, -40);
    ctx.bezierCurveTo(-350, -200, -180, -290, -20, -280);
    ctx.bezierCurveTo(160, -290, 330, -210, 340, -60);
    ctx.bezierCurveTo(350, 40, 300, 110, 220, 120);
    ctx.bezierCurveTo(150, 130, 120, 100, 60, 112);      // temporal notch
    ctx.bezierCurveTo(-20, 130, -120, 150, -220, 120);
    ctx.bezierCurveTo(-300, 100, -330, 60, -330, -40);
    ctx.closePath();
}
function cerebellum(ctx) { ctx.beginPath(); ctx.ellipse(230, 150, 105, 66, -0.25, 0, TAU); }
function brainView(ctx, x, y, s, t, o = {}) {
    const dec = clamp(o.decay || 0), gl = o.glow ?? 1, k = kickEnv(t, 0.12), red = clamp(o.red ?? dec);
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    // aura
    glow(ctx, 0, -60, 640, red > 0.5 ? '#ff4a2a' : '#5aa0ff', 0.22 * gl + 0.1 * k);
    // stem
    { const sg = ctx.createLinearGradient(40, 0, 150, 0); sg.addColorStop(0, '#5a2a40'); sg.addColorStop(1, '#1a0a14'); ctx.fillStyle = sg; ctx.beginPath(); ctx.moveTo(150, 100); ctx.bezierCurveTo(150, 200, 130, 260, 120, 360); ctx.quadraticCurveTo(95, 380, 70, 360); ctx.bezierCurveTo(70, 260, 60, 190, 30, 110); ctx.closePath(); ctx.fill(); }
    // cerebellum (striped)
    cerebellum(ctx); ctx.fillStyle = col(mix('#6a3a58', '#5a1a18', red)); ctx.fill();
    ctx.save(); cerebellum(ctx); ctx.clip(); ctx.strokeStyle = 'rgba(0,0,0,0.4)'; ctx.lineWidth = 5; for (let i = -6; i <= 6; i++) { ctx.beginPath(); ctx.ellipse(230, 150 + i * 12, 120, 30, -0.25, Math.PI * 1.05, Math.PI * 1.95); ctx.stroke(); } ctx.restore();
    // cortex
    const g = ctx.createRadialGradient(-60, -140, 40, 0, -60, 420);
    g.addColorStop(0, col(mix('#d88aa0', '#c0402a', red))); g.addColorStop(0.55, col(mix('#9a4a6a', '#7a1a1a', red))); g.addColorStop(1, col(mix('#3a1a30', '#2a0606', red)));
    brainShape(ctx); ctx.fillStyle = g; ctx.fill();
    ctx.save(); brainShape(ctx); ctx.clip();
    // gyri: thick soft folds
    ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    BRAIN_FOLDS.forEach((pts, i) => {
        ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.strokeStyle = 'rgba(40,6,22,0.55)'; ctx.lineWidth = 8; ctx.beginPath(); pts.forEach((p, j) => j ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])); ctx.stroke();
        ctx.strokeStyle = `rgba(255,215,228,${0.22 * (1 - dec * 0.7)})`; ctx.lineWidth = 9; ctx.beginPath(); pts.forEach((p, j) => j ? ctx.lineTo(p[0] - 5, p[1] - 7) : ctx.moveTo(p[0] - 5, p[1] - 7)); ctx.stroke();
    });
    // the two great fissures: lateral (Sylvian) and central
    ctx.strokeStyle = 'rgba(25,2,14,0.85)'; ctx.lineWidth = 14;
    ctx.beginPath(); ctx.moveTo(-200, 40); ctx.bezierCurveTo(-80, 10, 40, 0, 150, -60); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(40, -280); ctx.bezierCurveTo(10, -200, 60, -140, 20, -40); ctx.stroke();
    // neural light threads (fire on kicks, fade with decay)
    const r = rngFrom(17);
    ctx.globalCompositeOperation = 'lighter';
    for (let i = 0; i < 40; i++) { const x0 = -300 + r() * 600, y0 = -240 + r() * 330, x1 = x0 + (r() - 0.5) * 300, y1 = y0 + (r() - 0.5) * 200, ph = r();
        const alive = hash(i * 7.3) > dec * 1.1; if (!alive) continue;
        const pulse = Math.max(kickEnv(t - ph * 0.2, 0.15), 0.2) * gl;
        ctx.strokeStyle = `rgba(140,200,255,${0.28 * pulse})`; ctx.lineWidth = 2.4; ctx.beginPath(); ctx.moveTo(x0, y0); ctx.quadraticCurveTo((x0 + x1) / 2 + 30, (y0 + y1) / 2 - 30, x1, y1); ctx.stroke();
        const u = ((t * 0.9 + ph) % 1); glow(ctx, lerp(x0, x1, u), lerp(y0, y1, u) - Math.sin(u * Math.PI) * 30, 16, '#a8d8ff', 0.7 * pulse); }
    ctx.globalCompositeOperation = 'source-over';
    // spongiform holes appear with decay (biggest drama on the darkest chords)
    BRAIN_HOLES.forEach(([hx, hy, hr, th]) => {
        const u = clamp((dec - th * 0.9) / 0.12); if (u <= 0) return;
        const rr = hr * easeOut(u, 2) * (1 + 0.08 * k);
        ctx.fillStyle = '#080204'; ellipse(ctx, hx, hy, rr, rr * 0.9); ctx.fill();
        ctx.strokeStyle = `rgba(255,80,50,${0.6 * u})`; ctx.lineWidth = 3; ctx.stroke();
        glow(ctx, hx, hy, rr * 2.2, '#ff3a1a', 0.18 * u);
    });
    ctx.restore();
    // outline + rim light
    brainShape(ctx); ctx.lineWidth = 5; ctx.strokeStyle = 'rgba(10,0,6,0.9)'; ctx.stroke();
    ctx.save(); brainShape(ctx); ctx.clip(); ctx.translate(8, 8); brainShape(ctx); ctx.lineWidth = 14; ctx.strokeStyle = col(red > 0.5 ? '#ff8a5a' : '#9ad0ff', 0.45 * gl); ctx.stroke(); ctx.restore();
    ctx.restore();
}

// neurons: soma + dendrites + axon chain, pulses travel on kicks, decay -> broken and dark
const NEURONS = (() => { const r = rngFrom(55), L = []; for (let i = 0; i < 18; i++) L.push({ x: -200 + r() * 1480, y: -100 + r() * 2120, s: 0.6 + r() * 0.8, a: r() * TAU, seed: i, th: r() }); return L; })();
function neuronField(ctx, t, o = {}) {
    const dec = clamp(o.decay || 0), k = kickEnv(t, 0.14);
    ctx.save();
    // links between nearby neurons
    ctx.lineCap = 'round';
    NEURONS.forEach((A, i) => NEURONS.forEach((Bn, j) => {
        if (j <= i) return; const d = Math.hypot(A.x - Bn.x, A.y - Bn.y); if (d > 640) return;
        const dead = hash(i * 13 + j) < dec * 1.2; const mx = (A.x + Bn.x) / 2 + Math.sin(i + j) * 80, my = (A.y + Bn.y) / 2 + Math.cos(i * j) * 80;
        if (dead) {   // broken: two stubs with a gap, flickering red
            ctx.strokeStyle = `rgba(160,40,30,${0.4 + 0.3 * Math.sin(t * 20 + i)})`; ctx.lineWidth = 4;
            ctx.beginPath(); ctx.moveTo(A.x, A.y); ctx.quadraticCurveTo(lerp(A.x, mx, 0.6), lerp(A.y, my, 0.6), lerp(A.x, Bn.x, 0.35), lerp(A.y, Bn.y, 0.35)); ctx.stroke();
            ctx.beginPath(); ctx.moveTo(Bn.x, Bn.y); ctx.quadraticCurveTo(lerp(Bn.x, mx, 0.6), lerp(Bn.y, my, 0.6), lerp(Bn.x, A.x, 0.35), lerp(Bn.y, A.y, 0.35)); ctx.stroke();
            return;
        }
        ctx.strokeStyle = `rgba(90,150,220,${0.35 + 0.3 * k})`; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(A.x, A.y); ctx.quadraticCurveTo(mx, my, Bn.x, Bn.y); ctx.stroke();
        const u = ((t * 1.4 + hash(i + j)) % 1), px = (1 - u) * (1 - u) * A.x + 2 * u * (1 - u) * mx + u * u * Bn.x, py = (1 - u) * (1 - u) * A.y + 2 * u * (1 - u) * my + u * u * Bn.y;
        glow(ctx, px, py, 26, '#b8e4ff', 0.6 + 0.4 * k);
    }));
    NEURONS.forEach(n => {
        const dead = n.th < dec, rr = 46 * n.s;
        ctx.save(); ctx.translate(n.x, n.y); ctx.rotate(n.a);
        // dendrites
        const r = rngFrom(n.seed * 31 + 1);
        ctx.strokeStyle = dead ? '#3a1210' : '#3a6aa0'; ctx.lineCap = 'round';
        for (let d = 0; d < 7; d++) { const a = d / 7 * TAU + r() * 0.5; let x = Math.cos(a) * rr, y = Math.sin(a) * rr, w = 14 * n.s; ctx.beginPath(); ctx.moveTo(x, y);
            for (let s2 = 0; s2 < 4; s2++) { x += Math.cos(a + (r() - 0.5) * 0.9) * 50 * n.s; y += Math.sin(a + (r() - 0.5) * 0.9) * 50 * n.s; ctx.lineTo(x, y); } ctx.lineWidth = w * (dead ? 0.6 : 1); ctx.stroke(); }
        // soma
        const g = ctx.createRadialGradient(-rr * 0.3, -rr * 0.3, 2, 0, 0, rr * 1.2);
        if (dead) { g.addColorStop(0, '#5a1a14'); g.addColorStop(1, '#140404'); } else { g.addColorStop(0, '#d8f0ff'); g.addColorStop(0.5, '#4a8ad0'); g.addColorStop(1, '#10284a'); }
        ctx.fillStyle = g; ellipse(ctx, 0, 0, rr, rr * 0.85); ctx.fill();
        if (!dead) glow(ctx, 0, 0, rr * 3, '#6ab8ff', 0.35 + 0.4 * k);
        else { ctx.fillStyle = '#050101'; for (let h = 0; h < 3; h++) { ellipse(ctx, (r() - 0.5) * rr, (r() - 0.5) * rr * 0.8, rr * 0.22, rr * 0.2); ctx.fill(); } }
        ctx.restore();
    });
    ctx.restore();
}

// ---------------------------------------------------------------------------- proteins / prions
// healthy: a soft glowing coiled ribbon (alpha helices); prion: hard red zig-zag sheets with arrowheads. m = 0..1 morph
function protein(ctx, x, y, s, rot, m, t, seed = 1) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot + Math.sin(t * 0.8 + seed) * 0.1 * (1 - m)); ctx.scale(s, s);
    const n = 46, pts = [];
    for (let i = 0; i <= n; i++) {
        const u = i / n;
        const hx = (u - 0.5) * 220, hy = Math.sin(u * TAU * 3 + seed) * 36 + Math.sin(u * TAU * 0.5 + seed) * 30;   // helix ribbon
        const zx = (u - 0.5) * 240, zy = ((Math.floor(u * 6) % 2) ? 1 : -1) * (40 - 80 * ((u * 6) % 1)) * 0.9;      // zig-zag sheets
        pts.push([lerp(hx, zx, m), lerp(hy, zy, m)]);
    }
    const c1 = col(mix('#6ae0d0', '#ff3a20', m)), c2 = col(mix('#1a6a80', '#7a0a08', m));
    glow(ctx, 0, 0, 200, m > 0.5 ? '#ff2a10' : '#40d0c0', 0.35);
    ctx.lineCap = 'round'; ctx.lineJoin = m > 0.5 ? 'miter' : 'round';
    // 3D ribbon: segment width + brightness follow the coil's depth (front segments drawn last)
    const segs = []; for (let i = 0; i < n; i++) { const u = (i + 0.5) / n, dz = lerp(Math.cos(u * TAU * 3 + seed), 0.6, m); segs.push([i, dz]); }
    segs.sort((a, b) => a[1] - b[1]).forEach(([i, dz]) => { const a = pts[i], b = pts[i + 1], f = 0.5 + 0.5 * dz;
        ctx.strokeStyle = c2; ctx.lineWidth = 12 + 16 * f; ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.stroke();
        ctx.strokeStyle = col(mix(mix('#6ae0d0', '#ff3a20', m), [255, 255, 255], 0.2 * f)); ctx.lineWidth = 6 + 12 * f; ctx.stroke(); });
    if (m > 0.6) { const e = pts[n], d = pts[n - 2], a = Math.atan2(e[1] - d[1], e[0] - d[0]); ctx.fillStyle = c1; ctx.beginPath(); ctx.moveTo(e[0] + Math.cos(a) * 30, e[1] + Math.sin(a) * 30); ctx.lineTo(e[0] + Math.cos(a + 2.4) * 26, e[1] + Math.sin(a + 2.4) * 26); ctx.lineTo(e[0] + Math.cos(a - 2.4) * 26, e[1] + Math.sin(a - 2.4) * 26); ctx.closePath(); ctx.fill(); }
    ctx.restore();
}
// field of proteins with a conversion wave: each one flips at its own time (from times[]), touching neighbours
const PFIELD = (() => { const r = rngFrom(321), L = []; for (let j = 0; j < 7; j++) for (let i = 0; i < 4; i++) L.push({ x: 140 + i * 270 + (j % 2) * 135 + (r() - 0.5) * 60, y: 160 + j * 260 + (r() - 0.5) * 60, rot: (r() - 0.5) * 1.4, s: 0.7 + r() * 0.25, seed: r() * 10 }); return L; })();
function proteinField(ctx, t, o = {}) {
    const src = o.src || [540, 1000], t0 = o.t0 ?? 0, speed = o.speed ?? 900, flips = o.flips;
    // order by distance from the source; flip times quantised to 16ths after t0
    const L = PFIELD.map((p, i) => ({ ...p, i, d: Math.hypot(p.x - src[0], p.y - src[1]) })).sort((a, b) => a.d - b.d);
    L.forEach((p, n) => {
        const tf = flips ? (flips[n] ?? 1e9) : t0 + Math.round(p.d / speed / S16) * S16;
        const m = easeOut(clamp((t - tf) / 0.12), 2);
        protein(ctx, p.x + Math.sin(t + p.seed) * 6, p.y + Math.cos(t * 0.8 + p.seed) * 6, p.s * (1 + 0.25 * Math.exp(-Math.max(0, t - tf) / 0.12) * (t > tf ? 1 : 0)), p.rot, m, t, p.seed);
        if (t > tf && t - tf < 0.25) { glow(ctx, p.x, p.y, 260, '#ff4a1a', (1 - (t - tf) / 0.25) * 0.7); }
    });
    return L;
}
