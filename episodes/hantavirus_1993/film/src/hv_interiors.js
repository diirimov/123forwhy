// ============================================================================
// HANTAVIRUS 1993 · interiors: the fiancée's bedroom, the pickup cab at night, the ER corridor, the ICU bay
// (monitor + ventilator), the IHS office (lightbox, wall map), the CDC lab, the shed, the cabin.
// Each *World(ctx, t, c, o) draws its layers under the camera c (parallax depths); props are separate helpers.
// ============================================================================
'use strict';

// ---------------------------------------------------------------- shared props
function hvBedFrame(ctx, x, y, w, o = {}) {   // a bed seen from the side-front: frame, mattress, pillow, a Pendleton-style blanket
    ctx.save(); ctx.translate(x, y);
    ctx.fillStyle = 'rgba(0,0,0,0.35)'; ellipse(ctx, 0, 10, w * 0.6, 24); ctx.fill();
    hvInk(ctx, () => { ctx.beginPath(); ctx.rect(-w / 2 - 30, -420, 40, 420); }, '#5a3420', 3);                      // headboard post
    hvInk(ctx, () => { ctx.beginPath(); ctx.roundRect(-w / 2 - 20, -400, 60, 260, 10); }, '#6a4028', 3);             // headboard
    hvInk(ctx, () => { ctx.beginPath(); ctx.rect(-w / 2, -170, w, 70); }, '#5a3420', 3);                               // rail
    [-w / 2 + 10, w / 2 - 20].forEach(lx => hvInk(ctx, () => { ctx.beginPath(); ctx.rect(lx, -100, 22, 100); }, '#4a2a18', 2.5));
    hvInk(ctx, () => { ctx.beginPath(); ctx.roundRect(-w / 2 + 6, -230, w - 12, 70, 18); }, '#efeae0', 3);           // mattress + sheet
    if (o.pillow !== false) hvInk(ctx, () => { ctx.beginPath(); ctx.ellipse(-w / 2 + 120, -250, 110, 40, -0.08, 0, TAU); }, '#f6f2ea', 3);
    ctx.restore();
}
// the blanket (drawn over a lying figure): geometric stripes and a diamond band
function hvBlanket(ctx, pts, o = {}) {
    ctx.save(); smoothPath(ctx, pts, true); ctx.fillStyle = o.base || '#8a2a24'; ctx.fill(); ctx.clip();
    const bb = pts.reduce((a, p) => [Math.min(a[0], p[0]), Math.min(a[1], p[1]), Math.max(a[2], p[0]), Math.max(a[3], p[1])], [1e9, 1e9, -1e9, -1e9]);
    for (let x = bb[0]; x < bb[2]; x += 120) { ctx.fillStyle = '#e8c870'; ctx.fillRect(x, bb[1], 12, bb[3] - bb[1]); ctx.fillStyle = '#1e3a5a'; ctx.fillRect(x + 20, bb[1], 30, bb[3] - bb[1]);
        for (let y = bb[1]; y < bb[3]; y += 50) { ctx.fillStyle = '#e8e0cc'; ctx.beginPath(); ctx.moveTo(x + 84, y); ctx.lineTo(x + 104, y + 25); ctx.lineTo(x + 84, y + 50); ctx.lineTo(x + 64, y + 25); ctx.closePath(); ctx.fill(); } }
    ctx.fillStyle = lg(ctx, 0, bb[1], 0, bb[3], [[0, 'rgba(255,220,180,0.18)'], [1, 'rgba(0,0,0,0.35)']]); ctx.fillRect(bb[0], bb[1], bb[2] - bb[0], bb[3] - bb[1]);
    ctx.restore(); smoothPath(ctx, pts, true); ctx.strokeStyle = HVINK; ctx.lineWidth = 3; ctx.stroke();
}
// a patient monitor (1990s CRT): green ECG trace locked to the kick, SpO2 number, a red alarm
function hvMonitor(ctx, x, y, s, t, o = {}) {
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    hvInk(ctx, () => { ctx.beginPath(); ctx.roundRect(-170, -130, 340, 260, 18); }, '#cfcac0', 4);
    hvInk(ctx, () => { ctx.beginPath(); ctx.roundRect(-150, -112, 300, 200, 10); }, '#061208', 3);
    ctx.save(); ctx.beginPath(); ctx.rect(-146, -108, 292, 192); ctx.clip();
    // ECG: a sweep that writes one QRS on every kick (or o.beats list), the trace fades behind the sweep
    const sweep = 1.6, u = (t % sweep) / sweep, kicks = o.beats || EVT('kick');
    ctx.lineWidth = 3; ctx.lineCap = 'round';
    for (let pass = 0; pass < 2; pass++) {
        ctx.strokeStyle = pass ? '#7aff9a' : 'rgba(80,255,120,0.25)'; ctx.lineWidth = pass ? 3 : 8; ctx.beginPath();
        for (let i = 0; i <= 120; i++) {
            const xu = i / 120; let age = u - xu; if (age < 0) age += 1; const ts = t - age * sweep;
            const te = lastEvTime(kicks, ts), d = ts - te;
            let v = 0; if (d >= 0 && d < 0.16) { const q = d / 0.16; v = q < 0.2 ? -q * 30 : q < 0.4 ? -6 + (q - 0.2) * 520 : q < 0.6 ? 98 - (q - 0.4) * 640 : -30 + (q - 0.6) * 75; }
            v += Math.sin(ts * 4) * 3;
            const yy = -10 - v * (o.amp ?? 0.6), xx = -146 + xu * 292;
            const a = 1 - age; if (age > 0.85) continue;
            i === 0 ? ctx.moveTo(xx, yy) : ctx.lineTo(xx, yy);
        }
        ctx.stroke();
    }
    ctx.fillStyle = '#061208'; ctx.fillRect(-146 + u * 292, -108, 14, 192);
    ctx.font = '800 40px Inter'; ctx.textAlign = 'right'; ctx.fillStyle = o.spo2 < 85 ? '#ff5a46' : '#7adfff'; ctx.fillText('SpO₂ ' + Math.round(o.spo2 ?? 97), 140, 70);
    ctx.font = '700 24px Inter'; ctx.textAlign = 'left'; ctx.fillStyle = '#7aff9a'; ctx.fillText('HR ' + Math.round(o.hr ?? 118), -136, 70);
    ctx.restore();
    if (o.alarm) { const on = Math.floor(t / (BEAT / 2)) % 2 === 0; ctx.fillStyle = on ? '#ff3a2a' : '#5a1a14'; ctx.beginPath(); ctx.arc(130, -150, 16, 0, TAU); ctx.fill(); if (on) glow(ctx, 130, -150, 90, '#ff3a2a', 0.7); }
    ctx.restore();
}
function lastEvTime(list, t) { let lo = 0, hi = list.length - 1, best = -9; while (lo <= hi) { const m = (lo + hi) >> 1, v = typeof list[m] === 'number' ? list[m] : list[m].t; if (v <= t) { best = v; lo = m + 1; } else hi = m - 1; } return best; }
// a ventilator: a box with a bellows column that pumps on the beat (o.rate in beats)
function hvVent(ctx, x, y, s, t, o = {}) {
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    hvInk(ctx, () => { ctx.beginPath(); ctx.roundRect(-110, -420, 220, 420, 14); }, '#d8d4ca', 4);
    hvInk(ctx, () => { ctx.beginPath(); ctx.roundRect(-80, -390, 160, 90, 8); }, '#14202a', 3);
    ctx.fillStyle = '#7adfff'; ctx.font = '700 22px Inter'; ctx.textAlign = 'center'; ctx.fillText('FiO₂ 100%', 0, -350); ctx.fillText('PEEP 12', 0, -318);
    const ph = (t / (BEAT * (o.rate || 2))) % 1, k = ph < 0.4 ? easeInOut(ph / 0.4, 2) : 1 - easeInOut((ph - 0.4) / 0.6, 2);
    hvInk(ctx, () => { ctx.beginPath(); ctx.rect(-60, -280, 120, 200); }, 'rgba(200,230,240,0.35)', 3);
    const bh = 60 + 120 * k; ctx.fillStyle = '#8ab8d0'; ctx.fillRect(-52, -88 - bh, 104, bh);
    ctx.strokeStyle = 'rgba(20,40,60,0.5)'; ctx.lineWidth = 2; for (let i = 0; i < 8; i++) { const yy = -88 - bh + i * bh / 8; ctx.beginPath(); ctx.moveTo(-52, yy); ctx.lineTo(52, yy); ctx.stroke(); }
    // corrugated tubing out to the patient
    ctx.strokeStyle = '#c8dce8'; ctx.lineWidth = 22; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(90, -200); ctx.bezierCurveTo(220, -180, 260, -60, o.tx ?? 360, o.ty ?? -120); ctx.stroke();
    ctx.strokeStyle = 'rgba(80,110,130,0.5)'; ctx.lineWidth = 22; ctx.setLineDash([4, 8]); ctx.stroke(); ctx.setLineDash([]);
    ctx.restore();
}
function hvIVPole(ctx, x, y, s, t) {
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    ctx.strokeStyle = '#a8acb0'; ctx.lineWidth = 8; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, -700); ctx.moveTo(-50, -680); ctx.lineTo(50, -680); ctx.stroke();
    hvInk(ctx, () => { ctx.beginPath(); ctx.roundRect(-44, -670, 60, 110, 14); }, 'rgba(220,240,250,0.7)', 2.5);
    ctx.fillStyle = 'rgba(160,210,240,0.5)'; ctx.fillRect(-40, -620, 52, 56);
    ctx.strokeStyle = 'rgba(220,240,250,0.8)'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(-14, -560); ctx.bezierCurveTo(-10, -400, 80, -300, 140, -260); ctx.stroke();
    const dp = (t * 2) % 1; ctx.fillStyle = 'rgba(200,230,255,0.9)'; ellipse(ctx, -14, -555 + dp * 20, 3, 4); ctx.fill();
    ctx.restore();
}
// a fluorescent ceiling panel (perspective quad); flick = 0..1 flicker
function hvPanel(ctx, q, a = 1) { pathPts(ctx, q); ctx.fillStyle = col('#f4fbff', a); ctx.fill(); ctx.strokeStyle = 'rgba(120,130,140,0.8)'; ctx.lineWidth = 3; ctx.stroke(); }

