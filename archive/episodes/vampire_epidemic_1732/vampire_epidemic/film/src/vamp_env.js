// ============================================================================
// THE VAMPIRE EPIDEMIC — 1732 · environments & props
// Hand-drawn gothic look: inked silhouettes, rim light from the moon, warm torch pools, layered fog.
// Every set has a far / mid / near layer so the camera can parallax through it.
// ============================================================================
'use strict';
const CACHE = {};
function cached(key, w, h, fn) { if (CACHE[key]) return CACHE[key]; const c = mkCanvas(w, h); fn(c.getContext('2d'), w, h); return CACHE[key] = c; }
const MOON_RED = ['#ffd2a8', '#ff6a3a', '#b8141c', '#4a0208'];
const MOON_PALE = ['#fbfaf2', '#dfe4f2', '#9aa6c8', '#3a4266'];

// ---------------------------------------------------------------- sky
function moonSprite(red) {
    const k = red > 0.5 ? 'r' : 'p';
    return cached('moon' + k, 512, 512, (x, w) => {
        const C = red > 0.5 ? MOON_RED : MOON_PALE, r = 250;
        const g = x.createRadialGradient(w / 2 - 60, w / 2 - 70, 20, w / 2, w / 2, r);
        g.addColorStop(0, C[0]); g.addColorStop(0.45, C[1]); g.addColorStop(0.85, C[2]); g.addColorStop(1, C[3]);
        x.fillStyle = g; ellipse(x, w / 2, w / 2, r, r); x.fill();
        x.save(); ellipse(x, w / 2, w / 2, r, r); x.clip(); x.filter = 'blur(10px)';
        const rr = rngFrom(red > 0.5 ? 66 : 67);
        const seas = [[-60, -70, 90, 60], [40, -20, 70, 80], [-20, 70, 110, 50], [90, 80, 40, 40], [-110, 20, 40, 70]];
        seas.forEach(([dx, dy, a, b]) => { x.fillStyle = red > 0.5 ? 'rgba(110,10,16,0.2)' : 'rgba(70,80,120,0.18)'; ellipse(x, w / 2 + dx, w / 2 + dy, a, b, rr() * 3); x.fill(); });
        x.filter = 'blur(1.5px)';
        for (let i = 0; i < 26; i++) { const cx = w / 2 + (rr() - 0.5) * 420, cy = w / 2 + (rr() - 0.5) * 420, cr = 3 + rr() * 10;
            x.fillStyle = red > 0.5 ? 'rgba(80,0,10,0.22)' : 'rgba(60,70,110,0.18)'; ellipse(x, cx, cy, cr, cr); x.fill();
            x.fillStyle = red > 0.5 ? 'rgba(255,200,160,0.14)' : 'rgba(255,255,255,0.2)'; ellipse(x, cx - cr * 0.3, cy - cr * 0.3, cr * 0.5, cr * 0.5); x.fill(); }
        x.filter = 'none';
        // terminator shading for volume
        const sg = x.createRadialGradient(w / 2 - 90, w / 2 - 90, 60, w / 2, w / 2, r * 1.05); sg.addColorStop(0, 'rgba(0,0,0,0)'); sg.addColorStop(0.75, 'rgba(0,0,0,0.05)'); sg.addColorStop(1, 'rgba(0,0,0,0.45)');
        x.fillStyle = sg; x.fillRect(0, 0, w, w);
        x.restore();
    });
}
// clouds: painted cumulus banks, dark bodies, moon-rimmed tops
function cloudSprite(seed, red) {
    return cached('cloud' + seed + (red ? 'r' : 'b'), 1400, 460, (x, w, h) => {
        const r = rngFrom(seed * 13 + 5);
        const body = red ? [60, 12, 22] : [26, 28, 54], lit = red ? [255, 120, 90] : [190, 205, 255];
        const puffs = []; for (let i = 0; i < 30; i++) { const u = i / 29; puffs.push([90 + u * (w - 180) + (r() - 0.5) * 70, h * 0.64 - Math.sin(u * Math.PI) * (50 + r() * 100) - r() * 50, 46 + r() * 86]); }
        x.filter = 'blur(3px)';
        // rim (moonlit tops)
        puffs.forEach(([px, py, pr]) => { const g = x.createRadialGradient(px - pr * 0.2, py - pr * 0.5, pr * 0.1, px, py, pr); g.addColorStop(0, `rgba(${lit},0.55)`); g.addColorStop(1, `rgba(${lit},0)`); x.fillStyle = g; ellipse(x, px, py - 6, pr * 1.05, pr * 0.85); x.fill(); });
        // bodies with inner shading
        puffs.forEach(([px, py, pr]) => { const g = x.createRadialGradient(px, py - pr * 0.4, pr * 0.2, px, py + pr * 0.2, pr); g.addColorStop(0, `rgba(${body.map(v => Math.min(255, v * 1.9))},0.98)`); g.addColorStop(1, `rgba(${body},1)`); x.fillStyle = g; ellipse(x, px + 3, py + 5, pr * 0.96, pr * 0.76); x.fill(); });
        for (let i = 0; i < 14; i++) { x.fillStyle = `rgba(${body},0.9)`; ellipse(x, 140 + i / 13 * (w - 280), h * 0.66 + (r() - 0.5) * 16, 70 + r() * 60, 26 + r() * 16); x.fill(); }
        x.filter = 'none';
        const g = x.createLinearGradient(0, h * 0.35, 0, h); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,0.55)');
        x.globalCompositeOperation = 'source-atop'; x.fillStyle = g; x.fillRect(0, 0, w, h);
        // wispy tails
        x.globalCompositeOperation = 'destination-out'; for (let i = 0; i < 40; i++) { x.fillStyle = 'rgba(0,0,0,0.25)'; ellipse(x, r() * w, h * 0.78 + r() * 60, 30 + r() * 80, 6 + r() * 10); x.fill(); }
    });
}
// o: top, mid, bot, moon {x,y,r,red,glow}, stars, clouds [ [seed, x, y, scale, speed, alpha] ]
function vSky(ctx, t, o = {}) {
    const red = o.red ?? 0;
    const g = ctx.createLinearGradient(0, -600, 0, H + 300);
    g.addColorStop(0, o.top || (red > 0.5 ? '#0c0206' : '#03040c')); g.addColorStop(0.5, o.mid || (red > 0.5 ? '#3a0712' : '#121636')); g.addColorStop(1, o.bot || (red > 0.5 ? '#6e1818' : '#2a2a52'));
    ctx.fillStyle = g; ctx.fillRect(-1500, -1500, W + 3000, H + 3000);
    if ((o.stars ?? 1) > 0) { ctx.save(); ctx.globalAlpha = 0.75 * (o.stars ?? 1); for (let i = 0; i < 2; i++) ctx.drawImage(TEX.stars, -400 + i * 1400, -500); ctx.restore();
        for (let i = 0; i < 26; i++) { const tw = 0.5 + 0.5 * Math.sin(t * (2 + hash(i) * 3) + i); glow(ctx, hash(i * 3.3) * W * 1.4 - 150, hash(i * 7.1) * H * 0.55 - 200, 6 + hash(i) * 8, '#dfe6ff', 0.5 * tw * (o.stars ?? 1)); } }
    const m = o.moon;
    if (m) {
        const mr = m.r, pul = 1 + 0.04 * Math.sin(t * 1.3);
        glow(ctx, m.x, m.y, mr * 9 * pul, red > 0.5 ? '#9a0f14' : '#4a5a9a', 0.55 * (m.glow ?? 1));
        glow(ctx, m.x, m.y, mr * 4.2, red > 0.5 ? '#ff4a2a' : '#aab8ff', 0.45 * (m.glow ?? 1));
        glow(ctx, m.x, m.y, mr * 2.0, red > 0.5 ? '#ffb08a' : '#ffffff', 0.35 * (m.glow ?? 1));
        ctx.drawImage(moonSprite(red), m.x - mr * 1.024, m.y - mr * 1.024, mr * 2.048, mr * 2.048);
    }
    (o.clouds || []).forEach(([seed, x, y, s, sp, a]) => {
        const sprt = cloudSprite(seed, red > 0.5), xx = x + t * sp;
        ctx.save(); ctx.globalAlpha = a ?? 1; ctx.drawImage(sprt, xx - 700 * s, y - 210 * s, 1400 * s, 420 * s); ctx.restore();
    });
}

