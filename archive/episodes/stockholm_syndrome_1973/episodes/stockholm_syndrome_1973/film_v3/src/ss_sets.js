// ============================================================================
// STOCKHOLM SYNDROME — 1973 · the sets, built in metres with the COVID street camera (cvCam / cvP: a pinhole camera,
// X right, Y up, Z away from the lens), so each set can be shot from any position and figures stand in it at the
// right scale (a person is ~1.72 m: hgt = 1.72 * f / Z px).
//   ssVault       the vault at night: board-formed concrete, walls of safe-deposit boxes, pipes along the ceiling,
//                 a caged emergency lamp, the round vault door ajar (its inner face: bolt bars, a spoked wheel, two
//                 time locks), the blue beacon of the police cars outside pouring in through the gap
//   ssVaultProps  the hostages' belongings on the floor (blankets, a handbag, shoes, a thermos, cups, papers, a radio)
// ============================================================================
'use strict';
const SS_VAULT = { X0: -2.3, X1: 2.3, H: 2.55, ZB: 4.8, ZN: 0.35, door: { x: 0.45, y: 1.08, r: 0.92 }, lamp: [-0.9, 1.85, 3.3] };
const SS_BLUE = '#4a78ff', SS_BLUE2 = '#8ab0ff', SS_LAMP = '#ffb860';
// board-formed concrete: a flat face with horizontal formwork joints and soft stains (world-placed, so they hold
// perspective); pts = the quad's world corners, lines along u
function ssConcrete(ctx, C, quad, base, o = {}) {
    cvQuad(ctx, C, quad); ctx.fillStyle = base; ctx.fill();
}
// the light on a world point in the vault: ambient + the warm lamp (inverse-square-ish) + the blue from the door
function ssVaultLight(X, Y, Z, t, o) {
    const L = SS_VAULT.lamp, dl = Math.hypot(X - L[0], Y - L[1], Z - L[2]), fl = 0.92 + 0.08 * fbm(t * 6, 3);
    const lamp = (o.lamp ?? 1) * fl * 1.1 / (1 + dl * dl * 0.9);
    const D = SS_VAULT.door, dd = Math.hypot(X - D.x, Y - D.y, Z - SS_VAULT.ZB);
    const bb = (o.beaconK ?? 1) * (0.25 + 0.75 * o.b) * 1.3 / (1 + dd * dd * 0.35);
    return { lamp, blue: bb };
}
function ssVault(ctx, t, C, o = {}) {
    const V = SS_VAULT, D = V.door, bc = ssBeacon(t, o.bph ?? 0.1, 2), b = bc.b, L = Object.assign({ b }, o);
    const P = (X, Y, Z) => cvP(C, X, Y, Z), zn = Math.max(V.ZN, o.zNear ?? 0.35);
    const lightCol = (c, X, Y, Z, k = 1) => { const l = ssVaultLight(X, Y, Z, t, L); let m = mix(c, '#04060c', 0.22);
        m = mix(m, mix(c, SS_LAMP, 0.55), clamp(l.lamp * 0.9 * k)); m = mix(m, mix(c, SS_BLUE, 0.7), clamp(l.blue * 0.75 * k)); return m; };
    ctx.fillStyle = '#05060a'; ctx.fillRect(0, 0, W, H);
    // ---- the ceiling and the floor (gradients toward the door, where the blue pours in)
    { cvQuad(ctx, C, [[V.X0, V.H, zn], [V.X1, V.H, zn], [V.X1, V.H, V.ZB], [V.X0, V.H, V.ZB]]); const a = P(0, V.H, V.ZB), z = P(0, V.H, zn);
      ctx.fillStyle = lg(ctx, 0, z[1], 0, a[1], [[0, col(lightCol('#4a4a50', 0, V.H, 1.0))], [1, col(lightCol('#4a4a50', 0, V.H, V.ZB - 0.3))]]); ctx.fill(); }
    { cvQuad(ctx, C, [[V.X0, 0, zn], [V.X1, 0, zn], [V.X1, 0, V.ZB], [V.X0, 0, V.ZB]]); const a = P(0, 0, V.ZB), z = P(0, 0, zn);
      ctx.fillStyle = lg(ctx, 0, z[1], 0, a[1], [[0, col(lightCol('#5a5856', 0, 0, 0.8, 0.8))], [0.7, col(lightCol('#5a5856', 0, 0, 3.2))], [1, col(lightCol('#5a5856', 0.4, 0, V.ZB - 0.2, 1.2))]]); ctx.fill();
      // floor: a worn grey linoleum in tiles (lines in perspective), scuffs
      ctx.save(); cvQuad(ctx, C, [[V.X0, 0, zn], [V.X1, 0, zn], [V.X1, 0, V.ZB], [V.X0, 0, V.ZB]]); ctx.clip(); ctx.strokeStyle = 'rgba(0,0,0,0.28)'; ctx.lineWidth = 1.2;
      for (let x = -2.4; x <= 2.4; x += 0.4) { const p = P(x, 0, zn), q = P(x, 0, V.ZB); ctx.beginPath(); ctx.moveTo(p[0], p[1]); ctx.lineTo(q[0], q[1]); ctx.stroke(); }
      for (let z = 0.4; z <= V.ZB; z += 0.4) { if (z < zn) continue; const p = P(V.X0, 0, z), q = P(V.X1, 0, z); ctx.beginPath(); ctx.moveTo(p[0], p[1]); ctx.lineTo(q[0], q[1]); ctx.stroke(); }
      // the blue spill on the floor from the door gap, sweeping with the beacon
      const g0 = P(D.x + 0.7, 0, V.ZB - 0.1), sw = Math.sin(bc.ang) * 0.9; const g1 = P(D.x - 0.6 + sw, 0, 1.4);
      ctx.globalCompositeOperation = 'screen'; ctx.fillStyle = rg(ctx, lerp(g0[0], g1[0], 0.4), lerp(g0[1], g1[1], 0.4), 4, Math.abs(g1[1] - g0[1]) * 0.9 + 60, [[0, col(SS_BLUE, 0.32 * (0.3 + 0.7 * b) * (o.beaconK ?? 1))], [1, col(SS_BLUE, 0)]]); ctx.fillRect(0, 0, W, H);
      ctx.restore(); }
    // ---- the back wall with the round opening; the hall beyond (dark, the blue beacon); the door ajar
    { const a = P(V.X0, V.H, V.ZB), z = P(V.X1, 0, V.ZB), dc = P(D.x, D.y, V.ZB), R = C.f * D.r / V.ZB, Rf = C.f * (D.r + 0.2) / V.ZB;
      // the hall beyond the opening: dark, lit by the beacon (drawn first; the wall and the door cover it)
      ctx.save(); ctx.beginPath(); ctx.arc(dc[0], dc[1], R, 0, TAU); ctx.clip();
      ctx.fillStyle = '#04060e'; ctx.fillRect(dc[0] - R, dc[1] - R, R * 2, R * 2);
      ctx.fillStyle = rg(ctx, dc[0] + R * 0.6, dc[1] - R * 0.1, 2, R * 1.4, [[0, col(SS_BLUE2, (0.45 + 0.55 * b) * (o.beaconK ?? 1))], [0.4, col(SS_BLUE, (0.25 + 0.5 * b) * (o.beaconK ?? 1))], [1, col('#0a1030', 0)]]); ctx.fillRect(dc[0] - R, dc[1] - R, R * 2, R * 2);
      // a far window with the beacon's turning flash in it
      ctx.fillStyle = col(SS_BLUE2, 0.35 + 0.6 * b); ctx.fillRect(dc[0] + R * 0.45, dc[1] - R * 0.5, R * 0.3, R * 0.55);
      ctx.restore();
      // the wall: concrete, with the opening cut out
      ctx.save(); ctx.beginPath(); ctx.rect(a[0], a[1], z[0] - a[0], z[1] - a[1]); ctx.arc(dc[0], dc[1], R, 0, TAU, true);
      ctx.fillStyle = col(lightCol('#57565a', D.x, D.y + 0.8, V.ZB - 0.2)); ctx.fill();
      ctx.clip(); ctx.strokeStyle = 'rgba(0,0,0,0.25)'; ctx.lineWidth = 1.5; for (let y = 0.3; y < V.H; y += 0.3) { const p = P(V.X0, y, V.ZB), q = P(V.X1, y, V.ZB); ctx.beginPath(); ctx.moveTo(p[0], p[1]); ctx.lineTo(q[0], q[1]); ctx.stroke(); }
      ctx.restore();
      // the steel frame round the opening (a thick ring, its depth showing as an inner band lit blue from outside)
      ctx.save(); ctx.lineWidth = Rf - R; ctx.strokeStyle = lg(ctx, dc[0] - Rf, dc[1] - Rf, dc[0] + Rf, dc[1] + Rf, [[0, col(lightCol('#7a7c84', D.x - 1, D.y + 1, V.ZB))], [0.6, col(lightCol('#5a5c64', D.x, D.y, V.ZB))], [1, col(mix('#5a5c64', SS_BLUE, (0.4 + 0.3 * b) * (o.beaconK ?? 1)))]]);
      ctx.beginPath(); ctx.arc(dc[0], dc[1], (R + Rf) / 2, 0, TAU); ctx.stroke();
      ctx.strokeStyle = 'rgba(0,0,0,0.5)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(dc[0], dc[1], R, 0, TAU); ctx.stroke(); ctx.beginPath(); ctx.arc(dc[0], dc[1], Rf, 0, TAU); ctx.stroke();
      for (let k = 0; k < 24; k++) { const a_ = k / 24 * TAU; ctx.fillStyle = 'rgba(200,210,230,0.35)'; ctx.beginPath(); ctx.arc(dc[0] + Math.cos(a_) * (Rf - (Rf - R) * 0.25), dc[1] + Math.sin(a_) * (Rf - (Rf - R) * 0.25), Math.max(1, (Rf - R) * 0.08), 0, TAU); ctx.fill(); }
      ctx.restore();
      ssVaultDoor(ctx, t, C, o, b, lightCol); }
    // ---- the side walls: a plinth, then the deposit boxes to the ceiling line
    for (const sd of [-1, 1]) ssBoxWall(ctx, t, C, sd, zn, o, b, lightCol);
    // ---- surface detail: board-formed concrete on the back wall and ceiling, a worn painted floor
    ssTexZ(ctx, C, V.ZB, V.X0, V.X1, 0, V.H, 'concrete', 1.6, 'overlay', 0.75);
    ssTexY(ctx, C, V.H, V.X0, V.X1, zn, V.ZB, 'concrete', 1.8, 'overlay', 0.6);
    ssTexY(ctx, C, 0, V.X0, V.X1, zn, V.ZB, 'concrete', 2.2, 'overlay', 0.55);
    for (const X of [V.X0, V.X1]) ssTexX(ctx, C, X, zn, V.ZB, 0, 0.36, 'concrete', 1.2, 'overlay', 0.7);
    // ---- pipes along the ceiling, with brackets; the caged lamp on the right wall
    for (const [px, py, pr, pc] of [[-1.55, V.H - 0.14, 0.07, '#6a6a5a'], [-1.25, V.H - 0.12, 0.045, '#8a5a3a'], [1.2, V.H - 0.16, 0.09, '#5a6266']]) {
        const pts = [], pts2 = []; for (let z = Math.max(zn, 0.5); z <= V.ZB; z += 0.25) { pts.push(P(px, py + pr, z)); pts2.push(P(px, py - pr, z)); }
        ctx.beginPath(); pts.forEach((p, i) => i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])); for (let i = pts2.length - 1; i >= 0; i--) ctx.lineTo(pts2[i][0], pts2[i][1]); ctx.closePath();
        const mz = 2.4, q0 = P(px, py + pr, mz), q1 = P(px, py - pr, mz); ctx.fillStyle = lg(ctx, q0[0], q0[1], q1[0], q1[1], [[0, col(lightCol(_lt(pc, 0.3), px, py, mz, 1.4))], [0.45, col(lightCol(pc, px, py, mz))], [1, col(_dk(lightCol(pc, px, py, mz), 0.5))]]); ctx.fill();
        for (let z = 0.9; z < V.ZB; z += 1.1) { if (z < zn) continue; const a_ = P(px, V.H, z), b_ = P(px, py - pr, z); ctx.strokeStyle = col(_dk(lightCol('#4a4a4a', px, py, z), 0.2)); ctx.lineWidth = Math.max(1, C.f * 0.02 / z); ctx.beginPath(); ctx.moveTo(a_[0], a_[1]); ctx.lineTo(b_[0], b_[1]); ctx.stroke();
            ctx.lineWidth = Math.max(1.5, C.f * 0.03 / z); ctx.beginPath(); ctx.arc(b_[0], (a_[1] + b_[1]) / 2 + (b_[1] - a_[1]) * 0.3, Math.abs(b_[1] - a_[1]) * 0.55, 0.2, Math.PI - 0.2); ctx.stroke(); } }
}
// the wall of deposit boxes on side sd (-1 left, +1 right), from zn to the back wall
function ssBoxWall(ctx, t, C, sd, zn, o, b, lightCol) {
    const V = SS_VAULT, X = sd < 0 ? V.X0 : V.X1, P = (Y, Z) => cvP(C, X, Y, Z);
    // the wall itself (shadowed concrete), then the plinth
    cvQuad(ctx, C, [[X, 0, zn], [X, V.H, zn], [X, V.H, V.ZB], [X, 0, V.ZB]]); ctx.fillStyle = col(lightCol('#4a4a4e', X, 1.2, 2.4, 0.6)); ctx.fill();
    cvQuad(ctx, C, [[X, 0, zn], [X, 0.36, zn], [X, 0.36, V.ZB], [X, 0, V.ZB]]); ctx.fillStyle = col(lightCol('#3a3a3e', X, 0.2, 2.4, 0.6)); ctx.fill();
    // boxes: rows of three sizes, columns every 0.32 m; each a steel door with a seam, two keyholes and a number plate
    const rows = [[0.4, 0.62], [0.64, 0.86], [0.88, 1.1], [1.12, 1.28], [1.3, 1.46], [1.48, 1.64], [1.66, 1.82], [1.84, 2.0], [2.02, 2.18], [2.2, 2.36]];
    const z0 = Math.max(zn, 0.2), bandZ = 0.6 + ((ssBeacon(t, o.bph ?? 0.1, 2).u * 1.0) % 1) * 4.2;   // the beacon's beam sliding along the wall
    let n = 0;
    for (let z = 0.36; z < V.ZB - 0.05; z += 0.32) { const za = Math.max(z, z0), zb = Math.min(V.ZB - 0.04, z + 0.3); if (zb <= za + 0.02) continue;
        const pxW = C.f * 0.3 / za;
        for (const [ya, yb] of rows) { n++;
            const cm = (za + zb) / 2, ym = (ya + yb) / 2, sheen = Math.exp(-Math.pow((cm - bandZ) / 0.45, 2)) * b * (o.beaconK ?? 1);
            const c0 = lightCol('#8a9098', X, ym, cm), cA = mix(c0, '#ffffff', 0.12), cB = mix(c0, '#000000', 0.28);
            const q = [P(ya, za), P(yb, za), P(yb, zb), P(ya, zb)];
            ctx.beginPath(); q.forEach((p, i) => i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])); ctx.closePath();
            ctx.fillStyle = lg(ctx, q[0][0], q[1][1], q[2][0], q[0][1], [[0, col(cA)], [1, col(cB)]]); ctx.fill();
            if (sheen > 0.02) { ctx.fillStyle = col(SS_BLUE2, 0.4 * sheen); ctx.fill(); }
            ctx.strokeStyle = 'rgba(0,0,0,0.55)'; ctx.lineWidth = Math.max(0.8, C.f * 0.012 / za); ctx.stroke();
            if (pxW > 26) { // keyholes and a number plate
                const kp = (u, v) => { const zz = lerp(za, zb, u), yy = lerp(ya, yb, v); return P(yy, zz); };
                const k1 = kp(0.28, 0.5), k2 = kp(0.42, 0.5), np = kp(0.72, 0.62), s = C.f / cm;
                ctx.fillStyle = 'rgba(10,10,14,0.85)'; for (const k of [k1, k2]) { ctx.beginPath(); ctx.ellipse(k[0], k[1], s * 0.008, s * 0.014, 0, 0, TAU); ctx.fill(); }
                ctx.fillStyle = col(lightCol('#c8a860', X, ym, cm, 1.2)); ctx.beginPath(); ctx.ellipse(np[0], np[1], s * 0.014, s * 0.011, 0, 0, TAU); ctx.fill();
                if (pxW > 60) { ctx.fillStyle = col(lightCol('#d8dce2', X, ym, cm, 1.2), 0.6); const hp = kp(0.86, 0.3); ctx.fillRect(hp[0] - s * 0.003, hp[1] - s * 0.03, s * 0.006, s * 0.06); }
            } } }
    // the wall's edge with the back wall and ceiling: a soft dark corner
    const c0 = P(0, V.ZB), c1 = P(V.H, V.ZB); ctx.save(); ctx.filter = 'blur(6px)'; ctx.strokeStyle = 'rgba(0,0,0,0.5)'; ctx.lineWidth = 10; ctx.beginPath(); ctx.moveTo(c0[0], c0[1]); ctx.lineTo(c1[0], c1[1]); ctx.stroke(); ctx.restore();
}
// the round vault door, swung out by o.ajar radians about its left hinge (opening outward, away from us): we see its
// inner face, turned, with the mechanism; the gap on the right lets the blue in
function ssVaultDoor(ctx, t, C, o, b, lightCol) {
    const V = SS_VAULT, D = V.door, th = o.ajar ?? 0.32, xh = D.x - D.r, R = D.r;
    const W3 = (u, v, w = 0) => [xh + (R + u) * Math.cos(th) - w * Math.sin(th), D.y + v, V.ZB + (R + u) * Math.sin(th) + w * Math.cos(th)];   // local u across, v up, w toward +Z (thickness)
    const P3 = (u, v, w = 0) => cvP(C, ...W3(u, v, w));
    // the thick edge (the door is 0.55 m deep): a band from the face to the back
    const N = 48, face = [], back = []; for (let i = 0; i <= N; i++) { const a = i / N * TAU; face.push(P3(Math.cos(a) * R * 0.985, Math.sin(a) * R * 0.985, 0)); back.push(P3(Math.cos(a) * R * 0.985, Math.sin(a) * R * 0.985, 0.55)); }
    // only the right half of the edge shows (the door turns away on that side)
    ctx.beginPath(); for (let i = -N / 4; i <= N / 4; i++) { const p = face[(i + N) % N]; i === -N / 4 ? ctx.moveTo(p[0], p[1]) : ctx.lineTo(p[0], p[1]); } for (let i = N / 4; i >= -N / 4; i--) { const p = back[(i + N) % N]; ctx.lineTo(p[0], p[1]); } ctx.closePath();
    const e0 = P3(R, 0, 0), e1 = P3(R, 0, 0.55); ctx.fillStyle = lg(ctx, e0[0], e0[1], e1[0], e1[1], [[0, col(mix('#6a6e78', SS_BLUE, 0.35 + 0.4 * b))], [1, col(mix('#3a3e48', SS_BLUE, 0.2 + 0.3 * b))]]); ctx.fill();
    // stepped rings on the edge (a vault door's lands)
    ctx.strokeStyle = 'rgba(0,0,0,0.35)'; ctx.lineWidth = 1.5; for (const w of [0.12, 0.24, 0.36, 0.48]) { ctx.beginPath(); for (let i = -N / 4; i <= N / 4; i++) { const a = i / N * TAU, p = P3(Math.cos(a) * R * 0.985, Math.sin(a) * R * 0.985, w); i === -N / 4 ? ctx.moveTo(p[0], p[1]) : ctx.lineTo(p[0], p[1]); } ctx.stroke(); }
    // the inner face, drawn in the door's own plane through an affine fit at its centre
    const c = P3(0, 0, 0), ux = P3(1, 0, 0), vy = P3(0, 1, 0);
    ctx.save(); ctx.transform(ux[0] - c[0], ux[1] - c[1], -(vy[0] - c[0]), -(vy[1] - c[1]), c[0], c[1]);   // local metres; y up
    const steel = lightCol('#7e828c', D.x, D.y, V.ZB - 0.3), stD = mix(steel, '#000000', 0.45), stL = mix(steel, '#ffffff', 0.18);
    ctx.fillStyle = rg(ctx, 0.25, 0.3, 0.05, R * 1.1, [[0, col(stL)], [0.6, col(steel)], [1, col(stD)]]); ctx.beginPath(); ctx.arc(0, 0, R * 0.985, 0, TAU); ctx.fill();
    ctx.lineWidth = 0.012; for (let k = 0; k < 70; k++) { ctx.strokeStyle = col(k % 2 ? stL : stD, 0.12); ctx.beginPath(); ctx.arc(0, 0, R * (0.2 + k * 0.011), 0, TAU); ctx.stroke(); }   // the turned finish
    ctx.strokeStyle = col(stD, 0.9); ctx.lineWidth = 0.02; for (const rr of [0.93, 0.8, 0.3]) { ctx.beginPath(); ctx.arc(0, 0, R * rr, 0, TAU); ctx.stroke(); }
    // bolt bars: eight radial bars from the hub ring to the rim, each ending in a round bolt
    for (let k = 0; k < 8; k++) { ctx.save(); ctx.rotate(k / 8 * TAU + 0.2); ctx.fillStyle = lg(ctx, 0, -0.04, 0, 0.04, [[0, col(stL)], [1, col(stD)]]); ctx.fillRect(R * 0.34, -0.035, R * 0.56, 0.07);
        ctx.fillStyle = col(mix(stL, '#ffffff', 0.15)); ctx.beginPath(); ctx.arc(R * 0.9, 0, 0.055, 0, TAU); ctx.fill(); ctx.strokeStyle = col(stD); ctx.lineWidth = 0.01; ctx.stroke(); ctx.restore(); }
    // the time locks: two small dials in a box above the hub
    ctx.fillStyle = col(mix(steel, '#3a3020', 0.4)); ctx.fillRect(-0.24, 0.36, 0.48, 0.2);
    for (const dx of [-0.11, 0.11]) { ctx.fillStyle = col(mix('#f0e8d0', steel, 0.45)); ctx.beginPath(); ctx.arc(dx, 0.46, 0.07, 0, TAU); ctx.fill(); ctx.strokeStyle = col(stD); ctx.lineWidth = 0.008; ctx.beginPath(); ctx.moveTo(dx, 0.46); ctx.lineTo(dx + 0.05 * Math.cos(1 + dx * 9), 0.46 + 0.05 * Math.sin(1 + dx * 9)); ctx.stroke(); }
    // the hub and the four-spoked wheel (the handle)
    ctx.fillStyle = rg(ctx, -0.04, 0.04, 0.01, 0.2, [[0, col(stL)], [1, col(stD)]]); ctx.beginPath(); ctx.arc(0, 0, 0.17, 0, TAU); ctx.fill();
    ctx.strokeStyle = col(mix(stL, '#ffffff', 0.1)); ctx.lineWidth = 0.05; ctx.lineCap = 'round'; for (let k = 0; k < 4; k++) { const a = k / 4 * TAU + 0.6; ctx.beginPath(); ctx.moveTo(Math.cos(a) * 0.15, Math.sin(a) * 0.15); ctx.lineTo(Math.cos(a) * 0.4, Math.sin(a) * 0.4); ctx.stroke();
        ctx.fillStyle = col(stL); ctx.beginPath(); ctx.arc(Math.cos(a) * 0.42, Math.sin(a) * 0.42, 0.045, 0, TAU); ctx.fill(); }
    ctx.strokeStyle = col(stD); ctx.lineWidth = 0.035; ctx.beginPath(); ctx.arc(0, 0, 0.4, 0, TAU); ctx.stroke();
    // blue light catching the right edge of the face; warm lamp from the right too
    ctx.globalCompositeOperation = 'screen'; ctx.fillStyle = lg(ctx, R * 0.4, 0, R, 0, [[0, col(SS_BLUE, 0)], [1, col(SS_BLUE2, 0.4 * (0.3 + 0.7 * b) * (o.beaconK ?? 1))]]); ctx.beginPath(); ctx.arc(0, 0, R * 0.985, 0, TAU); ctx.fill();
    ctx.restore();
}
// the caged lamp hanging from the ceiling on its cord (a work lamp the police lowered in): a bare bulb in a wire guard,
// swaying a little
function ssCageLamp(ctx, t, C, o) {
    const L = SS_VAULT.lamp, sw = 0.03 * Math.sin(t * 1.9) + (o.lampSwing || 0), top = cvP(C, L[0], SS_VAULT.H, L[2]), s = C.f / L[2], on = (o.lamp ?? 1) * (0.92 + 0.08 * fbm(t * 6, 3));
    const len = SS_VAULT.H - L[1], p = cvP(C, L[0] + Math.sin(sw) * len, SS_VAULT.H - Math.cos(sw) * len, L[2]);
    ctx.strokeStyle = '#141210'; ctx.lineWidth = Math.max(1.5, s * 0.008); ctx.beginPath(); ctx.moveTo(top[0], top[1]); ctx.lineTo(p[0], p[1] - s * 0.06); ctx.stroke();
    ctx.fillStyle = '#2a2622'; ctx.fillRect(p[0] - s * 0.025, p[1] - s * 0.085, s * 0.05, s * 0.04);
    if (on > 0) { glow(ctx, p[0], p[1], s * 1.4, SS_LAMP, 0.4 * on); glow(ctx, p[0], p[1], s * 0.35, '#fff0d0', 0.75 * on); }
    ctx.fillStyle = on > 0 ? col('#fff6e0', 0.97) : '#5a5040'; ctx.beginPath(); ctx.ellipse(p[0], p[1], s * 0.035, s * 0.048, 0, 0, TAU); ctx.fill();
    ctx.strokeStyle = 'rgba(26,22,18,0.92)'; ctx.lineWidth = Math.max(1, s * 0.006);
    for (let k = -2; k <= 2; k++) { ctx.beginPath(); ctx.ellipse(p[0], p[1] + s * 0.005, s * 0.058 * Math.cos(k * 0.55), s * 0.075, 0, 0, TAU); ctx.stroke(); }
    for (const dy of [-0.03, 0.02, 0.06]) { ctx.beginPath(); ctx.ellipse(p[0], p[1] + s * dy, s * 0.058 * Math.sqrt(1 - Math.pow(dy / 0.08, 2)), s * 0.012, 0, 0, TAU); ctx.stroke(); }
}
// the hostages' things on the floor (world positions), drawn after the room and before the figures in front of them
function ssVaultProps(ctx, t, C, o = {}) {
    const items = [[-1.2, 2.2, 'bag'], [-0.4, 1.7, 'cup'], [-0.25, 1.75, 'cup2'], [0.5, 2.5, 'thermos'], [-1.5, 3.6, 'shoes'], [0.2, 3.2, 'papers'], [1.4, 2.0, 'radio'], [-0.9, 1.2, 'papers']];
    for (const [X, Z, k] of items) { if (Z < (C.near ?? 0.6)) continue; const p = cvP(C, X, 0, Z), s = C.f / Z, l = ssVaultLight(X, 0.2, Z, t, { b: ssBeacon(t, 0.1, 2).b, lamp: o.lamp ?? 1 });
        const lc = c => col(mix(mix(c, '#04060c', 0.5), mix(c, SS_LAMP, 0.5), clamp(l.lamp)));
        ctx.fillStyle = 'rgba(0,0,0,0.4)'; ctx.beginPath(); ctx.ellipse(p[0], p[1], s * 0.16, s * 0.03, 0, 0, TAU); ctx.fill();
        if (k === 'bag') { ctx.fillStyle = lc('#6a2a1e'); ctx.beginPath(); ctx.roundRect(p[0] - s * 0.15, p[1] - s * 0.22, s * 0.3, s * 0.22, s * 0.04); ctx.fill(); ctx.strokeStyle = lc('#3a160e'); ctx.lineWidth = s * 0.012; ctx.beginPath(); ctx.arc(p[0], p[1] - s * 0.22, s * 0.09, Math.PI, TAU); ctx.stroke(); ctx.fillStyle = lc('#c8a050'); ctx.fillRect(p[0] - s * 0.02, p[1] - s * 0.2, s * 0.04, s * 0.03); }
        if (k === 'cup' || k === 'cup2') ssCup(ctx, p[0], p[1], s * 0.0012, k === 'cup2' ? 1.4 : 0, { x: 0.4, amb: '#101020' }, { saucer: false, coffee: k === 'cup' });
        if (k === 'thermos') { ctx.fillStyle = lc('#b83a2a'); ctx.beginPath(); ctx.roundRect(p[0] - s * 0.045, p[1] - s * 0.32, s * 0.09, s * 0.32, s * 0.02); ctx.fill(); ctx.fillStyle = lc('#d8d0c0'); ctx.fillRect(p[0] - s * 0.045, p[1] - s * 0.34, s * 0.09, s * 0.05); }
        if (k === 'shoes') for (const dx of [-0.06, 0.07]) { ctx.fillStyle = lc('#3a2216'); ctx.beginPath(); ctx.ellipse(p[0] + s * dx, p[1] - s * 0.03, s * 0.05, s * 0.03, dx, 0, TAU); ctx.fill(); ctx.fillRect(p[0] + s * dx - s * 0.008, p[1] - s * 0.03, s * 0.016, s * 0.03); }
        if (k === 'papers') for (let i = 0; i < 4; i++) { const q = cvP(C, X + i * 0.1 - 0.15, 0, Z + (i % 2) * 0.1); ctx.save(); ctx.translate(q[0], q[1]); ctx.scale(1, 0.25); ctx.rotate(i * 0.6); ctx.fillStyle = lc(i % 2 ? '#e8e2d2' : '#d8d2c0'); ctx.fillRect(-s * 0.1, -s * 0.14, s * 0.2, s * 0.28); ctx.restore(); }
        if (k === 'radio') { ctx.fillStyle = lc('#2a2a2c'); ctx.beginPath(); ctx.roundRect(p[0] - s * 0.13, p[1] - s * 0.14, s * 0.26, s * 0.14, s * 0.02); ctx.fill(); ctx.fillStyle = lc('#c8b890'); ctx.fillRect(p[0] - s * 0.11, p[1] - s * 0.12, s * 0.12, s * 0.09); ctx.strokeStyle = lc('#8a8a8a'); ctx.lineWidth = s * 0.006; ctx.beginPath(); ctx.moveTo(p[0] + s * 0.1, p[1] - s * 0.14); ctx.lineTo(p[0] + s * 0.2, p[1] - s * 0.4); ctx.stroke(); }
    }
}

