// ============================================================================
// THE BLACK DEATH · V2 environments: the medieval street (lively / devastated / night lane), the bakery-home
// interior (dawn / night), the bed. Each is drawn in world space under the caller's camera layers; lighting is
// applied afterwards by the shot with bd2Light (multiply light map) so every set shares one look.
// ============================================================================
'use strict';
const BD2_PLASTER = ['#d8c49c', '#cdb48a', '#e2d2b0', '#c9a988', '#d6bc9a', '#bfa67e'];
const BD2_STONE = ['#8a7c6a', '#7e7262', '#968670', '#6e6458'];

// one town house seen frontally: stone ground floor (shop or door), jettied timber-framed upper floors, a steep
// tiled roof (gable to the street or eaves to the street), chimney. y = ground line. Returns {top, chim}.
function bd2Gable(ctx, x, y, w, h, o = {}) {
    const r = rngFrom(o.seed || 1), dev = o.devast || 0, night = o.night || 0;
    const floors = o.floors ?? (r() < 0.55 ? 2 : 1), gh = h * (floors === 2 ? 0.34 : 0.45), jet = 14 + r() * 14;
    const plaster = o.plaster || BD2_PLASTER[Math.floor(r() * BD2_PLASTER.length)], stone = BD2_STONE[Math.floor(r() * 4)], beam = o.beam || ['#3a2414', '#2e1c10', '#4a2e18'][Math.floor(r() * 3)];
    const L = x - w / 2, R = x + w / 2, uL = L - jet, uR = R + jet, uT = y - h, gT = y - gh;
    ctx.save(); ctx.lineJoin = 'round';
    // ---- roof
    const gableFront = o.gable ?? (r() < 0.6), roofC = ['#7a3e2a', '#6a3424', '#5a3a2e', '#704030'][Math.floor(r() * 4)];
    let top, chim;
    if (gableFront) {
        const apex = uT - (uR - uL) * (0.62 + r() * 0.2);
        // plastered gable triangle with its own timber, then the barge boards (the roof seen edge-on)
        ctx.fillStyle = plaster; ctx.beginPath(); ctx.moveTo(uL, uT); ctx.lineTo(x, apex); ctx.lineTo(uR, uT); ctx.closePath(); ctx.fill();
        ctx.strokeStyle = beam; ctx.lineWidth = 9; ctx.beginPath(); ctx.moveTo(x, apex + 10); ctx.lineTo(x, uT); ctx.moveTo((uL + x) / 2, (uT + apex) / 2 + 6); ctx.lineTo((uL + x) / 2, uT); ctx.moveTo((uR + x) / 2, (uT + apex) / 2 + 6); ctx.lineTo((uR + x) / 2, uT); ctx.stroke();
        ctx.lineWidth = 7; ctx.beginPath(); ctx.moveTo(uL + 20, uT); ctx.lineTo(x, apex + 40); ctx.lineTo(uR - 20, uT); ctx.stroke();
        ctx.fillStyle = '#1e140e'; ellipse(ctx, x, (uT + apex) / 2 + 10, 12, 16); ctx.fill();   // a little loft hatch
        ctx.strokeStyle = roofC; ctx.lineWidth = 26; ctx.lineCap = 'butt'; ctx.beginPath(); ctx.moveTo(uL - 22, uT + 14); ctx.lineTo(x, apex - 12); ctx.lineTo(uR + 22, uT + 14); ctx.stroke();
        ctx.strokeStyle = shade(roofC, 0.45); ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(uL - 22, uT + 26); ctx.lineTo(x, apex); ctx.lineTo(uR + 22, uT + 26); ctx.stroke();
        top = apex - 20; chim = [x + (r() < 0.5 ? -1 : 1) * (uR - uL) * 0.22, (uT + apex) / 2 - 20];
    } else {
        const rh = 120 + r() * 90;
        ctx.fillStyle = lg(ctx, 0, uT - rh, 0, uT, [[0, tint(roofC, 0.1)], [1, shade(roofC, 0.35)]]); ctx.beginPath(); ctx.moveTo(uL - 26, uT + 10); ctx.lineTo(uL + 30, uT - rh); ctx.lineTo(uR - 30, uT - rh); ctx.lineTo(uR + 26, uT + 10); ctx.closePath(); ctx.fill();
        ctx.save(); ctx.clip(); ctx.strokeStyle = shade(roofC, 0.4); ctx.lineWidth = 2; for (let yy = uT + 8; yy > uT - rh; yy -= 16) { ctx.beginPath(); for (let xx = uL - 30; xx < uR + 30; xx += 22) { ctx.moveTo(xx, yy); ctx.quadraticCurveTo(xx + 11, yy + 7, xx + 22, yy); } ctx.stroke(); } ctx.restore();
        if (dev > 0.5 && r() < 0.5) { ctx.fillStyle = '#140c0a'; ctx.beginPath(); ctx.moveTo(x - 30, uT - rh * 0.7); ctx.lineTo(x + 40, uT - rh * 0.8); ctx.lineTo(x + 20, uT - rh * 0.3); ctx.lineTo(x - 40, uT - rh * 0.35); ctx.fill(); }   // missing tiles
        top = uT - rh; chim = [x + (r() - 0.5) * w * 0.5, uT - rh + 10];
    }
    // chimney
    ctx.fillStyle = shade(stone, 0.15); ctx.fillRect(chim[0] - 18, chim[1] - 70, 36, 80); ctx.fillStyle = shade(stone, 0.4); ctx.fillRect(chim[0] - 22, chim[1] - 78, 44, 12);
    chim = [chim[0], chim[1] - 80];
    // ---- upper floors (plaster + timber frame), slightly wider than the stone ground floor
    ctx.fillStyle = plaster; ctx.fillRect(uL, uT, uR - uL, gT - uT - 6);
    // weathering: damp streaks and dirt
    { const g = lg(ctx, 0, uT, 0, gT, [[0, 'rgba(60,40,20,0)'], [1, 'rgba(60,40,20,0.22)']]); ctx.fillStyle = g; ctx.fillRect(uL, uT, uR - uL, gT - uT); for (let k = 0; k < 5; k++) { const sx = uL + r() * (uR - uL), sw = 10 + r() * 30; ctx.fillStyle = `rgba(70,50,30,${0.06 + r() * 0.1})`; ctx.fillRect(sx, uT + r() * 40, sw, (gT - uT) * (0.4 + r() * 0.6)); } }
    const fh = (gT - uT - 6) / floors;
    ctx.strokeStyle = beam; ctx.lineWidth = 10;
    ctx.strokeRect(uL + 5, uT + 5, uR - uL - 10, gT - uT - 16);
    for (let f = 1; f < floors; f++) { ctx.beginPath(); ctx.moveTo(uL, uT + f * fh); ctx.lineTo(uR, uT + f * fh); ctx.stroke(); }
    const nWin = Math.max(1, Math.round((uR - uL) / 130)), cell = (uR - uL) / nWin;
    for (let f = 0; f < floors; f++) {
        const fy = uT + f * fh;
        for (let k = 0; k <= nWin; k++) { ctx.lineWidth = 9; ctx.beginPath(); ctx.moveTo(uL + k * cell, fy); ctx.lineTo(uL + k * cell, fy + fh - 6); ctx.stroke(); }
        for (let k = 0; k < nWin; k++) {
            const cx = uL + (k + 0.5) * cell, ww = Math.min(62, cell * 0.46), wh = Math.min(fh * 0.5, 90), wy = fy + fh * 0.22;
            // braces either side of the window (varied pattern)
            if (r() < 0.6) { ctx.lineWidth = 7; ctx.beginPath(); ctx.moveTo(uL + k * cell + 6, fy + fh - 10); ctx.lineTo(cx - ww / 2 - 6, wy + wh + 6); ctx.moveTo(uL + (k + 1) * cell - 6, fy + fh - 10); ctx.lineTo(cx + ww / 2 + 6, wy + wh + 6); ctx.stroke(); }
            const lit = night && r() < 0.45 * (1 - dev);
            ctx.fillStyle = lit ? '#ffb860' : '#1a120e'; ctx.fillRect(cx - ww / 2, wy, ww, wh);
            if (!lit) { ctx.fillStyle = 'rgba(120,110,100,0.25)'; ctx.fillRect(cx - ww / 2, wy, ww, wh * 0.3); }
            ctx.strokeStyle = beam; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(cx, wy); ctx.lineTo(cx, wy + wh); ctx.moveTo(cx - ww / 2, wy + wh * 0.5); ctx.lineTo(cx + ww / 2, wy + wh * 0.5); ctx.stroke();
            ctx.lineWidth = 6; ctx.strokeRect(cx - ww / 2, wy, ww, wh);
            const shut = dev > 0.4 ? 1 : (r() < 0.3 ? 1 : 0), shc = ['#4a5a3a', '#5a3a2a', '#3a4a5a', '#6a4a2a'][Math.floor(r() * 4)];
            if (shut) { ctx.fillStyle = shc; ctx.fillRect(cx - ww / 2, wy, ww, wh); ctx.strokeStyle = shade(shc, 0.4); ctx.lineWidth = 2; for (let q = 1; q < 4; q++) { ctx.beginPath(); ctx.moveTo(cx - ww / 2 + q * ww / 4, wy); ctx.lineTo(cx - ww / 2 + q * ww / 4, wy + wh); ctx.stroke(); }
                if (dev > 0.6) { ctx.strokeStyle = '#5a4630'; ctx.lineWidth = 8; ctx.beginPath(); ctx.moveTo(cx - ww / 2 - 6, wy + 6); ctx.lineTo(cx + ww / 2 + 6, wy + wh - 6); ctx.moveTo(cx + ww / 2 + 6, wy + 6); ctx.lineTo(cx - ww / 2 - 6, wy + wh - 6); ctx.stroke(); } }
            else { for (const sd of [-1, 1]) { ctx.fillStyle = shc; ctx.beginPath(); ctx.moveTo(cx + sd * ww / 2, wy); ctx.lineTo(cx + sd * (ww / 2 + ww * 0.42), wy - 4); ctx.lineTo(cx + sd * (ww / 2 + ww * 0.42), wy + wh + 4); ctx.lineTo(cx + sd * ww / 2, wy + wh); ctx.closePath(); ctx.fill(); ctx.strokeStyle = shade(shc, 0.5); ctx.lineWidth = 2; ctx.stroke(); } }
            if (!shut && !dev && r() < 0.35) { ctx.fillStyle = '#5a3a20'; ctx.fillRect(cx - ww / 2 - 6, wy + wh, ww + 12, 12); const fc = ['#c84a3a', '#e8c050', '#c8d0e8']; for (let q = 0; q < 6; q++) { ctx.fillStyle = q % 2 ? '#4a6a2a' : fc[q % 3]; ellipse(ctx, cx - ww / 2 + q * ww / 5, wy + wh - 2, 7, 6); ctx.fill(); } }   // a flower box
        }
    }
    // beam ends under the jetty
    ctx.fillStyle = shade(beam, 0.2); for (let xx = uL + 10; xx < uR; xx += 34) ctx.fillRect(xx, gT - 12, 16, 12);
    ctx.fillStyle = 'rgba(0,0,0,0.35)'; ctx.fillRect(L, gT, w, 26);   // the jetty's shadow on the stone
    // ---- stone ground floor
    ctx.save(); ctx.beginPath(); ctx.rect(L, gT, w, gh); ctx.clip(); ctx.fillStyle = stone; ctx.fillRect(L, gT, w, gh);
    ttFillTile(ctx, ttStoneTile(stone), L, gT, w, gh, 0.7, x * 0.3, 0);
    ctx.fillStyle = lg(ctx, 0, gT, 0, y, [[0, 'rgba(0,0,0,0.15)'], [0.7, 'rgba(0,0,0,0.05)'], [1, 'rgba(40,28,14,0.5)']]); ctx.fillRect(L, gT, w, gh); ctx.restore();
    const shop = o.shop ?? (r() < 0.6);
    if (shop) {   // a wide arched shop opening with a counter board; shutters drawn up as an awning, or nailed shut
        const ow = w * 0.62, ox = x - w * 0.1 + (r() - 0.5) * w * 0.1, oT = gT + gh * 0.18, oB = y - gh * 0.08;
        ctx.fillStyle = night && !dev ? '#3a2416' : '#140c08'; ctx.beginPath(); ctx.moveTo(ox - ow / 2, oB); ctx.lineTo(ox - ow / 2, oT + 30); ctx.quadraticCurveTo(ox, oT - 20, ox + ow / 2, oT + 30); ctx.lineTo(ox + ow / 2, oB); ctx.closePath(); ctx.fill();
        ctx.strokeStyle = shade(stone, 0.35); ctx.lineWidth = 10; ctx.stroke();
        if (dev > 0.4) { ctx.fillStyle = '#5a4630'; for (let q = 0; q < 6; q++) { ctx.save(); ctx.translate(ox, oT + 40 + q * (oB - oT - 40) / 6); ctx.rotate((r() - 0.5) * 0.12); ctx.fillRect(-ow / 2 - 8, 0, ow + 16, (oB - oT) / 8); ctx.strokeStyle = '#2a1c10'; ctx.lineWidth = 2; ctx.strokeRect(-ow / 2 - 8, 0, ow + 16, (oB - oT) / 8); ctx.restore(); }
            if (o.cross) { ctx.strokeStyle = 'rgba(150,30,24,0.85)'; ctx.lineWidth = 12; ctx.beginPath(); ctx.moveTo(ox, oT + 50); ctx.lineTo(ox, oT + 160); ctx.moveTo(ox - 45, oT + 95); ctx.lineTo(ox + 45, oT + 95); ctx.stroke(); } }
        else { // interior hints: shelves, goods
            ctx.fillStyle = 'rgba(90,60,30,0.6)'; for (let q = 0; q < 2; q++) ctx.fillRect(ox - ow / 2 + 10, oT + 60 + q * 60, ow - 20, 6);
            const gd = o.goods || ['pots', 'cloth', 'bread', 'veg'][Math.floor(r() * 4)];
            for (let q = 0; q < 6; q++) { const gx = ox - ow / 2 + 26 + q * (ow - 52) / 5, gy = oT + 56 + (q % 2) * 60; ctx.fillStyle = gd === 'bread' ? '#c08a4a' : gd === 'pots' ? '#9a5a3a' : gd === 'cloth' ? ['#7a2a2a', '#3a5a7a', '#c8a050'][q % 3] : ['#5a7a2a', '#c86a2a', '#8a2a4a'][q % 3]; ellipse(ctx, gx, gy - 12, 16, 13); ctx.fill(); }
            ctx.fillStyle = '#6a4626'; ctx.fillRect(ox - ow / 2 - 10, oB - gh * 0.3, ow + 20, 16); ctx.fillStyle = 'rgba(0,0,0,0.3)'; ctx.fillRect(ox - ow / 2 - 10, oB - gh * 0.3 + 16, ow + 20, 10);
            if (o.awning !== false) { const ac = o.awningC || [['#a83a2a', '#e8d8b0'], ['#2a4a6a', '#e0d0a8'], ['#4a6a3a', '#e8d8b8'], ['#c8902a', '#6a2a1a']][Math.floor(r() * 4)];
                const ay = oT - 6, ad = 70 + r() * 30, wav = o.t ? Math.sin(o.t * 2.3 + x * 0.01) * 4 : 0;
                for (let q = 0; q < 8; q++) { const a0 = ox - ow / 2 - 30 + q * (ow + 60) / 8, a1 = a0 + (ow + 60) / 8; ctx.fillStyle = ac[q % 2]; ctx.beginPath(); ctx.moveTo(a0, ay); ctx.lineTo(a1, ay); ctx.lineTo(a1 + 6, ay + ad + wav); ctx.quadraticCurveTo((a0 + a1) / 2 + 3, ay + ad + 16 + wav, a0 + 6, ay + ad + wav); ctx.closePath(); ctx.fill(); }
                ctx.fillStyle = 'rgba(0,0,0,0.25)'; ctx.fillRect(ox - ow / 2 - 30, ay + ad + 10, ow + 60, 26); } }
        // door beside the shop
        const dx = ox + ow / 2 + (R - ox - ow / 2) / 2, dw = Math.min(70, (R - ox - ow / 2) * 0.7);
        if (dw > 30) { ctx.fillStyle = '#3a2618'; ctx.fillRect(dx - dw / 2, y - gh * 0.72, dw, gh * 0.72); ctx.strokeStyle = '#1e140c'; ctx.lineWidth = 2; for (let q = 1; q < 4; q++) { ctx.beginPath(); ctx.moveTo(dx - dw / 2 + q * dw / 4, y - gh * 0.72); ctx.lineTo(dx - dw / 2 + q * dw / 4, y); ctx.stroke(); } }
    } else {
        const dx = x + (r() - 0.5) * w * 0.3, dw = Math.min(110, w * 0.32), dh = gh * 0.8;
        ctx.fillStyle = '#140c08'; ctx.beginPath(); ctx.moveTo(dx - dw / 2 - 12, y); ctx.lineTo(dx - dw / 2 - 12, y - dh + 30); ctx.quadraticCurveTo(dx, y - dh - 30, dx + dw / 2 + 12, y - dh + 30); ctx.lineTo(dx + dw / 2 + 12, y); ctx.fill();
        const open = (o.doorOpen ?? 0);
        ctx.fillStyle = ['#4a2e1a', '#3a2a1a', '#5a3a22'][Math.floor(r() * 3)]; ctx.beginPath(); ctx.moveTo(dx - dw / 2, y); ctx.lineTo(dx - dw / 2, y - dh + 30); ctx.quadraticCurveTo(dx, y - dh - 20, dx + dw / 2 * (1 - open * 1.6), y - dh + 30); ctx.lineTo(dx + dw / 2 * (1 - open * 1.6), y); ctx.fill();
        ctx.strokeStyle = '#1e140c'; ctx.lineWidth = 2.5; for (let q = 1; q < 4; q++) { ctx.beginPath(); ctx.moveTo(dx - dw / 2 + q * dw / 4 * (1 - open * 0.8), y - dh + 10); ctx.lineTo(dx - dw / 2 + q * dw / 4 * (1 - open * 0.8), y); ctx.stroke(); }
        ctx.strokeStyle = '#2a2420'; ctx.lineWidth = 5; for (const hy of [y - dh * 0.75, y - dh * 0.25]) { ctx.beginPath(); ctx.moveTo(dx - dw / 2, hy); ctx.lineTo(dx, hy); ctx.stroke(); }
        if (o.cross || (dev > 0.6 && r() < 0.4)) { ctx.strokeStyle = 'rgba(160,30,24,0.85)'; ctx.lineWidth = 10; ctx.beginPath(); ctx.moveTo(dx, y - dh * 0.8); ctx.lineTo(dx, y - dh * 0.35); ctx.moveTo(dx - 30, y - dh * 0.62); ctx.lineTo(dx + 30, y - dh * 0.62); ctx.stroke(); }
        // small window with bars
        const wx = dx + (dx < x ? 1 : -1) * w * 0.3; ctx.fillStyle = night && !dev && r() < 0.6 ? '#ffb060' : '#120a08'; ctx.fillRect(wx - 26, gT + gh * 0.3, 52, 44); ctx.strokeStyle = '#2a2420'; ctx.lineWidth = 4; for (let q = 1; q < 3; q++) { ctx.beginPath(); ctx.moveTo(wx - 26 + q * 17, gT + gh * 0.3); ctx.lineTo(wx - 26 + q * 17, gT + gh * 0.3 + 44); ctx.stroke(); }
    }
    // hanging sign on an iron bracket
    if (o.sign ?? (r() < 0.4)) { const sx = r() < 0.5 ? L : R, sd = sx === L ? -1 : 1, sy = gT - 30, sw = (o.t ? Math.sin(o.t * 1.7 + x) * 0.08 : 0);
        ctx.strokeStyle = '#1a1410'; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(sx, sy); ctx.lineTo(sx + sd * 90, sy); ctx.moveTo(sx, sy + 30); ctx.lineTo(sx + sd * 50, sy); ctx.stroke();
        ctx.save(); ctx.translate(sx + sd * 70, sy); ctx.rotate(sw); ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(-14, 0); ctx.lineTo(-14, 14); ctx.moveTo(14, 0); ctx.lineTo(14, 14); ctx.stroke();
        const sc = ['#6a4a2a', '#4a3a2a', '#7a5a32'][Math.floor(r() * 3)]; ctx.fillStyle = sc; ctx.fillRect(-30, 14, 60, 48); ctx.strokeStyle = '#1e140c'; ctx.strokeRect(-30, 14, 60, 48);
        const ic = Math.floor(r() * 4); ctx.fillStyle = '#d8b060'; if (ic === 0) { ellipse(ctx, 0, 38, 16, 12); ctx.fill(); } else if (ic === 1) { ctx.beginPath(); ctx.moveTo(-14, 52); ctx.lineTo(0, 22); ctx.lineTo(14, 52); ctx.fill(); } else if (ic === 2) { ctx.fillRect(-4, 22, 8, 32); ctx.fillRect(-14, 30, 28, 8); } else { ctx.beginPath(); ctx.arc(0, 38, 14, 0, TAU); ctx.lineWidth = 5; ctx.strokeStyle = '#d8b060'; ctx.stroke(); }
        ctx.restore(); }
    // outline (ink)
    ctx.strokeStyle = 'rgba(24,14,8,0.55)'; ctx.lineWidth = 3; ctx.strokeRect(L, gT, w, gh); ctx.strokeRect(uL, uT, uR - uL, gT - uT);
    ctx.restore();
    return { top, chim, L: uL, R: uR };
}

