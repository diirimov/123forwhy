// ============================================================================
// ENV — painted, inked environment kit shared by all sections: skies, Roman architecture, street furniture,
// market goods, cloth, smoke, light. Everything is drawn in world units and is a pure function of t.
// ============================================================================
'use strict';

// ---------------------------------------------------------------- generic helpers
function poly(ctx, pts) { ctx.beginPath(); pts.forEach((p, i) => i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])); ctx.closePath(); }
function inkRect(ctx, x, y, w, h, fill, lw = 2.2, ink = INK) { ctx.fillStyle = fill; ctx.fillRect(x, y, w, h); if (lw) { ctx.lineWidth = lw; ctx.strokeStyle = ink; ctx.strokeRect(x, y, w, h); } }
function vgrad(ctx, y0, y1, stops) { const g = ctx.createLinearGradient(0, y0, 0, y1); stops.forEach(([o, c]) => g.addColorStop(o, c)); return g; }
function hgrad(ctx, x0, x1, stops) { const g = ctx.createLinearGradient(x0, 0, x1, 0); stops.forEach(([o, c]) => g.addColorStop(o, c)); return g; }
function archPath(ctx, x, y, w, h) { const r = w / 2; ctx.beginPath(); ctx.moveTo(x - r, y); ctx.lineTo(x - r, y - h + r); ctx.arc(x, y - h + r, r, Math.PI, 0); ctx.lineTo(x + r, y); ctx.closePath(); }
// soft cast shadow / ambient occlusion band
function aoBand(ctx, x, y, w, h, a = 0.45) { const g = ctx.createLinearGradient(0, y, 0, y + h); g.addColorStop(0, `rgba(10,4,8,${a})`); g.addColorStop(1, 'rgba(10,4,8,0)'); ctx.fillStyle = g; ctx.fillRect(x, y, w, h); }

// ---------------------------------------------------------------- skies
function skyGrad(ctx, stops, y0 = -1200, y1 = 1600) { ctx.fillStyle = vgrad(ctx, y0, y1, stops); ctx.fillRect(-3000, -3000, 12000, 9000); }
function clouds(ctx, t, o = {}) {      // long painted streaks drifting
    const r = rngFrom(o.seed || 4), n = o.n || 9;
    for (let i = 0; i < n; i++) {
        const y = (o.y0 ?? -200) + r() * (o.h ?? 700), w = 300 + r() * 700, x = ((r() * 3000 + t * (8 + r() * 10)) % 3600) - 900 + (o.x0 || 0);
        ctx.fillStyle = col(o.col || '#ffd9a8', (o.a ?? 0.35) * (0.4 + r() * 0.6));
        ctx.beginPath(); ctx.ellipse(x, y, w / 2, 16 + r() * 26, 0, 0, TAU); ctx.fill();
        ctx.fillStyle = col(o.shade || '#a0503a', (o.a ?? 0.35) * 0.5); ctx.beginPath(); ctx.ellipse(x + 20, y + 14, w / 2.4, 10 + r() * 10, 0, 0, TAU); ctx.fill();
    }
}

// ---------------------------------------------------------------- Roman architecture
const ROMA = { plaster: ['#d9a46c', '#c98a58', '#e2b884', '#b8744a', '#d69a62', '#c47c52'], stone: '#d6c0a0', marble: '#eee2cc', tile: '#a5452a', wood: '#5a3018', shadow: '#2a0e10' };

function column(ctx, x, y0, y1, w, o = {}) {        // fluted column, base & capital; y0 = top, y1 = ground
    const c = o.col || ROMA.marble, L = o.lightX ?? -0.6;
    const g = ctx.createLinearGradient(x - w / 2, 0, x + w / 2, 0);
    g.addColorStop(0, col(mix(c, '#fff4dc', L < 0 ? 0.35 : 0))); g.addColorStop(0.45, col(c)); g.addColorStop(1, col(mix(c, o.dark || '#4a2418', 0.55)));
    ctx.fillStyle = g; ctx.fillRect(x - w / 2, y0 + w * 0.5, w, y1 - y0 - w * 0.9);
    ctx.strokeStyle = 'rgba(60,30,20,0.28)'; ctx.lineWidth = Math.max(1, w * 0.04);
    for (let i = 1; i < 6; i++) { const xx = x - w / 2 + i * w / 6; ctx.beginPath(); ctx.moveTo(xx, y0 + w * 0.6); ctx.lineTo(xx, y1 - w * 0.45); ctx.stroke(); }
    inkRect(ctx, x - w * 0.7, y0, w * 1.4, w * 0.28, col(mix(c, '#fff', 0.1)), o.lw ?? 2);
    inkRect(ctx, x - w * 0.6, y0 + w * 0.28, w * 1.2, w * 0.22, col(mix(c, '#6a4030', 0.2)), o.lw ?? 2);
    inkRect(ctx, x - w * 0.68, y1 - w * 0.4, w * 1.36, w * 0.4, col(mix(c, '#6a4030', 0.15)), o.lw ?? 2);
    ctx.lineWidth = o.lw ?? 2; ctx.strokeStyle = INK; ctx.strokeRect(x - w / 2, y0 + w * 0.5, w, y1 - y0 - w * 0.9);
}

