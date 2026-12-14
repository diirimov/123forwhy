// ============================================================================
// Environments & props
// ============================================================================
'use strict';
const TEX = {};

function initTextures() {
    // ---- stone wall (warm ashlar blocks), 1600x2400
    {
        const w = 1600, h = 2400, c = mkCanvas(w, h), x = c.getContext('2d'), r = rngFrom(5);
        x.fillStyle = '#3b3029'; x.fillRect(0, 0, w, h);
        const bh = 92;
        for (let row = 0; row * bh < h; row++) {
            let px = -(row % 2) * 90 - r() * 40;
            while (px < w) {
                const bw = 150 + r() * 120, v = r();
                const base = mix('#4a3d33', '#5d4c3e', v);
                x.fillStyle = col(base); x.fillRect(px + 3, row * bh + 3, bw - 6, bh - 6);
                const g = x.createLinearGradient(0, row * bh, 0, row * bh + bh);
                g.addColorStop(0, 'rgba(255,220,180,0.06)'); g.addColorStop(1, 'rgba(0,0,0,0.22)');
                x.fillStyle = g; x.fillRect(px + 3, row * bh + 3, bw - 6, bh - 6);
                for (let k = 0; k < 14; k++) { x.fillStyle = `rgba(${r() < .5 ? '0,0,0' : '255,230,200'},${0.03 + r() * 0.05})`; ellipse(x, px + r() * bw, row * bh + r() * bh, 4 + r() * 18, 2 + r() * 8); x.fill(); }
                px += bw;
            }
        }
        TEX.stone = c;
    }
    // ---- parchment 1000x1300
    {
        const w = 1000, h = 1300, c = mkCanvas(w, h), x = c.getContext('2d'), r = rngFrom(17);
        const g = x.createRadialGradient(w / 2, h / 2, 100, w / 2, h / 2, 800);
        g.addColorStop(0, '#e9d6ad'); g.addColorStop(0.6, '#d8bd8a'); g.addColorStop(1, '#8e6b3e');
        x.fillStyle = g; x.fillRect(0, 0, w, h);
        for (let i = 0; i < 400; i++) { x.fillStyle = `rgba(${90 + r() * 40},${60 + r() * 30},${30},${r() * 0.06})`; ellipse(x, r() * w, r() * h, 5 + r() * 60, 3 + r() * 40, r() * 3); x.fill(); }
        TEX.parch = c;
    }
    // ---- star field
    {
        const c = mkCanvas(1400, 1400), x = c.getContext('2d'), r = rngFrom(3);
        for (let i = 0; i < 420; i++) { const a = r() * 0.7 + 0.1; x.fillStyle = `rgba(220,228,255,${a})`; ellipse(x, r() * 1400, r() * 1400, r() * 1.6 + 0.3, r() * 1.6 + 0.3); x.fill(); }
        TEX.stars = c;
    }
}

// ------------------------------------------------------------ sky
function nightSky(ctx, t, o = {}) {
    const g = ctx.createLinearGradient(0, -400, 0, H + 200);
    g.addColorStop(0, o.top || '#05060f'); g.addColorStop(0.55, o.mid || '#121a35'); g.addColorStop(1, o.bot || '#2a2440');
    ctx.fillStyle = g; ctx.fillRect(-800, -800, W + 1600, H + 1600);
    ctx.globalAlpha = 0.9; ctx.drawImage(TEX.stars, -200, -300); ctx.globalAlpha = 1;
    if (o.moon !== false) {
        const mx = o.mx ?? 760, my = o.my ?? 330, mr = o.mr ?? 92;
        glow(ctx, mx, my, mr * 6, '#6f82c0', 0.35);
        glow(ctx, mx, my, mr * 2.4, '#c9d6ff', 0.4);
        ctx.fillStyle = '#e8ecf6'; ellipse(ctx, mx, my, mr, mr); ctx.fill();
        ctx.fillStyle = 'rgba(150,160,190,0.35)'; ellipse(ctx, mx - 25, my - 18, 22, 18); ctx.fill(); ellipse(ctx, mx + 28, my + 22, 14, 12); ctx.fill(); ellipse(ctx, mx + 10, my - 40, 9, 8); ctx.fill();
    }
    // drifting clouds
    fogLayer(ctx, t, o.cloudY ?? 420, 260, '#8a96c4', 0.35, 14, 4, 1.4);
    fogLayer(ctx, t, (o.cloudY ?? 420) + 200, 200, '#3a4170', 0.5, 22, 8, 1.2);
}

