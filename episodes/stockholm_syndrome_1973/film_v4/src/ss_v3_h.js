// ============================================================================
// STOCKHOLM SYNDROME — 1973 · full film V3, section H (36.3636–45.4545 s): THE PSYCHOLOGICAL REVERSAL
//   Outside, the police close in; inside, Karin is now afraid of THEM. She dials the Prime Minister on the vault's
//   rotary telephone and begs to be let out with her captors, because she fears a police assault will kill them all.
//   The cross-cutting tightens on the snare build and everything freezes on the stop (45.0).
//   H1  36.364  brass 3+3+2: Norrmalmstorg in the evening siege light, POLIS cars, beacons, rifles, the bank
//   H2  37.273  S01's framing again: Karin's eyes in the beacon; a thump overhead (37.623) and her eyes go UP, then
//               (37.955) to the door: what she fears now is outside
//   H3  38.182  the rotary dial, ECU: the 3 and the 2, the wheel pulled to the stop, returning through its clicks
//   H4  39.091  low by the telephone: the last digit (5); the gunman stands over her, watching; Sven, Maj, the partner
//   H5  40.000  the ring connects: Karin pleads into the handset (only her side), a tear, her hand twisting the cord
//   H6  40.909  the men listen: the gunman and the partner, Karin soft in the foreground; glances on the clap
//   H7  41.818  the floor above: police with the core drill; it bites on 42.273
//   H8  42.727  she hears it: eyes up, dust sifting onto her hair (the snare's 8ths begin)
//   H9  43.182  upstairs: an officer pulls his gas mask on, two masked officers raise rifles (43.409)
//   H10 43.759  the vault door from outside: rifles levelled at it (the 16ths)
//   H11 43.986  the ceiling gives: the core bit comes through
//   H12 44.214  insert: the gunman's hand tightens on the grip
//   H13 44.441  the line of fire: the hostages sit before the door, the robbers beside it, guns on the gap
//   H14 44.668  Karin's eyes, ECU: from the door up to the ceiling (44.759)
//   H15 44.895  I1's set-up: everyone looks up at the drilled hole; 45.000 STOP: the frame freezes, drains of colour,
//               pushes in (a cold punch on the 45.123 rip) and lands on I1's framing for the gas (45.4545)
// No text is added (the captions are the driver's); the Prime Minister stays off screen and unnamed.
// ============================================================================
'use strict';
ssSection(36.3636, 45.4545, 'H');
let SH_HI = false;   // lab switch: redraw the ECU faces' eye band at full resolution (+1.5 s a frame; barely visible)
const SH_STOP = 45.0, SH_END = 45.4545, SH_BLUE = '#5a80ff', SH_BLUE2 = '#a8c0ff';
const sHev = k => (BM.events[k] || []).map(e => e.t ?? e);
const sHDIAL = sHev('dial'), sHLEAD = sHev('lead').filter(x => x > 40.3 && x < 45.1), sHSN = sHev('snare_build');
// the dial's winds (from the score): [wind time, digit]; each pull lasts 0.19 s; the wheel returns through the clicks
const sHWIND = [[38.182, 3], [38.759, 2], [39.214, 5]];
function sHClicks(i) { const a = sHWIND[i][0], b = i + 1 < sHWIND.length ? sHWIND[i + 1][0] : 40.0; return sHDIAL.filter(x => x > a + 0.05 && x < b - 0.02); }
// late-day siege light (Norrmalmstorg, about seven in the evening): a low sun from the left (west), warm; the
// beacons blue
const SH_LT_EV = { x: -0.7, key: '#ffd6a0', amb: '#4a4458', rim: '#ffcf96', rimK: 1.1, k: 1 };
const SH_SKY = ['#5f73a6', '#a4a6c2', '#f0b98a', '#f6d2a2'];
// ---------------------------------------------------------------- small utilities
function sHlit(c, q, key = '#fff2dc') { return col(mix(c, q >= 0 ? key : '#05060c', Math.abs(q))); }
// dust falling through a frame (deterministic): n specks from a source band, accelerating, drifting; o.y0 the top
function sHDust(ctx, t, t0, x0, x1, n, seed, o = {}) {
    if (t < t0) return; const g = o.g ?? 900, top = o.y0 ?? -20, a = o.a ?? 0.8, c = o.c || '#e8dccb';
    ctx.save();
    for (let i = 0; i < n; i++) { const r1 = hash(seed + i * 1.37), r2 = hash(seed + i * 2.71), r3 = hash(seed + i * 3.91), te = t - t0 - r2 * (o.spread ?? 0.5); if (te < 0) continue;
        const x = lerp(x0, x1, r1) + Math.sin(te * (1.5 + r3 * 2) + i) * (o.drift ?? 14) * te * 2, y = top + (o.v0 ?? 60) * te + 0.5 * g * (0.5 + r3) * te * te;
        if (y > (o.yMax ?? H + 40)) continue; const s = (o.size ?? 2.2) * (0.5 + r3 * 1.3);
        ctx.globalAlpha = a * (0.45 + 0.55 * r2); ctx.fillStyle = r3 > 0.75 ? '#fff6e6' : c; ctx.beginPath(); ctx.ellipse(x, y, s, s * (1 + Math.min(2, te * 2)), 0, 0, TAU); ctx.fill(); }
    ctx.restore();
}
// a plume of dust (soft, additive-ish clouds) at (x, y), growing with u, radius r
function sHPuff(ctx, x, y, r, u, a, seed, c = '220,208,190') {
    if (u <= 0 || a <= 0.01) return; ctx.save();
    for (let k = 0; k < 7; k++) { const an = hash(seed + k) * TAU, d = r * 0.6 * u * hash(seed + k * 3.3), rr = r * (0.4 + 0.6 * u) * (0.5 + 0.5 * hash(seed + k * 5.1));
        const px = x + Math.cos(an) * d, py = y + Math.sin(an) * d * 0.6 - r * 0.3 * u;
        ctx.fillStyle = rg(ctx, px, py, 0, rr, [[0, `rgba(${c},${0.35 * a})`], [1, `rgba(${c},0)`]]); ctx.beginPath(); ctx.arc(px, py, rr, 0, TAU); ctx.fill(); }
    ctx.restore();
}
// ---------------------------------------------------------------- the police
// officers: the period uniform (a dark navy tunic, a light blue shirt, a black tie, navy trousers, black shoes) on
// seeded faces (no two alike), the peaked cap drawn over the head (sHCap)
const SH_COP = { top: 'blazer', blazer: '#1d2538', shirtCol: '#b4c4d8', tie: '#10131a', legs: '#1b2131', shoeCol: '#0e0e12', glasses: undefined, freckles: 0 };
const sH_COPS = [7811, 7823, 7837, 7841, 7853, 7867, 7879, 7883, 7891, 7901].map((sd, i) => ssPerson70(sd, { female: false, age: 0.1 + 0.08 * (i % 5),
    over: Object.assign({}, SH_COP, { hair: ['crop', 'side70', 'crop', 'shag70'][i % 4], moustache: i % 3 === 1 ? 1 : 0, sideburns: i % 2, rugged: 0.45 + 0.12 * (i % 4),
        jawW: 1.06 + 0.04 * (i % 3), chin: 1.06 + 0.03 * (i % 4), browW: 1.2 + 0.06 * (i % 3), stubble: i % 3 === 2 ? 0.25 : 0.08, eyeS: 0.86 + 0.03 * (i % 3) }) }));