// an insula facade: ground-floor tabernae (shops), upper floors with shutters, a timber balcony, roof eave.
// x = left edge, y = ground, returns nothing. o.shops: draw shop interiors; o.light: sun factor; o.people: fn for balcony
function insula(ctx, x, y, w, h, seed, t, o = {}) {
    const r = rngFrom(seed), base = o.plaster || ROMA.plaster[Math.floor(r() * ROMA.plaster.length)];
    const sun = o.sun ?? 1;
    ctx.save(); ctx.translate(x, y);
    // body
    ctx.fillStyle = hgrad(ctx, 0, w, [[0, col(mix(base, '#ffe2b0', 0.25 * sun))], [0.6, col(base)], [1, col(mix(base, ROMA.shadow, 0.35))]]);
    ctx.fillRect(0, -h, w, h);
    // weathering: damp at the bottom, patches of fallen plaster showing brick
    ctx.fillStyle = vgrad(ctx, -140, 0, [[0, 'rgba(60,20,10,0)'], [1, 'rgba(60,20,10,0.35)']]); ctx.fillRect(0, -140, w, 140);
    for (let i = 0; i < 5; i++) {
        const px = r() * (w - 80) + 10, py = -h * (0.3 + r() * 0.6), pw = 30 + r() * 60, ph = 18 + r() * 30;
        ctx.fillStyle = 'rgba(150,70,40,0.55)'; ellipse(ctx, px + pw / 2, py, pw / 2, ph / 2); ctx.fill();
        ctx.strokeStyle = 'rgba(90,30,20,0.6)'; ctx.lineWidth = 1.5;
        for (let k = -1; k <= 1; k++) { ctx.beginPath(); ctx.moveTo(px + 6, py + k * 8); ctx.lineTo(px + pw - 6, py + k * 8); ctx.stroke(); }
    }
    const floors = o.floors || Math.max(2, Math.round(h / 230)), fh = h / floors;
    for (let f = 0; f < floors; f++) {
        const fy = -f * fh;
        ctx.fillStyle = 'rgba(40,12,8,0.4)'; ctx.fillRect(0, fy - fh, w, 6);              // string course
        const n = Math.max(1, Math.round(w / (f === 0 ? 190 : 120))), cw = w / n;
        for (let i = 0; i < n; i++) {
            const cx = i * cw + cw / 2;
            if (f === 0) {
                const aw = Math.min(cw * 0.78, 170), ah = Math.min(fh * 0.86, 260);
                ctx.fillStyle = '#1c0a08'; archPath(ctx, cx, fy, aw, ah); ctx.fill();
                // interior: shelves with pots, warm lamp
                ctx.save(); archPath(ctx, cx, fy, aw, ah); ctx.clip();
                ctx.fillStyle = vgrad(ctx, fy - ah, fy, [[0, '#3a160c'], [1, '#160806']]); ctx.fillRect(cx - aw / 2, fy - ah, aw, ah);
                glow(ctx, cx + (r() - 0.5) * 40, fy - ah * 0.55, aw * 0.9, '#ff9a48', 0.45 + 0.1 * Math.sin(t * 5 + i + seed));
                ctx.fillStyle = '#4a2412'; ctx.fillRect(cx - aw / 2, fy - ah * 0.6, aw, 6); ctx.fillRect(cx - aw / 2, fy - ah * 0.33, aw, 6);
                for (let k = 0; k < 5; k++) { const kx = cx - aw / 2 + 14 + k * (aw - 28) / 4; ctx.fillStyle = ['#8a3a1c', '#b8642a', '#6a2a14'][k % 3]; ellipse(ctx, kx, fy - ah * 0.6 - 12, 9, 13); ctx.fill(); ellipse(ctx, kx + 8, fy - ah * 0.33 - 10, 8, 11); ctx.fill(); }
                ctx.restore();
                ctx.lineWidth = 8; ctx.strokeStyle = col(mix(base, '#2a0c0a', 0.45)); archPath(ctx, cx, fy, aw + 10, ah + 5); ctx.stroke();
                ctx.lineWidth = 2; ctx.strokeStyle = INK; archPath(ctx, cx, fy, aw + 18, ah + 9); ctx.stroke();
            } else {
                const ww = Math.min(cw * 0.4, 60), wh = fh * 0.46, wy = fy - fh * 0.74;
                const lit = hash(seed * 3 + i * 7 + f) < (o.litP ?? 0.25);
                ctx.fillStyle = lit ? '#ffb45a' : '#24100c'; ctx.fillRect(cx - ww / 2, wy, ww, wh);
                if (lit) glow(ctx, cx, wy + wh / 2, ww * 1.6, '#ffa040', 0.3);
                const open = hash(seed + i * 13 + f * 5);       // shutters, some half open
                ctx.fillStyle = '#5a2e14'; ctx.fillRect(cx - ww / 2 - 18 * open, wy - 2, 16, wh + 4); ctx.fillRect(cx + ww / 2 + 18 * open - 16, wy - 2, 16, wh + 4);
                ctx.strokeStyle = INK; ctx.lineWidth = 1.6; ctx.strokeRect(cx - ww / 2, wy, ww, wh);
                ctx.fillStyle = 'rgba(30,8,6,0.55)'; ctx.fillRect(cx - ww / 2 - 6, wy + wh, ww + 12, 7);
                if (hash(seed * 7 + i + f * 3) < 0.35) {       // flower pots on the sill
                    ctx.fillStyle = '#8a3a1c'; ctx.fillRect(cx - 18, wy + wh - 14, 14, 14); ctx.fillRect(cx + 4, wy + wh - 14, 14, 14);
                    ctx.fillStyle = '#4a6a2a'; ellipse(ctx, cx - 11, wy + wh - 20, 13, 10); ctx.fill(); ellipse(ctx, cx + 11, wy + wh - 22, 12, 11); ctx.fill();
                    ctx.fillStyle = '#d23a4a'; ellipse(ctx, cx - 14, wy + wh - 26, 3.5, 3.5); ctx.fill(); ellipse(ctx, cx + 14, wy + wh - 28, 3.5, 3.5); ctx.fill();
                }
            }
        }
        if (f === 1 && o.balcony !== false && w > 260) {       // timber balcony (maenianum)
            const by = fy - 14;
            if (o.onBalcony) o.onBalcony(ctx, by - 18, w);
            ctx.fillStyle = ROMA.wood; ctx.fillRect(-8, by, w + 16, 16);
            for (let i = 0; i <= w / 24; i++) ctx.fillRect(i * 24 - 2, by - 54, 5, 54);
            ctx.fillRect(-8, by - 60, w + 16, 9);
            ctx.strokeStyle = INK; ctx.lineWidth = 1.6; ctx.strokeRect(-8, by, w + 16, 16); ctx.strokeRect(-8, by - 60, w + 16, 9);
            for (let i = 0; i < w / 120; i++) { ctx.fillStyle = ROMA.wood; poly(ctx, [[i * 120 + 30, by + 16], [i * 120 + 42, by + 16], [i * 120 + 42, by + 70]]); ctx.fill(); }
            if (o.cloth) { const cx0 = 40 + r() * (w - 200); cloth(ctx, cx0, by - 52, 110, 120, t, { color: o.cloth, dark: mix(o.cloth, '#000', 0.5), light: mix(o.cloth, '#fff', 0.3), wind: 0.5, seed: seed }); }
        }
    }
    // roof eave with tiles and a cornice
    ctx.fillStyle = col(mix(base, '#fff2d0', 0.2)); ctx.fillRect(-10, -h - 16, w + 20, 16);
    ctx.fillStyle = ROMA.tile; poly(ctx, [[-30, -h - 16], [w + 30, -h - 16], [w + 10, -h - 58], [-10, -h - 58]]); ctx.fill();
    ctx.strokeStyle = 'rgba(40,10,6,0.6)'; ctx.lineWidth = 2; for (let i = 0; i < w / 22; i++) { ctx.beginPath(); ctx.moveTo(-20 + i * 22, -h - 16); ctx.lineTo(-10 + i * 22, -h - 56); ctx.stroke(); }
    ctx.strokeStyle = INK; ctx.lineWidth = 2.2; poly(ctx, [[-30, -h - 16], [w + 30, -h - 16], [w + 10, -h - 58], [-10, -h - 58]]); ctx.stroke(); ctx.strokeRect(0, -h, w, h);
    aoBand(ctx, 0, -h, w, 50, 0.4);
    ctx.restore();
}