// ---------------------------------------------------------------- the fiancée's bedroom (HUD house, May 1993; late afternoon then lamp light)
function hvBedroomWorld(ctx, t, c, o = {}) {
    const lamp = o.lamp ?? 1, day = o.day ?? 0.6;
    L(ctx, c, 0.8, () => {
        // wood-panel wall
        ctx.fillStyle = lg(ctx, 0, -300, 0, 1500, [[0, '#4a2c1e'], [1, '#6a4028']]); ctx.fillRect(-700, -700, W + 1400, 2400);
        ctx.strokeStyle = 'rgba(20,10,6,0.5)'; ctx.lineWidth = 3; for (let x = -700; x < W + 700; x += 90) { ctx.beginPath(); ctx.moveTo(x, -700); ctx.lineTo(x, 1700); ctx.stroke(); }
        ctx.strokeStyle = 'rgba(255,200,150,0.07)'; ctx.lineWidth = 8; for (let x = -680; x < W + 700; x += 90) { ctx.beginPath(); ctx.moveTo(x, -700); ctx.lineTo(x, 1700); ctx.stroke(); }
        // window with the mesa outside, curtains
        const wx = 640, wy = 250, ww = 380, wh = 420;
        ctx.save(); ctx.beginPath(); ctx.rect(wx, wy, ww, wh); ctx.clip();
        ctx.fillStyle = lg(ctx, 0, wy, 0, wy + wh, [[0, o.night ? '#0e1030' : '#e8986a'], [1, o.night ? '#2a2a50' : '#ffd8a0']]); ctx.fillRect(wx, wy, ww, wh);
        ctx.translate(wx - 300, wy - 600); ctx.scale(0.6, 0.6); hvMesas(ctx, 1640, 9, { pal: o.night ? { body: '#1a1a34', shadow: '#0a0a1a', lit: '#3a4a7a' } : { body: '#a8503a', shadow: '#5a2a30', lit: '#ffb080', haze: '#ffc090' }, h: 260 });
        ctx.fillStyle = o.night ? '#14142a' : '#c87a4a'; ctx.fillRect(0, 1630, 2400, 600);
        ctx.restore();
        hvInk(ctx, () => { ctx.beginPath(); ctx.rect(wx, wy, ww, wh); }, 'rgba(0,0,0,0)', 8, '#d8d0c0');
        ctx.strokeStyle = '#d8d0c0'; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(wx + ww / 2, wy); ctx.lineTo(wx + ww / 2, wy + wh); ctx.stroke();
        [-1, 1].forEach(sd => { const cx = sd < 0 ? wx - 30 : wx + ww + 30; const sw = Math.sin(t * 0.9 + sd) * 6;
            hvInk(ctx, () => { ctx.beginPath(); ctx.moveTo(cx - 70, wy - 40); ctx.lineTo(cx + 70, wy - 40); ctx.quadraticCurveTo(cx + 40 + sw, wy + 300, cx + 60 * sd * -0.2 + 50 + sw, wy + wh + 60); ctx.lineTo(cx - 60 + sw, wy + wh + 60); ctx.quadraticCurveTo(cx - 50, wy + 300, cx - 70, wy - 40); ctx.closePath(); }, '#d8b070', 3);
            ctx.strokeStyle = 'rgba(120,70,20,0.4)'; ctx.lineWidth = 3; for (let k = -2; k <= 2; k++) { ctx.beginPath(); ctx.moveTo(cx + k * 22, wy - 30); ctx.lineTo(cx + k * 26 + sw, wy + wh + 50); ctx.stroke(); } });
        // shaft of light from the window across the wall (day)
        if (!o.night) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = col('#ffb070', 0.12 * day); ctx.beginPath(); ctx.moveTo(wx, wy); ctx.lineTo(wx + ww, wy); ctx.lineTo(wx - 200, wy + 1300); ctx.lineTo(wx - 700, wy + 1300); ctx.closePath(); ctx.fill(); ctx.restore(); }
        // framed photos: graduation, the couple, a rodeo; a calendar MAY 1993
        [[120, 260, 150, 190, 'grad'], [300, 330, 130, 100, 'couple'], [170, 520, 110, 140, 'horse']].forEach(([fx, fy, fw, fh, k]) => {
            hvInk(ctx, () => { ctx.beginPath(); ctx.rect(fx, fy, fw, fh); }, '#c8a050', 3); ctx.fillStyle = k === 'grad' ? '#3a5a8a' : k === 'couple' ? '#c88a5a' : '#8aa0b0'; ctx.fillRect(fx + 12, fy + 12, fw - 24, fh - 24);
            ctx.fillStyle = 'rgba(40,20,10,0.8)'; if (k === 'couple') { ellipse(ctx, fx + fw * 0.38, fy + fh * 0.45, 12, 14); ctx.fill(); ellipse(ctx, fx + fw * 0.62, fy + fh * 0.45, 12, 14); ctx.fill(); } else if (k === 'grad') { ellipse(ctx, fx + fw / 2, fy + fh * 0.45, 18, 22); ctx.fill(); ctx.fillRect(fx + fw / 2 - 26, fy + fh * 0.25, 52, 8); } });
        hvInk(ctx, () => { ctx.beginPath(); ctx.rect(400, 520, 150, 190); }, '#f4f0e6', 2.5);
        ctx.fillStyle = '#b8282a'; ctx.fillRect(400, 520, 150, 40); ctx.fillStyle = '#fff'; ctx.font = '800 26px Inter'; ctx.textAlign = 'center'; ctx.fillText('MAY 1993', 475, 550);
        ctx.strokeStyle = 'rgba(60,60,60,0.5)'; ctx.lineWidth = 1.5; for (let r = 0; r < 5; r++) for (let q = 0; q < 7; q++) ctx.strokeRect(408 + q * 19.5, 570 + r * 26, 19.5, 26);
        ctx.strokeStyle = '#c8282a'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(447, 625); ctx.lineTo(463, 645); ctx.moveTo(463, 625); ctx.lineTo(447, 645); ctx.stroke();
        // floor
        ctx.fillStyle = lg(ctx, 0, 1150, 0, 1900, [[0, '#5a4a3a'], [1, '#2a2018']]); ctx.fillRect(-700, 1150, W + 1400, 1200);
    });
    L(ctx, c, 0.92, () => {
        // nightstand + lamp + medicine
        hvInk(ctx, () => { ctx.beginPath(); ctx.rect(760, 900, 240, 260); }, '#5a3420', 3);
        ctx.fillStyle = '#4a2a18'; ctx.fillRect(780, 960, 200, 6); ctx.fillStyle = '#c8a050'; ctx.beginPath(); ctx.arc(880, 1030, 7, 0, TAU); ctx.fill();
        hvInk(ctx, () => { ctx.beginPath(); ctx.moveTo(840, 900); ctx.lineTo(850, 800); ctx.lineTo(910, 800); ctx.lineTo(920, 900); ctx.closePath(); }, '#3a8a8a', 3);
        hvInk(ctx, () => { ctx.beginPath(); ctx.moveTo(810, 800); ctx.lineTo(950, 800); ctx.lineTo(920, 700); ctx.lineTo(840, 700); ctx.closePath(); }, '#f0dca8', 3);
        if (lamp > 0) { glow(ctx, 880, 780, 520, '#ffb060', 0.5 * lamp); glow(ctx, 880, 800, 140, '#fff0c0', 0.6 * lamp); }
        hvInk(ctx, () => { ctx.beginPath(); ctx.rect(940, 860, 30, 40); }, '#d87a2a', 2); ctx.fillStyle = '#fff'; ctx.fillRect(940, 858, 30, 8);
        hvInk(ctx, () => { ctx.beginPath(); ctx.ellipse(800, 893, 26, 9, 0, 0, TAU); }, '#e8e4dc', 2);           // a glass of water
    });
}

