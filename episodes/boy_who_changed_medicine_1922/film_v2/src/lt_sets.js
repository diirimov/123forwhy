// ============================================================================
// THE BOY WHO CHANGED MEDICINE — 1922 · sets and props (Toronto, 1919–1922).
//   ltWard      Toronto General Hospital, a public ward: tall sash windows, green dado, iron beds, radiators, screens
//   ltIronBed   a white enamelled iron hospital bed (head rails, mattress, sheet, grey blanket with a red stripe)
//   ltKitchen   the Thompsons' kitchen: wallpaper, lace curtains, the hutch, a 1919 calendar, the electric pendant
//   ltStreet    a Toronto street in summer: red-brick houses with porches, maples, poles and wires, a Model T
//   ltLab       the University of Toronto lab at night: glassware, a burner, bottles, a green-shaded lamp, snow
//   ltCorridor  the hospital corridor: tiles, frosted-glass doors, a bench, a window at the end
// Moods: every set takes o.mood ('warm' | 'winter' | 'night' | 'dawn' | 'gold') so the colour arc of the film
// (warm family → cool illness → clean clinical → golden hope) lives in the sets, not only in the grade.
// Every set is a pure function of (t, cam, o). World units: the 1080×1920 frame at cam z = 1.
// ============================================================================
'use strict';
const LT_MOOD = {
    warm:   { sky0: '#8ec0e8', sky1: '#f4d8a8', key: '#ffe2b0', amb: '#3a2a22', rim: '#fff0c8', wall: 1.0, sun: 1, cool: 0 },
    winter: { sky0: '#9aacc4', sky1: '#d8dce4', key: '#e4ecff', amb: '#1e2634', rim: '#e8f0ff', wall: 0.86, sun: 0.35, cool: 1 },
    night:  { sky0: '#0c1430', sky1: '#24305a', key: '#ffc890', amb: '#0e1222', rim: '#a9bcff', wall: 0.45, sun: 0, cool: 0.6 },
    dawn:   { sky0: '#f0b890', sky1: '#ffe4b8', key: '#ffd8a0', amb: '#2a2228', rim: '#ffe8c0', wall: 0.95, sun: 1.2, cool: 0.1 },
    gold:   { sky0: '#bcd8f0', sky1: '#fff0c8', key: '#fff0d0', amb: '#3a3028', rim: '#fff6d8', wall: 1.08, sun: 1.4, cool: 0 },
};
function ltMood(o) { return LT_MOOD[o.mood || 'warm']; }
const ltLight = (m, x = 0.55) => ({ x, key: m.key, amb: m.amb, rim: m.rim, rimK: 0.8, k: 1 });
// a wall colour under the mood (cool moods pull toward blue-grey)
function ltHex(v) { return '#' + v.map(x => Math.max(0, Math.min(255, Math.round(x))).toString(16).padStart(2, '0')).join(''); }
function ltWallC(c, m) { return ltHex(mix(mix(c, '#7f8aa0', 0.35 * m.cool), '#000000', clamp(1 - m.wall, 0, 0.8))); }

// ---------------------------------------------------------------- small reusable pieces
function ltSash(ctx, x, y, w, h, m, t, o = {}) {
    // a tall sash window: deep reveal, painted frame, 2 sashes with 6 panes each, a sill; o.view(ctx) paints outside
    const fr = o.frame || '#ece6d6';
    ctx.fillStyle = ltWallC('#8a8070', m); ctx.fillRect(x - 30, y - 30, w + 60, h + 70);          // reveal shadow
    ctx.save(); ctx.beginPath(); ctx.rect(x, y, w, h); ctx.clip();
    ctx.fillStyle = lg(ctx, 0, y, 0, y + h, [[0, m.sky0], [1, m.sky1]]); ctx.fillRect(x, y, w, h);
    if (o.view) o.view(ctx, x, y, w, h);
    ctx.restore();
    ctx.strokeStyle = col(fr); ctx.lineWidth = 16; ctx.strokeRect(x, y, w, h);
    ctx.lineWidth = 9; ctx.beginPath(); ctx.moveTo(x, y + h / 2); ctx.lineTo(x + w, y + h / 2); ctx.stroke();
    ctx.lineWidth = 6; for (let i = 1; i < 2; i++) { ctx.beginPath(); ctx.moveTo(x + w * i / 2, y); ctx.lineTo(x + w * i / 2, y + h); ctx.stroke(); }
    for (const yy of [y + h / 6, y + h / 3, y + h * 2 / 3, y + h * 5 / 6]) { ctx.beginPath(); ctx.moveTo(x, yy); ctx.lineTo(x + w, yy); ctx.stroke(); }
    ctx.fillStyle = col(shade(fr, 0.15)); ctx.fillRect(x - 40, y + h + 6, w + 80, 22); ctx.fillStyle = 'rgba(0,0,0,0.25)'; ctx.fillRect(x - 40, y + h + 28, w + 80, 10);
    // glass sheen
    ctx.save(); ctx.globalCompositeOperation = 'screen'; ctx.fillStyle = lg(ctx, x, y, x + w, y + h, [[0, 'rgba(255,255,255,0.0)'], [0.45, 'rgba(255,255,255,0.10)'], [0.55, 'rgba(255,255,255,0.0)']]); ctx.fillRect(x, y, w, h); ctx.restore();
}
// winter Toronto through a window: snowy roofs, chimneys with smoke, a church tower, bare trees, falling snow
function ltWinterView(ctx, x, y, w, h, t, seed = 1, k = 1) {
    const r = rngFrom(seed);
    ttClouds(ctx, t * 0.3, x - 100, x + w + 100, y, y + h * 0.4, '#f4f6fa', 0.35 * k, seed, 6);
    const base = y + h * 0.62;
    ctx.fillStyle = '#8a8e9c'; ctx.fillRect(x + w * 0.62, base - 240, 46, 240); ctx.beginPath(); ctx.moveTo(x + w * 0.62 - 10, base - 240); ctx.lineTo(x + w * 0.62 + 23, base - 330); ctx.lineTo(x + w * 0.62 + 56, base - 240); ctx.fill();   // church tower
    for (let i = 0; i < 6; i++) { const bx = x - 40 + i * (w / 4.5) + r() * 30, bw = 90 + r() * 80, bh = 90 + r() * 120;
        ctx.fillStyle = mix('#7a4a3e', '#9aa0b0', 0.45); ctx.fillRect(bx, base - bh, bw, bh + 400);
        ctx.fillStyle = '#eef0f4'; ctx.beginPath(); ctx.moveTo(bx - 8, base - bh); ctx.lineTo(bx + bw / 2, base - bh - 50 - r() * 20); ctx.lineTo(bx + bw + 8, base - bh); ctx.closePath(); ctx.fill();
        ctx.fillStyle = '#6a4a40'; ctx.fillRect(bx + bw * 0.7, base - bh - 60, 16, 40); ttSmoke(ctx, t, bx + bw * 0.7 + 8, base - bh - 64, '#c8ccd8', 0.25 * k, seed + i, 4, 120, 0.6);
        ctx.fillStyle = '#ffd89a'; for (let j = 0; j < 3; j++) if (r() < 0.5) ctx.fillRect(bx + 14 + j * 28, base - bh + 30, 12, 18); }
    ctx.strokeStyle = '#4a4650'; ctx.lineWidth = 3; for (let i = 0; i < 3; i++) { const tx = x + 30 + i * w * 0.4 + r() * 40; ctx.beginPath(); ctx.moveTo(tx, y + h); ctx.lineTo(tx, base - 60); for (let b = 0; b < 6; b++) { const by = base - 20 - b * 18, sd = b % 2 ? 1 : -1; ctx.moveTo(tx, by); ctx.lineTo(tx + sd * (30 + r() * 30), by - 30 - r() * 20); } ctx.stroke(); }
    ctx.fillStyle = 'rgba(240,244,250,0.9)'; ctx.fillRect(x, base + 10, w, h);
    ctx.fillStyle = 'rgba(255,255,255,0.75)'; for (let i = 0; i < 40; i++) { const ph = (t * (0.05 + r() * 0.05) + r()) % 1, sx = x + ((r() * w + Math.sin(t + i) * 20) % w), sy = y + ph * h; ellipse(ctx, sx, sy, 2.2, 2.2); ctx.fill(); }
}
// summer/golden Toronto through a window: maple leaves, the house across the street, sky with cumulus
function ltSummerView(ctx, x, y, w, h, t, seed = 3, gold = 0) {
    ttClouds(ctx, t * 0.3, x - 100, x + w + 100, y, y + h * 0.45, '#ffffff', 0.55, seed, 6);
    ctx.fillStyle = '#9a4a3a'; ctx.fillRect(x + w * 0.1, y + h * 0.42, w * 0.9, h);   // brick house across the street
    ctx.strokeStyle = 'rgba(60,20,14,0.35)'; ctx.lineWidth = 2; for (let yy = y + h * 0.42; yy < y + h; yy += 14) { ctx.beginPath(); ctx.moveTo(x + w * 0.1, yy); ctx.lineTo(x + w, yy); ctx.stroke(); }
    ctx.fillStyle = '#efe8da'; ctx.fillRect(x + w * 0.3, y + h * 0.52, w * 0.22, h * 0.3); ctx.fillStyle = '#3a4a5a'; ctx.fillRect(x + w * 0.32, y + h * 0.54, w * 0.18, h * 0.26);
    const r = rngFrom(seed); for (let i = 0; i < 26; i++) { const cx = x + r() * w * 0.6 - 40, cy = y + r() * h * 0.5 + Math.sin(t * 1.3 + i) * 4; ctx.fillStyle = mix(mix('#3e6a2a', '#7aa040', r()), '#e0a040', gold * 0.4); ellipse(ctx, cx, cy, 40 + r() * 40, 30 + r() * 26, r()); ctx.fill(); }
}
function ltRadiator(ctx, x, y, w, h, m) {
    const c = ltWallC('#b8b4a8', m); ctx.fillStyle = shade(c, 0.35); ctx.fillRect(x, y + h - 10, w, 12);
    for (let i = 0; i < w; i += 26) { ctx.fillStyle = lg(ctx, x + i, 0, x + i + 22, 0, [[0, shade(c, 0.3)], [0.4, tint(c, 0.15)], [1, shade(c, 0.45)]]); ctx.beginPath(); ctx.roundRect(x + i, y, 22, h - 6, 10); ctx.fill(); }
    ctx.fillStyle = 'rgba(0,0,0,0.25)'; ctx.fillRect(x - 10, y + h, w + 20, 16);
}
function ltPendant(ctx, x, y, len, t, on = 1, c = '#ffd890') {
    ctx.strokeStyle = '#2a2622'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(x, y - len); ctx.lineTo(x, y); ctx.stroke();
    ctx.fillStyle = lg(ctx, x - 60, 0, x + 60, 0, [[0, '#3e5a4a'], [0.5, '#5e7e6a'], [1, '#2e4438']]); ctx.beginPath(); ctx.moveTo(x - 14, y); ctx.lineTo(x + 14, y); ctx.lineTo(x + 62, y + 46); ctx.lineTo(x - 62, y + 46); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#f4f0e0'; ctx.beginPath(); ctx.ellipse(x, y + 46, 62, 10, 0, 0, TAU); ctx.fill();
    if (on > 0) { const fl = 0.95 + 0.05 * Math.sin(t * 13); glow(ctx, x, y + 52, 380, c, 0.35 * on * fl); glow(ctx, x, y + 50, 70, '#ffffff', 0.6 * on); }
}
function ltClock(ctx, x, y, r, t, hh = 10, mm = 10) {
    ctx.fillStyle = '#3a2a1a'; ellipse(ctx, x, y, r + 10, r + 10); ctx.fill(); ctx.fillStyle = '#f2ecdc'; ellipse(ctx, x, y, r, r); ctx.fill();
    ctx.strokeStyle = '#2a2420'; ctx.lineWidth = 3; for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; ctx.beginPath(); ctx.moveTo(x + Math.cos(a) * r * 0.82, y + Math.sin(a) * r * 0.82); ctx.lineTo(x + Math.cos(a) * r * 0.94, y + Math.sin(a) * r * 0.94); ctx.stroke(); }
    const am = (mm + t / 60 * 60 * 0.2) / 60 * TAU - Math.PI / 2, ah = (hh + mm / 60) / 12 * TAU - Math.PI / 2;
    ctx.lineCap = 'round'; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + Math.cos(ah) * r * 0.5, y + Math.sin(ah) * r * 0.5); ctx.stroke(); ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + Math.cos(am) * r * 0.78, y + Math.sin(am) * r * 0.78); ctx.stroke();
    ctx.lineWidth = 1.5; ctx.strokeStyle = '#a02a20'; const as = t * TAU / 60 * 6 - Math.PI / 2; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + Math.cos(as) * r * 0.85, y + Math.sin(as) * r * 0.85); ctx.stroke();
}
// the linoleum / tiled floor in perspective, with reflections of the light sources (pools)
function ltFloor(ctx, FY, m, o = {}) {
    const a = o.a || '#8a8474', b = o.b || '#6e6a5e', hz = o.horizon ?? 760, cx = o.cx ?? 540;
    ctx.fillStyle = ltWallC(a, m); ctx.fillRect(-1400, FY, 3900, 1600);
    ctx.save(); ctx.beginPath(); ctx.rect(-1400, FY, 3900, 1600); ctx.clip();
    for (let i = 0; i < 26; i++) { const yy = FY + Math.pow(i / 26, 1.7) * 1500, y2 = FY + Math.pow((i + 1) / 26, 1.7) * 1500; for (let j = -24; j < 24; j++) { if ((i + j) % 2 === 0) continue; const k1 = (yy - hz) / (FY - hz), k2 = (y2 - hz) / (FY - hz), w0 = 130;
        ctx.fillStyle = ltWallC(b, m); ctx.beginPath(); ctx.moveTo(cx + j * w0 * k1, yy); ctx.lineTo(cx + (j + 1) * w0 * k1, yy); ctx.lineTo(cx + (j + 1) * w0 * k2, y2); ctx.lineTo(cx + j * w0 * k2, y2); ctx.closePath(); ctx.fill(); } }
    ctx.restore();
    ctx.fillStyle = lg(ctx, 0, FY, 0, FY + 120, [[0, 'rgba(0,0,0,0.35)'], [1, 'rgba(0,0,0,0)']]); ctx.fillRect(-1400, FY, 3900, 120);
}