// the peaked cap over a head whose eye centre is (x, y) at face scale s: a navy crown flaring out above a black
// band, a glossy black visor, a gilt badge; it turns with the head (the front shifts with the yaw)
function sHCap(ctx, x, y, s, ex, Lt = SH_LT_EV, o = {}) {
    const yaw = clamp(ex.yaw || 0, -0.9, 0.9), pit = clamp(ex.pitch || 0, -0.6, 0.6), R = ex.roll || 0, lx = Lt.x ?? 0.5, key = Lt.key || '#ffffff';
    const c0 = yaw * 42, cf = yaw * 118, cw = Math.cos(yaw), cr = o.crown || '#1c2436', bd = o.band || '#0c0e14';
    ctx.save(); ctx.translate(x, y); ctx.rotate(R); ctx.scale(s, s); ctx.translate(0, 58 - pit * 46 + (o.dy || 0)); ctx.scale(1.0, 0.9);
    // the crown: a stiff oval top wider than the head, seen from a little below (its underside a dark band)
    ctx.save(); ctx.translate(0, -256); ctx.scale(1, 1.9); ctx.translate(0, 256);
    ctx.fillStyle = lg(ctx, c0 - 230, 0, c0 + 230, 0, [[0, sHlit(cr, lx < 0 ? 0.28 : -0.4, key)], [0.5, sHlit(cr, -0.05, key)], [1, sHlit(cr, lx < 0 ? -0.4 : 0.28, key)]]);
    ctx.beginPath(); ctx.moveTo(c0 - 170, -196); ctx.lineTo(c0 - 178, -258); ctx.bezierCurveTo(c0 - 236, -268, c0 - 246, -312, c0 - 206, -326); ctx.bezierCurveTo(c0 - 110, -350, c0 + 110, -350, c0 + 206, -326);
    ctx.bezierCurveTo(c0 + 246, -312, c0 + 236, -268, c0 + 178, -258); ctx.lineTo(c0 + 170, -196); ctx.closePath(); ctx.fill();
    ctx.fillStyle = 'rgba(0,0,0,0.35)'; ctx.beginPath(); ctx.moveTo(c0 - 222, -290); ctx.bezierCurveTo(c0 - 120, -262, c0 + 120, -262, c0 + 222, -290); ctx.lineTo(c0 + 178, -258); ctx.bezierCurveTo(c0 + 90, -246, c0 - 90, -246, c0 - 178, -258); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = col(mix(cr, key, 0.4), 0.5); ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(c0 - 200, -327); ctx.bezierCurveTo(c0 - 110, -349, c0 + 110, -349, c0 + 200, -327); ctx.stroke(); ctx.restore();
    // the band (black mohair), a thin light piping above it
    ctx.fillStyle = lg(ctx, c0 - 175, 0, c0 + 175, 0, [[0, sHlit(bd, lx < 0 ? 0.15 : -0.3, key)], [0.5, bd], [1, sHlit(bd, lx < 0 ? -0.3 : 0.15, key)]]);
    ctx.beginPath(); ctx.moveTo(c0 - 176, -256); ctx.bezierCurveTo(c0 - 80, -246 + 6, cf + 80, -244 + 6, c0 + 176, -256); ctx.lineTo(c0 + 170, -194); ctx.bezierCurveTo(cf + 80, -180, cf - 80, -180, c0 - 170, -194); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = 'rgba(150,170,200,0.55)'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(c0 - 176, -254); ctx.bezierCurveTo(c0 - 80, -242, cf + 80, -240, c0 + 176, -254); ctx.stroke();
    // the badge: a gilt oval with a crown on it
    ctx.save(); ctx.translate(cf, -222); ctx.scale(cw, 1); ctx.fillStyle = lg(ctx, 0, -26, 0, 26, [[0, '#fff0b0'], [0.5, '#d8a840'], [1, '#7a5a1a']]); ctx.beginPath(); ctx.ellipse(0, 0, 21, 27, 0, 0, TAU); ctx.fill();
    ctx.fillStyle = '#5a3e12'; ctx.beginPath(); ctx.moveTo(-11, 4); ctx.lineTo(-11, -8); ctx.lineTo(-5, -2); ctx.lineTo(0, -12); ctx.lineTo(5, -2); ctx.lineTo(11, -8); ctx.lineTo(11, 4); ctx.closePath(); ctx.fill(); ctx.restore();
    // the visor: a glossy black crescent over the brow, foreshortened with the yaw
    ctx.save(); ctx.translate(cf, -186); ctx.scale(cw, 1);
    ctx.fillStyle = lg(ctx, 0, -10, 0, 52, [[0, '#24262c'], [0.45, '#08090c'], [1, '#141518']]);
    ctx.beginPath(); ctx.moveTo(-158, -6); ctx.bezierCurveTo(-120, 44 + pit * 30, 120, 44 + pit * 30, 158, -6); ctx.bezierCurveTo(90, 12, -90, 12, -158, -6); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = col(key, 0.5); ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(-100 + lx * 30, 22); ctx.bezierCurveTo(-40 + lx * 30, 33, 40 + lx * 30, 33, 90 + lx * 30, 21); ctx.stroke();
    ctx.restore(); ctx.restore();
}
// the gas mask (a period civil-defence type): a black rubber face piece from the forehead to under the chin, two
// round glass eyepieces in metal rims, the filter canister screwed on at the mouth; k (0..1) pulls it up onto the face
// from the chest (the face is drawn first); it turns with the head
function sHMask(ctx, x, y, s, ex, Lt = SH_LT_EV, o = {}) {
    const k = o.k ?? 1, yaw = clamp(ex.yaw || 0, -0.8, 0.8), cw = Math.cos(yaw), cf = yaw * 112, lx = Lt.x ?? 0.5, key = Lt.key || '#ffffff', rub = o.col || '#2a2c2a';
    const lift = (1 - easeOut(k, 2)), R = (ex.roll || 0) + 0.35 * lift * (o.side || 1);
    ctx.save(); ctx.translate(x, y + lift * 330 * s); ctx.rotate(R); ctx.scale(s, s); ctx.translate(0, -(ex.pitch || 0) * 40);
    // the straps over the temples and round the back of the head
    ctx.strokeStyle = '#18191a'; ctx.lineWidth = 26; ctx.lineCap = 'round';
    for (const sd of [-1, 1]) { const ex_ = sd * 168 * (sd * yaw > 0 ? 0.78 : 1.02) + yaw * 40; ctx.beginPath(); ctx.moveTo(cf + sd * 130 * cw, -110); ctx.quadraticCurveTo(ex_ + sd * 10, -170, ex_, -230); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(cf + sd * 140 * cw, 70); ctx.quadraticCurveTo(ex_ + sd * 16, 40, ex_ + sd * 6, 0); ctx.stroke(); }
    // the face piece
    ctx.save(); ctx.translate(cf, 0); ctx.scale(cw, 1);
    const shp = () => { ctx.beginPath(); ctx.moveTo(0, -150); ctx.bezierCurveTo(110, -152, 176, -100, 178, -10); ctx.bezierCurveTo(182, 90, 150, 190, 80, 248); ctx.bezierCurveTo(40, 274, -40, 274, -80, 248);
        ctx.bezierCurveTo(-150, 190, -182, 90, -178, -10); ctx.bezierCurveTo(-176, -100, -110, -152, 0, -150); ctx.closePath(); };
    shp(); ctx.fillStyle = rg(ctx, -lx * 60, -40, 20, 260, [[0, sHlit(rub, 0.16, key)], [0.7, rub], [1, sHlit(rub, -0.6)]]); ctx.fill();
    ctx.save(); shp(); ctx.clip(); ctx.strokeStyle = 'rgba(0,0,0,0.35)'; ctx.lineWidth = 8;
    for (const a of [-1, 1]) { ctx.beginPath(); ctx.moveTo(a * 60, 230); ctx.quadraticCurveTo(a * 150, 120, a * 150, -20); ctx.stroke(); }
    ctx.strokeStyle = col(key, 0.22); ctx.lineWidth = 10; ctx.beginPath(); ctx.moveTo(-lx * 150, -60); ctx.quadraticCurveTo(-lx * 165, 60, -lx * 120, 170); ctx.stroke(); ctx.restore();
    // the eyepieces
    for (const sd of [-1, 1]) { const ex0 = sd * 70, ey0 = -6, rr = 50;
        ctx.fillStyle = '#9a9a94'; ctx.beginPath(); ctx.arc(ex0, ey0, rr + 12, 0, TAU); ctx.fill(); ctx.fillStyle = '#5a5a56'; ctx.beginPath(); ctx.arc(ex0, ey0, rr + 5, 0, TAU); ctx.fill();
        ctx.fillStyle = rg(ctx, ex0 - 10, ey0 - 14, 4, rr, [[0, '#3a4660'], [0.7, '#141a26'], [1, '#07090e']]); ctx.beginPath(); ctx.arc(ex0, ey0, rr, 0, TAU); ctx.fill();
        if (o.eyes !== false) { ctx.fillStyle = 'rgba(30,22,20,0.55)'; ctx.beginPath(); ctx.ellipse(ex0 + (ex.lookX || 0) * 10, ey0 + 4, 20, 13, 0, 0, TAU); ctx.fill(); }
        const rf = o.refl || [SH_BLUE2, 0.6]; ctx.strokeStyle = col(rf[0], rf[1]); ctx.lineWidth = 7; ctx.beginPath(); ctx.arc(ex0, ey0, rr - 12, -2.6, -1.5); ctx.stroke();
        ctx.fillStyle = col('#ffffff', 0.5 * rf[1]); ctx.beginPath(); ctx.arc(ex0 - 18, ey0 - 22, 7, 0, TAU); ctx.fill(); }
    // the exhale valve and the canister (its axis forward and down: with the yaw we see its side)
    ctx.restore();
    const cx = cf * 1.12, cy = 168, side = yaw * 70;
    ctx.fillStyle = '#1c1d1e'; ctx.beginPath(); ctx.ellipse(cx, cy - 10, 70 * cw + 8, 62, 0, 0, TAU); ctx.fill();
    ctx.fillStyle = lg(ctx, cx - 70, 0, cx + 70, 0, [[0, sHlit('#5a5e54', lx < 0 ? 0.3 : -0.3, key)], [0.5, '#4a4e46'], [1, sHlit('#5a5e54', lx < 0 ? -0.35 : 0.25, key)]]);
    ctx.beginPath(); ctx.moveTo(cx - 64, cy); ctx.lineTo(cx - 64 + side, cy + 86); ctx.lineTo(cx + 64 + side, cy + 86); ctx.lineTo(cx + 64, cy); ctx.closePath(); ctx.fill();
    ctx.fillStyle = sHlit('#5a5e54', 0.12, key); ctx.beginPath(); ctx.ellipse(cx + side, cy + 86, 64, 30, 0, 0, TAU); ctx.fill();
    ctx.strokeStyle = 'rgba(0,0,0,0.4)'; ctx.lineWidth = 5; for (let r = 0; r < 4; r++) { ctx.beginPath(); ctx.ellipse(cx + side * (0.25 + r * 0.2), cy + 18 + r * 18, 64, 28, 0, 0.1, Math.PI - 0.1); ctx.stroke(); }
    ctx.fillStyle = '#121212'; ctx.beginPath(); ctx.ellipse(cx + side, cy + 86, 30, 14, 0, 0, TAU); ctx.fill();
    ctx.restore();
}
// a rifle (a bolt-action service rifle with a wooden stock): units cm, origin at the trigger, the barrel along +x
function sHRifle(ctx, x, y, s, rot, Lt = SH_LT_EV, o = {}) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s * (o.flip ? -1 : 1));
    const wood = o.wood || '#7a4a26', st = '#2a2c30', key = Lt.key || '#fff';
    ctx.fillStyle = lg(ctx, 0, -4, 0, 10, [[0, sHlit(wood, 0.3, key)], [0.5, wood], [1, sHlit(wood, -0.5)]]);   // the stock: butt, wrist, fore-end
    ctx.beginPath(); ctx.moveTo(-40, -2); ctx.lineTo(-40, 10); ctx.lineTo(-30, 9); ctx.quadraticCurveTo(-10, 5, -3, 6); ctx.lineTo(1, 2); ctx.lineTo(44, 2); ctx.lineTo(46, -1.6); ctx.lineTo(8, -2.2); ctx.lineTo(-6, -2.4); ctx.quadraticCurveTo(-20, -2.6, -40, -2); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#1a1612'; ctx.fillRect(-41, -2.4, 2, 12.8);   // the butt plate
    ctx.fillStyle = lg(ctx, 0, -4, 0, 1, [[0, sHlit(st, 0.4, key)], [1, st]]); ctx.fillRect(-2, -4.2, 22, 2.6);   // the receiver
    ctx.fillRect(18, -3.6, 58, 1.7);   // the barrel
    ctx.fillStyle = st; ctx.fillRect(74, -4.4, 2, 1.4); ctx.fillRect(8, -5.0, 3, 1.2);   // sights
    ctx.strokeStyle = sHlit(st, 0.3, key); ctx.lineWidth = 0.8; ctx.beginPath(); ctx.moveTo(10, -3.2); ctx.lineTo(13, -6); ctx.stroke(); ctx.fillStyle = sHlit(st, 0.4, key); ctx.beginPath(); ctx.arc(13.3, -6.3, 1.1, 0, TAU); ctx.fill();   // the bolt handle
    ctx.strokeStyle = st; ctx.lineWidth = 0.7; ctx.beginPath(); ctx.arc(1.5, 2.6, 2.4, 0.2, Math.PI - 0.2); ctx.stroke();   // the trigger guard
    if (o.sling) { ctx.strokeStyle = '#3a2a1c'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(-30, 8.5); ctx.quadraticCurveTo(0, 18, 36, 2.5); ctx.stroke(); }
    ctx.restore();
}
// a figure holding the rifle: arms to the grip (right hand) and the fore-end (left), aimed (aim 1: at the shoulder,
// levelled along dir) or held at port arms (aim 0: diagonal across the chest)
function sHRifleArms(C, P, F, sF, fo, aim, dir, Lt, o = {}) {
    const sL = cvFig2Socket(F.x, F.y, sF, P, fo, -1), sR = cvFig2Socket(F.x, F.y, sF, P, fo, 1);
    const rs = sF * (o.rs ?? 18.9);   // cm -> px at this figure (the head, 23 cm, is 435 face units)
    const port = [sL[0] + 30 * sF, sL[1] + 700 * sF], aimAt = [sL[0] + 20 * sF, sL[1] + 70 * sF];
    const g = [lerp(port[0], aimAt[0], aim), lerp(port[1], aimAt[1], aim)], rot = lerp(-0.95, dir, aim);
    const fl = lerp(22, 30, aim), fore = [g[0] + Math.cos(rot) * fl * rs, g[1] + Math.sin(rot) * fl * rs];
    const grip = [g[0] + Math.cos(rot + 1.4) * 4 * rs, g[1] + Math.sin(rot + 1.4) * 4 * rs];
    const rifle = c => { const M = c.getTransform(); c.setTransform(CV2_BASE); sHRifle(c, g[0], g[1], rs, rot, Lt, {}); c.setTransform(M); };
    const hd = (pose, extra) => (c, q) => { if (extra) extra(c); return cvHand2(c, q.wx + q.fwdx * 6, q.wy + q.fwdy * 6, 1, Math.atan2(q.fwdy, q.fwdx) + Math.PI / 2 + 0.2, q.side || 1, P.skin, Lt, { pose, roll: 1.2, size: 1.0 }); };
    return { L: { w: grip, elbow: [sL[0] - 120 * sF * (1 - aim) - 60 * sF * aim, lerp(sL[1] + 560 * sF, sL[1] + 330 * sF, aim)], handFn: (c, q) => { rifle(c); return cvHand2(c, q.wx + q.fwdx * 6, q.wy + q.fwdy * 6, 1, Math.atan2(q.fwdy, q.fwdx) + Math.PI / 2 + 0.25, -1, P.skin, Lt, { pose: 'fist', roll: 1.25, size: 1.05 }); } },
             R: { w: fore, elbow: [lerp(sR[0] + 110 * sF, fore[0] - 120 * sF, aim), lerp(sR[1] + 540 * sF, fore[1] + 160 * sF, aim)], hand: { pose: 'hold', roll: 1.9 } }, g, rot };
}
// a 1973 Swedish police car: sBCar70 in black with white doors, POLIS on the front doors and a blue rotating beacon
// on the roof. Returns the beacon's screen position and its flash (b) for the shot's light.
function sHPoliceCar(ctx, C, o) {
    const O = Object.assign({ ax: 'x', dir: 1, col: '#16171b' }, o), hw = 0.87, hl = 4.65 / 2, h0 = 0.3, h1 = 0.84, h2 = 1.42;
    sBCar70(ctx, C, O);
    for (const sd of [-1, 1]) { if (!cvVisible(C, O, [[sd * hw, h0, sd > 0 ? -hl : hl], [sd * hw, h0, sd > 0 ? hl : -hl], [sd * hw, h1, 0]]).vis) continue;
        const u = sd * (hw + 0.006), q = (v, w) => cvP(C, ...cvVW(O, u, v, w));
        const door = [q(h0 + 0.05, -1.02), q(h1 - 0.075, -1.02), q(h1 - 0.075, 0.6), q(h0 + 0.05, 0.6)];
        cvPoly(ctx, door); ctx.fillStyle = '#e4e2da'; ctx.fill();
        cvPoly(ctx, [q(h0 + 0.05, -1.02), q(h0 + 0.2, -1.02), q(h0 + 0.2, 0.6), q(h0 + 0.05, 0.6)]); ctx.fillStyle = 'rgba(80,80,96,0.35)'; ctx.fill();
        ctx.strokeStyle = 'rgba(20,20,26,0.55)'; ctx.lineWidth = Math.max(1, C.f * 0.012 / O.Z); for (const w of [-0.34, 0.58, -1.0]) { const a = q(h0 + 0.05, w), b = q(h1 - 0.08, w); ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.stroke(); }
        sHSideText(ctx, C, O, u, 0.38, 0.62, -0.28, 0.52, 'POLIS', '#121418'); }
    // the beacon: a chrome base and a blue glass dome; the reflector inside turns (ph), b = it faces the lens
    const bc = ssBeacon(o.t ?? 0, o.ph ?? 0, o.per ?? 2), b = bc.b, wm = -0.33, base = cvP(C, ...cvVW(O, 0, h2, wm)), top = cvP(C, ...cvVW(O, 0, h2 + 0.2, wm)), q = C.f / O.Z, rr = 0.085 * q;
    ctx.fillStyle = '#c8ccd2'; ctx.fillRect(base[0] - rr * 1.25, base[1] - 0.04 * q, rr * 2.5, 0.04 * q);
    ctx.fillStyle = lg(ctx, base[0] - rr, 0, base[0] + rr, 0, [[0, '#1a2a80'], [0.5 + 0.4 * Math.sin(bc.ang), col(mix('#4a78ff', '#e8f0ff', b))], [1, '#1a2a80']]);
    ctx.beginPath(); ctx.moveTo(base[0] - rr, base[1] - 0.04 * q); ctx.lineTo(base[0] - rr * 0.92, top[1] + rr * 0.6); ctx.quadraticCurveTo(top[0], top[1] - rr * 0.4, base[0] + rr * 0.92, top[1] + rr * 0.6); ctx.lineTo(base[0] + rr, base[1] - 0.04 * q); ctx.closePath(); ctx.fill();
    const gx = base[0], gy = (base[1] + top[1]) / 2;
    if (o.glow !== false) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; const R = q * (0.35 + 1.6 * b);
        ctx.fillStyle = rg(ctx, gx, gy, 0, R, [[0, col('#dfe8ff', 0.9 * b + 0.25)], [0.15, col(SH_BLUE, 0.6 * b + 0.12)], [1, col(SH_BLUE, 0)]]); ctx.beginPath(); ctx.arc(gx, gy, R, 0, TAU); ctx.fill();
        if (b > 0.05) { ctx.fillStyle = col('#c8d8ff', 0.35 * b); ctx.beginPath(); ctx.ellipse(gx, gy, q * 2.6 * b, q * 0.05, 0, 0, TAU); ctx.fill(); }
        ctx.restore(); }
    return { x: gx, y: gy, b, ang: bc.ang, q };
}
// text painted on a vehicle's side (u: the side's lateral offset), between heights v0..v1 and lengths w0..w1, always
// reading left to right on screen
function sHSideText(ctx, C, O, u, v0, v1, w0, w1, txt, c) {
    const q = (v, w) => cvP(C, ...cvVW(O, u, v, w)); let A = q(v0, w0), B = q(v0, w1), U = q(v1, w0), ww = w1 - w0;
    if (B[0] < A[0]) { A = q(v0, w1); B = q(v0, w0); U = q(v1, w1); }
    ctx.save(); ctx.transform((B[0] - A[0]) / ww, (B[1] - A[1]) / ww, (A[0] - U[0]) / (v1 - v0), (A[1] - U[1]) / (v1 - v0), A[0], A[1]);
    ctx.font = `900 ${(v1 - v0) * 0.95}px Inter`; ctx.textAlign = 'center'; ctx.textBaseline = 'alphabetic'; ctx.fillStyle = c;
    const tw = ctx.measureText(txt).width, k = Math.min(1, ww * 0.92 / tw); ctx.translate(ww / 2, -(v1 - v0) * 0.1); ctx.scale(k, 1); ctx.fillText(txt, 0, 0); ctx.restore();
}
// a wooden sawhorse barrier (red and white stripes) from (Xa, Za) to (Xb, Zb), 1.0 m high
function sHBarrier(ctx, C, Xa, Za, Xb, Zb, Lt) {
    const P = (X, Y, Z) => cvP(C, X, Y, Z);
    for (const [X, Z] of [[Xa, Za], [Xb, Zb]]) { const a = P(X - 0.15, 0, Z - 0.12), b = P(X, 1.0, Z), c = P(X + 0.15, 0, Z + 0.12), q = C.f / Z;
        ctx.strokeStyle = '#d8d0c0'; ctx.lineWidth = Math.max(1.5, q * 0.06); ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.lineTo(c[0], c[1]); ctx.stroke(); contactShadow(ctx, b[0], a[1], q * 0.3, 0.35); }
    const q0 = [P(Xa, 1.02, Za), P(Xb, 1.02, Zb), P(Xb, 0.8, Zb), P(Xa, 0.8, Za)];
    cvPoly(ctx, q0); ctx.fillStyle = '#f0ece2'; ctx.fill(); ctx.save(); cvPoly(ctx, q0); ctx.clip();
    for (let k = 0; k < 14; k++) { const u0 = k / 7 - 0.5, u1 = u0 + 0.07, A = (u, y) => P(lerp(Xa, Xb, u), y, lerp(Za, Zb, u)); if (k % 2) continue;
        cvPoly(ctx, [A(u0, 1.05), A(u1, 1.05), A(u1 + 0.05, 0.78), A(u0 + 0.05, 0.78)]); ctx.fillStyle = '#c8302a'; ctx.fill(); }
    ctx.restore(); cvPoly(ctx, q0); ctx.strokeStyle = 'rgba(40,20,20,0.3)'; ctx.lineWidth = 1; ctx.stroke();
}
// the police van (a boxy dark blue piket van, side windows, POLIS along the side), along x at (X, Z)
function sHVan(ctx, C, X, Z, dir, t) {
    const O = { X, Z, ax: 'x', dir }, hw = 0.95, hl = 2.3;
    for (const w of [-hl + 0.7, hl - 0.75]) { const p = cvP(C, ...cvVW(O, -hw - 0.01, 0.33, w)), q = C.f / Z; ctx.fillStyle = '#121214'; ctx.beginPath(); ctx.ellipse(p[0], p[1], 0.34 * q, 0.34 * q, 0, 0, TAU); ctx.fill(); ctx.fillStyle = '#8a8e94'; ctx.beginPath(); ctx.arc(p[0], p[1], 0.14 * q, 0, TAU); ctx.fill(); }
    const body = [...cvRing(-hw, hw, 0.35, -hl, hl), ...cvRing(-hw + 0.03, hw - 0.03, 2.0, -hl + 0.25, hl - 0.05)];
    sBBox(ctx, C, O, body, '#1e2a48');
    const q = (v, w) => cvP(C, ...cvVW(O, -hw - 0.01, v, w));
    cvPoly(ctx, [q(1.25, -hl + 0.5), q(1.8, -hl + 0.55), q(1.8, hl - 0.4), q(1.25, hl - 0.4)]); ctx.fillStyle = col(mix('#24303c', SH_SKY[2], 0.25)); ctx.fill();
    ctx.strokeStyle = '#1e2a48'; ctx.lineWidth = Math.max(1, C.f * 0.06 / Z); for (const w of [-0.6, 0.4, 1.2]) { const a = q(1.25, w), b = q(1.8, w); ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.stroke(); }
    cvPoly(ctx, [q(0.75, -hl), q(0.95, -hl), q(0.95, hl), q(0.75, hl)]); ctx.fillStyle = '#e4e2da'; ctx.fill();
    sHSideText(ctx, C, O, -hw - 0.012, 0.77, 0.95, -1.4, 1.0, 'POLIS', '#14203c');
    // a blue beacon on the cab roof
    const bc = ssBeacon(t, 0.37, 2), p = cvP(C, ...cvVW(O, 0, 2.08, hl - 0.4)), r = C.f / Z * 0.09;
    ctx.fillStyle = col(mix('#2a48c8', '#e8f0ff', bc.b)); ctx.beginPath(); ctx.ellipse(p[0], p[1], r, r * 1.1, 0, 0, TAU); ctx.fill();
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; const R = C.f / Z * (0.3 + 1.2 * bc.b); ctx.fillStyle = rg(ctx, p[0], p[1], 0, R, [[0, col('#dfe8ff', 0.7 * bc.b + 0.2)], [0.2, col(SH_BLUE, 0.5 * bc.b + 0.1)], [1, col(SH_BLUE, 0)]]); ctx.beginPath(); ctx.arc(p[0], p[1], R, 0, TAU); ctx.fill(); ctx.restore();
    return { b: bc.b, x: p[0], y: p[1] };
}
// the late-day sky over the square: deep blue above, warm haze at the horizon, a few clouds lit from below-left
function sHSky(ctx, C, t, y1) {
    ctx.fillStyle = lg(ctx, 0, 0, 0, y1, [[0, SH_SKY[0]], [0.45, SH_SKY[1]], [0.85, SH_SKY[2]], [1, SH_SKY[3]]]); ctx.fillRect(0, 0, W, y1 + 4);
    ctx.save(); ctx.filter = 'blur(10px)';
    for (let k = 0; k < 7; k++) { const x = ((k * 233 + t * 5) % 1500) - 220, y = y1 * (0.12 + 0.11 * (k % 4)), w = 170 + 70 * hash(k * 3.1);
        ctx.fillStyle = 'rgba(120,110,150,0.5)'; ctx.beginPath(); ctx.ellipse(x, y, w, w * 0.2, 0, 0, TAU); ctx.fill();
        ctx.fillStyle = 'rgba(255,196,150,0.55)'; ctx.beginPath(); ctx.ellipse(x - w * 0.2, y + w * 0.08, w * 0.8, w * 0.1, 0, 0, TAU); ctx.fill(); }
    ctx.restore();
}
// the bank's side facade (Kreditbanken on Norrmalmstorg seen along its length): a rusticated stone ground floor with
// tall arched windows and the bronze entrance doors under the name, four floors of windows above, the cornice; on the
// roof edge a police marksman (o.sniper)
function sHBankSide(ctx, C, xw, z0, z1, h, t, o = {}) {
    const sd = Math.sign(xw - C.X) || 1, Q = pts => cvQuad(ctx, C, pts), P = (y, z, dx = 0) => cvP(C, xw - sd * dx, y, z), cA = '#d8c8aa', cB = '#c4b090';
    Q([[xw, 0, z0], [xw, h, z0], [xw, h, z1], [xw, 0, z1]]); { const a = P(1, z0), b = P(1, Math.min(z1, 60)); ctx.fillStyle = lg(ctx, a[0], 0, b[0], 0, [[0, col(mix(cA, '#3a3040', 0.35))], [1, col(mix(cA, SH_SKY[2], 0.25))]]); ctx.fill(); }
    ssTexX(ctx, C, xw, z0, z1, 0, h, 'plaster', 2.0, 'overlay', 0.35, 10);
    // the rusticated ground floor (to 5 m): joints every 0.5 m
    ctx.strokeStyle = 'rgba(60,44,30,0.35)'; ctx.lineWidth = 1.4; for (let y = 0.5; y < 5; y += 0.5) { const a = P(y, z0), b = P(y, z1); ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.stroke(); }
    const band = (y0, y1, c, dx) => { Q([[xw - sd * dx, y0, z0], [xw - sd * dx, y1, z0], [xw - sd * dx, y1, z1], [xw - sd * dx, y0, z1]]); ctx.fillStyle = c; ctx.fill(); };
    band(4.9, 5.35, col(mix(cB, '#ffffff', 0.25)), 0.18); band(h - 0.9, h - 0.4, col(mix(cB, '#000000', 0.25)), 0.35); band(h - 0.4, h, col(mix(cB, '#ffffff', 0.2)), 0.45);
    for (let y = 8.3; y < h - 1.5; y += 3.0) band(y - 0.1, y + 0.06, col(mix(cA, '#ffffff', 0.3)), 0.05);
    // upper windows
    for (let y = 6.0; y < h - 2.0; y += 3.0) for (let z = z0 + 1.2; z < z1 - 0.6; z += 2.2) { if (z < (C.near ?? 0.6) + 0.3) continue;
        Q([[xw, y - 0.08, z - 0.55], [xw, y + 1.85, z - 0.55], [xw, y + 1.85, z + 0.55], [xw, y - 0.08, z + 0.55]]); ctx.fillStyle = col(mix(cA, '#fff6e6', 0.4)); ctx.fill();
        Q([[xw, y, z - 0.45], [xw, y + 1.75, z - 0.45], [xw, y + 1.75, z + 0.45], [xw, y, z + 0.45]]); { const a = P(y + 1.75, z), b = P(y, z); ctx.fillStyle = lg(ctx, 0, a[1], 0, b[1], [[0, col(mix('#30384c', SH_SKY[2], 0.35))], [1, '#1c2030']]); ctx.fill(); }
        const m0 = P(y + 1.2, z - 0.45), m1 = P(y + 1.2, z + 0.45), c0 = P(y, z), c1 = P(y + 1.75, z); ctx.strokeStyle = col(mix(cA, '#fff6e6', 0.5)); ctx.lineWidth = Math.max(1, C.f * 0.04 / z); ctx.beginPath(); ctx.moveTo(m0[0], m0[1]); ctx.lineTo(m1[0], m1[1]); ctx.moveTo(c0[0], c0[1]); ctx.lineTo(c1[0], c1[1]); ctx.stroke(); }
    // ground-floor arched windows and the entrance
    const door = o.door ?? 16;
    for (let z = z0 + 1.6; z < z1 - 1; z += 3.2) { if (z < (C.near ?? 0.6) + 0.5) continue; const isD = Math.abs(z - door) < 1.6, wz = isD ? 1.05 : 0.8, top = isD ? 3.8 : 3.6, bot = isD ? 0 : 0.9;
        const pts = []; pts.push(P(bot, z - wz, 0.02)); for (let k = 0; k <= 10; k++) { const a = Math.PI - k / 10 * Math.PI; pts.push(P(top - wz * 0.9 + Math.sin(a) * wz * 0.9, z + Math.cos(a) * wz, 0.02)); } pts.push(P(bot, z + wz, 0.02));
        cvPoly(ctx, pts); ctx.fillStyle = col(mix(cB, '#ffffff', 0.15)); ctx.fill();
        const pin = pts.map((p, i) => i === 0 || i === pts.length - 1 ? p : [p[0], p[1]]); cvPoly(ctx, pin.map((p, i) => i === 0 ? P(bot, z - wz * 0.86, 0.03) : i === pts.length - 1 ? P(bot, z + wz * 0.86, 0.03) : [lerp(p[0], P(top - wz, z, 0.03)[0], 0.12), lerp(p[1], P(top - wz, z, 0.03)[1], 0.12)]));
        ctx.fillStyle = isD ? '#3a2a1a' : col(mix('#2a3040', SH_SKY[2], 0.2)); ctx.fill();
        if (isD) { const a = P(0, z, 0.04), b = P(2.9, z, 0.04); ctx.strokeStyle = '#c89a4a'; ctx.lineWidth = Math.max(1, C.f * 0.05 / z); ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.stroke();
            for (const dz of [-0.45, 0.45]) { const c = P(1.1, z + dz, 0.05), d = P(2.5, z + dz, 0.05), e = P(1.1, z + dz * 0.4, 0.05); ctx.fillStyle = 'rgba(30,40,60,0.55)'; ctx.beginPath(); ctx.moveTo(c[0], c[1]); ctx.lineTo(d[0], d[1]); ctx.lineTo(P(2.5, z + dz * 0.4, 0.05)[0], d[1]); ctx.lineTo(e[0], e[1]); ctx.fill(); }
            cvWallText(ctx, C, xw - sd * 0.06, z - 2.2, z + 2.2, 4.15, 4.75, 'KREDITBANKEN', '#3a2a18'); } }
    // the marksman on the roof edge: lying behind the parapet, the rifle over it
    if (o.sniper) { const z = o.sniper, p = P(h, z, 0.12), q = C.f / z, aim = sd;
        ctx.fillStyle = '#1c1e28'; ctx.beginPath(); ctx.ellipse(p[0] + aim * q * 0.15, p[1] - q * 0.12, q * 0.3, q * 0.14, 0, Math.PI, TAU); ctx.fill();   // shoulders over the parapet
        ctx.beginPath(); ctx.arc(p[0] + aim * q * 0.08, p[1] - q * 0.3, q * 0.12, 0, TAU); ctx.fill(); ctx.fillRect(p[0] + aim * q * 0.08 - q * 0.17, p[1] - q * 0.42, q * 0.34, q * 0.07);   // the head and the cap
        ctx.strokeStyle = '#141418'; ctx.lineWidth = Math.max(1.5, q * 0.05); ctx.beginPath(); ctx.moveTo(p[0] + aim * q * 0.25, p[1] - q * 0.2); ctx.lineTo(p[0] - aim * q * 0.75, p[1] - q * 0.02); ctx.stroke(); }
}
// someone standing (sBStand's body, with o.out so the head is known): o.cap draws the police cap over the head,
// o.mask {k} a gas mask; o.rifle {aim, dir} puts a rifle in the hands
function sHStand(ctx, C, X, Z, P, Lt, t, o = {}) {
    const F = ssAt(C, X, 0, Z - (C.Z0 || 0)), sF = F.s, sd_ = (P.seed || 3) * 0.37, wt = o.weight ?? (0.55 * Math.sin(t * (0.55 + 0.1 * hash(sd_)) + sd_ * 5)), out = {};
    const fo = { bodyYaw: o.yaw ?? 0.3, weight: wt, out, ex: Object.assign({ yaw: (o.yaw ?? 0.3) * 0.85, lookX: (o.yaw ?? 0.3), blink: hxBlink(t, (P.seed || 5) + 9, 3.1), breath: 0.35 + 0.2 * Math.sin(t * 2.0 + sd_), roll: -0.025 * wt }, o.ex || {}),
        hem: CV2_BODY[P.female ? 'adultFull' : 'manFull'].hip[1] + (o.hem ?? 40),
        legs: o.legs || { L: { th: 0.02 + 0.06 * Math.max(0, wt), kn: 0.03 + 0.16 * Math.max(0, wt), ab: 0.05, fd: -0.45 }, R: { th: 0.04 + 0.06 * Math.max(0, -wt), kn: 0.03 + 0.16 * Math.max(0, -wt), ab: 0.04, fa: 0.04, fd: 0.6 } } };
    const sL = cvFig2Socket(F.x, F.y, sF, P, fo, -1), sR = cvFig2Socket(F.x, F.y, sF, P, fo, 1), sw = Math.sin(t * 1.2 + sd_) * 6 * sF;
    const down = (S, sd) => ({ w: [S[0] + sd * 34 * sF + sw, S[1] + 1000 * sF], elbow: [S[0] + sd * 46 * sF, S[1] + 520 * sF], hand: { pose: 'relaxed', roll: 0.25, size: 0.86 } });
    fo.arms = { L: down(sL, -1), R: down(sR, 1) };
    if (o.rifle) { const A = sHRifleArms(C, P, F, sF, fo, o.rifle.aim, o.rifle.dir, Lt, o.rifle); fo.arms = { L: A.L, R: A.R }; }
    if (o.arms) Object.assign(fo.arms, o.arms(sL, sR, sF, fo) || {});
    if (o.shadow !== false) { contactShadow(ctx, F.x, F.y, 0.62 * C.f / (Z - (C.Z0 || 0)), 0.3);
        if (o.long) { ctx.save(); ctx.translate(F.x, F.y); ctx.transform(1, 0, o.long, 0.12, 0, 0); ctx.fillStyle = 'rgba(30,24,40,0.28)'; ctx.beginPath(); ctx.ellipse(0, 0, 0.16 * C.f / Z, 1.75 * C.f / Z, 0, Math.PI, TAU); ctx.fill(); ctx.restore(); } }
    cvFig2(ctx, F.x, F.y, sF, P, fo, Lt, t);
    if (out.eye) { const e = fo.ex; if (o.mask) sHMask(ctx, out.eye[0], out.eye[1], out.s, e, Lt, o.mask); if (o.cap !== false) sHCap(ctx, out.eye[0], out.eye[1], out.s, e, Lt, o.capO || {}); }
    if (o.after) o.after(sL, sR, sF, F, out);
    return { F, out, sL, sR, sF };
}
// ---------------------------------------------------------------- the square at the siege (H1, H8)
// The camera stands in the square near the bank's corner, looking along Kreditbanken's long facade (the right wall
// of the frame, receding to the vanishing point) toward the far side of Norrmalmstorg (the row of shops at the
// left, the houses closing the view). The police line is in the square between us and the bank's doors (Z ~16).
// o.items: [{z, f}] depth-sorted with the set's own pieces; the late sun from the left warms the bank's face.
const SH_BANK_X = 4.5, SH_DOOR_Z = 16;
function sHSquare(ctx, t, C, o = {}) {
    C.near = 0.6; const items = (o.items || []).slice(), P = (X, Y, Z) => cvP(C, X, Y, Z);
    sHSky(ctx, C, t, C.hy + 30);
    ssFrontFacade(ctx, C, 78, -60, -8, 21, { col: '#cbb496', bay: 2.4 });
    ssFrontFacade(ctx, C, 74, -8, SH_BANK_X, 19, { col: '#bfa486', bay: 2.2 });
    // the ground: the square's setts, the street along the bank, the pavement at the bank's foot
    { cvQuad(ctx, C, [[-60, 0, 0.6], [SH_BANK_X, 0, 0.6], [SH_BANK_X, 0, 78], [-60, 0, 78]]); const a = P(0, 0, 78), b = P(0, 0, 0.7); ctx.fillStyle = lg(ctx, 0, a[1], 0, Math.min(H, b[1]), [[0, '#9c8a84'], [0.25, '#7e706c'], [1, '#5a5052']]); ctx.fill(); }
    ssTexY(ctx, C, 0, -40, SH_BANK_X, 0.6, 78, 'cobble', 2.0, 'overlay', 0.5);
    cvQuad(ctx, C, [[SH_BANK_X - 2.6, 0.12, 0.6], [SH_BANK_X, 0.12, 0.6], [SH_BANK_X, 0.12, 78], [SH_BANK_X - 2.6, 0.12, 78]]); ctx.fillStyle = 'rgba(170,150,130,0.55)'; ctx.fill();
    cvQuad(ctx, C, [[SH_BANK_X - 2.6, 0, 0.6], [SH_BANK_X - 2.6, 0.12, 0.6], [SH_BANK_X - 2.6, 0.12, 78], [SH_BANK_X - 2.6, 0, 78]]); ctx.fillStyle = '#b8aa98'; ctx.fill();
    // the far left side of the square: houses with shops (in the warm light), two lindens
    items.push({ z: 70, f: () => sBSideFacade(ctx, C, -24, 18, 44, 18, { col: '#d4a878', sign: 'KONDITORI', awning: '#8a2a24', bay: 2.1, seed: 5, goods: ['#f6e8d8', '#e8a8b8', '#c87a3a'], balcony: true }, t) });
    items.push({ z: 71, f: () => sBSideFacade(ctx, C, -24, 44, 74, 20, { col: '#c8b8a0', sign: 'TOBAK', awning: '#3a5a3a', bay: 2.1, seed: 9, goods: ['#c8302a', '#e8c040', '#2a4a8a'] }, t) });
    for (const [X, Z, sd] of [[-12, 34, 3], [-17, 26, 7], [-6.5, 44, 11]]) items.push({ z: Z, f: () => sBLinden(ctx, C, X, Z, t, sd, {}) });
    items.push({ z: 75, f: () => sHBankSide(ctx, C, SH_BANK_X, 0.6, 78, 21, t, { door: SH_DOOR_Z, sniper: o.sniper ?? 21 }) });
    items.sort((a, b) => b.z - a.z); for (const it of items) if (it.z > C.near) it.f();
}
// the crowd held back behind the barriers on the far side of the square (seeded faces, both sexes, all ages)
const sH_CROWD = Array.from({ length: 16 }, (_, i) => ({ P: ssPerson70(8101 + i * 7, { female: i % 2 === 0 }), X: -15.5 + i * 0.78 + (hash(i * 3.3) - 0.5) * 0.4, Z: 29.2 + (i % 3) * 0.7 + hash(i * 1.9) * 0.3, yaw: 0.25 + 0.3 * hash(i * 2.2) }));
function sHCrowd(items, ctx, C, t, Lt, o = {}) {
    for (const c of sH_CROWD) items.push({ z: c.Z, f: () => sHStand(ctx, C, c.X, c.Z, c.P, Lt, t, { yaw: c.yaw, cap: false, ex: { lookX: 0.7 + 0.2 * (o.flinch || 0), yaw: c.yaw + 0.25, browUp: 0.2 + 0.3 * (o.flinch || 0), blink: hxBlink(t, c.P.seed, 3.3) } }) });
    for (let k = 0; k < 4; k++) { const xa = -16 + k * 3.3; items.push({ z: 28.4, f: () => sHBarrier(ctx, C, xa, 28.4, xa + 3.0, 28.5, Lt) }); }
}
// a long low-sun shadow to the right of a thing standing at (X, Z), h metres tall
function sHLongShadow(ctx, C, X, Z, w, h, a = 0.3) { const p = cvP(C, X, 0, Z), q = C.f / Z; ctx.save(); ctx.translate(p[0], p[1]); ctx.transform(1, 0, -2.2, 0.16, 0, 0);
    ctx.fillStyle = `rgba(36,28,50,${a})`; ctx.beginPath(); ctx.ellipse(0, -h * q * 0.5, w * q * 0.5, h * q * 0.5, 0, 0, TAU); ctx.fill(); ctx.restore(); }
