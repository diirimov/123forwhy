// ============================================================================
// STOCKHOLM SYNDROME — 1973 · opening V2, section C: the ordinary morning at KASSA 1 (9.091 – 10.455) and Karin's
// reaction behind the counter, then the alarm (13.636 – 15.0).
//   S06a  9.091 – 9.545  her hands from above: the left holds the bundle by its end (thumb on top, fingers under); on
//                        each 8th the right thumb pushes the top note off and the right hand carries it in one arc to
//                        the pile (9.091, 9.318); the left sets the bundle on the pile (9.40 – 9.475), both hands grip
//                        the short edges, lift and tap the stack on the desk (9.517); beyond the glass the customer's
//                        hand waits on the counter (rust knit sleeve, a gold ring), two fingers tapping on her own rhythm
//   S06b  9.545 – 10.455 over the customer's shoulder, through the glass at KASSA 1: Karin looks up and smiles, pushes the
//                        notes under the glass into the brass tray (9.62 – 9.86; fingers together, the fingertips flat on
//                        the notes, the other hand resting, curled) and says her line (silent); the
//                        customer's hand comes in (9.80), takes the notes (9.95) and draws them back; a small nod on
//                        10.0; at 10.30 her eyes flick past the customer toward the doors. Behind her the back office
//                        works, each on their own rhythm: Maj at the adding machine (the crank, ~0.74 s), Sven stamping
//                        slips at the high desk (~0.62 s), Elin on the telephone writing a note; clock 10:14, calendar
//                        AUGUSTI 23 TORSDAG, Luxo lamps, coffee, an ashtray, a colleague behind the frosted partition
//   S09b  13.636 – 14.545 crouched behind the counter, knees drawn up: frozen disbelief (13.64 – 13.95, no blink, the lips
//                        apart), the eyes widening (13.93 – 14.10), the sharp breath on the beat (14.091: the shoulders
//                        jump and stay up, the jaw drops), fear arriving (brows knit and tilt, the lower lip trembles);
//                        the right hand flies up to her mouth as a loose fist (14.10 – 14.32), the left presses flat to
//                        her chest (14.16 – 14.42); both tremble; a banknote slides off her knee; her knees in the
//                        burgundy skirt (the hem below them, nylon shins down out of frame)
//   S10   14.545 – 14.773 the electric alarm bell (red gong on a black wall box, the conduit from the ceiling, the striker
//                        beating the rim at 17.6 Hz) rings on the drop, the red light floods the wall
//   S10b  14.773 – 15.0  back to her, in the alarm's red pulse: she flinches, the fist pressed to her mouth
// ============================================================================
'use strict';
ssSection(9.0909, 10.4545, 'C');
ssSection(13.6364, 15.0, 'C');
const SC_DESK = { x: -0.5, key: '#fff0dc', amb: '#6a4838', rim: '#ffe2b0', rimK: 0.8, k: 1 };
const SC_KNIT = '#b8842e', SC_COAT = '#9a4a26';   // Elin's mustard knit; the customer's rust knit
// the hem (torso-local units below the neck base) that ends a bust's clothes at screen height yT (a desk's edge)
function sCHem(x, y, s, P, ex, yT) { return (yT - cv2Body(x, y, s, P, ex, {}).at(-1, 0)[1]) / s; }
// a smooth irregular tremor (px), two octaves of noise at ~9 and ~17 Hz
function sCTrem(t, seed, a) { return { x: a * (noise1(t * 9.3 + seed, seed) * 0.65 + noise1(t * 17.1 + seed * 2, seed + 7) * 0.35), y: a * (noise1(t * 8.7 + seed * 3, seed + 3) * 0.65 + noise1(t * 15.9 + seed, seed + 11) * 0.35) }; }
// a knit sleeve and its ribbed cuff, from (bx, by) off frame to the wrist (x, y), half-width w
function sCSleeve(ctx, bx, by, x, y, w, c, Lt) {
    const a = Math.atan2(y - by, x - bx), nx = -Math.sin(a), ny = Math.cos(a), ca = Math.cos(a), sa = Math.sin(a);
    ctx.save();
    ctx.fillStyle = lg(ctx, bx + nx * w, by + ny * w, bx - nx * w, by - ny * w, [[0, col(_dk(c, 0.45))], [0.3, col(c)], [0.62, col(_lt(c, 0.12))], [1, col(_dk(c, 0.35))]]);
    ctx.beginPath(); ctx.moveTo(bx + nx * w * 1.2, by + ny * w * 1.2); ctx.lineTo(x + nx * w * 0.86 - ca * 20, y + ny * w * 0.86 - sa * 20); ctx.lineTo(x - nx * w * 0.86 - ca * 20, y - ny * w * 0.86 - sa * 20); ctx.lineTo(bx - nx * w * 1.2, by - ny * w * 1.2); ctx.closePath(); ctx.fill();
    // the knit: fine ribs along the sleeve, a couple of drag folds
    ctx.clip(); ctx.strokeStyle = col(_dk(c, 0.3), 0.22); ctx.lineWidth = 2; for (let k = -6; k <= 6; k++) { const o = k / 6 * w; ctx.beginPath(); ctx.moveTo(bx + nx * o * 1.15, by + ny * o * 1.15); ctx.lineTo(x + nx * o * 0.85, y + ny * o * 0.85); ctx.stroke(); }
    ctx.strokeStyle = col(_dk(c, 0.5), 0.3); ctx.lineWidth = 5; for (let k = 0; k < 2; k++) { const u = 0.35 + k * 0.25; ctx.beginPath(); ctx.moveTo(lerp(bx, x, u) + nx * w * 0.8, lerp(by, y, u) + ny * w * 0.8); ctx.quadraticCurveTo(lerp(bx, x, u + 0.06), lerp(by, y, u + 0.06), lerp(bx, x, u + 0.1) - nx * w * 0.6, lerp(by, y, u + 0.1) - ny * w * 0.6); ctx.stroke(); }
    ctx.restore();
    // the ribbed cuff
    const cx = x - ca * 34, cy = y - sa * 34; ctx.save(); ctx.translate(cx, cy); ctx.rotate(a);
    ctx.fillStyle = lg(ctx, 0, -w, 0, w, [[0, col(_dk(c, 0.35))], [0.4, col(_lt(c, 0.08))], [1, col(_dk(c, 0.4))]]); ctx.beginPath(); ctx.roundRect(-40, -w * 0.9, 62, w * 1.8, 12); ctx.fill();
    ctx.strokeStyle = col(_dk(c, 0.45), 0.5); ctx.lineWidth = 2; for (let k = -w * 0.8; k < w * 0.8; k += 7) { ctx.beginPath(); ctx.moveTo(-38, k); ctx.lineTo(20, k); ctx.stroke(); }
    ctx.restore();
}
// ---------------------------------------------------------------- S06a · her hands, counting (9.091 – 9.545)
// From above her desk. The far side of the frame is the window: the brass rail of the glass and the money tray,
// and beyond it the customer's hand resting on the counter (the mustard knit cuff, a ring), two fingers tapping.
// Her left hand holds the bundle by its end; the right counts the notes onto the pile, one arc per 8th; then the
// bundle goes onto the pile and both hands tap the stack square (the timeline is in the shot below).
shot2(9.0909, 9.5455, (ctx, lt, t) => {
    const hh = ssHand(t, 2, 57), dx = hh.x - lt * 30, dy = hh.y + lt * 16; ssDeskTop(ctx, t, dx, dy, { cup: true });
    ctx.save(); ctx.translate(dx, dy); const Lt = SC_DESK;
    // the window beyond the desk: the counter on the customer's side, the brass rail, the tray sunk under the glass
    ctx.save(); ctx.rotate(-0.06);
    ctx.fillStyle = lg(ctx, 0, -60, 0, 250, [[0, '#4a2a14'], [0.7, '#7a4a24'], [1, '#5a3418']]); ctx.fillRect(-200, -200, W + 400, 440);
    ssTexY(ctx, { f: 1000, cx: 540, hy: -2000, X: 0, Y: 3 }, 0, -2, 2, 0.5, 3, 'wood', 0.8, 'overlay', 0.25);
    ctx.fillStyle = lg(ctx, 0, 222, 0, 262, [[0, '#f8dc90'], [0.4, '#c8963a'], [1, '#5a3a12']]); ctx.fillRect(-200, 222, W + 400, 40);   // the rail
    ctx.fillStyle = lg(ctx, 360, 0, 760, 0, [[0, '#5a3a12'], [0.5, '#e8c070'], [1, '#5a3a12']]); ctx.beginPath(); ctx.ellipse(500, 236, 210, 46, 0, 0, TAU); ctx.fill();
    ctx.fillStyle = 'rgba(40,24,8,0.6)'; ctx.beginPath(); ctx.ellipse(500, 240, 184, 32, 0, 0, TAU); ctx.fill();
    // the customer's hand beyond the glass: the knit sleeve from the top right, the hand palm down on her side of the
    // counter, the fingers toward the glass; the index and middle tapping (her own impatient rhythm, not the music's)
    { const tp = u => Math.pow(Math.max(0, Math.sin(u)), 3), tap1 = tp(t * 12.4) * 0.32, tap2 = tp(t * 12.4 - 1.1) * 0.26, hx = 1010, hy = 140, rot = -Math.PI / 2 - 0.12;
      sCSleeve(ctx, 1320, 60, hx + 24, hy + 4, 64, SC_COAT, Lt);
      const hd = cvHand2(ctx, hx, hy, 0.82, rot, 1, TT_SKIN.p1, Lt, { pose: { f: [0.16 + tap1, 0.2 + tap2, 0.3, 0.36], sp: 0.08, th: { abd: 0.35, opp: 0.15, flex: 0.2 } }, roll: 0.2, pitch: 0.45 });
      sCRing(ctx, hx, hy, hd, rot); }
    ctx.fillStyle = 'rgba(220,236,240,0.07)'; ctx.fillRect(-200, -200, W + 400, 424);   // the glass over the far side
    ctx.restore();
    // the count (all in the desk's frame): the bundle in her left hand, the counted pile to its upper right. One note
    // per 8th: the right thumb pushes the top note off the bundle's right end (9.091, 9.318), the hand carries it in
    // one arc to the pile and lays it down; then the left hand brings the bundle onto the pile (9.40 – 9.475), both
    // hands take the short edges, lift and tap the stack square on the desk (9.517)
    const T0 = 9.0909, PER = BM.beat / 2, sc = 2.5, NL = 75 * sc, NH = 37 * sc;
    const B0 = [410, 1235], rB0 = -0.2, P0 = [575, 965], rP0 = -0.08;
    const gat = smooth(span(t, 9.4, 9.475)), B = [lerp(B0[0], P0[0], gat), lerp(B0[1], P0[1], gat) - 26 * Math.sin(gat * Math.PI)], rB = lerp(rB0, rP0, gat);
    const lift = smooth(span(t, 9.478, 9.503)) * (1 - easeIn(span(t, 9.503, 9.517), 2)), land = t >= 9.517 ? Math.exp(-(t - 9.517) / 0.02) * Math.sin((t - 9.517) * 90) : 0;
    const up = -16 * lift + 3 * land, grow = 1 + 0.035 * lift, sqz = smooth(span(t, 9.49, 9.52));   // the lift, and the squaring of the pile
    // one note's cycle: push 0 – 0.04 s, carry 0.04 – 0.13, lay 0.13 – 0.155, back 0.155 – 0.227 (the first note only)
    const cyc = i => { const q = t - (T0 + i * PER); return { q, push: smooth(clamp(q / 0.04)), car: smooth(clamp((q - 0.04) / 0.09)), lay: smooth(clamp((q - 0.13) / 0.025)), back: i === 0 ? smooth(clamp((q - 0.155) / 0.07)) : 0 }; };
    const c0 = cyc(0), c1 = cyc(1), cur = t < T0 + PER ? c0 : c1, ci = t < T0 + PER ? 0 : 1;
    const landed = (c0.q >= 0.155 ? 1 : 0) + (c1.q >= 0.155 ? 1 : 0), picked = ci + 1;   // notes on the pile / taken off the bundle
    const Pk = (c, r, u, v) => [c[0] + u * Math.cos(r) - v * Math.sin(r), c[1] + u * Math.sin(r) + v * Math.cos(r)];
    const pick = Pk(B0, rB0, NL - 45, 6), drop = Pk(P0, rP0, NL - 45, 6);
    // the carried note: its right end is in the pinch; pushed along the bundle, then the arc (up and a little bigger)
    const carryOn = cur.q >= 0 && cur.lay < 1, arc = Math.sin(cur.car * Math.PI);
    const rN = lerp(rB0, rP0, cur.car), pinch = [lerp(pick[0], drop[0], cur.car) + Math.cos(rB0) * 22 * cur.push * (1 - cur.car) + 50 * arc, lerp(pick[1], drop[1], cur.car) + Math.sin(rB0) * 22 * cur.push * (1 - cur.car) - 30 * arc];
    const nC = [pinch[0] - Math.cos(rN) * (NL - 45), pinch[1] - Math.sin(rN) * (NL - 45)];
    // the right hand: at the pinch while it carries, back along a low arc to the bundle (the first note), then to the
    // pile's right edge for the tap
    const grabR = smooth(span(t, 9.452, 9.482));
    let rp = carryOn ? pinch : cur.back > 0 ? [lerp(drop[0], pick[0], cur.back) + 40 * Math.sin(cur.back * Math.PI), lerp(drop[1], pick[1], cur.back)] : drop;
    // the grips (thumb tip on top of the stack near each short edge, the fingers under it)
    const SC_GRIP = { f: [0.75, 0.8, 0.85, 0.9], sp: -0.05, th: { abd: 0.55, opp: 0.15, flex: 0.12 } }, HS = 1.32;
    const gL = Pk(B, rB, -NL + 70, 52), gR = Pk(P0, rP0, NL - 70, 52);
    const rotL = 0.9 + 0.12 * gat, rotRg = -1.02;
    const kR = carryOn ? Math.max(0.35, cur.push * (1 - cur.lay)) : 0.35, rotR = lerp(lerp(-0.72, -0.86, cur.car), rotRg, grabR);
    const oL = { pose: SC_GRIP, roll: 0.5 }, pR = cv2PoseMix(cv2PoseMix('relaxed', 'pinch', kR), SC_GRIP, grabR), oR = { pose: pR, pinch: kR * (1 - grabR), roll: lerp(0.42, 0.5, grabR) };
    const wL0 = sCHandAt('thumb', gL[0], gL[1], HS, rotL, -1, SS.karin.skin, Lt, oL);
    const wRp = sCHandAt('pinch', rp[0], rp[1], HS, rotR, 1, SS.karin.skin, Lt, oR), wRg = grabR > 0 ? sCHandAt('thumb', gR[0], gR[1], HS, rotR, 1, SS.karin.skin, Lt, oR) : wRp;
    // the lift moves the stack and both gripping hands together (about the stack's centre)
    const L_ = p => grow === 1 && up === 0 ? p : [P0[0] + (p[0] - P0[0]) * grow, P0[1] + (p[1] - P0[1]) * grow + up];
    const wL = L_(wL0), wRg2 = L_(wRg), wR = [lerp(wRp[0], wRg2[0], grabR), lerp(wRp[1], wRg2[1], grabR)], Hs = HS * grow;
    // the arms first (the cuffs end short of the wrists), then the hands' far parts, the notes, the near parts
    ssCuffArm(ctx, -150, 1990, wL[0], wL[1], 92, Lt); ssCuffArm(ctx, 1240, 1990, wR[0], wR[1], 92, Lt);
    const bh = { only: 'behind', zSplit: -25 };
    cvHand2(ctx, wL[0], wL[1], Hs, rotL, -1, SS.karin.skin, Lt, Object.assign({}, oL, bh));
    if (grabR > 0.5) cvHand2(ctx, wR[0], wR[1], Hs, rotR, 1, SS.karin.skin, Lt, Object.assign({}, oR, bh));
    ctx.save(); if (lift > 0 || land) { ctx.translate(P0[0], P0[1] + up); ctx.scale(grow, grow); ctx.translate(-P0[0], -P0[1]); }
    if (lift > 0.01) { ctx.save(); ctx.filter = 'blur(10px)'; ctx.fillStyle = 'rgba(30,12,4,' + (0.3 * lift).toFixed(3) + ')'; ctx.translate(P0[0] + 10, P0[1] + 24 - up); ctx.rotate(rP0); ctx.fillRect(-NL, -NH, NL * 2, NH * 2); ctx.restore(); }
    const np = 3 + landed;   // the pile (fanned a little until the tap squares it)
    for (let i = 0; i < np; i++) { const j = (1 - sqz) * (1 - gat * 0.4), q = Pk(P0, rP0, (hash(i * 3.1) - 0.5) * 14 * j, -i * 3 + (hash(i * 5.7) - 0.5) * 8 * j); ssNote(ctx, q[0], q[1], sc, rP0 + (hash(i * 7.3) - 0.5) * 0.07 * j, Lt, { col: i % 2 ? '#b8c4a0' : '#aebd9a' }); }
    const nb = 9 - picked;   // the bundle under the note being counted
    for (let i = 0; i < nb; i++) { const j = 1 - sqz, q = Pk(B, rB, -i * 1.5 * j, -(np * 3 * gat) - i * 3.2); ssNote(ctx, q[0], q[1], sc, rB + (i % 3 - 1) * 0.012 * j, Lt, { col: i % 2 ? '#b8c4a0' : '#aebd9a', bend: 0.18 * j }); }
    ctx.restore();
    if (carryOn) ssNote(ctx, nC[0], nC[1], sc * (1 + 0.04 * arc), rN, Lt, { col: '#b8c4a0', bend: 0.3 * cur.push + 0.5 * arc, sy: 1 - 0.08 * arc });
    // the near parts: each gripping thumb over the stack; the counting hand whole, over everything
    sCThumbOver(ctx, wL[0], wL[1], Hs, rotL, -1, SS.karin.skin, Lt, oL, -25);
    if (grabR > 0.5) sCThumbOver(ctx, wR[0], wR[1], Hs, rotR, 1, SS.karin.skin, Lt, oR, -25);
    else cvHand2(ctx, wR[0], wR[1], Hs, rotR, 1, SS.karin.skin, Lt, oR);
    ctx.restore();
    ssLightPass(ctx, '#d0b8a0', [{ x: 300, y: 500, r: 1100, c: '#fff4e0', a: 0.55 }, { x: 900, y: 1500, r: 700, c: '#ffe0b8', a: 0.3 }]);
}, { post: { grade: 'rgba(160,110,60,0.12)', vig: 0.9 }, name: 'S06a V2 her hands: counting, the customer waiting beyond the glass' });
// a cvHand2 placed by a contact point: the hand is dry-run at the origin (on a tiny scratch canvas) to find where the
// point falls, and the wrist is returned so that the point lands on (tx, ty). key: 'thumb', 'pinch', 'tip', 'palm'
function sCHandAt(key, tx, ty, s, rot, side, S, Lt, o) {
    const g = pooled('sCDry', 4, 4).getContext('2d'), h = cvHand2(g, 0, 0, s, rot, side, S, Lt, o);
    const p = key === 'thumb' ? h.thumbTip : key === 'pinch' ? h.pinch : key === 'tip' ? h.tips[1] : h.palm;
    return [tx - p[0], ty - p[1]];
}
// a gripping hand's thumb laid over what the hand holds: the hand's near parts (the thumb, z > zs) are drawn on a
// layer and cut wherever the rest of the hand lies, so the thumb comes out from under the hand's edge (no root fading
// over the back of the hand) and covers the notes; the hand's far parts were drawn before the notes
function sCThumbOver(ctx, wx, wy, s, rot, side, S, Lt, o, zs) {
    const A = pooled('sCThA', ctx.canvas.width, ctx.canvas.height), a = A.getContext('2d'), Bc = pooled('sCThB', ctx.canvas.width, ctx.canvas.height), b = Bc.getContext('2d'), M = ctx.getTransform();
    a.setTransform(M); cvHand2(a, wx, wy, s, rot, side, S, Lt, Object.assign({}, o, { only: 'front', zSplit: zs }));
    b.setTransform(M); cvHand2(b, wx, wy, s, rot, side, S, Lt, Object.assign({}, o, { only: 'behind', zSplit: zs }));
    a.setTransform(1, 0, 0, 1, 0, 0); a.globalCompositeOperation = 'destination-out'; a.drawImage(Bc, 0, 0); a.globalCompositeOperation = 'source-over';
    ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.drawImage(A, 0, 0); ctx.restore();
}
// a gold ring on the ring finger of a hand drawn by cvHand2 (h: its result; rot: the hand's rotation)
function sCRing(ctx, x, y, h, rot) {
    if (!h || !h.tips || !h.knuckles) return;
    const kn = h.knuckles[2], tp = h.tips[2], a = Math.atan2(tp[1] - kn[1], tp[0] - kn[0]), L = Math.hypot(tp[0] - kn[0], tp[1] - kn[1]), rx = lerp(kn[0], tp[0], 0.26), ry = lerp(kn[1], tp[1], 0.26), w = Math.max(4, L * 0.16);
    ctx.save(); ctx.translate(rx, ry); ctx.rotate(a); ctx.fillStyle = lg(ctx, 0, -w, 0, w, [[0, '#7a5214'], [0.45, '#ffe08a'], [1, '#8a5a18']]); ctx.beginPath(); ctx.roundRect(-w * 0.32, -w, w * 0.64, w * 2, w * 0.3); ctx.fill(); ctx.restore();
}