// ------------------------------------------------------------ convent exterior silhouette
function conventExterior(ctx, t, o = {}) {
    const base = o.base ?? 1500, lit = o.lit ?? 1;
    ctx.save();
    // far hills
    ctx.fillStyle = '#0e1024';
    ctx.beginPath(); ctx.moveTo(-600, base - 60); for (let i = 0; i <= 10; i++) ctx.lineTo(-600 + i * 230, base - 120 - Math.sin(i * 1.7) * 60); ctx.lineTo(1700, H + 600); ctx.lineTo(-600, H + 600); ctx.fill();
    const wall = '#0a0a16';
    ctx.fillStyle = wall;
    // main nave
    ctx.beginPath(); ctx.moveTo(60, base); ctx.lineTo(60, base - 520); ctx.lineTo(560, base - 760); ctx.lineTo(1060, base - 520); ctx.lineTo(1060, base); ctx.fill();
    // bell tower
    ctx.fillRect(160, base - 1060, 230, 1060);
    ctx.beginPath(); ctx.moveTo(140, base - 1060); ctx.lineTo(275, base - 1400); ctx.lineTo(410, base - 1060); ctx.fill();
    ctx.fillRect(270, base - 1520, 10, 140); ctx.fillRect(246, base - 1480, 58, 9);
    // buttresses
    for (let i = 0; i < 4; i++) { const bx = 470 + i * 160; ctx.beginPath(); ctx.moveTo(bx, base); ctx.lineTo(bx, base - 470); ctx.lineTo(bx + 30, base - 500); ctx.lineTo(bx + 60, base); ctx.fill(); }
    // rim moonlight on roof edges
    ctx.strokeStyle = 'rgba(150,170,230,0.35)'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(560, base - 760); ctx.lineTo(1060, base - 520); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(275, base - 1400); ctx.lineTo(410, base - 1060); ctx.stroke();
    // lit gothic windows
    const win = (x, y, w, h, k) => {
        const f = lit * (0.85 + 0.15 * fbm(t * 3 + k, k));
        ctx.save();
        ctx.beginPath(); ctx.moveTo(x - w / 2, y + h / 2); ctx.lineTo(x - w / 2, y - h / 2 + w / 2); ctx.quadraticCurveTo(x - w / 2, y - h / 2, x, y - h / 2 - w * 0.2); ctx.quadraticCurveTo(x + w / 2, y - h / 2, x + w / 2, y - h / 2 + w / 2); ctx.lineTo(x + w / 2, y + h / 2); ctx.closePath();
        const g = ctx.createLinearGradient(0, y - h / 2, 0, y + h / 2); g.addColorStop(0, col('#ffd790', f)); g.addColorStop(1, col('#d8782f', f));
        ctx.fillStyle = g; ctx.fill();
        ctx.strokeStyle = wall; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(x, y - h / 2); ctx.lineTo(x, y + h / 2); ctx.moveTo(x - w / 2, y); ctx.lineTo(x + w / 2, y); ctx.stroke();
        ctx.restore();
        glow(ctx, x, y, w * 3.2, '#ff9d45', 0.38 * f);
    };
    [[560, base - 430, 90, 220], [700, base - 340, 60, 150], [840, base - 340, 60, 150], [980, base - 300, 50, 130], [275, base - 860, 56, 140], [560, base - 140, 70, 160]].forEach((w, i) => win(...w, i));
    if (o.belfry) glow(ctx, 275, base - 1180, 90, '#ffbe6b', 0.25 * o.belfry);
    ctx.restore();
}

// graveyard crosses & dead trees (foreground parallax)
function graveyard(ctx, t, y, seed = 2, scale = 1) {
    const r = rngFrom(seed);
    ctx.fillStyle = '#030308';
    for (let i = 0; i < 9; i++) {
        const x = -100 + i * 150 + r() * 60, h = (90 + r() * 110) * scale, tl = (r() - .5) * 0.2;
        ctx.save(); ctx.translate(x, y + r() * 40); ctx.rotate(tl);
        ctx.fillRect(-7 * scale, -h, 14 * scale, h + 40); ctx.fillRect(-32 * scale, -h * 0.75, 64 * scale, 13 * scale);
        ctx.restore();
    }
    ctx.beginPath(); ctx.moveTo(-200, y + 30); ctx.quadraticCurveTo(540, y - 30, 1300, y + 40); ctx.lineTo(1300, y + 800); ctx.lineTo(-200, y + 800); ctx.fill();
}
function deadTree(ctx, x, y, s, seed, t) {
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    ctx.strokeStyle = '#030308'; ctx.lineCap = 'round';
    const br = (len, ang, w, d, k) => {
        if (d > 6 || len < 8) return;
        const sw = Math.sin(t * 0.8 + k) * 0.02 * d;
        ctx.save(); ctx.rotate(ang + sw); ctx.lineWidth = w; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, -len); ctx.stroke(); ctx.translate(0, -len);
        const r = hash(k * 3.1 + seed);
        br(len * (0.62 + r * 0.15), -0.45 - r * 0.3, w * 0.66, d + 1, k * 2 + 1);
        br(len * (0.58 + r * 0.2), 0.35 + r * 0.35, w * 0.62, d + 1, k * 2 + 2);
        ctx.restore();
    };
    br(260, 0.05, 30, 0, seed);
    ctx.restore();
}