// ---------------------------------------------------------------- the ward
const LT_WARD = { floor: 1250 };
function ltWard(ctx, t, cam, o = {}) {
    const m = ltMood(o), FY = o.floor ?? LT_WARD.floor, night = o.mood === 'night';
    layer(ctx, cam, 0.62, () => {
        // walls: cream above a green-painted dado (hospital paint), a dark rail, a skirting board
        ctx.fillStyle = ltWallC('#ddd6c0', m); ctx.fillRect(-1400, -1200, 3900, FY + 1300);
        ttGrime(ctx, -1400, -1200, 3900, FY + 1300, 0.35, 41, 1.4);
        ctx.fillStyle = ltWallC('#6f8c7a', m); ctx.fillRect(-1400, FY - 430, 3900, 430);
        ctx.fillStyle = ltWallC('#4a5e52', m); ctx.fillRect(-1400, FY - 440, 3900, 14); ctx.fillStyle = ltWallC('#3a3a34', m); ctx.fillRect(-1400, FY - 26, 3900, 26);
        // two tall windows, a wall clock between them, a cornice, pendant lamps
        for (const [wx, sd] of [[60, 3], [700, 5]]) {
            ltSash(ctx, wx, 60, 320, 860, m, t, { view: (c, x, y, w, h) => (o.mood === 'gold' || o.mood === 'dawn') ? ltSummerView(c, x, y, w, h, t, sd, 1) : night ? (() => { c.fillStyle = 'rgba(255,255,255,0.85)'; ellipse(c, x + w * 0.7, y + 150, 30, 30); c.fill(); glow(c, x + w * 0.7, y + 150, 200, '#a9bcff', 0.4); ltWinterView(c, x, y, w, h, t, sd, 0.35); c.fillStyle = 'rgba(8,12,30,0.55)'; c.fillRect(x, y, w, h); })() : ltWinterView(c, x, y, w, h, t, sd, 1) });
            ltRadiator(ctx, wx + 20, FY - 230, 280, 190, m);
        }
        ltClock(ctx, 540, 300, 56, t, o.hh ?? 10, o.mm ?? 12);
        ctx.fillStyle = ltWallC('#c8c0a8', m); ctx.fillRect(-1400, -40, 3900, 24);
        // a framed notice and a chart board
        ctx.fillStyle = ltWallC('#3a3028', m); ctx.fillRect(470, 470, 140, 180); ctx.fillStyle = ltWallC('#efe8d6', m); ctx.fillRect(482, 482, 116, 156); ctx.fillStyle = 'rgba(40,40,50,0.5)'; for (let k = 0; k < 9; k++) ctx.fillRect(492, 500 + k * 15, 60 + (k * 37 % 40), 4);
        // window light on the wall and floor (shafts), much stronger in the golden moods
        if (m.sun > 0.1) for (const wx of [60, 700]) ttShaft(ctx, [[wx, 60], [wx + 320, 60], [wx + 620, FY + 500], [wx + 120, FY + 500]], m.key, 0.06 * m.sun);
        if (o.lamps !== false) for (const lx of [220, 860]) ltPendant(ctx, lx, -60, 200, t, night ? 1 : 0.25, '#ffd08a');
    });
    layer(ctx, cam, 0.75, () => {
        ltFloor(ctx, FY, m, { a: '#9a9482', b: '#7e7a6c', horizon: 620 });
        // the other beds of the ward, receding: an occupied bed on the left, an empty one under the far window
        if (o.otherBeds !== false) {
            ltIronBed(ctx, t, -120, FY + 60, 0.62, m, { patient: true, seed: 3, side: true });
            ltIronBed(ctx, t, 1060, FY + 40, 0.55, m, { patient: true, seed: 5, side: true, flip: true });
        }
        if (o.screen) ltScreen(ctx, o.screen[0], FY + 40, 0.8, m);
        for (const lx of [220, 860]) ttPool(ctx, lx, FY + 140, 360, 80, night ? '#ffc070' : m.key, (night ? 0.3 : 0.12) * (o.lamps === false ? 0 : 1));
        if (m.sun > 0.1) ttPool(ctx, 540, FY + 260, 700, 160, m.key, 0.14 * m.sun);
    });
    if (o.nurse) layer(ctx, cam, 0.8, () => { const nx = o.nurse.x ?? 760, s = o.nurse.s ?? 0.5; contactShadow(ctx, nx, FY + 90, 90, 0.4); ttFigure(ctx, nx, FY + 90, s, NURSE, ttIdlePose(t, { seed: 4, turn: o.nurse.turn ?? -0.3, handN: [60, 250], handF: [-40, 260], ex: LT_EX.kind }), ltLight(m, -0.4), t); });
    if (night) { ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.fillStyle = 'rgba(6,10,26,0.32)'; ctx.fillRect(0, 0, W, H); ctx.restore(); }
}
// a folding screen: three panels of white cotton on a dark frame
function ltScreen(ctx, x, y, s, m) {
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    for (let i = 0; i < 3; i++) { const px = i * 170 - 255, sk = i === 1 ? 0 : (i === 0 ? -30 : 30);
        ctx.fillStyle = ltWallC('#2e2a26', m); ctx.fillRect(px, -760, 160, 760); ctx.fillStyle = lg(ctx, px, 0, px + 160, 0, [[0, ltWallC('#c8c4b8', m)], [0.5, ltWallC('#ece8dc', m)], [1, ltWallC('#bcb8ac', m)]]); ctx.fillRect(px + 10, -740, 140, 660);
        ctx.strokeStyle = 'rgba(80,76,70,0.3)'; ctx.lineWidth = 3; for (let k = 0; k < 5; k++) { ctx.beginPath(); ctx.moveTo(px + 20 + k * 28, -740); ctx.quadraticCurveTo(px + 26 + k * 28 + sk * 0.2, -400, px + 20 + k * 28, -80); ctx.stroke(); } }
    ctx.restore();
}
// the iron bed. o.side: seen from the side (a background bed); otherwise from the foot, head rails behind.
// Returns { headX, top, x0, x1 } in world units.
function ltIronBed(ctx, t, x, y, s, m, o = {}) {
    const iron = ltWallC('#e6e2d6', m), ironS = ltWallC('#9a968a', m);
    ctx.save(); ctx.translate(x, y); ctx.scale(o.flip ? -s : s, s);
    if (o.side) {
        // a bed running away from us: head rail (tall), foot rail (low), mattress, blanket over a sleeping patient
        contactShadow(ctx, 0, 6, 380, 0.45);
        ctx.strokeStyle = iron; ctx.lineWidth = 14; ctx.lineCap = 'round';
        ctx.beginPath(); ctx.moveTo(-300, 0); ctx.lineTo(-300, -540); ctx.moveTo(-60, -80); ctx.lineTo(-60, -520); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(-300, -520); ctx.quadraticCurveTo(-180, -600, -60, -500); ctx.stroke();
        ctx.lineWidth = 7; for (let k = 1; k < 5; k++) { ctx.beginPath(); ctx.moveTo(-300 + k * 48, -540 + k * 6); ctx.lineTo(-300 + k * 48, -300); ctx.stroke(); }
        ctx.fillStyle = ltWallC('#d8d2c2', m); ctx.beginPath(); ctx.roundRect(-300, -310, 640, 90, 30); ctx.fill();
        ctx.fillStyle = lg(ctx, 0, -380, 0, -220, [[0, ltWallC('#8a8a90', m)], [1, ltWallC('#5a5a62', m)]]); ctx.beginPath(); ctx.moveTo(-170, -300); ctx.quadraticCurveTo(-120, -400, 20, -370); ctx.quadraticCurveTo(200, -350, 330, -320); ctx.lineTo(340, -230); ctx.lineTo(-180, -230); ctx.closePath(); ctx.fill();
        ctx.fillStyle = ltWallC('#a02a2a', m); ctx.fillRect(140, -350, 26, 120);
        ctx.fillStyle = ltWallC('#f2eee4', m); ctx.beginPath(); ctx.ellipse(-210, -330, 80, 40, -0.1, 0, TAU); ctx.fill();
        if (o.patient) { ctx.fillStyle = ltWallC(['#5a3a28', '#2a1e18', '#8a6a40'][o.seed % 3], m); ellipse(ctx, -200, -372, 42, 34); ctx.fill(); }
        ctx.strokeStyle = iron; ctx.lineWidth = 12; ctx.beginPath(); ctx.moveTo(330, 0); ctx.lineTo(330, -360); ctx.moveTo(330, -360); ctx.lineTo(330, -360); ctx.stroke();
        ctx.lineWidth = 8; ctx.beginPath(); ctx.moveTo(-300, -230); ctx.lineTo(330, -230); ctx.stroke();
        ctx.restore(); return;
    }
    // from the foot: head rail with bars and brass knobs behind the pillows; the mattress edge and blanket in front
    ctx.lineCap = 'round';
    const bw = o.w ?? 640;
    ctx.strokeStyle = ironS; ctx.lineWidth = 20; ctx.beginPath(); ctx.moveTo(-bw / 2, 40); ctx.lineTo(-bw / 2, -720); ctx.moveTo(bw / 2, 40); ctx.lineTo(bw / 2, -720); ctx.stroke();
    ctx.strokeStyle = iron; ctx.lineWidth = 16; ctx.beginPath(); ctx.moveTo(-bw / 2 + 4, 40); ctx.lineTo(-bw / 2 + 4, -720); ctx.moveTo(bw / 2 - 4, 40); ctx.lineTo(bw / 2 - 4, -720); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-bw / 2, -690); ctx.quadraticCurveTo(0, -780, bw / 2, -690); ctx.stroke();
    ctx.lineWidth = 9; for (let k = 1; k < 8; k++) { const xx = -bw / 2 + k * bw / 8; ctx.beginPath(); ctx.moveTo(xx, -700 - Math.sin(k / 8 * Math.PI) * 40); ctx.lineTo(xx, -260); ctx.stroke(); }
    ctx.lineWidth = 12; ctx.beginPath(); ctx.moveTo(-bw / 2, -270); ctx.lineTo(bw / 2, -270); ctx.stroke();
    for (const sd of [-1, 1]) { ctx.fillStyle = rg(ctx, sd * bw / 2 - 6, -730, 2, 22, [[0, '#fff4c8'], [0.5, '#c8a050'], [1, '#6a4a20']]); ellipse(ctx, sd * bw / 2, -728, 20, 20); ctx.fill(); }
    ctx.restore();
    return { headX: x, top: y - 270 * s, s };
}
// pillows and the blanket over a propped-up patient (drawn AFTER the patient's bust, in front of it)
function ltBedFront(ctx, t, x, y, s, m, o = {}) {
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    const bw = o.w ?? 700, lift = o.lift ?? 0, br = (o.breath ?? 0) * 8;
    // the blanket: a grey wool blanket with a red hospital stripe over a turned-down white sheet
    ctx.fillStyle = lg(ctx, 0, -120, 0, 600, [[0, ltWallC('#8e9098', m)], [1, ltWallC('#5a5c66', m)]]);
    ctx.beginPath(); ctx.moveTo(-bw / 2 - 40, 700); ctx.lineTo(-bw / 2 - 30, -60 - br); ctx.quadraticCurveTo(-bw / 4, -110 - lift - br, 0, -96 - lift - br); ctx.quadraticCurveTo(bw / 4, -112 - lift - br, bw / 2 + 30, -60 - br); ctx.lineTo(bw / 2 + 40, 700); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = 'rgba(30,30,40,0.3)'; ctx.lineWidth = 4; const r = rngFrom(7); for (let k = 0; k < 7; k++) { const x0 = -bw / 2 + 40 + r() * (bw - 80); ctx.beginPath(); ctx.moveTo(x0, -70 - br); ctx.quadraticCurveTo(x0 + (r() - 0.5) * 60, 200, x0 + (r() - 0.5) * 120, 700); ctx.stroke(); }
    ctx.fillStyle = ltWallC('#a83a32', m); ctx.beginPath(); ctx.moveTo(-bw / 2 - 36, 150); ctx.quadraticCurveTo(0, 110, bw / 2 + 36, 150); ctx.lineTo(bw / 2 + 37, 190); ctx.quadraticCurveTo(0, 150, -bw / 2 - 37, 190); ctx.closePath(); ctx.fill();
    // the turned-down sheet
    ctx.fillStyle = lg(ctx, 0, -130, 0, -30, [[0, ltWallC('#fbf8f0', m)], [1, ltWallC('#c8c4b8', m)]]);
    ctx.beginPath(); ctx.moveTo(-bw / 2 - 32, -50 - br); ctx.quadraticCurveTo(-bw / 4, -120 - lift - br, 0, -104 - lift - br); ctx.quadraticCurveTo(bw / 4, -120 - lift - br, bw / 2 + 32, -50 - br); ctx.lineTo(bw / 2 + 34, 0 - br); ctx.quadraticCurveTo(0, -40 - lift - br, -bw / 2 - 34, 0 - br); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = 'rgba(120,116,104,0.5)'; ctx.lineWidth = 2.5; ctx.stroke();
    // the iron foot rail (low), if seen
    if (o.footRail) { ctx.strokeStyle = ltWallC('#e6e2d6', m); ctx.lineWidth = 16; ctx.beginPath(); ctx.moveTo(-bw / 2 - 50, 700); ctx.lineTo(-bw / 2 - 50, 420); ctx.lineTo(bw / 2 + 50, 420); ctx.lineTo(bw / 2 + 50, 700); ctx.stroke(); ctx.lineWidth = 8; for (let k = 1; k < 8; k++) { ctx.beginPath(); ctx.moveTo(-bw / 2 - 50 + k * (bw + 100) / 8, 420); ctx.lineTo(-bw / 2 - 50 + k * (bw + 100) / 8, 700); ctx.stroke(); }
        // the temperature chart on its clipboard, hanging on the rail
        ctx.save(); ctx.translate(bw * 0.18, 430); ctx.rotate(0.04); ctx.fillStyle = '#5a3e26'; ctx.fillRect(-70, 0, 140, 190); ctx.fillStyle = '#f4efe2'; ctx.fillRect(-60, 18, 120, 164); ctx.strokeStyle = '#a02a2a'; ctx.lineWidth = 2.5; ctx.beginPath(); for (let k = 0; k < 9; k++) ctx.lineTo(-52 + k * 13, 90 + Math.sin(k * 1.7) * 30 + k * 4); ctx.stroke(); ctx.fillStyle = 'rgba(40,40,60,0.6)'; for (let k = 0; k < 3; k++) ctx.fillRect(-52, 28 + k * 12, 70 - k * 15, 4); ctx.fillStyle = '#8a8a8a'; ctx.fillRect(-30, -6, 60, 18); ctx.restore(); }
    ctx.restore();
}
function ltPillows(ctx, x, y, s, m, o = {}) {
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    for (const [px, py, w, h, r] of [[-20, -40, 560, 300, -0.04], [30, 20, 520, 260, 0.03]]) {
        ctx.fillStyle = lg(ctx, 0, py - h / 2, 0, py + h / 2, [[0, ltWallC('#fbf8f2', m)], [0.6, ltWallC('#e4e0d6', m)], [1, ltWallC('#b4b0a6', m)]]);
        ctx.save(); ctx.translate(px, py); ctx.rotate(r); ctx.beginPath(); ctx.moveTo(-w / 2, -h / 2 + 30); ctx.quadraticCurveTo(-w / 2 - 20, 0, -w / 2, h / 2 - 30); ctx.quadraticCurveTo(0, h / 2 + 20, w / 2, h / 2 - 30); ctx.quadraticCurveTo(w / 2 + 20, 0, w / 2, -h / 2 + 30); ctx.quadraticCurveTo(0, -h / 2 - 20, -w / 2, -h / 2 + 30); ctx.fill();
        ctx.strokeStyle = 'rgba(120,116,104,0.45)'; ctx.lineWidth = 3; ctx.stroke(); ctx.strokeStyle = 'rgba(120,116,104,0.25)'; for (let k = 0; k < 4; k++) { ctx.beginPath(); ctx.moveTo(-w / 2 + 30 + k * 30, -h / 2 + 40); ctx.quadraticCurveTo(-w / 2 + 80 + k * 20, 0, -w / 2 + 40 + k * 26, h / 2 - 40); ctx.stroke(); } ctx.restore(); }
    ctx.restore();
}
// the bedside cabinet: enamel jug, a glass of water, a medicine bottle
function ltCabinet(ctx, t, x, y, s, m, o = {}) {
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    contactShadow(ctx, 0, 4, 150, 0.4);
    ctx.fillStyle = lg(ctx, -110, 0, 110, 0, [[0, ltWallC('#c8c4b8', m)], [0.5, ltWallC('#ece8dc', m)], [1, ltWallC('#a8a498', m)]]); ctx.fillRect(-110, -420, 220, 420); ctx.strokeStyle = 'rgba(80,76,70,0.5)'; ctx.lineWidth = 3; ctx.strokeRect(-100, -300, 200, 280); ctx.fillStyle = '#8a8070'; ellipse(ctx, 70, -170, 8, 8); ctx.fill();
    ctx.fillStyle = ltWallC('#f6f2e8', m); ctx.fillRect(-120, -436, 240, 20);
    if (o.jug !== false) { ctx.fillStyle = lg(ctx, -90, 0, -10, 0, [[0, '#d8dce4'], [0.5, '#ffffff'], [1, '#a8acb8']]); ctx.beginPath(); ctx.moveTo(-90, -436); ctx.quadraticCurveTo(-100, -520, -76, -560); ctx.lineTo(-20, -560); ctx.lineTo(-8, -580); ctx.lineTo(-30, -540); ctx.quadraticCurveTo(-4, -500, -14, -436); ctx.closePath(); ctx.fill(); ctx.strokeStyle = '#2a4a8a'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(-90, -470); ctx.lineTo(-14, -470); ctx.stroke(); }
    ltGlass(ctx, 50, -436, 0.9, o.water ?? 0.7, m, t);
    ctx.restore();
}
function ltGlass(ctx, x, y, s, lvl, m, t, o = {}) {
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    const h = 120, w0 = 34, w1 = 42, wl = h * clamp(lvl), slosh = (o.slosh || 0) * Math.sin(t * 14) * 6;
    if (wl > 1) { ctx.fillStyle = 'rgba(170,200,230,0.5)'; ctx.beginPath(); ctx.moveTo(-w0, 0); ctx.lineTo(w0, 0); ctx.lineTo(lerp(w0, w1, wl / h), -wl + slosh); ctx.lineTo(-lerp(w0, w1, wl / h), -wl - slosh); ctx.closePath(); ctx.fill(); ctx.strokeStyle = 'rgba(255,255,255,0.7)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(-lerp(w0, w1, wl / h), -wl - slosh); ctx.lineTo(lerp(w0, w1, wl / h), -wl + slosh); ctx.stroke(); }
    ctx.strokeStyle = 'rgba(230,240,250,0.85)'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(-w1, -h); ctx.lineTo(-w0, 0); ctx.lineTo(w0, 0); ctx.lineTo(w1, -h); ctx.stroke();
    ctx.fillStyle = 'rgba(255,255,255,0.35)'; ctx.fillRect(-w1 + 8, -h + 8, 6, h - 16);
    ctx.fillStyle = 'rgba(210,225,240,0.5)'; ctx.fillRect(-w0, -6, w0 * 2, 6);
    ctx.restore();
}

// ---------------------------------------------------------------- the kitchen (1919): warm family life
const LT_KITCH = { floor: 1300 };
function ltKitchen(ctx, t, cam, o = {}) {
    const m = ltMood(o), FY = o.floor ?? LT_KITCH.floor;
    layer(ctx, cam, 0.62, () => {
        // wallpaper: a small rose sprig on cream, wainscot boards below, a plate rail
        ctx.fillStyle = ltWallC('#e8d8b4', m); ctx.fillRect(-1400, -1200, 3900, FY + 1300);
        const r = rngFrom(17); for (let y = -1200; y < FY - 380; y += 90) for (let x = -1400 + ((y / 90) % 2) * 45; x < 2500; x += 90) { ctx.fillStyle = ltWallC('#b86a5a', m); ellipse(ctx, x, y, 7, 6); ctx.fill(); ctx.fillStyle = ltWallC('#7a8a5a', m); ellipse(ctx, x - 9, y + 8, 6, 3, 0.6); ctx.fill(); ellipse(ctx, x + 9, y + 8, 6, 3, -0.6); ctx.fill(); }
        ttGrime(ctx, -1400, -1200, 3900, FY + 1300, 0.25, 51, 1.6);
        ctx.fillStyle = ltWallC('#7a5436', m); ctx.fillRect(-1400, FY - 380, 3900, 380); ctx.strokeStyle = ltWallC('#5a3a24', m); ctx.lineWidth = 3; for (let x = -1400; x < 2500; x += 44) { ctx.beginPath(); ctx.moveTo(x, FY - 370); ctx.lineTo(x, FY); ctx.stroke(); }
        ctx.fillStyle = ltWallC('#5a3a24', m); ctx.fillRect(-1400, FY - 392, 3900, 18); ctx.fillRect(-1400, 100, 3900, 14);
        // plates on the rail
        for (let k = 0; k < 9; k++) { const px = -100 + k * 150; ctx.fillStyle = ltWallC('#f4efe4', m); ellipse(ctx, px, 50, 52, 52); ctx.fill(); ctx.strokeStyle = ltWallC('#3a5a8a', m); ctx.lineWidth = 5; ellipse(ctx, px, 50, 40, 40); ctx.stroke(); ctx.lineWidth = 2; ellipse(ctx, px, 50, 18, 18); ctx.stroke(); }
        // the window with lace curtains and a sunlit street
        ltSash(ctx, 560, 200, 360, 560, m, t, { view: (c, x, y, w, h) => ltSummerView(c, x, y, w, h, t, 9, o.mood === 'gold' ? 1 : 0), frame: '#f0e8d8' });
        for (const sd of [-1, 1]) { const cx = 740 + sd * 230, sw = Math.sin(t * 0.8 + sd) * 8; ctx.fillStyle = 'rgba(250,246,236,0.78)'; ctx.beginPath(); ctx.moveTo(cx - 70, 170); ctx.lineTo(cx + 70, 170); ctx.quadraticCurveTo(cx + 60 + sw, 500, cx + 50 + sw * 1.4, 790); ctx.lineTo(cx - 50 + sw, 790); ctx.quadraticCurveTo(cx - 60 + sw * 0.5, 500, cx - 70, 170); ctx.fill();
            ctx.strokeStyle = 'rgba(200,190,170,0.6)'; ctx.lineWidth = 2; for (let k = 0; k < 6; k++) { ctx.beginPath(); ctx.moveTo(cx - 60 + k * 24, 175); ctx.quadraticCurveTo(cx - 56 + k * 24 + sw, 480, cx - 46 + k * 20 + sw * 1.2, 785); ctx.stroke(); }
            for (let k = 0; k < 14; k++) { ctx.fillStyle = 'rgba(255,255,255,0.5)'; ellipse(ctx, cx - 50 + (k % 4) * 30 + sw * 0.5, 300 + Math.floor(k / 4) * 120, 10, 10); ctx.fill(); } }
        ctx.fillStyle = ltWallC('#5a3a24', m); ctx.fillRect(500, 160, 480, 16);
        ctx.fillStyle = ltWallC('#3a6a3a', m); for (let k = 0; k < 3; k++) { ctx.fillStyle = ltWallC('#b85a3a', m); ctx.fillRect(600 + k * 100, 726, 50, 40); ctx.fillStyle = ltWallC('#4a7a3a', m); ellipse(ctx, 625 + k * 100, 712, 40, 26); ctx.fill(); }
        // the hutch (left): shelves of plates and cups
        ctx.fillStyle = ltWallC('#5a3a22', m); ctx.fillRect(-160, 220, 520, FY - 220); ctx.fillStyle = ltWallC('#7a5232', m); ctx.fillRect(-140, 240, 480, 520);
        for (let sh = 0; sh < 3; sh++) { const sy = 400 + sh * 170; ctx.fillStyle = ltWallC('#4a2e1a', m); ctx.fillRect(-140, sy, 480, 14); for (let k = 0; k < 6; k++) { const px = -110 + k * 78; if (sh === 1) { ctx.fillStyle = ltWallC('#ece4d4', m); ctx.fillRect(px, sy - 56, 50, 56); ctx.fillStyle = ltWallC('#8a3a30', m); ctx.fillRect(px, sy - 40, 50, 8); } else { ctx.fillStyle = ltWallC('#f4ece0', m); ellipse(ctx, px + 25, sy - 60, 34, 58); ctx.fill(); ctx.strokeStyle = ltWallC('#3a6a8a', m); ctx.lineWidth = 3; ellipse(ctx, px + 25, sy - 60, 24, 44); ctx.stroke(); } } }
        ctx.fillStyle = ltWallC('#4a2e1a', m); ctx.fillRect(-160, 760, 520, 30); ctx.fillStyle = ltWallC('#6a4428', m); ctx.fillRect(-140, 800, 480, FY - 820); ctx.strokeStyle = ltWallC('#3a2414', m); ctx.lineWidth = 4; ctx.strokeRect(-120, 830, 200, FY - 880); ctx.strokeRect(120, 830, 200, FY - 880);
        // calendar 1919 and a framed family photograph
        ctx.fillStyle = ltWallC('#f2ead8', m); ctx.fillRect(400, 300, 120, 170); ctx.fillStyle = ltWallC('#a02a22', m); ctx.fillRect(400, 300, 120, 36); ctx.fillStyle = '#fff'; ctx.font = '800 22px Inter'; ctx.textAlign = 'center'; ctx.fillText('1919', 460, 326); ctx.fillStyle = 'rgba(40,30,30,0.55)'; for (let k = 0; k < 20; k++) ctx.fillRect(410 + (k % 5) * 21, 350 + Math.floor(k / 5) * 26, 12, 10);
        ctx.fillStyle = ltWallC('#3a2414', m); ctx.fillRect(1000, 300, 150, 190); ctx.fillStyle = ltWallC('#c8b89a', m); ctx.fillRect(1014, 314, 122, 162); ctx.fillStyle = ltWallC('#6a5a48', m); ellipse(ctx, 1060, 380, 22, 28); ctx.fill(); ellipse(ctx, 1100, 390, 18, 24); ctx.fill(); ctx.fillRect(1036, 410, 90, 66);
        // the electric pendant lamp (fabric shade), warm
        ltPendant(ctx, 400, -40, 160, t, o.lamp ?? 0.6, '#ffcf8a');
        // sun on the wall
        if (m.sun > 0.1) ttShaft(ctx, [[560, 200], [920, 200], [1200, FY + 300], [600, FY + 300]], '#ffe0a0', 0.09 * m.sun);
    });
    layer(ctx, cam, 0.8, () => {
        ctx.fillStyle = ltWallC('#6a4a30', m); ctx.fillRect(-1400, FY, 3900, 1600);
        for (let k = 0; k < 28; k++) { const yy = FY + Math.pow(k / 28, 1.6) * 1400; ctx.strokeStyle = 'rgba(30,18,10,0.6)'; ctx.lineWidth = 1 + k * 0.12; ctx.beginPath(); ctx.moveTo(-1400, yy); ctx.lineTo(2500, yy); ctx.stroke(); }
        ttGrime(ctx, -1400, FY, 3900, 1600, 0.5, 52, 1.2);
        // the stove at the right edge with a kettle steaming
        ctx.fillStyle = ltWallC('#2a2a2c', m); ctx.fillRect(980, FY - 460, 360, 480); ctx.fillStyle = ltWallC('#e8e4da', m); ctx.fillRect(1000, FY - 420, 320, 120); ctx.fillStyle = ltWallC('#1a1a1c', m); ctx.fillRect(980, FY - 480, 380, 30);
        ctx.fillStyle = lg(ctx, 1030, 0, 1130, 0, [[0, '#6a7a8a'], [0.5, '#b8c8d8'], [1, '#4a5a6a']]); ellipse(ctx, 1080, FY - 540, 60, 60); ctx.fill(); ctx.fillRect(1020, FY - 548, 120, 64); ttSmoke(ctx, t, 1030, FY - 600, '#ffffff', 0.18, 3, 6, 260, 0.5);
        ttPool(ctx, 700, FY + 200, 700, 160, '#ffd890', 0.18 * m.sun);
    });
}
// the kitchen table: a long checked cloth to the floor (front edge at y), crockery, bread, a lamp of light on it
function ltTable(ctx, t, x, y, w, m, o = {}) {
    ctx.save(); ctx.translate(x, y);
    ctx.fillStyle = ltWallC('#f2ece0', m); ctx.beginPath(); ctx.moveTo(-w / 2, -90); ctx.lineTo(w / 2, -90); ctx.lineTo(w / 2 + 40, 0); ctx.lineTo(-w / 2 - 40, 0); ctx.closePath(); ctx.fill();
    ctx.save(); ctx.clip(); ctx.fillStyle = ltWallC('#c86a5a', m); for (let k = -20; k < 20; k++) { ctx.globalAlpha = 0.35; ctx.fillRect(k * 60, -90, 26, 90); } ctx.fillRect(-w, -60, w * 2, 22); ctx.globalAlpha = 1; ctx.restore();
    ctx.fillStyle = lg(ctx, 0, 0, 0, 700, [[0, ltWallC('#ece4d4', m)], [1, ltWallC('#a89c88', m)]]); ctx.beginPath(); ctx.moveTo(-w / 2 - 40, 0); ctx.lineTo(w / 2 + 40, 0); ctx.lineTo(w / 2 + 60, 800); ctx.lineTo(-w / 2 - 60, 800); ctx.closePath(); ctx.fill();
    ctx.save(); ctx.clip(); ctx.fillStyle = ltWallC('#c86a5a', m); ctx.globalAlpha = 0.3; for (let k = -20; k < 20; k++) ctx.fillRect(k * 60, 0, 26, 800); for (let k = 0; k < 14; k++) ctx.fillRect(-w, k * 60, w * 2, 26); ctx.globalAlpha = 1;
    ctx.strokeStyle = 'rgba(60,40,30,0.25)'; ctx.lineWidth = 4; for (let k = 0; k < 9; k++) { const x0 = -w / 2 + k * w / 8; ctx.beginPath(); ctx.moveTo(x0, 0); ctx.quadraticCurveTo(x0 + 10, 400, x0 + (k - 4) * 6, 800); ctx.stroke(); }
    ctx.fillStyle = lg(ctx, 0, 0, 0, 60, [[0, 'rgba(0,0,0,0.3)'], [1, 'rgba(0,0,0,0)']]); ctx.fillRect(-w, 0, w * 2, 60); ctx.restore();
    ctx.restore();
}
// a loaf, a pie, a milk jug, plates: the family supper (drawn on the tabletop line)
function ltSupper(ctx, t, x, y, s, m, o = {}) {
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    // pie
    ctx.fillStyle = ltWallC('#e8e0d0', m); ctx.beginPath(); ctx.ellipse(0, 0, 120, 34, 0, 0, TAU); ctx.fill();
    ctx.fillStyle = lg(ctx, 0, -40, 0, 10, [[0, '#f0b860'], [1, '#b87030']]); ctx.beginPath(); ctx.ellipse(0, -14, 96, 30, 0, Math.PI, TAU); ctx.lineTo(96, -6); ctx.ellipse(0, -6, 96, 24, 0, 0, Math.PI); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = 'rgba(120,60,20,0.6)'; ctx.lineWidth = 3; for (let k = -3; k <= 3; k++) { ctx.beginPath(); ctx.moveTo(k * 24 - 20, -36); ctx.lineTo(k * 24 + 20, 4); ctx.stroke(); }
    if (o.steam !== false) ttSmoke(ctx, t, 0, -40, '#ffffff', 0.14, 5, 4, 140, 0.4);
    // loaf
    ctx.fillStyle = lg(ctx, -260, -60, -260, 0, [[0, '#d8904a'], [1, '#8a4a20']]); ctx.beginPath(); ctx.ellipse(-250, -26, 90, 44, -0.05, 0, TAU); ctx.fill(); ctx.strokeStyle = 'rgba(90,40,10,0.6)'; ctx.lineWidth = 4; for (let k = -2; k <= 2; k++) { ctx.beginPath(); ctx.moveTo(-250 + k * 30 - 10, -60); ctx.quadraticCurveTo(-250 + k * 30, -40, -250 + k * 30 + 10, -16); ctx.stroke(); }
    // milk jug
    ctx.fillStyle = lg(ctx, 200, 0, 280, 0, [[0, '#dcd8d0'], [0.5, '#ffffff'], [1, '#b8b4ac']]); ctx.beginPath(); ctx.moveTo(206, 0); ctx.quadraticCurveTo(196, -80, 214, -120); ctx.lineTo(276, -120); ctx.lineTo(292, -136); ctx.lineTo(284, -110); ctx.quadraticCurveTo(300, -60, 286, 0); ctx.closePath(); ctx.fill(); ctx.strokeStyle = ltWallC('#3a5a8a', m); ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(204, -60); ctx.lineTo(292, -60); ctx.stroke();
    ctx.restore();
}

// ---------------------------------------------------------------- a Toronto street, summer 1919
const LT_STREET = { floor: 1380 };
function ltBrickHouse(ctx, x, y, w, h, m, seed, o = {}) {
    const r = rngFrom(seed), br = ltWallC(['#9a4a36', '#8a4030', '#a8583e', '#7e4a3a'][seed % 4], m);
    ctx.fillStyle = br; ctx.fillRect(x, y - h, w, h);
    ctx.strokeStyle = 'rgba(40,14,8,0.25)'; ctx.lineWidth = 2; for (let yy = y - h; yy < y; yy += 12) { ctx.beginPath(); ctx.moveTo(x, yy); ctx.lineTo(x + w, yy); ctx.stroke(); }
    ttGrime(ctx, x, y - h, w, h, 0.35, 60 + seed, 1);
    // gable roof with fish-scale shingles and a white bargeboard
    ctx.fillStyle = ltWallC('#3e3a3c', m); ctx.beginPath(); ctx.moveTo(x - 20, y - h); ctx.lineTo(x + w / 2, y - h - w * 0.55); ctx.lineTo(x + w + 20, y - h); ctx.closePath(); ctx.fill();
    ctx.fillStyle = br; ctx.beginPath(); ctx.moveTo(x + 30, y - h); ctx.lineTo(x + w / 2, y - h - w * 0.44); ctx.lineTo(x + w - 30, y - h); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = ltWallC('#f2ece0', m); ctx.lineWidth = 10; ctx.beginPath(); ctx.moveTo(x + 10, y - h + 4); ctx.lineTo(x + w / 2, y - h - w * 0.5); ctx.lineTo(x + w - 10, y - h + 4); ctx.stroke();
    ctx.fillStyle = ltWallC('#f2ece0', m); ctx.fillRect(x + w / 2 - 34, y - h - w * 0.3, 68, 90); ctx.fillStyle = ltWallC('#34404a', m); ctx.fillRect(x + w / 2 - 24, y - h - w * 0.3 + 10, 48, 70);
    // windows (upper) with white trim, curtains glowing
    for (let k = 0; k < 2; k++) { const wx = x + w * (0.18 + k * 0.42), wy = y - h + 70; ctx.fillStyle = ltWallC('#f2ece0', m); ctx.fillRect(wx - 10, wy - 14, w * 0.24 + 20, 200); ctx.fillStyle = ltWallC('#3a4652', m); ctx.fillRect(wx, wy, w * 0.24, 170); ctx.fillStyle = ltWallC('#e8dcc0', m); ctx.fillRect(wx, wy, w * 0.07, 170); ctx.fillRect(wx + w * 0.17, wy, w * 0.07, 170); ctx.fillStyle = ltWallC('#f2ece0', m); ctx.fillRect(wx - 16, wy + 172, w * 0.24 + 32, 14); }
    // the porch: white posts, a roof, steps, a railing
    const py = y - 300; ctx.fillStyle = ltWallC('#f4f0e6', m); for (let k = 0; k < 4; k++) ctx.fillRect(x + 10 + k * (w - 40) / 3, py, 18, 300);
    ctx.fillStyle = ltWallC('#5a5a5e', m); ctx.fillRect(x - 10, py - 30, w + 20, 34); ctx.fillStyle = ltWallC('#f4f0e6', m); ctx.fillRect(x - 10, py, w + 20, 10);
    ctx.fillStyle = ltWallC('#f4f0e6', m); for (let k = 0; k < 18; k++) ctx.fillRect(x + 10 + k * (w - 20) / 18, y - 110, 6, 100); ctx.fillRect(x, y - 116, w, 10);
    ctx.fillStyle = ltWallC('#2e4a3a', m); ctx.fillRect(x + w * 0.62, py + 60, 80, 240); ctx.fillStyle = ltWallC('#c8a050', m); ellipse(ctx, x + w * 0.62 + 66, py + 180, 5, 5); ctx.fill();
}
function ltMaple(ctx, x, y, s, t, m, seed = 1) {
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s); const r = rngFrom(seed), sw = Math.sin(t * 0.9 + seed) * 6;
    ctx.fillStyle = ltWallC('#3a2a1e', m); ctx.beginPath(); ctx.moveTo(-26, 0); ctx.quadraticCurveTo(-18, -300, -40, -560); ctx.lineTo(40, -560); ctx.quadraticCurveTo(14, -300, 26, 0); ctx.fill();
    for (let i = 0; i < 46; i++) { const a = r() * TAU, d = r() * 300, cx = Math.cos(a) * d * 1.1 + sw * (1 - d / 300), cy = -720 + Math.sin(a) * d * 0.75; ctx.fillStyle = ltWallC(mix(mix('#2e5a24', '#6a9a3a', r()), '#a0b860', r() * 0.3), m); ellipse(ctx, cx, cy, 70 + r() * 60, 56 + r() * 40, r()); ctx.fill(); }
    ctx.fillStyle = 'rgba(255,240,180,0.18)'; for (let i = 0; i < 12; i++) { ellipse(ctx, 60 + r() * 200 + sw, -800 + r() * 260, 50, 30); ctx.fill(); }
    ctx.restore();
}
function ltStreet(ctx, t, cam, o = {}) {
    const m = ltMood(o), FY = o.floor ?? LT_STREET.floor;
    layer(ctx, cam, 0.35, () => {
        ctx.fillStyle = lg(ctx, 0, -600, 0, FY, [[0, '#6aa4dc'], [0.55, '#b8d8f0'], [1, '#f6e2b8']]); ctx.fillRect(-1600, -1400, 4300, FY + 1600);
        ttClouds(ctx, t, -800, 2000, -500, 500, '#ffffff', 0.75, 4, 11);
        glow(ctx, 900, 140, 600, '#fff2c8', 0.45 * m.sun);
        // the far skyline: a church spire, the hospital's tower, chimneys
        ctx.fillStyle = '#8a9ab0'; ctx.fillRect(160, 560, 60, 360); ctx.beginPath(); ctx.moveTo(150, 560); ctx.lineTo(190, 380); ctx.lineTo(230, 560); ctx.fill();
        for (let k = 0; k < 12; k++) { ctx.fillRect(-400 + k * 170, 700 + (k * 53 % 90), 150, 400); }
    });
    layer(ctx, cam, 0.6, () => {
        // telephone poles and wires
        for (const px of [-260, 820]) { ctx.fillStyle = '#4a3a2e'; ctx.fillRect(px, 120, 22, FY); ctx.fillRect(px - 80, 200, 182, 14); ctx.fillRect(px - 60, 260, 142, 12); }
        ctx.strokeStyle = 'rgba(40,36,40,0.7)'; ctx.lineWidth = 2.5; for (const [y0, sag] of [[204, 60], [264, 50], [214, 70]]) { ctx.beginPath(); ctx.moveTo(-1400, y0 + 40); ctx.quadraticCurveTo(-600, y0 + sag + 20, -250, y0); ctx.quadraticCurveTo(280, y0 + sag, 830, y0); ctx.quadraticCurveTo(1300, y0 + sag, 2400, y0 + 20); ctx.stroke(); }
        // the row of brick houses with porches
        for (let k = 0; k < 5; k++) ltBrickHouse(ctx, -700 + k * 430, FY - 120, 400, 640, m, k + (o.seed || 0));
        ltMaple(ctx, 120, FY - 100, 1.0, t, m, 3); ltMaple(ctx, 1000, FY - 110, 0.95, t, m, 8);
    });
    layer(ctx, cam, 0.85, () => {
        // lawns, the sidewalk, a picket fence, the road
        ctx.fillStyle = ltWallC('#5a8a3a', m); ctx.fillRect(-1400, FY - 140, 3900, 100); ctx.fillStyle = ltWallC('#d8d0c0', m); ctx.fillRect(-1400, FY - 40, 3900, 90); ctx.strokeStyle = 'rgba(80,70,60,0.35)'; ctx.lineWidth = 3; for (let x = -1400; x < 2500; x += 150) { ctx.beginPath(); ctx.moveTo(x, FY - 40); ctx.lineTo(x - 20, FY + 50); ctx.stroke(); }
        ctx.fillStyle = ltWallC('#f6f2e8', m); for (let x = -1400; x < 2500; x += 34) { ctx.beginPath(); ctx.moveTo(x, FY - 40); ctx.lineTo(x, FY - 150); ctx.lineTo(x + 10, FY - 166); ctx.lineTo(x + 20, FY - 150); ctx.lineTo(x + 20, FY - 40); ctx.fill(); } ctx.fillRect(-1400, FY - 130, 3900, 10); ctx.fillRect(-1400, FY - 80, 3900, 10);
        ctx.fillStyle = ltWallC('#8a7a62', m); ctx.fillRect(-1400, FY + 50, 3900, 1400); ttGrime(ctx, -1400, FY + 50, 3900, 1400, 0.6, 71, 1.5);
        ctx.fillStyle = ltWallC('#6a9a42', m); ctx.fillRect(-1400, FY + 50, 3900, 30);
        // the Model T at the kerb, far right
        if (o.car !== false) ltModelT(ctx, o.carX ?? 1180, FY + 150, 0.9, m);
        ttPool(ctx, 600, FY + 300, 900, 200, '#fff0c0', 0.2 * m.sun);
    });
}
function ltModelT(ctx, x, y, s, m) {
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s); contactShadow(ctx, 0, 6, 300, 0.5);
    ctx.fillStyle = ltWallC('#16181c', m); ctx.beginPath(); ctx.moveTo(-300, -80); ctx.lineTo(-300, -170); ctx.lineTo(-120, -180); ctx.lineTo(-100, -330); ctx.lineTo(160, -330); ctx.lineTo(180, -180); ctx.lineTo(300, -150); ctx.lineTo(300, -80); ctx.closePath(); ctx.fill();
    ctx.fillStyle = ltWallC('#3a4250', m); ctx.fillRect(-80, -310, 220, 110); ctx.fillStyle = ltWallC('#c8a050', m); ctx.fillRect(-300, -170, 26, 80);
    for (const wx of [-190, 200]) { ctx.fillStyle = '#0e0e10'; ellipse(ctx, wx, -50, 70, 70); ctx.fill(); ctx.strokeStyle = ltWallC('#c8b890', m); ctx.lineWidth = 4; for (let k = 0; k < 10; k++) { const a = k / 10 * TAU; ctx.beginPath(); ctx.moveTo(wx, -50); ctx.lineTo(wx + Math.cos(a) * 52, -50 + Math.sin(a) * 52); ctx.stroke(); } ctx.fillStyle = ltWallC('#c8b890', m); ellipse(ctx, wx, -50, 14, 14); ctx.fill(); }
    ctx.restore();
}