// ---------------------------------------------------------------- the back office, alive (S06b's background)
// The camera stands on the customer's side, a little above Karin, looking down through the glass; Z is away from
// it. The back wall at Z 3.4 (filing cabinets, the teak band, the clock at 10:14, the calendar on 23 AUGUSTI, the
// SPARA poster); Maj at the adding machine (left, Z 2.35), Sven standing at the high desk stamping the day's slips
// (behind her, Z 3.1), Elin on the telephone writing a note (right, Z 2.45); Luxo lamps, a coffee cup, an ashtray;
// a colleague's shape passing behind the frosted partition on the right.
const SC_LT_OFF = { x: -0.4, key: '#fff0dc', amb: '#6a5040', rim: '#ffe2b0', rimK: 0.6, k: 1 };
function sCLuxo(ctx, C, X, Y, Z, dir, on) {
    const P = (x, y, z) => cvP(C, x, y, z), q = C.f / Z, b = P(X, Y, Z), e1 = P(X + dir * 0.06, Y + 0.32, Z), e2 = P(X + dir * 0.28, Y + 0.42, Z), hd = P(X + dir * 0.36, Y + 0.33, Z);
    ctx.save(); ctx.lineCap = 'round';
    ctx.fillStyle = '#2a2a26'; ellipse(ctx, b[0], b[1], q * 0.07, q * 0.018); ctx.fill();
    ctx.strokeStyle = '#d8d0b8'; ctx.lineWidth = Math.max(2, q * 0.012); ctx.beginPath(); ctx.moveTo(b[0], b[1]); ctx.lineTo(e1[0], e1[1]); ctx.lineTo(e2[0], e2[1]); ctx.lineTo(hd[0], hd[1]); ctx.stroke();
    ctx.strokeStyle = 'rgba(80,70,60,0.6)'; ctx.lineWidth = Math.max(1, q * 0.004); ctx.beginPath(); ctx.moveTo(b[0] + 4, b[1]); ctx.lineTo(e1[0] + 4, e1[1]); ctx.stroke();
    ctx.save(); ctx.translate(hd[0], hd[1]); ctx.rotate(dir * 0.5); ctx.fillStyle = '#e8e0c8'; ctx.beginPath(); ctx.moveTo(-q * 0.03, -q * 0.03); ctx.lineTo(q * 0.03, -q * 0.03); ctx.lineTo(q * 0.075, q * 0.06); ctx.lineTo(-q * 0.075, q * 0.06); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#fff6dc'; ellipse(ctx, 0, q * 0.06, q * 0.07, q * 0.014); ctx.fill(); ctx.restore();
    if (on) { ctx.globalCompositeOperation = 'screen'; glow(ctx, hd[0], hd[1] + q * 0.08, q * 0.5, '#ffe8b0', 0.5); const fl = P(X + dir * 0.36, Y, Z); ctx.fillStyle = rg(ctx, fl[0], fl[1], 0, q * 0.35, [[0, 'rgba(255,236,190,0.4)'], [1, 'rgba(255,236,190,0)']]); ellipse(ctx, fl[0], fl[1], q * 0.35, q * 0.08); ctx.fill(); }
    ctx.restore();
}
function sCDeskBlock(ctx, C, X0, X1, Z, top, col0) {   // a desk: top and front, the knee-hole dark, the drawers
    const Q = (pts, c) => { cvQuad(ctx, C, pts); ctx.fillStyle = c; ctx.fill(); };
    Q([[X0, top, Z - 0.35], [X1, top, Z - 0.35], [X1, top, Z + 0.35], [X0, top, Z + 0.35]], col(_lt(col0, 0.12)));
    Q([[X0, 0, Z - 0.35], [X1, 0, Z - 0.35], [X1, top, Z - 0.35], [X0, top, Z - 0.35]], col0);
    Q([[X0 + (X1 - X0) * 0.35, 0, Z - 0.34], [X0 + (X1 - X0) * 0.65, 0, Z - 0.34], [X0 + (X1 - X0) * 0.65, top - 0.12, Z - 0.34], [X0 + (X1 - X0) * 0.35, top - 0.12, Z - 0.34]], col(_dk(col0, 0.55)));
    for (const xx of [X0 + 0.05, X1 - 0.05 - (X1 - X0) * 0.25]) for (let k = 0; k < 3; k++) { const a = cvP(C, xx, top - 0.1 - k * 0.2, Z - 0.355), b = cvP(C, xx + (X1 - X0) * 0.25, top - 0.26 - k * 0.2, Z - 0.355); ctx.strokeStyle = 'rgba(20,10,4,0.45)'; ctx.lineWidth = 2; ctx.strokeRect(a[0], a[1], b[0] - a[0], b[1] - a[1]); }
}
function sCBackOffice(ctx, t, C) {
    const P = (X, Y, Z) => cvP(C, X, Y, Z), Q = (pts, c) => { cvQuad(ctx, C, pts); ctx.fillStyle = c; ctx.fill(); }, ZB = 3.8, Hh = 3.4, Lt = SC_LT_OFF;
    // the back wall: plaster above, the filing wall below, the teak band between
    Q([[-4, 0, ZB], [4, 0, ZB], [4, Hh, ZB], [-4, Hh, ZB]], '#cdb998'); ssTexZ(ctx, C, ZB, -4, 4, 1.7, Hh, 'plaster', 1.2, 'overlay', 0.5);
    const FH = 1.5; Q([[-4, 0, ZB], [4, 0, ZB], [4, FH, ZB], [-4, FH, ZB]], '#6a6a40');
    ctx.strokeStyle = 'rgba(30,30,10,0.5)'; ctx.lineWidth = 2; for (let x = -4; x <= 4; x += 0.44) { const a = P(x, 0, ZB), b = P(x, FH, ZB); ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.stroke(); }
    for (let y = 0.375; y < FH; y += 0.375) { const a = P(-4, y, ZB), b = P(4, y, ZB); ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.stroke(); }
    for (let x = -4; x < 4; x += 0.44) for (let y = 0.19; y < FH; y += 0.375) { const p = P(x + 0.22, y + 0.06, ZB); ctx.fillStyle = '#d8c890'; ctx.fillRect(p[0] - 8, p[1] - 3, 16, 6); ctx.fillStyle = '#f2ecd8'; ctx.fillRect(p[0] - 6, p[1] + 6, 12, 7); }
    // one drawer pulled open, a folder sticking up
    { const a = P(-1.32, 1.12, ZB - 0.3), b = P(-0.9, 0.8, ZB - 0.3); ctx.fillStyle = '#7a7a4a'; ctx.fillRect(a[0], a[1], b[0] - a[0], b[1] - a[1]); ctx.fillStyle = '#e8d8a8'; ctx.fillRect(a[0] + 6, a[1] - 12, (b[0] - a[0]) * 0.6, 14); ctx.fillStyle = '#c86a3a'; ctx.fillRect(a[0] + (b[0] - a[0]) * 0.55, a[1] - 9, 16, 10); }
    Q([[-4, FH, ZB], [4, FH, ZB], [4, FH + 0.24, ZB], [-4, FH + 0.24, ZB]], '#6a3e1e'); ssTexZ(ctx, C, ZB, -4, 4, FH, FH + 0.24, 'wood', 1, 'overlay', 0.4);
    { const p = P(0.72, 2.22, ZB), r = C.f * 0.17 / ZB; ssClock(ctx, p[0], p[1], r, 10.233 + (t - 9) / 3600, { x: -0.5 }, { sec: (t * 1 + 41) % 60 }); }
    // the calendar: AUGUSTI 23, TORSDAG (a tear-off block)
    { const a = P(1.3, 2.55, ZB), b = P(1.75, 1.92, ZB), w = b[0] - a[0], h = b[1] - a[1]; ctx.fillStyle = 'rgba(0,0,0,0.2)'; ctx.fillRect(a[0] + 4, a[1] + 5, w, h); ctx.fillStyle = '#f4eee0'; ctx.fillRect(a[0], a[1], w, h); ctx.fillStyle = '#b8301e'; ctx.fillRect(a[0], a[1], w, h * 0.22);
      ctx.fillStyle = '#f4eee0'; ctx.font = `800 ${h * 0.13}px Inter`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('AUGUSTI', a[0] + w / 2, a[1] + h * 0.11);
      ctx.fillStyle = '#2a1a12'; ctx.font = `900 ${h * 0.5}px Inter`; ctx.fillText('23', a[0] + w / 2, a[1] + h * 0.56); ctx.font = `700 ${h * 0.1}px Inter`; ctx.fillText('TORSDAG', a[0] + w / 2, a[1] + h * 0.88); }
    // the SPARA poster
    { const a = P(-1.95, 2.45, ZB), b = P(-1.15, 1.92, ZB); ctx.fillStyle = '#d8a038'; ctx.fillRect(a[0], a[1], b[0] - a[0], b[1] - a[1]); ctx.fillStyle = '#b8301e'; ctx.beginPath(); ctx.arc(a[0] + (b[0] - a[0]) * 0.8, (a[1] + b[1]) / 2, (b[1] - a[1]) * 0.28, 0, TAU); ctx.fill();
      ctx.fillStyle = '#2a1a0e'; ctx.font = `900 ${(b[1] - a[1]) * 0.3}px Inter`; ctx.textAlign = 'left'; ctx.textBaseline = 'middle'; ctx.fillText('SPARA', a[0] + 8, (a[1] + b[1]) / 2); }
    // the ceiling fluorescents' glow on the upper wall
    ctx.save(); ctx.globalCompositeOperation = 'screen'; { const p = P(-0.3, 3.0, ZB); ctx.fillStyle = rg(ctx, p[0], p[1], 0, 760, [[0, 'rgba(255,240,210,0.32)'], [1, 'rgba(255,240,210,0)']]); ctx.fillRect(0, 0, W, H); } ctx.restore();
    // the floor (lino)
    Q([[-4, 0, 0.6], [4, 0, 0.6], [4, 0, ZB], [-4, 0, ZB]], '#7a5a3a');
    // a colleague passing behind the frosted partition on the right (a soft moving shape)
    { const X = lerp(2.6, 1.3, clamp((t - 9.5) / 1.0)), a = P(X, 1.75, 3.6), b = P(X, 0.95, 3.6), q = C.f / 3.6; ctx.save(); ctx.filter = 'blur(5px)'; ctx.fillStyle = 'rgba(70,52,40,0.55)'; ellipse(ctx, a[0], a[1], q * 0.11, q * 0.13); ctx.fill(); ctx.fillStyle = 'rgba(60,70,90,0.5)'; ctx.beginPath(); ctx.roundRect(a[0] - q * 0.2, a[1] + q * 0.1, q * 0.4, b[1] - a[1], q * 0.08); ctx.fill(); ctx.restore(); }
    Q([[1.15, 0.95, 3.5], [4, 0.95, 3.5], [4, 2.25, 3.5], [1.15, 2.25, 3.5]], 'rgba(236,228,210,0.6)');
    { const a = P(1.15, 2.25, 3.5), b = P(1.15, 0.95, 3.5); ctx.strokeStyle = '#8a6a3a'; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.stroke(); }

    // ---- Sven at the high desk (standing, left of centre, Z 3.1): stamping the slips, his own tempo (~0.62 s)
    { const Z = 3.0, X = -0.52, top = 1.0, ph = ((t + 0.17) / 0.62) % 1, lift = ph < 0.55 ? smooth(ph / 0.55) : 1 - easeIn(clamp((ph - 0.55) / 0.12), 2), thump = ph > 0.67 && ph < 0.8 ? 1 - (ph - 0.67) / 0.13 : 0;
      sCDeskBlock(ctx, C, X - 0.55, X + 0.45, Z, top, '#6a3e1e');
      const A = ssAt(C, X, 1.64, Z + 0.45), s = A.s, deskY = P(X, top, Z + 0.05)[1];
      const exS = { yaw: 0.15, lookY: 0.65, lookX: 0.15, pitch: 0.18 + thump * 0.03, blink: hxBlink(t, 77, 3.4), breath: 0.3 + 0.15 * Math.sin(t * 2.1) }, hemS = sCHem(A.x, A.y, s, SS.sven, exS, P(X, top, Z + 0.35)[1]);
      const stampP = [A.x + 150 * s, deskY - 50 * s - lift * 280 * s], slip = [A.x - 110 * s + (ph < 0.3 ? 0 : -50 * s * smooth((ph - 0.3) / 0.25)), deskY - 8 * s];
      // the slips under his left hand, the pile of stamped ones, the ink pad
      ctx.fillStyle = '#e8e0cc'; ctx.fillRect(A.x + 260 * s, deskY - 40 * s, 150 * s, 30 * s); ctx.fillStyle = '#2a2a3a'; ctx.fillRect(A.x - 330 * s, deskY - 18 * s, 110 * s, 16 * s);
      hvFace(ctx, A.x, A.y, s, SS.sven, exS, Lt, t, { hem: hemS, arms: {
          L: { w: slip, elbow: [A.x - 330 * s, A.y + 620 * s], hand: { pose: 'flat', roll: 1.2, size: 1, pitch: -0.95 } },
          R: { w: [stampP[0], stampP[1] + 40 * s], elbow: [A.x + 340 * s, A.y + 600 * s - lift * 90 * s], hand: { pose: 'fist', roll: 1.5, size: 1 }, handFn: (c, q) => { const M = c.getTransform(); c.setTransform(CV2_BASE);
              c.fillStyle = '#5a2e14'; c.beginPath(); c.roundRect(stampP[0] - 40 * s, stampP[1] - 120 * s, 80 * s, 140 * s, 26 * s); c.fill(); c.fillStyle = '#1a1a1e'; c.fillRect(stampP[0] - 80 * s, stampP[1] + 10 * s, 160 * s, 46 * s);
              c.setTransform(M); return cvHand2(c, q.wx, q.wy, 1, Math.atan2(q.fwdy, q.fwdx) + Math.PI / 2, 1, SS.sven.skin, Lt, { pose: 'fist', roll: 1.4 }); } } } });
      ctx.fillStyle = '#f4eee0'; ctx.save(); ctx.translate(slip[0], slip[1]); ctx.rotate(-0.05); ctx.fillRect(-70 * s, -8 * s, 180 * s, 18 * s); ctx.restore();
      if (thump > 0) { ctx.fillStyle = col('#6a1a2a', 0.6 * thump); ellipse(ctx, stampP[0], deskY - 6 * s, 70 * s, 14 * s); ctx.fill(); } }

    // ---- Maj at the adding machine (left, Z 2.35): the left hand on the keys, the right pulls the crank (~0.74 s)
    { const Z = 2.2, X = -0.95, top = 0.74; sCDeskBlock(ctx, C, X - 0.7, X + 0.6, Z, top, '#7a4824');
      const A = ssAt(C, X + 0.02, 1.16, Z + 0.45), s = A.s, deskY = P(X, top, Z + 0.02)[1], ph = ((t + 0.41) / 0.74) % 1, pull = ph < 0.3 ? smooth(ph / 0.3) : 1 - smooth(clamp((ph - 0.3) / 0.25));
      const sm = 2.0 * s, m = [A.x + 60 * s, deskY + 10 * s], lateM = {};   // the machine, drawn at a readable size; her hands after it
      const exM = { yaw: 0.25, lookY: 0.7, lookX: 0.35, pitch: 0.18 + 0.03 * pull, blink: hxBlink(t, 83, 2.9), breath: 0.3 + 0.15 * Math.sin(t * 2.4 + 1), talk: 0 };
      hvFace(ctx, A.x, A.y, s, SS.maj, exM, Lt, t, { hem: sCHem(A.x, A.y, s, SS.maj, exM, P(X, top, Z + 0.35)[1]), arms: {
          L: { w: [m[0] - 50 * sm, m[1] - 60 * sm], elbow: [A.x - 300 * s, A.y + 640 * s], handFn: (c, q) => { lateM.L = { M: c.getTransform(), q }; return null; } },
          R: { w: [m[0] + 170 * sm, m[1] - 70 * sm + pull * 120 * sm], elbow: [A.x + 380 * s, A.y + 560 * s + pull * 60 * s], handFn: (c, q) => { lateM.R = { M: c.getTransform(), q }; return null; } } } });
      // the machine in front of her hands (grey, the keys, a paper roll on top, the tape curling over the edge, the crank)
      ctx.fillStyle = '#9a968a'; ctx.beginPath(); ctx.moveTo(m[0] - 130 * sm, m[1]); ctx.lineTo(m[0] - 110 * sm, m[1] - 120 * sm); ctx.lineTo(m[0] + 110 * sm, m[1] - 120 * sm); ctx.lineTo(m[0] + 130 * sm, m[1]); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#efe8d4'; ctx.beginPath(); ctx.arc(m[0], m[1] - 140 * sm, 34 * sm, 0, TAU); ctx.fill(); ctx.fillStyle = 'rgba(0,0,0,0.25)'; ctx.beginPath(); ctx.arc(m[0], m[1] - 140 * sm, 12 * sm, 0, TAU); ctx.fill();
      const tl = 120 + 40 * ((t * 1.3) % 1); ctx.strokeStyle = '#f2ecdc'; ctx.lineWidth = 22 * sm; ctx.beginPath(); ctx.moveTo(m[0] - 20 * sm, m[1] - 150 * sm); ctx.bezierCurveTo(m[0] - 140 * sm, m[1] - 170 * sm, m[0] - 220 * sm, m[1] - 40 * sm, m[0] - 240 * sm, m[1] + tl * sm); ctx.stroke();
      ctx.fillStyle = '#2a2a28'; for (let r = 0; r < 3; r++) for (let k = 0; k < 4; k++) { ctx.beginPath(); ctx.arc(m[0] - 70 * sm + k * 34 * sm, m[1] - 80 * sm + r * 26 * sm, 9 * sm, 0, TAU); ctx.fill(); }
      const crank = [m[0] + 165 * sm, m[1] - 60 * sm + pull * 120 * sm];
      ctx.strokeStyle = '#c8c8c0'; ctx.lineWidth = 12 * sm; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(m[0] + 115 * sm, m[1] - 60 * sm); ctx.lineTo(crank[0], crank[1] - 20 * sm); ctx.stroke();
      for (const [sd, pose, roll, pitch] of [['L', 'relaxed', 0.9, -0.9], ['R', 'fist', 1.5, -0.3]]) { const h = lateM[sd]; if (!h) continue; ctx.save(); ctx.setTransform(h.M); cvHand2(ctx, h.q.wx, h.q.wy, 1, Math.atan2(h.q.fwdy, h.q.fwdx) + Math.PI / 2, sd === 'L' ? -1 : 1, SS.maj.skin, Lt, { pose, roll, pitch }); ctx.restore(); }
      sCLuxo(ctx, C, X - 0.5, top, Z - 0.05, 1, true); }

    // ---- Elin on the telephone (right, Z 2.45): the receiver at her ear, talking, writing a note on the pad
    { const Z = 2.3, X = 0.86, top = 0.74; sCDeskBlock(ctx, C, X - 0.7, X + 0.8, Z, top, '#7a4824');
      const A = ssAt(C, X + 0.02, 1.17, Z + 0.45), s = A.s, deskY = P(X, top, Z + 0.05)[1];
      const talk = Math.max(0, noise1(t * 3.1, 9) * 0.9 + 0.35) * (0.5 + 0.5 * Math.sin(t * 17)), nod = Math.sin(t * 3.4) * 0.03;
      const ph0 = [A.x - 250 * s, deskY + 6 * s]; ssRotary(ctx, ph0[0], ph0[1], 1.6 * s, Lt, { col: '#c8902c', handsetOff: true });
      ctx.fillStyle = '#f6f0e0'; ctx.beginPath(); ctx.moveTo(A.x + 40 * s, deskY - 18 * s); ctx.lineTo(A.x + 230 * s, deskY - 22 * s); ctx.lineTo(A.x + 250 * s, deskY + 4 * s); ctx.lineTo(A.x + 30 * s, deskY + 6 * s); ctx.closePath(); ctx.fill();
      const wr = [A.x + 120 * s + 40 * s * ((t * 0.8) % 1) + 6 * s * Math.sin(t * 22), deskY - 20 * s + 4 * s * Math.sin(t * 31)];
      const ear = [A.x - 210 * s, A.y + 40 * s];
      let lateE = null;
      const exE = { yaw: -0.2, lookY: 0.45, lookX: 0.25, pitch: 0.1 + nod, roll: -0.08, blink: hxBlink(t, 91, 3.3), breath: 0.3 + 0.15 * Math.sin(t * 2.2 + 2), talk, smile: 0.25 };
      hvFace(ctx, A.x, A.y, s, SS.elin, exE, Lt, t, { hem: sCHem(A.x, A.y, s, SS.elin, exE, P(X, top, Z + 0.35)[1]), arms: {
          L: { w: [ear[0] + 30 * s, ear[1] + 250 * s], elbow: [A.x - 380 * s, A.y + 500 * s], handFn: (c, q) => { lateE = { M: c.getTransform(), q }; return null; } },
          R: { w: wr, elbow: [A.x + 330 * s, A.y + 600 * s], hand: { pose: 'pinch', roll: 1.3 }, handFn: (c, q) => { const M = c.getTransform(); c.setTransform(CV2_BASE); c.strokeStyle = '#c84a1a'; c.lineWidth = 9 * s; c.lineCap = 'round'; c.beginPath(); c.moveTo(wr[0] - 30 * s, wr[1] + 10 * s); c.lineTo(wr[0] + 40 * s, wr[1] - 90 * s); c.stroke(); c.setTransform(M); return cvHand2(c, q.wx, q.wy, 1, Math.atan2(q.fwdy, q.fwdx) + Math.PI / 2, 1, SS.elin.skin, Lt, { pose: 'pinch', roll: 1.3, pitch: -0.8 }); } } } });
      // the receiver at her ear and the hand holding it, in front of her hair; the curly cord down to the telephone
      { const c = ctx; c.save(); c.translate(ear[0] + 50 * s, ear[1] + 150 * s); c.rotate(-0.38); c.fillStyle = '#c8902c'; c.beginPath(); c.roundRect(-34 * s, -200 * s, 68 * s, 420 * s, 34 * s); c.fill(); c.fillStyle = '#9a6a1c'; ellipse(c, 0, -190 * s, 62 * s, 40 * s); c.fill(); ellipse(c, 0, 210 * s, 62 * s, 40 * s); c.fill(); c.fillStyle = 'rgba(255,230,170,0.35)'; c.fillRect(-26 * s, -150 * s, 10 * s, 300 * s); c.restore();
        c.strokeStyle = '#a8761e'; c.lineWidth = 9 * s; c.beginPath(); const a0 = [ear[0] + 128 * s, ear[1] + 380 * s], a1 = [ph0[0] + 60 * s, ph0[1] - 60 * s]; for (let i = 0; i <= 40; i++) { const u = i / 40, x = lerp(a0[0], a1[0], u) + Math.sin(u * 60) * 10 * s, y = lerp(a0[1], a1[1], u) + 60 * s * Math.sin(u * Math.PI) + Math.cos(u * 60) * 6 * s; i ? c.lineTo(x, y) : c.moveTo(x, y); } c.stroke();
        if (lateE) { c.save(); c.setTransform(lateE.M); cvHand2(c, lateE.q.wx, lateE.q.wy, 1, Math.atan2(lateE.q.fwdy, lateE.q.fwdx) + Math.PI / 2, -1, SS.elin.skin, Lt, { pose: 'hold', roll: 1.0 }); c.restore(); } }
      sCLuxo(ctx, C, X + 0.62, top, Z + 0.05, -1, true);
      { const p = P(X + 0.42, top, Z - 0.2); ssCup(ctx, p[0], p[1], C.f / Z * 0.0009, 0, Lt, {}); }
      { const p = P(X - 0.55, top, Z - 0.28), q = C.f / Z; ctx.fillStyle = '#8a8a90'; ellipse(ctx, p[0], p[1], q * 0.06, q * 0.016); ctx.fill(); ctx.strokeStyle = 'rgba(235,230,225,0.35)'; ctx.lineWidth = 3; ctx.beginPath(); for (let i = 0; i <= 20; i++) { const u = i / 20, x = p[0] + Math.sin(u * 7 + t * 2.4) * 10 * u, y = p[1] - u * q * 0.4; i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); } ctx.stroke(); } }
}

