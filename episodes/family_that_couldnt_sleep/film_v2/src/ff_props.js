// ============================================================================
// THE FAMILY THAT COULDN'T SLEEP · props (northern Italy, 1980s): the twin-bell alarm clock, the bedside lamp,
// crucifix, Madonna print, picture frames, wallpaper and tile textures, wooden shutters (persiane), the moka pot.
// All pure functions of t; textures are made once and cached.
// ============================================================================
'use strict';
const FF_TEX = {};
function ffTex(key, w, h, fn) { if (FF_TEX[key]) return FF_TEX[key]; const c = mkCanvas(w, h), x = c.getContext('2d'); fn(x, w, h); return FF_TEX[key] = c; }
function ffFill(ctx, tile, x, y, w, h, sc = 1, ox = 0, oy = 0) { ctx.save(); ctx.beginPath(); ctx.rect(x, y, w, h); ctx.clip(); ctx.translate(x - ox, y - oy); ctx.scale(sc, sc);
    ctx.fillStyle = ctx.createPattern(tile, 'repeat'); ctx.fillRect(0, 0, (w + Math.abs(ox) + tile.width * sc) / sc, (h + Math.abs(oy) + tile.height * sc) / sc); ctx.restore(); }
// damask wallpaper: a repeating flower-and-scroll motif, slightly faded, with paper grain
function ffDamask(base = '#6e6248', ink = '#4e4430') {
    return ffTex('dam' + base + ink, 180, 240, (x, w, h) => {
        x.fillStyle = base; x.fillRect(0, 0, w, h); const r = rngFrom(4);
        for (let i = 0; i < 900; i++) { x.fillStyle = `rgba(${r() < 0.5 ? '255,240,210' : '30,20,10'},${0.03 + r() * 0.04})`; x.fillRect(r() * w, r() * h, 1 + r() * 2, 1 + r() * 3); }
        const motif = (cx, cy, s) => { x.save(); x.translate(cx, cy); x.scale(s, s); x.fillStyle = ink; x.strokeStyle = ink; x.lineWidth = 4;
            x.beginPath(); x.moveTo(0, -70); x.bezierCurveTo(30, -50, 34, -10, 0, 20); x.bezierCurveTo(-34, -10, -30, -50, 0, -70); x.fill();   // the bud
            for (const sd of [-1, 1]) { x.beginPath(); x.moveTo(0, 20); x.bezierCurveTo(sd * 30, 30, sd * 60, 0, sd * 50, -30); x.stroke(); x.beginPath(); x.arc(sd * 44, -36, 9, 0, TAU); x.fill();
                x.beginPath(); x.moveTo(0, 26); x.bezierCurveTo(sd * 20, 60, sd * 50, 60, sd * 60, 40); x.stroke(); x.beginPath(); x.ellipse(sd * 24, 52, 12, 6, sd * 0.6, 0, TAU); x.fill(); }
            x.beginPath(); x.moveTo(0, 20); x.lineTo(0, 70); x.stroke(); x.restore(); };
        for (const [cx, cy] of [[90, 100], [0, -20], [180, -20], [0, 220], [180, 220]]) motif(cx, cy, 0.9);
        x.fillStyle = 'rgba(255,245,220,0.05)'; for (let k = 0; k < w; k += 6) x.fillRect(k, 0, 2, h);   // the paper's stripe sheen
    });
}
// majolica kitchen tiles (white with a blue rosette), 4 per tile canvas
function ffMajolica() {
    return ffTex('maj', 160, 160, (x, w, h) => { for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) { const ox = i * 80, oy = j * 80;
        x.fillStyle = '#e8e2d2'; x.fillRect(ox, oy, 80, 80); x.strokeStyle = '#2e4e8a'; x.fillStyle = '#3a5a9a'; x.lineWidth = 2.5;
        x.beginPath(); for (let k = 0; k < 8; k++) { const a = k / 8 * TAU; x.moveTo(ox + 40, oy + 40); x.quadraticCurveTo(ox + 40 + Math.cos(a + 0.4) * 22, oy + 40 + Math.sin(a + 0.4) * 22, ox + 40 + Math.cos(a) * 28, oy + 40 + Math.sin(a) * 28); } x.stroke();
        x.beginPath(); x.arc(ox + 40, oy + 40, 7, 0, TAU); x.fill(); x.fillStyle = '#c8a040'; x.beginPath(); x.arc(ox + 40, oy + 40, 3, 0, TAU); x.fill();
        for (const [cx, cy] of [[0, 0], [80, 0], [0, 80], [80, 80]]) { x.fillStyle = '#3a5a9a'; x.beginPath(); x.arc(ox + cx, oy + cy, 12, 0, TAU); x.fill(); }
        x.strokeStyle = 'rgba(120,110,90,0.6)'; x.lineWidth = 2; x.strokeRect(ox + 1, oy + 1, 78, 78); } });
}
// terrazzo floor
function ffTerrazzo(base = '#8a7c6a') {
    return ffTex('ter' + base, 256, 256, (x, w, h) => { x.fillStyle = base; x.fillRect(0, 0, w, h); const r = rngFrom(9);
        for (let i = 0; i < 700; i++) { const c = ['#c8baa4', '#5a4a3a', '#a08a6a', '#e0d4c0', '#6a3a2a', '#3a3430'][Math.floor(r() * 6)]; x.fillStyle = c; x.beginPath(); const px = r() * w, py = r() * h, s = 1 + r() * 5; x.ellipse(px, py, s, s * (0.5 + r() * 0.5), r() * 3, 0, TAU); x.fill(); } });
}
// hospital tiles (pale green), with grout
function ffHospTile(base = '#9ab8a8') {
    return ffTex('ht' + base, 120, 120, (x, w, h) => { x.fillStyle = base; x.fillRect(0, 0, w, h); const r = rngFrom(3);
        for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) { x.fillStyle = col(mix(base, r() < 0.5 ? '#ffffff' : '#000000', r() * 0.06)); x.fillRect(i * 60 + 2, j * 60 + 2, 56, 56); x.fillStyle = 'rgba(255,255,255,0.18)'; x.fillRect(i * 60 + 4, j * 60 + 4, 50, 6); }
        x.fillStyle = 'rgba(40,50,46,0.55)'; for (let k = 0; k <= 2; k++) { x.fillRect(k * 60 - 1, 0, 2.5, h); x.fillRect(0, k * 60 - 1, w, 2.5); } });
}
// ---------------------------------------------------------------- the twin-bell alarm clock (the film's motif)
// x,y = centre of the dial, s = scale (dial radius 100 at s=1). h, m: hours and minutes (floats). o.spin: blur the hands,
// o.ring: the hammer strikes the bells, o.lit: moonlit / lamp-lit, o.glow: luminous dial at night
function ffAlarmClock(ctx, x, y, s, h, m, t, o = {}) {
    const Lt = o.Lt || LT_MOON, lx = Lt.x ?? 0.5, ring = o.ring ?? 0, rj = ring ? Math.sin(t * 90) * 4 * ring : 0;
    ctx.save(); ctx.translate(x + rj * s, y); ctx.rotate(o.rot || 0); ctx.scale(s, s);
    // feet and body (chrome-red 1960s/70s twin bell)
    const bodyC = o.color || '#8a1e1e';
    ctx.fillStyle = '#1a1414'; for (const sd of [-1, 1]) { ctx.beginPath(); ctx.moveTo(sd * 60, 80); ctx.lineTo(sd * 92, 150); ctx.lineTo(sd * 72, 154); ctx.lineTo(sd * 46, 92); ctx.closePath(); ctx.fill(); }
    // bells and hammer
    for (const sd of [-1, 1]) { ctx.save(); ctx.translate(sd * 72, -98); ctx.rotate(sd * 0.5 + (ring ? Math.sin(t * 80 + sd) * 0.04 * ring : 0));
        ctx.fillStyle = lg(ctx, -50, 0, 50, 0, [[0, '#4a4a52'], [0.35 + lx * 0.2, '#e8e8f0'], [0.7, '#9a9aa4'], [1, '#3a3a42']]); ctx.beginPath(); ctx.arc(0, 0, 50, Math.PI, 0); ctx.closePath(); ctx.fill(); ctx.strokeStyle = '#1e1e24'; ctx.lineWidth = 3; ctx.stroke();
        ctx.fillStyle = '#2a2a30'; ctx.fillRect(-6, -2, 12, 30); ctx.restore(); }
    ctx.strokeStyle = '#c8c8d0'; ctx.lineWidth = 7; ctx.beginPath(); ctx.arc(0, -124, 40, Math.PI * 1.1, Math.PI * 1.9); ctx.stroke();
    const hm = ring ? Math.sin(t * 95) * 0.6 * ring : 0; ctx.save(); ctx.translate(0, -100); ctx.rotate(hm); ctx.fillStyle = '#2a2a30'; ctx.fillRect(-3, -50, 6, 50); ctx.beginPath(); ctx.arc(0, -52, 9, 0, TAU); ctx.fill(); ctx.restore();
    ctx.fillStyle = lg(ctx, -120, 0, 120, 0, [[0, shade(bodyC, 0.6)], [0.4 + lx * 0.25, tint(bodyC, 0.25)], [0.75, bodyC], [1, shade(bodyC, 0.7)]]); ctx.beginPath(); ctx.arc(0, 0, 118, 0, TAU); ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.35)'; ctx.lineWidth = 5; ctx.beginPath(); ctx.arc(0, 0, 112, -2.4 + lx, -1.2 + lx); ctx.stroke();
    ctx.fillStyle = lg(ctx, 0, -110, 0, 110, [[0, '#d8d8e0'], [0.5, '#8a8a94'], [1, '#e8e8f0']]); ctx.beginPath(); ctx.arc(0, 0, 104, 0, TAU); ctx.fill();   // chrome bezel
    // dial
    const dialC = o.glow ? '#e8f0dc' : '#f2ead8';
    ctx.fillStyle = rg(ctx, -20, -30, 4, 100, [[0, dialC], [1, shade(dialC, 0.18)]]); ctx.beginPath(); ctx.arc(0, 0, 94, 0, TAU); ctx.fill();
    ctx.fillStyle = '#1a1410'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.font = '700 26px Inter';
    for (let k = 1; k <= 12; k++) { const a = k / 12 * TAU - Math.PI / 2; ctx.fillText(String(k), Math.cos(a) * 72, Math.sin(a) * 72); }
    for (let k = 0; k < 60; k++) { const a = k / 60 * TAU, r0 = k % 5 ? 86 : 82; ctx.strokeStyle = '#1a1410'; ctx.lineWidth = k % 5 ? 1.5 : 3; ctx.beginPath(); ctx.moveTo(Math.cos(a) * r0, Math.sin(a) * r0); ctx.lineTo(Math.cos(a) * 92, Math.sin(a) * 92); ctx.stroke(); }
    if (o.glow) { ctx.fillStyle = 'rgba(150,255,170,0.35)'; for (let k = 1; k <= 12; k++) { const a = k / 12 * TAU - Math.PI / 2; ctx.beginPath(); ctx.arc(Math.cos(a) * 58, Math.sin(a) * 58, 4, 0, TAU); ctx.fill(); } }
    // hands (with motion blur trails when spinning)
    const hand = (ang, len, w, c, blur) => { const n = blur > 0.01 ? 7 : 1; for (let i = 0; i < n; i++) { const a = ang - i * blur * 0.12; ctx.save(); ctx.rotate(a); ctx.globalAlpha = i ? 0.35 * (1 - i / n) : 1; ctx.fillStyle = c;
        ctx.beginPath(); ctx.moveTo(-w, 14); ctx.lineTo(-w * 0.6, -len); ctx.lineTo(0, -len - 10); ctx.lineTo(w * 0.6, -len); ctx.lineTo(w, 14); ctx.closePath(); ctx.fill(); ctx.restore(); } ctx.globalAlpha = 1; };
    const spin = o.spin ?? 0;
    hand(h / 12 * TAU, 46, 7, '#14100c', spin * 0.3); hand(m / 60 * TAU, 70, 5, '#14100c', spin);
    ctx.save(); ctx.rotate((o.alarm ?? 6.5) / 12 * TAU); ctx.strokeStyle = '#a8862a'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, -52); ctx.stroke(); ctx.restore();
    if (o.sec != null) { ctx.save(); ctx.rotate(o.sec / 60 * TAU); ctx.strokeStyle = '#b81e1e'; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(0, 18); ctx.lineTo(0, -82); ctx.stroke(); ctx.restore(); }
    ctx.fillStyle = '#2a2018'; ctx.beginPath(); ctx.arc(0, 0, 7, 0, TAU); ctx.fill();
    // glass: a curved highlight + the lamp/moon reflection
    ctx.fillStyle = 'rgba(255,255,255,0.16)'; ctx.beginPath(); ctx.ellipse(-30 + lx * 20, -40, 54, 24, -0.6, 0, TAU); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.45)'; ctx.beginPath(); ctx.ellipse(-46 + lx * 20, -52, 16, 6, -0.6, 0, TAU); ctx.fill();
    ctx.restore();
}
// the clock time used by the film: one sleepless night (11 pm .. 6:30 am) compressed onto the first 10 s, then hours
// race. Returns {h, m, spin}
function ffNightClock(t) {
    const k = smooth(span(t, 0.2, 9.8)) * 7.5 + 23, mins = k * 60 + 60 * 8 * easeIn(span(t, 3.43, 10.2), 1.4);
    const h = (mins / 60) % 12, m = mins % 60; const spin = clamp((mins - (k * 60)) / 400) + (t < 3.43 ? 0.4 * smooth(span(t, 1.6, 3.4)) : 0);
    return { h, m, spin: clamp(spin) };
}
// bedside lamp: a fabric shade on a ceramic base; k = on (0..1)
function ffLamp(ctx, x, y, s, t, k = 1, o = {}) {
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    ctx.fillStyle = lg(ctx, -50, 0, 50, 0, [[0, '#5a4a3a'], [0.45, '#c8b08a'], [1, '#4a3a2a']]); ctx.beginPath(); ctx.moveTo(-30, 0); ctx.quadraticCurveTo(-70, -80, -24, -150); ctx.lineTo(24, -150); ctx.quadraticCurveTo(70, -80, 30, 0); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#2a2018'; ctx.fillRect(-6, -190, 12, 44);
    const sc = o.shade || '#e8d4a8'; ctx.fillStyle = k > 0.05 ? lg(ctx, -110, 0, 110, 0, [[0, col(mix(sc, '#ffb060', 0.4), 0.95)], [0.5, col(mix(sc, '#fff0c8', 0.6 * k))], [1, col(mix(sc, '#a06030', 0.4))]]) : lg(ctx, -110, 0, 110, 0, [[0, shade(sc, 0.65)], [1, shade(sc, 0.8)]]);
    ctx.beginPath(); ctx.moveTo(-70, -320); ctx.lineTo(70, -320); ctx.lineTo(110, -180); ctx.lineTo(-110, -180); ctx.closePath(); ctx.fill(); ctx.strokeStyle = 'rgba(60,40,20,0.5)'; ctx.lineWidth = 3; ctx.stroke();
    for (let i = -4; i <= 4; i++) { ctx.strokeStyle = 'rgba(80,50,20,0.18)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(i * 15, -320); ctx.lineTo(i * 24, -180); ctx.stroke(); }
    ctx.restore();
    if (k > 0.02) { glow(ctx, x, y - 200 * s, 520 * s, '#ffb468', 0.55 * k); glow(ctx, x, y - 170 * s, 120 * s, '#fff0c8', 0.5 * k);
        ctx.save(); ctx.globalCompositeOperation = 'screen'; ctx.fillStyle = lg(ctx, 0, y - 180 * s, 0, y + 80 * s, [[0, `rgba(255,190,110,${0.35 * k})`], [1, 'rgba(255,190,110,0)']]); ctx.beginPath(); ctx.moveTo(x - 110 * s, y - 180 * s); ctx.lineTo(x + 110 * s, y - 180 * s); ctx.lineTo(x + 260 * s, y + 80 * s); ctx.lineTo(x - 260 * s, y + 80 * s); ctx.closePath(); ctx.fill(); ctx.restore(); }
}
function ffCrucifix(ctx, x, y, s) { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.fillStyle = lg(ctx, -10, 0, 10, 0, [[0, '#2a1a10'], [0.5, '#5a3a22'], [1, '#1e1208']]); ctx.fillRect(-9, -90, 18, 200); ctx.fillRect(-60, -50, 120, 18);
    ctx.fillStyle = '#c8a860'; ctx.beginPath(); ctx.moveTo(0, -44); ctx.lineTo(-42, -40); ctx.lineTo(-42, -36); ctx.lineTo(-4, -32); ctx.lineTo(-6, 40); ctx.lineTo(0, 60); ctx.lineTo(6, 40); ctx.lineTo(4, -32); ctx.lineTo(42, -36); ctx.lineTo(42, -40); ctx.closePath(); ctx.fill(); ellipse(ctx, 0, -54, 7, 8); ctx.fill(); ctx.restore(); }
// a framed picture: o.kind 'madonna' | 'photo' (with a fn to paint the content) | 'landscape'
function ffFrame(ctx, x, y, w, h, o = {}) {
    const fw = o.fw ?? 18, fc = o.frame || '#6a4a24';
    ctx.save(); if (o.oval) { ctx.fillStyle = lg(ctx, x - w / 2, y, x + w / 2, y, [[0, shade(fc, 0.5)], [0.4, tint(fc, 0.3)], [1, shade(fc, 0.55)]]); ellipse(ctx, x, y, w / 2 + fw, h / 2 + fw); ctx.fill(); ctx.strokeStyle = 'rgba(0,0,0,0.5)'; ctx.lineWidth = 2; ctx.stroke(); ellipse(ctx, x, y, w / 2, h / 2); ctx.clip(); }
    else { ctx.fillStyle = lg(ctx, x - w / 2 - fw, y, x + w / 2 + fw, y, [[0, shade(fc, 0.5)], [0.4, tint(fc, 0.3)], [1, shade(fc, 0.55)]]); ctx.fillRect(x - w / 2 - fw, y - h / 2 - fw, w + fw * 2, h + fw * 2); ctx.strokeStyle = 'rgba(0,0,0,0.5)'; ctx.lineWidth = 2; ctx.strokeRect(x - w / 2 - fw, y - h / 2 - fw, w + fw * 2, h + fw * 2); ctx.beginPath(); ctx.rect(x - w / 2, y - h / 2, w, h); ctx.clip(); }
    if (o.paint) o.paint(ctx, x, y, w, h);
    else if (o.kind === 'madonna') { ctx.fillStyle = lg(ctx, 0, y - h / 2, 0, y + h / 2, [[0, '#c8a050'], [1, '#6a4a20']]); ctx.fillRect(x - w / 2, y - h / 2, w, h);
        ctx.fillStyle = '#2a3a7a'; ctx.beginPath(); ctx.moveTo(x, y - h * 0.3); ctx.quadraticCurveTo(x + w * 0.42, y, x + w * 0.36, y + h / 2); ctx.lineTo(x - w * 0.36, y + h / 2); ctx.quadraticCurveTo(x - w * 0.42, y, x, y - h * 0.3); ctx.fill();
        ctx.fillStyle = '#e8c8a8'; ellipse(ctx, x, y - h * 0.18, w * 0.13, h * 0.1); ctx.fill(); ctx.strokeStyle = '#f8e090'; ctx.lineWidth = 4; ellipse(ctx, x, y - h * 0.2, w * 0.22, h * 0.16); ctx.stroke(); }
    else { ctx.fillStyle = lg(ctx, 0, y - h / 2, 0, y + h / 2, [[0, '#8aa0b8'], [0.6, '#c8b890'], [1, '#5a6a3a']]); ctx.fillRect(x - w / 2, y - h / 2, w, h); }
    ctx.fillStyle = 'rgba(255,255,255,0.08)'; ctx.beginPath(); ctx.moveTo(x - w / 2, y - h / 2); ctx.lineTo(x, y - h / 2); ctx.lineTo(x - w / 2, y + h * 0.1); ctx.fill();
    ctx.restore();
}
// wooden shutters (persiane) with light leaking through the slats; returns nothing. o.light: '#a9bcff' moon | '#ffd9a8' dawn
function ffShutters(ctx, x, y, w, h, t, o = {}) {
    const lc = o.light || '#a9bcff', k = o.k ?? 1, open = o.open ?? 0;
    ctx.fillStyle = '#1a1410'; ctx.fillRect(x - 20, y - 20, w + 40, h + 40);
    ctx.fillStyle = col(lc, 0.9 * k); ctx.fillRect(x, y, w, h);
    for (const sd of [0, 1]) { const px = x + sd * w / 2, pw = w / 2 * (1 - open * 0.8); const sx = sd ? x + w - pw : x;
        ctx.fillStyle = o.wood || '#4a5a3a'; ctx.fillRect(sx, y, pw, h); ctx.strokeStyle = 'rgba(0,0,0,0.45)'; ctx.lineWidth = 3; ctx.strokeRect(sx + 3, y + 3, pw - 6, h - 6);
        for (let yy = y + 16; yy < y + h - 10; yy += 22) { ctx.fillStyle = col(lc, 0.75 * k); ctx.fillRect(sx + 12, yy, pw - 24, 5); ctx.fillStyle = 'rgba(0,0,0,0.35)'; ctx.fillRect(sx + 12, yy + 5, pw - 24, 4); } }
}
// the slatted light thrown across a wall/floor: n bars, a parallelogram fan
function ffSlats(ctx, x0, y0, x1, y1, w, n, c, a, skew = 0.6) {
    ctx.save(); ctx.globalCompositeOperation = 'screen';
    for (let i = 0; i < n; i++) { const u = i / n, yy0 = lerp(y0, y1, u), yy1 = yy0 + (y1 - y0) / n * 0.45;
        ctx.fillStyle = col(c, a * (0.7 + 0.3 * Math.sin(i * 1.7))); ctx.beginPath(); ctx.moveTo(x0, yy0); ctx.lineTo(x0 + w, yy0 + w * skew); ctx.lineTo(x0 + w, yy1 + w * skew); ctx.lineTo(x0, yy1); ctx.closePath(); ctx.fill(); }
    ctx.restore();
}
// the moka pot and a cup
function ffMoka(ctx, x, y, s, t, steam = 1) { ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    ctx.fillStyle = lg(ctx, -50, 0, 50, 0, [[0, '#4a4a50'], [0.35, '#d8d8e0'], [1, '#3a3a40']]);
    ctx.beginPath(); ctx.moveTo(-44, 0); ctx.lineTo(-30, -70); ctx.lineTo(30, -70); ctx.lineTo(44, 0); ctx.closePath(); ctx.fill(); ctx.fillRect(-26, -80, 52, 10);
    ctx.beginPath(); ctx.moveTo(-30, -80); ctx.lineTo(-40, -150); ctx.lineTo(40, -150); ctx.lineTo(30, -80); ctx.closePath(); ctx.fill(); ctx.fillStyle = '#1a1a1e'; ctx.fillRect(38, -140, 30, 12); ctx.fillRect(60, -140, 10, 60); ctx.beginPath(); ctx.moveTo(-40, -150); ctx.lineTo(-60, -140); ctx.lineTo(-40, -136); ctx.fill();
    ctx.fillStyle = '#1a1a1e'; ellipse(ctx, 0, -158, 30, 8); ctx.fill(); ctx.restore();
    if (steam) ttSmoke(ctx, t, x - 50 * s, y - 160 * s, '#e8e4dc', 0.18 * steam, 5, 6, 160 * s, 0.6);
}
function ffCup(ctx, x, y, s, rot = 0) { ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s); ctx.fillStyle = '#f2ede2'; ellipse(ctx, 0, 6, 60, 12); ctx.fill(); ctx.strokeStyle = 'rgba(0,0,0,0.25)'; ctx.lineWidth = 2; ctx.stroke();
    ctx.fillStyle = lg(ctx, -40, 0, 40, 0, [[0, '#a8a296'], [0.4, '#fbf8f0'], [1, '#9a9488']]); ctx.beginPath(); ctx.moveTo(-36, -50); ctx.quadraticCurveTo(-38, 0, -20, 4); ctx.lineTo(20, 4); ctx.quadraticCurveTo(38, 0, 36, -50); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = '#d8d2c4'; ctx.lineWidth = 7; ctx.beginPath(); ctx.arc(44, -28, 14, -1.4, 1.4); ctx.stroke(); ctx.fillStyle = '#3a1e10'; ellipse(ctx, 0, -50, 34, 7); ctx.fill(); ctx.fillStyle = '#7a4a28'; ellipse(ctx, -6, -51, 20, 3); ctx.fill(); ctx.restore(); }