// ---------------------------------------------------------------- the laboratory, University of Toronto, winter night
function ltLab(ctx, t, cam, o = {}) {
    const FY = o.floor ?? 1300, m = LT_MOOD.night, lamp = o.lamp ?? 1, fl = 0.94 + 0.06 * Math.sin(t * 9) * Math.sin(t * 3.1);
    layer(ctx, cam, 0.6, () => {
        ctx.fillStyle = '#2a2018'; ctx.fillRect(-1400, -1200, 3900, FY + 1300);
        ctx.fillStyle = '#3a2c20'; for (let x = -1400; x < 2500; x += 160) { ctx.fillRect(x + 6, -1200, 148, FY + 1200); } ttGrime(ctx, -1400, -1200, 3900, FY + 1300, 0.5, 81, 1.2);
        // the snowy night window (right) and a blackboard with the pancreas sketched in chalk (left)
        ltSash(ctx, 720, 120, 300, 620, LT_MOOD.night, t, { view: (c, x, y, w, h) => { c.fillStyle = '#e8eeff'; ellipse(c, x + 200, y + 120, 26, 26); c.fill(); glow(c, x + 200, y + 120, 160, '#a9bcff', 0.4); ltWinterView(c, x, y, w, h, t, 12, 0.4); c.fillStyle = 'rgba(8,12,30,0.5)'; c.fillRect(x, y, w, h); }, frame: '#5a4a3a' });
        ctx.fillStyle = '#4a3624'; ctx.fillRect(-120, 140, 620, 420); ctx.fillStyle = '#1e2a24'; ctx.fillRect(-100, 160, 580, 380);
        ctx.strokeStyle = 'rgba(230,235,230,0.55)'; ctx.lineWidth = 4; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(-40, 340); ctx.bezierCurveTo(40, 250, 200, 300, 300, 290); ctx.bezierCurveTo(400, 280, 420, 340, 380, 360); ctx.bezierCurveTo(300, 380, 120, 420, -20, 390); ctx.closePath(); ctx.stroke();
        for (let k = 0; k < 9; k++) { ctx.beginPath(); ctx.arc(20 + k * 38, 330 + (k % 3) * 12, 6, 0, TAU); ctx.stroke(); }
        ctx.font = '600 26px Inter'; ctx.fillStyle = 'rgba(230,235,230,0.55)'; ctx.textAlign = 'left'; ctx.fillText('islets', 300, 440); ctx.beginPath(); ctx.moveTo(296, 430); ctx.lineTo(240, 362); ctx.stroke(); ctx.fillText('extract → blood sugar ↓', -60, 500);
        // shelves of bottles (amber, green, clear), glinting in the lamp
        for (let sh = 0; sh < 3; sh++) { const sy = 660 + sh * 150; ctx.fillStyle = '#1e1610'; ctx.fillRect(-200, sy, 1400, 14); const r = rngFrom(90 + sh);
            for (let x = -180; x < 1180; x += 50 + r() * 30) { const bh = 60 + r() * 70, bw = 26 + r() * 22, c = ['#8a5a20', '#3a6a4a', '#c8d8e0', '#6a2a2a'][Math.floor(r() * 4)]; ctx.fillStyle = col(c, 0.85); ctx.beginPath(); ctx.roundRect(x, sy - bh, bw, bh, 6); ctx.fill(); ctx.fillRect(x + bw * 0.3, sy - bh - 14, bw * 0.4, 16); ctx.fillStyle = '#efe6d0'; ctx.fillRect(x + 3, sy - bh * 0.6, bw - 6, bh * 0.25); ctx.fillStyle = 'rgba(255,240,200,0.45)'; ctx.fillRect(x + 4, sy - bh + 6, 4, bh - 12); } }
        // warm lamp pool on the wall
        ctx.save(); ctx.globalCompositeOperation = 'screen'; ctx.fillStyle = rg(ctx, 440, 900, 20, 900, [[0, `rgba(255,190,110,${0.38 * lamp * fl})`], [0.5, `rgba(200,120,60,${0.12 * lamp * fl})`], [1, 'rgba(0,0,0,0)']]); ctx.fillRect(-1400, -1200, 3900, 3200); ctx.restore();
        ctx.fillStyle = 'rgba(4,6,16,0.25)'; ctx.fillRect(-1400, -1200, 3900, FY + 1300);
    });
    layer(ctx, cam, 0.85, () => {
        // the workbench: dark wood top, glassware, a burner with a blue flame, a retort stand with a funnel, a rack of tubes
        ctx.fillStyle = '#1a120c'; ctx.fillRect(-1400, FY, 3900, 1600);
        ctx.fillStyle = lg(ctx, 0, FY - 30, 0, FY + 40, [[0, '#5a3e26'], [1, '#2a1c10']]); ctx.fillRect(-1400, FY - 30, 3900, 70);
        if (o.bench !== false) ltGlassware(ctx, t, o.benchX ?? 540, FY - 30, 1, o);
        ttPool(ctx, 460, FY + 10, 600, 90, '#ffb870', 0.35 * lamp * fl);
    });
    if (o.lampFG !== false) layer(ctx, cam, 1.0, () => { ltDeskLamp(ctx, o.lampX ?? 160, FY - 30, 1, t, lamp * fl); });
}
function ltDeskLamp(ctx, x, y, s, t, on) {
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    ctx.fillStyle = '#c8a050'; ctx.fillRect(-60, -16, 120, 16); ctx.fillRect(-6, -300, 12, 290);
    ctx.fillStyle = lg(ctx, -120, 0, 120, 0, [[0, '#0e3a24'], [0.5, '#2a7a4a'], [1, '#0a2a1a']]); ctx.beginPath(); ctx.moveTo(-130, -260); ctx.quadraticCurveTo(0, -340, 130, -260); ctx.lineTo(130, -244); ctx.lineTo(-130, -244); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#fff4d0'; ctx.fillRect(-120, -246, 240, 8); glow(ctx, 0, -230, 420, '#ffc070', 0.45 * on); glow(ctx, 0, -236, 80, '#ffffff', 0.5 * on);
    ctx.restore();
}
function ltGlassware(ctx, t, x, y, s, o = {}) {
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    // burner + flame + a flask boiling on a tripod
    ctx.fillStyle = '#6a6a72'; ctx.fillRect(-380, -90, 40, 90); ctx.fillRect(-400, -10, 80, 10);
    const fh = 50 + Math.sin(t * 23) * 4; ctx.fillStyle = 'rgba(90,140,255,0.7)'; ctx.beginPath(); ctx.moveTo(-376, -90); ctx.quadraticCurveTo(-360, -90 - fh, -344, -90); ctx.fill(); glow(ctx, -360, -110, 60, '#6a9aff', 0.5);
    ctx.strokeStyle = '#3a3a40'; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(-420, 0); ctx.lineTo(-400, -150); ctx.moveTo(-300, 0); ctx.lineTo(-320, -150); ctx.moveTo(-410, -150); ctx.lineTo(-310, -150); ctx.stroke();
    ltFlask(ctx, -360, -150, 1, '#e8c080', 0.55, t, { boil: 1 });
    // a funnel with filter paper on a retort stand, dripping into a beaker (the extract being filtered)
    ctx.strokeStyle = '#2a2a2e'; ctx.lineWidth = 8; ctx.beginPath(); ctx.moveTo(-150, 0); ctx.lineTo(-150, -420); ctx.stroke(); ctx.fillStyle = '#2a2a2e'; ctx.fillRect(-200, -10, 110, 12); ctx.fillRect(-150, -310, 110, 8);
    ctx.fillStyle = 'rgba(220,230,240,0.35)'; ctx.beginPath(); ctx.moveTo(-110, -330); ctx.lineTo(10, -330); ctx.lineTo(-38, -250); ctx.lineTo(-38, -200); ctx.lineTo(-62, -200); ctx.lineTo(-62, -250); ctx.closePath(); ctx.fill(); ctx.strokeStyle = 'rgba(240,250,255,0.8)'; ctx.lineWidth = 3; ctx.stroke();
    ctx.fillStyle = '#f4efe2'; ctx.beginPath(); ctx.moveTo(-100, -326); ctx.lineTo(0, -326); ctx.lineTo(-50, -262); ctx.closePath(); ctx.fill();
    ltBeaker(ctx, -50, 0, 1, '#f0c060', 0.35 + 0.05 * Math.sin(t), t);
    const dp = (t * 1.6) % 1; ctx.fillStyle = 'rgba(255,210,120,0.95)'; ellipse(ctx, -50, -196 + dp * 120, 5, 7); ctx.fill(); glow(ctx, -50, -196 + dp * 120, 22, '#ffc060', 0.6);
    // a rack of test tubes and a stack of journals, a microscope
    ctx.fillStyle = '#4a3020'; ctx.fillRect(80, -90, 200, 16); ctx.fillRect(80, -20, 200, 14); for (let k = 0; k < 6; k++) { ctx.fillStyle = 'rgba(220,230,240,0.4)'; ctx.fillRect(96 + k * 30, -170, 18, 150); ctx.fillStyle = col(['#e8c080', '#c84a2a', '#5a8ac8', '#e8c080', '#f0f0e8', '#c84a2a'][k], 0.85); ctx.fillRect(98 + k * 30, -80, 14, 56); }
    ctx.fillStyle = '#6a2a22'; ctx.fillRect(330, -60, 180, 60); ctx.fillStyle = '#2a3a5a'; ctx.fillRect(340, -110, 170, 50); ctx.fillStyle = '#e8e0c8'; ctx.fillRect(334, -64, 174, 6);
    ctx.fillStyle = '#1e1e22'; ctx.fillRect(560, -30, 120, 30); ctx.fillRect(610, -230, 24, 200); ctx.save(); ctx.translate(622, -230); ctx.rotate(-0.4); ctx.fillRect(-14, -120, 28, 150); ctx.fillStyle = '#c8a050'; ctx.fillRect(-16, -130, 32, 14); ctx.restore(); ctx.fillStyle = '#c8a050'; ellipse(ctx, 640, -120, 16, 16); ctx.fill();
    ctx.restore();
}
function ltFlask(ctx, x, y, s, liq, lvl, t, o = {}) {
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    const body = () => { ctx.beginPath(); ctx.moveTo(-16, -170); ctx.lineTo(-16, -110); ctx.lineTo(-70, -10); ctx.quadraticCurveTo(-76, 0, -60, 0); ctx.lineTo(60, 0); ctx.quadraticCurveTo(76, 0, 70, -10); ctx.lineTo(16, -110); ctx.lineTo(16, -170); ctx.closePath(); };
    ctx.save(); body(); ctx.clip(); ctx.fillStyle = col(liq, 0.75); ctx.fillRect(-80, -110 * lvl, 160, 120); if (o.boil) { ctx.fillStyle = 'rgba(255,255,255,0.6)'; const r = rngFrom(5); for (let k = 0; k < 10; k++) { const ph = (t * (1 + r()) + r()) % 1; ellipse(ctx, (r() - 0.5) * 90, -ph * 100 * lvl, 4, 4); ctx.fill(); } } ctx.restore();
    body(); ctx.strokeStyle = 'rgba(235,245,255,0.85)'; ctx.lineWidth = 3; ctx.stroke(); ctx.fillStyle = 'rgba(255,255,255,0.25)'; ctx.fillRect(-46, -60, 8, 50);
    ctx.restore();
}
function ltBeaker(ctx, x, y, s, liq, lvl, t) {
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    ctx.fillStyle = col(liq, 0.7); ctx.fillRect(-46, -120 * lvl, 92, 120 * lvl); glow(ctx, 0, -40, 90, liq, 0.25);
    ctx.strokeStyle = 'rgba(235,245,255,0.85)'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(-50, -130); ctx.lineTo(-46, 0); ctx.lineTo(46, 0); ctx.lineTo(50, -130); ctx.lineTo(58, -138); ctx.stroke();
    ctx.lineWidth = 1.5; for (let k = 1; k < 5; k++) { ctx.beginPath(); ctx.moveTo(-46, -k * 24); ctx.lineTo(-30, -k * 24); ctx.stroke(); }
    ctx.restore();
}