// ---------------------------------------------------------------- S06b · KASSA 1 (9.545 – 10.455)
// Over the customer's shoulder, through the glass: Karin at her desk, the counted stack in her right hand. On the
// beat she looks up and smiles at the customer; she slides the notes under the glass into the brass tray (9.62 –
// 9.86) and says her line; the customer's hand (the mustard knit sleeve, a gold ring) comes in (9.84), takes the
// notes (9.96) and draws them back; a small nod on 10.0; at 10.33 her eyes flick past the customer toward the doors.
// V3 (K): a blouse cuff over a wrist (in the arm's own units): a band around the end of the forearm, centred a little
// above the wrist (x, y) along the forearm direction (fx, fy), half-width w; it closes the gap a long sleeve leaves
// before the hand and covers the hand's root, with a soft shadow of the cuff on the back of the hand and a button
function sCCuff(ctx, x, y, fx, fy, w, c, Lt, o = {}) {
    const L = Math.hypot(fx, fy) || 1, ux = fx / L, uy = fy / L, nx = -uy, ny = ux, back = o.gap ?? 26, len = o.len ?? 22, lx = Lt.x ?? 0.5;
    const a0 = [x - ux * back, y - uy * back], a1 = [x + ux * (len * 0.55), y + uy * (len * 0.55)];
    // the shadow on the hand, just past the cuff's edge
    ctx.save(); ctx.filter = 'blur(5px)'; ctx.fillStyle = 'rgba(60,30,16,0.28)'; ctx.beginPath(); ctx.ellipse(a1[0] + ux * 8, a1[1] + uy * 8, w * 0.82, 9, Math.atan2(ny, nx), 0, TAU); ctx.fill(); ctx.restore();
    const band = () => { ctx.beginPath(); ctx.moveTo(a0[0] + nx * w * 1.02, a0[1] + ny * w * 1.02); ctx.lineTo(a1[0] + nx * w * 0.96, a1[1] + ny * w * 0.96);
        ctx.quadraticCurveTo(a1[0] + ux * 9, a1[1] + uy * 9, a1[0] - nx * w * 0.96, a1[1] - ny * w * 0.96); ctx.lineTo(a0[0] - nx * w * 1.02, a0[1] - ny * w * 1.02); ctx.closePath(); };
    const litS = nx * lx > 0 ? 1 : -1;
    band(); ctx.fillStyle = lg(ctx, x + nx * w * litS, y + ny * w * litS, x - nx * w * litS, y - ny * w * litS, [[0, col(_lt(c, 0.06))], [0.55, col(c)], [1, col(_dk(c, 0.24))]]); ctx.fill();
    ctx.strokeStyle = col(_dk(c, 0.62), 0.55); ctx.lineWidth = 2.4; ctx.stroke();
    // the cuff's seam (where it joins the sleeve) and its turned edge
    const m = [lerp(a0[0], a1[0], 0.42), lerp(a0[1], a1[1], 0.42)];
    ctx.strokeStyle = col(_dk(c, 0.35), 0.45); ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(m[0] + nx * w * 0.98, m[1] + ny * w * 0.98); ctx.quadraticCurveTo(m[0] + ux * 5, m[1] + uy * 5, m[0] - nx * w * 0.98, m[1] - ny * w * 0.98); ctx.stroke();
    ctx.strokeStyle = col('#ffffff', 0.45); ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(a1[0] + nx * w * 0.9 - ux * 3, a1[1] + ny * w * 0.9 - uy * 3); ctx.quadraticCurveTo(a1[0] + ux * 6, a1[1] + uy * 6, a1[0] - nx * w * 0.9 - ux * 3, a1[1] - ny * w * 0.9 - uy * 3); ctx.stroke();
    // a small pearl button on the outer side
    const bt = [lerp(m[0], a1[0], 0.5) - nx * w * 0.62 * litS, lerp(m[1], a1[1], 0.5) - ny * w * 0.62 * litS];
    ctx.fillStyle = '#efe6d6'; ellipse(ctx, bt[0], bt[1], 4.5, 4.5); ctx.fill(); ctx.strokeStyle = 'rgba(90,70,50,0.5)'; ctx.lineWidth = 1.2; ctx.stroke();
}
function sCKarinWindow(ctx, t, fx, fy, s, Lt, yDB, glassY) {
    const up = smooth(span(t, 9.55, 9.68)), slide = smooth(span(t, 9.62, 9.86)), back = smooth(span(t, 9.9, 10.12)), sm = smooth(span(t, 9.6, 9.82)) * (1 - 0.3 * smooth(span(t, 10.32, 10.42)));
    const talk = t > 9.68 && t < 10.02 ? Math.abs(Math.sin((t - 9.68) / 0.34 * Math.PI * 3)) * 0.55 : 0, nod = t >= 10.0 ? Math.exp(-(t - 10.0) / 0.16) * Math.min(1, (t - 10.0) / 0.05) : 0, dr = smooth(span(t, 10.3, 10.39));
    const ex = Object.assign({}, CVX.busy, { yaw: -0.1 + 0.06 * dr, bodyYaw: -0.06, lookY: lerp(0.6, -0.12, up) - 0.05 * dr, lookX: lerp(0.05, -0.3, up) + 1.05 * dr, pitch: lerp(0.2, 0.04, up) + 0.08 * nod + 0.05 * slide * (1 - back),
        blink: (t > 10.12 && t < 10.22 ? Math.sin((t - 10.12) / 0.1 * Math.PI) : 0), breath: 0.4 + 0.15 * Math.sin(t * 2.2), lean: 0.0,
        smile: lerp(0.15, 0.62, sm), cheek: lerp(0.12, 0.34, sm), squint: 0.05 * sm, browUp: 0.18 * sm + 0.22 * dr, shut: lerp(0.95, 0.55, sm) * (talk > 0.05 ? 0.4 : 1), talk, jaw: talk * 0.25, roll: 0.04 * sm - 0.02 * dr });
    // the stack's path: from under her right hand on the desk, pushed forward under the glass into the tray
    const st0 = [fx + 150 * s, glassY - 60 * s], st1 = [fx - 30 * s, glassY + 120 * s], stP = [lerp(st0[0], st1[0], slide), lerp(st0[1], st1[1], slide)], stS = lerp(1.2, 1.45, slide) * s;
    // her hands, placed by their fingertips (drawn after the head, at the wrists the arms reach): the viewer-right hand
    // lies flat on the stack, the fingers together, the fingertips on the notes, and pushes it to the glass (it rides
    // the stack until the stack passes under, 60 % of the slide), then draws back; the other rests by the KVITTO pad,
    // the fingers loosely curled together
    // V3 (K): the hands lie ON the desk, seen from above and in front: the fingers point toward the lens and are
    // foreshortened (pitch about -1), the backs of the hands up, the fingers together; the forearms show on the desk
    // between the elbows and the wrists, and each wrist goes into the blouse's cuff (sCCuff, drawn over the hand's root)
    const SC_REST = { f: [0.34, 0.4, 0.46, 0.52], sp: -0.04, th: { abd: 0.3, opp: 0.28, flex: 0.26 } };
    const SC_PRESS = { f: [0.1, 0.12, 0.14, 0.17], sp: -0.06, th: { abd: 0.26, opp: 0.2, flex: 0.2 } };   // flat on the notes, the tips pressing
    // each hand continues its forearm (the wrist bends at most a little): the hand's direction is solved from the
    // elbow to the wrist (iterated, as the wrist depends on where the fingertips must land); the more the hand points
    // toward the lens (down the screen), the more it is foreshortened
    const oR = { poseA: SC_PRESS, poseB: SC_REST, k: back, fan: -0.14, roll: 0.12, size: 0.84 };
    const oL = { pose: SC_REST, fan: -0.1, roll: 0.24, size: 0.84, wig: [0, 0.03 * Math.sin(t * 3.1), 0, 0.02 * Math.sin(t * 2.3 + 1)] };
    const tipOff = (rot, sd, o) => { const g = pooled('sCDry', 4, 4).getContext('2d'), h = cvHand2(g, 0, 0, 1, rot, sd, SS.karin.skin, Lt, o); return [(h.tips[1][0] + h.tips[2][0]) / 2 * s, (h.tips[1][1] + h.tips[2][1]) / 2 * s]; };
    const solveHand = (tip, el, sd, o, dev, rot0) => { let rot = rot0, w = tip;
        for (let it = 0; it < 4; it++) { const dy = Math.abs(Math.cos(rot)); o.pitch = -0.4 - 0.78 * dy * dy; const off = tipOff(rot, sd, o); w = [tip[0] - off[0], tip[1] - off[1]]; rot = Math.atan2(w[1] - el[1], w[0] - el[0]) + Math.PI / 2 + dev; }
        const dy = Math.abs(Math.cos(rot)); o.pitch = -0.4 - 0.78 * dy * dy; const off = tipOff(rot, sd, o); return { w: [tip[0] - off[0], tip[1] - off[1]], rot }; };
    const sl = Math.min(slide, 0.6), stH = [lerp(st0[0], st1[0], sl), lerp(st0[1], st1[1], sl)];
    const onStack = [stH[0] + 6 * s, stH[1] - 6 * s - 10 * s * (1 - sl / 0.6)], rest = [fx + 250 * s, glassY - 48 * s];
    const tipR = [lerp(onStack[0], rest[0], back), lerp(onStack[1], rest[1], back) - 30 * s * Math.sin(back * Math.PI)], tipL = [fx - 282 * s, glassY - 40 * s];
    const elL = [fx - 345 * s, yDB - 22 * s], elR = [fx + 318 * s, yDB - 22 * s + 6 * s * back];
    const HL = solveHand(tipL, elL, -1, oL, 0.16, Math.PI - 0.5), HR = solveHand(tipR, elR, 1, oR, -0.3 + 0.1 * back, Math.PI + 0.42);
    const hL = HL.w, hRw = HR.w, rotL = HL.rot, rotR = HR.rot;
    // the stack on her side of the glass (under her fingers) before it passes under
    if (slide < 0.6) for (let i = 0; i < 6; i++) ssNote(ctx, stP[0] - i * 1.5, stP[1] - i * 3 * s, stS, 0.08 - 0.06 * slide, Lt, { col: i % 2 ? '#b8c4a0' : '#aebd9a' });
    const hem = sCHem(fx, fy, s, SS.karin, ex, yDB), late = {}, keep = sd => (c, q) => { late[sd] = { M: c.getTransform(), q }; return null; };
    hvFace(ctx, fx, fy, s, SS.karin, ex, Lt, t, { hem, arms: {
        L: { w: hL, elbow: elL, handFn: keep('L') },
        R: { w: hRw, elbow: elR, handFn: keep('R') } } });
    for (const [sd, rot, o] of [['L', rotL, oL], ['R', rotR, oR]]) { const L = late[sd]; if (!L) continue; ctx.save(); ctx.setTransform(L.M); cvHand2(ctx, L.q.wx, L.q.wy, 1, rot, sd === 'L' ? -1 : 1, SS.karin.skin, Lt, o);
        sCCuff(ctx, L.q.wx, L.q.wy, L.q.fwdx, L.q.fwdy, 50, SS.karin.blouse, Lt, { gap: 30 }); ctx.restore(); }
    return { stP, stS, slide, ex };
}
// the customer in the foreground (over her shoulder, soft): the back of her head, the feathered brown hair, the
// mustard knit shoulder; drawn blurred over the counter
function sCCustomer(ctx, t, lean) {
    const x = 70 + lean * 30, y = 1330 - lean * 20;
    ctx.fillStyle = lg(ctx, -200, 1500, 420, 1920, [[0, '#6a2a12'], [0.5, SC_COAT], [1, '#4a1e0c']]);
    ctx.beginPath(); ctx.moveTo(-200, 1920); ctx.lineTo(-200, y + 130); ctx.bezierCurveTo(x + 60, y + 120, x + 260, y + 200, x + 330, y + 420); ctx.bezierCurveTo(x + 380, y + 560, x + 360, 1800, x + 350, 1920); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = 'rgba(60,36,8,0.35)'; ctx.lineWidth = 5; for (let k = 0; k < 6; k++) { ctx.beginPath(); ctx.moveTo(x - 60 + k * 50, y + 200 + k * 20); ctx.lineTo(x - 40 + k * 58, 1920); ctx.stroke(); }
    // the neck and the back of the head, the hair falling over the collar
    ctx.fillStyle = '#c89878'; ctx.beginPath(); ctx.ellipse(x - 20, y + 60, 70, 90, 0.2, 0, TAU); ctx.fill();
    ctx.fillStyle = lg(ctx, x - 200, y - 200, x + 160, y + 200, [[0, '#2a1808'], [0.45, '#6a4220'], [1, '#3a2210']]);
    ctx.beginPath(); ctx.moveTo(x - 260, y + 160); ctx.bezierCurveTo(x - 280, y - 200, x + 190, y - 260, x + 175, y - 20); ctx.bezierCurveTo(x + 170, y + 90, x + 120, y + 150, x + 60, y + 170); ctx.bezierCurveTo(x - 40, y + 190, x - 150, y + 190, x - 260, y + 160); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = 'rgba(255,210,150,0.25)'; ctx.lineWidth = 6; for (let k = 0; k < 5; k++) { ctx.beginPath(); ctx.moveTo(x - 160 + k * 60, y - 150 + k * 10); ctx.quadraticCurveTo(x - 60 + k * 50, y - 20, x - 120 + k * 60, y + 160); ctx.stroke(); }
}
shot2(9.5455, 10.4545, (ctx, lt, t) => {
    const hh = ssHand(t, 2.2, 51), push = easeInOut(clamp(lt / 0.91), 2);
    const Cb = { f: 1050, cx: 580 + hh.x * 0.6, hy: 380 + hh.y * 0.6, X: 0.0, Y: 1.62 };
    cvBlurLayer(ctx, 's06bOff', 2.4, c => sCBackOffice(c, t, Cb));
    ctx.save(); ctx.translate(540 + hh.x, 1000 + hh.y); const z = 1 + 0.03 * push; ctx.scale(z, z); ctx.translate(-540, -1000);
    const s = 0.78, fx = 600, fy = 690, Lt = { x: -0.55, key: '#fff0dc', amb: '#6a4838', rim: '#ffe2b0', rimK: 0.9, k: 1 };
    const yDB = fy + 480 * s, glassY = fy + 720 * s;
    // her desk behind the glass (the top seen from above, its back edge at her waist), the KVITTO pad, a pen
    ctx.fillStyle = lg(ctx, 0, yDB - 14, 0, glassY, [[0, '#4a2a12'], [0.08, '#7a4824'], [1, '#a0643a']]); ctx.fillRect(0, yDB - 14, W, glassY - yDB + 14);
    ctx.fillStyle = 'rgba(255,220,170,0.35)'; ctx.fillRect(0, yDB - 14, W, 3);
    // V3 (K): the desk's wood grain, clipped to her desk (before, the counter's grain pass ran 175 px up over her desk
    // AFTER she was drawn, so her forearms, cuffs and hands showed the wood through them), and the glass's soft
    // reflections, drawn here UNDER her (on the back office and her desk only, never over her body)
    const cy0 = glassY + 10 * s;
    ctx.save(); ctx.beginPath(); ctx.rect(-300, yDB - 14, W + 600, cy0 - 26 - (yDB - 14)); ctx.clip(); ssTexY(ctx, { f: 900, cx: 540, hy: cy0 - 400, X: 0, Y: 1 }, 0, -3, 3, 0.6, 5, 'wood', 0.9, 'overlay', 0.35); ctx.restore();
    ctx.save(); ctx.beginPath(); ctx.rect(-300, -300, W + 600, cy0 - 26 + 300); ctx.clip(); ctx.globalCompositeOperation = 'screen';
    for (const [x0, w0, a] of [[-160, 180, 0.12], [320, 60, 0.07], [880, 220, 0.09]]) { const x = x0 + lt * 60; ctx.fillStyle = lg(ctx, x, 0, x + w0, 0, [[0, 'rgba(255,246,226,0)'], [0.5, `rgba(255,246,226,${a})`], [1, 'rgba(255,246,226,0)']]); ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x + w0, 0); ctx.lineTo(x + w0 - 360, cy0); ctx.lineTo(x - 360, cy0); ctx.closePath(); ctx.fill(); }
    ctx.restore();
    ctx.save(); ctx.translate(fx - 300 * s, glassY - 70 * s); ctx.rotate(-0.08); ctx.fillStyle = 'rgba(0,0,0,0.2)'; ctx.fillRect(-86 * s, -36 * s, 180 * s, 96 * s); ctx.fillStyle = '#f4ecd8'; ctx.fillRect(-90 * s, -40 * s, 180 * s, 96 * s); ctx.fillStyle = '#8a2a1a'; ctx.font = `800 ${22 * s}px Inter`; ctx.textAlign = 'left'; ctx.fillText('KVITTO', -78 * s, -14 * s);
    ctx.strokeStyle = 'rgba(60,40,30,0.35)'; ctx.lineWidth = 2; for (let k = 0; k < 3; k++) { ctx.beginPath(); ctx.moveTo(-78 * s, (4 + k * 14) * s); ctx.lineTo(78 * s, (4 + k * 14) * s); ctx.stroke(); } ctx.restore();
    ctx.save(); ctx.translate(fx - 140 * s, glassY - 40 * s); ctx.rotate(0.5); ctx.fillStyle = '#1e1e24'; ctx.fillRect(-70 * s, -5 * s, 140 * s, 10 * s); ctx.fillStyle = '#c8a050'; ctx.fillRect(40 * s, -5 * s, 30 * s, 10 * s); ctx.restore();
    const K = sCKarinWindow(ctx, t, fx, fy, s, Lt, yDB, glassY);
    // the glass's base: the brass rail and the tray recess cut under it; the customer's counter toward the lens
    const cy = glassY + 10 * s;
    ctx.fillStyle = lg(ctx, 0, cy, 0, H, [[0, '#7a4824'], [0.25, '#9a5e2e'], [1, '#5a3418']]); ctx.fillRect(0, cy, W, H - cy);
    ctx.save(); ctx.beginPath(); ctx.rect(-300, cy - 26, W + 600, H - cy + 700); ctx.clip();   // V3 (K): the counter only, never over her
    ssTexY(ctx, { f: 900, cx: 540, hy: cy - 400, X: 0, Y: 1 }, 0, -3, 3, 0.6, 4, 'wood', 0.9, 'overlay', 0.35); ctx.restore();
    ctx.fillStyle = lg(ctx, 0, cy - 26, 0, cy + 20, [[0, '#f8dc90'], [0.45, '#c8963a'], [1, '#5a3a12']]); ctx.fillRect(0, cy - 26, W, 46);
    // the tray: a brass dish sunk in the counter, running under the glass
    const tx = fx - 30 * s, ty = cy + 120 * s;
    ctx.fillStyle = lg(ctx, tx - 250, 0, tx + 250, 0, [[0, '#5a3a12'], [0.5, '#f0c878'], [1, '#5a3a12']]); ctx.beginPath(); ctx.ellipse(tx, ty, 250, 80, 0, 0, TAU); ctx.fill();
    ctx.fillStyle = lg(ctx, 0, ty - 60, 0, ty + 60, [[0, 'rgba(40,24,8,0.75)'], [1, 'rgba(120,80,30,0.4)']]); ctx.beginPath(); ctx.ellipse(tx, ty + 4, 222, 62, 0, 0, TAU); ctx.fill();
    // the customer's side: her passbook lying open by the tray, the bank's pen on its brass chain
    { ctx.save(); ctx.translate(tx + 330, ty + 150); ctx.rotate(-0.22); ctx.fillStyle = 'rgba(0,0,0,0.28)'; ctx.fillRect(-118, -66, 250, 150); ctx.fillStyle = '#1e3a4a'; ctx.fillRect(-125, -75, 250, 150);
      ctx.fillStyle = '#f2ead6'; ctx.fillRect(-118, -68, 236, 136); ctx.fillStyle = '#e4dac2'; ctx.fillRect(-2, -68, 4, 136);
      ctx.strokeStyle = 'rgba(60,50,40,0.4)'; ctx.lineWidth = 2; for (let k = 0; k < 6; k++) { ctx.beginPath(); ctx.moveTo(-104, -46 + k * 20); ctx.lineTo(-14, -46 + k * 20); ctx.stroke(); ctx.beginPath(); ctx.moveTo(14, -46 + k * 20); ctx.lineTo(104, -46 + k * 20); ctx.stroke(); }
      ctx.fillStyle = '#3a2a6a'; ctx.font = '600 15px Inter'; ctx.textAlign = 'left'; ctx.fillText('23/8', 18, -30); ctx.fillText('2 500:-', 56, -30); ctx.restore();
      const pb = [tx - 330, ty + 170]; ctx.strokeStyle = '#c8a050'; ctx.lineWidth = 3; ctx.beginPath(); for (let i = 0; i <= 24; i++) { const u = i / 24, x = lerp(tx - 250, pb[0], u), y = lerp(ty - 40, pb[1], u) + Math.sin(u * Math.PI) * 30; i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); } ctx.stroke();
      ctx.save(); ctx.translate(pb[0], pb[1]); ctx.rotate(0.9); ctx.fillStyle = '#1a1a20'; ctx.beginPath(); ctx.roundRect(-9, -80, 18, 160, 8); ctx.fill(); ctx.fillStyle = '#d8b060'; ctx.fillRect(-9, -84, 18, 16); ctx.restore(); }
    // the stack in the tray, once it has passed under the glass
    const grab = smooth(span(t, 9.92, 9.98)), taken = smooth(span(t, 9.98, 10.34));
    if (K.slide > 0.55 && grab < 0.5) for (let i = 0; i < 6; i++) ssNote(ctx, K.stP[0] - i * 1.5, K.stP[1] - i * 3, K.stS, 0.06, SC_DESK, { col: i % 2 ? '#b8c4a0' : '#aebd9a' });
    // the customer's arm: from her shoulder (lower left, foreground) over the counter; the fingers close on the notes,
    // she draws them back toward herself
    const cIn = easeOut(clamp((t - 9.8) / 0.14), 3), sh0 = [140, 1720];
    const tgt = [tx - 10, ty + 40], home = [-80, 1980];
    const cw = [lerp(home[0], tgt[0], cIn) + (sh0[0] - 40 - tgt[0]) * easeInOut(taken, 2) * 0.85, lerp(home[1], tgt[1], cIn) + (sh0[1] - 160 - tgt[1]) * easeInOut(taken, 2) * 0.85];
    if (t > 9.8) {
        const rot = Math.atan2(cw[1] - sh0[1], cw[0] - sh0[0]) + Math.PI / 2 - 0.25;
        sCSleeve(ctx, sh0[0] - 60, sh0[1] + 80, cw[0], cw[1], 78, SC_COAT, SC_DESK);
        // the notes between her thumb and fingers (drawn under the fingers, sticking out toward the glass)
        if (grab >= 0.5) { const a = rot - Math.PI / 2; for (let i = 0; i < 6; i++) ssNote(ctx, cw[0] + Math.cos(a) * 170 - i * 1.5, cw[1] + Math.sin(a) * 170 - i * 3, 1.45 * s, a + 0.15 - 0.1 * taken, SC_DESK, { col: i % 2 ? '#b8c4a0' : '#aebd9a', bend: 0.2 }); }
        cvHand2(ctx, cw[0], cw[1], 0.95, rot, 1, TT_SKIN.p1, SC_DESK, { poseA: 'relaxed', poseB: 'pinch', k: grab, roll: 0.3, pitch: 0.9 - 0.4 * taken });
    }
    // (the glass's sheen is drawn under her, with her desk: see above)
    // the window's brass posts and the KASSA 1 sign on the glass
    ctx.fillStyle = lg(ctx, W - 56, 0, W, 0, [[0, '#8a6024'], [0.5, '#f0c878'], [1, '#5a3a12']]); ctx.fillRect(W - 56, 0, 56, cy);
    ctx.fillStyle = lg(ctx, 0, 0, 44, 0, [[0, '#5a3a12'], [0.5, '#f0c878'], [1, '#8a6024']]); ctx.fillRect(0, 0, 44, cy);
    ctx.fillStyle = '#1e140e'; ctx.fillRect(600, 36, 380, 88); ctx.strokeStyle = '#c89a4a'; ctx.lineWidth = 4; ctx.strokeRect(606, 42, 368, 76); ctx.fillStyle = '#f2e6c8'; ctx.font = '800 54px Inter'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('KASSA 1', 790, 82);
    ctx.restore();
    // the customer herself, soft, in the foreground
    cvBlurLayer(ctx, 's06bCust', 7, c => sCCustomer(c, t, easeInOut(taken, 2) - 0.4 * cIn * (1 - taken)));
    ssLightPass(ctx, '#d8c0a8', [{ x: 260, y: 600, r: 900, c: '#fff4e0', a: 0.45 }, { x: 600, y: 1500, r: 800, c: '#ffe8c8', a: 0.3 }]);
}, { post: { grade: 'rgba(160,110,60,0.12)', vig: 0.85 }, name: 'S06b V2 KASSA 1: the notes to the customer, the back office at work' });