// ---------------------------------------------------------------- the pickup cab at night (seen from the passenger seat)
function hvCabWorld(ctx, t, c, o = {}) {
    const spd = o.speed ?? 1;
    L(ctx, c, 0.3, () => {   // the road through the windshield
        hvSky(ctx, t, { tod: 'night', hy: 820, sunR: 34, sunX: 820, sunY: 360, stars: 0.8, clouds: 2, seed: 3 });
        hvMesas(ctx, 820, 41, { pal: { body: '#14142a', shadow: '#08081a', lit: '#2a3458' }, h: 140 });
        hvDesert(ctx, 820, { night: true, n: 18, road: { paved: true, x: -40, slant: -0.05, spread: 1.7, phase: o.phase ?? t * 24 * spd } });
        // headlight pool on the road
        ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = rg(ctx, 500, 1250, 0, 600, [[0, 'rgba(255,240,190,0.32)'], [1, 'rgba(255,240,190,0)']]); ctx.beginPath(); ctx.moveTo(420, 850); ctx.lineTo(640, 850); ctx.lineTo(1300, 1700); ctx.lineTo(-300, 1700); ctx.closePath(); ctx.fill(); ctx.restore();
    });
    L(ctx, c, 0.95, () => {
        // dashboard, A-pillars, roof; the windshield frame
        ctx.fillStyle = '#0a0808'; ctx.beginPath(); ctx.rect(-600, -700, W + 1200, 900); ctx.rect(-600, 1350, W + 1200, 1200); ctx.fill();
        ctx.beginPath(); ctx.moveTo(-600, 200); ctx.lineTo(-40, 200); ctx.lineTo(-180, 1350); ctx.lineTo(-600, 1350); ctx.closePath(); ctx.fill();
        ctx.beginPath(); ctx.moveTo(W + 600, 200); ctx.lineTo(W + 40, 200); ctx.lineTo(W + 180, 1350); ctx.lineTo(W + 600, 1350); ctx.closePath(); ctx.fill();
        ctx.fillStyle = lg(ctx, 0, 1280, 0, 1500, [[0, '#2a2220'], [1, '#100c0c']]); ctx.beginPath(); ctx.moveTo(-600, 1330); ctx.quadraticCurveTo(540, 1250, W + 600, 1330); ctx.lineTo(W + 600, 2400); ctx.lineTo(-600, 2400); ctx.closePath(); ctx.fill();
        // dash gauges (green glow)
        [[300, 1390], [430, 1380]].forEach(([gx, gy], i) => { ctx.fillStyle = '#081208'; ctx.beginPath(); ctx.arc(gx, gy, 52, 0, TAU); ctx.fill(); ctx.strokeStyle = '#5aff8a'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(gx, gy, 46, Math.PI * 0.8, Math.PI * 2.2); ctx.stroke(); glow(ctx, gx, gy, 90, '#3aff7a', 0.25);
            const a = Math.PI * (0.9 + (i ? 0.3 : 0.75 + 0.05 * Math.sin(t * 3))); ctx.strokeStyle = '#ff6a3a'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(gx, gy); ctx.lineTo(gx + Math.cos(a) * 40, gy + Math.sin(a) * 40); ctx.stroke(); });
        // the funeral flowers on the dash (lilies + carnations, wrapped)
        if (o.flowers !== false) { ctx.save(); ctx.translate(760, 1330); ctx.rotate(-0.15);
            hvInk(ctx, () => { ctx.beginPath(); ctx.moveTo(-90, 0); ctx.lineTo(-20, -150); ctx.lineTo(90, -140); ctx.lineTo(60, 20); ctx.closePath(); }, '#e8e0f0', 2.5);
            for (let i = 0; i < 7; i++) { const fx = -40 + (i % 4) * 34, fy = -150 - Math.floor(i / 4) * 40 - (i % 2) * 14; ctx.fillStyle = i % 3 === 0 ? '#f4f0e8' : '#e86a8a'; for (let k = 0; k < 5; k++) { ellipse(ctx, fx + Math.cos(k * 1.256) * 14, fy + Math.sin(k * 1.256) * 14, 12, 8, k * 1.256); ctx.fill(); } ctx.fillStyle = '#e8c040'; ctx.beginPath(); ctx.arc(fx, fy, 5, 0, TAU); ctx.fill(); }
            ctx.restore(); }
        // rear-view mirror with a dream catcher
        ctx.fillStyle = '#141010'; ctx.fillRect(500, 200, 16, 60); hvInk(ctx, () => { ctx.beginPath(); ctx.roundRect(420, 250, 190, 60, 10); }, '#1e1a1a', 3);
        ctx.fillStyle = '#2a3048'; ctx.fillRect(430, 258, 170, 44);
        const sw = Math.sin(t * 2.1) * 0.25 + decayFrom('kick', t, 0.2) * 0.08; ctx.save(); ctx.translate(515, 310); ctx.rotate(sw); ctx.strokeStyle = '#c8a070'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, 60); ctx.stroke();
        ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(0, 90, 30, 0, TAU); ctx.stroke(); ctx.lineWidth = 1; for (let k = 0; k < 6; k++) { ctx.beginPath(); ctx.moveTo(0, 90); ctx.lineTo(Math.cos(k) * 28, 90 + Math.sin(k) * 28); ctx.stroke(); }
        ctx.fillStyle = '#e8e0d0'; [-14, 0, 14].forEach(fx => { ellipse(ctx, fx, 150, 5, 18); ctx.fill(); }); ctx.restore();
    });
}