// ---------------------------------------------------------------- sky for the town (dawn / day / dusk / night)
function bd2TownSky(ctx, t, hz, tm) {
    const S = { dawn: [['#2a3050', 0], ['#7a6a80', 0.55], ['#e8a878', 0.85], ['#f8d8a8', 1]], day: [['#5a7aa0', 0], ['#a8bccc', 0.6], ['#e8dcc4', 1]], dusk: [['#1e2440', 0], ['#5a4660', 0.5], ['#c87a5a', 0.85], ['#e8a868', 1]],
        night: [['#04060e', 0], ['#0e1428', 0.6], ['#222c48', 1]], ash: [['#3a3a40', 0], ['#6a6464', 0.6], ['#a89888', 1]] }[tm] || [];
    ctx.fillStyle = lg(ctx, 0, hz - 1400, 0, hz, S.map(([c, s]) => [s, c])); ctx.fillRect(-1200, hz - 2600, W + 2400, 2700);
    const r = rngFrom(17); for (let k = 0; k < 12; k++) { const y = hz - 1300 + r() * 900, x = -600 + r() * (W + 1200) + t * 6, w = 240 + r() * 520, h = 18 + r() * 30;
        const c0 = tm === 'night' ? '#1a2238' : tm === 'ash' ? '#4a4648' : tm === 'day' ? '#e8ecf0' : '#6a4a5a', c1 = tm === 'night' ? '#4a5878' : tm === 'ash' ? '#8a8078' : tm === 'day' ? '#ffffff' : '#ffb880';
        ctx.fillStyle = lg(ctx, 0, y - h, 0, y + h, [[0, col(c0, 0)], [0.5, col(c0, 0.6)], [0.85, col(c1, 0.45)], [1, col(c1, 0)]]); ellipse(ctx, x, y, w, h); ctx.fill(); }
}