// ---------------------------------------------------------------- performance: static layers, figure layers
// A cached layer is drawn once, at a fixed time, with a reference camera: it holds no state that depends on the
// order frames are rendered in. A camera that only zooms (f) and pans (cx, hy) maps such a layer exactly by a 2D
// scale about its centre plus a shift, so the shot's push-in and hand-held drift still apply to it.
const SH_CACHE = {};
function sHCached(ctx, key, C0, C, draw, pad = 60) {
    let L = SH_CACHE[key];
    if (!L) { L = SH_CACHE[key] = mkCanvas(W + 2 * pad, H + 2 * pad); const c = L.getContext('2d'); c.translate(pad, pad); draw(c, C0); }
    const k = C.f / C0.f; ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.translate(C.cx, C.hy); ctx.scale(k, k); ctx.translate(-C0.cx - pad, -C0.hy - pad); ctx.drawImage(L, 0, 0); ctx.restore();
}
// a still layer: drawn once (identity transform, fixed time), then under the shot's transform, overscaled 2% so the
// hand-held drift never shows its edge
function sHStill(ctx, key, draw) { let L = SH_CACHE[key]; if (!L) { L = SH_CACHE[key] = mkCanvas(W, H); draw(L.getContext('2d')); }
    ctx.drawImage(L, -11, -19, W + 22, H + 38); }
// a figure's blur filters cost a pass over the whole canvas: far figures are drawn with them switched off
function sHNoBlur(ctx, fn) { Object.defineProperty(ctx, 'filter', { configurable: true, get() { return 'none'; }, set(v) {} }); try { return fn(); } finally { delete ctx.filter; } }
// a near figure is drawn in a layer the size of its box (device px), where the blurs are cheap
function sHLayer(ctx, key, x0, y0, w, h, fn) {
    x0 = Math.floor(x0); y0 = Math.floor(y0); w = Math.ceil(w); h = Math.ceil(h); const L = pooled('sHL' + key, w, h), lc = L.getContext('2d'), M = ctx.getTransform();
    lc.setTransform(M.a, M.b, M.c, M.d, M.e - x0, M.f - y0); let r; try { r = fn(lc); } finally { lc.setTransform(1, 0, 0, 1, 0, 0); lc.filter = 'none'; }
    ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.drawImage(L, 0, 0, w, h, x0, y0, w, h); ctx.restore(); return r;
}
// A face in ECU costs ~5 s a frame (its soft-shading blurs cost by their extent in device px). It is drawn at
// reduced resolution k (half by default), and again at full resolution inside a band round the eyes, feathered into the half-resolution one.
// draw(c) draws in the caller's user space (M its transform); band [y0, y1, feather] in device px. Returns a W×H
// canvas holding the composite, to be drawn with the identity transform.
function sHHalfRes(key, M, draw, band, k = 0.5) {
    const w = Math.ceil(W * k), h = Math.ceil(H * k), lo = pooled('sHlo' + key, w, h), lc = lo.getContext('2d'); lc.setTransform(M.a * k, M.b * k, M.c * k, M.d * k, M.e * k, M.f * k);
    lc.save(); try { draw(lc); } finally { lc.restore(); lc.setTransform(1, 0, 0, 1, 0, 0); lc.filter = 'none'; }
    const out = pooled('sHout' + key, W, H), oc = out.getContext('2d'); oc.imageSmoothingEnabled = true; oc.imageSmoothingQuality = 'high'; oc.drawImage(lo, 0, 0, w, h, 0, 0, w / k, h / k);
    if (band) { const [y0, y1, f] = band, a = y0 - f, h = y1 - y0 + 2 * f, hi = pooled('sHhi' + key, W, H), hc = hi.getContext('2d');
        hc.save(); hc.beginPath(); hc.rect(0, a, W, h); hc.clip(); hc.setTransform(M); try { draw(hc); } finally { hc.restore(); hc.setTransform(1, 0, 0, 1, 0, 0); hc.filter = 'none'; }
        hc.globalCompositeOperation = 'destination-in'; hc.fillStyle = lg(hc, 0, a, 0, a + h, [[0, 'rgba(0,0,0,0)'], [f / h, '#000'], [1 - f / h, '#000'], [1, 'rgba(0,0,0,0)']]); hc.fillRect(0, a, W, h); hc.globalCompositeOperation = 'source-over';
        oc.drawImage(hi, 0, 0); }
    return out;
}
// ---------------------------------------------------------------- H1 · 36.364–37.273 · the police line
// The brass stabs (3+3+2): 36.364 the cut on a full flash of the near car's beacon; 36.714 the officer at the second
// car ducks, the big officer in front turns his head to the bank; 37.045 the rifles come up and level at the doors.
const SH_C1 = { f: 860, cx: 540, hy: 1020, X: 0.15, Y: 1.55 };
shot2(36.3636, 37.2727, (ctx, lt, t) => {
    const hh = ssHand(t, 4, 121), u = easeInOut(clamp(lt / 0.909), 2), Lt = SH_LT_EV;
    const C = cvCam(Object.assign({}, SH_C1, { f: lerp(860, 900, u), cx: 540 + hh.x, hy: 1020 + hh.y })); C.near = 0.6;
    const s2 = smooth(span(t, 36.714, 36.80)), up = easeOut(clamp((t - 37.045) / 0.12), 2), items = [];
    // the static far half of the square (the set, the van, the far officers, the crowd at the barriers), cached
    sHCached(ctx, 'h1bg', cvCam(SH_C1), C, (c, C0) => { const tc = 36.8, it = [];
        it.push({ z: 17, f: () => { sHLongShadow(c, C0, -3.2, 17.4, 5, 2, 0.3); sHVan(c, C0, -3.2, 17, 1, 36.6); } });
        it.push({ z: 16.0, f: () => sHNoBlur(c, () => sHStand(c, C0, -0.6, 16.0, sH_COPS[4], Lt, tc, { yaw: 0.3, long: 2.2, ex: { yaw: 0.35, lookX: 0.6 } })) });
        it.push({ z: 18.8, f: () => sHNoBlur(c, () => sHStand(c, C0, 1.4, 18.8, sH_COPS[5], Lt, tc, { yaw: 0.5, long: 2.2, rifle: { aim: 0, dir: 0 } })) });
        it.push({ z: 21.5, f: () => sHNoBlur(c, () => sHStand(c, C0, -7.5, 21.5, sH_COPS[6], Lt, tc, { yaw: -0.3, long: 2.2, ex: { yaw: -0.4, lookX: -0.6 }, arms: (sL, sR, sF) => ({ L: { w: [sL[0] - 380 * sF, sL[1] + 280 * sF], elbow: [sL[0] - 200 * sF, sL[1] + 380 * sF], hand: { pose: 'open', roll: 1.5 } }, R: { w: [sR[0] + 380 * sF, sR[1] + 280 * sF], elbow: [sR[0] + 200 * sF, sR[1] + 380 * sF], hand: { pose: 'open', roll: 1.5 } } }) })) });
        sHNoBlur(c, () => sHCrowd(it, c, C0, tc, Lt, {}));
        sHSquare(c, tc, C0, { items: it, sniper: 15 }); });
    let bA = null;
    // the near police car (its beacon in the lens), the officer aiming over its roof
    items.push({ z: 7.5, f: () => { sHLongShadow(ctx, C, 0.8, 7.9, 4.6, 1.4, 0.32); bA = sHPoliceCar(ctx, C, { X: 0.8, Z: 7.5, ax: 'x', dir: 1, t, ph: 0.0 }); } });
    items.push({ z: 8.6, f: () => sHNoBlur(ctx, () => sHStand(ctx, C, 0.1, 8.6, sH_COPS[1], Lt, t, { yaw: 0.55, rifle: { aim: up, dir: 0.04 }, ex: { yaw: 0.5, lookX: 0.85, browDown: 0.5 }, shadow: false })) });
    // the second car broadside, an officer behind it ducking on 36.714
    items.push({ z: 12, f: () => { sHLongShadow(ctx, C, 1.2, 12.4, 4.6, 1.4, 0.3); sHPoliceCar(ctx, C, { X: 1.2, Z: 12, ax: 'x', dir: -1, t, ph: 0.31 }); } });
    items.push({ z: 12.9, f: () => sHNoBlur(ctx, () => sHStand(ctx, C, 2.2, 12.9, sH_COPS[2], Lt, t, { yaw: 0.5, rifle: { aim: up, dir: 0.0 }, legs: { L: { th: 0.05 + 0.5 * s2, kn: 0.1 + 1.0 * s2, ab: 0.06, fd: -0.4 }, R: { th: 0.08 + 0.5 * s2, kn: 0.12 + 1.0 * s2, ab: 0.04, fd: 0.5 } }, ex: { yaw: 0.45, lookX: 0.8 }, shadow: false })) });
    items.push({ z: 13.4, f: () => sHNoBlur(ctx, () => sHStand(ctx, C, -1.3, 13.4, sH_COPS[3], Lt, t, { yaw: 0.45, ex: { yaw: 0.5, lookX: 0.9 }, long: 2.2, arms: (sL, sR, sF) => ({ R: { w: [sR[0] + 520 * sF, sR[1] - 200 * sF], elbow: [sR[0] + 250 * sF, sR[1] + 80 * sF], hand: { pose: 'point', roll: 1.2 } } }) })) });
    // the near police line, right: a striped barrier on trestles receding toward the bank, an officer behind it
    // bringing his rifle up at the doors with the others on 37.045 (fills the near ground)
    items.push({ z: 2.3, f: () => sHBarrier(ctx, C, 0.35, 2.1, 2.6, 3.3, Lt) });
    items.push({ z: 3.6, f: () => { const F = ssAt(C, 1.55, 0, 3.6), hp = F.px * 2.15; sHLayer(ctx, 'o2', F.x - hp * 0.5, F.y - hp, hp * 1.0, hp * 1.04, c => sHStand(c, C, 1.55, 3.6, sH_COPS[7], Lt, t, { yaw: 0.6, rifle: { aim: up, dir: 0.06 }, long: 2.2,
        ex: { yaw: 0.55, lookX: 0.9, browDown: 0.6, blink: hxBlink(t, 77, 3.1) } })); } });
    // the big officer in the foreground, left: port arms; he turns his head to the doors on 36.714
    items.push({ z: 1.65, f: () => { const F = ssAt(C, -0.5, 0, 1.65), hp = F.px * 2.15; sHLayer(ctx, 'o1', F.x - hp * 0.42, F.y - hp, hp * 0.84, hp * 1.04, c => sHStand(c, C, -0.5, 1.65, sH_COPS[0], Lt, t, { yaw: lerp(0.15, 0.45, s2), weight: -0.3, rifle: { aim: 0, dir: 0 }, long: 2.2,
        ex: { yaw: lerp(0.1, 0.62, s2), lookX: lerp(0.3, 0.95, s2), browDown: 0.55, browIn: 0.35, blink: 0 } })); } });
    items.sort((a, b) => b.z - a.z); for (const it of items) it.f();
    // the light: the late sun from the left, the beacon's blue flooding the near ground and the facade as it turns
    ssLightPass(ctx, '#a090a4', [{ x: -300, y: 700, r: 1700, c: '#fff0d8', a: 0.9 }, { x: 900, y: 300, r: 1100, c: '#ffe6c8', a: 0.45 }]);
    if (bA) { ctx.save(); ctx.globalCompositeOperation = 'screen'; const b = bA.b, sw = Math.sin(bA.ang);
        ctx.fillStyle = rg(ctx, bA.x, bA.y, 0, 900, [[0, col(SH_BLUE, 0.45 * b + 0.06)], [0.4, col(SH_BLUE, 0.16 * b)], [1, col(SH_BLUE, 0)]]); ctx.fillRect(0, 0, W, H);
        const fx = 820 + 200 * sw; ctx.fillStyle = rg(ctx, fx, 900, 0, 520, [[0, col(SH_BLUE2, 0.3 * Math.max(0, Math.cos(bA.ang - 0.6)) ** 4)], [1, col(SH_BLUE2, 0)]]); ctx.fillRect(0, 0, W, H);
        ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = rg(ctx, bA.x, bA.y, 0, bA.q * (0.3 + 1.8 * b), [[0, col('#eef4ff', 0.8 * b)], [0.2, col(SH_BLUE, 0.4 * b)], [1, col(SH_BLUE, 0)]]); ctx.fillRect(0, 0, W, H); ctx.restore(); }
    ssMotes(ctx, t, 0, 300, W, 1300, 30, '#ffe8c8', 0.18, 121, { rise: 0.1 });
}, { post: { grade: 'rgba(190,120,70,0.12)', vig: 0.85 }, name: 'H1 the police line: Norrmalmstorg at the siege, late day' });
// ---------------------------------------------------------------- the vault, day four
// Karin is in her blouse, the grey blanket on her shoulders (H2) or slipped down round her hips (the call); the
// gunman in his striped shirt (he gave his jacket to Elin), the partner in denim; Elin with the leather jacket round
// her shoulders. The lamp is warm, the beacon blue through the door's gap (phase 0: it flashes on the beat).
const SH_BPH = 0.0;
function sHGunP(t) { return ssV3Cast('gunmanShirt', t); }
function sHPartP(t) { return ssV3Cast('partner', t); }
function sHKarinP(t) { return ssV3Cast('karin', t); }
function sHBeam(t) { const bc = ssBeacon(t, SH_BPH, 2); return { b: bc.b, w: Math.pow(Math.max(0, Math.cos(bc.ang)), 2), ang: bc.ang }; }
// a robber standing in the vault (the gun in hand), lit blue from the gap; o.P the cast entry
function sHRobber(ctx, C, X, Z, t, o = {}) { const b = sHBeam(t).b;
    return ssGunmanFig(ctx, C, X, Z, { x: 0.8, key: '#8aa0e8', amb: '#05070d', rim: '#b0c8ff', rimK: (o.rimK ?? 2.8) * (0.55 + 0.45 * b), k: 0.34 }, t, Object.assign({ P: sHGunP(t) }, o)); }
