// ============================================================================
// STOCKHOLM SYNDROME — 1973 · opening V2, section D: the robbery (10.4545 – 13.6364). Rebuilt after the V1 review:
// "The robbery currently lacks physical energy, urgency and believable human reactions. Rebuild the action
// choreography." Every action has anticipation, a hit and follow-through; nobody moves in lockstep.
//   D1 10.455 – 10.909  inside, low, close to the doors: the two glass leaves burst inward toward the lens and slam
//                       their stops at 60° (10.497, 10.520), rebound and shudder, framing him; he CHARGES through,
//                       running diagonally at the lens (the camera tracking him): pitched into the run, head down and
//                       bouncing, high knees, the feet landing under him (10.576 and 10.839 on the Syndrum, 10.707
//                       between, a camera jolt on each), the gun fist and the free fist pumping, the coat tails
//                       flying out behind; the braking step at 10.839 lands heel first and rocks him back as his left
//                       hand slaps onto the magazine and the gun comes up; the bag woman (foreground left) stops dead
//                       (10.515) and twists back toward him
//   D2 10.909 – 11.364  low and near, looking up at him three-quarter; no doors: above him a dark coffered ceiling and
//                       a globe lamp, below him his coat, belt and jeans coming at the lens (cropped), the hem flaring.
//                       The SMG two-handed, steep; three rounds (10.909, 10.966, 11.023): each kicks it back into him
//                       and climbs the muzzle, his jaw clenches on bared teeth, his head jolts back, the shoulder kicks,
//                       the hair bounces; a star flash lights his face, hands and the gun warm (between rounds his
//                       face falls into shadow), a casing arcs out, a chunk of plaster blows out of the ceiling with a
//                       dust plume and debris falling through the lamp's light, the lamp jumps and swings; he shouts
//                       (11.12: a snap punch-in) and levels the gun on the room (11.2 – 11.34)
//   D3 11.364 – 12.273  the hall reacts, each at a different moment, the gunman a dark shape in the bright doorway:
//                       the newspaper man (foreground left) lets the paper go (11.395) — it falls open and tumbles —
//                       crosses his forearms over his head, fists on the crown, and crouches (11.44); the far
//                       woman's hand flies to her mouth, her bag slips (11.655) and spills (12.045); Elin's hands
//                       slide off the counter as she ducks (11.52); a woman hurries away half-crouched, glancing
//                       back; the old man backs off, windmills, catches the post (11.75), goes over and sits down
//                       hard (12.045), the post tipping after him (12.12); the broadsheet lands (12.267)
//   D4 12.273 – 12.727  Sven at KASSA 2, wide-eyed, brows up, mouth open, flinches on the clap and drops below the
//                       desk (12.29); the handset is left in the air, clacks onto the desk (12.59) and bounces; on the
//                       ledge in front (money tray, banknotes, stamp, slip and chained pen, call bell) everything
//                       jumps on the clap
//   D5 12.727 – 13.636  the cup, close at desk height: Karin drops (12.733), the desk jolts, her hand yanks the
//                       saucer and slides off the edge; the cup skids, tips (12.778), leaves the edge (12.808) and
//                       falls turning, the coffee pouring out in a ribbon and glossy drops; the camera cranes down
//                       with it to her shoes and burgundy skirt, and it shatters on the clap (13.1818): big shards
//                       bounce and skate, the handle spins away, a crown, the puddle spreads; the saucer clatters
//                       down (13.262); two green banknotes see-saw down by the puddle (13.547, 13.587)
// ============================================================================
'use strict';
ssSection(10.4545, 13.6364, 'D');
const SD_R = [10.9091, 10.9659, 11.0227];   // the rounds (the gunshot hit, then the 32nds)
// ---------------------------------------------------------------- the doors
// each leaf's swing (radians, 0 closed .. SD_LEAF_OPEN against its stop): shoved, slams the stop, rebounds and shudders
const SD_LEAF_OPEN = 1.05;   // the leaves stop at 60°, so they stay in frame as two big glass slabs either side of him
function sDLeaf(t, sd) {
    const tA = sd > 0 ? 10.44 : 10.45, tH = sd > 0 ? 10.497 : 10.52, th = SD_LEAF_OPEN;
    if (t < tA) return 0;
    if (t < tH) { const u = (t - tA) / (tH - tA); return th * Math.pow(u, 1.6); }
    const d = t - tH, Tb = sd > 0 ? 0.13 : 0.115;
    return th - (sd > 0 ? 0.34 : 0.3) * Math.abs(Math.sin(Math.PI * d / Tb)) * Math.exp(-d / 0.15) - 0.06 * (1 - Math.exp(-d / 0.4)) + 0.008 * Math.sin(d * 95) * Math.exp(-d / 0.09);
}
// the far wall's doors (a copy of ssHallDoors with the two leaves on their own swings, a shudder in the glass, and an
// o.behind(ctx) hook drawn after the street and before the leaves, for a figure still outside the glass)
function sDDoors(ctx, t, C, o = {}) {
    const V = SS_HALL, D = V.door, Z = V.Z1, P = (X, Y) => ssHP(C, X, Y, Z), zr = Z - (C.Z0 || 0), s = C.f / zr;
    ssHQ(ctx, C, [[V.X0, 0, Z], [V.X1, 0, Z], [V.X1, V.H, Z], [V.X0, V.H, Z]]); ctx.fillStyle = '#b8a688'; ctx.fill();
    ssTexZ(ctx, { f: C.f, cx: C.cx, hy: C.hy, X: C.X, Y: C.Y }, zr, V.X0, V.X1, 0, V.H, 'stone', 2.2, 'overlay', 0.5);
    { const a = P(D.x, 3.45); ctx.save(); ctx.font = `800 ${Math.round(Math.min(s * 0.36, 96))}px Inter`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = 'rgba(40,24,10,0.45)'; ctx.fillText('KREDITBANKEN', a[0] + s * 0.02, a[1] + s * 0.025);
      ctx.fillStyle = lg(ctx, 0, a[1] - s * 0.18, 0, a[1] + s * 0.18, [[0, '#fff0b8'], [0.5, '#c8963a'], [1, '#7a5420']]); ctx.fillText('KREDITBANKEN', a[0], a[1]); ctx.restore(); }
    const x0 = D.x - D.w / 2, x1 = D.x + D.w / 2, A = P(x0, D.h), B = P(x1, 0);
    ctx.save(); ctx.beginPath(); ctx.rect(A[0], A[1], B[0] - A[0], B[1] - A[1]); ctx.clip();
    ctx.fillStyle = lg(ctx, 0, A[1], 0, B[1], [[0, '#fff8ea'], [0.55, '#f6e6c8'], [0.56, '#c8b08c'], [1, '#a89070']]); ctx.fillRect(A[0], A[1], B[0] - A[0], B[1] - A[1]);
    ssStreetView(ctx, A, B, s, t, C);
    ctx.restore();
    ctx.save(); ctx.globalCompositeOperation = 'screen'; ctx.filter = `blur(${Math.max(6, s * 0.25)}px)`; ctx.fillStyle = 'rgba(255,240,210,0.1)'; ctx.fillRect(A[0], A[1], B[0] - A[0], B[1] - A[1]); ctx.restore();
    if (o.behind) o.behind(ctx);
    // the leaves: bronze frames, glass that darkens as it turns from the street, a reflection band that shudders
    for (const sd of [-1, 1]) { const hx = sd < 0 ? x0 : x1, w = D.w / 2, ang = sDLeaf(t, sd), ghosts = [sDLeaf(t - 0.012, sd), sDLeaf(t - 0.006, sd)];
        // a fast leaf leaves a smear of itself: two faint ghosts at its angles a few ms back
        for (const [gi, ga] of ghosts.entries()) { if (Math.abs(ga - ang) < 0.05) continue; const gp = (u, y) => ssHP(C, hx - sd * u * Math.cos(ga), y, Z - u * Math.sin(ga)), gq = [gp(0, 0), gp(0, D.h), gp(w, D.h), gp(w, 0)];
            ctx.save(); ctx.filter = 'blur(6px)'; ctx.fillStyle = `rgba(120,110,100,${0.12 + 0.08 * gi})`; ctx.beginPath(); gq.forEach((p, i) => i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])); ctx.closePath(); ctx.fill(); ctx.strokeStyle = `rgba(74,46,20,${0.25 + 0.15 * gi})`; ctx.lineWidth = Math.max(3, s * 0.1); ctx.stroke(); ctx.restore(); }
        const pt = (u, y) => ssHP(C, hx - sd * u * Math.cos(ang), y, Z - u * Math.sin(ang));
        const q = [pt(0, 0), pt(0, D.h), pt(w, D.h), pt(w, 0)], k = clamp(0.35 + ang / 0.7);
        ctx.beginPath(); q.forEach((p, i) => i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])); ctx.closePath();
        ctx.fillStyle = lg(ctx, q[0][0], q[1][1], q[2][0], q[0][1], [[0, `rgba(60,78,80,${0.3 + 0.4 * k})`], [0.5, `rgba(130,156,160,${0.25 + 0.3 * k})`], [1, `rgba(46,58,60,${0.3 + 0.45 * k})`]]); ctx.fill();
        const jit = 0.06 * Math.sin(t * 140 + sd) * Math.exp(-Math.max(0, t - 10.5) / 0.12) * (t > 10.49 ? 1 : 0);
        ctx.save(); ctx.clip(); ctx.globalCompositeOperation = 'screen'; ctx.fillStyle = lg(ctx, q[0][0], q[1][1], q[2][0], q[0][1], [[0, 'rgba(255,255,255,0)'], [clamp(0.36 + jit), 'rgba(255,250,235,0.7)'], [clamp(0.5 + jit), 'rgba(255,255,255,0)'], [clamp(0.62 + jit), 'rgba(255,255,255,0)'], [clamp(0.68 + jit), 'rgba(255,250,235,0.4)'], [clamp(0.74 + jit), 'rgba(255,255,255,0)']]);
        ctx.fillRect(Math.min(q[0][0], q[2][0]) - 50, q[1][1] - 50, Math.abs(q[2][0] - q[0][0]) + 100, q[0][1] - q[1][1] + 100); ctx.restore();
        ctx.strokeStyle = '#4a2e14'; ctx.lineWidth = Math.max(3, s * 0.13); ctx.lineJoin = 'round'; ctx.stroke(); ctx.strokeStyle = 'rgba(232,192,112,0.55)'; ctx.lineWidth = Math.max(1, s * 0.025); ctx.stroke();
        const b0 = pt(0.15, 1.05), b1 = pt(w - 0.12, 1.05); ctx.strokeStyle = '#d8b060'; ctx.lineWidth = Math.max(4, s * 0.075); ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(b0[0], b0[1]); ctx.lineTo(b1[0], b1[1]); ctx.stroke();
        // the rubber door stop on the floor where the leaf hits
        // the bronze kick plate along the foot of the leaf
        { const kq = [pt(0.02, 0.02), pt(0.02, 0.28), pt(w - 0.02, 0.28), pt(w - 0.02, 0.02)]; ctx.beginPath(); kq.forEach((p, i) => i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])); ctx.closePath(); ctx.fillStyle = lg(ctx, kq[0][0], kq[1][1], kq[2][0], kq[0][1], [[0, '#5a3a18'], [0.5, '#b48a44'], [1, '#4a2e12']]); ctx.fill(); }
        const st = ssHP(C, hx - sd * w * Math.cos(SD_LEAF_OPEN + 0.02), 0.03, Z - w * Math.sin(SD_LEAF_OPEN + 0.02)); ctx.fillStyle = '#2a1a12'; ctx.beginPath(); ctx.ellipse(st[0], st[1], s * 0.05, s * 0.025, 0, 0, TAU); ctx.fill(); }
    ctx.strokeStyle = '#4a2e14'; ctx.lineWidth = Math.max(4, s * 0.14); ctx.strokeRect(A[0], A[1], B[0] - A[0], B[1] - A[1]);
}
// the hall drawn with these doors (ssHall calls ssHallDoors; it is swapped for the frame and restored)
function sDHall(ctx, t, C, o = {}) {
    const orig = ssHallDoors; ssHallDoors = sDDoors;
    try { ssHall(ctx, t, C, o); } finally { ssHallDoors = orig; }
}
// the street light poured in through the open doors (ssDoorSpill with a lighter, narrower body shadow that fades)
function sDSpill(ctx, t, C, open, o = {}) {
    const V = SS_HALL, D = V.door, zN = (C.Z0 || 0) + 0.35, P = (X, Y, Z) => ssHP(C, X, Y, Z), k = clamp(open);
    if (k < 0.02) return; const zf = Math.max(zN + 1.4, V.Z1 - 7);
    const q = [P(D.x - D.w / 2, 0, V.Z1), P(D.x + D.w / 2, 0, V.Z1), P(D.x + D.w * 0.9, 0, zf), P(D.x - D.w * 0.9, 0, zf)];
    ctx.save(); ctx.globalCompositeOperation = 'screen'; ctx.filter = 'blur(10px)';
    ctx.fillStyle = lg(ctx, 0, q[0][1], 0, q[2][1], [[0, `rgba(255,236,200,${0.45 * k})`], [1, 'rgba(255,236,200,0)']]); ctx.beginPath(); q.forEach((p, i) => i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])); ctx.closePath(); ctx.fill(); ctx.restore();
    for (const sh of o.shadows || []) { const zE = Math.max(zN + 1.6, sh.Z - (sh.len ?? 4)), a = P(sh.X - 0.13, 0, sh.Z), b = P(sh.X + 0.13, 0, sh.Z), c = P(sh.X + 0.22, 0, zE), d = P(sh.X - 0.22, 0, zE);
        ctx.save(); ctx.globalCompositeOperation = 'multiply'; ctx.filter = 'blur(7px)'; ctx.fillStyle = lg(ctx, 0, a[1], 0, c[1], [[0, `rgba(70,46,30,${(sh.a ?? 0.5) * k})`], [1, 'rgba(70,46,30,0)']]); ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.lineTo(c[0], c[1]); ctx.lineTo(d[0], d[1]); ctx.closePath(); ctx.fill(); ctx.restore(); }
}
// a shove of dust and grit off the door frame when the leaves hit their stops (screen space, from (x, y))
function sDDoorDust(ctx, x, y, t, t0, s, seed) {
    const d = t - t0; if (d < 0 || d > 1.2) return; const r = rngFrom(seed);
    ctx.save(); ctx.globalCompositeOperation = 'screen'; ctx.filter = `blur(${Math.max(3, 10 * s)}px)`;
    for (let k = 0; k < 7; k++) { const a = r() * TAU, rr = (40 + 90 * r()) * s * (0.4 + d * 2), yy = y + d * 70 * s - k * 12 * s; ctx.fillStyle = `rgba(255,236,200,${0.22 * Math.exp(-d / 0.45)})`; ctx.beginPath(); ctx.arc(x + Math.cos(a) * rr * 0.6, yy + Math.sin(a) * rr * 0.3, rr * 0.6, 0, TAU); ctx.fill(); }
    ctx.restore();
    for (let k = 0; k < 14; k++) { const vx = (r() - 0.5) * 260 * s, vy = -r() * 160 * s, px = x + vx * d, py = y + vy * d + 900 * s * d * d; ctx.fillStyle = `rgba(230,214,186,${0.8 * Math.exp(-d / 0.6)})`; ctx.fillRect(px, py, 3 * s + 1, 3 * s + 1); }
}
// ---------------------------------------------------------------- the gunman carrying the gun (walk arms)
// the gun across his body in both hands: the grip in his right hand (screen left) at the hip, the barrel forward and
// up to his left; aim 0 low .. 1 up at the shoulder; bob (px) lets the gun lag the walk's bounce
function sDGunArms(info, P, Lt, aim, o = {}) {
    const s = info.s, sL = info.sockets.L, sR = info.sockets.R, bob = o.bob || 0;
    const gx = lerp(sL[0] + 120 * s, sL[0] + 50 * s, aim) + (o.dx || 0), gy = lerp(sL[1] + 800 * s, sL[1] + 300 * s, aim) + bob, grot = lerp(-0.55, -0.2, aim) + (o.rot || 0), gs = s * 13;
    const gun = c => ssGun(c, gx, gy, gs, grot, Lt, { flash: 0, seed: 1 });
    const gripHand = (c, q) => { const M = c.getTransform(); c.setTransform(CV2_BASE); gun(c); c.setTransform(M);
        return cvHand2(c, q.wx + q.fwdx * 6, q.wy + q.fwdy * 6, 1, Math.atan2(q.fwdy, q.fwdx) + Math.PI / 2 + 0.25, -1, P.skin, Lt, { pose: 'fist', roll: 1.25, size: 1.08 }); };
    const sup = 26 + (o.supLag || 0);
    return { G: { gx, gy, grot, gs },
        L: { w: [gx - 1 * gs, gy + 2 * gs], elbow: [sL[0] - 80 * s, lerp(sL[1] + 560 * s, sL[1] + 390 * s, aim) + bob * 0.5], handFn: gripHand },
        R: { w: [gx + (Math.cos(grot) * sup - Math.sin(grot) * 4) * gs, gy + (Math.sin(grot) * sup + Math.cos(grot) * 4) * gs], elbow: [sR[0] + 100 * s, lerp(sR[1] + 560 * s, sR[1] + 340 * s, aim) + bob * 0.5], hand: { pose: 'hold', roll: 1.9 } } };
}
// his path through the doors: charging (3 m/s) from outside, crossing the threshold at 10.47, braking from 10.62;
// footfalls on the Syndrum (10.577) and the braking step (10.84)
const SD_GW = { X0: 0.22, Z0: 20.35, head: -0.3, t0: 10.0, cad: 3.8, ph: -0.19 };
function sDGunDist(t) {
    const v = 3.0, t1 = 10.62, t2 = 10.95, d1 = v * (t1 - SD_GW.t0);
    if (t < t1) return v * (t - SD_GW.t0);
    const u = clamp((t - t1) / (t2 - t1)); return d1 + v * (t2 - t1) * (u - u * u / 2);
}
function sDGunWalkO(t, Lt, extra = {}) {
    const brake = smooth(span(t, 10.62, 10.9));
    return Object.assign({ X0: SD_GW.X0, Z0: SD_GW.Z0, t0: SD_GW.t0, head: SD_GW.head, cad: SD_GW.cad, ph: SD_GW.ph, dist: sDGunDist, tRef: 10.25, lean: false, lift: 0.11, armK: 0.4, shadow: 0.4,
        ex: { browDown: 0.75, browIn: 0.45, press: 0.25, jaw: 0.04, yaw: lerp(-0.2, 0.05, brake), lookX: lerp(-0.25, 0.15, brake), blink: 0, flare: 0.4, pitch: -0.04 },
        arms: info => { const g = sDGunArms(info, SS.gunman, Lt, lerp(0.2, 0.55, smooth(span(t, 10.64, 10.92))), { bob: 22 * info.s * Math.sin(info.cyc * 2 + 0.6) * (1 - brake * 0.7), rot: 0.07 * Math.sin(info.cyc * 2 + 1.2) * (1 - brake) }); return { L: g.L, R: g.R }; } }, extra);
}
// the gunman walking: leaned into the stride (the whole figure tipped about the planted feet, more while charging)
function sDGunWalk(ctx, C, t, Lt, extra = {}) {
    const o = sDGunWalkO(t, Lt, extra), W = ssWalkPose(C, SS.gunman, t, o), brake = smooth(span(t, 10.66, 10.92));
    const lean = (0.1 * Math.sin(o.head) - 0.02) * (1 - brake) + 0.025 * Math.sin(W.cyc * 2 - 0.4) * (1 - brake);
    ctx.save(); ctx.translate(W.x, W.y); ctx.rotate(lean); ctx.translate(-W.x, -W.y);
    const R = ssWalk(ctx, C, SS.gunman, Lt, t, o); ctx.restore(); return R;
}
// a motion smear behind a fast figure: two ghosts a few frames back, soft, fading with the speed
function sDSmear(ctx, key, k, fn) { if (k < 0.03) return; cvBlurLayer(ctx, key + 'a', 3, c => fn(c, 0.05), 0.16 * k); cvBlurLayer(ctx, key + 'b', 2, c => fn(c, 0.025), 0.24 * k); }
// ---------------------------------------------------------------- the SMG (a Kpist m/45 type: short, a perforated
// barrel jacket, a box magazine in its housing ahead of the trigger, a tubular stock folded along the side)
// origin = the pistol grip where the fist closes on it; +x = toward the muzzle; s = px per cm. o.flash 0..1, o.seed
function sDSmg(ctx, x, y, s, rot, Lt, o = {}) {
    const metal = '#26282c', hi = mix(metal, Lt.key || '#ffffff', 0.45), lo = _dk(metal, 0.55), wood = '#3e2616';
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s * (o.fore ?? 1), s);
    const tube = (x0, x1, yc, r, c) => { ctx.fillStyle = lg(ctx, 0, yc - r, 0, yc + r, [[0, col(mix(c, Lt.key || '#fff', 0.4))], [0.3, col(c)], [1, col(_dk(c, 0.6))]]); ctx.beginPath(); ctx.roundRect(x0, yc - r, x1 - x0, 2 * r, r * 0.5); ctx.fill(); ctx.strokeStyle = 'rgba(10,8,8,0.8)'; ctx.lineWidth = 0.35; ctx.stroke(); };
    // the folded stock: two tubes from the hinge at the rear, along the side, and the butt plate hanging by the magazine
    ctx.strokeStyle = col(mix(metal, '#8a8c90', 0.35)); ctx.lineWidth = 1.1; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(-15, -4.2); ctx.lineTo(-16.5, -2.2); ctx.lineTo(1.5, -1.2); ctx.moveTo(-16.5, -2.2); ctx.lineTo(-15.5, 0.6); ctx.lineTo(1.5, 1.4); ctx.stroke();
    ctx.fillStyle = col(_dk(metal, 0.2)); ctx.beginPath(); ctx.roundRect(1.2, -2.4, 2.2, 6.4, 0.8); ctx.fill();
    // receiver, jacket (holes), muzzle
    tube(-15, 15, -4.2, 2.5, metal); tube(14, 33, -4.2, 2.1, metal);
    ctx.fillStyle = 'rgba(0,0,0,0.8)'; for (let k = 0; k < 6; k++) { ctx.beginPath(); ctx.ellipse(16.5 + k * 2.9, -4.3, 0.85, 0.75, 0, 0, TAU); ctx.fill(); }
    tube(32.5, 36.5, -4.2, 1.15, _dk(metal, 0.1));
    ctx.fillStyle = col(metal); ctx.fillRect(9, -8.0, 1.8, 1.6); ctx.fillRect(34.5, -6.6, 0.9, 1.3);   // cocking handle, front sight
    // the magazine housing ahead of the trigger and the box magazine, a little forward
    ctx.fillStyle = col(_dk(metal, 0.1)); ctx.beginPath(); ctx.roundRect(4.5, -2.2, 6.5, 7, 1); ctx.fill();
    ctx.save(); ctx.translate(7.8, 4); ctx.rotate(0.07); ctx.scale(1, o.magK ?? 1);
    if (o.box) { ctx.fillStyle = col(_dk(metal, 0.35)); ctx.beginPath(); ctx.moveTo(-2.9, 0); ctx.lineTo(2.9, 0); ctx.lineTo(3.3, 19); ctx.lineTo(-2.5, 19.6); ctx.closePath(); ctx.fill();
        ctx.fillStyle = lg(ctx, -2.4, 0, 1.6, 0, [[0, col(mix(metal, '#8a8c90', 0.35))], [1, col(metal)]]); ctx.beginPath(); ctx.moveTo(-2.9, 0); ctx.lineTo(1.2, 0); ctx.lineTo(1.4, 19.2); ctx.lineTo(-2.5, 19.6); ctx.closePath(); ctx.fill();
        ctx.fillStyle = col(hi); ctx.fillRect(-2.9, 0, 0.6, 19.4); ctx.fillStyle = 'rgba(0,0,0,0.55)'; ctx.fillRect(-2.6, 18.6, 6, 1.2); }
    else { ctx.fillStyle = lg(ctx, -2.8, 0, 2.8, 0, [[0, col(lo)], [0.45, col(hi)], [1, col(lo)]]); ctx.beginPath(); ctx.roundRect(-2.6, 0, 5.2, 19, [0, 0, 1.2, 1.2]); ctx.fill(); }
    ctx.strokeStyle = 'rgba(0,0,0,0.45)'; ctx.lineWidth = 0.35; for (let k = 1; k < 5; k++) { ctx.beginPath(); ctx.moveTo(-2.6, k * 3.8); ctx.lineTo(2.6, k * 3.8); ctx.stroke(); } ctx.restore();
    // the trigger guard and the pistol grip (wood), raked back
    ctx.strokeStyle = col(metal); ctx.lineWidth = 0.9; ctx.beginPath(); ctx.moveTo(-2.5, -1.8); ctx.quadraticCurveTo(1.5, 4.2, 4.6, -1.5); ctx.stroke();
    ctx.fillStyle = lg(ctx, -5, 0, 1, 0, [[0, col(_dk(wood, 0.35))], [0.5, col(wood)], [1, col(_dk(wood, 0.5))]]); ctx.beginPath(); ctx.moveTo(-6.5, -2); ctx.lineTo(-1.2, -2); ctx.lineTo(-2.6, 9.5); ctx.quadraticCurveTo(-5.5, 10.6, -8.6, 9.2); ctx.closePath(); ctx.fill();
    // a glint along the top from the key
    ctx.strokeStyle = col(Lt.rim || Lt.key || '#ffffff', 0.5); ctx.lineWidth = 0.55; ctx.beginPath(); ctx.moveTo(-14, -6.4); ctx.lineTo(32, -6.0); ctx.stroke();
    ctx.restore();
}
// a muzzle flash, star-shaped: a white core, long tongues (one forward, side jets through the jacket), a warm halo;
// at (x, y), the barrel's screen angle rot, size R px, strength f
function sDFlash(ctx, x, y, rot, R, f, seed) {
    if (f < 0.01) return; const r = rngFrom(seed);
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.globalCompositeOperation = 'lighter';
    ctx.fillStyle = rg(ctx, R * 0.25, 0, 0, R * 1.4, [[0, col('#fff4d0', 0.75 * f)], [0.35, col('#ffb048', 0.35 * f)], [1, col('#ff6010', 0)]]); ctx.beginPath(); ctx.arc(R * 0.25, 0, R * 1.4, 0, TAU); ctx.fill();
    const tongues = [[0, 1.35], [0.55, 0.62], [-0.55, 0.62], [1.2, 0.42], [-1.2, 0.42], [0.25, 0.9], [-0.25, 0.9], [1.8, 0.3], [-1.8, 0.3]];
    for (const [a0, L0] of tongues) { const a = a0 + (r() - 0.5) * 0.25, L = R * L0 * (0.8 + 0.4 * r()) * f, w = R * 0.09 * (0.7 + 0.5 * r());
        ctx.fillStyle = lg(ctx, 0, 0, Math.cos(a) * L, Math.sin(a) * L, [[0, col('#ffffff', 0.95 * f)], [0.4, col('#ffd060', 0.9 * f)], [1, col('#ff7020', 0)]]);
        ctx.beginPath(); ctx.moveTo(-Math.sin(a) * w, Math.cos(a) * w); ctx.lineTo(Math.cos(a) * L, Math.sin(a) * L); ctx.lineTo(Math.sin(a) * w, -Math.cos(a) * w); ctx.closePath(); ctx.fill(); }
    ctx.fillStyle = col('#ffffff', f); ctx.beginPath(); ctx.ellipse(R * 0.12, 0, R * 0.26 * f, R * 0.15 * f, 0, 0, TAU); ctx.fill();
    ctx.restore();
}
// the shot-space point k units along a drawn hand's forward axis (from inside a handFn: c, q)
function sDHandPt(c, q, k) { const p = CV2_BASE.inverse().transformPoint(c.getTransform().transformPoint(new DOMPoint(q.wx + q.fwdx * k, q.wy + q.fwdy * k))); return [p.x, p.y]; }
// ---------------------------------------------------------------- D1 · the forceful entry (10.4545 – 10.9091)
// Inside, at knee height, three metres from the doors, a little wide: the two tall bronze-framed glass leaves fill
// the frame. On the stop they burst inward toward the lens, sweeping through the left and right thirds, and slam
// their stops (10.497 / 10.520), shudder and rebound. He charges through, running diagonally at the lens (the camera
// tracks him), the torso pitched into the run, the coat tails flying, every footfall planted (10.576, 10.707, 10.839,
// each a jolt of the camera); he brakes on the last, heel first, into a big medium shot, the gun coming up. The street
// light pours in and his hard shadow shoots across the floor toward the lens. In the foreground at the left, the
// woman walking in with her bag stops dead (10.515) and twists back toward him, a hand flying to her chest.
const SD_LT_BACK = { x: 0.15, key: '#6a5a50', amb: '#1a100c', rim: '#fff0cc', rimK: 3.0, k: 0.42 };
// round 3: a CHARGE. He runs diagonally at the lens (from the left of the doorway toward screen right), so the stride
// reads in three-quarter: footfalls every 0.131 s (10.445, 10.576, 10.707, then the braking step 10.839, heel first,
// leaning back); the body pitched 15-20 degrees into the run, the head down and bouncing, the arms pumping (the gun
// in the right hand at port, the left fist driving), the coat tails flying out behind.
const SD1 = { v: 4.7, t0: 10.0, tX: 10.49, b0: 10.72, b1: 10.92, Xd: -0.55, head: 0.3, camZ: 16.0, cad: 1 / 0.1313, falls: [10.445, 10.576, 10.707, 10.839] };   // Xd: where he crosses the threshold
SD1.ph = 5 - (10.576 - SD1.t0) * SD1.cad;   // step 5 lands on the syndrum at 10.576
SD1.Z0 = SS_HALL.Z1 + SD1.v * (SD1.tX - SD1.t0) * Math.cos(SD1.head); SD1.X0 = SD1.Xd - SD1.v * (SD1.tX - SD1.t0) * Math.sin(SD1.head);
function sD1Dist(t) { if (t < SD1.b0) return SD1.v * (t - SD1.t0); const d0 = SD1.v * (SD1.b0 - SD1.t0), T = SD1.b1 - SD1.b0, u = clamp((t - SD1.b0) / T); return d0 + SD1.v * T * (u - u * u / 2); }
// the brake: the planted step at 10.839 stops him, the body rocks back over it
function sD1CamX(t) { const d = sD1Dist(Math.max(t, 10.4)), X = SD1.X0 + Math.sin(SD1.head) * d; return lerp(-0.4, X + 0.04, smooth(span(t, 10.47, 10.62))); }
function sD1Back(t) { return smooth(span(t, 10.8, 10.85)) * (1 - 0.55 * smooth(span(t, 10.87, 10.92))); }
// his arms: running, the gun hand (right, screen left) pumps with the SMG held at port (muzzle up), the left fist
// drives opposite; on the braking step the left hand comes across onto the magazine and the gun rises to fire
function sD1GunArms(t, Lt, P) {
    const up = smooth(span(t, 10.77, 10.9)), grab = smooth(span(t, 10.76, 10.86));
    return info => { const s = info.s, sL = info.sockets.L, sR = info.sockets.R, run = 1 - smooth(span(t, SD1.b0, SD1.b1 - 0.04)), pm = Math.sin(info.cyc + 0.9) * run;
        // the gun hand: at the chest, pumping up and forward / down and back
        const gx = lerp(sL[0] + 150 * s + 40 * s * pm, sL[0] + 190 * s, up), gy = lerp(sL[1] + 560 * s - 150 * s * pm, sL[1] + 470 * s, up);
        const rot = lerp(-1.3 + 0.14 * pm, -1.08, up), gsc = s * 18.9;
        const dir = [Math.cos(rot), Math.sin(rot)], nrm = [-dir[1], dir[0]], mag = [gx + dir[0] * 9 * gsc + nrm[0] * 6 * gsc, gy + dir[1] * 9 * gsc + nrm[1] * 6 * gsc];
        let Gp = [gx, gy];
        const grip = (c, q) => { Gp = sDHandPt(c, q, 40); const M = c.getTransform(); c.setTransform(CV2_BASE); sDSmg(c, Gp[0], Gp[1], gsc, rot, Lt, { box: true, magK: 0.7 }); c.setTransform(M);
            return cvHand2(c, q.wx + q.fwdx * 6, q.wy + q.fwdy * 6, 1, Math.atan2(q.fwdy, q.fwdx) + Math.PI / 2 + 0.25, -1, P.skin, Lt, { pose: 'fist', roll: 1.25, size: 1.08 }); };
        // the free fist: elbow bent near 90, driving opposite the gun hand
        const fW = [sR[0] + 10 * s - 50 * s * pm, sR[1] + 560 * s + 250 * s * pm], fE = [sR[0] + 150 * s + 30 * s * pm, sR[1] + 380 * s - 30 * s * pm];
        const R = { w: [lerp(fW[0], mag[0] - 20 * s, grab), lerp(fW[1], mag[1] - 30 * s, grab)], elbow: [lerp(fE[0], sR[0] + 110 * s, grab), lerp(fE[1], sR[1] + 470 * s, grab)], hand: { poseA: cv2PoseMix('fist', 'relaxed', smooth(span(grab, 0.08, 0.5))), poseB: 'cup', k: smooth(span(grab, 0.62, 1)), roll: lerp(1.1, 1.7, grab), size: lerp(1.0, 1.05, grab) } };   // the fist opens as it reaches, the fingers close round the jacket on contact
        return { L: { w: [gx - 30 * s, gy - 30 * s], elbow: [sL[0] - 70 * s + 30 * s * pm, lerp(sL[1] + 430 * s + 60 * s * pm, sL[1] + 470 * s, up)], hand: { pose: 'fist', roll: 1.25 }, handFn: grip }, R }; };
}
function sD1GunO(t, Lt) {
    const brake = smooth(span(t, SD1.b0, SD1.b1)), run = 1 - brake, P = SS.gunman, cyc = ((t - SD1.t0) * SD1.cad + SD1.ph) * 0.5 * TAU, hp = Math.sin(cyc * 2 - 1.4);
    return { X0: SD1.X0, Z0: SD1.Z0, t0: SD1.t0, head: SD1.head, cad: SD1.cad, ph: SD1.ph, dist: sD1Dist, tRef: 10.3, lean: false, lift: lerp(0.3, 0.06, brake), bounce: 1, shadow: 0.45, persp: true,
        ex: { browDown: 0.9, browIn: 0.6, press: 0.25 * brake, jaw: 0.14 * run + 0.08 * brake, teethOnly: 0.3 * run, yaw: lerp(0.06, 0.16, brake), lookX: lerp(-0.25, 0.35, brake), lookY: lerp(-0.45, -0.1, brake),
            pitch: lerp(0.16, 0.0, brake) - 0.12 * sD1Back(t), shoulders: lerp(0.75, 0.35, brake), flare: 0.7, blink: 0, neck: 0.4, hairBounce: (16 * hp) * run + 10 * sD1Back(t), hairLag: 0.7 * run - 0.4 * sD1Back(t), hairSwing: 0.06 * Math.sin(cyc - 0.8) * run },
        arms: sD1GunArms(t, Lt, P) };
}
// the coat tails, flying out behind him (drawn first, behind the figure): two leather flaps from the hips, streaming
// back and up with the run, fluttering; they drop as he brakes and kick forward on the braking step
function sD1Tails(c, W, P, t) {
    const s = W.s, run = 1 - smooth(span(t, SD1.b0, SD1.b1)), back = sD1Back(t), sk = sd => cvFig2Socket(W.x, W.y, s, P, W.fo, sd);
    const lea = P.leather || '#5e3a22';
    for (const sd of [-1, 1]) { const S_ = sk(sd), top = [S_[0] + sd * 10 * s, S_[1] + 500 * s], hem = S_[1] + 860 * s, fl = Math.sin(t * 38 + sd * 1.7) * 26 * s * run;
        const out = sd < 0 ? (300 * run + 50) * s : (230 * run + 30) * s, lift = (170 * run - 60 * back) * s;
        const p1 = [top[0] + sd * out * 0.45, top[1] + 120 * s], tip = [top[0] + sd * out, hem - lift + fl], tip2 = [top[0] + sd * out * 0.55, hem - lift * 0.5 + 60 * s - fl * 0.5];
        c.fillStyle = lg(c, top[0], top[1], tip[0], tip[1], [[0, col(_dk(lea, 0.45))], [1, col(_dk(lea, 0.15))]]);
        c.beginPath(); c.moveTo(top[0], top[1] - 40 * s); c.quadraticCurveTo(p1[0], p1[1] - 60 * s, tip[0], tip[1]); c.quadraticCurveTo(lerp(tip[0], tip2[0], 0.5) + sd * 10 * s, lerp(tip[1], tip2[1], 0.5) + 30 * s, tip2[0], tip2[1]); c.lineTo(top[0] - sd * 30 * s, hem - 40 * s); c.closePath(); c.fill();
        c.strokeStyle = col(_dk(lea, 0.65), 0.8); c.lineWidth = 3 * s; c.stroke(); }
}
shot2(10.4545, 10.9091, (ctx, lt, t) => {
    const hh = ssHand(t, 3, 61), slam = Math.max(...[10.497, 10.52].map(c => t >= c ? Math.exp(-(t - c) / 0.07) : 0));
    const step = SD1.falls.reduce((a, f) => a + (t >= f ? Math.exp(-(t - f) / 0.05) * Math.cos((t - f) * 55) : 0), 0);
    const push = Math.pow(clamp(lt / 0.4545), 1.6), C = { f: 1150, cx: 540 + hh.x + Math.sin(t * 71) * slam * 7, hy: 1250 + hh.y + Math.cos(t * 63) * slam * 5 + 14 * step, X: sD1CamX(t), Y: 0.5, Z0: SD1.camZ - 0.35 + 0.65 * push };
    // a Dutch tilt that grows as he comes on (the frame scaled a little so the corners stay covered)
    const tilt = -0.025 - 0.035 * push + 0.006 * step; ctx.save(); ctx.translate(540, 960); ctx.rotate(tilt); ctx.scale(1.07, 1.07); ctx.translate(-540, -960);
    const brake = smooth(span(t, SD1.b0, SD1.b1)), run = 1 - brake;
    const near = smooth(span(t, 10.5, 10.85)), Lt = { x: 0.2, key: col(mix('#6a5a50', '#c8a888', near)), amb: '#1a100c', rim: '#fff0cc', rimK: lerp(3.2, 2.0, near), k: lerp(0.42, 0.7, near) };
    const go = sD1GunO(t, Lt), W0 = ssWalkPose(C, SS.gunman, t, go), outside = W0.P0.Z > SS_HALL.Z1 + 0.05 || t < 10.515;   // behind the leaf he shoves until it is open
    // the gunman: leaned into the run (a forward pitch reads, toward the lens, as a drop of the head and hunched shoulders)
    const gunFig = (c, dt = 0) => { const td = t - dt, o = dt ? sD1GunO(td, Lt) : go; c.save(); const W = ssWalkPose(C, SS.gunman, td, o), br = smooth(span(td, SD1.b0, SD1.b1 - 0.04));
        // the lean, about the feet: into the run (15-20 degrees; in three-quarter it shows as a tilt toward screen right
        // and a dropped head), a bob with each stride, back over the braking step
        const lean = 0.17 * (1 - br) + 0.035 * Math.sin(W.cyc * 2 - 0.6) * (1 - br) - 0.15 * sD1Back(td);
        c.translate(W.x, W.y); c.rotate(lean); c.translate(-W.x, -W.y); sD1Tails(c, W, SS.gunman, td); ssWalk(c, C, SS.gunman, Lt, td, o); c.restore(); };
    sDHall(ctx, t, C, { doorOpen: 1, behind: outside ? c => gunFig(c) : null });
    // the street light poured across the floor, and his hard shadow shooting toward the lens
    const open = clamp(Math.max(sDLeaf(t, -1), sDLeaf(t, 1)) / 1.2);
    { const V = SS_HALL, D = V.door, zN = C.Z0 + 0.8, q = [ssHP(C, D.x - D.w / 2, 0, V.Z1), ssHP(C, D.x + D.w / 2, 0, V.Z1), ssHP(C, D.x + D.w * 0.95, 0, zN), ssHP(C, D.x - D.w * 0.95, 0, zN)];
      ctx.save(); ctx.globalCompositeOperation = 'screen'; ctx.filter = 'blur(5px)'; ctx.fillStyle = lg(ctx, 0, q[0][1], 0, q[2][1], [[0, `rgba(255,232,190,${0.5 * open})`], [1, `rgba(255,232,190,${0.18 * open})`]]);
      ctx.beginPath(); q.forEach((p, i) => i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])); ctx.closePath(); ctx.fill(); ctx.restore();
      if (W0.P0.Z < V.Z1 + 0.5) {   // his shadow, cast by the low sun behind him: legs, body, head, ~2.6 m long
          const Zf = Math.min(W0.P0.Z, V.Z1), Xf = W0.P0.X, L = 2.6, pnt = (u, hw) => ssHP(C, Xf + hw, 0, Math.max(C.Z0 + 0.25, Zf - u * L));
          const prof = [[0, 0.1], [0.4, 0.15], [0.5, 0.22], [0.78, 0.24], [0.84, 0.1], [0.89, 0.12], [0.96, 0.07], [1.0, 0.0]];
          ctx.save(); ctx.globalCompositeOperation = 'multiply'; ctx.filter = 'blur(2.5px)'; ctx.fillStyle = `rgba(92,62,42,${0.8 * open})`; ctx.beginPath();
          prof.forEach(([u, hw], i) => { const p = pnt(u, -hw); i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1]); }); for (let i = prof.length - 1; i >= 0; i--) { const p = pnt(prof[i][0], prof[i][1]); ctx.lineTo(p[0], p[1]); }
          ctx.closePath(); ctx.fill(); ctx.restore(); } }
    ssStanchions(ctx, C, [[1.55, 17.2], [1.55, 18.4]], t);
    for (const sd of [-1, 1]) { const hx = SS_HALL.door.x + sd * SS_HALL.door.w / 2, p = ssHP(C, hx, 1.7, SS_HALL.Z1 - 0.15); sDDoorDust(ctx, p[0], p[1], t, sd > 0 ? 10.497 : 10.52, C.f / 3.1 / 220, 71 + sd); }
    if (!outside) { if (!window.__SDNOSMEAR) sDSmear(ctx, 'sD1g', run * 0.8, (c, dt) => gunFig(c, dt)); gunFig(ctx); }
    // the woman in the foreground (left), walking in with her bag: on the slam she stops dead and twists back to him
    const wP = SS_HALL_PPL.c3, tS = 10.515, startle = smooth(span(t, tS, tS + 0.1)), recoil = ssGasp(t, tS, 0.05, 0.35);
    const wo = { X0: -0.54, Z0: 18.25, t0: 9.6, head: -0.3, v: 1.15, cad: 1.9, ph: 0.1, tRef: 10.2, persp: true, bag: { side: 'L', col: '#7a3a1a', w: 0.24, h: 0.17 }, shadow: 0.4,
        ex: { yaw: lerp(-0.2, 0.95, startle), lookX: lerp(-0.2, 1.0, startle), lookY: -0.1, pitch: -0.05 * startle, browUp: 0.9 * startle, fearBrow: 0.6 * startle, wide: 0.75 * startle, jaw: 0.22 * startle, shoulders: 0.7 * recoil + 0.35 * startle, blink: t > tS && t < tS + 0.05 ? 0.8 : 0 },
        arms: info => startle > 0.02 ? { R: (() => { const sR = info.sockets.R, sL = info.sockets.L, s = info.s, h = smooth(span(t, tS + 0.01, tS + 0.14)); const A0 = ssWalkArm(info, 1, sR, 1), cx = (sL[0] + sR[0]) / 2;
            return { w: [lerp(A0.w[0], cx + 40 * s, h), lerp(A0.w[1], sR[1] + 240 * s, h)], elbow: [lerp(A0.elbow[0], sR[0] + 90 * s, h), lerp(A0.elbow[1], sR[1] + 430 * s, h)], hand: { pose: h > 0.5 ? 'flat' : 'relaxed', roll: lerp(0.25, 1.0, h), size: 0.86 } }; })() } : null };
    ssWalk(ctx, C, wP, Object.assign({}, SS_LT_DAY, { x: 0.3 }), Math.min(t, tS + 0.012 * startle), wo);
    // the beam in the doorway (local), dust in it
    { const dp = ssHP(C, SS_HALL.door.x, 1.3, SS_HALL.Z1); ctx.save(); ctx.globalCompositeOperation = 'screen'; glow(ctx, dp[0], dp[1], 520, '#fff0d0', 0.18 * open); ctx.restore(); }
    ssHallFinish(ctx, t, C, { sun: 0.6 });
    ctx.restore();
    vignette(ctx, 0.5);
}, { post: { grade: 'rgba(150,110,60,0.1)', vig: 0.9 }, name: 'D1 the doors burst inward: he charges at the lens' });
// ---------------------------------------------------------------- D2 · the burst into the ceiling (10.9091 – 11.3636)
// Low and near, looking up at him in three-quarter view (turned to screen right, head turned up to the gun). He holds
// the SMG in both hands, steep, the muzzle beside his face. Each round (10.909, 10.966, 11.023): the muzzle climbs, the
// gun is driven back at him, his jaw clenches on bared teeth, his head jolts back and his shoulder kicks; a star flash
// lights him warm; a casing arcs out with a glint; a chunk of plaster blows out of the coffers with a plume, the lamp
// jumps and swings. He shouts (11.12) and from 11.2 swings the gun down level onto the room (screen right).
function sDKick(t, t0) { const d = t - t0; if (d < 0) return 0; return d < 0.012 ? d / 0.012 : Math.exp(-(d - 0.012) / 0.055); }
// the gun's state: screen angle, kick-back (px at s=1), body jolt, the bounce after each round, the level-off
function sDRecoil(t) {
    let k = 0, n = 0, bo = 0; for (const r of SD_R) { k += sDKick(t, r); if (t >= r) { n++; const d = t - r; bo += Math.exp(-d / 0.12) * Math.sin(d * 34); } }
    const level = smooth(span(t, 11.2, 11.34)), climb = 0.055 * n * (1 - level), dl = Math.max(0, t - 11.34), settle = t > 11.34 ? Math.exp(-dl / 0.08) * Math.sin(dl * 40) : 0;
    return { k, n, bo, level, rot: lerp(-1.15, -0.08, level) - 0.16 * k - climb + 0.04 * settle, back: 46 * k, settle };
}
// a globe pendant hung from the ceiling at (px, py) (screen), rod length L px, swing angle a, globe radius R; lit 0..1
function sDGlobe(ctx, px, py, L, a, R, lit) {
    const gx = px + Math.sin(a) * L, gy = py + Math.cos(a) * L;
    ctx.strokeStyle = '#3a2a1a'; ctx.lineWidth = Math.max(2, R * 0.06); ctx.beginPath(); ctx.moveTo(px, py); ctx.lineTo(gx - Math.sin(a) * R * 0.95, gy - Math.cos(a) * R * 0.95); ctx.stroke();
    ctx.fillStyle = '#6a4a22'; ctx.beginPath(); ctx.ellipse(px, py + 3, R * 0.32, R * 0.1, 0, 0, TAU); ctx.fill();   // the ceiling rose
    ctx.save(); ctx.translate(gx, gy); ctx.rotate(-a);
    ctx.fillStyle = '#8a6430'; ctx.beginPath(); ctx.roundRect(-R * 0.28, -R * 1.08, R * 0.56, R * 0.22, R * 0.05); ctx.fill();   // the brass gallery
    ctx.fillStyle = rg(ctx, -R * 0.25, -R * 0.3, R * 0.05, R * 1.15, [[0, '#fffdf2'], [0.45, col(mix('#ffe9b8', '#ffd890', 1 - lit))], [1, col(mix('#e8c890', '#a08050', 1 - lit))]]); ctx.beginPath(); ctx.arc(0, 0, R, 0, TAU); ctx.fill();
    ctx.strokeStyle = 'rgba(120,90,50,0.35)'; ctx.lineWidth = 1.5; ctx.stroke(); ctx.restore();
    ctx.save(); ctx.globalCompositeOperation = 'screen'; glow(ctx, gx, gy, R * 3.2, '#ffe8b8', 0.35 * lit); ctx.restore();
    return [gx, gy];
}
// D2 round 3: no doors in this shot. The camera is low and near; behind and above him only the coffered ceiling, dark
// except where the globe and the muzzle flashes light it, and the dark panelled wall far behind his legs. His coat,
// belt and jeans fill the lower frame, coming toward the lens (bigger at the bottom, cropped), the coat hem flaring.
const SD2C = { f: 640, cx: 470, hy: 1950, X: -0.75, Y: 0.95, Z0: 14.9 };   // the base camera (no hand-held shake)
// screen point (base camera) -> the world point on the ceiling plane
function sD2Ceil(x, y) { const C = SD2C, d = C.f * (SS_HALL.H - C.Y) / (C.hy - y); return [C.X + (x - C.cx) * d / C.f, C.Z0 + d]; }
const SD2_HITS = [[952, 440], [936, 336], [884, 250]].map(([x, y]) => sD2Ceil(x, y));   // where the three rounds strike
const SD2_ROSE = sD2Ceil(690, 26);
// the ceiling: a grid of deep coffers (beams 0.16 m wide, recesses 0.2 m deep) from over the lens to the wall at Z1,
// then a cornice and the dark panelled wall behind him (no doors in this shot)
function sD2Ceiling(ctx, C) {
    const V = SS_HALL, Hc = V.H, P = (X, Y, Z) => ssHP(C, X, Y, Math.max(Z, C.Z0 + 0.09)), zW = V.Z1;
    const quad = (pts, fill) => { ctx.fillStyle = fill; ctx.beginPath(); pts.forEach((p, i) => i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])); ctx.closePath(); ctx.fill(); };
    const yW = P(0, Hc, zW)[1];
    // the wall far behind him: dark walnut panelling with a cornice, raised panels, a dado rail
    ctx.fillStyle = '#3a2414'; ctx.fillRect(-200, yW - 4, W + 400, H + 400);
    { const yC = P(0, Hc - 0.34, zW)[1]; ctx.fillStyle = lg(ctx, 0, yW, 0, yC, [[0, '#8a6c4c'], [0.4, '#5a4028'], [1, '#2a1a0e']]); ctx.fillRect(-200, yW, W + 400, yC - yW);
      for (let X = -4.0; X < 5.4; X += 0.62) { const a = P(X + 0.06, Hc - 0.5, zW), b = P(X + 0.56, 0.95, zW); ctx.fillStyle = '#4a2e18'; ctx.fillRect(a[0], a[1], b[0] - a[0], b[1] - a[1]);
          ctx.strokeStyle = 'rgba(150,110,70,0.35)'; ctx.lineWidth = 2; ctx.strokeRect(a[0] + 3, a[1] + 3, b[0] - a[0] - 6, b[1] - a[1] - 6); }
      const yd = P(0, 0.95, zW)[1]; ctx.fillStyle = '#6a4a2c'; ctx.fillRect(-200, yd, W + 400, 14); }
    // the coffered ceiling
    const bw = 0.16, dep = 0.2, step = 0.92, X0 = -4.2, X1 = 5.4;
    ctx.fillStyle = '#8c7458'; ctx.fillRect(-200, -200, W + 400, yW + 200);   // the beam soffits
    const zs = []; for (let z = zW; z > C.Z0 - 0.2; z -= step) zs.push(z);
    for (let i = 0; i < zs.length; i++) { const z1 = zs[i] - bw / 2, z0 = (zs[i + 1] ?? (C.Z0 - 1)) + bw / 2; if (z1 <= C.Z0 + 0.1) continue;
        for (let X = X0; X < X1; X += step) { const x0 = X + bw / 2, x1 = Math.min(X1, X + step) - bw / 2, za = Math.max(z0, C.Z0 + 0.1);
            const open = [P(x0, Hc - dep, za), P(x1, Hc - dep, za), P(x1, Hc - dep, z1), P(x0, Hc - dep, z1)], rec = [P(x0, Hc, za), P(x1, Hc, za), P(x1, Hc, z1), P(x0, Hc, z1)];
            quad(open, '#5e4a36');                                             // the coffer's sides (in shadow)
            quad([open[2], open[3], rec[3], rec[2]], '#a08868');               // the far side faces the lens and the lamp
            quad(rec, '#6a5440');                                              // the recess
            const ins = 0.09, pin = [P(x0 + ins, Hc, za + ins), P(x1 - ins, Hc, za + ins), P(x1 - ins, Hc, z1 - ins), P(x0 + ins, Hc, z1 - ins)];
            ctx.strokeStyle = 'rgba(190,160,120,0.35)'; ctx.lineWidth = 2; ctx.beginPath(); pin.forEach((p, k) => k ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])); ctx.closePath(); ctx.stroke(); } }
    // the beams' lower arrises catch a thin highlight
    ctx.strokeStyle = 'rgba(220,196,160,0.35)'; ctx.lineWidth = 2;
    for (let X = X0; X < X1; X += step) { const a = P(X - bw / 2, Hc - dep, C.Z0 + 0.12), b = P(X - bw / 2, Hc - dep, zW); ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.stroke(); }
    return yW;
}
// a ceiling hit: the hole and the broken, freshly white plaster around it, cracks; sc = px per 10 cm there
function sD2Crater(ctx, x, y, sc, seed, d) {
    const r = rngFrom(seed), n = 10, grow = clamp(d / 0.03), ring = k => { const out = []; for (let i = 0; i < n; i++) { const a = i / n * TAU + (r() - 0.5) * 0.35, l = k * (0.7 + 0.6 * r()); out.push([x + Math.cos(a) * l * sc * grow, y + Math.sin(a) * l * sc * 0.8 * grow]); } return out; };
    const poly = (pts, f) => { ctx.fillStyle = f; ctx.beginPath(); pts.forEach((p, i) => i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])); ctx.closePath(); ctx.fill(); };
    ctx.save(); ctx.filter = `blur(${Math.max(2, Math.round(sc * 0.12))}px)`; ctx.fillStyle = 'rgba(40,26,16,0.4)'; ctx.beginPath(); ctx.ellipse(x, y, sc * 0.85 * grow, sc * 0.7 * grow, 0, 0, TAU); ctx.fill(); ctx.restore();   // soot
    poly(ring(0.55), '#d6c8b0'); poly(ring(0.38), '#b8a68a'); poly(ring(0.2), '#1a1008');                                                                              // spalled plaster, the hole
    ctx.strokeStyle = 'rgba(60,42,28,0.55)'; ctx.lineWidth = Math.max(1, sc * 0.03); ctx.lineJoin = 'round';
    for (let k = 0; k < 3; k++) { let a = r() * TAU, px = x + Math.cos(a) * sc * 0.5, py = y + Math.sin(a) * sc * 0.4; const L = (0.4 + 0.6 * r()) * sc * grow; ctx.beginPath(); ctx.moveTo(px, py);
        for (let j = 0; j < 3; j++) { a += (r() - 0.5) * 0.9; px += Math.cos(a) * L / 3; py += Math.sin(a) * L / 3 * 0.8; ctx.lineTo(px, py); } ctx.stroke(); }
}
// a burst of plaster from a hit: a white puff, chunks (lit top, darker side) and grit thrown down and out, falling under
// gravity and tumbling; then a dust plume that rolls down and spreads (screen space; sc as for the crater)
function sD2Burst(ctx, x, y, t, t0, sc, seed) {
    const d = t - t0; if (d < 0) return; const r = rngFrom(seed), g = 200 * sc;
    // the plume: rolls down and out from the hole, thinning
    ctx.save(); ctx.filter = `blur(${Math.round(4 + 1.2 * sc)}px)`;
    for (let k = 0; k < 9; k++) { const a = r() * TAU, sp = 0.4 + 0.8 * r(), rr = sc * (0.6 + 1.7 * Math.sqrt(d) * sp + 0.6 * r()), cx = x + Math.cos(a) * sc * 2.6 * Math.sqrt(d) * sp, cy = y + sc * (0.6 + 4.2 * Math.sqrt(d) * sp) + 60 * sc * d * d * (0.5 + r());
        ctx.fillStyle = `rgba(170,156,134,${0.5 * Math.exp(-d / 0.5) * (0.6 + 0.4 * r())})`; ctx.beginPath(); ctx.arc(cx, cy, rr, 0, TAU); ctx.fill(); }
    ctx.restore();
    // chunks
    for (let k = 0; k < 18; k++) { const lag = r() * 0.02, dt = d - lag, vx = (r() - 0.5) * 30 * sc, vy = (3 + 14 * r()) * sc, sz = (0.3 + 0.85 * r() * r()) * sc, spin = (r() - 0.5) * 22, sh = r();
        if (dt <= 0) continue; const px = x + vx * dt, py = y + vy * dt + 0.5 * g * dt * dt; if (py > H + 60) continue;
        const nv = 5 + Math.floor(r() * 3), q = []; for (let i = 0; i < nv; i++) { const a = i / nv * TAU + (r() - 0.5) * 0.6, l = sz * (0.3 + 0.32 * r()); q.push([Math.cos(a) * l * (0.8 + 0.5 * sh), Math.sin(a) * l]); }
        ctx.save(); ctx.translate(px, py); ctx.rotate(spin * dt + k);
        ctx.fillStyle = '#6e5e48'; ctx.beginPath(); q.forEach((p, i) => i ? ctx.lineTo(p[0], p[1] + sz * 0.16) : ctx.moveTo(p[0], p[1] + sz * 0.16)); ctx.closePath(); ctx.fill();
        ctx.fillStyle = sh < 0.5 ? '#cdbfa6' : '#b3a388'; ctx.beginPath(); q.forEach((p, i) => i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])); ctx.closePath(); ctx.fill(); ctx.restore(); }
    // grit: fast and fine, streaking
    ctx.strokeStyle = 'rgba(214,200,178,0.55)'; ctx.lineCap = 'round';
    for (let k = 0; k < 30; k++) { const dt = d - r() * 0.03, vx = (r() - 0.5) * 60 * sc, vy = (8 + 30 * r()) * sc, w = 1 + 2.2 * r(); if (dt <= 0) continue; const px = x + vx * dt, py = y + vy * dt + 0.5 * g * dt * dt; if (py > H + 20) continue;
        const ux = vx, uy = vy + g * dt, ul = Math.hypot(ux, uy) || 1; ctx.lineWidth = w; ctx.beginPath(); ctx.moveTo(px, py); ctx.lineTo(px - ux / ul * Math.min(26, ul * 0.012), py - uy / ul * Math.min(26, ul * 0.012)); ctx.stroke(); }
}
// his hips, belt, coat skirts and jeans, under the bust: the lens is low and close, so all of it grows toward the
// bottom of the frame (cropped there); the open coat's hem flares out at the sides and kicks with each round
function sD2Lower(ctx, B, s, R, t, P, Lt) {
    const wl = B.waistL, wr = B.waistR, hl = B.hipL, cx = (wl[0] + wr[0]) / 2 + 30 * s, hw = (wr[0] - wl[0]) / 2 + 22 * s;
    const yb = lerp(wl[1], hl[1], 0.42), yH = hl[1] + 175 * s, Yb = H + 40, gr = y => 1 + 0.95 * Math.pow(clamp((y - yb) / (Yb - yb)), 1.15);
    const lea = '#6a4228', lin = '#24140c', den = '#3a4458';
    const flare = (30 + 56 * R.k + 24 * R.bo + 10 * Math.sin(t * 9)) * s, cr = [cx - 4 * s, yb + 250 * s];
    const path = pts => { ctx.beginPath(); pts.forEach((p, i) => i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])); ctx.closePath(); };
    const rim = (draw, a = 0.5, w = 6) => { ctx.save(); ctx.globalCompositeOperation = 'screen'; ctx.filter = 'blur(2px)'; ctx.strokeStyle = `rgba(255,212,152,${a})`; ctx.lineWidth = w * s; ctx.beginPath(); draw(); ctx.stroke(); ctx.restore(); };
    // the thighs in denim: a wide stance, the legs spreading toward the lens and cropped by the frame; a gap between
    for (const [sd, ko, ki] of [[-1, 2.55, 0.36], [1, 2.3, 0.3]]) {
        const oT = [cx + sd * hw * 1.0, yb], oB = [cx + sd * hw * ko, Yb], iB = [cx + sd * hw * ki, Yb], oM = [cx + sd * hw * (0.45 + ko * 0.6), lerp(yb, Yb, 0.5)], iM = [cx + sd * hw * ki * 0.55, lerp(cr[1], Yb, 0.4)];
        const lit = sd > 0 ? [[0, col(mix(den, '#a8b4c8', 0.4))], [0.35, col(den)], [1, col(_dk(den, 0.35))]] : [[0, col(_dk(den, 0.5))], [0.6, col(den)], [1, col(mix(den, '#a8b4c8', 0.3))]];
        ctx.fillStyle = lg(ctx, sd > 0 ? oB[0] : oB[0], 0, iB[0], 0, sd > 0 ? lit : lit); ctx.beginPath(); ctx.moveTo(oT[0], oT[1]); ctx.quadraticCurveTo(oM[0], oM[1], oB[0], oB[1]); ctx.lineTo(iB[0], iB[1]); ctx.quadraticCurveTo(iM[0], iM[1], cr[0], cr[1]); ctx.lineTo(cx, yb); ctx.closePath(); ctx.fill();
        ctx.save(); ctx.clip(); ctx.globalCompositeOperation = 'screen'; ctx.filter = `blur(${Math.round(22 * s)}px)`; ctx.fillStyle = 'rgba(110,124,150,0.4)'; ctx.beginPath(); ctx.ellipse(cx + sd * hw * (ko + ki) * 0.5, lerp(yb, Yb, 0.78), hw * 0.34, 230 * s, sd * 0.18, 0, TAU); ctx.fill(); ctx.restore();
        ctx.strokeStyle = col(mix(den, '#c8a060', 0.4), 0.55); ctx.lineWidth = 3 * s; ctx.beginPath(); ctx.moveTo(cx + sd * hw * 0.95, yb + 60 * s); ctx.quadraticCurveTo(cx + sd * hw * (0.4 + ko * 0.58), lerp(yb, Yb, 0.5), cx + sd * hw * (ko - 0.22), Yb); ctx.stroke();
        ctx.strokeStyle = col(_dk(den, 0.55), 0.6); ctx.lineWidth = 4 * s; for (let k = 0; k < 3; k++) { ctx.beginPath(); ctx.moveTo(cr[0] + sd * (12 + 16 * k) * s, cr[1] - 14 * s); ctx.quadraticCurveTo(cr[0] + sd * (70 + 46 * k) * s, cr[1] + (30 + 24 * k) * s, cr[0] + sd * (150 + 80 * k) * s, cr[1] + (40 + 60 * k) * s); ctx.stroke(); }
        if (sd > 0) rim(() => { ctx.moveTo(oT[0], oT[1] + 200 * s); ctx.quadraticCurveTo(oM[0], oM[1], oB[0], oB[1]); }, 0.5, 7); else rim(() => { ctx.moveTo(cr[0], cr[1]); ctx.quadraticCurveTo(iM[0], iM[1], iB[0], iB[1]); }, 0.35, 5);
    }
    // the fly and the pocket openings
    ctx.strokeStyle = col(_dk(den, 0.6), 0.85); ctx.lineWidth = 3.5 * s; ctx.beginPath(); ctx.moveTo(cx + 20 * s, yb + 24 * s); ctx.quadraticCurveTo(cx + 24 * s, cr[1] - 50 * s, cx - 4 * s, cr[1] - 4 * s); ctx.stroke();
    // the shirt bloused over the belt, the belt and its big brass buckle
    ctx.fillStyle = col(_dk(P.shirtCol || '#b58a3a', 0.2)); path([[cx - hw * 0.55, yb - 60 * s], [cx + hw * 0.55, yb - 60 * s], [cx + hw * 0.6, yb + 4 * s], [cx - hw * 0.6, yb + 4 * s]]); ctx.fill();
    ctx.fillStyle = lg(ctx, 0, yb - 24 * s, 0, yb + 24 * s, [[0, '#5a3820'], [0.5, '#2e1a0c'], [1, '#1a0e06']]); ctx.beginPath(); ctx.moveTo(cx - hw * 1.04, yb - 24 * s); ctx.quadraticCurveTo(cx, yb - 16 * s, cx + hw * 1.04, yb - 24 * s); ctx.lineTo(cx + hw * 1.04, yb + 24 * s); ctx.quadraticCurveTo(cx, yb + 32 * s, cx - hw * 1.04, yb + 24 * s); ctx.closePath(); ctx.fill();
    { const bx = cx - 4 * s, by = yb + 4 * s; ctx.fillStyle = lg(ctx, bx - 40 * s, by - 30 * s, bx + 40 * s, by + 30 * s, [[0, '#f6da90'], [0.45, '#c09238'], [1, '#6a4a14']]); ctx.beginPath(); ctx.roundRect(bx - 46 * s, by - 32 * s, 92 * s, 64 * s, 12 * s); ctx.fill();
      ctx.fillStyle = '#2a180c'; ctx.beginPath(); ctx.roundRect(bx - 30 * s, by - 17 * s, 60 * s, 34 * s, 6 * s); ctx.fill(); ctx.strokeStyle = 'rgba(255,240,200,0.7)'; ctx.lineWidth = 2.5 * s; ctx.beginPath(); ctx.moveTo(bx - 42 * s, by - 28 * s); ctx.lineTo(bx + 32 * s, by - 28 * s); ctx.stroke(); }
    // the coat skirts: open, hanging either side to the upper thigh; seen from below they flare out (the dark lining
    // shows under the hem) and kick out with each round
    for (const sd of [-1, 1]) {
        const g = gr(yH), iT = [cx + sd * hw * 0.5, yb - 100 * s], oT = [cx + sd * hw * 1.06, yb - 100 * s], iH = [cx + sd * hw * 0.62 * g, yH + 10 * s], oH = [cx + sd * (hw * 1.5 * g + flare), yH - 36 * s - 0.5 * flare];
        const hem = u => [lerp(oH[0], iH[0], u), lerp(oH[1], iH[1], u) + Math.sin(u * Math.PI * 3 + t * 8 * sd) * 9 * s * (1 - u * 0.5) + 18 * s * Math.sin(u * Math.PI)];
        const side = () => { ctx.moveTo(iT[0], iT[1]); ctx.lineTo(oT[0], oT[1]); ctx.quadraticCurveTo(cx + sd * (hw * 1.25 + 0.6 * flare), lerp(yb, yH, 0.62), oH[0], oH[1]); };
        // the lining, a band under the hem
        ctx.fillStyle = lin; ctx.beginPath(); ctx.moveTo(oH[0], oH[1]); for (let j = 1; j <= 8; j++) { const p = hem(j / 8); ctx.lineTo(p[0], p[1]); } for (let j = 8; j >= 0; j--) { const p = hem(j / 8); ctx.lineTo(p[0] - sd * 4 * s, p[1] + (16 + 10 * (1 - j / 8)) * s); } ctx.closePath(); ctx.fill();
        const st = sd > 0 ? [[0, col(_dk(lea, 0.35))], [0.55, col(lea)], [1, col(mix(lea, '#e0a870', 0.3))]] : [[0, col(mix(lea, '#b08060', 0.15))], [0.45, col(_dk(lea, 0.25))], [1, col(_dk(lea, 0.55))]];
        ctx.fillStyle = lg(ctx, iT[0], 0, oH[0], 0, st); ctx.beginPath(); side(); for (let j = 1; j <= 8; j++) { const p = hem(j / 8); ctx.lineTo(p[0], p[1]); } ctx.quadraticCurveTo(cx + sd * hw * 0.58, lerp(yb, yH, 0.5), iT[0], iT[1]); ctx.closePath(); ctx.fill();
        // drag folds from the waist to the flare, the stitched front edge
        ctx.strokeStyle = col(_dk(lea, 0.5), 0.5); ctx.lineWidth = 4 * s; for (const u of [0.3, 0.62]) { const p = hem(u); ctx.beginPath(); ctx.moveTo(lerp(iT[0], oT[0], u * 0.8), yb + 20 * s); ctx.quadraticCurveTo(lerp(iT[0], oT[0], u) + sd * 20 * s, lerp(yb, yH, 0.6), p[0], p[1] - 6 * s); ctx.stroke(); }
        ctx.strokeStyle = col(mix(lea, '#f0c080', 0.45), 0.5); ctx.lineWidth = 2.2 * s; ctx.setLineDash([8 * s, 6 * s]); ctx.beginPath(); ctx.moveTo(iT[0] - sd * 12 * s, iT[1] + 20 * s); ctx.quadraticCurveTo(cx + sd * hw * 0.62, lerp(yb, yH, 0.5), iH[0] - sd * 8 * s, iH[1] - 14 * s); ctx.stroke(); ctx.setLineDash([]);
        if (sd > 0) rim(() => { side(); for (let j = 1; j <= 3; j++) { const p = hem(j / 8); ctx.lineTo(p[0], p[1]); } }, 0.6, 7);
    }
    return yb;
}
shot2(10.9091, 11.3636, (ctx, lt, t) => {
    const R = sDRecoil(t), Rl = sDRecoil(t - 0.025), fl = SD_R.reduce((a, r) => Math.max(a, t >= r && t < r + 0.036 ? 1 - (t - r) / 0.05 : 0), 0);
    const hh = ssHand(t, 3, 67), sh = R.k * 12;
    const C = Object.assign({}, SD2C, { cx: SD2C.cx + hh.x + Math.sin(t * 83) * sh, hy: SD2C.hy + hh.y + Math.cos(t * 71) * sh, Z0: SD2C.Z0 });
    const zin = 0.2 * smooth(span(t, 11.09, 11.135)) - 0.05 * smooth(span(t, 11.2, 11.34));   // a snap punch-in on the shout
    ctx.save(); ctx.translate(540, 960); ctx.rotate(0.04 + 0.012 * R.k); ctx.scale(1.08, 1.08); ctx.translate(-540, -960);   // a Dutch tilt
    ctx.translate(420, 640); ctx.scale(1 + zin, 1 + zin); ctx.translate(-420, -640);
    sD2Ceiling(ctx, C);
    // where the rounds go: the climbing muzzle walks them back toward him; craters, a flash on the plaster
    const hits = SD2_HITS.map(([X, Z], i) => { const p = ssHP(C, X, SS_HALL.H, Z); return { t0: SD_R[i] + 0.012, p, sc: 0.1 * C.f / (Z - C.Z0) }; });
    hits.forEach((h, i) => { const d = t - h.t0; if (d >= 0) sD2Crater(ctx, h.p[0], h.p[1], h.sc, 301 + i * 13, d); });
    // the globe lamp: it jumps on each round and swings
    let sw = 0, jump = 0; SD_R.forEach((r0, i) => { const d = t - r0 - 0.02; if (d < 0) return; sw += (0.1 + 0.03 * i) * Math.exp(-d / 0.9) * Math.sin(d * 6.2 + 0.4); jump += 9 * Math.exp(-d / 0.05) * Math.cos(d * 60); });
    const rp = ssHP(C, SD2_ROSE[0], SS_HALL.H, SD2_ROSE[1]), gl = sDGlobe(ctx, rp[0], rp[1] - jump, 250, sw, 70, 1 - 0.4 * fl);
    // ---- him: three-quarter to screen right, head turned up to the gun; low and near, so he fills the lower frame
    const burst = smooth(span(t, 10.905, 10.925)) * (1 - smooth(span(t, 11.075, 11.115)));
    const shout = smooth(span(t, 11.1, 11.15)) * (1 - 0.35 * smooth(span(t, 11.3, 11.36))), hot = Math.max(burst, shout);
    const s = 0.78, fx0 = 336, fy0 = 700, fx = fx0 - 26 * R.k + 8 * R.bo - 16 * R.level, fy = fy0 - 30 * R.k + 10 * R.bo + 30 * R.level + 8 * shout;
    const ex = { yaw: 0.5, bodyYaw: lerp(0.5, 0.6, R.level), lookX: lerp(0.7, 1.0, R.level), lookY: lerp(-0.9, 0.05, R.level), pitch: lerp(-0.2, -0.04, R.level) - 0.16 * R.k - 0.03 * R.bo + 0.06 * shout, roll: -0.07 * R.k + 0.02 * R.bo,
        browDown: 0.75 + 0.25 * hot, browIn: 0.55 + 0.45 * hot, squint: Math.min(1, 0.2 + 0.5 * burst + 0.35 * R.k + 0.3 * shout), teethOnly: Math.max(burst, 0.25 * shout), clench: 0.8 * burst * (1 - shout),
        risus: 0.3 * burst + 0.15 * R.k, jaw: 0.36 * burst * (1 - shout) + 0.12 * R.k + shout, lift: 0.35 * burst, asym: 0.2 * burst, frown: 0.6 * shout, flare: 0.5 + 0.5 * hot, neck: 0.5 + 0.5 * hot,
        strain: 0.5 * burst + 0.6 * shout, veins: 0.35 * shout, nostril: 0.8 * burst, shoulders: 0.35 + 0.6 * R.k + 0.12 * R.bo, breath: 0.4, blink: 0, bob: -0.45 * R.k + 0.2 * R.bo, hairLag: 0.9 * R.k, hairBounce: -22 * R.k + 18 * R.bo };
    // light: between rounds only the globe behind and above (his face falls into shadow, a rim on the hair and cheek);
    // on a round the muzzle's warm light hits his face, hands and the gun
    const Lt = { x: lerp(0.62, 0.9, fl), key: col(mix('#a88660', '#ffd28a', fl)), amb: '#1a100a', rim: '#ffe2b0', rimK: lerp(3.4, 1.8, fl), k: 0.3 + 1.25 * fl };
    const B = cv2Body(fx, fy, s, SS.gunman, ex, {}), B0 = cv2Body(fx0, fy0, s, SS.gunman, ex, {}), sL = B.L, sR = B.R, gsc = s * 18.9 * 1.12;   // the gun is nearer the lens than his face: a little bigger
    // the gun: the grip at his chest on the near side, the barrel up past his face to the upper right
    const gun = Rr => { const dir = [Math.cos(Rr.rot), Math.sin(Rr.rot)], gx = fx + lerp(330, 420, Rr.level) * s, gy = fy + lerp(640, 720, Rr.level) * s;
        return { gx: gx - dir[0] * Rr.back * s, gy: gy - dir[1] * Rr.back * s + 0.3 * Rr.back * s, rot: Rr.rot, dir }; };
    let G = gun(R); const Gl = gun(Rl), along = (g, u, v) => [g.gx + (g.dir[0] * u - g.dir[1] * v) * gsc, g.gy + (g.dir[1] * u + g.dir[0] * v) * gsc];
    const FIST = 46, nrm = (a, b) => { const dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1; return [dx / l, dy / l]; };
    const gp0 = along(G, -3.5, 3), eL = [sL[0] + 10 * s, sL[1] + 440 * s + 30 * R.k * s], fL = nrm(eL, gp0), wL = [gp0[0] - fL[0] * FIST * s, gp0[1] - fL[1] * FIST * s];
    const mp = along(Gl, 7.8, 6), eR = [mp[0] + 110 * s, mp[1] + 330 * s], fR = nrm(eR, mp), wR = [mp[0] - fR[0] * 40 * s, mp[1] - fR[1] * 40 * s];
    let GH = null, RH = null;
    const angL = q => Math.atan2(q.fwdy, q.fwdx) + Math.PI / 2 + 0.25, angR = q => Math.atan2(q.fwdy, q.fwdx) + Math.PI / 2, hoL = { pose: 'fist', roll: 1.25, size: 1.08 }, hoR = { pose: 'hold', roll: 1.75, size: 1.08 };
    const arms = { L: { w: wL, elbow: eL, handFn: (c, q) => { GH = { M: c.getTransform(), q }; return cvHand2(c, q.wx + q.fwdx * 6, q.wy + q.fwdy * 6, 1, angL(q), -1, SS.gunman.skin, Lt, hoL); } },
                   R: { w: wR, elbow: eR, handFn: (c, q) => { RH = { M: c.getTransform(), q }; return cvHand2(c, q.wx + q.fwdx * 6, q.wy + q.fwdy * 6, 1, angR(q), 1, SS.gunman.skin, Lt, hoR); } } };
    // the bust is cut at the belt; below it the hips, coat skirts and legs are drawn in perspective toward the lens
    const ybelt = lerp(B0.waistL[1], B0.hipL[1], 0.42);
    ctx.save(); ctx.beginPath(); ctx.rect(-400, -400, W + 800, ybelt + 400 + 10 * s); ctx.clip(); hvFace(ctx, fx, fy, s, SS.gunman, ex, Lt, t, { arms }); ctx.restore();
    const Bl = Object.assign({}, B0, { waistL: [lerp(B0.waistL[0], B.waistL[0], 0.4), B0.waistL[1]], waistR: [lerp(B0.waistR[0], B.waistR[0], 0.4), B0.waistR[1]] });
    sD2Lower(ctx, Bl, s, R, t, SS.gunman, Lt);
    if (GH) { const p = CV2_BASE.inverse().transformPoint(GH.M.transformPoint(new DOMPoint(GH.q.wx + GH.q.fwdx * FIST, GH.q.wy + GH.q.fwdy * FIST))), d0 = along(G, -3.5, 3); G = Object.assign({}, G, { gx: G.gx + p.x - d0[0], gy: G.gy + p.y - d0[1] }); }
    sDSmg(ctx, G.gx, G.gy, gsc, G.rot, Lt, { box: true, magK: lerp(0.62, 1, R.level) });
    const redraw = (Hd, side, ang, o) => { if (!Hd) return; ctx.save(); ctx.setTransform(Hd.M); cvHand2(ctx, Hd.q.wx + Hd.q.fwdx * 6, Hd.q.wy + Hd.q.fwdy * 6, 1, ang(Hd.q), side, SS.gunman.skin, Lt, o); ctx.restore(); };
    redraw(GH, -1, angL, hoL); redraw(RH, 1, angR, hoR);
    const mz = along(G, 37, -4.2);
    // smoke: a puff per round, drifting up and back (local)
    ctx.save(); ctx.filter = 'blur(10px)';
    SD_R.forEach((r0, i) => { const d = t - r0; if (d < 0) return; const G0 = gun(sDRecoil(r0 + 0.001)), m0 = along(G0, 40, -4);
        for (let j = 0; j < 3; j++) { const rr = (16 + 60 * Math.sqrt(d) + j * 14), go = 40 + 150 * (1 - Math.exp(-d / 0.12)), x = m0[0] + G0.dir[0] * go + j * 20 - d * 40, y = m0[1] + G0.dir[1] * go - d * 60 - j * 14;
            ctx.fillStyle = `rgba(210,198,182,${0.3 * Math.exp(-d / 0.45) / (1 + j * 0.5)})`; ctx.beginPath(); ctx.arc(x, y, rr, 0, TAU); ctx.fill(); } });
    ctx.restore();
    // light: a dark room; the globe's pool on the coffers around it, the muzzle flash, the plaster flashing at each hit
    const Ls = [{ x: gl[0], y: gl[1], r: 300, c: '#ffe8c0', a: 0.95, core: 0.25 }, { x: gl[0] + 40, y: gl[1] + 120, r: 620, c: '#ffd8a8', a: 0.2, core: 0.1 },
        { x: fx + 70, y: fy + 40, r: 340, c: '#ffe2c0', a: 0.36 + 0.3 * shout }, { x: fx + 200, y: 1640, r: 760, c: '#ffd8b0', a: 0.58, core: 0.12 },
        { x: mz[0], y: mz[1], r: 900, c: '#ffd890', a: 0.95 * fl, core: 0.18 }, { x: fx + 90, y: fy + 30, r: 460, c: '#ffd090', a: 0.6 * fl }];
    hits.forEach(h => { const d = t - h.t0; if (d >= 0 && d < 0.1) Ls.push({ x: h.p[0], y: h.p[1], r: 6 * h.sc, c: '#fff0d0', a: 0.9 * (1 - d / 0.1) }); });
    ssLightPass(ctx, '#1e130c', Ls, {});
    // the plaster: chunks and grit thrown down from each hole and a plume rolling out, catching the lamp and the flashes
    hits.forEach((h, i) => sD2Burst(ctx, h.p[0], h.p[1], t, h.t0, h.sc, 411 + i * 7));
    { const r = rngFrom(551); for (let k = 0; k < 90; k++) { const h = hits[k % 3], d = t - h.t0 - 0.05 - r() * 0.12; const x0 = h.p[0] + (r() - 0.5) * 8 * h.sc, vy = (4 + 6 * r()) * h.sc, sz = 1.5 + 2.5 * r(); if (d < 0) { r(); continue; }
        const x = x0 + Math.sin(d * 3 + k) * 14, y = h.p[1] + vy * d + 0.5 * 9 * h.sc * d * d, near = Math.exp(-Math.hypot(x - gl[0], y - gl[1]) / 260), a = (0.3 + 0.6 * near) * Math.min(1, d * 8) * Math.exp(-d / 1.4);
        ctx.fillStyle = `rgba(255,236,200,${a})`; ctx.beginPath(); ctx.arc(x, y, sz, 0, TAU); ctx.fill(); } }
    // the globe and the flashes pop over the dark
    ctx.save(); ctx.globalCompositeOperation = 'screen'; glow(ctx, gl[0], gl[1], 210, '#ffe8b8', 0.4); ctx.restore();
    hits.forEach(h => { const d = t - h.t0; if (d >= 0 && d < 0.07) { ctx.save(); ctx.globalCompositeOperation = 'screen'; glow(ctx, h.p[0], h.p[1], 3 * h.sc, '#fff0c8', 0.8 * (1 - d / 0.07)); ctx.restore(); } });
    if (fl > 0.02) { ctx.save(); ctx.globalCompositeOperation = 'screen'; glow(ctx, mz[0], mz[1], 240, '#ffc060', 0.5 * fl); ctx.restore(); sDFlash(ctx, mz[0], mz[1], G.rot, 230, fl, Math.floor(t * 60) + 3); }
    // the casings: flicked out of the port to his right (screen left), up and over in an arc, spinning, glinting
    SD_R.forEach((r0, i) => { const d = t - r0 - 0.006; if (d < 0) return; const G0 = gun(sDRecoil(r0 + 0.006)), p0 = along(G0, 4, -7);
        const vx = -(1050 + i * 160), vy = -1500 + i * 120, x = p0[0] + vx * d, y = p0[1] + vy * d + 0.5 * 5200 * d * d, a = d * 40 + i * 1.3; if (y > H + 50 || x < -60) return;
        ctx.save(); ctx.translate(x, y); ctx.rotate(a); ctx.fillStyle = lg(ctx, -17, -6, 17, 6, [[0, '#8a6020'], [0.45, '#ffe08a'], [1, '#a87a2a']]); ctx.beginPath(); ctx.roundRect(-17, -6, 34, 12, 3); ctx.fill(); ctx.fillStyle = '#5a3a14'; ctx.fillRect(-17, -6, 5, 12); ctx.restore();
        const gl_ = Math.pow(Math.max(0, Math.sin(a * 1.0 + 0.6)), 14) * clamp(d / 0.05) * Math.exp(-d / 0.3); if (gl_ > 0.05) { ctx.save(); ctx.globalCompositeOperation = 'screen'; ctx.fillStyle = col('#fff8e0', 0.8 * gl_); for (const [dx, dy] of [[1, 0], [0, 1]]) { ctx.beginPath(); ctx.ellipse(x, y, 2 + 12 * dx * gl_, 2 + 12 * dy * gl_, 0, 0, TAU); ctx.fill(); } glow(ctx, x, y, 30, '#fff0c0', 0.5 * gl_); ctx.restore(); } });
    ctx.restore();
    vignette(ctx, 0.45);
}, { post: { grade: 'rgba(150,110,60,0.05)', vig: 0.9 }, name: 'D2 the burst into the ceiling: low and near, three-quarter, the coffers lit by the flashes' });
// plaster from the ceiling: a dust burst, then chunks falling under gravity with drag, tumbling (screen space, scale s)
function sDPlaster(ctx, x, y, t, t0, s, seed, o = {}) {
    const d = t - t0; if (d < 0) return; const r = rngFrom(seed), g = 2400 * s;
    ctx.save(); ctx.filter = `blur(${Math.max(3, 16 * s)}px)`; for (let k = 0; k < 6; k++) { const a = r() * TAU, rr = (70 + r() * 150) * s * Math.min(1, d * 3 + 0.25), yy = y + 40 * s + d * d * 380 * s + k * 26 * s; ctx.fillStyle = `rgba(236,226,206,${(o.dust ?? 1) * 0.42 * Math.exp(-d / 0.8)})`; ctx.beginPath(); ctx.arc(x + Math.cos(a) * rr * 0.8, yy + Math.sin(a) * rr * 0.4, rr * 0.7, 0, TAU); ctx.fill(); } ctx.restore();
    for (let k = 0; k < (o.n || 26); k++) { const vx = (r() - 0.5) * 700 * s, vy = r() * 200 * s, sz = (3 + r() * 13) * s, lag = r() * 0.1, dt = Math.max(0, d - lag), drag = 1 + sz * 0.02 / s, px = x + vx * dt / drag, py = y + vy * dt + 0.5 * g * dt * dt / drag;
        if (py > H + 40 || dt <= 0) continue; ctx.fillStyle = r() < 0.5 ? '#ece0c8' : '#b8a888'; ctx.save(); ctx.translate(px, py); ctx.rotate(dt * (6 + 8 * r()) + k); ctx.beginPath(); ctx.moveTo(-sz / 2, -sz * 0.3); ctx.lineTo(sz * 0.4, -sz * 0.45); ctx.lineTo(sz / 2, sz * 0.3); ctx.lineTo(-sz * 0.2, sz * 0.4); ctx.closePath(); ctx.fill(); ctx.restore(); }
}

