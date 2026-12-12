// ============================================================================
// THE BLACK DEATH · V2 look. The V1 frames read as an educational slideshow because they were:
//   * evenly lit (every pixel at the same exposure, purple-peach gradients, no darkness to hide or reveal);
//   * all in focus (busy sharp backgrounds compete with the actors; no depth of field);
//   * staged wide with small full-body figures and floating oval "light pools" under them;
//   * built from clean shapes with no dirt, smoke or atmosphere.
// This file gives every V2 shot the same cinematic treatment as Kuru V2 / Tetanus:
//   bd2Light()   a light map: ambient darkness multiplied over the frame, with holes punched by lanterns, torches,
//                windows and candles (falloff, flicker). Characters and sets are lit by the same practicals.
//   bd2Dof()     depth of field: a layer drawn at low resolution (blur by resolution) with a cross-fade between two
//                blur amounts, so a rack focus or a dolly can change focus smoothly.
//   bd2Haze()    atmospheric perspective: a colour wash over far layers, drifting fog banks, smoke.
//   bd2Grade()   per-act colour grades (night harbour: teal shadows / amber practicals; plague city: ash green-grey).
// ============================================================================
'use strict';
const BD2_FIRST = SHOTS.length;   // shots registered before this file are V1 shots
let BD2_COVER = 0;               // V1 shots starting before this time are replaced by V2 shots
const BD2_LT = {
    lantern: { x: 0.6, key: '#ffb468', amb: '#0a0d18', rim: '#8aa0d8', rimK: 0.9, k: 1 },
    moon:    { x: -0.5, key: '#9fb0e0', amb: '#070a16', rim: '#c4d2ff', rimK: 0.95, k: 0.85 },
    torch:   { x: 0.5, key: '#ff9a50', amb: '#120a0c', rim: '#ffbf80', rimK: 0.8, k: 1 },
    ash:     { x: 0.4, key: '#d8d0c0', amb: '#1c1e20', rim: '#e8e0d0', rimK: 0.6, k: 0.85 },
    candle:  { x: -0.55, key: '#ffbe78', amb: '#0e0a10', rim: '#7c90c8', rimK: 0.85, k: 1 },
    dawn:    { x: 0.5, key: '#ffd2a0', amb: '#1e2030', rim: '#ffe2bc', rimK: 0.8, k: 0.95 },
};
// flicker factor for a flame (pure function of t)
function bd2Flick(t, seed = 1, k = 1) { return 1 + k * (0.07 * Math.sin(t * 19 + seed) + 0.06 * Math.sin(t * 31 + seed * 2.1) + 0.08 * (fbm(t * 6 + seed, seed) - 0.5)); }
// ---------------------------------------------------------------- the light map
// amb: the darkness colour the whole frame is multiplied by; lights: [{x,y,r,c,k}] in SCREEN pixels (convert world
// points with bd2Scr). The result is multiplied over what is already drawn (the frame keeps its colours where lit).
function bd2Light(ctx, amb, lights, o = {}) {
    const d = 4, w = Math.ceil(W / d), h = Math.ceil(H / d), c = pooled('bd2lm', w, h), x = c.getContext('2d');
    x.fillStyle = amb; x.fillRect(0, 0, w, h);
    x.globalCompositeOperation = 'lighter';
    for (const L of lights) {
        if (!L || L.k <= 0.002) continue;
        const r = L.r / d, g = x.createRadialGradient(L.x / d, L.y / d, 0, L.x / d, L.y / d, r), cc = hex2rgb(L.c || '#ffb468'), k = L.k ?? 1;
        g.addColorStop(0, rgba(cc, k)); g.addColorStop(0.25, rgba(cc, 0.62 * k)); g.addColorStop(0.6, rgba(cc, 0.2 * k)); g.addColorStop(1, rgba(cc, 0));
        x.save(); if (L.sy) { x.translate(L.x / d, L.y / d); x.scale(1, L.sy); x.translate(-L.x / d, -L.y / d); } x.fillStyle = g; x.fillRect(0, 0, w, h); x.restore();
    }
    x.globalCompositeOperation = 'source-over';
    ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalCompositeOperation = 'multiply'; ctx.imageSmoothingEnabled = true; ctx.drawImage(c, 0, 0, w, h, 0, 0, W, H);
    // a little bloom on the brightest practicals
    if (o.bloom !== false) { ctx.globalCompositeOperation = 'lighter'; for (const L of lights) if (L && L.bloom) glow(ctx, L.x, L.y, L.bloom, L.c || '#ffb468', 0.32 * (L.k ?? 1)); }
    ctx.restore();
}
// a world point under a camera layer -> screen point (same maths as layer())
function bd2Scr(cam, depth, x, y) {
    const z = 1 + (cam.z - 1) * depth, r = (cam.r || 0), dx = (x - W / 2 - (cam.x || 0) * depth) * z, dy = (y - H / 2 - (cam.y || 0) * depth) * z;
    return [W / 2 + dx * Math.cos(r) - dy * Math.sin(r), H / 2 + dx * Math.sin(r) + dy * Math.cos(r)];
}
function bd2Zoom(cam, depth) { return 1 + (cam.z - 1) * depth; }
// ---------------------------------------------------------------- depth of field
// fn(ctx) draws the layer; blur goes from b0 (u=0) to b1 (u=1) in "resolution divisor" units (1 = sharp)
function bd2Dof(ctx, key, b0, b1, u, fn) {
    const B0 = Math.max(1, b0), B1 = Math.max(1, b1);
    if (Math.abs(B0 - B1) < 0.01 || u <= 0.001 || u >= 0.999) { const b = u >= 0.999 ? B1 : B0; if (b <= 1.01) fn(ctx); else soft(ctx, key + 'a', b, fn); return; }
    const lo = Math.floor(Math.min(B0, B1)), hi = Math.ceil(Math.max(B0, B1)), bb = lerp(B0, B1, u), f = (bb - lo) / Math.max(1e-6, hi - lo);
    if (lo <= 1) fn(ctx); else soft(ctx, key + 'a', lo, fn);
    if (f > 0.01) soft(ctx, key + 'b', hi, fn, f);
}
// ---------------------------------------------------------------- atmosphere
function bd2Haze(ctx, y0, y1, c, a) { if (a <= 0) return; ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.fillStyle = lg(ctx, 0, y0, 0, y1, [[0, col(c, 0)], [0.5, col(c, a)], [1, col(c, 0)]]); ctx.fillRect(0, y0, W, y1 - y0); ctx.restore(); }
function bd2Fog(ctx, t, y, h, c, a, sp = 16, seed = 1, sc = 1.3) { ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); fogLayer(ctx, t, y, h, c, a, sp, seed, sc); ctx.restore(); }
function bd2Grade(ctx, kind, k = 1) {
    ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0);
    const G = { night: ['rgba(20,50,70,0.5)', 'rgba(255,170,90,0.0)'], plague: ['rgba(60,70,50,0.45)', null], warm: ['rgba(90,50,20,0.35)', null], ash: ['rgba(70,72,70,0.5)', null], cold: ['rgba(40,60,90,0.45)', null] }[kind] || ['rgba(0,0,0,0)', null];
    ctx.globalAlpha = k; ctx.globalCompositeOperation = 'soft-light'; ctx.fillStyle = G[0]; ctx.fillRect(0, 0, W, H);
    ctx.restore();
}
// drifting dust or ash specks lit only near the lights (screen space)
function bd2Specks(ctx, t, n, c, a, seed = 3, fall = 30, sz = 2.4) {
    const r = rngFrom(seed); ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalCompositeOperation = 'lighter';
    for (let i = 0; i < n; i++) { const x = (r() * W + t * (8 + r() * 14) + Math.sin(t * 0.7 + i) * 30) % W, y = (r() * H + t * fall * (0.4 + r())) % H, s = sz * (0.5 + r()), tw = 0.5 + 0.5 * Math.sin(t * (1 + r() * 3) + i);
        ctx.fillStyle = col(c, a * tw * (0.4 + 0.6 * r())); ctx.beginPath(); ctx.arc(x, y, s, 0, TAU); ctx.fill(); }
    ctx.restore();
}
// ---------------------------------------------------------------- a lantern hanging from a rope, swinging (pure fn)
function bd2Swing(t, amp = 0.42, per = 1.7911, ph = 0) { return amp * Math.sin(TAU * t / per + ph) + 0.06 * Math.sin(t * 3.7 + ph); }
function bd2HangLantern(ctx, px, py, len, a, s, t, on = 1) {
    const lx = px + Math.sin(a) * len, ly = py + Math.cos(a) * len;
    ctx.strokeStyle = '#1a120a'; ctx.lineWidth = 4 * s; ctx.beginPath(); ctx.moveTo(px, py); ctx.lineTo(lx, ly - 40 * s); ctx.stroke();
    ctx.save(); ctx.translate(lx, ly); ctx.rotate(-a * 0.6); ttLantern(ctx, 0, 0, s, t, on); ctx.restore();
    return [lx, ly];
}
// ---------------------------------------------------------------- textures: worn wood with grain, nail heads, wet sheen
function bd2WoodTile(base, seed = 1) {
    return ttTex('bd2wood' + base + seed, 256, 256, (x, w, h) => {
        const r = rngFrom(seed); x.fillStyle = base; x.fillRect(0, 0, w, h);
        for (let i = 0; i < 70; i++) { const y = r() * h, a = 0.05 + r() * 0.12; x.strokeStyle = r() < 0.5 ? `rgba(0,0,0,${a})` : `rgba(255,220,170,${a * 0.5})`; x.lineWidth = 0.6 + r() * 1.8; x.beginPath(); x.moveTo(0, y); for (let k = 0; k <= 8; k++) x.lineTo(k * w / 8, y + Math.sin(k * 0.9 + i) * 2 + (r() - 0.5) * 2); x.stroke(); }
        for (let i = 0; i < 5; i++) { const cx = r() * w, cy = r() * h; x.strokeStyle = 'rgba(30,16,8,0.35)'; x.lineWidth = 1.2; for (let k = 1; k < 5; k++) { x.beginPath(); x.ellipse(cx, cy, k * 6, k * 2.2, 0, 0, TAU); x.stroke(); } }
        for (let i = 0; i < 26; i++) { x.fillStyle = `rgba(10,6,4,${0.08 + r() * 0.14})`; x.beginPath(); x.ellipse(r() * w, r() * h, 6 + r() * 26, 2 + r() * 6, 0, 0, TAU); x.fill(); }
    });
}
// ---------------------------------------------------------------- the cog's deck at night (world space, z=1 framing)
// The bulwark runs across at y=railY; planks recede below it; the mast stands at mastX. o.lantern -> the lantern's
// light position (world) is returned so the caller can add it to the light map.
function bd2Deck(ctx, t, o = {}) {
    const railY = o.railY ?? 1120, mastX = o.mastX ?? 330, deckY = railY + 170;
    // planks: perspective boards, worn, wet streaks
    ctx.save(); ctx.beginPath(); ctx.moveTo(-600, H + 400); ctx.lineTo(-600, deckY); ctx.lineTo(W + 600, deckY - 30); ctx.lineTo(W + 600, H + 400); ctx.closePath(); ctx.clip();
    ttFillTile(ctx, bd2WoodTile('#4a3422', 3), -600, deckY - 40, W + 1200, H, 1.4);
    ctx.strokeStyle = 'rgba(8,4,2,0.7)'; ctx.lineWidth = 4; for (let k = -10; k < 18; k++) { ctx.beginPath(); ctx.moveTo(540 + k * 70, deckY - 20); ctx.lineTo(540 + k * 260, H + 400); ctx.stroke(); }
    ctx.fillStyle = lg(ctx, 0, deckY, 0, deckY + 260, [[0, 'rgba(0,0,0,0.45)'], [1, 'rgba(0,0,0,0)']]); ctx.fillRect(-600, deckY - 40, W + 1200, 300);
    ctx.globalCompositeOperation = 'screen'; ctx.fillStyle = lg(ctx, 0, 0, W, 0, [[0, 'rgba(120,150,190,0)'], [0.6, 'rgba(120,150,190,0.10)'], [1, 'rgba(120,150,190,0)']]); ctx.fillRect(-600, deckY, W + 1200, H);
    ctx.restore();
    // the bulwark: inner planking, the top rail, stanchions, belaying pins with coiled ropes
    ctx.fillStyle = lg(ctx, 0, railY, 0, deckY, [[0, '#5a4028'], [1, '#2a1a0e']]); ctx.fillRect(-600, railY, W + 1200, deckY - railY + 10);
    ttFillTile(ctx, bd2WoodTile('#4e3824', 7), -600, railY + 20, W + 1200, deckY - railY - 10, 1.0); ctx.fillStyle = 'rgba(0,0,0,0.35)'; ctx.fillRect(-600, railY + 20, W + 1200, deckY - railY);
    for (let k = 0; k < 14; k++) { const x = -420 + k * 150; ctx.fillStyle = lg(ctx, x, 0, x + 26, 0, [[0, '#24160c'], [0.5, '#5a3e24'], [1, '#1c1008']]); ctx.fillRect(x, railY - 6, 26, deckY - railY + 16); }
    ctx.fillStyle = lg(ctx, 0, railY - 40, 0, railY + 22, [[0, '#8a6a46'], [0.4, '#5a4028'], [1, '#24160c']]); ctx.fillRect(-600, railY - 34, W + 1200, 54);
    ctx.strokeStyle = '#140c06'; ctx.lineWidth = 3; ctx.strokeRect(-600, railY - 34, W + 1200, 54);
    for (const px of [620, 980]) { ctx.fillStyle = '#3a2614'; ctx.fillRect(px - 7, railY - 70, 14, 60); ellipse(ctx, px, railY - 72, 11, 7); ctx.fill();
        ctx.strokeStyle = '#8a7048'; ctx.lineWidth = 7; for (let k = 0; k < 4; k++) { ctx.beginPath(); ctx.ellipse(px, railY + 30 + k * 6, 30 - k * 3, 46 - k * 4, 0, 0.2, Math.PI - 0.2); ctx.stroke(); } }
    // barrels and a coil of rope on the deck, a bucket
    if (o.props !== false) { ttBarrel(ctx, 1000, deckY + 230, 1.15, '#4a3020', -0.6); ttBarrel(ctx, 870, deckY + 190, 0.95, '#3e2a1a', -0.6);
        ctx.strokeStyle = '#7a6040'; ctx.lineWidth = 9; for (let k = 0; k < 6; k++) { ctx.beginPath(); ctx.ellipse(720, deckY + 330, 90 - k * 12, 28 - k * 3.5, 0, 0, TAU); ctx.stroke(); }
        ctx.strokeStyle = 'rgba(20,12,6,0.6)'; ctx.lineWidth = 2; for (let k = 0; k < 6; k++) { ctx.beginPath(); ctx.ellipse(720, deckY + 330, 90 - k * 12, 28 - k * 3.5, 0, 0, TAU); ctx.stroke(); } }
    // the mast: a tree trunk with iron bands and a wooden cleat, the shrouds running up out of frame
    const mw = o.mastW ?? 120;
    ctx.fillStyle = lg(ctx, mastX - mw / 2, 0, mastX + mw / 2, 0, [[0, '#1e130a'], [0.35, '#6a4a2c'], [0.55, '#7a5634'], [1, '#1a1008']]); ctx.fillRect(mastX - mw / 2, -2000, mw, deckY + 2000 + 40);
    ctx.save(); ctx.beginPath(); ctx.rect(mastX - mw / 2, -2000, mw, deckY + 2040); ctx.clip(); ttFillTile(ctx, bd2WoodTile('#5a3e24', 11), mastX - mw / 2, -2000, mw, deckY + 2040, 0.8); ctx.globalCompositeOperation = 'multiply'; ctx.fillStyle = lg(ctx, mastX - mw / 2, 0, mastX + mw / 2, 0, [[0, '#3a3a3a'], [0.45, '#ffffff'], [1, '#2a2a2a']]); ctx.fillRect(mastX - mw / 2, -2000, mw, deckY + 2040); ctx.restore();
    for (const by of [deckY - 900, deckY - 420]) { ctx.fillStyle = lg(ctx, mastX - mw / 2, 0, mastX + mw / 2, 0, [[0, '#14100e'], [0.45, '#5a5450'], [1, '#100c0a']]); ctx.fillRect(mastX - mw / 2 - 4, by, mw + 8, 26); for (let k = 0; k < 4; k++) { ctx.fillStyle = '#8a8078'; ellipse(ctx, mastX - mw / 2 + 12 + k * (mw - 24) / 3, by + 13, 3.5, 3.5); ctx.fill(); } }
    ctx.strokeStyle = 'rgba(26,18,10,0.95)'; ctx.lineWidth = 6; for (let j = 0; j < 4; j++) { ctx.beginPath(); ctx.moveTo(mastX + 30, -1200); ctx.lineTo(mastX + 300 + j * 150, railY - 30); ctx.stroke(); }
    ctx.lineWidth = 2.5; for (let j = 1; j < 12; j++) { const u = j / 12; ctx.beginPath(); ctx.moveTo(lerp(mastX + 30, mastX + 300, 1) * 0 + mastX + 30 + 270 * u, lerp(-1200, railY - 30, u)); ctx.lineTo(mastX + 30 + 720 * u, lerp(-1200, railY - 30, u)); ctx.stroke(); }
}
// ---------------------------------------------------------------- Messina by night, seen across the water (far layer)
function bd2NightTown(ctx, t, hz, o = {}) {
    // sky: deep indigo, a moon behind moving cloud, cloud bands lit from below by the town
    ctx.fillStyle = lg(ctx, 0, hz - 1400, 0, hz + 40, [[0, '#04060e'], [0.55, '#0c1428'], [0.85, '#1e2638'], [1, '#3a3236']]); ctx.fillRect(-1200, hz - 2400, W + 2400, 2440);
    const mx = o.moonX ?? 820, my = o.moonY ?? hz - 760;
    glow(ctx, mx, my, 420, '#7a8ac0', 0.35); ctx.fillStyle = '#e8e4d4'; ellipse(ctx, mx, my, 40, 40); ctx.fill(); ctx.fillStyle = 'rgba(160,160,150,0.35)'; ellipse(ctx, mx - 10, my - 6, 12, 9); ctx.fill(); ellipse(ctx, mx + 14, my + 10, 8, 6); ctx.fill();
    ttClouds(ctx, t, -700, W + 700, hz - 1100, hz - 380, '#283048', 0.65, 17, 12);
    ttClouds(ctx, t * 1.3, -700, W + 700, hz - 640, hz - 160, '#4a3e44', 0.4, 23, 9);
    // the coast hills and the town: dark masses with few warm windows, a church tower, smoke from chimneys
    ctx.fillStyle = '#0e1220'; ctx.beginPath(); ctx.moveTo(-1200, hz); for (let x = -1200; x <= W + 1200; x += 40) ctx.lineTo(x, hz - 230 - 110 * Math.sin(x * 0.0035 + 1) - 50 * Math.sin(x * 0.011)); ctx.lineTo(W + 1200, hz); ctx.closePath(); ctx.fill();
    const r = rngFrom(o.seed || 31);
    for (let i = 0; i < 22; i++) { const w = 70 + r() * 120, h = 90 + r() * 200, x = -900 + i * 130 + r() * 50, top = hz - h;
        ctx.fillStyle = ttHex(mix('#141824', '#222634', r())); ctx.fillRect(x - w / 2, top, w, h + 4);
        ctx.beginPath(); ctx.moveTo(x - w / 2 - 8, top); ctx.lineTo(x, top - 26 - r() * 20); ctx.lineTo(x + w / 2 + 8, top); ctx.closePath(); ctx.fill();
        for (let k = 0; k < 3; k++) if (r() < 0.35) { const wx = x - w / 2 + 10 + r() * (w - 26), wy = top + 20 + r() * (h - 40), f = bd2Flick(t, i * 3 + k, 0.6); ctx.fillStyle = col('#ffb060', 0.85 * f); ctx.fillRect(wx, wy, 9, 13); glow(ctx, wx + 4, wy + 6, 40, '#ff9a40', 0.3 * f); }
        if (i === 9) { ctx.fillStyle = '#161a26'; ctx.fillRect(x - 30, top - 280, 60, 280); ctx.beginPath(); ctx.moveTo(x - 38, top - 280); ctx.lineTo(x, top - 400); ctx.lineTo(x + 38, top - 280); ctx.closePath(); ctx.fill(); ctx.fillStyle = col('#ffb060', 0.5); ctx.fillRect(x - 8, top - 230, 16, 30); }
    }
    for (let i = 0; i < 5; i++) ttSmoke(ctx, t, -400 + i * 380 + r() * 100, hz - 150 - r() * 60, '#3a3640', 0.18, 50 + i, 7, 260, 1.4);
    // torches along the quay and their broken reflections in the water
    ctx.fillStyle = '#0a0c14'; ctx.fillRect(-1200, hz - 6, W + 2400, 26);
    for (let i = 0; i < 9; i++) { const x = -700 + i * 290 + Math.sin(i * 3) * 40, f = bd2Flick(t, i * 7, 1); glow(ctx, x, hz - 18, 90, '#ff8a3a', 0.6 * f); ctx.fillStyle = col('#ffd890', f); ellipse(ctx, x, hz - 20, 4, 7); ctx.fill();
        ctx.save(); ctx.globalCompositeOperation = 'lighter'; for (let k = 0; k < 14; k++) { const y = hz + 30 + k * k * 4, w = 10 + k * 5 + Math.sin(t * 3 + k + i) * 6; ctx.fillStyle = col('#ff9a50', 0.22 * f * (1 - k / 14)); ctx.fillRect(x - w / 2 + Math.sin(t * 2.3 + k * 1.3 + i) * 8, y, w, 3 + k * 0.4); } ctx.restore(); }
}
// the sea at night: dark swell, cool moon glints, warm streaks under lights (screen-agnostic, world space)
function bd2NightSea(ctx, t, y0, y1, o = {}) {
    bdSea(ctx, t, y0, y1, { c0: o.c0 || '#121a2a', c1: o.c1 || '#03060c', hl: '#8a9ac8', streakX: o.moonX ?? 820, foam: '120,140,180' });
}
// ---------------------------------------------------------------- mountain ranges (silhouettes + atmospheric perspective)
// A fractal ridge filled with a vertical gradient (top tone -> base tone), a thin warm rim along the crest where the
// light grazes it, and optional soft snow caps hugging the highest crests. Cached as a sprite per seed/colours.
function bd2Range(ctx, x0, y, w, amp, seed, o = {}) {
    const key = 'bd2rng2' + seed + (o.top || '') + (o.base || '') + w + amp + (o.snow || '');
    const spr = ttTex(key, Math.ceil(w), Math.ceil(amp * 1.3), (c, cw, ch) => {
        const N = 260, pts = [];
        for (let i = 0; i <= N; i++) { const u = i / N; let hgt = 0, a = 1, f = 1.6; for (let k = 0; k < 7; k++) { const v = noise1(u * f * 3 + seed * 3.1, seed + k); hgt += a * (k < 2 ? v : Math.abs(v) * 1.2 - 0.4); a *= 0.5; f *= 2.05; } pts.push([u * cw, ch - amp * (0.5 + 0.42 * hgt)]); }
        const path = () => { c.beginPath(); c.moveTo(0, ch); pts.forEach(p => c.lineTo(p[0], p[1])); c.lineTo(cw, ch); c.closePath(); };
        path(); c.fillStyle = lg(c, 0, ch - amp, 0, ch, [[0, o.top || '#8a7890'], [1, o.base || '#3a3048']]); c.fill();
        c.save(); path(); c.clip();
        if (o.snow) { const minY = Math.min(...pts.map(p => p[1])), sl = minY + amp * (o.snowLine ?? 0.18);
            c.beginPath(); c.moveTo(0, -5); pts.forEach(p => c.lineTo(p[0], p[1])); for (let i = N; i >= 0; i--) { const p = pts[i]; c.lineTo(p[0], Math.min(sl + 14 * noise1(i * 0.7, seed + 9), p[1] + amp * 0.12 * (0.6 + 0.4 * noise1(i * 0.31, seed)))); } c.closePath();
            c.fillStyle = lg(c, 0, minY, 0, sl + 30, [[0, o.snow], [1, col(o.snow, 0.35)]]); c.fill(); }
        c.restore();
        if (o.rim) { c.strokeStyle = o.rim; c.lineWidth = 2.5; c.beginPath(); pts.forEach((p, i) => { if (i && pts[i][1] < pts[i - 1][1] + 1) { c.moveTo(pts[i - 1][0], pts[i - 1][1] + 1); c.lineTo(p[0], p[1] + 1); } }); c.stroke(); }
    });
    ctx.drawImage(spr, x0, y - spr.height);
}