// ------------------------------------------------------------ candle
function candle(ctx, x, y, s, t, o = {}) {
    const seed = o.seed || 0, h = (o.h ?? 160);
    const wild = o.wild ?? 0, blue = o.blue ?? 0, out = o.out ?? 0, k = o.k ?? 1;
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    // holder
    if (o.holder !== false) {
        ctx.fillStyle = '#3a2814'; ellipse(ctx, 0, 6, 46, 11); ctx.fill();
        const g = ctx.createLinearGradient(-40, 0, 40, 0); g.addColorStop(0, '#5a3d18'); g.addColorStop(0.4, '#c8964a'); g.addColorStop(1, '#3a2510');
        ctx.fillStyle = g; ellipse(ctx, 0, 0, 40, 9); ctx.fill();
    }
    // wax
    const wg = ctx.createLinearGradient(-18, 0, 18, 0); wg.addColorStop(0, '#b8a888'); wg.addColorStop(0.45, '#f3ead4'); wg.addColorStop(1, '#a08f70');
    ctx.fillStyle = wg; ctx.fillRect(-17, -h, 34, h);
    ellipse(ctx, 0, -h, 17, 4.5); ctx.fillStyle = '#d9ccb0'; ctx.fill();
    ctx.fillStyle = '#efe4c8'; ctx.beginPath(); ctx.moveTo(8, -h); ctx.quadraticCurveTo(12, -h + 30 + seed % 3 * 10, 9, -h + 46); ctx.quadraticCurveTo(5, -h + 30, 5, -h); ctx.fill();
    // warm light on wax from flame
    glow(ctx, 0, -h + 10, 40, '#ffb060', 0.35 * (1 - out), 'source-atop');
    ctx.strokeStyle = '#1b1208'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(0, -h); ctx.lineTo(0, -h - 10); ctx.stroke();
    // flame
    if (out < 1) {
        const f = 1 - out;
        const n1 = fbm(t * 6 + seed, seed), n2 = fbm(t * 9 + seed * 2, seed + 4);
        const lean = n1 * 0.12 + wild * Math.sin(t * 7 + seed) * 0.6 + (o.lean || 0);
        const stretch = (1 + n2 * 0.12 + wild * 0.8 * Math.abs(Math.sin(t * 5.3 + seed))) * f * (o.size || 1);
        ctx.save(); ctx.translate(0, -h - 8); ctx.rotate(lean); ctx.scale(1, stretch);
        const fl = (a, w, hh, c0, c1) => {
            const g = ctx.createRadialGradient(0, -hh * 0.3, 1, 0, -hh * 0.3, hh);
            g.addColorStop(0, c0); g.addColorStop(1, c1);
            ctx.fillStyle = g; ctx.globalAlpha = a;
            ctx.beginPath(); ctx.moveTo(0, -hh); ctx.bezierCurveTo(w, -hh * 0.4, w, 0, 0, 4); ctx.bezierCurveTo(-w, 0, -w, -hh * 0.4, 0, -hh); ctx.fill();
        };
        const outerC = blue > 0 ? col(mix('#ff9a3a', '#5a8cff', blue), 0) : 'rgba(255,140,40,0)';
        fl(0.9, 15, 60, col(mix('#ffe9b0', '#cfe0ff', blue)), outerC);
        fl(1, 8, 36, '#fffbe8', col(mix('#ffc060', '#7aa8ff', blue), 0.6));
        ctx.globalAlpha = 0.8; ctx.fillStyle = col(mix('#3a60ff', '#1030ff', blue), 0.6); ellipse(ctx, 0, -2, 4, 6); ctx.fill();
        ctx.restore();
        const gl = k * f * (0.9 + 0.1 * n1);
        glow(ctx, 0, -h - 30, 170, blue > .3 ? '#6a8cff' : '#ff9f45', 0.55 * gl);
        glow(ctx, 0, -h - 30, 60, '#fff0c0', 0.45 * gl);
    }
    if (o.smoke) smokeWisp(ctx, 0, -h - 10, t, o.smoke, seed);
    ctx.restore();
}
function smokeWisp(ctx, x, y, t, a, seed = 0) {
    ctx.save(); ctx.strokeStyle = `rgba(200,200,215,${0.35 * a})`; ctx.lineWidth = 3; ctx.lineCap = 'round';
    for (let j = 0; j < 2; j++) {
        ctx.beginPath(); ctx.moveTo(x, y);
        for (let i = 1; i < 20; i++) { const yy = y - i * 12, xx = x + Math.sin(i * 0.5 - t * 3 + j * 2 + seed) * i * 1.6; ctx.lineTo(xx, yy); }
        ctx.globalAlpha = 0.8 - j * 0.3; ctx.stroke();
    }
    ctx.restore();
}