// ---------------------------------------------------------------- physics props (world metres)
// a sheet in the world: centre (X, Y, Z), its horizontal axis turned by psi, its other axis tilted phi from the
// vertical (0 upright facing the lens, PI/2 lying flat); returns the four projected corners
function sDQuad(C, X, Y, Z, w, h, psi, phi) {
    const u = [Math.cos(psi), Math.sin(psi)], n = [-Math.sin(psi), Math.cos(psi)], sp = Math.sin(phi), cp = Math.cos(phi);
    return [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([a, b]) => ssHP(C, X + u[0] * a * w / 2 + n[0] * sp * b * h / 2, Y - cp * b * h / 2, Z + u[1] * a * w / 2 + n[1] * sp * b * h / 2));
}
// a falling sheet: the descent with drag toward its terminal speed, the falling-leaf sway (sideways glide with the
// tilt following the glide), a slow turn; it lands, slaps flat and skids to rest. o: X, Y, Z (release), vx, vz, vy,
// vt (terminal, m/s), tau, A (sway, m), w (rad/s), ph, psi, spin, phi0 (tilt at release), flip (s to reach the glide)
function sDFall(d, o) {
    const Yd = s => o.Y - o.vt * s + (o.vt + (o.vy || 0)) * o.tau * (1 - Math.exp(-s / o.tau));
    let lo = 0, hi = 6; for (let i = 0; i < 28; i++) { const m = (lo + hi) / 2; if (Yd(m) > 0) lo = m; else hi = m; }
    const tl = lo, s = clamp(d, 0, tl), sw = 1 - Math.exp(-s / 0.18), ph = o.ph || 0, psi = (o.psi || 0) + (o.spin || 0) * s;
    // V3 (K): the falling leaf as a pendulum. A sheet slides down an invisible arc: the swing angle th = th0 sin(w s),
    // the sideways glide R sin(th) toward the sheet's lower edge (across its width axis), the sheet tangent to the arc (the
    // edge on the outside of the swing tips up), and at each end of a swing it climbs a little and stalls (R(1 - cos th)),
    // then swoops back; the swing settles in over the first 0.18 s and dies out just above the floor. bend: the sheet
    // cups in the air stream (the trailing edges lift), strongest mid-swing. The descent and the landing time are the
    // drag-limited fall of V2 (so the landing times do not change).
    const th0 = o.th ?? 0.6, Rr = o.A / Math.sin(th0), near = clamp(Yd(s) / 0.12), wv = o.w * s + ph;
    const th = th0 * Math.sin(wv) * sw * near, vth = th0 * Math.cos(wv) * sw * near, glide = Rr * Math.sin(th), un = [-Math.sin(psi), Math.cos(psi)];
    let X = o.X + (o.vx || 0) * s + glide * un[0], Z = o.Z + (o.vz || 0) * s + glide * un[1], Y = Math.max(0.004, Yd(s) + 0.55 * Rr * (1 - Math.cos(th)));
    let phi = lerp(o.phi0 ?? Math.PI / 2, Math.PI / 2 + 0.85 * th, smooth(clamp(s / (o.flip || 0.25)))), bend = 0.32 * vth / th0 * sw;
    if (d > tl) { const e = d - tl, vg = Rr * Math.cos(th) * vth * o.w, vxl = (o.vx || 0) + vg * un[0] * 0.5, vzl = (o.vz || 0) + vg * un[1] * 0.5, sk = 0.07 * (1 - Math.exp(-e / 0.07));
        X += vxl * sk; Z += vzl * sk; Y = 0.004; phi = Math.PI / 2 + (phi - Math.PI / 2) * Math.exp(-e / 0.035); bend *= Math.exp(-e / 0.03); }
    return { X, Y, Z, psi, phi, landed: d > tl, tl, bend };
}
// draw a sheet (o.kind 'slip' | 'news'), lit flat from above, the back a little darker
function sDSheet(ctx, C, S, w, h, Lt, o = {}) {
    // V3 (K): a sheet in the air bends (S.bend from sDFall: the edges across its width lift, a cup); a flat or landed sheet
    // is drawn exactly as before
    const bend = S.landed ? 0 : (S.bend || 0);
    if (Math.abs(bend) > 0.01) return sDSheetBent(ctx, C, S, w, h, Lt, o, bend);
    const q = sDQuad(C, S.X, S.Y, S.Z, w, h, S.psi, S.phi), at = (a, b) => { const u = (a + 1) / 2, v = (b + 1) / 2, top = [lerp(q[0][0], q[1][0], u), lerp(q[0][1], q[1][1], u)], bot = [lerp(q[3][0], q[2][0], u), lerp(q[3][1], q[2][1], u)]; return [lerp(top[0], bot[0], v), lerp(top[1], bot[1], v)]; };
    const area = (q[1][0] - q[0][0]) * (q[3][1] - q[0][1]) - (q[1][1] - q[0][1]) * (q[3][0] - q[0][0]), front = area > 0, lit = 0.72 + 0.28 * Math.abs(Math.sin(S.phi));
    const base = o.col || (o.kind === 'news' ? '#e8e0cc' : '#f4efe4');
    if (S.landed || S.Y < 0.05) { ctx.save(); ctx.filter = 'blur(3px)'; ctx.fillStyle = 'rgba(40,24,12,0.25)'; ctx.beginPath(); q.forEach((p, i) => i ? ctx.lineTo(p[0] + 2, p[1] + 3) : ctx.moveTo(p[0] + 2, p[1] + 3)); ctx.closePath(); ctx.fill(); ctx.restore(); }
    ctx.fillStyle = col(mix(base, Lt.amb || '#5a4a3a', (front ? 0.08 : 0.3) + 0.4 * (1 - lit))); ctx.beginPath(); q.forEach((p, i) => i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = 'rgba(70,56,40,0.35)'; ctx.lineWidth = 1.2; ctx.stroke();
    const line = (a0, a1, b, lw, c) => { const p = at(a0, b), r = at(a1, b); ctx.strokeStyle = c; ctx.lineWidth = lw; ctx.beginPath(); ctx.moveTo(p[0], p[1]); ctx.lineTo(r[0], r[1]); ctx.stroke(); };
    const span_ = Math.hypot(q[1][0] - q[0][0], q[1][1] - q[0][1]) + Math.hypot(q[3][0] - q[0][0], q[3][1] - q[0][1]);
    if (o.kind === 'news') {   // the masthead, a photo block and columns of type (the crease down the middle)
        if (front) { line(-0.85, 0.85, -0.78, Math.max(1.5, span_ * 0.03), 'rgba(30,28,30,0.7)'); for (let k = 0; k < 3; k++) line(-0.85 + k * 0.6, -0.4 + k * 0.6, -0.5, Math.max(1, span_ * 0.012), 'rgba(40,40,46,0.4)'); }
        for (let r = 0; r < 8; r++) for (let c = 0; c < 3; c++) { if (front && r < 3 && c === 2) continue; const a0 = -0.85 + c * 0.58; line(a0, a0 + 0.48, -0.3 + r * 0.15, Math.max(0.8, span_ * 0.008), 'rgba(40,40,46,0.32)'); }
        line(0, 0, -1, 0, 'rgba(0,0,0,0)'); const m0 = at(0, -1), m1 = at(0, 1); ctx.strokeStyle = 'rgba(60,50,40,0.35)'; ctx.lineWidth = 1.4; ctx.beginPath(); ctx.moveTo(m0[0], m0[1]); ctx.lineTo(m1[0], m1[1]); ctx.stroke();
    } else if (span_ > 30) { for (let r = 0; r < 5; r++) line(-0.75, 0.2 + 0.5 * hash(r + (o.seed || 1)), -0.55 + r * 0.25, Math.max(0.8, span_ * 0.012), 'rgba(42,42,58,0.35)'); }
}
// a bent sheet: the surface point P(a, b) (a across the width, b across the height, -1..1) lifted by bend (b^2: the two
// long edges curl up together, cupping the air) and a little twist along a; drawn as a curved outline, shaded across
// the curl, the print following the surface
function sDSheetBent(ctx, C, S, w, h, Lt, o, bend) {
    const u = [Math.cos(S.psi), Math.sin(S.psi)], n = [-Math.sin(S.psi), Math.cos(S.psi)], sp = Math.sin(S.phi), cp = Math.cos(S.phi);
    const P = (a, b) => { const lift = Math.abs(bend) * h * 0.5 * (b * b - 0.35) + bend * w * 0.06 * a * b; return ssHP(C, S.X + u[0] * a * w / 2 + n[0] * sp * b * h / 2, S.Y - cp * b * h / 2 + lift, S.Z + u[1] * a * w / 2 + n[1] * sp * b * h / 2); };
    const N = 8, out = []; for (let i = 0; i <= N; i++) out.push(P(-1 + 2 * i / N, -1)); for (let i = 1; i <= N; i++) out.push(P(1, -1 + 2 * i / N)); for (let i = N - 1; i >= 0; i--) out.push(P(-1 + 2 * i / N, 1)); for (let i = N - 1; i >= 1; i--) out.push(P(-1, -1 + 2 * i / N));
    const q = [P(-1, -1), P(1, -1), P(1, 1), P(-1, 1)], area = (q[1][0] - q[0][0]) * (q[3][1] - q[0][1]) - (q[1][1] - q[0][1]) * (q[3][0] - q[0][0]), front = area > 0, lit = 0.72 + 0.28 * Math.abs(Math.sin(S.phi));
    const base = o.col || (o.kind === 'news' ? '#e8e0cc' : '#f4efe4');
    const path = () => { ctx.beginPath(); out.forEach((p, i) => i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])); ctx.closePath(); };
    path(); ctx.fillStyle = col(mix(base, Lt.amb || '#5a4a3a', (front ? 0.08 : 0.3) + 0.4 * (1 - lit))); ctx.fill();
    // the curl's shading: the trough lit, the lifted edges turning away into shade
    { const m0 = P(0, -1), m1 = P(0, 1), k = clamp(Math.abs(bend) * 1.6); ctx.save(); path(); ctx.clip(); ctx.fillStyle = lg(ctx, m0[0], m0[1], m1[0], m1[1], [[0, col(Lt.amb || '#5a4a3a', 0.35 * k)], [0.5, col('#ffffff', 0.12 * k)], [1, col(Lt.amb || '#5a4a3a', 0.28 * k)]]); ctx.fillRect(0, 0, W, H); ctx.restore(); }
    path(); ctx.strokeStyle = 'rgba(70,56,40,0.35)'; ctx.lineWidth = 1.2; ctx.stroke();
    const span_ = Math.hypot(q[1][0] - q[0][0], q[1][1] - q[0][1]) + Math.hypot(q[3][0] - q[0][0], q[3][1] - q[0][1]);
    const line = (a0, a1, b, lw, c) => { ctx.strokeStyle = c; ctx.lineWidth = lw; ctx.beginPath(); for (let i = 0; i <= 4; i++) { const p = P(lerp(a0, a1, i / 4), b); i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1]); } ctx.stroke(); };
    if (o.kind === 'news') {
        if (front) { line(-0.85, 0.85, -0.78, Math.max(1.5, span_ * 0.03), 'rgba(30,28,30,0.7)'); for (let k = 0; k < 3; k++) line(-0.85 + k * 0.6, -0.4 + k * 0.6, -0.5, Math.max(1, span_ * 0.012), 'rgba(40,40,46,0.4)'); }
        for (let r = 0; r < 8; r++) for (let c = 0; c < 3; c++) { if (front && r < 3 && c === 2) continue; const a0 = -0.85 + c * 0.58; line(a0, a0 + 0.48, -0.3 + r * 0.15, Math.max(0.8, span_ * 0.008), 'rgba(40,40,46,0.32)'); }
        const m0 = P(0, -1), m1 = P(0, 1); ctx.strokeStyle = 'rgba(60,50,40,0.35)'; ctx.lineWidth = 1.4; ctx.beginPath(); ctx.moveTo(m0[0], m0[1]); ctx.lineTo(m1[0], m1[1]); ctx.stroke();
    } else if (span_ > 30) { for (let r = 0; r < 5; r++) line(-0.75, 0.2 + 0.5 * hash(r + (o.seed || 1)), -0.55 + r * 0.25, Math.max(0.8, span_ * 0.012), 'rgba(42,42,58,0.35)'); }
}
// a brass queue post in the world, tipped by a (radians from upright) toward the floor heading dir (radians, 0 = +X)
function sDPost(ctx, C, X, Z, a, dir, lift = 0) {
    const Hh = 0.95, tx = Math.sin(a) * Math.cos(dir), tz = Math.sin(a) * Math.sin(dir), b = ssHP(C, X, lift, Z), tp = ssHP(C, X + tx * Hh, lift + Math.cos(a) * Hh, Z + tz * Hh), s = C.f / (Z - (C.Z0 || 0)), w = 0.028 * s;
    contactShadow(ctx, b[0], b[1], 0.5 * s, 0.35 * (1 - 0.5 * Math.sin(a)));
    ctx.save(); ctx.translate(b[0], b[1]); ctx.rotate(Math.atan2(tp[0] - b[0], b[1] - tp[1]) * 0.35);
    ctx.fillStyle = lg(ctx, -0.16 * s, 0, 0.16 * s, 0, [[0, '#6a4a1a'], [0.4, '#f0d080'], [0.6, '#c89a40'], [1, '#5a3a12']]); ctx.beginPath(); ctx.ellipse(0, -0.01 * s, 0.16 * s, 0.045 * s * (1 + 2 * Math.sin(a)), 0, 0, TAU); ctx.fill(); ctx.restore();
    const L = Math.hypot(tp[0] - b[0], tp[1] - b[1]), ang = Math.atan2(tp[1] - b[1], tp[0] - b[0]);
    ctx.save(); ctx.translate(b[0], b[1]); ctx.rotate(ang); ctx.fillStyle = lg(ctx, 0, -w, 0, w, [[0, '#6a4a1a'], [0.35, '#ffe8a0'], [0.6, '#c89a40'], [1, '#4a2e0e']]); ctx.fillRect(0, -w, L, w * 2); ctx.restore();
    ctx.fillStyle = '#c89a40'; ctx.beginPath(); ctx.arc(tp[0], tp[1], w * 1.5, 0, TAU); ctx.fill(); ctx.fillStyle = 'rgba(255,255,240,0.7)'; ctx.beginPath(); ctx.arc(tp[0] - w * 0.5, tp[1] - w * 0.5, w * 0.5, 0, TAU); ctx.fill();
    return tp;
}
function sDRope(ctx, C, a, b, sag, push = [0, 0]) {   // a velvet rope between two post tops (screen points), sag in px
    const m = [(a[0] + b[0]) / 2 + push[0], (a[1] + b[1]) / 2 + sag + push[1]], w = Math.max(2, C.f * 0.045 / 3.2);
    ctx.lineCap = 'round'; ctx.strokeStyle = '#5a0e16'; ctx.lineWidth = w; ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.quadraticCurveTo(m[0], m[1], b[0], b[1]); ctx.stroke();
    ctx.strokeStyle = 'rgba(220,90,90,0.45)'; ctx.lineWidth = w * 0.35; ctx.beginPath(); ctx.moveTo(a[0], a[1] - 2); ctx.quadraticCurveTo(m[0], m[1] - 3, b[0], b[1] - 2); ctx.stroke();
}
// a figure in the world with a whole-body tilt about its feet (rot) and a drop (m); fo as cvFig2; returns F, sockets
function sDFigAt(C, X, Z, P, fo) { const F = ssAt(C, X, 0, Z - (C.Z0 || 0)); return { F, s: F.s, sL: cvFig2Socket(F.x, F.y, F.s, P, fo, -1), sR: cvFig2Socket(F.x, F.y, F.s, P, fo, 1) }; }
function sDDraw(ctx, Q, P, fo, Lt, t, o = {}) {
    contactShadow(ctx, Q.F.x, Q.F.y, 260 * Q.s * (o.shW || 2.2), o.shA ?? 0.35);
    ctx.save(); ctx.translate(Q.F.x, Q.F.y); ctx.rotate(o.rot || 0); ctx.translate(-Q.F.x, -Q.F.y + (o.dy || 0));
    cvFig2(ctx, Q.F.x, Q.F.y, Q.s, P, fo, Lt, t); if (o.after) o.after(ctx); ctx.restore();
}
const sDHem = P => CV2_BODY[P.female ? 'adultFull' : 'manFull'].hip[1] + 40;
const sDMixArm = (a, b, k) => ({ w: [lerp(a.w[0], b.w[0], k), lerp(a.w[1], b.w[1], k)], elbow: [lerp(a.elbow[0], b.elbow[0], k), lerp(a.elbow[1], b.elbow[1], k)], hand: k > 0.5 ? b.hand : a.hand, topLit: k > 0.5 ? b.topLit : a.topLit });