// the vault's light, laid over the set and the figures in it: the frame multiplied by a light map (dark blue ambient,
// the warm pool of the caged lamp, the blue from the door gap breathing with the beacon), then the lamp's glow, the
// blue shafts through the gap with dust in them. o.lights adds pools (e.g. the beacon on a face).
function ssVaultFinish(ctx, t, C, o = {}) {
    const V = SS_VAULT, D = V.door, bc = ssBeacon(t, o.bph ?? 0.1, 2), b = bc.b, bk = o.beaconK ?? 1, lk = o.lamp ?? 1, fl = 0.92 + 0.08 * fbm(t * 6, 3);
    const P = (X, Y, Z) => cvP(C, X, Y, Z), Lp = P(...V.lamp), Ls = C.f / V.lamp[2], dc = P(D.x + D.r * 0.7, D.y, V.ZB), Ds = C.f / V.ZB;
    const fp = P(V.lamp[0] - 0.2, 0, V.lamp[2] - 0.3), bp = P(D.x + 0.2 + Math.sin(bc.ang) * 0.5, 0, V.ZB - 1.2), bps = C.f / (V.ZB - 1.2);
    ssLightPass(ctx, o.amb || '#2e3656', [
        { x: Lp[0], y: Lp[1], r: Ls * 2.4, c: '#ffd0a0', a: 1.0 * lk * fl, core: 0.12 },
        { x: fp[0], y: fp[1], r: Ls * 1.7, c: '#ffc080', a: 0.8 * lk * fl, sx: 1.7, sy: 0.42 },
        { x: dc[0], y: dc[1], r: Ds * 1.9, c: '#90a8ff', a: (0.22 + 0.5 * b) * bk, core: 0.1 },
        { x: bp[0], y: bp[1], r: bps * 1.4, c: '#7a98ff', a: (0.15 + 0.5 * b) * bk, sx: 1.5, sy: 0.4 },
    ].concat(o.lights || []));
    ssCageLamp(ctx, t, C, o);
    // the blue light through the gap: soft shafts fanning into the room, breathing with the beacon
    { const gc = P(D.x + D.r * 0.82, D.y, V.ZB), k = bk * (0.25 + 0.75 * b);
      ctx.save(); ctx.globalCompositeOperation = 'screen'; ctx.filter = 'blur(14px)';
      for (let i = 0; i < 4; i++) { const a0 = bc.ang * 0.6 + i * 0.5, ex = P(D.x - 1.6 + i * 0.9 + Math.sin(a0) * 0.6, i % 2 ? 0 : 1.8, 1.0);
          ctx.fillStyle = lg(ctx, gc[0], gc[1], ex[0], ex[1], [[0, col(SS_BLUE2, 0.3 * k)], [1, col(SS_BLUE, 0)]]);
          ctx.beginPath(); ctx.moveTo(gc[0], gc[1] - 30); ctx.lineTo(ex[0] - 120, ex[1]); ctx.lineTo(ex[0] + 120, ex[1]); ctx.lineTo(gc[0], gc[1] + 30); ctx.closePath(); ctx.fill(); }
      ctx.restore();
      ssMotes(ctx, t, 0, gc[1] - 500, W, 1100, 70, '#cfe0ff', 0.5 * (0.3 + 0.7 * b) * bk, 77, { mask: (x, y) => clamp(1 - Math.hypot(x - gc[0], (y - gc[1]) * 1.4) / 700) }); }
}