// ---------------------------------------------------------------- land
// rolling hills with forest edge; fade = atmospheric tint 0..1
function hills(ctx, y, seed, color, o = {}) {
    const r = rngFrom(seed), amp = o.amp ?? 90, x0 = o.x0 ?? -1200, x1 = o.x1 ?? W + 1200;
    ctx.fillStyle = color; ctx.beginPath(); ctx.moveTo(x0, H + 2000);
    const ph = r() * 10, f1 = 0.003 + r() * 0.002, f2 = 0.011 + r() * 0.006;
    for (let x = x0; x <= x1; x += 14) {
        let yy = y - Math.sin(x * f1 + ph) * amp - Math.sin(x * f2 + ph * 2) * amp * 0.25;
        if (o.trees) { const tr = hash(Math.floor(x / 14) + seed * 31); if (tr > 0.35) yy -= (o.trees * (0.5 + tr)) * (Math.floor(x / 14) % 2 ? 1 : 0.55); }
        ctx.lineTo(x, yy);
    }
    ctx.lineTo(x1, H + 2000); ctx.closePath(); ctx.fill();
    if (o.rim) { ctx.strokeStyle = o.rim; ctx.lineWidth = 2; ctx.stroke(); }
}
// pine silhouette
function pine(ctx, x, y, h, color, sway = 0) {
    ctx.fillStyle = color; ctx.beginPath(); ctx.moveTo(x + sway, y - h);
    for (let i = 1; i <= 5; i++) { const u = i / 5, w = h * 0.22 * u + 6; ctx.lineTo(x + w + sway * (1 - u), y - h + u * h * 0.92); ctx.lineTo(x + w * 0.45 + sway * (1 - u), y - h + u * h * 0.92 - h * 0.05); }
    for (let i = 5; i >= 1; i--) { const u = i / 5, w = h * 0.22 * u + 6; ctx.lineTo(x - w * 0.45 + sway * (1 - u), y - h + u * h * 0.92 - h * 0.05); ctx.lineTo(x - w + sway * (1 - u), y - h + u * h * 0.92); }
    ctx.closePath(); ctx.fill(); ctx.fillRect(x - h * 0.02, y - h * 0.1, h * 0.04, h * 0.12);
}
function forest(ctx, y, x0, x1, hmin, hmax, color, seed, t = 0) {
    const r = rngFrom(seed);
    for (let x = x0; x < x1; x += 22 + r() * 26) pine(ctx, x, y + r() * 20, hmin + r() * (hmax - hmin), color, Math.sin(t * 0.7 + x * 0.01) * 3);
}
function dirtGround(ctx, y, color = '#120c0c', seed = 3, o = {}) {
    const g = ctx.createLinearGradient(0, y - 40, 0, y + 900); g.addColorStop(0, o.top || '#1d1416'); g.addColorStop(1, color);
    ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(-1500, y); for (let x = -1500; x <= W + 1500; x += 60) ctx.lineTo(x, y + Math.sin(x * 0.01 + seed) * 10); ctx.lineTo(W + 1500, H + 2000); ctx.lineTo(-1500, H + 2000); ctx.fill();
    const r = rngFrom(seed);
    for (let i = 0; i < (o.n ?? 140); i++) { const px = -400 + r() * (W + 800), py = y + 10 + Math.pow(r(), 1.4) * 900, s = 3 + (py - y) * 0.03 * r();
        ctx.fillStyle = r() < 0.5 ? 'rgba(0,0,0,0.35)' : (o.lit || 'rgba(150,140,190,0.10)'); ellipse(ctx, px, py, s * 1.6, s * 0.7); ctx.fill(); }
    // grass tufts
    ctx.strokeStyle = o.grass || '#0b0a10'; ctx.lineWidth = 2.2;
    for (let i = 0; i < (o.tufts ?? 60); i++) { const px = -300 + r() * (W + 600), py = y + r() * 600; for (let k = 0; k < 5; k++) { ctx.beginPath(); ctx.moveTo(px + k * 3, py); ctx.quadraticCurveTo(px + k * 3 + (r() - 0.5) * 12, py - 12, px + k * 4 + (r() - 0.5) * 20, py - 16 - r() * 18); ctx.stroke(); } }
}

// ---------------------------------------------------------------- church (Serbian Orthodox: nave, apse, drum + dome, west bell tower)
// x = centre of nave, base = ground y, s = scale. o: lit 0..1, bell (swing angle), rim colour, col (silhouette colour), detail
function church(ctx, x, base, s, t, o = {}) {
    const c = o.col || '#090a16', rim = o.rim || 'rgba(170,185,255,0.55)', lit = o.lit ?? 0.8, red = o.red;
    ctx.save(); ctx.translate(x, base); ctx.scale(s, s);
    ctx.fillStyle = c; ctx.strokeStyle = rim; ctx.lineWidth = 3 / s;
    // apse (right)
    ctx.beginPath(); ctx.moveTo(240, 0); ctx.lineTo(240, -250); ctx.quadraticCurveTo(360, -250, 360, -120); ctx.lineTo(360, 0); ctx.fill();
    // nave with gable roof
    ctx.beginPath(); ctx.moveTo(-260, 0); ctx.lineTo(-260, -300); ctx.lineTo(0, -430); ctx.lineTo(260, -300); ctx.lineTo(260, 0); ctx.closePath(); ctx.fill();
    ctx.beginPath(); ctx.moveTo(-270, -296); ctx.lineTo(0, -432); ctx.lineTo(270, -296); ctx.stroke();
    // drum + dome + cross
    ctx.fillRect(-90, -600, 180, 200);
    ctx.beginPath(); ctx.moveTo(-104, -598); ctx.bezierCurveTo(-110, -700, -40, -760, 0, -790); ctx.bezierCurveTo(40, -760, 110, -700, 104, -598); ctx.closePath(); ctx.fill();
    ctx.beginPath(); ctx.moveTo(-104, -598); ctx.bezierCurveTo(-110, -700, -40, -760, 0, -790); ctx.stroke();
    ctx.fillRect(-5, -900, 10, 115); ctx.fillRect(-34, -870, 68, 9); ctx.fillRect(-22, -890, 44, 7); ctx.save(); ctx.translate(0, -815); ctx.rotate(-0.4); ctx.fillRect(-26, -4, 52, 8); ctx.restore();
    // bell tower (left)
    const tx = -360;
    ctx.fillRect(tx - 90, -820, 180, 820);
    ctx.beginPath(); ctx.moveTo(tx - 110, -820); ctx.lineTo(tx + 110, -820); ctx.lineTo(tx + 80, -860); ctx.bezierCurveTo(tx + 90, -960, tx + 20, -1000, tx, -1060); ctx.bezierCurveTo(tx - 20, -1000, tx - 90, -960, tx - 80, -860); ctx.closePath(); ctx.fill();
    ctx.beginPath(); ctx.moveTo(tx + 80, -860); ctx.bezierCurveTo(tx + 90, -960, tx + 20, -1000, tx, -1060); ctx.stroke();
    ctx.fillRect(tx - 5, -1180, 10, 125); ctx.fillRect(tx - 34, -1150, 68, 9); ctx.fillRect(tx - 22, -1170, 44, 7); ctx.save(); ctx.translate(tx, -1090); ctx.rotate(-0.4); ctx.fillRect(-26, -4, 52, 8); ctx.restore();
    ctx.beginPath(); ctx.moveTo(tx + 90, -820); ctx.lineTo(tx + 90, 0); ctx.stroke();
    // belfry arch (the bell is visible inside, swinging)
    const bx = tx, by = -720;
    ctx.save(); archPath(ctx, bx, by + 120, 110, 180);
    const bg = ctx.createLinearGradient(0, by - 60, 0, by + 120); bg.addColorStop(0, red ? '#7a1a1a' : '#2a3058'); bg.addColorStop(1, red ? '#3a0a0c' : '#151a36');
    ctx.fillStyle = bg; ctx.fill(); ctx.clip();
    if (o.bellLight) glow(ctx, bx, by + 20, 160, '#ffb050', 0.5 * o.bellLight);
    ctx.translate(bx, by - 52); ctx.rotate(o.bell || 0);
    ctx.fillStyle = '#05050a'; ctx.beginPath(); ctx.moveTo(-14, 0); ctx.lineTo(14, 0); ctx.bezierCurveTo(30, 20, 34, 60, 46, 92); ctx.lineTo(-46, 92); ctx.bezierCurveTo(-34, 60, -30, 20, -14, 0); ctx.fill();
    ellipse(ctx, 0, 100, 8, 8); ctx.fill();
    ctx.restore();
    // windows: tall arched, warm when lit
    const win = (wx, wy, ww, wh, k) => {
        const f = lit * (0.8 + 0.2 * fbm(t * 2.5 + k, k));
        ctx.save(); archPath(ctx, wx, wy, ww, wh);
        if (f > 0.02) { const g = ctx.createLinearGradient(0, wy - wh, 0, wy); g.addColorStop(0, col('#ffd28a', f)); g.addColorStop(1, col('#c8641e', f)); ctx.fillStyle = g; } else ctx.fillStyle = '#14162a';
        ctx.fill(); ctx.strokeStyle = c; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(wx, wy - wh); ctx.lineTo(wx, wy); ctx.stroke(); ctx.restore();
        if (f > 0.02) glow(ctx, wx, wy - wh / 2, ww * 3, '#ff9d45', 0.35 * f);
    };
    win(-150, -110, 46, 120, 1); win(-50, -110, 46, 120, 2); win(50, -110, 46, 120, 3); win(150, -110, 46, 120, 4); win(300, -90, 36, 100, 5);
    for (let i = 0; i < 4; i++) win(-60 + i * 40, -440, 22, 70, 6 + i);
    win(tx, -300, 40, 110, 9);
    // door
    ctx.fillStyle = '#05040a'; archPath(ctx, -0, 0, 90, 160); ctx.fill();
    if (o.doorLight) { ctx.save(); archPath(ctx, 0, 0, 90, 160); ctx.fillStyle = col('#ffb050', o.doorLight); ctx.fill(); ctx.restore(); glow(ctx, 0, -60, 240, '#ff9a40', 0.4 * o.doorLight); }
    ctx.restore();
}

