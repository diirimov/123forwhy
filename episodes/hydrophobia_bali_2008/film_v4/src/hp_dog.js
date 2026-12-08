// ============================================================================
// HYDROPHOBIA — the dog: a lean Bali street dog (anjing kampung): tan coat, pale belly, upright ears, a sickle
// tail. Side view with a trot cycle whose paws land on the kicks, head poses from sniffing to a snarl, a 3/4
// snarling head for close-ups. Restrained: drool, bared teeth, a quick lunge; no gore.
// ============================================================================
'use strict';
const DOG = { coat: '#b8834a', dark: '#6a4422', light: '#e0b07a', belly: '#e8d2a8', ink: '#1a0e08', nose: '#1a1210' };
// o: {phase (gait cycle, 1 = one stride), head (0 neutral, + down), jaw 0..1, snarl 0..1, ears (-1 back..1 up),
//     tail 0..1 (up), crouch 0..1, lunge 0..1, eye (glow), hackles 0..1, sil (silhouette colour), rim}
function hpDog(ctx, x, y, s, t, o = {}) {
    const C = o.sil ? { coat: o.sil, dark: o.sil, light: o.sil, belly: o.sil, ink: o.sil, nose: o.sil } : DOG;
    const ph = (o.phase ?? 0) * TAU, cr = o.crouch ?? 0, lu = o.lunge ?? 0;
    ctx.save(); ctx.translate(x, y); ctx.scale(s * (o.dir ?? 1), s);
    ctx.lineJoin = 'round'; ctx.lineCap = 'round';
    if (!o.sil && o.shadow !== false) { ctx.fillStyle = 'rgba(0,0,0,0.35)'; ellipse(ctx, 0, 0, 300, 26); ctx.fill(); }
    const bodyY = -300 + cr * 60 - Math.abs(Math.sin(ph)) * 10 * (o.moving ?? 1), tilt = -lu * 0.12 + cr * 0.06;
    ctx.save(); ctx.translate(lu * 60, 0);
    // legs: [hipX, phaseOffset, near]
    const legs = [[-170, 0, false], [150, Math.PI, false], [-170, Math.PI, true], [150, 0, true]];
    const drawLeg = (hx, off, near) => {
        const a = Math.sin(ph + off) * 0.45 * (o.moving ?? 1), lift = Math.max(0, Math.cos(ph + off)) * 0.5 * (o.moving ?? 1);
        const front = hx > 0, hy = bodyY + (front ? 30 : 10) + hx * tilt;
        const l1 = front ? 140 : 150, l2 = front ? 150 : 150;
        const k1 = (front ? 0.1 : -0.35) + a - lu * (front ? -0.6 : 0.3), k2 = (front ? -0.1 : 0.7) + (front ? -lift : lift) - a * 0.3 + cr * (front ? 0 : 0.5);
        const kx = hx + Math.sin(k1) * l1, ky = hy + Math.cos(k1) * l1;
        const fx = kx + Math.sin(k1 - k2) * l2, fy = Math.min(-8, ky + Math.cos(k1 - k2) * l2);
        const r0 = front ? 44 : 60, r1 = front ? 20 : 22, r2 = 16;
        ctx.fillStyle = C.ink; tube(ctx, hx, hy, kx, ky, r0 + 5, r1 + 5, front ? 4 : 14, front ? 1 : -1); ctx.fill(); tube(ctx, kx, ky, fx, fy, r1 + 5, r2 + 5); ctx.fill();
        ctx.fillStyle = near ? C.coat : C.dark; tube(ctx, hx, hy, kx, ky, r0, r1, front ? 4 : 14, front ? 1 : -1); ctx.fill(); tube(ctx, kx, ky, fx, fy, r1, r2); ctx.fill();
        ellipse(ctx, kx, ky, r1 + 1, r1 + 1); ctx.fill();
        if (!o.sil && near) { ctx.strokeStyle = col(C.light, 0.8); ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(hx + r0 * 0.5, hy); ctx.lineTo(kx + r1 * 0.5, ky); ctx.stroke(); }
        ctx.fillStyle = near ? C.coat : C.dark; ctx.strokeStyle = C.ink; ctx.lineWidth = 4; ellipse(ctx, fx + 16, fy + 2, 30, 14); ctx.fill(); ctx.stroke();
    };
    legs.filter(l => !l[2]).forEach(l => drawLeg(...l));
    // tail: a sickle curling up over the back, wagging slowly (or tucked when afraid)
    const tw = Math.sin(t * 6) * 0.15 * (o.wag ?? 0.3), tu = o.tail ?? 0.8;
    ctx.strokeStyle = C.ink; ctx.lineWidth = 34; ctx.beginPath(); ctx.moveTo(-230, bodyY - 20); ctx.quadraticCurveTo(-330, bodyY - 120 * tu + 60 * (1 - tu), -290 + tw * 100, bodyY - 200 * tu + 120 * (1 - tu)); ctx.stroke();
    ctx.strokeStyle = C.coat; ctx.lineWidth = 26; ctx.stroke();
    // body
    const bp = () => { ctx.beginPath(); ctx.moveTo(-250, bodyY - 30 + -250 * tilt); ctx.bezierCurveTo(-200, bodyY - 80, 40, bodyY - 70 + 40 * tilt, 170, bodyY - 70 + 170 * tilt);
        ctx.bezierCurveTo(240, bodyY - 60, 250, bodyY + 60, 200, bodyY + 110 + 170 * tilt); ctx.bezierCurveTo(120, bodyY + 140, 40, bodyY + 60, -60, bodyY + 60); ctx.bezierCurveTo(-180, bodyY + 70, -270, bodyY + 60, -250, bodyY - 30 - 250 * tilt); ctx.closePath(); };
    bp(); ctx.fillStyle = o.sil ? C.coat : lg(ctx, 0, bodyY - 80, 0, bodyY + 130, [[0, C.light], [0.3, C.coat], [0.75, C.coat], [1, C.belly]]); ctx.fill();
    ctx.strokeStyle = C.ink; ctx.lineWidth = 5; ctx.stroke();
    if (!o.sil) {
        // ribs (lean, sick), fur strokes, hackles
        ctx.save(); bp(); ctx.clip(); ctx.strokeStyle = 'rgba(80,40,20,0.25)'; ctx.lineWidth = 4;
        for (let k = 0; k < 5; k++) { ctx.beginPath(); ctx.moveTo(-20 + k * 34, bodyY - 30); ctx.quadraticCurveTo(-30 + k * 34, bodyY + 30, -10 + k * 32, bodyY + 80); ctx.stroke(); }
        ctx.fillStyle = 'rgba(70,40,20,0.35)'; ellipse(ctx, -120, bodyY - 30, 90, 40); ctx.fill(); ctx.restore();
        const hk = o.hackles ?? 0; if (hk > 0.02) { ctx.strokeStyle = col(C.dark, 0.6); ctx.lineWidth = 3; for (let k = 0; k < 14; k++) { const px = -40 + k * 16, py = bodyY - 66 + (px > 120 ? (px - 120) * 0.1 : 0); ctx.beginPath(); ctx.moveTo(px, py + 4); ctx.lineTo(px + 8, py - 8 * hk - Math.sin(k) * 3 * hk); ctx.stroke(); } }
        if (o.rim) { ctx.strokeStyle = col(o.rim, 0.8); ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(-250, bodyY - 30); ctx.bezierCurveTo(-200, bodyY - 80, 40, bodyY - 70, 170, bodyY - 70); ctx.stroke(); }
    }
    legs.filter(l => l[2]).forEach(l => drawLeg(...l));
    // neck + head
    const hd = (o.head ?? 0), hx = 210 + lu * 40, hy = bodyY - 90 + hd * 90 + 170 * tilt;
    ctx.fillStyle = C.coat; ctx.strokeStyle = C.ink; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.moveTo(120, bodyY - 60); ctx.quadraticCurveTo(170, bodyY - 120 + hd * 40, hx - 10, hy - 40); ctx.lineTo(hx + 30, hy + 50); ctx.quadraticCurveTo(220, bodyY + 40, 200, bodyY + 90); ctx.closePath(); ctx.fill(); ctx.stroke();
    hpDogHeadSide(ctx, hx, hy, 1, t, Object.assign({}, o, { C }));
    ctx.restore();
    ctx.restore();
}
function hpDogHeadSide(ctx, x, y, s, t, o) {
    const C = o.C || DOG, j = clamp(o.jaw ?? 0), sn = clamp(o.snarl ?? 0), ears = o.ears ?? 0.8, hd = o.head ?? 0;
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.rotate(hd * 0.5 - (o.lunge ?? 0) * 0.15);
    // ears
    for (const [ex, k] of [[-30, 0.85], [0, 1]]) {
        ctx.fillStyle = k < 1 ? C.dark : C.coat; ctx.strokeStyle = C.ink; ctx.lineWidth = 4;
        const back = (1 - ears) * 0.9;
        ctx.save(); ctx.translate(ex, -40); ctx.rotate(-0.25 - back);
        ctx.beginPath(); ctx.moveTo(-26, 0); ctx.lineTo(-4, -96 * k); ctx.lineTo(26, 0); ctx.closePath(); ctx.fill(); ctx.stroke();
        if (!o.sil && k === 1) { ctx.fillStyle = '#d89080'; ctx.beginPath(); ctx.moveTo(-12, -6); ctx.lineTo(-4, -70); ctx.lineTo(12, -6); ctx.closePath(); ctx.fill(); }
        ctx.restore();
    }
    // lower jaw (rotates open)
    ctx.save(); ctx.translate(40, 30); ctx.rotate(j * 0.55);
    ctx.fillStyle = C.coat; ctx.strokeStyle = C.ink; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(-20, 0); ctx.quadraticCurveTo(60, 26, 150, 6); ctx.lineTo(150, -8); ctx.quadraticCurveTo(60, -4, -20, -18); ctx.closePath(); ctx.fill(); ctx.stroke();
    if (!o.sil && j > 0.05) { ctx.fillStyle = '#f2ece0'; for (let k = 0; k < 5; k++) { ctx.beginPath(); ctx.moveTo(40 + k * 22, -8); ctx.lineTo(48 + k * 22, -24 - (k === 4 ? 10 : 0)); ctx.lineTo(56 + k * 22, -8); ctx.fill(); } ctx.fillStyle = '#7a2a30'; ctx.beginPath(); ctx.moveTo(10, -8); ctx.quadraticCurveTo(70, 2, 130, -8); ctx.lineTo(130, -12); ctx.quadraticCurveTo(70, -14, 10, -12); ctx.fill(); }
    ctx.restore();
    // skull + muzzle
    ctx.fillStyle = o.sil ? C.coat : lg(ctx, 0, -70, 0, 50, [[0, C.light], [0.6, C.coat], [1, C.dark]]); ctx.strokeStyle = C.ink; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.moveTo(-60, 40); ctx.quadraticCurveTo(-80, -50, -10, -66); ctx.quadraticCurveTo(50, -72, 80, -40); ctx.quadraticCurveTo(110, -22 - sn * 8, 190, -6 - sn * 6); ctx.quadraticCurveTo(208, 6, 196, 22); ctx.quadraticCurveTo(110, 30, 40, 40); ctx.quadraticCurveTo(0, 60, -60, 40); ctx.closePath(); ctx.fill(); ctx.stroke();
    if (!o.sil) {
        // snarl: wrinkled muzzle, the lip pulled back from the upper teeth
        if (sn > 0.05) {
            ctx.strokeStyle = col(C.dark, 0.8 * sn); ctx.lineWidth = 3; for (let k = 0; k < 4; k++) { ctx.beginPath(); ctx.moveTo(90 + k * 18, -34 + k * 2); ctx.quadraticCurveTo(96 + k * 18, -22, 92 + k * 18, -10); ctx.stroke(); }
            ctx.fillStyle = '#f2ece0'; for (let k = 0; k < 5; k++) { ctx.beginPath(); ctx.moveTo(70 + k * 24, 22); ctx.lineTo(78 + k * 24, 22 + 16 * sn + (k === 1 ? 14 * sn : 0)); ctx.lineTo(86 + k * 24, 22); ctx.fill(); }
            ctx.fillStyle = '#5a1a22'; ctx.beginPath(); ctx.moveTo(60, 20); ctx.quadraticCurveTo(130, 10 - sn * 8, 196, 18); ctx.lineTo(196, 24); ctx.quadraticCurveTo(130, 22, 60, 26); ctx.fill();
        }
        // nose, eye (with the sick glint), drool
        ctx.fillStyle = C.nose; ellipse(ctx, 196, 2, 16, 13); ctx.fill(); ctx.fillStyle = 'rgba(255,255,255,0.5)'; ellipse(ctx, 192, -3, 5, 3); ctx.fill();
        ctx.fillStyle = '#1a0c06'; ellipse(ctx, 40, -30, 14, 11, -0.2); ctx.fill();
        ctx.fillStyle = o.eye ? `rgba(255,${180 - 120 * o.eye},90,1)` : '#c8902a'; ellipse(ctx, 42, -30, 8, 8); ctx.fill();
        ctx.fillStyle = '#080404'; ellipse(ctx, 43, -30, 4, 6); ctx.fill(); ctx.fillStyle = '#fff'; ellipse(ctx, 39, -33, 2.4, 2.4); ctx.fill();
        if (o.eye) glow(ctx, 42, -30, 40, '#ff6a2a', 0.5 * o.eye);
        ctx.strokeStyle = 'rgba(30,10,4,0.8)'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(22, -44 + sn * 6); ctx.lineTo(62, -40 - sn * 4); ctx.stroke();
        if (o.drool) { const dl = o.drool * (40 + 20 * Math.sin(t * 3)); ctx.strokeStyle = 'rgba(230,235,240,0.75)'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(120, 30); ctx.quadraticCurveTo(124 + Math.sin(t * 4) * 6, 30 + dl * 0.6, 118, 30 + dl); ctx.stroke(); ctx.fillStyle = 'rgba(230,235,240,0.8)'; ellipse(ctx, 118, 32 + dl, 4, 5); ctx.fill(); }
        if (o.rim) { ctx.strokeStyle = col(o.rim, 0.85); ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(-10, -66); ctx.quadraticCurveTo(50, -72, 80, -40); ctx.quadraticCurveTo(110, -22, 190, -6); ctx.stroke(); }
    }
    ctx.restore();
}
// the snarling head seen 3/4 from the front (close-up): eyes, wrinkled muzzle, bared teeth, drool
function hpDogHeadFront(ctx, x, y, s, t, o = {}) {
    const sn = clamp(o.snarl ?? 1), j = clamp(o.jaw ?? 0.3), lk = o.look ?? 0;
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.rotate(o.roll || 0);
    ctx.lineJoin = 'round'; ctx.lineCap = 'round';
    const ink = DOG.ink;
    // ears
    for (const sd of [-1, 1]) { ctx.save(); ctx.translate(sd * 150, -170); ctx.rotate(sd * (0.35 + (1 - (o.ears ?? 0.6)) * 0.6)); ctx.fillStyle = DOG.coat; ctx.strokeStyle = ink; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(-60, 40); ctx.lineTo(sd * 10, -170); ctx.lineTo(60, 40); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.fillStyle = '#c88070'; ctx.beginPath(); ctx.moveTo(-30, 30); ctx.lineTo(sd * 6, -110); ctx.lineTo(30, 30); ctx.fill(); ctx.restore(); }
    // skull
    ctx.fillStyle = rg(ctx, -40, -120, 20, 320, [[0, DOG.light], [0.5, DOG.coat], [1, DOG.dark]]); ctx.strokeStyle = ink; ctx.lineWidth = 6;
    ctx.beginPath(); ctx.moveTo(-190, -60); ctx.quadraticCurveTo(-200, -230, 0, -240); ctx.quadraticCurveTo(200, -230, 190, -60); ctx.bezierCurveTo(185, 40, 150, 120, 90, 170); ctx.lineTo(-90, 170); ctx.bezierCurveTo(-150, 120, -185, 40, -190, -60); ctx.closePath(); ctx.fill(); ctx.stroke();
    // muzzle
    ctx.fillStyle = lg(ctx, 0, -20, 0, 260, [[0, DOG.coat], [1, DOG.belly]]);
    ctx.beginPath(); ctx.moveTo(-70, -40); ctx.bezierCurveTo(-150, 40, -120, 210, -50, 250); ctx.quadraticCurveTo(0, 268, 50, 250); ctx.bezierCurveTo(120, 210, 150, 40, 70, -40); ctx.quadraticCurveTo(0, -70, -70, -40); ctx.closePath(); ctx.fill();
    // wrinkles of the snarl
    ctx.strokeStyle = col(DOG.dark, 0.8 * sn); ctx.lineWidth = 5; for (let k = 0; k < 4; k++) for (const sd of [-1, 1]) { ctx.beginPath(); ctx.moveTo(sd * (30 + k * 14), 40 + k * 18); ctx.quadraticCurveTo(sd * (60 + k * 14), 30 + k * 20, sd * (80 + k * 10), 56 + k * 22); ctx.stroke(); }
    // eyes: narrowed, a hard glint
    for (const sd of [-1, 1]) {
        const ex = sd * 82 + lk * 10, ey = -70;
        ctx.fillStyle = '#100604'; ellipse(ctx, ex, ey, 34, 20, sd * 0.25); ctx.fill();
        ctx.fillStyle = o.eye ? '#ffa040' : '#c89030'; ellipse(ctx, ex + lk * 6, ey + 2, 18, 15); ctx.fill();
        ctx.fillStyle = '#050202'; ellipse(ctx, ex + lk * 6, ey + 2, 8, 12); ctx.fill(); ctx.fillStyle = '#fff'; ellipse(ctx, ex + lk * 6 - 6, ey - 4, 4, 4); ctx.fill();
        ctx.strokeStyle = ink; ctx.lineWidth = 8; ctx.beginPath(); ctx.moveTo(ex - sd * 40, ey - 30 + sn * 10); ctx.lineTo(ex + sd * 34, ey - 18 - sn * 10); ctx.stroke();
        if (o.eye) glow(ctx, ex, ey, 70, '#ff6a20', 0.45 * o.eye);
    }
    // mouth: upper lip pulled up, teeth bared, jaw open
    const my = 170, jo = j * 90;
    ctx.fillStyle = '#3a0c12'; ctx.beginPath(); ctx.moveTo(-100, my); ctx.quadraticCurveTo(0, my - 30 * sn, 100, my); ctx.quadraticCurveTo(70, my + 40 + jo, 0, my + 50 + jo); ctx.quadraticCurveTo(-70, my + 40 + jo, -100, my); ctx.fill();
    ctx.fillStyle = '#f4efe2';
    for (let k = -4; k <= 4; k++) { const tx = k * 22, long = Math.abs(k) === 3; ctx.beginPath(); ctx.moveTo(tx - 10, my - 6 * sn); ctx.lineTo(tx, my + (long ? 46 : 20)); ctx.lineTo(tx + 10, my - 6 * sn); ctx.fill(); }
    for (let k = -3; k <= 3; k++) { const tx = k * 24, long = Math.abs(k) === 2; ctx.beginPath(); ctx.moveTo(tx - 10, my + 46 + jo); ctx.lineTo(tx, my + 46 + jo - (long ? 40 : 18)); ctx.lineTo(tx + 10, my + 46 + jo); ctx.fill(); }
    ctx.strokeStyle = ink; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(-100, my); ctx.quadraticCurveTo(0, my - 34 * sn, 100, my); ctx.stroke();
    // nose
    ctx.fillStyle = DOG.nose; ctx.beginPath(); ctx.moveTo(-50, 60); ctx.quadraticCurveTo(0, 30, 50, 60); ctx.quadraticCurveTo(40, 110, 0, 116); ctx.quadraticCurveTo(-40, 110, -50, 60); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.45)'; ellipse(ctx, -14, 58, 16, 7); ctx.fill();
    // drool strands
    if (o.drool) { ctx.strokeStyle = 'rgba(230,236,240,0.8)'; ctx.lineWidth = 4; for (const [dx, k] of [[-60, 1], [40, 0.7], [70, 1.2]]) { const dl = o.drool * k * (60 + 30 * Math.sin(t * 3 + dx)); ctx.beginPath(); ctx.moveTo(dx, my + 40 + jo); ctx.quadraticCurveTo(dx + Math.sin(t * 4 + dx) * 8, my + 40 + jo + dl * 0.6, dx - 4, my + 40 + jo + dl); ctx.stroke(); ctx.fillStyle = 'rgba(230,236,240,0.85)'; ellipse(ctx, dx - 4, my + 44 + jo + dl, 6, 7); ctx.fill(); } }
    if (o.rim) { ctx.strokeStyle = col(o.rim, 0.8); ctx.lineWidth = 8; ctx.beginPath(); ctx.moveTo(190, -60); ctx.quadraticCurveTo(180, 60, 110, 120); ctx.stroke(); ctx.beginPath(); ctx.moveTo(0, -240); ctx.quadraticCurveTo(200, -230, 190, -60); ctx.stroke(); }
    ctx.restore();
}
