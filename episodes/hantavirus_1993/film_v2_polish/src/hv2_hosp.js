// ============================================================================
// HANTAVIRUS 1993 · V2 · the hospital (an Indian Health Service hospital, Gallup, New Mexico, May 1993), built the
// Tetanus way (tt_world.js ttRoomW / ttClinic): a lived-in room with grime and wear, motivated light (cold
// fluorescent troffers overhead, the green glow of the monitor, the corridor beyond), foreground layers and depth.
//   * hvICU(ctx, t, cam, o): the ICU bay: acoustic-tile ceiling with troffers, a pastel-print privacy curtain on its
//     track, the headwall (oxygen and suction outlets, a flowmeter with its float), a CRT monitor on an arm with a
//     live ECG and SpO2, an IV pole, a window with venetian blinds onto the night mesa, speckled vinyl floor.
//   * hvBed(...) + hvPatient(...): a raised hospital bed with rails, the patient semi-reclined (gown, blanket, the
//     clear oxygen mask, the IV line), drawn with the same face as the close-ups.
// ============================================================================
'use strict';
const HV_ROOM = { floor: 1500, wallTop: -40 };
// speckled vinyl-composition floor tiles (1990s hospital), one tile texture made once
function hvVCTTile() { return ttTex('hvvct', 256, 256, (x, w, h) => { x.fillStyle = '#b8b4a6'; x.fillRect(0, 0, w, h); const r = rngFrom(5);
    for (let k = 0; k < 2600; k++) { const c = r(); x.fillStyle = c < 0.4 ? 'rgba(90,86,80,0.5)' : c < 0.7 ? 'rgba(240,236,226,0.5)' : c < 0.85 ? 'rgba(120,130,110,0.45)' : 'rgba(150,120,100,0.4)'; x.fillRect(r() * w, r() * h, 1 + r() * 3, 1 + r() * 2); }
    x.strokeStyle = 'rgba(60,56,50,0.5)'; x.lineWidth = 2; x.strokeRect(0, 0, w, h); }); }
// a pastel geometric curtain print (teal, mauve, sand triangles and squiggles on cream)
function hvCurtainTile() { return ttTex('hvcurt', 200, 200, (x, w, h) => { x.fillStyle = '#e4dccc'; x.fillRect(0, 0, w, h); const r = rngFrom(9);
    for (let k = 0; k < 28; k++) { const px = r() * w, py = r() * h, s = 8 + r() * 16, c = ['#6aa8a4', '#b08aa8', '#d4b484', '#8aa4c8'][k % 4];
        x.fillStyle = col(c, 0.75); x.beginPath(); if (k % 3 === 0) { x.moveTo(px, py - s); x.lineTo(px + s, py + s); x.lineTo(px - s, py + s); } else if (k % 3 === 1) { x.rect(px - s * 0.5, py - s * 0.5, s, s); } else { x.ellipse(px, py, s * 0.6, s * 0.6, 0, 0, TAU); } x.fill();
        x.strokeStyle = col(c, 0.8); x.lineWidth = 2.5; x.beginPath(); x.moveTo(px - 20, py + 24); x.bezierCurveTo(px - 10, py + 14, px, py + 34, px + 20, py + 24); x.stroke(); } }); }