// ---------------------------------------------------------------- village house: whitewashed wattle & daub, timber frame, steep thatch
// o: lit (window), shut (0 open .. 1 closed shutters), moon (rim side +1 right), plaster colour, door, smoke
function house(ctx, x, base, w, h, seed, t, o = {}) {
    const r = rngFrom(seed * 17 + 3), roofH = h * (0.9 + r() * 0.3), over = 34;
    const plaster = o.plaster || '#3c3f5a', dark = o.dark || '#1b1c30', roof = o.roof || '#1a1512', rimc = o.rim || 'rgba(180,195,255,0.5)';
    ctx.save(); ctx.translate(x, base);
    // wall
    const g = ctx.createLinearGradient(-w / 2, 0, w / 2, 0); g.addColorStop(0, dark); g.addColorStop(0.6, plaster); g.addColorStop(1, col(mix(plaster, '#ffffff', 0.08)));
    ctx.fillStyle = g; ctx.fillRect(-w / 2, -h, w, h);
    // daub stains + timber frame
    for (let i = 0; i < 10; i++) { ctx.fillStyle = `rgba(0,0,0,${0.06 + r() * 0.08})`; ellipse(ctx, -w / 2 + r() * w, -r() * h, 10 + r() * 30, 6 + r() * 20); ctx.fill(); }
    ctx.fillStyle = '#120d0c'; ctx.fillRect(-w / 2, -h, 12, h); ctx.fillRect(w / 2 - 12, -h, 12, h); ctx.fillRect(-w / 2, -h, w, 12); ctx.fillRect(-w / 2, -16, w, 16);
    if (w > 220) { ctx.fillRect(-6, -h, 12, h); ctx.save(); ctx.lineWidth = 9; ctx.strokeStyle = '#120d0c'; ctx.beginPath(); ctx.moveTo(-w / 2 + 10, -14); ctx.lineTo(-10, -h + 12); ctx.moveTo(w / 2 - 10, -14); ctx.lineTo(10, -h + 12); ctx.stroke(); ctx.restore(); }
    // window
    const wx = (o.winX ?? (r() < 0.5 ? -w * 0.25 : w * 0.25)), wy = -h * 0.6, ww = 56, wh = 62, lit = o.lit ?? (r() < 0.6 ? 0.8 : 0);
    const f = lit * (0.82 + 0.18 * fbm(t * 3 + seed, seed));
    ctx.fillStyle = f > 0.02 ? col(mix('#c8641e', '#ffd890', f), 1) : '#0a0a14'; ctx.fillRect(wx - ww / 2, wy - wh / 2, ww, wh);
    if (o.shadowAt) o.shadowAt(ctx, wx, wy, ww, wh);
    ctx.strokeStyle = '#120d0c'; ctx.lineWidth = 6; ctx.strokeRect(wx - ww / 2, wy - wh / 2, ww, wh); ctx.beginPath(); ctx.moveTo(wx, wy - wh / 2); ctx.lineTo(wx, wy + wh / 2); ctx.moveTo(wx - ww / 2, wy); ctx.lineTo(wx + ww / 2, wy); ctx.stroke();
    if (f > 0.02) glow(ctx, wx, wy, 150, '#ff9a40', 0.45 * f);
    // shutters: swing from open (flat against the wall) to closed
    const sh = clamp(o.shut ?? 0);
    [-1, 1].forEach(s => { const a = (1 - sh) * Math.PI * 0.5, sw = Math.cos(a) * ww / 2 + 2;
        ctx.fillStyle = '#2a1c14'; ctx.strokeStyle = '#0a0606'; ctx.lineWidth = 2.5;
        const x0 = wx + s * ww / 2, x1 = x0 - s * sw, xo = x0 + s * Math.max(0, ww / 2 * (1 - Math.cos(a))) * 0.9;
        const xx0 = Math.min(x0, sh > 0.98 ? x1 : xo), xx1 = Math.max(x0, sh > 0.98 ? x1 : xo);
        if (sh > 0.02 || true) { const left = sh > 0.5 ? Math.min(x0, x1) : Math.min(x0, xo), right = sh > 0.5 ? Math.max(x0, x1) : Math.max(x0, xo);
            const ww2 = Math.max(6, right - left); ctx.fillRect(left, wy - wh / 2 - 4, ww2, wh + 8); ctx.strokeRect(left, wy - wh / 2 - 4, ww2, wh + 8);
            ctx.beginPath(); ctx.moveTo(left, wy - wh / 4); ctx.lineTo(left + ww2, wy - wh / 4); ctx.moveTo(left, wy + wh / 4); ctx.lineTo(left + ww2, wy + wh / 4); ctx.stroke(); } });
    // door
    if (o.door !== false) { const dx = -wx * 0.9, dw = 64, dh = Math.min(140, h * 0.72);
        ctx.fillStyle = '#1a120c'; ctx.fillRect(dx - dw / 2, -dh, dw, dh); ctx.strokeStyle = '#0a0606'; ctx.lineWidth = 3; ctx.strokeRect(dx - dw / 2, -dh, dw, dh);
        for (let i = 1; i < 4; i++) { ctx.beginPath(); ctx.moveTo(dx - dw / 2 + i * dw / 4, -dh); ctx.lineTo(dx - dw / 2 + i * dw / 4, 0); ctx.stroke(); }
        if (o.garlic) { ctx.strokeStyle = '#d8d0b8'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(dx - 20, -dh - 4); ctx.quadraticCurveTo(dx, -dh + 30, dx + 20, -dh - 4); ctx.stroke(); for (let i = 0; i < 5; i++) { ctx.fillStyle = '#ece6d2'; ellipse(ctx, dx - 16 + i * 8, -dh + 10 + Math.sin(i / 4 * Math.PI) * 12, 5, 6); ctx.fill(); } }
        if (o.doorCross) { ctx.fillStyle = '#b8883a'; ctx.fillRect(dx - 3, -dh + 20, 6, 40); ctx.fillRect(dx - 14, -dh + 32, 28, 6); } }
    // steep thatched roof with overhang, chimney
    ctx.fillStyle = roof; ctx.beginPath(); ctx.moveTo(-w / 2 - over, -h + 6); ctx.lineTo(-w * 0.08, -h - roofH); ctx.lineTo(w * 0.08, -h - roofH); ctx.lineTo(w / 2 + over, -h + 6); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = 'rgba(80,60,40,0.35)'; ctx.lineWidth = 2; for (let i = 0; i < 16; i++) { const u = i / 15; ctx.beginPath(); ctx.moveTo(lerp(-w / 2 - over, w / 2 + over, u), -h + 4); ctx.lineTo(lerp(-w * 0.08, w * 0.08, u), -h - roofH + 6); ctx.stroke(); }
    ctx.strokeStyle = 'rgba(0,0,0,0.5)'; for (let k = 1; k < 4; k++) { const yy = -h - roofH * k / 4; const hw = lerp(w / 2 + over, w * 0.08, k / 4); ctx.beginPath(); ctx.moveTo(-hw, yy + 6); ctx.lineTo(hw, yy + 6); ctx.stroke(); }
    ctx.strokeStyle = rimc; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(w * 0.08, -h - roofH); ctx.lineTo(w / 2 + over, -h + 6); ctx.stroke();
    if (o.chimney !== false) { const cx = w * 0.22; ctx.fillStyle = '#16120f'; ctx.fillRect(cx - 18, -h - roofH * 0.75, 36, roofH * 0.45); if (o.smoke ?? lit > 0) smokeWisp2(ctx, cx, -h - roofH * 0.75, t, 0.35, seed); }
    ctx.restore();
}
function smokeWisp2(ctx, x, y, t, a, seed) {
    for (let i = 0; i < 6; i++) { const age = ((t * 0.25 + i / 6 + hash(seed)) % 1); ctx.save(); ctx.globalAlpha = a * Math.sin(age * Math.PI);
        ctx.drawImage(fogSprite(), x - 40 - age * 60 + Math.sin(t + i) * 20, y - age * 260 - 40, 120 + age * 120, 90 + age * 80); ctx.restore(); }
}
function fence(ctx, x0, x1, y, h, seed, color = '#0c0a0c') {
    const r = rngFrom(seed); ctx.strokeStyle = color; ctx.fillStyle = color;
    for (let x = x0; x < x1; x += 34 + r() * 10) { ctx.lineWidth = 7; ctx.beginPath(); ctx.moveTo(x, y + 6); ctx.lineTo(x + (r() - 0.5) * 6, y - h - r() * 14); ctx.stroke(); }
    ctx.lineWidth = 5; for (let k = 0; k < 3; k++) { ctx.beginPath(); for (let x = x0; x < x1; x += 30) ctx.lineTo(x, y - h * (0.25 + k * 0.28) + Math.sin(x * 0.2 + k) * 5); ctx.stroke(); }
}
// village street: two rows of houses receding towards the church; o.shut, o.lit, o.gar
function villageRow(ctx, t, base, s, seed, o = {}) {
    const r = rngFrom(seed);
    const xs = o.xs || [-420, -60, 300, 660, 1020, 1380];
    xs.forEach((x, i) => { const w = (230 + r() * 120) * s, h = (190 + r() * 60) * s;
        house(ctx, x * s + (o.dx || 0), base + r() * 10, w, h, seed + i, t, Object.assign({}, o.houseOpt ? o.houseOpt(i) : {}, { plaster: o.plaster, dark: o.dark, roof: o.roof, rim: o.rim })); });
}

// ---------------------------------------------------------------- graveyard
// Serbian wooden grave cross: three bars with a small gable roof
function graveCross(ctx, x, y, s, tilt = 0, c = '#0a080c', o = {}) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(tilt); ctx.scale(s, s); ctx.fillStyle = c;
    ctx.fillRect(-9, -230, 18, 250); ctx.fillRect(-62, -170, 124, 16); ctx.fillRect(-34, -200, 68, 11);
    ctx.save(); ctx.translate(0, -100); ctx.rotate(-0.35); ctx.fillRect(-40, -6, 80, 12); ctx.restore();
    ctx.beginPath(); ctx.moveTo(-40, -228); ctx.lineTo(0, -262); ctx.lineTo(40, -228); ctx.lineTo(30, -222); ctx.lineTo(0, -246); ctx.lineTo(-30, -222); ctx.closePath(); ctx.fill();
    if (o.rim) { ctx.strokeStyle = o.rim; ctx.lineWidth = 2.5 / s; ctx.beginPath(); ctx.moveTo(9, -228); ctx.lineTo(9, 20); ctx.moveTo(62, -170); ctx.lineTo(62, -154); ctx.moveTo(40, -228); ctx.lineTo(0, -262); ctx.stroke(); }
    if (o.wreath) { ctx.strokeStyle = '#2a3a1e'; ctx.lineWidth = 7; ctx.beginPath(); ctx.arc(0, -162, 26, 0, TAU); ctx.stroke(); ctx.fillStyle = '#7a1a1a'; [0, 2, 4].forEach(a => { ellipse(ctx, Math.cos(a) * 26, -162 + Math.sin(a) * 26, 5, 5); ctx.fill(); }); }
    ctx.restore();
}
function mound(ctx, x, y, w, h, c = '#1a1214', o = {}) {
    const g = ctx.createLinearGradient(0, y - h, 0, y + 10); g.addColorStop(0, o.top || '#3a2a2a'); g.addColorStop(1, c);
    ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(x - w / 2, y + 6); ctx.bezierCurveTo(x - w * 0.4, y - h, x + w * 0.4, y - h, x + w / 2, y + 6); ctx.closePath(); ctx.fill();
    const r = rngFrom(Math.round(x * 3 + y)); for (let i = 0; i < 18; i++) { ctx.fillStyle = r() < 0.5 ? 'rgba(0,0,0,0.3)' : 'rgba(255,200,170,0.07)'; ellipse(ctx, x + (r() - 0.5) * w * 0.8, y - r() * h * 0.7, 4 + r() * 8, 3 + r() * 4); ctx.fill(); }
}
// a whole graveyard band: rows of crosses and mounds at a depth; s = scale
function graveRows(ctx, t, y, s, seed, o = {}) {
    const r = rngFrom(seed), n = o.n ?? 8, c = o.col || '#08070c';
    for (let i = 0; i < n; i++) { const x = (o.x0 ?? -200) + i * (o.dx ?? 190) * s + r() * 60 * s, tl = (r() - 0.5) * 0.25, ss = s * (0.7 + r() * 0.4);
        mound(ctx, x, y + 8 * s, 150 * ss, 30 * ss, c, { top: o.moundTop });
        graveCross(ctx, x, y, ss, tl, c, { rim: o.rim, wreath: r() < 0.2 }); }
}
// dead tree (stateless sway); reuse props.deadTree with colour
function gnarledTree(ctx, x, y, s, seed, t, c = '#05050a') {
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.strokeStyle = c; ctx.lineCap = 'round';
    const br = (len, ang, w, d, k) => {
        if (d > 7 || len < 6) return;
        const sw = Math.sin(t * 0.9 + k) * 0.015 * d;
        ctx.save(); ctx.rotate(ang + sw); ctx.lineWidth = w; ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(len * 0.15 * (hash(k) - 0.5), -len * 0.5, 0, -len); ctx.stroke(); ctx.translate(0, -len);
        const q = hash(k * 3.1 + seed);
        br(len * (0.6 + q * 0.18), -0.5 - q * 0.35, w * 0.64, d + 1, k * 2 + 1);
        br(len * (0.55 + q * 0.2), 0.4 + q * 0.4, w * 0.6, d + 1, k * 2 + 2);
        if (q > 0.6) br(len * 0.4, 0.05, w * 0.5, d + 2, k * 2 + 3);
        ctx.restore();
    };
    br(300, 0.04, 36, 0, seed); ctx.restore();
}