// ---------------------------------------------------------------- D3 · the hall reacts (11.364 – 12.273)
// A medium-wide at waist height, close, toward the doors: the gunman a dark shape in the bright doorway at the back,
// the gun levelled on the room; in front of him, big, the people each reacting in their own way and time:
//   11.395 the man with the newspaper (foreground left) lets it go — it falls open, tumbling through the frame — and
//          throws his forearms over his head (crossed on the crown, the head ducked into the shoulders, 11.39–11.55)
//          while his knees buckle (11.44–11.76)
//   11.42  the old man (mid right) backs away: a step (11.42), a second (11.585), his arms windmilling (11.6–11.85);
//          his calves meet the queue rope, he grabs the brass post (11.78), goes over and sits down hard (12.045); the
//          post comes down with him (12.12), the rope swinging
//   11.40  at the counter, a woman freezes, a hand over her mouth; her handbag slips (11.655), lands and spills (12.045)
//   11.36→ the woman from the doorway hurries away along the far side, half-crouched, clutching her bag, a look back
//   11.52  Elin behind the counter ducks, her hands sliding off the counter's top (–11.78)
// the arms of a full figure drawn after it (over its head): sd -1 the screen-left arm; a {w, elbow, hand}
const SD3_FLEX = 0.25;
function sDArmOver(ctx, Q, P, sd, a, Lt) {
    const T = P.top, sleeve = { cardigan: 'knit', blazer: 'blazer', shirt: 'shirt', blouse70: 'shirt', leather70: 'blazer', knit70: 'knit', tee: 'tee', top: 'tee' }[T] || 'knit';
    const colS = { cardigan: P.knit, blazer: P.blazer, shirt: P.shirtCol, blouse70: P.blouse, leather70: P.leather, knit70: P.knitCol, tee: P.topCol, top: P.topCol }[T];
    const S = sd < 0 ? Q.sL : Q.sR, G = CV2_FULL[P.female ? 'adult' : 'man'];
    cvArm2(ctx, S[0], S[1], a.w[0], a.w[1], Q.s, sd, P, Lt, Object.assign({ sleeve, col: colS, bend: sd > 0 ? -1 : 1, L1: G.arm[0], L2: G.arm[1], topLit: true }, a));
}
shot2(11.3636, 12.2727, (ctx, lt, t) => {
    const hh = ssHand(t, 3, 71), push = easeInOut(clamp(lt / 0.91), 2), Lt = SS_LT_DAY;
    const C = { f: 1000, cx: 540 + hh.x, hy: 1060 + hh.y, X: lerp(-0.2, -0.24, push), Y: 1.0, Z0: lerp(5.9, 6.02, push) };
    const swing = pz => 0.05 * Math.exp(-(t - 10.95) / 0.9) * Math.sin((t - 10.95) * 6.2 + pz);
    sDHall(ctx, t, C, { doorOpen: 1, swing });
    { const V = SS_HALL, D = V.door, q = [ssHP(C, D.x - D.w / 2, 0, V.Z1), ssHP(C, D.x + D.w / 2, 0, V.Z1), ssHP(C, D.x + D.w * 0.8, 0, V.Z1 - 4.5), ssHP(C, D.x - D.w * 0.8, 0, V.Z1 - 4.5)];
      ctx.save(); ctx.globalCompositeOperation = 'screen'; ctx.filter = 'blur(6px)'; ctx.fillStyle = lg(ctx, 0, q[0][1], 0, q[2][1], [[0, 'rgba(255,232,190,0.4)'], [1, 'rgba(255,232,190,0)']]); ctx.beginPath(); q.forEach((p, i) => i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])); ctx.closePath(); ctx.fill(); ctx.restore(); }
    // Elin at the last window ducks: her hands slide back off the counter top as she goes down (11.52–11.78)
    const eD = smooth(span(t, 11.52, 11.78)), eH = smooth(span(t, 11.5, 11.66));
    ssTeller(ctx, C, 13.7, SS.elin, { yaw: -0.35, lookX: -0.85, lookY: 0.1 + 0.2 * eD, wide: 0.8, browUp: 0.9, fearBrow: 0.7, jaw: 0.18, shoulders: 0.6 * eD, pitch: 0.2 * eD, blink: 0 }, Lt, t, { Y: 1.52 - 0.7 * eD,
        arms: (() => { const A = ssAt(C, 3.05, 1.52 - 0.7 * eD, 13.7 - C.Z0), s = A.s, on = sd => ssHP(C, lerp(2.5, 2.85, eH), SS_HALL.cH + 0.02 + 0.05 * eH - 0.25 * smooth(span(t, 11.62, 11.75)), 13.7 + sd * 0.18);
            return { L: { w: on(1), elbow: [A.x - 60 * s, A.y + 520 * s], hand: { pose: 'flat', roll: 0.5 } }, R: { w: on(-1), elbow: [A.x + 160 * s, A.y + 520 * s], hand: { pose: 'flat', roll: 0.5 } } }; })() });
    ssCounter(ctx, t, C, {});
    // ---- the gunman in the doorway: dark against the street, the gun levelled on the room, sweeping it
    { const sw = Math.sin((t - 11.36) * 4.2), sh = smooth(span(t, 11.58, 11.66)) * (1 - smooth(span(t, 11.98, 12.1)));
      ssGunmanFig(ctx, C, -0.3, 15.9, SS_LT_BACK, t, { P: SS.gunman, yaw: 0.2 - 0.15 * sw, aim: 0.6, gunRot: -0.3 + 0.08 * sw, ex: { yaw: 0.25 - 0.3 * sw, lookX: 0.4 - 0.5 * sw, browDown: 0.7, jaw: 0.1 + 0.6 * sh, neck: 0.6 * sh, blink: 0 } }); }
    { const p = ssHP(C, 0.6, SS_HALL.H, 17.0); sDPlaster(ctx, p[0], p[1], t, 10.98, 0.25, 233, { n: 8, dust: 0.4 }); }
    // ---- the woman from the doorway, hurrying away along the far side, half-crouched, clutching her bag, a look back
    { const lb = smooth(span(t, 11.56, 11.66)) * (1 - smooth(span(t, 11.86, 11.98)));
      ssWalk(ctx, C, SS_HALL_PPL.c3, Lt, t, { X0: -0.75, Z0: 14.6, t0: 11.2, v: 2.0, cad: 3.1, ph: 0.3, head: -0.42, lift: 0.1, armK: 0.3, bounce: 1.25, persp: true,
          ex: { yaw: lerp(-0.25, 0.55, lb), lookX: lerp(-0.2, 1, lb), lookY: 0.1, pitch: 0.22, browUp: 0.8, fearBrow: 0.8, wide: 0.7, jaw: 0.15, shoulders: 0.8, blink: 0 },
          arms: info => { const S = info.sockets.R, s = info.s, SL = info.sockets.L; return { R: { w: [S[0] - 170 * s, S[1] + 220 * s], elbow: [S[0] + 60 * s, S[1] + 420 * s], hand: { pose: 'hold', roll: 1.2, size: 0.86 },
              handFn: (c, q) => { ssBagDraw(c, q.wx, q.wy - 30, -0.2, 0.24 * SS_UPM, 0.17 * SS_UPM, { col: '#7a3a1a' }, Lt, 1); return cvHand2(c, q.wx + q.fwdx * 4, q.wy + q.fwdy * 4, 1, Math.atan2(q.fwdy, q.fwdx) + Math.PI / 2, 1, SS_HALL_PPL.c3.skin, Lt, { pose: 'hold', roll: 1.2, size: 0.86 }); } },
              L: { w: [SL[0] + 120 * s, S[1] + 330 * s], elbow: [SL[0] - 40 * s, SL[1] + 430 * s], hand: { pose: 'fist', roll: 0.7, size: 0.86 } } }; } }); }
    // ---- the woman at the counter: frozen, a hand over her mouth (fingers together), her bag slipping from her fingers
    { const P = SS_HALL_PPL.c5, X = 1.5, Z = 11.0, jerk = smooth(span(t, 11.4, 11.52)), tr = 0.012 * Math.sin(t * 47) * jerk;
      const fo = { bodyYaw: 0.45 - 0.25 * jerk, weight: 0.5, hem: sDHem(P), legs: { L: { th: 0.02 - 0.08 * jerk, kn: 0.06, ab: 0.05, fd: 0.5 }, R: { th: 0.08, kn: 0.12 + 0.12 * jerk, ab: 0.02, fa: 0.05, fd: 0.7 } },
          ex: { yaw: lerp(0.3, -0.5, jerk) + tr, lookX: lerp(0.5, -0.95, jerk), lookY: 0.05, browUp: 0.95 * jerk, fearBrow: 0.9 * jerk, wide: 0.95 * jerk, jaw: 0.2 * jerk, shoulders: 0.8 * jerk, breath: 0.6, blink: 0 } };
      const Q = sDFigAt(C, X, Z, P, fo), s = Q.s, c = ssAt(C, SS_HALL.cX - 0.05, SS_HALL.cH + 0.02, Z - 0.15 - C.Z0);
      const onCounter = { w: [c.x - 40 * s, c.y - 10 * s], elbow: [Q.sR[0] + 140 * s, Q.sR[1] + 520 * s], hand: { pose: 'flat', roll: 0.4 } };
      const mouth = { w: [(Q.sL[0] + Q.sR[0]) / 2 - 10 * s, Q.sR[1] - 150 * s], elbow: [Q.sR[0] + 40 * s, Q.sR[1] + 360 * s], hand: { pose: 'flat', roll: 1.45, size: 0.86 } };
      const held = t < 11.655, bw = 0.22 * SS_UPM, bh = 0.16 * SS_UPM;
      fo.arms = { R: sDMixArm(onCounter, mouth, jerk),
                  L: { w: [Q.sL[0] - 20 * s, Q.sL[1] + 900 * s], elbow: [Q.sL[0] - 60 * s, Q.sL[1] + 470 * s], hand: { pose: held ? 'hold' : 'relaxed', roll: 1.3, size: 0.86 },
                       handFn: (cc, q) => { if (held) ssBagDraw(cc, q.wx, q.wy, 0.04 * Math.sin(t * 9) * jerk, bw, bh, { col: '#3a4a2a' }, Lt, 1); return cvHand2(cc, q.wx + q.fwdx * 4, q.wy + q.fwdy * 4, 1, Math.atan2(q.fwdy, q.fwdx) + Math.PI / 2, -1, P.skin, Lt, { pose: held ? 'hold' : 'relaxed', roll: 1.3, size: 0.86 }); } } };
      sDDraw(ctx, Q, P, fo, Lt, t);
      // the bag falls (12.045 on the floor), tips onto its side, the clasp pops: a lipstick rolls, coins, a compact
      if (!held) { const d = t - 11.655, tl = 12.045 - 11.655, X0 = X - 0.2, Z0 = Z - 0.08, Yh = 0.6;
          const dd = Math.min(d, tl), Y = Math.max(0, Yh - 0.5 * (2 * Yh / (tl * tl)) * dd * dd), e = Math.max(0, d - tl), tip = d < tl ? 0.15 * dd : 0.15 * tl + 1.35 * (1 - Math.exp(-e / 0.06)) * (1 + 0.12 * Math.exp(-e / 0.05) * Math.sin(e * 70));
          const p = ssHP(C, X0 - 0.03 * dd, Y + 0.08, Z0), sc = C.f / (Z0 - C.Z0);
          ssBagDraw(ctx, p[0], p[1], tip, 0.22 * sc, 0.16 * sc, { col: '#3a4a2a' }, Lt, sc / 400);
          if (e > 0) { const r = rngFrom(57); for (let k = 0; k < 7; k++) { const a = -0.3 - r() * 2.6, v = 0.25 + r() * 0.6, ee = (1 - Math.exp(-e * 4)) / 4, q = ssHP(C, X0 + 0.08 + Math.cos(a) * v * ee * (k === 0 ? 2 : 1), Math.max(0, 0.5 * e - 4.9 * e * e) * (k < 3 ? 0.3 : 0), Z0 + Math.sin(a) * v * ee * 0.5);
                  ctx.fillStyle = k === 0 ? '#a01a24' : k === 1 ? '#d8c8a0' : '#c8a860'; ctx.save(); ctx.translate(q[0], q[1]); ctx.rotate(k === 0 ? e * 14 : 0); if (k === 0) ctx.fillRect(-0.035 * sc, -0.008 * sc, 0.07 * sc, 0.016 * sc); else { ctx.beginPath(); ctx.ellipse(0, 0, 0.013 * sc * (k === 1 ? 2.4 : 1), 0.006 * sc * (k === 1 ? 2 : 1), 0, 0, TAU); ctx.fill(); } ctx.restore(); } } }
      // two slips knocked off the ledge as her hand jerks away
      [[0, 0.0, 1.7], [1, 0.05, 4.2]].forEach(([i, lag, ph]) => { const d = t - 11.44 - lag; if (d < 0) return;
          const S = sDFall(d, { X: SS_HALL.cX - 0.12, Y: SS_HALL.cH + 0.01, Z: Z - 0.3 + i * 0.15, vx: -0.35, vz: -0.1, vy: 0.3, vt: 0.75, tau: 0.16, A: 0.12, w: 7 + i, ph, psi: 0.4 + i, spin: 1.2, phi0: Math.PI / 2, flip: 0.15 });
          sDSheet(ctx, C, S, 0.15, 0.1, Lt, { seed: 7 + i }); }); }
    // ---- the queue rope and its posts; the old man backs into it, grabs the far post, goes over; the post comes down
    const sX = t < 11.42 ? 0.66 : 0.66 - 0.2 * smooth(span(t, 11.42, 11.55)) - 0.22 * smooth(span(t, 11.585, 11.71)) - 0.2 * smooth(span(t, 11.76, 12.0));
    const press = smooth(span(t, 11.74, 11.84)) * (1 - smooth(span(t, 11.95, 12.05))), tipA = t < 11.8 ? 0.04 * press + 0.06 * smooth(span(t, 11.78, 11.8)) : Math.min(1.48, 0.06 + 1.42 * Math.pow(clamp((t - 11.8) / 0.32), 2.1)) + (t > 12.12 ? 0.05 * Math.exp(-(t - 12.12) / 0.04) * Math.sin((t - 12.12) * 60) : 0);
    const OM = { Z: 8.5, postF: [0.02, 9.25], postN: [0.02, 7.45] };
    const pA = sDPost(ctx, C, OM.postF[0], OM.postF[1], tipA, -2.1);
    { const P = SS_HALL_PPL.c6, Z = OM.Z, st1 = smooth(span(t, 11.42, 11.55)), st2 = smooth(span(t, 11.585, 11.71)), over = smooth(span(t, 11.76, 11.9)), sit = t >= 12.045 ? 1 : 0;
      const e = Math.max(0, t - 12.045), bounce = sit ? Math.exp(-e / 0.05) * Math.sin(e * 55) : 0;
      const lift1 = Math.sin(Math.PI * clamp((t - 11.42) / 0.13)), lift2 = Math.sin(Math.PI * clamp((t - 11.585) / 0.125));
      const sitK = t < 11.84 ? 0 : smooth(clamp((t - 11.84) / 0.2));
      const legs = { L: { th: lerp(0.06 - 0.3 * st1 + 0.25 * st2 + 0.3 * over, 1.35, sitK), kn: lerp(0.1 + 0.5 * lift1 + 0.4 * over, 0.5, sitK), ab: 0.06, fd: 0.4 },
                     R: { th: lerp(0.12 + 0.12 * st1 - 0.32 * st2 + 0.4 * over, 1.25, sitK), kn: lerp(0.16 + 0.5 * lift2 + 0.5 * over, 0.85, sitK), ab: 0.04, fa: 0.05, fd: 0.6 } };
      const fo = { bodyYaw: 0.5 - 0.1 * over, weight: lerp(0.2, -0.6, st2), hem: sDHem(P), legs,
          ex: { yaw: lerp(-0.25, -0.45, st1), lookX: -0.9, lookY: lerp(0, -0.3, over), pitch: -0.25 * over + 0.1 * sit, browUp: 0.95, fearBrow: 0.85, wide: 0.95, jaw: 0.25 + 0.4 * over * (1 - sit) + 0.2 * sit, shoulders: 0.7, breath: 0.8, blink: 0 } };
      const Q = sDFigAt(C, sX, Z, P, fo), s = Q.s;
      // arms: a start (11.42), windmilling as he loses his balance (11.6–11.8), the left hand snatching at the post top
      // (11.78), then sitting: the left hand still on the fallen post, the right braced on the floor
      const wm = Math.max(0, t - 11.58), wA = 2 * Math.PI * wm / 0.28;
      const startle = { L: { w: [Q.sL[0] - 20 * s, Q.sL[1] + 380 * s], elbow: [Q.sL[0] - 140 * s, Q.sL[1] + 480 * s], hand: { pose: 'relaxed', roll: 0.6, size: 0.9 } }, R: { w: [Q.sR[0] + 140 * s, Q.sR[1] + 330 * s], elbow: [Q.sR[0] + 150 * s, Q.sR[1] + 520 * s], hand: { pose: 'relaxed', roll: 0.8, size: 0.9 } } };
      const mill = { L: { w: [Q.sL[0] - 300 * s + Math.cos(wA) * 220 * s, Q.sL[1] + 60 * s - Math.sin(wA) * 300 * s], elbow: [Q.sL[0] - 220 * s + Math.cos(wA) * 60 * s, Q.sL[1] + 160 * s - Math.sin(wA) * 90 * s], hand: { pose: 'open', roll: 0.4, size: 0.9 } },
                     R: { w: [Q.sR[0] + 300 * s - Math.cos(wA + 2.2) * 220 * s, Q.sR[1] + 60 * s - Math.sin(wA + 2.2) * 300 * s], elbow: [Q.sR[0] + 220 * s, Q.sR[1] + 160 * s - Math.sin(wA + 2.2) * 90 * s], hand: { pose: 'open', roll: 0.6, size: 0.9 } } };
      const grab = { w: [pA[0] + 10 * s, pA[1] - 20 * s], elbow: [lerp(Q.sL[0], pA[0], 0.5) - 40 * s, lerp(Q.sL[1], pA[1], 0.5) + 160 * s], hand: { pose: 'hold', roll: 1.2, size: 0.9 } };
      const seatedR = { w: [Q.sR[0] + 230 * s, Q.sR[1] + 420 * s], elbow: [Q.sR[0] + 190 * s, Q.sR[1] + 470 * s], hand: { pose: 'flat', roll: 0.8, size: 0.9 } };
      const kM = smooth(span(t, 11.58, 11.64)) * (1 - smooth(span(t, 11.74, 11.8))), kG = smooth(span(t, 11.74, 11.8)), kS = smooth(span(t, 11.95, 12.06));
      fo.arms = { L: sDMixArm(sDMixArm(startle.L, mill.L, kM), grab, kG), R: sDMixArm(sDMixArm(startle.R, mill.R, kM), seatedR, Math.max(kS, kG * 0.4)) };
      const rot = -(0.05 * st1 + 0.04 * st2 + 0.32 * over * (1 - sitK)) - lerp(0, 0.12, sitK) + 0.02 * bounce;
      sDDraw(ctx, Q, P, fo, Lt, t, { rot, dy: 8 * s * bounce, shW: 2.2 + sitK });
      if (t > 12.045) { const p = [Q.F.x - 60 * s, Q.F.y], dd = t - 12.045; ctx.save(); ctx.filter = 'blur(8px)'; for (let k = 0; k < 5; k++) { ctx.fillStyle = `rgba(230,214,190,${0.22 * Math.exp(-dd / 0.3)})`; ctx.beginPath(); ctx.ellipse(p[0] + (k - 2) * 60 * s * (1 + dd * 3), p[1] - 20 * s - dd * 80 * s, 70 * s * (1 + dd * 2), 30 * s, 0, 0, TAU); ctx.fill(); } ctx.restore(); }
      // the rope, from the tipping post across his calves to the near post, swinging after he lets it go
      const pB = sDPost(ctx, C, OM.postN[0], OM.postN[1], 0.03 * Math.sin((t - 11.75) * 18) * press, 0), calf = ssHP(C, sX - 0.12, 0.42, Z), pushX = press * (calf[0] - (pA[0] + pB[0]) / 2) * 0.5;
      const rs = t > 11.95 ? 30 * Math.exp(-(t - 11.95) / 0.25) * Math.sin((t - 11.95) * 16) : 0;
      sDRope(ctx, C, pA, pB, 50 + 40 * (1 - press) + 70 * smooth(span(t, 11.95, 12.1)) + rs, [pushX + rs * 0.6, -press * 24]); }
    // ---- the man with the newspaper (foreground left): lets it go, forearms over his head, knees buckling
    { const P = SS_HALL_PPL.c4, X = -0.64, Z = 7.05, rel = 11.395, up = smooth(span(t, 11.385, 11.53)), cr = smooth(span(t, 11.44, 11.76)), ov = t > 11.76 ? 0.07 * Math.sin(clamp((t - 11.76) / 0.22) * Math.PI) : 0, k = 1.3 * (cr - ov);
      const fo = { bodyYaw: lerp(0.3, 0.15, up), weight: 0.5, hem: sDHem(P), legs: { L: { th: 0.02 + 1.0 * k, kn: 0.04 + 1.8 * k, ab: 0.05 + 0.18 * k, fd: 0.5 }, R: { th: 0.08 + 0.7 * k, kn: 0.14 + 1.5 * k, ab: 0.02 + 0.12 * k, fa: 0.05, fd: 0.7 } },
          ex: { yaw: lerp(-0.3, 0.15, up), lookX: lerp(-0.85, 0.3, up), lookY: lerp(-0.1, 0.4, up), pitch: 0.55 * up, squint: 0.9 * up, browIn: 0.7 * up, browUp: 0.7 * (1 - up), fearBrow: 0.7, wide: 0.7 * (1 - up), press: 0.5 * up, shoulders: 0.4 + 0.8 * up, breath: 0.6, blink: 0 } };
      const Q = sDFigAt(C, X, Z, P, fo), s = Q.s, hx = (Q.sL[0] + Q.sR[0]) / 2 + 10 * s, hy = Math.min(Q.sL[1], Q.sR[1]) - 560 * s + 90 * s * up;
      const hold = sd => ({ w: [(sd < 0 ? Q.sL : Q.sR)[0] + sd * 60 * s, (sd < 0 ? Q.sL : Q.sR)[1] + 380 * s], elbow: [(sd < 0 ? Q.sL : Q.sR)[0] + sd * 150 * s, (sd < 0 ? Q.sL : Q.sR)[1] + 540 * s], hand: { pose: 'hold', roll: sd < 0 ? 1.2 : 1.6 } });
      // the forearms crossed over the crown: each wrist past the middle, the elbows forward beside the face
      // the hands lie over the crown: each wrist flexed down over the far side of the head
      const flex = sd => (c, q) => cvHand2(c, q.wx + q.fwdx * 6 * s, q.wy + q.fwdy * 6 * s, s, Math.atan2(q.fwdy, q.fwdx) + Math.PI / 2 - sd * SD3_FLEX, sd, P.skin, Lt, { pose: 'fist', roll: 0.9, size: 0.95 });
      const cover = sd => ({ w: [hx - sd * 70 * s, hy - 10 * s - (sd > 0 ? 16 * s : 0)], elbow: [hx + sd * 250 * s, hy + 150 * s], hand: { pose: 'flat', roll: 0.9, size: 0.95 }, topLit: true });
      const kL = smooth(span(t, 11.39, 11.53)), kR = smooth(span(t, 11.405, 11.55)), aL = Object.assign(sDMixArm(hold(-1), cover(-1), kL), kL > 0.6 ? { handFn: flex(-1) } : {}), aR = Object.assign(sDMixArm(hold(1), cover(1), kR), kR > 0.6 ? { handFn: flex(1) } : {}), raised = up > 0.3;
      fo.arms = raised ? { L: false, R: false } : { L: aL, R: aR };
      sDDraw(ctx, Q, P, fo, Lt, t, { after: raised ? c => { sDArmOver(c, Q, P, 1, aR, Lt); sDArmOver(c, Q, P, -1, aL, Lt); } : null });
      if (t < rel) ssHeldPaper(ctx, { x0: Q.sL[0] - 170 * s, x1: Q.sR[0] + 170 * s, y0: Math.min(Q.sL[1], Q.sR[1]) + 190 * s, h: 640 * s, fl: 0 }, P, Lt, s);
      // the paper falls open: the broadsheet tumbling, tips flat and glides; the inner page slides out and sails off
      const d = t - rel; if (d >= 0) {
          const A = sDFall(d, { X: X + 0.06, Y: 1.12, Z: Z - 0.26, vx: 0.22, vz: -0.22, vt: 1.45, tau: 0.1, A: 0.13, w: 8, ph: 0.4, psi: 0.25, spin: 1.9, phi0: 0.12, flip: 0.2 });
          const B = sDFall(Math.max(0, d - 0.06), { X: X - 0.05, Y: 1.05, Z: Z - 0.3, vx: -0.35, vz: -0.25, vy: 0.2, vt: 0.85, tau: 0.14, A: 0.16, w: 6, ph: 2.2, psi: -0.3, spin: -1.6, phi0: 0.3, flip: 0.3 });
          if (d > 0.06) sDSheet(ctx, C, B, 0.36, 0.4, Lt, { kind: 'news' });
          sDSheet(ctx, C, A, 0.6, 0.4, Lt, { kind: 'news' }); } }
    ssHallFinish(ctx, t, C, { sun: 0.5 });
}, { post: { grade: 'rgba(150,110,60,0.12)', vig: 0.85 }, name: 'D3 the hall reacts: nobody moves together' });

