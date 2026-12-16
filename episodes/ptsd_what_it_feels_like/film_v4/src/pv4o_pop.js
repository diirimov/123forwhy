// ============================================================================
// PTSD V4 · the opening's polish helpers (animator "o": 0 - 14.769 s). Loaded after pv3_hands.js, before pw_war.js.
//   pv4oGuests     the background guests through the balloon pop: each one startles a beat later than the father and
//                  differently from the others, laughs it off and goes back to the party (pt_room's sprites outside it)
//   pv4oRoomBack   ptRoomBack with those guests
//   pv4oPopExtra   more burst on the pop itself: snap streaks (no flash), big near shreds, one scrap fluttering down
// Every value is a pure function of t.
// ============================================================================
'use strict';
const PV4O_POP_WIN = 2.6;   // seconds after the pop during which the guests are drawn live
// one guest painted live into a pooled canvas (pt_room's ptRoomGuestSprite without the cache), then placed like `put`
function pv4oGuestLive(ctx, i, f, dx, dy, rot) {
    const g = PT_ROOM_GUESTS[i], P = ptRoomCast()[g.id], ny = g.eye + 300 * g.s, sw = Math.ceil(1100 * g.s) + 40, top = Math.floor(g.eye - 330 * g.s) - 70, sh = 1330 - top;
    const c = pooled('pv4og' + i, sw, sh), x = c.getContext('2d');
    x.save(); x.translate(sw / 2 - g.x, -top);
    const hw = (P.female ? 272 : 318) * (P.bodyW || 1) * g.s * 0.8;
    x.fillStyle = f.bottoms; x.beginPath(); x.moveTo(g.x - hw * 0.92, ny + 430 * g.s); x.quadraticCurveTo(g.x - hw * 1.12, ny + 640 * g.s, g.x - hw * 1.1, 1340); x.lineTo(g.x + hw * 1.1, 1340); x.quadraticCurveTo(g.x + hw * 1.12, ny + 640 * g.s, g.x + hw * 0.92, ny + 430 * g.s); x.fill();
    x.save(); stFig(x, Object.assign({ P, t: 0, x: g.x, y: ny, s: g.s, breath: 0.5 }, f)); x.restore();
    if (f.gift) { PT_ROOM_ST.w = 1; x.fillStyle = 'rgba(20,8,2,0.35)'; x.fillRect(g.x - 44, ny + 478 * g.s, 96, 10); ptRoomGift(x, g.x + 3, ny + 478 * g.s, 92, 66, '#e58a3c', '#f6efe0', { pat: 'dots', top: 7 }); }
    x.restore(); x.setTransform(1, 0, 0, 1, 0, 0); x.globalCompositeOperation = 'source-atop'; x.fillStyle = 'rgba(52,24,10,0.3)'; x.fillRect(0, 0, sw, sh);
    const sg = x.createLinearGradient(0, 960 - top, 0, 1240 - top); sg.addColorStop(0, 'rgba(14,6,2,0)'); sg.addColorStop(1, 'rgba(14,6,2,0.7)'); x.fillStyle = sg; x.fillRect(0, 0, sw, sh);
    x.globalCompositeOperation = 'source-over';
    ctx.save(); ctx.translate(g.x + dx, 1300 + dy); ctx.rotate(rot); ctx.drawImage(c, 0, 0, sw, sh, -sw / 2, top - 1300, sw, sh); ctx.restore();
}
// the startle of a bystander: d = her/his own reaction time. fl: the jump (0..1, fast up, gone in ~0.3 s), hold: caught by
// it (hands stop), L: laughing it off, out: back to the party
function pv4oReact(tau, d, o = {}) {
    const a = tau - d, fl = a <= 0 ? 0 : hit(a, 0, o.atk ?? 0.035, o.rel ?? 0.2) / 0.62, out = smooth(clamp((a - (o.end ?? 1.5)) / 0.7));
    return { a, fl: clamp(fl, 0, 1.2), hold: smooth(clamp(a / 0.06)) * (1 - out), L: smooth(clamp((a - (o.laugh ?? 0.3)) / 0.25)) * (1 - out), out,
        blink: a > 0.01 && a < (o.bl ?? 0.14) ? 1 : 0 };
}
const pv4oMixA = (A, B, u) => [lerp(A[0], B[0], u), lerp(A[1], B[1], u)];
function pv4oGuests(ctx, t, popT) {
    const tau = t - popT;
    if (tau < 0.04 || tau > PV4O_POP_WIN) { ptRoomGuests(ctx, t, true); return; }
    const LtR = AZ_LT.gold, LtL = AZ_LT.goldL;
    // --- gran (far left): a little jump with the present in her hands, "oh!", then she shakes her head, smiling
    { const R = pv4oReact(tau, 0.2, { laugh: 0.4, end: 1.7 }), sway = Math.sin(t * 0.62 + 0.4), bl = ptRoomBlink(t, 3.1) ? 1 : 0, shk = R.L * Math.sin(R.a * 9) * Math.exp(-Math.max(0, R.a - 0.5) / 0.5);
      pv4oGuestLive(ctx, 0, { bottoms: '#3a3046', gift: true, Lt: LtR, twist: 0.26, shrugL: 0.7 * R.fl, shrugR: 0.6 * R.fl,
        ex: { smile: lerp(0.8, 0.15, R.hold * (1 - R.L)) + 0.15 * R.L, cheek: 0.6 * (1 - R.hold) + 0.7 * R.L, squint: 0.35 * (1 - R.hold) + 0.4 * R.L, browUp: 0.2 + 0.7 * R.hold * (1 - 0.6 * R.L), jaw: 0.32 * R.hold * (1 - R.L) + 0.16 * R.L,
            wide: 0.5 * R.hold * (1 - R.L), yaw: 0.3 + 0.12 * R.hold + 0.07 * shk, lookX: 0.35 + 0.2 * R.hold, lookY: -0.45 * R.hold * (1 - 0.5 * R.L), pitch: -0.07 * R.hold, blink: Math.max(bl, R.blink) },
        armL: { hand: [-58, 402 - 14 * R.fl], elbow: [-250 - 10 * R.fl, 334], ang: 0.2, curl: [0.7, 0.75, 0.8, 0.8], tcurl: 0.6 }, armR: { hand: [60, 410 - 14 * R.fl], elbow: [240 + 10 * R.fl, 344], ang: Math.PI - 0.2, curl: [0.7, 0.75, 0.8, 0.8], tcurl: 0.6 } },
        7 * sway, 2 * Math.sin(t * 1.24) - 9 * R.fl, 0.014 * sway); }
    // --- the uncle: his head snaps round to the noise, brows up, a beat; then a grin, and he turns to the woman beside him
    { const R = pv4oReact(tau, 0.15, { laugh: 0.42, end: 1.6, rel: 0.16 }), nod = Math.exp(-ptRoomBeatPh(t, 0.03, 1) * 5) * (1 - R.hold), turn = Math.sin(t * 0.43 + 2.1), tq = turn, lg2 = Math.pow(clamp(0.5 - 0.5 * tq), 2) * (1 - R.hold) + 0.8 * R.L;
      const look = R.hold * (1 - 0.7 * R.L);
      // (pt_room V4: he holds a mug at his belly in his right hand; it jumps with him and shakes a little as he laughs)
      const MG = ptRoomMugArm(0), mdy = -26 * R.fl + 2.5 * R.L * Math.sin(R.a * 21);
      pv4oGuestLive(ctx, 1, { bottoms: '#2c2a30', Lt: LtL, twist: -0.2 + 0.14 * tq * (1 - R.hold) - 0.1 * look, lean: 0, shrugL: 0.45 * R.fl, shrugR: 0.5 * R.fl,
        ex: { smile: (0.55 + 0.35 * lg2) * (1 - 0.8 * look), cheek: (0.45 + 0.35 * lg2) * (1 - look), jaw: 0.26 * lg2 + 0.14 * look, squint: (0.2 + 0.3 * lg2) * (1 - look), browUp: 0.15 + 0.7 * look, wide: 0.4 * look,
            yaw: lerp(-0.3 + 0.24 * tq, -0.6, look), lookX: lerp(-0.3 + 0.2 * tq, -0.7, look), lookY: lerp(0.2, -0.1, look), pitch: -0.04 * look, blink: R.blink },
        armL: { hand: [-262 + 8 * tq, 560 - 30 * R.fl], ang: 1.72, curl: [0.4, 0.45, 0.5, 0.5].map(c => c + 0.3 * R.hold), tcurl: 0.3 }, armR: Object.assign({}, MG.arm, { hand: [MG.arm.hand[0], MG.arm.hand[1] + mdy] }), preArms: c => ptRoomCup(c, 130, 350 + mdy, 0.1 * R.fl - 0.05 * R.L * Math.sin(R.a * 21)) },
        5 * Math.sin(t * 0.5 + 2) - 6 * look, 5 * nod - 6 * R.fl + 2.5 * R.L * Math.sin(R.a * 21), 0.008 * turn - 0.006 - 0.012 * look); }
    // --- the aunt: caught mid-clap, her hands fly apart and her shoulders jump, eyes shut; then she laughs, a hand on her chest
    { const R = pv4oReact(tau, 0.09, { laugh: 0.3, end: 1.45 }), open0 = Math.pow(0.5 - 0.5 * Math.cos(TAU * ptRoomBeatPh(t, 0.19, 1)), 0.8), sway = Math.sin(t * 0.95 + 1.3);
      const open = lerp(open0, 1, R.hold), C = ptRoomClap(0.15 + 0.85 * open + 0.35 * R.fl, 350 - 46 * R.fl, 1), ch = smooth(clamp((R.a - 0.34) / 0.22)) * (1 - R.out), lb = R.L * Math.sin(R.a * 27);
      C.armR.hand = pv4oMixA(C.armR.hand, [36, 318 + 5 * lb], ch); C.armR.elbow = pv4oMixA(C.armR.elbow, [236, 452], ch); C.armR.ang = lerp(C.armR.ang, Math.PI + 0.5, ch); C.armR.curl = [0.3, 0.32, 0.36, 0.4]; C.armR.tcurl = 0.3;
      C.armL.hand = pv4oMixA(C.armL.hand, [-196, 520], ch * 0.85); C.armL.elbow = pv4oMixA(C.armL.elbow, [-268, 420], ch * 0.85); C.armL.ang = lerp(C.armL.ang, 1.5, ch * 0.85);
      pv4oGuestLive(ctx, 2, Object.assign({ bottoms: '#4a3a2c', Lt: LtL, twist: -0.12 - 0.08 * R.hold, shrugL: 0.9 * R.fl + 0.12 * lb, shrugR: 1.0 * R.fl + 0.12 * lb,
        ex: { smile: lerp(0.6, 0.05, R.hold * (1 - R.L)) + 0.35 * R.L, cheek: 0.5 * (1 - R.hold) + 0.75 * R.L, jaw: 0.04 + 0.14 * open0 * (1 - R.hold) + 0.3 * R.hold * (1 - R.L) + (0.3 + 0.08 * lb) * R.L, squint: 0.25 * (1 - R.hold) + 0.55 * R.L,
            browUp: 0.3 + 0.6 * R.hold * (1 - 0.5 * R.L), browIn: 0.3 * R.fl, yaw: -0.16 - 0.3 * R.hold * (1 - 0.5 * R.L), lookX: -0.25 - 0.4 * R.hold * (1 - 0.5 * R.L), lookY: 0.25 - 0.6 * R.hold * (1 - 0.6 * R.L), pitch: 0.05 * R.fl - 0.05 * R.L, roll: -0.05 * R.L, blink: R.blink } }, C),
        9 * sway * (1 - 0.6 * R.hold) + 5 * R.fl, 3 * Math.cos(t * 1.9 + 1) - 10 * R.fl + 3 * lb, 0.02 * sway * (1 - R.hold) + 0.02 * R.fl); }
    // --- the boy: he loves it; a high hop, both arms up
    { const R = pv4oReact(tau, 0.06, { laugh: 0.12, end: 1.3 }), hop = Math.abs(Math.sin(Math.PI * ptRoomBeatPh(t, 0.27, 2))) * (1 - R.hold), open = 0.5 - 0.5 * Math.cos(TAU * ptRoomBeatPh(t, 0.08, 0.5));
      const C = ptRoomClap(0.1 + 0.9 * open, 330, 0.9), up = R.L, j = Math.abs(Math.sin(R.a * 7.5)) * R.L;
      C.armL.hand = pv4oMixA(C.armL.hand, [-250, -210], up); C.armL.elbow = pv4oMixA(C.armL.elbow, [-330, 60], up); C.armR.hand = pv4oMixA(C.armR.hand, [262, -190], up); C.armR.elbow = pv4oMixA(C.armR.elbow, [336, 70], up);
      pv4oGuestLive(ctx, 3, Object.assign({ bottoms: '#33405a', Lt: LtL, twist: 0.06 - 0.12 * R.hold,
        ex: { smile: 0.95, cheek: 0.8, jaw: 0.24 + 0.12 * open + 0.2 * R.hold, squint: 0.3, browUp: 0.45 + 0.4 * R.hold, yaw: 0.12 - 0.4 * R.hold, lookX: 0.2 - 0.7 * R.hold, lookY: -0.1 - 0.3 * R.hold, blink: R.blink } }, C),
        6 * Math.sin(t * 1.3), -13 * hop - 20 * R.fl - 16 * j, 0.035 * Math.sin(t * 1.3 + 0.5)); }
}
function pv4oRoomBack(ctx, t, o = {}) {
    const popT = o.popT ?? 1e9;
    if (o.guests === false || t - popT < 0.04 || t - popT > PV4O_POP_WIN) { ptRoomBack(ctx, t, o); return; }
    ptRoomBack(ctx, t, Object.assign({}, o, { guests: false })); pv4oGuests(ctx, t, popT);
}
// a torn scrap of red rubber: centre, size, rotation, flip (tumble) -1..1
function pv4oScrap(ctx, x, y, sz, rot, flip, seed, a = 1) {
    const c = PT_RED_COL, q = rngFrom(700 + seed), n = 7;
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(1, 0.3 + 0.7 * Math.abs(flip)); ctx.globalAlpha *= a; ctx.lineJoin = 'round';
    ctx.beginPath(); for (let k = 0; k < n; k++) { const pa = k / n * TAU, rr = sz * (0.6 + 0.7 * q()) * (k % 2 ? 0.62 : 1.2), X = Math.cos(pa) * rr * 1.5, Y = Math.sin(pa) * rr * 0.8; k ? ctx.quadraticCurveTo(Math.cos(pa - 0.45) * rr * 0.55, Math.sin(pa - 0.45) * rr * 0.3, X, Y) : ctx.moveTo(X, Y); }
    ctx.closePath(); ctx.fillStyle = flip < 0 ? ptRoomSh(c, 0.4) : ptRoomC(c); ctx.fill(); ctx.strokeStyle = ptRoomSh(c, 0.65, 0.9); ctx.lineWidth = Math.max(1.5, sz * 0.07); ctx.stroke();
    ctx.strokeStyle = ptRoomTi(c, 0.5, 0.7); ctx.lineWidth = Math.max(1.5, sz * 0.09); ctx.beginPath(); ctx.moveTo(-sz * 0.9, -sz * 0.1); ctx.quadraticCurveTo(0, -sz * 0.4, sz * 0.8, -sz * 0.05); ctx.stroke();
    ctx.restore();
}
// more burst, in the room's world units (the same layer as ptBalloonPop): on the pop frame the skin snaps into long
// whipping strips with short cream "snap" streaks (thin lines, 3 frames, no flash); then nothing but the falling scraps
function pv4oPopExtra(ctx, t, tPop, o = {}) {
    const tau = t - tPop; if (tau < 0 || tau > 1.6) return; const x = PT_RED.x, y = PT_RED.y, r = PT_RED.r;
    ctx.save(); ctx.lineCap = 'round';
    if (tau < 0.075) {   // the snap: streaks of air and talc thrown out from the skin
        const u = tau / 0.075, n = 22;
        for (let i = 0; i < n; i++) { const a = i / n * TAU + hash(i * 3.7) * 0.25, r0 = r * (0.95 + 0.5 * u + 0.3 * hash(i * 5.1)), r1 = r0 + r * (0.5 + 1.5 * hash(i * 7.3)) * (0.35 + u);
            ctx.strokeStyle = col('#fff2dc', (0.75 - 0.5 * hash(i * 2.2)) * (1 - u * u)); ctx.lineWidth = 2 + 3.5 * hash(i * 9.4);
            ctx.beginPath(); ctx.moveTo(x + Math.cos(a) * r0, y + Math.sin(a) * r0 * 1.12); ctx.lineTo(x + Math.cos(a) * r1, y + Math.sin(a) * r1 * 1.12); ctx.stroke(); }
    }
    ctx.restore();
}
// after the table: one scrap flutters down toward the cloth
// (where the father's hand will find it later)
function pv4oPopNear(ctx, t, tPop, src, land) {
    const tau = t - tPop; if (tau < 0.02) return;
    ctx.save();
    // the one scrap that drifts down: a falling leaf (side slips, tumbling), landing at `land` about 1.25 s after the pop
    { const T = 1.25, u = clamp(tau / T), e = u * u * (3 - 2 * u), sl = Math.sin(u * Math.PI * 3.2) * 46 * (1 - u), x0 = lerp(src[0] + 120, land[0], Math.pow(u, 0.6)), y0 = lerp(src[1] - 40, land[1], e * e * 0.35 + u * 0.65);
      const lie = smooth(clamp((u - 0.9) / 0.1)), rot = lerp(0.6 + Math.sin(u * 13) * 0.7, -0.15, lie), flip = lerp(Math.cos(u * 21), 0.42, lie);
      if (lie > 0.5) { ctx.fillStyle = `rgba(40,16,6,${0.3 * lie})`; ctx.beginPath(); ctx.ellipse(land[0] + 3, land[1] + 5, 30, 7, 0, 0, TAU); ctx.fill(); }
      pv4oScrap(ctx, x0 + sl, y0, 20, rot, flip, 77, clamp(tau / 0.08)); }
    ctx.restore();
}

