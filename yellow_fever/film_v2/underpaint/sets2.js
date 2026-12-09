// a ceiling at height Hc: render as a floor seen from (Hc - eye) above into a flipped canvas
function ceil3(ctx, tex, cam, Hc, Xl, Xr, zN, zF, ppm) {
    const t = mkCanvas(ctx.canvas.width, ctx.canvas.height), tc = t.getContext('2d');
    const camF = Object.assign({}, cam, { eye: Hc - cam.eye, cy: ctx.canvas.height - cam.cy });
    floor3(tc, tex, camF, Xl, Xr, zN, zF, ppm);
    ctx.save(); ctx.translate(0, ctx.canvas.height); ctx.scale(1, -1); ctx.drawImage(t, 0, 0); ctx.restore();
}
// underpaint/sets2.js — interiors, wharf, market, hospital, graveyard, skyline
// ---------------------------------------------------------------- 3-D drawing helpers
function quad3(ctx, cam, pts, fill, o = {}) {
    const q = pts.map(p => P3(cam, p[0], p[1], p[2]));
    ctx.beginPath(); ctx.moveTo(q[0][0], q[0][1]); for (let i = 1; i < q.length; i++) ctx.lineTo(q[i][0], q[i][1]); ctx.closePath();
    if (fill) { ctx.fillStyle = Array.isArray(fill) || (typeof fill === 'string' && fill[0] === '#') ? col(fill) : fill; ctx.fill(); }
    if (o.stroke) { ctx.strokeStyle = col(o.stroke, o.sa ?? 0.6); ctx.lineWidth = o.lw || 1.5; ctx.stroke(); }
    return q;
}
function line3d(ctx, cam, a, b, color, wM, alpha = 1) {
    // a line whose width is wM metres (perspective-correct thickness)
    const pa = P3(cam, ...a), pb = P3(cam, ...b), wa = Math.max(0.8, cam.f * wM / a[2]), wb = Math.max(0.8, cam.f * wM / b[2]);
    const dx = pb[0] - pa[0], dy = pb[1] - pa[1], L = Math.hypot(dx, dy) || 1, nx = -dy / L, ny = dx / L;
    ctx.fillStyle = col(color, alpha); ctx.beginPath(); ctx.moveTo(pa[0] + nx * wa / 2, pa[1] + ny * wa / 2); ctx.lineTo(pb[0] + nx * wb / 2, pb[1] + ny * wb / 2); ctx.lineTo(pb[0] - nx * wb / 2, pb[1] - ny * wb / 2); ctx.lineTo(pa[0] - nx * wa / 2, pa[1] - ny * wa / 2); ctx.fill();
}
// an axis-aligned box; light from L = {top, left, right, front} multipliers; o.tex: pattern name overlay
function box3(ctx, cam, x0, x1, y0, y1, z0, z1, c, o = {}) {
    const L = Object.assign({ top: 0.18, front: 0, left: -0.22, right: -0.4, bottom: -0.5 }, o.light || {});
    const f = (k) => shade(c, k);
    const faces = [];
    if (x0 > 0) faces.push([[[x0, y0, z0], [x0, y1, z0], [x0, y1, z1], [x0, y0, z1]], f(L.left)]);
    if (x1 < 0) faces.push([[[x1, y0, z0], [x1, y1, z0], [x1, y1, z1], [x1, y0, z1]], f(L.right)]);
    if (y1 < cam.eye) faces.push([[[x0, y1, z0], [x1, y1, z0], [x1, y1, z1], [x0, y1, z1]], f(L.top)]);
    if (y0 > cam.eye) faces.push([[[x0, y0, z0], [x1, y0, z0], [x1, y0, z1], [x0, y0, z1]], f(L.bottom)]);
    faces.push([[[x0, y0, z0], [x1, y0, z0], [x1, y1, z0], [x0, y1, z0]], f(L.front)]);
    for (const [pts, cc] of faces) {
        const q = quad3(ctx, cam, pts, cc, { stroke: o.edge === false ? null : shadowOf(c, 0.7), sa: 0.5, lw: 1.2 });
        if (o.tex) { ctx.save(); ctx.clip(); mottleArea(ctx, Math.min(...q.map(p => p[0])), Math.min(...q.map(p => p[1])), Math.max(...q.map(p => p[0])) - Math.min(...q.map(p => p[0])) + 1, Math.max(...q.map(p => p[1])) - Math.min(...q.map(p => p[1])) + 1, o.texA ?? 0.4, 'multiply', o.tex); ctx.restore(); }
    }
}
function softShadow3(ctx, cam, x0, x1, z0, z1, a = 0.45, blur = 14, color = '20,14,20') {
    ctx.save(); ctx.filter = `blur(${blur}px)`; quad3(ctx, cam, [[x0, 0, z0], [x1, 0, z0], [x1, 0, z1], [x0, 0, z1]], `rgba(${color},${a})`); ctx.restore();
}
function plaster(w, h, o = {}) {
    const cv = mkCanvas(w, h), c = cv.getContext('2d'), rr = R(o.seed || 50);
    c.fillStyle = col(o.base || '#d8ccb4'); c.fillRect(0, 0, w, h);
    mottleArea(c, 0, 0, w, h, 0.35, 'multiply', 'mottle', 2.5); mottleArea(c, 0, 0, w, h, 0.15, 'screen', 'mottle', 1.2);
    for (let i = 0; i < (o.cracks ?? 6); i++) { let x = rr.r() * w, y = rr.r() * h; c.strokeStyle = col('#6a5a48', 0.35); c.lineWidth = 1.2; c.beginPath(); c.moveTo(x, y); for (let k = 0; k < 8; k++) { x += rr.f(-14, 14); y += rr.f(4, 18); c.lineTo(x, y); } c.stroke(); }
    for (let i = 0; i < (o.stains ?? 4); i++) { const x = rr.r() * w, y = rr.r() * h * 0.5; c.fillStyle = rg(c, x, y, 0, 160, [[0, 'rgba(120,90,50,0.18)'], [1, 'rgba(120,90,50,0)']]); c.fillRect(x - 160, y - 160, 320, 320); }
    if (o.wainscot) { const wy = h - o.wainscot; c.fillStyle = col(o.wc || '#5a4a3a'); c.fillRect(0, wy, w, o.wainscot); for (let x = 0; x < w; x += 140) { c.fillStyle = col(shade(o.wc || '#5a4a3a', -0.25)); c.fillRect(x + 12, wy + 18, 116, o.wainscot - 36); c.fillStyle = col(shade(o.wc || '#5a4a3a', 0.08)); c.fillRect(x + 16, wy + 22, 108, o.wainscot - 44); } c.fillStyle = col(shade(o.wc || '#5a4a3a', 0.2)); c.fillRect(0, wy - 8, w, 10); mottleArea(c, 0, wy, w, o.wainscot, 0.4); }
    return cv;
}
// ================================================================ HOME (the Wrens' room: bed, hearth, table, window)
// variant: day | night | morning | relapse
function setHome(variant = 'day') {
    const v = variant, night = v === 'night' || v === 'relapse';
    const cam = { cx: BW * 0.6, cy: BH * 0.43, f: 1500, eye: 1.35 };
    const PP = 120;   // elevation pixels per metre for the walls
    const layers = {};
    const roomZ = 5.6, XL = -2.7, XR = 3.0, Hc = 2.7;
    // ---- room shell: floor, back wall (window + hearth), left wall (bed wall), right wall edge, ceiling beams
    {
        const cv = mkCanvas(BW, BH), c = cv.getContext('2d');
        // floor boards along Z
        const fl = planks(1200, 1600, { seed: 61, base: '#6a4e36', pw: 40 });
        floor3(c, fl, cam, XL, XR, 0.8, roomZ, 140);
        // a rag rug by the bed
        { c.save(); const q = quad3(c, cam, [[-1.1, 0.005, 2.3], [0.5, 0.005, 2.3], [0.5, 0.005, 3.6], [-1.1, 0.005, 3.6]], '#7a3a30'); c.clip(); for (let i = 0; i < 14; i++) { quad3(c, cam, [[-1.1, 0.01, 2.3 + i * 0.095], [0.5, 0.01, 2.3 + i * 0.095], [0.5, 0.01, 2.345 + i * 0.095], [-1.1, 0.01, 2.345 + i * 0.095]], ['#a85a3a', '#4a5a6a', '#c8a868', '#6a3a2a'][i % 4]); } mottleArea(c, 0, 0, BW, BH, 0.4, 'multiply', 'weave'); c.restore(); }
        // back wall: plaster with wainscot, the window (right) and the hearth (centre-left)
        const bw = Math.round((XR - XL) * PP), bh = Math.round(Hc * PP);
        const back = plaster(bw, bh, { seed: 62, wainscot: 0.9 * PP, base: '#d4c6aa', wc: '#5a4634' });
        { const b = back.getContext('2d');
          // hearth: brick surround, iron crane, kettle, the fire opening
          const hx = 0.9 * PP, hw = 1.5 * PP, hh = 1.25 * PP;
          b.fillStyle = col('#2a1e18'); b.fillRect(hx - 30, bh - hh - 40, hw + 60, hh + 40);
          brickWall(b, hx - 30, bh - hh - 50, hw + 60, hh + 50, { seed: 63, base: '#8a4434', bh: 9, soot: 3, patches: 0 });
          b.fillStyle = col('#140c08'); b.beginPath(); b.moveTo(hx, bh); b.lineTo(hx, bh - hh + 20); b.quadraticCurveTo(hx + hw / 2, bh - hh - 10, hx + hw, bh - hh + 20); b.lineTo(hx + hw, bh); b.fill();
          b.fillStyle = rg(b, hx + hw / 2, bh - 20, 0, hw * 0.7, [[0, night ? 'rgba(255,140,50,0.0)' : 'rgba(120,60,30,0.5)'], [1, 'rgba(0,0,0,0)']]); b.fillRect(hx, bh - hh, hw, hh);
          // mantel shelf with candlesticks, a clock, crockery
          b.fillStyle = col('#4a3424'); b.fillRect(hx - 50, bh - hh - 60, hw + 100, 18); b.fillStyle = col('#000', 0.3); b.fillRect(hx - 50, bh - hh - 42, hw + 100, 8);
          for (const [px, kind] of [[hx - 20, 'stick'], [hx + 40, 'jug'], [hx + hw / 2, 'clock'], [hx + hw - 50, 'plate'], [hx + hw + 20, 'stick']]) {
              const py = bh - hh - 60;
              if (kind === 'stick') { b.fillStyle = col('#b8984a'); b.fillRect(px - 4, py - 40, 8, 40); b.fillRect(px - 12, py - 6, 24, 6); b.fillStyle = col('#efe6cc'); b.fillRect(px - 4, py - 70, 8, 30); }
              if (kind === 'jug') { b.fillStyle = col('#3a5a7a'); b.beginPath(); b.ellipse(px, py - 22, 16, 22, 0, 0, TAU); b.fill(); b.fillStyle = col('#e8e0d0', 0.6); b.fillRect(px - 10, py - 30, 20, 4); }
              if (kind === 'clock') { b.fillStyle = col('#3a2618'); b.fillRect(px - 24, py - 70, 48, 70); b.fillStyle = col('#e8dcc0'); b.beginPath(); b.arc(px, py - 44, 16, 0, TAU); b.fill(); b.strokeStyle = col('#2a1a10'); b.lineWidth = 2; b.beginPath(); b.moveTo(px, py - 44); b.lineTo(px, py - 56); b.moveTo(px, py - 44); b.lineTo(px + 8, py - 40); b.stroke(); }
              if (kind === 'plate') { b.fillStyle = col('#e8e4dc'); b.beginPath(); b.ellipse(px, py - 26, 24, 24, 0, 0, TAU); b.fill(); b.strokeStyle = col('#3a5a8a'); b.lineWidth = 3; b.beginPath(); b.arc(px, py - 26, 17, 0, TAU); b.stroke(); }
          }
          // iron crane + kettle in the hearth
          b.strokeStyle = col('#1a1412'); b.lineWidth = 6; b.beginPath(); b.moveTo(hx + 18, bh - hh + 30); b.lineTo(hx + 18, bh - 30); b.moveTo(hx + 18, bh - hh + 50); b.lineTo(hx + hw * 0.55, bh - hh + 50); b.lineTo(hx + hw * 0.55, bh - hh + 80); b.stroke();
          b.fillStyle = col('#1e1a18'); b.beginPath(); b.ellipse(hx + hw * 0.55, bh - hh + 112, 34, 28, 0, 0, TAU); b.fill(); b.fillRect(hx + hw * 0.55 - 26, bh - hh + 84, 52, 8);
          // andirons + logs
          for (const lx of [hx + 40, hx + hw - 40]) { b.fillStyle = col('#1a1412'); b.fillRect(lx - 4, bh - 40, 8, 40); b.beginPath(); b.arc(lx, bh - 44, 9, 0, TAU); b.fill(); }
          b.fillStyle = col('#3a2818'); b.save(); b.translate(hx + hw / 2, bh - 22); b.rotate(-0.08); b.fillRect(-hw * 0.4, -10, hw * 0.8, 20); b.rotate(0.2); b.fillRect(-hw * 0.35, -26, hw * 0.7, 18); b.restore();
          // the window on the back wall (right): 9-over-9 sash, deep reveal, view outside
          const wx = bw - 2.0 * PP, wy = bh - 2.45 * PP, ww = 1.05 * PP, wh = 1.55 * PP;
          b.fillStyle = col('#b8a888'); b.fillRect(wx - 16, wy - 16, ww + 32, wh + 40);
          const view = mkCanvas(ww, wh), vc = view.getContext('2d');
          sky(vc, ww, wh, night ? { top: '#0e1428', mid: '#1e2a48', bot: '#3a3a58', clouds: 1, cloud: '#4a4a6a', cloudSh: '#1a1a30', seed: 70 } : v === 'morning' ? { top: '#8ab0d0', mid: '#d8d0b8', bot: '#f8d8a0', clouds: 2, seed: 71, cloudScale: 0.3 } : { top: '#6a90b8', mid: '#a8c0d0', bot: '#e8dcc0', clouds: 2, seed: 72, cloudScale: 0.3 });
          const roofs = houseRow([{ w: 280, floors: 3, seed: 81, lit: night ? 0.7 : 0 }, { w: 300, floors: 3, seed: 82, lit: night ? 0.7 : 0 }, { w: 260, floors: 3, seed: 83, lit: night ? 0.7 : 0 }], { h: 1300 });
          vc.drawImage(roofs, -40, wh * 0.35 - 300, roofs.width * 0.42, roofs.height * 0.42);
          if (night) { vc.fillStyle = col('#0a0e20', 0.55); vc.fillRect(0, 0, ww, wh); }
          b.drawImage(view, wx, wy);
          sashWindow(b, wx, wy, ww, wh, { seed: 64, cols: 3, rowsEach: 3, reflect: 0.15, frame: '#e4dccb', stone: '#c8bca4' });
          // the window's deep sill and a curtain
          b.fillStyle = col('#c8b898'); b.fillRect(wx - 26, wy + wh, ww + 52, 22);
          b.fillStyle = col(night ? '#6a4a4a' : '#a85a48', 0.95); b.beginPath(); b.moveTo(wx - 34, wy - 26); b.lineTo(wx + 10, wy - 26); b.quadraticCurveTo(wx + 2, wy + wh * 0.5, wx + 18, wy + wh + 30); b.lineTo(wx - 40, wy + wh + 30); b.fill();
          for (let i = 0; i < 4; i++) taperCurve(b, [wx - 28 + i * 10, wy - 20], [wx - 30 + i * 12, wy + wh * 0.5], [wx - 30 + i * 13, wy + wh + 26], 3, 1, '#4a2420', 0.5);
          // a framed sampler and a hanging shelf
          b.fillStyle = col('#3a2a1e'); b.fillRect(bw * 0.58, bh * 0.2, 0.55 * PP, 0.42 * PP); b.fillStyle = col('#e8dcc0'); b.fillRect(bw * 0.58 + 8, bh * 0.2 + 8, 0.55 * PP - 16, 0.42 * PP - 16);
          b.fillStyle = col('#8a3a30'); b.font = '600 12px Cinzel, serif'; b.textAlign = 'center'; b.fillText('HOME', bw * 0.58 + 0.275 * PP, bh * 0.2 + 30); for (let i = 0; i < 6; i++) { b.fillStyle = col(['#3a6a4a', '#8a3a30', '#3a4a7a'][i % 3]); b.fillRect(bw * 0.58 + 14 + i * 8, bh * 0.2 + 40, 5, 5); }
          mottleArea(b, 0, 0, bw, bh, 0.15);
          // floor shadow along the base
          vgrad(b, 0, bh - 40, bw, 40, [[0, 'rgba(0,0,0,0)'], [1, 'rgba(20,10,5,0.4)']]);
        }
        front3(c, back, cam, XL, roomZ, PP);
        // left wall (receding): plaster + wainscot, a door with a peg rail and hanging clothes
        const lwW = Math.round((roomZ - 0.5) * PP);
        const lw = plaster(lwW, bh, { seed: 65, wainscot: 0.9 * PP, base: '#cfc0a2', wc: '#5a4634' });
        { const b = lw.getContext('2d');
          // peg rail with a cloak, a hat, a bonnet
          b.fillStyle = col('#4a3424'); b.fillRect(lwW * 0.55, bh * 0.36, lwW * 0.4, 12);
          for (let i = 0; i < 5; i++) { const px = lwW * 0.58 + i * lwW * 0.08; b.fillStyle = col('#3a2618'); b.fillRect(px - 4, bh * 0.36 + 10, 8, 14); }
          b.fillStyle = col('#3a4a5a'); b.beginPath(); b.moveTo(lwW * 0.6, bh * 0.38); b.quadraticCurveTo(lwW * 0.56, bh * 0.6, lwW * 0.58, bh * 0.75); b.lineTo(lwW * 0.7, bh * 0.75); b.quadraticCurveTo(lwW * 0.68, bh * 0.55, lwW * 0.64, bh * 0.38); b.fill();
          b.fillStyle = col('#2a2420'); b.beginPath(); b.ellipse(lwW * 0.82, bh * 0.4, 46, 16, 0, 0, TAU); b.fill(); b.fillRect(lwW * 0.82 - 26, bh * 0.4 - 36, 52, 36);
          // the door toward the stair (near end)
          b.fillStyle = col('#3a2a1e'); b.fillRect(lwW * 0.12, bh - 2.1 * PP, 0.9 * PP, 2.1 * PP);
          b.fillStyle = col('#5a4030'); b.fillRect(lwW * 0.12 + 10, bh - 2.1 * PP + 10, 0.9 * PP - 20, 2.1 * PP - 10);
          for (let i = 0; i < 4; i++) { b.fillStyle = col('#4a3424'); b.fillRect(lwW * 0.12 + 14 + i * (0.9 * PP - 28) / 4, bh - 2.1 * PP + 14, 3, 2.1 * PP - 20); }
          b.fillStyle = col('#1a1412'); b.fillRect(lwW * 0.12 + 0.9 * PP - 30, bh - 1.1 * PP, 18, 6);
          mottleArea(b, 0, 0, lwW, bh, 0.2);
        }
        wall3(c, lw, cam, XL, 0.5, PP);
        // right wall: a sliver with a cupboard
        const rwW = Math.round((roomZ - 0.5) * PP);
        const rw = plaster(rwW, bh, { seed: 66, wainscot: 0.9 * PP, base: '#c8b898', wc: '#4a3a2c' });
        wall3(c, rw, cam, XR, 0.5, PP);
        // ceiling: plaster with heavy beams running across (X), receding in Z
        { const ce = plaster(800, 1000, { seed: 67, base: '#b8a888' }); const cc = mkCanvas(BW, BH), x = cc.getContext('2d');
          // draw the ceiling as an upside-down floor
          ceil3(x, ce, cam, Hc, XL, XR, 0.6, roomZ, 100);
          for (let z = 1.6; z < roomZ; z += 1.15) box3(x, cam, XL, XR, Hc - 0.24, Hc, z, z + 0.22, '#3a2a1e', { light: { bottom: -0.1, front: 0.05 }, tex: 'mottle' });
          x.globalCompositeOperation = 'multiply'; x.fillStyle = 'rgba(80,60,50,0.5)'; x.fillRect(0, 0, BW, BH);
          c.drawImage(cc, 0, 0); }
        // corner shading (ambient occlusion)
        c.save(); c.globalCompositeOperation = 'multiply'; c.filter = 'blur(20px)'; c.strokeStyle = 'rgba(40,25,20,0.55)'; c.lineWidth = 50;
        for (const [a, b] of [[[XL, 0, roomZ], [XL, Hc, roomZ]], [[XR, 0, roomZ], [XR, Hc, roomZ]], [[XL, 0, 0.8], [XL, 0, roomZ]], [[XL, 0, roomZ], [XR, 0, roomZ]], [[XR, 0, 0.8], [XR, 0, roomZ]]]) { const pa = P3(cam, ...a), pb = P3(cam, ...b); c.beginPath(); c.moveTo(...pa); c.lineTo(...pb); c.stroke(); }
        c.restore();
        // sunlight patch from the window onto the floor (day/morning)
        if (!night) {
            c.save(); c.globalCompositeOperation = 'screen'; c.filter = 'blur(6px)';
            const wx0 = XR - 2.0, wx1 = wx0 + 1.05, dz = v === 'morning' ? 2.6 : 1.8, dx = -1.2;
            const pts = [[wx0 + dx, 0.01, roomZ - dz], [wx1 + dx, 0.01, roomZ - dz], [wx1 + dx * 0.3, 0.01, roomZ - 0.2], [wx0 + dx * 0.3, 0.01, roomZ - 0.2]];
            quad3(c, cam, pts, v === 'morning' ? 'rgba(255,200,120,0.55)' : 'rgba(255,220,160,0.42)'); c.restore();
        }
        layers.room = cv;
    }
    // ---- furniture: the bed (left), the table & chairs (right), a washstand, a chest
    {
        const cv = mkCanvas(BW, BH), c = cv.getContext('2d');
        // the bed: four posts, headboard against the left wall, rope bed with quilt
        const bx0 = XL + 0.05, bx1 = XL + 1.55, bz0 = 2.5, bz1 = 4.6;
        softShadow3(c, cam, bx0, bx1 + 0.2, bz0 - 0.1, bz1 + 0.1, 0.55, 16);
        box3(c, cam, bx0, bx1, 0.25, 0.42, bz0, bz1, '#5a3e2a', { tex: 'mottle' });                                     // frame
        box3(c, cam, bx0 + 0.04, bx1 - 0.04, 0.42, 0.62, bz0 + 0.05, bz1 - 0.05, '#d8ccb4', { light: { top: 0.12 } });   // tick
        // quilt over the top with a drape over the foot side (toward camera = bz0) and the right side
        { const qc = '#8a3a30'; quad3(c, cam, [[bx0 + 0.02, 0.64, bz0 + 0.35], [bx1 + 0.03, 0.64, bz0 + 0.35], [bx1 + 0.03, 0.64, bz1 - 0.05], [bx0 + 0.02, 0.64, bz1 - 0.05]], qc);
          quad3(c, cam, [[bx1 + 0.03, 0.64, bz0 + 0.35], [bx1 + 0.06, 0.3, bz0 + 0.35], [bx1 + 0.06, 0.3, bz1 - 0.05], [bx1 + 0.03, 0.64, bz1 - 0.05]], shade(qc, -0.3));
          quad3(c, cam, [[bx0 + 0.02, 0.64, bz0 + 0.35], [bx1 + 0.03, 0.64, bz0 + 0.35], [bx1 + 0.03, 0.42, bz0 + 0.32], [bx0 + 0.02, 0.42, bz0 + 0.32]], shade(qc, -0.1));
          // patchwork squares + folds
          for (let i = 0; i < 5; i++) for (let j = 0; j < 5; j++) if ((i + j) % 2) quad3(c, cam, [[bx0 + 0.05 + i * 0.29, 0.645, bz0 + 0.4 + j * 0.27], [bx0 + 0.3 + i * 0.29, 0.645, bz0 + 0.4 + j * 0.27], [bx0 + 0.3 + i * 0.29, 0.645, bz0 + 0.62 + j * 0.27], [bx0 + 0.05 + i * 0.29, 0.645, bz0 + 0.62 + j * 0.27]], ['#c8a868', '#4a5a6a', '#e0d4bc', '#6a3a2a'][(i * 3 + j) % 4]);
          c.save(); c.globalAlpha = 0.5; for (let k = 0; k < 5; k++) line3d(c, cam, [bx0 + 0.2 + k * 0.28, 0.66, bz0 + 0.4], [bx0 + 0.1 + k * 0.3, 0.66, bz1 - 0.2], '#2a1410', 0.012); c.restore();
          mottleArea(c, 0, 0, BW, BH, 0.0); }
        // pillows at the head (bz1)
        for (const px of [bx0 + 0.35, bx0 + 1.05]) { const p = P3(cam, px, 0.72, bz1 - 0.3), s = cam.f / (bz1 - 0.3); c.fillStyle = col('#ece4d4'); c.beginPath(); c.ellipse(p[0], p[1], 0.3 * s, 0.11 * s, 0, 0, TAU); c.fill(); c.fillStyle = col('#b8ac98', 0.6); c.beginPath(); c.ellipse(p[0] + 0.05 * s, p[1] + 0.04 * s, 0.24 * s, 0.05 * s, 0, 0, TAU); c.fill(); }
        // headboard + posts
        box3(c, cam, bx0, bx1, 0.4, 1.25, bz1 - 0.06, bz1, '#4a3222', { tex: 'mottle' });
        for (const [px, pz, ph] of [[bx0, bz0, 0.95], [bx1 - 0.08, bz0, 0.95], [bx0, bz1 - 0.08, 1.35], [bx1 - 0.08, bz1 - 0.08, 1.35]]) box3(c, cam, px, px + 0.08, 0, ph, pz, pz + 0.08, '#4a3222', { tex: 'mottle' });
        // a chest at the foot of the bed
        softShadow3(c, cam, bx0 + 0.2, bx0 + 1.2, bz0 - 0.65, bz0 - 0.1, 0.5, 10);
        box3(c, cam, bx0 + 0.2, bx0 + 1.2, 0, 0.5, bz0 - 0.62, bz0 - 0.12, '#6a4a2e', { tex: 'mottle' });
        line3d(c, cam, [bx0 + 0.2, 0.42, bz0 - 0.62], [bx0 + 1.2, 0.42, bz0 - 0.62], '#2a1e14', 0.03);
        // the table (right, by the window) with a cloth, bowls, bread, a candlestick, a jug
        const tx0 = 0.55, tx1 = 1.95, tz0 = 3.6, tz1 = 4.5, th = 0.74;
        softShadow3(c, cam, tx0, tx1 + 0.3, tz0, tz1 + 0.1, 0.5, 18);
        for (const [lx, lz] of [[tx0 + 0.05, tz0 + 0.05], [tx1 - 0.1, tz0 + 0.05], [tx0 + 0.05, tz1 - 0.1], [tx1 - 0.1, tz1 - 0.1]]) box3(c, cam, lx, lx + 0.06, 0, th, lz, lz + 0.06, '#4a3424');
        box3(c, cam, tx0 - 0.05, tx1 + 0.05, th, th + 0.05, tz0 - 0.05, tz1 + 0.05, '#6a4a30', { tex: 'mottle' });
        quad3(c, cam, [[tx0 + 0.2, th + 0.052, tz0 - 0.06], [tx1 - 0.2, th + 0.052, tz0 - 0.06], [tx1 - 0.2, th + 0.052, tz1], [tx0 + 0.2, th + 0.052, tz1]], '#e4dcc8');
        quad3(c, cam, [[tx0 + 0.2, th + 0.05, tz0 - 0.06], [tx1 - 0.2, th + 0.05, tz0 - 0.06], [tx1 - 0.22, th - 0.25, tz0 - 0.08], [tx0 + 0.22, th - 0.25, tz0 - 0.08]], '#d0c6b0');
        const onT = (x, z) => P3(cam, x, th + 0.05, z), sT = z => cam.f / z;
        { const p = onT(1.0, 3.9), s = sT(3.9); c.fillStyle = col('#e8e0d0'); c.beginPath(); c.ellipse(p[0], p[1], 0.13 * s, 0.035 * s, 0, 0, TAU); c.fill(); c.fillStyle = col('#8a5a2a'); c.beginPath(); c.ellipse(p[0], p[1] - 2, 0.09 * s, 0.022 * s, 0, 0, TAU); c.fill(); }
        { const p = onT(1.5, 3.95), s = sT(3.95); c.fillStyle = col('#c08848'); c.beginPath(); c.ellipse(p[0], p[1] - 0.05 * s, 0.17 * s, 0.07 * s, 0, 0, TAU); c.fill(); c.strokeStyle = col('#7a4a22'); c.lineWidth = 2; for (let i = -1; i <= 1; i++) { c.beginPath(); c.moveTo(p[0] + i * 0.06 * s - 4, p[1] - 0.09 * s); c.lineTo(p[0] + i * 0.06 * s + 4, p[1] - 0.02 * s); c.stroke(); } }
        { const p = onT(0.75, 4.3), s = sT(4.3); c.fillStyle = col('#5a6a7a'); c.beginPath(); c.moveTo(p[0] - 0.06 * s, p[1]); c.quadraticCurveTo(p[0] - 0.1 * s, p[1] - 0.15 * s, p[0] - 0.04 * s, p[1] - 0.24 * s); c.lineTo(p[0] + 0.04 * s, p[1] - 0.24 * s); c.quadraticCurveTo(p[0] + 0.1 * s, p[1] - 0.15 * s, p[0] + 0.06 * s, p[1]); c.fill(); c.fillStyle = col('#ffffff', 0.3); c.fillRect(p[0] - 0.04 * s, p[1] - 0.2 * s, 0.015 * s, 0.14 * s); }
        { const p = onT(1.75, 4.35), s = sT(4.35); c.fillStyle = col('#b8984a'); c.fillRect(p[0] - 0.015 * s, p[1] - 0.18 * s, 0.03 * s, 0.18 * s); c.beginPath(); c.ellipse(p[0], p[1], 0.06 * s, 0.015 * s, 0, 0, TAU); c.fill(); c.fillStyle = col('#efe6cc'); c.fillRect(p[0] - 0.012 * s, p[1] - 0.3 * s, 0.024 * s, 0.12 * s); }
        // two Windsor chairs
        for (const [cx, cz, back] of [[tx1 + 0.33, 3.9, 1], [tx0 - 0.33, 4.2, -1]]) {
            softShadow3(c, cam, cx - 0.22, cx + 0.22, cz - 0.2, cz + 0.22, 0.45, 8);
            for (const [lx, lz] of [[-0.18, -0.16], [0.16, -0.16], [-0.18, 0.18], [0.16, 0.18]]) line3d(c, cam, [cx + lx, 0, cz + lz], [cx + lx * 0.85, 0.45, cz + lz * 0.85], '#4a3424', 0.03);
            box3(c, cam, cx - 0.22, cx + 0.22, 0.44, 0.48, cz - 0.2, cz + 0.22, '#6a4a30');
            for (let i = 0; i < 7; i++) { const a = (i / 6 - 0.5) * 2.2, px = cx + back * 0.2 + Math.sin(a) * 0.02, pz = cz + Math.cos(a) * 0.0 + (i / 6 - 0.5) * 0.4; line3d(c, cam, [cx + back * 0.2, 0.48, cz + (i / 6 - 0.5) * 0.36], [cx + back * 0.24, 1.0, cz + (i / 6 - 0.5) * 0.44], '#4a3424', 0.016); }
            line3d(c, cam, [cx + back * 0.24, 1.0, cz - 0.24], [cx + back * 0.24, 1.0, cz + 0.24], '#5a3e28', 0.05);
        }
        // washstand with basin + pitcher near the window
        { const wx = 2.3, wz = 5.0; box3(c, cam, wx, wx + 0.6, 0, 0.78, wz, wz + 0.45, '#5a4030', { tex: 'mottle' }); const p = P3(cam, wx + 0.3, 0.8, wz + 0.2), s = cam.f / (wz + 0.2); c.fillStyle = col('#e8e4dc'); c.beginPath(); c.ellipse(p[0], p[1], 0.22 * s, 0.05 * s, 0, 0, TAU); c.fill(); c.fillStyle = col('#dcd8d0'); c.beginPath(); c.moveTo(p[0] - 0.06 * s, p[1]); c.lineTo(p[0] - 0.08 * s, p[1] - 0.25 * s); c.lineTo(p[0] + 0.06 * s, p[1] - 0.25 * s); c.lineTo(p[0] + 0.05 * s, p[1]); c.fill(); }
        // drying herbs and onions hanging from the beams; an iron lantern on a hook
        { const rr = R(91); for (const [hx, hz] of [[-0.9, 2.75], [-0.4, 2.75], [0.2, 2.75], [1.2, 3.9], [1.6, 3.9], [-1.6, 3.9]]) {
            const top = P3(cam, hx, Hc - 0.24, hz), s = cam.f / hz, len = rr.f(0.35, 0.6) * s;
            c.strokeStyle = col('#3a2a1e'); c.lineWidth = Math.max(1, 0.01 * s); c.beginPath(); c.moveTo(top[0], top[1]); c.lineTo(top[0], top[1] + len * 0.3); c.stroke();
            const kind = hx === 0.2 || hx === 1.6 ? 'onion' : 'herb';
            if (kind === 'herb') { for (let k = 0; k < 14; k++) { const a = rr.f(-0.35, 0.35); taperCurve(c, [top[0], top[1] + len * 0.3], [top[0] + Math.sin(a) * len * 0.3, top[1] + len * 0.65], [top[0] + Math.sin(a) * len * 0.55, top[1] + len * rr.f(0.85, 1.05)], 0.03 * s, 0.006 * s, rr.pick(['#5a6a3a', '#7a7a4a', '#4a5a2e', '#8a7a4a']), 0.95); } c.fillStyle = col('#8a4a2a'); c.fillRect(top[0] - 0.02 * s, top[1] + len * 0.28, 0.04 * s, 0.03 * s); }
            else { for (let k = 0; k < 6; k++) { const oy = top[1] + len * (0.35 + k * 0.11), ox = top[0] + (k % 2 ? 0.03 : -0.03) * s; c.fillStyle = col(rr.pick(['#b8783a', '#c88a48', '#a86a30'])); c.beginPath(); c.ellipse(ox, oy, 0.045 * s, 0.05 * s, 0, 0, TAU); c.fill(); c.fillStyle = col('#fff0d0', 0.3); c.beginPath(); c.ellipse(ox - 0.012 * s, oy - 0.015 * s, 0.015 * s, 0.02 * s, 0, 0, TAU); c.fill(); } }
          }
          const lp = P3(cam, 0.6, Hc - 0.7, 3.0), s = cam.f / 3.0; c.strokeStyle = col('#1a1412'); c.lineWidth = 0.012 * s; c.beginPath(); c.moveTo(lp[0], lp[1] - 0.46 * s); c.lineTo(lp[0], lp[1] - 0.12 * s); c.stroke();
          c.fillStyle = col('#2a2420'); c.beginPath(); c.moveTo(lp[0] - 0.09 * s, lp[1] - 0.12 * s); c.lineTo(lp[0] + 0.09 * s, lp[1] - 0.12 * s); c.lineTo(lp[0], lp[1] - 0.2 * s); c.fill();
          c.fillStyle = col(night ? '#f0b060' : '#6a6a6a', night ? 0.95 : 0.7); c.fillRect(lp[0] - 0.07 * s, lp[1] - 0.12 * s, 0.14 * s, 0.2 * s); c.strokeStyle = col('#1a1412'); c.lineWidth = 0.01 * s; c.strokeRect(lp[0] - 0.07 * s, lp[1] - 0.12 * s, 0.14 * s, 0.2 * s); c.beginPath(); c.moveTo(lp[0], lp[1] - 0.12 * s); c.lineTo(lp[0], lp[1] + 0.08 * s); c.stroke(); }
        layers.furn = cv;
    }
    if (!night) {
        const cv = mkCanvas(BW, BH), c = cv.getContext('2d');
        const w0 = P3(cam, XR - 2.0, Hc - 0.55, roomZ), w1 = P3(cam, XR - 0.95, Hc - 0.55 - 1.55, roomZ);
        const f0 = P3(cam, XR - 2.0 - 1.4, 0, roomZ - 2.2), f1 = P3(cam, XR - 0.95 - 0.5, 0, roomZ - 0.4);
        c.filter = 'blur(18px)';
        c.fillStyle = lg(c, w0[0], w0[1], f0[0], f0[1], [[0, v === 'morning' ? 'rgba(255,210,140,0.32)' : 'rgba(255,236,190,0.22)'], [1, 'rgba(255,220,160,0)']]);
        c.beginPath(); c.moveTo(w0[0], w0[1]); c.lineTo(w1[0], w0[1]); c.lineTo(f1[0], f1[1]); c.lineTo(f0[0], f0[1]); c.closePath(); c.fill();
        layers.shaft = cv;
    }
    // ---- grade the whole set per variant
    for (const k in layers) {
        if (k === 'shaft') continue;
        const c = layers[k].getContext('2d'), keep = mkCanvas(BW, BH); keep.getContext('2d').drawImage(layers[k], 0, 0);
        c.save(); c.globalCompositeOperation = 'source-atop';
        if (v === 'night' || v === 'relapse') { c.globalCompositeOperation = 'multiply'; c.fillStyle = v === 'relapse' ? 'rgba(70,80,110,1)' : 'rgba(60,70,110,1)'; c.fillRect(0, 0, BW, BH); }
        else if (v === 'morning') { c.globalCompositeOperation = 'soft-light'; c.fillStyle = 'rgba(255,190,120,0.5)'; c.fillRect(0, 0, BW, BH); }
        else { c.globalCompositeOperation = 'soft-light'; c.fillStyle = 'rgba(255,210,150,0.3)'; c.fillRect(0, 0, BW, BH); }
        c.restore();
        if (k === 'room') { c.save(); c.globalCompositeOperation = 'multiply'; c.fillStyle = rg(c, BW * 0.62, BH * 0.42, BH * 0.15, BH * 0.7, [[0, 'rgba(255,255,255,1)'], [1, night ? 'rgba(40,40,60,1)' : 'rgba(110,80,70,1)']]); c.fillRect(0, 0, BW, BH); c.restore(); }
        c.save(); c.globalCompositeOperation = 'destination-in'; c.drawImage(keep, 0, 0); c.restore();
    }
    return { layers, meta: { cam, bed: { x0: XL + 0.05, x1: XL + 1.55, z0: 2.5, z1: 4.6, top: 0.64 }, table: { x0: 0.55, x1: 1.95, z0: 3.6, z1: 4.5, h: 0.74 }, hearth: { x: XL + 0.9 + 0.75, z: roomZ }, window: { x0: XR - 2.0, x1: XR - 0.95, y0: 3.0 - 2.45, y1: 3.0 - 2.45 + 1.55, z: roomZ } } };
}