// temple front: podium with steps, columns, pediment. x centre, y ground
function templeFront(ctx, x, y, w, h, t, o = {}) {
    const n = o.cols || 6, cw = w / (n * 1.9), pod = h * 0.18, colH = h * 0.6, ped = h * 0.22;
    ctx.save(); ctx.translate(x, y);
    // podium + steps
    ctx.fillStyle = hgrad(ctx, -w / 2, w / 2, [[0, '#e8d6b8'], [1, '#8a6a52']]); ctx.fillRect(-w / 2, -pod, w, pod);
    for (let i = 0; i < 6; i++) { ctx.fillStyle = i % 2 ? '#c8b090' : '#dcc6a4'; ctx.fillRect(-w * 0.32 - i * 6, -pod + i * pod / 6, w * 0.64 + i * 12, pod / 6); }
    ctx.strokeStyle = INK; ctx.lineWidth = 2; ctx.strokeRect(-w / 2, -pod, w, pod);
    // cella (dark interior between columns)
    ctx.fillStyle = vgrad(ctx, -pod - colH, -pod, [[0, '#2a1410'], [1, '#14080a']]); ctx.fillRect(-w / 2 + cw, -pod - colH, w - 2 * cw, colH);
    if (o.inner) o.inner(ctx, -pod - colH, colH);
    for (let i = 0; i < n; i++) column(ctx, -w / 2 + cw + i * (w - 2 * cw) / (n - 1), -pod - colH, -pod, cw, { lw: 2 });
    // entablature + pediment
    inkRect(ctx, -w / 2, -pod - colH - h * 0.08, w, h * 0.08, '#eadac0');
    ctx.fillStyle = 'rgba(120,80,50,0.4)'; for (let i = 0; i < w / 26; i++) ctx.fillRect(-w / 2 + i * 26 + 6, -pod - colH - h * 0.05, 10, h * 0.03);
    const py = -pod - colH - h * 0.08;
    ctx.fillStyle = '#f0e2c8'; poly(ctx, [[-w / 2 - 12, py], [w / 2 + 12, py], [0, py - ped]]); ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 2.2; ctx.stroke();
    ctx.fillStyle = '#c8a880'; poly(ctx, [[-w / 2 + 30, py - 8], [w / 2 - 30, py - 8], [0, py - ped + 18]]); ctx.fill();
    if (o.acroteria !== false) { ctx.fillStyle = '#d9a944'; [[-w / 2, py], [w / 2, py], [0, py - ped]].forEach(([ax, ay]) => { ellipse(ctx, ax, ay - 16, 12, 18); ctx.fill(); }); }
    ctx.restore();
}