// ---------------------------------------------------------------- the hospital corridor
function ltCorridor(ctx, t, cam, o = {}) {
    const m = ltMood(o), FY = o.floor ?? 1350, vx = 540, vy = 760;
    layer(ctx, cam, 0.7, () => {
        // one-point perspective: white-tiled walls above a green band, frosted-glass doors, the bright window at the end
        ctx.fillStyle = ltWallC('#e4e0d4', m); ctx.fillRect(-1400, -1200, 3900, 3400);
        ctx.fillStyle = lg(ctx, 0, vy - 220, 0, vy + 220, [[0, '#f8f2e0'], [1, '#e8d8b0']]); ctx.fillRect(vx - 120, vy - 220, 240, 330); glow(ctx, vx, vy - 60, 500, m.key, 0.45);
        ctx.strokeStyle = ltWallC('#7a6a50', m); ctx.lineWidth = 8; ctx.strokeRect(vx - 120, vy - 220, 240, 330); ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(vx, vy - 220); ctx.lineTo(vx, vy + 110); ctx.moveTo(vx - 120, vy - 55); ctx.lineTo(vx + 120, vy - 55); ctx.stroke();
        // walls converge: draw the floor, ceiling and two walls as quads to the vanishing point
        const quad = (pts, c) => { ctx.fillStyle = c; ctx.beginPath(); pts.forEach((p, i) => i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])); ctx.closePath(); ctx.fill(); };
        quad([[-1400, -1200], [vx - 160, vy - 260], [vx - 160, vy + 150], [-1400, FY + 1400]], ltWallC('#d8d4c6', m));
        quad([[2500, -1200], [vx + 160, vy - 260], [vx + 160, vy + 150], [2500, FY + 1400]], ltWallC('#e2ded0', m));
        quad([[-1400, -1200], [2500, -1200], [vx + 160, vy - 260], [vx - 160, vy - 260]], ltWallC('#ece8dc', m));
        quad([[-1400, FY + 1400], [2500, FY + 1400], [vx + 160, vy + 150], [vx - 160, vy + 150]], ltWallC('#8a8070', m));
        // the green dado band on both walls
        const P_ = (x, y, k) => [lerp(x, vx, k), lerp(y, vy, k)];
        for (const sd of [-1, 1]) { const x0 = sd < 0 ? -1400 : 2500; ctx.fillStyle = ltWallC('#6f8c7a', m); ctx.beginPath(); ctx.moveTo(...P_(x0, FY - 500, 0)); ctx.lineTo(...P_(x0, FY - 500, 0.92)); ctx.lineTo(...P_(x0, FY + 1400, 0.92)); ctx.lineTo(...P_(x0, FY + 1400, 0)); ctx.closePath(); ctx.fill(); }
        // doors with frosted glass and ward numbers, receding
        for (const sd of [-1, 1]) for (let k = 0; k < 4; k++) { const k0 = 0.32 + k * 0.17, k1 = k0 + 0.07, x0 = sd < 0 ? -1400 : 2500, a = P_(x0, -200, k0), b = P_(x0, -200, k1), c = P_(x0, FY + 1400, k1), d = P_(x0, FY + 1400, k0);
            ctx.fillStyle = ltWallC('#6a4a2e', m); ctx.beginPath(); ctx.moveTo(...a); ctx.lineTo(...b); ctx.lineTo(...c); ctx.lineTo(...d); ctx.closePath(); ctx.fill();
            const ga = P_(x0, -60, k0 + 0.012), gb = P_(x0, -60, k1 - 0.012), gc = P_(x0, 600, k1 - 0.012), gd = P_(x0, 600, k0 + 0.012); ctx.fillStyle = ltWallC('#e8ecee', m); ctx.beginPath(); ctx.moveTo(...ga); ctx.lineTo(...gb); ctx.lineTo(...gc); ctx.lineTo(...gd); ctx.closePath(); ctx.fill(); }
        // ceiling lamps receding and the floor's long reflection of the window
        for (let k = 0; k < 4; k++) { const p = P_(540, -1000, 0.3 + k * 0.18); ctx.fillStyle = '#fff6dc'; ellipse(ctx, p[0], p[1], 50 * (1 - k * 0.2), 12 * (1 - k * 0.2)); ctx.fill(); glow(ctx, p[0], p[1] + 20, 200 * (1 - k * 0.2), '#ffe8b0', 0.25); }
        ctx.save(); ctx.globalCompositeOperation = 'screen'; ctx.fillStyle = lg(ctx, 0, vy + 150, 0, FY + 800, [[0, col(m.key, 0.35)], [1, col(m.key, 0)]]); ctx.beginPath(); ctx.moveTo(vx - 120, vy + 150); ctx.lineTo(vx + 120, vy + 150); ctx.lineTo(vx + 500, FY + 800); ctx.lineTo(vx - 500, FY + 800); ctx.closePath(); ctx.fill(); ctx.restore();
    });
}
// a wooden bench (side view) for the corridor
function ltBench(ctx, x, y, s, m) { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); contactShadow(ctx, 0, 4, 360, 0.45); ctx.fillStyle = ltWallC('#5a3a22', m); ctx.fillRect(-380, -200, 760, 30); ctx.fillRect(-380, -420, 760, 26); ctx.fillRect(-380, -340, 760, 22); for (const lx of [-340, 330]) ctx.fillRect(lx, -420, 24, 420); ctx.restore(); }

