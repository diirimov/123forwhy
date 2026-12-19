// ============================================================================
// COVID-19 · the family's kitchen, built as a real room in the street's pinhole camera (cvP), so a wide, a two-shot
// and the TV insert share one consistent space:
//   back wall Z = 6 with a big window (the morning city outside, soft), the counter along the left wall (sink, tap,
//   kettle steaming, toaster, bread board, fruit bowl, plants, jars on open shelves), the fridge with a child's drawings
//   and a wall calendar (MARCH), the doorway on the right to a darker hall, the TV on a shelf on the right wall,
//   a breakfast table in the foreground. Morning sun streams in from the window: shafts, dust, a light patch.
//   cvKitchen(ctx, t, C, o)   o: { tv: 0..1 (news on), tvFlick, sun: 1, blur }
// ============================================================================
'use strict';
const CVK = { Zb: 6.2, Xl: -2.6, Xr: 3.0, Yc: 2.7 };
function cvBoxW(ctx, C, x0, x1, y0, y1, z0, z1, c, M, glass) {   // an axis-aligned box in world coordinates
    return cvBox(ctx, C, { X: 0, Z: 0, ax: 'z', dir: 1 }, [...cvRing(x0, x1, y0, z0, z1), ...cvRing(x0, x1, y1, z0, z1)], c, M, glass);
}
const CV_KM = { sun: '#ffe6c0', lit: 1, sky: ['#9cc4e4', '#cfe0ec', '#f6e4c8'], lamps: 0 };   // the kitchen's light (for cvShadeN)
function cvKitchen(ctx, t, C, o = {}) {
    const K = CVK, M = Object.assign({}, CV_KM, o.M || {}), sun = o.sun ?? 1, tv = o.tv ?? 0;
    const wallC = '#e8d6bc', wallS = '#c8b090';
    // ---- the window view (drawn first; the back wall is cut around it): sky, soft buildings, a tree
    const wz = K.Zb, wx0 = -1.2, wx1 = 1.25, wy0 = 1.0, wy1 = 2.3;
    { const a = cvP(C, wx0, wy1, wz), b = cvP(C, wx1, wy0, wz); ctx.save(); ctx.beginPath(); ctx.rect(a[0], a[1], b[0] - a[0], b[1] - a[1]); ctx.clip();
      soft(ctx, 'kwin', 3, x => { x.fillStyle = lg(x, 0, a[1], 0, b[1], [[0, '#8ab8e0'], [0.7, '#d8e6ee'], [1, '#f2e2c4']]); x.fillRect(a[0] - 10, a[1] - 10, b[0] - a[0] + 20, b[1] - a[1] + 20);
        const r = rngFrom(77), w = b[0] - a[0], h = b[1] - a[1];
        for (let k = 0; k < 9; k++) { const bx = a[0] + (k / 8) * w - 30 + r() * 20, bw = 60 + r() * 90, bh = h * (0.35 + r() * 0.45); x.fillStyle = col(mix(['#d8c8b0', '#c8b8a8', '#e0d0b8', '#b8b0a8'][k % 4], '#cfe0ec', 0.35)); x.fillRect(bx, b[1] - bh, bw, bh + 10);
            x.fillStyle = col('#ffffff', 0.4); for (let q = 0; q < 12; q++) x.fillRect(bx + 8 + (q % 3) * (bw / 3), b[1] - bh + 14 + Math.floor(q / 3) * 26, bw / 5, 12); }
        x.fillStyle = col('#7a9a5a', 0.9); for (let k = 0; k < 14; k++) { ellipse(x, a[0] + w * 0.78 + (r() - 0.5) * w * 0.3, a[1] + h * 0.55 + (r() - 0.5) * h * 0.4, 40 + r() * 30, 34 + r() * 20); x.fill(); } });
      ctx.restore(); }
    // ---- walls, floor, ceiling
    const wallQ = (pts, c) => { cvQuad(ctx, C, pts); ctx.fillStyle = c; ctx.fill(); };
    { // back wall, cut by the window
      ctx.save(); cvQuad(ctx, C, [[K.Xl, 0, K.Zb], [K.Xr, 0, K.Zb], [K.Xr, K.Yc, K.Zb], [K.Xl, K.Yc, K.Zb]]); const a = cvP(C, wx0, wy1, wz), b = cvP(C, wx1, wy0, wz); ctx.rect(b[0], a[1], a[0] - b[0], b[1] - a[1]); ctx.fillStyle = lg(ctx, 0, cvP(C, 0, K.Yc, K.Zb)[1], 0, cvP(C, 0, 0, K.Zb)[1], [[0, col(mix(wallC, '#ffffff', 0.1))], [1, col(wallS)]]); ctx.fill('evenodd'); ctx.restore(); }
    wallQ([[K.Xl, 0, 0.5], [K.Xl, 0, K.Zb], [K.Xl, K.Yc, K.Zb], [K.Xl, K.Yc, 0.5]], col(mix(wallC, '#8a6a4a', 0.18)));   // the left wall (in the window's shade)
    wallQ([[K.Xr, 0, 0.5], [K.Xr, K.Yc, 0.5], [K.Xr, K.Yc, K.Zb], [K.Xr, 0, K.Zb]], col(mix(wallC, '#ffe0b0', 0.1)));   // the right wall (lit)
    wallQ([[K.Xl, K.Yc, 0.5], [K.Xr, K.Yc, 0.5], [K.Xr, K.Yc, K.Zb], [K.Xl, K.Yc, K.Zb]], col('#f2e8d8'));
    // the floor: warm oak boards in perspective
    { cvQuad(ctx, C, [[K.Xl, 0, 0.5], [K.Xr, 0, 0.5], [K.Xr, 0, K.Zb], [K.Xl, 0, K.Zb]]); const f0 = cvP(C, 0, 0, K.Zb)[1]; ctx.fillStyle = lg(ctx, 0, f0, 0, H, [[0, '#a8743e'], [1, '#7a4c24']]); ctx.fill();
      ctx.save(); ctx.clip(); const r = rngFrom(5); for (let x = K.Xl; x < K.Xr; x += 0.16) { const a = cvP(C, x, 0, 0.5), b = cvP(C, x, 0, K.Zb); ctx.strokeStyle = col('#4a2c14', 0.35); ctx.lineWidth = 1.4; ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.stroke();
          for (let z = 0.5 + r() * 1.5; z < K.Zb; z += 1.2 + r() * 1.2) { const p = cvP(C, x, 0, z), q = cvP(C, x + 0.16, 0, z); ctx.beginPath(); ctx.moveTo(p[0], p[1]); ctx.lineTo(q[0], q[1]); ctx.stroke(); }
          ctx.fillStyle = col(r() < 0.5 ? '#ffffff' : '#3a2010', 0.05); cvQuad(ctx, C, [[x, 0, 0.5], [x + 0.16, 0, 0.5], [x + 0.16, 0, K.Zb], [x, 0, K.Zb]]); ctx.fill(); }
      // the sunlight patch on the floor (the window projected down and toward the lens)
      if (sun > 0) { ctx.globalCompositeOperation = 'lighter'; cvQuad(ctx, C, [[wx0 + 0.6, 0, 2.6], [wx1 + 0.9, 0, 2.6], [wx1 + 0.6, 0, 4.6], [wx0 + 0.3, 0, 4.6]]); ctx.filter = 'blur(10px)'; ctx.fillStyle = col('#ffc880', 0.28 * sun); ctx.fill(); }
      ctx.restore(); }
    // skirting and the window frame, sill and a plant on it
    ctx.fillStyle = col('#f4ece0'); cvQuad(ctx, C, [[K.Xl, 0, K.Zb], [K.Xr, 0, K.Zb], [K.Xr, 0.1, K.Zb], [K.Xl, 0.1, K.Zb]]); ctx.fill();
    { const fr = 0.07; ctx.fillStyle = '#f6f0e6'; for (const [x0, x1, y0, y1] of [[wx0 - fr, wx1 + fr, wy1, wy1 + fr], [wx0 - fr, wx1 + fr, wy0 - fr, wy0], [wx0 - fr, wx0, wy0, wy1], [wx1, wx1 + fr, wy0, wy1], [(wx0 + wx1) / 2 - 0.03, (wx0 + wx1) / 2 + 0.03, wy0, wy1]]) { cvQuad(ctx, C, [[x0, y0, wz], [x1, y0, wz], [x1, y1, wz], [x0, y1, wz]]); ctx.fill(); }
      cvBoxW(ctx, C, wx0 - 0.12, wx1 + 0.12, wy0 - 0.1, wy0 - 0.04, wz - 0.22, wz, '#f2ece2', M);
      cvKPlant(ctx, C, wx1 - 0.3, wy0 - 0.04, wz - 0.12, t, 1); cvKPlant(ctx, C, wx0 + 0.25, wy0 - 0.04, wz - 0.1, t, 2); }
    // ---- the counter along the left wall: base cabinets, worktop, splashback tiles, wall shelves
    const cx0 = K.Xl, cx1 = K.Xl + 0.65, cz0 = 1.6, cz1 = K.Zb;
    { ctx.fillStyle = '#ffffff'; const tile = () => { ctx.save(); cvQuad(ctx, C, [[K.Xl + 0.001, 0.92, cz0], [K.Xl + 0.001, 0.92, cz1], [K.Xl + 0.001, 1.55, cz1], [K.Xl + 0.001, 1.55, cz0]]); ctx.fillStyle = '#d8e4e0'; ctx.fill(); ctx.clip(); ctx.strokeStyle = 'rgba(120,140,140,0.45)'; ctx.lineWidth = 1.2;
        for (let y = 0.92; y < 1.56; y += 0.075) { const a = cvP(C, K.Xl, y, cz0), b = cvP(C, K.Xl, y, cz1); ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.stroke(); }
        for (let z = cz0, k = 0; z < cz1; z += 0.15, k++) { for (let y = 0.92; y < 1.55; y += 0.15) { const a = cvP(C, K.Xl, y, z + (Math.round((y - 0.92) / 0.075) % 2) * 0.075), b = cvP(C, K.Xl, y + 0.075, z + (Math.round((y - 0.92) / 0.075) % 2) * 0.075); ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.stroke(); } } ctx.restore(); }; tile(); }
    // open shelves with jars and bowls
    for (const y of [1.75, 2.1]) { cvBoxW(ctx, C, K.Xl, K.Xl + 0.3, y, y + 0.04, 2.2, 5.6, '#c89a6a', M);
        const r = rngFrom(y * 100); for (let z = 2.3; z < 5.5; z += 0.22 + r() * 0.15) { const p = cvP(C, K.Xl + 0.15, y + 0.04, z), s = C.f / z, kind = r();
            if (kind < 0.45) { ctx.fillStyle = col(['#e8d8b0', '#c8a070', '#f0e6d0'][Math.floor(r() * 3)], 0.95); ctx.beginPath(); ctx.roundRect(p[0] - s * 0.05, p[1] - s * 0.18, s * 0.1, s * 0.18, s * 0.02); ctx.fill(); ctx.fillStyle = '#8a6a4a'; ctx.fillRect(p[0] - s * 0.052, p[1] - s * 0.2, s * 0.104, s * 0.03); ctx.fillStyle = col('#ffffff', 0.35); ctx.fillRect(p[0] - s * 0.035, p[1] - s * 0.16, s * 0.015, s * 0.12); }
            else if (kind < 0.75) { ctx.fillStyle = col(['#5a8aa8', '#e8e0d0', '#c86a4a'][Math.floor(r() * 3)]); ctx.beginPath(); ctx.ellipse(p[0], p[1] - s * 0.04, s * 0.09, s * 0.05, 0, 0, Math.PI); ctx.fill(); ctx.fillRect(p[0] - s * 0.09, p[1] - s * 0.08, s * 0.18, s * 0.04); }
            else cvKPlant(ctx, C, K.Xl + 0.15, y + 0.04, z, t, Math.floor(r() * 9)); } }
    // base cabinets (sage green doors with brass handles) and the worktop
    cvBoxW(ctx, C, cx0, cx1, 0.1, 0.88, cz0, cz1, '#7a9a84', M);
    { ctx.strokeStyle = 'rgba(40,60,50,0.55)'; ctx.lineWidth = 2; for (let z = cz0 + 0.02; z < cz1; z += 0.6) { cvQuad(ctx, C, [[cx1, 0.14, z + 0.03], [cx1, 0.14, z + 0.57], [cx1, 0.84, z + 0.57], [cx1, 0.84, z + 0.03]]); ctx.stroke();
        const h = cvP(C, cx1 + 0.01, 0.74, z + 0.5), s = C.f / (z + 0.5); ctx.fillStyle = '#c8a050'; ctx.fillRect(h[0] - s * 0.008, h[1] - s * 0.04, s * 0.016, s * 0.12); } }
    cvBoxW(ctx, C, cx0, cx1 + 0.03, 0.88, 0.93, cz0 - 0.03, cz1, '#e8e4dc', M);
    // the sink and tap, the kettle (steaming), toaster, bread board with a loaf, fruit bowl
    { const z = 3.6, p = cvP(C, cx0 + 0.32, 0.93, z), s = C.f / z; ctx.fillStyle = '#9aa4aa'; ctx.beginPath(); ctx.ellipse(p[0], p[1], s * 0.2, s * 0.05, 0, 0, TAU); ctx.fill();
      ctx.strokeStyle = '#b8c0c4'; ctx.lineWidth = s * 0.025; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(p[0] - s * 0.18, p[1]); ctx.lineTo(p[0] - s * 0.18, p[1] - s * 0.3); ctx.quadraticCurveTo(p[0] - s * 0.18, p[1] - s * 0.38, p[0] - s * 0.06, p[1] - s * 0.36); ctx.stroke(); }
    cvKettle(ctx, C, cx0 + 0.33, 0.93, 2.35, t, o.steam ?? 1);
    { const z = 4.4, p = cvP(C, cx0 + 0.33, 0.93, z), s = C.f / z; ctx.fillStyle = '#d8d8d4'; ctx.beginPath(); ctx.roundRect(p[0] - s * 0.14, p[1] - s * 0.2, s * 0.28, s * 0.2, s * 0.05); ctx.fill(); ctx.fillStyle = '#2a2a2e'; ctx.fillRect(p[0] - s * 0.1, p[1] - s * 0.21, s * 0.07, s * 0.02); ctx.fillRect(p[0] + s * 0.03, p[1] - s * 0.21, s * 0.07, s * 0.02); ctx.fillStyle = col('#ffffff', 0.4); ctx.fillRect(p[0] - s * 0.12, p[1] - s * 0.17, s * 0.03, s * 0.12); }
    { const z = 5.2, p = cvP(C, cx0 + 0.35, 0.93, z), s = C.f / z; ctx.fillStyle = '#b88a5a'; ctx.fillRect(p[0] - s * 0.22, p[1] - s * 0.025, s * 0.44, s * 0.025); ctx.fillStyle = '#c88a40'; ctx.beginPath(); ctx.ellipse(p[0], p[1] - s * 0.07, s * 0.16, s * 0.07, 0, Math.PI, 0); ctx.fill(); ctx.strokeStyle = '#8a5a24'; ctx.lineWidth = s * 0.008; for (let k = -1; k <= 1; k++) { ctx.beginPath(); ctx.moveTo(p[0] + k * s * 0.06 - s * 0.02, p[1] - s * 0.12); ctx.lineTo(p[0] + k * s * 0.06 + s * 0.02, p[1] - s * 0.08); ctx.stroke(); } }
    // ---- the fridge on the right with drawings and magnets; the calendar; the doorway; the TV shelf
    cvBoxW(ctx, C, K.Xr - 0.72, K.Xr, 0, 1.95, 4.7, 5.5, '#eef0ee', M);
    { const z = 4.7, a = cvP(C, K.Xr - 0.7, 1.85, z), b = cvP(C, K.Xr - 0.02, 0.05, z), s = C.f / z; ctx.strokeStyle = 'rgba(120,130,130,0.5)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(a[0], a[1] + (b[1] - a[1]) * 0.34); ctx.lineTo(b[0], a[1] + (b[1] - a[1]) * 0.34); ctx.stroke();
      ctx.fillStyle = '#9aa4aa'; ctx.fillRect(a[0] + s * 0.05, a[1] + (b[1] - a[1]) * 0.18, s * 0.025, s * 0.25); ctx.fillRect(a[0] + s * 0.05, a[1] + (b[1] - a[1]) * 0.42, s * 0.025, s * 0.35);
      // a child's drawing: a house, a sun and two figures holding hands (Maya and Lily), with a rainbow
      const dx = a[0] + s * 0.24, dy = a[1] + s * 0.12, dw = s * 0.36, dh = s * 0.27; ctx.save(); ctx.translate(dx + dw / 2, dy + dh / 2); ctx.rotate(-0.06); ctx.fillStyle = '#fbf8ee'; ctx.fillRect(-dw / 2, -dh / 2, dw, dh);
      ctx.lineWidth = s * 0.008; ctx.lineCap = 'round'; ['#e84a3a', '#f2a030', '#f2d040', '#4ab04a', '#3a7ad8'].forEach((c, i) => { ctx.strokeStyle = c; ctx.beginPath(); ctx.arc(-dw * 0.05, dh * 0.2, dw * (0.36 - i * 0.035), Math.PI * 1.05, Math.PI * 1.95); ctx.stroke(); });
      ctx.fillStyle = '#f2c040'; ellipse(ctx, dw * 0.33, -dh * 0.28, dw * 0.07, dw * 0.07); ctx.fill(); ctx.strokeStyle = '#2a2a2e'; ctx.lineWidth = s * 0.006;
      for (const [fx_, fh] of [[-0.12, 0.32], [0.08, 0.22]]) { const X_ = dw * fx_, top = dh * (0.42 - fh); ctx.beginPath(); ctx.arc(X_, top, dw * 0.035, 0, TAU); ctx.moveTo(X_, top + dw * 0.035); ctx.lineTo(X_, dh * 0.3); ctx.moveTo(X_ - dw * 0.05, dh * 0.42); ctx.lineTo(X_, dh * 0.3); ctx.lineTo(X_ + dw * 0.05, dh * 0.42); ctx.moveTo(X_ - dw * 0.06, top + dw * 0.08); ctx.lineTo(X_ + dw * 0.06, top + dw * 0.08); ctx.stroke(); }
      ctx.restore(); ctx.fillStyle = '#e84a3a'; ellipse(ctx, dx + dw / 2, dy + s * 0.01, s * 0.018, s * 0.018); ctx.fill();
      for (const [mx, my, mc] of [[0.15, 0.62, '#3a7ad8'], [0.48, 0.7, '#f2c040'], [0.3, 0.86, '#4ab04a']]) { ctx.fillStyle = mc; ellipse(ctx, a[0] + (b[0] - a[0]) * mx, a[1] + (b[1] - a[1]) * my, s * 0.02, s * 0.02); ctx.fill(); }
      ctx.fillStyle = '#fff6c8'; ctx.save(); ctx.translate(a[0] + (b[0] - a[0]) * 0.6, a[1] + (b[1] - a[1]) * 0.72); ctx.rotate(0.05); ctx.fillRect(-s * 0.08, -s * 0.07, s * 0.16, s * 0.14); ctx.restore(); }
    // the wall calendar on the back wall (right of the window): MARCH
    { const z = K.Zb - 0.001, a = cvP(C, 1.6, 1.95, z), b = cvP(C, 2.1, 1.3, z), w = b[0] - a[0], h = b[1] - a[1]; ctx.fillStyle = '#fbf8f0'; ctx.fillRect(a[0], a[1], w, h); ctx.fillStyle = '#5a8a6a'; ctx.fillRect(a[0], a[1], w, h * 0.42);
      ctx.fillStyle = '#f6e8a0'; ellipse(ctx, a[0] + w * 0.5, a[1] + h * 0.22, w * 0.16, h * 0.1); ctx.fill(); ctx.fillStyle = '#2a2a2e'; ctx.font = `800 ${h * 0.09}px Inter`; ctx.textAlign = 'center'; ctx.fillText('MARCH', a[0] + w / 2, a[1] + h * 0.52);
      ctx.fillStyle = 'rgba(40,40,46,0.55)'; for (let k = 0; k < 30; k++) { const c = k % 7, rr = Math.floor(k / 7); ctx.fillRect(a[0] + w * (0.1 + c * 0.115), a[1] + h * (0.6 + rr * 0.08), w * 0.06, h * 0.03); }
      ctx.strokeStyle = '#d83a2a'; ctx.lineWidth = Math.max(1, w * 0.02); ctx.beginPath(); ctx.arc(a[0] + w * (0.1 + 3 * 0.115) + w * 0.03, a[1] + h * (0.6 + 1 * 0.08) + h * 0.015, w * 0.06, 0, TAU); ctx.stroke(); }
    // the doorway in the right wall (to the hall, darker), where Lily runs in from
    { const z0 = 1.6, z1 = 2.5; ctx.fillStyle = '#3a2c24'; cvQuad(ctx, C, [[K.Xr, 0, z0], [K.Xr, 2.1, z0], [K.Xr, 2.1, z1], [K.Xr, 0, z1]]); ctx.fill();
      const a = cvP(C, K.Xr, 2.1, z0), b = cvP(C, K.Xr, 0, z1); ctx.fillStyle = lg(ctx, a[0], 0, b[0], 0, [[0, '#2a201a'], [1, '#5a4a3a']]); cvQuad(ctx, C, [[K.Xr, 0, z0], [K.Xr, 2.1, z0], [K.Xr, 2.1, z1], [K.Xr, 0, z1]]); ctx.fill();
      ctx.strokeStyle = '#f4ece0'; ctx.lineWidth = C.f * 0.06 / z0; cvQuad(ctx, C, [[K.Xr, 0, z0], [K.Xr, 2.1, z0], [K.Xr, 2.1, z1], [K.Xr, 0, z1]]); ctx.stroke(); }
    // the TV on a shelf on the right wall, angled into the room (its glow lights the right of the frame)
    const tvc = cvKTV(ctx, C, t, tv, o);
    // ---- the window light: shafts from the window across the room, dust in them
    if (sun > 0) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; const a = cvP(C, wx0, wy1, wz), b = cvP(C, wx1, wy0, wz), f0 = cvP(C, wx0 + 0.3, 0, 4.6), f1 = cvP(C, wx1 + 0.6, 0, 4.6);
        ctx.filter = 'blur(18px)'; ctx.fillStyle = lg(ctx, 0, a[1], 0, f0[1], [[0, col('#ffe0b0', 0.16 * sun)], [1, col('#ffe0b0', 0.02 * sun)]]);
        ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], a[1]); ctx.lineTo(f1[0], f1[1]); ctx.lineTo(f0[0], f0[1]); ctx.closePath(); ctx.fill(); ctx.filter = 'none';
        glow(ctx, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (b[0] - a[0]) * 1.1, '#fff0d0', 0.35 * sun);
        ctx.restore(); ttMotes(ctx, t, a[0], a[1], b[0] - a[0] + 120, f0[1] - a[1], 50, '#ffe8c0', 0.5 * sun, 5); }
    return tvc;
}
function cvKPlant(ctx, C, X, Y, Z, t, seed) {   // a potted herb / trailing plant
    const p = cvP(C, X, Y, Z), s = C.f / Z, r = rngFrom(seed * 13 + 1), sw = Math.sin(t * 1.1 + seed) * 0.03;
    ctx.fillStyle = ['#c8603e', '#e8e0d0', '#5a7a8a'][seed % 3]; ctx.beginPath(); ctx.moveTo(p[0] - s * 0.07, p[1] - s * 0.13); ctx.lineTo(p[0] + s * 0.07, p[1] - s * 0.13); ctx.lineTo(p[0] + s * 0.055, p[1]); ctx.lineTo(p[0] - s * 0.055, p[1]); ctx.closePath(); ctx.fill();
    for (let k = 0; k < 14; k++) { const a = -Math.PI / 2 + (r() - 0.5) * 2.4 + sw, L = s * (0.1 + r() * 0.14), x = p[0] + Math.cos(a) * L, y = p[1] - s * 0.13 + Math.sin(a) * L;
        ctx.strokeStyle = '#3a6a34'; ctx.lineWidth = Math.max(0.6, s * 0.006); ctx.beginPath(); ctx.moveTo(p[0], p[1] - s * 0.13); ctx.lineTo(x, y); ctx.stroke(); ctx.fillStyle = r() < 0.5 ? '#5a9a4a' : '#4a8a3c'; ellipse(ctx, x, y, s * 0.028, s * 0.018, a); ctx.fill(); }
}
function cvKettle(ctx, C, X, Y, Z, t, steam) {
    const p = cvP(C, X, Y, Z), s = C.f / Z;
    ctx.fillStyle = lg(ctx, p[0] - s * 0.12, 0, p[0] + s * 0.12, 0, [[0, '#8a9aa4'], [0.4, '#e8eef2'], [1, '#5a6a74']]); ctx.beginPath(); ctx.moveTo(p[0] - s * 0.11, p[1]); ctx.quadraticCurveTo(p[0] - s * 0.13, p[1] - s * 0.16, p[0] - s * 0.07, p[1] - s * 0.22); ctx.lineTo(p[0] + s * 0.07, p[1] - s * 0.22); ctx.quadraticCurveTo(p[0] + s * 0.13, p[1] - s * 0.16, p[0] + s * 0.11, p[1]); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = '#2a2a2e'; ctx.lineWidth = s * 0.018; ctx.beginPath(); ctx.arc(p[0], p[1] - s * 0.22, s * 0.07, Math.PI, 0); ctx.stroke(); ctx.fillStyle = '#2a2a2e'; ctx.fillRect(p[0] - s * 0.12, p[1] - s * 0.012, s * 0.24, s * 0.012);
    ctx.beginPath(); ctx.moveTo(p[0] + s * 0.1, p[1] - s * 0.1); ctx.lineTo(p[0] + s * 0.19, p[1] - s * 0.19); ctx.lineTo(p[0] + s * 0.17, p[1] - s * 0.2); ctx.lineTo(p[0] + s * 0.09, p[1] - s * 0.14); ctx.fillStyle = '#9aa4aa'; ctx.fill();
    ctx.fillStyle = col('#ffffff', 0.55); ctx.fillRect(p[0] - s * 0.06, p[1] - s * 0.18, s * 0.025, s * 0.14);
    if (steam > 0) ttSmoke(ctx, t, p[0] + s * 0.19, p[1] - s * 0.2, '#ffffff', 0.32 * steam, 4, 8, s * 0.9, 0.5);
}
// the TV on its shelf: returns its screen centre (for the blue light it throws on the leads)
function cvKTV(ctx, C, t, on, o) {
    const X = CVK.Xr - 0.01, z0 = 3.0, z1 = 4.15, y0 = 1.25, y1 = 1.9;
    cvBoxW(ctx, C, X - 0.3, X, 1.18, 1.22, z0 - 0.1, z1 + 0.1, '#8a5a3a', { sun: '#ffe6c0', lit: 1 });
    ctx.fillStyle = '#16181c'; cvQuad(ctx, C, [[X - 0.12, y0, z0], [X - 0.12, y1, z0], [X - 0.12, y1, z1], [X - 0.12, y0, z1]]); ctx.fill();
    ctx.save(); cvQuad(ctx, C, [[X - 0.121, y0 + 0.03, z0 + 0.03], [X - 0.121, y1 - 0.03, z0 + 0.03], [X - 0.121, y1 - 0.03, z1 - 0.03], [X - 0.121, y0 + 0.03, z1 - 0.03]]); ctx.clip();
    const a = cvP(C, X, y1, z0), b = cvP(C, X, y0, z1);
    if (on > 0) { ctx.fillStyle = col('#1a3a7a', on); ctx.fillRect(Math.min(a[0], b[0]) - 50, a[1] - 50, Math.abs(b[0] - a[0]) + 100, b[1] - a[1] + 300);
        ctx.fillStyle = col('#d8241e', on); const r0 = cvP(C, X, y0 + 0.16, z0), r1 = cvP(C, X, y0 + 0.05, z1); cvQuad(ctx, C, [[X - 0.121, y0 + 0.05, z0], [X - 0.121, y0 + 0.17, z0], [X - 0.121, y0 + 0.17, z1], [X - 0.121, y0 + 0.05, z1]]); ctx.fill();
        ctx.fillStyle = col('#ffffff', 0.08 + 0.06 * Math.sin(t * 9)); ctx.fillRect(-2000, -2000, 5000, 5000); }
    else { ctx.fillStyle = 'rgba(80,90,100,0.25)'; ctx.fillRect(-2000, -2000, 5000, 5000); }
    ctx.restore();
    return cvP(C, X - 0.12, (y0 + y1) / 2, (z0 + z1) / 2);
}
// a breakfast table in the near foreground (out of focus): orange juice, a cereal bowl, a mug of coffee
function cvTableFG(ctx, C, t, x0 = -1.4, z = 1.35) {
    const p = cvP(C, x0, 0.76, z), s = C.f / z;
    ctx.fillStyle = '#c89a6a'; ctx.beginPath(); ctx.moveTo(p[0] - s * 1.2, p[1]); ctx.lineTo(p[0] + s * 0.9, p[1]); ctx.lineTo(p[0] + s * 1.1, p[1] + s * 0.12); ctx.lineTo(p[0] - s * 1.3, p[1] + s * 0.12); ctx.closePath(); ctx.fill(); ctx.fillStyle = '#8a5a34'; ctx.fillRect(p[0] - s * 1.3, p[1] + s * 0.12, s * 2.4, s * 0.06);
    ctx.fillStyle = col('#ffb030', 0.85); ctx.fillRect(p[0] - s * 0.6, p[1] - s * 0.2, s * 0.1, s * 0.2); ctx.fillStyle = col('#ffffff', 0.35); ctx.fillRect(p[0] - s * 0.6, p[1] - s * 0.22, s * 0.1, s * 0.04);
    ctx.fillStyle = '#e8e0d0'; ctx.beginPath(); ctx.ellipse(p[0] - s * 0.1, p[1] - s * 0.05, s * 0.16, s * 0.05, 0, 0, TAU); ctx.fill(); ctx.fillStyle = '#5a8aa8'; ctx.beginPath(); ctx.ellipse(p[0] - s * 0.1, p[1] - s * 0.04, s * 0.15, s * 0.08, 0, 0, Math.PI); ctx.fill();
    ctx.fillStyle = '#d8b070'; for (let k = 0; k < 8; k++) { ellipse(ctx, p[0] - s * 0.2 + k * s * 0.028, p[1] - s * 0.05 + Math.sin(k * 2) * s * 0.012, s * 0.014, s * 0.01); ctx.fill(); }
    ctx.fillStyle = '#c8603e'; ctx.beginPath(); ctx.roundRect(p[0] + s * 0.3, p[1] - s * 0.14, s * 0.12, s * 0.14, s * 0.02); ctx.fill(); ctx.strokeStyle = '#c8603e'; ctx.lineWidth = s * 0.015; ctx.beginPath(); ctx.arc(p[0] + s * 0.44, p[1] - s * 0.08, s * 0.035, -1.2, 1.2); ctx.stroke();
    ttSmoke(ctx, t, p[0] + s * 0.36, p[1] - s * 0.15, '#ffffff', 0.2, 6, 6, s * 0.4, 0.4);
}