// ---------------------------------------------------------------- bats: stateless flock
function batShape(ctx, x, y, s, flap, ang = 0, c = '#050307') {
    ctx.save(); ctx.translate(x, y); ctx.rotate(ang); ctx.scale(s, s); ctx.fillStyle = c;
    const up = Math.sin(flap) * 0.9;   // -0.9..0.9
    ctx.beginPath(); ctx.moveTo(0, -6);
    [-1, 1].forEach(sd => { });
    ctx.moveTo(0, -8);
    const wy = -up * 26;
    ctx.bezierCurveTo(10, -10, 22, wy - 8, 46, wy - 2); ctx.lineTo(40, wy + 6); ctx.lineTo(34, wy + 2); ctx.lineTo(28, wy + 10); ctx.lineTo(20, wy + 6); ctx.lineTo(14, wy + 12); ctx.quadraticCurveTo(8, 6, 4, 8);
    ctx.lineTo(3, 12); ctx.lineTo(-3, 12); ctx.lineTo(-4, 8);
    ctx.quadraticCurveTo(-8, 6, -14, wy + 12); ctx.lineTo(-20, wy + 6); ctx.lineTo(-28, wy + 10); ctx.lineTo(-34, wy + 2); ctx.lineTo(-40, wy + 6); ctx.lineTo(-46, wy - 2); ctx.bezierCurveTo(-22, wy - 8, -10, -10, 0, -8);
    ctx.fill(); ellipse(ctx, 0, -2, 6, 9); ctx.fill(); ctx.beginPath(); ctx.moveTo(-4, -8); ctx.lineTo(-6, -15); ctx.lineTo(-1, -10); ctx.moveTo(4, -8); ctx.lineTo(6, -15); ctx.lineTo(1, -10); ctx.fill();
    ctx.restore();
}
// flock: n bats circling around (cx,cy) or crossing; o.mode 'circle' | 'stream' | 'burst'; te for burst start
function bats(ctx, t, o = {}) {
    const n = o.n ?? 20, seed = o.seed ?? 1, c = o.col || '#050307';
    for (let i = 0; i < n; i++) {
        const h1 = hash(i * 1.7 + seed), h2 = hash(i * 3.1 + seed * 2), h3 = hash(i * 5.3 + seed * 3);
        let x, y, ang = 0;
        if (o.mode === 'stream') {           // fly across, from dir sign
            const sp = (o.speed ?? 700) * (0.7 + h1 * 0.6), dir = o.dir ?? 1;
            const u = ((t * sp + h2 * 2600) % 2600) - 700;
            x = dir > 0 ? u : W - u; y = (o.y ?? 600) + (h3 - 0.5) * (o.spread ?? 700) + Math.sin(t * 5 + i) * 30;
            ang = Math.sin(t * 4 + i) * 0.2;
        } else if (o.mode === 'burst') {     // explode outward from a point at te
            const age = Math.max(0, t - (o.te ?? 0)), sp = (300 + h1 * 900), a = h2 * TAU;
            x = o.x + Math.cos(a) * sp * age + Math.sin(age * 6 + i) * 20; y = o.y + Math.sin(a) * sp * age * 0.75 - age * age * 80; ang = Math.cos(a) * 0.3;
            if (age <= 0) continue;
        } else {                              // circling the tower
            const sp = 0.6 + h1 * 0.6, rr = (o.r ?? 300) * (0.5 + h2 * 0.7), a = t * sp * (h3 < 0.5 ? 1 : -1) + i;
            x = (o.x ?? W / 2) + Math.cos(a) * rr; y = (o.y ?? 500) + Math.sin(a) * rr * 0.35 + Math.sin(t * 2 + i) * 20; ang = Math.cos(a) * 0.4;
        }
        const s = (o.s ?? 1) * (0.5 + h3 * 0.8);
        batShape(ctx, x, y, s, t * (14 + h1 * 6) + i, ang, c);
    }
}

// ---------------------------------------------------------------- dirt: bursts, clods, falling crumbs
function dirtBurst(ctx, t, te, x, y, k = 1, seed = 4, n = 90) {
    const age = t - te; if (age < 0) return;
    for (let i = 0; i < n; i++) {
        const h1 = hash(i * 2.3 + seed), h2 = hash(i * 5.7 + seed), h3 = hash(i * 9.1 + seed);
        const a = -Math.PI / 2 + (h1 - 0.5) * 2.4, sp = (500 + h2 * 1300) * k;
        const px = x + Math.cos(a) * sp * age, py = y + Math.sin(a) * sp * age + 1600 * age * age;
        if (py > y + 300) continue;
        const s = (3 + h3 * 13) * (h3 > 0.85 ? 2.2 : 1);
        ctx.fillStyle = h3 > 0.6 ? '#2a1a14' : h3 > 0.3 ? '#3e2a20' : '#140c0a';
        ctx.save(); ctx.translate(px, py); ctx.rotate(age * 8 * (h1 - 0.5)); ctx.beginPath(); ctx.moveTo(-s, -s * 0.6); ctx.lineTo(s * 0.8, -s); ctx.lineTo(s, s * 0.5); ctx.lineTo(-s * 0.4, s); ctx.closePath(); ctx.fill(); ctx.restore();
    }
    // dust cloud
    const da = Math.exp(-age * 1.4) * Math.min(1, age * 8);
    ctx.save(); ctx.globalAlpha = 0.55 * da; const sp = fogSprite(); const sz = 300 + age * 700;
    const tc = pooled('dusttint', sp.width, sp.height), tx = tc.getContext('2d'); tx.drawImage(sp, 0, 0); tx.globalCompositeOperation = 'source-in'; tx.fillStyle = '#4a3a34'; tx.fillRect(0, 0, sp.width, sp.height);
    ctx.drawImage(tc, x - sz / 2, y - sz * 0.6 - age * 120, sz, sz * 0.7); ctx.restore();
}
function crumbs(ctx, t, region, n = 40, seed = 6, c = '#2a1c16') {   // continuous falling soil
    const [x0, y0, w, h] = region;
    for (let i = 0; i < n; i++) { const h1 = hash(i * 1.3 + seed), life = 0.6 + h1 * 0.6, age = ((t + hash(i * 7.7 + seed) * life) % life) / life;
        const px = x0 + hash(i * 3.9 + seed) * w, py = y0 + age * age * h; ctx.fillStyle = c; ellipse(ctx, px, py, 2 + h1 * 4, 2 + h1 * 3); ctx.fill(); }
}

// ---------------------------------------------------------------- coffin (side view in a pit) with a lid that can rattle and open
function coffin(ctx, x, y, w, h, t, o = {}) {
    const lid = o.lid ?? 0, rattle = o.rattle ?? 0;
    ctx.save(); ctx.translate(x, y);
    const body = () => { ctx.beginPath(); ctx.moveTo(-w / 2, -h); ctx.lineTo(w * 0.22, -h * 1.05); ctx.lineTo(w / 2, -h * 0.85); ctx.lineTo(w / 2, 0); ctx.lineTo(-w / 2, 0); ctx.closePath(); };
    const g = ctx.createLinearGradient(0, -h, 0, 0); g.addColorStop(0, '#5a3a22'); g.addColorStop(1, '#24160e');
    body(); ctx.fillStyle = g; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 4; ctx.stroke();
    ctx.strokeStyle = 'rgba(0,0,0,0.35)'; ctx.lineWidth = 2; for (let i = 1; i < 4; i++) { ctx.beginPath(); ctx.moveTo(-w / 2, -h * i / 4); ctx.lineTo(w / 2, -h * i / 4 - 6); ctx.stroke(); }
    if (o.inside) { ctx.save(); body(); ctx.clip(); ctx.fillStyle = '#0e0806'; ctx.fillRect(-w / 2 + 12, -h - 40, w - 24, h * 0.6); o.inside(ctx); ctx.restore(); }
    // lid hinged on the far edge: rattles, then swings up
    const jit = rattle * (Math.sin(t * 60) * 0.02 + fbm(t * 30, 3) * 0.04);
    ctx.save(); ctx.translate(-w / 2, -h); ctx.rotate(-lid * 1.2 + jit);
    const lg = ctx.createLinearGradient(0, -30, 0, 10); lg.addColorStop(0, '#7a5232'); lg.addColorStop(1, '#3a2414');
    ctx.fillStyle = lg; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(w * 0.72, -h * 0.05 - 6); ctx.lineTo(w, h * 0.15); ctx.lineTo(w, h * 0.15 - 26); ctx.lineTo(w * 0.72, -h * 0.05 - 32); ctx.lineTo(0, -26); ctx.closePath(); ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 4; ctx.stroke();
    ctx.fillStyle = '#c8a050'; ctx.fillRect(w * 0.4 - 4, -h * 0.03 - 40, 8, 26); ctx.fillRect(w * 0.4 - 13, -h * 0.03 - 32, 26, 6);   // small cross on the lid
    ctx.restore();
    ctx.restore();
}