// ---------------------------------------------------------------- D4 · Sven ducks at KASSA 2 (12.273 – 12.727)
// Through his window from the customer's side, waist-up: frozen, the handset lowered from his ear to his chest, he
// flinches on the clap (12.273) and drops (12.29–12.43) below the desk; the handset is left in the air, tumbles and
// hits the desk (12.59), bounces, its coiled cord whipping after it; his left hand drags across the desk and slides
// off the edge, pushing the slips: one is lifted by his sleeve and sails down onto the desk; his pen rolls off.
function sDHandset(c, e, m, s, col_) {   // the handset alone (earpiece e, mouthpiece m), after sBHandset
    const n = [-(m[1] - e[1]), m[0] - e[0]], L = Math.hypot(n[0], n[1]) || 1, b = [n[0] / L, n[1] / L], mid = [(e[0] + m[0]) / 2 + b[0] * 40 * s, (e[1] + m[1]) / 2 + b[1] * 40 * s];
    c.beginPath(); c.moveTo(e[0], e[1]); c.quadraticCurveTo(mid[0], mid[1], m[0], m[1]); c.lineCap = 'round'; c.lineWidth = Math.max(2, 40 * s); c.strokeStyle = col(col_); c.stroke();
    c.lineWidth = Math.max(1, 6 * s); c.strokeStyle = 'rgba(255,240,220,0.25)'; c.stroke();
    for (const p of [e, m]) { c.fillStyle = col(_dk(col_, 0.1)); c.beginPath(); c.ellipse(p[0], p[1], 44 * s, 34 * s, Math.atan2(m[1] - e[1], m[0] - e[0]), 0, TAU); c.fill(); c.fillStyle = 'rgba(0,0,0,0.5)'; for (let k = 0; k < 5; k++) { c.beginPath(); c.arc(p[0] + Math.cos(k * 1.26) * 14 * s, p[1] + Math.sin(k * 1.26) * 10 * s, 3.5 * s, 0, TAU); c.fill(); } }
}
function sDCord(c, a, b, sag, s, t) {   // the coiled cord from a to b, sagging
    c.strokeStyle = 'rgba(40,30,20,0.9)'; c.lineWidth = Math.max(1, 12 * s); c.beginPath();
    for (let i = 0; i <= 48; i++) { const u = i / 48, x = lerp(a[0], b[0], u), y = lerp(a[1], b[1], u) + Math.sin(u * Math.PI) * sag, cw = Math.sin(u * 44 * Math.PI) * 14 * s; i ? c.lineTo(x + cw, y + cw * 0.3) : c.moveTo(x, y); }
    c.stroke();
}
// the customer's ledge in front of KASSA 2 (screen space; FB the glass's foot): objects that jump on the clap (12.2727)
function sDLedge(ctx, t, FB, Lt) {
    const j = sDKick(t, 12.2727), jy = d => -d * j * (1 + 0.4 * Math.sin(t * 60)), y0 = FB + 56, y1 = FB + 270;
    ctx.fillStyle = lg(ctx, 0, y0, 0, y1, [[0, '#8a5a2a'], [0.25, '#b07a40'], [1, '#c89050']]); ctx.beginPath(); ctx.moveTo(-40, y0); ctx.lineTo(W + 40, y0); ctx.lineTo(W + 140, y1); ctx.lineTo(-140, y1); ctx.closePath(); ctx.fill();
    ctx.save(); ctx.clip(); ctx.globalAlpha = 0.18; ctx.strokeStyle = '#4a2a10'; ctx.lineWidth = 2; for (let k = 0; k < 9; k++) { const y = y0 + 8 + k * 24 + 4 * Math.sin(k * 2.1); ctx.beginPath(); ctx.moveTo(-40, y); ctx.bezierCurveTo(300, y + 6, 700, y - 6, W + 40, y + 3); ctx.stroke(); } ctx.restore();
    ctx.fillStyle = lg(ctx, 0, y1, 0, y1 + 30, [[0, '#ffe6a0'], [0.4, '#c8963a'], [1, '#5a3a12']]); ctx.fillRect(0, y1, W, 30);   // the brass nosing
    ctx.fillStyle = 'rgba(20,10,4,0.35)'; ctx.fillRect(0, y1 + 30, W, 18);
    // the brass money tray (a shallow dip under the glass) with coins that rattle
    { const x = 250, y = y0 + 6 + jy(5), w = 330, h = 70; ctx.fillStyle = lg(ctx, 0, y, 0, y + h, [[0, '#6a4a1a'], [0.4, '#e8c070'], [1, '#8a6024']]); ctx.beginPath(); ctx.roundRect(x, y, w, h, 18); ctx.fill(); ctx.fillStyle = lg(ctx, 0, y + 8, 0, y + h - 8, [[0, '#9a7030'], [1, '#d8b060']]); ctx.beginPath(); ctx.roundRect(x + 14, y + 10, w - 28, h - 20, 12); ctx.fill();
      for (let k = 0; k < 6; k++) { const cx = x + 60 + k * 42 + 6 * Math.sin(k * 3.1), cy = y + 36 + 6 * Math.cos(k * 2.3) + jy(6 + 4 * (k % 3)); ctx.fillStyle = k % 2 ? '#d8d2c4' : '#c89a50'; ctx.beginPath(); ctx.ellipse(cx, cy, 17, 8, 0, 0, TAU); ctx.fill(); ctx.strokeStyle = 'rgba(60,40,20,0.5)'; ctx.lineWidth = 1.5; ctx.stroke(); ctx.fillStyle = 'rgba(255,255,240,0.6)'; ctx.beginPath(); ctx.ellipse(cx - 5, cy - 2, 6, 2, 0, 0, TAU); ctx.fill(); } }
    // a fan of green banknotes
    for (let k = 0; k < 5; k++) { const cx = 720 + k * 16, cy = y0 + 118 + jy(7 + k), a = -0.32 + k * 0.13; ctx.save(); ctx.translate(cx, cy); ctx.rotate(a); ctx.fillStyle = 'rgba(30,20,10,0.25)'; ctx.fillRect(-96, -36, 196, 80);
        ctx.fillStyle = k % 2 ? '#a3b78a' : '#b2c49a'; ctx.fillRect(-100, -40, 200, 80); ctx.strokeStyle = 'rgba(60,80,50,0.7)'; ctx.lineWidth = 3; ctx.strokeRect(-92, -32, 184, 64); ctx.fillStyle = 'rgba(50,70,44,0.75)'; ctx.font = '800 26px Inter'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('100', 56, -12); ctx.beginPath(); ctx.ellipse(-46, 2, 22, 26, 0, 0, TAU); ctx.fill(); ctx.restore(); }
    // the rubber stamp and the red ink pad
    { const x = 120, y = y0 + 150 + jy(9); ctx.fillStyle = '#2a2622'; ctx.beginPath(); ctx.roundRect(x - 60, y - 22, 120, 50, 8); ctx.fill(); ctx.fillStyle = '#9a1c20'; ctx.beginPath(); ctx.roundRect(x - 50, y - 16, 100, 36, 6); ctx.fill(); ctx.fillStyle = 'rgba(255,200,190,0.3)'; ctx.fillRect(x - 44, y - 12, 50, 6); }
    { const x = 255, y = y0 + 168 + jy(14), tip = 0.18 * j; ctx.save(); ctx.translate(x, y); ctx.rotate(tip); ctx.fillStyle = 'rgba(20,10,4,0.3)'; ctx.beginPath(); ctx.ellipse(6, 30, 46, 12, 0, 0, TAU); ctx.fill();
      ctx.fillStyle = '#3a2a20'; ctx.fillRect(-40, 8, 80, 22); ctx.fillStyle = lg(ctx, -14, 0, 14, 0, [[0, '#8a6024'], [0.5, '#f0d080'], [1, '#7a5418']]); ctx.fillRect(-14, -16, 28, 26); ctx.fillStyle = lg(ctx, -24, 0, 24, 0, [[0, '#5a3a1a'], [0.4, '#b07a40'], [1, '#4a2a10']]); ctx.beginPath(); ctx.ellipse(0, -46, 24, 34, 0, 0, TAU); ctx.fill(); ctx.restore(); }
    // the deposit slip and the pen on its bead chain
    ssPaper(ctx, 520, y0 + 185 + jy(4), 190, 70, 0.05, 0.3, Lt, { seed: 9 });
    { const px = 610 + 6 * j, py = y0 + 200 + jy(10); ctx.strokeStyle = '#c8b480'; ctx.lineWidth = 3; ctx.setLineDash([3, 4]); ctx.beginPath(); ctx.moveTo(470, y0 + 40); ctx.quadraticCurveTo(560, y0 + 150, px - 70, py + 4); ctx.stroke(); ctx.setLineDash([]);
      ctx.save(); ctx.translate(px, py); ctx.rotate(-0.35 + 0.2 * j); ctx.fillStyle = '#1e1e26'; ctx.beginPath(); ctx.roundRect(-75, -7, 150, 14, 7); ctx.fill(); ctx.fillStyle = '#c8a050'; ctx.fillRect(40, -7, 10, 14); ctx.fillStyle = 'rgba(255,255,255,0.35)'; ctx.fillRect(-60, -5, 90, 3); ctx.restore(); }
    // the brass call bell (it shivers on the clap)
    { const x = 955, y = y0 + 190 + jy(6), sh = 2.5 * j * Math.sin(t * 140); ctx.fillStyle = 'rgba(20,10,4,0.3)'; ctx.beginPath(); ctx.ellipse(x + 6, y + 18, 64, 14, 0, 0, TAU); ctx.fill(); ctx.fillStyle = '#2a1a10'; ctx.beginPath(); ctx.ellipse(x, y + 10, 58, 14, 0, 0, TAU); ctx.fill();
      ctx.fillStyle = lg(ctx, x - 50, 0, x + 50, 0, [[0, '#7a5418'], [0.35, '#ffe8a0'], [0.6, '#d0a040'], [1, '#6a4410']]); ctx.beginPath(); ctx.moveTo(x - 50 + sh, y + 8); ctx.bezierCurveTo(x - 50 + sh, y - 50, x + 50 + sh, y - 50, x + 50 + sh, y + 8); ctx.closePath(); ctx.fill(); ctx.fillStyle = '#c8a050'; ctx.fillRect(x - 5 + sh, y - 56, 10, 16); ctx.beginPath(); ctx.ellipse(x + sh, y - 58, 12, 5, 0, 0, TAU); ctx.fill(); }
}
shot2(12.2727, 12.7273, (ctx, lt, t) => {
    const hh = ssHand(t, 3, 83), jolt = sDKick(t, 12.2727), C = { f: 1100, cx: 700 + hh.x, hy: 520 + hh.y, X: 0.25, Y: 1.45 };
    ctx.save(); ctx.translate(Math.sin(t * 77) * jolt * 6, Math.cos(t * 69) * jolt * 5);
    cvBlurLayer(ctx, 'sDbo', 9, c => ssBackOffice(c, t, C, { sven: false }));
    const Lt = { x: -0.5, key: '#fff0dc', amb: '#6a4838', rim: '#ffe2b0', rimK: 0.9, k: 1 }, s = 0.74, g = 9.81 * SS_UPM * s, FB = 1330, deskB = 1262, deskN = 1326;
    // the drop: a flinch up (12.273), then his knees go and he pulls himself down by the desk edge, faster than
    // anything he lets go of (1.6 g), out of the window by 12.57; a bump at the bottom
    const fl = smooth(span(t, 12.2727, 12.29)), d0 = Math.max(0, t - 12.288), ge = 1.6 * g, drop = Math.min(900, 0.5 * ge * d0 * d0), bump = t > 12.6 ? 10 * Math.exp(-(t - 12.6) / 0.05) * Math.sin((t - 12.6) * 50) : 0;
    const A = { x: 600 + hh.x * 0.3 - 40 * smooth(clamp(d0 / 0.14)), y: 700 + drop + bump - 12 * fl * (1 - smooth(clamp(d0 / 0.06))) };
    const ex = { yaw: lerp(-0.38, -0.2, fl), lookX: lerp(-0.85, -0.4, fl), lookY: lerp(0, 0.35, fl), pitch: 0.4 * fl, browUp: 1, browIn: 0.75, fearBrow: 1, wide: 1, squint: 0, jaw: 0.42 + 0.12 * fl + 0.04 * Math.sin(t * 31), press: 0, shoulders: 0.4 + 0.6 * fl, breath: 0.9, blink: 0 };   // fear: eyes wide, brows up and in, mouth open
    // the handset: lowered from his ear when the shots came, held at his chest; let go at 12.30 it falls at 1 g while
    // he drops at 1.6 g, so it is left above him; it turns over, hits the desk (clack), bounces, the cord whips
    const tr = 12.3, hp = d => [600 + 120 * s - 40 * smooth(clamp(d / 0.14)), 700 + 430 * s + 0.5 * ge * d * d], hl = 0.1 * SS_UPM * s, th0 = -2.62;
    const held = t < tr, dr = Math.max(0, tr - 12.288), hc0 = hp(dr), v0 = ge * dr, dh = Math.max(0, t - tr), yHit = deskB + 18;
    const tHit = (-v0 + Math.sqrt(v0 * v0 + 2 * g * (yHit - hc0[1]))) / g;
    let hc, th; if (held) { const q = hp(d0); hc = q; th = th0 + 0.15 * fl; }
    else if (dh < tHit) { hc = [hc0[0] + 50 * dh, hc0[1] + v0 * dh + 0.5 * g * dh * dh]; th = th0 + 5.5 * dh; }
    else { const e = dh - tHit, vb = 0.25 * (v0 + g * tHit), ye = yHit - Math.max(0, vb * e - 0.5 * g * e * e); hc = [hc0[0] + 50 * tHit + 90 * (1 - Math.exp(-e / 0.1)), ye]; th = th0 + 5.5 * tHit + 0.7 * (1 - Math.exp(-e / 0.05)); }
    const flat = held ? 1 : 1 - 0.55 * smooth(clamp((dh - tHit) / 0.03));   // lying on the desk: foreshortened
    const hE = [hc[0] + Math.cos(th) * hl, hc[1] + Math.sin(th) * hl * flat], hM = [hc[0] - Math.cos(th) * hl, hc[1] - Math.sin(th) * hl * flat];
    const setP = [600 + 520 * s, deskB + 4];
    let LH = null, RH = null;
    // both hands: on the desk (the left writing, the right holding the handset at his chest); as he drops they hold
    // the desk edge while the arms reach, then drag to the edge and slide off
    const deskHand = (x0, sd, pose0) => { const reach = Math.max(0, drop - 160), w = [x0 + sd * 30 * Math.min(1, reach / 300), deskB + 18 + Math.max(0, reach - 60) * 0.5];
        const pose = reach > 30 ? 'cup' : pose0; return { w: [w[0], Math.max(w[1], A.y + 160 * s)], elbow: [A.x + sd * 330 * s, A.y + 440 * s], hand: { pose, roll: 0.5, size: 0.9 },
            handFn: (c, q) => { const H_ = { M: c.getTransform(), q, pose, sd }; if (sd < 0) LH = H_; else RH = H_; return cvHand2(c, q.wx + q.fwdx * 6, q.wy + q.fwdy * 6, 1, Math.atan2(q.fwdy, q.fwdx) + Math.PI / 2, sd, SS.sven.skin, Lt, { pose, roll: 0.5, size: 0.9 }); } }; };
    const arms = { L: deskHand(A.x - 200 * s, -1, 'pinch'),
        R: held ? { w: [hc[0] + 10 * s, hc[1] + 10 * s], elbow: [A.x + 330 * s, A.y + 520 * s], hand: { pose: 'hold', roll: 1.2 }, handFn: (c, q) => { const M = c.getTransform(); c.setTransform(CV2_BASE); sDHandset(c, hE, hM, s, '#2a2624'); c.setTransform(M); return cvHand2(c, q.wx, q.wy, 1, Math.atan2(q.fwdy, q.fwdx) + Math.PI / 2, 1, SS.sven.skin, Lt, { pose: 'hold', roll: 1.2, size: 0.9 }); } }
                : deskHand(A.x + 220 * s, 1, 'cup') };
    hvFace(ctx, A.x, A.y, s, SS.sven, ex, Lt, t, { arms });
    // the desk (his side of the glass): the top seen a little from above, a blotter, the slips, the pen, the telephone
    ctx.fillStyle = lg(ctx, 0, deskB, 0, deskN, [[0, '#6a3a1a'], [1, '#9a5a2a']]); ctx.fillRect(0, deskB, W, deskN - deskB);
    ctx.fillStyle = 'rgba(40,52,40,0.85)'; ctx.beginPath(); ctx.moveTo(300, deskB + 4); ctx.lineTo(700, deskB + 4); ctx.lineTo(712, deskN - 10); ctx.lineTo(290, deskN - 10); ctx.closePath(); ctx.fill();
    ssRotary(ctx, setP[0], setP[1] + 10, 0.62 * s, Lt, { col: '#3a3432', handsetOff: true });
    // the slips: two lie on the blotter; the hand drags one to the edge; one rides his sleeve up and sails down
    const sl = smooth(span(t, 12.33, 12.43));
    ssPaper(ctx, 420 + 60 * sl, deskB + 26 + 22 * sl, 80, 30, 0.1 + 0.3 * sl, 0.35, Lt, { seed: 3 });
    { const d = t - 12.36; if (d < 0) ssPaper(ctx, 470, deskB + 22, 76, 28, -0.15, 0.35, Lt, { seed: 4 });
      else { const y = Math.min(deskB + 30, deskB + 22 - 150 * Math.sin(Math.min(1, d / 0.16) * Math.PI / 2) + 520 * Math.max(0, d - 0.12) ** 1.4), x = 470 - 70 * d + 30 * Math.sin(d * 13), ld = y >= deskB + 30;
          ssPaper(ctx, x, y, 76, ld ? 28 : 46, ld ? 0.25 : -0.15 + 0.6 * Math.sin(d * 11), ld ? 0.35 : Math.cos(d * 9), Lt, { seed: 4 }); } }
    // the pen rolls to the edge and drops off (12.52)
    { const d = Math.max(0, t - 12.31), x = 380 + 120 * Math.min(d, 0.2) - 30 * (1 - Math.exp(-d / 0.2)), y = d < 0.21 ? deskB + 34 + 120 * d : deskB + 34 + 25 + 0.5 * g * (d - 0.21) ** 2; if (y < FB + 10) { ctx.save(); ctx.translate(x, y); ctx.rotate(0.3 + d * 9); ctx.fillStyle = '#1a1a22'; ctx.fillRect(-48 * s, -5 * s, 96 * s, 10 * s); ctx.fillStyle = '#c8a050'; ctx.fillRect(30 * s, -5 * s, 14 * s, 10 * s); ctx.restore(); } }
    // the cord from the set to the handset (whipping after it), then the handset
    if (!held) { const sag = lerp(60, 0, clamp(dh / tHit)) + (dh > tHit ? 30 * Math.exp(-(dh - tHit) / 0.08) * Math.sin((dh - tHit) * 40) : 0); sDCord(ctx, [setP[0] - 70 * s, setP[1] - 30 * s], hM, sag, s, t); sDHandset(ctx, hE, hM, s, '#2a2624'); }
    // his hand over the desk top while it still holds it
    for (const H_ of [LH, RH]) if (H_ && drop < 380 + 120 * (H_.sd > 0 ? 0.5 : 1)) { ctx.save(); ctx.setTransform(H_.M); cvHand2(ctx, H_.q.wx + H_.q.fwdx * 6, H_.q.wy + H_.q.fwdy * 6, 1, Math.atan2(H_.q.fwdy, H_.q.fwdx) + Math.PI / 2, H_.sd, SS.sven.skin, Lt, { pose: H_.pose, roll: 0.5, size: 0.9 }); ctx.restore(); }
    // the window's lower frame and the counter front (the customer's side), the glass and its reflections
    ctx.fillStyle = lg(ctx, 0, FB, 0, FB + 56, [[0, '#f0c878'], [0.5, '#c8963a'], [1, '#5a3a12']]); ctx.fillRect(0, FB, W, 56);
    ctx.fillStyle = lg(ctx, 0, FB + 56, 0, H, [[0, '#9a5a2a'], [1, '#4a2a14']]); ctx.fillRect(0, FB + 56, W, H - FB - 56);
    ctx.strokeStyle = 'rgba(30,14,4,0.45)'; ctx.lineWidth = 3; for (let x = 40; x < W; x += 64) { ctx.beginPath(); ctx.moveTo(x, FB + 70); ctx.lineTo(x, H); ctx.stroke(); }
    // the customer's ledge in front of the glass: a deposit slip and a chained pen on it
    // (a deep ledge in the foreground, seen from above: the brass money tray under the glass, a fan of banknotes, the
    // rubber stamp and its ink pad, the deposit slip with the chained pen, the call bell; all jump on the clap)
    sDLedge(ctx, t, FB, Lt);
    ctx.save(); ctx.globalCompositeOperation = 'screen';
    for (const [x0, w0, a] of [[-120, 200, 0.14], [380, 80, 0.08], [900, 220, 0.1]]) { const x = x0 + lt * 50 + jolt * 14; ctx.fillStyle = lg(ctx, x, 0, x + w0, 0, [[0, 'rgba(255,246,226,0)'], [0.5, `rgba(255,246,226,${a})`], [1, 'rgba(255,246,226,0)']]); ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x + w0, 0); ctx.lineTo(x + w0 - 300, FB); ctx.lineTo(x - 300, FB); ctx.closePath(); ctx.fill(); }
    ctx.restore();
    // the brass mullion between the windows at the left; the sign above
    ctx.fillStyle = lg(ctx, 0, 0, 70, 0, [[0, '#5a3a12'], [0.5, '#f0c878'], [1, '#8a6024']]); ctx.fillRect(0, 0, 70, FB);
    ctx.fillStyle = '#1e140e'; ctx.fillRect(520, 70, 420, 96); ctx.strokeStyle = '#c89a4a'; ctx.lineWidth = 4; ctx.strokeRect(526, 76, 408, 84); ctx.fillStyle = '#f2e6c8'; ctx.font = '800 58px Inter'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('KASSA 2', 730, 120);
    ssLightPass(ctx, '#d8c0a8', [{ x: 300, y: 560, r: 900, c: '#fff4e0', a: 0.4 }]);
    ctx.restore();
}, { post: { grade: 'rgba(160,110,60,0.12)', vig: 0.85 }, name: 'D4 Sven drops below the window; the handset falls' });