// cobbled Roman street (basalt polygons), ground band from y0 down, world x range [x0, x1]
function basaltStreet(ctx, x0, x1, y0, y1, o = {}) {
    ctx.fillStyle = vgrad(ctx, y0, y1, [[0, o.far || '#5a4a44'], [1, o.near || '#2e2426']]); ctx.fillRect(x0, y0, x1 - x0, y1 - y0);
    const r = rngFrom(o.seed || 11);
    for (let row = 0, y = y0; y < y1; row++) {
        const hh = 18 + (y - y0) * 0.09; let x = x0 - r() * 80;
        while (x < x1) {
            const ww = hh * (1.5 + r() * 1.4);
            ctx.fillStyle = col(mix(o.stone || '#6a5a52', '#1e1618', r() * 0.45 + (y - y0) / (y1 - y0) * 0.3));
            ctx.beginPath(); ctx.moveTo(x + 4, y + 3); ctx.lineTo(x + ww - 3, y + 1 + r() * 4); ctx.lineTo(x + ww - 5, y + hh - 3); ctx.lineTo(x + 3, y + hh - 2 - r() * 4); ctx.closePath(); ctx.fill();
            ctx.fillStyle = 'rgba(255,220,170,0.08)'; ctx.fillRect(x + 6, y + 3, ww - 14, 3);
            x += ww;
        }
        y += hh;
    }
    if (o.sun) { ctx.fillStyle = vgrad(ctx, y0, y1, [[0, col(o.sun, 0.28)], [1, col(o.sun, 0)]]); ctx.fillRect(x0, y0, x1 - x0, y1 - y0); }
}
// raised kerb/sidewalk
function kerb(ctx, x0, x1, y, o = {}) {
    ctx.fillStyle = o.top || '#bfa686'; ctx.fillRect(x0, y - 14, x1 - x0, 14);
    ctx.fillStyle = o.side || '#6e5444'; ctx.fillRect(x0, y, x1 - x0, 18);
    ctx.strokeStyle = INK; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(x0, y); ctx.lineTo(x1, y); ctx.stroke();
}