// the vault seen from Karin's side toward the door; o.figs(c, C) draws the figures in it (inside the blur)
function sHVaultBG(c, t, C, o = {}) {
    sAVault(c, t, C, { ajar: 0.42, far: o.far ?? true, bph: SH_BPH }); if (o.props !== false) sAProps(c, t, C, 'far');
    if (o.figs) o.figs(c, C); if (o.props !== false) sAProps(c, t, C, 'mid');
    sAVaultFinish(c, t, C, { bph: SH_BPH, lights: o.lights || [] });
}
// ---------------------------------------------------------------- H2 · 37.273–38.182 · her eyes, again
// The framing and the light of S01 (the film's first shot): Karin's face, the blue beacon sweeping it. Then she was
// afraid of the man with the gun. Now what she listens for is above and outside: 37.273 the beacon flashes;
// 37.623 a heavy thump overhead (the police on the floor above), her eyes go up to the ceiling and she holds her
// breath; 37.955 her eyes go to the door, where the police will come in.
shot2(37.2727, 38.1818, (ctx, lt, t) => {
    const hh = ssHand(t, 3, 131), pull = easeInOut(clamp(lt / 0.909), 2), s = lerp(2.3, 2.14, pull), fx0 = lerp(640, 660, pull), fy0 = lerp(735, 712, pull), BB = sHBeam(t);
    ctx.save(); ctx.translate(hh.x, hh.y); ctx.rotate(hh.r);
    // the vault behind her toward the door: the partner stands where the gunman stood in S01
    // (cached: drawn once at a fixed time, soft; the beacon's pulse on it is added live)
    sHStill(ctx, 'h2bg', c => { const tc = 37.5; cvBlurLayer(c, 'h2bg', 15, c2 => { const C = cvCam({ f: 1150, cx: 120, hy: 690, X: 0.05, Y: 1.05 }); C.near = 0.6;
        sHVaultBG(c2, tc, C, { props: false, figs: (cc, CC) => sHNoBlur(cc, () => sHRobber(cc, CC, 0.12, 3.5, tc, { P: sHPartP(tc), yaw: 0.2, aim: 0.05, ex: { yaw: 0.25, lookX: 0.5 } })) }); }); });
    { const bb = sHBeam(t).b; ctx.save(); ctx.globalCompositeOperation = 'screen'; ctx.fillStyle = rg(ctx, 110, 640, 10, 700, [[0, col(SH_BLUE, 0.05 + 0.4 * bb)], [1, col(SH_BLUE, 0)]]); ctx.fillRect(-50, -50, W + 100, H + 100); ctx.restore(); }
    const thump = ssGasp(t, 37.623, 0.05, 0.5), up = smooth(span(t, 37.64, 37.76)) * (1 - smooth(span(t, 37.955, 38.0))), door = smooth(span(t, 37.955, 38.02));
    const hold = smooth(span(t, 37.65, 37.72)) * (1 - smooth(span(t, 38.05, 38.15)));
    const F = sAKarinFear(t, { seed: 131, rate: 2.2, hold, lipQ: 0.6, sh: 0.44 });
    const ex = sAMerge(F.e, { yaw: 0.04 - 0.12 * door, pitch: -0.07 * up - 0.04 * thump + 0.02 * door, roll: 0.02 - 0.03 * door,
        lookX: 0.15 * (1 - door) + 0.1 * up - 0.92 * door + F.dart[0] * (1 - up), lookY: 0.08 * (1 - up) - 0.62 * up - 0.08 * door + F.dart[1] * (1 - up),
        wide: 0.38 + 0.4 * thump + 0.2 * up + 0.18 * door, browUp: 0.3 + 0.45 * thump + 0.3 * up + 0.15 * door, shoulders: F.e.shoulders + 0.3 * thump, tear: 0.55,
        hairLag: 0.3 * thump * Math.cos((t - 37.623) * 22), blink: (t > 37.40 && t < 37.50 ? Math.sin((t - 37.40) / 0.1 * Math.PI) : 0), still: true });
    const fx = fx0 - 6 * door * s, fy = fy0 - 10 * thump * s, b = BB.b, sl = Math.sin(BB.ang) * 70 * s;
    const Lt = { x: -0.6 + 0.12 * b, key: col(mix('#7c8cc4', '#dce6ff', b)), amb: '#0c1228', rim: '#ffc890', rimK: 0.85, k: 0.78 + 0.12 * b };
    // the gunman beside her and a little behind (soft, right edge), his head turned to the door: she hides him
    const FH = sHHalfRes('h2', ctx.getTransform(), c => { c.beginPath(); c.rect(-200, -200, W + 400, fy + 900 * s); c.clip(); hvFace(c, fx, fy, s, sHKarinP(t), ex, Lt, t, { arms: { L: false, R: false } }); }, SH_HI ? [fy - 95 * s, fy + 45 * s, 50] : null);
    sALit(ctx, 'h2k', c => { c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.drawImage(FH, 0, 0); c.restore();
            ssBlanket(c, fx + 10, fy + 296 * s - ex.shoulders * 30 * s, 3000, 345 * s, Lt, t, { col: '#585c66', stripe: null, seed: 9, kx: -0.4, rim: '#8aa6ff', rimK: 0.3 + 0.5 * b, breath: ex.breath }); },
        { shade: ['#2c3352', [{ x: fx - 250 * s + sl, y: fy - 50 * s, r: 430 * s, c: '#c8d4ff', a: 0.42 + 0.38 * b, core: 0.35 }, { x: fx + 280 * s, y: fy + 140 * s, r: 250 * s, c: '#ffc080', a: 0.5 },
                  { x: fx - 120 * s + 1.6 * sl, y: fy + 640 * s, r: 520 * s, c: '#8a98d0', a: 0.18 + 0.32 * b }]],
          pools: [{ x: fx - 220 * s + sl, y: fy - 30 * s, r: 300 * s, c: SA_BLUE, a: 0.02 + 0.2 * b + 0.04 * BB.w, sx: 0.8, sy: 1.3 }],
          rims: [{ dx: Math.round(8 * s), dy: Math.round(2 * s), c: SA_BLUE2, a: 0.12 + 0.48 * b, blur: 3.2 * s }, { dx: -Math.round(5 * s), dy: Math.round(2 * s), c: '#ffc890', a: 0.2, blur: 2.2 * s }] });
    const eyes = cvEyes(fx, fy, s, SS.karin, ex), op = 1 - clamp(Math.max(ex.blink || 0, ex.closed || 0));
    ssCatch(ctx, eyes, s, '#cfe0ff', 0.3 + 0.7 * b, { dx: -4, dy: 6, open: op }); ssCatch(ctx, eyes, s, '#ffd8a8', 0.22, { dx: 6, dy: 2, open: op });
    // dust shaken loose by the thump, drifting down through the lamp light
    sHDust(ctx, t, 37.64, 200, 1000, 26, 131, { a: 0.55, g: 260, v0: 40, size: 2.4, spread: 0.35, c: '#d8ccbc' });
    ctx.restore();
}, { post: { grade: 'rgba(40,60,130,0.2)', vig: 1.0 }, name: 'H2 her eyes: the thump overhead, the eyes go up, then to the door' });
// ---------------------------------------------------------------- the telephone
// the rotary dial, an ECU: a cream telephone's dial well, the white number plate, the finger wheel with its ten holes
// turned by th (clockwise), the metal finger stop; centre (x, y), wheel radius R px
const SH_FSTOP = 1.05;   // the finger stop (canvas angle, clockwise from 3 o'clock)
function sHHoleA(d) { const n = d === 0 ? 10 : d; return SH_FSTOP - (0.96 + (n - 1) * 0.5236); }
function sHPull(d) { const n = d === 0 ? 10 : d; return 0.96 + (n - 1) * 0.5236 - 0.2; }   // the turn that brings hole d to the stop
function sHDialFace(ctx, x, y, R, th, Lt, b) {
    const key = Lt.key || '#ffe8c8';
    // the body round the dial (moulded plastic, a recess ring)
    ctx.fillStyle = rg(ctx, x + R * 0.6, y - R * 0.9, R * 0.2, R * 3.2, [[0, '#f2e8d2'], [0.45, '#d8caa8'], [1, '#6a5a44']]); ctx.fillRect(x - R * 4.5, y - R * 4.5, R * 9, R * 9);
    ctx.fillStyle = rg(ctx, x, y, R * 1.05, R * 1.32, [[0, '#8a7a5e'], [0.4, '#b8a888'], [1, 'rgba(230,220,196,0)']]); ctx.beginPath(); ctx.arc(x, y, R * 1.32, 0, TAU); ctx.fill();
    ctx.strokeStyle = 'rgba(255,248,230,0.55)'; ctx.lineWidth = R * 0.03; ctx.beginPath(); ctx.arc(x, y, R * 1.2, -2.6, -0.3); ctx.stroke();
    // the number plate (fixed): white, the digits under the holes' rest positions
    ctx.fillStyle = rg(ctx, x - R * 0.3, y - R * 0.3, R * 0.1, R * 1.1, [[0, '#fbf7ee'], [1, '#d8d0c0']]); ctx.beginPath(); ctx.arc(x, y, R * 1.03, 0, TAU); ctx.fill();
    ctx.font = `700 ${Math.round(R * 0.15)}px Inter`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = '#1a1612';
    for (let d = 0; d < 10; d++) { const a = sHHoleA(d); ctx.fillText(String(d), x + Math.cos(a) * R * 0.78, y + Math.sin(a) * R * 0.78 + R * 0.005); }
    // the finger wheel's shadow on the plate, then the wheel (holes cut out), turned by th
    const wheel = (dx, dy) => { ctx.beginPath(); ctx.arc(x + dx, y + dy, R, 0, TAU); ctx.moveTo(x + dx + R * 0.5, y + dy); ctx.arc(x + dx, y + dy, R * 0.5, 0, TAU, true);
        for (let d = 0; d < 10; d++) { const a = sHHoleA(d) + th, hx = x + dx + Math.cos(a) * R * 0.78, hy = y + dy + Math.sin(a) * R * 0.78; ctx.moveTo(hx + R * 0.13, hy); ctx.arc(hx, hy, R * 0.13, 0, TAU, true); } };
    ctx.save(); ctx.filter = `blur(${R * 0.03}px)`; wheel(R * 0.04, R * 0.06); ctx.fillStyle = 'rgba(40,30,20,0.35)'; ctx.fill('evenodd'); ctx.restore();
    wheel(0, 0); ctx.fillStyle = lg(ctx, x - R, y - R, x + R, y + R, [[0, '#f6eedc'], [0.5, '#e2d6bc'], [1, '#b8a888']]); ctx.fill('evenodd');
    // the holes' bevels (dark on the top edge inside, light on the bottom)
    for (let d = 0; d < 10; d++) { const a = sHHoleA(d) + th, hx = x + Math.cos(a) * R * 0.78, hy = y + Math.sin(a) * R * 0.78;
        ctx.strokeStyle = 'rgba(60,44,24,0.5)'; ctx.lineWidth = R * 0.018; ctx.beginPath(); ctx.arc(hx, hy, R * 0.128, Math.PI * 1.05, Math.PI * 1.95); ctx.stroke();
        ctx.strokeStyle = 'rgba(255,250,236,0.7)'; ctx.beginPath(); ctx.arc(hx, hy, R * 0.128, 0.15, Math.PI - 0.15); ctx.stroke(); }
    ctx.strokeStyle = 'rgba(255,250,236,0.6)'; ctx.lineWidth = R * 0.02; ctx.beginPath(); ctx.arc(x, y, R * 0.99, -2.8, -0.6); ctx.stroke();
    ctx.strokeStyle = 'rgba(90,70,40,0.45)'; ctx.beginPath(); ctx.arc(x, y, R * 0.99, 0.4, 2.4); ctx.stroke();
    // the centre: a chrome ring and a blank cream card under clear plastic (no lettering)
    ctx.fillStyle = lg(ctx, x - R * 0.5, y - R * 0.5, x + R * 0.5, y + R * 0.5, [[0, '#f4f6f8'], [0.5, '#9aa0a8'], [1, '#e0e4e8']]); ctx.beginPath(); ctx.arc(x, y, R * 0.46, 0, TAU); ctx.fill();
    ctx.fillStyle = rg(ctx, x - R * 0.1, y - R * 0.12, R * 0.02, R * 0.42, [[0, '#fffaf0'], [1, '#e2dac8']]); ctx.beginPath(); ctx.arc(x, y, R * 0.41, 0, TAU); ctx.fill();
    ctx.strokeStyle = '#b8382a'; ctx.lineWidth = R * 0.012; ctx.beginPath(); ctx.arc(x, y, R * 0.36, 0, TAU); ctx.stroke();
    ctx.fillStyle = 'rgba(255,255,255,0.35)'; ctx.beginPath(); ctx.ellipse(x - R * 0.15, y - R * 0.2, R * 0.2, R * 0.08, -0.5, 0, TAU); ctx.fill();
    // the finger stop: a bent steel strip over the wheel's edge at the bottom right
    const fa = SH_FSTOP; ctx.save(); ctx.translate(x + Math.cos(fa) * R * 0.86, y + Math.sin(fa) * R * 0.86); ctx.rotate(fa + Math.PI / 2);
    ctx.fillStyle = 'rgba(30,20,10,0.35)'; ctx.beginPath(); ctx.roundRect(-R * 0.03, -R * 0.2 + R * 0.05, R * 0.1, R * 0.42, R * 0.03); ctx.fill();
    ctx.fillStyle = lg(ctx, -R * 0.05, 0, R * 0.05, 0, [[0, '#e8ecf0'], [0.5, '#8a9098'], [1, '#c8ccd2']]); ctx.beginPath(); ctx.roundRect(-R * 0.05, -R * 0.22, R * 0.1, R * 0.42, R * 0.03); ctx.fill(); ctx.restore();
    // the light: the lamp warm from the upper right, the beacon blue from the left on the flash
    ctx.save(); ctx.globalCompositeOperation = 'screen'; ctx.fillStyle = rg(ctx, x - R * 2.2, y, 0, R * 2.6, [[0, col(SH_BLUE, 0.35 * b)], [1, col(SH_BLUE, 0)]]); ctx.fillRect(x - R * 3, y - R * 3, R * 6, R * 6); ctx.restore();
}
// the wheel's turn at time t for the winds in sHWIND: pulled to the stop in 0.19 s, then back linearly through the clicks
function sHDialState(t) {
    for (let i = sHWIND.length - 1; i >= 0; i--) { const [tw, d] = sHWIND[i]; if (t < tw) continue; const P = sHPull(d), cl = sHClicks(i), tEnd = (cl.length ? cl[cl.length - 1] : tw + 0.5) + 0.07, tr = tw + 0.19;
        if (t < tr) return { th: P * easeInOut((t - tw) / 0.19, 2), i, d, phase: 'pull', u: (t - tw) / 0.19 };
        if (t < tEnd) return { th: P * (1 - (t - tr) / (tEnd - tr)), i, d, phase: 'return', u: (t - tr) / (tEnd - tr), tr, tEnd };
        return { th: 0, i, d, phase: 'rest', u: 0, tEnd }; }
    return { th: 0, i: -1, d: 3, phase: 'before', u: 0 };
}
// where her fingertip is (in the dial's frame: angle along the hole circle, lift 0 in the hole .. 1 up off the dial)
function sHFinger(t) {
    const S = sHDialState(t);
    if (S.phase === 'before') return { a: sHHoleA(3), lift: clamp((38.17 - t) / 0.25), S };
    if (S.phase === 'pull') return { a: sHHoleA(S.d) + S.th, lift: 0, S };
    // after the pull the finger comes out at the stop and travels to the next digit's hole (still turning back)
    const nx = S.i + 1 < sHWIND.length ? sHWIND[S.i + 1] : null, tOut = S.tr ?? t, tw = nx ? nx[0] : tOut + 1;
    const a0 = SH_FSTOP - 0.2, a1 = nx ? sHHoleA(nx[1]) : a0 - 0.6, k = smooth(clamp((t - tOut) / Math.max(0.05, tw - 0.04 - tOut)));
    return { a: lerp(a0, a1, k), lift: Math.sin(Math.PI * clamp((t - tOut) / Math.max(0.05, tw - tOut))) * (nx ? 1 : 0.6) + (nx ? 0 : smooth(clamp((t - tOut) / 0.3))), S };
}
// her right hand on the dial: the index finger in a hole (a pointing hand from the lower right, the back of the hand
// to the lens), the blouse's cuff; R the wheel radius at (x, y)
function sHDialHand(ctx, x, y, R, t, Lt, o = {}) {
    const fg = sHFinger(t), sk = sHKarinP(t).skin, hs = o.hs ?? R / 105, lift = fg.lift, rot = (o.rot0 ?? -0.72) + 0.12 * lift;
    const tip = [x + Math.cos(fg.a) * R * 0.78, y + Math.sin(fg.a) * R * 0.78 * (o.sq ?? 1) - lift * R * 0.18];
    const ho = { pose: 'point', roll: o.roll ?? 0.15, pitch: (o.pitch ?? 0.55) - 0.25 * lift, size: 1.0 + 0.06 * lift };
    const dry = cvHand2(pooled('sHDry', 4, 4).getContext('2d'), 0, 0, 1, rot, 1, sk, Lt, ho), off = [dry.tips[0][0] * hs, dry.tips[0][1] * hs];
    const wx = tip[0] - off[0], wy = tip[1] - off[1], dx = -Math.sin(rot), dy = Math.cos(rot);   // the forearm goes back from the wrist
    // the shadow of the hand on the dial (soft, offset away from the lamp)
    ctx.save(); ctx.filter = `blur(${R * 0.05}px)`; ctx.globalAlpha = 0.35 * (1 - 0.5 * lift); ctx.translate(R * 0.08 + lift * R * 0.12, R * 0.12 + lift * R * 0.15);
    ctx.strokeStyle = '#2a1a0c'; ctx.lineCap = 'round'; ctx.lineWidth = 95 * hs; ctx.beginPath(); ctx.moveTo(wx, wy); ctx.lineTo(wx + dx * 700 * hs, wy + dy * 700 * hs); ctx.stroke();
    ctx.lineWidth = 20 * hs; ctx.beginPath(); ctx.moveTo(wx, wy); ctx.lineTo(tip[0], tip[1]); ctx.stroke(); ctx.restore();
    // the forearm in the blouse sleeve, the cuff
    const bl = SS.karin.blouse, aw = (o.armW ?? 78) * hs; ctx.strokeStyle = lg(ctx, wx - dy * aw * 0.6, wy + dx * aw * 0.6, wx + dy * aw * 0.6, wy - dx * aw * 0.6, [[0, sHlit(bl, -0.35)], [0.5, sHlit(bl, 0.05, Lt.key)], [1, sHlit(bl, -0.15)]]); ctx.lineCap = 'butt'; ctx.lineWidth = aw;
    const c0 = o.cuff ?? 40;   // where the sleeve starts back from the wrist (V4: H4 closes the gap at the wrist)
    ctx.beginPath(); ctx.moveTo(wx + dx * c0 * hs, wy + dy * c0 * hs); ctx.lineTo(wx + dx * (o.arm ?? 900) * hs, wy + dy * (o.arm ?? 900) * hs); ctx.stroke();
    ctx.strokeStyle = sHlit(bl, -0.3); ctx.lineWidth = 6 * hs; ctx.beginPath(); ctx.moveTo(wx + dx * (c0 + 4) * hs - dy * aw * 0.5, wy + dy * (c0 + 4) * hs + dx * aw * 0.5); ctx.lineTo(wx + dx * (c0 + 4) * hs + dy * aw * 0.5, wy + dy * (c0 + 4) * hs - dx * aw * 0.5); ctx.stroke();
    ctx.strokeStyle = sHlit(bl, -0.25); ctx.lineWidth = 3 * hs; ctx.beginPath(); ctx.moveTo(wx + dx * 120 * hs - dy * aw * 0.5, wy + dy * 120 * hs + dx * aw * 0.5); ctx.lineTo(wx + dx * 120 * hs + dy * aw * 0.5, wy + dy * 120 * hs - dx * aw * 0.5); ctx.stroke();
    cvHand2(ctx, wx, wy, hs, rot, 1, sk, Lt, ho);
    return { tip, fg };
}
// the handset (a cream two-cup handset): ear cup at (x, y), the mouthpiece at (x2, y2); seen from the side of the head
function sHHandset(ctx, x, y, x2, y2, Lt, o = {}) {
    const L = Math.hypot(x2 - x, y2 - y), rot = Math.atan2(y2 - y, x2 - x), k = L / 18, key = Lt.key || '#ffe8c8', c = o.col || '#e4d8bc', bow = o.bow ?? 1;
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(k, k * bow);
    // its soft shadow on the cheek (V4: blurred and narrow; a hard ellipse split her face in two)
    ctx.save(); ctx.filter = `blur(${Math.max(3, 0.9 * k)}px)`; ctx.fillStyle = 'rgba(20,14,10,0.16)'; ctx.beginPath(); ctx.ellipse(9, 1.8, 9.5, 2.2, 0, 0, TAU); ctx.fill(); ctx.restore();
    ctx.fillStyle = lg(ctx, 0, -4, 0, 3, [[0, sHlit(c, 0.2, key)], [0.5, c], [1, sHlit(c, -0.45)]]);
    ctx.beginPath(); ctx.moveTo(-1, -2.2); ctx.quadraticCurveTo(9, -4.2, 19, -2.2); ctx.lineTo(19, 1.4); ctx.quadraticCurveTo(9, -0.6, -1, 1.4); ctx.closePath(); ctx.fill();
    for (const [cx, r] of [[0, 3.7], [18, 3.4]]) { ctx.fillStyle = lg(ctx, cx - r, -r, cx + r, r, [[0, sHlit(c, 0.25, key)], [0.6, c], [1, sHlit(c, -0.5)]]); ctx.beginPath(); ctx.ellipse(cx, 0.4, r, r * 0.95, 0, 0, TAU); ctx.fill();
        ctx.strokeStyle = sHlit(c, -0.35); ctx.lineWidth = 0.35; ctx.beginPath(); ctx.ellipse(cx, 0.4, r * 0.78, r * 0.74, 0, 0, TAU); ctx.stroke(); }
    ctx.strokeStyle = col(key, 0.45); ctx.lineWidth = 0.5; ctx.beginPath(); ctx.moveTo(2, -2.6); ctx.quadraticCurveTo(9, -3.9, 16, -2.6); ctx.stroke();
    ctx.restore();
}
// a coiled cord along a path of points (screen px), r the coil radius; ph turns the coils (a twist)
function sHCord(ctx, pts, r, Lt, o = {}) {
    const c = o.col || '#dcd0b4', n = Math.max(8, Math.round(o.n ?? 40)), seg = [];
    let tot = 0; for (let i = 1; i < pts.length; i++) tot += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]);
    const at = d => { let acc = 0; for (let i = 1; i < pts.length; i++) { const l = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); if (acc + l >= d || i === pts.length - 1) { const u = l > 0 ? clamp((d - acc) / l) : 0; return [lerp(pts[i - 1][0], pts[i][0], u), lerp(pts[i - 1][1], pts[i][1], u), Math.atan2(pts[i][1] - pts[i - 1][1], pts[i][0] - pts[i - 1][0])]; } acc += l; } return [pts[0][0], pts[0][1], 0]; };
    const N = Math.round(tot / (r * 0.75)), ph = o.ph || 0;
    ctx.save(); ctx.lineCap = 'round';
    for (const pass of [0, 1]) for (let i = 0; i < N * 8; i++) { const d = i / 8 * (tot / N), p = at(d), a = i / 8 * TAU + ph, nx = -Math.sin(p[2]), ny = Math.cos(p[2]);
        const front = Math.sin(a) > 0; if ((pass === 0) === front) continue; const q = [p[0] + nx * Math.cos(a) * r, p[1] + ny * Math.cos(a) * r];
        const p2 = at(d + tot / N / 8), a2 = a + TAU / 8, q2 = [p2[0] + nx * Math.cos(a2) * r, p2[1] + ny * Math.cos(a2) * r];
        ctx.strokeStyle = front ? sHlit(c, 0.05 + 0.25 * Math.sin(a), Lt.key) : sHlit(c, -0.55); ctx.lineWidth = r * 0.55; ctx.beginPath(); ctx.moveTo(q[0], q[1]); ctx.lineTo(q2[0], q2[1]); ctx.stroke(); }
    ctx.restore();
}
// the telephone (cream, the dial at the front), standing on a steel deposit drawer turned over: (x, y) the base's
// centre, sc px per cm
function sHPhone(ctx, x, y, sc, th, Lt, b, o = {}) {
    const c = '#e2d6ba', key = Lt.key || '#ffe8c8';
    ctx.save(); ctx.translate(x, y); ctx.scale(sc, sc);
    ctx.fillStyle = 'rgba(10,8,6,0.45)'; ctx.beginPath(); ctx.ellipse(0, 1, 14, 3, 0, 0, TAU); ctx.fill();
    ctx.fillStyle = lg(ctx, -12, -12, 12, 0, [[0, sHlit(c, 0.15, key)], [0.6, c], [1, sHlit(c, -0.5)]]);
    ctx.beginPath(); ctx.moveTo(-12.5, 0); ctx.lineTo(-10, -9.5); ctx.quadraticCurveTo(0, -12.5, 10, -9.5); ctx.lineTo(12.5, 0); ctx.closePath(); ctx.fill();
    if (!o.noCradle) for (const cx of [-6.5, 6.5]) { ctx.fillStyle = lg(ctx, cx - 2, 0, cx + 2, 0, [[0, sHlit(c, 0.2, key)], [0.6, c], [1, sHlit(c, -0.45)]]); ctx.beginPath(); ctx.moveTo(cx - 2.2, -11.2); ctx.quadraticCurveTo(cx - 2.2, -14.2, cx, -14.4); ctx.quadraticCurveTo(cx + 2.2, -14.2, cx + 2.2, -11.2); ctx.closePath(); ctx.fill();
        ctx.fillStyle = 'rgba(40,30,20,0.55)'; ctx.fillRect(cx - 0.5, -13.4, 1, 2); }
    ctx.fillStyle = 'rgba(255,250,236,0.35)'; ctx.beginPath(); ctx.moveTo(-9.6, -9.9); ctx.quadraticCurveTo(0, -12.6, 9.6, -9.9); ctx.quadraticCurveTo(0, -11.6, -9.6, -9.9); ctx.fill();
    ctx.restore();
    // the dial on its sloping front
    ctx.save(); ctx.translate(x, y - 5.2 * sc); ctx.scale(1, 0.62); const R = 4.2 * sc;
    ctx.beginPath(); ctx.arc(0, 0, R * 1.08, 0, TAU); ctx.clip(); sHDialFace(ctx, 0, 0, R, th, Lt, b); ctx.restore();
}
// ---------------------------------------------------------------- H3 · 38.182–39.091 · the dial (ECU)
// Her finger in the 3, the wheel pulled round to the stop on the wind, back through its three clicks; then the 2.
shot2(38.1818, 39.0909, (ctx, lt, t) => {
    const hh = ssHand(t, 2.5, 141), BB = sHBeam(t), S = sHDialState(t), R = 380 + 14 * easeInOut(clamp(lt / 0.909), 2), x = 520 + hh.x, y = 700 + hh.y;
    const Lt = { x: 0.6, key: '#ffe2bc', amb: '#3a3040', rim: '#ffd8a8', rimK: 0.8, k: 1 };
    ctx.save(); ctx.translate(x, y); ctx.rotate(-0.06); ctx.scale(1, 0.94); ctx.translate(-x, -y);
    sHDialFace(ctx, x, y, R, S.th, Lt, BB.b);
    // the tiny jolt of each click as the wheel runs back (the governor catching)
    sHDialHand(ctx, x, y, R, t, Lt, {});
    ctx.restore();
    // the lamp's warm pool and the beacon's blue from the left; a shallow focus falling off at the corners
    ssLightPass(ctx, '#7a6a78', [{ x: 860, y: 300, r: 1300, c: '#fff0dc', a: 0.95 }, { x: 540, y: 760, r: 700, c: '#ffe8cc', a: 0.6 }]);
    ctx.save(); ctx.globalCompositeOperation = 'screen'; ctx.fillStyle = lg(ctx, 0, 0, 700, 0, [[0, col(SH_BLUE, 0.3 * BB.b + 0.04)], [1, col(SH_BLUE, 0)]]); ctx.fillRect(0, 0, W, H); ctx.restore();
}, { post: { grade: 'rgba(60,50,70,0.14)', vig: 1.1 }, name: 'H3 the dial: 3, 2' });
// ---------------------------------------------------------------- Karin on the telephone (H4, H5, H9)
// The handset at her left ear (screen right) in her left hand; ex the face; o.free the right arm ({w, elbow} plus
// a late hand drawer) or none; o.cordEnd where the coiled cord leaves the frame. Returns the late hand info.
// V4: the forearm that folds up in front of the upper arm drawn again over it, with its own edge, a soft shadow on the
// sleeve and the body beneath and its cuff (cvArm2 draws the whole arm as one cloth shape: folded tight, the forearm
// was lost in the upper arm and the hand seemed to hang from the shoulder). rec = sHKarinCall's late record {M, q};
// k fades the fold's edge (0 for a straight arm). Returns the cuff drawer (call it after the hand: the wrist goes in).
function sHForearm(ctx, rec, P, Lt, k = 1) {
    if (!rec || k <= 0.01) return () => {};
    const q = rec.q, el = q.el, wr = [q.wx, q.wy], dx = wr[0] - el[0], dy = wr[1] - el[1], L = Math.hypot(dx, dy) || 1, ux = dx / L, uy = dy / L, nx = -uy, ny = ux;
    const c0 = P.blouse || '#f2e7d2', lx = Lt.x ?? 0.5, N = 14, Lp = [], Rp = [], C = [];
    const wU = u => lerp(66, 54, smooth(clamp((u - 0.25) / 0.75))) + 4 * Math.sin(Math.PI * clamp(u / 0.5)) * (1 - u);   // the elbow, the forearm's swell, the wrist
    for (let i = 0; i <= N; i++) { const u = i / N, c = [el[0] + dx * u, el[1] + dy * u], w = wU(u); C.push(c); Lp.push([c[0] + nx * w, c[1] + ny * w]); Rp.push([c[0] - nx * w, c[1] - ny * w]); }
    const a0 = Math.atan2(ny, nx), w0 = wU(0);
    const shape = () => { ctx.beginPath(); ctx.moveTo(Lp[N][0], Lp[N][1]); for (let i = N - 1; i >= 0; i--) ctx.lineTo(Lp[i][0], Lp[i][1]);
        ctx.arc(el[0], el[1], w0, a0, a0 + Math.PI, false); for (let i = 0; i <= N; i++) ctx.lineTo(Rp[i][0], Rp[i][1]); ctx.closePath(); };
    ctx.save(); ctx.setTransform(rec.M); ctx.lineJoin = 'round'; ctx.lineCap = 'round';
    // the soft shadow it casts on the sleeve and the blouse below it (away from the lamp)
    ctx.save(); ctx.filter = 'blur(9px)'; ctx.translate(-lx * 26, 22); shape(); ctx.fillStyle = `rgba(30,24,40,${0.32 * k})`; ctx.fill(); ctx.restore();
    // the sleeve: lit on the side toward the lamp, a crease or two from the inside of the elbow
    const litL = nx * lx > 0, g0 = litL ? [el[0] + nx * 70, el[1] + ny * 70] : [el[0] - nx * 70, el[1] - ny * 70], g1 = litL ? [el[0] - nx * 70, el[1] - ny * 70] : [el[0] + nx * 70, el[1] + ny * 70];
    shape(); ctx.fillStyle = lg(ctx, g0[0], g0[1], g1[0], g1[1], [[0, col(_lt(c0, 0.06))], [0.45, col(c0)], [0.85, col(_dk(c0, 0.22))], [1, col(_dk(c0, 0.3))]]); ctx.fill();
    ctx.save(); shape(); ctx.clip(); ctx.filter = 'blur(2.5px)';
    for (const [f, v, wd] of [[0.16, 0.35, 8], [0.3, -0.25, 6], [0.62, 0.2, 5]]) { const c = C[Math.round(f * N)]; ctx.strokeStyle = col(_dk(c0, 0.45), 0.35); ctx.lineWidth = wd;
        ctx.beginPath(); ctx.moveTo(c[0] + nx * 50 * v - ux * 20, c[1] + ny * 50 * v - uy * 20); ctx.quadraticCurveTo(c[0] + ux * 8, c[1] + uy * 8, c[0] - nx * 40 * v + ux * 30, c[1] - ny * 40 * v + uy * 30); ctx.stroke(); }
    ctx.restore();
    // the edges: both sides and round the point of the elbow (the fold reads as a forearm in front)
    ctx.strokeStyle = col(_dk(c0, 0.72), 0.75 * k); ctx.lineWidth = 3.4; shape(); ctx.stroke();
    { const lit = litL ? Lp : Rp; ctx.strokeStyle = col(Lt.rim || '#ffe0b0', 0.28 * k); ctx.lineWidth = 5; ctx.beginPath(); for (let i = 1; i <= N - 1; i++) i > 1 ? ctx.lineTo(lit[i][0], lit[i][1]) : ctx.moveTo(lit[i][0], lit[i][1]); ctx.stroke(); }
    ctx.restore();
    // the cuff over the wrist: a band whose opening bulges toward the hand
    return () => { ctx.save(); ctx.setTransform(rec.M); const a2 = Lp[N - 1], b2 = Rp[N - 1], a = Lp[N], b = Rp[N], m = C[N], tip = [m[0] + ux * 16, m[1] + uy * 16];
        ctx.beginPath(); ctx.moveTo(a2[0], a2[1]); ctx.lineTo(a[0], a[1]); ctx.quadraticCurveTo(tip[0], tip[1], b[0], b[1]); ctx.lineTo(b2[0], b2[1]); ctx.quadraticCurveTo(m[0] - ux * 2, m[1] - uy * 2, a2[0], a2[1]); ctx.closePath();
        ctx.fillStyle = lg(ctx, g0[0], g0[1], g1[0], g1[1], [[0, col(_dk(c0, 0.04))], [0.5, col(_dk(c0, 0.1))], [1, col(_dk(c0, 0.34))]]); ctx.fill();
        ctx.strokeStyle = col(_dk(c0, 0.72), 0.7); ctx.lineWidth = 2.6; ctx.stroke(); ctx.restore(); };
}
// The handset at her left ear (screen right) in her left hand; ex the face; o.free the right arm ({w, elbow} plus
// a late hand drawer) or, when none, the arm hanging at her side; o.cordEnd where the coiled cord leaves the frame.
// V4: both arms are always drawn from their sockets; the handset arm's forearm rises in front of the upper arm from the
// elbow (in front of her ribs) to the wrist under the handle; the hand closes round the handle's middle.
function sHKarinCall(ctx, t, fx, fy, s, ex, Lt, o = {}) {
    const P = sHKarinP(t), yaw = ex.yaw || 0, pit = ex.pitch || 0;
    // the handset along her jaw: the ear cup over the hair at her left ear, the mouthpiece beside the chin
    const e = [fx + s * (180 + 95 * yaw), fy + s * (-4 - 40 * pit)], m = [fx + s * (96 + 125 * yaw), fy + s * (236 - 30 * pit)], hm = [lerp(e[0], m[0], 0.5), lerp(e[1], m[1], 0.5)];
    const late = {}, keep = sd => (c, q) => { late[sd] = { M: c.getTransform(), q }; return null; };
    const sR = cv2Socket(fx, fy, s, P, ex, {}, 1), sL = cv2Socket(fx, fy, s, P, ex, {}, -1);
    const wR = [hm[0] + (o.wx ?? 118) * s, hm[1] + (o.wy ?? 200) * s], elR = [lerp(sR[0], wR[0], 0.35) + 62 * s, sR[1] + 380 * s];
    const arms = { R: { w: wR, elbow: elR, handFn: keep('R'), overlapEdge: false }, L: null };
    const fr = o.free || sHHangArm(sL, s, t);
    arms.L = { w: fr.w, elbow: fr.elbow, handFn: keep('L'), overlapEdge: false };
    hvFace(ctx, fx, fy, s, P, ex, Lt, t, { arms, hem: o.hem });
    if (o.afterFace) o.afterFace();
    const cuffL = sHForearm(ctx, late.L, P, Lt, fr.fold ?? 1), cuffR = sHForearm(ctx, late.R, P, Lt, 1);
    // the coiled cord from the mouthpiece's end down out of frame
    if (o.cordEnd) { const ce = o.cordEnd, sag = o.sag ?? 160; sHCord(ctx, [[m[0] + 4 * s, m[1] + 24 * s], [m[0] + 16 * s, m[1] + 130 * s], ...(o.cordVia || []), [lerp(m[0], ce[0], 0.5), Math.max(m[1], ce[1]) + sag * s * 0.3], ce], 9 * s, Lt, { ph: o.cordPh || 0 }); }
    sHHandset(ctx, e[0], e[1], m[0], m[1], Lt, { bow: 1 });
    // the hand round the handle's middle: the back of the hand to the lens, the fingers curled over it toward her cheek
    const L = late.R; if (L) { ctx.save(); ctx.setTransform(L.M); cvHand2(ctx, L.q.wx + L.q.fwdx * 6, L.q.wy + L.q.fwdy * 6, 1, (o.hrot ?? -1.05) + 0.06 * Math.sin(t * 1.7), 1, P.skin, Lt, { pose: 'hold', roll: 0.15, size: 0.9 }); ctx.restore(); }
    cuffR();
    const F = late.L; if (F && fr.hand) { ctx.save(); ctx.setTransform(F.M); fr.hand(ctx, F.q); ctx.restore(); }
    if (F && fr.hand) cuffL();
    return { late, e, m, P };
}
// the free arm hanging at her side (the hand below the frame), a slight sway with her breathing
function sHHangArm(sL, s, t) { const sw = 6 * s * Math.sin(t * 1.4 + 0.6); return { w: [sL[0] + 26 * s + sw, sL[1] + 960 * s], elbow: [sL[0] - 14 * s + sw * 0.5, sL[1] + 520 * s], fold: 0 }; }
// a tear track on the cheek (a glint running down from the lower lid), side -1/+1, u how far it has run
function sHTear(ctx, fx, fy, s, ex, sd, u, Lt) {
    if (u <= 0) return; const ey = cvEyes(fx, fy, s, SS.karin, ex)[sd < 0 ? 0 : 1], x0 = ey[0] + sd * 6 * s, y0 = ey[1] + 22 * s, y1 = y0 + 170 * s * u;
    ctx.save(); ctx.lineCap = 'round'; ctx.strokeStyle = 'rgba(255,255,255,0.28)'; ctx.lineWidth = 6 * s; ctx.beginPath(); ctx.moveTo(x0, y0); ctx.quadraticCurveTo(x0 + sd * 10 * s, (y0 + y1) / 2, x0 + sd * 4 * s, y1); ctx.stroke();
    ctx.fillStyle = 'rgba(255,255,255,0.75)'; ctx.beginPath(); ctx.ellipse(x0 + sd * 4 * s, y1, 4.5 * s, 6 * s, 0, 0, TAU); ctx.fill(); ctx.restore();
}
// her speech: the mouth opens on the lead's notes (she pleads), the jaw trembling between them
function sHSpeak(t) { let o = 0; for (const n of sHLEAD) if (t >= n && t < n + 0.3) o = Math.max(o, Math.exp(-(t - n) / 0.09) * (0.6 + 0.4 * hash(n * 13))); return o; }
// ---------------------------------------------------------------- H4 · 39.091–40.000 · the last digit, and who watches
// Low, beside the telephone: it stands on a steel deposit drawer turned over; the handset is off (its coiled cord runs
// up out of frame to Karin, kneeling off the right edge); her hand comes in from the lower right, pulls the 5 round
// on the wind (39.214) and lets it run back through five clicks. Behind, against the door's blue gap, the gunman
// stands over her watching the call (in his shirt: his jacket is on Elin); the partner by the door; Maj and Sven.
const SH_C4 = { f: 1000, cx: 540, hy: 700, X: 0.3, Y: 0.55 };
const SH_LTV = { x: -0.5, key: '#ffd2a2', amb: '#141a30', rim: '#8aa6ff', rimK: 1.1, k: 0.95 };   // a figure by the vault lamp
function sHMaj(c, C, X, Z, t, ex = {}) {
    return sAFloorSitter(c, C, X, Z, ssV3Cast('maj', t), Object.assign({ lookX: 0.6, lookY: 0.1, yaw: 0.3, fearBrow: 0.6, browIn: 0.5, wide: 0.3, sad: 0.3, blink: hxBlink(t, 503, 2.4), shoulders: 0.35, breath: 0.4, still: true }, ex), SH_LTV, t,
        { seat: 0.74, k: 0.97, arms: 'hug', grip: 0.5, shawl: 700, blanket: { col: '#6a4a36', stripe: '#d0a050', seed: 5 }, skirt: '#4a3a2a', pants: '#a88a74', shoe: '#5a2a1a', jacket: '#6c6a32', sleeve: '#6c6a32' }); }