// ------------------------------------------------------------ chapel interior
function gothicWindow(ctx, x, y, w, h, t, o = {}) {
    const k = o.k ?? 1;
    ctx.save();
    // frame
    const path = (pad = 0) => {
        ctx.beginPath(); ctx.moveTo(x - w / 2 - pad, y + h / 2 + pad); ctx.lineTo(x - w / 2 - pad, y - h / 2 + w / 2);
        ctx.quadraticCurveTo(x - w / 2 - pad, y - h / 2 - pad, x, y - h / 2 - w * 0.25 - pad); ctx.quadraticCurveTo(x + w / 2 + pad, y - h / 2 - pad, x + w / 2 + pad, y - h / 2 + w / 2); ctx.lineTo(x + w / 2 + pad, y + h / 2 + pad); ctx.closePath();
    };
    path(26); ctx.fillStyle = '#211a17'; ctx.fill();
    path(0);
    const g = ctx.createLinearGradient(0, y - h / 2, 0, y + h / 2);
    g.addColorStop(0, col(o.c0 || '#7f95d6', k)); g.addColorStop(1, col(o.c1 || '#2d3a72', k));
    ctx.fillStyle = g; ctx.fill();
    // stained glass panes: diamond lattice + coloured pieces
    ctx.save(); path(0); ctx.clip();
    const r = rngFrom(o.seed || 7);
    const pal = ['#8a2433', '#3c5aa8', '#c8913f', '#2e6a5a', '#5a2a70'];
    for (let yy = y - h / 2 - 60; yy < y + h / 2; yy += 44) for (let xx = x - w / 2 - 44; xx < x + w / 2 + 44; xx += 44) {
        if (r() < 0.55) { ctx.fillStyle = col(pal[Math.floor(r() * pal.length)], 0.38 * k); ctx.beginPath(); ctx.moveTo(xx, yy - 22); ctx.lineTo(xx + 22, yy); ctx.lineTo(xx, yy + 22); ctx.lineTo(xx - 22, yy); ctx.fill(); }
    }
    ctx.strokeStyle = 'rgba(10,8,12,0.85)'; ctx.lineWidth = 3;
    for (let d = -h; d < h + w; d += 44) { ctx.beginPath(); ctx.moveTo(x - w / 2, y - h / 2 + d); ctx.lineTo(x + w / 2, y - h / 2 + d - w); ctx.stroke(); ctx.beginPath(); ctx.moveTo(x - w / 2, y - h / 2 + d - w); ctx.lineTo(x + w / 2, y - h / 2 + d); ctx.stroke(); }
    ctx.lineWidth = 9; ctx.strokeStyle = '#191311'; ctx.beginPath(); ctx.moveTo(x, y - h); ctx.lineTo(x, y + h); ctx.stroke();
    ctx.restore();
    glow(ctx, x, y, Math.max(w, h) * 0.8, o.c0 || '#7f95d6', 0.3 * k);
    ctx.restore();
}
function lightShaft(ctx, x0, y0, w0, x1, y1, w1, color, a, t, seed = 0) {
    const flick = 0.85 + 0.15 * fbm(t * 0.7, seed);
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    const g = ctx.createLinearGradient(x0, y0, x1, y1);
    g.addColorStop(0, col(color, a * flick)); g.addColorStop(1, col(color, 0));
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.moveTo(x0 - w0 / 2, y0); ctx.lineTo(x0 + w0 / 2, y0); ctx.lineTo(x1 + w1 / 2, y1); ctx.lineTo(x1 - w1 / 2, y1); ctx.closePath(); ctx.fill();
    ctx.restore();
}
function dustMotes(ctx, t, n, region, color = '#ffe3b0', seed = 3, a = 0.6) {
    const [x0, y0, x1, y1] = region; const r = rngFrom(seed);
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    for (let i = 0; i < n; i++) {
        const px = x0 + ((r() * (x1 - x0) + Math.sin(t * 0.3 + i) * 40 + t * (r() - .5) * 20) % (x1 - x0) + (x1 - x0)) % (x1 - x0);
        const py = y0 + ((r() * (y1 - y0) - t * (8 + r() * 20)) % (y1 - y0) + (y1 - y0)) % (y1 - y0);
        const s = 1 + r() * 2.5, tw = 0.5 + 0.5 * Math.sin(t * (1 + r() * 2) + i);
        ctx.fillStyle = col(color, a * tw * (0.3 + r() * 0.7)); ellipse(ctx, px, py, s, s); ctx.fill();
    }
    ctx.restore();
}
function stoneWall(ctx, x, y, w, h, tint = 0, light) {
    ctx.save();
    ctx.beginPath(); ctx.rect(x, y, w, h); ctx.clip();
    for (let yy = y; yy < y + h; yy += TEX.stone.height) for (let xx = x; xx < x + w; xx += TEX.stone.width) ctx.drawImage(TEX.stone, xx, yy);
    ctx.fillStyle = `rgba(8,10,22,${0.55 + tint})`; ctx.fillRect(x, y, w, h);
    ctx.restore();
}
function pillar(ctx, x, y0, y1, w, col1 = '#1b1513', rim = '#ffb46a', ra = 0.35) {
    const g = ctx.createLinearGradient(x - w / 2, 0, x + w / 2, 0);
    g.addColorStop(0, '#070609'); g.addColorStop(0.7, col1); g.addColorStop(0.92, col(rim, ra)); g.addColorStop(1, '#070609');
    ctx.fillStyle = g; ctx.fillRect(x - w / 2, y0, w, y1 - y0);
}
// full chapel backdrop: back wall + 3 windows + altar w/ crucifix + floor
function chapel(ctx, t, o = {}) {
    const k = o.k ?? 1;
    stoneWall(ctx, -600, -600, 2300, 3200, o.dark ?? 0);
    // arches
    ctx.fillStyle = 'rgba(5,4,8,0.75)';
    for (let i = -1; i <= 3; i++) { const ax = 40 + i * 500; ctx.beginPath(); ctx.moveTo(ax - 40, 1700); ctx.lineTo(ax - 40, 300); ctx.quadraticCurveTo(ax + 250, -260, ax + 540, 300); ctx.lineTo(ax + 540, 1700); ctx.lineTo(ax + 500, 1700); ctx.lineTo(ax + 500, 320); ctx.quadraticCurveTo(ax + 250, -180, ax, 320); ctx.lineTo(ax, 1700); ctx.fill(); }
    gothicWindow(ctx, 540, 520, 230, 560, t, { k: k * (o.winK ?? 1), seed: 3 });
    gothicWindow(ctx, 130, 640, 140, 420, t, { k: k * 0.7 * (o.winK ?? 1), seed: 5 });
    gothicWindow(ctx, 950, 640, 140, 420, t, { k: k * 0.7 * (o.winK ?? 1), seed: 9 });
    // floor
    const fg = ctx.createLinearGradient(0, 1250, 0, 2300); fg.addColorStop(0, '#1a1414'); fg.addColorStop(1, '#070508');
    ctx.fillStyle = fg; ctx.fillRect(-700, 1250, 2500, 1500);
    ctx.strokeStyle = 'rgba(255,210,160,0.05)'; ctx.lineWidth = 2;
    for (let i = -10; i <= 10; i++) { ctx.beginPath(); ctx.moveTo(540 + i * 60, 1250); ctx.lineTo(540 + i * 260, 2400); ctx.stroke(); }
    for (let j = 0; j < 8; j++) { const yy = 1250 + Math.pow(j / 8, 1.6) * 1100; ctx.beginPath(); ctx.moveTo(-700, yy); ctx.lineTo(1800, yy); ctx.stroke(); }
    // altar
    if (o.altar !== false) {
        ctx.fillStyle = '#120d0c'; ctx.fillRect(330, 1020, 420, 240);
        ctx.fillStyle = '#5e1622'; ctx.fillRect(345, 1032, 390, 150);
        ctx.fillStyle = PAL.gold; ctx.fillRect(345, 1176, 390, 8);
        drawCrucifix(ctx, 540, 990, 1.3, null, 0.6 * k);
        candle(ctx, 380, 1020, 0.55, t, { seed: 21, h: 140, k: 0.8 * k, wild: o.wild || 0, blue: o.blue || 0, out: o.out || 0 });
        candle(ctx, 700, 1020, 0.55, t, { seed: 22, h: 140, k: 0.8 * k, wild: o.wild || 0, blue: o.blue || 0, out: o.out || 0 });
    }
    lightShaft(ctx, 540, 520, 220, 380, 1900, 620, '#8aa0e0', 0.13 * k * (o.winK ?? 1), t, 1);
    lightShaft(ctx, 130, 640, 130, -60, 1800, 400, '#8aa0e0', 0.08 * k * (o.winK ?? 1), t, 2);
    lightShaft(ctx, 950, 640, 130, 1150, 1800, 400, '#8aa0e0', 0.08 * k * (o.winK ?? 1), t, 3);
}

