// ============================================================================
// KURU · the investigation: a 1950s field desk, a map of New Guinea with the Fore region marked,
// photographs and notebook pages, a calendar for the decades-long incubation.
// ============================================================================
'use strict';
// New Guinea outline (lon, lat), stylised. PNG = east of 141°E.
const NG_PNG = [[141.0, -2.6], [141.9, -2.95], [142.9, -3.3], [143.6, -3.55], [144.6, -3.9], [145.4, -4.6], [145.8, -5.2], [146.6, -5.8], [147.5, -6.1], [147.85, -6.6], [147.4, -7.0], [147.0, -6.9], [147.6, -7.7], [148.2, -8.3], [148.6, -9.0], [149.3, -9.1], [149.9, -9.7], [150.7, -10.4], [150.2, -10.65], [149.6, -10.3], [148.7, -10.2], [147.7, -10.1], [147.15, -9.45], [146.5, -8.9], [146.0, -8.2], [145.4, -7.9], [144.6, -7.6], [144.2, -7.7], [143.6, -8.2], [143.4, -8.8], [142.6, -9.3], [141.0, -9.1]];
const NG_WEST = [[141.0, -9.1], [140.4, -8.5], [139.0, -8.1], [138.4, -7.5], [138.9, -6.8], [138.1, -5.5], [136.9, -4.9], [135.5, -4.4], [133.7, -3.7], [132.4, -3.0], [132.9, -2.3], [131.3, -1.4], [131.0, -0.9], [132.4, -0.4], [134.1, -0.9], [134.2, -2.2], [135.0, -3.3], [135.9, -2.8], [136.6, -2.2], [137.9, -1.6], [138.8, -2.0], [140.0, -2.4], [141.0, -2.6]];
const NG_ISLANDS = [
    [[148.3, -5.6], [149.2, -5.4], [150.2, -5.3], [151.0, -4.9], [151.6, -4.2], [152.3, -4.3], [152.0, -5.0], [151.4, -5.6], [150.6, -6.0], [149.6, -6.2], [148.6, -6.0]],   // New Britain
    [[150.6, -2.6], [151.3, -2.9], [152.2, -3.6], [152.9, -4.3], [153.1, -4.8], [152.6, -4.6], [151.7, -3.9], [150.9, -3.0]],   // New Ireland
    [[154.6, -5.2], [155.3, -5.6], [155.9, -6.3], [155.8, -6.9], [155.2, -6.6], [154.8, -6.0]],   // Bougainville
];
const FORE = [145.55, -6.55];   // Okapa, Eastern Highlands
// kuru villages for the map markers (stylised scatter around the Fore region)
const KURU_MARKS = (() => { const r = rngFrom(88), L = []; for (let i = 0; i < 26; i++) { const a = r() * TAU, rr = Math.sqrt(r()) * 0.45; L.push([FORE[0] + Math.cos(a) * rr * 1.1, FORE[1] + Math.sin(a) * rr * 0.7, r()]); } return L; })();
function lonlat(lon, lat, M) { return [M.x + (lon - M.lon0) * M.k, M.y - (lat - M.lat0) * M.k]; }
// M: { x, y, k (px per degree), lon0, lat0 }. o: { paper, ink, marks (0..1 alpha per mark or fn), foreGlow, t }
function ngMap(ctx, M, o = {}) {
    const P = pts => { ctx.beginPath(); pts.forEach(([lo, la], i) => { const [x, y] = lonlat(lo, la, M); i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); }); ctx.closePath(); };
    const ink = o.ink || '#3a2a1a';
    ctx.save(); ctx.lineJoin = 'round';
    // sea hatching around coasts
    ctx.strokeStyle = col(ink, 0.25); ctx.lineWidth = 2;
    [NG_PNG, NG_WEST, ...NG_ISLANDS].forEach(pp => { for (let k = 1; k <= 3; k++) { ctx.save(); ctx.translate(0, 0); P(pp); ctx.lineWidth = 1.5; ctx.setLineDash([4, 6 + k * 2]); ctx.strokeStyle = col(ink, 0.18 / k); ctx.lineWidth = 2 + k * 9; ctx.stroke(); ctx.restore(); } });
    ctx.setLineDash([]);
    P(NG_WEST); ctx.fillStyle = o.westFill || 'rgba(120,96,64,0.25)'; ctx.fill(); ctx.strokeStyle = col(ink, 0.7); ctx.lineWidth = 3; ctx.stroke();
    P(NG_PNG); ctx.fillStyle = o.pngFill || 'rgba(150,110,60,0.45)'; ctx.fill(); ctx.strokeStyle = ink; ctx.lineWidth = 4; ctx.stroke();
    NG_ISLANDS.forEach(pp => { P(pp); ctx.fillStyle = o.pngFill || 'rgba(150,110,60,0.45)'; ctx.fill(); ctx.strokeStyle = ink; ctx.lineWidth = 3; ctx.stroke(); });
    // highlands relief (little peaks along the central range)
    ctx.strokeStyle = col(ink, 0.55); ctx.lineWidth = 2.5;
    for (let i = 0; i < 18; i++) { const lo = 138.5 + i * 0.5, la = -4.3 - Math.sin(i * 0.5) * 0.6 - (i > 12 ? (i - 12) * 0.35 : 0), [x, y] = lonlat(lo, la, M); ctx.beginPath(); ctx.moveTo(x - 10, y + 6); ctx.lineTo(x, y - 8); ctx.lineTo(x + 10, y + 6); ctx.stroke(); }
    // border at 141°E (dashed)
    ctx.setLineDash([10, 8]); ctx.strokeStyle = col(ink, 0.6); ctx.lineWidth = 2.5; ctx.beginPath(); const b0 = lonlat(141, -2.6, M), b1 = lonlat(141, -9.1, M); ctx.moveTo(b0[0], b0[1]); ctx.lineTo(b1[0], b1[1]); ctx.stroke(); ctx.setLineDash([]);
    if (o.labels !== false) {
        ctx.fillStyle = col(ink, 0.85); ctx.textAlign = 'center'; ctx.font = `600 ${Math.round(M.k * 0.42)}px "Cormorant Garamond"`;
        const [px, py] = lonlat(144.6, -8.6, M); ctx.fillText('PAPUA NEW GUINEA', px, py);
        ctx.font = `italic 600 ${Math.round(M.k * 0.3)}px "Cormorant Garamond"`; const [cx, cy] = lonlat(146.2, -11.2, M); ctx.fillText('Coral Sea', cx, cy);
    }
    // Fore region + kuru markers
    const [fx, fy] = lonlat(FORE[0], FORE[1], M);
    if (o.foreGlow) { glow(ctx, fx, fy, M.k * 1.6, '#ff3a1a', 0.5 * o.foreGlow, 'source-over'); ctx.strokeStyle = `rgba(160,20,10,${o.foreGlow})`; ctx.lineWidth = 5; ellipse(ctx, fx, fy, M.k * 0.75 * easeOut(o.foreGlow, 2), M.k * 0.5 * easeOut(o.foreGlow, 2), -0.2); ctx.stroke(); }
    if (o.marks) KURU_MARKS.forEach(([lo, la, r], i) => {
        const a = typeof o.marks === 'function' ? o.marks(i, r) : o.marks; if (a <= 0.01) return;
        const [x, y] = lonlat(lo, la, M), rr = M.k * 0.075 * (0.8 + r * 0.5) * (1 + 0.6 * (1 - a));
        glow(ctx, x, y, rr * 4, '#ff2a10', 0.45 * a, 'source-over');
        ctx.fillStyle = `rgba(190,20,12,${a})`; ellipse(ctx, x, y, rr, rr); ctx.fill(); ctx.strokeStyle = `rgba(40,0,0,${a})`; ctx.lineWidth = 2; ctx.stroke();
    });
    ctx.restore();
    return [fx, fy];
}
// aged paper sheet
function paper(ctx, x, y, w, h, rot, o = {}) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot);
    ctx.fillStyle = 'rgba(0,0,0,0.45)'; ctx.fillRect(-w / 2 + 10, -h / 2 + 14, w, h);
    const g = ctx.createRadialGradient(0, 0, 10, 0, 0, Math.max(w, h) * 0.7); g.addColorStop(0, o.c || '#e8dcbc'); g.addColorStop(1, o.c2 || '#b8a072');
    ctx.fillStyle = g; ctx.fillRect(-w / 2, -h / 2, w, h);
    const r = rngFrom(o.seed || 5); ctx.fillStyle = 'rgba(120,80,40,0.08)'; for (let i = 0; i < 12; i++) { ellipse(ctx, (r() - 0.5) * w, (r() - 0.5) * h, 20 + r() * 60, 10 + r() * 40); ctx.fill(); }
    if (o.draw) { ctx.save(); ctx.beginPath(); ctx.rect(-w / 2, -h / 2, w, h); ctx.clip(); o.draw(ctx, w, h); ctx.restore(); }
    ctx.strokeStyle = 'rgba(80,60,30,0.5)'; ctx.lineWidth = 2; ctx.strokeRect(-w / 2, -h / 2, w, h);
    ctx.restore();
}
// handwritten notebook lines (fake script) + a heading in a written hand
function scribbles(ctx, x, y, w, lines, seed, c = 'rgba(30,30,60,0.75)', lh = 34) {
    const r = rngFrom(seed); ctx.strokeStyle = c; ctx.lineWidth = 2.2; ctx.lineCap = 'round';
    for (let l = 0; l < lines; l++) { let px = x + (l === 0 ? 0 : r() * 20); const yy = y + l * lh, end = x + w * (0.6 + r() * 0.4);
        ctx.beginPath(); ctx.moveTo(px, yy);
        while (px < end) { const wl = 20 + r() * 50; for (let k = 0; k < wl; k += 5) { ctx.lineTo(px + k, yy + Math.sin(k * 0.9 + r() * 3) * 5 - (r() < 0.1 ? 8 : 0)); } px += wl + 12; ctx.moveTo(px, yy); }
        ctx.stroke(); }
}
// photograph print with a white border; draw(ctx, w, h) paints the image; sepia/BW tone via overlay
function photo(ctx, x, y, w, h, rot, draw, o = {}) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot);
    ctx.fillStyle = 'rgba(0,0,0,0.5)'; ctx.fillRect(-w / 2 + 12, -h / 2 + 16, w, h);
    ctx.fillStyle = '#efe6d2'; ctx.fillRect(-w / 2, -h / 2, w, h);
    const m = o.margin ?? 22, iw = w - m * 2, ih = h - m * 2 - (o.caption ? 40 : 0);
    ctx.save(); ctx.translate(-w / 2 + m, -h / 2 + m); ctx.beginPath(); ctx.rect(0, 0, iw, ih); ctx.clip();
    draw(ctx, iw, ih);
    ctx.globalCompositeOperation = 'color'; ctx.fillStyle = o.tone || '#8a6a44'; ctx.globalAlpha = o.toneA ?? 0.85; ctx.fillRect(0, 0, iw, ih);
    ctx.globalCompositeOperation = 'multiply'; ctx.globalAlpha = 0.3; ctx.fillStyle = '#c0a070'; ctx.fillRect(0, 0, iw, ih);
    ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = 1;
    const vg = ctx.createRadialGradient(iw / 2, ih / 2, Math.min(iw, ih) * 0.3, iw / 2, ih / 2, Math.max(iw, ih) * 0.7); vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(20,10,0,0.55)'); ctx.fillStyle = vg; ctx.fillRect(0, 0, iw, ih);
    ctx.restore();
    if (o.caption) { ctx.fillStyle = 'rgba(40,30,60,0.85)'; ctx.font = 'italic 600 30px "Cormorant Garamond"'; ctx.textAlign = 'center'; ctx.fillText(o.caption, 0, h / 2 - 22); }
    if (o.pin) { ctx.fillStyle = '#a01a14'; ellipse(ctx, 0, -h / 2 + 12, 11, 11); ctx.fill(); ctx.fillStyle = 'rgba(255,255,255,0.5)'; ellipse(ctx, -3, -h / 2 + 9, 3, 3); ctx.fill(); }
    ctx.restore();
}
// the desk: dark wood, lamp pool
function desk(ctx, t, o = {}) {
    ctx.fillStyle = '#1a0f08'; ctx.fillRect(-500, -500, 2200, 3000);
    const r = rngFrom(3);
    for (let i = 0; i < 40; i++) { ctx.strokeStyle = `rgba(${90 + r() * 40},${50 + r() * 20},${20 + r() * 10},${0.2 + r() * 0.2})`; ctx.lineWidth = 2 + r() * 6; ctx.beginPath(); const y = -200 + i * 60 + r() * 30; ctx.moveTo(-500, y); ctx.bezierCurveTo(200, y + (r() - 0.5) * 60, 700, y + (r() - 0.5) * 60, 1700, y + (r() - 0.5) * 40); ctx.stroke(); }
    glow(ctx, o.lampX ?? 760, o.lampY ?? 500, 1300, '#ffc070', 0.42 * flick(t, 2), 'lighter');
}
// a calendar page (tear-off) showing a year
function calPage(ctx, x, y, s, rot, year, o = {}) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
    ctx.fillStyle = 'rgba(0,0,0,0.45)'; ctx.fillRect(-150 + 10, -190 + 14, 300, 380);
    ctx.fillStyle = '#efe7d6'; ctx.fillRect(-150, -190, 300, 380);
    ctx.fillStyle = '#8a1a14'; ctx.fillRect(-150, -190, 300, 80);
    ctx.fillStyle = '#2a1a10'; for (let i = 0; i < 7; i++) { ellipse(ctx, -120 + i * 40, -190, 6, 6); ctx.fill(); }
    ctx.fillStyle = '#f6eee0'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.font = '800 48px Inter'; ctx.fillText(o.month || 'JAN', 0, -150);
    ctx.fillStyle = '#1a1410'; ctx.font = '800 118px Inter'; ctx.fillText(String(year), 0, 10);
    ctx.fillStyle = 'rgba(30,20,10,0.5)'; for (let j = 0; j < 4; j++) for (let i = 0; i < 7; i++) { ctx.fillRect(-126 + i * 38, 90 + j * 22, 22, 10); }
    ctx.restore();
}