// ================================================================ WHARF (Delaware riverfront, Water Street wharves)
function setWharf(variant = 'day') {
    const cam = { cx: BW * 0.4, cy: BH * 0.6, f: 1150, eye: 1.6 };
    const haze = '#d8d4c4', zf = 70, layers = {}, hz = P3(cam, 0, 0, 1e6)[1];
    // ---- far: sky, the Jersey shore, distant shipping
    {
        const cv = mkCanvas(BW, BH), c = cv.getContext('2d');
        sky(c, BW, hz + 30, { top: '#4a78a8', mid: '#9ab8cc', bot: '#f0e0c0', sun: [BW * 0.15, hz * 0.3], sunC: '#fff2d0', clouds: 8, seed: 31, cloudScale: 1.1 });
        // far shore: low wooded line + a few roofs
        const rr = R(33); c.fillStyle = col('#7a8a7a'); c.beginPath(); c.moveTo(0, hz + 2); for (let x = 0; x <= BW; x += 20) c.lineTo(x, hz - 10 - Math.abs(noise1(x / 90, 3)) * 18 - (x > BW * 0.6 ? 6 : 0)); c.lineTo(BW, hz + 2); c.fill();
        c.fillStyle = col('#a8b0a4', 0.6); c.fillRect(0, hz - 6, BW, 8);
        // distant ships
        for (let i = 0; i < 5; i++) { const sx = BW * rr.f(0.45, 1.0), s = rr.f(0.5, 1.0), sy = hz + 4; c.fillStyle = col('#5a5a5a', 0.7); c.beginPath(); c.moveTo(sx - 40 * s, sy - 8 * s); c.lineTo(sx + 40 * s, sy - 8 * s); c.lineTo(sx + 30 * s, sy); c.lineTo(sx - 30 * s, sy); c.fill(); c.fillRect(sx - 1, sy - 90 * s, 2, 82 * s); c.fillRect(sx + 18 * s, sy - 70 * s, 2, 62 * s); c.fillStyle = col('#e8e0d0', 0.6); c.fillRect(sx - 16 * s, sy - 80 * s, 30 * s, 22 * s); c.fillRect(sx - 14 * s, sy - 54 * s, 28 * s, 20 * s); }
        layers.far = cv;
    }
    // ---- the wharf, the river, the warehouses (left), the ship (right)
    {
        const cv = mkCanvas(BW, BH), c = cv.getContext('2d');
        // water (0.9 m below the wharf deck)
        const wt = mkCanvas(1000, 1000), wc = wt.getContext('2d'); { const rr = R(34); wc.fillStyle = col('#3a5a64'); wc.fillRect(0, 0, 1000, 1000); for (let i = 0; i < 900; i++) { const x = rr.r() * 1000, y = rr.r() * 1000, l = rr.f(20, 90); wc.strokeStyle = col(rr.ch(0.5) ? '#8aa8b0' : '#1e343c', rr.f(0.2, 0.6)); wc.lineWidth = rr.f(1.5, 4); wc.beginPath(); wc.moveTo(x, y); wc.quadraticCurveTo(x + l / 2, y - 3, x + l, y); wc.stroke(); } mottleArea(wc, 0, 0, 1000, 1000, 0.4); }
        const camW = Object.assign({}, cam, { eye: cam.eye + 0.9 });
        floor3(c, wt, camW, 3.6, 400, 3, 1500, 60, { haze, zf: 140 });
        // sky reflection gradient on the water
        c.save(); c.globalCompositeOperation = 'screen'; c.fillStyle = lg(c, 0, hz, 0, BH, [[0, 'rgba(240,224,192,0.55)'], [0.3, 'rgba(160,190,210,0.15)'], [1, 'rgba(0,0,0,0)']]); c.fillRect(P3(cam, 3.6, 0, 3)[0], hz, BW, BH - hz); c.restore();
        // wharf deck planks
        const pl = planks(1100, 1600, { seed: 35, base: '#7a6248', pw: 44 });
        floor3(c, pl, cam, -7.2, 3.6, 1.0, 160, 110, { haze, zf });
        // the wharf edge (cap log + face) along x = 3.6
        for (let k = 0; k < 80; k++) { const z0 = 1.0 * Math.pow(160, k / 80), z1 = 1.0 * Math.pow(160, (k + 1) / 80); quad3(c, cam, [[3.6, 0, z0], [3.6, -0.9, z0], [3.6, -0.9, z1], [3.6, 0, z1]], '#3a2a1e'); quad3(c, cam, [[3.45, 0.12, z0], [3.7, 0.12, z0], [3.7, 0.12, z1], [3.45, 0.12, z1]], '#6a5038'); }
        for (let z = 2; z < 120; z *= 1.18) { box3(c, cam, 3.3, 3.62, 0, 0.55, z, z + 0.32, '#4a3a2c'); }    // bollards / piles poking up
        // warehouses along x = -7.2
        const wh = mkCanvas(2600, 1200), whc = wh.getContext('2d');
        let x = 0; const names = ['WILLING & CO.', 'SUGAR · RUM · MOLASSES', 'COFFEE HOUSE', 'SAIL LOFT', 'ROPE · TAR · PITCH', 'FLOUR'];
        for (let i = 0; i < 6; i++) { const w = [440, 400, 380, 420, 380, 420][i]; warehouse(whc, x, 1200, { w, seed: 40 + i, floors: [4, 4, 3, 4, 3, 4][i], brick: ['#8a4434', '#9a5038', '#7e3e2e', '#93503c', '#8a4434', '#9a4a32'][i], wood: i === 3 ? '#6a5a48' : null, name: names[i], fs: 22 }); x += w; }
        const wl = mkCanvas(BW, BH), wlc = wl.getContext('2d'); wall3(wlc, wh, cam, -7.2, 1.0, 60, { haze, zf });
        wlc.globalCompositeOperation = 'source-atop'; wlc.fillStyle = 'rgba(255,220,170,0.12)'; wlc.fillRect(0, 0, BW, BH);
        c.drawImage(wl, 0, 0);
        // the ship moored on the right: hull side faces the camera at x = 4.6
        const hullL = 30, hullPPM = 50, hull = mkCanvas(hullL * hullPPM, 4.4 * hullPPM), hc = hull.getContext('2d');
        { const hw = hull.width, hh = hull.height; hc.fillStyle = col('#2a2420'); hc.beginPath(); hc.moveTo(0, hh * 0.1); hc.quadraticCurveTo(hw * 0.06, hh * 0.85, hw * 0.2, hh); hc.lineTo(hw * 0.94, hh); hc.quadraticCurveTo(hw * 0.99, hh * 0.6, hw, hh * 0.05); hc.lineTo(0, hh * 0.05); hc.fill();
          hc.save(); hc.clip(); for (let y = 0; y < hh; y += 9) { hc.fillStyle = col(jit('#2e2622', R(y), 0.15)); hc.fillRect(0, y, hw, 8); }
          hc.fillStyle = col('#c8a048'); hc.fillRect(0, hh * 0.2, hw, hh * 0.1);
          for (let i = 0; i < 12; i++) { hc.fillStyle = col('#1a1412'); hc.fillRect(hw * 0.15 + i * hw * 0.06, hh * 0.21, 26, hh * 0.08); }
          hc.fillStyle = col('#5a6a5a'); hc.fillRect(0, hh * 0.82, hw, hh * 0.2); mottleArea(hc, 0, 0, hw, hh, 0.5); streaks(hc, 0, hh * 0.3, hw, hh * 0.6, 60, '#7a6a50', 0.3, R(5), 0.6); hc.restore();
          hc.fillStyle = col('#6a4a30'); hc.fillRect(0, 0, hw, hh * 0.06); }
        { const m = mkCanvas(hull.width, hull.height), mc = m.getContext('2d'); mc.translate(hull.width, 0); mc.scale(-1, 1); mc.drawImage(hull, 0, 0); hc.clearRect(0, 0, hull.width, hull.height); hc.drawImage(m, 0, 0); }
        const shipZ0 = 7;
        wall3(c, hull, cam, 4.7, shipZ0, hullPPM, { y0: -0.95, haze, zf });
        // masts, yards with furled sails, rigging
        const mastX = 6.4, masts = [[shipZ0 + 6, 26], [shipZ0 + 14, 29], [shipZ0 + 23, 22]];
        for (const [mz, mh] of masts) {
            // shrouds (ratlines) from the rail to the masthead
            for (let k = -3; k <= 3; k++) line3d(c, cam, [4.75, 2.8, mz + k * 0.45], [mastX, mh * 0.62, mz], '#2a2420', 0.025, 0.85);
            line3d(c, cam, [mastX, 2.5, mz], [mastX, mh, mz], '#5a4030', 0.42);
            line3d(c, cam, [mastX, 2.5, mz], [mastX - 0.1, mh, mz], '#7a5a40', 0.12, 0.6);
            for (const [yy, yl] of [[mh * 0.38, 7.5], [mh * 0.62, 6], [mh * 0.82, 4.4]]) {
                line3d(c, cam, [mastX - yl / 2, yy, mz], [mastX + yl / 2, yy, mz], '#3a2a1e', 0.2);
                // furled sail: a bundled roll under the yard
                const a = P3(cam, mastX - yl / 2 + 0.3, yy - 0.25, mz), b = P3(cam, mastX + yl / 2 - 0.3, yy - 0.25, mz), s = cam.f / mz;
                c.fillStyle = col('#e8dcc4'); c.beginPath(); c.moveTo(a[0], a[1] - 0.15 * s); c.quadraticCurveTo((a[0] + b[0]) / 2, a[1] + 0.35 * s, b[0], b[1] - 0.15 * s); c.lineTo(b[0], b[1] + 0.1 * s); c.quadraticCurveTo((a[0] + b[0]) / 2, a[1] + 0.6 * s, a[0], a[1] + 0.1 * s); c.fill();
                c.fillStyle = col('#9a8a70', 0.6); for (let k = 0; k < 6; k++) { const q = lerp2(a, b, (k + 0.5) / 6); c.fillRect(q[0] - 1, q[1] - 0.1 * s, 2, 0.4 * s); }
            }
        }
        for (let i = 0; i < masts.length - 1; i++) line3d(c, cam, [mastX, masts[i][1] * 0.95, masts[i][0]], [mastX, masts[i + 1][1] * 0.5, masts[i + 1][0]], '#2a2420', 0.03);
        // bowsprit thrusting toward the camera and its stays
        line3d(c, cam, [6.2, 3.2, shipZ0 + 0.5], [5.2, 7.5, shipZ0 - 4.5], '#4a3424', 0.32);
        line3d(c, cam, [5.2, 7.5, shipZ0 - 4.5], [mastX, masts[0][1] * 0.9, masts[0][0]], '#2a2420', 0.035);
        // ensign at the stern
        { const p = P3(cam, mastX, 9, shipZ0 + 30), s = cam.f / (shipZ0 + 30); c.fillStyle = col('#2a2420'); c.fillRect(p[0] - 0.05 * s, p[1], 0.1 * s, 4 * s); }
        // gangplank from the wharf to the ship
        quad3(c, cam, [[3.2, 0.05, 9.5], [3.2, 0.05, 10.4], [4.8, 1.5, 10.4], [4.8, 1.5, 9.5]], '#7a5a3e', { stroke: '#2a1a10' });
        // dark water line shadow under the hull
        c.save(); c.globalCompositeOperation = 'multiply'; c.filter = 'blur(8px)'; for (let k = 0; k < 40; k++) { const z = shipZ0 + k * 0.75; quad3(c, cam, [[3.7, -0.85, z], [4.7, -0.85, z], [4.7, -0.85, z + 0.8], [3.7, -0.85, z + 0.8]], 'rgba(20,30,40,0.7)'); } c.restore();
        layers.wharf = cv;
    }
    // ---- cargo in the near/mid ground
    {
        const cv = mkCanvas(BW, BH), c = cv.getContext('2d');
        const at = (X, Z) => P3(cam, X, 0, Z), sc = (Z, px, m) => cam.f / Z * m / px;
        const items = [];
        const rr = R(36);
        for (const [X, Z, k] of [[-5.5, 6, 'stack'], [-4.6, 9, 'sacks'], [-2.6, 3.2, 'lying'], [2.6, 3.6, 'rope2'], [-4.0, 2.6, 'crates'], [-6, 13, 'crates'], [-3.8, 16, 'barrels'], [-5, 22, 'stack'], [1.8, 13, 'rope'], [-1.5, 28, 'crates'], [2.2, 8, 'bollard'], [-6.2, 4.2, 'barrel']]) items.push([Z, X, k]);
        items.sort((a, b) => b[0] - a[0]);
        for (const [Z, X, k] of items) {
            const p = at(X, Z);
            if (k === 'stack') { for (let i = 0; i < 3; i++) barrel(c, p[0] + (i - 1) * sc(Z, 1, 0.62), p[1], sc(Z, 84, 0.9), { seed: rr.i(1, 999), color: rr.pick(['#8a5a32', '#7a4a2a', '#9a6a3a']) }); for (let i = 0; i < 2; i++) barrel(c, p[0] + (i - 0.5) * sc(Z, 1, 0.62), p[1] - sc(Z, 1, 0.88), sc(Z, 84, 0.9), { seed: rr.i(1, 999) }); }
            if (k === 'barrel') barrel(c, p[0], p[1], sc(Z, 84, 0.9), { seed: 7, color: '#8a5a32' });
            if (k === 'barrels') { barrel(c, p[0] - sc(Z, 1, 0.4), p[1], sc(Z, 84, 0.9), { seed: 8, lying: true }); barrel(c, p[0] + sc(Z, 1, 0.5), p[1], sc(Z, 84, 0.9), { seed: 9 }); }
            if (k === 'sacks') { const s = sc(Z, 90, 0.9); for (const [dx, dy] of [[-0.5, 0], [0.45, 0], [0, -0.55]]) sack(c, p[0] + dx * sc(Z, 1, 1), p[1] + dy * sc(Z, 1, 1), s, { seed: rr.i(1, 99), text: 'SUGAR' }); }
            if (k === 'lying') barrel(c, p[0], p[1], sc(Z, 84, 0.9), { seed: 11, lying: true, rot: -0.05, color: '#8a5a32' });
            if (k === 'rope2') { const s = sc(Z, 1, 1); for (let i = 0; i < 7; i++) { c.strokeStyle = col(i % 2 ? '#a88a5a' : '#8a6a42'); c.lineWidth = 0.055 * s; c.beginPath(); c.ellipse(p[0], p[1] - 0.04 * s - i * 0.035 * s, (0.45 - i * 0.045) * s, (0.13 - i * 0.012) * s, 0, 0, TAU); c.stroke(); } }
            if (k === 'bale') { for (let i = 0; i < 2; i++) { const s = sc(Z, 1, 1); c.fillStyle = col('#d8ccb0'); c.fillRect(p[0] - 0.6 * s + i * 0.3 * s, p[1] - 0.9 * s - i * 0.85 * s, 1.1 * s, 0.85 * s); c.strokeStyle = col('#6a5a40'); c.lineWidth = Math.max(1, 0.03 * s); for (let k2 = 1; k2 < 4; k2++) { c.beginPath(); c.moveTo(p[0] - 0.6 * s + i * 0.3 * s + k2 * 0.27 * s, p[1] - 0.9 * s - i * 0.85 * s); c.lineTo(p[0] - 0.6 * s + i * 0.3 * s + k2 * 0.27 * s, p[1] - 0.05 * s - i * 0.85 * s); c.stroke(); } mottleArea(c, p[0] - 0.6 * s, p[1] - 1.8 * s, 1.5 * s, 1.8 * s, 0.4, 'multiply', 'weave'); } }
            if (k === 'crates') { const s = sc(Z, 1, 1); crate(c, p[0], p[1], 1.1 * s, 0.8 * s, { seed: rr.i(1, 99), stencil: 'W&Co' }); crate(c, p[0] + 0.2 * s, p[1] - 0.8 * s, 0.9 * s, 0.65 * s, { seed: rr.i(1, 99) }); }
            if (k === 'rope') { const s = sc(Z, 1, 1); for (let i = 0; i < 6; i++) { c.strokeStyle = col(i % 2 ? '#a88a5a' : '#8a6a42'); c.lineWidth = 0.06 * s; c.beginPath(); c.ellipse(p[0], p[1] - 0.05 * s - i * 0.04 * s, (0.5 - i * 0.05) * s, (0.16 - i * 0.015) * s, 0, 0, TAU); c.stroke(); } }
            if (k === 'bollard') { const s = sc(Z, 1, 1); box3(c, cam, X - 0.2, X + 0.2, 0, 0.7, Z, Z + 0.4, '#3a2e24'); c.strokeStyle = col('#a88a5a'); c.lineWidth = 0.05 * s; c.beginPath(); c.moveTo(p[0], p[1] - 0.5 * s); c.quadraticCurveTo(p[0] + 1 * s, p[1] - 0.2 * s, p[0] + 2.4 * s, p[1] - 1.8 * s); c.stroke(); }
        }
        layers.near = cv;
    }
    return { layers, meta: { cam, haze, zf } };
}

