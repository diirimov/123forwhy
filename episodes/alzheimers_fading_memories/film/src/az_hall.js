// ============================================================================
// ALZHEIMER'S final · the hallway at night (F5). A real one-point-perspective corridor (cm in the world, a pinhole
// camera): moonlit from the window at its end, wallpaper over panelling, doors on both sides, the family photographs
// between them, a runner on the boards; the daughter's door (near the end, right) can open on a warm lamp.
// Distortions are parameters, so the house can turn strange on the music's chords:
//   o.stretch 0..1   the corridor pulls away (dolly-zoom: wider lens, longer hall, more doors)
//   o.roll           the floor turns (radians, about the vanishing point)
//   o.faces 0..1     the faces in the photographs fade (the newest first)
//   o.lamp 0..1      the daughter's door opens: warm light on the boards and walls
//   o.rev            looking back the other way (the window behind the camera lights the subject; a dark end)
// ============================================================================
'use strict';
const AZH = { hw: 72, ht: 250, eye: 152, f: 820, L: 700, vx: 540, vy: 760 };
function azHallCam(o = {}) {
    const st = o.stretch || 0, f = AZH.f * (1 - 0.42 * st), L = AZH.L * (1 + 3.6 * st), cz = o.cz || 0;
    return { f, L, cz, vx: AZH.vx + (o.dx || 0), vy: AZH.vy + (o.dy || 0), eye: o.eye ?? AZH.eye, P(x, y, z) { const d = Math.max(4, z - cz); return [this.vx + this.f * x / d, this.vy + this.f * (this.eye - y) / d]; } };
}
// a face in a photograph loses its features: the print smudges there and the paper's tone washes over it
const AZ_FACES = { dtr: [[0.6, 0.36, 0.2, 0.18]], dance: [[0.33, 0.36, 0.16, 0.15], [0.63, 0.8, 0.15, 0.13]], wedding: [[0.26, 0.3, 0.15, 0.14], [0.62, 0.29, 0.15, 0.14]], baby: [[0.5, 0.26, 0.18, 0.15], [0.4, 0.78, 0.12, 0.1]] };
function azFadedPrint(key, k) {
    const img = azMemThumb(key); if (k <= 0.01) return img;
    const id = 'fp_' + key, c = pooled(id, 300, 360), x = c.getContext('2d'); x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, 300, 360); x.drawImage(img, 0, 0);
    for (const [fx, fy, rx, ry] of AZ_FACES[key] || []) {
        x.save(); x.beginPath(); x.ellipse(fx * 300, fy * 360, rx * 300 * 1.25, ry * 360 * 1.35, 0, 0, TAU); x.clip();
        x.filter = `blur(${(10 * k).toFixed(1)}px)`; x.drawImage(img, 0, 0); x.filter = 'none';
        x.fillStyle = rg(x, fx * 300, fy * 360, 4, rx * 300 * 1.3, [[0, `rgba(222,206,186,${0.92 * k})`], [0.7, `rgba(222,206,186,${0.6 * k})`], [1, 'rgba(222,206,186,0)']]); x.fillRect(0, 0, 300, 360); x.restore(); }
    return c;
}
// draw an image into a quad on a wall (a perspective-correct-enough split into vertical strips)
function azQuadImg(ctx, img, q, strips = 10) {
    const [a, b, c, d] = q;   // top-left, top-right, bottom-right, bottom-left
    for (let i = 0; i < strips; i++) { const u0 = i / strips, u1 = (i + 1) / strips, L = (p, r, u) => [lerp(p[0], r[0], u), lerp(p[1], r[1], u)];
        const t0 = L(a, b, u0), t1 = L(a, b, u1), b0 = L(d, c, u0);
        ctx.save(); ctx.beginPath(); const b1 = L(d, c, u1); ctx.moveTo(t0[0] - 0.5, t0[1]); ctx.lineTo(t1[0] + 0.5, t1[1]); ctx.lineTo(b1[0] + 0.5, b1[1]); ctx.lineTo(b0[0] - 0.5, b0[1]); ctx.closePath(); ctx.clip();
        const sw = img.width * (u1 - u0); ctx.setTransform(ctx.getTransform().multiply(new DOMMatrix([(t1[0] - t0[0]) / sw, (t1[1] - t0[1]) / sw, (b0[0] - t0[0]) / img.height, (b0[1] - t0[1]) / img.height, t0[0], t0[1]])));
        ctx.drawImage(img, img.width * u0, 0, sw, img.height, 0, 0, sw, img.height); ctx.restore(); }
}
function azHall(ctx, t, o = {}) {
    const C = azHallCam(o), P = (x, y, z) => C.P(x, y, z), hw = AZH.hw, ht = AZH.ht, z0 = Math.max(C.cz + 6, 8), L = C.L, lamp = o.lamp || 0, rev = !!o.rev;
    ctx.save();
    if (o.roll) { ctx.translate(C.vx, C.vy); ctx.rotate(o.roll); ctx.translate(-C.vx, -C.vy); }
    const quad = (pts, fill) => { ctx.beginPath(); pts.forEach((p, i) => i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])); ctx.closePath(); ctx.fillStyle = fill; ctx.fill(); };
    const line = (a, b, c, w) => { ctx.strokeStyle = c; ctx.lineWidth = w; ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.stroke(); };
    const fz = z => clamp((z - C.cz) / (L - C.cz));   // 0 near .. 1 far
    // ---- the end wall: the window (moonlight) or, looking back, a dark door
    const e0 = P(-hw, ht, L), e1 = P(hw, 0, L);
    ctx.fillStyle = rev ? '#141a26' : '#2a3448'; ctx.fillRect(e0[0], e0[1], e1[0] - e0[0], e1[1] - e0[1]);
    if (!rev) { const w0 = P(-34, 205, L), w1 = P(34, 95, L); ctx.fillStyle = lg(ctx, 0, w0[1], 0, w1[1], [[0, '#9ab4dc'], [1, '#5a7098']]); ctx.fillRect(w0[0], w0[1], w1[0] - w0[0], w1[1] - w0[1]);
        const mx = lerp(w0[0], w1[0], 0.7), my = lerp(w0[1], w1[1], 0.28); glow(ctx, mx, my, (w1[0] - w0[0]) * 0.5, '#eef4ff', 0.9);
        ctx.strokeStyle = '#1a2230'; ctx.lineWidth = Math.max(1.5, (w1[0] - w0[0]) * 0.05); ctx.strokeRect(w0[0], w0[1], w1[0] - w0[0], w1[1] - w0[1]); line([(w0[0] + w1[0]) / 2, w0[1]], [(w0[0] + w1[0]) / 2, w1[1]], '#1a2230', ctx.lineWidth * 0.7); line([w0[0], (w0[1] + w1[1]) / 2], [w1[0], (w0[1] + w1[1]) / 2], '#1a2230', ctx.lineWidth * 0.7);
        // sheer curtains
        ctx.fillStyle = 'rgba(200,214,236,0.25)'; ctx.fillRect(w0[0] - (w1[0] - w0[0]) * 0.12, w0[1] - 4, (w1[0] - w0[0]) * 0.3, w1[1] - w0[1] + 8); ctx.fillRect(w1[0] - (w1[0] - w0[0]) * 0.18, w0[1] - 4, (w1[0] - w0[0]) * 0.3, w1[1] - w0[1] + 8); }
    else { const d0 = P(-40, 205, L), d1 = P(40, 0, L); ctx.fillStyle = '#0c1018'; ctx.fillRect(d0[0], d0[1], d1[0] - d0[0], d1[1] - d0[1]); }
    // ---- the planes: floor, ceiling, the two walls (night tones; brighter toward the window)
    const fl = rev ? ['#2a2420', '#3a3430'] : ['#1a1614', '#4a4038'];
    quad([P(-hw, 0, z0), P(hw, 0, z0), P(hw, 0, L), P(-hw, 0, L)], lg(ctx, 0, P(0, 0, z0)[1], 0, P(0, 0, L)[1], [[0, fl[0]], [1, fl[1]]]));
    quad([P(-hw, ht, z0), P(hw, ht, z0), P(hw, ht, L), P(-hw, ht, L)], lg(ctx, 0, P(0, ht, z0)[1], 0, P(0, ht, L)[1], [[0, '#0e1018'], [1, '#2a3040']]));
    for (const sd of [-1, 1]) { const x = sd * hw;
        quad([P(x, ht, z0), P(x, ht, L), P(x, 0, L), P(x, 0, z0)], lg(ctx, P(x, 0, z0)[0], 0, P(x, 0, L)[0], 0, [[0, '#141a26'], [0.6, '#2a3446'], [1, '#3e4a60']]));
        // wallpaper stripes, the panelling below the chair rail, the rail and the skirting
        ctx.save(); ctx.beginPath(); [P(x, ht, z0), P(x, ht, L), P(x, 0, L), P(x, 0, z0)].forEach((p, i) => i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])); ctx.clip();
        for (let z = Math.ceil(z0 / 18) * 18; z < L; z += 18) { const a = P(x, ht, z), b = P(x, 92, z); line(a, b, `rgba(150,170,210,${0.07 * (0.3 + fz(z))})`, Math.max(0.6, C.f * 2.2 / (z - C.cz))); }
        quad([P(x, 92, z0), P(x, 92, L), P(x, 0, L), P(x, 0, z0)], 'rgba(8,10,16,0.35)');
        for (let z = Math.ceil(z0 / 60) * 60; z < L; z += 60) { const a = P(x, 84, z + 6), b = P(x, 16, z + 6), c2 = P(x, 84, z + 54), d = P(x, 16, z + 54); ctx.strokeStyle = 'rgba(120,140,180,0.12)'; ctx.lineWidth = Math.max(0.6, C.f * 1.2 / (z - C.cz)); ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(c2[0], c2[1]); ctx.lineTo(d[0], d[1]); ctx.lineTo(b[0], b[1]); ctx.closePath(); ctx.stroke(); }
        ctx.restore();
        line(P(x, 92, z0), P(x, 92, L), 'rgba(170,186,220,0.28)', 3); line(P(x, 14, z0), P(x, 14, L), 'rgba(200,210,230,0.22)', 4);
    }
    // floorboards and the runner
    ctx.save(); ctx.beginPath(); [P(-hw, 0, z0), P(hw, 0, z0), P(hw, 0, L), P(-hw, 0, L)].forEach((p, i) => i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])); ctx.clip();
    for (let x = -hw; x <= hw; x += 12) line(P(x, 0, z0), P(x, 0, L), 'rgba(0,0,0,0.3)', 1.5);
    quad([P(-34, 0.2, z0), P(34, 0.2, z0), P(34, 0.2, L - 30), P(-34, 0.2, L - 30)], lg(ctx, 0, P(0, 0, z0)[1], 0, P(0, 0, L)[1], [[0, '#2a0e10'], [1, '#6a2a2a']]));
    for (const x of [-30, -26, 26, 30]) line(P(x, 0.3, z0), P(x, 0.3, L - 30), 'rgba(210,170,110,0.25)', 2);
    for (let z = Math.ceil(z0 / 40) * 40; z < L - 30; z += 40) { const a = P(0, 0.3, z); ctx.fillStyle = 'rgba(210,170,110,0.13)'; ctx.beginPath(); ctx.ellipse(a[0], a[1], C.f * 14 / (z - C.cz), C.f * 4 / (z - C.cz), 0, 0, TAU); ctx.fill(); }
    // moonlight pooled on the boards
    if (!rev) { const m = P(0, 0, L - 120); ctx.globalCompositeOperation = 'screen'; ctx.fillStyle = rg(ctx, m[0], m[1], 4, (P(hw, 0, L - 120)[0] - m[0]) * 2.2, [[0, 'rgba(150,180,230,0.35)'], [1, 'rgba(150,180,230,0)']]); ctx.fillRect(0, m[1] - 900, W, 1800); ctx.globalCompositeOperation = 'source-over'; }
    ctx.restore();
    // ---- the doors: alternate sides every 2.4 m; the daughter's is the last on the right before the end
    const doors = []; for (let z = 170, i = 0; z < L - 100; z += 240, i++) doors.push({ z, sd: i % 2 ? 1 : -1, i });
    const dtrDoor = doors.filter(d => d.sd === 1).slice(-1)[0];
    for (const d of doors.slice().reverse()) { const x = d.sd * hw, za = d.z, zb = d.z + 88;
        if (za < C.cz + 10) continue;
        const fr = [P(x, 214, za - 8), P(x, 214, zb + 8), P(x, 0, zb + 8), P(x, 0, za - 8)];
        quad(fr, '#c8ccd2'); quad(fr, `rgba(10,14,24,${0.55 + 0.4 * (1 - fz(za))})`);
        const dp = [P(x, 206, za), P(x, 206, zb), P(x, 0, zb), P(x, 0, za)];
        const open = d === dtrDoor ? lamp : 0;
        if (open > 0.01) {   // the door swings into the room: a warm doorway, the lamp beyond
            quad(dp, ttHex(mix('#3a2a20', '#ffcf8a', 0.85 * open)));
            const sw = lerp(zb, za + 4, easeOut(open, 2)), dd = [P(x, 206, za), P(x + d.sd * (zb - sw) * 0.9, 206, sw), P(x + d.sd * (zb - sw) * 0.9, 0, sw), P(x, 0, za)];
            quad(dd, '#3a2c26');
            const c = P(x, 120, (za + zb) / 2); glow(ctx, c[0], c[1], C.f * 90 / (za - C.cz), '#ffc070', 0.5 * open);
            // the light falls across the boards
            const lp = [P(x, 0, za), P(x, 0, zb), P(-x * 0.3, 0, zb + 60), P(-x * 0.6, 0, za - 30)]; quad(lp, `rgba(255,190,110,${0.35 * open})`);
        } else {
            quad(dp, lg(ctx, dp[0][0], 0, dp[1][0], 0, [[0, '#2a2220'], [1, '#3a302a']]));
            for (const [y0, y1] of [[196, 120], [104, 14]]) { const a = P(x, y0, za + 10), b = P(x, y0, zb - 10), c2 = P(x, y1, zb - 10), e = P(x, y1, za + 10); ctx.strokeStyle = 'rgba(0,0,0,0.45)'; ctx.lineWidth = Math.max(0.8, C.f * 1.5 / (za - C.cz)); ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.lineTo(c2[0], c2[1]); ctx.lineTo(e[0], e[1]); ctx.closePath(); ctx.stroke(); }
            const kb = P(x, 98, zb - 10); ctx.fillStyle = '#b8924a'; ctx.beginPath(); ctx.arc(kb[0], kb[1], Math.max(1.2, C.f * 3.2 / (zb - C.cz)), 0, TAU); ctx.fill();
            if (d === dtrDoor) { const u0 = P(x, 0.5, za), u1 = P(x, 0.5, zb); line(u0, u1, 'rgba(255,190,110,0.55)', Math.max(1, C.f * 1.6 / (za - C.cz))); }   // a line of lamplight under her door
        }
    }
    // ---- the photographs between the doors (eye height); their faces can fade
    const keys = o.photos || ['wedding', 'dance', 'dtr', 'baby'], faces = o.faces || 0;
    let pi = 0; for (let z = 300; z < L - 60; z += 240) for (const sd of [-1, 1]) { const zc = z + (sd > 0 ? -120 : 0) + 20; if (zc < C.cz + 30 || zc > L - 60) continue; const key = keys[pi++ % keys.length], x = sd * (hw - 0.5);
        const za = sd < 0 ? zc - 17 : zc + 17, zb = sd < 0 ? zc + 17 : zc - 17, ga = sd < 0 ? zc - 21 : zc + 21, gb = sd < 0 ? zc + 21 : zc - 21;   // left edge first (the near edge on the left wall)
        const q = [P(x, 172, za), P(x, 172, zb), P(x, 128, zb), P(x, 128, za)], g = [P(x, 176, ga), P(x, 176, gb), P(x, 124, gb), P(x, 124, ga)];
        quad(g, '#6a5236'); const fk = key === 'dtr' ? clamp(faces * 1.6) : key === 'dance' || key === 'baby' ? clamp(faces * 1.6 - 0.45) : clamp(faces - 0.9) * 0.3;
        ctx.save(); ctx.globalAlpha = 0.55 + 0.45 * fz(zc); azQuadImg(ctx, azFadedPrint(key, fk), q, 8); ctx.restore();
        quad(q, `rgba(20,30,60,${0.45 * (1 - fz(zc)) + 0.15})`); }
    // ---- the depth: darker toward us, a faint moon haze down the hall
    if (!rev) { const e = P(0, 140, L); ctx.globalCompositeOperation = 'screen'; ctx.fillStyle = rg(ctx, e[0], e[1], 10, 900, [[0, 'rgba(140,170,220,0.22)'], [1, 'rgba(140,170,220,0)']]); ctx.fillRect(-400, -400, W + 800, H + 800); ctx.globalCompositeOperation = 'source-over'; }
    if (lamp > 0.01 && dtrDoor) { const c = P(hw, 100, dtrDoor.z + 44); ctx.globalCompositeOperation = 'screen'; ctx.fillStyle = rg(ctx, c[0], c[1], 10, 1100, [[0, `rgba(255,180,100,${0.28 * lamp})`], [1, 'rgba(255,180,100,0)']]); ctx.fillRect(-400, -400, W + 800, H + 800); ctx.globalCompositeOperation = 'source-over'; }
    ctx.restore();
    return C;
}
// Mom walking away down the hall (from behind): a long robe over her nightdress, slippers. (zm = her depth in cm)
function azHallMom(ctx, C, zm, t, o = {}) {
    const d = zm - C.cz, px = C.f / d, s = px / 13, head = C.P(o.x || 0, 150, zm), step = o.walk ? Math.sin(t * Math.PI / BM.beat) : 0, bob = Math.abs(step) * 2.2 * px;
    ctx.save();
    // slippers and ankles under the robe's hem, stepping
    const fy = C.P(0, 0, zm)[1];
    for (const sd of [-1, 1]) { const lift = o.walk ? Math.max(0, sd * step) * 5 * px : 0, x = head[0] + sd * 9 * px;
        ctx.fillStyle = '#d8c8b8'; ctx.fillRect(x - 3.5 * px, fy - 24 * px - lift, 7 * px, 22 * px);
        ctx.fillStyle = '#7a5a6a'; ctx.beginPath(); ctx.ellipse(x, fy - 2.5 * px - lift, 6 * px, 3.5 * px, 0, 0, TAU); ctx.fill(); }
    ctx.fillStyle = 'rgba(0,0,0,0.4)'; ctx.beginPath(); ctx.ellipse(head[0], fy, 28 * px, 5 * px, 0, 0, TAU); ctx.fill();
    const by = head[1] + 30 * s - bob, rot = (o.rot || 0) + 0.015 * step;
    azMomBack(ctx, { x: head[0], y: by, s, rot, t, rim: o.rim ?? 0.8, rimC: o.rimC });
    // the robe read as a robe: arms hanging at her sides (a shadowed seam each side, the cuffs, a hand), a tied sash
    ctx.save(); ctx.translate(head[0], by); ctx.rotate(rot); ctx.scale(s, s); ctx.lineCap = 'round'; const kd = ttHex(mix(AZ_MOM.knit, '#000000', 0.55));
    for (const sd of [-1, 1]) { const sw = sd * step * 18;
        ctx.strokeStyle = col(kd, 0.75); ctx.lineWidth = 12; ctx.beginPath(); ctx.moveTo(sd * 236, 330); ctx.quadraticCurveTo(sd * 226 + sw * 0.3, 640, sd * 244 + sw, 930); ctx.stroke();
        ctx.fillStyle = kd; ctx.beginPath(); ctx.ellipse(sd * 292 + sw, 940, 64, 20, sd * 0.08, 0, TAU); ctx.fill();
        ctx.fillStyle = ttHex(mix(AZ_SKIN.mom.base, AZ_SKIN.mom.dark, 0.35)); ctx.beginPath(); ctx.ellipse(sd * 286 + sw, 990, 34, 46, 0, 0, TAU); ctx.fill(); }
    ctx.fillStyle = kd; ctx.fillRect(-250, 720, 500, 54); ctx.fillStyle = col(ttHex(mix(AZ_MOM.knit, '#ffffff', 0.15)), 0.35); ctx.fillRect(-250, 722, 500, 10);
    ctx.strokeStyle = kd; ctx.lineWidth = 22; ctx.beginPath(); ctx.moveTo(140, 760); ctx.quadraticCurveTo(170, 900, 150, 1040); ctx.moveTo(180, 760); ctx.quadraticCurveTo(230, 880, 236, 1000); ctx.stroke();
    ctx.restore();
    ctx.restore();
}