// ---------------------------------------------------------------- the reaction behind the counter (13.636 – 15.0)
// She is crouched on the floor inside the teller's side, her back to the drawer pedestal, her face lit warm from the
// hall above the counter. The beats: frozen (13.64 – 13.98: the eyes fixed, the lips apart, no blink, no breath),
// the eyes widening (13.95 – 14.09), the sharp breath on the beat (14.091: the shoulders jump, the chest lifts, the
// jaw drops a little), the shoulders staying up; the hands coming up to her collar (14.12 – 14.42) and trembling; the
// lip trembling, the brows uneven; a note slipping out of her fingers (14.24).
const SC_CHEST = { f: [0.12, 0.14, 0.17, 0.21], sp: -0.04, th: { abd: 0.22, opp: 0.12, flex: 0.15 } };   // a hand flat to the chest, the fingers together
// V3: the hand pressed to the chest with the fingers closed together and a little curled (SC_CHEST showed gaps)
const SC_CHEST2 = { f: [0.22, 0.24, 0.27, 0.32], sp: -0.16, th: { abd: 0.18, opp: 0.16, flex: 0.18 } };
const SC_REACT_LT = { x: 0.3, key: '#ffd8a8', amb: '#2a1a14', rim: '#ffe8c0', rimK: 0.8, k: 0.95 };
function sCCrouchBg(ctx, t, red) {
    // the inside of the counter: the teak panel and the drawer pedestal behind her; the counter top overhead, its
    // front edge just above her head, its dark underside; above it the glass and the bright hall beyond (soft)
    ctx.fillStyle = lg(ctx, 0, 0, 0, 210, [[0, '#f2dcb4'], [1, '#c89c6a']]); ctx.fillRect(0, 0, W, 210);
    ctx.save(); ctx.globalCompositeOperation = 'screen'; for (const [x, y, r] of [[200, 70, 90], [760, 40, 120]]) glow(ctx, x, y, r * 3, '#fff0d0', 0.5); ctx.restore();
    ctx.fillStyle = 'rgba(90,60,30,0.35)'; ctx.fillRect(420, 0, 70, 210);   // a column in the hall
    ctx.fillStyle = lg(ctx, 0, 196, 0, 214, [[0, '#f8dc90'], [1, '#7a5420']]); ctx.fillRect(0, 196, W, 18);   // the brass rail of the glass
    // the counter top: the front edge (backlit, a thin bright lip), the underside in deep shadow
    ctx.fillStyle = lg(ctx, 0, 214, 0, 262, [[0, '#d8a060'], [0.12, '#6a3a1a'], [1, '#3a1e0c']]); ctx.fillRect(0, 214, W, 48);
    ctx.fillStyle = lg(ctx, 0, 262, 0, 420, [[0, '#120804'], [1, '#2e1a0c']]); ctx.fillRect(0, 262, W, 158);
    // the panel behind her: teak, the pedestal's drawers with brass pulls, the grain
    ctx.fillStyle = lg(ctx, 0, 420, 0, H, [[0, '#2e1a0c'], [0.3, '#4a2a14'], [1, '#2a170a']]); ctx.fillRect(0, 420, W, H - 420);
    ctx.strokeStyle = 'rgba(255,220,170,0.1)'; ctx.lineWidth = 3; for (let x = 60; x < W; x += 140) { ctx.beginPath(); ctx.moveTo(x, 420); ctx.lineTo(x + 6, H); ctx.stroke(); }
    ctx.strokeStyle = 'rgba(20,10,4,0.55)'; ctx.lineWidth = 6; for (const y of [700, 1060, 1420]) { ctx.beginPath(); ctx.moveTo(-20, y); ctx.lineTo(W + 20, y); ctx.stroke(); }
    for (let k = 0; k < 3; k++) { const y = 860 + k * 360; ctx.fillStyle = lg(ctx, 0, y - 12, 0, y + 12, [[0, '#f0d890'], [1, '#7a5a20']]); ctx.beginPath(); ctx.roundRect(120, y - 12, 150, 24, 12); ctx.fill(); ctx.beginPath(); ctx.roundRect(W - 270, y - 12, 150, 24, 12); ctx.fill(); }
}
// her knees drawn up in front of her (the burgundy skirt over them), in the foreground; a small tremble
// her knees drawn up in front of her: the burgundy skirt draped over both knees (each kneecap shaping the cloth, a
// highlight on it), the cloth between them hanging in a soft curtain with a few vertical folds, a clear hem line below
// the knees, and under it the two shins in nylons (a sheer warm tan, a sheen down the shin bone) running down out of
// the frame with dark floor between them; a soft rim light along the outer tops of the knees
function sCKnees(ctx, t, Lt, k, red) {
    const tr = sCTrem(t, 21, 2.5 * k), sk = SS.karin.skirt, sb = SS.karin.skin.base, rim = red ? '#ff9a7a' : Lt.rim;
    const ny = mix(sb, '#a87a62', 0.25), nyD = _dk(ny, 0.3), nyL = mix(ny, '#fff2e4', 0.35);
    // each knee: [x, y] the kneecap's centre, w its half-width, the shin's lean; the far knee a little lower
    const A = [318 + tr.x, 1430 + tr.y, 160, -0.1], B = [764 + tr.x * 0.7, 1448 + tr.y * 0.7, 154, 0.08], mx = (A[0] + B[0]) / 2;
    ctx.save();
    // the floor in shadow between the shins
    ctx.fillStyle = lg(ctx, 0, 1500, 0, H, [[0, '#1a0a0c'], [1, '#080304']]); ctx.fillRect(A[0], 1500, B[0] - A[0], H - 1500);
    // the shins, from under the skirt down out of the frame
    for (const [x, y, w, lean] of [A, B]) {
        const bx = x + lean * 600, bw = w * 0.6, yb = H + 30, sd = lean < 0 ? -1 : 1;
        ctx.fillStyle = lg(ctx, x - w, 0, x + w, 0, [[0, col(nyD)], [0.3, col(ny)], [0.5, col(nyL)], [0.68, col(ny)], [1, col(_dk(ny, 0.4))]]);
        ctx.beginPath(); ctx.moveTo(x - w * 0.92, y); ctx.bezierCurveTo(x - w * 0.9, y + 180, bx - bw * 1.02, yb - 200, bx - bw, yb); ctx.lineTo(bx + bw, yb); ctx.bezierCurveTo(bx + bw * 1.02, yb - 200, x + w * 0.9, y + 180, x + w * 0.92, y); ctx.closePath(); ctx.fill();
        ctx.strokeStyle = col(_dk(ny, 0.55), 0.5); ctx.lineWidth = 3; ctx.stroke();
        ctx.save(); ctx.clip();
        ctx.strokeStyle = col('#fff4ea', 0.2); ctx.lineWidth = w * 0.16; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(x - w * 0.04, y + 120); ctx.quadraticCurveTo(lerp(x, bx, 0.5) - w * 0.05, lerp(y, yb, 0.5), bx - bw * 0.1, yb); ctx.stroke();
        ctx.fillStyle = lg(ctx, 0, y + 80, 0, y + 170, [[0, col('#140608', 0.55)], [1, col('#140608', 0)]]); ctx.fillRect(x - w * 1.2, y, w * 2.4, 180);   // the hem's shadow on the shins
        ctx.restore();
        ctx.strokeStyle = col(rim, 0.28); ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(x + sd * w * 0.92, y + 100); ctx.bezierCurveTo(x + sd * w * 0.9, y + 180, bx + sd * bw * 1.02, yb - 200, bx + sd * bw, yb); ctx.stroke();
    }
    // the skirt over the knees: up round the near knee, a shallow bridge of cloth, round the far knee, down to the hem;
    // the hem crosses each leg below the knee and dips between them where the cloth hangs
    const hA = A[1] + 92, hB = B[1] + 90, hM = Math.max(hA, hB) + 14;
    const path = () => { ctx.beginPath(); ctx.moveTo(A[0] - A[2] * 1.03, hA - 18);
        ctx.ellipse(A[0], A[1], A[2] * 1.03, A[2] * 0.92, 0, Math.PI * 1.0, Math.PI * 1.62);
        ctx.quadraticCurveTo(mx, A[1] - A[2] * 0.58, B[0] + B[2] * 1.03 * Math.cos(Math.PI * 1.38), B[1] + B[2] * 0.92 * Math.sin(Math.PI * 1.38));
        ctx.ellipse(B[0], B[1], B[2] * 1.03, B[2] * 0.92, 0, Math.PI * 1.38, Math.PI * 2.0);
        ctx.lineTo(B[0] + B[2] * 1.03, hB - 18); hemPath(true); ctx.closePath(); };
    const hemPath = (cont) => { if (!cont) { ctx.beginPath(); ctx.moveTo(B[0] + B[2] * 1.03, hB - 18); }
        ctx.quadraticCurveTo(B[0] + B[2] * 0.2, hB + 14, B[0] - B[2] * 0.85, hB); ctx.bezierCurveTo(B[0] - B[2] * 1.05, hB + 4, mx + 90, hM, mx, hM);
        ctx.bezierCurveTo(mx - 90, hM, A[0] + A[2] * 1.05, hA + 4, A[0] + A[2] * 0.85, hA); ctx.quadraticCurveTo(A[0] - A[2] * 0.2, hA + 14, A[0] - A[2] * 1.03, hA - 18); };
    path(); ctx.fillStyle = lg(ctx, 0, A[1] - A[2], 0, hM, [[0, col(_lt(sk, 0.14))], [0.35, col(sk)], [1, col(_dk(sk, 0.3))]]); ctx.fill();
    ctx.save(); ctx.clip(); ctx.lineCap = 'round';
    // the cloth stretched across between the knees: a little shade and shallow tension folds running from knee to knee
    ctx.fillStyle = lg(ctx, mx - 160, 0, mx + 160, 0, [[0, col(_dk(sk, 0.2), 0)], [0.5, col(_dk(sk, 0.3), 0.45)], [1, col(_dk(sk, 0.2), 0)]]); ctx.fillRect(mx - 170, A[1] - 120, 340, 300);
    for (const [y0, sag, a] of [[A[1] - 30, 26, 0.42], [A[1] + 30, 30, 0.38], [A[1] + 80, 22, 0.3]]) { const xa = A[0] + A[2] * 0.55, xb = B[0] - B[2] * 0.55;
        ctx.strokeStyle = col(_dk(sk, 0.55), a); ctx.lineWidth = 7; ctx.beginPath(); ctx.moveTo(xa, y0); ctx.quadraticCurveTo(mx, y0 + sag * 2, xb, y0 + 14); ctx.stroke();
        ctx.strokeStyle = col(_lt(sk, 0.22), a * 0.55); ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(xa + 4, y0 - 8); ctx.quadraticCurveTo(mx, y0 + sag * 2 - 9, xb - 4, y0 + 6); ctx.stroke(); }
    // each kneecap shaping the cloth: a rounded highlight; drape folds from the outer side of each knee to the hem
    for (const [x, y, w, lean] of [A, B]) { const sd = lean < 0 ? -1 : 1;
        ctx.fillStyle = rg(ctx, x - w * 0.12, y - w * 0.36, 4, w * 0.62, [[0, col(_lt(sk, 0.5), 0.85)], [0.45, col(_lt(sk, 0.25), 0.45)], [1, col(sk, 0)]]); ctx.beginPath(); ctx.ellipse(x - w * 0.1, y - w * 0.3, w * 0.66, w * 0.56, 0, 0, TAU); ctx.fill();
        ctx.fillStyle = rg(ctx, x, y + w * 0.5, 4, w * 0.8, [[0, col(_dk(sk, 0.45), 0.55)], [1, col(_dk(sk, 0.45), 0)]]); ctx.beginPath(); ctx.ellipse(x, y + w * 0.5, w * 0.9, w * 0.35, 0, 0, TAU); ctx.fill();
        for (const [u, a] of [[0.55, 0.45], [0.8, 0.35]]) { ctx.strokeStyle = col(_dk(sk, 0.55), a); ctx.lineWidth = 7; ctx.beginPath(); ctx.moveTo(x + sd * w * u, y - w * 0.4); ctx.quadraticCurveTo(x + sd * w * (u + 0.12), y + w * 0.1, x + sd * w * (u - 0.05), (sd < 0 ? hA : hB) - 4); ctx.stroke(); }
        // the rim light on the outer top
        ctx.strokeStyle = col(rim, 0.5); ctx.lineWidth = 8; ctx.beginPath(); ctx.ellipse(x, y, w * 1.0, w * 0.89, 0, sd < 0 ? Math.PI * 1.02 : Math.PI * 1.6, sd < 0 ? Math.PI * 1.42 : Math.PI * 1.98); ctx.stroke(); }
    ctx.restore();
    ctx.strokeStyle = col(_dk(sk, 0.6), 0.7); ctx.lineWidth = 3; path(); ctx.stroke();
    // the hem: a turned edge, dark under a thin light line
    ctx.strokeStyle = col(_dk(sk, 0.7), 0.9); ctx.lineWidth = 5; hemPath(false); ctx.stroke();
    ctx.save(); ctx.translate(0, -7); ctx.strokeStyle = col(_lt(sk, 0.25), 0.55); ctx.lineWidth = 3; hemPath(false); ctx.stroke(); ctx.restore();
    ctx.restore();
}
function sCReactFace(t) {
    // the acting curve: freeze -> widen -> the breath on 14.091 -> raised shoulders, trembling
    const widen = smooth(span(t, 13.93, 14.1)), br = ssGasp(t, 14.091, 0.07, 0.5), held = smooth(span(t, 14.09, 14.2)), shake = smooth(span(t, 14.14, 14.4)), fear = smooth(span(t, 14.06, 14.42));
    const fb = t > 14.2 ? ssFearBreath(t, 7, 2.3, 0.5) : { br: 0.5, catch: 0 }, dt = ssDart(t, 5, 0.12 * shake, 3.6);
    const freeze = 1 - smooth(span(t, 13.95, 14.09));
    return { widen, br, held, shake, fb, dt, freeze, fear };
}
// the reaction. The arms are round her knees (the hands hidden behind them); on the breath the right (screen right)
// flies up to her mouth, a loose fist at the lips (14.10 – 14.32), the left follows and presses flat to her chest
// below the collar, fingers together (14.16 – 14.42); both tremble. They are drawn after the head and the knees (in front of the chin, over the knees).
function sCKarinReact(ctx, t, fx, fy, s, Lt, o = {}) {
    const A = sCReactFace(t), red = o.red || 0, flinch = o.flinch || 0;
    const sh = 0.12 + 0.62 * A.held + 0.18 * A.br + 0.08 * flinch + 0.05 * A.fb.br * A.shake;
    // disbelief first (a blank stare, the brows only lifted, the lips apart), then the eyes widen, then fear arrives
    // with the breath (the brows knit and tilt, the lower lip trembles, the eyes fill)
    const ex = { fearBrow: 0.08 + 0.3 * A.widen + 0.5 * A.fear, browIn: 0.06 + 0.2 * A.widen + 0.5 * A.fear, browUp: 0.3 + 0.35 * A.widen + 0.25 * A.br, wide: 0.3 + 0.5 * A.widen + 0.15 * A.br - 0.4 * flinch,
        jaw: 0.12 + 0.14 * A.br + 0.03 * A.held + 0.03 * A.fb.br * A.shake, press: 0.0, sad: 0.25 * A.fear, tear: 0.1 + 0.2 * A.fear, flare: 0.6 * A.br + 0.2 * A.shake,
        lookX: -0.24 + A.dt.x + 0.15 * flinch, lookY: -0.14 + A.dt.y - 0.1 * flinch, yaw: -0.1 + 0.03 * noise1(t * 2, 4) * A.shake, pitch: 0.03 - 0.06 * A.br + 0.06 * flinch, roll: -0.03 * A.br + 0.04 * flinch,
        shoulders: sh, breath: A.freeze > 0.5 ? 0.1 : 0.2 + 0.7 * A.br + 0.45 * A.fb.br * A.shake, bob: -0.06 * A.br + 0.04 * flinch,
        browAsym: 0.18 * A.held + 0.08 * A.shake, browTw: 0.6 * A.shake, lipQ: 0.85 * A.shake, blink: 0, still: A.freeze > 0.5 };
    if (flinch > 0) { ex.squint = 0.5 * flinch; ex.shut = 0; }
    const rR = smooth(span(t, 14.1, 14.32)), rL = smooth(span(t, 14.16, 14.42)), amp = 4.5 * s * A.shake + 3 * flinch;
    const trL = sCTrem(t, 3, amp), trR = sCTrem(t, 9, amp * 1.1);
    // from round her knees (hidden behind them) -> the collar (left) and the mouth (right); a press inward on the flinch
    const wL = [lerp(fx - 150 * s, fx - 140 * s, rL) + trL.x, lerp(fy + 570 * s, fy + 470 * s, rL) + trL.y + 6 * s * flinch], wR = [lerp(fx + 150 * s, fx + 85 * s, rR) + trR.x - 6 * s * flinch, lerp(fy + 575 * s, fy + 300 * s, rR) + trR.y - 6 * s * flinch];
    const late = {};
    const keep = sd => (c, q) => { late[sd] = { M: c.getTransform(), q }; return null; };
    const arms = {
        L: { w: wL, elbow: [lerp(fx - 250 * s, fx - 185 * s, rL), lerp(fy + 400 * s, fy + 580 * s, rL)], hand: { pose: 'clasp' }, handFn: keep('L'), topLit: true },
        R: { w: wR, elbow: [lerp(fx + 250 * s, fx + 195 * s, rR), lerp(fy + 405 * s, fy + 580 * s, rR)], hand: { pose: 'fist' }, handFn: keep('R'), topLit: true } };
    hvFace(ctx, fx, fy, s, SS.karin, ex, Lt, t, { arms });
    // the hands, in front of the chin and chest (before the knees: at rest they are hidden behind them); they turn
    // upright while still low, so they rise fingers first: the left presses flat to her chest, the right a loose fist at the lips
    const hand = (sd, poseA, poseB, k, rot0, rot1, roll0, roll1, size) => { const L = late[sd]; if (!L) return; ctx.save(); ctx.setTransform(L.M);
        const q = L.q, kr = smooth(clamp(k / 0.5)), rot = lerp(rot0, rot1, kr); cvHand2(ctx, q.wx + q.fwdx * 6, q.wy + q.fwdy * 6, 1, rot, sd === 'L' ? -1 : 1, SS.karin.skin, Lt, { poseA, poseB, k, roll: lerp(roll0, roll1, kr), size, fan: sd === 'L' ? -0.16 * kr : 0 }); ctx.restore(); };
    hand('L', 'clasp', SC_CHEST2, rL, Math.PI - 0.3, 0.62, 0.2, 0.12, 0.84);
    hand('R', 'clasp', 'fist', rR, Math.PI + 0.3, Math.PI * 2 - 0.38, 0.2, 0.55, 0.86);
    sCKnees(ctx, t, Lt, A.shake + flinch, red);
    return { ex, wL, wR, rR, rL };
}
shot2(13.6364, 14.5455, (ctx, lt, t) => {
    const hh = ssHand(t, 1.4, 85), push = easeInOut(clamp(lt / 0.91), 2), A = sCReactFace(t);
    const jolt = A.br * 6;
    ctx.save(); ctx.translate(hh.x * (1 - A.freeze * 0.7), hh.y * (1 - A.freeze * 0.7) - jolt); const z = lerp(1.0, 1.06, push); ctx.translate(540, 760); ctx.scale(z, z); ctx.translate(-540, -760);
    cvBlurLayer(ctx, 's09bgC', 5, c => sCCrouchBg(c, t, 0));
    // papers still settling from the desk above: two sheets drifting down past the counter's edge (soft)
    cvBlurLayer(ctx, 's09bpaperC', 4, c => { for (let k = 0; k < 2; k++) { const d = t - 13.5 - k * 0.32, x = 150 + k * 760 + Math.sin(d * 3 + k) * 50, y = 230 + d * 480; if (d > 0 && y < 1300) ssPaper(c, x, y, 170, 220, 0.4 + d * (1.2 + k), Math.cos(d * 4 + k * 2), SC_REACT_LT, { seed: k + 7 }); } });
    const s = 1.38, fx = 540, fy = 640, Lt = SC_REACT_LT;
    const R = sCKarinReact(ctx, t, fx, fy, s, Lt);
    // a banknote slips from her right hand as it leaves the knee and slides down the skirt
    { const d = t - 14.15; if (d > 0 && d < 0.4) { const sw = Math.sin(d * 9), x = fx + 230 * s + d * 140 + sw * 20, y = fy + 420 * s + d * d * 1600 + d * 160; ssNote(ctx, x, y, 2.2, 0.6 + sw * 0.4, Lt, { col: '#aebd9a', bend: 0.3, sy: 0.6 + 0.3 * Math.abs(sw) }); } }
    ssCatch(ctx, cvEyes(fx, fy, s, SS.karin, R.ex), s, '#fff0d8', 0.55, { open: 1 - clamp(Math.max(R.ex.blink || 0, R.ex.closed || 0)) });
    ctx.restore();
    ssLightPass(ctx, '#3a2a24', [{ x: 600, y: 300, r: 1100, c: '#ffe4c0', a: 0.9 }, { x: 540, y: 1100, r: 700, c: '#e8b890', a: 0.3 }]);
}, { post: { grade: 'rgba(150,90,50,0.12)', vig: 1.1 }, name: 'S09b V2 the reaction: freeze, widen, the breath, the hands' });
// ---------------------------------------------------------------- S10 · the alarm bell (14.545 – 14.773)
shot2(14.5455, 14.7727, (ctx, lt, t) => {
    const hh = ssHand(t, 4, 91), sh = 9 * Math.exp(-lt / 0.12), pulse = 0.5 + 0.5 * Math.sin(lt * 2 * Math.PI * 4.4), push = 1 + 0.05 * easeOut(clamp(lt / 0.23), 2);
    ctx.save(); ctx.translate(540 + hh.x + Math.sin(t * 90) * sh, 760 + hh.y + Math.cos(t * 77) * sh); ctx.scale(push, push); ctx.translate(-540, -760);
    const C = { f: 1000, cx: 540, hy: 900, X: 0, Y: 2.4 };
    ctx.fillStyle = lg(ctx, 0, 0, 0, 1180, [[0, '#b8a284'], [1, '#c8b494']]); ctx.fillRect(-40, -40, W + 80, 1240); ssTexZ(ctx, C, 1.2, -2, 2, 1.4, 5, 'plaster', 1.6, 'overlay', 0.6);
    ctx.fillStyle = '#6a3e1e'; ctx.fillRect(-40, 1180, W + 80, 150); ctx.fillStyle = '#d8a858'; ctx.fillRect(-40, 1180, W + 80, 10);
    ctx.fillStyle = '#6a6a40'; ctx.fillRect(-40, 1330, W + 80, H); ctx.strokeStyle = 'rgba(30,30,10,0.5)'; ctx.lineWidth = 3; for (let x = 0; x < W; x += 180) { ctx.strokeRect(x + 10, 1350, 160, 180); ctx.strokeRect(x + 10, 1550, 160, 180); }
    ctx.strokeStyle = '#8a8a8a'; ctx.lineWidth = 22; ctx.beginPath(); ctx.moveTo(470, -40); ctx.lineTo(470, 360); ctx.stroke(); ctx.strokeStyle = 'rgba(255,255,255,0.35)'; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(464, -40); ctx.lineTo(464, 360); ctx.stroke();
    ssClock(ctx, 900, 330, 150, 10.27 + (t - 5.4) / 3600, { x: -0.4 }, { sec: (t + 12) % 60 });
    ctx.fillStyle = 'rgba(0,0,0,0.3)'; ctx.beginPath(); ctx.ellipse(500, 700, 250, 250, 0, 0, TAU); ctx.filter = 'blur(20px)'; ctx.fill(); ctx.filter = 'none';
    sCBell(ctx, 470, 660, 230, t);
    // dust shaken off the bell's plate
    ctx.fillStyle = 'rgba(255,220,200,0.6)'; { const r = rngFrom(12); for (let k = 0; k < 18; k++) { const d = lt, x = 470 + (r() - 0.5) * 520, y = 420 + r() * 80 + d * d * 1800 + d * 200 * r(); ctx.fillRect(x, y, 4, 4); } }
    ctx.restore();
    ctx.save(); ctx.globalCompositeOperation = 'multiply'; ctx.fillStyle = `rgb(255,${(120 + 60 * (1 - pulse)) | 0},${(100 + 50 * (1 - pulse)) | 0})`; ctx.fillRect(0, 0, W, H); ctx.restore();
    ctx.save(); ctx.globalCompositeOperation = 'screen'; glow(ctx, 470, 660, 820, '#ff3a1a', 0.28 + 0.25 * pulse); ctx.restore();
    flash(ctx, 0.6 * Math.exp(-lt / 0.07), '255,90,60');
}, { post: { grade: 'rgba(200,40,20,0.1)', vig: 1.1 }, name: 'S10 V2 the alarm bell: the drop' });
// a 1970s electric alarm bell on the wall: the black enamel back box (four screws) on the conduit coming down from the
// ceiling (a junction collar where it enters), the red steel gong dome (its flange, a chrome centre nut), and under
// it the striker: a rod from the coil housing ending in a hammer ball that beats against the gong's lower rim at the
// 32nd-note rate (17.6 Hz: it alternates between the rim and the back position frame by frame, with a faint ghost of
// the other position), the dome shivering, small motion arcs at the strike and round the rim
function sCBell(ctx, x, y, r, t) {
    const ph = Math.max(0, t - 14.5455) * 17.6, hit = (ph % 1) < 0.5, hm = Math.floor(ph * 2) % 2, shv = hit ? 1.6 : -1.2;
    ctx.save();
    // the conduit collar and the back box
    ctx.fillStyle = lg(ctx, x - 26, 0, x + 26, 0, [[0, '#4a4a4c'], [0.45, '#b8b8bc'], [1, '#3a3a3c']]); ctx.fillRect(x - 24, y - r - 120, 48, 40);
    ctx.fillStyle = '#2a2a2c'; ctx.fillRect(x - 30, y - r - 84, 60, 10);
    const bw = r * 0.82, bt = y - r - 76, bb = y + r + 165;
    ctx.fillStyle = 'rgba(0,0,0,0.35)'; ctx.beginPath(); ctx.roundRect(x - bw + 14, bt + 16, bw * 2, bb - bt, 18); ctx.fill();
    ctx.fillStyle = lg(ctx, x - bw, 0, x + bw, 0, [[0, '#3a3a3e'], [0.3, '#5a5a60'], [1, '#1e1e22']]); ctx.beginPath(); ctx.roundRect(x - bw, bt, bw * 2, bb - bt, 18); ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.18)'; ctx.lineWidth = 3; ctx.stroke();
    for (const [sx, sy] of [[x - bw + 26, bt + 26], [x + bw - 26, bt + 26], [x - bw + 26, bb - 26], [x + bw - 26, bb - 26]]) { ctx.fillStyle = lg(ctx, sx - 9, sy - 9, sx + 9, sy + 9, [[0, '#e0e0e4'], [1, '#5a5a60']]); ctx.beginPath(); ctx.arc(sx, sy, 9, 0, TAU); ctx.fill(); ctx.strokeStyle = '#2a2a2c'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(sx - 6, sy); ctx.lineTo(sx + 6, sy); ctx.stroke(); }
    // the coil housing under the gong, and the striker rod pivoting out of it
    const hy0 = y + r - 30; ctx.fillStyle = lg(ctx, 0, hy0, 0, hy0 + 160, [[0, '#2a2a2e'], [0.5, '#4a4a50'], [1, '#161618']]); ctx.beginPath(); ctx.roundRect(x - 10, hy0, 170, 160, 12); ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.15)'; ctx.lineWidth = 2; ctx.stroke(); ctx.fillStyle = '#111114'; ctx.fillRect(x + 40, hy0 + 118, 90, 8);   // a vent slot
    const piv = [x + 118, y + r + 92], L_ = 118, head = a => [piv[0] + Math.sin(a) * L_, piv[1] - Math.cos(a) * L_], aHit = -0.72, aBack = -0.4;
    const striker = (a, alpha) => { const h = head(a); ctx.globalAlpha = alpha; ctx.strokeStyle = '#c8c8cc'; ctx.lineWidth = 10; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(piv[0], piv[1]); ctx.lineTo(h[0], h[1]); ctx.stroke();
        ctx.fillStyle = rg(ctx, h[0] - 6, h[1] - 6, 2, 22, [[0, '#ffffff'], [0.4, '#b0b0b4'], [1, '#3a3a40']]); ctx.beginPath(); ctx.arc(h[0], h[1], 20, 0, TAU); ctx.fill(); ctx.globalAlpha = 1; };
    striker(hm ? aBack : aHit, 0.28);   // the ghost of where it just was
    // the gong: a red dome, its flange, the chrome nut; shivering with each strike
    ctx.save(); ctx.translate(shv * (hm ? 1 : -1), shv * 0.5);
    ctx.fillStyle = 'rgba(0,0,0,0.4)'; ctx.beginPath(); ctx.ellipse(x + 12, y + 18, r, r * 0.98, 0, 0, TAU); ctx.fill();
    ctx.fillStyle = rg(ctx, x - r * 0.35, y - r * 0.4, r * 0.05, r * 1.15, [[0, '#ff8a70'], [0.25, '#e8261a'], [0.7, '#a80e0a'], [1, '#4a0404']]); ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill();
    ctx.strokeStyle = '#5a0606'; ctx.lineWidth = 6; ctx.stroke();
    ctx.strokeStyle = lg(ctx, x - r, y - r, x + r, y + r, [[0, '#ff9a80'], [0.5, '#c81a12'], [1, '#5a0606']]); ctx.lineWidth = 16; ctx.beginPath(); ctx.arc(x, y, r - 12, 0, TAU); ctx.stroke();   // the rolled flange
    ctx.strokeStyle = 'rgba(80,6,4,0.5)'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(x, y, r * 0.62, 0, TAU); ctx.stroke();   // the dome's turned step
    ctx.fillStyle = 'rgba(255,235,225,0.6)'; ctx.beginPath(); ctx.ellipse(x - r * 0.38, y - r * 0.45, r * 0.26, r * 0.1, -0.6, 0, TAU); ctx.fill();
    ctx.fillStyle = 'rgba(255,235,225,0.25)'; ctx.beginPath(); ctx.ellipse(x + r * 0.45, y + r * 0.4, r * 0.18, r * 0.06, -0.6, 0, TAU); ctx.fill();
    ctx.fillStyle = lg(ctx, x - 22, y - 22, x + 22, y + 22, [[0, '#ffffff'], [0.5, '#a0a0a8'], [1, '#3a3a40']]); ctx.beginPath(); for (let i = 0; i < 6; i++) { const a = i / 6 * TAU + 0.3; ctx.lineTo(x + Math.cos(a) * 24, y + Math.sin(a) * 24); } ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#2a2a30'; ctx.beginPath(); ctx.arc(x, y, 8, 0, TAU); ctx.fill();
    ctx.restore();
    striker(hm ? aHit : aBack, 1);   // the striker now (in front of the gong's lower rim)
    // the motion: arcs off the rim where the hammer beats, and the shiver lines round the dome
    const hp = head(aHit); ctx.strokeStyle = 'rgba(255,240,230,' + (hm ? 0.85 : 0.4) + ')'; ctx.lineWidth = 5; ctx.lineCap = 'round';
    for (let k = 0; k < 3; k++) { const rr = 36 + k * 22; ctx.beginPath(); ctx.arc(hp[0], hp[1], rr, Math.PI * 0.6, Math.PI * 1.05); ctx.stroke(); }
    ctx.strokeStyle = 'rgba(255,230,220,0.55)'; ctx.lineWidth = 6;
    for (const sd of [-1, 1]) for (let k = 0; k < 2; k++) { const rr = r + 30 + k * 26 + (hm ? 6 : 0); ctx.beginPath(); ctx.arc(x, y, rr, sd < 0 ? Math.PI * 0.82 : -Math.PI * 0.18, sd < 0 ? Math.PI * 1.18 : Math.PI * 0.18); ctx.stroke(); }
    ctx.restore();
}
// ---------------------------------------------------------------- S10b · her, in the alarm's red (14.773 – 15.0)
shot2(14.7727, 15.0, (ctx, lt, t) => {
    const hh = ssHand(t, 2.2, 95), pulse = 0.5 + 0.5 * Math.sin((t - 14.5455) * 2 * Math.PI * 4.4), flinch = Math.min(1, (t - 14.7727) / 0.05 + 0.6) * (1 - 0.4 * smooth(span(t, 14.86, 15.0)));
    ctx.save(); ctx.translate(hh.x + Math.sin(t * 70) * 2, hh.y); const z = 1.1; ctx.translate(540, 760); ctx.scale(z, z); ctx.translate(-540, -760);
    cvBlurLayer(ctx, 's10bbgC', 6, c => sCCrouchBg(c, t, 1));
    const s = 1.38, fx = 540, fy = 650, Lt = { x: -0.5, key: '#ff9a7a', amb: '#2a0a08', rim: '#ff6a4a', rimK: 1.4, k: 0.9 };
    const R = sCKarinReact(ctx, t, fx, fy, s, Lt, { red: 1, flinch });
    ssCatch(ctx, cvEyes(fx, fy, s, SS.karin, R.ex), s, '#ffb0a0', 0.5, { open: 1 - clamp(Math.max(R.ex.blink || 0, R.ex.closed || 0)) });
    ctx.restore();
    ssLightPass(ctx, '#3a1410', [{ x: 200, y: 200, r: 1200, c: '#ff8a6a', a: 0.65 + 0.35 * pulse }, { x: 600, y: 900, r: 700, c: '#ffb090', a: 0.25 }]);
    ctx.save(); ctx.globalCompositeOperation = 'multiply'; ctx.fillStyle = `rgb(255,${(150 + 50 * (1 - pulse)) | 0},${(130 + 40 * (1 - pulse)) | 0})`; ctx.fillRect(0, 0, W, H); ctx.restore();
}, { post: { grade: 'rgba(200,40,20,0.1)', vig: 1.1 }, name: 'S10b V2 Karin in the alarm red' });
