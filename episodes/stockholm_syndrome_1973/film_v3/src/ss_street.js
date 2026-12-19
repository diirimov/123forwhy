// ============================================================================
// STOCKHOLM SYNDROME — 1973 · Norrmalmstorg on the morning of 23 August 1973, built in metres (cvCam / cvP; the camera
// looks north up the street toward the square; nothing nearer than Z = 0.5 is drawn).
//   - the Kreditbanken building closing the view at Z = 62: pale stone, five storeys, arched ground floor, the brass
//     letters over the entrance
//   - left (X = -8): a row of older stucco houses, shops at the ground floor with canvas awnings and enamel signs
//   - right (X = 10 .. 26): the square itself, lindens, a newspaper kiosk, a lamp post; the facades beyond it
//   - the street: asphalt with white dashes, kerbs, sidewalks of granite slabs; cobbles on the square
//   - a cross street at Z = 14 .. 19 with the period traffic (boxy saloons, right-hand traffic since 1967)
//   - the low morning sun from the east (screen right), long soft shadows toward the left
// Generic shop words only (KONDITORI, TOBAK, UR & GULD, BLOMMOR, KAFÉ, TIDNINGAR); the bank's name is historical.
// ============================================================================
'use strict';
const SS_ST = { sun: '#ffe2b0', shade: '#5a5a78', sky: ['#7aa4d0', '#b0cce4', '#f2e0c4'] };
function ssSP(C, X, Y, Z) { return cvP(C, X, Y, Z); }
// a facade on the plane X = xw (a side street wall) from z0 to z1, height h; windows in floors; a shop front below
function ssSideFacade(ctx, C, xw, z0, z1, h, o) {
    const sd = Math.sign(xw - C.X) || 1, Q = pts => cvQuad(ctx, C, pts);
    Q([[xw, 0, z0], [xw, h, z0], [xw, h, z1], [xw, 0, z1]]); { const a = cvP(C, xw, 1, z0), b = cvP(C, xw, 1, z1); ctx.fillStyle = lg(ctx, a[0], 0, b[0], 0, [[0, col(mix(o.col, '#000000', o.lit ? 0.05 : 0.3))], [1, col(mix(o.col, SS_ST.sky[2], 0.35))]]); ctx.fill(); }
    // the cornice and the roof edge
    Q([[xw, h - 0.5, z0], [xw, h, z0], [xw, h, z1], [xw, h - 0.5, z1]]); ctx.fillStyle = col(mix(o.col, '#000000', 0.25)); ctx.fill();
    // windows: floors from 3.8 m, every 3 m; bays every o.bay metres
    const bay = o.bay || 2.2;
    for (let y = 3.8; y < h - 1.5; y += 3.0) for (let z = z0 + bay * 0.5; z < z1 - 0.6; z += bay) { if (z - C.near < 0) continue;
        Q([[xw, y, z - 0.45], [xw, y + 1.7, z - 0.45], [xw, y + 1.7, z + 0.45], [xw, y, z + 0.45]]); ctx.fillStyle = col(mix('#3a4458', SS_ST.sky[1], 0.25 + 0.2 * hash(z * 7 + y))); ctx.fill();
        Q([[xw, y - 0.12, z - 0.55], [xw, y, z - 0.55], [xw, y, z + 0.55], [xw, y - 0.12, z + 0.55]]); ctx.fillStyle = col(mix(o.col, '#ffffff', 0.3)); ctx.fill();
        Q([[xw, y + 1.7, z - 0.55], [xw, y + 1.95, z - 0.55], [xw, y + 1.95, z + 0.55], [xw, y + 1.7, z + 0.55]]); ctx.fillStyle = col(mix(o.col, '#000000', 0.15)); ctx.fill(); }
    // the shop front: dark glass, a frame, the awning projecting into the street, an enamel sign above
    Q([[xw, 0.3, z0 + 0.4], [xw, 2.8, z0 + 0.4], [xw, 2.8, z1 - 0.4], [xw, 0.3, z1 - 0.4]]); ctx.fillStyle = col(mix('#2a2a30', SS_ST.sky[1], 0.2)); ctx.fill();
    if (o.sign) { const a = cvP(C, xw, 3.3, (z0 + z1) / 2), q = C.f / ((z0 + z1) / 2); ctx.save(); ctx.translate(a[0], a[1]); ctx.transform(1, sd * -0.0, 0, 1, 0, 0); const w = (z1 - z0) * q * 0.22; ctx.fillStyle = o.signBg || '#1e2a3a'; ctx.fillRect(-w, -q * 0.3, w * 2, q * 0.6); ctx.fillStyle = '#f2e6c8'; ctx.font = `800 ${Math.max(6, q * 0.34)}px Inter`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(o.sign, 0, 0); ctx.restore(); }
    if (o.awning) { const ax = xw - sd * 1.3; Q([[xw, 2.9, z0 + 0.5], [ax, 2.4, z0 + 0.5], [ax, 2.4, z1 - 0.5], [xw, 2.9, z1 - 0.5]]); ctx.fillStyle = o.awning; ctx.fill();
        ctx.save(); ctx.clip(); ctx.strokeStyle = 'rgba(255,240,220,0.45)'; ctx.lineWidth = Math.max(1, C.f * 0.12 / z1); for (let z = z0 + 0.6; z < z1 - 0.5; z += 0.5) { const p = cvP(C, xw, 2.9, z), q2 = cvP(C, ax, 2.4, z); ctx.beginPath(); ctx.moveTo(p[0], p[1]); ctx.lineTo(q2[0], q2[1]); ctx.stroke(); } ctx.restore();
        Q([[ax, 2.4, z0 + 0.5], [ax, 2.15, z0 + 0.5], [ax, 2.15, z1 - 0.5], [ax, 2.4, z1 - 0.5]]); ctx.fillStyle = col(mix(o.awning, '#000000', 0.25)); ctx.fill(); }
}
// a facade facing the lens at depth Z, x0..x1, height h, floors of windows; o.arch makes the ground floor arched
function ssFrontFacade(ctx, C, Z, x0, x1, h, o) {
    const a = cvP(C, x0, h, Z), b = cvP(C, x1, 0, Z), q = C.f / Z;
    ctx.fillStyle = lg(ctx, a[0], 0, b[0], 0, [[0, col(mix(o.col, SS_ST.shade, 0.25))], [1, col(o.col)]]); ctx.fillRect(a[0], a[1], b[0] - a[0], b[1] - a[1]);
    ctx.fillStyle = col(mix(o.col, '#000000', 0.25)); ctx.fillRect(a[0], a[1], b[0] - a[0], q * 0.5);
    const bay = o.bay || 2.4; for (let y = 4.4; y < h - 1.6; y += 3.1) for (let x = x0 + bay * 0.5; x < x1 - 0.5; x += bay) { const p = cvP(C, x - 0.5, y + 1.8, Z); ctx.fillStyle = col(mix('#3a4458', SS_ST.sky[1], 0.25 + 0.25 * hash(x * 3 + y))); ctx.fillRect(p[0], p[1], q * 1.0, q * 1.8); ctx.fillStyle = col(mix(o.col, '#ffffff', 0.35)); ctx.fillRect(p[0] - q * 0.1, p[1] + q * 1.8, q * 1.2, q * 0.12); }
    if (o.arch) for (let x = x0 + 1.6; x < x1 - 1; x += 3.2) { const p = cvP(C, x - 0.9, 3.4, Z); ctx.fillStyle = col(mix('#2a2a30', SS_ST.sky[1], 0.15)); ctx.beginPath(); ctx.moveTo(p[0], p[1] + q * 3.4); ctx.lineTo(p[0], p[1] + q * 0.9); ctx.arc(p[0] + q * 0.9, p[1] + q * 0.9, q * 0.9, Math.PI, TAU); ctx.lineTo(p[0] + q * 1.8, p[1] + q * 3.4); ctx.closePath(); ctx.fill(); }
    if (o.letters) { const p = cvP(C, (x0 + x1) / 2, 4.1, Z); ctx.font = `800 ${Math.round(q * 0.7)}px Inter`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = 'rgba(40,24,10,0.4)'; ctx.fillText(o.letters, p[0] + q * 0.04, p[1] + q * 0.05); ctx.fillStyle = lg(ctx, 0, p[1] - q * 0.35, 0, p[1] + q * 0.35, [[0, '#fff0b8'], [0.5, '#c8963a'], [1, '#7a5420']]); ctx.fillText(o.letters, p[0], p[1]); }
    if (o.roof) { const p = cvP(C, (x0 + x1) / 2, h + 1.15, Z), fs = Math.round(q * 1.8); ctx.font = `900 ${fs}px Inter`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; const w = ctx.measureText(o.roof).width;
        ctx.strokeStyle = 'rgba(50,46,44,0.85)'; ctx.lineWidth = Math.max(1, q * 0.07); ctx.beginPath(); for (let k = 0; k <= 10; k++) { const x = p[0] - w / 2 + w * k / 10; ctx.moveTo(x, a[1]); ctx.lineTo(x, p[1]); } ctx.moveTo(p[0] - w / 2, p[1] + fs * 0.42); ctx.lineTo(p[0] + w / 2, p[1] + fs * 0.42); ctx.stroke();
        ctx.fillStyle = 'rgba(30,20,10,0.45)'; ctx.fillText(o.roof, p[0] + q * 0.1, p[1] + q * 0.1); ctx.fillStyle = lg(ctx, 0, p[1] - fs / 2, 0, p[1] + fs / 2, [[0, '#fff4d0'], [1, '#e8c070']]); ctx.fillText(o.roof, p[0], p[1]); }
}
// a 1970s saloon in side view (a boxy Swedish-looking four-door, generic): unit = metres at the car's depth (q px/m);
// dir +1 drives right; o.col body colour
function ssCar70(ctx, x, y, q, dir, o = {}) {
    const c = o.col || '#c8782a', L = 4.6;
    ctx.save(); ctx.translate(x, y); ctx.scale(q * dir, q);
    contactShadow(ctx, 0, 0, 2.6, 0.45);
    ctx.fillStyle = lg(ctx, 0, -1.45, 0, -0.25, [[0, col(mix(c, '#ffffff', 0.25))], [0.45, col(c)], [1, col(mix(c, '#000000', 0.35))]]);
    ctx.beginPath(); ctx.moveTo(-L / 2, -0.35); ctx.lineTo(-L / 2, -0.85); ctx.lineTo(-L / 2 + 0.15, -0.95); ctx.lineTo(-0.9, -0.98); ctx.lineTo(-0.6, -1.42); ctx.lineTo(0.95, -1.42); ctx.lineTo(1.35, -0.98); ctx.lineTo(L / 2 - 0.1, -0.92); ctx.lineTo(L / 2, -0.8); ctx.lineTo(L / 2, -0.35); ctx.closePath(); ctx.fill();
    // windows, pillars, chrome bumpers and trim
    ctx.fillStyle = 'rgba(70,90,110,0.85)'; ctx.beginPath(); ctx.moveTo(-0.78, -1.0); ctx.lineTo(-0.52, -1.36); ctx.lineTo(0.12, -1.36); ctx.lineTo(0.12, -1.0); ctx.closePath(); ctx.fill(); ctx.beginPath(); ctx.moveTo(0.24, -1.0); ctx.lineTo(0.24, -1.36); ctx.lineTo(0.9, -1.36); ctx.lineTo(1.2, -1.0); ctx.closePath(); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.35)'; ctx.beginPath(); ctx.moveTo(-0.45, -1.33); ctx.lineTo(-0.2, -1.33); ctx.lineTo(-0.5, -1.03); ctx.lineTo(-0.68, -1.03); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#d8dce0'; ctx.fillRect(-L / 2 - 0.05, -0.5, 0.35, 0.12); ctx.fillRect(L / 2 - 0.3, -0.5, 0.35, 0.12); ctx.fillRect(-L / 2 + 0.3, -0.72, L - 0.6, 0.03);
    ctx.strokeStyle = 'rgba(30,20,10,0.4)'; ctx.lineWidth = 0.02; ctx.beginPath(); ctx.moveTo(0.18, -0.98); ctx.lineTo(0.18, -0.38); ctx.moveTo(-0.85, -0.96); ctx.lineTo(-0.85, -0.38); ctx.moveTo(1.3, -0.95); ctx.lineTo(1.3, -0.38); ctx.stroke();
    ctx.fillStyle = '#fff4d8'; ctx.fillRect(L / 2 - 0.06, -0.8, 0.06, 0.16); ctx.fillStyle = '#c83020'; ctx.fillRect(-L / 2, -0.8, 0.05, 0.14);
    // wheels (hubcaps turning)
    for (const wx of [-1.4, 1.45]) { ctx.fillStyle = '#1a1816'; ctx.beginPath(); ctx.arc(wx, -0.32, 0.32, 0, TAU); ctx.fill(); ctx.fillStyle = '#b8bcc0'; ctx.beginPath(); ctx.arc(wx, -0.32, 0.17, 0, TAU); ctx.fill();
        ctx.strokeStyle = '#6a6e72'; ctx.lineWidth = 0.025; const a = (o.roll || 0) / 0.32; for (let k = 0; k < 4; k++) { ctx.beginPath(); ctx.moveTo(wx, -0.32); ctx.lineTo(wx + Math.cos(a + k * Math.PI / 2) * 0.15, -0.32 + Math.sin(a + k * Math.PI / 2) * 0.15); ctx.stroke(); } }
    ctx.restore();
}
// a city bus of the period (side view), unit as ssCar70: a long box in cream and blue
function ssBus70(ctx, x, y, q, dir, o = {}) {
    ctx.save(); ctx.translate(x, y); ctx.scale(q * dir, q); const L = 11;
    contactShadow(ctx, 0, 0, 6, 0.45);
    ctx.fillStyle = '#e8e2d0'; ctx.beginPath(); ctx.roundRect(-L / 2, -3.0, L, 2.6, 0.3); ctx.fill(); ctx.fillStyle = '#2a4a8a'; ctx.fillRect(-L / 2, -1.25, L, 0.85);
    ctx.fillStyle = 'rgba(60,80,100,0.85)'; for (let k = 0; k < 7; k++) ctx.fillRect(-L / 2 + 0.6 + k * 1.45, -2.7, 1.25, 1.1); ctx.fillStyle = '#1a2a3a'; ctx.fillRect(L / 2 - 1.2, -2.7, 1.0, 2.2);
    ctx.fillStyle = '#f2e6c8'; ctx.fillRect(L / 2 - 1.9, -2.95, 1.6, 0.22);
    for (const wx of [-3.4, 3.2]) { ctx.fillStyle = '#1a1816'; ctx.beginPath(); ctx.arc(wx, -0.42, 0.45, 0, TAU); ctx.fill(); ctx.fillStyle = '#9a9ea2'; ctx.beginPath(); ctx.arc(wx, -0.42, 0.2, 0, TAU); ctx.fill(); }
    ctx.restore();
}
// a linden on the square: trunk, a crown of clustered leaf masses lit from the right, swaying a little
function ssLinden(ctx, C, X, Z, t, seed) {
    const p = cvP(C, X, 0, Z), q = C.f / Z, r = rngFrom(seed);
    ctx.fillStyle = '#4a3a2a'; ctx.beginPath(); ctx.moveTo(p[0] - q * 0.18, p[1]); ctx.lineTo(p[0] - q * 0.1, p[1] - q * 3.2); ctx.lineTo(p[0] + q * 0.1, p[1] - q * 3.2); ctx.lineTo(p[0] + q * 0.18, p[1]); ctx.closePath(); ctx.fill();
    contactShadow(ctx, p[0] - q * 1.5, p[1], q * 3.0, 0.3);
    for (let k = 0; k < 16; k++) { const a = r() * TAU, rr = r(), x = p[0] + Math.cos(a) * q * 2.0 * rr + Math.sin(t * 0.9 + k) * q * 0.04, y = p[1] - q * (5.4 + Math.sin(a) * 1.7 * rr), R = q * (0.9 + r() * 0.7);
        ctx.fillStyle = rg(ctx, x + R * 0.35, y - R * 0.35, R * 0.1, R * 1.1, [[0, '#9ab45a'], [0.55, '#5a7a3a'], [1, '#2e4a24']]); ctx.beginPath(); ctx.arc(x, y, R, 0, TAU); ctx.fill(); }
}
// the newspaper kiosk on the square (green, a striped roof, TIDNINGAR, the day's papers hanging)
function ssKiosk(ctx, C, X, Z) {
    const a = cvP(C, X - 1.1, 2.6, Z), b = cvP(C, X + 1.1, 0, Z), q = C.f / Z;
    ctx.fillStyle = '#3a5a3a'; ctx.fillRect(a[0], a[1], b[0] - a[0], b[1] - a[1]); ctx.fillStyle = '#c8302a'; ctx.beginPath(); ctx.moveTo(a[0] - q * 0.3, a[1]); ctx.lineTo((a[0] + b[0]) / 2, a[1] - q * 0.7); ctx.lineTo(b[0] + q * 0.3, a[1]); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#f2e6c8'; ctx.font = `800 ${q * 0.3}px Inter`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('TIDNINGAR', (a[0] + b[0]) / 2, a[1] + q * 0.3);
    ctx.fillStyle = '#e8e0d0'; for (let k = 0; k < 4; k++) { ctx.fillRect(a[0] + q * (0.15 + k * 0.5), a[1] + q * 0.7, q * 0.42, q * 0.6); ctx.fillStyle = k % 2 ? '#c82a1a' : '#1a2a5a'; ctx.fillRect(a[0] + q * (0.18 + k * 0.5), a[1] + q * 0.75, q * 0.36, q * 0.12); ctx.fillStyle = '#e8e0d0'; }
    ctx.fillStyle = '#2a2a2a'; ctx.fillRect(a[0] + q * 0.2, a[1] + q * 1.5, b[0] - a[0] - q * 0.4, q * 0.9);
}
// a postbox (painted yellow, a slot, the horn emblem left plain) on a post at (X, Z)
function ssPostbox(ctx, C, X, Z) { const p = cvP(C, X, 0, Z), q = C.f / Z; ctx.fillStyle = '#3a3a3a'; ctx.fillRect(p[0] - q * 0.04, p[1] - q * 1.0, q * 0.08, q * 1.0);
    ctx.fillStyle = lg(ctx, p[0] - q * 0.25, 0, p[0] + q * 0.25, 0, [[0, '#c89a1a'], [0.5, '#f2c82a'], [1, '#a87a10']]); ctx.beginPath(); ctx.roundRect(p[0] - q * 0.25, p[1] - q * 1.55, q * 0.5, q * 0.6, q * 0.08); ctx.fill();
    ctx.fillStyle = '#2a2a2a'; ctx.fillRect(p[0] - q * 0.14, p[1] - q * 1.42, q * 0.28, q * 0.035); ctx.strokeStyle = '#3a6aa8'; ctx.lineWidth = q * 0.025; ctx.beginPath(); ctx.arc(p[0], p[1] - q * 1.18, q * 0.08, 0, TAU); ctx.stroke(); }
