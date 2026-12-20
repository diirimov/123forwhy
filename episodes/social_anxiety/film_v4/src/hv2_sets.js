// ============================================================================
// HANTAVIRUS 1993 · V2 · story sets: the hogan and the family's place on the mesa, the pickup (outside and the cab),
// the bedroom at night, the hospital corridor and the nurses' station, the lab, the shed, the night grass and the
// deer mouse, the X-ray lightbox. All painted in the same language as hv2_land (soft gradients, slope light, haze,
// ink at 0.4-0.6 alpha, never pure black), lit by HV_TOD palettes or interior light rigs.
// ============================================================================
'use strict';
// ---------------------------------------------------------------- the hogan (Diné home)
// a six/eight-sided cribbed-log hogan, earth packed over the domed roof, the door facing east (a plank door under a
// small lintel), a stovepipe; seen 3/4: three wall facets, horizontal logs with notched, overlapping ends.
function hvHogan(ctx, x, y, s, T, t, o = {}) {
    const sun = o.sunL ?? 1, r = rngFrom(o.seed ?? 5);
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    // cast shadow on the ground
    ctx.save(); ctx.scale(1, 0.24); ctx.fillStyle = rg(ctx, -260 * sun, 0, 20, 620, [[0, col(T.shadow, 0.5)], [1, col(T.shadow, 0)]]); ctx.fillRect(-1000, -700, 2000, 1400); ctx.restore();
    const H = 230, F = [[-330, -10], [-200, 30], [200, 30], [330, -10]];   // the base: three facets (left, front, right)
    const log = mix('#8a6a4a', T.key, 0.12), logD = mix('#4a3422', T.shadow, 0.3);
    for (let f = 0; f < 3; f++) {
        const [x0, y0] = F[f], [x1, y1] = F[f + 1], lit = f === 1 ? 0.75 : (f === 0 ? (sun < 0 ? 1 : 0.25) : (sun > 0 ? 1 : 0.25));
        ctx.save(); ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1); ctx.lineTo(x1, y1 - H); ctx.lineTo(x0, y0 - H); ctx.closePath(); ctx.clip();
        ctx.fillStyle = col(mix(logD, log, lit * 0.6)); ctx.fillRect(-400, -400, 800, 500);
        for (let k = 0; k < 11; k++) {   // logs: rounded, each with its own grain, highlight on top, dark crack between
            const v = k / 11, yy0 = lerp(y0, y1, 0) - v * H, yy1 = lerp(y0, y1, 1) - v * H, lh = H / 11;
            const c = mix(mix(logD, log, lit), ['#a08060', '#7a5a3e', '#94765a'][k % 3], 0.25);
            ctx.fillStyle = lg(ctx, 0, (yy0 + yy1) / 2 - lh, 0, (yy0 + yy1) / 2, [[0, col(mix(c, T.key, 0.25 * lit))], [0.6, col(c)], [1, col(mix(c, '#000', 0.35))]]);
            ctx.beginPath(); ctx.moveTo(x0 - 10, yy0); ctx.lineTo(x1 + 10, yy1); ctx.lineTo(x1 + 10, yy1 - lh + 2); ctx.lineTo(x0 - 10, yy0 - lh + 2); ctx.closePath(); ctx.fill();
            ctx.strokeStyle = 'rgba(40,24,14,0.55)'; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(x0, yy0 - lh + 2); ctx.lineTo(x1, yy1 - lh + 2); ctx.stroke();
            ctx.strokeStyle = 'rgba(60,40,24,0.25)'; ctx.lineWidth = 1.2; for (let q = 0; q < 3; q++) { const u0 = r(), u1 = u0 + 0.1 + r() * 0.2; ctx.beginPath(); ctx.moveTo(lerp(x0, x1, u0), lerp(yy0, yy1, u0) - lh * (0.3 + 0.4 * r())); ctx.lineTo(lerp(x0, x1, u1), lerp(yy0, yy1, u1) - lh * (0.3 + 0.4 * r())); ctx.stroke(); }
            // mud chinking between the logs
            ctx.fillStyle = col(mix('#b89070', T.shadow, 0.3 * (1 - lit)), 0.7); for (let q = 0; q < 5; q++) { const u = r(); ellipse(ctx, lerp(x0, x1, u), lerp(yy0, yy1, u) - lh + 3, 10 + r() * 16, 2.5); ctx.fill(); }
        }
        ctx.restore();
        // log ends sticking out at the corners (the cribbed joints)
        for (let k = 0; k < 11; k += 1) { const cx = (f === 0 ? x0 : x1), cy = (f === 0 ? y0 : y1) - (k + 0.5) * H / 11; if (f === 1) continue;
            ctx.fillStyle = col(mix('#b89870', T.key, 0.2)); ellipse(ctx, cx + (f === 0 ? -10 : 10), cy, 13, 9); ctx.fill(); ctx.strokeStyle = 'rgba(60,40,24,0.5)'; ctx.lineWidth = 1.5; ctx.stroke(); }
    }
    // the door (front facet, east): plank door, a lintel log, a sheepskin hung beside; light leaking if o.lamp
    ctx.save(); ctx.translate(40, 30); ctx.fillStyle = '#3a2818'; ctx.fillRect(-60, -170, 120, 170);
    for (let k = 0; k < 5; k++) { ctx.fillStyle = col(mix(['#7a5a3a', '#6a4a30', '#84644a'][k % 3], T.key, 0.15)); ctx.fillRect(-56 + k * 23, -166, 21, 166); }
    ctx.strokeStyle = 'rgba(30,20,10,0.6)'; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(-56, -130); ctx.lineTo(56, -130); ctx.moveTo(-56, -40); ctx.lineTo(56, -40); ctx.stroke();
    if (o.open) { ctx.fillStyle = 'rgba(255,190,110,0.9)'; ctx.fillRect(-56, -166, 30 * o.open, 166); glow(ctx, -40, -80, 160, '#ffb060', 0.5 * o.open); }
    ctx.fillStyle = col(mix('#9a7a58', T.key, 0.2)); ctx.fillRect(-80, -190, 160, 22); ctx.restore();
    // the roof: cribbed logs stepping in, packed over with earth: a low dome, lit on the sun side, eroded rills
    const dome = () => { ctx.beginPath(); ctx.moveTo(-350, -H - 10); ctx.bezierCurveTo(-300, -H - 150, 300, -H - 150, 350, -H - 10); ctx.quadraticCurveTo(0, -H + 50, -350, -H - 10); ctx.closePath(); };
    dome(); ctx.fillStyle = lg(ctx, -350 * sun, 0, 350 * sun, 0, [[0, col(mix(T.ground, T.shadow, 0.55))], [0.6, col(mix(T.ground, '#b08868', 0.3))], [1, col(mix(T.ground, T.key, 0.35))]]); ctx.fill();
    ctx.save(); dome(); ctx.clip(); for (let k = 0; k < 120; k++) { ctx.fillStyle = col(r() < 0.5 ? T.groundD : mix(T.ground, T.key, 0.4), 0.3); ellipse(ctx, (r() - 0.5) * 680, -H - 130 + r() * 170, 3 + r() * 8, 1.5 + r() * 3); ctx.fill(); }
    ctx.strokeStyle = col(T.shadow, 0.25); ctx.lineWidth = 2; for (let k = 0; k < 14; k++) { const xx = -300 + k * 46; ctx.beginPath(); ctx.moveTo(xx * 0.6, -H - 120); ctx.quadraticCurveTo(xx * 0.85, -H - 60, xx, -H); ctx.stroke(); } ctx.restore();
    // the eave: log ends under the earth
    for (let k = 0; k < 16; k++) { const u = k / 15, xx = lerp(-340, 340, u), yy = -H - 8 + Math.sin(u * Math.PI) * 30; ctx.fillStyle = col(mix('#a88a66', T.key, 0.15)); ellipse(ctx, xx, yy, 14, 9); ctx.fill(); ctx.strokeStyle = 'rgba(60,40,24,0.45)'; ctx.lineWidth = 1.5; ctx.stroke(); }
    // stovepipe and its smoke
    ctx.fillStyle = lg(ctx, 90, 0, 120, 0, [[0, '#4a4a4e'], [0.5, '#8a8a90'], [1, '#3a3a3e']]); ctx.fillRect(90, -H - 190, 28, 90); ctx.fillStyle = '#2a2a2e'; ctx.fillRect(84, -H - 196, 40, 10);
    if (o.smoke !== false) for (let k = 0; k < 9; k++) { const ph = (t * 0.25 + k / 9) % 1, sx = 104 + ph * 160 * (o.wind ?? 1) + Math.sin(ph * 6 + k) * 14, sy = -H - 200 - ph * 300, rr = 16 + ph * 60; ctx.fillStyle = rg(ctx, sx, sy, 1, rr, [[0, col(mix('#c8c0c0', T.key, 0.2), 0.3 * (1 - ph))], [1, col('#c8c0c0', 0)]]); ctx.fillRect(sx - rr, sy - rr, rr * 2, rr * 2); }
    ctx.restore();
}
// a brush shade / ramada: four juniper posts, a roof of piled branches
function hvRamada(ctx, x, y, s, T, t) {
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    contactShadow(ctx, 0, 0, 300, 0.35);
    for (const [px, py] of [[-200, 0], [200, 0], [-150, -40], [160, -40]]) { ctx.strokeStyle = lg(ctx, px - 8, 0, px + 8, 0, [[0, '#4a3422'], [0.5, '#9a7a5a'], [1, '#3a281a']]); ctx.lineWidth = 16; ctx.beginPath(); ctx.moveTo(px, py); ctx.lineTo(px + 4, py - 230); ctx.stroke(); }
    const r = rngFrom(17); for (let k = 0; k < 160; k++) { const xx = -240 + r() * 480, yy = -290 + r() * 60; ctx.strokeStyle = col(mix(r() < 0.5 ? '#5a6a40' : '#6a5a3a', T.key, 0.2 * r()), 0.85); ctx.lineWidth = 2 + r() * 3; ctx.beginPath(); ctx.moveTo(xx, yy); ctx.lineTo(xx + (r() - 0.5) * 70, yy + (r() - 0.3) * 30); ctx.stroke(); }
    ctx.restore();
}
// ---------------------------------------------------------------- the pickup (side view), early-80s full-size
function hvPickup(ctx, x, y, s, T, t, o = {}) {
    const dir = o.dir ?? 1, body = o.col || '#6a2a24', lx = (o.sunL ?? 1) * dir, speed = o.speed ?? 0, bump = Math.sin(t * 17) * 2 * Math.min(1, speed);
    ctx.save(); ctx.translate(x, y); ctx.scale(s * dir, s);
    contactShadow(ctx, 0, 0, 640, 0.55);
    const wheels = [-360, 330];
    ctx.translate(0, bump);
    const B = () => { ctx.beginPath(); ctx.moveTo(-560, -120); ctx.lineTo(-560, -250); ctx.lineTo(-90, -250); ctx.lineTo(-80, -255); ctx.lineTo(-60, -400); ctx.quadraticCurveTo(-50, -412, -30, -412); ctx.lineTo(160, -412); ctx.quadraticCurveTo(190, -410, 210, -380); ctx.lineTo(270, -270); ctx.lineTo(520, -252); ctx.quadraticCurveTo(560, -248, 566, -210); ctx.lineTo(570, -120); ctx.closePath(); };
    B(); ctx.fillStyle = lg(ctx, 0, -412, 0, -110, [[0, tint(body, 0.25)], [0.35, body], [0.62, shade(body, 0.15)], [0.64, tint(body, 0.35)], [0.7, body], [1, shade(body, 0.5)]]); ctx.fill();
    ctx.strokeStyle = 'rgba(20,10,10,0.6)'; ctx.lineWidth = 4; ctx.stroke();
    ctx.save(); B(); ctx.clip();
    // dust coating the lower body, a white side stripe, panel seams, door
    ctx.fillStyle = lg(ctx, 0, -200, 0, -110, [[0, col(T.ground, 0)], [1, col(T.ground, 0.6)]]); ctx.fillRect(-600, -220, 1200, 120);
    ctx.fillStyle = 'rgba(240,230,215,0.85)'; ctx.fillRect(-560, -205, 1140, 12);
    ctx.strokeStyle = 'rgba(20,10,10,0.5)'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(-100, -250); ctx.lineTo(-100, -120); ctx.moveTo(-70, -250); ctx.lineTo(240, -250); ctx.lineTo(240, -125); ctx.stroke();
    ctx.restore();
    // windows: cab side window with the driver seen inside (o.driver draws him), reflections
    const win = () => { ctx.beginPath(); ctx.moveTo(-40, -262); ctx.lineTo(-26, -392); ctx.lineTo(150, -392); ctx.lineTo(220, -268); ctx.closePath(); };
    win(); ctx.fillStyle = lg(ctx, 0, -392, 0, -262, [[0, col(mix('#2a3448', T.key, 0.2))], [1, '#141820']]); ctx.fill();
    if (o.driver) { ctx.save(); win(); ctx.clip(); o.driver(ctx); ctx.restore(); }
    ctx.save(); win(); ctx.clip(); ctx.fillStyle = col(T.key, 0.18); ctx.beginPath(); ctx.moveTo(40, -400); ctx.lineTo(110, -400); ctx.lineTo(30, -250); ctx.lineTo(-30, -250); ctx.fill(); ctx.restore();
    ctx.strokeStyle = '#1a1a1c'; ctx.lineWidth = 8; win(); ctx.stroke();
    // bed rail, tailgate, bumper chrome, headlight, mirror, handle
    ctx.fillStyle = lg(ctx, 0, -262, 0, -240, [[0, tint(body, 0.4)], [1, shade(body, 0.3)]]); ctx.fillRect(-562, -262, 470, 14);
    ctx.fillStyle = lg(ctx, 0, -150, 0, -110, [[0, '#f0f0f0'], [0.5, '#8a8e94'], [1, '#3a3e44']]); ctx.beginPath(); ctx.roundRect(520, -150, 70, 40, 8); ctx.fill(); ctx.beginPath(); ctx.roundRect(-580, -150, 50, 40, 8); ctx.fill();
    ctx.fillStyle = o.lights ? '#fff4d0' : '#d8d8d0'; ctx.beginPath(); ctx.roundRect(548, -236, 22, 40, 6); ctx.fill(); if (o.lights) glow(ctx, 600, -216, 260, '#fff0c0', 0.6);
    ctx.fillStyle = '#c0242a'; ctx.fillRect(-566, -240, 12, 40);
    ctx.fillStyle = '#1a1a1c'; ctx.fillRect(196, -330, 12, 40); ctx.fillStyle = '#2a2a2e'; ctx.beginPath(); ctx.roundRect(200, -360, 30, 44, 6); ctx.fill();
    ctx.fillStyle = '#c8ccd0'; ctx.fillRect(10, -235, 40, 8);
    // wheels: tyre, rim, hub, spokes rotating with the speed; wheel arches
    for (const wx of wheels) {
        ctx.fillStyle = '#140e0c'; ctx.beginPath(); ctx.arc(wx, -115, 112, Math.PI, 0); ctx.fill();
        ctx.save(); ctx.translate(wx, -88 - bump); ctx.fillStyle = '#1e1a18'; ellipse(ctx, 0, 0, 90, 90); ctx.fill(); ctx.strokeStyle = '#3a3430'; ctx.lineWidth = 6; ellipse(ctx, 0, 0, 80, 80); ctx.stroke();
        ctx.fillStyle = rg(ctx, -10, -10, 4, 55, [[0, '#e8e8ea'], [1, '#6a6e74']]); ellipse(ctx, 0, 0, 52, 52); ctx.fill();
        ctx.rotate(t * speed * 12); ctx.fillStyle = '#4a4e54'; for (let k = 0; k < 6; k++) { ctx.rotate(TAU / 6); ellipse(ctx, 30, 0, 8, 6); ctx.fill(); }
        ctx.fillStyle = '#2a2e34'; ellipse(ctx, 0, 0, 14, 14); ctx.fill(); ctx.restore();
    }
    ctx.restore();
    // dust trail behind it
    if (speed > 0.05) for (let k = 0; k < 16; k++) { const ph = (t * 0.9 + k / 16) % 1, px = x - dir * (600 * s + ph * 900 * s), py = y - 40 * s - ph * 120 * s - hash(k) * 40 * s, rr = (60 + ph * 220) * s;
        ctx.fillStyle = rg(ctx, px, py, 1, rr, [[0, col(mix(T.ground, T.key, 0.3), 0.4 * speed * (1 - ph))], [1, col(T.ground, 0)]]); ctx.fillRect(px - rr, py - rr, rr * 2, rr * 2); }
}
// ---------------------------------------------------------------- the cab interior (from the passenger seat)
// the dashboard, the wheel, the windshield onto the road at dusk (the land drawn by bg()), the rear-view mirror with a
// small bundle of sage hanging from it, a funeral programme on the seat. The driver is drawn by the shot.
function hvCab(ctx, t, cam, bg, o = {}) {
    const T = o.T || HV_TOD.dusk;
    L(ctx, cam, 0.5, () => { ctx.save(); ctx.beginPath(); ctx.moveTo(-200, 200); ctx.lineTo(1300, 160); ctx.lineTo(1300, 980); ctx.lineTo(-200, 1020); ctx.closePath(); ctx.clip(); bg(ctx); ctx.restore(); });
    L(ctx, cam, 1, () => {
        // the cab shell: roof liner, A-pillars, the dash
        ctx.fillStyle = lg(ctx, 0, -200, 0, 200, [[0, '#1a1416'], [1, '#2e2628']]); ctx.beginPath(); ctx.moveTo(-300, -300); ctx.lineTo(1400, -300); ctx.lineTo(1400, 160); ctx.lineTo(-300, 200); ctx.closePath(); ctx.fill();
        ctx.fillStyle = '#241c1e'; ctx.beginPath(); ctx.moveTo(-300, 200); ctx.lineTo(60, 190); ctx.lineTo(-60, 1100); ctx.lineTo(-300, 1100); ctx.fill(); ctx.beginPath(); ctx.moveTo(1400, 150); ctx.lineTo(1060, 165); ctx.lineTo(1180, 1000); ctx.lineTo(1400, 1000); ctx.fill();
        // windshield glass: a faint reflection and dust specks
        ctx.save(); ctx.globalAlpha = 0.12; ctx.fillStyle = lg(ctx, 0, 200, 1080, 900, [[0, '#ffffff'], [0.4, 'rgba(255,255,255,0)'], [0.6, 'rgba(255,255,255,0)'], [1, '#ffffff']]); ctx.beginPath(); ctx.moveTo(60, 190); ctx.lineTo(1060, 165); ctx.lineTo(1180, 990); ctx.lineTo(-60, 1020); ctx.fill(); ctx.restore();
        // rear-view mirror + sage bundle swinging with the bumps
        const sw = Math.sin(t * 3.1) * 0.12 + Math.sin(t * 7.3) * 0.04;
        ctx.fillStyle = '#141012'; ctx.fillRect(530, 170, 14, 50); ctx.beginPath(); ctx.roundRect(410, 210, 260, 70, 12); ctx.fill(); ctx.fillStyle = lg(ctx, 0, 218, 0, 272, [[0, col(mix('#4a3a48', T.key, 0.3))], [1, '#1a1418']]); ctx.beginPath(); ctx.roundRect(420, 218, 240, 54, 8); ctx.fill();
        ctx.save(); ctx.translate(470, 280); ctx.rotate(sw); ctx.strokeStyle = '#d8c8a8'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, 90); ctx.stroke();
        const r = rngFrom(3); for (let k = 0; k < 30; k++) { ctx.strokeStyle = col(mix('#8a9a7a', '#c8c8b0', r()), 0.9); ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo((r() - 0.5) * 10, 90); ctx.lineTo((r() - 0.5) * 30, 150 + r() * 40); ctx.stroke(); } ctx.fillStyle = '#b02a2a'; ctx.fillRect(-10, 88, 20, 8); ctx.restore();
        // the dash: a long padded shelf, instrument cluster on the driver's side, the dust on top lit by the dusk
        ctx.fillStyle = lg(ctx, 0, 980, 0, 1300, [[0, col(mix('#3a2e2c', T.key, 0.2))], [0.15, '#2a2022'], [1, '#120c0e']]); ctx.beginPath(); ctx.moveTo(-300, 1040); ctx.bezierCurveTo(200, 960, 900, 950, 1400, 1000); ctx.lineTo(1400, 1500); ctx.lineTo(-300, 1500); ctx.closePath(); ctx.fill();
        ctx.strokeStyle = col(T.key, 0.25); ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(-300, 1040); ctx.bezierCurveTo(200, 960, 900, 950, 1400, 1000); ctx.stroke();
        if (o.paper) { ctx.save(); ctx.translate(820, 1010); ctx.rotate(-0.08); ctx.fillStyle = '#ece4d4'; ctx.fillRect(-80, -20, 160, 46); ctx.fillStyle = 'rgba(60,40,30,0.6)'; ctx.font = '700 14px Inter'; ctx.textAlign = 'center'; ctx.fillText('IN LOVING MEMORY', 0, 6); ctx.restore(); }
    });
}
// ---------------------------------------------------------------- small helpers for the new sets
function hvWallLight(ctx, x, y, w, h, c, a) { ctx.save(); ctx.globalCompositeOperation = 'screen'; ctx.fillStyle = rg(ctx, x, y, 1, Math.max(w, h), [[0, col(c, a)], [1, col(c, 0)]]); ctx.translate(x, y); ctx.scale(w / Math.max(w, h), h / Math.max(w, h)); ctx.translate(-x, -y); ctx.fillRect(x - Math.max(w, h), y - Math.max(w, h), Math.max(w, h) * 2, Math.max(w, h) * 2); ctx.restore(); }
// the ICU close-up (from the approved test frame): the patient P propped on the pillow under the oxygen mask, the bay
// behind out of focus (the alarming monitor, the IV, the doctor and nurse unless o.staff === false; o.far(c, Lt) adds)
function hvICUClose(ctx, t, cam, P, ex, o = {}) {
    const x = o.x ?? 470, y = o.y ?? 1080, s = o.s ?? 1.35;
 const LT_ICU = { x: -0.55, key: '#e8f4ff', amb: '#1a2430', rim: '#a8e0c0', rimK: 0.9, k: 1 };
    // far: the ICU bay, the alarming monitor, the IV; the doctor and the nurse at the foot of the bed, out of focus
    soft(ctx, 'icu', 4, c => { hvICU(c, t, cam, {}); layer(c, cam, 0.9, () => { hvMonitor(c, 330, 380, 0.85, t, { hr: o.hr ?? 132, spo2: o.spo2 ?? 82, alarm: o.alarm ?? 1 }); hvIVPole(c, 930, 1300, 0.9, t, { toX: -300, toY: 500 });
        if (o.staff !== false) { hvFace(c, 840, 560, 0.85, HV.doc, { browIn: 0.6, frown: 0.4, yaw: -0.3, lookX: -0.4, lookY: 0.15 }, LT_ICU, t); hvFace(c, 170, 1020, 0.8, HV.rn, { browIn: 0.5, browUp: 0.4, yaw: -0.15, lookX: -0.3, lookY: 0.3 }, LT_ICU, t); } if (o.far) o.far(c, LT_ICU); }); });
    // near: the runner propped up on the pillow under the oxygen mask, the monitor's green on his cheek
    // the pillow: a squashed, slightly rumpled rectangle under the head, opaque cotton with a dented hollow
    ctx.save(); ctx.translate(x + 30, y - 120); ctx.rotate(-0.06);
    const pw = 440, ph = 270; ctx.beginPath(); ctx.moveTo(-pw, -ph + 40); ctx.bezierCurveTo(-pw * 0.4, -ph - 20, pw * 0.4, -ph + 10, pw, -ph + 50); ctx.bezierCurveTo(pw + 40, 0, pw + 30, ph * 0.6, pw - 10, ph); ctx.lineTo(-pw + 10, ph); ctx.bezierCurveTo(-pw - 30, ph * 0.5, -pw - 40, 0, -pw, -ph + 40); ctx.closePath();
    ctx.fillStyle = lg(ctx, 0, -ph, 0, ph, [[0, '#f2f5f7'], [0.55, '#dfe5ea'], [1, '#b8c2cc']]); ctx.fill(); ctx.strokeStyle = 'rgba(60,72,86,0.55)'; ctx.lineWidth = 3; ctx.stroke();
    ctx.save(); ctx.clip(); ctx.fillStyle = rg(ctx, -20, 40, 60, 380, [[0, 'rgba(90,105,125,0.45)'], [1, 'rgba(90,105,125,0)']]); ctx.fillRect(-pw, -ph, pw * 2, ph * 2);
      ctx.strokeStyle = 'rgba(110,125,140,0.35)'; ctx.lineWidth = 4; for (const [a, b, c2, d] of [[-480, -200, -300, -120], [300, -230, 470, -90], [-470, 150, -330, 260], [330, 200, 480, 120]]) { ctx.beginPath(); ctx.moveTo(a, b); ctx.quadraticCurveTo((a + c2) / 2 + 30, (b + d) / 2 - 30, c2, d); ctx.stroke(); }
    ctx.restore(); ctx.restore();
    ctx.save(); ctx.translate(x, y); ctx.rotate(-0.12); hvFace(ctx, 0, 0, s, P, Object.assign({ o2: 1, pallor: 0.35, cyan: 0.45, sweat: 0.6, browIn: 0.7, browUp: 0.35, wide: 0.15, jaw: 0.3, breath: 0.6, lookX: 0.35, lookY: -0.1, yaw: 0.18, lid: 0.25, neck: 0.4 }, ex), LT_ICU, t); ctx.restore();
    glow(ctx, 330, 380, 520, '#40ff9a', 0.08 + 0.06 * Math.max(0, Math.sin(t * 6)), 'screen');
    // the blanket edge and the bed rail across the bottom
    ctx.fillStyle = lg(ctx, 0, 1640, 0, 1920, [[0, '#9fb4c8'], [1, '#5a6e84']]); ctx.beginPath(); ctx.moveTo(0, 1700); ctx.bezierCurveTo(300, 1640, 700, 1690, 1080, 1630); ctx.lineTo(1080, 1920); ctx.lineTo(0, 1920); ctx.fill();
    ctx.fillStyle = lg(ctx, 0, 1780, 0, 1830, [[0, '#d8dde2'], [0.5, '#8a939c'], [1, '#3a4048']]); ctx.fillRect(0, 1790, 1080, 34);     if (o.near) o.near(ctx, LT_ICU);
    return LT_ICU;
}
// ---------------------------------------------------------------- the bedroom at night (seen from above the bed)
// We look down on her lying on her back: the pillow, her long hair spread over it, a Pendleton-pattern blanket up to
// the chin, the bedside lamp's warm pool from the left, the cold moon through the window slats on the right.
function hvPendleton(ctx, x0, y0, w, h, t, o = {}) {
    const base = o.base || '#8a2a24';
    ctx.fillStyle = base; ctx.fillRect(x0, y0, w, h);
    const bands = ['#1e2a4a', '#e8c070', '#2a6a6a', '#1e2a4a'];
    for (let b = 0; b < 3; b++) { const by = y0 + 120 + b * 300; ctx.fillStyle = '#1e2a4a'; ctx.fillRect(x0, by, w, 110); ctx.fillStyle = '#e8c070'; ctx.fillRect(x0, by + 10, w, 8); ctx.fillRect(x0, by + 92, w, 8);
        for (let k = 0; k < 12; k++) { const cx = x0 + 60 + k * 140, cy = by + 55; ctx.fillStyle = bands[(k + b) % 4 === 1 ? 2 : 1]; ctx.beginPath(); ctx.moveTo(cx, cy - 34); ctx.lineTo(cx + 34, cy); ctx.lineTo(cx, cy + 34); ctx.lineTo(cx - 34, cy); ctx.closePath(); ctx.fill();
            ctx.fillStyle = '#8a2a24'; ctx.beginPath(); ctx.moveTo(cx, cy - 14); ctx.lineTo(cx + 14, cy); ctx.lineTo(cx, cy + 14); ctx.lineTo(cx - 14, cy); ctx.closePath(); ctx.fill();
            ctx.fillStyle = '#f0e8d8'; ctx.fillRect(cx + 50, cy - 4, 40, 8); } }
}
function hvBedroom(ctx, t, cam, P, ex, Lt, o = {}) {
    // the floor of the frame is the bed: sheet, pillow, blanket; the far edge shows the nightstand and the lamp
    L(ctx, cam, 0.9, () => {
        ctx.fillStyle = lg(ctx, 0, 0, 1080, 0, [[0, '#4a3020'], [1, '#1a1220']]); ctx.fillRect(-300, -300, 1700, 2600);
        // the sheet (crumpled, warm on the lamp side)
        ctx.fillStyle = lg(ctx, -200, 0, 1300, 0, [[0, '#e8d8c0'], [0.5, '#b8b0a8'], [1, '#6a6a80']]); ctx.beginPath(); ctx.roundRect(-120, 120, 1320, 2200, 40); ctx.fill();
        ctx.strokeStyle = 'rgba(80,60,60,0.25)'; ctx.lineWidth = 5; for (let k = 0; k < 12; k++) { ctx.beginPath(); ctx.moveTo(-100 + k * 110, 140); ctx.quadraticCurveTo(-60 + k * 110, 400, -100 + k * 120, 700); ctx.stroke(); }
        // the pillow, dented where her head lies
        ctx.fillStyle = rg(ctx, 400, 500, 60, 520, [[0, '#d8ccc0'], [0.6, '#f2eae0'], [1, '#b0a8a8']]); ctx.beginPath(); ctx.roundRect(90, 240, 900, 560, 120); ctx.fill();
        ctx.strokeStyle = 'rgba(90,70,70,0.3)'; ctx.lineWidth = 4; ctx.beginPath(); ctx.roundRect(90, 240, 900, 560, 120); ctx.stroke();
        // the dent of her head in the pillow: a soft warm shadow around where the hair lies
        ctx.fillStyle = rg(ctx, 540, 620, 40, 330, [[0, 'rgba(60,40,40,0.45)'], [1, 'rgba(60,40,40,0)']]); ctx.fillRect(140, 260, 800, 700);
    });
    L(ctx, cam, 1, () => {
        hvFace(ctx, 540, 660, o.fs ?? 1.15, Object.assign({}, P, { top: 'tee', teeCol: '#c8b8a8' }), ex, Lt, t);
        // the blanket up to her chin, rising and falling with fast shallow breaths; a shiver
        const br = Math.sin(t * (o.rate ?? 7)) * 8, sh = (o.shiver || 0) * Math.sin(t * 50) * 3;
        ctx.save(); ctx.translate(sh, br);
        const bl = () => { ctx.beginPath(); ctx.moveTo(-200, 1060); ctx.bezierCurveTo(200, 990, 700, 1000, 1300, 1050); ctx.lineTo(1300, 2300); ctx.lineTo(-200, 2300); ctx.closePath(); };
        ctx.save(); bl(); ctx.clip(); hvPendleton(ctx, -200, 980, 1500, 1400, t); ctx.fillStyle = lg(ctx, 0, 980, 0, 1400, [[0, 'rgba(0,0,0,0.05)'], [1, 'rgba(0,0,0,0.35)']]); ctx.fillRect(-200, 980, 1500, 1400);
        ctx.strokeStyle = 'rgba(20,10,10,0.35)'; ctx.lineWidth = 14; for (const [a, b, c, d] of [[100, 1100, 300, 1600], [700, 1080, 560, 1700], [950, 1100, 1100, 1500]]) { ctx.beginPath(); ctx.moveTo(a, b); ctx.quadraticCurveTo((a + c) / 2 + 60, (b + d) / 2, c, d); ctx.stroke(); } ctx.restore();
        ctx.fillStyle = '#e8e0d0'; ctx.beginPath(); ctx.moveTo(-200, 1060); ctx.bezierCurveTo(200, 990, 700, 1000, 1300, 1050); ctx.lineTo(1300, 1090); ctx.bezierCurveTo(700, 1040, 200, 1030, -200, 1100); ctx.closePath(); ctx.fill();   // the sheet folded over
        ctx.restore();
    });
    // the lamp's warm pool and the moon's cold slats on the bed
    ctx.save(); ctx.globalCompositeOperation = 'soft-light'; ctx.fillStyle = rg(ctx, 80, 300, 50, 1100, [[0, 'rgba(255,190,110,0.8)'], [1, 'rgba(255,190,110,0)']]); ctx.fillRect(0, 0, W, H); ctx.restore();
    ctx.save(); ctx.globalCompositeOperation = 'screen'; for (let k = 0; k < 6; k++) { ctx.fillStyle = 'rgba(120,150,220,0.08)'; ctx.beginPath(); ctx.moveTo(760 + k * 60, 0); ctx.lineTo(800 + k * 60, 0); ctx.lineTo(1200 + k * 70, 1920); ctx.lineTo(1150 + k * 70, 1920); ctx.fill(); } ctx.restore();
}
// ---------------------------------------------------------------- the X-ray lightbox
// a chest film clipped to a wall viewer: ribs, spine, heart shadow; the lungs "white out" from the bases (o.wo 0..1)
function hvXray(ctx, x, y, s, t, o = {}) {
    const wo = o.wo ?? 0.7;
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    ctx.fillStyle = '#c8ccd0'; ctx.fillRect(-470, -560, 940, 1140); ctx.fillStyle = rg(ctx, 0, 0, 50, 700, [[0, '#f4fbff'], [1, '#c8e0ff']]); ctx.fillRect(-440, -530, 880, 1080);
    // the film: dark, the body in greys
    ctx.fillStyle = '#0c1016'; ctx.fillRect(-400, -500, 800, 1020);
    ctx.save(); ctx.beginPath(); ctx.rect(-400, -500, 800, 1020); ctx.clip();
    ctx.fillStyle = 'rgba(120,130,140,0.45)'; ctx.beginPath(); ctx.moveTo(-60, -520); ctx.lineTo(-330, -380); ctx.lineTo(-380, 520); ctx.lineTo(380, 520); ctx.lineTo(330, -380); ctx.lineTo(60, -520); ctx.fill();   // soft tissue
    for (const sd of [-1, 1]) {   // lung fields: dark (air), whiting out from the base
        ctx.save(); ctx.beginPath(); ctx.moveTo(sd * 40, -380); ctx.bezierCurveTo(sd * 260, -400, sd * 330, -100, sd * 320, 360); ctx.quadraticCurveTo(sd * 180, 420, sd * 50, 330); ctx.closePath(); ctx.fillStyle = '#1a2028'; ctx.fill(); ctx.clip();
        const lvl = lerp(420, -380, wo); ctx.fillStyle = lg(ctx, 0, lvl - 160, 0, lvl + 200, [[0, 'rgba(200,210,220,0)'], [1, 'rgba(210,220,230,0.85)']]); ctx.fillRect(-400, lvl - 160, 800, 800);
        const r = rngFrom(sd + 3); for (let k = 0; k < 90; k++) { const px = sd * (60 + r() * 260), py = -360 + r() * 720; ctx.fillStyle = `rgba(220,230,240,${py > lvl - 100 ? 0.3 : 0.08})`; ellipse(ctx, px, py, 6 + r() * 14, 5 + r() * 10); ctx.fill(); }
        ctx.restore(); }
    ctx.fillStyle = 'rgba(200,205,210,0.7)'; ctx.beginPath(); ctx.ellipse(-40, 200, 150, 200, 0.3, 0, TAU); ctx.fill();   // heart shadow
    ctx.fillStyle = 'rgba(220,225,230,0.8)'; ctx.fillRect(-22, -500, 44, 1020);   // spine
    ctx.strokeStyle = 'rgba(220,226,232,0.7)'; ctx.lineWidth = 12; for (let i = 0; i < 9; i++) for (const sd of [-1, 1]) { const y0 = -380 + i * 86; ctx.beginPath(); ctx.moveTo(sd * 24, y0); ctx.quadraticCurveTo(sd * 340, y0 - 20, sd * 300, y0 + 120); ctx.stroke(); }
    ctx.strokeStyle = 'rgba(230,236,240,0.8)'; ctx.lineWidth = 22; for (const sd of [-1, 1]) { ctx.beginPath(); ctx.moveTo(sd * 30, -420); ctx.lineTo(sd * 320, -470); ctx.stroke(); }
    ctx.fillStyle = 'rgba(240,244,248,0.9)'; ctx.font = '700 30px Inter'; ctx.textAlign = 'left'; ctx.fillText('R', -370, -450); ctx.font = '600 20px Inter'; ctx.fillText('05-14-93  PA CHEST', 120, 490);
    ctx.restore();
    ctx.fillStyle = '#6a6e74'; for (const cx of [-200, 200]) ctx.fillRect(cx - 40, -540, 80, 50);   // the clips
    ctx.restore();
    glow(ctx, x, y, 700 * s, '#e8f4ff', 0.18, 'screen');
}
// ---------------------------------------------------------------- the hospital corridor (one-point, closed by doors)
function hvCorridor(ctx, t, cam, o = {}) {
    const vx = 540, vy = 900, flick = 0.95 + 0.05 * (Math.sin(t * 53) > 0.97 ? 0 : 1);
    L(ctx, cam, 0.7, () => {
        // walls converge to the double doors at the end; ceiling lights in a row; floor tiles with reflections
        ctx.fillStyle = '#a8b4a4'; ctx.fillRect(-600, -400, 2300, 2900);
        const P = (x, y, d) => [vx + (x - vx) * d, vy + (y - vy) * d];
        // ceiling
        ctx.fillStyle = '#d4d0c4'; ctx.beginPath(); ctx.moveTo(-600, -400); ctx.lineTo(1700, -400); ctx.lineTo(...P(1300, -150, 0.28)); ctx.lineTo(...P(-220, -150, 0.28)); ctx.fill();
        for (let k = 0; k < 6; k++) { const d = Math.pow(0.82, k) * 1.1, [x0, y0] = P(340, -200, d), [x1, y1] = P(740, -120, d); ctx.fillStyle = col('#f6fbff', flick); ctx.fillRect(x0, y0, x1 - x0, Math.max(3, (y1 - y0))); glow(ctx, (x0 + x1) / 2, y1, 200 * d, '#e8f4ff', 0.2); }
        // floor
        ctx.fillStyle = lg(ctx, 0, vy, 0, 2200, [[0, '#9a9a8c'], [1, '#c8c4b4']]); ctx.beginPath(); ctx.moveTo(...P(-220, 1700, 0.28)); ctx.lineTo(...P(1300, 1700, 0.28)); ctx.lineTo(1900, 2400); ctx.lineTo(-800, 2400); ctx.fill();
        ctx.strokeStyle = 'rgba(80,80,70,0.25)'; ctx.lineWidth = 2; for (let k = -8; k <= 8; k++) { ctx.beginPath(); ctx.moveTo(vx + k * 60 * 0.28 * 4, P(0, 1700, 0.28)[1]); ctx.lineTo(vx + k * 260, 2400); ctx.stroke(); }
        for (let k = 0; k < 14; k++) { const y = P(0, 1700, 0.28)[1] + Math.pow(k / 14, 2) * 1500; ctx.beginPath(); ctx.moveTo(-800, y); ctx.lineTo(1900, y); ctx.stroke(); }
        ctx.save(); ctx.globalCompositeOperation = 'screen'; for (let k = 0; k < 6; k++) { const d = Math.pow(0.82, k) * 1.1, [x0] = P(340, 0, d), [x1] = P(740, 0, d), y = P(0, 1700 + 200, d)[1]; ctx.fillStyle = 'rgba(220,235,255,0.12)'; ellipse(ctx, (x0 + x1) / 2, y, (x1 - x0) * 0.6, 20 * d); ctx.fill(); } ctx.restore();
        // side walls with doors, a handrail, a chair rail; the end doors with round windows
        for (const sd of [-1, 1]) { const xw = sd < 0 ? -220 : 1300;
            ctx.fillStyle = sd < 0 ? '#9aa898' : '#b4c0b0'; ctx.beginPath(); ctx.moveTo(sd < 0 ? -600 : 1700, -400); ctx.lineTo(...P(xw, -150, 0.28)); ctx.lineTo(...P(xw, 1700, 0.28)); ctx.lineTo(sd < 0 ? -800 : 1900, 2400); ctx.lineTo(sd < 0 ? -600 : 1700, 2400); ctx.fill();
            for (let k = 0; k < 4; k++) { const d0 = 0.95 * Math.pow(0.62, k), d1 = d0 * 0.78, [ax, ay] = P(xw, 450, d0), [bx, by] = P(xw, 450, d1), [, ay2] = P(xw, 1700, d0), [, by2] = P(xw, 1700, d1);
                ctx.fillStyle = k === 1 && sd > 0 ? '#5a7a9a' : '#8a7a5a'; ctx.beginPath(); ctx.moveTo(ax, ay); ctx.lineTo(bx, by); ctx.lineTo(bx, by2); ctx.lineTo(ax, ay2); ctx.fill(); ctx.strokeStyle = 'rgba(40,40,30,0.4)'; ctx.lineWidth = 3; ctx.stroke(); }
            ctx.strokeStyle = '#d8d8d0'; ctx.lineWidth = 8; ctx.beginPath(); ctx.moveTo(...P(xw, 1150, 1.05)); ctx.lineTo(...P(xw, 1150, 0.28)); ctx.stroke(); }
        const [dx0, dy0] = P(220, 500, 0.28), [dx1, dy1] = P(860, 1700, 0.28); ctx.fillStyle = '#7a8a9a'; ctx.fillRect(dx0, dy0, dx1 - dx0, dy1 - dy0); ctx.strokeStyle = '#3a4048'; ctx.lineWidth = 3; ctx.strokeRect(dx0, dy0, dx1 - dx0, dy1 - dy0); ctx.beginPath(); ctx.moveTo((dx0 + dx1) / 2, dy0); ctx.lineTo((dx0 + dx1) / 2, dy1); ctx.stroke();
        for (const u of [0.27, 0.73]) { ctx.fillStyle = '#e8f4ff'; ellipse(ctx, lerp(dx0, dx1, u), dy0 + (dy1 - dy0) * 0.3, 18, 18); ctx.fill(); }
        ctx.fillStyle = '#c83a2a'; ctx.fillRect((dx0 + dx1) / 2 - 50, dy0 - 40, 100, 26); ctx.fillStyle = '#fff'; ctx.font = '800 18px Inter'; ctx.textAlign = 'center'; ctx.fillText('ICU', (dx0 + dx1) / 2, dy0 - 20);
        ttGrime(ctx, -600, -400, 2300, 2900, 0.35, 51, 1.2);
    });
}
// a row of waiting-room chairs (vinyl seats on a chrome beam), drawn at a scale
function hvChairs(ctx, x, y, s, n = 4, c = '#4a6a8a') { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); contactShadow(ctx, n * 70, 0, n * 120, 0.4);
    ctx.fillStyle = '#9aa0a8'; ctx.fillRect(-20, -180, n * 150 + 20, 16); for (let k = 0; k <= n; k += n) { ctx.fillRect(k * 150 - 10, -180, 12, 180); }
    for (let k = 0; k < n; k++) { ctx.fillStyle = lg(ctx, 0, -330, 0, -170, [[0, tint(c, 0.15)], [1, shade(c, 0.3)]]); ctx.beginPath(); ctx.roundRect(k * 150, -340, 130, 150, 14); ctx.fill(); ctx.fillStyle = shade(c, 0.1); ctx.beginPath(); ctx.roundRect(k * 150 - 4, -200, 138, 40, 10); ctx.fill(); } ctx.restore(); }