// ---------------------------------------------------------------- ER corridor (one-point perspective, closed by doors), o.vp vanishing point
function hvCorridorWorld(ctx, t, c, o = {}) {
    const vx = 540, vy = o.vy ?? 900, scroll = o.scroll || 0;
    L(ctx, c, 0.9, () => {
        // walls / floor / ceiling as perspective trapezoids toward the end doors
        const ex0 = 380, ex1 = 700, ey0 = 640, ey1 = 1120;    // end wall rect
        ctx.fillStyle = '#c8d4d0'; pathPts(ctx, [[-600, -600], [ex0, ey0], [ex0, ey1], [-600, 2600]]); ctx.fill();
        ctx.fillStyle = '#b8c8c4'; pathPts(ctx, [[W + 600, -600], [ex1, ey0], [ex1, ey1], [W + 600, 2600]]); ctx.fill();
        ctx.fillStyle = lg(ctx, 0, ey1, 0, 2400, [[0, '#9aa8a0'], [1, '#5a6a64']]); pathPts(ctx, [[-600, 2600], [ex0, ey1], [ex1, ey1], [W + 600, 2600]]); ctx.fill();
        ctx.fillStyle = '#e8ecea'; pathPts(ctx, [[-600, -600], [ex0, ey0], [ex1, ey0], [W + 600, -600]]); ctx.fill();
        // floor tiles + reflections
        ctx.strokeStyle = 'rgba(40,60,60,0.25)'; ctx.lineWidth = 2;
        for (let k = -8; k <= 8; k++) { ctx.beginPath(); ctx.moveTo(lerp(ex0, ex1, 0.5 + k / 16), ey1); ctx.lineTo(540 + k * 220, 2600); ctx.stroke(); }
        for (let k = 0; k < 14; k++) { const u = ((k + scroll * 2) % 14) / 14, y = ey1 + Math.pow(u, 2.2) * 1500; ctx.beginPath(); ctx.moveTo(-600, y); ctx.lineTo(W + 600, y); ctx.stroke(); }
        // the hand rail, a stripe at waist height
        ctx.strokeStyle = '#4a7a8a'; ctx.lineWidth = 6; [[ex0, -600], [ex1, W + 600]].forEach(([ex, ox]) => { ctx.beginPath(); ctx.moveTo(ex, ey0 + (ey1 - ey0) * 0.55); ctx.lineTo(ox, 1500); ctx.stroke(); });
        // side doors (rush past with scroll)
        for (let k = 0; k < 6; k++) { const u = ((k / 6 + scroll * 0.4) % 1), z = Math.pow(u, 2);
            [-1, 1].forEach(sd => { const xA = sd < 0 ? lerp(ex0, -600, z) : lerp(ex1, W + 600, z), xB = sd < 0 ? lerp(ex0, -600, Math.min(1, z + 0.08)) : lerp(ex1, W + 600, Math.min(1, z + 0.08));
                const yT = (x) => lerp(ey0, -600, Math.abs(x - (sd < 0 ? ex0 : ex1)) / (980 + 0)), yB = x => lerp(ey1, 2600, Math.abs(x - (sd < 0 ? ex0 : ex1)) / 980);
                ctx.fillStyle = sd < 0 ? '#5a7a8a' : '#6a8a9a'; pathPts(ctx, [[xA, lerp(yT(xA), yB(xA), 0.25)], [xB, lerp(yT(xB), yB(xB), 0.25)], [xB, yB(xB) - (yB(xB) - yT(xB)) * 0.0], [xA, yB(xA)]]); ctx.fill(); ctx.strokeStyle = 'rgba(0,0,0,0.4)'; ctx.lineWidth = 2; ctx.stroke(); }); }
        // ceiling panels: lit strips rushing toward the camera (o.scroll)
        for (let k = 0; k < 10; k++) { const u = ((k / 10 + scroll) % 1), z0 = Math.pow(u, 2.3), z1 = Math.pow(Math.min(1, u + 0.045), 2.3);
            const q = [[lerp(lerp(ex0, ex1, 0.3), -100, z0), lerp(ey0, -600, z0)], [lerp(lerp(ex0, ex1, 0.7), W + 100, z0), lerp(ey0, -600, z0)], [lerp(lerp(ex0, ex1, 0.7), W + 100, z1), lerp(ey0, -600, z1)], [lerp(lerp(ex0, ex1, 0.3), -100, z1), lerp(ey0, -600, z1)]];
            hvPanel(ctx, q, 0.95); }
        // the end wall: double doors with round windows, the EMERGENCY sign above
        ctx.fillStyle = '#d8e0dc'; ctx.fillRect(ex0, ey0, ex1 - ex0, ey1 - ey0);
        const open = o.doors || 0;
        [-1, 1].forEach(sd => { const dw = (ex1 - ex0) / 2 - 20, dx = 540 + sd * (dw / 2 + 2) + sd * open * dw * 0.9, dsx = 1 - open * 0.7;
            ctx.save(); ctx.translate(dx, ey0 + 120); ctx.scale(dsx, 1); hvInk(ctx, () => { ctx.beginPath(); ctx.rect(-dw / 2, 0, dw, ey1 - ey0 - 120); }, '#8aa8b8', 3);
            ctx.fillStyle = '#e8f4f8'; ctx.beginPath(); ctx.arc(0, 90, 30, 0, TAU); ctx.fill(); ctx.strokeStyle = HVINK; ctx.lineWidth = 3; ctx.stroke(); ctx.fillStyle = '#c8d0d0'; ctx.fillRect(-dw / 2 + 10, 220, dw - 20, 16); ctx.restore(); });
        if (open > 0) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = col('#ffffff', 0.5 * open); ctx.fillRect(540 - open * 150, ey0 + 120, open * 300, ey1 - ey0 - 120); ctx.restore(); }
        hvInk(ctx, () => { ctx.beginPath(); ctx.rect(440, ey0 + 30, 200, 60); }, '#b8282a', 2.5); ctx.fillStyle = '#fff'; ctx.font = '900 30px Inter'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('EMERGENCY', 540, ey0 + 61);
        // depth haze
        ctx.fillStyle = rg(ctx, 540, ey0 + 240, 0, 700, [[0, 'rgba(220,240,240,0.35)'], [1, 'rgba(220,240,240,0)']]); ctx.fillRect(-600, -600, W + 1200, 3000);
    });
}

