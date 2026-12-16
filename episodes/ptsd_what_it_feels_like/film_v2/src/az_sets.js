// ============================================================================
// ALZHEIMER'S · sets and props. World units = screen pixels at camera z = 1 (1080 x 1920).
//   PRESENT (pale blue / grey): azRoom - her sitting room in soft overcast daylight: a tall window between them with
//     sheer curtains, faded blue-grey wallpaper, family photographs over a sideboard, a reading lamp, books; azTable -
//     a white lace cloth, her floral china, and the MUSIC BOX the daughter brought (its tune is the film's hook).
//   PAST (gold / amber / rose): azBallroom (dance hall: bokeh, garlands of bulbs, a chandelier), azGarden (golden
//     hour), azArch (the wedding: a stone arch with roses, petals), azNursery (morning light through curtains).
// ============================================================================
'use strict';
// ---------------------------------------------------------------- small helpers
function azPetals(ctx, t, n, seed, cols, area, o = {}) {   // drifting petals / motes: pure functions of t
    const r = rngFrom(seed), [x0, y0, w, h] = area;
    for (let i = 0; i < n; i++) {
        const sp = (o.fall ?? 60) * (0.6 + r() * 0.8), ph = r() * 1000, px = x0 + ((r() * w + Math.sin(t * 0.9 + i) * 40 + (o.drift ?? 20) * t) % w + w) % w;
        const py = y0 + ((r() * h + t * sp + ph) % h), a = t * (1 + r() * 2) + i, s = (o.size ?? 9) * (0.6 + r() * 0.8), c = cols[i % cols.length];
        ctx.save(); ctx.translate(px, py); ctx.rotate(a); ctx.scale(1, 0.55 + 0.45 * Math.sin(t * 3 + i));
        ctx.fillStyle = col(c, o.a ?? 0.85); ellipse(ctx, 0, 0, s, s * 0.62); ctx.fill(); ctx.restore();
    }
}
function azBokeh(ctx, t, n, seed, area, cols, o = {}) {
    const r = rngFrom(seed), [x0, y0, w, h] = area; ctx.save(); ctx.globalCompositeOperation = 'lighter';
    for (let i = 0; i < n; i++) {
        const x = x0 + ((r() * w + (o.scroll || 0) * (0.6 + r() * 0.8)) % w + w) % w, y = y0 + r() * h, R = (o.R ?? 40) * (0.4 + r() * 1.2), c = cols[i % cols.length];
        const tw = 0.75 + 0.25 * Math.sin(t * (1 + r() * 2) + i * 2.1), a = (o.a ?? 0.35) * tw;
        ctx.fillStyle = rg(ctx, x, y, R * 0.1, R, [[0, col(c, a * 0.7)], [0.75, col(c, a)], [0.92, col(c, a * 1.1)], [1, col(c, 0)]]); ellipse(ctx, x, y, R, R); ctx.fill();
    }
    ctx.restore();
}
// a framed photograph: o.kind 'family' | 'couple' | 'baby'; o.faces (0..1: the faces fade away later in the film)
function azPhoto(ctx, x, y, w, h, t, o = {}) {
    const fr = o.frame || '#6a4a30';
    ctx.save(); ctx.translate(x, y);
    ctx.fillStyle = 'rgba(20,24,32,0.35)'; ctx.fillRect(-w / 2 + 8, -h / 2 + 10, w, h);
    ctx.fillStyle = lg(ctx, -w / 2, -h / 2, w / 2, h / 2, [[0, ttHex(mix(fr, '#ffffff', 0.25))], [0.5, fr], [1, ttHex(mix(fr, '#000000', 0.35))]]); ctx.fillRect(-w / 2, -h / 2, w, h);
    const m = Math.min(w, h) * 0.09, iw = w - 2 * m, ih = h - 2 * m; ctx.fillStyle = '#efe8da'; ctx.fillRect(-iw / 2, -ih / 2, iw, ih);
    const pm = Math.min(iw, ih) * 0.08, pw = iw - 2 * pm, ph = ih - 2 * pm;
    ctx.save(); ctx.beginPath(); ctx.rect(-pw / 2, -ph / 2, pw, ph); ctx.clip();
    ctx.fillStyle = lg(ctx, 0, -ph / 2, 0, ph / 2, [[0, '#d9c29a'], [1, '#9a7a56']]); ctx.fillRect(-pw / 2, -ph / 2, pw, ph);   // sepia photo
    const fig = (fx, fy, fh, c, hairC, female, fade) => { const hr = fh * 0.13;
        ctx.fillStyle = c; ctx.beginPath(); ctx.moveTo(fx - fh * 0.22, fy + fh * 0.5); ctx.quadraticCurveTo(fx - fh * 0.24, fy - fh * 0.12, fx, fy - fh * 0.16); ctx.quadraticCurveTo(fx + fh * 0.24, fy - fh * 0.12, fx + fh * 0.22, fy + fh * 0.5); ctx.closePath(); ctx.fill();
        ctx.fillStyle = hairC; ellipse(ctx, fx, fy - fh * 0.3 - hr * 0.25, hr * 1.12, hr * 1.05); ctx.fill();
        if (female) { ellipse(ctx, fx, fy - fh * 0.27, hr * 1.25, hr * 1.2); ctx.fill(); }
        ctx.fillStyle = '#e8c8a8'; ellipse(ctx, fx, fy - fh * 0.29, hr * 0.85, hr); ctx.fill();
        if (fade > 0) { ctx.fillStyle = col('#d0b890', fade); ellipse(ctx, fx, fy - fh * 0.29, hr * 1.25, hr * 1.35); ctx.fill(); } };
    const fd = 1 - (o.faces ?? 1);
    if (o.kind === 'family') { fig(-pw * 0.22, ph * 0.12, ph * 0.9, '#4a4a56', '#2a1a12', false, fd); fig(pw * 0.2, ph * 0.14, ph * 0.84, '#c8a080', '#7a3a22', true, fd); fig(0, ph * 0.3, ph * 0.5, '#e8d8c0', '#5a2a1a', true, fd); }
    else if (o.kind === 'couple') { fig(-pw * 0.15, ph * 0.1, ph * 0.95, '#3a3a44', '#2a1a12', false, fd); fig(pw * 0.15, ph * 0.12, ph * 0.88, '#f0e8dc', '#7a3a22', true, fd); }
    else if (o.kind === 'baby') { fig(0, ph * 0.1, ph * 0.9, '#c8a080', '#7a3a22', true, fd); ctx.fillStyle = '#f4ece0'; ellipse(ctx, pw * 0.02, ph * 0.18, pw * 0.16, ph * 0.1, -0.3); ctx.fill(); }
    else { ctx.fillStyle = '#b8a07a'; ctx.fillRect(-pw / 2, ph * 0.1, pw, ph); ctx.fillStyle = '#6a7a5a'; ellipse(ctx, -pw * 0.2, 0, pw * 0.3, ph * 0.3); ctx.fill(); }
    ctx.fillStyle = 'rgba(255,255,255,0.12)'; ctx.beginPath(); ctx.moveTo(-pw / 2, -ph / 2); ctx.lineTo(pw * 0.1, -ph / 2); ctx.lineTo(-pw / 2, ph * 0.2); ctx.fill();   // glass glint
    ctx.restore();
    ctx.strokeStyle = 'rgba(20,14,10,0.6)'; ctx.lineWidth = 2; ctx.strokeRect(-w / 2, -h / 2, w, h);
    ctx.restore();
}