// ================================================================ MARKET (the High Street market shed: brick piers, open sides, stalls, hanging goods)
function setMarket(variant = 'day') {
    const cam = { cx: BW * 0.47, cy: BH * 0.56, f: 1100, eye: 1.6 };
    const haze = '#e0d6c0', zf = 60, layers = {}, hz = P3(cam, 0, 0, 1e6)[1];
    const XI = 3.4, ridge = 6.4, eave = 3.7, bay = 4.2;
    // ---- outside: sky + the street houses beyond the open sides (bright daylight)
    {
        const cv = mkCanvas(BW, BH), c = cv.getContext('2d');
        sky(c, BW, hz + 20, { top: '#5a80aa', mid: '#a8c0cc', bot: '#f0e4c8', clouds: 5, seed: 41 });
        const L = houseRow([{ w: 300, seed: 501, shop: true, shopName: 'DRY GOODS', goods: goodsTavern }, { w: 320, floors: 4, seed: 502 }, { w: 280, seed: 503 }, { w: 300, seed: 504, shop: true, shopName: 'TEA · COFFEE', goods: goodsApothecary }, { w: 300, seed: 505 }, { w: 300, seed: 506 }, { w: 300, seed: 507 }, { w: 300, seed: 508 }, { w: 300, seed: 509 }], { h: 1300 });
        const Rr = houseRow([{ w: 300, seed: 601 }, { w: 300, seed: 602, shop: true, shopName: 'BOOKSELLER', goods: goodsApothecary }, { w: 280, floors: 4, seed: 603 }, { w: 300, seed: 604 }, { w: 300, seed: 605, shop: true, shopName: 'SADDLER', goods: goodsCooper }, { w: 300, seed: 606 }, { w: 300, seed: 607 }, { w: 300, seed: 608 }], { h: 1300 });
        const g = brickPaving(500, 600, { seed: 42, base: '#8a6a50' });
        floor3(c, cobbles(1200, 1200, { seed: 43, size: 26 }), cam, -13, 13, 1, 200, 140, { haze, zf });
        wall3(c, L, cam, -13, 1, 57, { haze, zf }); wall3(c, Rr, cam, 13, 1, 57, { haze, zf });
        c.save(); c.globalCompositeOperation = 'soft-light'; c.fillStyle = 'rgba(255,230,180,0.35)'; c.fillRect(0, 0, BW, BH); c.restore();
        layers.far = cv;
    }
    // ---- the shed: brick floor, piers, roof underside with rafters, stalls between the piers
    {
        const cv = mkCanvas(BW, BH), c = cv.getContext('2d');
        floor3(c, brickPaving(500, 600, { seed: 44, base: '#8a5a44' }), cam, -XI - 0.4, XI + 0.4, 1, 200, 120, { haze, zf });
        c.save(); c.globalCompositeOperation = 'multiply'; quad3(c, cam, [[-XI - 0.4, 0, 1], [XI + 0.4, 0, 1], [XI + 0.4, 0, 200], [-XI - 0.4, 0, 200]], 'rgba(150,120,110,0.55)'); c.restore();
        const items = [];
        for (let z = 2.0; z < 150; z += bay) items.push(z);
        // roof underside: two slopes, dark boards with rafters
        for (let i = items.length - 1; i >= 0; i--) {
            const z0 = items[i], z1 = z0 + bay;
            for (const s of [-1, 1]) {
                quad3(c, cam, [[s * (XI + 0.6), eave, z0], [0, ridge, z0], [0, ridge, z1], [s * (XI + 0.6), eave, z1]], s < 0 ? '#3a2c22' : '#2e241c');
                for (let k = 0; k < 4; k++) { const zz = z0 + k * bay / 4; line3d(c, cam, [s * (XI + 0.6), eave, zz], [0, ridge, zz], '#1e1610', 0.14); }
                line3d(c, cam, [s * (XI + 0.3), eave - 0.1, z0], [s * (XI + 0.3), eave - 0.1, z1], '#2a1e16', 0.3);
            }
            // tie beam across
            line3d(c, cam, [-XI - 0.3, eave - 0.2, z0], [XI + 0.3, eave - 0.2, z0], '#2a1e16', 0.28);
        }
        line3d(c, cam, [0, ridge, 1], [0, ridge, 160], '#1a120c', 0.3);
        // piers
        for (let i = items.length - 1; i >= 0; i--) { const z = items[i]; for (const s of [-1, 1]) box3(c, cam, s * XI - 0.3, s * XI + 0.3, 0, eave - 0.1, z - 0.3, z + 0.3, '#8a4a36', { tex: 'mottle', texA: 0.6, light: { left: s < 0 ? 0.1 : -0.35, right: s < 0 ? -0.35 : 0.1 } }); }
        // stalls along both sides (tables with cloths and baskets), hanging goods from the tie beams
        const rr = R(45), goodsSets = [['apples', 'peaches', 'onions'], ['cabbage', 'greens', 'potatoes'], ['fish', 'fish', 'eggs'], ['bread', 'corn', 'apples'], ['onions', 'cabbage', 'peaches']];
        const stalls = [];
        for (let i = 0; i < items.length - 1; i++) for (const s of [-1, 1]) if (items[i] < 60) stalls.push([items[i] + bay / 2, s]);
        stalls.sort((a, b) => b[0] - a[0]);
        for (const [z, s] of stalls) {
            const x0 = s * XI - (s > 0 ? 1.5 : -0.2), x1 = x0 + 1.3, th = 0.85;
            for (const [lx, lz] of [[x0 + 0.05, z - 1.4], [x1 - 0.1, z - 1.4], [x0 + 0.05, z + 1.3], [x1 - 0.1, z + 1.3]]) box3(c, cam, lx, lx + 0.06, 0, th, lz, lz + 0.06, '#4a3424');
            box3(c, cam, x0, x1, th, th + 0.05, z - 1.5, z + 1.5, '#6a4a30');
            const cloth = rr.pick(['#d8ccb0', '#c8b898', '#e0d4bc', '#a8b8a0']);
            quad3(c, cam, [[x0 - 0.02, th + 0.05, z - 1.52], [x1 + 0.02, th + 0.05, z - 1.52], [x1 + 0.02, th + 0.05, z + 1.52], [x0 - 0.02, th + 0.05, z + 1.52]], cloth);
            quad3(c, cam, [[s < 0 ? x1 + 0.02 : x0 - 0.02, th + 0.05, z - 1.52], [s < 0 ? x1 + 0.02 : x0 - 0.02, th + 0.05, z + 1.52], [s < 0 ? x1 + 0.04 : x0 - 0.04, th - 0.35, z + 1.52], [s < 0 ? x1 + 0.04 : x0 - 0.04, th - 0.35, z - 1.52]], shade(cloth, -0.12));
            const gs = rr.pick(goodsSets);
            for (let k = 0; k < 3; k++) { const gz = z + 1.0 - k * 1.0, p = P3(cam, (x0 + x1) / 2, th + 0.05, gz); basket(c, p[0], p[1], cam.f / gz / 120 * 0.55, { goods: gs[k], seed: rr.i(1, 999) }); }
            // hanging goods: geese, hams, garlic strings, herbs
            for (let k = 0; k < 3; k++) { const hzz = z - 1.0 + k * 0.9, hx = s * (XI - 0.9), top = P3(cam, hx, eave - 0.3, hzz), sc = cam.f / hzz; const kind = rr.pick(['ham', 'fowl', 'garlic', 'herb']);
                c.strokeStyle = col('#3a2a1e'); c.lineWidth = Math.max(1, 0.012 * sc); c.beginPath(); c.moveTo(top[0], top[1]); c.lineTo(top[0], top[1] + 0.3 * sc); c.stroke();
                if (kind === 'ham') { c.fillStyle = col('#8a3a2a'); c.beginPath(); c.ellipse(top[0], top[1] + 0.55 * sc, 0.13 * sc, 0.25 * sc, 0, 0, TAU); c.fill(); c.fillStyle = col('#e8d8c0', 0.6); c.beginPath(); c.ellipse(top[0], top[1] + 0.38 * sc, 0.06 * sc, 0.05 * sc, 0, 0, TAU); c.fill(); }
                if (kind === 'fowl') { c.fillStyle = col('#e8e0d0'); c.beginPath(); c.ellipse(top[0], top[1] + 0.6 * sc, 0.12 * sc, 0.22 * sc, 0, 0, TAU); c.fill(); c.fillStyle = col('#d8a040'); c.fillRect(top[0] - 0.03 * sc, top[1] + 0.3 * sc, 0.02 * sc, 0.12 * sc); c.fillRect(top[0] + 0.01 * sc, top[1] + 0.3 * sc, 0.02 * sc, 0.12 * sc); }
                if (kind === 'garlic') for (let q = 0; q < 6; q++) { c.fillStyle = col('#ece4d4'); c.beginPath(); c.arc(top[0] + (q % 2 ? 0.03 : -0.03) * sc, top[1] + (0.36 + q * 0.07) * sc, 0.045 * sc, 0, TAU); c.fill(); }
                if (kind === 'herb') for (let q = 0; q < 10; q++) taperCurve(c, [top[0], top[1] + 0.3 * sc], [top[0] + (q - 5) * 0.01 * sc, top[1] + 0.5 * sc], [top[0] + (q - 5) * 0.025 * sc, top[1] + 0.7 * sc], 0.025 * sc, 0.006 * sc, rr.pick(['#5a6a3a', '#6a7a40', '#4a5a2e']), 0.95);
            }
        }
        // light: bright openings, a soft dusty glow along the centre aisle
        c.save(); c.globalCompositeOperation = 'screen'; c.filter = 'blur(30px)'; c.fillStyle = 'rgba(255,220,160,0.18)'; quad3(c, cam, [[-1.5, 0.01, 2], [1.5, 0.01, 2], [0.4, 0.01, 90], [-0.4, 0.01, 90]], 'rgba(255,220,160,0.2)'); c.restore();
        layers.shed = cv;
    }
    // ---- near: a cart of melons, baskets, a chicken coop
    {
        const cv = mkCanvas(BW, BH), c = cv.getContext('2d'), sc = (Z, px, m) => cam.f / Z * m / px;
        { const p = P3(cam, -1.9, 0, 3.3); basket(c, p[0], p[1], sc(3.3, 80, 0.6), { goods: 'apples', seed: 3 }); }
        { const p = P3(cam, -1.3, 0, 4.2); basket(c, p[0], p[1], sc(4.2, 80, 0.6), { goods: 'cabbage', seed: 4 }); }
        { const p = P3(cam, 1.9, 0, 3.6); crate(c, p[0], p[1], sc(3.6, 1, 0.8), sc(3.6, 1, 0.55), { seed: 5, color: '#a08058' }); const q = P3(cam, 1.9, 0.55, 3.6); basket(c, q[0], q[1], sc(3.6, 80, 0.55), { goods: 'peaches', seed: 6 }); }
        layers.near = cv;
    }
    return { layers, meta: { cam, haze, zf } };
}

