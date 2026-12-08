// ============================================================================
// HANTAVIRUS 1993 · V2 · inside the body, in the Tetanus/Kuru microscopy manner (tt_med.js ttChestM / ttMicroM,
// k2_micro.js): luminous anatomy on a dark field, out-of-focus depth layers, drifting specks, one idea per image.
//   * hvLungsM: the chest seen through the body (translucent silhouette), ribs, the bronchial tree glowing inside
//     two spongy lungs, the heart beating between them; `flood` 0..1 fills both lungs from the bottom with fluid
//     (a moving meniscus, bubbles, caustic light): drowning on dry land.
//   * hvAlveoliM: a macro of the air sacs: grape-like alveoli wrapped in capillaries with red cells flowing;
//     `leak` 0..1: plasma seeps through the capillary walls and pools inside the sacs; `virus` shows virions at
//     the vessel walls.
// ============================================================================
'use strict';
// a branching airway tree (deterministic): returns segments [x0,y0,x1,y1,w,depth]
function hvTree(x, y, a, L_, w, d, seed, out = []) {
    const r = rngFrom(seed), x1 = x + Math.cos(a) * L_, y1 = y + Math.sin(a) * L_; out.push([x, y, x1, y1, w, d]);
    if (d > 0) { const sp = 0.38 + r() * 0.3; hvTree(x1, y1, a - sp + (r() - 0.5) * 0.2, L_ * (0.68 + r() * 0.12), w * 0.7, d - 1, seed * 3 + 1, out); hvTree(x1, y1, a + sp + (r() - 0.5) * 0.2, L_ * (0.68 + r() * 0.12), w * 0.7, d - 1, seed * 3 + 2, out); }
    return out;
}
// the lung outline (right lung for sd=1; mirrored for the left, a little narrower with the cardiac notch)
function hvLungPath(ctx, cx, sd, top, bot, wd, notch) {
    ctx.beginPath(); ctx.moveTo(cx + sd * 40, top + 70); ctx.quadraticCurveTo(cx + sd * 90, top - 10, cx + sd * wd * 0.62, top + 60);
    ctx.quadraticCurveTo(cx + sd * (wd + 30), top + 330, cx + sd * wd * 1.02, bot - 120); ctx.quadraticCurveTo(cx + sd * wd * 0.95, bot + 10, cx + sd * wd * 0.6, bot - 30);
    ctx.quadraticCurveTo(cx + sd * 200, bot - 90, cx + sd * 70, bot - 40);
    if (notch) { ctx.quadraticCurveTo(cx + sd * 170, bot - 220, cx + sd * 130, bot - 340); ctx.quadraticCurveTo(cx + sd * 60, bot - 420, cx + sd * 60, top + 380); }
    else ctx.quadraticCurveTo(cx + sd * 20, (top + bot) / 2, cx + sd * 40, top + 70);
    ctx.closePath();
}
function hvLungsM(ctx, t, cam, o = {}) {
    const flood = clamp(o.flood ?? 0), b = o.breath ?? (0.5 + 0.5 * Math.sin(t * (o.rate ?? 2.2))), hr = o.hr ?? 110;
    const cx = 540, top = o.top ?? 520, bot = o.bot ?? 1420, ex = 1 + 0.04 * b * (1 - flood);
    layer(ctx, cam, 0.4, () => {
        ctx.fillStyle = lg(ctx, 0, -300, 0, 2200, [[0, '#04060e'], [0.5, '#0a1024'], [1, '#03040a']]); ctx.fillRect(-800, -800, 2700, 3600);
        soft(ctx, 'lgdeep', 7, c => { const r = rngFrom(11); for (let k = 0; k < 18; k++) glow(c, r() * 1300 - 100, r() * 2100 - 100, 200 + r() * 260, k % 3 ? '#1a3a7a' : '#5a1a3a', 0.25); });
    });
    layer(ctx, cam, 0.85, () => {
        // the body: a translucent figure (head, neck, shoulders, torso) with a cool rim (Tetanus's silhouette idea, fuller)
        ctx.save(); ctx.fillStyle = 'rgba(140,170,220,0.06)'; ctx.strokeStyle = 'rgba(170,200,255,0.35)'; ctx.lineWidth = 4;
        ctx.beginPath(); ellipse(ctx, cx, top - 330, 128, 158); ctx.fill(); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(cx - 70, top - 190); ctx.lineTo(cx - 76, top - 90); ctx.quadraticCurveTo(cx - 400, top - 60, cx - 470, top + 120); ctx.lineTo(cx - 430, bot + 120); ctx.quadraticCurveTo(cx - 400, bot + 420, cx - 360, 2100); ctx.lineTo(cx + 360, 2100); ctx.quadraticCurveTo(cx + 400, bot + 420, cx + 430, bot + 120); ctx.lineTo(cx + 470, top + 120); ctx.quadraticCurveTo(cx + 400, top - 60, cx + 76, top - 90); ctx.lineTo(cx + 70, top - 190); ctx.fill(); ctx.stroke();
        ctx.globalCompositeOperation = 'lighter'; ctx.strokeStyle = 'rgba(120,160,255,0.12)'; ctx.lineWidth = 22; ctx.stroke(); ctx.restore();
    });
    layer(ctx, cam, 1.0, () => {
        const wd = 330 * ex;
        const beat = Math.exp(-((t * hr / 60) % 1) / 0.12), hs = 1 + 0.06 * beat;
        ctx.save(); ctx.translate(cx - 90, bot - 260); ctx.scale(hs * 1.05, hs * 1.05); ctx.rotate(-0.45);
        ctx.fillStyle = rg(ctx, -20, -30, 10, 170, [[0, '#ff6a6a'], [0.6, '#c0283a'], [1, '#5a0a18']]); ctx.beginPath(); ctx.moveTo(0, -150); ctx.bezierCurveTo(120, -170, 170, -40, 110, 60); ctx.quadraticCurveTo(40, 150, -10, 170); ctx.quadraticCurveTo(-120, 80, -130, -30); ctx.bezierCurveTo(-140, -120, -60, -160, 0, -150); ctx.fill();
        ctx.strokeStyle = 'rgba(255,200,180,0.4)'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(-40, -130); ctx.quadraticCurveTo(20, 0, -10, 150); ctx.stroke(); ctx.restore();
        glow(ctx, cx - 90, bot - 260, 300, '#ff3a4a', 0.25 + 0.2 * beat);
        // the lungs: spongy, lobed, pink, lit from inside; their texture is a mass of tiny sacs
        for (const sd of [1, -1]) {
            const W_ = sd > 0 ? wd : wd * 0.92;
            hvLungPath(ctx, cx, sd, top, bot, W_, sd < 0);
            ctx.fillStyle = rg(ctx, cx + sd * W_ * 0.5, (top + bot) / 2 - 100, 20, W_ * 1.2, [[0, mix_('#ffb8c0', '#c890b0', flood * 0.6)], [0.6, mix_('#d0607a', '#8a5a8a', flood * 0.6)], [1, '#4a1428']]); ctx.fill();
            ctx.save(); hvLungPath(ctx, cx, sd, top, bot, W_, sd < 0); ctx.clip();
            const r = rngFrom(sd + 7); for (let k = 0; k < 520; k++) { const px = cx + sd * (40 + r() * W_), py = top + r() * (bot - top), s = 4 + r() * 9; ctx.strokeStyle = `rgba(255,${190 + r() * 40},${200 + r() * 40},${0.1 + r() * 0.16})`; ctx.lineWidth = 1.4; ellipse(ctx, px, py, s, s * 0.85); ctx.stroke(); ctx.fillStyle = `rgba(90,10,40,${0.06 + r() * 0.08})`; ctx.fill(); }
            // fissures between the lobes
            ctx.strokeStyle = 'rgba(70,10,30,0.55)'; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(cx + sd * 70, top + 330); ctx.quadraticCurveTo(cx + sd * W_ * 0.6, top + 420, cx + sd * W_ * 1.02, bot - 300); ctx.stroke();
            if (sd > 0) { ctx.beginPath(); ctx.moveTo(cx + sd * W_ * 0.4, top + 400); ctx.quadraticCurveTo(cx + sd * W_ * 0.75, top + 380, cx + sd * W_ * 1.0, top + 330); ctx.stroke(); }
            // the airway tree inside (glowing): segmental bronchi down to bronchioles
            const segs = hvTree(cx + sd * 120, top + 300, Math.PI / 2 - sd * 0.75, 150, 30, 6, sd > 0 ? 17 : 29);
            ctx.lineCap = 'round';
            for (const [x0, y0, x1, y1, w, dd] of segs) { ctx.strokeStyle = `rgba(255,236,244,${0.2 + 0.1 * dd})`; ctx.lineWidth = w; ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1); ctx.stroke(); }
            ctx.save(); ctx.globalCompositeOperation = 'lighter'; for (const [x0, y0, x1, y1, w, dd] of segs) { ctx.strokeStyle = `rgba(180,210,255,${0.12 + 0.04 * (6 - dd)})`; ctx.lineWidth = Math.max(1.5, w * 0.35); ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1); ctx.stroke(); } ctx.restore();
            // oedema: plasma leaking from the capillaries fills the air sacs from the lowest lobes up. Not water from
            // outside: a dense, pale rose-amber fluid that turns the spongy tissue solid (an X-ray "white-out"); the
            // sacs below the line read as filled discs, the line itself is soft and irregular (sacs fill one by one)
            if (flood > 0.005) {
                const lvl = lerp(bot + 20, top + 40, flood), edge = x => lvl + Math.sin(x * 0.021 + sd * 2) * 22 + Math.sin(x * 0.057 + t * 0.8) * 9;
                ctx.beginPath(); ctx.moveTo(cx - 800, 2400); for (let x = -800; x <= 800; x += 16) ctx.lineTo(cx + x, edge(x)); ctx.lineTo(cx + 800, 2400); ctx.closePath();
                ctx.fillStyle = lg(ctx, 0, lvl - 30, 0, bot, [[0, 'rgba(255,240,225,0.55)'], [0.1, 'rgba(250,226,206,0.82)'], [1, 'rgba(214,170,160,0.92)']]); ctx.fill();
                ctx.save(); ctx.clip();
                const rr = rngFrom(sd + 41); for (let k = 0; k < 420; k++) { const px = cx + sd * (40 + rr() * W_), py = top + rr() * (bot - top), s2 = 4 + rr() * 9; if (py < lvl) continue;
                    ctx.strokeStyle = `rgba(190,${110 + rr() * 30},${120 + rr() * 30},${0.25 + rr() * 0.2})`; ctx.lineWidth = 1.6; ellipse(ctx, px, py, s2, s2 * 0.85); ctx.stroke(); }
                ctx.restore();
                // the front: individual sacs just above the line, half-filled (a small meniscus in each)
                for (let k = 0; k < 40; k++) { const x = (hash(k * 3 + sd) - 0.5) * 2 * W_ * 0.9, X = cx + sd * Math.abs(x) * 0.95 + sd * 40, y = edge(X - cx) - 6 - hash(k * 7) * 26, r2 = 8 + hash(k) * 8, f2 = clamp(0.3 + 0.6 * hash(k * 11) + 0.2 * Math.sin(t * 2 + k));
                    ctx.save(); ellipse(ctx, X, y, r2, r2); ctx.clip(); ctx.fillStyle = 'rgba(252,232,212,0.9)'; ctx.fillRect(X - r2, y + r2 - 2 * r2 * f2, 2 * r2, 2 * r2 * f2); ctx.restore();
                    ctx.strokeStyle = 'rgba(255,220,225,0.55)'; ctx.lineWidth = 1.5; ellipse(ctx, X, y, r2, r2); ctx.stroke(); }
                ctx.strokeStyle = 'rgba(255,250,240,0.9)'; ctx.lineWidth = 3; ctx.beginPath(); for (let x = -800; x <= 800; x += 16) { x === -800 ? ctx.moveTo(cx + x, edge(x)) : ctx.lineTo(cx + x, edge(x)); } ctx.stroke();
            }
            ctx.restore();
            hvLungPath(ctx, cx, sd, top, bot, W_, sd < 0); ctx.strokeStyle = 'rgba(255,200,215,0.55)'; ctx.lineWidth = 3; ctx.stroke();
        }
        // trachea and main bronchi (cartilage rings), the heart between the lungs (beats at hr)
        ctx.strokeStyle = '#e6dcf0'; ctx.lineWidth = 50; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(cx, top - 220); ctx.lineTo(cx, top + 200); ctx.quadraticCurveTo(cx - 50, top + 250, cx - 130, top + 300); ctx.moveTo(cx, top + 200); ctx.quadraticCurveTo(cx + 50, top + 250, cx + 130, top + 300); ctx.stroke();
        ctx.strokeStyle = 'rgba(110,100,150,0.65)'; ctx.lineWidth = 3; for (let y = top - 200; y < top + 190; y += 22) { ctx.beginPath(); ctx.moveTo(cx - 24, y); ctx.quadraticCurveTo(cx, y + 7, cx + 24, y); ctx.stroke(); }
        // ribs over everything (thin, bone-white, with the costal cartilage), the clavicles
        for (let i = 0; i < 9; i++) { const y0 = top + 20 + i * 98, w = (250 + i * 30 - Math.max(0, i - 6) * 40) * ex, sag = 80 + i * 8;
            for (const sd of [-1, 1]) { ctx.strokeStyle = 'rgba(240,232,220,0.78)'; ctx.lineWidth = 20 - i; ctx.beginPath(); ctx.moveTo(cx + sd * 60, y0); ctx.quadraticCurveTo(cx + sd * w * 1.1, y0 + sag * 0.12, cx + sd * w * 0.94, y0 + sag); ctx.stroke();
                ctx.strokeStyle = 'rgba(120,100,90,0.5)'; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(cx + sd * 70, y0 + 8); ctx.quadraticCurveTo(cx + sd * w, y0 + sag * 0.2 + 8, cx + sd * w * 0.9, y0 + sag + 8); ctx.stroke();
                if (i < 7) { ctx.strokeStyle = 'rgba(160,200,230,0.6)'; ctx.lineWidth = 12; ctx.beginPath(); ctx.moveTo(cx + sd * 60, y0); ctx.lineTo(cx + sd * 26, y0 + 12); ctx.stroke(); } } }
        ctx.fillStyle = 'rgba(240,232,220,0.85)'; ctx.beginPath(); ctx.roundRect(cx - 30, top - 30, 60, 600, 24); ctx.fill();
        ctx.strokeStyle = 'rgba(240,232,220,0.85)'; ctx.lineWidth = 26; for (const sd of [-1, 1]) { ctx.beginPath(); ctx.moveTo(cx + sd * 36, top - 30); ctx.quadraticCurveTo(cx + sd * 200, top - 90, cx + sd * 420, top - 30); ctx.stroke(); }
        // air: pale motes drawn into the trachea with each breath (they stop as the lungs fill)
        if (o.air !== false) for (let k = 0; k < 10; k++) { const ph = (t * 1.6 + k / 10) % 1, yy = lerp(top - 420, top + 240, ph); glow(ctx, cx + Math.sin(ph * 9 + k) * 10, yy, 30, '#9ad0ff', 0.6 * (1 - flood) * Math.sin(ph * Math.PI)); }
    });
    ttMedSpecks(ctx, t, 34, '#b0d0ff', 0.22, 13, 3, 10);
}
const mix_ = (a, b, k) => col(mix(a, b, k));
// ---------------------------------------------------------------- the alveoli macro
function hvSac(ctx, x, y, r, t, seed, o = {}) {
    // one air sac: a thin, glossy, pink membrane sphere; fluid pooling inside from the bottom (o.fill 0..1)
    const R = rngFrom(seed), w = 1 + 0.03 * Math.sin(t * 2.2 + seed);
    ctx.save(); ctx.translate(x, y); ctx.scale(w, w);
    ctx.fillStyle = rg(ctx, -r * 0.3, -r * 0.35, r * 0.05, r * 1.05, [[0, 'rgba(255,220,226,0.55)'], [0.65, 'rgba(230,120,150,0.45)'], [0.92, 'rgba(180,60,100,0.75)'], [1, 'rgba(120,30,60,0.9)']]); ellipse(ctx, 0, 0, r, r); ctx.fill();
    const fl = clamp(o.fill || 0);
    if (fl > 0.01) { ctx.save(); ellipse(ctx, 0, 0, r * 0.94, r * 0.94); ctx.clip(); const lvl = r - fl * r * 1.9 + Math.sin(t * 3 + seed) * r * 0.03;
        ctx.fillStyle = lg(ctx, 0, lvl, 0, r, [[0, 'rgba(255,226,196,0.82)'], [1, 'rgba(232,168,140,0.92)']]); ctx.fillRect(-r, lvl, r * 2, r * 2);
        ctx.strokeStyle = 'rgba(255,248,236,0.9)'; ctx.lineWidth = Math.max(1.5, r * 0.02); ctx.beginPath(); ctx.moveTo(-r, lvl); for (let k = 0; k <= 10; k++) ctx.lineTo(-r + k * r / 5, lvl + Math.sin(k + t * 4 + seed) * r * 0.02); ctx.stroke();
        for (let k = 0; k < 6; k++) { const ph = (t * 0.25 + R()) % 1, bx = (R() - 0.5) * r * 1.4, by = lerp(r * 0.9, lvl + r * 0.1, ph); ctx.fillStyle = `rgba(200,110,110,${0.35 * (1 - ph)})`; ellipse(ctx, bx, by, r * 0.06, r * 0.04); ctx.fill(); }   // proteins and cells drifting in the plasma
        ctx.restore(); }
    // specular highlight, rim, membrane cells
    ctx.fillStyle = 'rgba(255,255,255,0.45)'; ellipse(ctx, -r * 0.38, -r * 0.42, r * 0.22, r * 0.12, -0.6); ctx.fill();
    ctx.strokeStyle = 'rgba(255,190,210,0.7)'; ctx.lineWidth = Math.max(1.5, r * 0.025); ellipse(ctx, 0, 0, r, r); ctx.stroke();
    for (let k = 0; k < 7; k++) { const a = R() * TAU, d = r * (0.5 + R() * 0.4); ctx.fillStyle = 'rgba(150,40,80,0.35)'; ellipse(ctx, Math.cos(a) * d, Math.sin(a) * d, r * 0.06, r * 0.04, a); ctx.fill(); }
    ctx.restore();
}
function hvCapillary(ctx, pts, w, t, o = {}) {   // a vessel along a polyline: wall, plasma, red cells flowing; leak droplets
    ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    const path = () => { ctx.beginPath(); pts.forEach((p, i) => i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])); };
    ctx.strokeStyle = 'rgba(120,10,30,0.9)'; ctx.lineWidth = w + 6; path(); ctx.stroke();
    ctx.strokeStyle = 'rgba(220,60,70,0.85)'; ctx.lineWidth = w; path(); ctx.stroke();
    ctx.strokeStyle = 'rgba(255,170,170,0.35)'; ctx.lineWidth = w * 0.3; path(); ctx.stroke();
    // red cells: discs moving along the path
    let L_ = 0; const seg = []; for (let i = 1; i < pts.length; i++) { const d = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); seg.push(d); L_ += d; }
    const at = u => { let d = u * L_; for (let i = 0; i < seg.length; i++) { if (d <= seg[i]) { const k = d / seg[i]; return [lerp(pts[i][0], pts[i + 1][0], k), lerp(pts[i][1], pts[i + 1][1], k), Math.atan2(pts[i + 1][1] - pts[i][1], pts[i + 1][0] - pts[i][0])]; } d -= seg[i]; } const n = pts.length - 1; return [pts[n][0], pts[n][1], 0]; };
    const n = Math.round(L_ / (w * 2.2));
    for (let k = 0; k < n; k++) { const u = ((k / n) + t * (o.speed ?? 0.08)) % 1, [x, y, a] = at(u); ctx.save(); ctx.translate(x, y); ctx.rotate(a + Math.sin(k) * 0.4);
        ctx.fillStyle = rg(ctx, 0, 0, 1, w * 0.5, [[0, '#7a0a18'], [0.5, '#c81e2c'], [1, '#ff5a5a']]); ellipse(ctx, 0, 0, w * 0.42, w * 0.32); ctx.fill(); ctx.fillStyle = 'rgba(90,0,15,0.5)'; ellipse(ctx, 0, 0, w * 0.17, w * 0.1); ctx.fill(); ctx.restore(); }
    // the leak: plasma beads squeezing out of the wall and drifting off (o.leak)
    if (o.leak > 0.02) { const R = rngFrom(o.seed || 5); for (let k = 0; k < Math.round(30 * o.leak); k++) { const u = R(), [x, y, a] = at(u), ph = (t * (0.4 + R() * 0.4) + R()) % 1, nx = -Math.sin(a), ny = Math.cos(a), sd = R() < 0.5 ? -1 : 1, d = w * 0.5 + ph * w * 2.6;
        ctx.fillStyle = `rgba(150,225,245,${0.85 * (1 - ph) * o.leak})`; ellipse(ctx, x + nx * d * sd, y + ny * d * sd + ph * 10, w * 0.14 * (1 - ph * 0.4), w * 0.18 * (1 - ph * 0.4)); ctx.fill(); } }
}
function hvVirion(ctx, x, y, r, t, seed) {   // a hantavirus particle: a round envelope studded with glycoprotein spikes (stylised), glowing
    ctx.save(); ctx.translate(x, y); ctx.rotate(t * 0.3 + seed);
    glow(ctx, 0, 0, r * 3, '#ffd060', 0.35);
    ctx.fillStyle = rg(ctx, -r * 0.3, -r * 0.3, 1, r, [[0, '#fff0b0'], [0.6, '#e0a030'], [1, '#8a4a10']]); ellipse(ctx, 0, 0, r, r); ctx.fill();
    ctx.strokeStyle = '#ffd88a'; ctx.lineWidth = Math.max(1.2, r * 0.08); for (let k = 0; k < 16; k++) { const a = k / 16 * TAU; ctx.beginPath(); ctx.moveTo(Math.cos(a) * r, Math.sin(a) * r); ctx.lineTo(Math.cos(a) * r * 1.32, Math.sin(a) * r * 1.32); ctx.stroke(); ctx.fillStyle = '#fff0c0'; ellipse(ctx, Math.cos(a) * r * 1.36, Math.sin(a) * r * 1.36, r * 0.09, r * 0.09); ctx.fill(); }
    ctx.restore();
}
function hvAlveoliM(ctx, t, cam, o = {}) {
    const leak = clamp(o.leak ?? 0), fill = clamp(o.fill ?? leak * 0.8);
    layer(ctx, cam, 0.35, () => {
        ctx.fillStyle = lg(ctx, 0, -300, 0, 2200, [[0, '#2a0614'], [0.5, '#4a0c22'], [1, '#14020a']]); ctx.fillRect(-800, -800, 2700, 3600);
        soft(ctx, 'alvdeep', 7, c => { const r = rngFrom(21); for (let k = 0; k < 30; k++) hvSac(c, r() * 1400 - 160, r() * 2200 - 140, 110 + r() * 120, t, 100 + k, { fill: fill * 0.7 }); });
        ctx.fillStyle = 'rgba(30,4,14,0.35)'; ctx.fillRect(-800, -800, 2700, 3600);
    });
    layer(ctx, cam, 0.65, () => {   // mid layer, slightly soft
        soft(ctx, 'alvmid', 3, c => { const r = rngFrom(41); for (let k = 0; k < 12; k++) hvSac(c, r() * 1300 - 100, r() * 2100 - 100, 150 + r() * 90, t, 200 + k, { fill: fill * 0.85 }); });
    });
    layer(ctx, cam, 1.0, () => {
        // the hero cluster: a bronchiole ending in a bunch of sacs (a grape cluster), capillaries wrapping them
        const C = o.cluster || [[540, 960, 250], [300, 760, 170], [790, 760, 180], [300, 1180, 180], [800, 1200, 200], [560, 560, 140], [540, 1420, 170]];
        ctx.strokeStyle = 'rgba(240,190,210,0.9)'; ctx.lineWidth = 80; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(560, -200); ctx.quadraticCurveTo(600, 200, 560, 420); ctx.stroke();
        ctx.strokeStyle = 'rgba(140,40,80,0.6)'; ctx.lineWidth = 3; for (let y = -180; y < 400; y += 30) { ctx.beginPath(); ctx.moveTo(522, y); ctx.quadraticCurveTo(560, y + 10, 600, y); ctx.stroke(); }
        C.forEach(([x, y, r], i) => hvSac(ctx, x, y, r, t, i + 1, { fill: fill * (0.8 + 0.4 * hash(i + 3)) }));
        // the capillary net: vessels snaking over the sacs (one big artery-side, many fine)
        const R = rngFrom(7);
        for (let k = 0; k < 9; k++) { const [x, y, r] = C[k % C.length], a0 = R() * TAU, pts = []; for (let q = 0; q <= 40; q++) { const a = a0 + q / 40 * Math.PI * 1.2; pts.push([x + Math.cos(a) * r * (0.96 + 0.06 * Math.sin(q * 0.5 + k)), y + Math.sin(a) * r * (0.96 + 0.06 * Math.cos(q * 0.7 + k))]); }
            hvCapillary(ctx, pts, 20 + R() * 8, t, { leak, seed: k + 3, speed: 0.05 + R() * 0.04 }); }
        hvCapillary(ctx, [[-100, 1700], [200, 1560], [420, 1400], [560, 1180], [680, 900], [900, 700], [1200, 640]], 44, t, { leak, seed: 99, speed: 0.04 });
        if (o.virus) { const V = [[680, 900], [420, 1400], [900, 700], [300, 700], [760, 1260]]; V.forEach(([x, y], k) => { const ph = clamp((o.virus - k * 0.12) * 3); if (ph > 0) hvVirion(ctx, x + Math.sin(t + k) * 12, y + Math.cos(t * 0.8 + k) * 10, 18 * ph, t, k); }); }
    });
    ttMedSpecks(ctx, t, 40, '#ffc0d0', 0.25, 17, 3, 8);
}