// ---------------------------------------------------------------- PRESENT: her sitting room
const AZ_R = { winX: 540, winY: 540, winW: 400, winH: 660, rail: 1000 };
function azRoom(ctx, t, o = {}) {
    const R = AZ_R, wx = R.winX, wy = R.winY, ww = R.winW, wh = R.winH;
    // wallpaper: faded blue-grey, a fine stripe and a small pale sprig, darker toward the corners
    ctx.fillStyle = lg(ctx, 0, -400, 0, R.rail, [[0, '#7c8a98'], [0.5, '#98a6b2'], [1, '#8a98a4']]); ctx.fillRect(-900, -600, W + 1800, R.rail + 600);
    ctx.save(); ctx.globalAlpha = 0.18; for (let x = -900; x < W + 900; x += 54) { ctx.fillStyle = '#c4d0da'; ctx.fillRect(x, -600, 12, R.rail + 600); ctx.fillStyle = '#6a7886'; ctx.fillRect(x + 27, -600, 3, R.rail + 600); } ctx.restore();
    { const r = rngFrom(41); ctx.save(); ctx.globalAlpha = 0.16; ctx.strokeStyle = '#dce6ee'; ctx.lineWidth = 2.4; ctx.lineCap = 'round';
      for (let y = -560; y < R.rail; y += 108) for (let x = -880 + ((y / 108) & 1) * 54; x < W + 900; x += 108) { ctx.beginPath(); ctx.moveTo(x, y + 18); ctx.quadraticCurveTo(x - 8, y, x + 2, y - 16); ctx.moveTo(x, y + 4); ctx.quadraticCurveTo(x + 10, y - 4, x + 12, y - 12); ctx.stroke(); ctx.fillStyle = '#e8eef4'; ellipse(ctx, x + 2, y - 18, 4, 4); ctx.fill(); } ctx.restore(); }
    // the light from the window on the wall, cool
    ctx.fillStyle = rg(ctx, wx, wy, 80, 900, [[0, 'rgba(226,236,248,0.5)'], [0.55, 'rgba(200,214,232,0.12)'], [1, 'rgba(200,214,232,0)']]); ctx.fillRect(-900, -600, W + 1800, R.rail + 600);
    // the window: an overcast sky, a bare branch, a neighbour's roof far off, rain-pale light
    ctx.save(); ctx.beginPath(); ctx.rect(wx - ww / 2, wy - wh / 2, ww, wh); ctx.clip();
    ctx.fillStyle = lg(ctx, 0, wy - wh / 2, 0, wy + wh / 2, [[0, '#e6eef6'], [0.6, '#d0dce8'], [1, '#aebccb']]); ctx.fillRect(wx - ww / 2, wy - wh / 2, ww, wh);
    ctx.fillStyle = 'rgba(120,134,150,0.55)'; ctx.beginPath(); ctx.moveTo(wx - ww / 2, wy + 190); ctx.lineTo(wx - 60, wy + 120); ctx.lineTo(wx + 80, wy + 170); ctx.lineTo(wx + ww / 2, wy + 140); ctx.lineTo(wx + ww / 2, wy + wh / 2); ctx.lineTo(wx - ww / 2, wy + wh / 2); ctx.fill();
    ctx.strokeStyle = 'rgba(70,80,92,0.55)'; ctx.lineCap = 'round';
    const br = (x0, y0, a, L, w, d) => { if (d > 4 || L < 14) return; const sw = Math.sin(t * 0.8 + d + x0 * 0.01) * 0.02 * d, x1 = x0 + Math.cos(a + sw) * L, y1 = y0 + Math.sin(a + sw) * L; ctx.lineWidth = w; ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1); ctx.stroke(); br(x1, y1, a - 0.45, L * 0.68, w * 0.65, d + 1); br(x1, y1, a + 0.35, L * 0.62, w * 0.6, d + 1); };
    br(wx + ww / 2 + 20, wy - 120, Math.PI + 0.35, 150, 12, 0);
    ctx.restore();
    // frame, mullions, sill
    ctx.strokeStyle = '#e8ecf0'; ctx.lineWidth = 22; ctx.strokeRect(wx - ww / 2, wy - wh / 2, ww, wh); ctx.strokeStyle = '#dde2e8'; ctx.lineWidth = 10; ctx.beginPath(); ctx.moveTo(wx, wy - wh / 2); ctx.lineTo(wx, wy + wh / 2); ctx.moveTo(wx - ww / 2, wy - 60); ctx.lineTo(wx + ww / 2, wy - 60); ctx.stroke();
    ctx.strokeStyle = 'rgba(40,48,60,0.45)'; ctx.lineWidth = 3; ctx.strokeRect(wx - ww / 2 - 11, wy - wh / 2 - 11, ww + 22, wh + 22);
    stRect(ctx, wx - ww / 2 - 40, wy + wh / 2 + 6, ww + 80, 22, '#d8dde2', 3); ctx.fillStyle = 'rgba(20,28,40,0.3)'; ctx.fillRect(wx - ww / 2 - 40, wy + wh / 2 + 28, ww + 80, 12);
    // sheer curtains (translucent, moving a little) and heavier dusty-blue drapes tied back
    for (const sd of [-1, 1]) {
        const x0 = wx + sd * (ww / 2 - 70), sway = Math.sin(t * 0.7 + sd * 1.3) * 10;
        ctx.save(); ctx.globalAlpha = 0.42; ctx.fillStyle = lg(ctx, x0 - 90, 0, x0 + 90, 0, [[0, '#f4f8fc'], [0.5, '#ffffff'], [1, '#e4ecf4']]);
        ctx.beginPath(); ctx.moveTo(x0 - sd * 80, wy - wh / 2 - 40); ctx.lineTo(x0 + sd * 90, wy - wh / 2 - 40); ctx.quadraticCurveTo(x0 + sd * 70 + sway, wy, x0 + sd * 60 + sway * 1.6, wy + wh / 2 + 10); ctx.lineTo(x0 - sd * 90 + sway, wy + wh / 2 + 10); ctx.closePath(); ctx.fill();
        ctx.globalAlpha = 0.25; ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 3; for (let k = 0; k < 5; k++) { const xx = x0 - sd * 70 + sd * k * 34; ctx.beginPath(); ctx.moveTo(xx, wy - wh / 2 - 30); ctx.quadraticCurveTo(xx + sway * 0.5, wy, xx + sway * 1.3 + sd * 8, wy + wh / 2); ctx.stroke(); }
        ctx.restore();
        const dx = wx + sd * (ww / 2 + 60);
        ctx.fillStyle = lg(ctx, dx - 80, 0, dx + 80, 0, [[0, '#4e6074'], [0.45, '#7a8ea2'], [1, '#42546a']]);
        ctx.beginPath(); ctx.moveTo(dx - sd * 60, wy - wh / 2 - 60); ctx.lineTo(dx + sd * 110, wy - wh / 2 - 60); ctx.lineTo(dx + sd * 120, wy + wh / 2 + 120); ctx.lineTo(dx + sd * 10, wy + wh / 2 + 120); ctx.quadraticCurveTo(dx - sd * 20, wy + 140, dx - sd * 60, wy - wh / 2 - 60); ctx.closePath(); ctx.fill();
        ctx.strokeStyle = 'rgba(30,40,54,0.45)'; ctx.lineWidth = 3; for (let k = 0; k < 4; k++) { const xx = dx + sd * (k * 34 - 20); ctx.beginPath(); ctx.moveTo(xx, wy - wh / 2 - 50); ctx.quadraticCurveTo(xx - sd * 10, wy + 100, xx + sd * 30, wy + wh / 2 + 110); ctx.stroke(); }
        ctx.strokeStyle = '#c8b890'; ctx.lineWidth = 7; ctx.beginPath(); ctx.moveTo(dx - sd * 30, wy + 130); ctx.quadraticCurveTo(dx + sd * 40, wy + 150, dx + sd * 110, wy + 120); ctx.stroke();
    }
    stRect(ctx, -900, wy - wh / 2 - 76, W + 1800, 12, '#3e4652', 3); for (const sd of [-1, 1]) { ctx.fillStyle = '#5a6270'; ellipse(ctx, wx + sd * (ww / 2 + 200), wy - wh / 2 - 70, 14, 14); ctx.fill(); }
    // left: photographs over a sideboard (the family; the couple; the baby), a lamp with a cream shade
    if (o.photos !== false) {
        const fd = o.faces ?? 1;
        azPhoto(ctx, 120, 300, 210, 260, t, { kind: 'family', faces: fd, frame: '#5a4232' });
        azPhoto(ctx, -40, 560, 150, 190, t, { kind: 'couple', faces: fd, frame: '#8a7050' });
        azPhoto(ctx, 230, 560, 130, 160, t, { kind: 'baby', faces: fd, frame: '#6a5a4a' });
    }
    stRect(ctx, -400, 820, 760, 40, '#5a4636', 4); stRect(ctx, -400, 860, 760, 260, '#4a3a2e', 2);
    ctx.fillStyle = 'rgba(0,0,0,0.25)'; ctx.fillRect(-400, 860, 760, 24);
    // right: a bookcase, books in faded spines, a small clock, a plant
    { const bx = 820; stRect(ctx, bx, 180, 420, 900, '#4a4038', 4); for (let s = 0; s < 4; s++) { const y = 260 + s * 200; stRect(ctx, bx + 16, y + 150, 388, 18, '#5e5246', 2); const r = rngFrom(60 + s);
        for (let x = bx + 26; x < bx + 390;) { const bw = 18 + r() * 22, bh = 110 + r() * 40, c = ['#6a7484', '#8a6a5a', '#9aa4a8', '#5a6a5a', '#b0a088', '#7a6a7a'][Math.floor(r() * 6)]; stRect(ctx, x, y + 150 - bh, bw, bh, c, 2); ctx.fillStyle = 'rgba(255,255,255,0.18)'; ctx.fillRect(x + 4, y + 160 - bh, 3, bh - 20); x += bw + 2; } }
      stClock(ctx, bx + 90, 160, 44, t, { h: 3, m: 12 }); }
    // the dado rail and the wainscot below
    stRect(ctx, -900, R.rail, W + 1800, 18, '#c8d0d8', 2); ctx.fillStyle = lg(ctx, 0, R.rail + 18, 0, R.rail + 400, [[0, '#a8b2bc'], [1, '#6a7480']]); ctx.fillRect(-900, R.rail + 18, W + 1800, 600);
    // a reading lamp: off, the shade catching a little window light
    { const lx = 330, ly = 600; ctx.strokeStyle = '#3a3630'; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(lx, ly + 40); ctx.lineTo(lx, 820); ctx.stroke();
      ctx.fillStyle = lg(ctx, lx - 80, 0, lx + 80, 0, [[0, '#cfc4b0'], [0.6, '#ece4d4'], [1, '#b8ae9c']]); ctx.beginPath(); ctx.moveTo(lx - 50, ly - 60); ctx.lineTo(lx + 50, ly - 60); ctx.lineTo(lx + 78, ly + 40); ctx.lineTo(lx - 78, ly + 40); ctx.closePath(); ctx.fill(); ctx.strokeStyle = 'rgba(40,36,30,0.5)'; ctx.lineWidth = 2; ctx.stroke(); }
    // dust in the window light
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; azPetals(ctx, t, 26, 77, ['#dde8f4'], [wx - 300, wy - 300, 600, 900], { fall: 8, drift: 6, size: 2.6, a: 0.35 }); ctx.restore();
}
// the table under a white lace cloth, in perspective; tPt-style mapping with this set's own trapezoid
const AZ_TBL = { ny: 2350, nl: -1400, nr: 2480, fy: 1180, fl: -180, fr: 1260, th: 40 };
function azTPt(u, v) { return tPt(u, v, AZ_TBL); }
function azTScale(v) { return tScale(v, AZ_TBL); }
function azTable(ctx, t, o = {}) {
    const T = AZ_TBL;
    ctx.fillStyle = '#5a6470'; ctx.beginPath(); ctx.moveTo(T.fl, T.fy); ctx.lineTo(T.fr, T.fy); ctx.lineTo(T.fr, T.fy + 10); ctx.lineTo(T.fl, T.fy + 10); ctx.closePath(); ctx.fill();
    ctx.save(); ctx.beginPath(); ctx.moveTo(T.nl, T.ny); ctx.lineTo(T.fl, T.fy); ctx.lineTo(T.fr, T.fy); ctx.lineTo(T.nr, T.ny); ctx.closePath();
    ctx.fillStyle = lg(ctx, 0, T.fy, 0, T.ny, [[0, '#e8edf2'], [0.35, '#d4dce4'], [1, '#9aa6b2']]); ctx.fill(); ctx.save(); ctx.clip();
    // lace: rows of small rosettes in perspective, a scalloped border band
    ctx.strokeStyle = 'rgba(150,164,180,0.38)'; ctx.lineWidth = 1.6;
    for (let j = 0; j < 22; j++) { const v = 1 - j / 22 * 0.98; for (let i = 0; i <= 26; i++) { const u = (i + (j & 1) * 0.5) / 26, [x, y] = azTPt(u, v), k = azTScale(v);
        ctx.beginPath(); ctx.ellipse(x, y, 13 * k, 5 * k, 0, 0, TAU); ctx.stroke(); ctx.beginPath(); ctx.ellipse(x, y, 5 * k, 2 * k, 0, 0, TAU); ctx.stroke(); } }
    for (const v of [0.97, 0.93]) { ctx.beginPath(); for (let i = 0; i <= 60; i++) { const [x, y] = azTPt(i / 60, v); i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); } ctx.strokeStyle = 'rgba(140,154,170,0.4)'; ctx.lineWidth = 2; ctx.stroke(); }
    ctx.fillStyle = rg(ctx, AZ_R.winX, T.fy - 40, 20, 760, [[0, 'rgba(240,246,255,0.55)'], [1, 'rgba(240,246,255,0)']]); ctx.fillRect(-400, T.fy - 100, W + 800, T.ny - T.fy + 200);
    if (o.on) o.on(ctx);
    ctx.restore(); ctx.strokeStyle = '#3a4250'; ctx.lineWidth = 2.5; ctx.stroke(); ctx.restore();
}
// floral china: a teacup on its saucer (x, y = saucer centre on the table, s = scale)
function azTeacup(ctx, x, y, s, t, o = {}) {
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    ctx.fillStyle = 'rgba(40,50,64,0.28)'; ellipse(ctx, 8, 10, 120, 30); ctx.fill();
    ctx.fillStyle = rg(ctx, -30, -10, 6, 130, [[0, '#ffffff'], [1, '#d2d8de']]); ellipse(ctx, 0, 0, 112, 30); ctx.fill(); ctx.strokeStyle = '#4a5260'; ctx.lineWidth = 2.5; ctx.stroke();
    ctx.strokeStyle = '#7a8ec0'; ctx.lineWidth = 3; ellipse(ctx, 0, 0, 100, 25); ctx.stroke();
    // the cup
    ctx.fillStyle = lg(ctx, -70, 0, 70, 0, [[0, '#c8d0d8'], [0.35, '#ffffff'], [1, '#aab4be']]); ctx.beginPath(); ctx.moveTo(-66, -96); ctx.bezierCurveTo(-66, -20, -40, -4, 0, -4); ctx.bezierCurveTo(40, -4, 66, -20, 66, -96); ctx.closePath(); ctx.fill(); ctx.strokeStyle = '#4a5260'; ctx.lineWidth = 2.5; ctx.stroke();
    // little roses round the cup
    for (let k = 0; k < 4; k++) { const px = -42 + k * 28, py = -56 + Math.abs(k - 1.5) * 6; ctx.fillStyle = '#d88a9a'; ellipse(ctx, px, py, 8, 7); ctx.fill(); ctx.fillStyle = '#b8607a'; ellipse(ctx, px + 1, py, 4, 4); ctx.fill(); ctx.fillStyle = '#7a9a6a'; ellipse(ctx, px + 9, py + 4, 5, 3, 0.5); ctx.fill(); }
    ctx.strokeStyle = '#c8a860'; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.ellipse(0, -96, 66, 15, 0, 0, Math.PI); ctx.stroke();
    // tea
    ctx.fillStyle = lg(ctx, 0, -110, 0, -82, [[0, '#a86a3a'], [1, '#6a3a1a']]); ellipse(ctx, 0, -96, 60, 13); ctx.fill(); ctx.fillStyle = 'rgba(255,255,255,0.3)'; ellipse(ctx, -20, -99, 18, 3); ctx.fill();
    // handle (o.handle = -1 left / 1 right)
    const hd = o.handle ?? 1; ctx.strokeStyle = '#4a5260'; ctx.lineWidth = 15; ctx.beginPath(); ctx.ellipse(hd * 78, -62, 22, 24, 0, -Math.PI / 2, Math.PI / 2, hd < 0); ctx.stroke(); ctx.strokeStyle = '#f4f6f8'; ctx.lineWidth = 9; ctx.stroke();
    // steam
    if (o.steam) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; for (let k = 0; k < 3; k++) { const ph = (t * 0.6 + k / 3) % 1; ctx.strokeStyle = `rgba(230,240,250,${0.18 * Math.sin(ph * Math.PI) * o.steam})`; ctx.lineWidth = 10; ctx.beginPath(); ctx.moveTo(-14 + k * 14, -110 - ph * 40); ctx.bezierCurveTo(-30 + k * 14, -150 - ph * 60, 10 + k * 14, -180 - ph * 80, -6 + k * 14, -220 - ph * 100); ctx.stroke(); } ctx.restore(); }
    ctx.restore();
}
function azTeapot(ctx, x, y, s, t) {
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    ctx.fillStyle = 'rgba(40,50,64,0.28)'; ellipse(ctx, 10, 6, 150, 34); ctx.fill();
    ctx.strokeStyle = '#4a5260'; ctx.lineWidth = 3;
    ctx.fillStyle = lg(ctx, -120, 0, 120, 0, [[0, '#c4ccd4'], [0.35, '#ffffff'], [1, '#a6b0ba']]);
    ctx.beginPath(); ctx.moveTo(100, -150); ctx.quadraticCurveTo(190, -160, 210, -240); ctx.lineTo(196, -244); ctx.quadraticCurveTo(170, -190, 100, -110); ctx.closePath(); ctx.fill(); ctx.stroke();   // spout
    ctx.lineWidth = 18; ctx.beginPath(); ctx.ellipse(-120, -130, 46, 56, 0, Math.PI / 2, -Math.PI / 2); ctx.stroke(); ctx.strokeStyle = '#f0f2f4'; ctx.lineWidth = 10; ctx.stroke(); ctx.strokeStyle = '#4a5260'; ctx.lineWidth = 3;   // handle
    ctx.beginPath(); ctx.ellipse(0, -110, 128, 108, 0, 0, TAU); ctx.fill(); ctx.stroke();
    for (let k = 0; k < 5; k++) { const a = -2.4 + k * 0.55, px = Math.cos(a) * 80, py = -110 + Math.sin(a) * 52 + 40; ctx.fillStyle = '#d88a9a'; ellipse(ctx, px, py, 12, 10); ctx.fill(); ctx.fillStyle = '#b8607a'; ellipse(ctx, px + 1, py, 5, 5); ctx.fill(); ctx.fillStyle = '#7a9a6a'; ellipse(ctx, px + 13, py + 6, 7, 4, 0.5); ctx.fill(); }
    ctx.fillStyle = lg(ctx, -60, 0, 60, 0, [[0, '#c4ccd4'], [0.4, '#ffffff'], [1, '#a6b0ba']]); ellipse(ctx, 0, -214, 66, 16); ctx.fill(); ctx.stroke(); ellipse(ctx, 0, -236, 16, 14); ctx.fill(); ctx.stroke();
    ctx.strokeStyle = '#c8a860'; ctx.lineWidth = 3; ctx.beginPath(); ctx.ellipse(0, -150, 120, 30, 0, 0.2, Math.PI - 0.2); ctx.stroke();
    ctx.restore();
}
// the music box (x, y = front-bottom centre on the table). o.lid 0 closed .. 1 open; o.spin = turns of the dancers;
// o.glow = warm light from inside (the memory)
function azMusicBox(ctx, x, y, s, t, o = {}) {
    const lid = clamp(o.lid ?? 1), spin = o.spin ?? 0, bw = 230, bh = 110, dp = 70;
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    ctx.fillStyle = 'rgba(30,24,30,0.35)'; ctx.beginPath(); ctx.ellipse(10, 4, bw * 0.66, 26, 0, 0, TAU); ctx.fill();
    const wood = (x0, y0, x1, y1) => lg(ctx, x0, y0, x1, y1, [[0, '#7a3a24'], [0.5, '#5a2416'], [1, '#3a160c']]);
    // the top opening (seen from slightly above): back edge higher
    const top = (y0) => { ctx.beginPath(); ctx.moveTo(-bw / 2, y0); ctx.lineTo(bw / 2, y0); ctx.lineTo(bw / 2 - 14, y0 - dp); ctx.lineTo(-bw / 2 + 14, y0 - dp); ctx.closePath(); };
    // lid (hinged at the back edge): its inside (a mirror) faces us when open
    const hy = -bh - dp, la = lerp(0, 1.75, lid);
    const lidPts = (h) => { const yy = hy - Math.sin(la) * h, depth = Math.cos(la) * h; return [[-bw / 2 + 14, hy], [bw / 2 - 14, hy], [bw / 2 - 14 + depth * 0.2, yy + depth * 0.0], [-bw / 2 + 14 - depth * 0.2, yy]]; };
    const drawLid = () => { const p = lidPts(dp + 30); ctx.beginPath(); ctx.moveTo(p[0][0], p[0][1]); for (const q of p.slice(1)) ctx.lineTo(q[0], q[1]); ctx.closePath();
        ctx.fillStyle = la > 1.57 ? wood(-bw / 2, hy, bw / 2, hy - 100) : wood(-bw / 2, hy, bw / 2, hy - 100); ctx.fill(); ctx.strokeStyle = '#1e0c06'; ctx.lineWidth = 3; ctx.stroke();
        if (la > 0.4) { ctx.save(); ctx.globalAlpha = clamp((la - 0.4) * 1.4); const m = lidPts(dp + 18).map(([px, py]) => [px * 0.86, lerp(hy, py, 0.86)]); ctx.beginPath(); ctx.moveTo(m[0][0], m[0][1]); for (const q of m.slice(1)) ctx.lineTo(q[0], q[1]); ctx.closePath();
            ctx.fillStyle = lg(ctx, -bw / 2, hy, bw / 2, hy - 100, [[0, '#4a5262'], [0.42, '#a8b4c4'], [0.5, '#d8c8b0'], [0.58, '#8a94a4'], [1, '#3a4250']]); ctx.fill(); ctx.strokeStyle = '#c8a050'; ctx.lineWidth = 4; ctx.stroke(); ctx.restore(); } };
    if (la > 1.57) drawLid();
    // inside: red velvet, the brass disc, the dancers
    top(-bh); ctx.fillStyle = '#5a1018'; ctx.fill();
    if (lid > 0.05) {
        ctx.save(); top(-bh); ctx.clip(); ctx.fillStyle = rg(ctx, 0, -bh - dp / 2, 4, 140, [[0, '#b0303a'], [1, '#4a0c14']]); ctx.fillRect(-bw, -bh - dp - 20, bw * 2, dp + 40); ctx.restore();
        const cx = 0, cy = -bh - dp * 0.5; ctx.fillStyle = lg(ctx, -40, 0, 40, 0, [[0, '#8a6420'], [0.5, '#f0d080'], [1, '#7a5418']]); ellipse(ctx, cx, cy, 44, 13); ctx.fill(); ctx.strokeStyle = '#4a3010'; ctx.lineWidth = 2; ctx.stroke();
        // the two porcelain dancers turning on the disc
        const rise = smooth(clamp((lid - 0.3) / 0.7)), ph = spin * TAU, fig = (k) => {
            const a = ph + k * Math.PI, px = Math.cos(a) * 15, dz = Math.sin(a), sx = Math.sin(ph) >= 0 ? 1 : -1;
            return { px, dz, draw: () => { ctx.save(); ctx.translate(cx + px * (o.big || 1), cy - 4 - 34 * rise * (o.big || 1)); const sc = (0.92 + 0.08 * dz) * (o.big || 1); ctx.scale(sc, sc);
                if (k === 0) { // her: a cream bell skirt, auburn bun, arms up to him
                    ctx.fillStyle = lg(ctx, -24, 0, 24, 0, [[0, '#d8c8b0'], [0.5, '#fff8ee'], [1, '#c8b49a']]); ctx.beginPath(); ctx.moveTo(-6, -38); ctx.lineTo(6, -38); ctx.quadraticCurveTo(10, -10, 26 + Math.sin(ph * 2) * 3, 40); ctx.quadraticCurveTo(0, 48, -26 - Math.sin(ph * 2) * 3, 40); ctx.quadraticCurveTo(-10, -10, -6, -38); ctx.fill(); ctx.strokeStyle = 'rgba(90,70,50,0.5)'; ctx.lineWidth = 1.2; ctx.stroke();
                    ctx.fillStyle = '#fff8ee'; ellipse(ctx, 0, -46, 9, 12); ctx.fill(); ctx.fillStyle = '#f2d8c4'; ellipse(ctx, 0, -64, 8, 9); ctx.fill(); ctx.fillStyle = '#8a4a2a'; ellipse(ctx, -sx * 2, -70, 8, 6); ctx.fill(); ellipse(ctx, -sx * 7, -70, 4.5, 4.5); ctx.fill();
                } else { // him: dark suit, a raised hand
                    ctx.fillStyle = lg(ctx, -16, 0, 16, 0, [[0, '#1e2028'], [0.5, '#4a4e5a'], [1, '#18181e']]); ctx.beginPath(); ctx.moveTo(-11, -50); ctx.lineTo(11, -50); ctx.lineTo(10, 40); ctx.lineTo(2, 40); ctx.lineTo(0, 0); ctx.lineTo(-2, 40); ctx.lineTo(-10, 40); ctx.closePath(); ctx.fill();
                    ctx.fillStyle = '#f0f0f0'; ctx.beginPath(); ctx.moveTo(-4, -50); ctx.lineTo(4, -50); ctx.lineTo(0, -36); ctx.fill(); ctx.fillStyle = '#ecd0b8'; ellipse(ctx, 0, -62, 8.5, 9.5); ctx.fill(); ctx.fillStyle = '#2a1a12'; ellipse(ctx, sx, -69, 9, 5); ctx.fill(); }
                ctx.restore(); } };
        };
        const A = fig(0), B = fig(1), BG = o.big || 1, arm = () => { ctx.strokeStyle = 'rgba(240,226,210,0.9)'; ctx.lineWidth = 3; ctx.beginPath(); ctx.lineWidth = 3 * BG; ctx.moveTo(cx + A.px * BG, cy - (50 + 34 * rise) * BG); ctx.quadraticCurveTo(cx + (A.px + B.px) / 2 * BG, cy - (76 + 34 * rise) * BG, cx + B.px * BG, cy - (54 + 34 * rise) * BG); ctx.stroke(); };
        if (lid > 0.3) { const order = A.dz < B.dz ? [A, B] : [B, A]; order[0].draw(); arm(); order[1].draw(); }
        if (o.glow) { glow(ctx, cx, cy - 60, 260, '#ffd8a0', 0.5 * o.glow); glow(ctx, cx, cy - 60, 90, '#fff2d8', 0.5 * o.glow); }
    }
    // front and side faces
    ctx.fillStyle = wood(-bw / 2, -bh, bw / 2, 0); ctx.fillRect(-bw / 2, -bh, bw, bh); ctx.strokeStyle = '#1e0c06'; ctx.lineWidth = 3; ctx.strokeRect(-bw / 2, -bh, bw, bh);
    ctx.strokeStyle = '#c8a050'; ctx.lineWidth = 3; ctx.strokeRect(-bw / 2 + 14, -bh + 14, bw - 28, bh - 28);
    ctx.fillStyle = '#d8b060'; ellipse(ctx, 0, -bh / 2, 14, 10); ctx.fill(); ctx.fillStyle = '#5a3a10'; ellipse(ctx, 0, -bh / 2 + 2, 4, 5); ctx.fill();   // keyhole plate
    ctx.fillStyle = 'rgba(255,220,180,0.18)'; ctx.fillRect(-bw / 2, -bh, bw, 10);
    top(-bh); ctx.strokeStyle = '#1e0c06'; ctx.lineWidth = 3; ctx.stroke();
    if (la <= 1.57) drawLid();
    // the winding key on the side
    { const kr = (o.key ?? t * 0.5) * TAU; ctx.save(); ctx.translate(bw / 2 + 12, -bh * 0.5); ctx.fillStyle = '#c8a050'; ctx.fillRect(0, -4, 14, 8); ctx.translate(18, 0); ctx.scale(Math.cos(kr), 1); ctx.beginPath(); ctx.ellipse(0, -12, 10, 12, 0, 0, TAU); ctx.ellipse(0, 12, 10, 12, 0, 0, TAU); ctx.fill(); ctx.restore(); }
    ctx.restore();
}