// ---------------------------------------------------------------- torch on a pole (ground) & light pools
function torchPole(ctx, x, y, s, t, seed = 1, k = 1) {
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    ctx.fillStyle = '#1a100a'; ctx.fillRect(-7, -260, 14, 260); ctx.fillStyle = '#0a0606'; ellipse(ctx, 0, -266, 14, 20); ctx.fill();
    glow(ctx, 0, -300, 320, '#ff7a2a', 0.35 * k); fire(ctx, 0, -272, 48, 160, t + seed, k, seed);
    ctx.restore();
}
function lightPool(ctx, x, y, r, color = '#ff9a40', a = 0.4) { ctx.save(); ctx.translate(x, y); ctx.scale(1, 0.32); glow(ctx, 0, 0, r, color, a); ctx.restore(); }

// ---------------------------------------------------------------- interior: peasant house at night
// o: fire (hearth k), icon lamp, window (moon + shadow figure k), door rattle
function interior(ctx, t, o = {}) {
    // back wall: rough whitewash, warm near the hearth, cold near the window
    const g = ctx.createLinearGradient(0, 0, W, 0); g.addColorStop(0, '#3a2418'); g.addColorStop(0.5, '#2a1c18'); g.addColorStop(1, '#151626');
    ctx.fillStyle = g; ctx.fillRect(-600, -600, W + 1200, H + 1200);
    const r = rngFrom(41); for (let i = 0; i < 90; i++) { ctx.fillStyle = `rgba(${r() < 0.5 ? '0,0,0' : '255,220,180'},${0.03 + r() * 0.05})`; ellipse(ctx, -200 + r() * (W + 400), r() * 1500, 20 + r() * 80, 10 + r() * 40, r() * 3); ctx.fill(); }
    // ceiling beams
    for (let i = 0; i < 4; i++) { const y = -60 + i * 18; ctx.fillStyle = '#120a06'; ctx.fillRect(-600, y + i * 60, W + 1200, 36 - i * 6); }
    for (let x = -300; x < W + 300; x += 240) { ctx.fillStyle = '#0e0805'; ctx.fillRect(x, -100, 34, 300); }
    // window (right): moon, mullions, an approaching shadow
    const wx = o.winX ?? 830, wy = o.winY ?? 640, ww = 260, wh = 320;
    ctx.save(); ctx.beginPath(); ctx.rect(wx - ww / 2, wy - wh / 2, ww, wh); ctx.clip();
    vSky(ctx, t, { red: o.red ?? 0.6, moon: { x: wx + 40, y: wy - 60, r: 70 }, stars: 0.6, clouds: [[3, wx - 200, wy + 40, 0.4, 12, 0.9]] });
    hills(ctx, wy + 120, 7, '#0a0610', { amp: 20, trees: 16 });
    if (o.shadow > 0) {   // a figure rises into the frame and leans to the glass
        const sk = clamp(o.shadow), sy = wy + wh / 2 + 40 - sk * 260;
        ctx.fillStyle = '#020103';
        ctx.beginPath(); ctx.ellipse(wx - 10 + (o.lean || 0), sy, 58, 72, 0, 0, TAU); ctx.fill();
        ctx.beginPath(); ctx.moveTo(wx - 130, sy + 260); ctx.quadraticCurveTo(wx - 110, sy + 60, wx - 10, sy + 50); ctx.quadraticCurveTo(wx + 90, sy + 60, wx + 110, sy + 260); ctx.fill();
        if (o.eyes > 0) { [-1, 1].forEach(s => { glow(ctx, wx - 10 + s * 20 + (o.lean || 0), sy - 6, 26, '#ff2a1a', 0.9 * o.eyes); ctx.fillStyle = `rgba(255,90,60,${o.eyes})`; ellipse(ctx, wx - 10 + s * 20 + (o.lean || 0), sy - 6, 5, 3); ctx.fill(); }); }
        if (o.hand > 0) { const hx = wx + 60, hy = wy + 40 - o.hand * 30; ctx.fillStyle = '#020103'; ctx.beginPath(); ctx.ellipse(hx, hy, 30, 36, 0.3, 0, TAU); ctx.fill();
            for (let i = 0; i < 4; i++) { ctx.save(); ctx.translate(hx - 18 + i * 13, hy - 24); ctx.rotate(-0.15 + i * 0.1); ctx.fillRect(-4, -70 - (i === 1 || i === 2 ? 14 : 0), 8, 74); ellipse(ctx, 0, -72 - (i === 1 || i === 2 ? 14 : 0), 5, 9); ctx.fill(); ctx.restore(); } }
    }
    ctx.restore();
    // frame + mullions + frost of the glass
    ctx.fillStyle = 'rgba(160,180,255,0.06)'; ctx.fillRect(wx - ww / 2, wy - wh / 2, ww, wh);
    ctx.strokeStyle = '#120a06'; ctx.lineWidth = 22; ctx.strokeRect(wx - ww / 2, wy - wh / 2, ww, wh);
    ctx.lineWidth = 10; ctx.beginPath(); ctx.moveTo(wx, wy - wh / 2); ctx.lineTo(wx, wy + wh / 2); ctx.moveTo(wx - ww / 2, wy); ctx.lineTo(wx + ww / 2, wy); ctx.stroke();
    // moonlight shaft from the window across the room
    lightShaft(ctx, wx, wy, ww * 0.9, wx - 520, wy + 1100, 700, '#ff6a5a', 0.10 * (o.moonShaft ?? 1), t, 2);
    // icon corner (left): icon with gold halo, red oil lamp (kandilo)
    const ix = o.iconX ?? 190, iy = o.iconY ?? 520;
    ctx.fillStyle = '#3a2210'; ctx.fillRect(ix - 70, iy - 95, 140, 190); ctx.strokeStyle = '#c89a48'; ctx.lineWidth = 5; ctx.strokeRect(ix - 64, iy - 89, 128, 178);
    const ig = ctx.createLinearGradient(0, iy - 90, 0, iy + 90); ig.addColorStop(0, '#d8a848'); ig.addColorStop(1, '#8a5a1e'); ctx.fillStyle = ig; ctx.fillRect(ix - 58, iy - 83, 116, 166);
    ctx.fillStyle = '#f2d27a'; ellipse(ctx, ix, iy - 30, 34, 34); ctx.fill(); ctx.fillStyle = '#c89a6a'; ellipse(ctx, ix, iy - 28, 20, 24); ctx.fill(); ctx.fillStyle = '#6a1a1a'; ctx.beginPath(); ctx.moveTo(ix - 40, iy + 80); ctx.quadraticCurveTo(ix - 36, iy, ix, iy - 4); ctx.quadraticCurveTo(ix + 36, iy, ix + 40, iy + 80); ctx.fill();
    ctx.fillStyle = '#2a1a4a'; ctx.beginPath(); ctx.moveTo(ix - 24, iy - 50); ctx.quadraticCurveTo(ix, iy - 70, ix + 24, iy - 50); ctx.lineTo(ix + 26, iy - 10); ctx.lineTo(ix - 26, iy - 10); ctx.fill();
    const lk = o.lamp ?? 1, lf = 0.85 + 0.15 * Math.sin(t * 17) * Math.sin(t * 5.3);
    ctx.strokeStyle = '#8a6a3a'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(ix, iy - 95); ctx.lineTo(ix, iy - 190); ctx.stroke();
    ctx.fillStyle = '#8a1018'; ellipse(ctx, ix, iy + 130, 20, 16); ctx.fill(); ctx.strokeStyle = '#c89a48'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(ix - 20, iy + 128); ctx.lineTo(ix, iy + 100); ctx.lineTo(ix + 20, iy + 128); ctx.stroke();
    glow(ctx, ix, iy + 124, 160 * lf, '#ff3a2a', 0.45 * lk); glow(ctx, ix, iy + 120, 40, '#ffd080', 0.7 * lk * lf);
    // hearth glow from bottom left
    if ((o.fire ?? 1) > 0) { const fk = o.fire ?? 1; glow(ctx, -60, 1500, 900, '#ff6a1a', 0.35 * fk * (0.85 + 0.15 * fbm(t * 4, 2))); }
}