// a clenched fist seen from the back of the hand (knuckles forward, the thumb locked across the fingers): for a hand held
// up in front of the body, where the side-view hand rig cannot go. Origin = the wrist, the fist grows along `ang`;
// k = its size (1 = an adult hand beside a stFig head), S = skin, o.grip 0..1 (white knuckles), o.thumb: -1/+1 side
function pv4oFist(ctx, x, y, ang, k, S, o = {}) {
    const g = clamp(o.grip ?? 0.6), sd = o.thumb ?? 1, INK = '#3a2216';
    ctx.save(); ctx.translate(x, y); ctx.rotate(ang + Math.PI / 2); ctx.scale(k * sd, k * (o.len ?? 0.84)); ctx.lineJoin = 'round'; ctx.lineCap = 'round';
    const KN = [[-36, -88, 14.5], [-13, -96, 16], [11, -95, 15.5], [33, -86, 13.5]];
    const body = () => { ctx.beginPath(); ctx.moveTo(-27, 6); ctx.bezierCurveTo(-34, -20, -50, -52, -49, -84); ctx.quadraticCurveTo(-48, -102, -36, -103); ctx.quadraticCurveTo(-25, -108, -13, -112); ctx.quadraticCurveTo(0, -114, 11, -111); ctx.quadraticCurveTo(24, -108, 33, -100);
        ctx.quadraticCurveTo(47, -96, 47, -80); ctx.bezierCurveTo(48, -50, 34, -20, 28, 6); ctx.closePath(); };
    // the curled fingers under the knuckles (their first joints, seen end-on) and the thumb across them
    ctx.fillStyle = INK; for (const q of KN) { ctx.beginPath(); ctx.ellipse(q[0] * 0.96, q[1] + 30, q[2] + 2.5, 21, 0, 0, TAU); ctx.fill(); }
    ctx.fillStyle = pwHex(S.base, S.dark, 0.3); for (const q of KN) { ctx.beginPath(); ctx.ellipse(q[0] * 0.96, q[1] + 30, q[2], 18.5, 0, 0, TAU); ctx.fill(); }
    ctx.strokeStyle = INK; ctx.lineWidth = 5; body(); ctx.stroke();
    ctx.fillStyle = lg(ctx, -50, -100, 46, 0, [[0, pwHex(S.base, S.dark, 0.22)], [0.45, S.base], [1, pwHex(S.light, S.base, 0.45)]]); body(); ctx.fill();
    ctx.save(); body(); ctx.clip();
    // knuckles: lit caps (paler as he squeezes), the dips between them, the tendons running back to the wrist
    for (const q of KN) { ctx.fillStyle = rg(ctx, q[0], q[1] + 3, 1, q[2] * 1.25, [[0, col(pwHex(S.light, '#ffffff', 0.35 * g), 0.75)], [0.6, col(S.light, 0.3)], [1, col(S.light, 0)]]); ctx.beginPath(); ctx.arc(q[0], q[1] + 3, q[2] * 1.3, 0, TAU); ctx.fill();
        ctx.strokeStyle = col(S.dark, 0.32); ctx.lineWidth = 1.8; ctx.beginPath(); ctx.arc(q[0], q[1] + 9, q[2] * 0.8, Math.PI * 0.15, Math.PI * 0.85); ctx.stroke();
        ctx.strokeStyle = col(S.light, 0.16); ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(q[0], q[1] + 18); ctx.quadraticCurveTo(q[0] * 0.6, -40, q[0] * 0.3, -6); ctx.stroke(); }
    for (let i = 0; i < 3; i++) { ctx.fillStyle = col(S.dark, 0.3); ctx.beginPath(); ctx.ellipse((KN[i][0] + KN[i + 1][0]) / 2, (KN[i][1] + KN[i + 1][1]) / 2 + 6, 2.6, 8, 0, 0, TAU); ctx.fill(); }
    ctx.fillStyle = lg(ctx, -50, 0, -18, 0, [[0, col(S.dark, 0.3)], [1, col(S.dark, 0)]]); ctx.fillRect(-60, -120, 50, 130);
    ctx.restore();
    // the thumb: from the base of the hand up along the index side, bent across the front of the fingers
    const T = [[30, -14], [50, -46], [44, -78], [26, -90]], tw = [34, 27, 23, 20];
    ctx.fillStyle = INK; for (let j = 0; j < 3; j++) { b5Cap(ctx, T[j][0], T[j][1], tw[j] / 2, T[j + 1][0], T[j + 1][1], tw[j + 1] / 2, 2.4); ctx.fill(); }
    ctx.fillStyle = lg(ctx, 26, -90, 52, -20, [[0, pwHex(S.light, S.base, 0.4)], [1, S.base]]); for (let j = 0; j < 3; j++) { b5Cap(ctx, T[j][0], T[j][1], tw[j] / 2, T[j + 1][0], T[j + 1][1], tw[j + 1] / 2); ctx.fill(); }
    ctx.strokeStyle = col(S.dark, 0.4); ctx.lineWidth = 1.7; ctx.beginPath(); ctx.moveTo(38, -70); ctx.lineTo(53, -76); ctx.stroke();
    pwNail(ctx, S, 33, -86, -2.5, 6, 7);
    ctx.restore();
}
// an arm option for st2Arm that ends in that fist (the wrist stays in line with the forearm, bent at most a little)
function pv4oFistArm(S, a, o = {}) { return Object.assign({}, a, { custom: (ctx, g, jx, jy) => pv4oFist3(ctx, g.wx + jx, g.wy + jy, g.fa + (o.flex || 0), o.k ?? 0.92, S, o), tremor: o.tremor || 0 }); }
// round 2: the fist is the articulated 3D hand (four knuckles, folded finger segments, the thumb across the fingers), seen
// three-quarter from the front (default: the folded fingers and the thumb toward us, knuckles on top); o.mirror = a left hand, o.roll / o.pitch turn it, o.band = { t } a hint of the faded wristband
function pv4oFist3(ctx, x, y, ang, k, S, o = {}) {
    const K = 11.2 * k, g = clamp(o.grip ?? 0.6), ux = Math.cos(ang), uy = Math.sin(ang);
    pv4oHand3(ctx, x - ux * 20 * k, y - uy * 20 * k, K, { fa: ang, roll: o.roll ?? 2.8, pitch: o.pitch ?? 0.55, mirror: !!o.mirror, H: pv4oFistPose(g), skin: S, light: o.light,
        h: { tendons: 0.6 * g, forearm: { elbow: [-ux * 20, uy * 20, 0], len: o.fl ?? 0.03, r0: 2.75, r1: 2.8 } } });
    // the band sits on the wrist itself, between the cuff and the heel of the hand
    if (o.band) pwWristband(ctx, x - ux * 25 * k, y - uy * 25 * k, 64 * k, ang, { t: o.band.t, dust: 0.6, knot: o.band.knot ?? 0.4, len: 0.3 });
}