// ------------------------------------------------------------ doors
function bigDoors(ctx, cx, cy, w, h, open, t, o = {}) {
    // open: 0 closed .. 1 fully open (leaves rotate outward -> narrow)
    ctx.save();
    // light beyond
    if (open > 0) {
        const g = ctx.createLinearGradient(0, cy - h / 2, 0, cy + h / 2);
        g.addColorStop(0, o.beyond0 || '#ffe2b0'); g.addColorStop(1, o.beyond1 || '#d48a48');
        ctx.fillStyle = g; ctx.fillRect(cx - w / 2, cy - h / 2, w, h);
        glow(ctx, cx, cy, w * 1.6 * (0.4 + open), '#ffcf8a', 0.6 * open);
    }
    const leaf = (side) => {
        const lw = (w / 2) * (1 - open * 0.82);
        const x0 = side < 0 ? cx - w / 2 : cx + w / 2 - lw;
        const g = ctx.createLinearGradient(x0, 0, x0 + lw, 0);
        g.addColorStop(0, '#2a1a10'); g.addColorStop(0.5, '#4a2e18'); g.addColorStop(1, '#22150c');
        ctx.fillStyle = g; ctx.fillRect(x0, cy - h / 2, lw, h);
        ctx.strokeStyle = 'rgba(0,0,0,0.5)'; ctx.lineWidth = 3;
        for (let i = 1; i < 5; i++) { ctx.beginPath(); ctx.moveTo(x0 + lw * i / 5, cy - h / 2); ctx.lineTo(x0 + lw * i / 5, cy + h / 2); ctx.stroke(); }
        ctx.fillStyle = '#191512';
        [0.2, 0.5, 0.8].forEach(f => { ctx.fillRect(x0, cy - h / 2 + h * f - 12, lw, 24); for (let i = 0; i < 6; i++) { ctx.fillStyle = '#5c5048'; ellipse(ctx, x0 + lw * (i + .5) / 6, cy - h / 2 + h * f, 4, 4); ctx.fill(); ctx.fillStyle = '#191512'; } });
    };
    leaf(-1); leaf(1);
    // arch frame
    ctx.fillStyle = '#0e0b0a';
    ctx.beginPath(); ctx.moveTo(cx - w / 2 - 80, cy + h / 2); ctx.lineTo(cx - w / 2 - 80, cy - h / 2); ctx.quadraticCurveTo(cx, cy - h / 2 - w * 0.9, cx + w / 2 + 80, cy - h / 2); ctx.lineTo(cx + w / 2 + 80, cy + h / 2); ctx.lineTo(cx + w / 2, cy + h / 2); ctx.lineTo(cx + w / 2, cy - h / 2); ctx.quadraticCurveTo(cx, cy - h / 2 - w * 0.6, cx - w / 2, cy - h / 2); ctx.lineTo(cx - w / 2, cy + h / 2); ctx.fill();
    ctx.restore();
}