// ---------------------------------------------------------------- goods & furniture
function amphora(ctx, x, y, s, c = '#b0602c', lean = 0) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(lean); ctx.scale(s, s);
    const body = () => { ctx.beginPath(); ctx.moveTo(-8, -120); ctx.bezierCurveTo(-10, -96, -34, -92, -34, -60); ctx.bezierCurveTo(-34, -24, -12, -6, 0, 6); ctx.bezierCurveTo(12, -6, 34, -24, 34, -60); ctx.bezierCurveTo(34, -92, 10, -96, 8, -120); ctx.closePath(); };
    body(); ctx.fillStyle = hgrad(ctx, -34, 34, [[0, col(mix(c, '#ffe0b0', 0.35))], [0.5, col(c)], [1, col(mix(c, '#200806', 0.55))]]); ctx.fill();
    ctx.strokeStyle = INK; ctx.lineWidth = 2.4 / s; ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-8, -112); ctx.bezierCurveTo(-26, -112, -26, -90, -20, -86); ctx.moveTo(8, -112); ctx.bezierCurveTo(26, -112, 26, -90, 20, -86); ctx.lineWidth = 5; ctx.strokeStyle = col(mix(c, '#200806', 0.3)); ctx.stroke();
    ctx.fillStyle = col(mix(c, '#200806', 0.3)); ctx.fillRect(-10, -126, 20, 8);
    ctx.restore();
}
function pot(ctx, x, y, w, h, c = '#a8502a') {
    ctx.beginPath(); ctx.moveTo(x - w * 0.3, y - h); ctx.bezierCurveTo(x - w * 0.6, y - h * 0.8, x - w * 0.6, y - h * 0.1, x - w * 0.25, y); ctx.lineTo(x + w * 0.25, y); ctx.bezierCurveTo(x + w * 0.6, y - h * 0.1, x + w * 0.6, y - h * 0.8, x + w * 0.3, y - h); ctx.closePath();
    ctx.fillStyle = hgrad(ctx, x - w / 2, x + w / 2, [[0, col(mix(c, '#ffe0b0', 0.3))], [1, col(mix(c, '#200806', 0.5))]]); ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 2; ctx.stroke();
    ctx.fillStyle = 'rgba(30,10,6,0.7)'; ellipse(ctx, x, y - h, w * 0.3, w * 0.07); ctx.fill();
}
function basket(ctx, x, y, w, h, fill = 'bread', seed = 1) {   // wicker basket with bread / fruit
    const r = rngFrom(seed);
    if (fill) for (let i = 0; i < 7; i++) {
        const fx = x + (r() - 0.5) * w * 0.8, fy = y - h - r() * h * 0.35;
        if (fill === 'bread') { ctx.fillStyle = '#c8823a'; ellipse(ctx, fx, fy, w * 0.16, w * 0.11); ctx.fill(); ctx.strokeStyle = '#6a3a14'; ctx.lineWidth = 1.5; ctx.stroke(); ctx.beginPath(); ctx.moveTo(fx - w * 0.08, fy - 2); ctx.lineTo(fx + w * 0.08, fy - 2); ctx.stroke(); }
        else { ctx.fillStyle = fill; ellipse(ctx, fx, fy, w * 0.12, w * 0.12); ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 1.2; ctx.stroke(); ctx.fillStyle = 'rgba(255,255,255,0.3)'; ellipse(ctx, fx - 3, fy - 3, 3, 3); ctx.fill(); }
    }
    ctx.beginPath(); ctx.moveTo(x - w / 2, y - h); ctx.lineTo(x + w / 2, y - h); ctx.lineTo(x + w * 0.4, y); ctx.lineTo(x - w * 0.4, y); ctx.closePath();
    ctx.fillStyle = '#9a6a30'; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 2; ctx.stroke();
    ctx.strokeStyle = 'rgba(60,30,10,0.6)'; ctx.lineWidth = 1.5; for (let k = 1; k < 4; k++) { ctx.beginPath(); ctx.moveTo(x - w / 2 + k * w * 0.03, y - h + k * h / 4); ctx.lineTo(x + w / 2 - k * w * 0.03, y - h + k * h / 4); ctx.stroke(); }
}
function awning(ctx, x, y, w, d, t, c = '#b0402a', seed = 1) {   // cloth awning, scalloped edge that ripples
    const st = (u) => Math.sin(u * 9 + t * 2.2 + seed) * 3 + Math.sin(u * 23 - t * 3.1) * 1.5;
    ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + w, y);
    const N = Math.max(4, Math.round(w / 40));
    for (let i = N; i >= 0; i--) { const u = i / N, xx = x + u * w + 10; ctx.lineTo(xx, y + d + st(u)); if (i > 0) ctx.quadraticCurveTo(xx - w / N / 2, y + d + 18 + st(u - 0.5 / N), xx - w / N, y + d + st(u - 1 / N)); }
    ctx.closePath();
    ctx.fillStyle = vgrad(ctx, y, y + d + 18, [[0, col(mix(c, '#200806', 0.4))], [1, col(c)]]); ctx.fill();
    ctx.save(); ctx.clip(); ctx.fillStyle = 'rgba(255,240,210,0.22)'; for (let i = 0; i < w / 30; i += 2) ctx.fillRect(x + i * 30, y, 30, d + 30); ctx.restore();
    ctx.strokeStyle = INK; ctx.lineWidth = 2; ctx.stroke();
    ctx.strokeStyle = '#3a1a0c'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(x + w + 10, y + d); ctx.lineTo(x + w + 10, y + d + 200); ctx.stroke();
}
function counter(ctx, x, y, w, h, c = '#c8a070') {   // masonry shop counter (like Pompeii thermopolium)
    inkRect(ctx, x, y - h, w, h, c); ctx.fillStyle = 'rgba(255,240,210,0.35)'; ctx.fillRect(x, y - h, w, 8);
    ctx.fillStyle = col(mix(c, '#5a2a1a', 0.45)); ctx.fillRect(x + 10, y - h + 20, w - 20, h - 36); ctx.fillStyle = 'rgba(255,220,160,0.25)';
    for (let i = 0; i < 4; i++) { ellipse(ctx, x + 30 + i * (w - 60) / 3, y - h / 2 + 4, 10, 6); ctx.fill(); }
    ctx.strokeStyle = INK; ctx.lineWidth = 1.5; ctx.strokeRect(x + 10, y - h + 20, w - 20, h - 36);
}
function hangingThings(ctx, x, y, n, t, kind = 'pots', seed = 1) {   // goods hung from a beam: pots, garlic, sandals
    for (let i = 0; i < n; i++) {
        const hx = x + i * 34, sw = Math.sin(t * 1.8 + i * 1.3 + seed) * 0.08, len = 30 + (i % 3) * 14;
        ctx.save(); ctx.translate(hx, y); ctx.rotate(sw);
        ctx.strokeStyle = '#2a1a10'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, len); ctx.stroke();
        if (kind === 'pots') pot(ctx, 0, len + 30, 30, 30, ['#a8502a', '#8a3a20', '#c0703a'][i % 3]);
        else { ctx.fillStyle = '#e8dcc0'; ellipse(ctx, 0, len + 10, 9, 12); ctx.fill(); ellipse(ctx, 6, len + 20, 8, 11); ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 1; ctx.stroke(); }
        ctx.restore();
    }
}
// garland of flowers swagged between two points
function garland(ctx, x0, y0, x1, y1, sag, t, c = '#d8455a', seed = 2) {
    const n = 22;
    for (let i = 0; i <= n; i++) {
        const u = i / n, x = lerp(x0, x1, u), y = lerp(y0, y1, u) + Math.sin(u * Math.PI) * sag + Math.sin(t * 2 + u * 6 + seed) * 2;
        ctx.fillStyle = i % 2 ? '#3e6a2a' : '#557f32'; ellipse(ctx, x, y, 11, 8); ctx.fill();
        ctx.fillStyle = i % 3 === 0 ? c : (i % 3 === 1 ? '#f2d060' : '#f4ecdc'); ellipse(ctx, x + 3, y - 3, 5, 5); ctx.fill();
    }
}
function torchWall(ctx, x, y, t, k = 1, seed = 1) {   // iron bracket torch
    ctx.fillStyle = '#2a1e18'; ctx.fillRect(x - 4, y, 8, 60); ctx.fillRect(x - 14, y + 50, 28, 8);
    ctx.fillStyle = '#4a2a14'; poly(ctx, [[x - 12, y], [x + 12, y], [x + 7, y + 22], [x - 7, y + 22]]); ctx.fill();
    flame(ctx, x, y + 2, 34 * k, 90 * k, t, 1, seed);
    glow(ctx, x, y - 30, 360 * k, '#ff9a40', 0.32);
}