// ---------------------------------------------------------------- the map at the nurses' station: Four Corners
// a state-road map pinned to a cork board: the four state lines meeting at a point, the reservation shaded, mesas
// hatched; red pins arrive one per kick (o.pins = how many)
function hvMap(ctx, x, y, s, t, o = {}) {
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    ctx.fillStyle = '#8a6a44'; ctx.fillRect(-520, -420, 1040, 840); const r = rngFrom(4); for (let k = 0; k < 500; k++) { ctx.fillStyle = `rgba(${r() < 0.5 ? '60,40,20' : '200,160,110'},0.25)`; ctx.fillRect(-520 + r() * 1040, -420 + r() * 840, 3, 3); }
    ctx.fillStyle = '#ece4cc'; ctx.fillRect(-470, -370, 940, 740);
    ctx.fillStyle = 'rgba(210,170,120,0.45)'; ctx.beginPath(); ctx.moveTo(-200, -150); ctx.lineTo(260, -200); ctx.lineTo(300, 160); ctx.lineTo(-100, 260); ctx.lineTo(-260, 60); ctx.closePath(); ctx.fill();   // the reservation
    ctx.strokeStyle = 'rgba(120,60,40,0.8)'; ctx.setLineDash([16, 8]); ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(0, -370); ctx.lineTo(0, 370); ctx.moveTo(-470, 0); ctx.lineTo(470, 0); ctx.stroke(); ctx.setLineDash([]);
    ctx.fillStyle = 'rgba(90,60,40,0.85)'; ctx.font = '800 34px Inter'; ctx.textAlign = 'center'; ctx.fillText('UTAH', -230, -300); ctx.fillText('COLORADO', 230, -300); ctx.fillText('ARIZONA', -230, 330); ctx.fillText('NEW MEXICO', 230, 330);
    ctx.strokeStyle = 'rgba(160,40,40,0.6)'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(-470, 200); ctx.quadraticCurveTo(-100, 120, 120, 180); ctx.quadraticCurveTo(300, 240, 470, 140); ctx.moveTo(150, -370); ctx.lineTo(180, 370); ctx.stroke();   // highways
    ctx.strokeStyle = 'rgba(60,100,160,0.6)'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(-470, -120); ctx.quadraticCurveTo(-200, -60, 30, -130); ctx.quadraticCurveTo(200, -180, 470, -100); ctx.stroke();   // the San Juan river
    const pins = [[-80, 140], [120, 90], [210, -60], [-180, 40], [40, -100], [260, 150], [-40, 230], [150, 220], [-240, -60], [80, 30]];
    pins.slice(0, o.pins ?? 10).forEach(([px, py], i) => { const a = clamp((o.pinsF ?? 10) - i); ctx.fillStyle = 'rgba(0,0,0,0.3)'; ellipse(ctx, px + 6, py + 6, 12, 6); ctx.fill(); ctx.fillStyle = '#d02a2a'; ellipse(ctx, px, py - 18 * (1 - a), 14, 14); ctx.fill(); ctx.fillStyle = 'rgba(255,255,255,0.6)'; ellipse(ctx, px - 4, py - 4 - 18 * (1 - a), 4, 4); ctx.fill(); });
    ctx.restore();
}
// ---------------------------------------------------------------- the CDC van (white, side view)
function hvVan(ctx, x, y, s, T, t, o = {}) {
    ctx.save(); ctx.translate(x, y); ctx.scale(s * (o.dir ?? 1), s); contactShadow(ctx, 0, 0, 600, 0.5);
    const B = () => { ctx.beginPath(); ctx.moveTo(-520, -110); ctx.lineTo(-520, -520); ctx.quadraticCurveTo(-520, -540, -500, -540); ctx.lineTo(300, -540); ctx.quadraticCurveTo(360, -536, 400, -460); ctx.lineTo(470, -320); ctx.quadraticCurveTo(540, -300, 545, -240); ctx.lineTo(545, -110); ctx.closePath(); };
    B(); ctx.fillStyle = lg(ctx, 0, -540, 0, -110, [[0, col(mix('#f4f4f0', T.key, 0.25))], [0.6, '#d8dcdc'], [1, '#9aa0a4']]); ctx.fill(); ctx.strokeStyle = 'rgba(40,40,50,0.6)'; ctx.lineWidth = 4; ctx.stroke();
    ctx.save(); B(); ctx.clip(); ctx.fillStyle = lg(ctx, 0, -220, 0, -110, [[0, col(T.ground, 0)], [1, col(T.ground, 0.55)]]); ctx.fillRect(-600, -230, 1200, 130); ctx.restore();
    ctx.fillStyle = '#1e2a3a'; ctx.beginPath(); ctx.moveTo(310, -500); ctx.lineTo(360, -500); ctx.lineTo(440, -340); ctx.lineTo(310, -340); ctx.closePath(); ctx.fill(); ctx.fillRect(-480, -500, 300, 140);
    ctx.strokeStyle = 'rgba(40,40,50,0.5)'; ctx.lineWidth = 3; ctx.strokeRect(-160, -520, 300, 400); ctx.beginPath(); ctx.moveTo(-10, -520); ctx.lineTo(-10, -120); ctx.stroke();
    ctx.fillStyle = '#1a4a8a'; ctx.fillRect(-500, -300, 1040, 26); ctx.fillStyle = '#1a4a8a'; ctx.font = '900 44px Inter'; ctx.textAlign = 'center'; ctx.fillText(o.label || 'CDC  FIELD TEAM', -10, -360);
    for (const wx of [-340, 340]) { ctx.fillStyle = '#141010'; ctx.beginPath(); ctx.arc(wx, -110, 104, Math.PI, 0); ctx.fill(); ctx.fillStyle = '#1e1a18'; ellipse(ctx, wx, -86, 84, 84); ctx.fill(); ctx.fillStyle = rg(ctx, wx - 8, -94, 4, 46, [[0, '#e8e8ea'], [1, '#6a6e74']]); ellipse(ctx, wx, -86, 44, 44); ctx.fill(); }
    ctx.restore();
}
// ---------------------------------------------------------------- the lab: bench, hood, microscope, racks
function hvMicroscope(ctx, x, y, s, Lt) {
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s); const lx = Lt?.x ?? 0.5;
    const metal = (x0, x1) => lg(ctx, x0, 0, x1, 0, [[0, '#2a2e34'], [0.5 - lx * 0.2, '#d8dce2'], [1, '#3a3e44']]);
    contactShadow(ctx, 0, 0, 260, 0.5);
    ctx.fillStyle = metal(-170, 170); ctx.beginPath(); ctx.roundRect(-170, -60, 340, 60, 14); ctx.fill();
    ctx.fillStyle = metal(-60, 60); ctx.beginPath(); ctx.moveTo(40, -60); ctx.quadraticCurveTo(120, -300, 40, -520); ctx.lineTo(-30, -500); ctx.quadraticCurveTo(40, -300, -30, -60); ctx.fill();
    ctx.fillStyle = metal(-120, 60); ctx.fillRect(-130, -220, 200, 30); ctx.fillStyle = '#f4f8ff'; ellipse(ctx, -40, -160, 40, 10); ctx.fill(); glow(ctx, -40, -170, 90, '#e8f4ff', 0.5);
    ctx.save(); ctx.translate(-30, -420); ctx.rotate(-0.4); ctx.fillStyle = metal(-40, 40); ctx.fillRect(-36, -200, 72, 260); ctx.fillStyle = '#1a1a1e'; ctx.fillRect(-28, -250, 56, 60); ctx.restore();
    ctx.fillStyle = metal(-90, 30); ctx.fillRect(-100, -300, 130, 60); for (const a of [-0.3, 0, 0.3]) { ctx.save(); ctx.translate(-40, -240); ctx.rotate(a); ctx.fillStyle = metal(-14, 14); ctx.fillRect(-12, 0, 24, 50); ctx.restore(); }
    ctx.fillStyle = metal(40, 120); ellipse(ctx, 80, -120, 40, 40); ctx.fill();
    ctx.restore();
}
function hvLab(ctx, t, cam, o = {}) {
    L(ctx, cam, 0.7, () => {
        ctx.fillStyle = lg(ctx, 0, -300, 0, 1400, [[0, '#2a3a4a'], [1, '#4a5a68']]); ctx.fillRect(-600, -400, 2300, 1900);
        // shelves of reagent bottles, a fume hood with its sash lit, a wall clock, a poster of the virus families
        for (let row = 0; row < 3; row++) { const y = 260 + row * 230; ctx.fillStyle = '#8a8e94'; ctx.fillRect(-400, y, 1100, 14); const r = rngFrom(row + 5);
            for (let k = 0; k < 22; k++) { const bx = -380 + k * 50 + r() * 10, h = 60 + r() * 90, c = ['#8a4a2a', '#3a6a8a', '#e8e4d8', '#4a7a4a', '#c8a030'][Math.floor(r() * 5)]; ctx.fillStyle = col(c, 0.85); ctx.beginPath(); ctx.roundRect(bx, y - h, 34, h, 6); ctx.fill(); ctx.fillStyle = '#f4f0e8'; ctx.fillRect(bx + 4, y - h * 0.6, 26, 22); ctx.fillStyle = 'rgba(255,255,255,0.3)'; ctx.fillRect(bx + 4, y - h + 6, 6, h - 12); } }
        ctx.fillStyle = '#c8ccd0'; ctx.fillRect(760, 100, 600, 1100); ctx.fillStyle = rg(ctx, 1060, 500, 50, 500, [[0, '#e8f6ff'], [1, '#8aa4b8']]); ctx.fillRect(800, 300, 520, 500); ctx.strokeStyle = '#6a7078'; ctx.lineWidth = 8; ctx.strokeRect(800, 300, 520, 500);
        for (let k = 0; k < 5; k++) { ctx.fillStyle = '#e8ecee'; ctx.fillRect(860 + k * 90, 680, 26, 100); ctx.fillStyle = k % 2 ? '#d04a4a' : '#4a8ad0'; ctx.fillRect(860 + k * 90, 680, 26, 18); }
        ctx.fillStyle = '#f0f0ea'; ellipse(ctx, 300, 0, 70, 70); ctx.fill(); ctx.strokeStyle = '#2a2a2e'; ctx.lineWidth = 6; ctx.stroke(); const a1 = t * 0.5, a2 = t * 6; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(300, 0); ctx.lineTo(300 + Math.sin(a1) * 40, -Math.cos(a1) * 40); ctx.moveTo(300, 0); ctx.lineTo(300 + Math.sin(a2) * 56, -Math.cos(a2) * 56); ctx.stroke();
        ttGrime(ctx, -600, -400, 2300, 1900, 0.25, 61, 1.4);
    });
    L(ctx, cam, 1, () => {
        ctx.fillStyle = lg(ctx, 0, 1200, 0, 1300, [[0, '#e8ecee'], [1, '#9aa0a8']]); ctx.fillRect(-600, 1200, 2300, 60);   // the bench edge
        ctx.fillStyle = lg(ctx, 0, 1260, 0, 2300, [[0, '#3a3e48'], [1, '#14161c']]); ctx.fillRect(-600, 1260, 2300, 1100);
        ctx.fillStyle = '#2a2e36'; ctx.fillRect(-600, 1080, 2300, 120);
    });
}
// ---------------------------------------------------------------- the deer mouse
// Peromyscus maniculatus: grey-brown back, a sharp line to the snow-white belly and feet, huge dark eyes, big thin ears,
// long whiskers, a long bicoloured tail. Seen from the side; o.run (phase) bounds it, o.sniff twitches the nose, o.up
// raises it onto its haunches, o.look turns the head toward the camera.
function hvMouse(ctx, x, y, s, t, o = {}) {
    const dir = o.dir ?? 1, Lt = o.Lt || { key: '#ffe8c8', rim: '#fff0d8' }, run = o.run, up = o.up ?? 0, look = o.look ?? 0;
    const ph = run != null ? (run % 1) : 0, bound = run != null ? Math.sin(ph * TAU) : 0, sn = o.sniff ? Math.sin(t * 38) * 0.5 + 0.5 : 0;
    ctx.save(); ctx.translate(x, y); ctx.scale(s * dir, s);
    contactShadow(ctx, 0, 4, 150, 0.4);
    ctx.translate(0, -12 * Math.max(0, bound) * (run != null ? 1 : 0)); ctx.rotate(-up * 0.7 + bound * 0.08);
    // tail: long, thin, dark above, pale below, curving
    ctx.lineCap = 'round'; const tw = Math.sin(t * 3 + (o.seed || 0)) * 20;
    ctx.strokeStyle = '#5a4a44'; ctx.lineWidth = 9; ctx.beginPath(); ctx.moveTo(-90, -30); ctx.bezierCurveTo(-170, -10 + tw * 0.3, -230, 20 + tw, -320, 0 + tw); ctx.stroke();
    ctx.strokeStyle = '#e8e0d8'; ctx.lineWidth = 3.5; ctx.beginPath(); ctx.moveTo(-92, -26); ctx.bezierCurveTo(-170, -6 + tw * 0.3, -230, 24 + tw, -318, 4 + tw); ctx.stroke();
    // hind leg + foot (white), front leg + foot
    const hl = run != null ? Math.sin(ph * TAU + 1) * 18 : 0, fl = run != null ? Math.sin(ph * TAU + 2.6) * 20 : 0;
    ctx.fillStyle = '#f2eee8'; ellipse(ctx, -60 + hl, -6, 34, 12, 0.1); ctx.fill(); ctx.fillStyle = '#8a7060'; ellipse(ctx, -55, -40, 40, 36); ctx.fill();
    ctx.fillStyle = '#f2eee8'; ellipse(ctx, 60 + fl, -6, 16, 8); ctx.fill();
    // body: a soft pear, grey-brown back, white belly
    const body = () => { ctx.beginPath(); ctx.moveTo(-110, -40); ctx.bezierCurveTo(-120, -120, 20, -140, 70, -95); ctx.quadraticCurveTo(100, -70, 90, -40); ctx.quadraticCurveTo(40, -2, -40, -4); ctx.quadraticCurveTo(-110, -6, -110, -40); ctx.closePath(); };
    body(); ctx.fillStyle = lg(ctx, 0, -140, 0, -4, [[0, '#7a6050'], [0.5, '#a08470'], [0.62, '#c8b4a0'], [0.68, '#f4f0ea'], [1, '#e0dad2']]); ctx.fill();
    ctx.save(); body(); ctx.clip(); const r = rngFrom(7); ctx.strokeStyle = 'rgba(60,40,30,0.25)'; ctx.lineWidth = 1.5; for (let k = 0; k < 90; k++) { const px = -110 + r() * 200, py = -140 + r() * 80; ctx.beginPath(); ctx.moveTo(px, py); ctx.lineTo(px - 10, py + 4); ctx.stroke(); }
    ctx.fillStyle = col(Lt.rim, 0.35); ctx.beginPath(); ctx.ellipse(-10, -128, 70, 10, -0.1, 0, TAU); ctx.fill(); ctx.restore();
    ctx.strokeStyle = 'rgba(40,24,18,0.5)'; ctx.lineWidth = 2.5; body(); ctx.stroke();
    // head: pointed muzzle, the big ear, the dark eye with a catchlight, pink nose, whiskers
    ctx.save(); ctx.translate(80, -80); ctx.rotate(-0.15 - up * 0.2 + sn * 0.04); ctx.scale(1 - look * 0.25, 1);
    ctx.fillStyle = lg(ctx, 0, -50, 0, 40, [[0, '#8a7060'], [0.55, '#b8a08c'], [0.7, '#f2eee8']]); ctx.beginPath(); ctx.moveTo(-30, -40); ctx.bezierCurveTo(30, -60, 80, -20, 96 + sn * 3, 0); ctx.quadraticCurveTo(60, 30, -10, 28); ctx.quadraticCurveTo(-40, 0, -30, -40); ctx.fill(); ctx.strokeStyle = 'rgba(40,24,18,0.5)'; ctx.lineWidth = 2.5; ctx.stroke();
    ctx.fillStyle = '#c8a090'; ellipse(ctx, -6, -66, 30, 40, -0.3); ctx.fill(); ctx.fillStyle = '#f0b8b0'; ellipse(ctx, -4, -64, 19, 28, -0.3); ctx.fill(); ctx.strokeStyle = 'rgba(60,30,30,0.5)'; ctx.lineWidth = 2; ellipse(ctx, -6, -66, 30, 40, -0.3); ctx.stroke();
    ctx.fillStyle = '#0c0808'; ellipse(ctx, 34, -16, 15, 14); ctx.fill(); ctx.fillStyle = 'rgba(255,255,255,0.9)'; ellipse(ctx, 29, -21, 5, 5); ctx.fill(); ctx.fillStyle = col(Lt.key, 0.4); ellipse(ctx, 38, -10, 4, 3); ctx.fill();
    ctx.fillStyle = '#e88890'; ellipse(ctx, 96 + sn * 3, 0, 8, 7); ctx.fill();
    ctx.strokeStyle = 'rgba(250,250,245,0.7)'; ctx.lineWidth = 1.2; for (let k = 0; k < 6; k++) { ctx.beginPath(); ctx.moveTo(80, 4); ctx.quadraticCurveTo(120, -10 + k * 6 + sn * 4, 160, -24 + k * 12 + sn * 6); ctx.stroke(); }
    ctx.restore();
    ctx.restore();
}
// ---------------------------------------------------------------- the shed: plank walls with light leaking through the gaps
// a dark board shed; sun blades through the cracks and the open door; shelves of tools, sacks, a jar, an old chair;
// mouse droppings and nest debris on the floor; dust hanging in every blade of light (o.dust 0..1 = how much is stirred)
function hvShed(ctx, t, cam, o = {}) {
    const dust = o.dust ?? 0.3, sunA = o.sunA ?? 1;
    L(ctx, cam, 0.75, () => {
        ctx.fillStyle = '#1a120e'; ctx.fillRect(-600, -400, 2300, 2900);
        for (let k = 0; k < 26; k++) { const x = -500 + k * 90, c = ['#4a3426', '#3a2a1e', '#523a2a'][k % 3]; ctx.fillStyle = c; ctx.fillRect(x, -400, 84, 1900); ctx.strokeStyle = 'rgba(20,12,8,0.4)'; ctx.lineWidth = 2; const r = rngFrom(k); for (let q = 0; q < 6; q++) { const yy = -300 + r() * 1700; ctx.beginPath(); ctx.moveTo(x + 6, yy); ctx.quadraticCurveTo(x + 40, yy + 30, x + 78, yy + 10); ctx.stroke(); }
            ctx.fillStyle = `rgba(255,220,160,${(0.55 + 0.3 * hash(k)) * sunA})`; ctx.fillRect(x + 84, -400, 6, 1900); }
        // the shelf with jars, a lantern, coffee cans; sacks on the floor; a shovel and a broom leaning
        ctx.fillStyle = '#5a4230'; ctx.fillRect(-300, 560, 900, 26); for (let k = 0; k < 8; k++) { const bx = -270 + k * 105; ctx.fillStyle = ['#8a6a40', '#6a7a8a', '#9a3a2a', '#c8b080'][k % 4]; ctx.beginPath(); ctx.roundRect(bx, 470 - (k % 3) * 20, 70, 90 + (k % 3) * 20, 8); ctx.fill(); ctx.fillStyle = 'rgba(255,255,255,0.15)'; ctx.fillRect(bx + 6, 480, 10, 70); }
        ttSack(ctx, 900, 1500, 1.6, '#9a8460', 3); ttSack(ctx, 1080, 1520, 1.4, '#8a7656', 5); ttCrate(ctx, -300, 1520, 280, 220, '#5a4028', 2);
        ctx.strokeStyle = '#6a4a30'; ctx.lineWidth = 14; ctx.beginPath(); ctx.moveTo(760, 1500); ctx.lineTo(680, 700); ctx.stroke();
        // V2 polish: a lived-in shed. Tools hung on nails, a coil of rope, a saw, a horseshoe; an upper shelf of
        // coffee cans and a kerosene lantern on a hook; a workbench with a vise; cobwebs in the rafters; a broken chair.
        ctx.fillStyle = '#3a2a1c'; ctx.fillRect(-500, 240, 2100, 18);   // a rafter
        for (const [x0, y0, sz] of [[-500, 258, 260], [1500, 258, 240]]) { ctx.strokeStyle = 'rgba(220,210,190,0.22)'; ctx.lineWidth = 1.4; const dx = x0 < 0 ? 1 : -1;
            for (let k = 0; k < 7; k++) { const a = k / 6 * Math.PI / 2; ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x0 + dx * Math.cos(a) * sz, y0 + Math.sin(a) * sz); ctx.stroke(); }
            for (let q = 1; q < 6; q++) { ctx.beginPath(); for (let k = 0; k <= 6; k++) { const a = k / 6 * Math.PI / 2, rr = q / 6 * sz * (0.9 + 0.1 * Math.sin(k * 3)); const px = x0 + dx * Math.cos(a) * rr, py = y0 + Math.sin(a) * rr; k ? ctx.lineTo(px, py) : ctx.moveTo(px, py); } ctx.stroke(); } }
        ctx.fillStyle = '#4a3424'; ctx.fillRect(820, 330, 560, 20);
        for (let k = 0; k < 6; k++) { const bx = 840 + k * 85; ctx.fillStyle = ['#a83a2a', '#6a6a60', '#c8a050', '#3a5a7a'][k % 4]; ctx.beginPath(); ctx.roundRect(bx, 250 - (k % 2) * 16, 60, 80 + (k % 2) * 16, 5); ctx.fill(); ctx.fillStyle = 'rgba(255,240,210,0.18)'; ctx.fillRect(bx + 6, 262, 8, 56); }
        // the lantern on its hook (unlit), a coil of rope, a bow saw, a horseshoe
        ctx.strokeStyle = '#2a2018'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(240, 258); ctx.lineTo(240, 330); ctx.stroke(); ctx.fillStyle = '#5a4a3a'; ctx.beginPath(); ctx.roundRect(206, 330, 68, 110, 12); ctx.fill(); ctx.fillStyle = 'rgba(200,190,160,0.35)'; ctx.fillRect(218, 350, 44, 66);
        ctx.strokeStyle = '#a88a5a'; ctx.lineWidth = 10; for (let k = 0; k < 5; k++) { ctx.beginPath(); ctx.ellipse(1240, 760 + k * 6, 90 - k * 4, 110 - k * 5, 0.1, 0, Math.PI * 2); ctx.stroke(); }
        ctx.strokeStyle = '#6a5038'; ctx.lineWidth = 12; ctx.beginPath(); ctx.moveTo(920, 640); ctx.quadraticCurveTo(1040, 520, 1120, 660); ctx.stroke(); ctx.fillStyle = '#8a8e92'; ctx.beginPath(); ctx.moveTo(926, 650); ctx.lineTo(1114, 666); ctx.lineTo(1110, 690); ctx.lineTo(930, 676); ctx.fill();
        ctx.strokeStyle = '#4a4440'; ctx.lineWidth = 14; ctx.beginPath(); ctx.arc(1000, 860, 46, Math.PI * 0.15, Math.PI * 0.85, true); ctx.stroke();
        // the workbench with a vise and a coffee can of nails, a hand plane, a rag
        ctx.fillStyle = '#5a4028'; ctx.fillRect(820, 1110, 640, 40); ctx.fillStyle = '#3a2a1c'; ctx.fillRect(840, 1150, 34, 360); ctx.fillRect(1400, 1150, 34, 360); ctx.fillRect(840, 1360, 600, 22);
        ctx.fillStyle = '#4a5054'; ctx.fillRect(860, 1060, 90, 54); ctx.fillRect(880, 1030, 50, 30); ctx.fillStyle = '#8a3a2a'; ctx.fillRect(1060, 1040, 70, 72); ctx.fillStyle = '#6a5a40'; ctx.beginPath(); ctx.roundRect(1180, 1074, 130, 38, 8); ctx.fill(); ctx.fillStyle = '#9a8a70'; ctx.fillRect(1330, 1090, 80, 22);
        // droppings and shredded nest stuff by the sacks (the clue)
        const rd = rngFrom(77); for (let k = 0; k < 40; k++) { ctx.fillStyle = 'rgba(16,10,6,0.85)'; const dx = 820 + rd() * 360, dy = 1500 + rd() * 60; ctx.beginPath(); ctx.ellipse(dx, dy, 4, 2, rd() * 3, 0, Math.PI * 2); ctx.fill(); }
        for (let k = 0; k < 24; k++) { ctx.strokeStyle = 'rgba(200,180,140,0.6)'; ctx.lineWidth = 2; const dx = 780 + rd() * 160, dy = 1480 + rd() * 50; ctx.beginPath(); ctx.moveTo(dx, dy); ctx.lineTo(dx + (rd() - 0.5) * 30, dy - rd() * 14); ctx.stroke(); }
    });
    L(ctx, cam, 1, () => {
        ctx.fillStyle = lg(ctx, 0, 1450, 0, 2300, [[0, '#4a3a2c'], [1, '#2a2018']]); ctx.fillRect(-600, 1450, 2300, 900);
        const r = rngFrom(19); for (let k = 0; k < 700; k++) { const x = -400 + r() * 1900, y = 1460 + Math.pow(r(), 0.8) * 800; ctx.fillStyle = r() < 0.3 ? 'rgba(20,12,8,0.7)' : `rgba(${140 + r() * 60},${110 + r() * 40},${80 + r() * 30},0.35)`; ellipse(ctx, x, y, 2 + r() * 4, 1 + r() * 2, r()); ctx.fill(); }   // dust, straw, droppings
        // sun blades from the door gap (left) across the floor
        ctx.save(); ctx.globalCompositeOperation = 'screen'; for (let k = 0; k < 5; k++) { const x0 = -200 + k * 40; ctx.fillStyle = `rgba(255,214,150,${0.16 * sunA})`; ctx.beginPath(); ctx.moveTo(x0, -400); ctx.lineTo(x0 + 26, -400); ctx.lineTo(x0 + 1100 + k * 50, 2300); ctx.lineTo(x0 + 900 + k * 50, 2300); ctx.closePath(); ctx.fill(); } ctx.restore();
        // dust motes in the light: more as dust rises
        ctx.save(); ctx.globalCompositeOperation = 'screen'; const n = Math.round(120 + 600 * dust); for (let k = 0; k < n; k++) { const h1 = hash(k * 3.1), h2 = hash(k * 7.7), px = -200 + h1 * 1500 + Math.sin(t * 0.7 + k) * 30, py = 300 + h2 * 1700 - ((t * (10 + 20 * h1)) % 200) + Math.cos(t * 0.5 + k) * 20;
            const inBeam = Math.abs((px - (-200 + (py + 400) * 0.45))) < 400 ? 1 : 0.25; ctx.fillStyle = `rgba(255,228,180,${(0.25 + 0.5 * hash(k * 2)) * inBeam})`; ellipse(ctx, px, py, 1.5 + 2.5 * hash(k), 1.5 + 2.5 * hash(k)); ctx.fill(); } ctx.restore();
    });
}