// ---------------------------------------------------------------- PAST: the dance hall
function azBallroom(ctx, t, o = {}) {
    const sc = o.scroll || 0;
    ctx.fillStyle = lg(ctx, 0, -600, 0, 2200, [[0, '#2a1410'], [0.45, '#5a2e1c'], [0.7, '#3a1c12'], [1, '#1a0c08']]); ctx.fillRect(-900, -600, W + 1800, 2800);
    // warm wall panels and pilasters (soft, far)
    for (let k = -4; k < 8; k++) { const x = ((k * 300 + sc * 0.4) % 2700 + 2700) % 2700 - 900; ctx.fillStyle = 'rgba(120,64,36,0.35)'; ctx.fillRect(x, 200, 160, 900); ctx.fillStyle = 'rgba(255,200,140,0.08)'; ctx.fillRect(x + 20, 200, 12, 900); }
    // garlands of bulbs (catenaries)
    for (let g = 0; g < 3; g++) { const y0 = 140 + g * 170, sag = 120 + g * 30, off = sc * (0.5 + g * 0.2);
        for (let k = -2; k < 6; k++) { const x0 = ((k * 520 + off) % 3120 + 3120) % 3120 - 1000, x1 = x0 + 520;
            ctx.strokeStyle = 'rgba(40,20,12,0.6)'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(x0, y0); ctx.quadraticCurveTo((x0 + x1) / 2, y0 + sag * 2, x1, y0); ctx.stroke();
            for (let q = 1; q < 8; q++) { const u = q / 8, bx = lerp(x0, x1, u), by = y0 + 4 * sag * u * (1 - u) + 10, f = 0.85 + 0.15 * Math.sin(t * 3 + q * 2 + k); glow(ctx, bx, by, 60, '#ffc070', 0.35 * f); ctx.fillStyle = '#fff0c8'; ellipse(ctx, bx, by, 7, 9); ctx.fill(); } } }
    // the chandelier (top centre)
    { const cx = 540 + sc * 0.15, cy = -40; glow(ctx, cx, cy + 60, 700, '#ffcc88', 0.45); for (let k = 0; k < 9; k++) { const a = k / 9 * TAU + t * 0.1, px = cx + Math.cos(a) * 180, py = cy + 60 + Math.sin(a) * 40; glow(ctx, px, py, 70, '#fff0d0', 0.5); } }
    // bokeh: many warm out-of-focus lights in the room, drifting with the turn
    azBokeh(ctx, t, 70, 301, [-300, -200, W + 600, 1500], ['#ffb860', '#ffd49a', '#ff9a5a', '#ffe8c0'], { scroll: sc, R: 46, a: 0.32 });
    // other couples, soft silhouettes, turning in the half-dark
    if (o.couples !== false) { for (let k = 0; k < 5; k++) { const x = ((k * 360 + sc * 0.9 + Math.sin(t * 0.8 + k) * 40) % 1800 + 1800) % 1800 - 360, y = 880 + (k % 2) * 60, s_ = 0.9 + (k % 3) * 0.15;
        ctx.fillStyle = 'rgba(30,14,10,0.55)'; ctx.save(); ctx.translate(x, y); ctx.scale(s_, s_); ellipse(ctx, -34, -260, 34, 40); ctx.fill(); ellipse(ctx, 34, -250, 32, 38); ctx.fill(); ctx.beginPath(); ctx.moveTo(-100, -200); ctx.quadraticCurveTo(0, -240, 100, -200); ctx.lineTo(130, 300); ctx.lineTo(-130, 300); ctx.closePath(); ctx.fill(); ctx.restore(); } }
    // the polished floor reflecting the lights
    ctx.fillStyle = lg(ctx, 0, 1150, 0, 2000, [[0, '#6a3a20'], [1, '#2a140a']]); ctx.fillRect(-900, 1150, W + 1800, 1200);
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; for (let k = 0; k < 12; k++) { const x = ((k * 220 + sc * 1.2) % 2600 + 2600) % 2600 - 800; ctx.fillStyle = lg(ctx, x, 1150, x, 1900, [[0, 'rgba(255,190,110,0.18)'], [1, 'rgba(255,190,110,0)']]); ctx.fillRect(x - 14, 1150, 28, 750); } ctx.restore();
    // warm haze
    ctx.fillStyle = lg(ctx, 0, 300, 0, 1400, [[0, 'rgba(255,180,110,0)'], [0.6, 'rgba(255,170,100,0.12)'], [1, 'rgba(255,170,100,0)']]); ctx.fillRect(-900, 0, W + 1800, 1600);
}
// golden hour outdoors (the young mother laughing)
function azGarden(ctx, t, o = {}) {
    ctx.fillStyle = lg(ctx, 0, -400, 0, 1600, [[0, '#f6c88a'], [0.45, '#ffd9a0'], [0.75, '#f0b070'], [1, '#c8804a']]); ctx.fillRect(-900, -600, W + 1800, 2600);
    const sx = o.sunX ?? 820, sy = o.sunY ?? 520; glow(ctx, sx, sy, 900, '#fff0c8', 0.7); glow(ctx, sx, sy, 260, '#ffffff', 0.85);
    // trees: soft dark-gold masses (out of focus)
    const r = rngFrom(88); for (let k = 0; k < 14; k++) { const x = -300 + k * 120 + r() * 60, y = 760 + r() * 200, R = 160 + r() * 140; ctx.fillStyle = col(mix('#8a6a3a', '#c89a5a', r()), 0.55); ellipse(ctx, x, y, R, R * 0.9); ctx.fill(); }
    // meadow, backlit
    ctx.fillStyle = lg(ctx, 0, 1050, 0, 2000, [[0, '#c8a050'], [1, '#6a5020']]); ctx.fillRect(-900, 1050, W + 1800, 1200);
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.strokeStyle = 'rgba(255,220,150,0.18)'; ctx.lineWidth = 3; const r2 = rngFrom(5);
    for (let k = 0; k < 160; k++) { const x = -200 + r2() * 1500, y = 1060 + r2() * 600, h_ = 30 + r2() * 60, sw = Math.sin(t * 1.4 + x * 0.01) * 8; ctx.beginPath(); ctx.moveTo(x, y); ctx.quadraticCurveTo(x + sw * 0.5, y - h_ * 0.5, x + sw, y - h_); ctx.stroke(); } ctx.restore();
    azBokeh(ctx, t, 40, 501, [-200, 200, W + 400, 1200], ['#fff0c0', '#ffd890', '#ffffff'], { R: 34, a: 0.3, scroll: o.scroll || 0 });
    // flare streak through the sun
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.translate(sx, sy); ctx.rotate(-0.35); ctx.fillStyle = lg(ctx, -900, 0, 900, 0, [[0, 'rgba(255,200,140,0)'], [0.5, 'rgba(255,230,190,0.35)'], [1, 'rgba(255,200,140,0)']]); ctx.fillRect(-900, -6, 1800, 12); ctx.restore();
}
// the wedding: a stone arch hung with roses, a bright sky, petals
function azArch(ctx, t, o = {}) {
    ctx.fillStyle = lg(ctx, 0, -400, 0, 1600, [[0, '#f8e2c0'], [0.5, '#fff0d8'], [1, '#e8c8a0']]); ctx.fillRect(-900, -600, W + 1800, 2600);
    glow(ctx, 540, 400, 900, '#fff8e8', 0.6);
    // the arch (soft, behind them)
    ctx.save(); ctx.fillStyle = '#e8d8c0'; ctx.beginPath(); ctx.moveTo(40, 1600); ctx.lineTo(40, 520); ctx.arc(540, 520, 500, Math.PI, 0); ctx.lineTo(1040, 1600); ctx.lineTo(900, 1600); ctx.lineTo(900, 540); ctx.arc(540, 540, 360, 0, Math.PI, true); ctx.lineTo(180, 1600); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = 'rgba(150,120,90,0.4)'; ctx.lineWidth = 3; for (let k = 0; k < 9; k++) { const a = Math.PI + k / 8 * Math.PI; ctx.beginPath(); ctx.moveTo(540 + Math.cos(a) * 360, 540 + Math.sin(a) * 360); ctx.lineTo(540 + Math.cos(a) * 500, 520 + Math.sin(a) * 500); ctx.stroke(); } ctx.restore();
    // roses along the arch
    const r = rngFrom(12); for (let k = 0; k < 46; k++) { const a = Math.PI + r() * Math.PI, R = 380 + r() * 110, x = 540 + Math.cos(a) * R, y = 530 + Math.sin(a) * R, s_ = 14 + r() * 14, c = ['#f4c8d0', '#ffffff', '#e89aac', '#fbe4e8'][k % 4];
        ctx.fillStyle = '#7a9a5a'; ellipse(ctx, x + s_ * 0.8, y + s_ * 0.5, s_ * 0.8, s_ * 0.4, a); ctx.fill(); ctx.fillStyle = c; ellipse(ctx, x, y, s_, s_ * 0.9); ctx.fill(); ctx.strokeStyle = 'rgba(160,90,100,0.4)'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.arc(x, y, s_ * 0.5, 0.5, 4.5); ctx.stroke(); }
    azBokeh(ctx, t, 30, 701, [-200, 0, W + 400, 1400], ['#ffffff', '#fff0d8', '#ffd8e0'], { R: 40, a: 0.25 });
}
// a nursery in the morning: a window with sheer curtains glowing gold, light shafts, motes
function azNursery(ctx, t, o = {}) {
    ctx.fillStyle = lg(ctx, 0, -400, 0, 1800, [[0, '#a87a58'], [0.5, '#c89a70'], [1, '#6a4a34']]); ctx.fillRect(-900, -600, W + 1800, 2600);
    const wx = o.winX ?? 760, wy = 560; ctx.fillStyle = lg(ctx, 0, wy - 420, 0, wy + 420, [[0, '#fff6e0'], [1, '#ffd8a0']]); ctx.fillRect(wx - 260, wy - 420, 520, 840);
    glow(ctx, wx, wy, 900, '#ffe8c0', 0.7);
    for (const sd of [-1, 1]) { ctx.save(); ctx.globalAlpha = 0.5; ctx.fillStyle = '#fff4e0'; const x0 = wx + sd * 150, sw = Math.sin(t * 0.8 + sd) * 12; ctx.beginPath(); ctx.moveTo(x0 - 130, wy - 460); ctx.lineTo(x0 + 130, wy - 460); ctx.quadraticCurveTo(x0 + 120 + sw, wy, x0 + 100 + sw * 1.5, wy + 460); ctx.lineTo(x0 - 110 + sw, wy + 460); ctx.closePath(); ctx.fill(); ctx.restore(); }
    ctx.strokeStyle = '#f4e8d0'; ctx.lineWidth = 18; ctx.strokeRect(wx - 260, wy - 420, 520, 840);
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; for (let k = 0; k < 4; k++) { const x0 = wx - 200 + k * 110, a = 0.07 * (0.8 + 0.2 * Math.sin(t * 0.6 + k * 2)); ctx.fillStyle = lg(ctx, x0, wy, x0 - 600, 1900, [[0, `rgba(255,226,170,${a})`], [1, 'rgba(255,226,170,0)']]); ctx.beginPath(); ctx.moveTo(x0, wy - 300); ctx.lineTo(x0 + 70, wy - 300); ctx.lineTo(x0 - 400, 1900); ctx.lineTo(x0 - 640, 1900); ctx.closePath(); ctx.fill(); } ctx.restore();
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; azPetals(ctx, t, 40, 91, ['#fff0c8'], [wx - 700, wy - 400, 900, 1400], { fall: 10, drift: -8, size: 3, a: 0.5 }); ctx.restore();
}
// a swaddled baby (held): x, y = the centre of the bundle, s scale, a = tilt
function azBaby(ctx, x, y, s, a, t, o = {}) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(a); ctx.scale(s, s);
    ctx.fillStyle = 'rgba(60,30,20,0.25)'; ellipse(ctx, 10, 20, 190, 110); ctx.fill();
    ctx.fillStyle = lg(ctx, -180, -100, 180, 100, [[0, '#fbe6e4'], [0.6, '#f2d0d0'], [1, '#d8aeb0']]); ellipse(ctx, 0, 0, 180, 104); ctx.fill(); ctx.strokeStyle = 'rgba(120,96,72,0.6)'; ctx.lineWidth = 3; ctx.stroke();
    ctx.strokeStyle = 'rgba(170,140,110,0.5)'; ctx.lineWidth = 3; for (let k = 0; k < 4; k++) { ctx.beginPath(); ctx.moveTo(-60 + k * 40, -90); ctx.quadraticCurveTo(-20 + k * 40, 0, -80 + k * 50, 90); ctx.stroke(); }
    // the face in the hood (left end)
    const fx = -96, fy = -8, S = AZ_SKIN.baby; ctx.fillStyle = '#fbe6e4'; ellipse(ctx, fx - 6, fy, 82, 80); ctx.fill(); ctx.stroke();
    ctx.fillStyle = rg(ctx, fx - 10, fy - 14, 6, 70, [[0, S.light], [0.6, S.base], [1, ttHex(mix(S.base, S.dark, 0.3))]]); ellipse(ctx, fx, fy, 58, 56); ctx.fill(); ctx.strokeStyle = col(S.dark, 0.5); ctx.lineWidth = 2; ctx.stroke();
    ctx.fillStyle = 'rgba(230,120,120,0.25)'; ellipse(ctx, fx - 26, fy + 16, 14, 10); ctx.fill(); ellipse(ctx, fx + 26, fy + 16, 14, 10); ctx.fill();
    const bl = o.wake ?? 0; ctx.strokeStyle = col(S.dark, 0.8); ctx.lineWidth = 3; ctx.lineCap = 'round';
    for (const sd of [-1, 1]) { ctx.beginPath(); if (bl > 0.5) { ctx.fillStyle = '#4a3428'; ellipse(ctx, fx + sd * 20, fy - 4, 8, 7 * bl); ctx.fill(); ctx.fillStyle = 'rgba(255,250,244,0.9)'; ctx.beginPath(); ctx.arc(fx + sd * 20 + 2.5, fy - 6, 2.4, 0, TAU); ctx.fill(); ctx.beginPath(); ctx.arc(fx + sd * 20, fy - 9, 11, Math.PI + 0.5, TAU - 0.5); ctx.stroke(); } else { ctx.arc(fx + sd * 20, fy - 6, 9, 0.3, Math.PI - 0.3); ctx.stroke(); } }
    ctx.fillStyle = col(S.dark, 0.4); ellipse(ctx, fx, fy + 10, 5, 4); ctx.fill(); ctx.strokeStyle = col(S.lip, 0.9); ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(fx, fy + 22, 8, 0.4 + (o.smile || 0) * 0.2, Math.PI - 0.4); ctx.stroke();
    ctx.restore();
}