// ============================================================================ round 2: articulated hands (the pv3_hands.js 3D rig) at a 2D wrist
// pv4oHand3(ctx, x, y, k, o): wrist at (x, y) in the current space, k = px per cm. o.fa = screen angle of the hand's long axis
// (wrist -> knuckles), o.roll = turn about that axis (0: the back of the hand faces us; + turns the thumb side toward us for
// a right hand), o.pitch = knuckles tipped toward the lens, o.mirror = a left hand, o.H = pwH3Pose, o.pre(V, PL) drawn first
// (what the hand holds, behind it), o.post(V, PL) after. Returns { V, PL }.
function pv4oHandPL(k, o = {}) {
    const fa = o.fa ?? -Math.PI / 2, cp = Math.cos(o.pitch || 0), sp = Math.sin(o.pitch || 0), cr = Math.cos(o.roll || 0), sr = Math.sin(o.roll || 0);
    const F = [Math.cos(fa) * cp, -Math.sin(fa) * cp, sp], B0 = [-Math.cos(fa) * sp, Math.sin(fa) * sp, cp];
    const N = [F[1] * B0[2] - F[2] * B0[1], F[2] * B0[0] - F[0] * B0[2], F[0] * B0[1] - F[1] * B0[0]];
    const B = [0, 1, 2].map(i => cr * B0[i] + sr * N[i]), T = [B[1] * F[2] - B[2] * F[1], B[2] * F[0] - B[0] * F[2], B[0] * F[1] - B[1] * F[0]];
    const V = azbView({ az: 0, el: 0, f: 60, s: k, x: 540, y: 540 });
    return { V, PL: pwH3Place(V, { at: [0, 0, 0], base: [[F[0], T[0], B[0]], [F[1], T[1], B[1]], [F[2], T[2], B[2]]], mirror: !!o.mirror }) };
}
// o.anchor = a point of the hand (hand cm: x along the fingers from the wrist, y to the thumb side, z to the back) that is
// put at (x, y) instead of the wrist
function pv4oHand3(ctx, x, y, k, o = {}) {
    const { V, PL } = pv4oHandPL(k, o), q = o.anchor ? PL.P(o.anchor) : [540, 540];
    ctx.save(); ctx.translate(x - q[0], y - q[1]);
    if (o.pre) o.pre(V, PL);
    // o.cut (cm): everything of the hand nearer the elbow than that (along the screen direction fa from the wrist) is left out,
    // so a foreshortened hand meets the 2D forearm that is already drawn, without a second wrist
    if (o.cut !== undefined) { const w = PL.P([0, 0, 0]), ux = Math.cos(o.fa), uy = Math.sin(o.fa), cx = w[0] + ux * o.cut * k, cy = w[1] + uy * o.cut * k, R = 900;
        ctx.beginPath(); ctx.moveTo(cx - uy * R, cy + ux * R); ctx.lineTo(cx - uy * R + ux * R, cy + ux * R + uy * R); ctx.lineTo(cx + uy * R + ux * R, cy - ux * R + uy * R); ctx.lineTo(cx + uy * R, cy - ux * R); ctx.closePath(); ctx.clip(); }
    pv3HandDraw(ctx, V, { H: o.H, PL }, Object.assign({ skin: o.skin, rim: o.rim || '#ffe0b0', light: o.light || [-0.5, -0.85] }, o.h || {}));
    if (o.post) o.post(V, PL);
    ctx.restore();
    return { V, PL };
}
// ---- an overhand grip on a bar that lies along the forearm's screen direction: the forearm comes toward the lens a little
// (pitch), the back of the hand is up, the knuckles face us, the four fingers come over the top of the bar and down its
// near face, the thumb is underneath. sd = +1: a right hand pointing along fa (thumb toward the far end of the bar),
// -1: a left hand. PV4O_TUN = the middle of the tunnel the fingers make (hand cm).
const PV4O_TUN = [6.6, 0.3, -2.0], PV4O_GRIP_PITCH = 1.0;
function pv4oGripO(fa, sd, K) { return { fa, pitch: PV4O_GRIP_PITCH, roll: -sd * Math.PI / 2, mirror: sd < 0 }; }
// from the tunnel (the grip point on the bar) back to the hand's wrist, on screen (units of K)
function pv4oGripWrist(gx, gy, fa, sd, K) { const { PL } = pv4oHandPL(K, pv4oGripO(fa, sd, K)), q = PL.P(PV4O_TUN), w = PL.P([0, 0, 0]); return [gx + w[0] - q[0], gy + w[1] - q[1]]; }
function pv4oGripPose(c) { const L = (a, b) => lerp(a, b, clamp(c));   // c: 0 open .. 1 closed round the bar; the thumb lies along the bar's near face
    return pwH3Pose({ flex: [0, 1, 2, 3].map(i => [L(0.25, 1.0 + 0.03 * i), L(0.3, 1.6 + 0.03 * i), L(0.18, 1.0)]), spread: L(0.06, -0.06), th: { abd: L(0.55, 0.3), flex: [0.1, L(0.25, 0.2), 0.2], palm: L(0.4, 0.15) } }); }
function pv4oGrip(ctx, gx, gy, K, o = {}) {
    return pv4oHand3(ctx, gx, gy, K, Object.assign(pv4oGripO(o.fa, o.sd, K), { anchor: PV4O_TUN, H: pv4oGripPose(o.close ?? 1), skin: o.skin, light: o.light,
        cut: o.cut, h: { tendons: 0.5 * (o.close ?? 1) } }));
}
// a clenched fist: g 0 (loose) .. 1 (white-knuckled)
function pv4oFistPose(g = 1) { const q = 0.82 + 0.18 * g;
    return pwH3Pose({ flex: [[1.28, 1.5, 0.95], [1.34, 1.55, 0.95], [1.36, 1.55, 0.95], [1.32, 1.5, 0.9]].map(f => f.map(v => v * q)), spread: -0.06, th: { abd: 0.1, flex: [0.6, 0.8, 0.5], palm: 1.0 } }); }   // the thumb folded in front of the curled index and middle fingers
