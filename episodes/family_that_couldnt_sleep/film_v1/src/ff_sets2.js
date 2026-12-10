// ============================================================================
// THE FAMILY THAT COULDN'T SLEEP · sets, part 2: kitchen, corridor + mirror, portrait wall, hospital corridor,
// the ward, the sleep lab (EEG, lightbox), the brain. Same conventions as ff_sets.js.
// ============================================================================
'use strict';
// ---------------------------------------------------------------- THE KITCHEN (day, frontal, at table height)
const FF_KIT = { tableY: 1380 };
function ffKitchenBack(ctx, t, cam, o = {}) {
    layer(ctx, cam, 0.8, () => {
        ctx.fillStyle = '#d8c89a'; ctx.fillRect(-900, -800, 2900, 3400);                                     // warm plaster
        ctx.fillStyle = rg(ctx, 900, 300, 40, 1400, [[0, 'rgba(255,240,210,0.5)'], [1, 'rgba(120,90,50,0.25)']]); ctx.fillRect(-900, -800, 2900, 3400);
        ffFill(ctx, ffMajolica(), -900, 760, 2900, 900, 1.0);                                                  // tiles to the window sill
        ctx.fillStyle = 'rgba(60,40,20,0.35)'; ctx.fillRect(-900, 752, 2900, 10);
        // the window: daylight, a geranium, the hills outside
        ctx.fillStyle = '#3a2a1a'; ctx.fillRect(700, 100, 380, 560); ctx.fillStyle = lg(ctx, 0, 120, 0, 640, [[0, '#cfe0f0'], [0.6, '#f0e8d0'], [1, '#a8b878']]); ctx.fillRect(720, 120, 340, 520);
        ctx.fillStyle = '#7a9a5a'; ctx.beginPath(); ctx.moveTo(720, 520); ctx.quadraticCurveTo(820, 430, 900, 480); ctx.quadraticCurveTo(980, 420, 1060, 470); ctx.lineTo(1060, 640); ctx.lineTo(720, 640); ctx.fill();
        ctx.fillStyle = '#c87a4a'; ctx.fillRect(780, 470, 22, 30); ctx.fillRect(950, 490, 16, 22);   // farmhouses
        ctx.strokeStyle = '#3a2a1a'; ctx.lineWidth = 12; ctx.beginPath(); ctx.moveTo(890, 120); ctx.lineTo(890, 640); ctx.moveTo(720, 380); ctx.lineTo(1060, 380); ctx.stroke();
        ctx.fillStyle = '#b8542a'; ctx.fillRect(860, 600, 90, 60); for (let k = 0; k < 9; k++) { ctx.fillStyle = k % 2 ? '#d8342a' : '#3a7a3a'; ellipse(ctx, 870 + (k * 13) % 80, 560 + Math.sin(k + t) * 4 - (k % 3) * 20, 18, 14); ctx.fill(); }
        ctx.save(); ctx.globalCompositeOperation = 'screen'; ttShaft(ctx, [[720, 120], [1060, 120], [700, 1500], [200, 1500]], '#fff0d0', 0.16); ctx.restore();
        // the credenza with plates, and the round kitchen clock, and the calendar 1984
        ctx.fillStyle = lg(ctx, -300, 0, 300, 0, [[0, '#4a3020'], [0.5, '#6a4628'], [1, '#3a2414']]); ctx.fillRect(-340, 520, 560, 880); ctx.fillStyle = '#7a5434'; ctx.fillRect(-350, 500, 580, 26);
        for (let k = 0; k < 5; k++) { ctx.fillStyle = '#efe8da'; ellipse(ctx, -260 + k * 100, 440, 42, 42); ctx.fill(); ctx.strokeStyle = '#3a5a9a'; ctx.lineWidth = 4; ellipse(ctx, -260 + k * 100, 440, 32, 32); ctx.stroke(); }
        ctx.fillStyle = '#2a1a10'; ctx.fillRect(-350, 482, 580, 12);
        const m = o.clockM ?? (t * 40) % 60, h = o.clockH ?? 8 + t * 0.5;
        ctx.save(); ctx.translate(380, 250); ctx.fillStyle = '#f4f0e6'; ellipse(ctx, 0, 0, 92, 92); ctx.fill(); ctx.strokeStyle = '#b8342a'; ctx.lineWidth = 12; ctx.stroke(); ctx.strokeStyle = '#2a2420'; ctx.lineWidth = 3;
        for (let k = 0; k < 12; k++) { const a = k / 12 * TAU; ctx.beginPath(); ctx.moveTo(Math.cos(a) * 66, Math.sin(a) * 66); ctx.lineTo(Math.cos(a) * 80, Math.sin(a) * 80); ctx.stroke(); }
        ctx.lineWidth = 7; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(Math.sin(h / 12 * TAU) * 44, -Math.cos(h / 12 * TAU) * 44); ctx.stroke(); ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(Math.sin(m / 60 * TAU) * 66, -Math.cos(m / 60 * TAU) * 66); ctx.stroke(); ctx.restore();
        ffCalendar(ctx, 560, 300, 1, t, o.calPage ?? 0);
        ctx.fillStyle = `rgba(30,20,10,${o.dark ?? 0.12})`; ctx.fillRect(-900, -800, 2900, 3400);
    });
}
// a wall calendar: month page; page 0..n flips (o.calPage float: the fractional part is the flip)
function ffCalendar(ctx, x, y, s, t, page) {
    const months = ['MARZO', 'APRILE', 'MAGGIO', 'GIUGNO', 'LUGLIO', 'AGOSTO', 'SETTEMBRE', 'OTTOBRE', 'NOVEMBRE', 'DICEMBRE'], p = Math.floor(page), f = page - p;
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    const sheet = (i, flip) => { ctx.save(); if (flip) { ctx.translate(0, -120); ctx.scale(1, Math.cos(flip * Math.PI)); ctx.translate(0, 120); }
        ctx.fillStyle = flip > 0.5 ? '#c8c0ae' : '#f4efe4'; ctx.fillRect(-90, -120, 180, 250); ctx.fillStyle = '#b8342a'; ctx.fillRect(-90, -120, 180, 46);
        ctx.fillStyle = '#fff'; ctx.font = '800 22px Inter'; ctx.textAlign = 'center'; ctx.fillText(months[i % months.length], 0, -90); ctx.fillStyle = '#2a2420'; ctx.font = '700 18px Inter'; ctx.fillText('1984', 0, -56);
        ctx.fillStyle = 'rgba(40,30,20,0.6)'; for (let r = 0; r < 5; r++) for (let c = 0; c < 7; c++) ctx.fillRect(-78 + c * 23, -34 + r * 30, 14, 12);
        ctx.strokeStyle = '#b8342a'; ctx.lineWidth = 3; for (let k = 0; k < Math.min(20, 3 + i * 4); k++) { const c = k % 7, r = Math.floor(k / 7); ctx.beginPath(); ctx.moveTo(-80 + c * 23, -36 + r * 30); ctx.lineTo(-62 + c * 23, -20 + r * 30); ctx.stroke(); }   // crossed-off days
        ctx.restore(); };
    sheet(p + 1, 0); if (f > 0.001) sheet(p, f); else sheet(p, 0);
    ctx.fillStyle = '#2a2420'; ellipse(ctx, 0, -134, 8, 8); ctx.fill(); ctx.restore();
}
// the table in the foreground: checked cloth, plates, bread, moka, glasses; returns the table top y
function ffTable(ctx, t, cam, o = {}) {
    const Y = o.y ?? FF_KIT.tableY;
    layer(ctx, cam, 1.0, () => {
        ctx.fillStyle = '#ece6da'; ctx.beginPath(); ctx.moveTo(-200, Y); ctx.lineTo(1280, Y); ctx.lineTo(1500, 2200); ctx.lineTo(-420, 2200); ctx.closePath(); ctx.fill();
        ctx.save(); ctx.clip(); ctx.fillStyle = 'rgba(190,40,40,0.55)';
        for (let k = -12; k < 20; k++) { const x0 = k * 90; ctx.beginPath(); ctx.moveTo(x0, Y); ctx.lineTo(x0 + 45, Y); ctx.lineTo(540 + (x0 + 45 - 540) * 1.6, 2200); ctx.lineTo(540 + (x0 - 540) * 1.6, 2200); ctx.closePath(); ctx.fill(); }
        for (let k = 0; k < 12; k++) { const yy = Y + Math.pow(k / 12, 1.4) * 800, hh = 20 + k * 5; if (k % 2) { ctx.fillStyle = 'rgba(190,40,40,0.4)'; ctx.fillRect(-500, yy, 2200, hh); } }
        ctx.fillStyle = rg(ctx, 700, Y, 40, 900, [[0, 'rgba(255,240,210,0.25)'], [1, 'rgba(0,0,0,0.25)']]); ctx.fillRect(-500, Y, 2200, 1000); ctx.restore();
        ctx.fillStyle = 'rgba(60,40,30,0.4)'; ctx.fillRect(-200, Y - 4, 1500, 8);
        // things on the table
        ffMoka(ctx, 800, Y + 60, 0.8, t, 1);
        ctx.fillStyle = '#c89a5a'; ctx.beginPath(); ctx.ellipse(250, Y + 70, 110, 40, -0.1, 0, TAU); ctx.fill(); ctx.strokeStyle = 'rgba(90,50,20,0.5)'; ctx.lineWidth = 4; for (let k = 0; k < 4; k++) { ctx.beginPath(); ctx.moveTo(180 + k * 40, Y + 50); ctx.lineTo(200 + k * 40, Y + 90); ctx.stroke(); }
        for (const [px, py] of [[420, Y + 120], [660, Y + 160]]) { ctx.fillStyle = '#f2ede2'; ellipse(ctx, px, py, 110, 34); ctx.fill(); ctx.strokeStyle = '#3a5a9a'; ctx.lineWidth = 3; ellipse(ctx, px, py, 86, 24); ctx.stroke(); }
        ctx.fillStyle = 'rgba(200,220,240,0.4)'; ctx.fillRect(950, Y + 10, 40, 80); ctx.fillStyle = 'rgba(140,30,40,0.6)'; ctx.fillRect(952, Y + 40, 36, 48);
    });
}
// ---------------------------------------------------------------- THE CORRIDOR (one-point perspective) + mirror
// vp: vanishing point; walls with dado + wallpaper, doors, the far end closed by a glazed door with light behind it
function ffHall(ctx, t, cam, o = {}) {
    const vx = 540, vy = o.vy ?? 860, D = (x, y, k) => [vx + (x - vx) * k, vy + (y - vy) * k];
    layer(ctx, cam, 0.9, () => {
        ctx.fillStyle = '#1a1410'; ctx.fillRect(-900, -800, 2900, 3400);
        const k1 = 0.22;                                             // the far end
        const far = [D(-300, -500, k1), D(1380, -500, k1), D(1380, 2400, k1), D(-300, 2400, k1)];
        // floor (terrazzo, darker toward us), ceiling, walls as trapezoids
        const quad = (a, b, c, d, fill) => { ctx.beginPath(); ctx.moveTo(...a); ctx.lineTo(...b); ctx.lineTo(...c); ctx.lineTo(...d); ctx.closePath(); ctx.fillStyle = fill; ctx.fill(); };
        quad([-300, 2400], [1380, 2400], far[2], far[3], lg(ctx, 0, vy, 0, 2400, [[0, '#6a5e4e'], [1, '#2a241c']]));
        ctx.save(); ctx.beginPath(); ctx.moveTo(-300, 2400); ctx.lineTo(1380, 2400); ctx.lineTo(...far[2]); ctx.lineTo(...far[3]); ctx.closePath(); ctx.clip(); ctx.globalAlpha = 0.5;
        for (let k = 0; k < 18; k++) { const u = k / 18, kk = lerp(k1, 1, Math.pow(u, 1.8)); const y = vy + (2400 - vy) * kk; ctx.strokeStyle = 'rgba(20,14,10,0.5)'; ctx.lineWidth = 1 + 3 * u; ctx.beginPath(); ctx.moveTo(-600, y); ctx.lineTo(1700, y); ctx.stroke(); }
        for (let k = -6; k <= 6; k++) { ctx.beginPath(); ctx.moveTo(vx + k * 22 * k1 * 4, vy + (2400 - vy) * k1); ctx.lineTo(vx + k * 240, 2400); ctx.stroke(); }
        ctx.globalAlpha = 1; ctx.fillStyle = rg(ctx, vx, vy + 500, 20, 900, [[0, 'rgba(255,220,170,0.18)'], [1, 'rgba(0,0,0,0)']]); ctx.fillRect(-600, vy, 2400, 1800); ctx.restore();
        quad([-300, -500], [1380, -500], far[1], far[0], '#2a221a');
        quad([-300, -500], far[0], far[3], [-300, 2400], lg(ctx, -300, 0, far[0][0], 0, [[0, '#4a4030'], [1, '#6e6248']]));
        quad([1380, -500], far[1], far[2], [1380, 2400], lg(ctx, 1380, 0, far[1][0], 0, [[0, '#3e3426'], [1, '#62563e']]));
        // dado rail lines and wainscot on both walls
        for (const [x0, x1] of [[-300, far[0][0]], [1380, far[1][0]]]) { const yd = 1300; const a = [x0, yd], b = D(x0 < vx ? -300 : 1380, yd, k1);
            ctx.strokeStyle = 'rgba(30,20,10,0.6)'; ctx.lineWidth = 10; ctx.beginPath(); ctx.moveTo(...a); ctx.lineTo(...b); ctx.stroke();
            quad([x0, yd], b, D(x0 < vx ? -300 : 1380, 2400, k1), [x0, 2400], 'rgba(40,28,18,0.55)'); }
        // doors along the walls (3 per side), each a darker trapezoid with a frame
        for (const sd of [-1, 1]) for (let i = 0; i < 3; i++) { const ka = lerp(0.95, 0.32, i / 2.6), kb = ka * 0.82, xw = sd < 0 ? -300 : 1380;
            const p1 = D(xw, 300, ka), p2 = D(xw, 300, kb), p3 = D(xw, 2400, kb), p4 = D(xw, 2400, ka); quad(p1, p2, p3, p4, '#2a1a10');
            ctx.strokeStyle = 'rgba(200,170,120,0.25)'; ctx.lineWidth = 6 * ka; ctx.beginPath(); ctx.moveTo(...p1); ctx.lineTo(...p2); ctx.lineTo(...p3); ctx.lineTo(...p4); ctx.closePath(); ctx.stroke();
            const kn = D(xw, 1450, lerp(ka, kb, 0.85)); ctx.fillStyle = '#c8a050'; ellipse(ctx, kn[0], kn[1], 8 * ka, 8 * ka); ctx.fill(); }
        // the far door: glazed, light behind it
        const fd = [D(330, 120, k1), D(750, 120, k1), D(750, 2400, k1), D(330, 2400, k1)]; quad(fd[0], fd[1], fd[2], fd[3], '#3a2a18');
        const g0 = D(380, 220, k1), g1 = D(700, 1200, k1); ctx.fillStyle = o.night ? '#6a7ab0' : '#fff0d0'; ctx.fillRect(g0[0], g0[1], g1[0] - g0[0], g1[1] - g0[1]);
        glow(ctx, (g0[0] + g1[0]) / 2, (g0[1] + g1[1]) / 2, 400, o.night ? '#7a8ad0' : '#ffe0b0', 0.5);
        // wall sconces (warm pools)
        for (const sd of [-1, 1]) for (const kk of [0.75, 0.45]) { const p = D(sd < 0 ? -300 : 1380, 700, kk); ctx.fillStyle = '#c8a050'; ellipse(ctx, p[0], p[1], 22 * kk, 30 * kk); ctx.fill(); glow(ctx, p[0], p[1], 300 * kk, '#ffc27a', o.night ? 0.35 : 0.5); }
        ctx.fillStyle = `rgba(6,6,16,${o.dark ?? 0.25})`; ctx.fillRect(-900, -800, 2900, 3400);
    });
}
// a mirror on the left wall near the camera (an ornate gilt frame). Drawn flat (facing camera) for the close shots.
// paint(ctx) draws the reflection inside (clipped). Returns nothing.
function ffMirror(ctx, x, y, w, h, t, paint, o = {}) {
    ctx.save(); ctx.fillStyle = lg(ctx, x - w / 2 - 50, 0, x + w / 2 + 50, 0, [[0, '#5a3a14'], [0.3, '#d8b060'], [0.6, '#8a6024'], [1, '#4a2e10']]);
    ctx.beginPath(); ctx.roundRect(x - w / 2 - 46, y - h / 2 - 46, w + 92, h + 92, 40); ctx.fill(); ctx.strokeStyle = 'rgba(40,20,0,0.6)'; ctx.lineWidth = 4; ctx.stroke();
    for (let k = 0; k < 16; k++) { const a = k / 16 * TAU; ctx.fillStyle = 'rgba(255,230,160,0.35)'; ellipse(ctx, x + Math.cos(a) * (w / 2 + 24), y + Math.sin(a) * (h / 2 + 24), 10, 6, a); ctx.fill(); }
    ctx.beginPath(); ctx.roundRect(x - w / 2, y - h / 2, w, h, 20); ctx.clip();
    ctx.fillStyle = '#2a3040'; ctx.fillRect(x - w / 2, y - h / 2, w, h);
    if (paint) paint(ctx);
    // silvering: a cool sheen, old foxing at the edges, a diagonal glint
    ctx.fillStyle = 'rgba(180,200,230,0.08)'; ctx.fillRect(x - w / 2, y - h / 2, w, h);
    const r = rngFrom(3); for (let k = 0; k < 40; k++) { const ex = r() < 0.5 ? x - w / 2 + r() * 60 : x + w / 2 - r() * 60, ey = y - h / 2 + r() * h; ctx.fillStyle = `rgba(60,50,30,${0.1 + r() * 0.15})`; ellipse(ctx, ex, ey, 6 + r() * 20, 4 + r() * 14); ctx.fill(); }
    ctx.fillStyle = 'rgba(255,255,255,0.07)'; ctx.beginPath(); ctx.moveTo(x - w / 2, y - h / 2 + 100); ctx.lineTo(x - w / 2 + 200, y - h / 2); ctx.lineTo(x - w / 2 + 300, y - h / 2); ctx.lineTo(x - w / 2, y - h / 2 + 200); ctx.fill();
    ctx.restore();
}
// ---------------------------------------------------------------- THE PORTRAIT WALL
// portraits drawn once per frame into small canvases, then styled: 'oil' (warm varnish, craquelure), 'sepia', 'bw', 'color'
function ffPortrait(ctx, x, y, w, h, P, ex, t, o = {}) {
    const c = pooled('por' + (o.key || P.seed), Math.ceil(w), Math.ceil(h)), x2 = c.getContext('2d');
    x2.setTransform(1, 0, 0, 1, 0, 0); x2.globalAlpha = 1; x2.filter = 'none';
    const style = o.style || P.style || 'color';
    x2.fillStyle = style === 'oil' ? lg(x2, 0, 0, w, h, [[0, '#3a2a1a'], [1, '#14100a']]) : style === 'color' ? lg(x2, 0, 0, 0, h, [[0, '#7a8aa0'], [1, '#3a4250']]) : lg(x2, 0, 0, 0, h, [[0, '#8a8478'], [1, '#3a3630']]);
    x2.fillRect(0, 0, w, h);
    const Pp = Object.assign({}, P); if (P.coat && !P.female) Pp.coat = P.coat;
    ttFace(x2, w / 2, h * 0.43, w / 470, Pp, ex, o.Lt || { x: -0.4, key: '#ffe6c0', amb: '#2a2018', rim: '#ffe6c0', rimK: 0.5, k: 1 }, t, {});
    ctx.save();
    ctx.filter = style === 'sepia' ? 'sepia(0.85) contrast(1.05) brightness(0.95)' : style === 'bw' ? 'grayscale(1) contrast(1.12)' : style === 'oil' ? 'sepia(0.35) saturate(1.2) contrast(1.05)' : 'saturate(0.9)';
    ctx.drawImage(c, x - w / 2, y - h / 2); ctx.filter = 'none';
    if (style === 'oil') { ctx.strokeStyle = 'rgba(20,10,0,0.18)'; ctx.lineWidth = 1; const r = rngFrom(P.seed); for (let k = 0; k < 40; k++) { const px = x - w / 2 + r() * w, py = y - h / 2 + r() * h; ctx.beginPath(); ctx.moveTo(px, py); ctx.lineTo(px + (r() - 0.5) * 40, py + (r() - 0.5) * 40); ctx.stroke(); }
        ctx.fillStyle = 'rgba(255,200,120,0.08)'; ctx.fillRect(x - w / 2, y - h / 2, w, h); }
    if (style === 'sepia' || style === 'bw') { ctx.fillStyle = rg(ctx, x, y, w * 0.2, w * 0.8, [[0, 'rgba(0,0,0,0)'], [1, 'rgba(30,20,10,0.5)']]); ctx.fillRect(x - w / 2, y - h / 2, w, h); }
    ctx.restore();
}
function ffWallDark(ctx, cam, d = 0.85, o = {}) {
    layer(ctx, cam, d, () => { ctx.fillStyle = '#1a1612'; ctx.fillRect(-1500, -1500, 4200, 5000); ffFill(ctx, ffDamask('#2e3a2c', '#222c20'), -1500, -1500, 4200, 5000, 1.1);
        ctx.fillStyle = 'rgba(30,20,10,0.3)'; ctx.fillRect(-1500, -1500, 4200, 5000); });
}
// ---------------------------------------------------------------- THE HOSPITAL CORRIDOR (Bologna, 1980s)
function ffHospital(ctx, t, cam, o = {}) {
    const vx = 540, vy = o.vy ?? 880, D = (x, y, k) => [vx + (x - vx) * k, vy + (y - vy) * k], k1 = 0.16;
    const quad = (a, b, c, d, fill) => { ctx.beginPath(); ctx.moveTo(...a); ctx.lineTo(...b); ctx.lineTo(...c); ctx.lineTo(...d); ctx.closePath(); ctx.fillStyle = fill; ctx.fill(); };
    layer(ctx, cam, 0.9, () => {
        ctx.fillStyle = '#20282a'; ctx.fillRect(-900, -800, 2900, 3400);
        const fx0 = D(-300, -400, k1), fx1 = D(1380, -400, k1), fx2 = D(1380, 2400, k1), fx3 = D(-300, 2400, k1);
        // linoleum floor (polished, reflections), ceiling, walls: pale green tiles to 1350, cream above
        quad([-300, 2400], [1380, 2400], fx2, fx3, lg(ctx, 0, vy, 0, 2400, [[0, '#7a8a80'], [1, '#3a4440']]));
        quad([-300, -400], [1380, -400], fx1, fx0, lg(ctx, 0, -400, 0, vy, [[0, '#c8c8b8'], [1, '#e8e6d8']]));
        for (const sd of [-1, 1]) { const xw = sd < 0 ? -300 : 1380, fa = sd < 0 ? fx0 : fx1, fb = sd < 0 ? fx3 : fx2;
            quad([xw, -400], fa, D(xw, 1350, k1), [xw, 1350], sd < 0 ? '#d8d4c0' : '#cecab6');
            quad([xw, 1350], D(xw, 1350, k1), fb, [xw, 2400], sd < 0 ? '#86a898' : '#7a9a8c');
            ctx.save(); ctx.beginPath(); ctx.moveTo(xw, 1350); ctx.lineTo(...D(xw, 1350, k1)); ctx.lineTo(...fb); ctx.lineTo(xw, 2400); ctx.closePath(); ctx.clip();
            ctx.strokeStyle = 'rgba(40,60,50,0.35)'; ctx.lineWidth = 2; for (let k = 0; k < 30; k++) { const kk = lerp(1, k1, k / 30); const a = D(xw, 1350, kk), b = D(xw, 2400, kk); ctx.beginPath(); ctx.moveTo(...a); ctx.lineTo(...b); ctx.stroke(); }
            for (let k = 0; k < 8; k++) { const yy = 1350 + k * 131; ctx.beginPath(); ctx.moveTo(xw, yy); ctx.lineTo(...D(xw, yy, k1)); ctx.stroke(); } ctx.restore();
            // doors with wired-glass windows
            for (let i = 0; i < 4; i++) { const ka = lerp(0.9, 0.24, i / 3.2), kb = ka * 0.84; const p1 = D(xw, 500, ka), p2 = D(xw, 500, kb), p3 = D(xw, 2400, kb), p4 = D(xw, 2400, ka); quad(p1, p2, p3, p4, sd < 0 ? '#5a7a8a' : '#4e6e7e');
                const w1 = D(xw, 700, lerp(ka, kb, 0.25)), w2 = D(xw, 1100, lerp(ka, kb, 0.75)); ctx.fillStyle = 'rgba(220,240,240,0.55)'; ctx.fillRect(Math.min(w1[0], w2[0]), w1[1], Math.abs(w2[0] - w1[0]), w2[1] - w1[1]); } }
        // fluorescent tubes receding along the ceiling (one flickers on the kicks)
        for (let i = 0; i < 7; i++) { const kk = lerp(0.95, 0.2, i / 6), a = D(400, -380, kk), b = D(680, -380, kk); const on = (i === 2 && o.flicker) ? (0.4 + 0.6 * (Math.sin(t * 47) > 0 ? 1 : 0)) : 1;
            ctx.fillStyle = col('#f4fff8', 0.95 * on); ctx.fillRect(a[0], a[1] - 10 * kk, b[0] - a[0], 22 * kk); glow(ctx, (a[0] + b[0]) / 2, a[1], 420 * kk, '#e0fff0', 0.35 * on); }
        // reflections of the tubes on the polished floor
        ctx.save(); ctx.globalCompositeOperation = 'screen'; for (let i = 0; i < 7; i++) { const kk = lerp(0.95, 0.2, i / 6), p = D(540, 2400, kk * 0.92); ctx.fillStyle = rg(ctx, p[0], p[1] - 60 * kk, 4, 200 * kk, [[0, 'rgba(220,255,240,0.25)'], [1, 'rgba(0,0,0,0)']]); ctx.fillRect(p[0] - 300, p[1] - 300, 600, 600); } ctx.restore();
        // the far end: a window with blinds
        const e0 = D(200, 0, k1), e1 = D(880, 1300, k1); ctx.fillStyle = '#e8f0e8'; ctx.fillRect(e0[0], e0[1], e1[0] - e0[0], e1[1] - e0[1]); ctx.strokeStyle = 'rgba(120,130,120,0.6)'; ctx.lineWidth = 2; for (let y = e0[1]; y < e1[1]; y += 6) { ctx.beginPath(); ctx.moveTo(e0[0], y); ctx.lineTo(e1[0], y); ctx.stroke(); }
        // a wheelchair and a gurney parked along the left wall; a poster on the right
        const wc = D(-180, 2000, 0.5); ctx.save(); ctx.translate(wc[0], wc[1]); ctx.scale(0.5, 0.5); ctx.strokeStyle = '#3a3e44'; ctx.lineWidth = 14; ellipse(ctx, 0, 0, 160, 160); ctx.stroke(); ctx.fillStyle = '#2a4a6a'; ctx.fillRect(-60, -300, 200, 160); ctx.fillRect(-60, -160, 220, 40); ctx.restore();
        const pp = D(1380, 900, 0.62); ctx.fillStyle = '#e8e0c8'; ctx.save(); ctx.translate(pp[0], pp[1]); ctx.transform(1, 0.18, 0, 1, 0, 0); ctx.fillRect(-90, -120, 80, 120); ctx.fillStyle = '#b8342a'; ctx.fillRect(-84, -110, 68, 14); ctx.restore();
        ctx.fillStyle = `rgba(10,20,20,${o.dark ?? 0.12})`; ctx.fillRect(-900, -800, 2900, 3400);
    });
}
// ---------------------------------------------------------------- THE WARD: a hospital bed seen from its foot
function ffWard(ctx, t, cam, o = {}) {
    layer(ctx, cam, 0.85, () => {
        ctx.fillStyle = '#c8ccbc'; ctx.fillRect(-900, -800, 2900, 3400); ffFill(ctx, ffHospTile('#93b0a0'), -900, 1000, 2900, 1200, 1);
        ctx.fillStyle = 'rgba(50,70,60,0.5)'; ctx.fillRect(-900, 994, 2900, 10);
        // window with venetian blinds (slatted light), night or day
        const night = o.night ?? 0; ctx.fillStyle = night ? '#1a2440' : '#f4f4ec'; ctx.fillRect(700, 140, 420, 640);
        ctx.strokeStyle = night ? 'rgba(60,70,100,0.9)' : 'rgba(150,150,140,0.9)'; ctx.lineWidth = 9; for (let y = 150; y < 780; y += 22) { ctx.beginPath(); ctx.moveTo(700, y); ctx.lineTo(1120, y); ctx.stroke(); }
        ffSlats(ctx, -100, 300, 700, 900, 700, 8, night ? '#8a9ac8' : '#fff8e8', night ? 0.08 : 0.12, 0.25);
        // wall clock (the clocks follow him), a crucifix, the oxygen outlet
        const m = o.m ?? (t * 40) % 60, h = o.h ?? (3 + t * 0.4); ctx.save(); ctx.translate(380, 300); ctx.fillStyle = '#f4f4ee'; ellipse(ctx, 0, 0, 84, 84); ctx.fill(); ctx.strokeStyle = '#2a2e30'; ctx.lineWidth = 10; ctx.stroke(); ctx.lineWidth = 3;
        for (let k = 0; k < 12; k++) { const a = k / 12 * TAU; ctx.beginPath(); ctx.moveTo(Math.cos(a) * 60, Math.sin(a) * 60); ctx.lineTo(Math.cos(a) * 74, Math.sin(a) * 74); ctx.stroke(); }
        ctx.lineWidth = 7; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(Math.sin(h / 12 * TAU) * 40, -Math.cos(h / 12 * TAU) * 40); ctx.stroke(); ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(Math.sin(m / 60 * TAU) * 62, -Math.cos(m / 60 * TAU) * 62); ctx.stroke(); ctx.restore();
        ffCrucifix(ctx, 540, 560, 0.8);
        ctx.fillStyle = '#e8e8e0'; ctx.fillRect(120, 820, 140, 60); ctx.fillStyle = '#3a8a4a'; ellipse(ctx, 160, 850, 14, 14); ctx.fill(); ctx.fillStyle = '#e8e8e8'; ellipse(ctx, 215, 850, 14, 14); ctx.fill();
        ctx.fillStyle = `rgba(10,16,24,${o.dark ?? (night ? 0.45 : 0.08)})`; ctx.fillRect(-900, -800, 2900, 3400);
    });
    layer(ctx, cam, 1.0, () => {
        // IV stand + bag on the left; monitor on a shelf on the right (the ECG trace beats on the kicks)
        ctx.strokeStyle = '#a8acb0'; ctx.lineWidth = 8; ctx.beginPath(); ctx.moveTo(90, 360); ctx.lineTo(90, 1900); ctx.moveTo(40, 360); ctx.lineTo(140, 360); ctx.stroke();
        ctx.fillStyle = 'rgba(230,240,250,0.75)'; ctx.beginPath(); ctx.roundRect(50, 380, 80, 150, 14); ctx.fill(); ctx.strokeStyle = 'rgba(200,220,230,0.6)'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(90, 530); ctx.quadraticCurveTo(140, 900, 300, 1180); ctx.stroke();
        ffMonitor(ctx, 920, 900, 0.9, t, o);
        // the metal bed head (tubular), pillows, the headboard light
        ctx.strokeStyle = '#b8bcc0'; ctx.lineWidth = 16; ctx.beginPath(); ctx.moveTo(180, 1300); ctx.lineTo(180, 960); ctx.quadraticCurveTo(180, 900, 240, 900); ctx.lineTo(840, 900); ctx.quadraticCurveTo(900, 900, 900, 960); ctx.lineTo(900, 1300); ctx.stroke();
        ctx.lineWidth = 8; for (let k = 1; k < 6; k++) { ctx.beginPath(); ctx.moveTo(180 + k * 120, 910); ctx.lineTo(180 + k * 120, 1200); ctx.stroke(); }
        ctx.fillStyle = lg(ctx, 0, 1080, 0, 1300, [[0, '#f8f8f4'], [1, '#b8bcb8']]); ctx.beginPath(); ctx.ellipse(540, 1200, 300, 96, 0, 0, TAU); ctx.fill();
    });
}
function ffMonitor(ctx, x, y, s, t, o = {}) {
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    ctx.fillStyle = '#c8c4b4'; ctx.beginPath(); ctx.roundRect(-150, -120, 300, 230, 16); ctx.fill(); ctx.fillStyle = '#0a140e'; ctx.fillRect(-126, -98, 252, 150);
    const kicks = (BM.events.kick || []).map(e => e.t); let last = -10; for (const k of kicks) if (k <= t) last = k;
    ctx.strokeStyle = '#5aff8a'; ctx.lineWidth = 3; ctx.beginPath();
    for (let i = 0; i <= 120; i++) { const u = i / 120, tt = t - (1 - u) * 1.6; let lk = -10; for (const k of kicks) if (k <= tt) lk = k; const d = tt - lk; const v = d < 0.03 ? -d * 1400 : d < 0.06 ? -42 + (d - 0.03) * 2400 : d < 0.09 ? 30 - (d - 0.06) * 1000 : Math.sin(d * 9) * 3 * Math.exp(-d * 4);
        const px = -120 + u * 240, py = -20 + clamp(v, -50, 40); i ? ctx.lineTo(px, py) : ctx.moveTo(px, py); }
    ctx.stroke(); glow(ctx, 0, -20, 160, '#5aff8a', 0.15);
    ctx.fillStyle = '#5aff8a'; ctx.font = '700 28px Inter'; ctx.textAlign = 'right'; ctx.fillText(String(o.hr ?? 112), 118, 36); ctx.font = '700 14px Inter'; ctx.fillText('HR', 64, 36);
    ctx.restore();
}
// ---------------------------------------------------------------- THE SLEEP LAB: the EEG pen recorder
// Eight pens scribble across scrolling paper. o.sleep (0..1): how much of a normal sleep pattern appears (slow waves,
// spindles); FFI: almost none, only the fast, flat waking rhythm.
function ffEEG(ctx, x, y, w, h, t, o = {}) {
    ctx.save(); ctx.translate(x, y);
    ctx.fillStyle = '#b8b4a4'; ctx.beginPath(); ctx.roundRect(-30, -60, w + 60, h + 120, 18); ctx.fill(); ctx.fillStyle = '#8a8676'; ctx.fillRect(-30, h + 20, w + 60, 40);
    ctx.fillStyle = '#f4f0e0'; ctx.fillRect(0, 0, w, h);
    const sp = 260, off = (t * sp) % 40; ctx.strokeStyle = 'rgba(200,120,110,0.35)'; ctx.lineWidth = 1; for (let gx = -off; gx < w; gx += 40) { ctx.beginPath(); ctx.moveTo(gx, 0); ctx.lineTo(gx, h); ctx.stroke(); }
    for (let gy = 0; gy < h; gy += 20) { ctx.beginPath(); ctx.moveTo(0, gy); ctx.lineTo(w, gy); ctx.stroke(); }
    const n = 8, penX = w * 0.82, sl = o.sleep ?? 0;
    for (let c = 0; c < n; c++) { const cy = (c + 0.5) * h / n, amp = h / n * 0.32; ctx.strokeStyle = '#1a2a5a'; ctx.lineWidth = 1.8; ctx.beginPath();
        for (let px = 0; px <= penX; px += 2) { const tt = t - (penX - px) / sp; const fast = fbm(tt * 30, c * 7) * 0.5 + Math.sin(tt * 62 + c) * 0.25, slow = Math.sin(tt * 6 + c) * sl * 1.4, spin = Math.sin(tt * 80) * Math.max(0, Math.sin(tt * 1.3 + c)) * sl;
            const v = (fast + slow + spin) * amp * (o.agit ? 1 + 0.6 * evPulse('kick', tt, 0.08) : 1); px ? ctx.lineTo(px, cy + v) : ctx.moveTo(px, cy + v); }
        ctx.stroke(); const tip = cy + (fbm(t * 30, c * 7) * 0.5 + Math.sin(t * 62 + c) * 0.25) * amp; ctx.strokeStyle = '#2a2a30'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(penX, tip); ctx.lineTo(w + 20, cy - 10); ctx.stroke(); }
    ctx.fillStyle = 'rgba(0,0,0,0.15)'; ctx.fillRect(penX + 4, 0, w - penX, h);
    ctx.restore();
}
// the lightbox with CT films (axial brain slices); o.hl: highlight the thalamus (0..1), o.dark: damage (0..1)
function ffLightbox(ctx, x, y, s, t, o = {}) {
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    ctx.fillStyle = '#3a3e44'; ctx.fillRect(-470, -330, 940, 660); ctx.fillStyle = '#eef6fa'; ctx.fillRect(-450, -310, 900, 620); glow(ctx, 0, 0, 700, '#e8f4ff', 0.25);
    for (let i = 0; i < 3; i++) for (let j = 0; j < 2; j++) { const cx = -300 + i * 300, cy = -150 + j * 300; ctx.fillStyle = '#101214'; ctx.fillRect(cx - 140, cy - 140, 280, 280);
        ffCTSlice(ctx, cx, cy, 0.95 - Math.abs(i - 1) * 0.08 - j * 0.06, (i + j * 3) / 5, o); }
    ctx.restore();
}
function ffCTSlice(ctx, x, y, s, lev, o = {}) {
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    ctx.fillStyle = '#e8ecee'; ellipse(ctx, 0, 0, 100, 124); ctx.fill(); ctx.fillStyle = '#8a8e90'; ellipse(ctx, 0, 0, 90, 114); ctx.fill();
    ctx.strokeStyle = 'rgba(200,205,210,0.5)'; ctx.lineWidth = 3; for (let k = 0; k < 14; k++) { const a = k / 14 * TAU; ctx.beginPath(); ctx.moveTo(Math.cos(a) * 88, Math.sin(a) * 110); ctx.quadraticCurveTo(Math.cos(a + 0.1) * 70, Math.sin(a + 0.1) * 90, Math.cos(a + 0.2) * 82, Math.sin(a + 0.2) * 104); ctx.stroke(); }
    ctx.fillStyle = '#1a1c1e'; ctx.beginPath(); ctx.moveTo(-8, -50); ctx.quadraticCurveTo(-30, -10, -12, 20); ctx.lineTo(-4, 20); ctx.lineTo(-4, -50); ctx.fill(); ctx.beginPath(); ctx.moveTo(8, -50); ctx.quadraticCurveTo(30, -10, 12, 20); ctx.lineTo(4, 20); ctx.lineTo(4, -50); ctx.fill();
    // the thalami: two eggs either side of the third ventricle
    const hl = o.hl ?? 0; for (const sd of [-1, 1]) { ctx.fillStyle = col(mix('#a8acae', '#ffc040', hl * 0.8)); ellipse(ctx, sd * 22, 30, 18, 24); ctx.fill(); if (hl > 0.05) glow(ctx, sd * 22, 30, 60, '#ffb030', 0.4 * hl); }
    ctx.restore();
}
// ---------------------------------------------------------------- THE BRAIN (stylised, glowing)
// k: damage 0..1 (the thalamus darkens, holes open, the pathways go out); pr: prion swarm amount; hl: the gate's glow
function ffBrain(ctx, t, cam, o = {}) {
    const k = o.k ?? 0, hl = o.hl ?? 1;
    layer(ctx, cam, 0.6, () => { ctx.fillStyle = '#04060e'; ctx.fillRect(-1500, -1500, 4200, 5000); stars(ctx, t * 0.2, 0.5, 9, 200, [-200, -200, 1500, 2300], '#8aa0ff'); });
    layer(ctx, cam, 1.0, () => {
        const cx = 540, cy = 860;
        // the head in profile: a faint glass silhouette
        ctx.save(); ctx.strokeStyle = 'rgba(140,170,255,0.25)'; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(220, 1600); ctx.quadraticCurveTo(170, 1250, 210, 1060); ctx.quadraticCurveTo(140, 640, 330, 420); ctx.quadraticCurveTo(540, 220, 780, 330); ctx.quadraticCurveTo(960, 430, 950, 700);
        ctx.quadraticCurveTo(990, 800, 1010, 880); ctx.lineTo(960, 900); ctx.quadraticCurveTo(980, 980, 950, 1030); ctx.quadraticCurveTo(940, 1120, 860, 1130); ctx.quadraticCurveTo(870, 1300, 760, 1320); ctx.lineTo(760, 1600); ctx.stroke(); ctx.restore();
        // the brain: cortex with gyri
        const br = () => { ctx.beginPath(); ctx.ellipse(cx - 20, cy - 80, 330, 250, -0.08, 0, TAU); };
        br(); ctx.fillStyle = rg(ctx, cx - 60, cy - 140, 20, 380, [[0, col(mix('#d88aa0', '#5a4a6a', k * 0.6), 0.95)], [1, col(mix('#7a3a5a', '#1a1424', k * 0.6), 0.95)]]); ctx.fill();
        ctx.save(); br(); ctx.clip(); const r = rngFrom(5); ctx.lineCap = 'round';
        for (let i = 0; i < 46; i++) { const px = cx - 340 + r() * 640, py = cy - 330 + r() * 500, a = r() * TAU, L_ = 60 + r() * 90; ctx.strokeStyle = 'rgba(60,20,40,0.5)'; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(px, py);
            ctx.bezierCurveTo(px + Math.cos(a) * L_ * 0.5 + 30, py + Math.sin(a) * L_ * 0.5 - 30, px + Math.cos(a + 1) * L_ * 0.6, py + Math.sin(a + 1) * L_ * 0.6, px + Math.cos(a) * L_, py + Math.sin(a) * L_); ctx.stroke();
            ctx.strokeStyle = 'rgba(255,200,220,0.18)'; ctx.lineWidth = 3; ctx.stroke(); }
        ctx.restore();
        ctx.fillStyle = col(mix('#c86a8a', '#3a2a3a', k * 0.6)); ctx.beginPath(); ctx.ellipse(cx + 150, cy + 190, 150, 90, 0.2, 0, TAU); ctx.fill();   // cerebellum
        ctx.strokeStyle = 'rgba(80,30,50,0.5)'; ctx.lineWidth = 4; for (let i = 0; i < 7; i++) { ctx.beginPath(); ctx.ellipse(cx + 150, cy + 190, 140 - i * 16, 80 - i * 10, 0.2, 3.4, 6.2); ctx.stroke(); }
        ctx.fillStyle = col(mix('#b86a7a', '#3a2a34', k * 0.5)); ctx.beginPath(); ctx.moveTo(cx - 10, cy + 60); ctx.quadraticCurveTo(cx + 30, cy + 260, cx + 10, cy + 520); ctx.lineTo(cx + 80, cy + 520); ctx.quadraticCurveTo(cx + 90, cy + 240, cx + 70, cy + 60); ctx.fill();   // brainstem
        // the pathways: the thalamus relays to the whole cortex (light pulses travel out on the kicks)
        const th = [cx + 10, cy - 10], lit = (1 - k) * hl;
        for (let i = 0; i < 18; i++) { const a = -Math.PI + i / 17 * Math.PI * 1.05 - 0.05, ex = cx - 20 + Math.cos(a) * 300, ey = cy - 80 + Math.sin(a) * 220, dead = hash(i * 3.1) < k;
            ctx.strokeStyle = dead ? 'rgba(80,70,90,0.25)' : `rgba(255,214,120,${0.25 + 0.35 * lit})`; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(th[0], th[1]); ctx.quadraticCurveTo((th[0] + ex) / 2 + Math.sin(i) * 40, (th[1] + ey) / 2 - 40, ex, ey); ctx.stroke();
            if (!dead) { const ph = ((t * 1.4 + hash(i)) % 1), u = easeIn(ph, 1.2); const px = lerp(lerp(th[0], (th[0] + ex) / 2 + Math.sin(i) * 40, u), lerp((th[0] + ex) / 2 + Math.sin(i) * 40, ex, u), u), py = lerp(lerp(th[1], (th[1] + ey) / 2 - 40, u), lerp((th[1] + ey) / 2 - 40, ey, u), u); glow(ctx, px, py, 26, '#ffe0a0', 0.8 * lit); } }
        // the thalamus: two golden eggs (the brain's gate for sleep); damage opens holes (spongiform) and drains the light
        for (const sd of [-1, 1]) { const tx = th[0] + sd * 26, ty = th[1];
            glow(ctx, tx, ty, 220, '#ffb040', 0.55 * lit + 0.1 * Math.sin(t * 4) * lit); ctx.fillStyle = col(mix('#ffd070', '#4a3a40', k)); ctx.beginPath(); ctx.ellipse(tx, ty, 34, 48, sd * 0.25, 0, TAU); ctx.fill();
            ctx.strokeStyle = col(mix('#fff0c0', '#2a2028', k), 0.8); ctx.lineWidth = 3; ctx.stroke();
            if (k > 0.05) { const rr = rngFrom(sd + 3); for (let h_ = 0; h_ < 14 * k; h_++) { ctx.fillStyle = '#0c0a10'; ellipse(ctx, tx + (rr() - 0.5) * 50, ty + (rr() - 0.5) * 70, 4 + rr() * 6 * k, 3 + rr() * 5 * k); ctx.fill(); } } }
        // the misfolded prions: red twisted chains, crawling inward and multiplying
        const pr = o.pr ?? 0; if (pr > 0.01) { const rr = rngFrom(77); for (let i = 0; i < 70 * pr; i++) { const a = rr() * TAU, d0 = 120 + rr() * 300, d = d0 * (1 - smooth(clamp(pr * 1.4 - rr() * 0.4)) * 0.8) + 30;
            const px = th[0] + Math.cos(a + t * 0.2) * d, py = th[1] + Math.sin(a + t * 0.2) * d * 0.75; ffPrion(ctx, px, py, 0.7 + rr() * 0.6, t * (1 + rr()) + i, 0.9); } }
    });
}
// a misfolded protein: a twisted, kinked chain (normal protein = a neat helix; this one folds wrong)
function ffPrion(ctx, x, y, s, ph, a = 1) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(ph * 0.7); ctx.scale(s, s); glow(ctx, 0, 0, 40, '#ff3a3a', 0.35 * a);
    ctx.strokeStyle = `rgba(255,80,70,${a})`; ctx.lineWidth = 5; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(-22, -8);
    for (let k = 0; k < 6; k++) { ctx.lineTo(-18 + k * 8, (k % 2 ? 10 : -10) + Math.sin(ph * 3 + k) * 3); } ctx.stroke();
    ctx.fillStyle = `rgba(255,180,160,${a})`; ellipse(ctx, -22, -8, 4, 4); ctx.fill(); ctx.restore();
}