// ================================================================ WARD (Bush Hill: a mansion's great room turned fever hospital; night)
function setWard(variant = 'night') {
    const cam = { cx: BW * 0.5, cy: BH * 0.5, f: 1250, eye: 1.5 };
    const layers = {}, XL = -4.2, XR = 4.2, Hc = 4.4, ZB = 22, PP = 70;
    {
        const cv = mkCanvas(BW, BH), c = cv.getContext('2d');
        floor3(c, planks(1000, 1400, { seed: 71, base: '#5a4a3a', pw: 36 }), cam, XL, XR, 1, ZB, 120);
        const wallTex = (w, seed, windows) => { const p = plaster(w, Hc * PP, { seed, base: '#b8b8a8', wainscot: 1.0 * PP, wc: '#4a4a40', stains: 8 }); const b = p.getContext('2d');
            if (windows) for (let x = 3.2 * PP; x < w - PP; x += 3.6 * PP) { const wx = x, wy = 0.8 * PP, ww = 1.2 * PP, wh = 2.6 * PP; const v = mkCanvas(ww, wh), vc = v.getContext('2d'); vc.fillStyle = lg(vc, 0, 0, 0, wh, [[0, '#0e1630'], [1, '#2a3858']]); vc.fillRect(0, 0, ww, wh); vc.fillStyle = col('#e0e8f0', 0.8); vc.beginPath(); vc.arc(ww * 0.7, wh * 0.2, 6, 0, TAU); vc.fill(); b.drawImage(v, wx, wy); sashWindow(b, wx, wy, ww, wh, { seed: x | 0, cols: 3, rowsEach: 4, reflect: 0.1, frame: '#cfcabc', stone: '#a8a498' }); }
            return p; };
        const back = wallTex(Math.round((XR - XL) * PP), 72, false);
        { const b = back.getContext('2d'), w = back.width; b.fillStyle = col('#2a2420'); b.fillRect(w / 2 - 0.8 * PP, Hc * PP - 2.6 * PP, 1.6 * PP, 2.6 * PP); b.fillStyle = col('#4a3a2c'); b.fillRect(w / 2 - 0.75 * PP, Hc * PP - 2.55 * PP, 0.72 * PP, 2.55 * PP); b.fillRect(w / 2 + 0.03 * PP, Hc * PP - 2.55 * PP, 0.72 * PP, 2.55 * PP); }
        front3(c, back, cam, XL, ZB, PP);
        wall3(c, wallTex(Math.round(ZB * PP), 73, false), cam, XL, 0.5, PP);
        wall3(c, wallTex(Math.round(ZB * PP), 74, true), cam, XR, 0.5, PP);
        // ceiling with a cornice
        ceil3(c, plaster(800, 800, { seed: 75, base: '#a8a89c' }), cam, Hc, XL, XR, 0.5, ZB, 90);
        for (const X of [XL, XR]) line3d(c, cam, [X, Hc - 0.1, 1], [X, Hc - 0.1, ZB], '#d8d4c8', 0.25);
        // rows of fever beds (cots) along both walls
        const beds = [];
        for (let z = 3.0; z < ZB - 1; z += 2.2) for (const s of [-1, 1]) beds.push([z, s]);
        beds.sort((a, b) => b[0] - a[0]);
        const rr = R(76);
        for (const [z, s] of beds) {
            const x0 = s < 0 ? XL + 0.2 : XR - 2.1, x1 = x0 + 1.9, bz0 = z, bz1 = z + 0.95;
            softShadow3(c, cam, x0, x1, bz0, bz1, 0.5, 10);
            box3(c, cam, x0, x1, 0.3, 0.45, bz0, bz1, '#4a3a2c');
            for (const [lx, lz] of [[x0, bz0], [x1 - 0.06, bz0], [x0, bz1 - 0.06], [x1 - 0.06, bz1 - 0.06]]) box3(c, cam, lx, lx + 0.06, 0, 0.45, lz, lz + 0.06, '#3a2c20');
            box3(c, cam, x0 + 0.03, x1 - 0.03, 0.45, 0.58, bz0 + 0.03, bz1 - 0.03, '#d8d4c8', { light: { top: 0.06 } });
            const occ = rr.ch(0.85);
            if (occ) {   // a body under the sheet and a head on the pillow
                const head = s < 0 ? x0 + 0.25 : x1 - 0.25, mid = (x0 + x1) / 2;
                const hp_ = P3(cam, head, 0.68, (bz0 + bz1) / 2), sc = cam.f / ((bz0 + bz1) / 2);
                c.fillStyle = col('#e8e4dc'); c.beginPath(); c.ellipse(hp_[0], hp_[1], 0.22 * sc, 0.07 * sc, 0, 0, TAU); c.fill();
                c.fillStyle = col(rr.pick(['#c8a070', '#b89060', '#6a4a30', '#d8b080', '#a87850'])); c.beginPath(); c.ellipse(hp_[0] + s * -0.02 * sc, hp_[1] - 0.06 * sc, 0.1 * sc, 0.08 * sc, 0, 0, TAU); c.fill();
                c.fillStyle = col('#2a2018', 0.8); c.beginPath(); c.ellipse(hp_[0] + s * 0.03 * sc, hp_[1] - 0.1 * sc, 0.09 * sc, 0.05 * sc, 0, 0, TAU); c.fill();
                const b0 = P3(cam, head - s * 0.15, 0.62, (bz0 + bz1) / 2), b1 = P3(cam, s < 0 ? x1 - 0.1 : x0 + 0.1, 0.62, (bz0 + bz1) / 2);
                c.fillStyle = col(rr.pick(['#c8c0b0', '#b8b4a8', '#d0c8b8', '#8a7a68'])); c.beginPath(); c.moveTo(b0[0], b0[1] + 0.05 * sc); c.quadraticCurveTo((b0[0] + b1[0]) / 2, b0[1] - 0.18 * sc, b1[0], b1[1] - 0.04 * sc); c.lineTo(b1[0], b1[1] + 0.06 * sc); c.lineTo(b0[0], b0[1] + 0.08 * sc); c.fill();
            }
            // a bucket / basin by some beds
            if (rr.ch(0.5)) { const p = P3(cam, s < 0 ? x1 + 0.25 : x0 - 0.25, 0, bz0 + 0.2), sc = cam.f / (bz0 + 0.2); c.fillStyle = col('#5a4a38'); c.beginPath(); c.moveTo(p[0] - 0.13 * sc, p[1] - 0.28 * sc); c.lineTo(p[0] + 0.13 * sc, p[1] - 0.28 * sc); c.lineTo(p[0] + 0.1 * sc, p[1]); c.lineTo(p[0] - 0.1 * sc, p[1]); c.fill(); c.fillStyle = col('#2a2420'); c.beginPath(); c.ellipse(p[0], p[1] - 0.28 * sc, 0.13 * sc, 0.035 * sc, 0, 0, TAU); c.fill(); }
        }
        // candle stands down the aisle (their light is live; here only the pools on the floor)
        for (const z of [4.5, 9, 13.5, 18]) { const p = P3(cam, 0.0, 0, z), sc = cam.f / z; c.fillStyle = col('#2a2018'); c.fillRect(p[0] - 0.02 * sc, p[1] - 1.2 * sc, 0.04 * sc, 1.2 * sc); c.fillRect(p[0] - 0.15 * sc, p[1] - 0.04 * sc, 0.3 * sc, 0.04 * sc); c.fillStyle = col('#e8dcc0'); c.fillRect(p[0] - 0.02 * sc, p[1] - 1.38 * sc, 0.04 * sc, 0.16 * sc); }
        // grade: cold night with warm pools
        const keep = mkCanvas(BW, BH); keep.getContext('2d').drawImage(cv, 0, 0);
        c.save(); c.globalCompositeOperation = 'multiply'; c.fillStyle = 'rgb(70,86,120)'; c.fillRect(0, 0, BW, BH); c.restore();
        c.save(); c.globalCompositeOperation = 'screen'; for (const z of [4.5, 9, 13.5, 18]) { const p = P3(cam, 0, 1.3, z), sc = cam.f / z; c.fillStyle = rg(c, p[0], p[1], 0, 3.2 * sc, [[0, 'rgba(255,170,80,0.55)'], [0.4, 'rgba(200,110,50,0.2)'], [1, 'rgba(0,0,0,0)']]); c.fillRect(p[0] - 3.2 * sc, p[1] - 3.2 * sc, 6.4 * sc, 6.4 * sc); } c.restore();
        c.save(); c.globalCompositeOperation = 'destination-in'; c.drawImage(keep, 0, 0); c.restore();
        layers.ward = cv;
    }
    return { layers, meta: { cam, candles: [4.5, 9, 13.5, 18] } };
}