// ------------------------------------------------------------ town square
function townSquare(ctx, t, o = {}) {
    const glowK = o.fire ?? 0;
    const r = rngFrom(41);
    // timber houses rows (2 depths)
    [[0.55, '#0d0b14', 1150, 0.8], [1, '#08070c', 1300, 1]].forEach(([d, c, base, s], li) => {
        let x = -400;
        while (x < 1500) {
            const w = (180 + r() * 140) * s, h = (380 + r() * 300) * s;
            ctx.fillStyle = c;
            ctx.fillRect(x, base - h, w, h + 900);
            ctx.beginPath(); ctx.moveTo(x - 14, base - h); ctx.lineTo(x + w / 2, base - h - w * 0.75); ctx.lineTo(x + w + 14, base - h); ctx.fill();
            // timber pattern + windows
            ctx.strokeStyle = 'rgba(0,0,0,0.6)'; ctx.lineWidth = 6;
            for (let k = 1; k < 3; k++) { ctx.beginPath(); ctx.moveTo(x, base - h * k / 3); ctx.lineTo(x + w, base - h * k / 3); ctx.stroke(); }
            const nwin = 1 + Math.floor(r() * 3);
            for (let k = 0; k < nwin; k++) {
                if (r() < 0.55) {
                    const wx = x + w * (k + .5) / nwin, wy = base - h * (0.45 + r() * 0.35);
                    const f = 0.6 + 0.4 * fbm(t * 2 + k + x, k);
                    ctx.fillStyle = col('#ffb35c', 0.75 * f); ctx.fillRect(wx - 14, wy - 20, 28, 40);
                    glow(ctx, wx, wy, 70, '#ff9a40', 0.25 * f);
                }
            }
            // fire light on facades
            if (glowK > 0) { ctx.fillStyle = col('#ff7a2a', 0.16 * glowK * li); ctx.fillRect(x, base - h, w, h); }
            x += w + 10;
        }
    });
    // cobbles ground
    const g = ctx.createLinearGradient(0, 1300, 0, 2400); g.addColorStop(0, '#15100e'); g.addColorStop(1, '#060406');
    ctx.fillStyle = g; ctx.fillRect(-600, 1300, 2300, 1300);
    if (glowK > 0) glow(ctx, 540, 1350, 900, '#ff6a20', 0.35 * glowK);
}