// silhouette helper: draw fn into a pooled layer, then flatten it to one colour (source-in) with a warm rim offset
function bd2Silhouette(ctx, key, c0, rim, rimDx, o, fn) {
    if (typeof o === 'function') { fn = o; o = {}; }
    const L = pooled(key, W, H), lx = L.getContext('2d'); lx.clearRect(0, 0, W, H); lx.setTransform(ctx.getTransform()); fn(lx); lx.setTransform(1, 0, 0, 1, 0, 0);
    const R = pooled(key + 'r', W, H), rx = R.getContext('2d'); rx.clearRect(0, 0, W, H); rx.drawImage(L, 0, 0); rx.globalCompositeOperation = 'source-in'; rx.fillStyle = rim; rx.fillRect(0, 0, W, H); rx.globalCompositeOperation = 'source-over';
    lx.globalCompositeOperation = 'source-in'; lx.fillStyle = c0; lx.fillRect(0, 0, W, H); lx.globalCompositeOperation = 'source-over';
    ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0);
    if (o.glow) { ctx.save(); ctx.globalCompositeOperation = 'screen'; ctx.filter = 'blur(10px)'; ctx.globalAlpha = 0.7; ctx.drawImage(R, rimDx * 2, -4); ctx.restore(); }
    ctx.drawImage(R, rimDx, -1.5); ctx.drawImage(L, 0, 0); ctx.restore();
}