// ================================================================ GRAVE (the potter's field at dusk: fresh mounds, markers, a wall, the city beyond)
function setGrave(variant = 'dusk') {
    const cam = { cx: BW * 0.45, cy: BH * 0.6, f: 1150, eye: 1.4 };
    const haze = '#7a8a84', zf = 45, layers = {}, hz = P3(cam, 0, 0, 1e6)[1];
    {
        const cv = mkCanvas(BW, BH), c = cv.getContext('2d');
        sky(c, BW, hz + 30, { top: '#1e2a34', mid: '#4a5a5a', bot: '#c8904a', cloud: '#8a8070', cloudSh: '#2a3038', clouds: 10, seed: 81, sun: [BW * 0.7, hz], sunC: '#e8a050', cloudScale: 1.3 });
        // city silhouette with steeples
        const row = houseRow(Array.from({ length: 10 }, (_, i) => ({ w: 280 + (i % 3) * 30, floors: 3 + (i % 2), seed: 700 + i, lit: 0.6 })), { h: 1300 });
        front3(c, row, cam, -22, 90, 57, { haze: '#3a4448', zf: 30, hazeA: 0.95 });
        { const Z = 120, b = P3(cam, 5, 0, Z), s = cam.f / Z; c.save(); c.translate(b[0], b[1]); c.scale(s / 20, s / 20); c.fillStyle = col('#2e3638'); c.fillRect(-90, -900, 180, 900); c.fillRect(-70, -1180, 140, 280); c.fillRect(-50, -1380, 100, 200); c.beginPath(); c.moveTo(-44, -1380); c.lineTo(0, -1900); c.lineTo(44, -1380); c.fill(); c.restore(); }
        layers.far = cv;
    }
    {
        const cv = mkCanvas(BW, BH), c = cv.getContext('2d');
        // rough ground: dirt + sparse grass
        const g = mkCanvas(1000, 1000), gc = g.getContext('2d'), rr = R(82); gc.fillStyle = col('#6a5a44'); gc.fillRect(0, 0, 1000, 1000); mottleArea(gc, 0, 0, 1000, 1000, 0.5, 'multiply', 'mottle', 3);
        for (let i = 0; i < 2500; i++) { const x = rr.r() * 1000, y = rr.r() * 1000; gc.strokeStyle = col(rr.pick(['#5a6a3a', '#6a7a44', '#4a5a30', '#7a7a4a']), 0.8); gc.lineWidth = 2; gc.beginPath(); gc.moveTo(x, y); gc.lineTo(x + rr.f(-4, 4), y - rr.f(6, 16)); gc.stroke(); }
        floor3(c, g, cam, -30, 30, 1, 100, 110, { haze, zf });
        // the brick boundary wall with a gate at z = 40
        const wall = mkCanvas(60 * 57, 2.6 * 57); brickWall(wall.getContext('2d'), 0, 0, wall.width, wall.height, { seed: 83, base: '#6a3a2c', bh: 9, soot: 1.5 });
        front3(c, wall, cam, -30, 40, 57, { haze, zf });
        // trees (bare, wind-bent)
        const tree = (X, Z, h, seed) => { const p = P3(cam, X, 0, Z), s = cam.f / Z, r = R(seed); const br = (x, y, a, len, w, d) => { if (d > 6 || len < 0.1) return; const x2 = x + Math.cos(a) * len, y2 = y + Math.sin(a) * len; taper(c, [[p[0] + x * s, p[1] + y * s], [p[0] + x2 * s, p[1] + y2 * s]], w * s, w * 0.65 * s, '#1e1e1c', 1); const n = d < 2 ? 2 : r.i(2, 3); for (let k = 0; k < n; k++) br(x2, y2, a + r.f(-0.6, 0.6), len * r.f(0.6, 0.78), w * 0.65, d + 1); }; br(0, 0, -Math.PI / 2 + r.f(-0.08, 0.08), h * 0.35, h * 0.05, 0); };
        tree(-6, 18, 9, 84); tree(7, 26, 8, 85); tree(-12, 34, 7, 86);
        // graves: mounds, wooden markers, a few stones, an open pit with a spade
        const graves = [], rr2 = R(87);
        for (let i = 0; i < 26; i++) graves.push([rr2.f(4, 36), rr2.f(-9, 9), rr2.i(0, 3)]);
        graves.push([5.2, 1.2, 9]);   // the Wren grave (fresh, front-centre)
        graves.sort((a, b) => b[0] - a[0]);
        for (const [Z, X, k] of graves) {
            const sc = cam.f / Z;
            if (k === 9 || k < 2) { // mound
                const pts = []; for (let a = 0; a <= 20; a++) { const u = a / 20 * TAU; const q = P3(cam, X + Math.cos(u) * 0.55, Math.max(0, Math.sin(u)) * 0.0, Z + Math.sin(u) * 1.1); pts.push(q); }
                const top = P3(cam, X, 0.35, Z); c.fillStyle = col(k === 9 ? '#5a4632' : '#4a4232'); c.beginPath(); c.moveTo(pts[0][0], pts[0][1]); for (const q of pts) c.lineTo(q[0], q[1]); c.fill();
                c.fillStyle = col(k === 9 ? '#6a5438' : '#544a38'); c.beginPath(); c.ellipse(top[0], (top[1] + P3(cam, X, 0, Z)[1]) / 2, 0.55 * sc, 0.2 * sc, 0, Math.PI, TAU); c.fill();
            }
            const m = P3(cam, X, 0, Z + 1.0);
            if (k === 0 || k === 9) { c.fillStyle = col('#6a5a46'); c.fillRect(m[0] - 0.04 * sc, m[1] - 0.8 * sc, 0.08 * sc, 0.8 * sc); c.fillRect(m[0] - 0.22 * sc, m[1] - 0.62 * sc, 0.44 * sc, 0.07 * sc); }
            if (k === 1) { c.fillStyle = col('#7a6a54'); c.fillRect(m[0] - 0.18 * sc, m[1] - 0.6 * sc, 0.36 * sc, 0.6 * sc); c.fillStyle = col('#3a3228', 0.6); c.fillRect(m[0] - 0.12 * sc, m[1] - 0.45 * sc, 0.24 * sc, 0.03 * sc); }
            if (k === 2) { c.fillStyle = col('#8a8478'); c.beginPath(); c.moveTo(m[0] - 0.25 * sc, m[1]); c.lineTo(m[0] - 0.25 * sc, m[1] - 0.6 * sc); c.quadraticCurveTo(m[0], m[1] - 0.85 * sc, m[0] + 0.25 * sc, m[1] - 0.6 * sc); c.lineTo(m[0] + 0.25 * sc, m[1]); c.fill(); c.fillStyle = col('#4a4a44', 0.5); c.fillRect(m[0] + 0.12 * sc, m[1] - 0.6 * sc, 0.13 * sc, 0.6 * sc); }
            if (k === 3) { // open pit + heap + spade
                quad3(c, cam, [[X - 0.5, 0, Z - 1], [X + 0.5, 0, Z - 1], [X + 0.5, 0, Z + 1], [X - 0.5, 0, Z + 1]], '#1a1410');
                const hp2 = P3(cam, X + 1.0, 0, Z); c.fillStyle = col('#5a4632'); c.beginPath(); c.ellipse(hp2[0], hp2[1], 0.6 * sc, 0.25 * sc, 0, Math.PI, TAU); c.fill();
                taper(c, [[hp2[0] + 0.2 * sc, hp2[1] - 0.2 * sc], [hp2[0] + 0.45 * sc, hp2[1] - 1.1 * sc]], 0.04 * sc, 0.035 * sc, '#4a3424', 1);
            }
        }
        const keep = mkCanvas(BW, BH); keep.getContext('2d').drawImage(cv, 0, 0);
        c.save(); c.globalCompositeOperation = 'multiply'; c.fillStyle = lg(c, 0, hz, 0, BH, [[0, 'rgba(170,175,170,1)'], [1, 'rgba(80,85,90,1)']]); c.fillRect(0, hz - 600, BW, BH); c.restore();
        c.save(); c.globalCompositeOperation = 'destination-in'; c.drawImage(keep, 0, 0); c.restore();
        layers.ground = cv;
    }
    return { layers, meta: { cam, haze, zf, wren: [1.2, 5.2] } };
}

