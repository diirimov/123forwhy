// ============================================================================
// THE MAD HATTERS · props. Everything is drawn in local space and is a pure function of its arguments and t.
//   cup & saucer (porcelain, gold rim, a blue band), the shatter (shards with gravity and bounce, the tea splash and
//   pool), the oil lamp, hat blocks, hats on pegs and shelves (top hats, bowlers, felt), ribbon spools, shears,
//   a rabbit pelt (fur), the carroting brush, the enamel basin of orange solution, the steam vat, the bottle of
//   nitrate of mercury, a pocket watch.
// ============================================================================
'use strict';
const MH_PORC = '#f4efe6', MH_GOLD = '#c8a24e', MH_BLUE = '#3a5a8a', MH_CARROT = '#d9762a';
// ---------------------------------------------------------------- the teacup (3/4 view), base centre at (0,0), height ~110
// o: { s, rot, tea (0..1 fill), slosh (-1..1 the surface tilts), lx, key, handle: 1 right / -1 left, steam, t }
function mhCup(ctx, x, y, o = {}) {
    const s = o.s ?? 1, lx = o.lx ?? -0.5, key = o.key || '#ffd8a0', hs = o.handle ?? 1;
    ctx.save(); ctx.translate(x, y); ctx.rotate(o.rot || 0); ctx.scale(s, s);
    const rw = 66, rh = 15, top = -104, bw = 34;
    const body = () => { ctx.beginPath(); ctx.moveTo(-rw, top); ctx.bezierCurveTo(-rw + 2, top + 60, -bw - 14, -8, -bw, -4); ctx.lineTo(bw, -4); ctx.bezierCurveTo(bw + 14, -8, rw - 2, top + 60, rw, top); ctx.ellipse(0, top, rw, rh, 0, 0, Math.PI, false); ctx.closePath(); };
    // handle (behind or in front depending on side; drawn first, then re-drawn over the body edge)
    const handle = () => { ctx.save(); ctx.scale(hs, 1); ctx.lineCap = 'round';
        ctx.strokeStyle = '#3a2a24'; ctx.lineWidth = 17; ctx.beginPath(); ctx.moveTo(rw - 6, top + 16); ctx.bezierCurveTo(rw + 44, top + 6, rw + 44, top + 66, rw - 18, top + 74); ctx.stroke();
        ctx.strokeStyle = MH_PORC; ctx.lineWidth = 12; ctx.stroke(); ctx.strokeStyle = col(MH_GOLD, 0.8); ctx.lineWidth = 2; ctx.stroke(); ctx.restore(); };
    handle();
    // foot ring
    ctx.fillStyle = '#d8d0c4'; ellipse(ctx, 0, -2, bw + 4, 7); ctx.fill(); ctx.strokeStyle = '#3a2a24'; ctx.lineWidth = 2.4; ctx.stroke();
    body(); ctx.fillStyle = lg(ctx, -rw, 0, rw, 0, [[0, '#a8a29a'], [0.5 + lx * 0.3, '#ffffff'], [0.85, '#e0d8cc'], [1, '#9a948c']]); ctx.fill();
    ctx.strokeStyle = '#3a2a24'; ctx.lineWidth = 2.6; ctx.stroke();
    ctx.save(); body(); ctx.clip();
    // a blue painted band of little flowers and a gold line under the rim
    ctx.fillStyle = col(MH_BLUE, 0.85); ctx.beginPath(); ctx.ellipse(0, top + 30, rw - 3, rh, 0, 0, Math.PI); ctx.ellipse(0, top + 18, rw - 1, rh, 0, Math.PI, 0, true); ctx.closePath(); ctx.fill();
    for (let k = -4; k <= 4; k++) { const px = k * 14, py = top + 26 + Math.sqrt(Math.max(0, 1 - (px / rw) ** 2)) * rh * 0.9; ctx.fillStyle = '#f4efe6'; ellipse(ctx, px, py, 3.2, 3.2); ctx.fill(); ctx.fillStyle = MH_GOLD; ellipse(ctx, px, py, 1.2, 1.2); ctx.fill(); }
    ctx.strokeStyle = MH_GOLD; ctx.lineWidth = 2; ctx.beginPath(); ctx.ellipse(0, top + 44, rw - 8, rh, 0, 0, Math.PI); ctx.stroke();
    ctx.fillStyle = col(key, 0.35); ctx.beginPath(); ctx.ellipse(-rw * 0.45 * Math.sign(lx || -1) * -1, top + 50, 7, 34, 0.05, 0, TAU); ctx.fill();   // a specular streak
    ctx.restore();
    // the rim: inside (shadowed) and the tea surface
    ctx.fillStyle = '#d6cec2'; ellipse(ctx, 0, top, rw - 2, rh - 1); ctx.fill();
    const tea = o.tea ?? 0.75, sl = o.slosh || 0;
    if (tea > 0.02) { ctx.save(); ctx.beginPath(); ctx.ellipse(0, top, rw - 4, rh - 2, 0, 0, TAU); ctx.clip();
        const ty = top + (1 - tea) * 26; ctx.fillStyle = lg(ctx, 0, ty - 12, 0, ty + 14, [[0, '#7a3e16'], [1, '#3a1a08']]);
        ctx.beginPath(); ctx.moveTo(-rw, ty + sl * 14); ctx.quadraticCurveTo(0, ty - rh * 0.8 + sl * 4 * Math.sin((o.t || 0) * 30), rw, ty - sl * 14); ctx.lineTo(rw, ty + 40); ctx.lineTo(-rw, ty + 40); ctx.closePath(); ctx.fill();
        ctx.fillStyle = col(key, 0.28); ellipse(ctx, -14 - sl * 10, ty - 2, 20, 3.5); ctx.fill(); ctx.restore(); }
    ctx.strokeStyle = '#3a2a24'; ctx.lineWidth = 2.6; ellipse(ctx, 0, top, rw, rh); ctx.stroke();
    ctx.strokeStyle = MH_GOLD; ctx.lineWidth = 2.4; ellipse(ctx, 0, top, rw - 1.5, rh - 1); ctx.stroke();
    if (hs * (o.front ?? 1) > 0 && o.handleFront) handle();
    if (o.steam) mhSteam(ctx, 0, top - 8, o.t || 0, o.steam, 1, 60);
    ctx.restore();
}
function mhSaucer(ctx, x, y, o = {}) {
    const s = o.s ?? 1, lx = o.lx ?? -0.5;
    ctx.save(); ctx.translate(x, y); ctx.rotate(o.rot || 0); ctx.scale(s, s);
    ctx.fillStyle = 'rgba(0,0,0,0.25)'; ellipse(ctx, 6, 20, 150, 30); ctx.fill();
    ctx.fillStyle = '#3a2a24'; ellipse(ctx, 0, 4, 146, 33); ctx.fill();
    ctx.fillStyle = lg(ctx, -140, 0, 140, 0, [[0, '#b0aaa0'], [0.5 + lx * 0.3, '#ffffff'], [1, '#a29c94']]); ellipse(ctx, 0, 2, 143, 30); ctx.fill();
    ctx.fillStyle = '#e2dace'; ellipse(ctx, 0, -2, 96, 18); ctx.fill(); ctx.strokeStyle = col(MH_GOLD, 0.9); ctx.lineWidth = 2.5; ellipse(ctx, 0, 0, 138, 27); ctx.stroke();
    ctx.strokeStyle = col(MH_BLUE, 0.6); ctx.lineWidth = 5; ellipse(ctx, 0, 0, 120, 22); ctx.stroke();
    ctx.restore();
}
// a soft column of steam / vapour (wisps rising and curling); n wisps, a = alpha, w = spread
function mhSteam(ctx, x, y, t, a = 0.5, seed = 1, w = 60, rise = 260, c = '255,250,240') {
    ctx.save(); ctx.globalCompositeOperation = 'screen'; ctx.lineCap = 'round';
    for (let k = 0; k < 7; k++) { const r = rngFrom(seed * 31 + k), ph = (t * (0.35 + r() * 0.2) + r()) % 1, ox = (r() - 0.5) * w;
        const al = a * Math.sin(ph * Math.PI) * (0.35 + r() * 0.4);
        ctx.strokeStyle = `rgba(${c},${al})`; ctx.lineWidth = 10 + ph * 34; ctx.filter = `blur(${6 + ph * 10}px)`;
        ctx.beginPath(); for (let q = 0; q <= 8; q++) { const v = q / 8, yy = y - (ph * 0.6 + v * 0.4) * rise, xx = x + ox + Math.sin(v * 5 + t * 1.6 + k) * (8 + v * 26) * (0.5 + ph); q ? ctx.lineTo(xx, yy) : ctx.moveTo(xx, yy); } ctx.stroke(); }
    ctx.restore();
}
// ---------------------------------------------------------------- the shatter: the cup hits the floor at t0 at (x, y) (floor line y)
// pure function of t - t0: shards fly out with gravity, spin, bounce once or twice and slide to rest; the tea splashes
// in a crown of drops and spreads into a pool.
function mhShatter(ctx, x, y, t, t0, o = {}) {
    const d = t - t0; if (d < 0) return; const s = o.s ?? 1, r = rngFrom(o.seed || 1941), g = 2600;
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    // the tea pool (grows and flattens, a lit edge)
    const pr = 30 + 150 * (1 - Math.exp(-d / 0.35));
    ctx.fillStyle = 'rgba(40,16,6,0.85)'; const pp = []; for (let k = 0; k < 14; k++) { const a = k / 14 * TAU, rr = pr * (0.82 + 0.3 * hash(k * 3.1 + 7)); pp.push([Math.cos(a) * rr * 1.25, Math.sin(a) * rr * 0.22]); } smoothPath(ctx, pp, true, 0.8); ctx.fill();
    ctx.strokeStyle = 'rgba(255,190,120,0.3)'; ctx.lineWidth = 2; ctx.stroke();
    // the splash: drops thrown up and out, falling back
    for (let k = 0; k < 26; k++) { const a = -Math.PI * (0.1 + 0.8 * r()), v = 500 + r() * 700, vx = Math.cos(a) * v * (r() < 0.5 ? -1 : 1) * 0.8, vy = Math.sin(a) * v;
        const px = vx * d, py = vy * d + 0.5 * g * d * d; if (py > 0 || d > 0.9) continue; const rr = 3 + r() * 5;
        ctx.fillStyle = 'rgba(90,40,14,0.9)'; ellipse(ctx, px, py, rr, rr * (1 + Math.min(2, Math.abs(vy + g * d) / 900))); ctx.fill(); ctx.fillStyle = 'rgba(255,200,150,0.5)'; ellipse(ctx, px - rr * 0.3, py - rr * 0.3, rr * 0.35, rr * 0.35); ctx.fill(); }
    // shards
    const N = o.n || 15;
    for (let k = 0; k < N; k++) {
        const a = -Math.PI * (0.05 + 0.9 * r()), v = 260 + r() * 640, dir = r() < 0.5 ? -1 : 1;
        let vx = Math.cos(a) * v * dir, vy = Math.sin(a) * v * 0.9, px = 0, py = -20 - r() * 40, rot = r() * TAU, w = (r() - 0.5) * 30;
        // integrate analytically per flight (up to 3 bounces), then friction slide
        let tt = d, bounces = 0;
        while (tt > 0 && bounces < 3) { const tHit = (vy + Math.sqrt(vy * vy + 2 * g * -py)) / g; if (tt < tHit) { px += vx * tt; py += vy * tt + 0.5 * g * tt * tt; rot += w * tt; tt = 0; break; }
            px += vx * tHit; py = 0; rot += w * tHit; tt -= tHit; vy = -(vy + g * tHit) * 0.32; vx *= 0.55; w *= 0.5; bounces++; if (Math.abs(vy) < 60) { vy = 0; break; } }
        if (tt > 0) { const fr = 2.6, sl = (1 - Math.exp(-fr * tt)) / fr; px += vx * sl; rot += w * sl * 0.4; }
        const sz = 10 + r() * 26, pts = [0, 1, 2, 3].map(q => { const aa = q / 4 * TAU + r() * 0.8; return [Math.cos(aa) * sz * (0.5 + r() * 0.7), Math.sin(aa) * sz * (0.4 + r() * 0.6)]; });
        ctx.save(); ctx.translate(px, py); ctx.rotate(rot); ctx.scale(1, py > -2 ? 0.5 : 0.85);
        ctx.fillStyle = 'rgba(0,0,0,0.3)'; if (py > -2) { ellipse(ctx, 4, 6, sz, sz * 0.5); ctx.fill(); }
        ctx.beginPath(); pts.forEach((q, i) => i ? ctx.lineTo(q[0], q[1]) : ctx.moveTo(q[0], q[1])); ctx.closePath();
        ctx.fillStyle = k % 4 === 0 ? MH_BLUE : k % 3 === 0 ? '#e6ded2' : '#fbf7f0'; ctx.fill(); ctx.strokeStyle = '#3a2a24'; ctx.lineWidth = 1.8; ctx.stroke();
        if (k % 4 === 1) { ctx.strokeStyle = MH_GOLD; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(pts[0][0], pts[0][1]); ctx.lineTo(pts[1][0], pts[1][1]); ctx.stroke(); }
        ctx.fillStyle = 'rgba(255,255,255,0.6)'; ellipse(ctx, -sz * 0.15, -sz * 0.15, sz * 0.2, sz * 0.08, 0.4); ctx.fill();
        ctx.restore();
    }
    // the handle (the biggest piece) skidding to a stop
    { const sl = (1 - Math.exp(-3 * d)) / 3, hx = -380 * sl, hr = d * 4 * Math.exp(-d * 1.5);
      ctx.save(); ctx.translate(hx - 20, -6); ctx.rotate(hr); ctx.lineCap = 'round'; ctx.strokeStyle = '#3a2a24'; ctx.lineWidth = 16; ctx.beginPath(); ctx.arc(0, 0, 24, -1.8, 1.4); ctx.stroke(); ctx.strokeStyle = MH_PORC; ctx.lineWidth = 11; ctx.stroke(); ctx.strokeStyle = MH_GOLD; ctx.lineWidth = 2; ctx.stroke(); ctx.restore(); }
    // the flash of the impact (a white crack star, a few frames)
    if (d < 0.1) { ctx.globalCompositeOperation = 'screen'; glow(ctx, 0, -20, 220 * (1 - d / 0.1), '#fff2e0', 0.9 * (1 - d / 0.1)); }
    ctx.restore();
}
// ---------------------------------------------------------------- the oil lamp (brass font, glass chimney, flame)
function mhOilLamp(ctx, x, y, s, t, o = {}) {
    const fl = 1 + 0.06 * Math.sin(t * 13) + 0.04 * fbm(t * 4, 9) + (o.gust || 0);
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    ctx.fillStyle = 'rgba(0,0,0,0.4)'; ellipse(ctx, 0, 0, 80, 14); ctx.fill();
    ctx.fillStyle = lg(ctx, -60, 0, 60, 0, [[0, '#4a3212'], [0.4, '#e8c070'], [0.6, '#b08030'], [1, '#3a2408']]);
    ctx.beginPath(); ctx.moveTo(-56, 0); ctx.lineTo(-40, -20); ctx.lineTo(-18, -26); ctx.lineTo(-14, -70); ctx.lineTo(14, -70); ctx.lineTo(18, -26); ctx.lineTo(40, -20); ctx.lineTo(56, 0); ctx.closePath(); ctx.fill();
    ctx.beginPath(); ctx.ellipse(0, -110, 58, 42, 0, 0, TAU); ctx.fill(); ctx.strokeStyle = '#2a1806'; ctx.lineWidth = 2.5; ctx.stroke();
    ctx.fillStyle = '#6a4a1a'; ctx.fillRect(-26, -162, 52, 14);
    // chimney (glass): a bulb, a narrow neck
    ctx.save(); ctx.globalAlpha = 0.55; ctx.fillStyle = lg(ctx, -40, 0, 40, 0, [[0, 'rgba(255,230,190,0.25)'], [0.3, 'rgba(255,250,235,0.55)'], [1, 'rgba(255,220,170,0.15)']]);
    ctx.beginPath(); ctx.moveTo(-26, -160); ctx.bezierCurveTo(-58, -200, -46, -250, -18, -262); ctx.lineTo(-16, -340); ctx.lineTo(16, -340); ctx.lineTo(18, -262); ctx.bezierCurveTo(46, -250, 58, -200, 26, -160); ctx.closePath(); ctx.fill(); ctx.restore();
    ctx.strokeStyle = 'rgba(255,240,210,0.35)'; ctx.lineWidth = 2; ctx.stroke();
    // flame
    if (o.on !== false) { flame(ctx, 0, -168, 18 * fl, 70 * fl, t, 1, 7); glow(ctx, 0, -205, 150 * fl, '#ffb050', 0.65); glow(ctx, 0, -200, 60, '#fff0c0', 0.8); }
    ctx.restore();
}
// ---------------------------------------------------------------- a wooden hat block (the crown form) with or without felt
function mhHatBlock(ctx, x, y, s, o = {}) {
    const lx = o.lx ?? -0.5, wood = o.wood || '#9a6a3a';
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    ctx.fillStyle = 'rgba(0,0,0,0.35)'; ellipse(ctx, 6, 0, 110, 18); ctx.fill();
    ctx.fillStyle = lg(ctx, -90, 0, 90, 0, [[0, shade(wood, 0.5)], [0.5 + lx * 0.3, tint(wood, 0.2)], [1, shade(wood, 0.55)]]);
    ctx.beginPath(); ctx.moveTo(-84, -2); ctx.bezierCurveTo(-92, -120, -70, -168, 0, -170); ctx.bezierCurveTo(70, -168, 92, -120, 84, -2); ctx.closePath(); ctx.fill(); ctx.strokeStyle = '#2a1608'; ctx.lineWidth = 2.5; ctx.stroke();
    ctx.strokeStyle = col(shade(wood, 0.6), 0.4); ctx.lineWidth = 1.5; for (let k = 0; k < 6; k++) { ctx.beginPath(); ctx.moveTo(-70 + k * 26, -10); ctx.quadraticCurveTo(-60 + k * 22, -90, -30 + k * 12, -160); ctx.stroke(); }   // grain
    if (o.felt) { ctx.fillStyle = lg(ctx, -100, 0, 100, 0, [[0, shade(o.felt, 0.5)], [0.5 + lx * 0.3, tint(o.felt, 0.12)], [1, shade(o.felt, 0.55)]]);
        ctx.beginPath(); ctx.moveTo(-92, 4); ctx.bezierCurveTo(-98, -126, -74, -176, 0, -178); ctx.bezierCurveTo(74, -176, 98, -126, 92, 4); ctx.quadraticCurveTo(0, 14, -92, 4); ctx.fill(); ctx.strokeStyle = '#2a1608'; ctx.stroke(); }
    ctx.restore();
}
// ---------------------------------------------------------------- hats (side views, brim centre at (0,0))
function mhHatSide(ctx, kind, s, c, lx = -0.5, o = {}) {
    ctx.save(); ctx.scale(s, s); const ink = '#1a1010';
    const shadeG = (w) => lg(ctx, -w, 0, w, 0, [[0, shade(c, 0.55)], [0.5 + lx * 0.3, tint(c, 0.14)], [1, shade(c, 0.6)]]);
    if (kind === 'top') { mhTopHatShape(ctx, 60, 120, 92, c, lx, o.key || '#ffe0b0'); }
    else if (kind === 'bowler') { ctx.fillStyle = shadeG(70); ctx.beginPath(); ctx.moveTo(-64, -4); ctx.bezierCurveTo(-70, -98, 70, -98, 64, -4); ctx.closePath(); ctx.fill(); ctx.fillStyle = shade(c, 0.35); ctx.fillRect(-64, -22, 128, 14);
        ctx.fillStyle = shadeG(96); ctx.beginPath(); ctx.ellipse(0, 0, 94, 16, 0, 0, TAU); ctx.fill(); ctx.strokeStyle = col(ink, 0.6); ctx.lineWidth = 2; ctx.stroke(); }
    else if (kind === 'derby' || kind === 'felt') { ctx.fillStyle = shadeG(70); ctx.beginPath(); ctx.moveTo(-60, -4); ctx.bezierCurveTo(-66, -80, -40, -96, 0, -92); ctx.bezierCurveTo(40, -96, 66, -80, 60, -4); ctx.closePath(); ctx.fill();
        ctx.strokeStyle = col(shade(c, 0.6), 0.6); ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(-10, -92); ctx.quadraticCurveTo(0, -70, 10, -92); ctx.stroke();   // the pinch
        ctx.fillStyle = o.band || shade(c, 0.4); ctx.fillRect(-60, -24, 120, 16);
        ctx.fillStyle = shadeG(110); ctx.beginPath(); ctx.moveTo(-110, -6); ctx.quadraticCurveTo(0, 26, 110, -6); ctx.quadraticCurveTo(0, 8, -110, -6); ctx.fill(); ctx.strokeStyle = col(ink, 0.5); ctx.lineWidth = 2; ctx.stroke(); }
    else if (kind === 'bonnet') { ctx.fillStyle = shadeG(70); ctx.beginPath(); ctx.moveTo(-70, 10); ctx.quadraticCurveTo(-80, -80, 0, -84); ctx.quadraticCurveTo(80, -80, 70, 10); ctx.quadraticCurveTo(0, -20, -70, 10); ctx.fill(); ctx.fillStyle = o.band || '#c8b080'; ellipse(ctx, -30, -50, 22, 12, -0.4); ctx.fill(); }
    ctx.restore();
}
const MH_HAT_COL = ['#16121a', '#2a2018', '#4a3020', '#6a5a48', '#3a2e2a', '#7a6248', '#2e2a30', '#5a3a26', '#8a7458'];
// a shelf row of hats (seeded kinds and colours), x0..x0+w on the shelf line y
function mhHatShelf(ctx, x0, y, w, s, seed, lx = -0.5, o = {}) {
    const r = rngFrom(seed); let x = x0 + 50 * s;
    ctx.save();
    ctx.fillStyle = lg(ctx, 0, y - 6, 0, y + 30, [[0, '#7a5232'], [1, '#2a180c']]); ctx.fillRect(x0, y, w, 26 * s); ctx.fillStyle = 'rgba(0,0,0,0.35)'; ctx.fillRect(x0, y + 26 * s, w, 14 * s);
    while (x < x0 + w - 60 * s) { const k = ['top', 'bowler', 'felt', 'top', 'felt', 'bowler', 'bonnet'][Math.floor(r() * (o.noBonnet ? 6 : 7))], c = MH_HAT_COL[Math.floor(r() * MH_HAT_COL.length)], sc = s * (0.75 + r() * 0.25);
        ctx.save(); ctx.translate(x, y - 2); ctx.fillStyle = 'rgba(0,0,0,0.3)'; ellipse(ctx, 6, 4, 90 * sc, 10 * sc); ctx.fill(); mhHatSide(ctx, k, sc, c, lx, { band: r() < 0.25 ? '#8a1a22' : undefined }); ctx.restore();
        x += (150 + r() * 60) * s; }
    ctx.restore();
}
// hats hanging on wall pegs (a row), each swinging very slightly
function mhHatPegs(ctx, x0, y, n, gap, s, seed, t, lx = -0.5) {
    const r = rngFrom(seed);
    ctx.save(); ctx.fillStyle = lg(ctx, 0, y - 20, 0, y + 20, [[0, '#6a4426'], [1, '#2a180c']]); ctx.fillRect(x0 - 30, y - 18, n * gap + 20, 30);
    for (let i = 0; i < n; i++) { const x = x0 + i * gap, k = ['top', 'bowler', 'felt', 'felt'][Math.floor(r() * 4)], c = MH_HAT_COL[Math.floor(r() * MH_HAT_COL.length)], a = Math.sin(t * 1.3 + i * 1.7) * 0.02;
        ctx.fillStyle = '#c8a060'; ellipse(ctx, x, y, 7, 7); ctx.fill();
        ctx.save(); ctx.translate(x, y + 10); ctx.rotate(a + (r() - 0.5) * 0.2); ctx.translate(0, k === 'top' ? 118 * s : 80 * s); mhHatSide(ctx, k, s * (0.8 + r() * 0.2), c, lx); ctx.restore(); }
    ctx.restore();
}
// ribbon spools on a rod (red, black, green, gold), loose ends hanging
function mhRibbons(ctx, x, y, s, t, seed = 3) {
    const r = rngFrom(seed), C = ['#a8202a', '#16121a', '#3a5a3a', '#c8a24e', '#6a2a4a', '#2a3a5a'];
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    ctx.strokeStyle = '#5a3a1a'; ctx.lineWidth = 10; ctx.beginPath(); ctx.moveTo(-20, 0); ctx.lineTo(6 * 70 + 20, 0); ctx.stroke();
    for (let i = 0; i < 6; i++) { const c = C[i], cx = i * 70 + 20, sw = Math.sin(t * 1.1 + i) * 6;
        ctx.fillStyle = lg(ctx, 0, -40, 0, 40, [[0, tint(c, 0.25)], [0.5, c], [1, shade(c, 0.5)]]); ctx.fillRect(cx - 24, -36, 48, 72); ctx.fillStyle = '#c8a060'; ctx.fillRect(cx - 28, -40, 6, 80); ctx.fillRect(cx + 22, -40, 6, 80);
        ctx.fillStyle = shade(c, 0.1); ctx.beginPath(); ctx.moveTo(cx - 8, 36); ctx.bezierCurveTo(cx - 6 + sw, 90, cx + 4 + sw * 1.5, 140, cx + sw * 2, 180 + r() * 60); ctx.lineTo(cx + 14 + sw * 2, 176); ctx.bezierCurveTo(cx + 16 + sw * 1.5, 130, cx + 10 + sw, 90, cx + 10, 36); ctx.closePath(); ctx.fill(); }
    ctx.restore();
}
// hatter's shears
function mhShears(ctx, x, y, s, rot, open = 0.15) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s); ctx.lineJoin = 'round';
    for (const sd of [-1, 1]) { ctx.save(); ctx.rotate(sd * open);
        ctx.fillStyle = lg(ctx, 0, -10, 0, 10, [[0, '#e8e8f0'], [0.5, '#9aa0aa'], [1, '#4a4e58']]); ctx.beginPath(); ctx.moveTo(0, -4 * sd); ctx.lineTo(200, sd * 2); ctx.lineTo(196, sd * 10); ctx.lineTo(0, 10 * sd); ctx.closePath(); ctx.fill(); ctx.strokeStyle = '#1a1a20'; ctx.lineWidth = 2; ctx.stroke();
        ctx.strokeStyle = '#1a1416'; ctx.lineWidth = 10; ctx.beginPath(); ctx.ellipse(-60, sd * 22, 34, 20, sd * 0.3, 0, TAU); ctx.stroke(); ctx.strokeStyle = '#3a3036'; ctx.lineWidth = 6; ctx.stroke();
        ctx.strokeStyle = '#1a1416'; ctx.lineWidth = 9; ctx.beginPath(); ctx.moveTo(-28, sd * 14); ctx.lineTo(0, sd * 3); ctx.stroke(); ctx.restore(); }
    ctx.fillStyle = '#c8a050'; ellipse(ctx, 0, 0, 6, 6); ctx.fill(); ctx.restore();
}
// ---------------------------------------------------------------- the rabbit pelt (flat, fur up), o.wet 0..1 the orange carrot
// soaks in along the brush strokes (o.strokes: [[x0,y0,x1,y1,u]] in local units, u 0..1 progress)
function mhPelt(ctx, x, y, s, t, o = {}) {
    const fur = o.fur || '#a08a72', r = rngFrom(o.seed || 5);
    ctx.save(); ctx.translate(x, y); ctx.rotate(o.rot || 0); ctx.scale(s, s);
    const pts = [[-260, -40], [-200, -120], [-60, -150], [80, -140], [220, -110], [280, -20], [250, 80], [120, 130], [-40, 140], [-200, 110], [-280, 50]];
    ctx.fillStyle = 'rgba(0,0,0,0.35)'; ctx.save(); ctx.translate(10, 16); smoothPath(ctx, pts, true, 0.8); ctx.fill(); ctx.restore();
    smoothPath(ctx, pts, true, 0.8); ctx.fillStyle = rg(ctx, -40, -30, 20, 320, [[0, tint(fur, 0.15)], [0.7, fur], [1, shade(fur, 0.45)]]); ctx.fill();
    ctx.save(); smoothPath(ctx, pts, true, 0.8); ctx.clip();
    // the orange carrot soaking in under the strokes
    for (const st of (o.strokes || [])) { const [x0, y0, x1, y1, u] = st; if (u <= 0) continue; const xe = lerp(x0, x1, u), ye = lerp(y0, y1, u);
        ctx.save(); ctx.filter = 'blur(10px)'; ctx.strokeStyle = 'rgba(217,118,42,0.6)'; ctx.lineCap = 'round'; ctx.lineWidth = 90; ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(xe, ye); ctx.stroke();
        ctx.strokeStyle = 'rgba(160,70,20,0.35)'; ctx.lineWidth = 50; ctx.stroke(); ctx.restore(); }
    // fur: short strokes along the lay (toward +x), lighter tips, a darker spine line
    ctx.lineCap = 'round';
    for (let k = 0; k < 1600; k++) { const px = -280 + r() * 560, py = -150 + r() * 290, len = 7 + r() * 11, a = 0.25 + (py / 150) * 0.3 + (r() - 0.5) * 0.5, wv = Math.sin(t * 2 + px * 0.02) * 0.04 * (o.breeze || 0);
        ctx.strokeStyle = r() < 0.4 ? col(tint(fur, 0.35), 0.35) : col(shade(fur, 0.25 + r() * 0.15), 0.28); ctx.lineWidth = 1.4 + r() * 1.6;
        ctx.beginPath(); ctx.moveTo(px, py); ctx.lineTo(px + Math.cos(a + wv) * len, py + Math.sin(a + wv) * len); ctx.stroke(); }
    ctx.strokeStyle = col(shade(fur, 0.5), 0.3); ctx.lineWidth = 14; ctx.beginPath(); ctx.moveTo(-240, -10); ctx.quadraticCurveTo(0, -24, 250, 10); ctx.stroke();
    for (const st of (o.strokes || [])) { const [x0, y0, x1, y1, u] = st; if (u <= 0) continue; const xe = lerp(x0, x1, u), ye = lerp(y0, y1, u);   // wet sheen
        ctx.strokeStyle = 'rgba(255,190,120,0.18)'; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(x0, y0 - 16); ctx.lineTo(xe, ye - 16); ctx.stroke(); }
    ctx.restore();
    smoothPath(ctx, pts, true, 0.8); ctx.strokeStyle = col(shade(fur, 0.7), 0.5); ctx.lineWidth = 2.5; ctx.stroke();
    ctx.restore();
}
// the carroting brush (wooden handle, stiff bristles wet with orange), held at the handle
function mhBrush(ctx, x, y, s, rot, wet = 1) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
    ctx.fillStyle = lg(ctx, 0, -14, 0, 14, [[0, '#c89a62'], [0.5, '#8a5a2a'], [1, '#4a2a10']]); ctx.beginPath(); ctx.roundRect(-40, -12, 260, 24, 12); ctx.fill(); ctx.strokeStyle = '#2a1608'; ctx.lineWidth = 2.2; ctx.stroke();
    ctx.fillStyle = '#8a8a8a'; ctx.fillRect(210, -20, 30, 40); ctx.strokeRect(210, -20, 30, 40);
    for (let k = 0; k < 26; k++) { const yy = -20 + k * 1.6; ctx.strokeStyle = k % 3 ? col(ttHex(mix('#3a2a1a', MH_CARROT, wet)), 0.95) : 'rgba(30,20,10,0.8)'; ctx.lineWidth = 2.2; ctx.beginPath(); ctx.moveTo(238, yy); ctx.lineTo(300 + Math.sin(k) * 4, yy + (k - 13) * 0.6); ctx.stroke(); }
    if (wet > 0.2) { ctx.fillStyle = col(MH_CARROT, 0.8 * wet); ellipse(ctx, 300, 0, 8, 22); ctx.fill(); }
    ctx.restore();
}
// the enamel basin of orange carroting solution (3/4), surface ripples, vapour
function mhBasin(ctx, x, y, s, t, o = {}) {
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    ctx.fillStyle = 'rgba(0,0,0,0.4)'; ellipse(ctx, 10, 20, 330, 60); ctx.fill();
    ctx.fillStyle = lg(ctx, -300, 0, 300, 0, [[0, '#6a6e68'], [0.45, '#e6e8e0'], [1, '#5a5e58']]); ctx.beginPath(); ctx.moveTo(-320, -120); ctx.lineTo(-260, 10); ctx.quadraticCurveTo(0, 50, 260, 10); ctx.lineTo(320, -120); ctx.closePath(); ctx.fill(); ctx.strokeStyle = '#1a1a18'; ctx.lineWidth = 3; ctx.stroke();
    ctx.fillStyle = 'rgba(40,60,90,0.5)'; ellipse(ctx, -200, -40, 26, 14); ctx.fill(); ellipse(ctx, 160, -20, 18, 10); ctx.fill();   // chipped enamel
    ctx.fillStyle = '#d8dad2'; ellipse(ctx, 0, -120, 324, 64); ctx.fill(); ctx.strokeStyle = '#1a1a18'; ctx.stroke(); ctx.strokeStyle = '#2a3a5a'; ctx.lineWidth = 8; ellipse(ctx, 0, -120, 316, 60); ctx.stroke();
    ctx.save(); ctx.beginPath(); ctx.ellipse(0, -112, 296, 52, 0, 0, TAU); ctx.clip();
    ctx.fillStyle = rg(ctx, -40, -120, 10, 300, [[0, '#f0a040'], [0.5, MH_CARROT], [1, '#8a3a10']]); ctx.fillRect(-320, -200, 640, 200);
    ctx.strokeStyle = 'rgba(255,220,160,0.35)'; ctx.lineWidth = 3; for (let k = 0; k < 5; k++) { const ph = (t * 0.6 + k / 5) % 1; ctx.globalAlpha = 1 - ph; ellipse(ctx, (o.dip || 0) * 1, -112, 30 + ph * 260, (30 + ph * 260) * 0.18); ctx.stroke(); } ctx.globalAlpha = 1;
    ctx.fillStyle = 'rgba(255,240,200,0.25)'; ellipse(ctx, -90, -130, 120, 12); ctx.fill();
    ctx.restore();
    if (o.vapour !== false) mhVapour(ctx, 0, -130, t, o.vapour ?? 0.6, 300, 420, o.seed || 2);
    ctx.restore();
}
// the toxic vapour: warm-grey steam with tiny silver-orange particles drifting up (stylised, never literal)
function mhVapour(ctx, x, y, t, a, w, rise, seed = 1, drift = 0) {
    mhSteam(ctx, x, y, t, a * 0.7, seed, w, rise, '255,236,214');
    ctx.save(); ctx.globalCompositeOperation = 'screen';
    for (let k = 0; k < 70; k++) { const r = rngFrom(seed * 97 + k), ph = (t * (0.18 + r() * 0.15) + r()) % 1, px = x + (r() - 0.5) * w + Math.sin(t * 1.3 + k) * 18 + drift * ph, py = y - ph * rise;
        const al = a * Math.sin(ph * Math.PI) * (0.4 + r() * 0.6), rr = 1.6 + r() * 2.6; ctx.fillStyle = r() < 0.5 ? `rgba(255,200,130,${al})` : `rgba(220,228,236,${al})`; ellipse(ctx, px, py, rr, rr); ctx.fill(); }
    ctx.restore();
}
// a steam vat (wooden tub banded in iron, steam pouring off)
function mhVat(ctx, x, y, s, t, seed = 1, lx = -0.5) {
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    ctx.fillStyle = 'rgba(0,0,0,0.4)'; ellipse(ctx, 10, 6, 240, 40); ctx.fill();
    ctx.fillStyle = lg(ctx, -220, 0, 220, 0, [[0, '#2a1a0e'], [0.5 + lx * 0.3, '#8a5a32'], [1, '#2a1a0e']]); ctx.beginPath(); ctx.moveTo(-220, -300); ctx.lineTo(-200, 0); ctx.quadraticCurveTo(0, 30, 200, 0); ctx.lineTo(220, -300); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = 'rgba(20,10,4,0.5)'; ctx.lineWidth = 3; for (let k = -6; k <= 6; k++) { ctx.beginPath(); ctx.moveTo(k * 34, -300); ctx.lineTo(k * 31, 10); ctx.stroke(); }
    ctx.strokeStyle = '#2a2a2e'; ctx.lineWidth = 16; for (const yy of [-250, -120, -20]) { ctx.beginPath(); ctx.moveTo(-218 + (yy + 300) * 0.06, yy); ctx.quadraticCurveTo(0, yy + 26, 218 - (yy + 300) * 0.06, yy); ctx.stroke(); }
    ctx.fillStyle = '#1a0e06'; ellipse(ctx, 0, -300, 220, 40); ctx.fill(); ctx.fillStyle = '#5a4a3a'; ellipse(ctx, 0, -296, 200, 32); ctx.fill();
    mhSteam(ctx, 0, -300, t, 0.6, seed, 300, 600, '250,244,236');
    ctx.restore();
}
// the bottle: "NITRATE OF MERCURY" (amber glass, a paper label, a cork; a skull & crossbones poison mark)
function mhBottle(ctx, x, y, s, t, o = {}) {
    const lx = o.lx ?? -0.5, key = o.key || '#ffe0b0';
    ctx.save(); ctx.translate(x, y); ctx.rotate(o.rot || 0); ctx.scale(s, s);
    ctx.fillStyle = 'rgba(0,0,0,0.45)'; ellipse(ctx, 14, 0, 150, 26); ctx.fill();
    const body = () => { ctx.beginPath(); ctx.moveTo(-120, 0); ctx.lineTo(-124, -300); ctx.quadraticCurveTo(-124, -360, -46, -390); ctx.lineTo(-40, -470); ctx.lineTo(40, -470); ctx.lineTo(46, -390); ctx.quadraticCurveTo(124, -360, 124, -300); ctx.lineTo(120, 0); ctx.quadraticCurveTo(0, 14, -120, 0); ctx.closePath(); };
    body(); ctx.fillStyle = lg(ctx, -124, 0, 124, 0, [[0, '#2a1004'], [0.3 + lx * 0.2, '#8a4a12'], [0.55, '#5a2a08'], [1, '#1a0802']]); ctx.fill(); ctx.strokeStyle = '#120804'; ctx.lineWidth = 3; ctx.stroke();
    // the liquid line inside, a glint of quicksilver beads at the bottom
    ctx.save(); body(); ctx.clip(); ctx.fillStyle = 'rgba(255,150,60,0.18)'; ctx.fillRect(-130, -200, 260, 220);
    for (let k = 0; k < 7; k++) { const r = rngFrom(k + 9); ctx.fillStyle = lg(ctx, 0, -14, 0, 8, [[0, '#ffffff'], [0.5, '#a8b0bc'], [1, '#3a404a']]); ellipse(ctx, -80 + r() * 160, -10 - r() * 6, 6 + r() * 10, 4 + r() * 5); ctx.fill(); }
    ctx.fillStyle = col(key, 0.5); ctx.beginPath(); ctx.roundRect(-96, -360, 18, 330, 9); ctx.fill(); ctx.fillStyle = col(key, 0.25); ctx.fillRect(86, -320, 8, 260);
    ctx.restore();
    // cork
    ctx.fillStyle = lg(ctx, -46, 0, 46, 0, [[0, '#6a4a2a'], [0.5, '#c8a070'], [1, '#5a3a1a']]); ctx.beginPath(); ctx.roundRect(-44, -520, 88, 60, 10); ctx.fill(); ctx.strokeStyle = '#2a1608'; ctx.stroke();
    // the label
    ctx.save(); ctx.translate(0, -190); const lw = 200, lh = 200;
    ctx.fillStyle = lg(ctx, -lw / 2, 0, lw / 2, 0, [[0, '#b8a684'], [0.5 + lx * 0.2, '#f0e4c8'], [1, '#a8966e']]); ctx.beginPath(); ctx.roundRect(-lw / 2, -lh / 2, lw, lh, 8); ctx.fill(); ctx.strokeStyle = '#4a3a22'; ctx.lineWidth = 2; ctx.stroke();
    ctx.strokeStyle = '#7a1a16'; ctx.lineWidth = 3; ctx.strokeRect(-lw / 2 + 10, -lh / 2 + 10, lw - 20, lh - 20);
    ctx.fillStyle = '#2a1a10'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.font = '700 22px Cinzel'; ctx.fillText('NITRATE', 0, -54); ctx.font = '600 16px Cinzel'; ctx.fillText('— OF —', 0, -30); ctx.font = '700 26px Cinzel'; ctx.fillText('MERCURY', 0, -4);
    ctx.fillStyle = '#7a1a16'; ctx.font = '800 18px Inter'; ctx.fillText('POISON', 0, 66);
    // a small skull and crossbones
    ctx.save(); ctx.translate(0, 34); ctx.strokeStyle = '#2a1a10'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(-18, -8); ctx.lineTo(18, 10); ctx.moveTo(18, -8); ctx.lineTo(-18, 10); ctx.stroke(); ctx.fillStyle = '#2a1a10'; ellipse(ctx, 0, -2, 9, 8); ctx.fill(); ctx.fillStyle = '#f0e4c8'; ellipse(ctx, -3, -3, 2.4, 2.4); ctx.fill(); ellipse(ctx, 3, -3, 2.4, 2.4); ctx.fill(); ctx.restore();
    ctx.restore();
    ctx.restore();
}
// the brass pocket watch (open), hands at a time in seconds
function mhPocketWatch(ctx, x, y, s, secs, o = {}) {
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    ctx.fillStyle = lg(ctx, -80, -80, 80, 80, [[0, '#f0d080'], [0.5, '#b08030'], [1, '#5a3a10']]); ellipse(ctx, 0, 0, 84, 84); ctx.fill(); ctx.strokeStyle = '#3a2408'; ctx.lineWidth = 3; ctx.stroke();
    ctx.fillStyle = lg(ctx, -12, -110, 12, -80, [[0, '#f0d080'], [1, '#7a5418']]); ctx.beginPath(); ctx.roundRect(-12, -108, 24, 28, 5); ctx.fill(); ctx.strokeStyle = '#c8a050'; ctx.lineWidth = 6; ellipse(ctx, 0, -122, 16, 14); ctx.stroke();
    ctx.fillStyle = '#f4ecdc'; ellipse(ctx, 0, 0, 70, 70); ctx.fill(); ctx.strokeStyle = '#2a2018'; ctx.lineWidth = 2; for (let k = 0; k < 12; k++) { const a = k / 12 * TAU; ctx.beginPath(); ctx.moveTo(Math.cos(a) * 58, Math.sin(a) * 58); ctx.lineTo(Math.cos(a) * 66, Math.sin(a) * 66); ctx.stroke(); }
    const hm = (o.h ?? 2) + secs / 3600, mm = (o.m ?? 10) + secs / 60, ss = Math.floor(secs);
    for (const [a, L, w] of [[hm / 12 * TAU, 36, 5], [mm / 60 * TAU, 52, 3.5], [ss / 60 * TAU, 58, 1.5]]) { ctx.strokeStyle = w < 2 ? '#8a1a16' : '#1a1410'; ctx.lineWidth = w; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(Math.sin(a) * L, -Math.cos(a) * L); ctx.stroke(); }
    ctx.fillStyle = '#1a1410'; ellipse(ctx, 0, 0, 4, 4); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.18)'; ctx.beginPath(); ctx.ellipse(-20, -24, 40, 22, -0.6, 0, TAU); ctx.fill();
    ctx.restore();
}