function stake(ctx, x, y, s, t, o = {}) {
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    const r = rngFrom(77);
    // pyre bundles
    for (let i = 0; i < 26; i++) {
        const a = (r() - .5) * 1.2, len = 160 + r() * 120, bx = (r() - .5) * 300, by = -r() * 90;
        ctx.save(); ctx.translate(bx, by); ctx.rotate(a + Math.PI / 2);
        ctx.fillStyle = r() < .5 ? '#2a1a0e' : '#3a2412'; ctx.fillRect(-len / 2, -9, len, 18); ctx.restore();
    }
    // post
    const g = ctx.createLinearGradient(-16, 0, 16, 0); g.addColorStop(0, '#120a06'); g.addColorStop(0.6, '#3b2614'); g.addColorStop(1, '#120a06');
    ctx.fillStyle = g; ctx.fillRect(-16, -760, 32, 760);
    ctx.restore();
}

// ------------------------------------------------------------ fire (stateless particles)
function fire(ctx, x, y, w, hgt, t, k, seed = 1) {
    if (k <= 0) return;
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    glow(ctx, x, y - hgt * 0.3, w * 2.4, '#ff6a1a', 0.5 * k);
    glow(ctx, x, y - hgt * 0.2, w * 1.2, '#ffb050', 0.5 * k);
    const N = 90;
    for (let i = 0; i < N; i++) {
        const life = 0.55 + hash(i + seed) * 0.6;
        const birth = hash(i * 3.7 + seed) * life;
        const age = ((t + birth) % life) / life;            // 0..1
        const px = x + (hash(i * 1.3 + seed) - .5) * w * (1 - age * 0.6) + Math.sin(t * 4 + i) * 12 * age;
        const py = y - age * hgt * (0.6 + hash(i * 2.1) * 0.6) * k;
        const sz = (1 - age) * (w * 0.18 + hash(i) * w * 0.12) * (0.4 + 0.6 * k);
        const c = age < 0.3 ? '#fff0b0' : age < 0.6 ? '#ffa030' : '#c8401a';
        ctx.globalAlpha = (1 - age) * 0.5 * k;
        ctx.drawImage(glowSprite(c), px - sz, py - sz * 1.4, sz * 2, sz * 2.8);
    }
    ctx.restore();
}
function embers(ctx, x, y, w, hgt, t, k, n = 70, seed = 3) {
    if (k <= 0) return;
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    for (let i = 0; i < n; i++) {
        const life = 2 + hash(i + seed) * 2.5, birth = hash(i * 5.1 + seed) * life;
        const age = ((t + birth) % life) / life;
        const px = x + (hash(i * 7.7) - .5) * w + Math.sin(t * 1.5 + i * 2) * 60 * age + age * 80 * (hash(i * 9.1) - .3);
        const py = y - age * hgt;
        const a = Math.sin(age * Math.PI) * k * (0.5 + 0.5 * Math.sin(t * 20 + i));
        ctx.fillStyle = col('#ffb050', a); ellipse(ctx, px, py, 2.6, 2.6); ctx.fill();
        glow(ctx, px, py, 12, '#ff7a20', a * 0.5);
    }
    ctx.restore();
}
function smoke(ctx, x, y, w, hgt, t, k, color = '#2a2430', seed = 5) {
    if (k <= 0) return;
    const sp = fogSprite();
    ctx.save();
    for (let i = 0; i < 22; i++) {
        const life = 4 + hash(i + seed) * 3, birth = hash(i * 2.3 + seed) * life;
        const age = ((t + birth) % life) / life;
        const px = x + (hash(i * 4.1) - .5) * w * 0.5 + age * 160 * (hash(i * 8.3) - .2) + Math.sin(t * 0.6 + i) * 40;
        const py = y - age * hgt;
        const sz = 200 + age * 600;
        ctx.globalAlpha = Math.sin(age * Math.PI) * 0.55 * k;
        const tc = pooled('smoketint' + color, sp.width, sp.height), tx = tc.getContext('2d');
        tx.drawImage(sp, 0, 0); tx.globalCompositeOperation = 'source-in'; tx.fillStyle = color; tx.fillRect(0, 0, sp.width, sp.height);
        ctx.drawImage(tc, px - sz / 2, py - sz / 2, sz, sz);
    }
    ctx.restore();
}
function ash(ctx, t, n, a = 0.6, seed = 9) {
    ctx.save();
    for (let i = 0; i < n; i++) {
        const sp = 40 + hash(i + seed) * 60;
        const px = (hash(i * 3.3) * 1300 - 100 + Math.sin(t * 0.8 + i) * 50 + t * 15) % 1300 - 100;
        const py = ((hash(i * 7.1) * 2200 + t * sp) % 2200) - 140;
        const s = 2 + hash(i * 1.7) * 4;
        ctx.fillStyle = `rgba(210,205,215,${a * (0.3 + hash(i) * 0.7)})`;
        ctx.save(); ctx.translate(px, py); ctx.rotate(t * (hash(i) - .5) * 4); ctx.fillRect(-s, -s / 2, s * 2, s); ctx.restore();
    }
    ctx.restore();
}