// ---------------------------------------------------------------- props: the syringe, the vial, the test tube, the scale, the tray
// a 1920s glass syringe (barrel with a metal finger flange, a plunger, a steel needle); fill 0..1 of amber-clear insulin
function ltSyringe(ctx, x, y, s, rot, fill, t, o = {}) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
    const L = 420, R = 34, pl = o.plunger ?? (1 - fill);
    // needle
    ctx.strokeStyle = lg(ctx, L / 2, -2, L / 2, 2, [[0, '#f0f4f8'], [1, '#8a9098']]); ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(L / 2 + 40, 0); ctx.lineTo(L / 2 + 40 + (o.needle ?? 190), 0); ctx.stroke();
    ctx.fillStyle = '#c8ccd2'; ctx.fillRect(L / 2, -12, 44, 24); ctx.fillStyle = '#9a9ea8'; ctx.fillRect(L / 2 + 30, -8, 14, 16);
    // barrel + liquid
    ctx.fillStyle = 'rgba(220,235,245,0.22)'; ctx.fillRect(-L / 2, -R, L, R * 2);
    const fx = lerp(L / 2, -L / 2, clamp(fill)); ctx.fillStyle = o.murky ? lg(ctx, 0, -R, 0, R, [[0, 'rgba(140,100,60,0.85)'], [1, 'rgba(80,54,26,0.92)']]) : lg(ctx, 0, -R, 0, R, [[0, 'rgba(255,220,140,0.75)'], [1, 'rgba(230,170,70,0.85)']]); ctx.fillRect(fx, -R + 3, L / 2 - fx, R * 2 - 6);
    if (o.murky) { const r = rngFrom(4); for (let k = 0; k < 12; k++) { const px = lerp(fx, L / 2, r()), py = (r() - 0.5) * R * 1.6; if (px < L / 2 - 4) { ctx.fillStyle = 'rgba(40,24,10,0.45)'; ellipse(ctx, px, py, 7, 4); ctx.fill(); } } }
    if (fill > 0.02 && !o.murky) glow(ctx, (fx + L / 2) / 2, 0, 140, '#ffc860', 0.25 * (o.glow ?? 1));
    ctx.strokeStyle = 'rgba(240,250,255,0.9)'; ctx.lineWidth = 3; ctx.strokeRect(-L / 2, -R, L, R * 2);
    ctx.strokeStyle = 'rgba(40,40,50,0.6)'; ctx.lineWidth = 2; for (let k = 1; k < 10; k++) { const xx = -L / 2 + k * L / 10; ctx.beginPath(); ctx.moveTo(xx, -R); ctx.lineTo(xx, -R + (k % 5 ? 12 : 22)); ctx.stroke(); }
    ctx.fillStyle = 'rgba(255,255,255,0.45)'; ctx.fillRect(-L / 2 + 10, -R + 6, L - 20, 6);
    // the plunger (from the back), a metal flange and thumb ring
    const px = lerp(-L / 2, L / 2 - 20, clamp(1 - pl)) ; ctx.fillStyle = '#2a2a30'; ctx.fillRect(px - 8, -R + 4, 16, R * 2 - 8);
    ctx.fillStyle = '#b8bcc4'; ctx.fillRect(px - L * 0.62, -10, L * 0.62, 20); ctx.fillStyle = '#d8dce2'; ctx.beginPath(); ctx.ellipse(px - L * 0.62, 0, 16, 34, 0, 0, TAU); ctx.fill();
    ctx.fillStyle = '#c8ccd4'; ctx.fillRect(-L / 2 - 14, -R - 30, 14, R * 2 + 60);
    ctx.restore();
}
function ltVial(ctx, x, y, s, t, o = {}) {
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    const lvl = o.level ?? 0.7, glowK = o.glow ?? 1;
    glow(ctx, 0, -110, 320, '#ffc860', 0.35 * glowK); glow(ctx, 0, -110, 120, '#fff0c0', 0.35 * glowK);
    ctx.fillStyle = 'rgba(220,235,245,0.18)'; ctx.beginPath(); ctx.roundRect(-70, -260, 140, 260, 16); ctx.fill();
    ctx.save(); ctx.beginPath(); ctx.roundRect(-70, -260, 140, 260, 16); ctx.clip(); ctx.fillStyle = lg(ctx, 0, -260 * lvl, 0, 0, [[0, 'rgba(255,226,150,0.85)'], [1, 'rgba(232,170,70,0.9)']]); ctx.fillRect(-70, -240 * lvl, 140, 240 * lvl);
    ctx.fillStyle = 'rgba(255,255,255,0.7)'; ctx.fillRect(-70, -240 * lvl, 140, 3); const r = rngFrom(4); for (let k = 0; k < 14; k++) { const ph = (t * 0.2 + r()) % 1; ctx.fillStyle = `rgba(255,250,220,${0.6 * Math.sin(ph * Math.PI)})`; ellipse(ctx, (r() - 0.5) * 110, -ph * 220 * lvl, 2.5, 2.5); ctx.fill(); } ctx.restore();
    ctx.strokeStyle = 'rgba(240,250,255,0.9)'; ctx.lineWidth = 3.5; ctx.beginPath(); ctx.roundRect(-70, -260, 140, 260, 16); ctx.stroke();
    ctx.fillStyle = '#7a1a1a'; ctx.fillRect(-46, -310, 92, 52); ctx.fillStyle = '#c8ccd2'; ctx.fillRect(-52, -268, 104, 14);
    if (o.label !== false) { ctx.fillStyle = '#f4ecd8'; ctx.fillRect(-60, -170, 120, 84); ctx.strokeStyle = '#7a1a1a'; ctx.lineWidth = 2; ctx.strokeRect(-54, -164, 108, 72); ctx.fillStyle = '#3a1a14'; ctx.textAlign = 'center'; ctx.font = '800 20px Inter'; ctx.fillText('INSULIN', 0, -134); ctx.font = '500 13px Inter'; ctx.fillText('Toronto · 1922', 0, -110); }
    ctx.fillStyle = 'rgba(255,255,255,0.4)'; ctx.fillRect(-58, -244, 10, 220);
    ctx.restore();
}
// Benedict's test: blue reagent; heated with sugary urine it turns green → orange → brick red (k 0..1)
function ltTestTube(ctx, x, y, s, k, t) {
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    const c = k < 0.5 ? mix('#3a7ad8', '#6aa040', k * 2) : mix('#6aa040', '#c8501e', (k - 0.5) * 2);
    ctx.fillStyle = 'rgba(220,235,245,0.2)'; ctx.beginPath(); ctx.moveTo(-26, -300); ctx.lineTo(-26, -30); ctx.arc(0, -30, 26, Math.PI, 0, true); ctx.lineTo(26, -300); ctx.closePath(); ctx.fill();
    ctx.save(); ctx.clip(); ctx.fillStyle = col(c, 0.9); ctx.fillRect(-30, -160, 60, 200); glow(ctx, 0, -70, 80, c, 0.35); ctx.restore();
    ctx.strokeStyle = 'rgba(240,250,255,0.9)'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(-26, -300); ctx.lineTo(-26, -30); ctx.arc(0, -30, 26, Math.PI, 0, true); ctx.lineTo(26, -300); ctx.stroke();
    ctx.fillStyle = 'rgba(255,255,255,0.45)'; ctx.fillRect(-18, -280, 6, 240);
    ctx.restore();
}
// the beam scale: a platform, a column, the sliding weight on the beam; the pointer settles at the reading
function ltScale(ctx, t, x, y, s, m, o = {}) {
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    contactShadow(ctx, 0, 4, 220, 0.5);
    ctx.fillStyle = ltWallC('#2a2a2e', m); ctx.beginPath(); ctx.roundRect(-200, -40, 400, 44, 8); ctx.fill(); ctx.fillStyle = ltWallC('#3e3e44', m); ctx.fillRect(-190, -52, 380, 16);
    ctx.fillStyle = lg(ctx, 150, 0, 190, 0, [[0, ltWallC('#3a3a40', m)], [0.5, ltWallC('#6a6a72', m)], [1, ltWallC('#2a2a30', m)]]); ctx.fillRect(150, -1080, 40, 1040);
    ctx.fillStyle = ltWallC('#c8a050', m); ctx.fillRect(-120, -1100, 420, 22); ctx.fillStyle = ltWallC('#2a2a2e', m); for (let k = 0; k < 15; k++) ctx.fillRect(-110 + k * 27, -1100, 3, 10);
    const pw = lerp(-100, 270, clamp(o.weight ?? 0.5)); ctx.fillStyle = ltWallC('#4a4a52', m); ctx.fillRect(pw - 18, -1116, 36, 52);
    ctx.save(); ctx.translate(300, -1090); ctx.rotate(o.tip ?? 0); ctx.fillStyle = ltWallC('#c8a050', m); ctx.fillRect(0, -6, 60, 12); ctx.restore();
    ctx.restore();
}
// the starvation-diet tray: a tiny portion on a large plate (boiled greens, a sliver of meat, a cup of clear tea)
function ltTray(ctx, t, x, y, s, m, o = {}) {
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    const show = o.show ?? 1;
    ctx.fillStyle = 'rgba(0,0,0,0.3)'; ctx.beginPath(); ctx.roundRect(-410, -250, 840, 520, 30); ctx.fill();
    ctx.fillStyle = lg(ctx, 0, -260, 0, 260, [[0, ltWallC('#c0c4cc', m)], [1, ltWallC('#8a8e98', m)]]); ctx.beginPath(); ctx.roundRect(-420, -260, 840, 520, 30); ctx.fill(); ctx.strokeStyle = ltWallC('#6a6e78', m); ctx.lineWidth = 6; ctx.stroke();
    // the big plate
    ctx.fillStyle = ltWallC('#f6f4ee', m); ellipse(ctx, -80, 0, 250, 210); ctx.fill(); ctx.strokeStyle = ltWallC('#3a5a8a', m); ctx.lineWidth = 6; ellipse(ctx, -80, 0, 226, 188); ctx.stroke(); ctx.fillStyle = ltWallC('#ece8e0', m); ellipse(ctx, -80, 0, 170, 140); ctx.fill();
    // the tiny portion, appearing item by item (show 0..1)
    if (show > 0.05) { ctx.fillStyle = ltWallC('#6a8a3a', m); for (let k = 0; k < 4; k++) { ellipse(ctx, -110 + k * 14, -10 + (k % 2) * 10, 20, 9, k * 0.7); ctx.fill(); } }
    if (show > 0.4) { ctx.fillStyle = ltWallC('#a86a5a', m); ctx.beginPath(); ctx.ellipse(-40, 26, 26, 10, 0.2, 0, TAU); ctx.fill(); }
    if (show > 0.7) { ctx.fillStyle = ltWallC('#e8d8a8', m); ellipse(ctx, -70, 40, 12, 8); ctx.fill(); }
    // the cup of clear tea and a spoon
    ctx.fillStyle = ltWallC('#f6f4ee', m); ellipse(ctx, 270, -90, 92, 80); ctx.fill(); ctx.fillStyle = ltWallC('#b88a4a', m); ellipse(ctx, 270, -90, 64, 54); ctx.fill(); ctx.fillStyle = 'rgba(255,255,255,0.35)'; ellipse(ctx, 250, -104, 22, 10); ctx.fill();
    ctx.strokeStyle = ltWallC('#c8ccd2', m); ctx.lineWidth = 10; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(220, 120); ctx.lineTo(360, 200); ctx.stroke(); ctx.fillStyle = ltWallC('#c8ccd2', m); ellipse(ctx, 200, 108, 26, 16, 0.5); ctx.fill();
    // a diet card: "Allen diet" with a calorie figure (the starvation diet of the time)
    ctx.save(); ctx.translate(250, 110); ctx.rotate(-0.08); ctx.fillStyle = '#f4ecd8'; ctx.fillRect(-90, -40, 170, 110); ctx.fillStyle = '#3a2a22'; ctx.textAlign = 'center'; ctx.font = '800 20px Inter'; ctx.fillText('DIET', -5, -10); ctx.font = '600 16px Inter'; ctx.fillText('450 cal / day', -5, 18); ctx.fillStyle = 'rgba(58,42,34,0.5)'; ctx.fillRect(-70, 34, 130, 3); ctx.fillRect(-70, 48, 100, 3); ctx.restore();
    ctx.restore();
}