function sHSven(c, C, X, Z, t, ex = {}) {
    return sAFloorSitter(c, C, X, Z, ssV3Cast('sven', t), Object.assign({ lookX: 0.55, yaw: 0.28, browIn: 0.35, fearBrow: 0.3, blink: hxBlink(t, 501, 3.3), shoulders: 0.2, breath: 0.4, sad: 0.2 }, ex), SH_LTV, t,
        { k: 1.08, seat: 0.7, blanket: { col: '#5a5e4c', stripe: '#b84a30', seed: 3 }, pants: '#3a3b42', shoe: '#2a1a10', jacket: '#6a4a2c' }); }
// Elin in the gunman's leather jacket (F's drape when it is loaded, else a blanket in the jacket's leather)
function sHElin(c, C, X, Z, t, ex = {}, Lt = SH_LTV) {
    const PE = ssV3Cast('elin', t), e = Object.assign({ yaw: -0.3, lookX: -0.5, lookY: 0.05, pitch: 0.06, open: 0.8, sad: 0.3, browIn: 0.35, fearBrow: 0.4, blink: hxBlink(t, 541, 3.4), breath: 0.35, still: true }, ex);
    if (typeof sFSitter === 'function' && typeof sFJacketDrape === 'function') return sFSitter(c, C, X, Z, PE, e, Lt, t, { arms: 'lapels', close: 1, jacket: { close: 1, col: '#5e3a22' } });
    return sAFloorSitter(c, C, X, Z, PE, e, Lt, t, { seat: 0.72, arms: 'hug', grip: 0.5, shawl: 760, blanket: { col: '#5e3a22', stripe: null, seed: 4 }, pants: '#3a3240', shoe: '#2a1a10', jacket: '#c8902c', sleeve: '#5e3a22' });
}
// the deposit drawer as a table: its steel top (x0..x1 at y0, in perspective to y1) and front face down out of frame
function sHDrawerTop(ctx, x0, x1, y0, y1, dx, Lt) {
    ctx.fillStyle = lg(ctx, 0, y0, 0, y1, [[0, '#7c828c'], [1, '#a4aab2']]); ctx.beginPath(); ctx.moveTo(x0 + dx, y0); ctx.lineTo(x1 + dx, y0); ctx.lineTo(x1, y1); ctx.lineTo(x0, y1); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = 'rgba(255,248,236,0.55)'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(x0, y1); ctx.lineTo(x1, y1); ctx.stroke();
    ctx.fillStyle = lg(ctx, 0, y1, 0, H, [[0, '#5c626c'], [0.35, '#40444c'], [1, '#1c1e24']]); ctx.fillRect(x0, y1, x1 - x0, H - y1 + 60);
    ctx.fillStyle = 'rgba(0,0,0,0.35)'; ctx.fillRect(x0, y1 + 3, x1 - x0, 10);
    // the pull (a recessed steel lip) and the card holder (a blank brass frame)
    const cx = (x0 + x1) / 2; ctx.fillStyle = '#23262c'; ctx.beginPath(); ctx.roundRect(cx - 120, y1 + 110, 240, 34, 12); ctx.fill(); ctx.fillStyle = 'rgba(220,226,236,0.45)'; ctx.fillRect(cx - 112, y1 + 140, 224, 3);
    ctx.fillStyle = lg(ctx, 0, y1 + 200, 0, y1 + 250, [[0, '#e8c070'], [1, '#8a6624']]); ctx.fillRect(cx - 60, y1 + 200, 120, 50); ctx.fillStyle = '#d8ccb0'; ctx.fillRect(cx - 50, y1 + 208, 100, 34);
}
shot2(39.0909, 40.0, (ctx, lt, t) => {
    const hh = ssHand(t, 2.5, 151), BB = sHBeam(t), b = BB.b, C = cvCam(SH_C4); C.near = 0.5;
    ctx.save(); ctx.translate(hh.x, hh.y);
    // the room and its far figures: cached, soft
    sHStill(ctx, 'h4bg', c => { const tc = 39.5; cvBlurLayer(c, 'h4bgb', 7, c2 => sHVaultBG(c2, tc, C, { figs: (cc, CC) => sHNoBlur(cc, () => {
        sHSven(cc, CC, -1.75, 3.55, tc, { blink: 0 }); sHMaj(cc, CC, -1.05, 3.85, tc, { blink: 0 });
        sBStand(cc, CC, -0.45, 4.25, sHPartP(tc), SH_LTV, tc, { yaw: 0.35, weight: 0.3, ex: { yaw: 0.45, lookX: 0.7, lookY: 0.3, blink: 0 } }); }) })); });
    ctx.save(); ctx.globalCompositeOperation = 'screen'; ctx.fillStyle = rg(ctx, 600, 560, 10, 520, [[0, col(SH_BLUE, 0.05 + 0.32 * b)], [1, col(SH_BLUE, 0)]]); ctx.fillRect(-50, -50, W + 100, H + 100); ctx.restore();
    // the gunman over her, the gun hanging in his hand, watching her talk (soft, a little less than the room)
    cvBlurLayer(ctx, 'h4gm', 3, c => sHNoBlur(c, () => ssGunmanFig(c, C, 0.86, 2.45, { x: -0.6, key: '#ffcf9a', amb: '#0c1020', rim: '#a8c0ff', rimK: 1.0 + 1.4 * b, k: 0.8 }, t,
        { P: sHGunP(t), yaw: -0.22, aim: 0, weight: 0.4, ex: { yaw: 0.42, pitch: 0.16, lookX: 0.62, lookY: 0.62, browDown: 0.35, browIn: 0.45, press: 0.3, blink: hxBlink(t, 77, 2.8) } })));
    // the cord from the telephone up out of frame to her
    const Lt = { x: -0.6, key: '#ffe2c0', amb: '#3a3446', rim: '#a8c0ff', rimK: 0.8, k: 1 }, px = 400, py = 1128, sc = 22, R = 4.2 * sc, S = sHDialState(t);
    sHDrawerTop(ctx, -60, 790, 1080, 1150, 30, Lt);
    ctx.save(); ctx.filter = 'blur(10px)'; ctx.fillStyle = 'rgba(10,8,6,0.5)'; ctx.beginPath(); ctx.ellipse(px + 30, py + 6, 300, 26, 0, 0, TAU); ctx.fill(); ctx.restore();
    sHCord(ctx, [[px + 250, py - 90], [px + 330, py - 170], [760, 760], [880, 560], [990, 430], [1120, 360]], 12, Lt, { ph: t * 0.6 });
    sHPhone(ctx, px, py, sc, S.th, Lt, b, {});
    // V4: Karin kneels at the right edge, soft in the foreground: her hair over the shoulder (the handset at her ear
    // above the frame), the blouse down to the blanket on her lap. Her dialling arm leaves that shoulder and comes
    // down over the drawer to the dial (it used to rise from below the drawer's top and fade into the blanket).
    cvBlurLayer(ctx, 'h4fg', 13, c => { const bl = SS.karin.blouse;
        c.fillStyle = lg(c, 940, 0, 1090, 0, [[0, sHlit(bl, 0.18, Lt.key)], [0.45, sHlit(bl, -0.08)], [1, sHlit(bl, -0.38)]]);
        smoothPath(c, [[1200, 640], [1080, 700], [990, 820], [962, 1040], [955, 1500], [945, 2000], [1200, 2000]], true, 0.5); c.fill();
        c.strokeStyle = sHlit(bl, -0.45); c.lineWidth = 6; c.beginPath(); c.moveTo(1000, 900); c.quadraticCurveTo(1040, 1100, 1030, 1350); c.stroke();
        c.fillStyle = lg(c, 990, 0, 1100, 0, [[0, '#c49a52'], [0.6, '#9a7034'], [1, '#6e4620']]); smoothPath(c, [[1200, 180], [1090, 260], [1046, 470], [1052, 700], [1088, 850], [1140, 920], [1200, 930]], true, 0.5); c.fill();
        c.fillStyle = lg(c, 900, 0, 1100, 0, [[0, '#2a2e38'], [0.5, '#4a4e5c'], [1, '#353844']]); smoothPath(c, [[1200, 1520], [1040, 1540], [950, 1700], [915, 2000], [1200, 2000]], true, 0.5); c.fill();
        c.strokeStyle = 'rgba(184,74,48,0.6)'; c.lineWidth = 22; c.beginPath(); c.moveTo(975, 1790); c.quadraticCurveTo(1050, 1760, 1130, 1780); c.stroke(); });
    sHDialHand(ctx, px, py - 5.2 * sc, R, t, Lt, { sq: 0.62, arm: 1500, armW: 112, rot0: -1.92, roll: 0.9, pitch: 0.78, cuff: 8 });
    ssLightPass(ctx, '#5a5670', [{ x: 120, y: 250, r: 1300, c: '#ffe2c0', a: 0.85 }, { x: px, y: py - 120, r: 520, c: '#fff0dc', a: 0.65 }, { x: 600, y: 560, r: 650, c: '#a8b8ff', a: 0.2 + 0.4 * b }]);
    ctx.restore();
}, { post: { grade: 'rgba(40,50,110,0.14)', vig: 1.0 }, name: 'H4 the last digit: the 5; the gunman stands over her' });
// ---------------------------------------------------------------- Karin on the telephone: the close-ups (H5, H7)
// The room behind her toward the door, soft (cached): the gunman standing at her right watching her, the partner by
// the door. Her face is drawn at 0.7 resolution (its soft-shading blurs are costly at this size).
const SH_CCU = { f: 1100, cx: 380, hy: 650, X: 0.9, Y: 1.0 };
function sHCallBG(ctx) {
    sHStill(ctx, 'hcubg', c => { const tc = 40.3, C = cvCam(SH_CCU); C.near = 0.6; cvBlurLayer(c, 'hcubgb', 12, c2 => sHVaultBG(c2, tc, C, { figs: (cc, CC) => sHNoBlur(cc, () => {
        sBStand(cc, CC, -0.25, 4.25, sHPartP(tc), SH_LTV, tc, { yaw: 0.4, ex: { yaw: 0.5, lookX: 0.6, blink: 0 } });
        ssGunmanFig(cc, CC, 2.0, 2.35, { x: -0.6, key: '#ffcf9a', amb: '#0c1020', rim: '#a8c0ff', rimK: 1.6, k: 0.8 }, tc, { P: sHGunP(tc), yaw: -0.45, aim: 0, ex: { yaw: -0.5, lookX: -0.7, lookY: 0.4, pitch: 0.1, browIn: 0.45, blink: 0 } }); }) })); });
}
// her face on the telephone: o.ex the expression on top of the fear, o.free the free hand, o.tear [t0, t1]
function sHCallCU(ctx, t, key, fx, fy, s, ex, o = {}) {
    const BB = sHBeam(t), b = BB.b, sl = Math.sin(BB.ang) * 60 * s;
    const Lt = { x: -0.55, key: col(mix('#ffd8b0', '#dce6ff', 0.35 * b)), amb: '#141a30', rim: '#a8c0ff', rimK: 0.6 + 0.6 * b, k: 0.9 };
    const FH = sHHalfRes(key, ctx.getTransform(), c => { sHKarinCall(c, t, fx, fy, s, ex, Lt, { free: o.free, cordEnd: [fx + 300 * s, H + 60], sag: 120, hrot: o.hrot, cordVia: o.cordVia });
        if (o.tear) sHTear(c, fx, fy, s, ex, -1, smooth(span(t, o.tear[0], o.tear[1])), Lt); if (o.over) o.over(c, Lt); }, null, 0.7);
    sALit(ctx, key + 'L', c => { c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.drawImage(FH, 0, 0); c.restore(); },
        { shade: ['#3a4060', [{ x: fx + 330 * s, y: fy - 120 * s, r: 520 * s, c: '#ffd0a0', a: 0.7 }, { x: fx - 260 * s + sl, y: fy + 40 * s, r: 420 * s, c: '#c8d4ff', a: 0.25 + 0.35 * b }, { x: fx, y: fy + 500 * s, r: 700 * s, c: '#8a90b8', a: 0.3 }]],
          rims: [{ dx: -Math.round(4 * s), dy: Math.round(2 * s), c: SA_BLUE2, a: 0.15 + 0.4 * b, blur: 2.5 * s }] });
    const eyes = cvEyes(fx, fy, s, SS.karin, ex), op = 1 - clamp(Math.max(ex.blink || 0, ex.closed || 0));
    ssCatch(ctx, eyes, s, '#ffe0c0', 0.5, { dx: 6, dy: -2, open: op }); ssCatch(ctx, eyes, s, '#cfe0ff', 0.2 + 0.5 * b, { dx: -4, dy: 5, open: op });
}
// her free hand (her right, screen left) holding the coiled cord at her chest: k 0..1 brings it up from below the
// frame; the fingers close round the cord and twist it (a slow roll of the wrist). Returns sHKarinCall's o.free.
function sHCordHand(t, fx, fy, s, k) {
    const tw = 0.25 * Math.sin((t - 40.4) * 5.2) + 0.1 * Math.sin((t - 40.4) * 11.3), kk = clamp(k);
    const sL = cv2Socket(fx, fy, s, sHKarinP(t), {}, {}, -1), hang = sHHangArm(sL, s, t);
    const grip = [fx + 128 * s + 10 * s * tw, fy + 470 * s], wUp = [grip[0] - 120 * s, grip[1] + 40 * s], eUp = [fx - 280 * s, fy + 760 * s];
    // the wrist swings up and in on an arc (the elbow bends as it comes forward)
    const arc = Math.sin(Math.PI * kk) * 70 * s, w = [lerp(hang.w[0], wUp[0], kk) - arc * 0.4, lerp(hang.w[1], wUp[1], kk) + arc * 0.2], elbow = [lerp(hang.elbow[0], eUp[0], kk) - arc * 0.5, lerp(hang.elbow[1], eUp[1], kk)];
    return { grip, w, elbow, fold: smooth(clamp((kk - 0.25) / 0.5)),
        hand: (c, q) => cvHand2(c, q.wx + q.fwdx * 6, q.wy + q.fwdy * 6, 1, 1.25 + 0.25 * tw, -1, sHKarinP(t).skin, { x: -0.55, key: '#ffd8b0', amb: '#141a30', k: 0.9 }, { pose: 'hold', roll: 0.2 + 0.3 * tw, size: 0.88 }) };
}
// ---------------------------------------------------------------- H5 · 40.000–40.909 · the call
// 40.000 the ring: the call connects; she straightens, a breath. From 40.452 she speaks on the lead's notes, pleading;
// on 40.45 her free hand comes up and takes the coiled cord at her chest, twisting it; a tear runs.
shot2(40.0, 40.9091, (ctx, lt, t) => {
    const hh = ssHand(t, 3, 161), push = easeInOut(clamp(lt / 0.909), 2);
    ctx.save(); ctx.translate(hh.x, hh.y); sHCallBG(ctx);
    { const bb = sHBeam(t).b; ctx.save(); ctx.globalCompositeOperation = 'screen'; ctx.fillStyle = rg(ctx, 200, 640, 10, 600, [[0, col(SH_BLUE, 0.04 + 0.35 * bb)], [1, col(SH_BLUE, 0)]]); ctx.fillRect(-50, -50, W + 100, H + 100); ctx.restore(); }
    const ring = ssGasp(t, 40.0, 0.05, 0.4), sp = sHSpeak(t), F = sAKarinFear(t, { seed: 161, rate: 2.4, lipQ: 0.7, sh: 0.42 }), hd = easeInOut(clamp((t - 40.42) / 0.2), 2);
    const s = lerp(1.1, 1.16, push), fx = 545, fy = 690;
    const ex = sAMerge(F.e, { yaw: -0.14, pitch: 0.02 - 0.05 * ring + 0.07 * hd, roll: 0.03 + 0.04 * hd, lookX: -0.12 + F.dart[0] * 0.6, lookY: 0.1 + 0.12 * hd, wide: 0.3 + 0.35 * ring - 0.1 * hd,
        browUp: 0.5 + 0.3 * ring, browIn: 0.75, fearBrow: 0.8, sad: 0.55 + 0.2 * hd, tear: 0.9, jaw: 0.04 + 0.3 * sp + 0.06 * ring, lipQ: 0.65, shoulders: F.e.shoulders + 0.25 * ring, blink: (t > 40.2 && t < 40.3 ? Math.sin((t - 40.2) / 0.1 * Math.PI) : 0), still: true });
    // the free hand comes up and takes the cord at her chest (from 40.45), twisting it
    const free = sHCordHand(t, fx, fy, s, hd);
    // the cord hangs free until her fingers take it (then it runs through her hand)
    const m0 = [fx + s * (96 + 125 * ex.yaw) + 16 * s, fy + s * (236 - 30 * ex.pitch) + 130 * s], ce = [fx + 300 * s, H + 60], uu = clamp((free.grip[1] - m0[1]) / (ce[1] - m0[1])), nat = [lerp(m0[0], ce[0], uu), free.grip[1]];
    const kc = smooth(clamp((hd - 0.55) / 0.45));
    sHCallCU(ctx, t, 'h5', fx, fy, s, ex, { free, tear: [40.15, 40.9], cordVia: kc > 0 ? [[lerp(nat[0], free.grip[0], kc), free.grip[1]]] : null });
    ctx.restore();
}, { post: { grade: 'rgba(40,50,110,0.14)', vig: 1.0 }, name: 'H5 the call: the ring, she pleads, a tear, the cord in her fingers' });
// ---------------------------------------------------------------- H6 · 40.909–41.818 · the men listen
// The other side of the call: the gunman (standing, the gun hanging in his hand) and the partner behind him listen to
// her beg to go with them. Karin soft in the left foreground, the handset at her ear, her hand on the cord. On the
// clap (41.364) the partner's eyes go to the gunman; the gunman's eyes flick to him and back to her (41.40).
const SH_C6 = { f: 1250, cx: 560, hy: 640, X: 0.5, Y: 1.25 };
shot2(40.9091, 41.8182, (ctx, lt, t) => {
    const hh = ssHand(t, 2.5, 171), BB = sHBeam(t), b = BB.b, u = easeInOut(clamp(lt / 0.909), 2), C = cvCam(Object.assign({}, SH_C6, { f: SH_C6.f * (1 + 0.025 * u) })); C.near = 0.5;
    ctx.save(); ctx.translate(hh.x, hh.y);
    sHCached(ctx, 'h6bg', cvCam(SH_C6), C, (c, C0) => { const tc = 41.3; cvBlurLayer(c, 'h6bgb', 6, c2 => sHVaultBG(c2, tc, C0, { figs: (cc, CC) => sHNoBlur(cc, () => { sHSven(cc, CC, -1.6, 3.7, tc, { blink: 0 }); sHMaj(cc, CC, -0.95, 3.95, tc, { blink: 0 }); }) })); });
    { ctx.save(); ctx.globalCompositeOperation = 'screen'; const d = cvP(C, 0.45, 1.1, 4.8); ctx.fillStyle = rg(ctx, d[0], d[1], 10, 500, [[0, col(SH_BLUE, 0.05 + 0.3 * b)], [1, col(SH_BLUE, 0)]]); ctx.fillRect(-50, -50, W + 100, H + 100); ctx.restore(); }
    const glP = smooth(span(t, 41.36, 41.45)) * (1 - smooth(span(t, 41.72, 41.8))), glG = smooth(span(t, 41.42, 41.48)) * (1 - smooth(span(t, 41.62, 41.68)));
    // the partner, behind and right
    cvBlurLayer(ctx, 'h6pt', 2.5, c => sHNoBlur(c, () => sBStand(c, C, 1.3, 2.7, sHPartP(t), { x: -0.55, key: '#ffcf9a', amb: '#0c1020', rim: '#a8c0ff', rimK: 1.0 + 1.2 * b, k: 0.85 }, t,
        { yaw: -0.3, weight: 0.5, ex: { yaw: lerp(-0.45, -0.2, glP), lookX: lerp(-0.7, -0.35, glP), lookY: lerp(0.35, 0.1, glP), browIn: 0.5, sad: 0.3, browUp: 0.2, blink: hxBlink(t, 181, 3.0) },
          arms: (sL, sR, sF) => ({ L: { w: [sR[0] - 40 * sF, sL[1] + 560 * sF], elbow: [sL[0] - 60 * sF, sL[1] + 480 * sF], hand: { pose: 'relaxed', roll: 1.2, size: 0.9 } }, R: { w: [sL[0] + 60 * sF, sR[1] + 540 * sF], elbow: [sR[0] + 70 * sF, sR[1] + 460 * sF], hand: { pose: 'relaxed', roll: 1.2, size: 0.9 } } }) })));
    // the gunman (sharp): he looks down at her, the jaw set; the gun hangs at his side
    { const F = ssAt(C, 0.6, 0, 1.75); sHLayer(ctx, 'h6gm', F.x - 450, F.y - 1420, 900, 1480, c => ssGunmanFig(c, C, 0.6, 1.75, { x: -0.6, key: '#ffd4a4', amb: '#10141f', rim: '#a8c0ff', rimK: 1.2 + 1.2 * b, k: 0.95 }, t,
        { P: sHGunP(t), yaw: -0.3, aim: 0, weight: -0.4, ex: { yaw: lerp(-0.45, 0.2, glG), pitch: 0.12, lookX: lerp(-0.65, 0.6, glG), lookY: lerp(0.5, 0.1, glG), browDown: 0.45, browIn: 0.55, press: 0.4, jaw: 0, sad: 0.15, blink: hxBlink(t, 77, 2.8), breath: 0.3 } })); }
    // Karin, soft in the left foreground: her face to them (mirrored: the handset at her far ear), the cord in her hand
    { const fx = 110, fy = 900, s = 1.0, F = sAKarinFear(t, { seed: 171, rate: 2.2, lipQ: 0.7, sh: 0.4 }), sp = sHSpeak(t);
      const ex = sAMerge(F.e, { yaw: -0.38, pitch: 0.1, lookX: -0.3, lookY: 0.5, browUp: 0.5, browIn: 0.7, fearBrow: 0.8, sad: 0.6, tear: 0.9, jaw: 0.04 + 0.28 * sp, blink: 0, still: true });
      const Lk = { x: 0.55, key: '#ffd8b0', amb: '#141a30', rim: '#a8c0ff', rimK: 0.8, k: 0.9 };
      cvBlurLayer(ctx, 'h6k', 11, c => { c.save(); c.translate(2 * fx, 0); c.scale(-1, 1); sHNoBlur(c, () => sHKarinCall(c, t, fx, fy, s, ex, Lk, { free: sHCordHand(t, fx, fy, s, 1), cordVia: [[fx + 128 * s, fy + 470 * s]], cordEnd: [fx + 300 * s, H + 60] })); c.restore(); }); }
    ssLightPass(ctx, '#545070', [{ x: 150, y: 250, r: 1300, c: '#ffe2c0', a: 0.8 }, { x: 560, y: 520, r: 600, c: '#fff0dc', a: 0.5 }, { x: 600, y: 700, r: 700, c: '#a8b8ff', a: 0.15 + 0.3 * b }]);
    ctx.restore();
}, { post: { grade: 'rgba(40,50,110,0.14)', vig: 1.0 }, name: 'H6 the men listen: the gunman, the partner; Karin soft in front' });
// ---------------------------------------------------------------- the bank hall above, at night (H7, H9)
// The police on the floor above the vault: the banking hall at night, the lamps off, a floodlight on a stand; the
// street windows blue with the beacons outside. Cached, soft.
const SH_CH = { f: 900, cx: 540, hy: 1000, X: -0.6, Y: 0.8, Z0: 4 }, SH_C7 = { f: 1550, cx: 540, hy: 880, X: -0.72, Y: 1.05, Z0: 4 };
function sHHallBG(ctx, C, key = 'hhall', C00 = SH_CH) {
    sHCached(ctx, key, cvCam(C00), C, (c, C0) => { C0.Z0 = C00.Z0; C0.near = 0.3;
        cvBlurLayer(c, key + 'b', 7, c2 => { ssHall(c2, 42.0, C0, { sun: 0, doorOpen: 0 }); if (typeof ssCounter === 'function') ssCounter(c2, 42.0, C0, {}); if (typeof ssHallFinish === 'function') ssHallFinish(c2, 42.0, C0, { sun: 0 });
            // night: the room dark, the windows (left) blue, a floodlight's pool on the floor
            c2.save(); c2.setTransform(1, 0, 0, 1, 0, 0); c2.globalCompositeOperation = 'multiply'; c2.fillStyle = '#3a3650'; c2.fillRect(0, 0, W, H);
            c2.globalCompositeOperation = 'screen'; c2.fillStyle = rg(c2, -100, 700, 0, 900, [[0, 'rgba(90,128,255,0.5)'], [1, 'rgba(90,128,255,0)']]); c2.fillRect(0, 0, W, H);
            c2.fillStyle = rg(c2, 380, 1150, 0, 700, [[0, 'rgba(255,236,210,0.45)'], [1, 'rgba(255,236,210,0)']]); c2.fillRect(0, 0, W, H); c2.restore(); }); });
}
// a floodlight on a tripod: (X, Z) on the floor, head at Y; aimed down-right; its glare in the lens
function sHFlood(ctx, C, X, Z, Y, Lt) {
    const z = Z - (C.Z0 || 0), p = cvP(C, X, Y, z), f0 = cvP(C, X, 0, z), s = C.f / z;
    ctx.strokeStyle = '#1a1c20'; ctx.lineWidth = 0.035 * s; ctx.lineCap = 'round';
    for (const [dx, dz] of [[-0.35, 0.1], [0.3, 0.15], [0.02, -0.3]]) { const q = cvP(C, X + dx, 0, z + dz); ctx.beginPath(); ctx.moveTo(p[0], p[1] + 0.1 * s); ctx.lineTo(q[0], q[1]); ctx.stroke(); }
    ctx.save(); ctx.translate(p[0], p[1]); ctx.rotate(0.5); ctx.fillStyle = '#26282c'; ctx.fillRect(-0.16 * s, -0.12 * s, 0.32 * s, 0.24 * s); ctx.fillStyle = '#fffbea'; ctx.fillRect(-0.13 * s, 0.08 * s, 0.26 * s, 0.05 * s); ctx.restore();
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = rg(ctx, p[0] + 0.05 * s, p[1] + 0.1 * s, 0, 0.9 * s, [[0, 'rgba(255,250,232,0.85)'], [0.15, 'rgba(255,240,210,0.35)'], [1, 'rgba(255,240,210,0)']]); ctx.fillRect(p[0] - s, p[1] - s, 2 * s, 2 * s); ctx.restore();
    return p;
}
// the core drill: a base plate on the floor, a steel column, the motor carriage (fed down by a spoked wheel) and the
// diamond core barrel going down into the floor. (X, Z) the base; feed 0..1 the carriage down the column; jit the
// motor's shake (px). Returns the feed wheel's spoke tips and the motor handle (screen).
function sHDrill(ctx, C, X, Z, feed, jit, Lt) {
    const z = Z - (C.Z0 || 0), P = (x, y, dz = 0) => { const q = cvP(C, X + x, y, z + dz); return [q[0] + jit[0], q[1] + jit[1]]; }, s = C.f / z, key = Lt.key || '#fff';
    const steel = '#5a6068', red = '#b0281c';
    // base plate and its levelling screws
    const b0 = P(-0.22, 0, -0.12), b1 = P(0.26, 0, -0.12), b2 = P(0.26, 0, 0.2), b3 = P(-0.22, 0, 0.2);
    ctx.fillStyle = '#2a2c30'; ctx.beginPath(); ctx.moveTo(...b0); ctx.lineTo(...b1); ctx.lineTo(...b2); ctx.lineTo(...b3); ctx.closePath(); ctx.fill();
    ctx.fillStyle = sHlit(steel, 0.2, key); ctx.beginPath(); ctx.moveTo(b0[0], b0[1] - 0.03 * s); ctx.lineTo(b1[0], b1[1] - 0.03 * s); ctx.lineTo(...b1); ctx.lineTo(...b0); ctx.closePath(); ctx.fill();
    // the column
    const c0 = P(0.12, 0.02, 0.05), c1 = P(0.12, 1.18, 0.05); ctx.strokeStyle = lg(ctx, c0[0] - 0.03 * s, 0, c0[0] + 0.03 * s, 0, [[0, sHlit(steel, 0.4, key)], [0.5, steel], [1, sHlit(steel, -0.5)]]); ctx.lineWidth = 0.055 * s; ctx.lineCap = 'butt';
    ctx.beginPath(); ctx.moveTo(...c0); ctx.lineTo(...c1); ctx.stroke(); ctx.fillStyle = '#202226'; ctx.fillRect(c1[0] - 0.04 * s, c1[1] - 0.02 * s, 0.08 * s, 0.04 * s);
    // the carriage at height hc, the motor (a red housing) in front, the core barrel below it into the floor
    const hc = lerp(0.78, 0.56, feed), m0 = P(-0.02, hc, 0.0), cb = P(-0.02, 0.0, 0.0);
    ctx.strokeStyle = lg(ctx, m0[0] - 0.05 * s, 0, m0[0] + 0.05 * s, 0, [[0, '#9aa0a8'], [0.4, '#d8dce2'], [1, '#4a5058']]); ctx.lineWidth = 0.1 * s; ctx.beginPath(); ctx.moveTo(m0[0], m0[1]); ctx.lineTo(cb[0], cb[1] - 0.01 * s); ctx.stroke();
    ctx.fillStyle = '#3a3c40'; ctx.beginPath(); ctx.ellipse(cb[0], cb[1], 0.07 * s, 0.022 * s, 0, 0, TAU); ctx.fill();
    ctx.save(); ctx.translate(m0[0], m0[1]); ctx.fillStyle = lg(ctx, -0.13 * s, 0, 0.13 * s, 0, [[0, sHlit(red, 0.35, key)], [0.45, red], [1, sHlit(red, -0.55)]]); ctx.beginPath(); ctx.roundRect(-0.12 * s, -0.36 * s, 0.24 * s, 0.34 * s, 0.05 * s); ctx.fill();
    ctx.fillStyle = 'rgba(0,0,0,0.4)'; for (let k = 0; k < 5; k++) ctx.fillRect(-0.09 * s, (-0.3 + k * 0.05) * s, 0.18 * s, 0.012 * s);
    ctx.fillStyle = '#26282c'; ctx.fillRect(-0.06 * s, -0.02 * s, 0.12 * s, 0.06 * s); ctx.restore();
    // the clamp to the column, the feed wheel (three spokes with knobs) on its right
    const cl = P(0.12, hc - 0.1, 0.05); ctx.fillStyle = '#2a2c30'; ctx.fillRect(Math.min(m0[0], cl[0]), cl[1] - 0.05 * s, Math.abs(cl[0] - m0[0]) + 0.04 * s, 0.1 * s);
    const hub = P(0.2, hc - 0.1, 0.0), sp = [], a0 = feed * 3.2; ctx.strokeStyle = '#1c1e22'; ctx.lineWidth = 0.022 * s;
    for (let k = 0; k < 3; k++) { const a = a0 + k * TAU / 3, tip = [hub[0] + Math.cos(a) * 0.2 * s * 0.55, hub[1] + Math.sin(a) * 0.2 * s]; sp.push(tip); ctx.beginPath(); ctx.moveTo(...hub); ctx.lineTo(...tip); ctx.stroke(); ctx.fillStyle = '#101014'; ctx.beginPath(); ctx.arc(tip[0], tip[1], 0.022 * s, 0, TAU); ctx.fill(); }
    ctx.fillStyle = sHlit(steel, 0.3, key); ctx.beginPath(); ctx.arc(hub[0], hub[1], 0.03 * s, 0, TAU); ctx.fill();
    return { spokes: sp, handle: P(-0.14, hc - 0.18, 0), hub, base: cb, s };
}
// ---------------------------------------------------------------- H7 · 41.818–42.727 · the drill
// Bar 24: upstairs, in the dark banking hall, a policeman feeds a core drill down into the floor over the vault (the
// floodlight behind him, a second officer with a rifle and the gas mask on his chest watching). 41.818 the motor
// starts (the rig shakes); on the clap (42.273) the bit bites: a burst of grey dust, he leans on the wheel.
shot2(41.8182, 42.7273, (ctx, lt, t) => {
    const hh = ssHand(t, 2.5, 181), u = easeInOut(clamp(lt / 0.909), 2), C = cvCam(Object.assign({}, SH_C7, { f: SH_C7.f * (1 + 0.04 * u) })); C.Z0 = SH_C7.Z0; C.near = 0.3;
    ctx.save(); ctx.translate(hh.x, hh.y);
    sHHallBG(ctx, C, 'hhall7', SH_C7);
    const on = smooth(span(t, 41.818, 41.9)), bite = ssGasp(t, 42.273, 0.04, 0.4), lean = smooth(span(t, 42.25, 42.4));
    const jit = [on * (1.6 * Math.sin(t * 173) + 1.1 * Math.sin(t * 241)) + bite * 5 * Math.sin(t * 90), on * (1.4 * Math.sin(t * 199 + 1)) + bite * 3];
    const Lt = { x: -0.7, key: '#fff2de', amb: '#1a1c2c', rim: '#a8c0ff', rimK: 1.2, k: 1.05 };
    const fl = sHFlood(ctx, C, -2.35, 8.9, 1.75, Lt);
    // the second officer, behind right: rifle at port arms, the gas mask on his chest, watching the bit
    cvBlurLayer(ctx, 'h7o2', 2, c => sHNoBlur(c, () => sHStand(c, C, 0.25, 8.0, sH_COPS[7], Lt, t, { yaw: -0.35, weight: 0.3, rifle: { aim: 0, dir: 0 }, mask: { k: 0 }, shadow: true,
        ex: { yaw: -0.45, pitch: 0.2, lookX: -0.6, lookY: 0.55 + 0.1 * bite, browDown: 0.4, browIn: 0.4, blink: hxBlink(t, 707, 3.0) } })));
    // the drill and the officer feeding it (he stands bent over it, both hands on the wheel's spokes)
    const D = sHDrill(ctx, C, -1.12, 6.5, 0.2 + 0.12 * lean + 0.25 * lt, jit, Lt);
    { const F = ssAt(C, -0.62, 0, 6.6 - C.Z0); sHLayer(ctx, 'h7o1', F.x - 520, F.y - 1250, 1040, 1320, c => sHStand(c, C, -0.62, 6.6, sH_COPS[8], Lt, t, { yaw: -0.4, weight: -0.2 - 0.3 * lean, shadow: true,
        ex: { yaw: -0.55, pitch: 0.42 + 0.06 * lean, roll: -0.06, lookX: -0.6, lookY: 0.75, browDown: 0.65, browIn: 0.5, press: 0.5 + 0.3 * bite, jaw: 0, blink: 0 },
        legs: { L: { th: 0.25, kn: 0.35, ab: 0.06, fd: -0.4 }, R: { th: 0.1, kn: 0.2, ab: 0.04, fd: 0.4 } },
        // both fists close round the wheel's knobs (spoke 0 sweeps the bottom, spoke 2 the top right) and turn it as it
        // feeds: the wrist sits half a fist short of the knob along the forearm, so the knob is inside the fist
        arms: (sL, sR, sF) => { const grip = (kn, el, g) => { const dx = kn[0] - el[0], dy = kn[1] - el[1], l = Math.hypot(dx, dy) || 1; return [kn[0] - dx / l * g * sF, kn[1] - dy / l * g * sF]; };
            const eL = [sL[0] - 120 * sF, sL[1] + 400 * sF], eR = [sR[0] + 70 * sF, sR[1] + 420 * sF];
            return { L: { w: grip(D.spokes[0], eL, 46), elbow: eL, hand: { pose: 'fist', roll: 1.0, size: 0.95 } },
                     R: { w: grip(D.spokes[2], eR, 46), elbow: eR, hand: { pose: 'fist', roll: 1.2, size: 0.95 } } }; } })); }
    // dust: a fine spray from the bit from the start, a burst when it bites
    { const bp = D.base, rr = rngFrom(4441); ctx.save(); for (let k = 0; k < 46; k++) { const t0 = 41.82 + rr() * 0.9, age = t - t0; if (age < 0 || age > 0.8) continue; const burst = t0 > 42.27 && t0 < 42.4 ? 2.2 : 1;
        const a = -Math.PI / 2 + (rr() - 0.5) * 2.4, v = (60 + rr() * 140) * burst, x = bp[0] + Math.cos(a) * v * age, y = bp[1] - Math.abs(Math.sin(a)) * v * age + 120 * age * age, r = (4 + rr() * 10 + age * 40) * burst;
        ctx.fillStyle = `rgba(210,204,196,${0.35 * (1 - age / 0.8) * on})`; ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill(); } ctx.restore(); }
    if (bite > 0.01) sHPuff(ctx, D.base[0], D.base[1] - 30, 60 + 160 * (1 - bite), 1 - bite, 0.45 * bite, 7);
    ssLightPass(ctx, '#3a3a52', [{ x: fl[0], y: fl[1], r: 1500, c: '#fff4e4', a: 0.95 }, { x: D.base[0], y: D.base[1], r: 400, c: '#ffe8d0', a: 0.5 }, { x: -200, y: 600, r: 900, c: '#8aa8ff', a: 0.35 }]);
    ssMotes(ctx, t, 0, 200, W, 1200, 40, '#fff0dc', 0.25, 181, { rise: 0.05 });
    ctx.restore();
}, { post: { grade: 'rgba(30,40,90,0.16)', vig: 1.0 }, name: 'H7 the drill: upstairs, the bit goes into the floor over the vault' });
// ---------------------------------------------------------------- H8 · 42.727–43.182 · she hears it
// The snare build begins. Karin, the handset still at her ear, stops talking: her eyes go up to the ceiling; on each
// 8th (42.727, 42.955) a sift of dust falls from above, onto her hair, through the lamp light.
shot2(42.7273, 43.1818, (ctx, lt, t) => {
    const hh = ssHand(t, 3.5, 191); ctx.save(); ctx.translate(hh.x, hh.y); sHCallBG(ctx);
    { const bb = sHBeam(t).b; ctx.save(); ctx.globalCompositeOperation = 'screen'; ctx.fillStyle = rg(ctx, 200, 640, 10, 600, [[0, col(SH_BLUE, 0.04 + 0.35 * bb)], [1, col(SH_BLUE, 0)]]); ctx.fillRect(-50, -50, W + 100, H + 100); ctx.restore(); }
    const up = easeOut(clamp((t - 42.74) / 0.12), 2), j2 = ssGasp(t, 42.955, 0.04, 0.3), F = sAKarinFear(t, { seed: 191, rate: 2.8, hold: up, lipQ: 0.8, sh: 0.5 });
    const s = 1.22, fx = 545, fy = 720;
    const ex = sAMerge(F.e, { yaw: -0.1, pitch: -0.1 * up - 0.03 * j2, roll: 0.02, lookX: -0.05 + 0.1 * j2, lookY: 0.1 - 0.95 * up, wide: 0.45 + 0.3 * up + 0.2 * j2, browUp: 0.6 + 0.3 * up, browIn: 0.6, fearBrow: 0.85, sad: 0.4, tear: 0.9,
        jaw: 0.08 * up + 0.05 * j2, shoulders: F.e.shoulders + 0.2 * up, blink: 0, still: true });
    sHCallCU(ctx, t, 'h8', fx, fy, s, ex, { free: sHCordHand(t, fx, fy, s, 1), tear: [42.0, 42.8], cordVia: [[fx + 128 * s, fy + 470 * s]] });
    // the dust: two sifts from above on the 8ths, specks catching the lamp
    sHDust(ctx, t, 42.727, 180, 950, 34, 191, { a: 0.7, g: 520, v0: 60, size: 2.6, spread: 0.3, c: '#e8dccb' });
    sHDust(ctx, t, 42.955, 260, 900, 30, 193, { a: 0.7, g: 520, v0: 60, size: 2.4, spread: 0.3, c: '#e8dccb' });
    // a few specks settled on her hair
    { const rr = rngFrom(1919); ctx.fillStyle = 'rgba(232,220,203,0.85)'; for (let k = 0; k < 26; k++) { const tk = 42.75 + rr() * 0.35; if (t < tk) { rr(); rr(); continue; } const x = fx + (rr() - 0.5) * 560 * s * 0.8, y = fy - 250 * s + rr() * 120 * s + Math.abs(x - fx) * 0.25; ctx.beginPath(); ctx.arc(x, y, 1.6 + rr() * 1.8, 0, TAU); ctx.fill(); } }
    ctx.restore();
}, { post: { grade: 'rgba(40,50,110,0.16)', vig: 1.05 }, name: 'H8 she hears the drill: eyes up, dust sifts on her hair' });
// ---------------------------------------------------------------- H9 · 43.182–43.759 · the masks go on
// Brass on 43.182: upstairs an officer pulls his gas mask up from his chest over his face (his hands on its rim),
// the cap over the straps; behind him two officers, masked already, bring their rifles up on 43.409.
const SH_C9 = { f: 1150, cx: 540, hy: 760, X: -0.2, Y: 1.45, Z0: 4 };
shot2(43.1818, 43.7591, (ctx, lt, t) => {
    const hh = ssHand(t, 3, 201), C = cvCam(SH_C9); C.Z0 = SH_C9.Z0; C.near = 0.3;
    ctx.save(); ctx.translate(hh.x, hh.y);
    sHHallBG(ctx, C, 'hhall9', SH_C9);
    const Lt = { x: -0.65, key: '#fff2de', amb: '#1a1c2c', rim: '#a8c0ff', rimK: 1.3, k: 1.05 }, up = easeOut(clamp((t - 43.409) / 0.14), 2);
    // the two behind, masked, rifles coming up (soft)
    cvBlurLayer(ctx, 'h9bk', 2.5, c => sHNoBlur(c, () => { for (const [X, Z, i, yw] of [[-1.35, 7.2, 4, 0.25], [1.05, 7.6, 9, -0.2]])
        sHStand(c, C, X, Z, sH_COPS[i], Lt, t, { yaw: yw, weight: 0.2, mask: { k: 1, refl: ['#ffffff', 0.7] }, rifle: { aim: up, dir: yw > 0 ? 0.08 : -0.08 }, ex: { yaw: yw * 1.4, lookX: yw, blink: 0 } }); }));
    // the officer in front: the mask comes up on 43.182 (on by 43.40), his hands leave it at 43.55
    const k = easeInOut(clamp((t - 43.19) / 0.2), 2), off = easeInOut(clamp((t - 43.46) / 0.14), 2), s = 0.8, fx = 545, fy = 640, P = sH_COPS[2];
    const lift = (1 - easeOut(k, 2)) * 330 * s, my = fy + lift;
    const ex = { yaw: 0.06, pitch: 0.04 - 0.06 * k, lookX: 0.05, lookY: 0.15 - 0.2 * k, browDown: 0.55, browIn: 0.45, press: 0.5, wide: 0.15, breath: 0.6, blink: k > 0.3 ? 0 : hxBlink(t, 211, 2.6) };
    const late = {}, keep = sd => (c, q) => { late[sd] = { M: c.getTransform(), q }; return null; };
    // once the mask is on his hands slide back to its straps by the ears and tug them tight on the 16ths
    const tug = 0.5 - 0.5 * Math.cos(clamp((t - 43.62) / 0.1) * TAU) * (t > 43.62 ? 1 : 1);
    const handAt = sd => [fx + sd * (186 + 62 * off) * s, my + (70 - 95 * off + 26 * tug * off) * s], elbowAt = sd => [fx + sd * (360 + 30 * off) * s, fy + 640 * s];
    sHLayer(ctx, 'h9o', 0, 0, W, H, c => {
        hvFace(c, fx, fy, s, P, ex, Lt, t, { arms: { L: { w: handAt(-1), elbow: elbowAt(-1), handFn: keep('L') }, R: { w: handAt(1), elbow: elbowAt(1), handFn: keep('R') } } });
        sHMask(c, fx, fy, s, ex, Lt, { k, refl: ['#ffffff', 0.8] }); sHCap(c, fx, fy, s, ex, Lt);
        for (const sd of ['L', 'R']) { const L = late[sd]; if (!L) continue; c.save(); c.setTransform(L.M); cvHand2(c, L.q.wx + L.q.fwdx * 6, L.q.wy + L.q.fwdy * 6, 1, (sd === 'L' ? 0.2 : -0.2), sd === 'L' ? -1 : 1, P.skin, Lt, { poseA: 'hold', poseB: 'fist', k: 0.55 * off, roll: 0.2 + 0.25 * off, size: 0.95 }); c.restore(); } });
    ssLightPass(ctx, '#3a3a52', [{ x: -150, y: 300, r: 1400, c: '#fff4e4', a: 0.95 }, { x: 900, y: 500, r: 700, c: '#a8b8ff', a: 0.3 }]);
    ssMotes(ctx, t, 0, 200, W, 1200, 30, '#fff0dc', 0.22, 201, { rise: 0.05 });
    ctx.restore();
}, { post: { grade: 'rgba(30,40,90,0.16)', vig: 1.0 }, name: 'H9 the masks go on; rifles come up' });
// ---------------------------------------------------------------- H10 · 43.759–43.986 · the door, from outside
// The snare's 16ths: the round steel door of the vault seen from the corridor outside, a thin warm line where it
// stands ajar; rifle barrels come into frame from both sides, aimed at it; a masked officer at the right edge.
function sHDoorOut(ctx, x, y, r, t, Lt) {
    // the corridor's concrete around the door frame, the frame (a heavy steel ring), the door's face
    ctx.fillStyle = lg(ctx, 0, 0, 0, H, [[0, '#3c3a40'], [0.5, '#4a4850'], [1, '#26252a']]); ctx.fillRect(-60, -60, W + 120, H + 120);
    const R2 = rngFrom(1001); ctx.strokeStyle = 'rgba(0,0,0,0.25)'; ctx.lineWidth = 3; for (let k = 0; k < 14; k++) { const yy = k * 150 + 40; ctx.beginPath(); ctx.moveTo(-60, yy); ctx.lineTo(W + 60, yy + (R2() - 0.5) * 8); ctx.stroke(); }
    ctx.fillStyle = rg(ctx, x, y, r * 1.0, r * 1.32, [[0, '#101014'], [1, 'rgba(16,16,20,0)']]); ctx.beginPath(); ctx.arc(x, y, r * 1.32, 0, TAU); ctx.fill();
    ctx.fillStyle = lg(ctx, x - r, y - r, x + r, y + r, [[0, '#9aa0a8'], [0.5, '#6a7078'], [1, '#3a3e44']]); ctx.beginPath(); ctx.arc(x, y, r * 1.16, 0, TAU); ctx.fill();
    ctx.fillStyle = '#0c0c10'; ctx.beginPath(); ctx.arc(x, y, r * 1.02, 0, TAU); ctx.fill();
    // the warm light inside, a thin crescent at the left where the door stands ajar
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.strokeStyle = 'rgba(255,190,110,0.9)'; ctx.lineWidth = r * 0.025; ctx.beginPath(); ctx.arc(x + r * 0.03, y, r * 1.0, Math.PI * 0.62, Math.PI * 1.38); ctx.stroke();
    ctx.fillStyle = rg(ctx, x - r, y, 0, r * 0.5, [[0, 'rgba(255,180,100,0.35)'], [1, 'rgba(255,180,100,0)']]); ctx.fillRect(x - r * 1.6, y - r, r, r * 2); ctx.restore();
    ctx.fillStyle = lg(ctx, x - r, y - r, x + r, y + r, [[0, '#c8ccd2'], [0.45, '#8a9098'], [1, '#4a4e56']]); ctx.beginPath(); ctx.arc(x + r * 0.03, y, r * 0.99, 0, TAU); ctx.fill();
    for (const [rr, a] of [[0.92, 0.35], [0.7, 0.25], [0.42, 0.3]]) { ctx.strokeStyle = `rgba(30,32,36,${a})`; ctx.lineWidth = r * 0.018; ctx.beginPath(); ctx.arc(x + r * 0.03, y, r * rr, 0, TAU); ctx.stroke(); ctx.strokeStyle = 'rgba(255,255,255,0.25)'; ctx.beginPath(); ctx.arc(x + r * 0.03, y - r * 0.01, r * rr, Math.PI, TAU); ctx.stroke(); }
    for (let k = 0; k < 24; k++) { const a = k / 24 * TAU, bx = x + r * 0.03 + Math.cos(a) * r * 0.82, by = y + Math.sin(a) * r * 0.82; ctx.fillStyle = '#5a5e66'; ctx.beginPath(); ctx.arc(bx, by, r * 0.035, 0, TAU); ctx.fill(); ctx.fillStyle = 'rgba(255,255,255,0.45)'; ctx.beginPath(); ctx.arc(bx - r * 0.008, by - r * 0.01, r * 0.014, 0, TAU); ctx.fill(); }
    // the hub and the four-spoke wheel; the hinge block at the right
    ctx.strokeStyle = '#2a2c30'; ctx.lineWidth = r * 0.05; ctx.lineCap = 'round'; for (let k = 0; k < 4; k++) { const a = 0.4 + k * Math.PI / 2; ctx.beginPath(); ctx.moveTo(x + r * 0.03, y); ctx.lineTo(x + r * 0.03 + Math.cos(a) * r * 0.34, y + Math.sin(a) * r * 0.34); ctx.stroke(); }
    ctx.strokeStyle = '#3a3c42'; ctx.lineWidth = r * 0.035; ctx.beginPath(); ctx.arc(x + r * 0.03, y, r * 0.34, 0, TAU); ctx.stroke();
    ctx.fillStyle = lg(ctx, x - r * 0.1, y - r * 0.1, x + r * 0.1, y + r * 0.1, [[0, '#e0e4e8'], [1, '#5a5e66']]); ctx.beginPath(); ctx.arc(x + r * 0.03, y, r * 0.1, 0, TAU); ctx.fill();
    ctx.fillStyle = lg(ctx, x + r * 0.95, 0, x + r * 1.25, 0, [[0, '#7a8088'], [1, '#3a3e44']]); ctx.beginPath(); ctx.roundRect(x + r * 0.96, y - r * 0.55, r * 0.26, r * 1.1, r * 0.04); ctx.fill();
}
shot2(43.7591, 43.9864, (ctx, lt, t) => {
    const hh = ssHand(t, 5, 211), u = lt / 0.227; ctx.save(); ctx.translate(hh.x, hh.y);
    const Lt = { x: -0.6, key: '#fff4e4', amb: '#1a1c2c', rim: '#a8c0ff', rimK: 1.2, k: 1 };
    sHDoorOut(ctx, 500, 700, 380 * (1 + 0.03 * u), t, Lt);
    // the officer at the right edge (masked, cap), his rifle at the shoulder, aimed at the door
    const s = 0.72, fx = 940, fy = 640, ex = { yaw: -0.62, pitch: 0.06, lookX: -0.8, browDown: 0.5, blink: 0 }, P = sH_COPS[5];
    sHLayer(ctx, 'h10o', 0, 120, W, 1400, c => { hvFace(c, fx, fy, s, P, ex, Lt, t, { arms: false }); sHMask(c, fx, fy, s, ex, Lt, { k: 1, refl: ['#ffd8a0', 0.7] }); sHCap(c, fx, fy, s, ex, Lt);
        const g = [fx + 40 * s, fy + 300 * s], rot = Math.PI + 0.18, rs = 0.72 * 18.9;
        const fore = [g[0] + Math.cos(rot) * 28 * rs, g[1] + Math.sin(rot) * 28 * rs];
        // the support arm comes up from below and its hand cradles the fore-end from underneath: drawn before the rifle,
        // so the stock covers the curled fingers on its far side and only the heel of the hand and the thumb show
        c.strokeStyle = '#1c2436'; c.lineCap = 'round'; c.lineWidth = 120 * s; c.beginPath(); c.moveTo(fx + 420 * s, fy + 900 * s); c.quadraticCurveTo(fore[0] + 240 * s, fore[1] + 330 * s, fore[0] + 46 * s, fore[1] + 110 * s); c.stroke();
        cvHand2(c, fore[0] + 40 * s, fore[1] + 96 * s, s, -0.55, 1, P.skin, Lt, { pose: 'hold', roll: 0.35, size: 1.0 });
        sHRifle(c, g[0], g[1], rs, rot, Lt, { flip: true }); });
    // a second barrel from the lower left, soft (another officer, off frame)
    cvBlurLayer(ctx, 'h10r', 6, c => { sHRifle(c, -40, 1250, 16, -0.28, Lt, {}); c.strokeStyle = '#1c2436'; c.lineCap = 'round'; c.lineWidth = 150; c.beginPath(); c.moveTo(-200, 1500); c.lineTo(180, 1110); c.stroke();
        cvHand2(c, 230, 1080, 0.9, 1.35, -1, sH_COPS[6].skin, Lt, { pose: 'hold', roll: 1.5, size: 1.0 }); });
    ssLightPass(ctx, '#3a3848', [{ x: 200, y: 150, r: 1400, c: '#fff2de', a: 0.95 }, { x: 500, y: 700, r: 500, c: '#ffe8d0', a: 0.4 }]);
    ctx.restore();
}, { post: { grade: 'rgba(40,40,80,0.16)', vig: 1.1 }, name: 'H10 the vault door from outside: rifles aimed at it' });
// ---------------------------------------------------------------- H11 · 43.986–44.214 · the ceiling gives
// Inside, looking up at the vault's concrete ceiling by the lamp: a crack runs, a piece falls away and the steel core
// bit pushes through, spinning, chips and dust raining down at the lens.
shot2(43.9864, 44.2136, (ctx, lt, t) => {
    const hh = ssHand(t, 5, 221); ctx.save(); ctx.translate(hh.x, hh.y);
    const x = 560, y = 760, cr = smooth(span(t, 43.99, 44.08)), br = smooth(span(t, 44.07, 44.12)), tip = easeOut(clamp((t - 44.08) / 0.12), 2);
    // the concrete: board-formed (plank joints), stained; the lamp's warm pool at the left
    ctx.fillStyle = lg(ctx, 0, 0, W, H, [[0, '#8a8278'], [0.5, '#6a645c'], [1, '#3a3632']]); ctx.fillRect(-60, -60, W + 120, H + 120);
    if (typeof ssTexX === 'function') { /* flat plane: no world texture */ }
    const R = rngFrom(2211); ctx.strokeStyle = 'rgba(30,26,22,0.35)'; ctx.lineWidth = 3;
    for (let k = -6; k < 20; k++) { const yy = k * 120 + 30; ctx.beginPath(); ctx.moveTo(-60, yy); ctx.lineTo(W + 60, yy - 60); ctx.stroke(); }
    for (let k = 0; k < 60; k++) { ctx.fillStyle = `rgba(${R() > 0.5 ? '40,34,28' : '200,190,176'},${0.06 + 0.08 * R()})`; ctx.beginPath(); ctx.ellipse(R() * W, R() * H, 20 + R() * 90, 10 + R() * 40, R() * 3, 0, TAU); ctx.fill(); }
    // the crack network (grows), then the hole (dark), the bit's rim of teeth spinning
    const Rc = rngFrom(2213); ctx.strokeStyle = 'rgba(20,16,12,0.85)'; ctx.lineCap = 'round';
    for (let k = 0; k < 9; k++) { let a = k / 9 * TAU + Rc() * 0.5, px = x, py = y, L = (140 + Rc() * 260) * cr; ctx.lineWidth = 5 - k * 0.3; ctx.beginPath(); ctx.moveTo(px, py);
        for (let j = 0; j < 6; j++) { a += (Rc() - 0.5) * 0.7; px += Math.cos(a) * L / 6; py += Math.sin(a) * L / 6; ctx.lineTo(px, py); } ctx.stroke(); }
    if (br > 0) { const hr = 120 * br; ctx.fillStyle = '#0a0806'; ctx.beginPath(); for (let k = 0; k < 16; k++) { const a = k / 16 * TAU, rr = hr * (0.8 + 0.35 * hash(k * 3.3)); k ? ctx.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr) : ctx.moveTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr); } ctx.closePath(); ctx.fill();
        // the core bit: a steel tube end seen from below, its diamond segments turning
        if (tip > 0) { const rb = 96 * (0.8 + 0.25 * tip), sp = t * 40; ctx.fillStyle = lg(ctx, x - rb, y - rb, x + rb, y + rb, [[0, '#e8ecf0'], [0.5, '#8a9098'], [1, '#3a3e44']]); ctx.beginPath(); ctx.arc(x, y, rb, 0, TAU); ctx.fill();
            ctx.fillStyle = '#16181c'; ctx.beginPath(); ctx.arc(x, y, rb * 0.78, 0, TAU); ctx.fill();
            for (let k = 0; k < 10; k++) { const a = sp + k / 10 * TAU; ctx.fillStyle = '#3a3c40'; ctx.save(); ctx.translate(x + Math.cos(a) * rb * 0.9, y + Math.sin(a) * rb * 0.9); ctx.rotate(a); ctx.fillRect(-rb * 0.1, -rb * 0.09, rb * 0.2, rb * 0.18); ctx.restore(); } } }
    // chips and dust falling toward the lens (growing as they come)
    { const rr = rngFrom(2219); for (let k = 0; k < 70; k++) { const t0 = 44.0 + rr() * 0.2, age = t - t0, a = rr() * TAU, sp = 0.3 + rr() * 1.2, big = rr();
        if (age < 0) continue; const z = 1 + age * 6 * sp, px = x + Math.cos(a) * (30 + age * 900 * sp) , py = y + Math.sin(a) * (30 + age * 900 * sp) + age * age * 400, r = (big > 0.85 ? 10 : 3) * z;
        ctx.fillStyle = big > 0.85 ? `rgba(110,100,88,${Math.min(1, 0.9)})` : `rgba(220,212,200,${0.5})`; ctx.beginPath(); ctx.ellipse(px, py, r, r * (big > 0.85 ? 0.7 : 1), a, 0, TAU); ctx.fill(); } }
    if (br > 0) sHPuff(ctx, x, y, 140 + 260 * br, br, 0.5 * br, 11);
    ssLightPass(ctx, '#4a4048', [{ x: 150, y: 1100, r: 1200, c: '#ffd8a8', a: 0.9 }, { x, y, r: 500, c: '#fff0e0', a: 0.4 }]);
    // the lamp's cage at the left edge, swinging
    { const sw = 0.12 * Math.sin(t * 6), lx = 150 + 200 * Math.sin(sw), ly = 1250; ctx.strokeStyle = '#141414'; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(150, -60); ctx.lineTo(lx, ly - 60); ctx.stroke();
      ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = rg(ctx, lx, ly, 0, 260, [[0, 'rgba(255,230,180,0.9)'], [0.3, 'rgba(255,190,110,0.35)'], [1, 'rgba(255,190,110,0)']]); ctx.fillRect(lx - 300, ly - 300, 600, 600); ctx.restore();
      ctx.strokeStyle = '#18161a'; ctx.lineWidth = 7; ctx.beginPath(); ctx.ellipse(lx, ly, 62, 80, 0, 0, TAU); ctx.stroke(); for (const dx of [-30, 0, 30]) { ctx.beginPath(); ctx.ellipse(lx, ly, Math.abs(dx) + 4, 80, 0, -Math.PI / 2, Math.PI / 2, dx < 0); ctx.stroke(); } }
    ctx.restore();
}, { post: { grade: 'rgba(60,50,40,0.12)', vig: 1.1 }, name: 'H11 the ceiling gives: the core bit comes through' });
// ---------------------------------------------------------------- H12 · 44.214–44.441 · his hand
// Insert: the gunman's hand on the submachine gun's grip (the mustard striped cuff) closes tight.
shot2(44.2136, 44.4409, (ctx, lt, t) => {
    const hh = ssHand(t, 4, 231); ctx.save(); ctx.translate(hh.x, hh.y);
    const Lt = { x: -0.55, key: '#ffd8a8', amb: '#141420', rim: '#a8c0ff', rimK: 1.0, k: 1 }, k = easeInOut(clamp((t - 44.24) / 0.12), 2), tr = 2 * Math.sin(t * 61) * k;
    // the background: his trousers and the floor, soft and dark
    ctx.fillStyle = lg(ctx, 0, 0, W, H, [[0, '#2a2420'], [0.6, '#1a1614'], [1, '#0c0a0a']]); ctx.fillRect(-60, -60, W + 120, H + 120);
    cvBlurLayer(ctx, 'h12bg', 16, c => { c.fillStyle = '#3a2a22'; smoothPath(c, [[650, -100], [1150, -100], [1150, 2000], [760, 2000], [700, 900]], true, 0.4); c.fill(); c.fillStyle = 'rgba(255,210,160,0.12)'; c.fillRect(700, 0, 120, 2000); });
    const gs = 22, gx = 430 + tr, gy = 1000 + tr * 0.5, grot = -0.5;
    ssGun(ctx, gx, gy, gs, grot, Lt, {});
    // the forearm in the striped sleeve from the lower left, the hand round the grip (as ssGunmanFig holds it)
    const hs = gs / 13, Wr = [gx - gs, gy + 2 * gs], E = [Wr[0] - 650, Wr[1] + 760], L0 = Math.hypot(Wr[0] - E[0], Wr[1] - E[1]), fw = [(Wr[0] - E[0]) / L0, (Wr[1] - E[1]) / L0], ang = Math.atan2(fw[1], fw[0]);
    ctx.save(); ctx.translate(Wr[0], Wr[1]); ctx.rotate(ang); const cw = 92 * hs;
    ctx.fillStyle = lg(ctx, 0, -cw, 0, cw, [[0, '#4a300a'], [0.25, '#8a6424'], [0.6, '#c89a46'], [1, '#e2b45c']]); ctx.beginPath(); ctx.moveTo(-60 * hs, -cw * 0.8); ctx.lineTo(-1400, -cw * 1.15); ctx.lineTo(-1400, cw * 1.15); ctx.lineTo(-60 * hs, cw * 0.8); ctx.quadraticCurveTo(-40 * hs, 0, -60 * hs, -cw * 0.8); ctx.fill();
    ctx.save(); ctx.clip(); for (let i = -7; i <= 7; i++) { const yy = cw * Math.sin(i / 7.5 * Math.PI / 2); ctx.strokeStyle = i % 3 === 0 ? 'rgba(96,54,14,0.55)' : 'rgba(255,236,180,0.2)'; ctx.lineWidth = i % 3 === 0 ? 9 : 4; ctx.beginPath(); ctx.moveTo(-60 * hs, yy * 0.8); ctx.lineTo(-1400, yy * 1.15); ctx.stroke(); } ctx.restore();
    ctx.strokeStyle = 'rgba(50,28,6,0.6)'; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(-60 * hs, -cw * 0.8); ctx.quadraticCurveTo(-40 * hs, 0, -60 * hs, cw * 0.8); ctx.stroke(); ctx.restore();
    cvHand2(ctx, Wr[0] + fw[0] * 6 * hs, Wr[1] + fw[1] * 6 * hs, hs, ang + Math.PI / 2 + 0.25, -1, SS.gunmanShirt.skin, Lt, { poseA: 'hold', poseB: 'fist', k, roll: 1.25, size: 1.08 });
    ssLightPass(ctx, '#4a4050', [{ x: 300, y: 500, r: 1100, c: '#ffe2c0', a: 0.9 }, { x: 900, y: 1400, r: 700, c: '#a8b8ff', a: 0.25 }]);
    ctx.restore();
}, { post: { grade: 'rgba(60,40,30,0.12)', vig: 1.15 }, name: 'H12 his hand tightens on the grip' });
// ---------------------------------------------------------------- the last seconds before the gas (H13, H15)
// Where everyone is when the gas comes (I1 picks this up): the round door ajar at the back; Sven, Maj and Elin sit on
// the floor in front of it; the two robbers stand right of the door, beside it (the gunman at (1.3, 3.95), the
// partner at (2.0, 3.3)); Karin sits near us (H15, I1). Police coming through that door meet the hostages first: they
// sit in the line of fire. look: 'door' (the robbers aim at the gap, the hostages stare at it) or 'up' (the holes).
function sHMirror(ctx, x, fn) { ctx.save(); ctx.translate(2 * x, 0); ctx.scale(-1, 1); const r = fn(); ctx.restore(); return r; }
function sHLine(cc, CC, tc, look) {
    const up = look === 'up';
    sHSven(cc, CC, -0.4, 4.4, tc, up ? { lookX: 0.2, lookY: -1.5, pitch: -0.14, yaw: 0.08, browUp: 0.5, wide: 0.35, blink: 0 } : { lookX: 0.6, lookY: 0.15, yaw: 0.2, blink: 0 });
    sHMaj(cc, CC, 0.1, 4.35, tc, up ? { lookX: 0.15, lookY: -1.5, pitch: -0.16, yaw: 0.05, browUp: 0.55, wide: 0.4, blink: 0 } : { lookX: 0.7, lookY: 0.1, yaw: 0.3, fearBrow: 0.8, wide: 0.45, blink: 0 });
    sHElin(cc, CC, 0.68, 4.1, tc, up ? { lookX: 0.1, lookY: -1.5, pitch: -0.15, yaw: 0.0, browUp: 0.5, wide: 0.35, blink: 0 } : { lookX: 0.85, lookY: 0.1, yaw: 0.35, wide: 0.4, blink: 0 });
    // the robbers, mirrored for 'door' so their guns point left, at the gap (their key light from the door)
    const G = cvP(CC, 1.3, 0, 3.95), Pt = cvP(CC, 2.0, 0, 3.3);
    if (up) {
        sHRobber(cc, CC, 2.0, 3.3, tc, { P: sHPartP(tc), yaw: -0.3, aim: 0.1, weight: 0.4, ex: { yaw: -0.15, pitch: -0.18, lookX: -0.3, lookY: -1.5, browUp: 0.45, wide: 0.35, jaw: 0.08, blink: 0 } });
        sHRobber(cc, CC, 1.3, 3.95, tc, { yaw: -0.12, aim: 0.05, weight: -0.5, ex: { yaw: -0.12, pitch: -0.2, lookX: -0.35, lookY: -1.5, browUp: 0.35, wide: 0.3, browDown: 0.1, blink: 0 } });
    } else {
        sHMirror(cc, Pt[0], () => sHRobber(cc, CC, 2.0, 3.3, tc, { P: sHPartP(tc), yaw: 0.35, aim: 1, gunRot: 0.08, weight: 0.3, ex: { yaw: 0.35, lookX: 0.7, lookY: 0.1, browDown: 0.5, browIn: 0.5, press: 0.5, blink: 0 } }));
        sHMirror(cc, G[0], () => sHRobber(cc, CC, 1.3, 3.95, tc, { yaw: 0.3, aim: 1, gunRot: 0.1, weight: -0.4, ex: { yaw: 0.3, lookX: 0.75, lookY: 0.1, browDown: 0.6, browIn: 0.5, press: 0.6, blink: 0 } }));
    }
}
// ---------------------------------------------------------------- H13 · 44.441–44.668 · the line of fire
// The door from inside, tight: the hostages on the floor in front of it, staring at the gap; the robbers beside it,
// their guns levelled at it over the hostages' heads. One image held under a push (cached); the gap's light lives.
const SH_C13 = { f: 1250, cx: 540, hy: 760, X: 0.85, Y: 1.2 };
shot2(44.4409, 44.6682, (ctx, lt, t) => {
    const hh = ssHand(t, 3, 241), u = easeOut(clamp(lt / 0.227), 2), z = 1 + 0.035 * u, b = sHBeam(t).b;
    ctx.save(); ctx.translate(hh.x, hh.y); ctx.translate(560, 820); ctx.scale(z, z); ctx.translate(-560, -820);
    sHStill(ctx, 'h13', c => { const tc = 44.55, C = cvCam(SH_C13); C.near = 0.5;
        sHVaultBG(c, tc, C, {});
        // their shadows thrown toward us by the light in the gap behind them
        for (const [X, Z, w] of [[-0.4, 4.4, 0.5], [0.1, 4.35, 0.5], [0.68, 4.1, 0.5]]) { const a = cvP(C, X - 0.25, 0, Z), b2 = cvP(C, X - 0.45, 0, Z - 1.6), wa = w * C.f / Z, wb = w * 1.4 * C.f / (Z - 1.6);
            c.save(); c.filter = 'blur(10px)'; c.fillStyle = lg(c, 0, a[1], 0, b2[1], [[0, 'rgba(4,6,14,0.6)'], [1, 'rgba(4,6,14,0)']]); c.beginPath(); c.moveTo(a[0] - wa / 2, a[1]); c.lineTo(a[0] + wa / 2, a[1]); c.lineTo(b2[0] + wb / 2, b2[1]); c.lineTo(b2[0] - wb / 2, b2[1]); c.closePath(); c.fill(); c.restore(); }
        // the figures backlit by the gap: their fronts in shadow, the light only on the faces turned to it
        const lf = (X, Y, Z, r, cl, a) => { const q = cvP(C, X, Y, Z); return { x: q[0], y: q[1], r: r * C.f / Z, c: cl, a }; };
        sALit(c, 'h13f', c2 => sHLine(c2, C, tc, 'door'), { shade: ['#2a3050', [lf(-0.4, 0.88, 4.4, 0.32, '#ffffff', 0.8), lf(0.1, 0.88, 4.35, 0.32, '#ffffff', 0.85), lf(0.68, 0.88, 4.1, 0.32, '#ffffff', 0.85), lf(1.4, 1.65, 3.95, 0.45, '#ffffff', 0.85), lf(2.0, 1.65, 3.3, 0.45, '#ffffff', 0.8), lf(1.6, 1.3, 3.6, 0.6, '#dfe6ff', 0.5)]],
            rims: [{ dx: -3, dy: -2, c: SA_BLUE2, a: 0.55, blur: 2 }, { dx: 3, dy: -2, c: SA_BLUE2, a: 0.35, blur: 2 }] });
        // in the foreground, soft: the drawer she phoned from, the telephone on it, its cord
        const Lf = { x: -0.5, key: '#d8e0ff', amb: '#1a1e30', rim: '#a8c0ff', rimK: 0.8, k: 0.8 };
        cvBlurLayer(c, 'h13fg', 9, c2 => { sHDrawerTop(c2, -80, 520, 1600, 1660, 40, Lf); sHCord(c2, [[300, 1590], [420, 1560], [560, 1640], [700, 1760], [760, 2000]], 12, Lf, { ph: 0 }); sHPhone(c2, 210, 1640, 20, 0, Lf, 0.3, {}); sHHandset(c2, 210 - 9.5 * 20, 1640 - 14.2 * 20, 210 + 9.5 * 20, 1640 - 14.2 * 20, Lf);
            c2.fillStyle = 'rgba(6,8,16,0.35)'; c2.fillRect(-80, 1660, 600, 400); }); });
    // the gap's light breathing with the corridor beacon
    { const C = cvCam(SH_C13), d = cvP(C, 0.45 + 0.55, 1.1, 4.78); ctx.save(); ctx.globalCompositeOperation = 'screen';
      ctx.fillStyle = rg(ctx, d[0], d[1], 10, 360, [[0, col('#dce8ff', 0.08 + 0.2 * b)], [0.5, col(SH_BLUE, 0.05 + 0.1 * b)], [1, col(SH_BLUE, 0)]]); ctx.fillRect(-60, -60, W + 120, H + 120); ctx.restore(); }
    ssMotes(ctx, t, 0, 200, W, 1400, 30, '#dfe8ff', 0.2, 241, { rise: 0.04 });
    ctx.restore();
}, { post: { grade: 'rgba(40,60,140,0.16)', vig: 1.1 }, name: 'H13 the line of fire: the hostages between the door and the guns' });
// ---------------------------------------------------------------- H14 · 44.668–44.895 · her eyes
// ECU: Karin's eyes, wet, wide, on the door; on 44.759 (a 16th) they jump up to the ceiling where the bit came
// through. Her face is rendered twice (once per gaze, cached) and crossed in two frames: the saccade.
function sHEyesECU(c, key, look, t) {
    const fx = 540, fy = 860, s = 2.75, up = look === 'up';
    c.fillStyle = lg(c, 0, 0, 0, H, [[0, '#141a2c'], [0.5, '#1c2238'], [1, '#0c0e16']]); c.fillRect(0, 0, W, H);
    c.save(); c.filter = 'blur(40px)'; c.fillStyle = 'rgba(120,150,255,0.55)'; c.beginPath(); c.arc(1020, 820, 260, 0, TAU); c.fill(); c.fillStyle = 'rgba(255,200,140,0.45)'; c.beginPath(); c.arc(80, 300, 220, 0, TAU); c.fill(); c.restore();
    const F = sAKarinFear(44.75, { seed: 261, rate: 2.2, sh: 0.4 });
    const ex = sAMerge(F.e, { yaw: 0.06, pitch: up ? -0.14 : 0.0, roll: -0.02, lookX: up ? 0.15 : 0.8, lookY: up ? -1.75 : 0.05, wide: up ? 0.5 : 0.5, browUp: up ? 0.85 : 0.45, fearBrow: 0.85, browIn: 0.65, jaw: 0.08, tear: 1, blink: 0, still: true });
    const Lt = { x: 0.35, key: '#eef2ff', amb: '#141a30', rim: '#ffc890', rimK: 0.7, k: 0.86 };
    sALit(c, key + 'L', c2 => { hvFace(c2, fx, fy, s, sHKarinP(t), ex, Lt, t, { arms: { L: false, R: false } }); sHTear(c2, fx, fy, s, ex, -1, 0.75, Lt); },
        { shade: ['#323a58', [{ x: fx + 160 * s, y: fy - 330 * s, r: 520 * s, c: '#f2f6ff', a: 0.6 }, { x: fx - 330 * s, y: fy + 60 * s, r: 320 * s, c: '#ffc890', a: 0.45 }, { x: fx + 330 * s, y: fy + 40 * s, r: 260 * s, c: '#a8b8ff', a: 0.35 }]],
          rims: [{ dx: Math.round(4 * s), dy: -Math.round(2 * s), c: '#f4f8ff', a: 0.35, blur: 2.5 * s }] });
    const eyes = cvEyes(fx, fy, s, SS.karin, ex);
    ssCatch(c, eyes, s, '#f4f8ff', 0.85, { dx: 4, dy: up ? -7 : -3, open: 1 }); ssCatch(c, eyes, s, '#a8c0ff', 0.4, { dx: -5, dy: 3, open: 1 });
}
shot2(44.6682, 44.8955, (ctx, lt, t) => {
    const hh = ssHand(t, 3, 261), u = easeOut(clamp(lt / 0.227), 2), z = 1 + 0.045 * u, k = smooth(span(t, 44.745, 44.778));
    ctx.save(); ctx.translate(hh.x, hh.y); ctx.translate(540, 760); ctx.scale(z, z); ctx.translate(-540, -760);
    if (k < 1) sHStill(ctx, 'h14a', c => sHEyesECU(c, 'h14a', 'door', 44.70));
    if (k > 0) { ctx.save(); ctx.globalAlpha = k; sHStill(ctx, 'h14b', c => sHEyesECU(c, 'h14b', 'up', 44.80)); ctx.restore(); }
    // dust drifting down through the light in front of her
    sHDust(ctx, t, 44.6682, 0, W, 22, 263, { a: 0.6, g: 160, v0: 60, size: 3.2, spread: 0.3, c: '#e2dacb', y0: -40 });
    ctx.restore();
}, { post: { grade: 'rgba(40,50,110,0.14)', vig: 1.15 }, name: "H14 Karin's eyes: from the door up to the ceiling" });
// ---------------------------------------------------------------- H15 · 44.895–45.4545 · the stop
// I1's camera, a little wider: the vault from low down, looking up at the ceiling. The drilled hole above them (white
// light from the floor above in it, a shaft of it down through the dust), dust running from two more places where
// the bits are coming through. Everyone looks up: Karin close (left), Sven, Maj and Elin before the door, the robbers
// beside it. On 45.000 the music stops and the picture freezes: held, draining of colour, pushing in; on the string
// rip (45.123) a cold punch. On 45.4545 the gas bursts through (I1, the same set-up a little tighter).
const SH_C15 = { f: 780, cx: 540, hy: 1080, X: 0.3, Y: 0.92 };
const sH_HOLE = [0.62, 3.45], sH_DRILLS = [[-0.35, 2.85], [1.12, 2.35]];
function sHCeilHoles(ctx, t, C) {
    const V = SS_VAULT;
    // the open hole (the middle one): a crater, the dark ring, the white floor-light core
    { const [hx, hz] = sH_HOLE, p = cvP(C, hx, V.H, hz), rx = 0.075 * C.f / hz, ry = rx * clamp(Math.abs(V.H - C.Y) / hz * 1.1, 0.15, 1);
      ctx.save(); ctx.translate(p[0], p[1]); ctx.scale(1, ry / rx); const r = rngFrom(Math.round(hx * 100 + hz * 37)); ctx.strokeStyle = 'rgba(20,18,16,0.55)'; ctx.lineWidth = Math.max(1, rx * 0.06);
      for (let i = 0; i < 7; i++) { const a = r() * TAU, L = rx * (1.6 + r() * 1.8); ctx.beginPath(); ctx.moveTo(Math.cos(a) * rx * 0.9, Math.sin(a) * rx * 0.9); ctx.lineTo(Math.cos(a + 0.2) * L * 0.6, Math.sin(a + 0.2) * L * 0.6); ctx.lineTo(Math.cos(a - 0.1) * L, Math.sin(a - 0.1) * L); ctx.stroke(); }
      ctx.fillStyle = rg(ctx, 0, 0, rx * 0.5, rx * 1.7, [[0, 'rgba(30,28,26,0.9)'], [0.6, 'rgba(60,58,56,0.5)'], [1, 'rgba(90,88,86,0)']]); ctx.beginPath(); ctx.arc(0, 0, rx * 1.7, 0, TAU); ctx.fill();
      ctx.fillStyle = '#0e0c0a'; ctx.beginPath(); for (let i = 0; i <= 14; i++) { const a = i / 14 * TAU, rr = rx * (0.92 + 0.14 * hash(i * 3.1 + hx * 7)); ctx.lineTo(Math.cos(a) * rr, Math.sin(a) * rr); } ctx.closePath(); ctx.fill();
      ctx.fillStyle = rg(ctx, 0, 0, 0, rx * 0.8, [[0, 'rgba(255,255,255,0.95)'], [0.5, 'rgba(232,240,255,0.7)'], [1, 'rgba(200,216,255,0)']]); ctx.beginPath(); ctx.arc(0, 0, rx * 0.8, 0, TAU); ctx.fill(); ctx.restore();
      glow(ctx, p[0], p[1], rx * 4, '#e0ecff', 0.35); }
    // the other two: the concrete cracking round a dark bruise of broken plaster
    for (const [hx, hz] of sH_DRILLS) { const p = cvP(C, hx, V.H, hz), rx = 0.07 * C.f / hz, ry = rx * clamp(Math.abs(V.H - C.Y) / hz * 1.1, 0.15, 1), r = rngFrom(Math.round(hx * 131 + hz * 17));
      ctx.save(); ctx.translate(p[0], p[1]); ctx.scale(1, ry / rx); ctx.strokeStyle = 'rgba(18,16,14,0.7)'; ctx.lineCap = 'round';
      for (let i = 0; i < 8; i++) { let a = r() * TAU, x = 0, y = 0; ctx.lineWidth = Math.max(1, rx * (0.07 - i * 0.005)); ctx.beginPath(); ctx.moveTo(0, 0); for (let j = 0; j < 4; j++) { a += (r() - 0.5) * 0.8; const L = rx * (0.5 + r() * 0.6); x += Math.cos(a) * L; y += Math.sin(a) * L; ctx.lineTo(x, y); } ctx.stroke(); }
      ctx.fillStyle = rg(ctx, 0, 0, 0, rx * 1.2, [[0, 'rgba(28,26,24,0.85)'], [0.5, 'rgba(60,56,52,0.45)'], [1, 'rgba(90,86,80,0)']]); ctx.beginPath(); ctx.arc(0, 0, rx * 1.2, 0, TAU); ctx.fill(); ctx.restore(); }
}
// the light shaft from the open hole down through the dust (screen), and the dust running from all three
function sHCeilDust(ctx, t, C, tl) {
    const V = SS_VAULT, [hx, hz] = sH_HOLE, a = cvP(C, hx, V.H, hz), b = cvP(C, hx + 0.05, 0, hz - 0.2), r0 = 0.06 * C.f / hz;
    ctx.save(); ctx.globalCompositeOperation = 'screen'; ctx.fillStyle = lg(ctx, a[0], a[1], b[0], b[1], [[0, 'rgba(236,242,255,0.7)'], [0.55, 'rgba(205,218,255,0.24)'], [1, 'rgba(200,214,255,0)']]);
    ctx.beginPath(); ctx.moveTo(a[0] - r0, a[1]); ctx.lineTo(a[0] + r0, a[1]); ctx.lineTo(b[0] + r0 * 5, b[1]); ctx.lineTo(b[0] - r0 * 5, b[1]); ctx.closePath(); ctx.fill(); ctx.restore();
    for (const [i, [x, z]] of [sH_HOLE, ...sH_DRILLS].entries()) { const p = cvP(C, x, V.H, z), s = C.f / z;
        for (let k = 0; k < 22; k++) { const r1 = hash(i * 31 + k * 1.7), r2 = hash(i * 17 + k * 2.3), per = 0.5 + 0.4 * r2, age = ((tl + r1 * per) % per) / per, d = age * age;
            const px = p[0] + (r2 - 0.5) * 0.12 * s + (r1 - 0.5) * 0.25 * s * age, py = p[1] + d * 1.9 * s, sz = (1.2 + 2.2 * hash(k * 5.1 + i)) * (0.6 + 0.6 * age);
            ctx.fillStyle = `rgba(226,218,204,${(0.75 * (1 - age)).toFixed(3)})`; ctx.beginPath(); ctx.arc(px, py, sz, 0, TAU); ctx.fill(); }
        sHPuff(ctx, p[0], p[1] + 0.05 * s, 0.14 * s, 0.6, 0.25, 70 + i); }
}
shot2(44.8955, SH_END, (ctx, lt, t) => {
    // the stop: from 45.000 time stands still; the frame keeps only the push, the colour draining, the rip's punch
    const tf = Math.min(t, SH_STOP), drain = smooth(span(t, SH_STOP, SH_STOP + 0.3)), rip = t >= 45.123 ? easeOut(clamp((t - 45.123) / 0.05), 2) : 0;
    // (the push ends on 820/780 about the optical centre: the last frame is I1's first framing, frozen)
    const zoom = 1 + 0.012 * easeOut(clamp((tf - 44.8955) / 0.105)) + 0.024 * smooth(span(t, SH_STOP, SH_END)) + 0.0153 * rip, hh = ssHand(tf, 3, 251);
    ctx.save(); ctx.translate(hh.x * (1 - smooth(span(t, 45.3, SH_END))), hh.y * (1 - smooth(span(t, 45.3, SH_END)))); ctx.translate(540, 1080); ctx.scale(zoom, zoom); ctx.translate(-540, -1080);
    // the room, the ceiling, the figures (cached at the freeze instant: the shot has 0.105 s of motion, then holds)
    sHStill(ctx, 'h15', c => { const tc = SH_STOP, C = cvCam(SH_C15); C.near = 0.45;
        sAVault(c, tc, C, { ajar: 0.42, bph: SH_BPH }); sHCeilHoles(c, tc, C); sAProps(c, tc, C, 'far');
        { const lf = (X, Y, Z, r, cl, a) => { const q = cvP(C, X, Y, Z); return { x: q[0], y: q[1], r: r * C.f / Z, c: cl, a }; };
          sALit(c, 'h15f', c2 => sHLine(c2, C, tc, 'up'), { shade: ['#363c5a', [lf(0.6, 1.2, 3.9, 1.1, '#ffffff', 0.9), lf(1.3, 1.7, 3.95, 0.5, '#ffffff', 0.8), lf(2.0, 1.7, 3.3, 0.5, '#ffffff', 0.7)]],
              rims: [{ dx: 0, dy: 3, c: '#eef4ff', a: 0.5, blur: 1.6 }] }); }
        sAProps(c, tc, C, 'mid');
        const fp = (X, Y, Z, r, cl, a) => { const p = cvP(C, X, Y, Z); return { x: p[0], y: p[1], r: r * C.f / Z, c: cl, a }; };
        sAVaultFinish(c, tc, C, { bph: SH_BPH, lights: [fp(0.62, 1.2, 3.45, 1.3, '#e8f0ff', 0.5), fp(0.62, 2.5, 3.45, 0.9, '#dfe8ff', 0.4)] });
        // Karin close, sitting (where I1 has her), her face turned up to the hole
        const F = sAKarinFear(tc, { seed: 251, rate: 2.2, sh: 0.4 }), P = ssAt(C, 0.1, 1.0, 0.7), s = P.s, fx = P.x, fy = P.y;
        const ex = sAMerge(F.e, { yaw: 0.2, pitch: -0.2, roll: -0.03, lookX: 0.45, lookY: -1.6, wide: 0.5, browUp: 0.65, fearBrow: 0.8, browIn: 0.6, jaw: 0.1, tear: 0.8, shoulders: F.e.shoulders + 0.2, blink: 0, still: true });
        const Lt = { x: 0.4, key: '#eef2ff', amb: '#141a30', rim: '#ffd0a0', rimK: 0.8, k: 0.9 };
        const arms = { R: { w: [fx + 160 * s, fy + 760 * s], elbow: [fx + 250 * s, fy + 560 * s], hand: { pose: 'relaxed', roll: 0.4, size: 0.95 } }, L: { w: [fx - 170 * s, fy + 860 * s], elbow: [fx - 270 * s, fy + 560 * s], hand: { pose: 'relaxed', roll: 0.2, size: 0.95 } } };
        sALit(c, 'h15k', c2 => hvFace(c2, fx, fy, s, sHKarinP(tc), ex, Lt, tc, { arms }),
            { shade: ['#4a5272', [{ x: fx + 260 * s, y: fy - 260 * s, r: 520 * s, c: '#f2f6ff', a: 0.65 }, { x: fx - 260 * s, y: fy + 120 * s, r: 300 * s, c: '#ffc890', a: 0.4 }]],
              rims: [{ dx: -Math.round(6 * s * 2), dy: Math.round(5 * s * 2), c: '#f4f8ff', a: 0.45, blur: 2.5 }, { dx: 5, dy: 2, c: '#ffc890', a: 0.2, blur: 2 }] });
        ssCatch(c, cvEyes(fx, fy, s, SS.karin, ex), s, '#f4f8ff', 0.8, { dx: 4, dy: -6, open: 1 }); });
    sHCeilDust(ctx, t, cvCam(SH_C15), tf - 44.8955);
    ctx.restore();
    // the freeze: the colour drains to a cold near-monochrome; a pale lift on the rip
    if (t >= SH_STOP) { ctx.save(); ctx.globalCompositeOperation = 'saturation'; ctx.fillStyle = `rgba(128,128,128,${(0.8 * drain).toFixed(3)})`; ctx.fillRect(0, 0, W, H); ctx.restore();
        ctx.save(); ctx.globalCompositeOperation = 'soft-light'; ctx.fillStyle = `rgba(120,150,220,${(0.35 * drain).toFixed(3)})`; ctx.fillRect(0, 0, W, H); ctx.restore();
        if (rip > 0) { const e = Math.exp(-(t - 45.123) / 0.08); ctx.save(); ctx.globalCompositeOperation = 'screen'; ctx.fillStyle = `rgba(220,230,255,${(0.2 * e).toFixed(3)})`; ctx.fillRect(0, 0, W, H); ctx.restore(); } }
}, { post: { grade: 'rgba(60,80,150,0.16)', vig: 1.15 }, name: 'H15 everyone looks up at the hole; 45.000 the frame freezes, desaturated' });