// ---------------------------------------------------------------- the street set
// o: time (dawn/day/dusk/night/ash), devast 0..1, camera cam; returns screen info for lights {lamps:[[x,y]...]}
function bd2Street(ctx, t, cam, o = {}) {
    const tm = o.time || 'dawn', dev = o.devast || 0, night = tm === 'night' ? 1 : 0, hz = o.hz ?? 1000, lamps = [], smokes = [];
    const hazeC = { dawn: '#d8a888', day: '#c8ccc8', dusk: '#9a6a6a', night: '#1c2440', ash: '#8a8278' }[tm];
    soft(ctx, 'bd2stSky' + tm, 2.5, c => {
        layer(c, cam, 0.08, () => bd2TownSky(c, t, hz, tm));
        layer(c, cam, 0.2, () => { ttChurch(c, o.churchX ?? 640, hz + 30, 0.95, { lit: night ? 0.6 : 0.2 }); const r = rngFrom(5); for (let k = 0; k < 10; k++) { const x = -300 + k * 190, hh = 160 + r() * 140; c.fillStyle = shade(hazeC, 0.35); c.beginPath(); c.moveTo(x - 90, hz + 40); c.lineTo(x - 90, hz - hh); c.lineTo(x, hz - hh - 80); c.lineTo(x + 90, hz - hh); c.lineTo(x + 90, hz + 40); c.fill(); } });
    });
    // far row (soft, hazy)
    soft(ctx, 'bd2stFar' + tm + dev, 2.2, c => layer(c, cam, 0.35, () => { const r = rngFrom(31); for (let k = 0; k < 8; k++) { const x = -420 + k * 250 + r() * 40, s = 0.5; c.save(); c.translate(x, hz + 60); c.scale(s, s); const g = bd2Gable(c, 0, 0, 380 + r() * 80, 640 + r() * 200, { seed: 100 + k, devast: dev, night, t }); c.restore(); if (k % 2 === 0) smokes.push([x + g.chim[0] * s, hz + 60 + g.chim[1] * s, 0.35]); }
        c.fillStyle = col(hazeC, 0.45); c.fillRect(-900, hz - 800, W + 1800, 900); }));
    // mid row
    soft(ctx, 'bd2stMid' + tm + dev, 1.1, c => layer(c, cam, 0.6, () => { const r = rngFrom(57); for (let k = 0; k < 6; k++) { const x = -360 + k * 330 + r() * 40, s = 0.72; c.save(); c.translate(x, hz + 150); c.scale(s, s); const g = bd2Gable(c, 0, 0, 400 + r() * 70, 680 + r() * 180, { seed: 200 + k, devast: dev, night, t }); c.restore(); if (night && k % 2) lamps.push(bd2Scr(cam, 0.6, x + 260 * s, hz + 150 - 300 * s)); if (k % 2 === 1) smokes.push([x + g.chim[0] * s, hz + 150 + g.chim[1] * s, 0.6]); }
        c.fillStyle = col(hazeC, 0.22); c.fillRect(-900, hz - 800, W + 1800, 1100); }));
    // the street floor: packed mud, cobbles near the houses, ruts, puddles holding the sky
    layer(ctx, cam, 0.85, () => {
        const y0 = hz + 140; ctx.fillStyle = lg(ctx, 0, y0, 0, 2000, [[0, tm === 'night' ? '#1e1a1c' : '#6a5440'], [1, tm === 'night' ? '#0c0a0a' : '#2a1e14']]); ctx.fillRect(-900, y0, W + 1800, 1400);
        const r = rngFrom(71);
        for (let k = 0; k < 220; k++) { const yy = y0 + Math.pow(r(), 1.6) * 900, sz = 4 + (yy - y0) * 0.03; ctx.fillStyle = `rgba(${r() < 0.5 ? '30,20,12' : '140,120,96'},${0.12 + r() * 0.12})`; ellipse(ctx, -600 + r() * (W + 1200), yy, sz * (1 + r()), sz * 0.45); ctx.fill(); }
        ctx.strokeStyle = 'rgba(20,12,6,0.35)'; ctx.lineWidth = 6; for (const rx of [-80, 80]) { ctx.beginPath(); ctx.moveTo(W / 2 + rx * 0.3, y0); ctx.quadraticCurveTo(W / 2 + rx * 2, y0 + 400, W / 2 + rx * 6, y0 + 1000); ctx.stroke(); }
        const sky = tm === 'night' ? '#3a4a70' : tm === 'ash' ? '#a89a8a' : tm === 'day' ? '#c8d4dc' : '#e8b088';
        // puddles: irregular, thin slivers of reflected sky with a dark wet rim (never a flat disc)
        for (const [px, py, pw, sd] of [[260, y0 + 170, 150, 1], [760, y0 + 270, 190, 2], [430, y0 + 540, 240, 3], [-40, y0 + 430, 200, 4]]) {
            const rr = rngFrom(sd * 13), pts = []; for (let k = 0; k < 14; k++) { const a = k / 14 * TAU, rad = 0.65 + rr() * 0.45; pts.push([px + Math.cos(a) * pw * rad, py + Math.sin(a) * pw * 0.085 * rad]); }
            smoothPath(ctx, pts, true, 0.7); ctx.fillStyle = 'rgba(20,12,6,0.35)'; ctx.fill();
            ctx.save(); smoothPath(ctx, pts, true, 0.7); ctx.clip(); ctx.fillStyle = lg(ctx, 0, py - pw * 0.08, 0, py + pw * 0.08, [[0, col(sky, 0.5)], [0.6, col(shade(sky, 0.3), 0.3)], [1, 'rgba(0,0,0,0)']]); ctx.fillRect(px - pw * 1.2, py - pw * 0.06, pw * 2.4, pw * 0.2); ctx.restore(); }
        ctx.strokeStyle = 'rgba(200,170,90,0.4)'; ctx.lineWidth = 2.4; for (let k = 0; k < 90; k++) { const sx = -400 + r() * (W + 800), sy = y0 + Math.pow(r(), 1.3) * 900, a = r() * TAU, L = 14 + r() * 20; ctx.beginPath(); ctx.moveTo(sx, sy); ctx.lineTo(sx + Math.cos(a) * L, sy + Math.sin(a) * L * 0.4); ctx.stroke(); }   // straw
        if (dev > 0.3) { for (let k = 0; k < 14; k++) { const dx = -200 + r() * (W + 400), dy = y0 + 80 + r() * 600, s = 0.6 + (dy - y0) / 600; ctx.fillStyle = ['#7a4a2a', '#5a4a3a', '#9a8a6a'][k % 3]; ctx.beginPath(); ctx.moveTo(dx, dy); ctx.lineTo(dx + 26 * s, dy - 10 * s); ctx.lineTo(dx + 40 * s, dy + 4 * s); ctx.lineTo(dx + 10 * s, dy + 10 * s); ctx.fill(); } }   // broken pots
    });
    for (const [sx, sy, d] of smokes) ttSmoke(ctx, t, sx, sy, dev > 0.3 ? '#4a4040' : '#a09088', (dev > 0.3 ? 0.4 : 0.18) * d, Math.round(sx), 7, 260 + dev * 300, 1.2);
    return { hz, lamps, hazeC };
}