// ---------------------------------------------------------------- D5 · the cup (12.7273 – 13.6364)
// A close shot at desk height from beside Karin's desk: the desk's end at the left, her chair side at the right. Her
// forearm lies on the desk, her fingertips on the saucer's rim. She drops (12.733): the desk jolts and her hand yanks
// the saucer to the edge; the cup skids, tips over the edge (12.778) and leaves it (12.808), turning, the coffee pouring
// out in a ribbon that breaks into glossy drops; her forearm slides off the edge. The camera cranes down after the cup
// to the floor, where her shoes and burgundy skirt are, and the cup SHATTERS on the clap (13.1818): big shards bounce
// and skate away, the handle spins off, a crown of coffee, the puddle spreads; the saucer teeters, drops and clatters
// down after it (13.262); two banknotes see-saw down to the puddle (13.47, 13.58).
// a falling body's bounces on the floor (Y up from 0): initial height y0, vertical speed vy, gravity g, restitution e;
// returns [Y, bounces so far, time since the last contact]
function sDBounce(d, y0, vy, g, e) {
    let tt = d, y = y0, v = vy, n = 0;
    for (let i = 0; i < 4; i++) { const tc = (v + Math.sqrt(v * v + 2 * g * y)) / g; if (tt < tc) return [y + v * tt - 0.5 * g * tt * tt, n, tt]; tt -= tc; v = (g * tc - v) * e; y = 0; n++; if (v < 0.05) return [0, n, tt]; }
    return [0, n, tt];
}
// V3 (K): an arm whose long sleeve always meets the hand. cvArm2 ends a long sleeve one centreline step short of the
// wrist (a twelfth of the forearm) and draws the hand 6 units past it, so a forearm stretched by a forced elbow opens
// a gap between the cuff and the hand (the 12.8 s complaint). Here the hand is drawn at its true root H, and the arm is
// given a wrist pushed past H along the forearm so that the cuff's rounded end covers the hand's root by o.cover units.
//   o.elbow (screen) or the IK elbow; o.hand: cvHand2 options; o.handRot: absolute; o.wrist: extra bend (rad, x side)
function sDArmC(ctx, sx, sy, hx, hy, s, side, P, Lt, o = {}) {
    const A = CV2_ARM[o.kind || (P.child ? 'child' : (P.female ? 'adult' : 'man'))];
    const el = o.elbow || cv2Ik(sx, sy, hx, hy, A.L1 * s, A.L2 * s, o.bend ?? 1);
    const l1 = Math.hypot(el[0] - sx, el[1] - sy), l2 = Math.hypot(hx - el[0], hy - el[1]) || 1, ux = (hx - el[0]) / l2, uy = (hy - el[1]) / l2;
    let d = 0; for (let i = 0; i < 4; i++) { const L = l2 + d, step = (L - Math.min(l1, L) * 0.22) / 12; d = Math.max(0, step - 16 * s + (o.cover ?? 12) * s); }
    const rot = o.handRot ?? (Math.atan2(uy, ux) + Math.PI / 2 + (o.wrist || 0) * side), ho = Object.assign({ pose: 'relaxed', size: P.female ? 1 : 1.08 }, o.hand || {});
    let hand = null;
    cvArm2(ctx, sx, sy, hx + ux * d, hy + uy * d, s, side, P, Lt, Object.assign({}, o, { elbow: el, handFn: c => (hand = cvHand2(c, hx, hy, s, rot, side, P.skin, Lt, ho)) }));
    return { hand, el, rot, fwd: [ux, uy] };
}
const SD5 = { jolt: 12.733, slide: 12.736, tip: 12.778, off: 12.808, hit: SS_CUP_HIT, top: 0.75, Zc: 0.8, X0: -0.06, g: 9.81,
    v0: 1.6, mu: 8, vx: 0.7, vy: -0.12, w: 7.2, sTip: 12.8, sOff: 12.87, sLand: 13.262 };