// ---------------------------------------------------------------- ICU bay: curtain, monitor, ventilator, IV, bed with the patient (drawn by the shot)
function hvICUWorld(ctx, t, c, o = {}) {
    L(ctx, c, 0.8, () => {
        ctx.fillStyle = lg(ctx, 0, -400, 0, 1400, [[0, '#7a9a98'], [1, '#a8bcb8']]); ctx.fillRect(-700, -700, W + 1400, 2400);
        // privacy curtain with folds
        ctx.fillStyle = '#8ab0b8'; ctx.fillRect(-700, -400, 700, 1600);
        for (let k = 0; k < 9; k++) { const x = -660 + k * 80 + Math.sin(t * 0.7 + k) * 4; ctx.fillStyle = lg(ctx, x, 0, x + 80, 0, [[0, 'rgba(0,0,0,0.18)'], [0.5, 'rgba(255,255,255,0.12)'], [1, 'rgba(0,0,0,0.18)']]); ctx.fillRect(x, -400, 80, 1600); }
        ctx.strokeStyle = '#c8ccd0'; ctx.lineWidth = 8; ctx.beginPath(); ctx.moveTo(-700, -390); ctx.lineTo(W + 700, -390); ctx.stroke();
        // wall outlets / oxygen flowmeter strip
        hvInk(ctx, () => { ctx.beginPath(); ctx.rect(60, 300, 1000, 70); }, '#d8dcd8', 3);
        [[140, '#2a8a3a'], [240, '#e8e8e8'], [340, '#f0d020']].forEach(([x, c2]) => { ctx.fillStyle = c2; ctx.beginPath(); ctx.arc(x, 335, 16, 0, TAU); ctx.fill(); ctx.strokeStyle = HVINK; ctx.lineWidth = 2; ctx.stroke(); });
        ctx.fillStyle = lg(ctx, 0, 1150, 0, 1900, [[0, '#7a8a86'], [1, '#3a4644']]); ctx.fillRect(-700, 1150, W + 1400, 1200);
    });
    L(ctx, c, 0.88, () => { hvMonitor(ctx, o.monX ?? 820, o.monY ?? 560, o.monS ?? 0.9, t, o.mon || {}); hvVent(ctx, o.ventX ?? 140, 1150, 0.9, t, { tx: 420, ty: -200 }); hvIVPole(ctx, 980, 1160, 1, t); });
}

