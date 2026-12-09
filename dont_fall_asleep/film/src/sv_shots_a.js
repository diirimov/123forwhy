// ============================================================================
// THE SLEEPING VILLAGE · shots 0 – 13.7 s: the tea hook, the cup, the rapid cuts, the title over Kalachi, the street.
// shot(a, b, fn(ctx, lt, t, dur), {post}); lt = local time, t = film time. Times come from the V2 beat map:
//   0.000 first dombra stroke · 0.321 leap to A · 0.857 / 1.500 / 1.714 / 2.036 accents · 2.571 roll + accent
//   2.625 – 3.375 dauylpaz 16ths · 3.429 DROP (impact + crash) · 5.143 answer bar · 6.429 roll · 6.857 higher call
//   7.179 hook peak · 13.286 fill · 13.714 VARIATIONS impact
// ============================================================================
'use strict';
const BOLAT = SV_PERS.bolat;
const T_SLIP = 1.5, T_CUP = 1.7143, T_HEAD = 2.5714;
// Bolat's drowsiness through the hook (0 awake .. 1 asleep): heavy from frame 0, a lid drop on the leap (0.321),
// a jolt awake on 0.857 (he catches himself), then he goes under
function bolatK(t) {
    let k = lerp(0.5, 0.58, smooth(t / 0.32));
    k += 0.18 * svStep(t, 0.3214, 0.1, 0.1);
    const jolt = svHit(t, 0.8571, 0.18) * (t >= 0.8571 ? 1 : 0);
    k -= 0.5 * clamp((t - 0.8571) / 0.05) * (t < 1.0 ? 1 : Math.exp(-(t - 1.0) / 0.12));
    k += 0.3 * smooth(span(t, 1.05, 1.5)) + 0.25 * smooth(span(t, 1.5, 2.2));
    return { k: clamp(k, 0, 1), jolt };
}
// the face through the hook: a real micro-sleep, not a cartoon yawn. The lids sink on the leap (0.321) and the head dips;
// he blinks hard and lifts the brows to fight it; on 0.857 he jerks awake (eyes wide, a double blink, a glance away);
// then he goes under for good: one lid leads the other, the eyes drift up and unfocus, the brows give up, the jaw
// slackens, the head lolls to the side with its own weight and the shoulders sink.
function bolatEx(t) {
    const { k, jolt } = bolatK(t), under = smooth(span(t, 1.02, 1.5)), dip = svStep(t, 0.3214, 0.14, 0.15) * (1 - clamp((t - 0.8571) / 0.06));
    const ex = svSleepEx(k, t, TT_EX.neutral, { jolt });
    // blinks: a slow heavy one at 0.62, a double one after the jolt
    const bl = (c, w) => Math.max(0, 1 - Math.abs(t - c) / w);
    ex.blink = clamp(Math.max(bl(0.64, 0.09) * 0.9, bl(0.93, 0.035), bl(1.01, 0.035)));
    ex.browUp = clamp((ex.browUp || 0) + 0.35 * dip + 0.55 * jolt - 0.4 * under); ex.browIn = clamp((ex.browIn || 0) + 0.2 * dip + 0.25 * jolt);
    ex.wide = 0.45 * jolt; ex.browKick = 0.6 * svHit(t, 0.8571, 0.1);
    ex.lookX = 0.1 + 0.35 * jolt * (t > 0.9 ? 1 : 0) - 0.08 * under; ex.lookY = (ex.lookY || 0) - 0.5 * under * (1 - smooth(span(t, 1.35, 1.5)));
    const o = ex.open ?? 1; ex.openL = o * (1 - 0.2 * under); ex.openR = o * (1 + 0.08 * under);
    ex.jaw = (ex.jaw || 0) + 0.12 * under + 0.03 * dip; ex.press = 0.15 * jolt; ex.asym = 0.25 * under; ex.pallor = 0.15 + 0.2 * under;
    ex.breath = Math.sin(t * 2.4) * (1 - under) * 0.5; ex.hairLag = -0.6 * svHit(t, 0.8571, 0.12) + 0.4 * svHit(t, 0.3214, 0.15);
    ex.yaw = 0.2 - 0.12 * jolt + 0.05 * under; ex.roll = 0.04 * dip - 0.05 * jolt + 0.2 * easeIn(under, 1.8); ex.pitch = (ex.pitch || 0) + 0.1 * dip;
    ex.shoulders = -0.25 * jolt + 0.35 * under;
    const nod = 34 * dip + 40 * smooth(k) - 30 * jolt + 70 * easeIn(under, 2) + 5 * Math.sin(t * 2.1);
    return { ex, nod, under, slump: under - 0.4 * jolt, sway: 24 * easeIn(under, 2) };
}
// ---------------------------------------------------------------- A · 0 – 1.5: Bolat with his tea, the lids falling
shot(0, 1.5, (ctx, lt, t, dur) => {
    const u = lt / dur, cam = { x: 30 - 26 * u, y: 30, z: 1.1 + 0.08 * easeInOut(u, 2), r: 0 };
    soft(ctx, 'kA', 2, c => svKitchen(c, t, cam, { clock0: 7.2 * 3600 }));
    const { k, jolt } = bolatK(t), B = bolatEx(t), ex = B.ex, nod = B.nod;
    L(ctx, cam, 1, () => {
        // he sits behind the table; the tea comes down from his lips to the table edge, the hand slackening
        const hx = 470, hy = 720 + nod;
        svHead(ctx, hx + B.sway, hy, 1.0, BOLAT, ex, LT_KIT, t);
        svTable(ctx, t, -160, 1240, 1290, 1640);
        svTeapot(ctx, 140, 1420, 0.9, t); svSteam(ctx, t, -30, 1290, 0.8, 0.2, 4);
        svBaursak(ctx, 960, 1470, 0.9);
        // the piala: at his lips at t=0, lowered on the first beats, then sagging and tilting in his loosening grip
        const down = smooth(span(t, 0.05, 0.6)), sag = smooth(span(t, 1.05, 1.5)) - 0.6 * jolt;
        const px = lerp(560, 690, down) + 20 * sag, py = lerp(1010, 1300, down) + 40 * sag + nod * 0.4, tilt = -0.05 + 0.32 * sag + Math.sin(t * 9) * 0.02 * k;
        const shN = [hx + 290 + B.sway, hy + 360 + B.slump * 30], shF = [hx - 270 + B.sway, hy + 370 + B.slump * 34];
        svArmIK(ctx, shF, [300 - 14 * B.under, 1450 + nod * 0.2 + 16 * B.under], 1, 1, BOLAT.skin, LT_KIT, { curl: lerp(0.5, 0.22, B.under) + 0.2 * jolt, spread: 0.1 + 0.12 * B.under, sleeve: BOLAT.plaid[0], plaid: '#2a2a3a', side: -1, wrist: -0.3 });
        svArmIK(ctx, shN, [px + 30, py + 30], 1, -1, BOLAT.skin, LT_KIT, { curl: lerp(0.62, 0.3, sag) + 0.15 * jolt, spread: 0.05 + 0.1 * sag, sleeve: BOLAT.plaid[0], plaid: '#2a2a3a', wrist: 0.5 - 0.4 * down });
        svPiala(ctx, px, py, 1.15, tilt, 0.85);
        if (down < 0.3) svSteam(ctx, t, px, py - 90, 0.6, 0.25, 3);
    });
}, { post: { grade: 'rgba(60,84,120,0.2)' }, name: 'A tea: the lids fall' });
// ---------------------------------------------------------------- B · 1.500 – 1.650: ECU, the fingers let go
shot(1.5, 1.65, (ctx, lt, t, dur) => {
    soft(ctx, 'kB', 8, c => { c.fillStyle = '#4a7068'; c.fillRect(0, 0, W, H); svKitchen(c, t, { x: 260, y: 420, z: 1.9, r: 0 }); c.fillStyle = 'rgba(0,0,0,0.25)'; c.fillRect(0, 0, W, H); });
    ctx.save(); ctx.translate(0, -120); svTable(ctx, t, -600, 1700, 1320, 2100, { seed: 7 }); ctx.restore();
    const slip = easeIn(span(t, 1.5, 1.66), 2), sh = [1300, 260];
    const hx = 640 - 30 * slip, hy = 1010 + 30 * slip, px = hx - 120 - 80 * slip, py = hy + 60 + 520 * slip * slip, rot = 0.25 + 1.3 * slip;
    const piala = () => svPiala(ctx, px, py, 3.4, rot, 0.85 - 0.5 * slip);
    if (slip < 0.35) piala();
    svArmIK(ctx, sh, [hx, hy], 2.2, -1, BOLAT.skin, LT_KIT, { curl: lerp(0.5, 0.06, slip), spread: 0.05 + 0.25 * slip, sleeve: BOLAT.plaid[0], plaid: '#2a2a3a', wrist: -0.4 - 0.3 * slip, wiggle: [0.1 * slip, -0.1 * slip, 0.15 * slip, 0] });
    if (slip >= 0.35) piala();
    // tea leaves the rim as it tips
    if (slip > 0.05) { const r = rngFrom(Math.floor(t * 60)); ctx.fillStyle = 'rgba(190,140,90,0.8)'; for (let k = 0; k < 10; k++) { ellipse(ctx, px - 150 + r() * 120, py - 220 + r() * 160 + 300 * slip, 8 + r() * 8, 12 + r() * 10); ctx.fill(); } }
}, { post: { grade: 'rgba(60,84,120,0.2)' }, name: 'B ECU: the fingers let go' });
// ---------------------------------------------------------------- C · 1.650 – 2.732: table level. The piala strikes on
// 1.714, bounces on the 16ths, tips and rolls; tea spreads over the oilcloth. Behind it, out of focus, Bolat folds
// forward; focus racks to him as his head lands on the table on the 2.571 accent (everything on the table jumps).
const C_YH = 700, C_Y1 = 2500, C_CX = 540, C_WN = 2600, C_ZF = 5;
function cPlane() { const src = svCache('oil_src', 1400, 1800, (x, w, h) => svOilcloth(x, 0, 0, w, h, 11)); return svPlane('table', src, C_CX, C_YH, C_Y1, C_WN, C_ZF); }
const cTP = (px, z) => svTP(C_CX, C_YH, C_Y1, px, z, C_ZF);
function bolatFall(t) {   // a hip-pivoted forward fold: shoulders, torso foreshortening, head lag, contact
    // 1.65-2.0 he sags (shoulders sink, the head lolls toward the fall); on the 2.036 accent a hypnic jerk lifts him
    // a little - then gravity: the fold accelerates (ease-in) and his head lands on its cheek on 2.571, the shoulders
    // settling a beat later, the body's mass sinking into the table after the head has stopped
    const sag = smooth(span(t, 1.65, 2.0)), jerk = svHit(t, 2.0357, 0.07) * (t >= 2.0357 ? 1 : 0);
    const fall = easeIn(span(t, 2.06, T_HEAD), 2.5), land = t >= T_HEAD ? 1 : 0;
    const p = clamp(0.1 * sag - 0.05 * jerk + 0.9 * fall);
    const settle = land ? smooth(clamp((t - T_HEAD - 0.03) / 0.16)) : 0;
    const sb = land ? svFall(t, T_HEAD + 0.035, 0, 0, 0.22, [[0.08, 9], [0.13, 3]]) : 0;   // shoulders bounce after the head
    const s = lerp(0.78, 0.99, p), sx = lerp(500, 905, Math.pow(p, 1.15)), sy = lerp(560 + 26 * sag, 1005, p) + sb + 8 * settle;
    const torso = lerp(0.03, -0.52, p) - 0.04 * settle, vy = lerp(1, 0.56, p) - 0.05 * settle;
    // the head lags the torso, then whips past it and settles onto its cheek
    const whip = land ? 0 : -0.12 * Math.sin(Math.PI * clamp((p - 0.55) / 0.45));
    let roll = lerp(0.04, -0.16, sag) + 0.08 * jerk + (-1.32 + 0.16) * Math.pow(fall, 1.6) + whip;
    if (land) roll = -1.32 + 0.05 * svHit(t, T_HEAD, 0.12);
    const nl = 300 * s * lerp(1, 0.96, p), hx = sx + nl * Math.sin(roll), hy0 = sy - nl * Math.cos(roll);
    const b = land ? svFall(t, T_HEAD, 0, 0, 0.3, [[0.107, 16], [0.161, 5]]) : 0;
    return { x: hx, y: hy0 + b, roll, s, drop: p, land, sx, sy, torso, vy, sag, jerk, settle };
}
shot(1.65, 2.7321, (ctx, lt, t, dur) => {
    const hHit = svHit(t, T_HEAD, 0.1), cHit = svHit(t, T_CUP, 0.08), sh = shake(t, 10 * hHit + 4 * cHit, 7, 22);
    ctx.save(); ctx.translate(sh.x, sh.y);
    // behind the table: the room, low and soft (radiator, dado, the window light)
    soft(ctx, 'kC', 7, c => { svKitchen(c, t, { x: 180, y: 420, z: 1.25, r: 0 }); });
    ctx.fillStyle = 'rgba(10,14,20,0.2)'; ctx.fillRect(0, 0, W, C_YH);
    const B = bolatFall(t), f = smooth(span(t, 2.2, 2.48));
    const drawBolat = (c, headOnly) => { const ex = svSleepEx(clamp(0.85 + 0.15 * B.drop), t); ex.roll = B.roll; ex.yaw = 0.25 - 0.2 * B.drop; ex.jaw = 0.1 + 0.08 * B.drop + 0.14 * hHit + 0.04 * B.settle; ex.open = 0.05 * (1 - B.drop) + 0.12 * B.jerk; ex.browUp = 0.3 * B.jerk; ex.pallor = 0.35; ex.asym = 0.25 + 0.15 * B.drop; ex.hairLag = 0.9 * hHit - 0.6 * B.drop * (1 - B.land); ex.shoulders = 0.4 - 0.3 * B.jerk; ex.pitch = 0.25 * B.sag * (1 - B.drop);
        if (!headOnly) {
            // the torso: drawn in its own frame at the shoulder line, tipped and foreshortened as it folds toward us;
            // hidden behind the table's far edge until the shoulders come over it
            const exB = Object.assign({}, ex, { roll: 0, yaw: ex.yaw * 0.5 });
            c.save(); c.beginPath(); c.rect(-200, -200, W + 400, Math.max(C_YH + 40, B.sy + 140 * B.s * B.vy) + 200); c.clip();
            const backK = smooth(span(B.drop, 0.42, 0.82));
            if (backK < 1) { c.save(); c.globalAlpha = 1 - backK; c.beginPath(); c.rect(-200, -200, W + 400, lerp(Math.max(C_YH + 40, B.sy + 140 * B.s * B.vy), C_YH, backK) + 200); c.clip(); c.translate(B.sx, B.sy); c.rotate(B.torso); c.scale(B.s, B.s * B.vy); svBust(c, 0, -300, 1, BOLAT, exB, LT_KIT, t); c.restore(); }
            if (backK > 0) { // his back, seen from above as he lies folded over the table: vest, shoulder blades, sleeves
                const L = Math.max(80, (B.sy - (C_YH - 30)) / Math.cos(B.torso)), w = 340 * B.s, br = 6 * Math.sin(t * 2.2) * B.settle;
                c.save(); c.globalAlpha = backK; c.translate(B.sx, B.sy); c.rotate(B.torso);
                const back = () => { c.beginPath(); c.moveTo(-w, 10); c.quadraticCurveTo(-w * 1.02, -L * 0.5, -w * 0.78, -L); c.lineTo(w * 0.78, -L); c.quadraticCurveTo(w * 1.02, -L * 0.5, w, 10); c.quadraticCurveTo(w * 0.6, 70 * B.s + br, 0, 74 * B.s + br); c.quadraticCurveTo(-w * 0.6, 70 * B.s + br, -w, 10); c.closePath(); };
                back(); c.fillStyle = BOLAT.plaid[0]; c.fill(); c.save(); back(); c.clip();
                for (let k = -8; k < 8; k++) { c.fillStyle = col(BOLAT.plaid[1], 0.45); c.fillRect(k * 60 * B.s, -L - 20, 22 * B.s, L + 120); c.fillRect(-w - 20, -k * 60 * B.s, 2 * w + 40, 22 * B.s); }
                c.fillStyle = (BOLAT.colors || {}).vest || '#7a5a40'; c.beginPath(); c.moveTo(-w * 0.66, 0); c.quadraticCurveTo(0, 40 * B.s, w * 0.66, 0); c.lineTo(w * 0.6, -L); c.lineTo(-w * 0.6, -L); c.closePath(); c.fill();
                c.strokeStyle = 'rgba(40,26,16,0.22)'; c.lineWidth = 3; for (let k = -7; k <= 7; k++) { c.beginPath(); c.moveTo(k * 28 * B.s, 10); c.lineTo(k * 26 * B.s, -L); c.stroke(); }
                c.strokeStyle = 'rgba(30,20,12,0.35)'; c.lineWidth = 8 * B.s; c.beginPath(); c.moveTo(0, 30 * B.s); c.lineTo(0, -L); c.stroke();          // spine furrow
                for (const sd of [-1, 1]) { c.fillStyle = 'rgba(255,240,220,0.14)'; ellipse(c, sd * w * 0.36, -L * 0.16, w * 0.26, L * 0.14 + 20, sd * 0.3); c.fill(); }   // shoulder blades catch the window
                c.fillStyle = lg(c, 0, -L, 0, 60, [[0, 'rgba(10,8,6,0.55)'], [0.6, 'rgba(10,8,6,0.05)'], [1, 'rgba(255,240,220,0.12)']]); c.fillRect(-w - 20, -L - 20, 2 * w + 40, L + 120);
                c.restore(); c.restore(); }
            // contact shadow of the shoulders on the oilcloth once he is down
            if (B.drop > 0.7) { c.fillStyle = `rgba(20,12,8,${0.35 * smooth(span(B.drop, 0.7, 1))})`; ellipse(c, B.sx - 40, B.sy + 120, 330 * B.s, 70 * B.s); c.fill(); }
            c.restore();
            // the neck, bridging torso and the lagging head
            c.strokeStyle = shade(BOLAT.skin.base, 0.25); c.lineCap = 'round'; c.lineWidth = 120 * B.s; c.beginPath(); c.moveTo(B.sx, B.sy - 40 * B.s * B.vy); c.lineTo(lerp(B.sx, B.x, 0.6), lerp(B.sy, B.y, 0.6)); c.stroke();
            if (B.drop > 0.35) { // the near arm slides out across the oilcloth ahead of the head, hand going slack, palm down
                const lie = smooth(span(B.drop, 0.35, 1)), a = B.torso, sx = B.sx + Math.cos(a) * 330 * B.s, sy = B.sy + Math.sin(a) * 330 * B.s + 30 * B.s;
                const hb = B.land ? svFall(t, T_HEAD + 0.06, 0, 0, 0.2, [[0.09, 20], [0.15, 6]]) : 0;
                svArmIK(c, [sx, sy], [lerp(sx + 40, 960, lie), lerp(sy + 200, 1190, lie) + hb], 0.95, 1, BOLAT.skin, LT_KIT, { curl: lerp(0.45, 0.22, lie), spread: 0.08 + 0.1 * lie, sleeve: BOLAT.plaid[0], plaid: '#2a2a3a', wrist: 0.4 - 0.2 * lie }); } }
        else { ttFace(c, B.x, B.y, B.s, BOLAT, ex, LT_KIT, t, { bust: false });
            if (B.land) { c.fillStyle = 'rgba(20,12,8,0.35)'; ellipse(c, B.x + 10, B.y + 150 * B.s, 200 * B.s, 34 * B.s); c.fill(); } } };
    // the table plane
    ctx.drawImage(cPlane(), 0, 0); ctx.fillStyle = lg(ctx, 0, C_YH, 0, H, [[0, 'rgba(20,14,10,0.35)'], [0.25, 'rgba(0,0,0,0)'], [1, 'rgba(0,0,0,0.25)']]); ctx.fillRect(0, C_YH, W, H - C_YH);
    ctx.fillStyle = 'rgba(40,30,20,0.6)'; ctx.fillRect(0, C_YH - 6, W, 8);
    // the far props, soft
    soft(ctx, 'kCp', 4, c => { const tp = cTP(-760, 3.8); contactShadow(c, tp.x, tp.y, 260 * tp.s, 0.5); svTeapot(c, tp.x, tp.y, 2.4 * tp.s, t); const bb = cTP(620, 3.2); contactShadow(c, bb.x, bb.y, 300 * bb.s, 0.5); svBaursak(c, bb.x, bb.y - 40 * hHit, 2.2 * bb.s); });
    // Bolat: soft while the cup has the focus, then sharp as he lands
    if (f < 1) soft(ctx, 'kCb', 6, c => { drawBolat(c, false); drawBolat(c, true); }, 1);
    if (f > 0) { ctx.save(); ctx.globalAlpha = f; drawBolat(ctx, false); drawBolat(ctx, true); ctx.restore(); }
    // the tea: a pool spreading from the impact toward the camera, rippling when his head strikes
    const ip = cTP(-230, 2.8), d = t - T_CUP;
    if (d >= 0) { const g = easeOut(clamp(d / 0.9), 2), rx = (60 + 300 * g) * ip.s * 2, ry = rx * 0.22;
        ctx.fillStyle = rg(ctx, ip.x - 40, ip.y + 40 * g, 4, rx, [[0, 'rgba(150,100,60,0.75)'], [0.8, 'rgba(130,86,50,0.6)'], [1, 'rgba(130,86,50,0)']]); ellipse(ctx, ip.x - 60 * g, ip.y + 50 * g, rx, ry + 30 * g); ctx.fill();
        ctx.fillStyle = 'rgba(255,240,220,0.25)'; ellipse(ctx, ip.x - 90 * g, ip.y + 30 * g, rx * 0.4, ry * 0.25); ctx.fill();
        if (hHit > 0.01) { ctx.strokeStyle = `rgba(255,236,210,${0.5 * hHit})`; ctx.lineWidth = 3; for (const k of [0.4, 0.7]) { ellipse(ctx, ip.x - 60 * g, ip.y + 50 * g, rx * k * (1.3 - hHit * 0.3), (ry + 30 * g) * k * (1.3 - hHit * 0.3)); ctx.stroke(); } } }
    // the piala: falls in, strikes on 1.714, two bounces on the 16ths, tips over and rolls in an arc; hops on the head hit
    { let x = ip.x, y = svFall(t, T_CUP, -200, ip.y, 0.2, [[0.107, 70], [0.214, 22]]), rot = -0.3, s = 2.9 * ip.s;
      if (d >= 0) { const tip = smooth(clamp((d - 0.15) / 0.18)), roll = clamp(d - 0.3); rot = lerp(0.1, 1.45, tip) + Math.sin(roll * 9) * 0.08 * (1 - roll); x = ip.x - 260 * roll * (1 - roll * 0.3) * ip.s * 2; y += 40 * roll - 30 * hHit; }
      contactShadow(ctx, x, ip.y + 6 + 40 * clamp(d - 0.3), 160 * s, 0.6); svPiala(ctx, x, y, s, rot, d < 0 ? 0.85 : 0);
      // the splash crown on the strike
      if (d >= 0 && d < 0.5) { const r = rngFrom(3); for (let k = 0; k < 30; k++) { const a = -Math.PI * (0.05 + 0.9 * r()), sp = (300 + r() * 600) * ip.s * 2, dx = Math.cos(a) * sp * d, dy = Math.sin(a) * sp * d + 2200 * d * d; if (dy > 30) continue; ctx.fillStyle = `rgba(200,150,100,${0.85 * (1 - d / 0.5)})`; ellipse(ctx, ip.x + dx, ip.y - 40 + dy, 5 + r() * 6, 7 + r() * 8, a); ctx.fill(); } } }
    // a sugar cube and a teaspoon near the lens jump on the head strike
    { const sp = cTP(260, 1.35), j = svFall(t, T_HEAD + 0.001, 0, 0, 0.1, [[0.12, 50], [0.2, 14]]);
      soft(ctx, 'kCs', 3, c => { c.fillStyle = '#c8ccd0'; c.save(); c.translate(sp.x, sp.y + j * sp.s); c.rotate(-0.25 + 0.2 * hHit); c.fillRect(-160 * sp.s, -8 * sp.s, 260 * sp.s, 16 * sp.s); ellipse(c, 120 * sp.s, 0, 46 * sp.s, 24 * sp.s); c.fill(); c.restore();
        c.fillStyle = '#f4f2ec'; c.fillRect(sp.x - 380 * sp.s, sp.y - 60 * sp.s + j * sp.s * 1.4, 70 * sp.s, 60 * sp.s); }); }
    ctx.restore();
    flash(ctx, 0.1 * hHit, '230,236,255');
}, { post: { grade: 'rgba(60,84,120,0.22)' }, name: 'C table: cup strike, head lands' });
// ---------------------------------------------------------------- R · 2.732 – 3.429: the same thing, all over the village
// three cuts on the dauylpaz 16ths (2.732 / 2.946 / 3.161), each landing its fall on the next drum stroke
const LYUDA = SV_PERS.lyuda, APA = SV_PERS.apa, VIKTOR = SV_PERS.viktor, KENZHE = SV_PERS.kenzhe, GUL = SV_PERS.gulnara, AIG = SV_PERS.aigerim;
const LT_SHOP = { x: -0.55, key: '#f8eed8', amb: '#2a2620', rim: '#fff0d0', rimK: 0.7, k: 1 };
// R1 the shop: Lyuda, a loaf in her hand, nods onto the counter on 2.839
shot(2.7321, 2.9464, (ctx, lt, t, dur) => {
    const cam = { x: -20 + 30 * lt, y: 60, z: 1.15, r: 0 }, te = 2.8393, d = t - te, fall = easeIn(span(t, 2.74, te), 2), hit = svHit(t, te, 0.08);
    soft(ctx, 'r1', 4, c => svShop(c, t, cam));
    // a fluorescent tube overhead
    ctx.fillStyle = 'rgba(240,250,255,0.9)'; ctx.fillRect(120, 70, 700, 16); glow(ctx, 470, 80, 400, '#e8f4ff', 0.25);
    const ex = svSleepEx(0.7 + 0.3 * fall, t); ex.yaw = -0.15; ex.roll = lerp(-0.05, 0.9, fall); ex.lookY = 0.3;
    const hx = lerp(500, 600, fall), hy = lerp(760, 1080, fall) + (d > 0 ? svFall(t, te, 0, 0, 0.1, [[0.08, 10]]) : 0);
    svBust(ctx, hx + 60 * fall, lerp(760, 860, fall), 0.95, LYUDA, Object.assign({}, ex, { roll: ex.roll * 0.35 }), LT_SHOP, t);
    svCounter(ctx, t, 1180, { sx: 850, needle: 0.3 * Math.sin(t * 30) * hit });
    ttFace(ctx, hx, hy, 0.95, LYUDA, ex, LT_SHOP, t, { bust: false });
    // the loaf ('kirpich'), let go, lands on the counter on the same stroke
    { const lx = 300, ly = svFall(t, te, 980, 1172, 0.18, [[0.107, 18]]); ctx.save(); ctx.translate(lx, ly); ctx.rotate(d > 0 ? 0.08 : -0.3 + 0.38 * fall);
      ctx.fillStyle = lg(ctx, 0, -90, 0, 0, [[0, '#d89a50'], [0.5, '#a8682a'], [1, '#6a3e18']]); ctx.beginPath(); ctx.roundRect(-110, -90, 220, 90, 18); ctx.fill(); ctx.strokeStyle = 'rgba(60,30,10,0.5)'; ctx.lineWidth = 3; for (let k = -2; k <= 2; k++) { ctx.beginPath(); ctx.moveTo(k * 40 - 10, -88); ctx.lineTo(k * 40 + 10, -70); ctx.stroke(); } ctx.restore(); }
    if (hit > 0.02) { const r = rngFrom(5); ctx.fillStyle = `rgba(230,200,150,${0.8 * hit})`; for (let k = 0; k < 14; k++) { ellipse(ctx, 300 + (r() - 0.5) * 280, 1170 - r() * 40 * (1 - hit), 3, 3); ctx.fill(); } }
}, { post: { grade: 'rgba(70,90,80,0.2)' }, name: 'R1 shop: Lyuda' });
// R2 the bench outside: Apa knitting; her chin sinks, the ball of wool drops on 3.054
shot(2.9464, 3.1607, (ctx, lt, t, dur) => {
    const cam = { x: 60 - 40 * lt, y: 220, z: 1.25, r: 0 }, te = 3.0536, d = t - te, fall = easeIn(span(t, 2.95, te), 2);
    soft(ctx, 'r2', 5, c => { svYard(c, t, cam, { seed: 8, wall: '#e4dccc', trim: '#2a6a9a' }); });
    const ex = svSleepEx(0.75 + 0.25 * fall, t); ex.yaw = 0.25; ex.roll = 0.32 * fall; ex.pitch = 0.3 * fall;
    svHead(ctx, 520 + 20 * fall, 720 + 120 * fall + (d > 0 ? svFall(t, te, 0, 0, 0.1, [[0.09, 8]]) : 0), 1.02, APA, ex, LT_DAYX, t);
    // knitting in her lap: two needles, a red piece; the hands go slack
    ctx.save(); ctx.translate(560, 1320 + 30 * fall); ctx.rotate(0.2 * fall);
    ctx.fillStyle = lg(ctx, -150, 0, 150, 0, [[0, '#8a1a1e'], [1, '#c83a32']]); ctx.beginPath(); ctx.moveTo(-150, -40); ctx.lineTo(140, -60); ctx.lineTo(160, 60); ctx.lineTo(-140, 80); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = 'rgba(60,0,0,0.4)'; ctx.lineWidth = 3; for (let k = 0; k < 9; k++) { ctx.beginPath(); ctx.moveTo(-150 + k * 34, -40); ctx.lineTo(-140 + k * 34, 80); ctx.stroke(); }
    ctx.strokeStyle = '#c8ccd0'; ctx.lineWidth = 7; ctx.beginPath(); ctx.moveTo(-220, -110); ctx.lineTo(80, -30); ctx.moveTo(220, -120); ctx.lineTo(-60, -40); ctx.stroke(); ctx.restore();
    for (const [sx, sd] of [[300, -1], [800, 1]]) svArmIK(ctx, [sx + sd * -40, 1110], [560 + sd * 150, 1330 + 30 * fall], 0.8, -sd, APA.skin, LT_DAYX, { curl: lerp(0.6, 0.3, fall), sleeve: APA.colors.dress, side: sd > 0 ? 1 : -1, wrist: 0.3 * sd });
    // the ball of wool rolls off her knee and drops out of frame
    { const bx = 760 + 160 * clamp(d / 0.2), by = d < 0 ? 1440 : 1440 + 2400 * d * d; ctx.fillStyle = rg(ctx, bx - 14, by - 14, 4, 70, [[0, '#e85a4a'], [1, '#7a1a1a']]); ellipse(ctx, bx, by, 64, 64); ctx.fill(); ctx.strokeStyle = 'rgba(90,10,10,0.5)'; ctx.lineWidth = 3; for (let k = 0; k < 6; k++) { ctx.beginPath(); ctx.ellipse(bx, by, 60, 20 + k * 6, k * 0.6 + t * 6, 0, TAU); ctx.stroke(); }
      ctx.strokeStyle = '#c83a32'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(620, 1330); ctx.quadraticCurveTo(700, 1420, bx, by); ctx.stroke(); }
}, { post: { grade: 'rgba(60,80,110,0.2)' }, name: 'R2 bench: Apa' });
// R3 the bus stop on the steppe road: Viktor slumps sideways along the bench; his cap drops on 3.268, lands on 3.375
shot(3.1607, 3.4286, (ctx, lt, t, dur) => {
    const cam = { x: 40 + 60 * lt, y: 180, z: 1.05, r: 0 }, fall = easeIn(span(t, 3.17, 3.30), 2);
    svBusStop(ctx, t, cam);
    L(ctx, cam, 1, () => {
        const pose = { sit: 1, dir: 1, turn: 0.3, lean: lerp(0.05, -0.75, fall), hx: -40 * fall, hy: 30 * fall, tilt: -0.5 * fall, handN: [140, 330], handF: [60, 360 + 40 * fall], ex: svSleepEx(0.8 + 0.2 * fall, t), curlN: 0.3 };
        svFig(ctx, 560, 1320, 0.92, Object.assign({}, VIKTOR, { hat: fall > 0.6 ? null : 'cap' }), pose, LT_DAYX, t, 0.8);
        // the cap: off his head on 3.268, onto the concrete on 3.375
        if (fall > 0.6) { const cx = 330, cy = svFall(t, 3.375, 760, 1320, 0.11, [[0.08, 14]]); ctx.save(); ctx.translate(cx, cy); ctx.rotate(t > 3.375 ? 0.1 : -0.8); svHat(ctx, 0, 50, 0, 'cap'); ctx.restore(); }
    });
}, { post: { grade: 'rgba(60,80,110,0.22)' }, name: 'R3 bus stop: Viktor' });
// ---------------------------------------------------------------- D · 3.429 – 5.143: THE DROP. Kalachi, wide.
// The camera drops from the poles' height onto the street as the title settles; the wind is up; a woman with two
// buckets stops, sways and sits down in the road on 4.929 — no one near her notices yet.
shot(3.4286, 5.1429, (ctx, lt, t, dur) => {
    const u = easeOut(clamp(lt / 0.7), 3), cam = { x: 0, y: lerp(-420, -60, u) + 20 * lt, z: lerp(1.35, 1.12, u) + 0.03 * lt, r: lerp(-0.02, 0, u) };
    svStreet(ctx, t, cam, { hy: 900, vx: 540, wind: 24 });
    L(ctx, cam, 1, () => {
        // a dog trots across; a man splits wood at a gate (far right); the woman with the buckets walks toward us
        { const dx = lerp(-80, 420, lt / dur), dy = 1500; svDog(ctx, dx, dy, 0.24, t, 1); }
        { const te = 4.9286, w = clamp((t - 3.43) / 1.4), stop = smooth(span(t, 4.55, te)), sit = smooth(span(t, te - 0.05, te + 0.25));
          const x = 470 + 30 * w, y = 1330 + 60 * w, sc = 0.2 + 0.02 * w;
          const pose = Object.assign(ttWalkPose(t * (1 - stop * 0.9), { cad: 0.9, turn: -0.05, ex: svSleepEx(0.4 + 0.5 * stop, t), handN: [90, 330], handF: [-80, 330] }), { sit: 0, kneel: sit, lean: 0.05 + 0.2 * stop - 0.1 * sit, tilt: 0.15 * stop });
          svFig(ctx, x, y, sc, GUL, pose, LT_DAYX, t);
          for (const [hx, side] of [[x + 70 * sc, 1], [x - 60 * sc, -1]]) { const by = y - 160 * sc + sit * 120 * sc; ctx.fillStyle = '#8a9298'; ctx.beginPath(); ctx.moveTo(hx - 40 * sc, by); ctx.lineTo(hx + 40 * sc, by); ctx.lineTo(hx + 30 * sc, by + 90 * sc); ctx.lineTo(hx - 30 * sc, by + 90 * sc); ctx.closePath(); ctx.fill(); }
          if (t > te) { const r = rngFrom(4); ctx.fillStyle = 'rgba(150,170,190,0.6)'; ellipse(ctx, x + 80 * sc, y + 6, 120 * sc * clamp((t - te) * 3), 16 * sc); ctx.fill(); } }
        { const x = 900, y = 1300, sc = 0.17, ph = (t * 1.1) % 1, up = Math.sin(ph * TAU); svFig(ctx, x, y, sc, VIKTOR, { dir: -1, turn: 0.2, lean: 0.25 * up, handN: [-140 + 60 * up, -80 - 140 * up], handF: [-120 + 50 * up, -60 - 130 * up], footN: [50, 0], footF: [-60, 0], ex: {} }, LT_DAYX, t); }
    });
    svDust(ctx, t, 70, [0, 300, W, 1300], '#e8e4dc', 0.35, 9, 520);
}, { post: { grade: 'rgba(60,80,110,0.2)' }, name: 'D Kalachi wide + title' });
// a village dog (a scruffy grey mongrel), trotting; x,y = feet, dir = facing
function svDog(ctx, x, y, s, t, dir = 1) {
    ctx.save(); ctx.translate(x, y); ctx.scale(s * dir, s); const ph = t * 7;
    contactShadow(ctx, 0, 4, 200, 0.4);
    ctx.strokeStyle = '#4a4440'; ctx.lineWidth = 22; ctx.lineCap = 'round';
    for (const [lx, o] of [[-110, 0], [-80, Math.PI], [90, Math.PI], [120, 0]]) { const sw = Math.sin(ph + o) * 30; ctx.beginPath(); ctx.moveTo(lx, -150); ctx.lineTo(lx + sw * 0.5, -70); ctx.lineTo(lx + sw, 0); ctx.stroke(); }
    ctx.fillStyle = lg(ctx, 0, -260, 0, -110, [[0, '#8a847a'], [1, '#4a4440']]); ctx.beginPath(); ctx.ellipse(0, -170 + Math.sin(ph * 2) * 4, 150, 62, 0, 0, TAU); ctx.fill();
    ctx.beginPath(); ctx.moveTo(110, -200); ctx.quadraticCurveTo(170, -290, 220, -270); ctx.lineTo(260, -240); ctx.quadraticCurveTo(240, -210, 200, -215); ctx.quadraticCurveTo(170, -180, 130, -150); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#3a3430'; ctx.beginPath(); ctx.moveTo(200, -280); ctx.lineTo(186, -320); ctx.lineTo(220, -290); ctx.fill(); ellipse(ctx, 258, -244, 9, 7); ctx.fill();
    ctx.strokeStyle = '#6a645a'; ctx.lineWidth = 16; ctx.beginPath(); ctx.moveTo(-140, -190); ctx.quadraticCurveTo(-210, -250 + Math.sin(ph * 2) * 20, -230, -300); ctx.stroke();
    ctx.restore();
}
// ---------------------------------------------------------------- E · 5.143 – 6.857: along the fence. Old Kenzhe walks
// home with bread in a string bag, the wind in the dry grass; on the 6.429 roll he stops, catches the fence, his lids drop.
const T_E1 = 6.4286, T_E2 = 6.8571, T_KHIT = 7.1786;
shot(5.1429, T_E2, (ctx, lt, t, dur) => {
    // a tracking medium shot: he walks right-to-left past the fence; the camera keeps pace and slows with him
    const stop = smooth(span(t, T_E1 - 0.12, T_E1 + 0.08)), trav = 260 * Math.min(lt, 1.29) + 30 * clamp(lt - 1.29), cam = { x: -trav, y: 0, z: 1.0 + 0.05 * lt, r: 0 };
    L(ctx, cam, 0.12, () => svSky(ctx, t, -600, -300, 2600, 1300, { top: '#76808e', hor: '#d8d2c6', seed: 23, n: 12, wind: 30 }));
    L(ctx, cam, 0.3, () => { svSteppe(ctx, t, -900, 940, 3000, 600, { seed: 6 });
        for (const [x, s, sty, rt, d] of [[-700, 2, 'silicate', 'iron', 1], [-120, 4, 'plaster', 'slate', -1], [520, 6, 'board', 'tin', 1], [1100, 3, 'plaster', 'iron', 0]]) { ctx.save(); ctx.translate(x, 1000); ctx.scale(0.32, 0.32); svHouse(ctx, 0, 0, 1300, 620, { seed: s, rh: 380, windows: 2, gable: s % 2 === 0, shutters: s !== 6, style: sty, roofType: rt, dish: d, porch: s === 4 ? 1 : 0, fuel: s === 2 ? 1 : 0, trim: ['#4a7aa8', '#3a6a8a', '#5a8a6a', '#2a5a9a'][s % 4] }); ctx.restore(); }
        const A = svPole(ctx, -260, 1010, 520, { s: 0.5 }), B = svPole(ctx, 900, 1010, 520, { s: 0.5, lean: -0.02 }); svWires(ctx, t, A, B, 40, 'rgba(20,20,22,0.6)', 1.6); });
    L(ctx, cam, 0.62, () => { ctx.fillStyle = lg(ctx, 0, 1000, 0, 1400, [[0, '#8a7a5e'], [1, '#6a5a44']]); ctx.fillRect(-1200, 1000, 3600, 500);
        svGasPipe(ctx, -1200, 2400, 1150, { h: 210, r: 10, step: 380, bends: [380], bh: 200, bw: 70 }); });
    // Kenzhe: waist-up, walking with the old man's slight rock; the string bag swings below frame
    const ph = (5.1429 + Math.min(lt, 1.29) * 0.95) * 1.5, bob = Math.abs(Math.sin(ph * Math.PI)) * 14 * (1 - stop), rock = Math.sin(ph * Math.PI) * 0.03 * (1 - stop);
    const k = 0.3 + 0.45 * smooth(span(t, 5.7, T_E1)) + 0.25 * smooth(span(t, T_E1 + 0.12, T_E2));
    const ex = svSleepEx(k, t, TT_EX.neutral, { jolt: svHit(t, T_E1, 0.15) }); Object.assign(ex, { yaw: -0.42 + 0.1 * stop, roll: rock - 0.06 * stop + 0.1 * smooth(span(t, T_E1 + 0.15, T_E2)), pitch: 0.08 * stop });
    const hx = 600 - 40 * stop, hy = 820 + bob + 40 * smooth(span(t, T_E1, T_E2));
    // the fence passes behind him (picket tops at shoulder height)
    L(ctx, cam, 1, () => { svFence(ctx, -900, 2600, 1560, 520, { seed: 14, col: '#5a7e8a', missing: 0.06 }); svGrass(ctx, t, -900, 2600, 1566, 200, 110, 8, '#a8925e', 1.4); });
    // the far arm swings; on 6.429 it reaches for the fence top and grips
    const shF = [hx + 250, hy + 380], fenceTop = [hx + 330 + 0 * stop, 1050];
    const swing = Math.sin(ph * Math.PI) * 60 * (1 - stop), hdF = [lerp(hx + 300 + swing, fenceTop[0], stop), lerp(hy + 860, fenceTop[1], stop)];
    svArmIK(ctx, shF, hdF, 1.0, 1, KENZHE.skin, LT_DAYX, { curl: lerp(0.35, 0.75, stop), sleeve: KENZHE.colors.coat, side: 1, wrist: lerp(0.2, -0.9, stop) });
    svHead(ctx, hx, hy, 1.0, KENZHE, ex, LT_DAYX, t);
    // the near arm and the string bag (avoska): a round loaf and a bottle of milk
    { const sw = Math.sin(ph * Math.PI + 1) * 0.1 * (1 - stop) + svHit(t, T_E1, 0.25) * 0.25 * Math.sin((t - T_E1) * 18), bx = hx - 250, by = hy + 1120;
      ctx.save(); ctx.translate(bx, by); ctx.rotate(sw); ctx.strokeStyle = '#c8b898'; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(-14, -120); ctx.lineTo(-90, 60); ctx.moveTo(14, -120); ctx.lineTo(90, 60); ctx.stroke();
        ctx.fillStyle = lg(ctx, -90, 60, 90, 300, [[0, '#d09a52'], [1, '#8a5a2a']]); ctx.beginPath(); ctx.ellipse(-20, 200, 110, 150, 0.12, 0, TAU); ctx.fill();
        ctx.fillStyle = '#eef0ee'; ctx.fillRect(50, 80, 52, 200); ctx.fillStyle = '#3a7ab8'; ctx.fillRect(50, 80, 52, 34);
        ctx.strokeStyle = 'rgba(225,215,190,0.85)'; ctx.lineWidth = 3; for (let a = -100; a <= 100; a += 24) { ctx.beginPath(); ctx.moveTo(a * 0.8, 60); ctx.quadraticCurveTo(a * 1.25, 200, a * 0.5, 380); ctx.stroke(); } for (let y = 80; y < 380; y += 34) { ctx.beginPath(); ctx.moveTo(-120, y); ctx.lineTo(120, y + 8); ctx.stroke(); }
      ctx.restore();
      svArmIK(ctx, [hx - 270, hy + 390], [bx, by - 130], 1.0, -1, KENZHE.skin, LT_DAYX, { curl: 0.8, sleeve: KENZHE.colors.coat, side: -1, wrist: 0.1 }); }
    soft(ctx, 'eFg', 5, c => svGrass(c, t, -60 - trav * 0.4, 1140, 1990, 70, 300, 31, '#8a7448', 2.2));
    svDust(ctx, t, 50, [0, 900, W, 1900], '#e8e4dc', 0.3, 9, 520);
}, { post: { grade: 'rgba(60,80,110,0.2)' }, name: 'E Kenzhe at the fence' });
// ---------------------------------------------------------------- F · 6.857 – 8.571: ground level. His head comes down
// into frame and strikes the road on the 7.179 hook peak; the fur hat rolls away in the wind; a dog comes to sniff it.
const F_YH = 1040, F_Y1 = 2700, F_ZF = 6;
function fPlane() { const src = svCache('road_src', 1400, 1800, (x, w, h) => { x.fillStyle = '#6a5a44'; x.fillRect(0, 0, w, h); svNoise(x, 0, 0, w, h, 0.12, 5); const r = rngFrom(41);
        for (let k = 0; k < 400; k++) { x.fillStyle = col(r() < 0.5 ? '#3a3024' : '#9a8a6c', 0.25 + r() * 0.4); ellipse(x, r() * w, r() * h, 3 + r() * 14, 2 + r() * 8, r() * 3); x.fill(); }
        x.strokeStyle = 'rgba(40,30,20,0.4)'; x.lineWidth = 18; for (const rx of [380, 1020]) { x.beginPath(); x.moveTo(rx, 0); x.lineTo(rx + 30, h); x.stroke(); } });
    return svPlane('road', src, 540, F_YH, F_Y1, 3000, F_ZF); }