// ------------------------------------------------------------ parchment pact (mirror-script, seals)
function pact(ctx, cx, cy, s, t, o = {}) {
    const write = o.write ?? 1, seal = o.seal ?? 1, sig = o.sig ?? 1;
    ctx.save(); ctx.translate(cx, cy); ctx.scale(s, s); ctx.rotate(o.rot || -0.04);
    const w = 760, h = 980;
    ctx.shadowColor = 'rgba(0,0,0,0.7)'; ctx.shadowBlur = 40;
    ctx.drawImage(TEX.parch, -w / 2, -h / 2, w, h); ctx.shadowBlur = 0;
    // script lines (written right-to-left, mirrored — as the alleged pact was)
    const r = rngFrom(55);
    ctx.strokeStyle = '#2a140c'; ctx.lineCap = 'round';
    const lines = 16;
    for (let l = 0; l < lines; l++) {
        const y = -h / 2 + 120 + l * 44;
        const prog = clamp(write * lines - l);
        if (prog <= 0) break;
        let x = w / 2 - 70; const end = -w / 2 + 70 + r() * 80;
        const total = x - end;
        ctx.lineWidth = 2.4;
        while (x > end) {
            const ww = 14 + r() * 40;
            if ((w / 2 - 70 - x) / total > prog) break;
            ctx.beginPath(); ctx.moveTo(x, y);
            const n = Math.floor(ww / 7);
            for (let k = 0; k < n; k++) { const xx = x - k * 7; ctx.quadraticCurveTo(xx - 3, y - 10 - r() * 14 * (r() < .2 ? 2 : 1), xx - 6, y + (r() - .5) * 4); }
            ctx.stroke();
            x -= ww + 12;
        }
        if (prog < 1) { // quill tip glow
            const qx = w / 2 - 70 - total * prog;
            glow(ctx, qx, y, 30, '#ff9040', 0.4);
        }
    }
    // signatures: demonic sigils at bottom
    if (sig > 0) {
        ctx.save(); ctx.lineWidth = 3; ctx.strokeStyle = `rgba(110,15,20,${sig})`;
        const sg = [[-200, 330], [-40, 360], [130, 320], [250, 370]];
        sg.forEach(([sx, sy], i) => {
            const p = clamp(sig * 4 - i); if (p <= 0) return;
            const rr = rngFrom(200 + i); ctx.beginPath(); ctx.moveTo(sx, sy);
            for (let k = 0; k < 12 * p; k++) ctx.lineTo(sx + (rr() - .5) * 120, sy + (rr() - .5) * 50);
            ctx.stroke();
        });
        ctx.restore();
    }
    // wax seal
    if (seal > 0) {
        const sc = backOut(seal, 2.2);
        ctx.save(); ctx.translate(250, 210); ctx.scale(sc, sc);
        ctx.fillStyle = '#5e0d14'; ctx.beginPath();
        for (let i = 0; i < 18; i++) { const a = i / 18 * TAU, rr = 70 + (i % 2) * 9 + hash(i) * 6; ctx.lineTo(Math.cos(a) * rr, Math.sin(a) * rr); }
        ctx.fill();
        const g = ctx.createRadialGradient(-15, -15, 5, 0, 0, 60); g.addColorStop(0, '#b02a32'); g.addColorStop(1, '#600d16');
        ctx.fillStyle = g; ellipse(ctx, 0, 0, 56, 56); ctx.fill();
        ctx.strokeStyle = 'rgba(40,0,5,0.8)'; ctx.lineWidth = 4;
        ctx.beginPath(); for (let i = 0; i < 5; i++) { const a = -Math.PI / 2 + i * TAU * 2 / 5; ctx.lineTo(Math.cos(a) * 36, Math.sin(a) * 36); } ctx.closePath(); ctx.stroke();
        ellipse(ctx, 0, 0, 44, 44); ctx.stroke();
        ctx.restore();
    }
    ctx.restore();
}

// rosary: beads along a catenary-ish chain
function rosary(ctx, pts, t) {
    ctx.save();
    ctx.strokeStyle = '#6b4a2a'; ctx.lineWidth = 2; ctx.beginPath(); pts.forEach((p, i) => i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])); ctx.stroke();
    pts.forEach((p, i) => {
        if (i === pts.length - 1) { drawCrucifix(ctx, p[0], p[1] + 50, 0.45, null, 0.3); return; }
        const g = ctx.createRadialGradient(p[0] - 2, p[1] - 2, 0.5, p[0], p[1], 8);
        g.addColorStop(0, '#e9c48a'); g.addColorStop(1, '#4a2a14');
        ctx.fillStyle = g; ellipse(ctx, p[0], p[1], i % 11 === 0 ? 8 : 6, i % 11 === 0 ? 8 : 6); ctx.fill();
    });
    ctx.restore();
}