// ================================================================ SKYLINE (Philadelphia from the Delaware: gold | black | dawn)
function setSkyline(variant = 'gold') {
    const layers = {}, gold = variant === 'gold', black = variant === 'black';
    const hz = BH * 0.6;
    {
        const cv = mkCanvas(BW, BH), c = cv.getContext('2d');
        if (black) { c.fillStyle = lg(c, 0, 0, 0, hz, [[0, '#050406'], [0.7, '#1a1208'], [1, '#6a4a18']]); c.fillRect(0, 0, BW, BH); }
        else sky(c, BW, hz + 10, gold ? { top: '#2a1e2a', mid: '#a8603a', bot: '#ffd070', cloud: '#ffb050', cloudSh: '#5a2e2a', sun: [BW * 0.52, hz - 60], sunC: '#fff0b0', clouds: 9, seed: 91, cloudScale: 1.4 }
            : { top: '#3a4a6a', mid: '#c89a80', bot: '#ffe0b0', clouds: 6, seed: 92, sun: [BW * 0.3, hz - 40] });
        layers.sky = cv;
    }
    {
        const cv = mkCanvas(BW, BH), c = cv.getContext('2d');
        // the city: two rows of roofs, Christ Church steeple, the State House tower, chimneys with smoke
        const row1 = houseRow(Array.from({ length: 9 }, (_, i) => ({ w: 260 + (i % 4) * 25, floors: 3 + (i % 3 === 0), seed: 800 + i, lit: black ? 0 : gold ? 0.5 : 0 })), { h: 1300 });
        const row2 = houseRow(Array.from({ length: 9 }, (_, i) => ({ w: 280 + (i % 3) * 30, floors: 3 + (i % 2), seed: 820 + i, lit: black ? 0 : 0.6 })), { h: 1300 });
        const sil = black ? '#000000' : gold ? '#2a1a14' : '#5a5a6a';
        const steeple = (x, base, s, tall) => { c.save(); c.translate(x, base); c.scale(s, s); c.fillStyle = col(sil); c.fillRect(-60, -500, 120, 500); c.fillRect(-46, -700, 92, 200); c.fillRect(-34, -840, 68, 140); c.beginPath(); c.moveTo(-30, -840); c.lineTo(0, -840 - tall); c.lineTo(30, -840); c.fill(); c.fillRect(-3, -880 - tall, 6, 60); c.restore(); };
        steeple(BW * 0.3, hz - 40, 0.55, 520);    // Christ Church
        steeple(BW * 0.74, hz - 30, 0.45, 220);   // State House tower
        c.drawImage(row2, -80, hz - 360, row2.width * 0.3, row2.height * 0.3);
        if (!black) { c.save(); c.globalCompositeOperation = 'source-atop'; c.fillStyle = col(gold ? '#6a3a24' : '#7a7a8a', 0.6); c.fillRect(0, 0, BW, BH); c.restore(); }
        c.drawImage(row1, -200, hz - 300, row1.width * 0.36, row1.height * 0.36);
        if (black) { c.save(); c.globalCompositeOperation = 'source-atop'; c.fillStyle = '#000'; c.fillRect(0, 0, BW, BH); c.restore();
            // gold rim along the rooftops
            c.save(); c.globalCompositeOperation = 'source-atop'; c.fillStyle = lg(c, 0, hz - 380, 0, hz - 200, [[0, 'rgba(255,200,80,0.0)'], [0.5, 'rgba(255,190,70,0.0)'], [1, 'rgba(0,0,0,0)']]); c.fillRect(0, 0, BW, BH); c.restore(); }
        else { c.save(); c.globalCompositeOperation = 'source-atop'; c.fillStyle = col(gold ? '#3a2218' : '#4a4a58', 0.55); c.fillRect(0, 0, BW, BH); c.restore(); }
        // wharves and masts in front of the city
        const rr = R(93); c.fillStyle = col(sil); c.fillRect(0, hz - 30, BW, 34);
        for (let i = 0; i < 14; i++) { const x = rr.f(0, BW), h = rr.f(180, 420); c.fillRect(x - 3, hz - h, 6, h); for (const k of [0.35, 0.6, 0.82]) c.fillRect(x - h * 0.16 * (1 - k), hz - h * k, h * 0.32 * (1 - k), 4); c.strokeStyle = col(sil, 0.7); c.lineWidth = 1.2; c.beginPath(); c.moveTo(x, hz - h); c.lineTo(x + h * 0.4, hz - 10); c.moveTo(x, hz - h); c.lineTo(x - h * 0.35, hz - 10); c.stroke(); }
        layers.city = cv;
    }
    {
        const cv = mkCanvas(BW, BH), c = cv.getContext('2d'), rr = R(94);
        c.fillStyle = lg(c, 0, hz, 0, BH, black ? [[0, '#1a1206'], [1, '#000000']] : gold ? [[0, '#c87a30'], [0.3, '#5a3020'], [1, '#140c10']] : [[0, '#b8a090'], [1, '#2a3040']]); c.fillRect(0, hz, BW, BH - hz);
        for (let i = 0; i < 700; i++) { const y = hz + Math.pow(rr.r(), 1.8) * (BH - hz), l = rr.f(10, 60) * (1 + (y - hz) / 300); c.strokeStyle = col(gold || black ? '#ffd080' : '#f0e0d0', rr.f(0.1, 0.5) * (black ? 0.5 : 1) * Math.exp(-Math.abs(rr.f(-1, 1)) * 1.2)); c.lineWidth = 1 + (y - hz) / 300; const x = BW * 0.52 + rr.f(-1, 1) * (80 + (y - hz) * 0.5); c.beginPath(); c.moveTo(x, y); c.lineTo(x + l, y); c.stroke(); }
        layers.water = cv;
    }
    return { layers, meta: { hz } };
}