shot(T_E2, 8.5714, (ctx, lt, t, dur) => {
    const hit = svHit(t, T_KHIT, 0.1), sh = shake(t, 9 * hit, 7, 22); ctx.save(); ctx.translate(sh.x, sh.y);
    soft(ctx, 'fBg', 6, c => { svSky(c, t, 0, 0, W, F_YH + 40, { top: '#76808e', hor: '#e0dacc', seed: 29, n: 8, wind: 40 }); svFence(c, -100, 1200, F_YH + 30, 300, { seed: 3, col: '#5a7e8a' }); });
    ctx.fillStyle = '#6a5a44'; ctx.fillRect(0, F_YH, W, H - F_YH); ctx.drawImage(fPlane(), 0, 0); ctx.fillStyle = lg(ctx, 0, F_YH, 0, H, [[0, 'rgba(200,196,186,0.45)'], [0.3, 'rgba(0,0,0,0)'], [1, 'rgba(0,0,0,0.3)']]); ctx.fillRect(0, F_YH, W, H - F_YH);
    soft(ctx, 'fGr', 3, c => svGrass(c, t, -40, 1120, F_YH + 40, 120, 60, 12, '#a8925e', 1.6));
    // the dog (far, soft) trots in after the fall
    if (t > 7.6) soft(ctx, 'fDog', 3, c => svDog(c, lerp(1250, 820, smooth(clamp((t - 7.6) / 0.8))), F_YH + 170, 0.5, t * (t < 8.4 ? 1 : 0.2), -1));
    // Kenzhe: the head and shoulders fall in from above, rotating to lie on the cheek; lands on 7.179
    const drop = easeIn(span(t, T_E2, T_KHIT), 2.3), land = t >= T_KHIT, b = land ? svFall(t, T_KHIT, 0, 0, 0.3, [[0.107, 22], [0.161, 6]]) : 0;
    const x = lerp(620, 520, drop), y = lerp(-200, 1330, drop) + b, roll = lerp(-0.35, -1.38, drop), s = lerp(0.8, 1.05, drop);
    const ex = svSleepEx(1, t); Object.assign(ex, { roll, yaw: 0.2, jaw: 0.14 });
    // his shoulder and coat: a dark mass trailing up-right of the head (the body lies away from us, along the road)
    if (drop > 0.7) { ctx.save(); ctx.globalAlpha = smooth(span(drop, 0.7, 0.98)); ctx.translate(x, y); ctx.rotate(roll * 0.9); ctx.fillStyle = lg(ctx, -300 * s, 0, 300 * s, 0, [[0, '#4a423a'], [0.5, '#3a3430'], [1, '#1e1a16']]);
      ctx.beginPath(); ctx.moveTo(-260 * s, 170 * s); ctx.quadraticCurveTo(-360 * s, 420 * s, -300 * s, 900 * s); ctx.lineTo(320 * s, 900 * s); ctx.quadraticCurveTo(360 * s, 420 * s, 250 * s, 170 * s); ctx.quadraticCurveTo(0, 120 * s, -260 * s, 170 * s); ctx.fill();
      ctx.fillStyle = '#5a4a3a'; ctx.beginPath(); ctx.moveTo(-120 * s, 150 * s); ctx.quadraticCurveTo(0, 260 * s, 120 * s, 150 * s); ctx.lineTo(90 * s, 120 * s); ctx.quadraticCurveTo(0, 170 * s, -90 * s, 120 * s); ctx.fill(); ctx.restore(); }
    contactShadow(ctx, x, 1420, 520 * drop, 0.55 * drop);
    ttFace(ctx, x, y, s, Object.assign({}, KENZHE, { hat: land ? null : 'fur' }), ex, LT_DAYX, t, { bust: false });
    // the fur hat comes off on impact and rolls toward the lens, then away with the wind
    if (land) { const d = t - T_KHIT, hx = 240 - 90 * d + 30 * Math.sin(d * 4), hy = svFall(t, T_KHIT, 1180, 1430, 0.16, [[0.1, 60]]);
        ctx.save(); ctx.translate(hx, hy); ctx.rotate(-0.6 - d * 2.6); ctx.scale(0.9, 0.9); ctx.translate(0, 200); svHatFace(ctx, { hat: 'fur' }, {}, v => v); ctx.restore(); }
    // the strike: dust bursts low along the ground
    if (land) { const d = t - T_KHIT, r = rngFrom(88); ctx.save(); ctx.filter = 'blur(10px)'; for (let k = 0; k < 18; k++) { const a = Math.PI + r() * Math.PI, sp = (0.2 + r()) * 700, q = Math.sqrt(d) * (0.5 + r()); ctx.fillStyle = `rgba(214,200,176,${0.32 * Math.exp(-d / 0.7)})`; ellipse(ctx, x + Math.cos(a) * sp * q, 1420 + Math.sin(a) * sp * 0.3 * q - 80 * d * r(), 50 + 160 * d * r() + 30 * r(), 26 + 70 * d); ctx.fill(); } ctx.restore(); }
    soft(ctx, 'fFg', 6, c => svGrass(c, t, -60, 1140, 1990, 60, 360, 33, '#7a6440', 2.4));
    ctx.restore(); flash(ctx, 0.08 * hit, '240,230,210');
    svDust(ctx, t, 50, [0, 700, W, 1900], '#e8e4dc', 0.3, 9, 520);
}, { post: { grade: 'rgba(60,80,110,0.2)' }, name: 'F ground level: Kenzhe falls' });