// the ECG trace (a pure function of t): a P-QRS-T complex per beat at the given heart rate
function hvECG(u) { const p = u % 1; if (p < 0.08) return 0.12 * Math.sin(p / 0.08 * Math.PI); if (p < 0.16) return 0; if (p < 0.18) return -0.15 * (p - 0.16) / 0.02; if (p < 0.21) return lerp(-0.15, 1, (p - 0.18) / 0.03); if (p < 0.24) return lerp(1, -0.35, (p - 0.21) / 0.03); if (p < 0.27) return lerp(-0.35, 0, (p - 0.24) / 0.03); if (p < 0.42) return 0; if (p < 0.56) return 0.25 * Math.sin((p - 0.42) / 0.14 * Math.PI); return 0; }
function hvMonitor(ctx, x, y, s, t, o = {}) {
    const hr = o.hr ?? 128, sp = o.spo2 ?? 84, alarm = o.alarm ?? 0;
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    // the arm from the wall
    ctx.fillStyle = '#8a8a84'; ctx.fillRect(130, -40, 26, 120); ctx.fillStyle = '#6a6a66'; ctx.fillRect(110, 70, 70, 26);
    // the beige CRT housing, deep at the back, a bevel around the glass
    ctx.fillStyle = lg(ctx, -190, 0, 190, 0, [[0, '#8a867a'], [0.4, '#d4cfbf'], [1, '#9a9688']]); ctx.beginPath(); ctx.roundRect(-190, -150, 380, 300, 18); ctx.fill();
    ctx.fillStyle = '#6a665c'; ctx.beginPath(); ctx.moveTo(-150, -150); ctx.lineTo(-110, -200); ctx.lineTo(120, -200); ctx.lineTo(150, -150); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#2a2a26'; ctx.beginPath(); ctx.roundRect(-160, -124, 290, 220, 26); ctx.fill();
    ctx.save(); ctx.beginPath(); ctx.roundRect(-150, -114, 270, 200, 30); ctx.clip();
    ctx.fillStyle = rg(ctx, -15, -14, 10, 200, [[0, '#0a1a14'], [1, '#020604']]); ctx.fillRect(-150, -114, 270, 200);
    // ECG (green), pleth (cyan), numbers
    const pts = n => { const a = []; for (let k = 0; k <= 120; k++) { const xx = -140 + k * 2.1, u = (t * hr / 60) - (120 - k) * 0.012; a.push([xx, n(u)]); } return a; };
    ctx.lineWidth = 2.4; ctx.strokeStyle = '#4af08a'; ctx.shadowColor = '#4af08a'; ctx.shadowBlur = 8; ctx.beginPath(); pts(u => -50 - hvECG(u) * 42).forEach(([a, b], k) => k ? ctx.lineTo(a, b) : ctx.moveTo(a, b)); ctx.stroke();
    ctx.strokeStyle = '#4ad8f0'; ctx.shadowColor = '#4ad8f0'; ctx.beginPath(); pts(u => 30 - Math.max(0, Math.sin(((u + 0.85) % 1) * Math.PI * 1.4)) * 26 * (0.6 + 0.4 * (1 - alarm))).forEach(([a, b], k) => k ? ctx.lineTo(a, b) : ctx.moveTo(a, b)); ctx.stroke();
    ctx.shadowBlur = 6; ctx.textAlign = 'right'; ctx.font = '800 34px Inter'; ctx.fillStyle = '#4af08a'; ctx.fillText(String(hr), 112, -60); ctx.font = '700 13px Inter'; ctx.fillText('HR', 112, -96);
    const blink = alarm > 0 && Math.floor(t * 2.5) % 2 === 0; ctx.font = '800 34px Inter'; ctx.fillStyle = blink ? '#ff5a46' : '#4ad8f0'; ctx.fillText(String(sp), 112, 26); ctx.font = '700 13px Inter'; ctx.fillText('SpO2', 112, -8);
    ctx.shadowBlur = 0;
    for (let yy = -114; yy < 90; yy += 3) { ctx.fillStyle = 'rgba(0,0,0,0.18)'; ctx.fillRect(-150, yy, 270, 1); }   // scanlines
    ctx.fillStyle = lg(ctx, -150, -114, 60, 60, [[0, 'rgba(255,255,255,0.12)'], [0.5, 'rgba(255,255,255,0.02)'], [1, 'rgba(255,255,255,0)']]); ctx.fillRect(-150, -114, 270, 200);   // glass reflection
    ctx.restore();
    // knobs, a speaker grille, a red alarm lamp
    for (let k = 0; k < 3; k++) { ctx.fillStyle = '#3a3a36'; ellipse(ctx, 156, -90 + k * 50, 12, 12); ctx.fill(); ctx.fillStyle = 'rgba(255,255,255,0.3)'; ellipse(ctx, 153, -93 + k * 50, 4, 4); ctx.fill(); }
    ctx.fillStyle = blink ? '#ff3a2a' : '#5a1a14'; ellipse(ctx, 156, 64, 9, 9); ctx.fill(); if (blink) glow(ctx, 156, 64, 60, '#ff3a2a', 0.6);
    ctx.restore();
    glow(ctx, x - 15 * s, y - 14 * s, 380 * s, '#3ae07a', 0.16);
}
function hvIVPole(ctx, x, y, s, t, o = {}) {
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    ctx.fillStyle = lg(ctx, -6, 0, 6, 0, [[0, '#7a7e84'], [0.5, '#e8ecf0'], [1, '#6a6e74']]); ctx.fillRect(-5, -1000, 10, 1000);
    ctx.strokeStyle = '#c8ccd0'; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(-70, -980); ctx.quadraticCurveTo(0, -1010, 70, -980); ctx.stroke();
    for (let k = 0; k < 5; k++) { ctx.strokeStyle = '#4a4e54'; ctx.lineWidth = 8; ctx.beginPath(); ctx.moveTo(0, -10); ctx.lineTo(Math.cos(k / 5 * TAU) * 80, 10 + Math.sin(k / 5 * TAU) * 14); ctx.stroke(); }
    // the bag: clear plastic, fluid level, printed label, the drip chamber with a falling drop
    ctx.save(); ctx.translate(-60, -960); ctx.fillStyle = 'rgba(220,235,240,0.35)'; ctx.beginPath(); ctx.roundRect(-46, 0, 92, 170, 16); ctx.fill(); ctx.strokeStyle = 'rgba(255,255,255,0.6)'; ctx.lineWidth = 2; ctx.stroke();
    ctx.fillStyle = 'rgba(200,225,235,0.45)'; ctx.beginPath(); ctx.roundRect(-42, 40, 84, 124, 12); ctx.fill(); ctx.fillStyle = '#f4f4ee'; ctx.fillRect(-30, 60, 60, 50); ctx.fillStyle = '#2a4a8a'; ctx.fillRect(-30, 60, 60, 12); ctx.fillStyle = '#5a5e64'; for (let k = 0; k < 3; k++) ctx.fillRect(-24, 80 + k * 9, 48 - k * 10, 4);
    ctx.fillStyle = 'rgba(220,235,240,0.5)'; ctx.fillRect(-10, 170, 20, 56); const dp = (t * 1.2) % 1; ctx.fillStyle = 'rgba(200,230,255,0.9)'; ellipse(ctx, 0, 180 + dp * 36, 4, 5); ctx.fill();
    ctx.strokeStyle = 'rgba(230,240,245,0.7)'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(0, 226); ctx.quadraticCurveTo(10, 600, o.toX ?? 200, o.toY ?? 700); ctx.stroke();
    ctx.restore(); ctx.restore();
}
// the ICU bay
function hvICU(ctx, t, cam, o = {}) {
    const FY = HV_ROOM.floor, night = o.night ?? 1, flick = 0.94 + 0.06 * (Math.sin(t * 47) > 0.96 ? 0 : 1);
    layer(ctx, cam, 0.75, () => {
        // ceiling: acoustic tiles in perspective, two troffers lit (cold), a sprinkler head
        ctx.fillStyle = '#c8c6bc'; ctx.fillRect(-1300, -1400, 3700, 1400 + 40);
        const vpx = 540, vpy = 200;
        ctx.strokeStyle = 'rgba(110,106,96,0.55)'; ctx.lineWidth = 3;
        for (let k = -8; k <= 8; k++) { ctx.beginPath(); ctx.moveTo(vpx + k * 120, 0); ctx.lineTo(vpx + k * 420, -1400); ctx.stroke(); }
        for (let k = 0; k < 7; k++) { const y = -Math.pow(k / 6, 1.6) * 1300 - 30; ctx.beginPath(); ctx.moveTo(-1300, y); ctx.lineTo(2400, y); ctx.stroke(); }
        ttGrime(ctx, -1300, -1400, 3700, 1440, 0.4, 31, 1.2);
        for (const [x, y, w, h] of [[380, -360, 320, 150], [300, -980, 480, 260]]) { ctx.fillStyle = col('#f4fbff', flick); ctx.fillRect(x, y, w, h); ctx.strokeStyle = '#9a9a94'; ctx.lineWidth = 6; ctx.strokeRect(x, y, w, h); ctx.lineWidth = 2; for (let k = 1; k < 6; k++) { ctx.beginPath(); ctx.moveTo(x + w * k / 6, y); ctx.lineTo(x + w * k / 6, y + h); ctx.stroke(); } glow(ctx, x + w / 2, y + h / 2, w * 1.4, '#e0f0ff', 0.45 * flick, 'screen'); }
        // back wall: pale institutional green above a chair rail, cream tiles below, a stainless kick plate
        ctx.fillStyle = lg(ctx, 0, 0, 0, FY, [[0, '#a8b8a4'], [1, '#8a9a88']]); ctx.fillRect(-1300, 0, 3700, FY);
        ttGrime(ctx, -1300, 0, 3700, FY, 0.7, 33, 1.1); ttGrime(ctx, -1300, 0, 3700, FY, 0.25, 34, 2.4);
        ctx.fillStyle = '#d8d2c0'; ctx.fillRect(-1300, 860, 3700, FY - 860); ctx.strokeStyle = 'rgba(120,116,100,0.5)'; ctx.lineWidth = 2; for (let y = 860; y < FY; y += 76) { ctx.beginPath(); ctx.moveTo(-1300, y); ctx.lineTo(2400, y); ctx.stroke(); } for (let x = -1300; x < 2400; x += 76) { ctx.beginPath(); ctx.moveTo(x, 860); ctx.lineTo(x, FY); ctx.stroke(); }
        ttGrime(ctx, -1300, 860, 3700, FY - 860, 0.5, 35, 1);
        ctx.fillStyle = lg(ctx, 0, 830, 0, 870, [[0, '#7a6a54'], [0.5, '#b8a888'], [1, '#5a4a3a']]); ctx.fillRect(-1300, 830, 3700, 36);   // chair rail
        ctx.fillStyle = lg(ctx, 0, FY - 60, 0, FY, [[0, '#8a8e90'], [0.5, '#d0d4d6'], [1, '#6a6e70']]); ctx.fillRect(-1300, FY - 60, 3700, 60);
        // the window with venetian blinds: the night mesa outside, slats tilted, a cold glow
        const wx = 700, wy = 150, ww = 420, wh = 560;
        ctx.fillStyle = '#4a4a44'; ctx.fillRect(wx - 20, wy - 20, ww + 40, wh + 40);
        ctx.save(); ctx.beginPath(); ctx.rect(wx, wy, ww, wh); ctx.clip();
        ctx.fillStyle = lg(ctx, 0, wy, 0, wy + wh, [[0, '#0a1230'], [0.7, '#2a3458'], [1, '#4a4060']]); ctx.fillRect(wx, wy, ww, wh);
        ctx.fillStyle = '#eef2fa'; ellipse(ctx, wx + 300, wy + 110, 26, 26); ctx.fill(); glow(ctx, wx + 300, wy + 110, 180, '#9ab0e0', 0.4);
        ctx.fillStyle = '#141a2c'; ctx.beginPath(); ctx.moveTo(wx, wy + wh); ctx.lineTo(wx, wy + 420); ctx.lineTo(wx + 90, wy + 420); ctx.lineTo(wx + 110, wy + 380); ctx.lineTo(wx + 260, wy + 380); ctx.lineTo(wx + 280, wy + 430); ctx.lineTo(wx + ww, wy + 440); ctx.lineTo(wx + ww, wy + wh); ctx.closePath(); ctx.fill();
        for (let k = 0; k < 12; k++) { ctx.fillStyle = `rgba(255,${200 + k * 4},150,0.8)`; ellipse(ctx, wx + 20 + hash(k) * 380, wy + 470 + hash(k + 9) * 60, 2.5, 2.5); ctx.fill(); }   // a few lights of town
        for (let y = wy; y < wy + wh; y += 22) { ctx.fillStyle = lg(ctx, 0, y, 0, y + 12, [[0, '#d8d4c8'], [1, '#8a867a']]); ctx.fillRect(wx, y, ww, 11); ctx.fillStyle = 'rgba(0,0,0,0.25)'; ctx.fillRect(wx, y + 11, ww, 2); }
        ctx.restore();
        ctx.strokeStyle = '#c8c4b4'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(wx + 60, wy); ctx.lineTo(wx + 60, wy + wh + 80); ctx.stroke();
        // the headwall: a beige service panel with outlets (green O2, white air, black vacuum), a flowmeter with a float,
        // a suction canister, the nurse-call cord, the bed light
        const hx = -150, hy = 380;
        ctx.fillStyle = lg(ctx, hx, 0, hx + 640, 0, [[0, '#b8b2a0'], [0.5, '#d4ceba'], [1, '#a8a290']]); ctx.fillRect(hx, hy, 640, 380); ctx.strokeStyle = 'rgba(80,76,64,0.5)'; ctx.lineWidth = 3; ctx.strokeRect(hx, hy, 640, 380);
        ttGrime(ctx, hx, hy, 640, 380, 0.4, 37, 0.8);
        for (const [ox, c] of [[60, '#2a8a4a'], [150, '#f0f0ec'], [240, '#1a1a1a'], [400, '#2a8a4a']]) { ctx.fillStyle = '#8a8676'; ctx.fillRect(hx + ox - 26, hy + 200, 52, 72); ctx.fillStyle = c; ellipse(ctx, hx + ox, hy + 236, 18, 18); ctx.fill(); ctx.fillStyle = '#2a2a26'; ellipse(ctx, hx + ox, hy + 236, 6, 6); ctx.fill(); }
        // flowmeter (clear tube, the float riding high), green knob
        ctx.fillStyle = '#c8ccd0'; ctx.fillRect(hx + 40, hy + 40, 44, 150); ctx.fillStyle = 'rgba(220,240,250,0.8)'; ctx.fillRect(hx + 48, hy + 50, 28, 120); const fl = 0.75 + 0.03 * Math.sin(t * 3); ctx.fillStyle = '#1a1a1a'; ellipse(ctx, hx + 62, hy + 170 - fl * 110, 10, 10); ctx.fill();
        ctx.strokeStyle = 'rgba(60,60,60,0.5)'; ctx.lineWidth = 1.5; for (let k = 0; k < 10; k++) { ctx.beginPath(); ctx.moveTo(hx + 48, hy + 60 + k * 11); ctx.lineTo(hx + 58, hy + 60 + k * 11); ctx.stroke(); }
        ctx.fillStyle = '#2a8a4a'; ellipse(ctx, hx + 62, hy + 30, 18, 14); ctx.fill();
        // suction canister
        ctx.fillStyle = 'rgba(210,225,230,0.7)'; ctx.beginPath(); ctx.roundRect(hx + 470, hy + 120, 90, 170, 12); ctx.fill(); ctx.fillStyle = 'rgba(200,180,140,0.5)'; ctx.fillRect(hx + 474, hy + 230, 82, 56); ctx.fillStyle = '#3a3a36'; ctx.fillRect(hx + 466, hy + 110, 98, 20);
        // the bed light (warm) and its pool on the wall
        ctx.fillStyle = '#d8d2bc'; ctx.fillRect(hx + 120, hy - 60, 400, 40); ctx.save(); ctx.globalCompositeOperation = 'screen'; ctx.fillStyle = rg(ctx, hx + 320, hy - 20, 10, 520, [[0, 'rgba(255,220,160,0.35)'], [1, 'rgba(0,0,0,0)']]); ctx.fillRect(hx - 400, hy - 600, 1400, 1400); ctx.restore();
        // the curtain track on the ceiling line and a notice board
        ctx.fillStyle = '#e8e4d8'; ctx.fillRect(-300, 240, 160, 210); ctx.fillStyle = '#3a3a3a'; for (let k = 0; k < 7; k++) ctx.fillRect(-284, 270 + k * 24, 100 + hash(k) * 30, 6); ctx.fillStyle = '#c84a3a'; ctx.fillRect(-284, 250, 60, 10);
        // the cold fluorescent wash from above, the corner shadows
        ctx.fillStyle = lg(ctx, 0, -200, 0, FY, [[0, 'rgba(220,240,255,0.1)'], [1, 'rgba(0,10,30,0.25)']]); ctx.fillRect(-1300, -200, 3700, FY + 200);
        ctx.fillStyle = `rgba(6,10,26,${0.25 * night})`; ctx.fillRect(-1300, -1400, 3700, FY + 1400);
    });
    layer(ctx, cam, 1.0, () => {
        // the speckled floor in perspective (rows of tiles), reflections of the troffers
        const tile = hvVCTTile();
        for (let k = 0; k < 18; k++) { const u0 = k / 18, u1 = (k + 1) / 18, y0 = FY + Math.pow(u0, 1.7) * 900, y1 = FY + Math.pow(u1, 1.7) * 900, th = y1 - y0;
            const tw = th * 2.4; for (let x = -1300 - ((k * 37) % tw); x < 2400; x += tw) ctx.drawImage(tile, x, y0, tw + 1, th + 1); }
        ttGrime(ctx, -1300, FY, 3700, 900, 0.5, 39, 1.3);
        ctx.save(); ctx.globalCompositeOperation = 'screen'; ctx.fillStyle = rg(ctx, 540, FY + 300, 10, 520, [[0, 'rgba(220,240,255,0.22)'], [1, 'rgba(0,0,0,0)']]); ctx.fillRect(-400, FY, 1900, 900); ctx.restore();
        ctx.fillStyle = `rgba(6,10,26,${0.22 * night})`; ctx.fillRect(-1300, FY, 3700, 900);
    });
}
// the privacy curtain hanging from its ceiling track: deep pleats, the print, light through the fabric
function hvPrivacyCurtain(ctx, x0, x1, y0, y1, t, o = {}) {
    const n = Math.round((x1 - x0) / 46), sway = fbm(t * 0.5, 3) * 8, tile = hvCurtainTile();
    ctx.save();
    ctx.fillStyle = '#9a9a94'; ctx.fillRect(x0 - 20, y0 - 16, x1 - x0 + 40, 12);
    const path = () => { ctx.beginPath(); ctx.moveTo(x0, y0); for (let k = 0; k <= n; k++) ctx.lineTo(lerp(x0, x1, k / n), y0 + (k % 2) * 6); ctx.lineTo(x1 + sway, y1); for (let k = n; k >= 0; k--) ctx.lineTo(lerp(x0, x1, k / n) + sway * (k / n), y1 + Math.sin(k * 1.7) * 12); ctx.closePath(); };
    path(); ctx.clip();
    ctx.fillStyle = ctx.createPattern(tile, 'repeat'); ctx.fillRect(x0 - 50, y0 - 50, x1 - x0 + 100, y1 - y0 + 100);
    for (let k = 0; k < n; k++) { const xa = lerp(x0, x1, k / n), xb = lerp(x0, x1, (k + 1) / n), sw = sway * k / n;   // pleats: shade then highlight across each fold
        ctx.fillStyle = lg(ctx, xa, 0, xb, 0, [[0, 'rgba(30,30,40,0.42)'], [0.45, 'rgba(255,255,255,0.12)'], [0.6, 'rgba(255,255,255,0.18)'], [1, 'rgba(30,30,40,0.35)']]); ctx.beginPath(); ctx.moveTo(xa, y0); ctx.lineTo(xb, y0); ctx.lineTo(xb + sw, y1 + 20); ctx.lineTo(xa + sw, y1 + 20); ctx.closePath(); ctx.fill(); }
    ctx.fillStyle = lg(ctx, 0, y0, 0, y1, [[0, `rgba(20,20,40,${o.dark ?? 0.25})`], [0.5, 'rgba(0,0,0,0)'], [1, `rgba(10,10,20,${(o.dark ?? 0.25) + 0.15})`]]); ctx.fillRect(x0 - 50, y0, x1 - x0 + 100, y1 - y0 + 40);
    ctx.restore();
    // the mesh band at the top and the hooks
    ctx.fillStyle = 'rgba(240,240,236,0.7)'; ctx.fillRect(x0, y0 - 4, x1 - x0, 50); ctx.strokeStyle = 'rgba(120,120,116,0.5)'; ctx.lineWidth = 1.5; for (let x = x0; x < x1; x += 10) { ctx.beginPath(); ctx.moveTo(x, y0 - 4); ctx.lineTo(x + 10, y0 + 46); ctx.moveTo(x + 10, y0 - 4); ctx.lineTo(x, y0 + 46); ctx.stroke(); }
}
// the bed: a raised head section, side rails, white sheets and a pale blue thermal blanket (returns the pillow anchor)
function hvBed(ctx, x, y, s, t, o = {}) {
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    contactShadow(ctx, 0, 40, 700, 0.6);
    // frame and wheels
    ctx.fillStyle = '#6a6e72'; ctx.fillRect(-620, -40, 1240, 40); for (const wx of [-560, 540]) { ctx.fillStyle = '#2a2a2c'; ellipse(ctx, wx, 30, 30, 30); ctx.fill(); ctx.fillStyle = '#8a8a8a'; ellipse(ctx, wx, 30, 10, 10); ctx.fill(); }
    // the mattress: the head section raised (to -60 degrees), the rest flat
    const hd = o.head ?? 0.55;
    ctx.save(); ctx.translate(-300, -120); ctx.rotate(-hd);
    ctx.fillStyle = lg(ctx, 0, -60, 0, 60, [[0, '#f4f4f0'], [1, '#b8bcc0']]); ctx.beginPath(); ctx.roundRect(-480, -60, 500, 110, 30); ctx.fill();
    ctx.restore();
    ctx.fillStyle = lg(ctx, 0, -180, 0, -60, [[0, '#f4f4f0'], [1, '#a8acb2']]); ctx.beginPath(); ctx.roundRect(-320, -180, 940, 130, 30); ctx.fill();
    // the side rail (chrome tubes) in front
    ctx.restore();
    return { pillow: [x + (-300 - 420 * Math.cos(hd)) * s, y + (-120 - 420 * Math.sin(hd)) * s], head: hd };
}
// the patient on the bed: pillow, the head (hvFace with the gown bust, rotated with the raised mattress), the blanket over
// the body, an arm on the blanket with the IV taped, the oxygen mask
function hvPatient(ctx, x, y, s, P, ex, Lt, t, o = {}) {
    const B = hvBed(ctx, x, y, s, t, o), hd = B.head, [px, py] = B.pillow;
    // pillow
    ctx.save(); ctx.translate(px + 40 * s, py + 30 * s); ctx.rotate(-hd + Math.PI / 2 - 0.1); ctx.fillStyle = rg(ctx, -20, -20, 10, 200, [[0, '#ffffff'], [1, '#b8bcc4']]); ellipse(ctx, 0, 0, 190 * s, 110 * s); ctx.fill(); ctx.restore();
    // the head + gown bust (rotated: the bust lies along the raised mattress)
    const hs = (o.hs ?? 0.62) * s, ang = -(Math.PI / 2 - hd) + 0.05;
    ctx.save(); ctx.translate(px + 120 * s, py + 40 * s); ctx.rotate(ang);
    hvFace(ctx, 0, 0, hs, Object.assign({}, P, { top: 'gown' }), Object.assign({ o2: 1 }, ex), Lt, t);
    ctx.restore();
    // the blanket: over the chest and the legs (folds, a hem), with the near arm on top
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    const br = Math.sin(t * (o.rate ?? 3.4)) * 6 * (o.breathK ?? 1);
    const bl = () => { ctx.beginPath(); ctx.moveTo(-430, -330 - br); ctx.quadraticCurveTo(-200, -290 - br, -60, -250); ctx.quadraticCurveTo(200, -230, 400, -210); ctx.quadraticCurveTo(560, -200, 640, -150); ctx.lineTo(650, -40); ctx.lineTo(-330, -40); ctx.lineTo(-470, -170); ctx.closePath(); };
    bl(); ctx.fillStyle = lg(ctx, 0, -330, 0, -40, [[0, '#c8d8e8'], [1, '#7a8aa0']]); ctx.fill();
    ctx.save(); bl(); ctx.clip(); ctx.strokeStyle = 'rgba(60,70,90,0.3)'; ctx.lineWidth = 3; for (let k = 0; k < 40; k++) { ctx.beginPath(); ctx.moveTo(-500 + k * 30, -360); ctx.lineTo(-500 + k * 30 + 40, -20); ctx.stroke(); }   // thermal weave
    ctx.strokeStyle = 'rgba(40,50,70,0.35)'; ctx.lineWidth = 6; for (const [a, b, c, d] of [[-300, -280, -100, -120], [0, -240, 160, -90], [260, -220, 420, -80], [-120, -260, 40, -60]]) { ctx.beginPath(); ctx.moveTo(a, b); ctx.quadraticCurveTo((a + c) / 2 + 30, (b + d) / 2, c, d); ctx.stroke(); }
    ctx.restore();
    ctx.fillStyle = '#f2f2ee'; ctx.beginPath(); ctx.moveTo(-440, -336 - br); ctx.quadraticCurveTo(-200, -296 - br, -60, -256); ctx.lineTo(-50, -226); ctx.quadraticCurveTo(-200, -266 - br, -450, -300 - br); ctx.closePath(); ctx.fill();   // the sheet turned over the blanket
    // the near arm lying on the blanket: gown sleeve, forearm, hand, IV cannula and tape
    if (o.arm !== false) { const S = P.skin;
        ctx.fillStyle = '#a8c0d0'; tube(ctx, -330, -300, -150, -230, 44, 40, 2, 1); ctx.fill();
        ctx.fillStyle = lg(ctx, 0, -260, 0, -200, [[0, S.light], [1, shade(S.base, 0.3)]]); tube(ctx, -150, -234, 60, -214, 32, 24, 3, -1); ctx.fill(); ctx.strokeStyle = col(S.dark, 0.5); ctx.lineWidth = 2; ctx.stroke();
        ttHand(ctx, 110, -214, 0.42, -Math.PI / 2 + 0.1, 1, S, Lt, { arm: false, curl: o.curl ?? 0.45, back: true });
        ctx.fillStyle = 'rgba(250,250,245,0.9)'; ctx.save(); ctx.translate(10, -222); ctx.rotate(0.08); ctx.fillRect(-26, -16, 52, 30); ctx.restore(); ctx.fillStyle = '#e8c040'; ellipse(ctx, 20, -224, 8, 6); ctx.fill();
        ctx.strokeStyle = 'rgba(230,240,245,0.75)'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(26, -224); ctx.quadraticCurveTo(200, -300, o.ivX ?? 420, -700); ctx.stroke(); }
    // the side rail in front
    ctx.strokeStyle = lg(ctx, 0, -260, 0, -140, [[0, '#f0f4f8'], [1, '#6a7078']]); ctx.lineWidth = 14; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(-200, -150); ctx.lineTo(300, -150); ctx.moveTo(-200, -230); ctx.lineTo(300, -230); for (const xx of [-200, -40, 140, 300]) { ctx.moveTo(xx, -150); ctx.lineTo(xx, -230); } ctx.stroke();
    ctx.restore();
    return B;
}