// ---------------------------------------------------------------- the IHS office at night: lightbox with chest films, the Four Corners map, files, a desk lamp
function hvOfficeWorld(ctx, t, c, o = {}) {
    L(ctx, c, 0.8, () => {
        ctx.fillStyle = lg(ctx, 0, -400, 0, 1500, [[0, '#2a3040'], [1, '#3a3a40']]); ctx.fillRect(-700, -700, W + 1400, 2400);
        // window blinds with the night outside
        ctx.fillStyle = '#0e1226'; ctx.fillRect(-300, 120, 360, 520); for (let k = 0; k < 18; k++) { ctx.fillStyle = 'rgba(160,170,200,0.25)'; ctx.fillRect(-300, 130 + k * 29, 360, 9); }
        // cork board with pinned notes and news clippings
        hvInk(ctx, () => { ctx.beginPath(); ctx.rect(100, 160, 300, 420); }, '#a8784a', 3);
        const r = rngFrom(4); for (let k = 0; k < 9; k++) { const x = 120 + r() * 220, y = 180 + r() * 340; ctx.save(); ctx.translate(x, y); ctx.rotate((r() - 0.5) * 0.3); ctx.fillStyle = k % 3 ? '#f4f0e0' : '#f0e070'; ctx.fillRect(0, 0, 70, 80); ctx.fillStyle = 'rgba(40,40,40,0.5)'; for (let q = 0; q < 5; q++) ctx.fillRect(8, 12 + q * 12, 50, 3); ctx.fillStyle = '#c8282a'; ctx.beginPath(); ctx.arc(35, 4, 5, 0, TAU); ctx.fill(); ctx.restore(); }
    });
}
// the lightbox: two chest films that glow from behind; fill = white-out progress per film
function hvLightbox(ctx, x, y, s, t, o = {}) {
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    hvInk(ctx, () => { ctx.beginPath(); ctx.rect(-470, -330, 940, 660); }, '#d8d8d0', 4);
    ctx.fillStyle = '#f4fbff'; ctx.fillRect(-450, -310, 900, 620); glow(ctx, 0, 0, 700, '#e8f4ff', 0.35);
    (o.films || [0.2, 0.8]).forEach((f, i) => { ctx.save(); ctx.translate(-225 + i * 450, 0); hvXrayLungs(ctx, 0, 0, 0.95, f, t); ctx.fillStyle = 'rgba(255,255,255,0.85)'; ctx.font = '700 22px Inter'; ctx.textAlign = 'left'; ctx.fillText(['PT A  05/14/93', 'PT B  05/21/93'][i], -190, -260); ctx.restore(); });
    ctx.restore();
}
// the Four Corners map: four states meeting at one point; pins pop in (o.pins: list of [x, y, t0]) ; o.reveal 0..1
function hvFourCornersMap(ctx, x, y, s, t, o = {}) {
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    hvInk(ctx, () => { ctx.beginPath(); ctx.rect(-440, -440, 880, 880); }, '#efe6cc', 5);
    const st = [['UTAH', -1, -1, '#e8d8a8'], ['COLORADO', 1, -1, '#d8e0b0'], ['ARIZONA', -1, 1, '#f0c8a0'], ['NEW MEXICO', 1, 1, '#e8c8c0']];
    st.forEach(([n, sx, sy, c]) => { ctx.fillStyle = c; ctx.fillRect(sx < 0 ? -420 : 0, sy < 0 ? -420 : 0, 420, 420); ctx.fillStyle = 'rgba(60,40,30,0.6)'; ctx.font = '800 34px Inter'; ctx.textAlign = 'center'; ctx.fillText(n, sx * 210, sy * 210 + (sy < 0 ? -120 : 160)); });
    ctx.strokeStyle = '#5a3a2a'; ctx.lineWidth = 4; ctx.setLineDash([16, 10]); ctx.beginPath(); ctx.moveTo(-420, 0); ctx.lineTo(420, 0); ctx.moveTo(0, -420); ctx.lineTo(0, 420); ctx.stroke(); ctx.setLineDash([]);
    // the Navajo Nation shaded across the corner, rivers, a few roads
    ctx.fillStyle = 'rgba(160,80,60,0.18)'; ctx.beginPath(); ctx.moveTo(-360, -60); ctx.lineTo(-40, -120); ctx.lineTo(160, -60); ctx.lineTo(200, 160); ctx.lineTo(-60, 330); ctx.lineTo(-380, 240); ctx.closePath(); ctx.fill();
    ctx.fillStyle = 'rgba(120,50,40,0.7)'; ctx.font = 'italic 700 24px Inter'; ctx.fillText('NAVAJO NATION', -110, 130);
    ctx.strokeStyle = '#4a8ac0'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(-420, -260); ctx.bezierCurveTo(-200, -200, -120, -40, 60, -20); ctx.bezierCurveTo(200, -10, 260, -120, 420, -180); ctx.stroke();
    ctx.strokeStyle = 'rgba(90,60,40,0.5)'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(-420, 120); ctx.lineTo(420, 60); ctx.moveTo(140, -420); ctx.lineTo(80, 420); ctx.stroke();
    ctx.fillStyle = '#2a1a12'; ctx.beginPath(); ctx.arc(0, 0, 8, 0, TAU); ctx.fill();
    // pins
    (o.pins || []).forEach(([px, py, t0], i) => { const k = t - t0; if (k < 0) return; const sc = backOut(clamp(k / 0.18), 2.6);
        ctx.save(); ctx.translate(px, py - (1 - clamp(k / 0.12)) * 60); ctx.scale(sc, sc);
        ctx.fillStyle = 'rgba(0,0,0,0.3)'; ellipse(ctx, 6, 4, 12, 5); ctx.fill();
        ctx.strokeStyle = '#3a3a3a'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, -34); ctx.stroke();
        hvInk(ctx, () => { ctx.beginPath(); ctx.arc(0, -44, 14, 0, TAU); }, '#d8282a', 2.5); ctx.fillStyle = 'rgba(255,255,255,0.6)'; ctx.beginPath(); ctx.arc(-4, -48, 4, 0, TAU); ctx.fill();
        ctx.restore(); if (k < 0.3) glow(ctx, px, py - 44, 80, '#ff5a46', 0.6 * (1 - k / 0.3)); });
    ctx.restore();
}