// near row of houses for framing (drawn by the shot in front of its characters if wanted)
function bd2StreetNear(ctx, t, cam, o = {}) {
    const hz = o.hz ?? 1000, dev = o.devast || 0, night = o.time === 'night' ? 1 : 0;
    layer(ctx, cam, o.depth ?? 0.9, () => { for (const [x, sd, w] of (o.houses || [[-140, 301, 520], [1220, 302, 520]])) { ctx.save(); ctx.translate(x, hz + 330); ctx.scale(1.05, 1.05); bd2Gable(ctx, 0, 0, w, 900, { seed: sd, devast: dev, night, t, cross: o.cross && sd === o.cross, shop: o.shop, goods: o.goods }); ctx.restore(); } });
}

// ---------------------------------------------------------------- the bakery-home interior
// back wall plaster between posts, a domed bread oven (fire), shelves of loaves, hanging herbs, a window, the door,
// floor of stone flags. o: night, oven (fire 0..1), window ('right'), doorOpen, bed (draw a bed at the back right)
function bd2Interior(ctx, t, cam, o = {}) {
    const night = o.night || 0, fire = o.fire ?? (night ? 0.3 : 1), fy = o.floorY ?? 1340;
    const plaster = night ? '#8a7860' : '#cdb48e';
    layer(ctx, cam, 0.7, () => {
        // wall
        ctx.fillStyle = plaster; ctx.fillRect(-700, -400, W + 1400, fy + 400);
        ttFillTile(ctx, ttTex('bd2plaster', 512, 512, (c, w, h) => { const r = rngFrom(3); for (let k = 0; k < 900; k++) { c.fillStyle = `rgba(${r() < 0.6 ? '60,40,20' : '255,240,210'},${0.015 + r() * 0.025})`; ellipse(c, r() * w, r() * h, 4 + r() * 30, 3 + r() * 20, r() * 3); c.fill(); }
            c.strokeStyle = 'rgba(60,40,20,0.18)'; c.lineWidth = 1.5; for (let k = 0; k < 8; k++) { let x = r() * w, y = r() * h; c.beginPath(); c.moveTo(x, y); for (let q = 0; q < 6; q++) { x += (r() - 0.5) * 30; y += r() * 26; c.lineTo(x, y); } c.stroke(); } }), -700, -400, W + 1400, fy + 400, 1);
        ctx.fillStyle = lg(ctx, 0, fy - 300, 0, fy, [[0, 'rgba(50,32,16,0)'], [1, 'rgba(50,32,16,0.35)']]); ctx.fillRect(-700, fy - 300, W + 1400, 300);   // grime at the foot of the wall
        // posts and the ceiling beam
        const beam = '#3a2414'; ctx.fillStyle = lg(ctx, 0, -60, 0, 120, [[0, '#2a1a0e'], [1, beam]]); ctx.fillRect(-700, -60, W + 1400, 150);
        for (const px of [-160, 470, 1150]) { ctx.fillStyle = lg(ctx, px - 40, 0, px + 40, 0, [[0, '#2a1a0e'], [0.5, '#4a3018'], [1, '#22140a']]); ctx.fillRect(px - 38, -60, 76, fy + 60); }
        for (const bx of [-60, 330, 760]) { ctx.fillStyle = '#2a1a0e'; ctx.beginPath(); ctx.moveTo(bx, 90); ctx.lineTo(bx + 60, 90); ctx.lineTo(bx + 30, 200); ctx.fill(); }
        // the oven: a brick dome built into the wall, fire in its mouth, ash and wood
        if (o.oven !== false) { const ox = o.ovenX ?? 130, oy = fy - 120;
            ctx.fillStyle = '#7a4a32'; ctx.beginPath(); ctx.moveTo(ox - 260, oy + 40); ctx.lineTo(ox - 260, oy - 260); ctx.quadraticCurveTo(ox, oy - 520, ox + 260, oy - 260); ctx.lineTo(ox + 260, oy + 40); ctx.fill();
            ctx.save(); ctx.clip(); ttFillTile(ctx, ttBrickTile('#8a5238'), ox - 270, oy - 520, 540, 580, 0.8); ctx.fillStyle = lg(ctx, 0, oy - 500, 0, oy, [[0, 'rgba(20,10,6,0.6)'], [1, 'rgba(20,10,6,0.1)']]); ctx.fillRect(ox - 270, oy - 520, 540, 580); ctx.restore();
            ctx.fillStyle = '#5a5048'; ctx.fillRect(ox - 280, oy + 30, 560, 40);
            ctx.fillStyle = '#0c0604'; ctx.beginPath(); ctx.moveTo(ox - 110, oy + 30); ctx.lineTo(ox - 110, oy - 90); ctx.quadraticCurveTo(ox, oy - 200, ox + 110, oy - 90); ctx.lineTo(ox + 110, oy + 30); ctx.fill();
            if (fire > 0.02) { ctx.save(); ctx.beginPath(); ctx.moveTo(ox - 110, oy + 30); ctx.lineTo(ox - 110, oy - 90); ctx.quadraticCurveTo(ox, oy - 200, ox + 110, oy - 90); ctx.lineTo(ox + 110, oy + 30); ctx.clip();
                ttCoals(ctx, ox - 100, oy - 10, 200, 40, t, fire, 3); for (let k = 0; k < 4; k++) bdFlame(ctx, ox - 60 + k * 40, oy + 10, 0.55 * fire, t, k + 1);
                glow(ctx, ox, oy - 30, 160, '#ff8a30', 0.6 * fire); ctx.restore(); }
            for (let k = 0; k < 5; k++) { ctx.fillStyle = k % 2 ? '#6a4a2a' : '#5a3a20'; ctx.save(); ctx.translate(ox + 180, oy + 30 - k * 22); ctx.fillRect(-60, -10, 120, 20); ctx.fillStyle = '#c8a070'; ellipse(ctx, 60, 0, 6, 10); ctx.fill(); ctx.restore(); }   // stacked wood
            ctx.save(); ctx.translate(ox - 210, oy + 40); ctx.rotate(-0.12); ctx.fillStyle = '#7a5430'; ctx.fillRect(-8, -520, 16, 520); ctx.beginPath(); ctx.ellipse(0, -540, 46, 60, 0, 0, TAU); ctx.fill(); ctx.restore();   // the bread peel
        }
        // shelves with loaves and jars
        if (o.shelf !== false) { const sx = o.shelfX ?? 760; for (let k = 0; k < 3; k++) { const sy = 420 + k * 200; ctx.fillStyle = '#4a2e18'; ctx.fillRect(sx - 200, sy, 400, 18); ctx.fillStyle = 'rgba(0,0,0,0.3)'; ctx.fillRect(sx - 200, sy + 18, 400, 14);
            const r = rngFrom(40 + k); for (let q = 0; q < 6; q++) { const qx = sx - 170 + q * 66; if (k === 0) { ctx.fillStyle = ['#8a6a4a', '#6a5a4a', '#9a7a5a'][q % 3]; ctx.beginPath(); ctx.moveTo(qx - 18, sy); ctx.lineTo(qx - 22, sy - 50); ctx.quadraticCurveTo(qx, sy - 70, qx + 22, sy - 50); ctx.lineTo(qx + 18, sy); ctx.fill(); }
                else if (!o.empty || k === 2 && q < 2) { ctx.fillStyle = lg(ctx, 0, sy - 50, 0, sy, [[0, '#d8a060'], [1, '#8a5428']]); ellipse(ctx, qx, sy - 22, 30, 22); ctx.fill(); ctx.strokeStyle = 'rgba(80,40,10,0.6)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(qx - 14, sy - 32); ctx.lineTo(qx + 6, sy - 38); ctx.moveTo(qx - 6, sy - 24); ctx.lineTo(qx + 14, sy - 30); ctx.stroke(); } } } }
        // hanging herbs and garlic from the beam (swaying)
        for (let k = 0; k < 6; k++) { const hx = 240 + k * 120, sw = Math.sin(t * 1.2 + k) * 0.05; ctx.save(); ctx.translate(hx, 90); ctx.rotate(sw); ctx.strokeStyle = '#3a2a1a'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, 80); ctx.stroke();
            if (k % 2) { ctx.fillStyle = '#5a6a3a'; for (let q = 0; q < 9; q++) { ctx.beginPath(); ctx.ellipse((q - 4) * 5, 120 + Math.abs(q - 4) * 4, 6, 40, (q - 4) * 0.08, 0, TAU); ctx.fill(); } } else { ctx.fillStyle = '#e8dcc4'; for (let q = 0; q < 5; q++) { ellipse(ctx, (q - 2) * 14, 96 + (q % 2) * 18, 13, 15); ctx.fill(); } } ctx.restore(); }
        // the window (right): small, deep, with shutters; light comes through it
        if (o.window !== false) { const wx = o.winX ?? 980, wy = o.winY ?? 520, ww = 190, wh = 250;
            ctx.fillStyle = '#2a1a0e'; ctx.fillRect(wx - ww / 2 - 26, wy - 26, ww + 52, wh + 52);
            ctx.fillStyle = night ? lg(ctx, 0, wy, 0, wy + wh, [[0, '#0c1630'], [1, '#22305a']]) : lg(ctx, 0, wy, 0, wy + wh, [[0, '#f8e0b0'], [1, '#e8b880']]); ctx.fillRect(wx - ww / 2, wy, ww, wh);
            if (o.winView) o.winView(ctx, wx - ww / 2, wy, ww, wh);
            ctx.strokeStyle = '#2a1a0e'; ctx.lineWidth = 10; ctx.beginPath(); ctx.moveTo(wx, wy); ctx.lineTo(wx, wy + wh); ctx.moveTo(wx - ww / 2, wy + wh * 0.45); ctx.lineTo(wx + ww / 2, wy + wh * 0.45); ctx.stroke();
            ctx.fillStyle = '#4a3a24'; ctx.fillRect(wx - ww / 2 - 60, wy - 10, 40, wh + 20); ctx.fillRect(wx + ww / 2 + 20, wy - 10, 40, wh + 20);
            ctx.fillStyle = '#5a4a3a'; ctx.fillRect(wx - ww / 2 - 30, wy + wh + 20, ww + 60, 22); }
    });
    // the floor: stone flags in perspective
    layer(ctx, cam, 0.85, () => {
        ctx.fillStyle = lg(ctx, 0, fy, 0, 2100, [[0, night ? '#3a3028' : '#6a5a48'], [1, night ? '#120e0a' : '#2a2018']]); ctx.fillRect(-900, fy, W + 1800, 1200);
        ctx.strokeStyle = 'rgba(20,14,8,0.5)'; ctx.lineWidth = 3; const vx = W / 2;
        // irregular flags: rows that get deeper toward the lens, joints staggered and slightly crooked
        const r = rngFrom(9); ctx.lineWidth = 2.5;
        for (let k = 0; k < 9; k++) { const y0 = fy + Math.pow(k / 9, 1.6) * 900, y1 = fy + Math.pow((k + 1) / 9, 1.6) * 900; ctx.beginPath(); ctx.moveTo(-900, y0 + (r() - 0.5) * 4); ctx.lineTo(W + 900, y0 + (r() - 0.5) * 4); ctx.stroke();
            const n = 7 + Math.floor(r() * 3); for (let q = 0; q < n; q++) { const u = (q + r() * 0.6) / n, xa = vx + (u - 0.5) * (1400 + (y0 - fy) * 3.2), xb = vx + (u - 0.5) * (1400 + (y1 - fy) * 3.2); ctx.beginPath(); ctx.moveTo(xa, y0); ctx.lineTo(xb + (r() - 0.5) * 10, y1); ctx.stroke();
                ctx.fillStyle = `rgba(${r() < 0.5 ? '0,0,0' : '255,240,220'},${0.03 + r() * 0.05})`; ctx.fillRect(Math.min(xa, xb) + 6, y0 + 4, Math.abs(xb - xa) + 120, y1 - y0 - 8); } }
    });
}

// a wooden bed with a straw mattress and wool blanket; draws the frame+mattress (back), returns a function that
// draws the blanket+front rail over whatever lies in it. x,y = foot-end floor point at the front (centre), s scale
function bd2Bed(ctx, x, y, s, t, o = {}) {
    const w = 760 * s, hd = 240 * s, top = y - 230 * s, bc = '#4a2e18';
    // headboard (left) and posts
    ctx.fillStyle = lg(ctx, 0, top - 300 * s, 0, y, [[0, '#5a3820'], [1, '#2a1a0e']]); ctx.fillRect(x - w / 2 - 30 * s, top - 280 * s, 44 * s, 280 * s + 230 * s); ctx.fillRect(x - w / 2 - 30 * s, top - 200 * s, 200 * s, 30 * s);
    ctx.fillStyle = bc; ctx.fillRect(x - w / 2, top - 30 * s, w, 40 * s);
    // mattress (straw ticking) and bolster
    ctx.fillStyle = lg(ctx, 0, top - 80 * s, 0, top + 20 * s, [[0, '#d8c8a0'], [1, '#9a8a68']]); ctx.beginPath(); ctx.roundRect(x - w / 2, top - 90 * s, w, 90 * s, 20 * s); ctx.fill();
    ctx.fillStyle = lg(ctx, 0, top - 190 * s, 0, top - 60 * s, [[0, '#f0e8d8'], [1, '#b8ac98']]); ctx.beginPath(); ctx.ellipse(x - w / 2 + 120 * s, top - 120 * s, 120 * s, 70 * s, -0.15, 0, TAU); ctx.fill();
    return (cover = 1) => {   // blanket over the body: a wool throw with a stripe, folds; then the side rail and front posts
        const by = top - 70 * s - (o.bodyH ?? 70) * s, br = Math.sin(t * (o.breathHz ?? 1.4) * TAU) * 4 * s;
        ctx.fillStyle = lg(ctx, 0, by, 0, top + 40 * s, [[0, o.blanket || '#7a3a2a'], [1, shade(o.blanket || '#7a3a2a', 0.5)]]);
        ctx.beginPath(); ctx.moveTo(x - w / 2 + 170 * s, top + 30 * s); ctx.lineTo(x - w / 2 + 170 * s, by + 40 * s - br); ctx.quadraticCurveTo(x - w / 2 + 300 * s, by - br, x, by + 20 * s - br * 0.6); ctx.quadraticCurveTo(x + w / 2 - 160 * s, by + 10 * s, x + w / 2 - 60 * s, by + 50 * s); ctx.quadraticCurveTo(x + w / 2 + 10 * s, by + 80 * s, x + w / 2 + 10 * s, top + 30 * s); ctx.closePath(); ctx.fill();
        ctx.strokeStyle = 'rgba(20,10,6,0.45)'; ctx.lineWidth = 3 * s; for (let k = 0; k < 4; k++) { ctx.beginPath(); ctx.moveTo(x - w / 2 + 260 * s + k * 120 * s, by + 30 * s - br * 0.8); ctx.quadraticCurveTo(x - w / 2 + 280 * s + k * 120 * s, by + 100 * s, x - w / 2 + 250 * s + k * 120 * s, top + 20 * s); ctx.stroke(); }
        ctx.fillStyle = 'rgba(230,200,140,0.5)'; ctx.fillRect(x - w / 2 + 170 * s, top - 40 * s, w - 160 * s, 14 * s);
        ctx.fillStyle = lg(ctx, 0, top, 0, y, [[0, '#5a3820'], [1, '#22140a']]); ctx.fillRect(x - w / 2 - 20 * s, top + 10 * s, w + 50 * s, 50 * s); ctx.fillRect(x + w / 2, top - 120 * s, 40 * s, y - top + 120 * s); ctx.fillRect(x - w / 2 - 30 * s, top, 40 * s, y - top);
    };
}