// ---------------------------------------------------------------- Europe map (parchment, land, rivers, cities, spreading stain)
function europeMap(ctx, t, o = {}) {
    const m = cached('europe', 1000, Math.ceil(GEO.h), (x, w, h) => {
        x.drawImage(TEX.parch, 0, 0, w, h);
        x.fillStyle = 'rgba(70,50,30,0.12)'; x.fillRect(0, 0, w, h);
        // sea hatching
        x.strokeStyle = 'rgba(90,70,40,0.18)'; x.lineWidth = 1; for (let y = 0; y < h; y += 7) { x.beginPath(); x.moveTo(0, y); x.lineTo(w, y); x.stroke(); }
        x.save(); x.beginPath(); GEO.land.forEach(p => { x.moveTo(p[0], p[1]); for (let i = 2; i < p.length; i += 2) x.lineTo(p[i], p[i + 1]); x.closePath(); });
        x.fillStyle = '#e3cb98'; x.fill('evenodd'); x.save(); x.clip('evenodd'); x.drawImage(TEX.parch, 0, 0, w, h); x.fillStyle = 'rgba(255,240,200,0.25)'; x.fillRect(0, 0, w, h); x.restore();
        x.strokeStyle = 'rgba(60,40,20,0.85)'; x.lineWidth = 1.6; x.stroke();
        x.strokeStyle = 'rgba(60,40,20,0.25)'; x.lineWidth = 5; x.stroke(); x.restore();
        x.strokeStyle = 'rgba(70,90,110,0.65)'; x.lineWidth = 1.2; GEO.rivers.forEach(([n, p]) => { x.lineWidth = n === 'Danube' ? 2.2 : 1.1; x.beginPath(); x.moveTo(p[0], p[1]); for (let i = 2; i < p.length; i += 2) x.lineTo(p[i], p[i + 1]); x.stroke(); });
        // compass rose & frame
        x.strokeStyle = 'rgba(60,40,20,0.6)'; x.lineWidth = 3; x.strokeRect(8, 8, w - 16, h - 16); x.lineWidth = 1; x.strokeRect(16, 16, w - 32, h - 32);
        x.save(); x.translate(110, h - 120); x.fillStyle = 'rgba(80,50,25,0.7)'; for (let i = 0; i < 4; i++) { x.rotate(Math.PI / 2); x.beginPath(); x.moveTo(0, -60); x.lineTo(10, 0); x.lineTo(-10, 0); x.closePath(); x.fill(); } x.restore();
        x.font = 'italic 600 30px "Cormorant Garamond"'; x.fillStyle = 'rgba(60,40,20,0.7)'; x.textAlign = 'center'; x.fillText('EUROPA · MDCCXXXII', w / 2, 46);
    });
    ctx.drawImage(m, 0, 0);
    // spreading stain: blots that bloom outward from Medveđa over time u (0..1), reaching the cities in order of distance
    const u = o.spread ?? 0, src = GEO.cities['Medveđa'];
    if (u > 0) {
        ctx.save(); ctx.beginPath(); GEO.land.forEach(p => { ctx.moveTo(p[0], p[1]); for (let i = 2; i < p.length; i += 2) ctx.lineTo(p[i], p[i + 1]); ctx.closePath(); }); ctx.clip('evenodd');
        ctx.globalCompositeOperation = 'multiply';
        const maxR = 900 * u;
        for (let i = 0; i < 220; i++) { const a = hash(i * 3.3) * TAU, d = Math.pow(hash(i * 7.9), 0.8) * 720, bx = src[0] + Math.cos(a) * d, by = src[1] + Math.sin(a) * d * 0.8;
            const age = clamp((maxR - d) / 160); if (age <= 0) continue;
            const rr = (16 + hash(i * 1.1) * 40) * easeOut(age, 2);
            const g2 = ctx.createRadialGradient(bx, by, 0, bx, by, rr); g2.addColorStop(0, 'rgba(150,10,14,0.55)'); g2.addColorStop(0.7, 'rgba(150,10,14,0.35)'); g2.addColorStop(1, 'rgba(150,10,14,0)');
            ctx.fillStyle = g2; ellipse(ctx, bx, by, rr, rr * 0.85); ctx.fill(); }
        ctx.restore();
        // ink trails to cities
        Object.entries(GEO.cities).forEach(([n, c], i) => { if (n === 'Medveđa' || ['Leipzig', 'Nuremberg', 'Buda'].includes(n)) return; const d = Math.hypot(c[0] - src[0], c[1] - src[1]), k = clamp((maxR - d * 0.9) / 140);
            if (k <= 0) return; ctx.strokeStyle = `rgba(120,8,12,${0.75 * Math.min(1, k * 2)})`; ctx.lineWidth = 3; ctx.setLineDash([10, 7]); ctx.beginPath(); ctx.moveTo(src[0], src[1]);
            const mx = (src[0] + c[0]) / 2, my = (src[1] + c[1]) / 2 - d * 0.18; const e = clamp(k * 1.5); const qx = lerp(lerp(src[0], mx, e), lerp(mx, c[0], e), e), qy = lerp(lerp(src[1], my, e), lerp(my, c[1], e), e);
            ctx.quadraticCurveTo(lerp(src[0], mx, e), lerp(src[1], my, e), qx, qy); ctx.stroke(); ctx.setLineDash([]); });
    }
    // city markers + labels
    ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
    Object.entries(GEO.cities).forEach(([n, c]) => { if (['Leipzig', 'Nuremberg', 'Buda'].includes(n)) return; if (o.cities && !o.cities.includes(n)) return;
        const d = Math.hypot(c[0] - src[0], c[1] - src[1]), hit = u > 0 ? clamp((900 * u - d * 0.9) / 140) : 0, isSrc = n === 'Medveđa';
        const pulseK = isSrc ? 0.5 + 0.5 * Math.sin(t * 6) : hit;
        ctx.fillStyle = isSrc || hit > 0.5 ? '#8a0a10' : '#3a2814'; ellipse(ctx, c[0], c[1], isSrc ? 7 : 5, isSrc ? 7 : 5); ctx.fill();
        if (pulseK > 0.01 && (isSrc || hit > 0)) { ctx.strokeStyle = `rgba(160,10,16,${0.8 * (isSrc ? 0.6 : (1 - hit) + 0.2)})`; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.arc(c[0], c[1], isSrc ? 14 + 10 * pulseK : 8 + hit * 22, 0, TAU); ctx.stroke(); }
        ctx.font = `${isSrc ? 700 : 600} ${isSrc ? 26 : 21}px "Cormorant Garamond"`; ctx.fillStyle = isSrc ? '#6a0408' : 'rgba(50,30,14,0.9)';
        const lx = c[0] + (n === 'London' || n === 'Madrid' || n === 'Paris' || n === 'Amsterdam' ? -12 : 12); ctx.textAlign = n === 'London' || n === 'Madrid' || n === 'Paris' || n === 'Amsterdam' ? 'right' : 'left';
        ctx.fillText(n, lx, c[1] - 1);
    });
}

// ---------------------------------------------------------------- giant vampire silhouette (cape spread like wings)
// x,y = feet point; s scale; spread 0..1 (cape opening); eyes 0..1
function vampireGiant(ctx, x, y, s, t, o = {}) {
    const sp = o.spread ?? 1, c = o.col || '#040105', lin = o.lining || '#2a0308';
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    const br = Math.sin(t * 1.4) * 8;
    // arm chain (shoulder -> elbow -> hand) for each side; arms lift with spread
    const armPts = sd => { const sh = [sd * 200, -560 + br * 0.3], el = [sd * lerp(300, 560, sp), lerp(-380, -760, sp) + br], hd = [sd * lerp(330, 820, sp), lerp(-300, -1060, sp) + br * 1.4]; return [sh, el, hd]; };
    const L = armPts(-1), R = armPts(1);
    // the cape: from each hand down to the ground in scalloped bat-wing arcs (rib points between)
    const capeSide = (A, sd) => { const hd = A[2], bot = [sd * lerp(380, 860, sp), 40]; const ribs = 4; const pts = [];
        for (let i = 0; i <= ribs; i++) { const u = i / ribs; pts.push([lerp(hd[0], bot[0], u) + sd * Math.sin(u * Math.PI) * 120 * sp, lerp(hd[1], bot[1], Math.pow(u, 0.9))]); }
        return pts; };
    const CL = capeSide(L, -1), CR = capeSide(R, 1);
    const path = () => {
        ctx.beginPath(); ctx.moveTo(R[0][0], R[0][1]); ctx.lineTo(R[1][0], R[1][1] - 30); ctx.lineTo(R[2][0], R[2][1]);
        for (let i = 1; i < CR.length; i++) { const a = CR[i - 1], b = CR[i]; const mx = (a[0] + b[0]) / 2 - 70 * sp, my = (a[1] + b[1]) / 2 - 20; ctx.quadraticCurveTo(mx, my, b[0], b[1]); }
        ctx.lineTo(CL[CL.length - 1][0], 40);
        for (let i = CL.length - 2; i >= 0; i--) { const a = CL[i + 1], b = CL[i]; const mx = (a[0] + b[0]) / 2 + 70 * sp, my = (a[1] + b[1]) / 2 - 20; ctx.quadraticCurveTo(mx, my, b[0], b[1]); }
        ctx.lineTo(L[1][0], L[1][1] - 30); ctx.lineTo(L[0][0], L[0][1]); ctx.closePath(); };
    // blood-red lining glowing from inside (inner face of the cape)
    path(); ctx.fillStyle = c; ctx.fill();
    if (o.rim) { ctx.strokeStyle = o.rim; ctx.lineWidth = 5 / s; ctx.stroke(); }
    if (sp > 0.05) { ctx.save(); path(); ctx.clip(); const lg = ctx.createRadialGradient(0, -500, 80, 0, -400, 900); lg.addColorStop(0, col(lin, 0.95)); lg.addColorStop(0.6, col(lin, 0.5 * sp)); lg.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = lg; ctx.fillRect(-1200, -1400, 2400, 1500);
        ctx.strokeStyle = 'rgba(0,0,0,0.55)'; ctx.lineWidth = 10; [CL, CR].forEach((C, k) => { const A = k ? R : L; C.forEach((q, i) => { if (!i) return; ctx.beginPath(); ctx.moveTo(A[1][0], A[1][1]); ctx.quadraticCurveTo((A[1][0] + q[0]) / 2, (A[1][1] + q[1]) / 2 + 40, q[0], q[1]); ctx.stroke(); }); });
        ctx.restore(); }
    // torso (dark) between the cape halves
    ctx.fillStyle = c; ctx.beginPath(); ctx.moveTo(-210, -560 + br * 0.3); ctx.quadraticCurveTo(0, -600, 210, -560 + br * 0.3); ctx.lineTo(170, 40); ctx.lineTo(-170, 40); ctx.closePath(); ctx.fill();
    // arms (sleeves) over the cape edge
    ctx.strokeStyle = c; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; [L, R].forEach(A => { ctx.lineWidth = 92; ctx.beginPath(); ctx.moveTo(A[0][0], A[0][1]); ctx.lineTo(A[1][0], A[1][1]); ctx.stroke(); ctx.lineWidth = 70; ctx.beginPath(); ctx.moveTo(A[1][0], A[1][1]); ctx.lineTo(A[2][0], A[2][1]); ctx.stroke(); });
    // claws
    ctx.fillStyle = c; [L, R].forEach((A, k) => { const sd = k ? 1 : -1, hd = A[2]; ellipse(ctx, hd[0], hd[1], 42, 48); ctx.fill();
        for (let i = 0; i < 4; i++) { ctx.save(); ctx.translate(hd[0] + sd * (i - 1.5) * 18, hd[1] - 20); ctx.rotate(sd * (-0.35 + i * 0.22) + Math.sin(t * 2 + i) * 0.04); ctx.beginPath(); ctx.moveTo(-9, 0); ctx.quadraticCurveTo(-6, -90, sd * 14, -150 - (i === 1 || i === 2 ? 25 : 0)); ctx.quadraticCurveTo(6, -80, 9, 0); ctx.fill(); ctx.restore(); } });
    // high collar flaring behind the head
    ctx.beginPath(); ctx.moveTo(-120, -560); ctx.lineTo(-300, -980); ctx.quadraticCurveTo(-200, -820, -96, -760); ctx.lineTo(96, -760); ctx.quadraticCurveTo(200, -820, 300, -980); ctx.lineTo(120, -560); ctx.closePath(); ctx.fill();
    if (o.rim) { ctx.strokeStyle = o.rim; ctx.lineWidth = 4 / s; ctx.beginPath(); ctx.moveTo(-120, -560); ctx.lineTo(-300, -980); ctx.moveTo(120, -560); ctx.lineTo(300, -980); ctx.stroke(); }
    // head: gaunt, slicked hair with a widow's peak, pointed ears
    const hy = -800 + br * 0.5;
    ctx.beginPath(); ctx.moveTo(0, hy + 150); ctx.bezierCurveTo(-70, hy + 140, -105, hy + 40, -102, hy - 40); ctx.bezierCurveTo(-100, hy - 130, -50, hy - 170, 0, hy - 172); ctx.bezierCurveTo(50, hy - 170, 100, hy - 130, 102, hy - 40); ctx.bezierCurveTo(105, hy + 40, 70, hy + 140, 0, hy + 150); ctx.fill();
    [-1, 1].forEach(sd => { ctx.beginPath(); ctx.moveTo(sd * 96, hy - 30); ctx.lineTo(sd * 170, hy - 120); ctx.lineTo(sd * 100, hy + 30); ctx.fill(); });
    ctx.fillRect(-60, hy + 100, 120, 120);
    if (o.face > 0) {   // a ghost of a face catching the moon: cheekbones, brow ridge
        ctx.save(); ctx.globalAlpha = o.face; ctx.strokeStyle = o.rimHead || 'rgba(255,90,70,0.6)'; ctx.lineWidth = 4 / s;
        ctx.beginPath(); ctx.moveTo(-70, hy - 40); ctx.quadraticCurveTo(-35, hy - 62, -6, hy - 46); ctx.moveTo(70, hy - 40); ctx.quadraticCurveTo(35, hy - 62, 6, hy - 46); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(-80, hy + 10); ctx.quadraticCurveTo(-60, hy + 60, -30, hy + 80); ctx.moveTo(80, hy + 10); ctx.quadraticCurveTo(60, hy + 60, 30, hy + 80); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(-50, hy - 150); ctx.quadraticCurveTo(0, hy - 110, 50, hy - 150); ctx.stroke(); ctx.restore(); }
    if (o.rimHead) { ctx.strokeStyle = o.rimHead; ctx.lineWidth = 4 / s; ctx.beginPath(); ctx.moveTo(102, hy - 40); ctx.bezierCurveTo(100, hy - 130, 50, hy - 170, 0, hy - 172); ctx.stroke(); }
    if ((o.eyes ?? 0) > 0) { [-1, 1].forEach(sd => { glow(ctx, sd * 40, hy - 20, 150, '#ff1a10', 0.85 * o.eyes); glow(ctx, sd * 40, hy - 20, 40, '#ffd0a0', 0.7 * o.eyes); ctx.fillStyle = `rgba(255,150,110,${o.eyes})`; ctx.beginPath(); ctx.ellipse(sd * 40, hy - 20, 20, 7, sd * 0.28, 0, TAU); ctx.fill(); }); }
    if ((o.fangs ?? 0) > 0) { ctx.fillStyle = `rgba(242,236,226,${o.fangs})`; [-1, 1].forEach(sd => { ctx.beginPath(); ctx.moveTo(sd * 30, hy + 78); ctx.lineTo(sd * 22, hy + 126); ctx.lineTo(sd * 12, hy + 80); ctx.fill(); });
        ctx.strokeStyle = `rgba(150,20,20,${o.fangs})`; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(-44, hy + 78); ctx.quadraticCurveTo(0, hy + 90, 44, hy + 78); ctx.stroke(); }
    ctx.restore();
}