// ---------------------------------------------------------------- the CDC lab (Atlanta): benches, a biosafety cabinet, racks of tubes, a microscope
function hvLabWorld(ctx, t, c, o = {}) {
    L(ctx, c, 0.8, () => {
        ctx.fillStyle = lg(ctx, 0, -400, 0, 1500, [[0, '#1a2a3a'], [1, '#2a3a48']]); ctx.fillRect(-700, -700, W + 1400, 2400);
        // shelves of glassware
        for (let sh = 0; sh < 3; sh++) { const y = 260 + sh * 190; ctx.fillStyle = '#4a5a68'; ctx.fillRect(-200, y, 1480, 12);
            for (let k = 0; k < 26; k++) { const x = -180 + k * 56, h = 50 + hash(k + sh * 30) * 80, ty = hash(k * 3 + sh); ctx.fillStyle = 'rgba(180,220,240,0.35)'; ctx.strokeStyle = 'rgba(200,240,255,0.6)'; ctx.lineWidth = 2;
                if (ty < 0.4) { ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + 36, y); ctx.lineTo(x + 26, y - h * 0.6); ctx.lineTo(x + 26, y - h); ctx.lineTo(x + 10, y - h); ctx.lineTo(x + 10, y - h * 0.6); ctx.closePath(); }
                else { ctx.beginPath(); ctx.rect(x + 4, y - h, 28, h); }
                ctx.fill(); ctx.stroke(); if (ty > 0.7) { ctx.fillStyle = ['rgba(240,180,60,0.6)', 'rgba(120,200,120,0.6)', 'rgba(220,80,100,0.5)'][k % 3]; ctx.fillRect(x + 6, y - h * 0.4, 24, h * 0.4); } } }
        // biohazard sign
        ctx.save(); ctx.translate(900, 160); hvInk(ctx, () => { ctx.beginPath(); ctx.rect(-80, -60, 160, 120); }, '#f0c020', 3); hvBiohazard(ctx, 0, 0, 40, '#1a1a1a'); ctx.restore();
        ctx.fillStyle = lg(ctx, 0, 1150, 0, 1900, [[0, '#3a4650'], [1, '#141c22']]); ctx.fillRect(-700, 1150, W + 1400, 1200);
    });
    L(ctx, c, 0.9, () => {
        // the biosafety cabinet glowing blue-white
        hvInk(ctx, () => { ctx.beginPath(); ctx.rect(-120, 760, 700, 520); }, '#c8ccd0', 4);
        ctx.fillStyle = lg(ctx, 0, 800, 0, 1180, [[0, '#d8f0ff'], [1, '#88b8d8']]); ctx.fillRect(-90, 800, 640, 380); glow(ctx, 230, 990, 520, '#bfe8ff', 0.4);
        ctx.strokeStyle = 'rgba(255,255,255,0.6)'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(-60, 820); ctx.lineTo(80, 1160); ctx.stroke();
        // racks of tubes inside; the tubes light on the glass melody (o.glassT)
        for (let k = 0; k < 10; k++) { const x = -40 + k * 54, lit = o.lit ? o.lit(k) : 0; ctx.fillStyle = lit > 0.05 ? col('#ffde70', 0.5 + 0.5 * lit) : 'rgba(255,240,200,0.55)'; ctx.strokeStyle = HVINK; ctx.lineWidth = 2; ctx.beginPath(); ctx.roundRect(x, 1030, 26, 110, 12); ctx.fill(); ctx.stroke(); if (lit > 0.05) glow(ctx, x + 13, 1080, 90, '#ffd060', 0.6 * lit); }
        ctx.fillStyle = '#5a6a78'; ctx.fillRect(-60, 1120, 600, 30);
        // bench
        hvInk(ctx, () => { ctx.beginPath(); ctx.rect(-300, 1280, 1680, 60); }, '#2a3a44', 3); ctx.fillStyle = '#1a242c'; ctx.fillRect(-300, 1340, 1680, 600);
    });
}
function hvBiohazard(ctx, x, y, r, c) {
    ctx.save(); ctx.translate(x, y); ctx.fillStyle = c; ctx.strokeStyle = c;
    for (let k = 0; k < 3; k++) { ctx.save(); ctx.rotate(k * TAU / 3); ctx.beginPath(); ctx.arc(0, -r * 0.55, r * 0.5, 0, TAU); ctx.arc(0, -r * 0.72, r * 0.34, 0, TAU, true); ctx.fill('evenodd'); ctx.restore(); }
    ctx.lineWidth = r * 0.12; ctx.beginPath(); ctx.arc(0, 0, r * 0.55, 0, TAU); ctx.stroke();
    ctx.globalCompositeOperation = 'destination-out'; ctx.beginPath(); ctx.arc(0, 0, r * 0.2, 0, TAU); ctx.fill(); ctx.restore();
}
// a microscope (side view)
function hvMicroscope(ctx, x, y, s) {
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    hvInk(ctx, () => { ctx.beginPath(); ctx.roundRect(-120, -30, 240, 30, 6); }, '#e8e8e4', 3);
    hvInk(ctx, () => { ctx.beginPath(); ctx.moveTo(40, -30); ctx.bezierCurveTo(120, -120, 100, -260, 30, -330); ctx.lineTo(-10, -300); ctx.bezierCurveTo(50, -240, 60, -130, 0, -30); ctx.closePath(); }, '#e8e8e4', 3);
    hvInk(ctx, () => { ctx.beginPath(); ctx.rect(-80, -140, 130, 16); }, '#3a3a40', 2.5);
    ctx.save(); ctx.translate(-20, -300); ctx.rotate(-0.35); hvInk(ctx, () => { ctx.beginPath(); ctx.rect(-18, -120, 36, 180); }, '#2a2a30', 3); hvInk(ctx, () => { ctx.beginPath(); ctx.rect(-14, -170, 28, 54); }, '#3a3a44', 2.5); ctx.restore();
    hvInk(ctx, () => { ctx.beginPath(); ctx.rect(-36, -200, 28, 60); }, '#2a2a30', 2.5);
    ctx.fillStyle = '#ffe9a0'; ctx.beginPath(); ctx.arc(-22, -100, 10, 0, TAU); ctx.fill(); glow(ctx, -22, -100, 60, '#ffe0a0', 0.6);
    ctx.restore();
}

