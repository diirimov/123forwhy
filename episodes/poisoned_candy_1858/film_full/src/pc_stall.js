// ============================================================================
// THE POISONED CANDY · the candy stall and its things (shared by the market, merchant and montage shots).
//
// STALL SPACE: (0,0) = the middle of the counter's front edge; x right, y down; 1 unit = 1 px in the standard medium shot (k = 1).
//   Place a shot with   ctx.translate(ox, oy); ctx.scale(k, k);   then draw in this order:
//     pcStallBack(ctx, t, o)      posts, side shelves with jars, awning, hanging lantern       (behind the merchant)
//     ... the merchant's body (his waist is hidden below y = -90) ...
//     pcStallCounter(ctx, t, o)   counter top (y -92 .. 0) and front, jars, brass scale, paper bags, tray of peppermints, price board
//     ... his hands that reach over the counter ...
//   o for the counter: { tray: false (no tray), board: false (no price board), price: '1½d' | '1d' text, jars: false }
//   PCS.tray = { x, y, w, h }: where the tray of the bad batch lies on the counter.  PCS.board = price board anchor (bottom centre).
// THINGS (screen space or stall space, any scale):
//   pcJar(ctx, x, y, w, h, o {seed, kind 0 swirl | 1 red drops | 2 lemon | 3 green, fill 0..1})   (x, y) bottom centre
//   pcLantern(ctx, x, y, s, t, o {k, swing})     (x, y) the hook it hangs from
//   pcBag(ctx, x, y, s, o {a, open 0..1, fill 0..1, seed, pass 'back' | 'front'})   (x, y) the bottom centre; a cone of brown paper
//   pcCoin(ctx, x, y, r, o {spin, flat 0..1, tone 'copper'|'silver'})               flat: how much it lies down (1 = seen edge-on on the counter)
//   pcScoop(ctx, x, y, s, a, o {load 0..1, pass 'back'|'front', seed})               (x, y) the middle of the bowl; a = angle of the handle
//   pcPriceBoard(ctx, x, y, s, o {price, tilt, chalk 0..1})                          (x, y) bottom centre
//   pcCandyPile(ctx, x, y, w, h, n, seed, bad)                                       a heap of sweets, (x, y) the middle of its base
// ============================================================================
'use strict';
const PCS = { tray: { x: 150, y: -88, w: 300, h: 64 }, board: { x: 478, y: -40 } };
const PCWOOD = ['#5a3420', '#8a5a34', '#2a150c'];
function pcPlank(ctx, x, y, w, h, c = PCWOOD, seed = 1, vert = false) {
    ctx.fillStyle = vert ? lg(ctx, x, 0, x + w, 0, [[0, c[1]], [0.45, c[0]], [1, c[2]]]) : lg(ctx, 0, y, 0, y + h, [[0, c[1]], [0.4, c[0]], [1, cm(c[0], c[2], 0.6)]]); ctx.fillRect(x, y, w, h);
    const r = rngFrom(seed); ctx.save(); ctx.beginPath(); ctx.rect(x, y, w, h); ctx.clip(); ctx.strokeStyle = col(c[2], 0.55); ctx.lineCap = 'round';
    for (let i = 0; i < (vert ? h : w) / 16; i++) { const a = r(), b = r(), l = 20 + r() * 70; ctx.lineWidth = 0.8 + r() * 1.6; ctx.beginPath(); if (vert) { const X = x + a * w, Y = y + b * h; ctx.moveTo(X, Y); ctx.bezierCurveTo(X + 3, Y + l * 0.3, X - 3, Y + l * 0.7, X, Y + l); } else { const X = x + b * w, Y = y + a * h; ctx.moveTo(X, Y); ctx.bezierCurveTo(X + l * 0.3, Y - 3, X + l * 0.7, Y + 3, X + l, Y); } ctx.stroke(); }
    for (let i = 0; i < 4; i++) { const X = x + r() * w, Y = y + r() * h; ctx.fillStyle = col(c[2], 0.6); ellipse(ctx, X, Y, 5 + r() * 5, 2.5 + r() * 2); ctx.fill(); ctx.strokeStyle = col(c[1], 0.45); ctx.lineWidth = 1.2; ellipse(ctx, X, Y, 9 + r() * 6, 5 + r() * 3); ctx.stroke(); }
    ctx.restore(); ctx.strokeStyle = col(PC.ink, 0.85); ctx.lineWidth = 3; ctx.strokeRect(x, y, w, h);
}
function pcCandyPile(ctx, x, y, w, h, n, seed = 1, bad = 0) {
    const r = rngFrom(seed * 131 + 7), L = [];
    for (let i = 0; i < n; i++) { const u = r() * 2 - 1, v = r(), top = h * (1 - u * u); L.push([x + u * w * 0.5, y - v * top * (0.85 + 0.3 * r()), 17 + r() * 3, i]); }
    L.sort((a, b) => b[1] - a[1] < 0 ? -1 : 1); L.sort((a, b) => a[1] - b[1]);
    for (const [px, py, pr, i] of L) { ctx.fillStyle = 'rgba(20,6,10,0.35)'; ellipse(ctx, px + 3, py + 5, pr, pr * 0.85); ctx.fill(); pcCandySprite(ctx, px, py, pr, i + seed, bad, (hash(i + seed) - 0.5) * 6); }
}
const PCDROPS = [null, ['#c8323c', '#ff8a80', '#5e0c14'], ['#e8b83a', '#fff0a8', '#7a5410'], ['#5e8a4a', '#b8e0a0', '#1e3a16']];
function pcDrop(ctx, x, y, r, k) { const c = PCDROPS[k]; ctx.fillStyle = rg(ctx, x - r * 0.35, y - r * 0.4, r * 0.1, r * 1.3, [[0, c[1]], [0.45, c[0]], [1, c[2]]]); ellipse(ctx, x, y, r, r * 0.86); ctx.fill(); ctx.fillStyle = 'rgba(255,255,255,0.8)'; ellipse(ctx, x - r * 0.35, y - r * 0.38, r * 0.22, r * 0.16, -0.6); ctx.fill(); }
function pcJar(ctx, x, y, w, h, o = {}) {
    const r = rngFrom((o.seed || 1) * 17), kind = o.kind || 0, fill = o.fill ?? 0.72, nw = w * 0.74, lip = h * 0.10;
    const body = () => { ctx.beginPath(); ctx.moveTo(x - nw / 2, y - h + lip); ctx.bezierCurveTo(x - w / 2, y - h + lip + h * 0.08, x - w / 2, y - h * 0.62, x - w / 2, y - h * 0.5); ctx.lineTo(x - w / 2, y - h * 0.08); ctx.quadraticCurveTo(x - w / 2, y, x - w * 0.38, y); ctx.lineTo(x + w * 0.38, y); ctx.quadraticCurveTo(x + w / 2, y, x + w / 2, y - h * 0.08); ctx.lineTo(x + w / 2, y - h * 0.5); ctx.bezierCurveTo(x + w / 2, y - h * 0.62, x + w / 2, y - h + lip + h * 0.08, x + nw / 2, y - h + lip); ctx.closePath(); };
    ctx.fillStyle = 'rgba(10,4,8,0.4)'; ellipse(ctx, x + w * 0.08, y + 2, w * 0.56, w * 0.10); ctx.fill();
    body(); ctx.fillStyle = 'rgba(150,180,170,0.16)'; ctx.fill();
    ctx.save(); body(); ctx.clip();
    const sr = w * 0.135, top = y - (h - lip) * fill; for (let yy = y - sr * 0.8; yy > top; yy -= sr * 1.32) for (let xx = x - w / 2 + sr * (0.6 + r()); xx < x + w / 2; xx += sr * 1.7) { const px = xx + (r() - 0.5) * sr * 0.6, py = yy + (r() - 0.5) * sr * 0.6; kind === 0 ? pcCandySprite(ctx, px, py, sr, Math.floor(r() * 12), 0, r() * 6) : pcDrop(ctx, px, py, sr, kind); }
    ctx.fillStyle = lg(ctx, x - w / 2, 0, x + w / 2, 0, [[0, 'rgba(20,40,40,0.42)'], [0.18, 'rgba(20,40,40,0.04)'], [0.72, 'rgba(20,40,40,0.02)'], [1, 'rgba(16,20,40,0.5)']]); ctx.fillRect(x - w / 2, y - h, w, h);
    ctx.fillStyle = 'rgba(255,250,235,0.42)'; ctx.fillRect(x - w * 0.34, y - h * 0.80, w * 0.085, h * 0.68); ctx.fillStyle = 'rgba(255,200,130,0.28)'; ctx.fillRect(x + w * 0.30, y - h * 0.72, w * 0.05, h * 0.58);
    ctx.restore();
    body(); ctx.strokeStyle = 'rgba(16,22,26,0.9)'; ctx.lineWidth = 3; ctx.stroke(); ctx.strokeStyle = 'rgba(210,240,235,0.5)'; ctx.lineWidth = 1.4; ctx.save(); ctx.translate(2, 0); body(); ctx.restore(); ctx.stroke();
    // the neck ring and the brass lid
    const ly = y - h + lip; ctx.fillStyle = lg(ctx, x - nw / 2, 0, x + nw / 2, 0, [[0, '#f4d48a'], [0.4, '#b98636'], [1, '#4e320e']]); ctx.beginPath(); ctx.roundRect(x - nw * 0.54, ly - h * 0.085, nw * 1.08, h * 0.09, 4); ctx.fill(); ink(ctx, 2.4);
    ctx.beginPath(); ctx.ellipse(x, ly - h * 0.083, nw * 0.54, h * 0.022, 0, 0, TAU); ctx.fillStyle = '#d8b060'; ctx.fill(); ink(ctx, 1.8); ctx.fillStyle = '#8a6426'; ellipse(ctx, x, ly - h * 0.11, nw * 0.12, h * 0.03); ctx.fill(); ink(ctx, 2);
}
function pcLantern(ctx, x, y, s, t, o = {}) {
    const k = (o.k ?? 1) * (0.92 + 0.08 * fbm(t * 8, 3) + 0.05 * fbm(t * 19, 7)), sw = o.swing ?? 0.035 * Math.sin(t * 1.9 + 0.7);
    ctx.save(); ctx.translate(x, y); ctx.rotate(sw); ctx.scale(s, s);
    glow(ctx, 0, 128, 330, '#ffb454', 0.34 * k); glow(ctx, 0, 122, 130, '#ffd890', 0.45 * k);
    line(ctx, [[0, 0], [0, 40]], 5, '#140c08'); ctx.strokeStyle = '#140c08'; ctx.lineWidth = 5; ctx.beginPath(); ctx.arc(0, 50, 14, 0, TAU); ctx.stroke();
    poly(ctx, [[-44, 76], [44, 76], [14, 56], [-14, 56]]); ctx.fillStyle = lg(ctx, -44, 0, 44, 0, [[0, '#7a5c36'], [1, '#22140a']]); ctx.fill(); ink(ctx, 3);
    const glass = () => { poly(ctx, [[-40, 80], [40, 80], [30, 172], [-30, 172]]); }; glass(); ctx.fillStyle = rg(ctx, 0, 132, 6, 76, [[0, '#fff6cf'], [0.35, '#ffc864'], [0.8, '#b86a24'], [1, '#6a3410']]); ctx.fill();
    const fl = 1 + 0.12 * fbm(t * 11, 9); ctx.fillStyle = '#fff8de'; ctx.beginPath(); ctx.moveTo(0, 144); ctx.bezierCurveTo(-11, 136, -6, 122, 1.5 * fbm(t * 6, 2) * 3, 144 - 36 * fl); ctx.bezierCurveTo(7, 122, 11, 136, 0, 144); ctx.fill(); ctx.fillStyle = '#3a2410'; ctx.fillRect(-4, 144, 8, 24);
    glass(); ink(ctx, 3.2); for (const d of [-15, 15]) line(ctx, [[d * 1.1, 80], [d * 0.85, 172]], 4, '#1c100a');
    poly(ctx, [[-36, 172], [36, 172], [44, 188], [-44, 188]]); ctx.fillStyle = lg(ctx, -44, 0, 44, 0, [[0, '#8a6a40'], [1, '#22140a']]); ctx.fill(); ink(ctx, 3); ctx.fillStyle = '#1c100a'; ellipse(ctx, 0, 193, 9, 7); ctx.fill();
    ctx.restore();
}
function pcPriceBoard(ctx, x, y, s, o = {}) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(o.tilt || 0); ctx.scale(s, s);
    ctx.fillStyle = 'rgba(10,4,6,0.45)'; ellipse(ctx, 6, 2, 96, 12); ctx.fill();
    pcPlank(ctx, -92, -168, 184, 160, ['#6a4024', '#9a6a3c', '#2e180c'], 9);
    ctx.fillStyle = lg(ctx, -76, -154, 76, -22, [[0, '#2c332e'], [1, '#141a18']]); ctx.fillRect(-76, -152, 152, 128); ctx.strokeStyle = 'rgba(0,0,0,0.8)'; ctx.lineWidth = 3; ctx.strokeRect(-76, -152, 152, 128);
    const r = rngFrom(5); ctx.fillStyle = 'rgba(220,230,220,0.08)'; for (let i = 0; i < 60; i++) { ellipse(ctx, -70 + r() * 140, -146 + r() * 116, 2 + r() * 12, 1 + r() * 4, r()); ctx.fill(); }
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = 'rgba(240,236,220,0.94)';
    ctx.font = '700 25px "Cormorant Garamond"'; ctx.fillText('PEPPERMINT', 0, -132); ctx.fillText('HUMBUGS', 0, -108);
    ctx.strokeStyle = 'rgba(240,236,220,0.6)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(-46, -90); ctx.lineTo(46, -92); ctx.stroke();
    const price = o.price || '1½d';
    ctx.save(); const ch = o.chalk ?? 1; if (ch < 1) { ctx.beginPath(); ctx.rect(-76, -90, 152 * ch, 70); ctx.clip(); }
    ctx.font = '700 56px "Cormorant Garamond"'; ctx.fillStyle = price === '1d' ? '#f6d27a' : 'rgba(240,236,220,0.95)'; ctx.fillText(price, 0, -56); ctx.restore();
    ctx.font = 'italic 700 20px "Cormorant Garamond"'; ctx.fillStyle = 'rgba(240,236,220,0.7)'; ctx.fillText('the quarter', 0, -30);
    ctx.restore();
}
function pcBag(ctx, x, y, s, o = {}) {
    const open = o.open ?? 1, pass = o.pass || 'all', c = ['#b98e5c', '#dcb884', '#6a482a'];
    ctx.save(); ctx.translate(x, y); ctx.rotate(o.a || 0); ctx.scale(s, s);
    const mw = 70 + 14 * open, mouth = -190, rim = k => [-mw + 2 * mw * k, mouth + (k % 0.2 < 0.1 ? -8 : 4) + 6 * Math.sin(k * 13)];
    if (pass !== 'front') { // the inside: the back lip and the dark hollow
        ctx.beginPath(); ctx.moveTo(-mw, mouth); for (let i = 0; i <= 10; i++) { const p = rim(i / 10); ctx.lineTo(p[0], p[1] - 16 * open); } ctx.lineTo(mw, mouth); ctx.quadraticCurveTo(0, mouth + 34 * open, -mw, mouth); ctx.closePath(); ctx.fillStyle = c[2]; ctx.fill(); ink(ctx, 3);
        if ((o.fill ?? 0) > 0) { ctx.save(); ctx.beginPath(); ctx.ellipse(0, mouth + 4, mw * 0.92, 22 * open + 3, 0, 0, TAU); ctx.clip(); pcCandyPile(ctx, 0, mouth + 30, mw * 1.8, 40 * o.fill, Math.round(16 * o.fill), (o.seed || 2), o.bad || 0); ctx.restore(); }
    }
    if (pass !== 'back') { const front = () => { ctx.beginPath(); ctx.moveTo(-6, 0); ctx.lineTo(-mw, mouth); for (let i = 0; i <= 10; i++) { const p = rim(i / 10); ctx.lineTo(p[0], p[1] + 14 * open * Math.sin(Math.PI * i / 10)); } ctx.lineTo(6, 0); ctx.quadraticCurveTo(0, 8, -6, 0); ctx.closePath(); };
        front(); ctx.fillStyle = lg(ctx, -mw, mouth, mw * 0.7, 0, [[0, c[1]], [0.45, c[0]], [1, c[2]]]); ctx.fill(); ink(ctx, 3.2);
        ctx.save(); front(); ctx.clip(); ctx.fillStyle = col('#fff0d0', 0.22); poly(ctx, [[-mw, mouth], [-mw * 0.55, mouth], [-4, 0], [-8, 0]]); ctx.fill(); ctx.strokeStyle = col(c[2], 0.75); ctx.lineWidth = 2.4; const r = rngFrom((o.seed || 2) * 3); for (let i = 0; i < 7; i++) { const u = r(); ctx.beginPath(); ctx.moveTo(-mw * 0.8 + u * mw * 1.6, mouth + 8 + r() * 30); ctx.lineTo((u - 0.5) * 20, -16 - r() * 60); ctx.stroke(); } ctx.restore();
        // the printed mark of the shop
        ctx.fillStyle = col('#5a1a20', 0.75); ctx.font = '700 17px "Cormorant Garamond"'; ctx.textAlign = 'center'; ctx.save(); ctx.translate(0, mouth * 0.62); ctx.rotate(-0.03); ctx.fillText('· SWEETS ·', 0, 0); ctx.restore(); }
    ctx.restore();
}
function pcCoin(ctx, x, y, r, o = {}) {
    const spin = o.spin || 0, flat = o.flat ?? 0, tone = o.tone === 'silver' ? ['#dfe0e4', '#9a9ca6', '#3c3e48'] : ['#f0b070', '#b4662e', '#54260c'];
    const sx = Math.max(0.12, Math.abs(Math.cos(spin))) * (1 - 0.0 * flat), sy = lerp(1, 0.34, flat), th = r * 0.16;
    ctx.save(); ctx.translate(x, y);
    ctx.fillStyle = tone[2]; ellipse(ctx, 0, th * (flat) + (1 - flat) * 0, r * sx + (1 - sx) * th * (1 - flat), r * sy); ctx.fill(); ink(ctx, 2.2);
    ctx.scale(sx, sy); ctx.fillStyle = lg(ctx, -r, -r, r, r, [[0, tone[0]], [0.5, tone[1]], [1, tone[2]]]); ellipse(ctx, 0, 0, r, r); ctx.fill(); ink(ctx, 2.2);
    ctx.strokeStyle = col(tone[0], 0.8); ctx.lineWidth = r * 0.07; ellipse(ctx, 0, 0, r * 0.76, r * 0.76); ctx.stroke(); ctx.fillStyle = col(tone[2], 0.75); ctx.font = `700 ${r * 0.9}px "Cormorant Garamond"`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('VR', 0, r * 0.04); ctx.fillStyle = 'rgba(255,250,230,0.8)'; ellipse(ctx, -r * 0.4, -r * 0.45, r * 0.18, r * 0.1, -0.7); ctx.fill();
    ctx.restore();
}
function pcScoop(ctx, x, y, s, a, o = {}) {
    const pass = o.pass || 'all', load = o.load ?? 0;
    ctx.save(); ctx.translate(x, y); ctx.rotate(a); ctx.scale(s, s);
    const m = ['#e8e2d4', '#a8a49c', '#46444a'];
    if (pass !== 'front') { // handle (towards +x) and the inside of the bowl
        ctx.beginPath(); ctx.roundRect(96, -30, 150, 48, 22); ctx.fillStyle = lg(ctx, 0, -30, 0, 18, [[0, '#c08a50'], [0.45, '#8a5428'], [1, '#3e2010']]); ctx.fill(); ink(ctx, 4); line(ctx, [[112, -18], [228, -18]], 5, 'rgba(255,220,170,0.45)');
        ctx.fillStyle = lg(ctx, 0, -30, 0, 18, [[0, m[0]], [1, m[2]]]); ctx.beginPath(); ctx.roundRect(78, -22, 34, 34, 6); ctx.fill(); ink(ctx, 3.5);
        ctx.beginPath(); ctx.moveTo(-130, -34); ctx.quadraticCurveTo(-20, -86, 96, -44); ctx.lineTo(92, 22); ctx.quadraticCurveTo(-20, 6, -130, -34); ctx.closePath(); ctx.fillStyle = lg(ctx, 0, -80, 0, 10, [[0, m[2]], [1, m[1]]]); ctx.fill(); ink(ctx, 4);
    }
    if (load > 0 && pass === 'all') pcCandyPile(ctx, -14, -2, 190, 90 * load, Math.round(26 * load), o.seed || 4, o.bad || 0);
    if (pass !== 'back') { // the near wall of the bowl
        ctx.beginPath(); ctx.moveTo(-134, -34); ctx.quadraticCurveTo(-30, 0, 96, -30); ctx.quadraticCurveTo(108, 6, 92, 34); ctx.quadraticCurveTo(10, 76, -80, 36); ctx.quadraticCurveTo(-126, 8, -134, -34); ctx.closePath(); ctx.fillStyle = lg(ctx, -100, -20, 60, 60, [[0, m[0]], [0.32, m[1]], [0.55, m[0]], [0.7, m[1]], [1, m[2]]]); ctx.fill(); ink(ctx, 4.5);
        line(ctx, [[-126, -28], [-60, -6], [10, -4], [90, -28]], 5, 'rgba(255,255,250,0.75)'); }
    ctx.restore();
}
// ---------------------------------------------------------------- the stall itself (static parts cached once)
let PCSBACK = null, PCSFRONT = null;
function pcStallBackPaint() {
    const c = mkCanvas(1600, 1900), x = c.getContext('2d'); x.translate(800, 1650);
    // the posts
    for (const sd of [-1, 1]) pcPlank(x, sd * 560 - 27, -1400, 54, 1420, ['#4a2a18', '#7c5230', '#1c0e08'], 30 + sd, true);
    // side shelves with jars: the middle stays open for the man and the market behind him
    for (const sd of [-1, 1]) for (const [yy, k] of [[-470, 0], [-760, 1]]) {
        const x0 = sd < 0 ? -556 : 300, w = 256; pcPlank(x, x0, yy, w, 30, PCWOOD, 40 + k + sd);
        x.fillStyle = 'rgba(0,0,0,0.35)'; x.fillRect(x0, yy + 30, w, 18);
        for (let i = 0; i < 2; i++) pcJar(x, x0 + 70 + i * 118, yy + 2, 92, k ? 150 : 176, { seed: k * 4 + i + (sd > 0 ? 9 : 0), kind: (k + i + (sd > 0 ? 1 : 0)) % 4, fill: 0.55 + 0.3 * hash(i + k + sd) });
        poly(x, [[x0 + (sd < 0 ? 10 : w - 10), yy + 30], [x0 + (sd < 0 ? 46 : w - 46), yy + 30], [x0 + (sd < 0 ? 10 : w - 10), yy + 96]]); x.fillStyle = '#2a150c'; x.fill(); ink(x, 3);
    }
    // the awning: burgundy and cream canvas, sagging between the posts, with a scalloped valance
    const n = 14, W2 = 700, sag = u => 26 * (1 - (2 * u - 1) ** 2);
    for (let i = 0; i < n; i++) { const u0 = i / n, u1 = (i + 1) / n, a = -W2 + 2 * W2 * u0, b = -W2 + 2 * W2 * u1, c0 = i % 2 ? ['#ead9b8', '#fff2d6', '#a89478'] : ['#7a2230', '#a8444e', '#3a0c16'];
        x.beginPath(); x.moveTo(a * 0.86, -1440); x.lineTo(b * 0.86, -1440); x.lineTo(b, -1150 + sag(u1)); x.lineTo(a, -1150 + sag(u0)); x.closePath(); x.fillStyle = lg(x, 0, -1440, 0, -1130, [[0, c0[2]], [0.55, c0[0]], [1, c0[1]]]); x.fill(); x.strokeStyle = col(PC.ink, 0.6); x.lineWidth = 2.2; x.stroke();
        x.beginPath(); x.moveTo(a, -1150 + sag(u0)); x.lineTo(b, -1150 + sag(u1)); x.lineTo(b, -1092 + sag(u1)); x.quadraticCurveTo((a + b) / 2, -1036 + sag((u0 + u1) / 2), a, -1092 + sag(u0)); x.closePath(); x.fillStyle = lg(x, 0, -1150, 0, -1040, [[0, c0[0]], [1, c0[2]]]); x.fill(); x.strokeStyle = col(PC.ink, 0.85); x.lineWidth = 3; x.stroke();
        x.strokeStyle = col('#d8a850', 0.75); x.lineWidth = 3; x.beginPath(); x.moveTo(a + 4, -1096 + sag(u0)); x.quadraticCurveTo((a + b) / 2, -1046 + sag((u0 + u1) / 2), b - 4, -1096 + sag(u1)); x.stroke(); }
    // the signboard above the counter's back: the maker's name
    pcPlank(x, -300, -1262, 600, 100, ['#2c3a2c', '#4a5e44', '#141c14'], 61); x.strokeStyle = '#d8a850'; x.lineWidth = 4; x.strokeRect(-288, -1251, 576, 78);
    x.font = '700 58px Cinzel'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.lineWidth = 8; x.strokeStyle = 'rgba(10,6,4,0.9)'; x.strokeText('SWEETS & HUMBUGS', 0, -1211, 540); x.fillStyle = lg(x, 0, -1240, 0, -1182, [[0, '#fff0c0'], [0.5, '#e8b450'], [1, '#8a5a18']]); x.fillText('SWEETS & HUMBUGS', 0, -1211, 540);
    return c;
}
function pcStallBack(ctx, t, o = {}) {
    if (!PCSBACK) PCSBACK = pcStallBackPaint();
    ctx.drawImage(PCSBACK, -800, -1650);
    if (o.lantern !== false) pcLantern(ctx, o.lx ?? 432, -1062, o.ls ?? 1.05, t, { k: o.lk ?? 1 });
}
function pcStallFrontPaint(o) {
    const c = mkCanvas(1600, 1100), x = c.getContext('2d'); x.translate(800, 420);
    // counter top, seen a little from above
    poly(x, [[-600, -92], [600, -92], [624, 0], [-624, 0]]); x.fillStyle = lg(x, 0, -92, 0, 0, [[0, '#5e3820'], [0.6, '#9a683c'], [1, '#c08a50']]); x.fill(); ink(x, 3.5);
    { const r = rngFrom(14); x.save(); poly(x, [[-600, -92], [600, -92], [624, 0], [-624, 0]]); x.clip(); for (let i = 0; i < 90; i++) { const X = -620 + r() * 1240, Y = -90 + r() * 88, l = 30 + r() * 110; x.strokeStyle = r() < 0.6 ? 'rgba(46,22,10,0.4)' : 'rgba(255,214,160,0.22)'; x.lineWidth = 1 + r() * 2; x.beginPath(); x.moveTo(X, Y); x.lineTo(X + l, Y + (r() - 0.5) * 3); x.stroke(); } x.restore(); }
    // the front: a plank edge, then a green-painted panelled front with a burgundy cloth swag
    pcPlank(x, -624, 0, 1248, 44, ['#7a4a2a', '#b0784a', '#341a0e'], 71);
    pcPlank(x, -612, 44, 1224, 640, ['#2e4232', '#4e6a50', '#121c14'], 72);
    for (let i = 0; i < 4; i++) { const X = -586 + i * 298; x.strokeStyle = 'rgba(8,12,8,0.85)'; x.lineWidth = 6; x.strokeRect(X, 196, 270, 420); x.strokeStyle = 'rgba(150,180,140,0.3)'; x.lineWidth = 2.5; x.strokeRect(X + 8, 204, 254, 404); }
    for (let i = 0; i < 4; i++) { const a = -624 + i * 312, b = a + 312; x.beginPath(); x.moveTo(a, 44); x.lineTo(b, 44); x.lineTo(b, 70); x.quadraticCurveTo((a + b) / 2, 214, a, 70); x.closePath(); x.fillStyle = lg(x, 0, 44, 0, 160, [[0, '#3a0c16'], [0.4, '#8a2a38'], [1, '#54141e']]); x.fill(); ink(x, 3); for (let k = 1; k < 4; k++) { x.strokeStyle = 'rgba(40,6,12,0.6)'; x.lineWidth = 4; x.beginPath(); x.moveTo(a + 14 * k, 52); x.quadraticCurveTo((a + b) / 2, 62 + k * 40, b - 14 * k, 52); x.stroke(); } x.strokeStyle = '#d8a850'; x.lineWidth = 4; x.beginPath(); x.moveTo(a + 6, 72); x.quadraticCurveTo((a + b) / 2, 206, b - 6, 72); x.stroke(); x.fillStyle = '#d8a850'; ellipse(x, a, 58, 13, 13); x.fill(); ink(x, 2.5); }
    x.fillStyle = lg(x, 0, 0, 0, 640, [[0, 'rgba(0,0,0,0)'], [0.55, 'rgba(6,4,14,0.35)'], [1, 'rgba(6,4,14,0.82)']]); x.fillRect(-630, 40, 1260, 660);
    return c;
}
function pcTray(ctx, o = {}) {
    const { x, y, w, h } = PCS.tray;
    poly(ctx, [[x - w / 2 + 12, y], [x + w / 2 - 12, y], [x + w / 2, y + h], [x - w / 2, y + h]]); ctx.fillStyle = lg(ctx, 0, y, 0, y + h, [[0, '#2c180c'], [1, '#5a3620']]); ctx.fill(); ink(ctx, 3.5);
    const r = rngFrom(23); for (let i = 0; i < (o.n ?? 34); i++) { const u = (i % 12) / 11, v = Math.floor(i / 12) / 2.6, px = x - w / 2 + 30 + u * (w - 60) + (r() - 0.5) * 14 + (v * 8 - 4), py = y + 12 + v * (h - 30) + (r() - 0.5) * 8; if (o.skip && o.skip.includes(i)) continue; ctx.fillStyle = 'rgba(10,4,4,0.45)'; ellipse(ctx, px + 3, py + 6, 17, 13); ctx.fill(); pcCandySprite(ctx, px, py, 17, i, 0.75, r() * 6); }
    poly(ctx, [[x - w / 2, y + h], [x + w / 2, y + h], [x + w / 2 - 4, y + h + 18], [x - w / 2 + 4, y + h + 18]]); ctx.fillStyle = lg(ctx, 0, y + h, 0, y + h + 18, [[0, '#9a6a40'], [1, '#3a2012']]); ctx.fill(); ink(ctx, 3);
}
function pcStallCounter(ctx, t, o = {}) {
    if (!PCSFRONT) PCSFRONT = pcStallFrontPaint();
    ctx.drawImage(PCSFRONT, -800, -420);
    if (o.jars !== false) { pcJar(ctx, -488, -34, 150, 270, { seed: 3, kind: 0, fill: 0.82 }); pcJar(ctx, -336, -26, 118, 208, { seed: 5, kind: 1, fill: 0.7 }); pcJar(ctx, -230, -56, 92, 160, { seed: 8, kind: 2, fill: 0.62 }); }
    if (o.scale !== false) { // the brass scale
        ctx.save(); ctx.translate(-92, -48); line(ctx, [[0, 20], [0, -96]], 12, '#3a240c'); line(ctx, [[0, 20], [0, -96]], 5, '#d8a84c'); ctx.fillStyle = '#6a4816'; ellipse(ctx, 0, 24, 44, 11); ctx.fill(); ink(ctx, 3); const tl = 0.05 * Math.sin(t * 2.2); line(ctx, [[-72, -96 + 72 * tl], [72, -96 - 72 * tl]], 10, '#3a240c'); line(ctx, [[-72, -96 + 72 * tl], [72, -96 - 72 * tl]], 4, '#f0c870'); for (const sd of [-1, 1]) { const px = sd * 72, py = -96 - sd * 72 * tl; line(ctx, [[px - 28, py + 52], [px, py], [px + 28, py + 52]], 2.4, '#4a3010'); ctx.beginPath(); ctx.ellipse(px, py + 54, 34, 9, 0, 0, Math.PI); ctx.fillStyle = lg(ctx, px - 34, 0, px + 34, 0, [[0, '#f6d890'], [0.5, '#b8862c'], [1, '#54360c']]); ctx.fill(); ink(ctx, 2.6); } ctx.fillStyle = '#d8a84c'; ellipse(ctx, 0, -102, 9, 9); ctx.fill(); ink(ctx, 2.4); ctx.restore(); }
    if (o.bags !== false) for (let i = 0; i < 3; i++) pcBag(ctx, 14 + i * 9, -34 - i * 3, 0.56, { open: 0.25, a: -0.14 + i * 0.13, seed: i + 3 });
    if (o.tray !== false) pcTray(ctx, o);
    if (o.board !== false) pcPriceBoard(ctx, PCS.board.x + 60, PCS.board.y, o.bs ?? 0.92, { price: o.price || '1½d', tilt: 0.045 });
}