// the cup's centre (m), its tilt (rad, + tips it to the right, over the edge) and velocity; cup half-height 0.0425
function sD5Cup(t) {
    const P = SD5, yR = P.top + 0.012 + 0.043;
    if (t < P.slide) return { X: P.X0, Y: yR, tilt: 0, vx: 0, vy: 0, w: 0, on: true };
    if (t < P.tip) { const d = t - P.slide; return { X: P.X0 + P.v0 * d - 0.5 * P.mu * d * d, Y: yR, tilt: 0.04 * Math.sin(d * 90) * Math.exp(-d / 0.02), vx: P.v0 - P.mu * d, vy: 0, w: 0, on: true }; }
    if (t < P.off) { const k = (t - P.tip) / (P.off - P.tip), d0 = P.tip - P.slide, x0 = P.X0 + P.v0 * d0 - 0.5 * P.mu * d0 * d0;   // pivoting on the edge
        return { X: lerp(x0, x0 + P.vx * (P.off - P.tip), k), Y: yR - 0.02 * k * k, tilt: 0.6 * k * k, vx: P.vx, vy: -0.04 / (P.off - P.tip) * k, w: 1.2 * k / (P.off - P.tip), on: true }; }
    const s0 = sD5Cup(P.off - 1e-4), d = Math.min(t, P.hit) - P.off;
    return { X: s0.X + P.vx * d, Y: s0.Y + P.vy * d - 0.5 * P.g * d * d, tilt: 0.6 + P.w * d, vx: P.vx, vy: P.vy - P.g * d, w: P.w, on: false };
}
// the cup drawn about its centre: k px per metre, rot (rad); light from the upper left; o.coffee 0..1 (the level)
function sD5DrawCup(ctx, x, y, k, rot, o = {}) {
    const u = k / 1000;   // millimetres
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(u, u);
    // the handle (behind the right side)
    ctx.lineCap = 'round'; ctx.strokeStyle = '#d8cfbe'; ctx.lineWidth = 9; ctx.beginPath(); ctx.ellipse(44, -6, 17, 19, 0, -1.75, 1.75); ctx.stroke();
    ctx.strokeStyle = '#fbf8f0'; ctx.lineWidth = 4; ctx.beginPath(); ctx.ellipse(44, -7, 16, 18, 0, -1.5, 0.6); ctx.stroke();
    // the body: a tapered bowl with a rounded foot
    const body = () => { ctx.beginPath(); ctx.moveTo(-42, -42); ctx.lineTo(42, -42); ctx.bezierCurveTo(42, 2, 34, 34, 22, 40); ctx.lineTo(-22, 40); ctx.bezierCurveTo(-34, 34, -42, 2, -42, -42); ctx.closePath(); };
    body(); ctx.fillStyle = lg(ctx, -42, 0, 42, 0, [[0, '#ffffff'], [0.3, '#f7f3ea'], [0.75, '#d9d0bf'], [1, '#b9ae9a']]); ctx.fill();
    ctx.save(); body(); ctx.clip();
    ctx.fillStyle = 'rgba(255,255,255,0.95)'; ctx.fillRect(-30, -40, 7, 72);   // the specular stripe
    ctx.fillStyle = 'rgba(255,255,255,0.5)'; ctx.fillRect(-20, -40, 3, 64);
    ctx.fillStyle = 'rgba(150,110,60,0.18)'; ctx.fillRect(-42, 26, 84, 16);      // the foot's shade
    ctx.restore();
    ctx.strokeStyle = '#a8742e'; ctx.lineWidth = 2.6; ctx.beginPath(); ctx.moveTo(-41.5, -33); ctx.lineTo(41.5, -33); ctx.stroke();   // a gold line under the rim
    ctx.strokeStyle = 'rgba(90,70,50,0.55)'; ctx.lineWidth = 2; body(); ctx.stroke();
    // the rim: an ellipse, the coffee inside while it still holds some
    ctx.fillStyle = '#efe9dc'; ctx.beginPath(); ctx.ellipse(0, -42, 42, 9, 0, 0, TAU); ctx.fill();
    if ((o.coffee ?? 1) > 0.05) { ctx.fillStyle = lg(ctx, -36, 0, 36, 0, [[0, '#4a2610'], [1, '#2a1406']]); ctx.beginPath(); ctx.ellipse(0, -41, 37 * o.coffee, 7 * o.coffee, 0, 0, TAU); ctx.fill(); ctx.fillStyle = 'rgba(255,226,180,0.5)'; ctx.beginPath(); ctx.ellipse(-12, -42.5, 10 * o.coffee, 1.6, 0, 0, TAU); ctx.fill(); }
    ctx.strokeStyle = 'rgba(120,96,70,0.6)'; ctx.lineWidth = 1.8; ctx.beginPath(); ctx.ellipse(0, -42, 42, 9, 0, 0, TAU); ctx.stroke();
    ctx.restore();
}
// the saucer about its centre (k px/m), rot (screen), squash (0 edge-on .. 1 seen from above)
function sD5Saucer(ctx, x, y, k, rot, squash) {
    const u = k / 1000; ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(u, u);
    const ry = 4 + 70 * Math.abs(squash);
    ctx.fillStyle = lg(ctx, -76, 0, 76, 0, [[0, '#ffffff'], [0.4, '#f2ede2'], [1, '#bfb4a0']]); ctx.beginPath(); ctx.ellipse(0, 0, 76, ry, 0, 0, TAU); ctx.fill();
    ctx.fillStyle = '#d6cdbb'; ctx.beginPath(); ctx.ellipse(0, ry * 0.25 + 3, 74, Math.max(2, ry * 0.85), 0, 0, Math.PI); ctx.fill();   // the edge
    ctx.strokeStyle = '#a8742e'; ctx.lineWidth = 2.2; ctx.beginPath(); ctx.ellipse(0, -1, 64, ry * 0.84, 0, 0, TAU); ctx.stroke();
    ctx.strokeStyle = 'rgba(90,70,50,0.5)'; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.ellipse(0, 0, 76, ry, 0, 0, TAU); ctx.stroke();
    ctx.restore();
}
// a glossy drop: a teardrop stretched along its screen velocity (vx, vy px/s), radius r px
function sD5Drop(ctx, x, y, r, vx, vy) {
    const sp = Math.hypot(vx, vy), a = Math.atan2(vy, vx), L = r * (1 + Math.min(2.6, sp / 900));
    ctx.save(); ctx.translate(x, y); ctx.rotate(a);
    ctx.fillStyle = lg(ctx, 0, -r, 0, r, [[0, '#7a3e16'], [0.45, '#3c1c08'], [1, '#22100a']]);
    ctx.beginPath(); ctx.moveTo(L, 0); ctx.bezierCurveTo(L * 0.4, -r, -r * 1.0, -r, -r, 0); ctx.bezierCurveTo(-r, r, L * 0.4, r, L, 0); ctx.closePath(); ctx.fill();
    ctx.fillStyle = 'rgba(255,240,215,0.85)'; ctx.beginPath(); ctx.ellipse(-r * 0.15, -r * 0.42, Math.max(1, r * 0.42), Math.max(0.8, r * 0.18), 0, 0, TAU); ctx.fill();
    ctx.restore();
}
// a low-heeled oxblood pump, seen low from the front and turned out three-quarter (dir +1: the toe to screen right);
// x, y: the floor under the heel; kf: px per metre at the foot
function sD5Shoe(c, x, y, kf, dir) {
    const L = kf * 0.2, h = kf * 0.075;
    c.save(); c.translate(x, y); c.scale(dir, 1);
    c.fillStyle = 'rgba(20,10,6,0.45)'; c.beginPath(); c.ellipse(L * 0.45, h * 0.02, L * 0.62, L * 0.06, 0, 0, TAU); c.fill();
    // the heel block: low, a little tapered
    c.fillStyle = lg(c, 0, 0, L * 0.2, 0, [[0, '#1e0808'], [0.5, '#4a1418'], [1, '#2a0c0e']]); c.beginPath(); c.moveTo(-L * 0.02, -h * 0.4); c.lineTo(L * 0.2, -h * 0.4); c.lineTo(L * 0.17, 0); c.lineTo(L * 0.03, 0); c.closePath(); c.fill();
    // the upper: the heel counter, the top line dipping along the side, the vamp over the rounded toe box; the sole under the arch
    c.fillStyle = lg(c, 0, -h * 1.05, 0, 0, [[0, '#a2424a'], [0.55, '#6e2026'], [1, '#3a0e10']]);
    c.beginPath(); c.moveTo(-L * 0.03, -h * 0.42); c.quadraticCurveTo(-L * 0.07, -h * 1.0, L * 0.05, -h * 1.05); c.quadraticCurveTo(L * 0.3, -h * 0.74, L * 0.5, -h * 0.8);
    c.quadraticCurveTo(L * 0.8, -h * 0.74, L * 0.98, -h * 0.3); c.quadraticCurveTo(L * 1.05, -h * 0.04, L * 0.9, -h * 0.02); c.lineTo(L * 0.55, -h * 0.01); c.quadraticCurveTo(L * 0.36, -h * 0.24, L * 0.2, -h * 0.42); c.closePath(); c.fill();
    // the sole's edge
    c.strokeStyle = '#1a0606'; c.lineWidth = Math.max(1.5, h * 0.07); c.lineJoin = 'round'; c.beginPath(); c.moveTo(L * 0.2, -h * 0.42); c.quadraticCurveTo(L * 0.36, -h * 0.24, L * 0.55, -h * 0.02); c.lineTo(L * 0.92, -h * 0.02); c.stroke();
    // the instep in the throat (tights)
    c.fillStyle = '#4e3c40'; c.beginPath(); c.moveTo(L * 0.05, -h * 1.05); c.quadraticCurveTo(L * 0.3, -h * 0.74, L * 0.5, -h * 0.8); c.quadraticCurveTo(L * 0.32, -h * 1.12, L * 0.08, -h * 1.3); c.closePath(); c.fill();
    // a highlight along the toe box and one on the counter
    c.strokeStyle = 'rgba(255,222,208,0.7)'; c.lineWidth = Math.max(1.5, h * 0.08); c.lineCap = 'round'; c.beginPath(); c.moveTo(L * 0.6, -h * 0.68); c.quadraticCurveTo(L * 0.84, -h * 0.62, L * 0.95, -h * 0.32); c.stroke();
    c.strokeStyle = 'rgba(255,222,208,0.35)'; c.beginPath(); c.moveTo(-L * 0.02, -h * 0.5); c.quadraticCurveTo(-L * 0.04, -h * 0.85, L * 0.03, -h * 0.98); c.stroke();
    c.restore();
}
// one porcelain shard: a convex-ish polygon (pts in mm), glaze with a highlight, the broken edge showing the clay
// V3 (K): a porcelain shard: an irregular piece of a curved wall (pts in mm, the edges bowed a little, as the wall is
// curved), the glaze with a highlight that turns as the shard spins, a bright clean break along one edge; rim pieces carry
// the gold line, pieces from inside the cup a coffee wash (not a spot)
function sD5Shard(ctx, x, y, k, rot, pts, flat, inner, seed) {
    const u = k / 1000; ctx.save(); ctx.translate(x, y); ctx.scale(1, flat); ctx.rotate(rot); ctx.scale(u, u);   // squashed in SCREEN y (lying on the floor), not along its own axis
    const path = () => { ctx.beginPath(); pts.forEach(([a, b], i) => { if (!i) { ctx.moveTo(a, b); return; } const [pa, pb] = pts[i - 1], mx = (a + pa) / 2, my = (b + pb) / 2; ctx.quadraticCurveTo(mx + (my) * 0.08, my - (mx) * 0.08, a, b); });
        const [a, b] = pts[0], [pa, pb] = pts[pts.length - 1], mx = (a + pa) / 2, my = (b + pb) / 2; ctx.quadraticCurveTo(mx + my * 0.08, my - mx * 0.08, a, b); ctx.closePath(); };
    const g = Math.sin(rot * 2 + seed), gx = Math.cos(rot) * 14, gy = -Math.sin(rot) * 14;
    path(); ctx.fillStyle = lg(ctx, -gx, -gy, gx, gy, inner ? [[0, '#f2ebde'], [1, '#c2b49a']] : [[0, '#ffffff'], [0.5, '#f1ebdf'], [1, '#b8ab94']]); ctx.fill();
    ctx.save(); path(); ctx.clip();
    if (inner) { ctx.fillStyle = lg(ctx, -20, 0, 20, 0, [[0, 'rgba(90,44,14,0.0)'], [0.5, 'rgba(90,44,14,0.38)'], [1, 'rgba(60,28,8,0.55)']]); ctx.fillRect(-40, -40, 80, 80); }
    if (seed % 3 === 0) { const [a0, b0] = pts[0], [a1, b1] = pts[1]; ctx.strokeStyle = '#b07a2a'; ctx.lineWidth = 2.4; ctx.beginPath(); ctx.moveTo(a0, b0 + 4); ctx.lineTo(a1, b1 + 4); ctx.stroke(); }
    ctx.fillStyle = `rgba(255,255,255,${0.45 + 0.5 * Math.max(0, g)})`; ctx.beginPath(); ctx.ellipse(-3 + (seed % 3) * 2, -4, 7, 1.8, -0.5, 0, TAU); ctx.fill();
    ctx.restore();
    ctx.lineJoin = 'round'; path(); ctx.strokeStyle = 'rgba(110,90,64,0.7)'; ctx.lineWidth = 1.6; ctx.stroke();
    // the clean break: the unglazed edge, bright and chalky, along two sides
    ctx.strokeStyle = '#fffdf6'; ctx.lineWidth = 2.4; ctx.beginPath(); ctx.moveTo(pts[1][0] * 0.9, pts[1][1] * 0.9); ctx.lineTo(pts[2][0] * 0.9, pts[2][1] * 0.9); ctx.lineTo(pts[3 % pts.length][0] * 0.9, pts[3 % pts.length][1] * 0.9); ctx.stroke();
    ctx.restore();
}
// irregular shard outlines (mm): 4-6 corners, elongated, seeded
const SD5_SH = Array.from({ length: 9 }, (_, k) => { const r = rngFrom(310 + k), nv = 4 + Math.floor(r() * 3), el = 1.15 + r() * 1.1, sk = (r() - 0.5) * 0.6, out = [];
    for (let i = 0; i < nv; i++) { const a = i / nv * TAU + (r() - 0.5) * 0.8, rad = 13 * (0.55 + 0.45 * r()); out.push([Math.cos(a) * rad * el + Math.sin(a) * rad * sk, Math.sin(a) * rad]); } return out; });