// ---------------------------------------------------------------- the shed: slatted walls, beams of light, shelves, feed sacks, a mouse nest, droppings
function hvShedWorld(ctx, t, c, o = {}) {
    const dust = o.dust ?? 0.2;
    L(ctx, c, 0.8, () => {
        ctx.fillStyle = '#1e140e'; ctx.fillRect(-700, -700, W + 1400, 2400);
        for (let k = 0; k < 18; k++) { const x = -640 + k * 130; ctx.fillStyle = hvMix('#5a3a22', '#3a2416', hash(k * 3)); ctx.fillRect(x, -700, 124, 2400); ctx.strokeStyle = 'rgba(0,0,0,0.5)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(x + 30, -700); ctx.quadraticCurveTo(x + 60, 600, x + 40, 1700); ctx.stroke();
            // gaps between boards let the sun through
            ctx.fillStyle = col(o.night ? '#6a7ab0' : '#ffd890', 0.9); ctx.fillRect(x + 124, -100 + hash(k) * 200, 6, 1200); }
        // a small window, dirty glass
        hvInk(ctx, () => { ctx.beginPath(); ctx.rect(700, 140, 260, 220); }, o.night ? '#202a48' : '#e8d098', 6, '#3a2416');
        ctx.fillStyle = 'rgba(80,60,30,0.35)'; ctx.fillRect(700, 140, 260, 220); ctx.strokeStyle = '#3a2416'; ctx.lineWidth = 8; ctx.beginPath(); ctx.moveTo(830, 140); ctx.lineTo(830, 360); ctx.moveTo(700, 250); ctx.lineTo(960, 250); ctx.stroke();
        // cobweb in the corner
        ctx.strokeStyle = 'rgba(220,220,220,0.25)'; ctx.lineWidth = 1.5; for (let k = 0; k < 6; k++) { ctx.beginPath(); ctx.moveTo(960, 140); ctx.lineTo(960 - Math.cos(k * 0.3) * 160, 140 + Math.sin(k * 0.3) * 160); ctx.stroke(); } for (let q = 1; q < 5; q++) { ctx.beginPath(); for (let k = 0; k < 6; k++) { const a = k * 0.3; ctx.lineTo(960 - Math.cos(a) * q * 36, 140 + Math.sin(a) * q * 36); } ctx.stroke(); }
        // shelves with cans, jars, an oil lamp
        [[520, -20, 640], [760, -60, 560]].forEach(([y, x0, w]) => { hvInk(ctx, () => { ctx.beginPath(); ctx.rect(x0, y, w, 18); }, '#6a4428', 2.5);
            for (let k = 0; k < 8; k++) { const x = x0 + 20 + k * (w - 40) / 8, h = 50 + hash(k + y) * 50, cc = ['#8a2a24', '#c8a040', '#5a7a8a', '#3a5a3a', '#a8a8a0'][k % 5]; hvInk(ctx, () => { ctx.beginPath(); ctx.rect(x, y - h, 44, h); }, cc, 2); ctx.fillStyle = 'rgba(255,240,220,0.2)'; ctx.fillRect(x + 6, y - h, 8, h); } });
        // floor boards
        ctx.fillStyle = lg(ctx, 0, 1180, 0, 2000, [[0, '#4a3020'], [1, '#22140c']]); ctx.fillRect(-700, 1180, W + 1400, 1200);
        ctx.strokeStyle = 'rgba(0,0,0,0.35)'; ctx.lineWidth = 3; for (let k = -10; k <= 10; k++) { ctx.beginPath(); ctx.moveTo(540 + k * 60, 1180); ctx.lineTo(540 + k * 300, 2400); ctx.stroke(); }
    });
    L(ctx, c, 0.92, () => {
        // feed sacks, a crate, the nest of shredded paper and fluff
        [[60, 1300, '#d8c8a0', 'FEED'], [230, 1330, '#c8b890', 'SEED']].forEach(([x, y, cc, lb]) => { hvInk(ctx, () => { ctx.beginPath(); ctx.moveTo(x - 90, y); ctx.quadraticCurveTo(x - 110, y - 120, x - 70, y - 220); ctx.quadraticCurveTo(x, y - 250, x + 70, y - 220); ctx.quadraticCurveTo(x + 110, y - 120, x + 90, y); ctx.closePath(); }, cc, 3);
            ctx.fillStyle = 'rgba(120,40,30,0.7)'; ctx.font = '900 34px Inter'; ctx.textAlign = 'center'; ctx.fillText(lb, x, y - 110); });
        // gnawed hole in the bottom of the first sack, spilled seed
        ctx.fillStyle = '#1a100a'; ellipse(ctx, 110, 1290, 24, 14); ctx.fill(); for (let k = 0; k < 30; k++) { ctx.fillStyle = '#e8c890'; ellipse(ctx, 120 + hash(k) * 120, 1300 + hash(k + 9) * 30, 4, 2.5, hash(k + 3) * 3); ctx.fill(); }
        hvInk(ctx, () => { ctx.beginPath(); ctx.rect(760, 1100, 300, 220); }, '#6a4a2a', 3); ctx.strokeStyle = 'rgba(0,0,0,0.4)'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(760, 1170); ctx.lineTo(1060, 1170); ctx.moveTo(760, 1240); ctx.lineTo(1060, 1240); ctx.stroke();
        if (o.nest !== false) hvNest(ctx, 620, 1330, 1);
        hvDroppings(ctx, 380, 1400, 1, 7);
    });
}
function hvNest(ctx, x, y, s) { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); const r = rngFrom(31);
    ctx.fillStyle = 'rgba(0,0,0,0.35)'; ellipse(ctx, 0, 6, 120, 22); ctx.fill();
    for (let k = 0; k < 60; k++) { const a = r() * Math.PI, d = r() * 100; ctx.strokeStyle = ['#e8dcc0', '#c8b890', '#a8946a', '#f4ece0'][k % 4]; ctx.lineWidth = 3 + r() * 3; ctx.beginPath(); const px = Math.cos(a) * d, py = -Math.sin(a) * d * 0.5; ctx.moveTo(px, py); ctx.quadraticCurveTo(px + (r() - 0.5) * 50, py - r() * 20, px + (r() - 0.5) * 60, py + (r() - 0.5) * 20); ctx.stroke(); }
    ctx.restore(); }
function hvDroppings(ctx, x, y, s, seed) { const r = rngFrom(seed); for (let k = 0; k < 26; k++) { const px = x + (r() - 0.5) * 360 * s, py = y + (r() - 0.5) * 80 * s; ctx.fillStyle = '#1a1008'; ellipse(ctx, px, py, 5 * s, 2.2 * s, r() * 3); ctx.fill(); ctx.fillStyle = 'rgba(255,230,200,0.3)'; ellipse(ctx, px - 1, py - 1, 2 * s, 0.8 * s, r() * 3); ctx.fill(); } }
// sunbeams through the slats with dust that swirls (o.k = how much dust is stirred up)
function hvBeams(ctx, t, o = {}) {
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    (o.beams || [[300, -200, 0.5], [620, -200, 0.45], [880, -100, 0.4]]).forEach(([x, y, w], i) => { ctx.fillStyle = lg(ctx, x, y, x - 500, y + 1800, [[0, col(o.color || '#ffd890', 0.28 * (o.a ?? 1))], [1, col(o.color || '#ffd890', 0)]]); ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + 60 * w, y); ctx.lineTo(x - 520 + 300 * w, y + 1900); ctx.lineTo(x - 560, y + 1900); ctx.closePath(); ctx.fill(); });
    ctx.restore();
}
