// ============================================================================
// THE MAD HATTERS · environments (Danbury, Connecticut, 1880s). Each set draws in world space (1080 x 1920 at
// cam z 1) through layer(ctx, cam, depth, fn) so the camera has parallax. Lighting (bd2Light), haze and depth of field
// are applied by the shots.
//   mhNightShop  the hatter's workshop at night (oil lamp, moon through the window, factory chimneys outside)
//   mhStreet     Main Street on a golden afternoon (brick blocks, the hat shop, the factory closing the view,
//                a carriage, townspeople)
//   mhDayShop    the same workshop by day, warm and full (shelves of finished hats, ribbons, sun shafts)
//   mhFactory    the hat factory floor (long benches of workers, line shafts and belts, steam vats, pelts, sun shafts)
// ============================================================================
'use strict';
const MH_BRICK = '#7a3a26', MH_BRICK2 = '#8a4a30', MH_WOOD = '#4a2e1a', MH_GREEN = '#24382a', MH_BURG = '#4e1a22';
function mhBrick(ctx, x, y, w, h, base = MH_BRICK, sc = 0.6) { ttFillTile(ctx, ttBrickTile(base), x, y, w, h, sc, x * 0.3, y * 0.1); }
function mhPanel(ctx, x, y, w, h, c = MH_WOOD, seed = 1) {   // wainscot: framed raised panels
    ctx.fillStyle = lg(ctx, 0, y, 0, y + h, [[0, tint(c, 0.08)], [1, shade(c, 0.35)]]); ctx.fillRect(x, y, w, h);
    const n = Math.max(1, Math.round(w / 220)), pw = w / n;
    for (let i = 0; i < n; i++) { const px = x + i * pw + 22, py = y + 26, ww = pw - 44, hh = h - 52;
        ctx.fillStyle = shade(c, 0.25); ctx.fillRect(px, py, ww, hh); ctx.strokeStyle = col(tint(c, 0.3), 0.35); ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(px, py + hh); ctx.lineTo(px, py); ctx.lineTo(px + ww, py); ctx.stroke();
        ctx.strokeStyle = 'rgba(0,0,0,0.45)'; ctx.beginPath(); ctx.moveTo(px + ww, py); ctx.lineTo(px + ww, py + hh); ctx.lineTo(px, py + hh); ctx.stroke(); }
    ctx.fillStyle = tint(c, 0.15); ctx.fillRect(x, y - 10, w, 14); ctx.fillStyle = 'rgba(0,0,0,0.35)'; ctx.fillRect(x, y + 4, w, 6);
}
function mhFloorboards(ctx, x, y, w, h, c = '#3a2414', vp = 540) {   // planks converging to a vanishing point above
    ctx.fillStyle = lg(ctx, 0, y, 0, y + h, [[0, shade(c, 0.3)], [1, tint(c, 0.06)]]); ctx.fillRect(x, y, w, h);
    ctx.strokeStyle = 'rgba(10,5,2,0.55)'; ctx.lineWidth = 2;
    for (let k = -14; k <= 14; k++) { ctx.beginPath(); ctx.moveTo(vp + k * 46, y); ctx.lineTo(vp + k * 46 * (1 + h / 260), y + h); ctx.stroke(); }
    for (let k = 1; k < 8; k++) { const yy = y + h * Math.pow(k / 8, 1.7); ctx.strokeStyle = 'rgba(10,5,2,0.18)'; ctx.beginPath(); ctx.moveTo(x, yy); ctx.lineTo(x + w, yy); ctx.stroke(); }
    ttGrime(ctx, x, y, w, h, 0.35, 4);
}
// a sash window: frame, muntins, old glass (subtle waves), what is behind (fn) drawn into the glass
function mhWindow(ctx, x, y, w, h, o = {}) {
    const fr = o.frame || '#2a1c12';
    ctx.save(); ctx.beginPath(); ctx.rect(x, y, w, h); ctx.clip(); if (o.behind) o.behind(ctx, x, y, w, h); else { ctx.fillStyle = o.glass || '#1a2030'; ctx.fillRect(x, y, w, h); }
    if (o.grime) ttGrime(ctx, x, y, w, h, o.grime, 9, 0.8);
    ctx.fillStyle = 'rgba(255,255,255,0.06)'; ctx.beginPath(); ctx.moveTo(x, y + h * 0.2); ctx.lineTo(x + w * 0.5, y); ctx.lineTo(x + w * 0.7, y); ctx.lineTo(x, y + h * 0.55); ctx.closePath(); ctx.fill();
    ctx.restore();
    ctx.fillStyle = fr; const cols = o.cols ?? 2, rows = o.rows ?? 3, mt = o.mt ?? 8;
    for (let i = 1; i < cols; i++) ctx.fillRect(x + w * i / cols - mt / 2, y, mt, h);
    for (let j = 1; j < rows; j++) ctx.fillRect(x, y + h * j / rows - mt / 2, w, mt);
    ctx.fillRect(x, y + h * 0.5 - 7, w, 14);
    ctx.strokeStyle = fr; ctx.lineWidth = o.fw ?? 22; ctx.strokeRect(x, y, w, h);
    if (o.sill !== false) { ctx.fillStyle = lg(ctx, 0, y + h, 0, y + h + 30, [[0, tint(fr, 0.3)], [1, shade(fr, 0.4)]]); ctx.fillRect(x - 24, y + h + 8, w + 48, 26); }
}
function mhNightSky(ctx, x, y, w, h, t, o = {}) {
    ctx.fillStyle = lg(ctx, 0, y, 0, y + h, [[0, '#0a1024'], [0.6, '#1a2a4a'], [1, '#34405a']]); ctx.fillRect(x, y, w, h);
    stars(ctx, t, 0.6, 11, 80, [x, y, w, h * 0.6]);
    const mx = o.moonX ?? x + w * 0.7, my = o.moonY ?? y + h * 0.25; glow(ctx, mx, my, 160, '#a9bcff', 0.45); ctx.fillStyle = '#eef2ff'; ellipse(ctx, mx, my, 34, 34); ctx.fill(); ctx.fillStyle = 'rgba(160,170,200,0.4)'; ellipse(ctx, mx + 8, my - 6, 9, 7); ctx.fill(); ellipse(ctx, mx - 10, my + 8, 6, 5); ctx.fill();
    ttClouds(ctx, t, x - 200, x + w, y + h * 0.1, y + h * 0.5, '#3a4a6a', 0.55, 23, 5);
}
// rooftops and chimneys of the factory district as a silhouette band (with smoke), bottom at y
function mhChimneys(ctx, x, y, w, t, o = {}) {
    const c = o.c || '#0e1220', r = rngFrom(o.seed || 7), sm = o.smoke || '#4a5060';
    ctx.fillStyle = c; ctx.beginPath(); ctx.moveTo(x, y); let px = x;
    while (px < x + w) { const bw = 120 + r() * 200, bh = 80 + r() * 160, saw = r() < 0.4; ctx.lineTo(px, y - bh); if (saw) { for (let k = 0; k < 4; k++) { ctx.lineTo(px + bw * (k + 0.75) / 4, y - bh - 40); ctx.lineTo(px + bw * (k + 1) / 4, y - bh); } } else ctx.lineTo(px + bw, y - bh); px += bw; ctx.lineTo(px, y - bh); }
    ctx.lineTo(x + w, y); ctx.closePath(); ctx.fill();
    const stacks = o.stacks || [[x + w * 0.18, 380], [x + w * 0.42, 470], [x + w * 0.66, 330], [x + w * 0.86, 420]];
    for (const [cx, hh] of stacks) { ctx.fillStyle = c; ctx.beginPath(); ctx.moveTo(cx - 24, y - 100); ctx.lineTo(cx - 17, y - hh); ctx.lineTo(cx + 17, y - hh); ctx.lineTo(cx + 24, y - 100); ctx.closePath(); ctx.fill(); ctx.fillRect(cx - 22, y - hh - 14, 44, 16);
        if (o.lit) { ctx.fillStyle = col(o.lit, 0.25); ctx.fillRect(cx - 17 + (o.litSide || 0) * 26, y - hh, 8, hh - 100); }
        ttSmoke(ctx, t, cx, y - hh - 20, sm, o.smokeA ?? 0.3, Math.round(cx), 8, 160, 1.3); }
    // lit windows in the mills
    if (o.windows) { for (let k = 0; k < 40; k++) { const wx = x + r() * w, wy = y - 20 - r() * 70; if (r() < 0.55) { ctx.fillStyle = col(o.windows, 0.5 + r() * 0.4); ctx.fillRect(wx, wy, 7, 11); } } }
}
// soft cumulus: clusters of blobs, the tops lit (lit colour), the bellies shaded (dark colour); drifting slowly
function mhClouds(ctx, t, x0, x1, y0, y1, lit, dark, seed = 1, n = 8) {
    const r = rngFrom(seed);
    for (let k = 0; k < n; k++) { const cx = lerp(x0, x1, r()) + t * (5 + r() * 5), cy = lerp(y0, y1, r()), w = 200 + r() * 320, nb = 9;
        for (let b = 0; b < nb; b++) { const bx = cx + (r() - 0.5) * w, by = cy - Math.sin((bx - cx) / w * Math.PI + Math.PI / 2) * w * 0.12 + (r() - 0.5) * w * 0.1, rr = w * (0.12 + r() * 0.12);
            ctx.fillStyle = rg(ctx, bx, by - rr * 0.3, 2, rr * 1.2, [[0, col(lit, 0.55)], [0.55, col(mix(lit, dark, 0.5) === undefined ? dark : ttHex(mix(lit, dark, 0.55)), 0.35)], [1, col(dark, 0)]]); ctx.beginPath(); ctx.arc(bx, by, rr * 1.2, 0, TAU); ctx.fill(); } }
}
// ---------------------------------------------------------------- A · the workshop at night
// o: { bench: y of the bench top (world), lamp: [x, y], win: [x, y, w, h] }
function mhNightShop(ctx, t, cam, o = {}) {
    const win = o.win || [560, 260, 420, 640];
    layer(ctx, cam, 0.55, () => {
        // back wall: brick above, panelled wainscot below
        mhBrick(ctx, -400, -300, 1900, 1500, '#4a2a22', 0.7); ttGrime(ctx, -400, -300, 1900, 1500, 0.6, 3);
        ctx.fillStyle = 'rgba(10,8,20,0.35)'; ctx.fillRect(-400, -300, 1900, 1500);
        mhPanel(ctx, -400, 1050, 1900, 500, '#2e1c12');
        // the window: night sky, the moon, the mill chimneys and their smoke; old grimy glass
        mhWindow(ctx, win[0], win[1], win[2], win[3], { grime: 0.35, behind: (c, x, y, w, h) => { mhNightSky(c, x, y, w, h, t, { moonX: x + w * 0.66, moonY: y + h * 0.2 }); mhChimneys(c, x - 100, y + h * 0.95, w + 200, t, { seed: 5, windows: '#ffb860', stacks: [[x + w * 0.2, 420], [x + w * 0.55, 520], [x + w * 0.85, 380]] }); } });
        // moonlight on the sill
        ctx.fillStyle = 'rgba(169,188,255,0.12)'; ctx.fillRect(win[0] - 24, win[1] + win[3] + 8, win[2] + 48, 26);
        // shelves of hat blocks and hats on the left
        for (const [sy, sd] of [[420, 3], [700, 8], [960, 12]]) mhHatShelf(ctx, -300, sy, 820, 0.85, sd, 0.6, { noBonnet: true });
        // a wall clock (pendulum) between shelves and window
        { const cx = 470, cy = 180, a = Math.sin(t * Math.PI / (BM.beat * 2)) * 0.18; ctx.fillStyle = '#2a1608'; ctx.beginPath(); ctx.roundRect(cx - 50, cy - 70, 100, 260, 14); ctx.fill(); ctx.fillStyle = '#e8dcc0'; ellipse(ctx, cx, cy - 10, 38, 38); ctx.fill(); ctx.strokeStyle = '#1a1008'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(cx, cy - 10); ctx.lineTo(cx + 18, cy - 24); ctx.moveTo(cx, cy - 10); ctx.lineTo(cx - 4, cy + 18); ctx.stroke();
          ctx.save(); ctx.translate(cx, cy + 40); ctx.rotate(a); ctx.strokeStyle = '#c8a050'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, 110); ctx.stroke(); ctx.fillStyle = '#d8b060'; ellipse(ctx, 0, 116, 14, 14); ctx.fill(); ctx.restore(); }
        // hats hanging on pegs along the top
        mhHatPegs(ctx, 620, -110, 4, 110, 0.6, 21, t, 0.4);
    });
    // the bench (mid layer): a heavy top with tools, felt scraps, a hat block with a half-made crown
    const by = o.bench ?? 1500;
    layer(ctx, cam, 0.8, () => {
        ctx.fillStyle = lg(ctx, 0, by - 40, 0, by + 300, [[0, '#5a3820'], [0.08, '#3a2212'], [1, '#160c06']]); ctx.fillRect(-500, by, 2100, 600);
        ctx.fillStyle = '#6a4426'; ctx.fillRect(-500, by - 14, 2100, 18);
        mhHatBlock(ctx, 120, by + 6, 0.9, { felt: '#3a2a22', lx: 0.6 });
        mhShears(ctx, 300, by + 40, 0.7, 0.15, 0.25);
        mhRibbons(ctx, -60, by - 330, 0.55, t, 5);
        // felt scraps and a spool
        ctx.fillStyle = '#5a4a3a'; ctx.beginPath(); ctx.ellipse(880, by + 50, 90, 16, 0.1, 0, TAU); ctx.fill(); ctx.fillStyle = '#3a2a22'; ctx.beginPath(); ctx.ellipse(780, by + 70, 60, 10, -0.2, 0, TAU); ctx.fill();
        if (o.lamp !== false) mhOilLamp(ctx, (o.lamp || [-90, by + 10])[0], (o.lamp || [-90, by + 10])[1], 1.05, t);
    });
}
// ---------------------------------------------------------------- B · Main Street, golden afternoon
// a 3-storey brick commercial block (frontal), base at y (sidewalk), x..x+w; o: sign, shop window contents, awning
function mhBlock(ctx, x, y, w, h, t, o = {}) {
    const base = o.brick || MH_BRICK, r = rngFrom(o.seed || 3), floors = o.floors || 3, fh = (h - 260) / floors;
    mhBrick(ctx, x, y - h, w, h, base, 0.55); ttGrime(ctx, x, y - h, w, h, 0.4, o.seed || 3, 1.2);
    // cornice
    ctx.fillStyle = lg(ctx, 0, y - h - 40, 0, y - h + 30, [[0, '#d8c8a8'], [0.5, '#6a5040'], [1, '#2a1a12']]); ctx.fillRect(x - 14, y - h - 34, w + 28, 46);
    for (let k = 0; k < w / 30; k++) { ctx.fillStyle = '#3a2618'; ctx.fillRect(x + k * 30 + 6, y - h + 12, 12, 16); }
    // upper floors: tall sash windows with stone lintels
    const nw = Math.max(2, Math.round(w / 170));
    for (let f = 0; f < floors - 1; f++) for (let i = 0; i < nw; i++) { const ww = w / nw * 0.5, wx = x + (i + 0.25) * w / nw, wy = y - h + 70 + f * fh, wh = fh * 0.62;
        ctx.fillStyle = '#d0bc98'; ctx.fillRect(wx - 10, wy - 22, ww + 20, 20);
        mhWindow(ctx, wx, wy, ww, wh, { frame: '#e8dcc4', fw: 8, mt: 5, rows: 2, cols: 2, sill: false, behind: (c, X, Y, W_, H_) => { c.fillStyle = lg(c, 0, Y, 0, Y + H_, [[0, o.sky ? '#c8a070' : '#2a2224'], [1, '#141016']]); c.fillRect(X, Y, W_, H_); if (r() < 0.5) { c.fillStyle = col(['#8a2a2a', '#d8ccb0', '#3a5a4a'][Math.floor(r() * 3)], 0.8); c.fillRect(X, Y, W_ * 0.3, H_); c.fillRect(X + W_ * 0.7, Y, W_ * 0.3, H_); } c.fillStyle = 'rgba(255,220,160,0.25)'; c.fillRect(X + W_ * 0.55, Y, W_ * 0.12, H_); } });
        ctx.fillStyle = '#d0bc98'; ctx.fillRect(wx - 6, wy + wh, ww + 12, 12); }
    // extra detail (own rng so the original layout is unchanged): louvred shutters beside some windows, brick string
    // courses between floors, rooftop chimneys with drifting smoke, a hanging bracket sign that swings in the breeze
    { const q = rngFrom((o.seed || 3) * 31 + 7);
      for (let f = 0; f < floors - 1; f++) { const sy_ = y - h + 70 + f * fh + fh * 0.62 + 30; ctx.fillStyle = 'rgba(30,14,8,0.35)'; ctx.fillRect(x, sy_ + 8, w, 6); ctx.fillStyle = 'rgba(255,220,180,0.12)'; ctx.fillRect(x, sy_, w, 8);
        for (let i = 0; i < nw; i++) { if (q() > 0.4) continue; const ww = w / nw * 0.5, wx = x + (i + 0.25) * w / nw, wy = y - h + 70 + f * fh, wh = fh * 0.62, sc = o.shutter || '#2e4a3a';
          for (const sx_ of [wx - ww * 0.42 - 6, wx + ww + 6]) { ctx.fillStyle = sc; ctx.fillRect(sx_, wy, ww * 0.42, wh); ctx.fillStyle = shade(sc, 0.45); for (let l = 0; l < wh / 14; l++) ctx.fillRect(sx_ + 4, wy + 6 + l * 14, ww * 0.42 - 8, 4); ctx.strokeStyle = '#140c08'; ctx.lineWidth = 2; ctx.strokeRect(sx_, wy, ww * 0.42, wh); } } }
      for (let k = 0; k < (o.stacks ?? 2); k++) { const cx_ = x + w * (0.18 + 0.64 * k / Math.max(1, (o.stacks ?? 2) - 1)) + (q() - 0.5) * 30, ch = 70 + q() * 50, cw = 44 + q() * 20;
        ctx.fillStyle = lg(ctx, cx_ - cw / 2, 0, cx_ + cw / 2, 0, [[0, tint(base, 0.12)], [0.6, base], [1, shade(base, 0.35)]]); ctx.fillRect(cx_ - cw / 2, y - h - 34 - ch, cw, ch); ctx.fillStyle = 'rgba(30,14,8,0.35)'; for (let b = 0; b < ch / 14; b++) ctx.fillRect(cx_ - cw / 2, y - h - 34 - ch + b * 14, cw, 2); ctx.fillStyle = '#6a4a3a'; ctx.fillRect(cx_ - cw / 2 - 6, y - h - 34 - ch - 10, cw + 12, 12);
        for (let p = 0; p < 2; p++) { ctx.fillStyle = '#8a5a44'; ctx.fillRect(cx_ - cw / 2 + 6 + p * (cw / 2 - 4), y - h - 34 - ch - 30, 14, 22); }
        ttSmoke(ctx, t, cx_, y - h - 34 - ch - 30, o.smoke || '#a89488', 0.22, (o.seed || 3) * 7 + k, 7, 200, 1.1); }
      if (o.hang) { const hx = o.doorLeft ? x + w - 30 : x + 30, hy = y - 330, sw = Math.sin(t * 2.1 + (o.seed || 0)) * 0.07 + Math.sin(t * 3.7) * 0.02;
        ctx.strokeStyle = '#141014'; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(hx, hy); ctx.lineTo(hx + (o.doorLeft ? -150 : 150), hy); ctx.stroke(); ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(hx, hy + 40); ctx.quadraticCurveTo(hx + (o.doorLeft ? -40 : 40), hy, hx + (o.doorLeft ? -120 : 120), hy); ctx.stroke();
        ctx.save(); ctx.translate(hx + (o.doorLeft ? -90 : 90), hy + 4); ctx.rotate(sw); ctx.strokeStyle = '#141014'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(-40, 0); ctx.lineTo(-40, 18); ctx.moveTo(40, 0); ctx.lineTo(40, 18); ctx.stroke();
          ctx.fillStyle = o.hangBg || '#1e2a22'; ctx.beginPath(); ctx.roundRect(-62, 18, 124, 74, 8); ctx.fill(); ctx.strokeStyle = '#c8a24e'; ctx.lineWidth = 3; ctx.stroke(); o.hang(ctx); ctx.restore(); } }
    // the shop front: cast-iron pilasters, a sign board, a big display window, a door
    const sy = y - 250;
    ctx.fillStyle = o.front || MH_GREEN; ctx.fillRect(x, sy, w, 250);
    ctx.fillStyle = shade(o.front || MH_GREEN, 0.4); for (const px of [x, x + w - 26]) ctx.fillRect(px, sy, 26, 250);
    ctx.fillStyle = '#1a1210'; ctx.fillRect(x, sy - 56, w, 56); ctx.strokeStyle = '#c8a24e'; ctx.lineWidth = 3; ctx.strokeRect(x + 8, sy - 50, w - 16, 44);
    if (o.sign) { ctx.fillStyle = '#e8c870'; ctx.font = `700 ${Math.min(34, w / o.sign.length * 1.4)}px Cinzel`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(o.sign, x + w / 2, sy - 27); }
    const dw = 70, dx = o.doorLeft ? x + 40 : x + w - 40 - dw;
    const gx = o.doorLeft ? x + 130 : x + 36, gw = w - 36 - 130 + 4;
    mhWindow(ctx, gx, sy + 20, gw, 160, { frame: shade(o.front || MH_GREEN, 0.3), fw: 10, mt: 6, rows: 1, cols: 3, sill: false, behind: (c, X, Y, W_, H_) => { c.fillStyle = lg(c, 0, Y, 0, Y + H_, [[0, '#3a2a1e'], [1, '#1a120c']]); c.fillRect(X, Y, W_, H_); if (o.shop) o.shop(c, X, Y, W_, H_); c.fillStyle = 'rgba(255,230,180,0.18)'; c.beginPath(); c.moveTo(X + W_ * 0.1, Y); c.lineTo(X + W_ * 0.3, Y); c.lineTo(X + W_ * 0.1, Y + H_); c.lineTo(X - W_ * 0.1, Y + H_); c.closePath(); c.fill(); } });
    ctx.fillStyle = '#1e1410'; ctx.fillRect(dx, sy + 30, dw, 220); ctx.fillStyle = 'rgba(255,220,150,0.22)'; ctx.fillRect(dx + 10, sy + 40, dw - 20, 90); ctx.fillStyle = '#c8a050'; ellipse(ctx, dx + dw - 14, sy + 150, 5, 5); ctx.fill();
    // awning (striped canvas) casting a shadow
    if (o.awning) { const ac = o.awning; ctx.fillStyle = 'rgba(0,0,0,0.3)'; ctx.fillRect(x, sy, w, 70);
        for (let k = 0; k < w / 40; k++) { ctx.fillStyle = k % 2 ? ac : '#e8dcc4'; ctx.beginPath(); ctx.moveTo(x + k * 40, sy - 6); ctx.lineTo(x + k * 40 + 40, sy - 6); ctx.lineTo(x + k * 40 + 46, sy + 50); ctx.lineTo(x + k * 40 + 6, sy + 50); ctx.closePath(); ctx.fill(); }
        ctx.fillStyle = 'rgba(0,0,0,0.2)'; ctx.fillRect(x, sy + 30, w + 6, 20); }
}
// a gas street lamp (base at y)
function mhGasLamp(ctx, x, y, s, t, on = 0) {
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    ctx.fillStyle = '#16141a'; ctx.fillRect(-8, -560, 16, 560); ctx.fillRect(-20, -40, 40, 40); ctx.fillRect(-14, -580, 28, 20);
    ctx.beginPath(); ctx.moveTo(-34, -580); ctx.lineTo(34, -580); ctx.lineTo(22, -660); ctx.lineTo(-22, -660); ctx.closePath(); ctx.fillStyle = on ? '#ffe0a0' : 'rgba(220,230,240,0.35)'; ctx.fill(); ctx.strokeStyle = '#16141a'; ctx.lineWidth = 5; ctx.stroke();
    ctx.fillStyle = '#16141a'; ctx.beginPath(); ctx.moveTo(-40, -660); ctx.lineTo(40, -660); ctx.lineTo(0, -700); ctx.closePath(); ctx.fill();
    if (on) glow(ctx, 0, -620, 160, '#ffb860', 0.5 * on);
    ctx.restore();
}
// a horse (side view, facing +x) walking: legs on a 4-beat cycle (ph 0..1), the head nods, tail swishes
function mhHorse(ctx, x, y, s, ph, t, o = {}) {
    const c = o.c || '#4a2a18', dk = shade(c, 0.45), lt = tint(c, 0.2);
    ctx.save(); ctx.translate(x, y); ctx.scale(s * (o.dir || 1), s);
    const bob = Math.sin(ph * TAU * 2) * 4, nod = Math.sin(ph * TAU * 2 + 0.6) * 0.06;
    const leg = (hx, hy, p, front, near) => {   // a leg from the body at (hx,hy), phase p: stance moves back, swing lifts forward
        const sw = p % 1, stance = sw < 0.62, u = stance ? sw / 0.62 : (sw - 0.62) / 0.38;
        const fx = stance ? lerp(46, -46, u) : lerp(-46, 46, smooth(u)), lift = stance ? 0 : Math.sin(u * Math.PI) * 40;
        const kx = hx + fx * 0.5 + (front ? 10 : -14), ky = hy + 120 - lift * 0.6, foot = [hx + fx, 0 - lift];
        ctx.strokeStyle = near ? c : dk; ctx.lineCap = 'round';
        ctx.lineWidth = 30; ctx.beginPath(); ctx.moveTo(hx, hy); ctx.lineTo(kx, ky); ctx.stroke();
        ctx.lineWidth = 16; ctx.beginPath(); ctx.moveTo(kx, ky); ctx.lineTo(foot[0] + (front ? -4 : 6), foot[1] - 30); ctx.lineTo(foot[0], foot[1] - 8); ctx.stroke();
        ctx.fillStyle = '#1a1210'; ctx.beginPath(); ctx.roundRect(foot[0] - 14, foot[1] - 16, 28, 16, 4); ctx.fill();
    };
    // far legs
    leg(-120, -250 + bob, ph + 0.5, false, false); leg(110, -250 + bob, ph, true, false);
    // tail
    ctx.strokeStyle = shade(c, 0.6); ctx.lineWidth = 18; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(-170, -300 + bob); ctx.quadraticCurveTo(-220 + Math.sin(t * 2.2) * 14, -220, -205 + Math.sin(t * 2.2 + 1) * 20, -140); ctx.stroke();
    // body
    ctx.fillStyle = lg(ctx, 0, -360, 0, -200, [[0, lt], [0.5, c], [1, dk]]);
    smoothPath(ctx, [[-180, -300 + bob], [-120, -350 + bob], [40, -345 + bob], [150, -360 + bob], [190, -300 + bob], [170, -230 + bob], [60, -215 + bob], [-100, -215 + bob], [-170, -235 + bob]], true, 0.8); ctx.fill();
    ctx.strokeStyle = '#1a0e08'; ctx.lineWidth = 3; ctx.stroke();
    // neck and head (nodding)
    ctx.save(); ctx.translate(160, -330 + bob); ctx.rotate(nod);
    ctx.fillStyle = lg(ctx, 0, -100, 60, 0, [[0, lt], [1, c]]); smoothPath(ctx, [[-30, 20], [-10, -60], [40, -150], [90, -170], [140, -120], [150, -90], [120, -80], [70, -60], [50, 20]], true, 0.6); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#1a0e08'; ellipse(ctx, 100, -140, 6, 5); ctx.fill(); ctx.beginPath(); ctx.moveTo(60, -170); ctx.lineTo(70, -200); ctx.lineTo(80, -168); ctx.fill();   // eye, ear
    ctx.strokeStyle = '#1a1008'; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(90, -150); ctx.lineTo(140, -100); ctx.moveTo(120, -96); ctx.lineTo(-60, -40); ctx.stroke();   // bridle and rein
    ctx.fillStyle = shade(c, 0.6); for (let k = 0; k < 6; k++) { ctx.beginPath(); ctx.ellipse(10 + k * 14, -60 - k * 18, 10, 26, 0.6, 0, TAU); ctx.fill(); }   // mane
    ctx.restore();
    // harness
    ctx.strokeStyle = '#1a1008'; ctx.lineWidth = 10; ctx.beginPath(); ctx.moveTo(120, -340 + bob); ctx.lineTo(110, -220 + bob); ctx.moveTo(110, -290 + bob); ctx.lineTo(-260, -290); ctx.stroke();
    // near legs
    leg(-110, -250 + bob, ph + 0.25, false, true); leg(120, -250 + bob, ph + 0.75, true, true);
    ctx.restore();
}
// a closed carriage (side view) with a driver; wheels turn with distance d
function mhCarriage(ctx, x, y, s, d, t, o = {}) {
    ctx.save(); ctx.translate(x, y); ctx.scale(s * (o.dir || 1), s);
    const wheel = (wx, r) => { ctx.save(); ctx.translate(wx, -r); ctx.strokeStyle = '#120c08'; ctx.lineWidth = 10; ellipse(ctx, 0, 0, r, r); ctx.stroke(); ctx.strokeStyle = '#7a1a1a'; ctx.lineWidth = 4; ellipse(ctx, 0, 0, r - 8, r - 8); ctx.stroke();
        ctx.rotate(d / r); ctx.strokeStyle = '#2a1a10'; ctx.lineWidth = 4; for (let k = 0; k < 12; k++) { const a = k / 12 * TAU; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(Math.cos(a) * (r - 8), Math.sin(a) * (r - 8)); ctx.stroke(); } ctx.fillStyle = '#c8a050'; ellipse(ctx, 0, 0, 10, 10); ctx.fill(); ctx.restore(); };
    wheel(-170, 110); wheel(130, 80);
    ctx.fillStyle = lg(ctx, 0, -460, 0, -150, [[0, '#3a2a30'], [0.4, '#1a1418'], [1, '#0a080a']]);
    ctx.beginPath(); ctx.moveTo(-280, -160); ctx.lineTo(-300, -420); ctx.quadraticCurveTo(-280, -460, -200, -460); ctx.lineTo(60, -460); ctx.quadraticCurveTo(110, -440, 100, -300); ctx.lineTo(140, -250); ctx.lineTo(120, -160); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = '#c8a050'; ctx.lineWidth = 3; ctx.stroke();
    ctx.fillStyle = 'rgba(255,220,160,0.35)'; ctx.fillRect(-220, -420, 110, 110); ctx.fillStyle = '#1a1214'; ctx.fillRect(-225, -425, 120, 6);
    ctx.fillStyle = '#7a1a1a'; ctx.fillRect(-280, -200, 400, 12);
    // driver on the box (a coat, a top hat)
    ctx.save(); ctx.translate(90, -470); ctx.fillStyle = '#1e1a1e'; ctx.beginPath(); ctx.moveTo(-40, 0); ctx.lineTo(-30, -120); ctx.lineTo(30, -120); ctx.lineTo(40, 0); ctx.closePath(); ctx.fill();
    ctx.fillStyle = MH_SKIN.hatter.base; ellipse(ctx, 0, -150, 26, 30); ctx.fill(); ctx.fillStyle = '#101014'; ctx.fillRect(-24, -230, 48, 70); ctx.fillRect(-36, -166, 72, 8); ctx.strokeStyle = '#1e1a1e'; ctx.lineWidth = 12; ctx.beginPath(); ctx.moveTo(20, -90); ctx.lineTo(90, -60 + Math.sin(t * 3) * 4); ctx.stroke(); ctx.restore();
    // shafts to the horse
    ctx.strokeStyle = '#2a1a10'; ctx.lineWidth = 9; ctx.beginPath(); ctx.moveTo(100, -230); ctx.lineTo(420, -270); ctx.stroke();
    ctx.restore();
}
// the street. o: { t0 (scene start for walkers), people: true, carriage: x0 }
function mhStreet(ctx, t, cam, o = {}) {
    const GROUND = 1500;
    // sky: golden late afternoon, clouds lit from below, smoke
    layer(ctx, cam, 0.1, () => {
        ctx.fillStyle = lg(ctx, 0, -500, 0, 1300, [[0, '#3a5a80'], [0.4, '#b8907a'], [0.75, '#e8b880'], [1, '#e0a060']]); ctx.fillRect(-600, -600, 2300, 2000);
        glow(ctx, -60, 700, 700, '#ffd8a0', 0.55); mhClouds(ctx, t, -500, 1600, -350, 300, '#ffe0b8', '#a86a5a', 41, 9);
    });
    // far distance (atmospheric perspective): low hills, a white church steeple, rooftops and chimneys melting into the haze
    layer(ctx, cam, 0.2, () => {
        ctx.fillStyle = '#b89a8c'; ctx.beginPath(); ctx.moveTo(-600, 520); for (let k = 0; k <= 24; k++) ctx.lineTo(-600 + k * 100, 380 + Math.sin(k * 0.7) * 40 + Math.sin(k * 1.9) * 18); ctx.lineTo(1700, 600); ctx.closePath(); ctx.fill();
        const r = rngFrom(61); ctx.fillStyle = '#a88478';
        for (let px = -600; px < 1700;) { const bw = 60 + r() * 90, bh = 40 + r() * 70; ctx.fillRect(px, 560 - bh, bw, bh + 60); if (r() < 0.5) { ctx.beginPath(); ctx.moveTo(px - 6, 560 - bh); ctx.lineTo(px + bw / 2, 560 - bh - 34); ctx.lineTo(px + bw + 6, 560 - bh); ctx.closePath(); ctx.fill(); } if (r() < 0.4) ctx.fillRect(px + bw * 0.7, 560 - bh - 40, 12, 40); px += bw + 4; }
        // the steeple (white clapboard, a dark spire)
        ctx.fillStyle = '#e8dccc'; ctx.fillRect(1010, 300, 56, 240); ctx.fillRect(1018, 250, 40, 52); ctx.fillStyle = '#8a7a74'; ctx.beginPath(); ctx.moveTo(1012, 252); ctx.lineTo(1038, 120); ctx.lineTo(1064, 252); ctx.closePath(); ctx.fill();
        ctx.fillStyle = '#9a8a80'; ctx.fillRect(1030, 270, 16, 22); ctx.fillRect(1026, 360, 24, 40);
        ttSmoke(ctx, t, -300, 500, '#c8b0a4', 0.18, 71, 6, 160, 1.0); ttSmoke(ctx, t, 1350, 490, '#c8b0a4', 0.18, 72, 6, 160, 1.0);
        bd2Haze(ctx, 200, 700, '#f0c8a0', 0.45);
    });
    // the factory district closing the view above the roofs: a long brick mill, its clock tower, tall chimneys smoking
    layer(ctx, cam, 0.35, () => {
        mhChimneys(ctx, -500, 560, 2100, t, { c: '#6a4a3e', smoke: '#8a7a72', smokeA: 0.32, seed: 9, lit: '#ffc890', litSide: -1, stacks: [[-120, 640], [250, 760], [820, 700], [1200, 620]] });
        mhBrick(ctx, -500, 330, 2100, 260, '#8a5440', 0.35); ctx.fillStyle = 'rgba(220,170,120,0.4)'; ctx.fillRect(-500, 330, 2100, 260);
        for (let k = 0; k < 30; k++) { ctx.fillStyle = 'rgba(50,36,34,0.7)'; ctx.fillRect(-470 + k * 72, 360, 30, 54); ctx.fillRect(-470 + k * 72, 450, 30, 54); ctx.fillStyle = 'rgba(255,220,160,0.3)'; ctx.fillRect(-470 + k * 72, 360, 30, 10); }
        ctx.fillStyle = '#7a4a38'; ctx.fillRect(500, 80, 130, 260); ctx.fillStyle = '#5a3a2e'; ctx.beginPath(); ctx.moveTo(482, 80); ctx.lineTo(565, -20); ctx.lineTo(648, 80); ctx.closePath(); ctx.fill();
        ctx.fillStyle = '#efe4cc'; ellipse(ctx, 565, 160, 40, 40); ctx.fill(); ctx.strokeStyle = '#2a1a12'; ctx.lineWidth = 3; ellipse(ctx, 565, 160, 40, 40); ctx.stroke(); ctx.beginPath(); ctx.moveTo(565, 160); ctx.lineTo(565, 132); ctx.moveTo(565, 160); ctx.lineTo(586, 168); ctx.stroke();
        // the mill given depth: a pitched slate roof, a receding side wing in perspective, arched windows with stone
        // heads and sills, pilasters every four bays with their shadows, a loading hoist and a water tower on the roof
        ctx.fillStyle = '#4a4048'; ctx.beginPath(); ctx.moveTo(-520, 336); ctx.lineTo(-470, 290); ctx.lineTo(1570, 290); ctx.lineTo(1620, 336); ctx.closePath(); ctx.fill();
        ctx.fillStyle = 'rgba(255,220,180,0.18)'; ctx.fillRect(-470, 290, 2040, 6);
        for (let k = 0; k < 14; k++) { const dx = -420 + k * 150; ctx.fillStyle = '#5a5058'; ctx.fillRect(dx, 270, 34, 24); ctx.fillStyle = '#3a3038'; ctx.beginPath(); ctx.moveTo(dx - 4, 272); ctx.lineTo(dx + 17, 256); ctx.lineTo(dx + 38, 272); ctx.closePath(); ctx.fill(); }
        for (let k = 0; k < 30; k++) { const wx = -470 + k * 72; ctx.fillStyle = '#d8b896'; ctx.beginPath(); ctx.arc(wx + 15, 362, 19, Math.PI, 0); ctx.fill(); ctx.fillStyle = 'rgba(50,36,34,0.85)'; ctx.beginPath(); ctx.arc(wx + 15, 364, 15, Math.PI, 0); ctx.fill();
            ctx.fillStyle = '#d8b896'; ctx.fillRect(wx - 3, 414, 36, 6); ctx.fillRect(wx - 3, 504, 36, 6); ctx.fillStyle = 'rgba(255,190,120,0.35)'; if ((k * 7) % 5 < 2) { ctx.fillRect(wx + 2, 366, 26, 46); ctx.fillRect(wx + 2, 452, 26, 50); }
            ctx.fillStyle = 'rgba(20,12,10,0.6)'; ctx.fillRect(wx + 14, 360, 2, 54); ctx.fillRect(wx + 14, 450, 2, 54);
            if (k % 4 === 0) { ctx.fillStyle = '#7a4636'; ctx.fillRect(wx - 22, 330, 16, 262); ctx.fillStyle = 'rgba(30,14,10,0.35)'; ctx.fillRect(wx - 6, 330, 10, 262); } }
        ctx.fillStyle = 'rgba(30,16,10,0.4)'; ctx.fillRect(-500, 330, 2100, 10); ctx.fillStyle = '#c8a888'; ctx.fillRect(-500, 326, 2100, 6);
        // the side wing receding to the right
        ctx.fillStyle = '#6a3a2e'; ctx.beginPath(); ctx.moveTo(1240, 330); ctx.lineTo(1560, 380); ctx.lineTo(1560, 590); ctx.lineTo(1240, 590); ctx.closePath(); ctx.fill();
        for (let k = 0; k < 5; k++) { const wx = 1260 + k * 60, yt = 350 + k * 9; ctx.fillStyle = 'rgba(40,24,20,0.8)'; ctx.fillRect(wx, yt + 20, 22, 40 - k * 2); ctx.fillRect(wx, yt + 100, 22, 40 - k * 2); }
        // the water tower on stilts
        ctx.strokeStyle = '#3a2a24'; ctx.lineWidth = 5; for (const lx of [-260, -200]) { ctx.beginPath(); ctx.moveTo(lx, 290); ctx.lineTo(lx + (lx < -230 ? -10 : 10), 200); ctx.stroke(); }
        ctx.fillStyle = '#6a4a3a'; ctx.fillRect(-275, 140, 90, 62); ctx.fillStyle = '#4a3430'; ctx.beginPath(); ctx.moveTo(-282, 142); ctx.lineTo(-230, 104); ctx.lineTo(-178, 142); ctx.closePath(); ctx.fill(); ctx.strokeStyle = '#2a1a14'; ctx.lineWidth = 3; for (const yy of [158, 184]) { ctx.beginPath(); ctx.moveTo(-275, yy); ctx.lineTo(-185, yy); ctx.stroke(); }
        // a loading hoist beam with a swinging bale
        { const sw = Math.sin(t * 1.6) * 0.08; ctx.fillStyle = '#2a1a14'; ctx.fillRect(160, 300, 80, 10); ctx.save(); ctx.translate(230, 310); ctx.rotate(sw); ctx.strokeStyle = '#2a1a14'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, 120); ctx.stroke(); ctx.fillStyle = '#a88a60'; ctx.fillRect(-20, 120, 40, 34); ctx.restore(); }
        bd2Haze(ctx, 250, 650, '#f0c898', 0.24);
    });
    // the row of brick blocks (mid): the hat shop in the middle
    layer(ctx, cam, 0.7, () => {
        mhBlock(ctx, -460, GROUND - 40, 400, 860, t, { seed: 4, brick: '#7a4030', sign: 'DRY GOODS', front: '#3a2a22', awning: '#8a2a2a' });
        mhBlock(ctx, 300, GROUND - 40, 470, 980, t, { seed: 6, brick: '#8a4a32', sign: 'HATTER · HATS MADE', front: MH_GREEN, awning: '#2a4a3a', hang: c => { c.save(); c.translate(0, 74); mhHatSide(c, 'top', 0.34, '#1a1414', -0.5); c.restore(); }, shop: (c, X, Y, W_, H_) => { for (let k = 0; k < 5; k++) { c.save(); c.translate(X + 50 + k * (W_ - 80) / 4, Y + H_ - 30 - (k % 2) * 40); c.fillStyle = '#5a3a20'; c.fillRect(-3, 0, 6, 40); mhHatSide(c, ['top', 'felt', 'bowler', 'felt', 'top'][k], 0.45, MH_HAT_COL[k * 2 % 9], -0.5); c.restore(); } } });
        mhBlock(ctx, -60, GROUND - 40, 360, 800, t, { seed: 8, brick: '#6e3a2a', sign: 'APOTHECARY', front: MH_BURG, doorLeft: true, shutter: '#2a3a5a', hang: c => { c.fillStyle = '#c8a050'; c.beginPath(); c.moveTo(-14, 36); c.lineTo(14, 36); c.lineTo(22, 78); c.lineTo(-22, 78); c.closePath(); c.fill(); c.fillStyle = '#3a6a4a'; ellipse(c, 0, 64, 14, 10); c.fill(); }, shop: (c, X, Y, W_, H_) => { for (let k = 0; k < 6; k++) { c.fillStyle = ['#3a6a4a', '#8a2a2a', '#c8a050', '#3a4a8a'][k % 4]; c.beginPath(); c.roundRect(X + 30 + k * 40, Y + H_ - 70, 26, 50, 6); c.fill(); } } });
        mhBlock(ctx, 770, GROUND - 40, 520, 920, t, { seed: 12, brick: '#844630', sign: 'SADDLERY', front: '#2a3040', awning: '#c8a24e', shutter: '#5a2a24', hang: c => { c.strokeStyle = '#e8c870'; c.lineWidth = 6; c.beginPath(); c.arc(0, 56, 20, Math.PI * 0.15, Math.PI * 0.85, true); c.stroke(); } });
        // gas lamps along the kerb (unlit by day), a hitching post and a barrel by the apothecary
        for (const lx of [-280, 250, 1010]) { mhGasLamp(ctx, lx, GROUND + 20, 0.9, t, 0); ctx.fillStyle = 'rgba(255,230,190,0.35)'; ctx.fillRect(lx - 5, GROUND + 20 - 540 * 0.9, 3, 500 * 0.9); }
        ctx.fillStyle = '#4a2e1c'; ctx.beginPath(); ctx.ellipse(130, GROUND - 46, 34, 12, 0, 0, TAU); ctx.fill(); ctx.fillStyle = lg(ctx, 96, 0, 164, 0, [[0, '#3a2414'], [0.5, '#7a5232'], [1, '#2a1a10']]); ctx.fillRect(96, GROUND - 130, 68, 86); ctx.fillStyle = '#1a1410'; ctx.fillRect(96, GROUND - 116, 68, 6); ctx.fillRect(96, GROUND - 66, 68, 6);
        // sidewalk
        ctx.fillStyle = lg(ctx, 0, GROUND - 40, 0, GROUND + 30, [[0, '#8a7a66'], [1, '#5a4c3e']]); ctx.fillRect(-600, GROUND - 40, 2300, 70);
        ctx.strokeStyle = 'rgba(40,30,20,0.4)'; ctx.lineWidth = 2; for (let k = 0; k < 40; k++) { ctx.beginPath(); ctx.moveTo(-600 + k * 60, GROUND - 40); ctx.lineTo(-600 + k * 60 - 10, GROUND + 30); ctx.stroke(); }
        ctx.fillStyle = '#4a3a2e'; ctx.fillRect(-600, GROUND + 26, 2300, 14);
        // telegraph poles and wires
        ctx.strokeStyle = '#2a1a12'; ctx.lineWidth = 3; for (const yy of [460, 480]) { ctx.beginPath(); ctx.moveTo(-600, yy + 30); ctx.quadraticCurveTo(200, yy + 70, 1700, yy + 20); ctx.stroke(); }
    });
    // the street: cobbles, light and long shadows
    layer(ctx, cam, 1.0, () => {
        ctx.fillStyle = lg(ctx, 0, GROUND + 40, 0, 2400, [[0, '#6a5444'], [1, '#2a2018']]); ctx.fillRect(-600, GROUND + 40, 2300, 1000);
        const r = rngFrom(17); for (let row = 0; row < 26; row++) { const yy = GROUND + 46 + Math.pow(row, 1.35) * 8, sz = 18 + row * 2.2; for (let k = 0; k < 2300 / sz; k++) { ctx.fillStyle = `rgba(${150 + r() * 40},${120 + r() * 30},${90 + r() * 30},${0.35 + r() * 0.2})`; ellipse(ctx, -600 + k * sz + (row % 2) * sz / 2, yy, sz * 0.42, sz * 0.22); ctx.fill(); } }
        ctx.fillStyle = 'rgba(255,200,130,0.12)'; ctx.fillRect(-600, GROUND + 40, 2300, 300);
    });
}
// ---------------------------------------------------------------- C · the workshop by day (warm, full)
function mhDayShop(ctx, t, cam, o = {}) {
    const FLOOR = o.floor ?? 1560;
    layer(ctx, cam, 0.6, () => {
        ctx.fillStyle = '#6a4a32'; ctx.fillRect(-500, -400, 2100, 2000);
        mhPanel(ctx, -500, -400, 2100, 1300, '#5a3a24'); ctx.fillStyle = 'rgba(90,40,30,0.25)'; ctx.fillRect(-500, -400, 2100, 1300);
        mhPanel(ctx, -500, 1000, 2100, 600, '#3a2414');
        // the big window (left): sunlit street outside, sun shafts in
        mhWindow(ctx, -330, 80, 520, 820, { frame: '#3a2414', cols: 3, rows: 4, grime: 0.12, behind: (c, x, y, w, h) => { c.fillStyle = lg(c, 0, y, 0, y + h, [[0, '#f8e0b0'], [1, '#e8b878']]); c.fillRect(x, y, w, h); c.globalAlpha = 0.5; mhBlock(c, x - 40, y + h + 60, 300, 700, t, { seed: 30, brick: '#b07050', front: '#6a8a6a', sign: 'BAKER' }); mhBlock(c, x + 260, y + h + 60, 300, 640, t, { seed: 31, brick: '#a86040', front: '#8a6a4a' }); c.globalAlpha = 1; glow(c, x + w * 0.3, y + h * 0.2, 400, '#fff2d0', 0.8); } });
        // shelves of finished hats (right), ribbons, bandboxes
        for (const [sy, sd] of [[260, 41], [560, 42], [860, 43]]) mhHatShelf(ctx, 300, sy, 900, 0.95, sd, -0.6);
        mhRibbons(ctx, 330, 1020, 0.7, t, 7);
        // a framed engraving and a calendar
        ctx.fillStyle = '#2a1608'; ctx.fillRect(320, -120, 220, 280); ctx.fillStyle = '#d8c8a0'; ctx.fillRect(338, -102, 184, 244); ctx.strokeStyle = 'rgba(60,40,20,0.6)'; ctx.lineWidth = 2; for (let k = 0; k < 8; k++) { ctx.beginPath(); ctx.moveTo(350, -80 + k * 28); ctx.lineTo(510, -80 + k * 28); ctx.stroke(); }
        ctx.fillStyle = '#2a1a10'; ctx.font = '700 22px Cinzel'; ctx.textAlign = 'center'; ctx.fillText('1882', 430, -70);
        mhHatPegs(ctx, 640, -120, 4, 120, 0.7, 51, t, -0.5);
    });
    // the floor
    layer(ctx, cam, 0.9, () => { mhFloorboards(ctx, -600, FLOOR, 2300, 900, '#5a3820', 540); });
    // sun shafts from the window and dust
    layer(ctx, cam, 0.75, () => {
        ctx.save(); ctx.globalCompositeOperation = 'screen';
        for (const [x0, w0, a] of [[-280, 120, 0.22], [-120, 90, 0.18], [40, 110, 0.16]]) { const g = lg(ctx, x0, 100, x0 + 700, FLOOR, [[0, `rgba(255,220,160,${a})`], [1, 'rgba(255,220,160,0)']]); ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(x0, 120); ctx.lineTo(x0 + w0, 120); ctx.lineTo(x0 + w0 + 820, FLOOR + 100); ctx.lineTo(x0 + 620, FLOOR + 100); ctx.closePath(); ctx.fill(); }
        ctx.restore();
        ttMotes(ctx, t, -200, 200, 1200, 1300, 80, '#ffe8c0', 0.55, 5);
    });
}
// ---------------------------------------------------------------- D · the hat factory floor
// o: { workers: true, rows: [[y, s, n]] }
function mhFactory(ctx, t, cam, o = {}) {
    layer(ctx, cam, 0.3, () => {
        // far wall: brick with tall arched windows (grimy, glowing), iron columns
        mhBrick(ctx, -600, -500, 2300, 1700, '#5a3428', 0.5); ttGrime(ctx, -600, -500, 2300, 1700, 0.7, 6, 1.5);
        for (let k = 0; k < 7; k++) { const wx = -480 + k * 300; ctx.save(); ctx.beginPath(); ctx.moveTo(wx, 860); ctx.lineTo(wx, 120); ctx.arc(wx + 90, 120, 90, Math.PI, 0); ctx.lineTo(wx + 180, 860); ctx.closePath(); ctx.clip();
            ctx.fillStyle = lg(ctx, 0, 0, 0, 860, [[0, '#fff0d0'], [1, '#e8c090']]); ctx.fillRect(wx, 0, 180, 860); ttGrime(ctx, wx, 0, 180, 860, 0.55, 8 + k, 0.7);
            ctx.fillStyle = '#2a1e18'; for (let i = 1; i < 3; i++) ctx.fillRect(wx + i * 60 - 3, 0, 6, 860); for (let j = 1; j < 9; j++) ctx.fillRect(wx, j * 100 + 30, 180, 6); ctx.restore(); }
        ctx.fillStyle = '#2a1e1a'; for (let k = 0; k < 8; k++) ctx.fillRect(-540 + k * 300, -500, 26, 1700);
    });
    // overhead line shafting: belts running down to the machines (they move), pulleys turning; pelts hanging on lines
    layer(ctx, cam, 0.5, () => {
        ctx.fillStyle = '#1a1416'; ctx.fillRect(-600, 60, 2300, 22); ctx.fillRect(-600, 30, 2300, 10);
        for (let k = 0; k < 9; k++) { const px = -420 + k * 240; ctx.save(); ctx.translate(px, 71); ctx.rotate(t * 6 + k); ctx.strokeStyle = '#3a3034'; ctx.lineWidth = 8; ellipse(ctx, 0, 0, 34, 34); ctx.stroke(); for (let s = 0; s < 4; s++) { ctx.rotate(Math.PI / 2); ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(30, 0); ctx.stroke(); } ctx.restore();
            ctx.strokeStyle = '#4a3020'; ctx.lineWidth = 10; ctx.setLineDash([26, 14]); ctx.lineDashOffset = -t * 300; ctx.beginPath(); ctx.moveTo(px - 32, 71); ctx.lineTo(px - 30, 760); ctx.moveTo(px + 32, 71); ctx.lineTo(px + 30, 760); ctx.stroke(); ctx.setLineDash([]); }
        ctx.strokeStyle = '#2a2420'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(-600, 230); ctx.quadraticCurveTo(540, 280, 1700, 230); ctx.stroke();
        for (let k = 0; k < 16; k++) { const px = -520 + k * 150, fc = ['#8a6a4a', '#6a5040', '#9a7a58', '#5a4434', '#7a5a40'][k % 5]; ctx.save(); ctx.translate(px, 246 + Math.sin(k) * 5); ctx.rotate(Math.sin(t * 0.9 + k) * 0.05);   // felt hat bodies (cones) drying on the line
            ctx.fillStyle = '#c8b090'; ctx.fillRect(-4, -6, 8, 14);
            ctx.fillStyle = lg(ctx, -50, 0, 50, 0, [[0, shade(fc, 0.5)], [0.4, tint(fc, 0.15)], [1, shade(fc, 0.55)]]); ctx.beginPath(); ctx.moveTo(-8, 6); ctx.quadraticCurveTo(-44, 80, -56, 170); ctx.quadraticCurveTo(0, 190, 56, 170); ctx.quadraticCurveTo(44, 80, 8, 6); ctx.closePath(); ctx.fill(); ctx.strokeStyle = 'rgba(20,10,4,0.5)'; ctx.lineWidth = 2; ctx.stroke(); ctx.restore(); }
        bd2Haze(ctx, 0, 1000, '#f0d0a0', 0.25);
    });
}
// ---------------------------------------------------------------- the workbench row with seated workers (waist-up behind it)
// draws a long bench at y (world, top surface), workers behind it at x positions; each works on a pelt/hat with its own
// rhythm (on the eighths, phase per seed). s: scale of the figures.
function mhWorkRow(ctx, t, y, s, xs, seed, Lt, o = {}) {
    const r = rngFrom(seed);
    for (let i = 0; i < xs.length; i++) { const P = mhTownsperson(seed * 10 + i, { worker: true, adult: true, sex: o.women && r() < 0.5 ? 'f' : (r() < 0.75 ? 'm' : 'f') });
        if (P.female) P.colors = Object.assign({}, P.colors, { dress: P.colors.dress || MH_DRESS_COL[i % 8], apron: '#d8ccb2' });
        const x = xs[i], ph = r(), act = (t * 2.2 / (BM.beat * 2) + ph) % 1, work = Math.sin(act * TAU);
        const pose = { dir: r() < 0.5 ? 1 : -1, turn: 0.4, lean: 0.14 + 0.04 * work, bend: 0.12, handN: [70 + 30 * work, 300 + 20 * Math.abs(work)], handF: [-20 + 20 * work, 310], ex: Object.assign({}, TT_EX.neutral || {}, { lookY: 0.5, lookX: 0.1 }), headTurn: 0.3, tilt: 0.05 };
        ttFigure(ctx, x, y + 420 * s, s, P, pose, Lt, t + i);
    }
    // the bench front (hides the legs): thick planks, stained; pelts, felt cones and tools on top
    ctx.fillStyle = lg(ctx, 0, y, 0, y + 260 * s, [[0, '#6a4426'], [0.15, '#3a2414'], [1, '#1a0e08']]); ctx.fillRect(-600, y, 2300, 260 * s + 400);
    ctx.fillStyle = '#7a5232'; ctx.fillRect(-600, y - 8 * s, 2300, 14 * s);
    for (let i = 0; i < xs.length; i++) { const x = xs[i]; if (i % 2 === 0) mhPelt(ctx, x + 60 * s, y - 6 * s, 0.32 * s / 0.6, t, { seed: seed + i, rot: 0.05, strokes: [[-200, 0, 200, 0, 0.6]] }); else mhHatBlock(ctx, x + 60 * s, y, 0.5 * s / 0.6, { felt: MH_HAT_COL[(i + seed) % 9] }); }
}
// ---------------------------------------------------------------- V2: a varied workbench row (no clones, no unison)
// Each worker gets their own person (age, sex, build, hair, facial hair, clothes), their own tempo (a beat, two beats,
// half a beat, or free) and phase, their own posture, and one of several tasks: brushing a pelt, snipping with shears,
// holding a felt cone up to inspect it, cranking a machine, stirring at a vat, resting (a hand to the brow).
// tasks: optional array of task names per index; o.women: share of women.
const MH_TASKS = ['brush', 'shears', 'inspect', 'brush', 'crank', 'rest', 'shears', 'stir', 'brush', 'inspect'];
function mhWorkRow2(ctx, t, y, s, xs, seed, Lt, o = {}) {
    const ppl = xs.map((x, i) => { const r = rngFrom(seed * 131 + i * 17), fem = r() < (o.women ?? 0.3);
        const P = mhTownsperson(seed * 10 + i, { worker: true, adult: true, sex: fem ? 'f' : 'm' });
        if (fem) { const dc = MH_DRESS_COL[Math.floor(r() * 8)]; Object.assign(P, { outfit: 'dress', hair: 'bun', bonnet: false, collar: dc, colors: Object.assign({}, P.colors, { dress: dc, apron: ['#d8ccb2', '#c8bca0', '#b8b0a0'][Math.floor(r() * 3)], shawl: shade(dc, 0.3), boots: '#1a120c', vest: null }) }); }
        else if (r() < 0.35) P.bowler = true;
        const task = (o.tasks && o.tasks[i]) || MH_TASKS[(i + seed) % MH_TASKS.length];
        const tempo = [BM.beat, BM.beat * 2, BM.beat * 0.5, BM.beat * 1.37, BM.beat * 2.6][Math.floor(r() * 5)];
        return { x, P, task, tempo, ph: r(), sc: s * (0.9 + r() * 0.18), dy: (r() - 0.5) * 14, dir: r() < 0.5 ? 1 : -1, lean: 0.06 + r() * 0.16, head: (r() - 0.5) * 0.6, slump: r() * 0.12, r };
    });
    for (const w of ppl) {
        const { x, P, task, tempo, ph, sc, dir } = w, u = t / tempo + ph, cyc = u % 1, wk = Math.sin(cyc * TAU);
        const pause = smooth(clamp((fbm(t * 0.35, w.ph * 50) + 0.15) * 4));   // now and then a worker stops for a moment
        let handN = [70 + 30 * wk, 300], handF = [-20, 310], lookY = 0.5, lookX = 0.1 * dir, tilt = 0.05 + w.slump, lean = w.lean, ex = {};
        if (task === 'brush') { const st = wk * pause; handN = [90 + 70 * st, 300 + 10 * Math.abs(st)]; handF = [-30, 316]; }
        else if (task === 'shears') { handN = [60 + 10 * wk, 270]; handF = [10 + 8 * Math.sin(u * TAU * 2), 290]; lookY = 0.45; }
        else if (task === 'inspect') { const up = smooth(span(cyc, 0.1, 0.35)) * (1 - smooth(span(cyc, 0.75, 0.95))); handN = [110 + 40 * up, 300 - 130 * up]; handF = [10, 310]; lookY = 0.5 - 0.3 * up; lookX = 0.3 * dir * up; lean = w.lean - 0.06 * up; }
        else if (task === 'crank') { const a = u * TAU; handN = [110 + Math.cos(a) * 40, 260 + Math.sin(a) * 40]; handF = [-10, 300]; lookY = 0.3; lookX = 0.3 * dir; }
        else if (task === 'stir') { const a = u * TAU; handN = [110 + Math.cos(a) * 40, 250 + Math.sin(a) * 16]; handF = [90 + Math.cos(a) * 40, 180 + Math.sin(a) * 16]; lookY = 0.5; lean += 0.06; }
        else if (task === 'rest') { const br = smooth(span(cyc, 0.2, 0.4)) * (1 - smooth(span(cyc, 0.65, 0.85))); handN = [70 - 40 * br, 300 - 330 * br]; handF = [-20, 310]; lookY = 0.3 - 0.4 * br; ex = { browIn: 0.5, press: 0.3 }; tilt += 0.08 * br; }
        const pose = { dir, turn: 0.4, lean, bend: 0.12, handN, handF, ex: Object.assign({}, TT_EX.work || TT_EX.neutral || {}, { lookY, lookX }, ex), headTurn: 0.3 + w.head, tilt, hy: Math.sin(t * 1.3 + w.ph * 9) * 3 };
        // held props in the figure's own space (so they stay in the hand): the felt cone, the shears, the paddle
        const benchL = -420 - w.dy / sc;
        if (task === 'inspect') pose.hold = (c, hN) => { c.save(); c.translate(hN[0] + 30, hN[1] + 40); c.rotate(Math.sin(t * 2 + ph) * 0.2); mhHatBlock(c, 0, 0, 0.62, { felt: MH_HAT_COL[Math.round(x) % 9] }); c.restore(); };
        else if (task === 'shears') pose.hold = (c, hN) => mhShears(c, hN[0] + 10, hN[1] + 6, 0.55, 0.5, 0.08 + 0.14 * Math.abs(Math.sin(u * TAU * 2)));
        else if (task === 'stir') pose.hold = (c, hN, hF) => { const a = u * TAU; c.strokeStyle = '#7a5232'; c.lineWidth = 16; c.lineCap = 'round'; c.beginPath(); c.moveTo(hF[0] - 20, hF[1] - 60); c.lineTo(150 + Math.cos(a) * 50, benchL - 20); c.stroke(); c.strokeStyle = 'rgba(255,220,170,0.25)'; c.lineWidth = 5; c.stroke(); };
        ttFigure(ctx, x, y + 420 * sc + w.dy, sc, P, pose, Lt, t + x);
    }
    // the bench front (hides the legs): thick planks, stained; pelts, felt cones, machines and tools on top
    ctx.fillStyle = lg(ctx, 0, y, 0, y + 260 * s, [[0, '#6a4426'], [0.15, '#3a2414'], [1, '#1a0e08']]); ctx.fillRect(-600, y, 2300, 260 * s + 400);
    ctx.fillStyle = '#7a5232'; ctx.fillRect(-600, y - 8 * s, 2300, 14 * s);
    ctx.strokeStyle = 'rgba(20,10,4,0.4)'; ctx.lineWidth = 2; for (let k = 0; k < 4; k++) { ctx.beginPath(); ctx.moveTo(-600, y + 30 * s + k * 50 * s); ctx.lineTo(1700, y + 30 * s + k * 50 * s); ctx.stroke(); }
    for (const w of ppl) { const { x, task, tempo, ph, dir } = w, u = t / tempo + ph, sc = w.sc, d = dir;
        if (task === 'brush') mhPelt(ctx, x + 60 * sc * d, y - 6 * s, 0.3 * sc / 0.6, t, { seed: seed + Math.round(x), rot: 0.05 * d, strokes: [[-200, 0, 200, 0, 0.3 + 0.5 * ((u * 0.25) % 1)]] });
        else if (task === 'shears') mhPelt(ctx, x + 70 * sc * d, y - 4 * s, 0.22 * sc / 0.6, t, { seed: seed + 3 + Math.round(x), fur: '#8a7462' });
        else if (task === 'inspect') { ctx.fillStyle = '#5a4434'; ctx.beginPath(); ctx.ellipse(x + 90 * sc * d, y - 4 * s, 60 * sc, 12 * sc, 0, 0, TAU); ctx.fill(); }
        else if (task === 'crank') { const cx = x + 150 * sc * d, cy = y - 120 * sc, a = u * TAU; ctx.fillStyle = '#2a2428'; ctx.fillRect(cx - 50 * sc, cy - 10 * sc, 100 * sc, 130 * sc); ctx.strokeStyle = '#4a4248'; ctx.lineWidth = 10 * sc; ellipse(ctx, cx, cy, 70 * sc, 70 * sc); ctx.stroke(); ctx.lineWidth = 6 * sc; for (let k = 0; k < 6; k++) { ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx + Math.cos(a + k * 1.047) * 66 * sc, cy + Math.sin(a + k * 1.047) * 66 * sc); ctx.stroke(); } ctx.fillStyle = '#7a6a5a'; ellipse(ctx, cx + Math.cos(a) * 66 * sc, cy + Math.sin(a) * 66 * sc, 9 * sc, 9 * sc); ctx.fill(); }
        else if (task === 'stir') mhBasin(ctx, x + 150 * sc * d, y - 2 * s, 0.32 * sc / 0.6, t, { vapour: 0.5, seed: Math.round(x) % 7 + 1 });
        else mhHatBlock(ctx, x + 60 * sc * d, y, 0.45 * sc / 0.6, { felt: MH_HAT_COL[(Math.round(x) + seed) % 9] }); }
}
// a hand-cart pusher / a carrier walking between the rows with a stack of pelts or a bale (o.load 'pelts' | 'bale' | 'cones')
function mhCarrier(ctx, t, x, y, s, seed, dir, cad, Lt, load = 'pelts') {
    const P = mhTownsperson(seed, { worker: true, adult: true, sex: seed % 3 === 0 ? 'f' : 'm' });
    if (P.female) { const dc = MH_DRESS_COL[seed % 8]; Object.assign(P, { outfit: 'dress', hair: 'bun', bonnet: false, collar: dc, colors: Object.assign({}, P.colors, { dress: dc, apron: '#d0c4aa', shawl: shade(dc, 0.3), boots: '#1a120c', vest: null }) }); }
    const pose = ttWalkPose(t + seed, { dir, cad, turn: 0.35, handN: [80, 120], handF: [40, 110] });
    pose.hold = (c, hN, hF) => { c.save(); c.translate((hN[0] + hF[0]) / 2 + 20, Math.min(hN[1], hF[1]) - 40);
        if (load === 'pelts') for (let k = 0; k < 5; k++) { c.fillStyle = ['#a08a72', '#8a7462', '#b09a80', '#7a6452', '#9a8670'][k]; c.beginPath(); c.ellipse(Math.sin(k * 2.3) * 8, -k * 18, 110, 16, 0.04 * k, 0, TAU); c.fill(); c.strokeStyle = 'rgba(30,20,10,0.5)'; c.lineWidth = 2; c.stroke(); }
        else if (load === 'cones') for (let k = 0; k < 4; k++) { c.fillStyle = MH_HAT_COL[(k + seed) % 9]; c.beginPath(); c.moveTo(-30, -k * 26); c.lineTo(0, -k * 26 - 120); c.lineTo(30, -k * 26); c.closePath(); c.fill(); c.strokeStyle = 'rgba(20,10,4,0.5)'; c.stroke(); }
        else { c.fillStyle = '#b8a070'; c.beginPath(); c.roundRect(-90, -110, 180, 120, 10); c.fill(); c.strokeStyle = '#5a4020'; c.lineWidth = 4; c.stroke(); c.beginPath(); c.moveTo(-90, -50); c.lineTo(90, -50); c.moveTo(-20, -110); c.lineTo(-20, 10); c.stroke(); }
        c.restore(); };
    ttFigure(ctx, x, y, s, P, pose, Lt, t + seed);
}