// ---------------------------------------------------------------- smoke / incense / light
function incense(ctx, x, y, t, a = 0.5, seed = 1, h = 500, colr = '200,190,200') {
    for (let i = 0; i < 9; i++) {
        const u = ((t * 0.22 + i / 9 + hash(seed + i) * 0.1) % 1), yy = y - u * h, xx = x + Math.sin(u * 5 + t * 0.8 + seed + i) * 40 * u + (fbm(u * 3 + t * 0.3, seed + i) - 0.5) * 80 * u;
        const rr = 18 + u * 90;
        const g = ctx.createRadialGradient(xx, yy, 0, xx, yy, rr); g.addColorStop(0, `rgba(${colr},${a * (1 - u) * 0.35})`); g.addColorStop(1, `rgba(${colr},0)`);
        ctx.fillStyle = g; ctx.fillRect(xx - rr, yy - rr, rr * 2, rr * 2);
    }
}
function petals(ctx, t, n, region, seed = 3, a = 1, c = ['#e0485a', '#f2a0b0', '#f2d060']) {   // rose petals falling & tumbling
    const [x0, y0, w, h] = region, r = rngFrom(seed);
    for (let i = 0; i < n; i++) {
        const sp = 70 + r() * 90, ph = r() * h, xo = r() * w, c1 = c[Math.floor(r() * c.length)], rs = r();
        const y = y0 + ((ph + t * sp) % h), x = x0 + xo + Math.sin(t * (1 + rs) + i) * 40;
        const rot = t * (2 + rs * 3) + i, sq = Math.cos(t * (3 + rs * 4) + i);
        ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(1, Math.abs(sq) * 0.8 + 0.2);
        ctx.globalAlpha = a; ctx.fillStyle = c1; ellipse(ctx, 0, 0, 9, 6); ctx.fill(); ctx.restore();
    }
}
function sunbeams(ctx, x, y, ang, len, w, n, t, colr = '#ffe2a0', a = 0.18) {
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    for (let i = 0; i < n; i++) {
        const off = (i - n / 2) * w / n, fl = 0.6 + 0.4 * Math.sin(t * 0.7 + i * 2.1);
        const dx = Math.cos(ang), dy = Math.sin(ang), px = -dy, py = dx;
        const g = ctx.createLinearGradient(x, y, x + dx * len, y + dy * len); g.addColorStop(0, col(colr, a * fl)); g.addColorStop(1, col(colr, 0));
        ctx.fillStyle = g; ctx.beginPath();
        ctx.moveTo(x + px * off, y + py * off); ctx.lineTo(x + px * (off + w / n * 0.6), y + py * (off + w / n * 0.6));
        ctx.lineTo(x + dx * len + px * (off * 1.6 + w / n), y + dy * len + py * (off * 1.6 + w / n)); ctx.lineTo(x + dx * len + px * off * 1.6, y + dy * len + py * off * 1.6); ctx.closePath(); ctx.fill();
    }
    ctx.restore();
}
// blurred dark foreground silhouette shapes (heads & shoulders) for depth
function fgHeads(ctx, t, xs, y, s, colr = '#120a0c', bob = 0) {
    ctx.fillStyle = colr;
    xs.forEach((x, i) => {
        const b = Math.sin(t * 4.3 + i * 1.7) * 6 + bob * (i % 2 ? 1 : 0.6);
        ctx.beginPath(); ctx.ellipse(x, y - 300 * s + b, 70 * s, 84 * s, 0, 0, TAU); ctx.fill();
        ctx.beginPath(); ctx.moveTo(x - 190 * s, y + 200 * s); ctx.bezierCurveTo(x - 180 * s, y - 120 * s + b, x - 80 * s, y - 210 * s + b, x, y - 210 * s + b); ctx.bezierCurveTo(x + 80 * s, y - 210 * s + b, x + 180 * s, y - 120 * s + b, x + 190 * s, y + 200 * s); ctx.fill();
    });
}
// a loose flock crossing the sky: small ink "v" birds, each flapping at its own rate (background life)
function birds(ctx, t, o = {}) {
    const r = rngFrom(o.seed || 21), n = o.n || 7, y0 = o.y0 ?? 200, sp = o.speed ?? 70, span_ = o.w ?? 2600;
    ctx.save(); ctx.strokeStyle = o.col || 'rgba(40,24,20,0.75)'; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    for (let i = 0; i < n; i++) {
        const ox = r() * 500, oy = r() * 160, sz = (o.s ?? 1) * (9 + r() * 7), fr = 5 + r() * 3, ph = r() * TAU;
        const x = ((ox + t * sp * (0.85 + r() * 0.3)) % span_) - 300 + (o.x0 || 0), y = y0 + oy + Math.sin(t * 0.9 + i) * 14;
        const f = Math.sin(t * fr + ph), wy = f * sz * 0.7;
        ctx.lineWidth = Math.max(2, sz * 0.22);
        ctx.beginPath(); ctx.moveTo(x - sz, y - wy); ctx.quadraticCurveTo(x - sz * 0.4, y - wy * 0.2 - sz * 0.25, x, y); ctx.quadraticCurveTo(x + sz * 0.4, y - wy * 0.2 - sz * 0.25, x + sz, y - wy); ctx.stroke();
    }
    ctx.restore();
}
// a street dog: ink outline, trotting legs (four-beat), wagging tail, head bob. dir: +1 right, -1 left
function dog(ctx, x, y, s, t, o = {}) {
    const dir = o.dir || 1, sp = o.speed ?? 1, ph = t * 9 * sp, col0 = o.col || '#8a5a32', dark = o.dark || '#5a3a20';
    ctx.save(); ctx.translate(x, y); ctx.scale(s * dir, s);
    const bob = Math.abs(Math.sin(ph)) * 6 * sp;
    const leg = (lx, k, front) => { const a = Math.sin(ph + k) * 0.55 * sp; ctx.save(); ctx.translate(lx, -70 - bob); ctx.rotate(a);
        ctx.fillStyle = front ? col0 : dark; ctx.beginPath(); ctx.moveTo(-8, 0); ctx.lineTo(8, 0); ctx.lineTo(6, 62); ctx.lineTo(12, 70); ctx.lineTo(-6, 70); ctx.lineTo(-7, 0); ctx.closePath(); ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 2.5; ctx.stroke(); ctx.restore(); };
    leg(-50, Math.PI, false); leg(40, 0, false);
    // tail
    const wag = Math.sin(t * 14) * 0.5;
    ctx.save(); ctx.translate(-70, -112 - bob); ctx.rotate(-0.9 + wag); ctx.strokeStyle = INK; ctx.lineWidth = 12; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(-10, -30, -4, -54); ctx.stroke(); ctx.strokeStyle = col0; ctx.lineWidth = 7; ctx.stroke(); ctx.restore();
    // body
    ctx.fillStyle = col0; ctx.beginPath(); ctx.ellipse(-8, -110 - bob, 76, 34, 0, 0, TAU); ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 2.5; ctx.stroke();
    ctx.fillStyle = 'rgba(255,230,190,0.35)'; ctx.beginPath(); ctx.ellipse(-10, -96 - bob, 50, 12, 0, 0, TAU); ctx.fill();
    leg(-40, 0, true); leg(52, Math.PI, true);
    // head
    const hb = Math.sin(ph * 2) * 3;
    ctx.save(); ctx.translate(62, -140 - bob + hb);
    ctx.fillStyle = col0; ctx.beginPath(); ctx.ellipse(0, 0, 30, 26, 0, 0, TAU); ctx.fill(); ctx.strokeStyle = INK; ctx.stroke();
    ctx.beginPath(); ctx.moveTo(14, -6); ctx.lineTo(56, 4); ctx.lineTo(52, 20); ctx.lineTo(10, 18); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = INK; ellipse(ctx, 54, 8, 6, 5); ctx.fill(); ellipse(ctx, 10, -6, 4, 4); ctx.fill();
    ctx.fillStyle = dark; ctx.beginPath(); ctx.moveTo(-14, -16); ctx.quadraticCurveTo(-30, 10, -18, 26); ctx.quadraticCurveTo(-6, 6, -4, -18); ctx.closePath(); ctx.fill(); ctx.stroke();
    if (o.bark) { ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(30, 18); ctx.lineTo(50, 30 + o.bark * 10); ctx.stroke(); }
    ctx.restore();
    ctx.restore();
}
// a crate of fruit (pomegranates / figs / lemons) in sharp foreground
function fruitCrate(ctx, x, y, w, h, fruit = '#b8283a', seed = 1) {
    const r = rngFrom(seed);
    for (let i = 0; i < Math.floor(w / 34) * 2; i++) { const fx = x + 20 + r() * (w - 40), fy = y - 6 - r() * 26; ctx.fillStyle = fruit; ellipse(ctx, fx, fy, 22, 20); ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 2; ctx.stroke(); ctx.fillStyle = 'rgba(255,240,220,0.4)'; ellipse(ctx, fx - 7, fy - 7, 7, 5); ctx.fill(); }
    inkRect(ctx, x, y, w, h, '#8a5a30', 2.5); ctx.fillStyle = '#6a4220'; for (let k = 1; k < 3; k++) ctx.fillRect(x, y + k * h / 3 - 3, w, 6);
}