shot2(12.7273, 13.6364, (ctx, lt, t) => {
    const P = SD5, g = P.g, hh = ssHand(t, 3, 81), cp = sD5Cup(t);
    const jolt = t >= P.jolt ? Math.exp(-(t - P.jolt) / 0.07) : 0, hit = t >= P.hit ? Math.exp(-(t - P.hit) / 0.08) : 0;
    const dj = jolt * 9 * Math.sin((t - P.jolt) * 80);   // the desk's jolt (px)
    // the camera: the cup's screen height is eased from 830 to 1082 over the fall; the camera height is solved from it,
    // so the crane accelerates down with the cup and lands with it at floor level (0.15 m) on the clap
    const hy = 820, cyS = lerp(830, 1082, smooth(span(t, 12.81, P.hit))), Yc = clamp(cp.Y + (cyS - hy) * P.Zc / 2000, 0.15, 0.8);
    const C = { f: 2000, cx: 540 + hh.x + Math.sin(t * 77) * (hit * 14 + jolt * 6), hy: hy + hh.y + Math.cos(t * 69) * (hit * 12 + jolt * 5), X: lerp(0.0, 0.25, smooth(span(t, 12.8, 13.15))), Y: Yc, Z0: 0 };
    const PP = (X, Y, Z) => cvP(C, X, Y, Z), K = Z => C.f / Z, Q = pts => cvQuad(ctx, C, pts);
    // ---- the booth behind: wood panelling, the counter window above it (bright, soft), the floor
    cvBlurLayer(ctx, 'sD5bg', 7, c => { const q = pts => cvQuad(c, C, pts);
        q([[-3, 0, 2.4], [3, 0, 2.4], [3, 3, 2.4], [-3, 3, 2.4]]); c.fillStyle = '#6e4424'; c.fill();
        const a = PP(-3, 1.05, 2.4), b = PP(3, 2.6, 2.4); c.fillStyle = lg(c, 0, b[1], 0, a[1], [[0, '#fff6e4'], [0.7, '#f3e2c2'], [1, '#e2c89c']]); c.fillRect(a[0], b[1], b[0] - a[0], a[1] - b[1]);
        for (let X = -1.6; X < 2; X += 0.55) { const m = PP(X, 1.05, 2.4), n = PP(X, 2.6, 2.4); c.fillStyle = '#c89a52'; c.fillRect(m[0] - 6, n[1], 12, m[1] - n[1]); }
        for (let X = -2; X < 2; X += 0.42) { const m = PP(X, 0.08, 2.4), n = PP(X, 0.98, 2.4); c.strokeStyle = 'rgba(40,20,8,0.5)'; c.lineWidth = 4; c.strokeRect(m[0] + 8, n[1], K(2.4) * 0.36, m[1] - n[1]); }
        const r1 = PP(-3, 1.0, 2.4), r2 = PP(3, 1.07, 2.4); c.fillStyle = '#c89a4a'; c.fillRect(r1[0], r2[1], r2[0] - r1[0], r1[1] - r2[1]);
        // the drawer cabinet at the right
        q([[0.5, 0, 1.9], [1.4, 0, 1.9], [1.4, 0.72, 1.9], [0.5, 0.72, 1.9]]); c.fillStyle = '#8a5a2e'; c.fill();
        for (let j = 0; j < 3; j++) { const m = PP(0.56, 0.06 + j * 0.22, 1.9), n = PP(1.34, 0.24 + j * 0.22, 1.9); c.strokeStyle = 'rgba(40,20,8,0.6)'; c.lineWidth = 3; c.strokeRect(m[0], n[1], n[0] - m[0], m[1] - n[1]); const hd = PP(0.95, 0.17 + j * 0.22, 1.9); c.fillStyle = '#e8c070'; c.fillRect(hd[0] - 22, hd[1] - 4, 44, 8); } });
    Q([[-3, 0, 0.25], [3, 0, 0.25], [3, 0, 2.4], [-3, 0, 2.4]]); ctx.fillStyle = '#9c8c76'; ctx.fill();
    ssTexY(ctx, C, 0, -3, 3, 0.25, 2.4, 'terrazzo', 0.6, 'overlay', 0.75);
    { const a = PP(-0.4, 0, 2.3), b = PP(1.6, 0, 1.0); ctx.save(); ctx.globalCompositeOperation = 'screen'; ctx.filter = 'blur(14px)'; ctx.fillStyle = 'rgba(255,240,214,0.28)'; ctx.fillRect(a[0], a[1], b[0] - a[0], Math.max(10, b[1] - a[1])); ctx.restore(); }   // the window's sheen on the floor
    // ---- her: crouched beside the desk (soft, behind the focus): burgundy skirt over her knees, dark tights, shoes;
    // the feet shuffle as she drops and jerk back on the crash
    const sink = smooth(span(t, P.jolt, P.jolt + 0.16)), back = smooth(span(t, P.hit + 0.01, P.hit + 0.11)), heel = 0.045 * smooth(span(t, P.hit, P.hit + 0.08)) * (1 - 0.6 * smooth(span(t, 13.35, 13.6)));
    cvBlurLayer(ctx, 'sD5her', 2.5, c => {
        const kneeY = lerp(0.56, 0.47, sink), Zf = 1.5 + 0.06 * back, XC = lerp(0.78, 0.56, sink), kz = K(Zf - 0.1), sw = 9 * Math.sin((t - P.jolt) * 22) * Math.exp(-Math.max(0, t - P.jolt) / 0.2) * (t > P.jolt ? 1 : 0);
        // (only her lap and legs are in the shot: the skirt runs up out of the frame)
        // the shins in dark tights and the shoes (low-heeled oxblood pumps, toes to the lens; the heels lift on the crash)
        for (const [fx, sd] of [[XC - 0.09, -1], [XC + 0.09, 1]]) { const foot = PP(fx, 0, Zf), knee = PP(fx + 0.01 * sd, kneeY, Zf - 0.16), kf = K(Zf), lift = heel * (sd > 0 ? 1 : 0.7);
            c.fillStyle = lg(c, foot[0] - kf * 0.05, 0, foot[0] + kf * 0.05, 0, [[0, '#2e2226'], [0.45, '#6a5254'], [1, '#2a1e20']]);
            c.beginPath(); c.moveTo(knee[0] - kf * 0.055, knee[1]); c.quadraticCurveTo(knee[0] - kf * 0.068, lerp(knee[1], foot[1], 0.4), foot[0] - kf * 0.03, foot[1] - kf * 0.06 - lift * kf); c.lineTo(foot[0] + kf * 0.03, foot[1] - kf * 0.06 - lift * kf); c.quadraticCurveTo(knee[0] + kf * 0.06, lerp(knee[1], foot[1], 0.45), knee[0] + kf * 0.055, knee[1]); c.closePath(); c.fill();
            sD5Shoe(c, foot[0] - sd * kf * 0.035, foot[1] - lift * kf * 0.5, kf, sd); }
        // the skirt over her knees, the hem swinging as she drops
        const kL = PP(XC - 0.11, kneeY, Zf - 0.2), kR = PP(XC + 0.11, kneeY, Zf - 0.2), top = PP(XC + 0.02, kneeY + 0.95, Zf + 0.05), kk = K(Zf - 0.2);
        c.fillStyle = lg(c, kL[0] - kk * 0.06, 0, kR[0] + kk * 0.06, 0, [[0, '#4a1018'], [0.35, '#8a2a38'], [0.6, '#6e1f2c'], [1, '#3e0c14']]);
        c.beginPath(); c.moveTo(top[0] - kk * 0.19, top[1]); c.quadraticCurveTo(kL[0] - kk * 0.1, kL[1] - kk * 0.05, kL[0] - kk * 0.07 + sw, kL[1] + kk * 0.05); c.quadraticCurveTo(lerp(kL[0], kR[0], 0.5), kL[1] + kk * 0.025 + sw * 0.4, kR[0] + kk * 0.07 + sw, kR[1] + kk * 0.05); c.quadraticCurveTo(kR[0] + kk * 0.1, kR[1] - kk * 0.05, top[0] + kk * 0.19, top[1]); c.closePath(); c.fill();
        c.strokeStyle = 'rgba(30,6,10,0.5)'; c.lineWidth = 3; c.beginPath(); c.moveTo(lerp(kL[0], kR[0], 0.5), top[1] + kk * 0.04); c.quadraticCurveTo(lerp(kL[0], kR[0], 0.5) + 6, kL[1] - kk * 0.03, lerp(kL[0], kR[0], 0.5) + sw * 0.5, kL[1] + kk * 0.04); c.stroke();
        // once down, her left forearm across her knees (the sleeve and a hand gripping the far knee)
        { const arm = smooth(span(t, P.jolt + 0.04, P.jolt + 0.26)); if (arm > 0) { const kk2 = K(Zf - 0.25), sA2 = kk2 / 1760, tr = (Math.sin(t * 41) * 0.0035 + Math.sin(t * 67 + 1) * 0.002) * arm;
            const sh = PP(XC - 0.12, kneeY + 0.62, Zf - 0.12), el = PP(XC - 0.17, lerp(kneeY + 0.5, kneeY + 0.1, arm), Zf - 0.28), wr = PP(XC + 0.06, lerp(kneeY + 0.42, kneeY + 0.035, arm) + tr, Zf - 0.27);
            cvArm2(c, sh[0], sh[1], wr[0], wr[1], sA2, 1, SS.karin, SS_DESK_LT, { sleeve: 'shirt', col: SS.karin.blouse, elbow: el, topLit: true, hand: { pose: 'relaxed', roll: 0.35, size: 1 } }); } } });
    // ---- the desk: its top, the edge lip, the end face; the cup's world sits on it; the front panel is drawn last
    ctx.save(); ctx.translate(0, dj);
    Q([[-1.6, P.top, 0.62], [0, P.top, 0.62], [0, P.top, 1.6], [-1.6, P.top, 1.6]]); ctx.fillStyle = lg(ctx, 0, PP(0, P.top, 1.6)[1], 0, PP(0, P.top, 0.62)[1], [[0, '#7a4a22'], [1, '#b07a40']]); ctx.fill();
    ssTexY(ctx, C, P.top, -1.6, 0, 0.62, 1.6, 'wood', 0.9, 'overlay', 0.45);
    Q([[0, P.top, 0.62], [0, P.top, 1.6], [0, 0, 1.6], [0, 0, 0.62]]); ctx.fillStyle = '#4e2e16'; ctx.fill();
    // the ledger and a rubber stamp further back on the desk; the green banknotes by her hand (two get knocked off)
    { const a = PP(-0.42, P.top, 1.25), b = PP(-0.1, P.top, 1.0); ctx.fillStyle = '#efe6d0'; ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], a[1]); ctx.lineTo(b[0] + 30, b[1]); ctx.lineTo(a[0] - 20, b[1]); ctx.closePath(); ctx.fill(); ctx.strokeStyle = 'rgba(80,60,40,0.4)'; ctx.lineWidth = 2; ctx.stroke(); ctx.strokeStyle = 'rgba(60,40,30,0.5)'; ctx.beginPath(); ctx.moveTo((a[0] + b[0]) / 2, a[1]); ctx.lineTo((a[0] + b[0]) / 2 + 5, b[1]); ctx.stroke(); }
    { const s0 = PP(-0.55, P.top, 0.9), kz = K(0.9); ctx.fillStyle = '#2a1a12'; ctx.fillRect(s0[0] - kz * 0.03, s0[1] - kz * 0.05, kz * 0.06, kz * 0.04); ctx.fillStyle = '#c89a50'; ctx.beginPath(); ctx.ellipse(s0[0], s0[1] - kz * 0.065, kz * 0.022, kz * 0.022, 0, 0, TAU); ctx.fill(); ctx.fillStyle = '#3a2418'; ctx.fillRect(s0[0] - kz * 0.008, s0[1] - kz * 0.065, kz * 0.016, kz * 0.02); }
    for (let j = 0; j < 3; j++) { if (j < 2 && t > 12.8 + 0.13 * j) continue; const a = PP(-0.3 + j * 0.03, P.top + 0.002 * j, 1.05 - j * 0.02), kz = K(1.05); ctx.fillStyle = j === 2 ? '#93a67e' : '#a9bb8e'; ctx.beginPath(); ctx.ellipse(a[0], a[1], kz * 0.075, kz * 0.012, -0.02, 0, TAU); ctx.fill(); }
    // the saucer: dragged with the cup, it catches on the edge and teeters (12.80–12.87), then drops, turning over once,
    // and clatters onto the floor (13.262): a bounce, then it rocks flat like a dropped coin
    { let sx, sy, rot, sq, kz; const sz = 0.92;
      if (t < P.sTip) { const c0 = sD5Cup(Math.min(t, P.tip)); sx = c0.X; sy = P.top + 0.006; rot = 0; sq = 0.14; }
      else if (t < P.sOff) { const k = (t - P.sTip) / (P.sOff - P.sTip); sx = 0.005; sy = P.top + 0.004 - 0.01 * k; rot = 0.35 * k + 0.05 * Math.sin(k * 14); sq = 0.14; }
      else if (t < P.sLand) { const d = t - P.sOff, T = P.sLand - P.sOff; sx = 0.005 + 0.22 * d; sy = Math.max(0.006, P.top - 0.006 - 0.5 * (2 * (P.top - 0.012) / (T * T)) * d * d); rot = 0.35 + 5.6 * d; sq = 0.14 + 0.5 * Math.abs(Math.sin(d * 9)); }
      else { const d = t - P.sLand, [Yb] = sDBounce(d, 0, 0.35, g, 0.25); sx = 0.005 + 0.22 * (P.sLand - P.sOff) + 0.06 * (1 - Math.exp(-d / 0.1)); sy = 0.006 + Yb; const wob = Math.exp(-d / 0.12); rot = 0.08 * Math.sin(d * 55) * wob; sq = 0.18 + 0.08 * Math.sin(d * 55) * wob; }
      const zS = t < P.sLand ? sz : sz + 0.12 * clamp((t - P.sLand) / 0.1), p = PP(sx, sy, zS); kz = K(zS);
      if (t >= P.sLand) { ctx.fillStyle = 'rgba(30,16,8,0.35)'; ctx.beginPath(); ctx.ellipse(p[0], PP(sx, 0, zS)[1] + 3, kz * 0.08, kz * 0.012, 0, 0, TAU); ctx.fill(); }
      sD5Saucer(ctx, p[0], p[1] - (t < P.sOff ? dj * 0 : 0), kz, rot, sq); }
    ctx.restore();
    // ---- the coffee: drops leave the low lip once the cup leans past 0.45 rad, with the cup's velocity plus the lip's
    // swing and an outflow; they fly free (the same gravity as the cup, so the ribbon trails the turning cup)
    const lip = s_ => { const r = [0.036, -0.042], c = Math.cos(s_.tilt), s = Math.sin(s_.tilt); return [s_.X + r[0] * c - r[1] * s, s_.Y - (r[0] * s + r[1] * c)]; };
    const drops = []; { const r = rngFrom(77); for (let k = 0; k < 90; k++) { const te = P.tip + 0.012 + k * 0.0042; if (te > Math.min(t, P.hit - 0.01)) break; const s_ = sD5Cup(te); if (s_.tilt < 0.45 || s_.tilt > 2.9) continue;
        const L = lip(s_), d = t - te, out = 0.45 + 0.4 * r(), rx = L[0] - s_.X, ry = L[1] - s_.Y, vx = s_.vx + Math.sin(s_.tilt) * out + s_.w * ry + (r() - 0.5) * 0.08, vy = s_.vy + Math.cos(s_.tilt) * out - s_.w * rx, Y = L[1] + vy * d - 0.5 * g * d * d;
        const size = (1 - clamp((s_.tilt - 0.45) / 2.6)) * (0.55 + 0.45 * r());
        if (Y > 0.003) drops.push({ X: L[0] + vx * d, Y, vx, vy: vy - g * d, te, size });
        else { const tl = (vy + Math.sqrt(vy * vy + 2 * g * L[1])) / g; drops.push({ X: L[0] + vx * tl, Y: 0, landed: true, size, tl: te + tl }); } } }
    const Zd = P.Zc, kd = K(Zd);
    // the ribbon: the drops still near the lip, joined by a thick glossy line
    if (t > P.tip + 0.02 && t < P.hit) { const near = drops.filter(d => !d.landed && t - d.te < 0.07).sort((a, b) => b.te - a.te), L = lip(cp), p0 = PP(L[0], L[1], Zd);
        if (near.length > 1) { ctx.lineCap = 'round'; ctx.lineJoin = 'round'; const path = () => { ctx.beginPath(); ctx.moveTo(p0[0], p0[1]); for (const d of near) { const p = PP(d.X, d.Y, Zd); ctx.lineTo(p[0], p[1]); } };
            path(); ctx.strokeStyle = '#2e1608'; ctx.lineWidth = kd * 0.011; ctx.stroke(); path(); ctx.strokeStyle = 'rgba(160,90,40,0.7)'; ctx.lineWidth = kd * 0.004; ctx.stroke(); ctx.save(); ctx.translate(-kd * 0.002, -kd * 0.002); path(); ctx.strokeStyle = 'rgba(255,236,206,0.55)'; ctx.lineWidth = kd * 0.0015; ctx.stroke(); ctx.restore(); } }
    for (const d of drops) { const p = PP(d.X, d.Y, Zd);
        if (d.landed) { if (t < d.tl) continue; ctx.fillStyle = 'rgba(46,22,8,0.9)'; ctx.beginPath(); ctx.ellipse(p[0], p[1], kd * 0.008 * d.size + 2, kd * 0.0018 * d.size + 1, 0, 0, TAU); ctx.fill(); continue; }
        if (t - d.te < 0.06) continue;   // part of the ribbon
        sD5Drop(ctx, p[0], p[1], Math.max(4, kd * 0.006 * d.size), d.vx * kd, -d.vy * kd); }
    // ---- the cup until the clap
    if (t < P.hit) { const p = PP(cp.X, cp.Y, Zd); sD5DrawCup(ctx, p[0], p[1] + (cp.on ? dj : 0), kd, cp.tilt, { coffee: 1 - clamp((cp.tilt - 0.35) / 1.2) });
        if (!cp.on) { ctx.save(); ctx.globalAlpha = 0.18; sD5DrawCup(ctx, p[0] + 2, p[1] - kd * cp.vy * 0.012, kd, cp.tilt - 0.06, { coffee: 0 }); ctx.restore(); } }
    else {
        const d = t - P.hit, r = rngFrom(41), X0 = cp.X, k0 = kd, base = PP(X0, 0, Zd);
        // the puddle: spreading with a ragged edge, a dark rim and the window's highlight across it
        const pr = 0.13 * (1 - Math.exp(-d / 0.16)), flatK = (C.Y) / Zd;
        // V3 (K): a glossy coffee puddle on terrazzo, not a hole: it spreads fast then creeps (the flow front slows as it
        // thins), dark in the middle, amber where it is thin at the edge, a bright meniscus on the far edge, and the
        // window's soft reflection lying on it (a blurred streak), drawn over a contact darkening of the floor
        if (pr > 0.004) { const ring = (sc, dx = 0) => { ctx.beginPath(); for (let k = 0; k <= 72; k++) { const a = k / 72 * TAU, rr = pr * sc * (1 + 0.16 * Math.sin(a * 5 + 1.3) + 0.07 * Math.sin(a * 13 + 0.4) + 0.05 * Math.sin(a * 3 + d * 2)); const x = base[0] + 0.02 * k0 + dx + Math.cos(a) * rr * k0 * 1.2, y = base[1] + Math.sin(a) * rr * k0 * flatK * 1.3; k ? ctx.lineTo(x, y) : ctx.moveTo(x, y); } ctx.closePath(); };
            const cx = base[0] + 0.02 * k0, ry = pr * k0 * flatK * 1.3;
            ctx.save(); ctx.filter = 'blur(4px)'; ring(1.06); ctx.fillStyle = 'rgba(40,22,10,0.3)'; ctx.fill(); ctx.restore();
            ring(1); ctx.fillStyle = rg(ctx, cx, base[1], pr * k0 * 0.2, pr * k0 * 1.25, [[0, '#1e0c04'], [0.6, '#2c1407'], [0.88, '#4a240c'], [1, '#7a4418']]); ctx.fill();
            ctx.save(); ring(1); ctx.clip();
            ctx.filter = 'blur(6px)'; ctx.fillStyle = 'rgba(255,238,212,0.42)'; ctx.beginPath(); ctx.ellipse(cx - pr * k0 * 0.25, base[1] - ry * 0.25, pr * k0 * 0.55, Math.max(2, ry * 0.22), -0.05, 0, TAU); ctx.fill();
            ctx.filter = 'none'; ctx.fillStyle = 'rgba(255,246,230,0.55)'; ctx.beginPath(); ctx.ellipse(cx - pr * k0 * 0.32, base[1] - ry * 0.3, pr * k0 * 0.2, Math.max(1, ry * 0.07), -0.05, 0, TAU); ctx.fill();
            ctx.restore();
            ctx.save(); ring(1); ctx.clip(); ring(1); ctx.strokeStyle = 'rgba(255,214,160,0.35)'; ctx.lineWidth = 2.5; ctx.translate(0, 2); ctx.stroke(); ctx.restore(); }
        // the crown: a ring of coffee rising and falling back, a bead at each point that flies off
        if (d < 0.24) { const u = clamp(d / 0.17), h = 0.027 * Math.sin(Math.PI * Math.pow(u, 0.7)), rr = 0.014 + 0.032 * (1 - Math.exp(-d / 0.04)), fade = 1 - smooth(clamp((d - 0.07) / 0.09)), n = 9;
            // a thin, translucent amber sheet with a scalloped lip; a jet at each lobe ends in a round glossy bead
            const E = (a, r, hh) => [base[0] + Math.cos(a) * r * k0, base[1] + Math.sin(a) * r * k0 * flatK - hh * k0], lip = a => h * (0.72 + 0.28 * Math.pow(Math.abs(Math.cos(a * n / 2 + 0.3)), 3));
            const sheet = (a0, a1, f) => { ctx.fillStyle = f; ctx.beginPath(); for (let k = 0; k <= 36; k++) { const a = lerp(a0, a1, k / 36), p = E(a, rr, 0); k ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1]); }
                for (let k = 36; k >= 0; k--) { const a = lerp(a0, a1, k / 36), p = E(a, rr * 1.12, lip(a)); ctx.lineTo(p[0], p[1]); } ctx.closePath(); ctx.fill(); };
            const beads = front => { for (let k = 0; k < n; k++) { const a = (k * 2 * Math.PI - 0.6) / n; if ((Math.sin(a) > 0) !== front) continue; const fly = Math.max(0, d - 0.06), hB = lip(a) + 0.012 + 0.45 * fly - 4.9 * fly * fly; if (hB < 0) continue;
                const p0 = E(a, rr * 1.12, lip(a)), p = E(a, rr * 1.12 + 0.2 * fly, hB), sz = Math.max(2, k0 * 0.0034 * (0.75 + 0.5 * hash(k + 7)));
                if (fly < 0.03 && h > 0.004) { ctx.strokeStyle = `rgba(120,62,22,${0.6 * fade})`; ctx.lineWidth = sz * 0.8; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(p0[0], p0[1]); ctx.lineTo(p[0], p[1]); ctx.stroke(); }
                sD5Drop(ctx, p[0], p[1], sz, 0, 0); } };
            if (h > 0.002) { sheet(Math.PI, TAU, `rgba(64,30,10,${0.3 * fade})`); }
            beads(false);
            if (h > 0.002) { ctx.save(); ctx.fillStyle = 'rgba(0,0,0,0)'; sheet(0, Math.PI, `rgba(92,46,16,${0.36 * fade})`); ctx.restore();
                ctx.strokeStyle = `rgba(255,230,196,${0.32 * fade})`; ctx.lineWidth = Math.max(1, k0 * 0.0012); ctx.beginPath(); for (let k = 0; k <= 36; k++) { const a = lerp(0, Math.PI, k / 36), p = E(a, rr * 1.12, lip(a)); k ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1]); } ctx.stroke(); }
            beads(true); }
        { const r2 = rngFrom(53); for (let k = 0; k < 34; k++) { const a = Math.PI * (0.05 + 0.9 * r2()), v = 0.4 + r2() * 1.2, vy = 0.7 + r2() * 1.3, side = Math.cos(a), dd = d - 0.01 - 0.03 * r2(); if (dd < 0) continue; const tl = 2 * vy / g, s_ = Math.min(dd, tl);
            const X = X0 + side * v * s_ * 0.8, Y = Math.max(0, vy * s_ - 0.5 * g * s_ * s_), p = PP(X, Y, Zd + 0.1 * (r2() - 0.5) * s_), sz = 0.45 + 0.55 * r2();
            if (dd < tl) sD5Drop(ctx, p[0], p[1], Math.max(2.5, k0 * 0.004 * sz), side * v * k0 * 0.8, -(vy - g * s_) * k0);
            else { ctx.fillStyle = 'rgba(42,20,7,0.9)'; ctx.beginPath(); ctx.ellipse(p[0], p[1], k0 * 0.006 * sz + 2, k0 * 0.0016 * sz + 1, 0, 0, TAU); ctx.fill(); } } }
        // the shards: 9 big ones (pieces of the wall, the rim, the foot) and small chips; thrown out and up, bouncing
        // (e 0.3), skating to rest (friction), spinning down; the handle, whole, spins away to the left
        const SH = [[[-16, -12], [14, -16], [18, 6], [-6, 14], [-18, 4]], [[-12, -10], [16, -8], [10, 12], [-14, 8]], [[-20, -6], [8, -14], [20, 2], [2, 12]], [[-10, -14], [12, -12], [14, 10], [-12, 12]],
            [[-18, -4], [10, -12], [16, 8], [-8, 10]], [[-12, -12], [18, -4], [4, 14], [-16, 6]], [[-14, -8], [14, -10], [12, 8], [-10, 10]], [[-22, -4], [6, -10], [20, 4], [0, 10]], [[-10, -10], [12, -6], [8, 10], [-12, 6]]];
        const sc = [1.9, 1.7, 1.55, 1.5, 1.35, 1.3, 1.2, 1.1, 1.0];
        for (let k = 0; k < 9; k++) { const a = Math.PI * (k / 8) + 0.25 * (r() - 0.5), v = 0.55 + 0.75 * r(), vy = 0.6 + 0.9 * r(), mu = 2.0 + 1.2 * r(), dz = (r() - 0.5) * 0.25;
            const [Y, n] = sDBounce(d, 0.03, vy, g, 0.3), tStop = v / mu, dd = Math.min(d, tStop), dist = v * dd - 0.5 * mu * dd * dd, X = X0 - Math.cos(a) * dist * 1.3, Z = Zd + dz * dist / Math.max(0.05, v * tStop * 0.5);
            const p = PP(X, Y + 0.004, Z), spin = (r() - 0.5) * 26, rot = r() * TAU + spin * (1 - Math.exp(-d * 2.5)) / 2.5, flat = Y > 0.006 ? 1 - 0.55 * Math.abs(Math.sin(rot * 1.3 + k)) : 0.3;
            if (Y < 0.01) { ctx.fillStyle = 'rgba(30,16,8,0.3)'; ctx.beginPath(); ctx.ellipse(p[0] + 4, PP(X, 0, Z)[1] + 3, K(Z) * 0.02 * sc[k], K(Z) * 0.004 * sc[k], 0, 0, TAU); ctx.fill(); }
            ctx.save(); ctx.translate(p[0], p[1]); ctx.scale(sc[k], sc[k]); sD5Shard(ctx, 0, 0, K(Z), rot, SD5_SH[k], flat, k % 3 === 1, k); ctx.restore(); }
        for (let k = 0; k < 20; k++) { const a = Math.PI * r(), v = 0.6 + 1.2 * r(), vy = 0.5 + 1.2 * r(), mu = 3 + 2 * r(), [Y] = sDBounce(d, 0.02, vy, g, 0.3), tStop = v / mu, dd = Math.min(d, tStop), dist = v * dd - 0.5 * mu * dd * dd, p = PP(X0 - Math.cos(a) * dist * 1.4, Y, Zd + (r() - 0.5) * 0.2 * dist), sz = K(Zd) * (0.003 + 0.004 * r());
            ctx.save(); ctx.translate(p[0], p[1]); ctx.rotate(r() * TAU + d * 20 * Math.exp(-d * 3)); ctx.fillStyle = r() < 0.6 ? '#fbf8f0' : '#d8cfbe'; ctx.beginPath(); ctx.moveTo(-sz, -sz * 0.3); ctx.lineTo(sz * 0.6, -sz * 0.7); ctx.lineTo(sz, sz * 0.4); ctx.lineTo(-sz * 0.4, sz * 0.6); ctx.closePath(); ctx.fill(); ctx.restore(); }
        { const [Y] = sDBounce(d, 0.035, 1.0, g, 0.3), dd = Math.min(d, 0.55), dist = 0.75 * dd - 0.68 * dd * dd, p = PP(X0 - 0.03 - dist, Y + 0.012, Zd - 0.1 * dist), kz = K(Zd), u = kz / 1000;
          ctx.save(); ctx.translate(p[0], p[1]); ctx.rotate(-d * 16 * Math.exp(-d * 1.8)); ctx.scale(u, u); ctx.lineCap = 'round'; ctx.strokeStyle = '#d8cfbe'; ctx.lineWidth = 9; ctx.beginPath(); ctx.ellipse(0, 0, 17, 19, 0, -1.75, 1.75); ctx.stroke(); ctx.strokeStyle = '#fbf8f0'; ctx.lineWidth = 4; ctx.beginPath(); ctx.ellipse(0, -1, 16, 18, 0, -1.5, 0.6); ctx.stroke();
          ctx.fillStyle = '#e6dccb'; ctx.fillRect(-8, -24, 10, 8); ctx.fillRect(-8, 16, 10, 8); ctx.restore(); }
        // a burst of light off the glaze and a puff of porcelain grit
        if (d < 0.3) { ctx.save(); ctx.filter = 'blur(8px)'; ctx.fillStyle = `rgba(250,244,232,${0.4 * Math.exp(-d / 0.1)})`; ctx.beginPath(); ctx.ellipse(base[0], base[1] - k0 * 0.02, k0 * (0.04 + d * 0.25), k0 * (0.02 + d * 0.08), 0, 0, TAU); ctx.fill(); ctx.restore(); }
    }
    // ---- her hand (V3, K): her left forearm lies across the desk's corner, the hand in front of the saucer, the fingers
    // curled onto its near rim. On the shot she flinches: the hand jerks toward her and drags the saucer and the cup with
    // it (the skid), lets go as the cup tips (12.778), and the whole arm is pulled down and out of the frame as she ducks;
    // the hand trails the forearm (the wrist lags, the fingers loosen); a faint smear when it is fast. The sleeve always
    // covers the wrist (sDArmC).
    if (t < 12.96) { ctx.save(); ctx.translate(0, dj);
        const D5A = (tt) => { const kdrop = smooth(span(tt, P.jolt, P.jolt + 0.14)), fall = Math.max(0, tt - 12.8), sxS = tt < P.sTip ? sD5Cup(Math.min(tt, P.tip)).X : 0.005;
            const rel = Math.max(0, tt - P.tip), dr = Math.max(0, tt - 12.785);
            const HX = (tt < P.tip ? sxS + 0.112 : sD5Cup(P.tip).X + 0.112 + 1.1 * rel - 2.0 * rel * rel) + 0.003 * Math.sin(tt * 9),
                HY = P.top + 0.028 + 0.012 * smooth(span(tt, P.jolt, P.jolt + 0.03)) * (1 - smooth(span(tt, P.jolt + 0.03, P.tip))) - 1.2 * dr - 18 * dr * dr, HZ = 0.735 + 0.25 * dr;
            const sh = [lerp(0.62, 0.5, kdrop) + 3 * fall * fall, lerp(1.06, 0.5, kdrop) - 3 * fall * fall, 1.45];
            const el = [lerp(sh[0], HX, 0.5) + 0.06, Math.min(lerp(sh[1], HY, 0.65), HY + 0.04) - 0.02, lerp(sh[2], HZ, 0.45)];
            return { H: [HX, HY, HZ], sh, el, vy: -1.2 - 36 * dr, rel }; };
        const draw = (tt, alpha) => { const S_ = D5A(tt), a = PP(...S_.sh), h = PP(...S_.H), e = PP(...S_.el), sA = K(S_.H[2]) / 2500;
            if (h[1] > H + 260 * sA) return;
            const grip = clamp(1 - S_.rel / 0.04), lag = clamp(-S_.vy / 6);   // the fingers hook the rim, then loosen; the hand trails a falling arm
            const turn = smooth(clamp(S_.rel / 0.05)), hand = { poseA: { f: [0.72, 0.76, 0.8, 0.84], sp: -0.1, th: { abd: 0.3, opp: 0.32, flex: 0.34 } }, poseB: { f: [0.42, 0.48, 0.54, 0.6], sp: -0.06, th: { abd: 0.35, opp: 0.3, flex: 0.3 } }, k: 1 - grip,
                roll: lerp(0.5, -0.5, turn), pitch: lerp(0.15, -0.15, turn), size: 1, fan: -0.12 };
            if (alpha < 1) { ctx.save(); ctx.globalAlpha = alpha; ctx.filter = 'blur(6px)'; }
            sDArmC(ctx, a[0], a[1], h[0], h[1], sA, -1, SS.karin, SS_DESK_LT, { sleeve: 'shirt', col: SS.karin.blouse, elbow: e, topLit: true, hand, wrist: -0.1 - 0.35 * lag, cover: 14 });
            if (alpha < 1) ctx.restore(); };
        const sp = -D5A(t).vy; if (sp > 2.5) draw(t - 0.009, clamp((sp - 2.5) / 6) * 0.35);
        draw(t, 1); ctx.restore(); }
    // ---- the desk's front panel and drawer (in front of the falling cup), with a brass pull
    ctx.save(); ctx.translate(0, dj);
    Q([[-1.6, P.top, 0.62], [0, P.top, 0.62], [0, P.top - 0.03, 0.62], [-1.6, P.top - 0.03, 0.62]]); ctx.fillStyle = '#d49e5c'; ctx.fill();
    { const a = PP(-1.6, P.top, 0.62), b = PP(0, P.top, 0.62); ctx.strokeStyle = 'rgba(255,236,200,0.8)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.stroke(); }
    Q([[-1.6, P.top - 0.03, 0.62], [0, P.top - 0.03, 0.62], [0, 0, 0.62], [-1.6, 0, 0.62]]); ctx.fillStyle = lg(ctx, PP(-0.6, 0, 0.62)[0], 0, PP(0, 0, 0.62)[0], 0, [[0, '#5a361a'], [1, '#7a4a24']]); ctx.fill();
    ssTexZ(ctx, C, 0.62, -1.6, 0, 0, P.top - 0.03, 'wood', 1.2, 'overlay', 0.4);
    { const m = PP(-0.5, 0.66, 0.62), n = PP(-0.03, 0.46, 0.62); ctx.strokeStyle = 'rgba(30,14,6,0.6)'; ctx.lineWidth = 4; ctx.strokeRect(m[0], m[1], n[0] - m[0], n[1] - m[1]); const hd = PP(-0.26, 0.6, 0.62); ctx.fillStyle = lg(ctx, 0, hd[1] - 8, 0, hd[1] + 8, [[0, '#ffe8a8'], [1, '#9a6a24']]); ctx.fillRect(hd[0] - 60, hd[1] - 9, 120, 18); }
    { const m = PP(-0.5, 0.4, 0.62), n = PP(-0.03, 0.06, 0.62); ctx.strokeStyle = 'rgba(30,14,6,0.6)'; ctx.lineWidth = 4; ctx.strokeRect(m[0], m[1], n[0] - m[0], n[1] - m[1]); }
    ctx.restore();
    // ---- two green banknotes knocked off by her arm, see-sawing down; they land by the puddle (13.47, 13.58)
    [[0, 12.8, 1.25, 0.3, 0.1, 0.86], [1, 12.84, 1.25, 2.1, 0.16, 0.92]].forEach(([k, t0, vt, ph, X, Z]) => { const d = t - t0; if (d < 0) return;
        const S = sDFall(d, { X, Y: P.top + 0.01, Z, vx: 0.2, vz: -0.02, vy: 0.2, vt, tau: 0.12, A: 0.07, w: 7.5, ph, psi: 0.15 + 0.5 * k, spin: 0.5, phi0: Math.PI / 2, flip: 0.1 });
        sDSheet(ctx, C, S, 0.15, 0.072, SS_DESK_LT, { col: k ? '#9fb487' : '#adc092', seed: 5 + k }); });
    // light: a soft key from the window (upper left), the corners falling off; a flash of the glaze on the clap
    ssLightPass(ctx, '#7a5a44', [{ x: 380, y: 300, r: 1300, c: '#fff6e8', a: 0.75, core: 0.35 }, { x: 640, y: 1100, r: 800, c: '#ffeedd', a: 0.4 }]);
    flash(ctx, 0.16 * hit, '255,244,226');
}, { post: { grade: 'rgba(150,100,55,0.1)', vig: 0.85 }, name: 'D5 the cup: the jolt, the skid, the fall, the shatter on the clap' });