// ---------------------------------------------------------------- foreground framing elements
function fgBranch(ctx, x, y, s, t, flip = 1, c = '#020103') {
    ctx.save(); ctx.translate(x, y); ctx.scale(s * flip, s); ctx.rotate(Math.sin(t * 0.8) * 0.02); ctx.strokeStyle = c; ctx.lineCap = 'round';
    const br = (len, ang, w, d, k) => { if (d > 5) return; ctx.save(); ctx.rotate(ang); ctx.lineWidth = w; ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(len * 0.5, -len * 0.08, len, 0); ctx.stroke(); ctx.translate(len, 0);
        const q = hash(k * 2.7 + 11); br(len * 0.6, -0.5 - q * 0.3, w * 0.6, d + 1, k * 2 + 1); br(len * 0.55, 0.45 + q * 0.3, w * 0.55, d + 1, k * 2 + 2); ctx.restore(); };
    br(420, 0.1, 40, 0, 3); ctx.restore();
}
function grassFG(ctx, y, t, seed = 2, c = '#020103', h = 120) {
    const r = rngFrom(seed); ctx.fillStyle = c;
    for (let x = -60; x < W + 60; x += 7) { const hh = h * (0.4 + r() * 0.8), sw = Math.sin(t * 1.4 + x * 0.02) * 12; ctx.beginPath(); ctx.moveTo(x - 5, y + 40); ctx.quadraticCurveTo(x + sw * 0.4, y - hh * 0.5, x + sw + (r() - 0.5) * 30, y - hh); ctx.quadraticCurveTo(x + 2, y - hh * 0.4, x + 5, y + 40); ctx.fill(); }
    ctx.fillRect(-100, y + 30, W + 200, 600);
}