// ---- the near sidewalk furniture (all on the camera-facing plane, so a side view is exact for a level camera)
// a café table (white top, chrome pedestal) with two chrome chairs in orange vinyl; a cup steaming, a folded paper
function ssCafeTable(ctx, C, X, Z, t, Lt, o = {}) {
    const P = (x, y, z) => cvP(C, X + x, y, Z + z), q = C.f / Z, sh = Lt.amb || '#6a6070';
    const chair = (dx, sd) => { const qz = C.f / (Z + 0.12), b = P(dx, 0, 0.12), st = P(dx, 0.46, 0.12), bk = P(dx + sd * 0.2, 0.9, 0.12);
        ctx.strokeStyle = '#8a8c90'; ctx.lineWidth = Math.max(2, qz * 0.022); ctx.lineCap = 'round'; ctx.beginPath();
        ctx.moveTo(b[0] - qz * 0.2, b[1]); ctx.lineTo(st[0] - qz * 0.17, st[1]); ctx.moveTo(b[0] + qz * 0.2, b[1]); ctx.lineTo(st[0] + qz * 0.17, st[1]);
        ctx.moveTo(st[0] + sd * qz * 0.19, st[1]); ctx.lineTo(bk[0], bk[1]); ctx.stroke();
        ctx.fillStyle = lg(ctx, st[0] - qz * 0.2, 0, st[0] + qz * 0.2, 0, [[0, col(mix('#d8601e', sh, 0.35))], [1, '#e8782a']]); ctx.beginPath(); ctx.roundRect(st[0] - qz * 0.22, st[1] - qz * 0.07, qz * 0.44, qz * 0.08, qz * 0.03); ctx.fill();
        ctx.save(); ctx.translate(bk[0], bk[1]); ctx.rotate(sd * 0.12); ctx.beginPath(); ctx.roundRect(-qz * 0.05, -qz * 0.02, qz * 0.1, qz * 0.3, qz * 0.04); ctx.fill(); ctx.restore(); };
    chair(-0.48, -1); chair(0.48, 1);
    const top = P(0, 0.73, 0), nr = P(0, 0.73, -0.32), fr = P(0, 0.73, 0.32), ry = Math.max(2, (nr[1] - fr[1]) / 2), b = P(0, 0, 0);
    ctx.fillStyle = 'rgba(30,24,20,0.3)'; ctx.beginPath(); ctx.ellipse(b[0], b[1], q * 0.42, q * 0.05, 0, 0, TAU); ctx.fill();
    ctx.fillStyle = lg(ctx, b[0] - q * 0.03, 0, b[0] + q * 0.03, 0, [[0, '#6a6c70'], [0.5, '#e8eaee'], [1, '#7a7c80']]); ctx.fillRect(b[0] - q * 0.025, top[1], q * 0.05, b[1] - top[1]);
    ctx.fillStyle = '#5a5c60'; ctx.beginPath(); ctx.ellipse(b[0], b[1] - q * 0.02, q * 0.24, q * 0.03, 0, 0, TAU); ctx.fill();
    const cy = (nr[1] + fr[1]) / 2; ctx.fillStyle = '#d8d6d0'; ctx.fillRect(top[0] - q * 0.36, cy, q * 0.72, q * 0.035);
    ctx.fillStyle = lg(ctx, top[0] - q * 0.36, 0, top[0] + q * 0.36, 0, [[0, col(mix('#f4f0e8', sh, 0.25))], [1, '#fbf8f2']]); ctx.beginPath(); ctx.ellipse(top[0], cy, q * 0.36, ry, 0, 0, TAU); ctx.fill();
    ctx.strokeStyle = 'rgba(90,90,96,0.6)'; ctx.lineWidth = 2; ctx.stroke();
    // on the top: the paper folded, the cup on its saucer (steam), the sugar shaker
    ctx.save(); ctx.translate(top[0] - q * 0.1, cy); ctx.scale(1, ry / (q * 0.36)); ctx.rotate(0.4); ctx.fillStyle = '#ece6d6'; ctx.fillRect(-q * 0.15, -q * 0.1, q * 0.3, q * 0.2); ctx.fillStyle = 'rgba(40,40,46,0.45)'; for (let k = 0; k < 5; k++) ctx.fillRect(-q * 0.12, -q * 0.07 + k * q * 0.03, q * 0.24, q * 0.012); ctx.restore();
    ssCup(ctx, top[0] + q * 0.13, cy + ry * 0.2, q * 0.001, 0, Lt);
    for (let k = 0; k < 3; k++) { const ph = ((t * 0.5 + k / 3) % 1), sx = top[0] + q * 0.13 + Math.sin(t * 2 + k * 2) * q * 0.012, sy = cy - q * 0.07 - ph * q * 0.22; ctx.fillStyle = `rgba(255,255,255,${0.25 * Math.sin(ph * Math.PI)})`; ctx.beginPath(); ctx.ellipse(sx, sy, q * 0.02 * (1 + ph), q * 0.04, 0, 0, TAU); ctx.fill(); }
    ctx.fillStyle = 'rgba(230,236,240,0.85)'; ctx.fillRect(top[0] + q * 0.24, cy - q * 0.1, q * 0.045, q * 0.1); ctx.fillStyle = '#9a9ca0'; ctx.fillRect(top[0] + q * 0.24, cy - q * 0.115, q * 0.045, q * 0.02);
}
// a concrete planter of the 1970s (the hexagon tub's flat face) with orange marigolds and red geraniums, the leaves stirring
function ssPlanter(ctx, C, X, Z, t, Lt, o = {}) {
    const w = o.w || 1.1, h = o.h || 0.5, a = cvP(C, X - w / 2, h, Z), b = cvP(C, X + w / 2, 0, Z), q = C.f / Z, sh = Lt.amb || '#6a6070', r = rngFrom(o.seed || 3);
    ctx.fillStyle = 'rgba(30,24,20,0.3)'; ctx.beginPath(); ctx.ellipse((a[0] + b[0]) / 2, b[1], (b[0] - a[0]) * 0.6, q * 0.05, 0, 0, TAU); ctx.fill();
    // the plants first (behind the rim): leaves, then the blooms
    for (let k = 0; k < 44; k++) { const x = lerp(a[0] + q * 0.06, b[0] - q * 0.06, r()), yy = a[1] - q * (0.03 + r() * 0.26), rr = q * (0.05 + r() * 0.04), sw = Math.sin(t * 1.6 + k) * q * 0.01;
        ctx.fillStyle = col(mix(['#3a6a2a', '#4a7a32', '#2e5a26'][k % 3], sh, 0.2)); ctx.beginPath(); ctx.ellipse(x + sw, yy, rr, rr * 0.7, r() * 3, 0, TAU); ctx.fill(); }
    for (let k = 0; k < 34; k++) { const x = lerp(a[0] + q * 0.08, b[0] - q * 0.08, r()), yy = a[1] - q * (0.08 + r() * 0.24), rr = q * (0.02 + r() * 0.016), sw = Math.sin(t * 1.6 + k * 1.3) * q * 0.012, c = r() < 0.5 ? '#e87a1a' : '#c82a24';
        ctx.fillStyle = c; for (let j = 0; j < 5; j++) { const an = j / 5 * TAU + k; ctx.beginPath(); ctx.arc(x + sw + Math.cos(an) * rr * 0.6, yy + Math.sin(an) * rr * 0.45, rr * 0.55, 0, TAU); ctx.fill(); }
        ctx.fillStyle = c === '#e87a1a' ? '#a8460a' : '#7a1414'; ctx.beginPath(); ctx.arc(x + sw, yy, rr * 0.28, 0, TAU); ctx.fill(); }
    ctx.fillStyle = lg(ctx, 0, a[1], 0, b[1], [[0, '#c8c2b4'], [1, col(mix('#9a948a', sh, 0.3))]]); ctx.fillRect(a[0], a[1], b[0] - a[0], b[1] - a[1]);
    ctx.fillStyle = 'rgba(255,255,255,0.18)'; ctx.fillRect(a[0], a[1], b[0] - a[0], q * 0.04);
    ctx.fillStyle = 'rgba(60,50,40,0.18)'; for (let k = 1; k < 4; k++) ctx.fillRect(lerp(a[0], b[0], k / 4) - 1, a[1] + q * 0.04, 2, b[1] - a[1] - q * 0.04);
    ssTexZ(ctx, C, Z, X - w / 2, X + w / 2, 0, h, 'concrete', 1.4, 'overlay', 0.5);
}
// a ladies' bicycle of the period (step-through frame, mudguards, a wicker basket), side on, on its stand
function ssBike70(ctx, C, X, Z, Lt, o = {}) {
    const p = cvP(C, X, 0, Z), q = C.f / Z, c = o.col || '#2a6a5a', d = o.dir || 1, r = 0.33 * q, wb = 0.54 * q;
    ctx.save(); ctx.translate(p[0], p[1]); ctx.scale(d, 1); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    ctx.fillStyle = 'rgba(30,24,20,0.28)'; ctx.beginPath(); ctx.ellipse(0, 0, wb * 1.6, q * 0.04, 0, 0, TAU); ctx.fill();
    ctx.strokeStyle = 'rgba(190,192,198,0.55)'; ctx.lineWidth = Math.max(1, q * 0.005); for (const x of [-wb, wb]) for (let k = 0; k < 16; k++) { const an = k / 16 * TAU; ctx.beginPath(); ctx.moveTo(x, -r); ctx.lineTo(x + Math.cos(an) * r * 0.9, -r + Math.sin(an) * r * 0.9); ctx.stroke(); }
    ctx.strokeStyle = '#1a1a1c'; ctx.lineWidth = Math.max(2, q * 0.04); for (const x of [-wb, wb]) { ctx.beginPath(); ctx.arc(x, -r, r * 0.95, 0, TAU); ctx.stroke(); }
    ctx.strokeStyle = '#c8cace'; ctx.lineWidth = Math.max(1, q * 0.012); for (const x of [-wb, wb]) { ctx.beginPath(); ctx.arc(x, -r, r * 0.86, 0, TAU); ctx.stroke(); ctx.fillStyle = '#9a9ca0'; ctx.beginPath(); ctx.arc(x, -r, q * 0.03, 0, TAU); ctx.fill(); }
    ctx.strokeStyle = c; ctx.lineWidth = Math.max(2, q * 0.03); for (const x of [-wb, wb]) { ctx.beginPath(); ctx.arc(x, -r, r * 1.06, x < 0 ? Math.PI * 1.05 : Math.PI * 1.25, x < 0 ? Math.PI * 1.85 : Math.PI * 1.95); ctx.stroke(); }
    const bb = [-0.02 * q, -r * 0.95], seat = [-0.22 * q, -0.84 * q], head = [0.4 * q, -0.86 * q];
    ctx.lineWidth = Math.max(2, q * 0.036); ctx.beginPath(); ctx.moveTo(-wb, -r); ctx.lineTo(bb[0], bb[1]); ctx.lineTo(seat[0], seat[1]); ctx.moveTo(-wb, -r); ctx.lineTo(seat[0] + q * 0.02, seat[1] + q * 0.1);
    ctx.moveTo(bb[0], bb[1]); ctx.quadraticCurveTo(q * 0.22, -q * 0.4, head[0], head[1] + q * 0.12); ctx.moveTo(head[0], head[1]); ctx.lineTo(wb, -r); ctx.stroke();
    ctx.strokeStyle = '#d8dade'; ctx.lineWidth = Math.max(2, q * 0.022); ctx.beginPath(); ctx.moveTo(head[0], head[1]); ctx.lineTo(head[0] - q * 0.03, head[1] - q * 0.12); ctx.quadraticCurveTo(head[0] - q * 0.2, head[1] - q * 0.16, head[0] - q * 0.24, head[1] - q * 0.08); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(seat[0], seat[1]); ctx.lineTo(seat[0] - q * 0.02, seat[1] - q * 0.1); ctx.stroke();
    ctx.fillStyle = '#4a2a18'; ctx.beginPath(); ctx.ellipse(seat[0] - q * 0.04, seat[1] - q * 0.12, q * 0.12, q * 0.035, 0.08, 0, TAU); ctx.fill();
    ctx.strokeStyle = '#3a3a3e'; ctx.lineWidth = Math.max(2, q * 0.014); ctx.beginPath(); ctx.moveTo(bb[0], bb[1]); ctx.lineTo(bb[0] + q * 0.1, bb[1] + q * 0.08); ctx.moveTo(-wb * 0.6, -r * 0.6); ctx.lineTo(-wb * 0.62, 0); ctx.stroke();
    // the basket on the front carrier
    ctx.fillStyle = '#b8884a'; ctx.beginPath(); ctx.moveTo(head[0] + q * 0.02, head[1] - q * 0.02); ctx.lineTo(head[0] + q * 0.32, head[1] - q * 0.02); ctx.lineTo(head[0] + q * 0.28, head[1] + q * 0.22); ctx.lineTo(head[0] + q * 0.05, head[1] + q * 0.22); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = 'rgba(90,58,26,0.7)'; ctx.lineWidth = Math.max(1, q * 0.008); for (let k = 1; k < 6; k++) { ctx.beginPath(); ctx.moveTo(head[0] + q * (0.02 + k * 0.05), head[1] - q * 0.02); ctx.lineTo(head[0] + q * (0.04 + k * 0.042), head[1] + q * 0.22); ctx.stroke(); }
    for (let k = 1; k < 4; k++) { ctx.beginPath(); ctx.moveTo(head[0] + q * 0.03, head[1] + q * k * 0.055); ctx.lineTo(head[0] + q * 0.31, head[1] + q * k * 0.055); ctx.stroke(); }
    if (o.flowers) { for (let k = 0; k < 5; k++) { ctx.fillStyle = k % 2 ? '#e8c82a' : '#c82a4a'; ctx.beginPath(); ctx.arc(head[0] + q * (0.08 + k * 0.05), head[1] - q * (0.06 + (k % 2) * 0.04), q * 0.03, 0, TAU); ctx.fill(); } }
    ctx.restore();
}
// the café's sandwich board on the pavement (KAFFE, BULLAR, GLASS chalked on green)
function ssMenuBoard(ctx, C, X, Z, Lt) {
    const a = cvP(C, X - 0.3, 0.95, Z), b = cvP(C, X + 0.3, 0, Z), q = C.f / Z;
    ctx.fillStyle = 'rgba(30,24,20,0.3)'; ctx.beginPath(); ctx.ellipse((a[0] + b[0]) / 2, b[1], q * 0.4, q * 0.05, 0, 0, TAU); ctx.fill();
    ctx.fillStyle = '#7a4a26'; ctx.beginPath(); ctx.moveTo(a[0] + q * 0.04, a[1]); ctx.lineTo(b[0] - q * 0.04, a[1]); ctx.lineTo(b[0], b[1]); ctx.lineTo(b[0] - q * 0.05, b[1]); ctx.lineTo(b[0] - q * 0.08, a[1] + q * 0.68); ctx.lineTo(a[0] + q * 0.08, a[1] + q * 0.68); ctx.lineTo(a[0] + q * 0.05, b[1]); ctx.lineTo(a[0], b[1]); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#24402e'; ctx.fillRect(a[0] + q * 0.08, a[1] + q * 0.06, b[0] - a[0] - q * 0.16, q * 0.56);
    ctx.fillStyle = 'rgba(244,238,224,0.92)'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; const cx = (a[0] + b[0]) / 2;
    ctx.font = `800 ${q * 0.1}px Inter`; ctx.fillText('KAFÉ', cx, a[1] + q * 0.15);
    ctx.font = `600 ${q * 0.065}px Inter`; ctx.fillText('KAFFE 1:50', cx, a[1] + q * 0.29); ctx.fillText('BULLAR', cx, a[1] + q * 0.4); ctx.fillText('GLASS', cx, a[1] + q * 0.51);
}
// the long shadows of the morning across the near pavement (from a lamp post and the trees out of frame, right)
function ssMorningShadows(ctx, C, t) {
    ctx.save(); ctx.globalCompositeOperation = 'multiply';
    const sh = (pts, a) => { cvQuad(ctx, C, pts); ctx.fillStyle = `rgba(110,96,120,${a})`; ctx.fill(); };
    sh([[0.9, 0.001, 2.9], [1.02, 0.001, 2.9], [-3.4, 0.001, 1.2], [-3.6, 0.001, 1.2]], 0.5);
    ctx.filter = 'blur(10px)';
    for (let k = 0; k < 5; k++) { const sw = Math.sin(t * 0.9 + k) * 0.05, z = 1.5 + k * 0.38; cvQuad(ctx, C, [[2.2, 0.001, z], [2.2, 0.001, z + 0.22], [-1.6 + sw, 0.001, z + 0.05], [-1.9 + sw, 0.001, z - 0.12]]); ctx.fillStyle = 'rgba(120,104,128,0.35)'; ctx.fill(); }
    ctx.restore();
}
// the whole set; o.extra = [{z, f}] drawn sorted with the set's own depth-sorted items
const SS_SQ = { bankZ: 40, crossZ0: 3.4, crossZ1: 8.6, zebra: [9.0, 10.0] };
function ssSquare(ctx, t, C, o = {}) {
    C.near = 0.6; const Q = SS_SQ;
    // sky: the clear morning, a few soft clouds drifting
    ctx.fillStyle = lg(ctx, 0, 0, 0, C.hy + 40, [[0, SS_ST.sky[0]], [0.65, SS_ST.sky[1]], [1, SS_ST.sky[2]]]); ctx.fillRect(0, 0, W, H);
    ctx.save(); ctx.filter = 'blur(18px)'; for (let k = 0; k < 6; k++) { const x = ((k * 260 + t * 6) % 1500) - 200, y = 120 + (k % 3) * 120; ctx.fillStyle = 'rgba(255,248,236,0.55)'; ctx.beginPath(); ctx.ellipse(x, y, 220, 50, 0, 0, TAU); ctx.fill(); ctx.beginPath(); ctx.ellipse(x + 120, y - 30, 140, 50, 0, 0, TAU); ctx.fill(); } ctx.restore();
    // the far facades round the square and the bank closing the view
    ssFrontFacade(ctx, C, Q.bankZ + 8, -30, -8, 20, { col: '#d8c8a8' });
    ssFrontFacade(ctx, C, Q.bankZ + 4, 10, 40, 22, { col: '#c8a880', bay: 2.6 });
    ssFrontFacade(ctx, C, Q.bankZ, -8, 10, 21, { col: '#e2d6c0', bay: 2.0, arch: true, letters: 'KREDITBANKEN', roof: 'KREDITBANKEN' });
    // the ground: the square (cobbles), the main street, the cross street, the near sidewalk (granite slabs)
    const g = (pts, c) => { cvQuad(ctx, C, pts); ctx.fillStyle = c; ctx.fill(); };
    g([[-8, 0, 0.6], [26, 0, 0.6], [26, 0, Q.bankZ + 8], [-8, 0, Q.bankZ + 8]], '#b8aa96');
    ssTexY(ctx, C, 0, 2.4, 26, Q.crossZ1, Q.bankZ, 'cobble', 2.0, 'overlay', 0.55);
    g([[-5.2, 0, Q.crossZ1], [2.4, 0, Q.crossZ1], [2.4, 0, Q.bankZ], [-5.2, 0, Q.bankZ]], '#6a6660');
    g([[-8, 0, Q.crossZ0], [26, 0, Q.crossZ0], [26, 0, Q.crossZ1], [-8, 0, Q.crossZ1]], '#625e58');
    ssTexY(ctx, C, 0, -8, 26, Q.crossZ0, Q.bankZ, 'asphalt', 1.2, 'overlay', 0.55);
    ssTexY(ctx, C, 0, -8, 26, 0.6, Q.crossZ0, 'stone', 0.9, 'overlay', 0.6);
    ctx.strokeStyle = 'rgba(60,50,40,0.35)'; ctx.lineWidth = 2; for (let z = 1.0; z < Q.crossZ0; z += 0.8) { const a = cvP(C, -8, 0, z), b = cvP(C, 26, 0, z); ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.stroke(); }
    for (let x = -8; x < 26; x += 1.2) { const a = cvP(C, x, 0, 0.6), b = cvP(C, x, 0, Q.crossZ0); ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.stroke(); }
    ctx.fillStyle = '#ece6da'; for (let x = -7; x < 25; x += 3.5) { cvQuad(ctx, C, [[x, 0.01, 5.95], [x + 1.8, 0.01, 5.95], [x + 1.8, 0.01, 6.05], [x, 0.01, 6.05]]); ctx.fill(); }
    for (let z = Q.zebra[1] + 2; z < Q.bankZ - 2; z += 4) { cvQuad(ctx, C, [[-1.45, 0.01, z], [-1.35, 0.01, z], [-1.35, 0.01, z + 2], [-1.45, 0.01, z + 2]]); ctx.fill(); }
    for (let x = -5; x < 2.4; x += 0.9) { cvQuad(ctx, C, [[x, 0.01, Q.zebra[0]], [x + 0.5, 0.01, Q.zebra[0]], [x + 0.5, 0.01, Q.zebra[1]], [x, 0.01, Q.zebra[1]]]); ctx.fill(); }
    // the near kerb, then the far ones
    cvQuad(ctx, C, [[-8, 0, Q.crossZ0], [-8, 0.14, Q.crossZ0], [26, 0.14, Q.crossZ0], [26, 0, Q.crossZ0]]); ctx.fillStyle = '#a8a294'; ctx.fill();
    for (const x of [-5.2, 2.4]) { cvQuad(ctx, C, [[x, 0, Q.crossZ1], [x, 0.14, Q.crossZ1], [x, 0.14, Q.bankZ], [x, 0, Q.bankZ]]); ctx.fillStyle = '#9a9488'; ctx.fill(); }
    // the left row of houses and its shops; the near corner house
    const L = [[0.6, 3.2, 17, '#c89a70', 'KAFÉ', '#c86a2a'], [Q.crossZ1, 15, 18, '#d8a878', 'KONDITORI', '#8a2a24'], [15, 21, 16, '#c8b8a0', 'TOBAK', '#3a5a3a'], [21, 28, 19, '#e0c090', 'UR & GULD', '#2a3a5a'], [28, 34, 17, '#d8c8a8', 'BLOMMOR', '#6a6a40'], [34, Q.bankZ, 20, '#c8a880', '', '#8a2a24']];
    const items = (o.extra || []).slice();
    for (const [z0, z1, h, c, sg, aw] of L) items.push({ z: z1 + 0.01, f: () => ssSideFacade(ctx, C, -8, z0, z1, h, { col: c, sign: sg, awning: aw, bay: 2.1 }) });
    items.push({ z: 18, f: () => ssLinden(ctx, C, 7, 18, t, 3) }, { z: 26, f: () => ssLinden(ctx, C, 12, 26, t, 5) }, { z: 14, f: () => ssLinden(ctx, C, 16, 14, t, 7) }, { z: 32, f: () => ssLinden(ctx, C, 5.5, 32, t, 9) });
    items.push({ z: 13, f: () => ssKiosk(ctx, C, 4.8, 13) });
    for (const z of [9.6, 21, 33]) items.push({ z, f: () => { const p = cvP(C, 3.0, 0, z), q = C.f / z; ctx.fillStyle = '#2e3236'; ctx.fillRect(p[0] - q * 0.06, p[1] - q * 4.6, q * 0.12, q * 4.6); ctx.fillRect(p[0] - q * 0.7, p[1] - q * 4.6, q * 0.7, q * 0.08); ctx.fillStyle = '#e8e4d8'; ctx.beginPath(); ctx.ellipse(p[0] - q * 0.7, p[1] - q * 4.5, q * 0.22, q * 0.1, 0, 0, TAU); ctx.fill(); } });
    items.push({ z: 2.4, f: () => ssPostbox(ctx, C, -3.6, 2.4) });
    items.sort((a, b) => b.z - a.z); for (const it of items) if (it.z > C.near) it.f();
    // the morning light: warm from the right, the left houses in soft shade, haze in the distance
    ssLightPass(ctx, '#9a8a90', [{ x: W + 200, y: 500, r: 1500, c: '#fff0d4', a: 0.85 }, { x: 540, y: C.hy, r: 900, c: '#ffe8c8', a: 0.35 }]);
    ctx.save(); ctx.globalCompositeOperation = 'screen'; ctx.fillStyle = lg(ctx, 0, C.hy - 320, 0, C.hy + 160, [[0, 'rgba(255,236,210,0)'], [0.65, 'rgba(255,236,210,0.22)'], [1, 'rgba(255,236,210,0)']]); ctx.fillRect(0, C.hy - 320, W, 480); ctx.restore();
}
