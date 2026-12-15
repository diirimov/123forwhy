// ============================================================================
// COTARD SYNDROME · sets. Bedroom (wallpaper, window with sheer curtains, vanity with bottles, plant, tea),
// kitchen table (overhead), street, shop window, clinic. Every piece is drawn in screen/world pixels; shots place
// them under their cameras. Warm reality is the default; the drain is a grade applied by the shot (csDrain).
// ============================================================================
'use strict';
const CS_ROOM = { wall: '#e9cfae', wallD: '#b88e6c', wallL: '#f8e6cc', trim: '#f4e8d8', floor: '#8a5a3a', sky0: '#fff1d6', sky1: '#ffd8a0', sky2: '#a9c8e0' };
// warm wallpaper: a soft vertical stripe and a small floral repeat
function csWallpaper(ctx, x, y, w, h, o = {}) {
    const c0 = o.wall || CS_ROOM.wall;
    ctx.save(); ctx.beginPath(); ctx.rect(x, y, w, h); ctx.clip();
    ctx.fillStyle = c0; ctx.fillRect(x, y, w, h);
    ctx.fillStyle = csA(csMix(c0, '#ffffff', 0.25), 0.35); for (let xx = x - (x % 120); xx < x + w; xx += 120) ctx.fillRect(xx, y, 40, h);
    const r = rngFrom(o.seed || 4);
    for (let yy = y - (y % 150); yy < y + h; yy += 150) for (let xx = x - (x % 120) + ((yy / 150) % 2) * 60; xx < x + w; xx += 120) {
        ctx.save(); ctx.translate(xx + 60, yy + 40); ctx.fillStyle = csA(csMix(c0, '#a06a48', 0.45), 0.28);
        for (let k = 0; k < 5; k++) { ctx.rotate(TAU / 5); ellipse(ctx, 0, -9, 5, 9); ctx.fill(); }
        ctx.fillStyle = csA(csMix(c0, '#6a7a48', 0.5), 0.25); ellipse(ctx, 14, 14, 7, 3, 0.6); ctx.fill(); ellipse(ctx, -14, 14, 7, 3, -0.6); ctx.fill(); ctx.restore(); }
    ctx.restore();
}
// a tall window: sky, soft trees, glazing bars, sheer curtains (wind 0..1); o.glow adds the sun bloom
function csWindow(ctx, x, y, w, h, t, o = {}) {
    ctx.save();
    // the opening
    ctx.fillStyle = lgr(ctx, 0, y, 0, y + h, [[0, o.sky2 || CS_ROOM.sky2], [0.55, o.sky0 || CS_ROOM.sky0], [1, o.sky1 || CS_ROOM.sky1]]); ctx.fillRect(x, y, w, h);
    // soft trees and a far roofline outside
    ctx.save(); ctx.beginPath(); ctx.rect(x, y, w, h); ctx.clip(); ctx.filter = 'blur(6px)';
    const r = rngFrom(31); for (let i = 0; i < 9; i++) { const tx = x + r() * w, ty = y + h * (0.45 + r() * 0.3), tr = 60 + r() * 90; ctx.fillStyle = csA(o.tree || '#8aa070', 0.35 + r() * 0.2); ellipse(ctx, tx + Math.sin(t * 0.7 + i) * 4, ty, tr, tr * 0.9); ctx.fill(); }
    ctx.fillStyle = csA('#c8a888', 0.4); ctx.fillRect(x, y + h * 0.78, w, h * 0.22); ctx.filter = 'none';
    ctx.fillStyle = rgr(ctx, x + w * (o.sunX ?? 0.7), y + h * (o.sunY ?? 0.35), 10, w * 0.9, [[0, 'rgba(255,250,230,0.95)'], [0.25, 'rgba(255,236,190,0.6)'], [1, 'rgba(255,220,160,0)']]); ctx.fillRect(x, y, w, h);
    ctx.restore();
    // frame and glazing bars
    const fc = o.frame || '#f6ede0', bw = Math.max(10, w * 0.035);
    ctx.fillStyle = fc; ctx.fillRect(x - bw * 1.6, y - bw * 1.6, w + bw * 3.2, bw * 1.6); ctx.fillRect(x - bw * 1.6, y + h, w + bw * 3.2, bw * 2.4); ctx.fillRect(x - bw * 1.6, y, bw * 1.6, h); ctx.fillRect(x + w, y, bw * 1.6, h);
    ctx.fillRect(x + w / 2 - bw / 2, y, bw, h); for (const f of [0.33, 0.66]) ctx.fillRect(x, y + h * f - bw / 2, w, bw);
    ctx.fillStyle = 'rgba(120,80,50,0.25)'; ctx.fillRect(x - bw * 1.6, y + h + bw * 2.4, w + bw * 3.2, 10);
    // sheer curtains on both sides, swaying
    const wind = o.wind ?? 0.4;
    for (const sd of [-1, 1]) {
        const cx0 = sd < 0 ? x - bw * 2 : x + w + bw * 2, cw = w * 0.42, n = 7;
        for (let i = 0; i < n; i++) { const u = i / (n - 1), fx = cx0 - sd * cw * u * (o.open ?? 0.55), sw = Math.sin(t * 1.4 + i * 0.8) * 14 * wind + Math.sin(t * 0.6 + i) * 8 * wind;
            ctx.fillStyle = `rgba(255,250,240,${0.16 + 0.05 * (i % 2)})`; ctx.beginPath(); ctx.moveTo(fx - 26, y - bw * 2); ctx.lineTo(fx + 26, y - bw * 2);
            ctx.bezierCurveTo(fx + 30 + sw * 0.3, y + h * 0.4, fx + 34 + sw, y + h * 0.75, fx + 30 + sw * 1.6, y + h + bw * 3); ctx.lineTo(fx - 30 + sw * 1.6, y + h + bw * 3); ctx.bezierCurveTo(fx - 34 + sw, y + h * 0.75, fx - 30 + sw * 0.3, y + h * 0.4, fx - 26, y - bw * 2); ctx.fill();
            ctx.strokeStyle = 'rgba(255,255,255,0.2)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(fx, y); ctx.bezierCurveTo(fx + sw * 0.3, y + h * 0.4, fx + sw, y + h * 0.75, fx + sw * 1.6, y + h + bw * 3); ctx.stroke(); }
    }
    // the rod
    ctx.fillStyle = '#b08850'; ctx.fillRect(x - w * 0.55, y - bw * 2.6, w * 2.1, 9);
    ctx.restore();
}
// a perfume bottle / small objects on the vanity
function csBottle(ctx, x, y, s, c, kind = 0) {
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.lineJoin = 'round';
    const body = () => { ctx.beginPath(); if (kind === 0) { ctx.roundRect(-34, -90, 68, 90, 14); } else if (kind === 1) { ctx.ellipse(0, -48, 40, 48, 0, 0, TAU); } else { ctx.moveTo(-24, 0); ctx.lineTo(-30, -70); ctx.lineTo(30, -70); ctx.lineTo(24, 0); ctx.closePath(); } };
    body(); ctx.fillStyle = csA(c, 0.55); ctx.fill(); ctx.strokeStyle = csA(CS_INK, 0.7); ctx.lineWidth = 3; ctx.stroke();
    ctx.save(); body(); ctx.clip(); ctx.fillStyle = csA(csMix(c, '#000000', 0.3), 0.6); ctx.fillRect(-50, -40, 100, 60); ctx.fillStyle = 'rgba(255,255,255,0.55)'; ctx.fillRect(-22, -86, 8, 70); ctx.restore();
    const nh = kind === 1 ? -96 : kind === 2 ? -70 : -90;
    ctx.fillStyle = '#d8b060'; ctx.fillRect(-10, nh - 16, 20, 16); ctx.strokeStyle = csA(CS_INK, 0.7); ctx.lineWidth = 2; ctx.strokeRect(-10, nh - 16, 20, 16);
    ctx.fillStyle = csA(c, 0.8); ctx.beginPath(); ctx.ellipse(0, nh - 30, 16, 16, 0, 0, TAU); ctx.fill(); ctx.stroke(); ctx.fillStyle = 'rgba(255,255,255,0.6)'; ellipse(ctx, -5, nh - 35, 4, 6); ctx.fill();
    ctx.restore();
}
// the vanity table top (a band across the frame) with bottles, a brush, a small vase of flowers
function csVanity(ctx, y, t, o = {}) {
    const top = o.top || '#f3e6d4', g = o.cold || 0;
    ctx.save();
    ctx.fillStyle = lgr(ctx, 0, y, 0, y + 60, [[0, csMix(top, '#ffffff', 0.3)], [1, csMix(top, '#8a6a50', 0.25)]]); ctx.fillRect(-200, y, W + 400, 60);
    ctx.fillStyle = lgr(ctx, 0, y + 60, 0, H + 200, [[0, csMix(top, '#6a4a34', 0.35)], [1, '#3a2418']]); ctx.fillRect(-200, y + 60, W + 400, H);
    ctx.strokeStyle = csA(CS_INK, 0.6); ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(-200, y + 60); ctx.lineTo(W + 200, y + 60); ctx.stroke();
    // drawer line and knobs
    ctx.strokeStyle = 'rgba(40,24,14,0.4)'; ctx.lineWidth = 3; ctx.strokeRect(80, y + 110, W - 160, 200);
    for (const x of [W * 0.35, W * 0.65]) { ctx.fillStyle = '#d8b060'; ellipse(ctx, x, y + 210, 14, 14); ctx.fill(); ctx.strokeStyle = csA(CS_INK, 0.6); ctx.stroke(); }
    ctx.restore();
}
function csFlowers(ctx, x, y, s, t, o = {}) {
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    const stem = '#5a7a40';
    for (let i = 0; i < 5; i++) { const a = -0.5 + i * 0.25, sw = Math.sin(t * 1.2 + i) * 0.03, L = 150 + (i % 2) * 40, ex = Math.sin(a + sw) * L, ey = -Math.cos(a + sw) * L;
        ctx.strokeStyle = stem; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(0, -60); ctx.quadraticCurveTo(ex * 0.3, ey * 0.6 - 30, ex, ey - 60); ctx.stroke();
        ctx.save(); ctx.translate(ex, ey - 60); const pc = o.cols ? o.cols[i % o.cols.length] : ['#f4a0a0', '#f8d0a0', '#fff0e0'][i % 3];
        for (let k = 0; k < 6; k++) { ctx.rotate(TAU / 6); ctx.fillStyle = pc; ellipse(ctx, 0, -14, 9, 15); ctx.fill(); ctx.strokeStyle = csA(CS_INK, 0.4); ctx.lineWidth = 1.5; ctx.stroke(); }
        ctx.fillStyle = '#e8b040'; ellipse(ctx, 0, 0, 8, 8); ctx.fill(); ctx.restore(); }
    // the vase
    ctx.beginPath(); ctx.moveTo(-34, 0); ctx.bezierCurveTo(-50, -30, -30, -50, -18, -64); ctx.lineTo(18, -64); ctx.bezierCurveTo(30, -50, 50, -30, 34, 0); ctx.closePath();
    ctx.fillStyle = lgr(ctx, -40, 0, 40, 0, [[0, '#7a9ab0'], [0.5, '#c4dcea'], [1, '#5a7a90']]); ctx.fill(); ctx.strokeStyle = csA(CS_INK, 0.7); ctx.lineWidth = 3; ctx.stroke();
    ctx.restore();
}
// a hairbrush lying on the table (top view-ish)
function csBrush(ctx, x, y, s, rot) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
    ctx.fillStyle = '#8a5a34'; ctx.beginPath(); ctx.roundRect(-150, -12, 140, 24, 12); ctx.fill(); ctx.strokeStyle = csA(CS_INK, 0.7); ctx.lineWidth = 3; ctx.stroke();
    ctx.beginPath(); ctx.ellipse(40, 0, 60, 40, 0, 0, TAU); ctx.fillStyle = '#9a6a40'; ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#2a1a10'; for (let i = 0; i < 30; i++) { const a = i * 2.4, r = Math.sqrt(i / 30) * 32; ellipse(ctx, 40 + Math.cos(a) * r * 1.4, Math.sin(a) * r, 3, 3); ctx.fill(); }
    ctx.fillStyle = 'rgba(255,240,210,0.4)'; ellipse(ctx, 20, -18, 30, 8, -0.2); ctx.fill();
    ctx.restore();
}
// a teacup on its saucer (3/4 view)
function csTeacup(ctx, x, y, s, t, o = {}) {
    ctx.save(); ctx.translate(x, y); ctx.scale(s * (o.flip ? -1 : 1), s); const c = o.col || '#f6efe4', g = o.cold || 0;
    ctx.fillStyle = 'rgba(40,20,10,0.25)'; ellipse(ctx, 6, 8, 120, 26); ctx.fill();
    ctx.beginPath(); ctx.ellipse(0, 0, 110, 24, 0, 0, TAU); ctx.fillStyle = csGhostCol(c, g); ctx.fill(); ctx.strokeStyle = csA(CS_INK, 0.7); ctx.lineWidth = 3; ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-70, -80); ctx.bezierCurveTo(-70, -10, -40, 6, 0, 6); ctx.bezierCurveTo(40, 6, 70, -10, 70, -80); ctx.closePath(); ctx.fillStyle = lgr(ctx, -70, 0, 70, 0, [[0, csGhostCol('#d8ccbc', g)], [0.6, csGhostCol(c, g)], [1, csGhostCol('#c8bcac', g)]]); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.ellipse(66, -48, 26, 20, 0, -1.4, 1.4); ctx.lineWidth = 10; ctx.strokeStyle = csA(CS_INK, 0.7); ctx.stroke(); ctx.lineWidth = 6; ctx.strokeStyle = csGhostCol(c, g); ctx.stroke();
    ctx.beginPath(); ctx.ellipse(0, -80, 70, 16, 0, 0, TAU); ctx.fillStyle = csGhostCol('#f6efe4', g); ctx.fill(); ctx.strokeStyle = csA(CS_INK, 0.7); ctx.lineWidth = 3; ctx.stroke();
    ctx.beginPath(); ctx.ellipse(0, -78, 60, 12, 0, 0, TAU); ctx.fillStyle = csGhostCol('#9a5a2a', g); ctx.fill();
    ctx.fillStyle = 'rgba(255,240,210,0.5)'; ellipse(ctx, -20, -80, 22, 4); ctx.fill();
    ctx.strokeStyle = csGhostCol('#c89a50', g); ctx.lineWidth = 3; ctx.beginPath(); ctx.ellipse(0, -64, 70, 14, 0, 0.2, Math.PI - 0.2); ctx.stroke();
    ctx.restore();
    csSteam(ctx, x, y - 84 * s, 60 * s, t, o.steam ?? 1, { n: 3, h: 220 * s, lw: 10 * s, a: 0.3, bend: (o.bend || 0) * s });
}
// a potted plant (big leaves), for foregrounds
function csPlant(ctx, x, y, s, t, o = {}) {
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s); const r = rngFrom(o.seed || 17), g = o.cold || 0;
    const lc = csGhostCol(o.leaf || '#4e7a3e', g), ld = csGhostCol('#2e4a24', g), lh = csGhostCol('#8ab86a', g);
    for (let i = 0; i < (o.n || 9); i++) { const a = -1.2 + r() * 2.4, L = 160 + r() * 140, sw = Math.sin(t * 1.1 + i) * 0.04 * (o.wind ?? 1) - (o.droop || 0) * Math.sign(a) * 0.4, aa = a + sw;
        const ex = Math.sin(aa) * L, ey = -Math.cos(aa) * L + (o.droop || 0) * 80;
        ctx.strokeStyle = ld; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(ex * 0.2, ey * 0.6, ex * 0.7, ey * 0.75); ctx.stroke();
        ctx.save(); ctx.translate(ex * 0.7, ey * 0.75); ctx.rotate(aa + (r() - 0.5) * 0.4); const lw = 50 + r() * 30, ll = 110 + r() * 60;
        ctx.beginPath(); ctx.moveTo(0, 0); ctx.bezierCurveTo(-lw, -ll * 0.3, -lw * 0.7, -ll * 0.9, 0, -ll); ctx.bezierCurveTo(lw * 0.7, -ll * 0.9, lw, -ll * 0.3, 0, 0); ctx.closePath();
        ctx.fillStyle = lgr(ctx, -lw, 0, lw, 0, [[0, ld], [0.5, lc], [1, lh]]); ctx.fill(); ctx.strokeStyle = csA(CS_INK, 0.6); ctx.lineWidth = 3; ctx.stroke();
        ctx.strokeStyle = csA(lh, 0.5); ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(0, -4); ctx.lineTo(0, -ll * 0.9); ctx.stroke(); ctx.restore(); }
    if (!o.noPot) { ctx.beginPath(); ctx.moveTo(-80, 0); ctx.lineTo(80, 0); ctx.lineTo(64, 130); ctx.lineTo(-64, 130); ctx.closePath(); ctx.fillStyle = lgr(ctx, -80, 0, 80, 0, [[0, csGhostCol('#a85a3a', g)], [0.5, csGhostCol('#d88a5a', g)], [1, csGhostCol('#8a4a2a', g)]]); ctx.fill(); ctx.strokeStyle = csA(CS_INK, 0.7); ctx.lineWidth = 3; ctx.stroke(); }
    ctx.restore();
}
// ---------------------------------------------------------------- the kitchen table from above
function csTableTop(ctx, t, o = {}) {
    const g = o.cold || 0, wood = csMix('#b07a4e', '#7e8690', g * 0.85);
    ctx.fillStyle = wood; ctx.fillRect(-400, -400, W + 800, H + 800);
    for (let i = -6; i < 14; i++) { const x = i * 150 - 100; ctx.fillStyle = csA(i % 2 ? csMix(wood, '#ffffff', 0.08) : csMix(wood, '#000000', 0.06), 1); ctx.save(); ctx.translate(x, 0); ctx.rotate(0.12); ctx.fillRect(0, -800, 150, H + 1600);
        ctx.strokeStyle = csA(csMix(wood, '#000', 0.35), 0.6); ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(0, -800); ctx.lineTo(0, H + 800); ctx.stroke();
        const r = rngFrom(i + 50); ctx.strokeStyle = csA(csMix(wood, '#000', 0.25), 0.25); ctx.lineWidth = 2; for (let k = 0; k < 6; k++) { const xx = 20 + r() * 110; ctx.beginPath(); ctx.moveTo(xx, -800); ctx.bezierCurveTo(xx + 10, 300, xx - 10, 900, xx + 6, H + 800); ctx.stroke(); } ctx.restore(); }
    // the window light on the table: two bright panes, warm (gone when cold)
    const a = 0.45 * (1 - g);
    if (a > 0.01) { ctx.save(); ctx.globalCompositeOperation = 'screen'; ctx.filter = 'blur(10px)'; ctx.fillStyle = `rgba(255,210,150,${a})`;
        for (const [x, y] of [[80, 120], [460, 160], [100, 620], [480, 660]]) { ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + 340, y + 40); ctx.lineTo(x + 300, y + 460); ctx.lineTo(x - 40, y + 420); ctx.closePath(); ctx.fill(); } ctx.restore(); }
}
// a plate from above: pancakes with butter and berries (warm 0..1: steam, colour)
function csPlateTop(ctx, x, y, s, t, o = {}) {
    const g = o.cold || 0, warm = o.steam ?? (1 - g);
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    ctx.fillStyle = 'rgba(40,20,10,0.3)'; ellipse(ctx, 14, 18, 250, 250); ctx.fill();
    ellipse(ctx, 0, 0, 250, 250); ctx.fillStyle = csGhostCol('#f8f2ea', g); ctx.fill(); ctx.strokeStyle = csA(CS_INK, 0.7); ctx.lineWidth = 4; ctx.stroke();
    ellipse(ctx, 0, 0, 190, 190); ctx.strokeStyle = csA(csGhostCol('#c8b8a4', g), 0.8); ctx.lineWidth = 3; ctx.stroke();
    ctx.strokeStyle = csA(csGhostCol('#4a7aa0', g), 0.5); ctx.lineWidth = 4; ellipse(ctx, 0, 0, 228, 228); ctx.setLineDash([10, 14]); ctx.stroke(); ctx.setLineDash([]);
    // three pancakes stacked (slightly offset)
    for (let i = 0; i < 3; i++) { const ox = (i - 1) * 8, oy = (i - 1) * -10; ellipse(ctx, ox, oy, 150 - i * 4, 142 - i * 4);
        ctx.fillStyle = rgr(ctx, ox - 30, oy - 30, 10, 160, [[0, csGhostCol('#f0c070', g)], [0.7, csGhostCol('#d8964a', g)], [1, csGhostCol('#a8642a', g)]]); ctx.fill(); ctx.strokeStyle = csA(CS_INK, 0.6); ctx.lineWidth = 3; ctx.stroke(); }
    // syrup, butter, berries
    ctx.fillStyle = csA(csGhostCol('#a8501a', g), 0.55); ctx.beginPath(); ctx.moveTo(-60, -40); ctx.bezierCurveTo(-20, -90, 60, -70, 70, -10); ctx.bezierCurveTo(90, 40, 40, 80, 0, 60); ctx.bezierCurveTo(-60, 70, -90, 10, -60, -40); ctx.fill();
    ctx.save(); ctx.translate(-6, -16); ctx.rotate(0.3); ctx.fillStyle = csGhostCol('#fff0a8', g); ctx.beginPath(); ctx.roundRect(-30, -24, 60, 48, 8); ctx.fill(); ctx.strokeStyle = csA(CS_INK, 0.5); ctx.lineWidth = 2; ctx.stroke(); ctx.fillStyle = 'rgba(255,255,255,0.6)'; ctx.fillRect(-22, -18, 20, 8); ctx.restore();
    const r = rngFrom(12); for (let i = 0; i < 9; i++) { const a = r() * TAU, rr = 90 + r() * 60, bx = Math.cos(a) * rr, by = Math.sin(a) * rr * 0.9; const c = i % 3 ? '#3a3a7a' : '#d83a4a';
        ellipse(ctx, bx, by, 15, 15); ctx.fillStyle = csGhostCol(c, g); ctx.fill(); ctx.strokeStyle = csA(CS_INK, 0.5); ctx.lineWidth = 2; ctx.stroke(); ctx.fillStyle = 'rgba(255,255,255,0.5)'; ellipse(ctx, bx - 4, by - 5, 4, 3); ctx.fill(); }
    // mint leaf
    ctx.save(); ctx.translate(40, -60); ctx.rotate(-0.6); ctx.fillStyle = csGhostCol('#5a9a4a', g); ctx.beginPath(); ctx.ellipse(0, 0, 22, 10, 0, 0, TAU); ctx.fill(); ctx.restore();
    ctx.restore();
    csSteam(ctx, x, y - 40 * s, 200 * s, t, warm, { n: 5, h: 360 * s, lw: 22 * s, a: 0.28 });
}
function csGlassTop(ctx, x, y, s, c, g = 0) {
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    ctx.fillStyle = 'rgba(40,20,10,0.25)'; ellipse(ctx, 10, 14, 70, 70); ctx.fill();
    ellipse(ctx, 0, 0, 70, 70); ctx.fillStyle = csGhostCol(c, g); ctx.fill(); ctx.strokeStyle = csA(CS_INK, 0.6); ctx.lineWidth = 4; ctx.stroke();
    ellipse(ctx, 0, 0, 56, 56); ctx.fillStyle = csA(csGhostCol('#ffffff', g), 0.15); ctx.fill(); ctx.fillStyle = 'rgba(255,255,255,0.6)'; ellipse(ctx, -24, -26, 16, 8, -0.7); ctx.fill();
    ctx.restore();
}
function csNapkin(ctx, x, y, s, rot, c, g = 0) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s); ctx.fillStyle = csGhostCol('#f4ece0', g); ctx.fillRect(-150, -150, 300, 300);
    ctx.fillStyle = csA(csGhostCol(c, g), 0.45); for (let i = -150; i < 150; i += 40) { ctx.fillRect(i, -150, 18, 300); ctx.fillRect(-150, i, 300, 18); }
    ctx.strokeStyle = csA(CS_INK, 0.5); ctx.lineWidth = 3; ctx.strokeRect(-150, -150, 300, 300);
    ctx.fillStyle = csGhostCol('#c8c0b4', g); ctx.save(); ctx.rotate(0.05); ctx.fillRect(-20, -140, 26, 260); ctx.restore(); ctx.restore();   // a fork-ish shape
}
// ---------------------------------------------------------------- a back view of a head (hair mass) for over-the-shoulder shots
function csBackHead(ctx, x, y, s, P, t, o = {}) {
    const g = o.ghost || 0, H = { c: csGhostCol(P.hairCol, g), hi: csGhostCol(P.hairHi, g), d: csGhostCol(P.hairD, g) };
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    // shoulders (outfit)
    const O = CS_OUTFIT[o.outfit || 'knit'], oc = csGhostCol(O.c, g);
    ctx.beginPath(); ctx.moveTo(-70, 120); ctx.bezierCurveTo(-120, 190, -260, 200, -300, 300); ctx.lineTo(-320, 700); ctx.lineTo(320, 700); ctx.lineTo(300, 300); ctx.bezierCurveTo(260, 200, 120, 190, 70, 120); ctx.closePath();
    ctx.fillStyle = lgr(ctx, -300, 0, 300, 0, [[0, csMix(oc, '#000', 0.3)], [0.6, oc], [1, csMix(oc, '#000', 0.4)]]); ctx.fill(); ctx.strokeStyle = CS_INK; ctx.lineWidth = 5; ctx.stroke();
    if (P.hair !== 'bun') { ctx.fillStyle = csGhostCol(P.skin.shadow, g); ctx.beginPath(); ctx.moveTo(-60, 60); ctx.lineTo(60, 60); ctx.lineTo(70, 140); ctx.lineTo(-70, 140); ctx.closePath(); ctx.fill(); }
    // the hair mass
    if (P.hair === 'bun') {
        // an ear and the nape (skin) so it reads as a head; the hair smooth over the crown into a low bun, off-centre
        ctx.fillStyle = csGhostCol(P.skin.base, g); ellipse(ctx, 124, -10, 20, 34, 0.2); ctx.fill(); ctx.strokeStyle = CS_INK; ctx.lineWidth = 4; ctx.stroke();
        // V2: the nape stops at the cardigan's neckline (it used to run over the knit with a hard edge), shaded under the bun
        ctx.save(); ctx.beginPath(); ctx.rect(-400, -400, 800, 520); ctx.clip();
        ctx.fillStyle = lgr(ctx, 0, 60, 0, 122, [[0, csMix(csGhostCol(P.skin.shadow, g), csGhostCol(P.skin.dark, g), 0.35)], [1, csGhostCol(P.skin.shadow, g)]]);
        ctx.beginPath(); ctx.moveTo(-62, 60); ctx.lineTo(72, 60); ctx.lineTo(76, 130); ctx.lineTo(-72, 130); ctx.closePath(); ctx.fill(); ctx.restore();
        ctx.strokeStyle = CS_INK; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(-72, 120); ctx.lineTo(72, 120); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(0, -172); ctx.bezierCurveTo(90, -172, 136, -100, 128, -20); ctx.bezierCurveTo(124, 30, 100, 70, 60, 92); ctx.lineTo(-60, 92); ctx.bezierCurveTo(-110, 60, -134, 10, -132, -40); ctx.bezierCurveTo(-128, -120, -80, -172, 0, -172); ctx.closePath();
        ctx.fillStyle = lgr(ctx, -130, -170, 130, 90, [[0, csMix(H.c, H.hi, 0.4)], [0.45, H.c], [1, H.d]]); ctx.fill(); ctx.strokeStyle = CS_INK; ctx.lineWidth = 5; ctx.stroke();
        const bx = -24, by = 64;
        ctx.save(); ctx.clip(); const r = rngFrom(P.seed + 3); ctx.lineCap = 'round';
        for (let i = 0; i < 60; i++) { const a0 = Math.PI * (1.05 + r() * 0.9), x0 = Math.cos(a0) * 140, y0 = -30 + Math.sin(a0) * 150; ctx.strokeStyle = r() < 0.55 ? csA(H.d, 0.14 + r() * 0.16) : csA(H.hi, 0.1 + r() * 0.12); ctx.lineWidth = 1.2 + r() * 2;
            ctx.beginPath(); ctx.moveTo(x0, y0); ctx.bezierCurveTo(x0 * 0.95, y0 * 0.2 + 20, lerp(x0, bx, 0.6), by - 30, bx + (r() - 0.5) * 50, by); ctx.stroke(); }
        ctx.lineWidth = 18; ctx.strokeStyle = csA(H.hi, 0.16); ctx.setLineDash([70, 20, 34, 16]); ctx.beginPath(); ctx.ellipse(0, -30, 100, 112, 0, Math.PI * 1.1, Math.PI * 1.85); ctx.stroke(); ctx.setLineDash([]);
        ctx.restore();
        ctx.save(); ctx.translate(bx, by); ctx.rotate(-0.25);
        ellipse(ctx, 0, 0, 70, 50); ctx.fillStyle = rgr(ctx, -16, -12, 5, 76, [[0, csMix(H.c, H.hi, 0.45)], [0.55, H.c], [1, H.d]]); ctx.fill(); ctx.strokeStyle = CS_INK; ctx.lineWidth = 5; ctx.stroke();
        ctx.save(); ellipse(ctx, 0, 0, 68, 48); ctx.clip(); ctx.lineCap = 'round';
        for (let k = 0; k < 5; k++) { ctx.strokeStyle = csA(k % 2 ? H.hi : H.d, 0.3); ctx.lineWidth = 3; ctx.beginPath(); ctx.ellipse(6 - k * 3, -2, 56 - k * 9, 38 - k * 6, 0.2 * k, Math.PI * (0.2 + k * 0.35), Math.PI * (1.25 + k * 0.35)); ctx.stroke(); }
        ctx.restore(); ctx.restore();
        // a loose wisp at the nape
        ctx.strokeStyle = csA(H.c, 0.8); ctx.lineWidth = 2.4; ctx.beginPath(); ctx.moveTo(60, 88); ctx.bezierCurveTo(70, 110, 58, 130, 66, 150); ctx.stroke(); }
    else if (P.hair === 'short') { ellipse(ctx, 0, -10, 128, 150); ctx.fillStyle = lgr(ctx, -130, -150, 130, 100, [[0, H.hi], [0.5, H.c], [1, H.d]]); ctx.fill(); ctx.strokeStyle = CS_INK; ctx.lineWidth = 5; ctx.stroke(); }
    else { ctx.beginPath(); ctx.moveTo(-130, -60); ctx.bezierCurveTo(-150, -200, 150, -200, 130, -60); ctx.bezierCurveTo(150, 60, 170, 200, 150, 360); ctx.bezierCurveTo(60, 400, -60, 400, -150, 360); ctx.bezierCurveTo(-170, 200, -150, 60, -130, -60); ctx.closePath();
        ctx.fillStyle = lgr(ctx, -150, -200, 150, 300, [[0, H.hi], [0.35, H.c], [1, H.d]]); ctx.fill(); ctx.strokeStyle = CS_INK; ctx.lineWidth = 5; ctx.stroke();
        ctx.save(); ctx.clip(); const r = rngFrom(P.seed); for (let i = 0; i < 40; i++) { const x0 = -140 + r() * 280; ctx.strokeStyle = r() < 0.5 ? csA(H.d, 0.45) : csA(H.hi, 0.3); ctx.lineWidth = 2 + r() * 3; ctx.beginPath(); ctx.moveTo(x0 * 0.4, -170); ctx.bezierCurveTo(x0 * 0.9, -60, x0 + Math.sin(t + i) * 4, 100, x0 + Math.sin(i * 1.7) * 20, 380); ctx.stroke(); } ctx.restore();
        if (P.pin) { ctx.save(); ctx.translate(-80, -110); ctx.rotate(0.8); ctx.fillStyle = csGhostCol('#e8c070', g); ctx.fillRect(-30, -4, 60, 8); ctx.restore(); } }
    ctx.restore();
}
// ---------------------------------------------------------------- the street at dusk (one-point perspective)
const ST = { vx: 540, vy: 760 };
function csPerson(ctx, x, y, s, c, o = {}) {   // a simple passer-by (front/back view), walking phase o.ph
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s); const ph = o.ph || 0, sw = Math.sin(ph) * 16;
    ctx.fillStyle = o.leg || '#2a2430'; ctx.beginPath(); ctx.roundRect(-34 + sw * 0.4, 120, 28, 200 + Math.max(0, sw), 12); ctx.fill(); ctx.beginPath(); ctx.roundRect(6 - sw * 0.4, 120, 28, 200 - Math.min(0, sw), 12); ctx.fill();
    ctx.fillStyle = c; ctx.beginPath(); ctx.moveTo(-40, -110); ctx.quadraticCurveTo(-70, -100, -72, -40); ctx.lineTo(-80, 170); ctx.lineTo(80, 170); ctx.lineTo(72, -40); ctx.quadraticCurveTo(70, -100, 40, -110); ctx.closePath(); ctx.fill();
    ctx.fillStyle = o.skin || '#d8a888'; ellipse(ctx, 0, -160, 40, 48); ctx.fill(); ctx.fillStyle = o.hair || '#2a1a12'; ctx.beginPath(); ctx.ellipse(0, -176, 43, 40, 0, Math.PI, TAU); ctx.fill();
    if (o.hat) { ctx.fillStyle = o.hat; ctx.fillRect(-56, -206, 112, 12); ctx.fillRect(-36, -250, 72, 48); }
    if (o.umb) { ctx.fillStyle = o.umb; ctx.beginPath(); ctx.moveTo(-140, -230); ctx.quadraticCurveTo(0, -380, 140, -230); ctx.closePath(); ctx.fill(); ctx.strokeStyle = 'rgba(0,0,0,0.5)'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(0, -300); ctx.lineTo(0, -60); ctx.stroke(); }
    ctx.restore();
}
function csStreet(ctx, t, o = {}) {
    const g = o.cold || 0, gm = c => csGhostCol(c, g * 0.9);
    // sky: dusk
    ctx.fillStyle = lgr(ctx, 0, -200, 0, ST.vy + 100, [[0, gm('#2a3a62')], [0.55, gm('#c86a5a')], [1, gm('#ffb070')]]); ctx.fillRect(-400, -400, W + 800, ST.vy + 500);
    glow(ctx, ST.vx, ST.vy - 40, 420, gm('#ffcf8a'), 0.5, 'screen');
    // the road and pavements
    ctx.fillStyle = lgr(ctx, 0, ST.vy, 0, H + 200, [[0, gm('#5a4a52')], [1, gm('#241c24')]]); ctx.fillRect(-400, ST.vy, W + 800, H);
    // cobbles: rows converging
    ctx.strokeStyle = csA(gm('#8a7a80'), 0.25); ctx.lineWidth = 2;
    for (let i = 1; i < 30; i++) { const y = ST.vy + Math.pow(i / 30, 2.2) * (H + 400 - ST.vy); ctx.beginPath(); ctx.moveTo(-400, y); ctx.lineTo(W + 400, y); ctx.stroke(); }
    for (let i = -14; i <= 14; i++) { ctx.beginPath(); ctx.moveTo(ST.vx, ST.vy); ctx.lineTo(ST.vx + i * 220, H + 400); ctx.stroke(); }
    // facades both sides: receding boxes with lit windows and shopfronts
    for (const sd of [-1, 1]) for (let i = 7; i >= 0; i--) {
        const z0 = 1 / (1 + i * 0.6), z1 = 1 / (1 + (i + 1) * 0.6), X = z => ST.vx + sd * 1500 * z, Yt = z => ST.vy - 2600 * z, Yb = z => ST.vy + 1200 * z;
        const hue = ['#7a5a4a', '#6a4a52', '#8a6a4a', '#5a4a5a'][(i + (sd > 0 ? 1 : 0)) % 4], fc = gm(hue);
        ctx.fillStyle = fc; ctx.beginPath(); ctx.moveTo(X(z0), Yt(z0)); ctx.lineTo(X(z1), Yt(z1)); ctx.lineTo(X(z1), Yb(z1)); ctx.lineTo(X(z0), Yb(z0)); ctx.closePath(); ctx.fill();
        ctx.strokeStyle = 'rgba(20,10,10,0.5)'; ctx.lineWidth = 3; ctx.stroke();
        // windows (lit warm), 3 floors
        for (let f = 0; f < 3; f++) for (let w = 0; w < 2; w++) { const u0 = 0.18 + w * 0.42, u1 = u0 + 0.24, v0 = 0.12 + f * 0.17, v1 = v0 + 0.1;
            const P = (u, v) => { const z = lerp(z0, z1, u); return [X(z), lerp(Yt(z), Yb(z), v)]; };
            const lit = hash(i * 7 + f * 3 + w + (sd > 0 ? 50 : 0)) > 0.35; const a = P(u0, v0), b = P(u1, v0), c = P(u1, v1), d = P(u0, v1);
            ctx.fillStyle = lit ? gm('#ffcf8a') : gm('#3a2e3a'); ctx.beginPath(); ctx.moveTo(...a); ctx.lineTo(...b); ctx.lineTo(...c); ctx.lineTo(...d); ctx.closePath(); ctx.fill(); }
        // the shopfront at street level, lit
        { const P = (u, v) => { const z = lerp(z0, z1, u); return [X(z), lerp(Yt(z), Yb(z), v)]; }; const a = P(0.08, 0.66), b = P(0.92, 0.66), c = P(0.92, 0.95), d = P(0.08, 0.95);
          ctx.fillStyle = gm(i % 2 ? '#ffd9a0' : '#ffc070'); ctx.beginPath(); ctx.moveTo(...a); ctx.lineTo(...b); ctx.lineTo(...c); ctx.lineTo(...d); ctx.closePath(); ctx.fill();
          const aw = P(0.05, 0.6), aw2 = P(0.95, 0.6), aw3 = P(0.95, 0.66), aw4 = P(0.05, 0.66); ctx.fillStyle = gm(['#8a2a2a', '#2a5a4a', '#3a3a6a'][i % 3]); ctx.beginPath(); ctx.moveTo(...aw); ctx.lineTo(...aw2); ctx.lineTo(...aw3); ctx.lineTo(...aw4); ctx.closePath(); ctx.fill(); }
    }
    // street lamps with glows
    for (const sd of [-1, 1]) for (let i = 0; i < 5; i++) { const z = 1 / (1 + i * 1.1), x = ST.vx + sd * 900 * z, yb = ST.vy + 1100 * z, yt = ST.vy - 900 * z;
        ctx.strokeStyle = gm('#1c1418'); ctx.lineWidth = 16 * z; ctx.beginPath(); ctx.moveTo(x, yb); ctx.lineTo(x, yt); ctx.stroke();
        ctx.fillStyle = gm('#ffe8b0'); ellipse(ctx, x, yt, 22 * z, 30 * z); ctx.fill(); glow(ctx, x, yt, 300 * z, gm('#ffcf80'), 0.7 * (1 - g * 0.5), 'screen');
        // its reflection on the wet road
        ctx.save(); ctx.globalCompositeOperation = 'screen'; ctx.fillStyle = lgr(ctx, 0, yb, 0, yb + 500 * z, [[0, `rgba(255,200,120,${0.35 * (1 - g * 0.6)})`], [1, 'rgba(255,200,120,0)']]); ctx.fillRect(x - 30 * z, yb, 60 * z, 500 * z); ctx.restore(); }
}
// the crowd: people streaming fast (motion smear), a lane at depth z
function csCrowd(ctx, t, o) {
    const r = rngFrom(o.seed || 3), cols = o.cols || ['#3a2a34', '#5a3a2a', '#2a3a4a', '#6a4a3a', '#4a2a2a', '#2a2a2a', '#7a5a3a'];
    for (let i = 0; i < (o.n || 12); i++) {
        const z = o.z0 + r() * (o.z1 - o.z0), sp = (o.speed || 900) * (0.7 + r() * 0.6) * (r() < 0.5 ? 1 : -1), x0 = r() * 3000;
        const s = 1.4 * z, x = ((x0 + t * sp * z) % 3000 + 3000) % 3000 - 1000, y = ST.vy + 1100 * z, c = cols[Math.floor(r() * cols.length)];
        const po = { ph: t * 9 + i, hair: ['#2a1a12', '#5a3a20', '#1a1a1a', '#8a6a4a'][i % 4], skin: ['#e0b090', '#c08a68', '#8a5a40', '#f0c8a8'][i % 4], hat: r() < 0.2 ? '#2a2a2a' : null, umb: o.umb && r() < 0.3 ? ['#8a2a2a', '#2a4a6a', '#3a3a3a'][i % 3] : null };
        const n = o.smear ?? 5;
        for (let k = n - 1; k >= 0; k--) { ctx.globalAlpha = (o.a ?? 1) * (k === 0 ? 1 : 0.25 / k); csPerson(ctx, x - Math.sign(sp) * k * 24 * z, y - 330 * s, s, c, po); }
        ctx.globalAlpha = 1;
    }
}
// the clinic: sage wall, window with blinds (light stripes), diplomas, a plant, the lightbox
function csClinic(ctx, t, o = {}) {
    ctx.fillStyle = lgr(ctx, 0, 0, W, 0, [[0, '#a8bcb4'], [0.6, '#d6e2dc'], [1, '#eef4f0']]); ctx.fillRect(-400, -400, W + 800, H + 800);
    // window with blinds at right
    const wx = 640, wy = 160, ww = 420, wh = 760;
    ctx.fillStyle = '#f6fbff'; ctx.fillRect(wx, wy, ww, wh); glow(ctx, wx + ww / 2, wy + wh / 2, 600, '#ffffff', 0.4, 'screen');
    ctx.fillStyle = 'rgba(150,170,180,0.55)'; for (let y = wy; y < wy + wh; y += 34) ctx.fillRect(wx, y, ww, 14);
    ctx.strokeStyle = '#e8eef0'; ctx.lineWidth = 22; ctx.strokeRect(wx, wy, ww, wh);
    // the light stripes falling across the wall and the desk
    ctx.save(); ctx.globalCompositeOperation = 'screen'; ctx.filter = 'blur(6px)'; ctx.fillStyle = 'rgba(255,250,236,0.22)'; for (let k = 0; k < 14; k++) { const y = 900 + k * 44; ctx.beginPath(); ctx.moveTo(-200, y); ctx.lineTo(W, y - 360); ctx.lineTo(W, y - 340); ctx.lineTo(-200, y + 20); ctx.fill(); } ctx.restore();
    // diplomas
    for (const [x, y, w, h] of [[110, 260, 200, 150], [340, 250, 170, 220]]) { ctx.fillStyle = '#3a2a20'; ctx.fillRect(x - 10, y - 10, w + 20, h + 20); ctx.fillStyle = '#f4efe4'; ctx.fillRect(x, y, w, h); ctx.fillStyle = 'rgba(60,50,40,0.4)'; for (let k = 0; k < 4; k++) ctx.fillRect(x + 24, y + 30 + k * h * 0.18, w - 48, 6); ctx.fillStyle = '#c8302a'; ellipse(ctx, x + w - 34, y + h - 30, 14, 14); ctx.fill(); }
    // the lightbox with a brain scan
    if (o.lightbox !== false) { const lx = 120, ly = 560, lw = 400, lh = 330; ctx.fillStyle = '#2a3036'; ctx.fillRect(lx - 14, ly - 14, lw + 28, lh + 28); ctx.fillStyle = '#e6f2fa'; ctx.fillRect(lx, ly, lw, lh); glow(ctx, lx + lw / 2, ly + lh / 2, 340, '#dff0ff', 0.4, 'screen');
        csBrainScan(ctx, lx + lw / 2, ly + lh / 2, 0.75, t, o.hl || 0); }
}
// a stylised axial brain MRI: dark film, the skull ring, the folds; hl lights a region (the emotion/recognition link)
function csBrainScan(ctx, x, y, s, t, hl) {
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    ctx.fillStyle = '#10161c'; ctx.fillRect(-240, -200, 480, 400);
    ellipse(ctx, 0, 0, 170, 200); ctx.strokeStyle = '#c8d4dc'; ctx.lineWidth = 12; ctx.stroke(); ctx.fillStyle = '#5a6670'; ctx.fill();
    ctx.strokeStyle = 'rgba(220,230,236,0.6)'; ctx.lineWidth = 3; const r = rngFrom(4);
    for (let i = 0; i < 26; i++) { const a = r() * TAU, rr = 40 + r() * 110; ctx.beginPath(); ctx.moveTo(Math.cos(a) * rr * 0.8, Math.sin(a) * rr); for (let k = 0; k < 4; k++) { const aa = a + k * 0.18, q = rr + Math.sin(k * 2 + i) * 12; ctx.lineTo(Math.cos(aa) * q * 0.8, Math.sin(aa) * q); } ctx.stroke(); }
    ctx.fillStyle = '#20282e'; ctx.beginPath(); ctx.moveTo(-6, -190); ctx.lineTo(6, -190); ctx.lineTo(4, 190); ctx.lineTo(-4, 190); ctx.fill();
    for (const sd of [-1, 1]) { ellipse(ctx, sd * 34, 10, 22, 40, sd * 0.3); ctx.fillStyle = '#1a2026'; ctx.fill(); }
    if (hl > 0) { for (const sd of [-1, 1]) glow(ctx, sd * 80, 40, 90, '#ffb060', hl * (0.7 + 0.3 * Math.sin(t * 6)), 'screen'); ctx.strokeStyle = `rgba(255,190,110,${hl})`; ctx.lineWidth = 3; ctx.setLineDash([8, 8]); ctx.beginPath(); ctx.moveTo(-80, 40); ctx.quadraticCurveTo(0, -40, 80, 40); ctx.stroke(); ctx.setLineDash([]); }
    ctx.restore();
}