// ---------------------------------------------------------------- interior furniture (drawn over interior())
function interiorFurniture(ctx, t, o = {}) {
    const fk = o.fire ?? 1;
    // shelf with clay pots and a jug
    ctx.fillStyle = '#1e120a'; ctx.fillRect(330, 300, 360, 18); ctx.fillRect(350, 318, 10, 40); ctx.fillRect(660, 318, 10, 40);
    [[380, 0.9, '#7a3a1e'], [440, 1.2, '#5a2a14'], [510, 0.8, '#8a4a24'], [580, 1.05, '#6a3618'], [640, 0.7, '#4a3020']].forEach(([x, s, c], i) => {
        ctx.fillStyle = c; ctx.beginPath(); ctx.moveTo(x - 20 * s, 300); ctx.quadraticCurveTo(x - 32 * s, 300 - 40 * s, x - 12 * s, 300 - 62 * s); ctx.lineTo(x + 12 * s, 300 - 62 * s); ctx.quadraticCurveTo(x + 32 * s, 300 - 40 * s, x + 20 * s, 300); ctx.fill();
        ctx.strokeStyle = 'rgba(255,190,120,0.18)'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(x - 18 * s, 300 - 50 * s); ctx.quadraticCurveTo(x - 26 * s, 300 - 30 * s, x - 16 * s, 300 - 6); ctx.stroke(); });
    // garlic braid and herb bundles hanging from the beam
    const sw = Math.sin(t * 1.3) * 0.04;
    ctx.save(); ctx.translate(560, 120); ctx.rotate(sw); ctx.strokeStyle = '#b8a47a'; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, 190); ctx.stroke();
    for (let i = 0; i < 9; i++) { ctx.fillStyle = i % 2 ? '#e8e0c8' : '#d8ccb0'; ellipse(ctx, (i % 2 ? 12 : -12), 40 + i * 18, 15, 16); ctx.fill(); ctx.strokeStyle = 'rgba(120,100,70,0.6)'; ctx.lineWidth = 1; ctx.stroke(); } ctx.restore();
    [[690, '#4a5a2a'], [760, '#5a4a2a'], [420, '#3a4a2a']].forEach(([x, c], i) => { ctx.save(); ctx.translate(x, 130); ctx.rotate(Math.sin(t * 1.1 + i) * 0.05); ctx.strokeStyle = '#2a1a0e'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, 50); ctx.stroke();
        ctx.fillStyle = c; ctx.beginPath(); ctx.moveTo(-6, 50); ctx.lineTo(-28, 150); ctx.lineTo(0, 130); ctx.lineTo(28, 150); ctx.lineTo(6, 50); ctx.fill(); ctx.restore(); });
    // clay oven / hearth (left), its mouth glowing
    ctx.fillStyle = '#2a1a12'; ctx.beginPath(); ctx.moveTo(-60, 1500); ctx.lineTo(-60, 1060); ctx.quadraticCurveTo(140, 960, 260, 1100); ctx.lineTo(260, 1500); ctx.fill();
    ctx.fillStyle = '#120806'; archPath(ctx, 110, 1330, 150, 170); ctx.fill();
    if (fk > 0) { ctx.save(); archPath(ctx, 110, 1330, 150, 170); ctx.clip(); fire(ctx, 110, 1330, 110, 150, t, fk, 9); ctx.restore(); glow(ctx, 110, 1280, 380, '#ff7a2a', 0.4 * fk); }
    // table with candle, bread, jug; bench
    ctx.fillStyle = '#2a180c'; ctx.fillRect(420, 1240, 520, 30); ctx.fillStyle = '#1c1008'; ctx.fillRect(450, 1270, 22, 260); ctx.fillRect(890, 1270, 22, 260);
    ctx.fillStyle = 'rgba(255,170,90,0.18)'; ctx.fillRect(420, 1240, 520, 6);
    ctx.fillStyle = '#9a5a2a'; ellipse(ctx, 560, 1228, 56, 22); ctx.fill(); ctx.strokeStyle = 'rgba(60,30,10,0.6)'; ctx.lineWidth = 2; for (let i = -1; i <= 1; i++) { ctx.beginPath(); ctx.moveTo(530 + i * 20, 1214); ctx.lineTo(540 + i * 20, 1236); ctx.stroke(); }
    ctx.fillStyle = '#6a3a1e'; ctx.beginPath(); ctx.moveTo(800, 1240); ctx.quadraticCurveTo(770, 1180, 800, 1140); ctx.lineTo(830, 1140); ctx.quadraticCurveTo(860, 1180, 830, 1240); ctx.fill();
    if ((o.candle ?? 1) > 0) candleStick(ctx, 680, 1240, 1, t, o.candle ?? 1, o.candleBend || 0);
    ctx.fillStyle = '#1a0e06'; ctx.fillRect(380, 1420, 600, 24); ctx.fillRect(400, 1444, 18, 120); ctx.fillRect(940, 1444, 18, 120);
}
// a standing candle with live flame; k = flame size (0 = out, smoke wisp), bend = draught
function candleStick(ctx, x, y, s, t, k = 1, bend = 0) {
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    ctx.fillStyle = '#3a2a1a'; ellipse(ctx, 0, 0, 30, 8); ctx.fill(); ctx.fillRect(-6, -16, 12, 16);
    ctx.fillStyle = '#e8dcc0'; ctx.fillRect(-11, -110, 22, 96); ctx.fillStyle = 'rgba(0,0,0,0.25)'; ctx.fillRect(4, -110, 7, 96);
    ctx.fillStyle = '#f2ead6'; ctx.beginPath(); ctx.moveTo(-11, -110); ctx.quadraticCurveTo(-14, -96, -10, -84); ctx.lineTo(-8, -110); ctx.fill();
    ctx.strokeStyle = '#1a1210'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(0, -110); ctx.lineTo(0, -120); ctx.stroke();
    if (k > 0.01) { const fl = 0.9 + 0.1 * Math.sin(t * 19) + fbm(t * 6, 3) * 0.1, bx = bend * 26;
        glow(ctx, bx * 0.5, -150, 260 * k, '#ffa040', 0.35 * k); glow(ctx, bx * 0.6, -140, 60 * k, '#fff0c0', 0.6 * k);
        ctx.fillStyle = `rgba(255,190,90,${0.95 * k})`; ctx.beginPath(); ctx.moveTo(-7 * k, -122); ctx.quadraticCurveTo(-10 * k + bx * 0.3, -140 * fl, bx, -122 - 46 * k * fl); ctx.quadraticCurveTo(10 * k + bx * 0.3, -140 * fl, 7 * k, -122); ctx.fill();
        ctx.fillStyle = `rgba(255,250,220,${k})`; ctx.beginPath(); ctx.moveTo(-3, -122); ctx.quadraticCurveTo(-4 + bx * 0.2, -134, bx * 0.5, -122 - 24 * k * fl); ctx.quadraticCurveTo(4 + bx * 0.2, -134, 3, -122); ctx.fill(); }
    else { ctx.save(); ctx.globalAlpha = 0.5; ctx.drawImage(fogSprite(), -40 + Math.sin(t * 2) * 10, -260, 80, 150); ctx.restore(); }
    ctx.restore();
}
// pale arm & clawing hand bursting out of the soil; rise 0..1, grab = finger clench
function graveHand(ctx, x, y, s, t, rise = 1, o = {}) {
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    ctx.save(); ctx.beginPath(); ctx.rect(-400, -1200, 800, 1200); ctx.clip();
    const up = easeOut(rise, 3) * 420, sway = Math.sin(t * 7) * 0.04 + (o.shake || 0) * fbm(t * 30, 4) * 0.1;
    ctx.translate(0, 60 - up); ctx.rotate(-0.12 + sway);
    const skin = o.skin || '#b9c2b8';
    // forearm with torn shroud sleeve
    ctx.fillStyle = INK; ctx.beginPath(); ctx.moveTo(-40, 0); ctx.lineTo(-34, -260); ctx.lineTo(34, -260); ctx.lineTo(44, 0); ctx.closePath(); ctx.fill();
    ctx.fillStyle = skin; ctx.beginPath(); ctx.moveTo(-36, 0); ctx.lineTo(-30, -256); ctx.lineTo(30, -256); ctx.lineTo(40, 0); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = 'rgba(70,60,110,0.45)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(-8, -20); ctx.quadraticCurveTo(-14, -120, -4, -240); ctx.moveTo(12, -40); ctx.quadraticCurveTo(16, -140, 8, -230); ctx.stroke();
    ctx.fillStyle = '#6a6458'; ctx.beginPath(); ctx.moveTo(-50, 40); ctx.lineTo(-46, -70); ctx.lineTo(-34, -52); ctx.lineTo(-26, -92); ctx.lineTo(-12, -60); ctx.lineTo(0, -104); ctx.lineTo(12, -66); ctx.lineTo(26, -96); ctx.lineTo(34, -58); ctx.lineTo(48, -80); ctx.lineTo(54, 40); ctx.closePath(); ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.stroke();
    ctx.strokeStyle = 'rgba(20,16,12,0.5)'; ctx.lineWidth = 2; for (let i = -2; i <= 2; i++) { ctx.beginPath(); ctx.moveTo(i * 18, 30); ctx.lineTo(i * 16 + 4, -50); ctx.stroke(); }
    // palm + long-nailed fingers
    const g = o.grab ?? (0.5 + 0.5 * Math.sin(t * 3));
    ctx.translate(0, -256); ctx.fillStyle = skin; ctx.strokeStyle = INK; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.ellipse(0, -36, 46, 50, 0, 0, TAU); ctx.fill(); ctx.stroke();
    [[-38, -40, -0.8, 70], [-20, -76, -0.3, 96], [4, -84, 0.0, 104], [26, -76, 0.25, 96], [40, -50, 0.6, 76]].forEach(([fx, fy, a, len], i) => {
        const c = (i === 0 ? 0.3 : 0.6) * g; ctx.save(); ctx.translate(fx, fy); ctx.rotate(a);
        const p1 = [0, -len * 0.5], p2 = [Math.sin(c * 1.6) * len * 0.35, -len * 0.5 - Math.cos(c * 1.6) * len * 0.35], p3 = [p2[0] + Math.sin(c * 3) * len * 0.3, p2[1] - Math.cos(c * 3) * len * 0.3];
        ctx.lineCap = 'round'; ctx.strokeStyle = INK; ctx.lineWidth = 26; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(p1[0], p1[1]); ctx.lineTo(p2[0], p2[1]); ctx.lineTo(p3[0], p3[1]); ctx.stroke();
        ctx.strokeStyle = skin; ctx.lineWidth = 20; ctx.stroke();
        ctx.fillStyle = '#3a3428'; ctx.save(); ctx.translate(p3[0], p3[1]); ctx.rotate(Math.atan2(p3[1] - p2[1], p3[0] - p2[0]) + Math.PI / 2); ctx.beginPath(); ctx.moveTo(-7, 0); ctx.lineTo(0, -30); ctx.lineTo(7, 0); ctx.fill(); ctx.restore();
        ctx.restore(); });
    // soil on the skin
    ctx.fillStyle = 'rgba(40,24,16,0.8)'; for (let i = 0; i < 12; i++) { ellipse(ctx, (hash(i) - 0.5) * 70, -20 + hash(i * 3) * 220, 4 + hash(i * 5) * 6, 3 + hash(i * 7) * 4); ctx.fill(); }
    ctx.restore();
    ctx.restore();
}
// pyre of logs with wrapped bodies; k = fire intensity
function pyre(ctx, x, y, s, t, k = 0, o = {}) {
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    const r = rngFrom(31);
    for (let row = 0; row < 5; row++) for (let i = 0; i < 7 - row; i++) { const lx = -300 + row * 50 + i * 100 + (r() - 0.5) * 20, ly = -row * 46;
        ctx.save(); ctx.translate(lx, ly); ctx.rotate((r() - 0.5) * 0.2 + (row % 2 ? 0.5 : -0.4));
        ctx.fillStyle = '#2a180c'; ctx.fillRect(-90, -16, 180, 32); ctx.fillStyle = '#4a2c14'; ctx.fillRect(-90, -16, 180, 8); ctx.fillStyle = '#5a3a1e'; ellipse(ctx, 90, 0, 8, 16); ctx.fill(); ctx.restore(); }
    // shrouded bodies on top
    (o.bodies ?? [1, 1]).forEach((b, i) => { if (!b) return; ctx.save(); ctx.translate(-80 + i * 150, -250 - i * 10); ctx.rotate(-0.06 + i * 0.1); ctx.fillStyle = '#c8bfa8'; ctx.beginPath(); ctx.ellipse(0, 0, 130, 34, 0, 0, TAU); ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.stroke();
        ctx.strokeStyle = 'rgba(60,40,20,0.6)'; for (let k2 = -2; k2 <= 2; k2++) { ctx.beginPath(); ctx.moveTo(k2 * 40, -32); ctx.lineTo(k2 * 40 + 8, 32); ctx.stroke(); } ctx.restore(); });
    if (k > 0) { if (k > 0.3) glow(ctx, 0, -300, 900 * k, '#ff5a10', 0.35 * k); fire(ctx, 0, -120, 520 * Math.min(1, k + 0.2), 700 * k, t, k, 5); fire(ctx, -160, -60, 240, 380 * k, t + 3, k, 8); fire(ctx, 170, -80, 260, 420 * k, t + 6, k, 12); embers(ctx, 0, -300, 600, 1400, t, k, 110, 4); }
    ctx.restore();
}
// pamphlet / broadsheet flying through frame
function pamphlet(ctx, x, y, s, rot, t, title = 'VAMPYRI', seed = 1) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s * (0.4 + 0.6 * Math.abs(Math.cos(t * 3 + seed))), s);
    ctx.fillStyle = '#e8dab8'; ctx.fillRect(-120, -160, 240, 320); ctx.strokeStyle = '#3a2a1a'; ctx.lineWidth = 3; ctx.strokeRect(-120, -160, 240, 320);
    ctx.fillStyle = '#2a1a10'; ctx.font = '700 34px Cinzel'; ctx.textAlign = 'center'; ctx.fillText(title, 0, -110);
    ctx.fillStyle = '#5a1010'; ctx.fillRect(-90, -90, 180, 110); ctx.fillStyle = '#e8dab8'; batShape(ctx, 0, -40, 1.6, 1.2, 0, '#e8dab8');
    ctx.fillStyle = 'rgba(40,30,20,0.6)'; for (let i = 0; i < 8; i++) ctx.fillRect(-96, 40 + i * 14, 192 - (i % 3) * 30, 5);
    ctx.restore();
}
