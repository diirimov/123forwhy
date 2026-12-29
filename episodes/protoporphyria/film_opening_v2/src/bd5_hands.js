// ============================================================================
// THE BLACK DEATH · FINAL MASTER · L3 (85.970 - 87.160): THE HANDOFF, an illustrated close-up.
// A doctor's hand (white coat over a blue scrub cuff, a watch) brings a box of antibiotics in from the left, pinched
// between the thumb on its lid and the fingers under its base; the patient's hand (a pale gown sleeve, a hospital band)
// waits palm-up from the right. The box settles into his palm (contact shadow), his fingers close round it, her
// fingers slide out and her hand withdraws. Soft window key, a cool fill, a blurred clinic behind.
//
// The hands are drawn in SIDE VIEW from articulated chains (metacarpal + three phalanges per finger, two for the
// thumb), in three passes so the outline wraps the union of the parts: ink (each part grown by the line width), skin
// (gradient), then the details (joint creases, nails, knuckles, tendons). Local space: the hand points +x from the
// wrist at (0,0); the palm side is +y. A flipped hand (palm up) is mirrored in y.
// ============================================================================
'use strict';
const B5_FING = [   // base along the knuckle line (x, y), segment lengths, base width, a shade (far fingers darker)
    { n: 'little', b: [128, 22], L: [38, 25, 20], w: 16, k: 0.16 },
    { n: 'ring',   b: [146, 10], L: [50, 32, 24], w: 19, k: 0.11 },
    { n: 'middle', b: [154, -2], L: [55, 35, 26], w: 20, k: 0.06 },
    { n: 'index',  b: [150, -14], L: [50, 31, 24], w: 19, k: 0 }];
// capsule between two points with end radii (filled path, no stroke)
function b5Cap(ctx, x0, y0, r0, x1, y1, r1, grow = 0) {
    r0 += grow; r1 += grow; const a = Math.atan2(y1 - y0, x1 - x0), n = [Math.cos(a + Math.PI / 2), Math.sin(a + Math.PI / 2)];
    ctx.beginPath(); ctx.moveTo(x0 + n[0] * r0, y0 + n[1] * r0); ctx.lineTo(x1 + n[0] * r1, y1 + n[1] * r1); ctx.arc(x1, y1, r1, a + Math.PI / 2, a - Math.PI / 2, true);
    ctx.lineTo(x0 - n[0] * r0, y0 - n[1] * r0); ctx.arc(x0, y0, r0, a - Math.PI / 2, a + Math.PI / 2, true); ctx.closePath();
}
// a finger chain: returns the joints [[x,y],...] from the base; curl bends each joint toward the palm (+y)
function b5Chain(bx, by, a0, L, curl, s = 1) {
    const P = [[bx, by]]; let a = a0, x = bx, y = by; const k = [0.75, 1.0, 0.8];
    for (let i = 0; i < L.length; i++) { a += curl * k[i] * (i === 0 ? 0.8 : 1); x += Math.cos(a) * L[i] * s; y += Math.sin(a) * L[i] * s; P.push([x, y]); }
    return P;
}
// the hand's parts as capsules (and the palm as a path), so the three passes can share them
function b5HandParts(o) {
    const parts = [], fc = o.curl || [0, 0, 0, 0], sp = o.spread ?? 0;
    // palm: a soft trapezoid from the wrist to the knuckles (back of the hand on -y, the palm pad on +y)
    const palm = c => { c.beginPath(); c.moveTo(-4, -30); c.bezierCurveTo(50, -36, 110, -30, 152, -22); c.bezierCurveTo(166, -10, 160, 18, 136, 30);
        c.bezierCurveTo(100, 44, 60, 46, 20, 34); c.bezierCurveTo(4, 28, -6, 10, -4, -30); c.closePath(); };
    parts.push({ kind: 'palm', path: palm, z: 1 });
    B5_FING.forEach((f, i) => { const ch = b5Chain(f.b[0], f.b[1], (i - 1.5) * 0.05 * (1 + sp) + (o.fa || 0), f.L, fc[i]);
        const w = [f.w, f.w * 0.9, f.w * 0.8, f.w * 0.68];
        for (let j = 0; j < 3; j++) parts.push({ kind: 'seg', f: i, j, a: ch[j], b: ch[j + 1], r0: w[j] / 2, r1: w[j + 1] / 2, z: 2 + i * 0.1 + (i === 3 ? 0.2 : 0), k: f.k, tip: j === 2 });
        parts.push({ kind: 'joints', f: i, ch, w, k: f.k }); });
    // thumb: from the base of the palm on the near side, its own curl and angle
    const tc = o.tcurl ?? 0.2, ta = o.tang ?? 0.55, tb = b5Chain(38, 18, ta, [52, 34, 28], tc);
    parts.push({ kind: 'thenar', a: [34, 14], b: tb[1], r0: 24, r1: 15, z: 1.5 });
    parts.push({ kind: 'seg', f: 4, j: 1, a: tb[1], b: tb[2], r0: 15, r1: 13, z: o.thumbZ ?? 3, k: 0, thumb: true });
    parts.push({ kind: 'seg', f: 4, j: 2, a: tb[2], b: tb[3], r0: 13, r1: 11, z: o.thumbZ ?? 3, k: 0, thumb: true, tip: true });
    parts.push({ kind: 'joints', f: 4, ch: tb, w: [26, 30, 26, 22], k: 0, thumb: true });
    return parts;
}
// draw a hand: o = { x, y, ang, s, flip, skin, curl[4], tcurl, tang, spread, only: 'thumb' | 'body' | undefined, nails }
function b5Hand(ctx, o) {
    const S = o.skin, parts = b5HandParts(o).filter(p => p.kind !== 'joints'), joints = b5HandParts(o).filter(p => p.kind === 'joints');
    const sel = p => o.only === 'thumb' ? p.thumb : o.only === 'body' ? !p.thumb : true;
    ctx.save(); ctx.translate(o.x, o.y); ctx.rotate(o.ang || 0); ctx.scale(o.s, o.s * (o.flip ? -1 : 1));
    const draw = (p, grow) => { if (p.kind === 'palm') { if (grow) { ctx.save(); ctx.lineWidth = grow * 2; ctx.lineJoin = 'round'; p.path(ctx); ctx.stroke(); ctx.restore(); } p.path(ctx); ctx.fill(); }
        else b5Cap(ctx, p.a[0], p.a[1], p.r0, p.b[0], p.b[1], p.r1, grow); if (p.kind !== 'palm') ctx.fill(); };
    const list = parts.filter(sel).sort((a, b) => a.z - b.z);
    // the fingers are layered: draw them far-to-near, each with its own ink so their edges read against each other
    const ink = '#3a2218', lw = 2.6 / o.s;
    const layers = [...new Set(list.map(p => p.kind === 'seg' ? p.f : -1))];
    for (const L of layers) { const grp = list.filter(p => (p.kind === 'seg' ? p.f : -1) === L);
        ctx.fillStyle = ink; ctx.strokeStyle = ink; for (const p of grp) draw(p, lw);
        const g = ctx.createLinearGradient(0, -40, 0, 50); const kk = grp[0].k || 0;
        g.addColorStop(0, ttHex(mix(S.light, S.base, 0.35 + kk))); g.addColorStop(0.55, ttHex(mix(S.base, S.dark, kk))); g.addColorStop(1, ttHex(mix(S.base, S.dark, 0.35 + kk)));
        ctx.fillStyle = g; for (const p of grp) draw(p, 0);
        // details on this layer: joint creases on the back, nails at the tips, the knuckle bumps
        for (const p of grp) if (p.kind === 'seg') { const a = Math.atan2(p.b[1] - p.a[1], p.b[0] - p.a[0]), n = [-Math.sin(a), Math.cos(a)];
            if (p.tip && o.nails !== false) { const nx = lerp(p.a[0], p.b[0], 0.62), ny = lerp(p.a[1], p.b[1], 0.62);
                ctx.save(); ctx.translate(nx - n[0] * p.r1 * 0.45, ny - n[1] * p.r1 * 0.45); ctx.rotate(a); ctx.fillStyle = 'rgba(255,236,226,0.75)'; ctx.beginPath(); ctx.ellipse(2, 0, p.r1 * 1.15, p.r1 * 0.42, 0, 0, TAU); ctx.fill();
                ctx.strokeStyle = 'rgba(120,70,60,0.45)'; ctx.lineWidth = 1.2 / o.s; ctx.stroke(); ctx.restore(); }
            if (p.j >= 1) { ctx.strokeStyle = `rgba(110,60,46,${0.38})`; ctx.lineWidth = 1.5 / o.s; for (const d of [-2.5, 2.5]) { ctx.beginPath(); ctx.moveTo(p.a[0] - n[0] * p.r0 * 0.95 + Math.cos(a) * d, p.a[1] - n[1] * p.r0 * 0.95 + Math.sin(a) * d); ctx.lineTo(p.a[0] - n[0] * p.r0 * 0.3 + Math.cos(a) * d, p.a[1] - n[1] * p.r0 * 0.3 + Math.sin(a) * d); ctx.stroke(); } }
            // a soft highlight along the back of each phalanx (the key light from above)
            ctx.strokeStyle = 'rgba(255,240,226,0.32)'; ctx.lineWidth = 3 / o.s; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(p.a[0] - n[0] * p.r0 * 0.6, p.a[1] - n[1] * p.r0 * 0.6); ctx.lineTo(p.b[0] - n[0] * p.r1 * 0.6, p.b[1] - n[1] * p.r1 * 0.6); ctx.stroke(); }
        if (L === -1) {   // the back of the hand: tendons fanning to the knuckles, the knuckle bumps, a palm crease below
            ctx.strokeStyle = 'rgba(120,70,56,0.18)'; ctx.lineWidth = 2.2 / o.s; for (const f of B5_FING) { ctx.beginPath(); ctx.moveTo(10, -16); ctx.quadraticCurveTo(80, f.b[1] * 0.3 - 18, f.b[0] - 8, f.b[1] - f.w * 0.3); ctx.stroke(); }
            ctx.fillStyle = 'rgba(255,236,220,0.22)'; for (const f of B5_FING) { ctx.beginPath(); ctx.ellipse(f.b[0] - 4, f.b[1] - f.w * 0.42, 9, 5, 0, 0, TAU); ctx.fill(); }
            ctx.strokeStyle = 'rgba(110,60,46,0.3)'; ctx.lineWidth = 1.6 / o.s; ctx.beginPath(); ctx.moveTo(40, 34); ctx.quadraticCurveTo(90, 26, 130, 30); ctx.stroke(); }
    }
    ctx.restore();
}
// a sleeve tube from off-screen to the wrist (cuff), with folds
function b5Sleeve(ctx, x0, y0, x1, y1, r0, r1, c, cuff, Lk) {
    ctx.save(); const g = ctx.createLinearGradient(0, Math.min(y0, y1) - r0, 0, Math.max(y0, y1) + r0); g.addColorStop(0, ttHex(mix(c, '#ffffff', 0.25))); g.addColorStop(0.5, c); g.addColorStop(1, ttHex(mix(c, '#203040', 0.3)));
    ctx.fillStyle = '#2a2a34'; b5Cap(ctx, x0, y0, r0, x1, y1, r1, 2.6); ctx.fill(); ctx.fillStyle = g; b5Cap(ctx, x0, y0, r0, x1, y1, r1); ctx.fill();
    const a = Math.atan2(y1 - y0, x1 - x0), n = [-Math.sin(a), Math.cos(a)];
    ctx.strokeStyle = 'rgba(40,50,70,0.18)'; ctx.lineWidth = 3; for (let k = 1; k < 4; k++) { const u = k / 4.4, px = lerp(x0, x1, u), py = lerp(y0, y1, u), r = lerp(r0, r1, u); ctx.beginPath(); ctx.moveTo(px - n[0] * r * 0.8, py - n[1] * r * 0.8); ctx.quadraticCurveTo(px + Math.cos(a) * 30, py + Math.sin(a) * 30, px + n[0] * r * 0.7, py + n[1] * r * 0.7); ctx.stroke(); }
    if (cuff) { ctx.fillStyle = '#2a2a34'; b5Cap(ctx, x1 - Math.cos(a) * 26, y1 - Math.sin(a) * 26, r1 * 0.98, x1, y1, r1 * 0.98, 2.6); ctx.fill(); ctx.fillStyle = cuff; b5Cap(ctx, x1 - Math.cos(a) * 26, y1 - Math.sin(a) * 26, r1 * 0.98, x1, y1, r1 * 0.98); ctx.fill(); }
    ctx.restore();
}
// the medicine box in 3/4: front, top and end faces, a label
function b5Box(ctx, x, y, w, h, d, rot) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot); const L = -w / 2, T = -h / 2, dx = d * 0.55, dy = -d * 0.8;
    ctx.lineJoin = 'round'; ctx.strokeStyle = '#4a5662'; ctx.lineWidth = 2.6;
    ctx.fillStyle = '#e8eef3'; ctx.beginPath(); ctx.moveTo(L, T); ctx.lineTo(L + dx, T + dy); ctx.lineTo(L + w + dx, T + dy); ctx.lineTo(L + w, T); ctx.closePath(); ctx.fill(); ctx.stroke();   // top
    ctx.fillStyle = '#b8c4ce'; ctx.beginPath(); ctx.moveTo(L + w, T); ctx.lineTo(L + w + dx, T + dy); ctx.lineTo(L + w + dx, T + h + dy); ctx.lineTo(L + w, T + h); ctx.closePath(); ctx.fill(); ctx.stroke();   // end
    const g = ctx.createLinearGradient(0, T, 0, T + h); g.addColorStop(0, '#ffffff'); g.addColorStop(1, '#d6dee6'); ctx.fillStyle = g; ctx.fillRect(L, T, w, h); ctx.strokeRect(L, T, w, h);   // front
    ctx.fillStyle = '#2f7fc0'; ctx.fillRect(L, T + h * 0.16, w, h * 0.2); ctx.fillStyle = '#ffffff'; ctx.font = `800 ${h * 0.15}px Inter`; ctx.textAlign = 'left'; ctx.textBaseline = 'middle'; ctx.fillText('Rx', L + 14, T + h * 0.26);
    ctx.fillStyle = '#3a4652'; ctx.font = `700 ${h * 0.13}px Inter`; ctx.fillText('ANTIBIOTIC', L + 14, T + h * 0.53); ctx.fillStyle = '#8a96a2'; ctx.fillRect(L + 14, T + h * 0.68, w * 0.5, 5); ctx.fillRect(L + 14, T + h * 0.78, w * 0.34, 5);
    ctx.fillStyle = '#d04a3a'; ctx.beginPath(); ctx.arc(L + w - 30, T + h * 0.6, 12, 0, TAU); ctx.fill(); ctx.fillStyle = '#fff'; ctx.fillRect(L + w - 32, T + h * 0.6 - 8, 4, 16); ctx.fillRect(L + w - 38, T + h * 0.6 - 2, 16, 4);
    ctx.restore();
}
function b5HandsShot(ctx, lt, t, dur) {
    const t0 = BAR_T(48), b = BM.beat, u = lt / dur;
    // phases: in (0 - 0.55 b) - contact (0.7 b) - his fingers close (0.75 - 1.25 b) - her fingers slide out, withdraw (1.2 - 2.2 b)
    const inQ = easeOut(clamp((t - t0) / (0.62 * b)), 2.2), con = smooth(span(t, t0 + 0.55 * b, t0 + 0.8 * b)), close = smooth(span(t, t0 + 0.75 * b, t0 + 1.3 * b)), out = smooth(span(t, t0 + 1.2 * b, t0 + 2.3 * b));
    const cam = { x: 0, y: 0, z: 1.02 + 0.04 * u, r: 0 };
    // the blurred clinic: the lab set at a low resolution (soft key 7), the window glowing
    soft(ctx, 'b5bg', 7, c => { bdLab(c, t, { x: -120, y: -260, z: 1.35, r: 0 }, { scope: false }); glow(c, 880, 420, 520, '#ffffff', 0.5); });
    ctx.save(); ctx.fillStyle = 'rgba(214,226,234,0.28)'; ctx.fillRect(0, 0, W, H); ctx.restore();
    // a soft bokeh of the room's lights
    for (let k = 0; k < 9; k++) { const r = rngFrom(4100 + k), x = r() * W, y = 150 + r() * 700, rr = 40 + r() * 70; ctx.fillStyle = `rgba(255,255,255,${0.06 + r() * 0.08})`; ellipse(ctx, x + Math.sin(t * 0.3 + k) * 6, y, rr, rr); ctx.fill(); }
    // a bed rail and blanket edge low in frame (soft), so the hands meet over the bed
    soft(ctx, 'b5bed', 3, c => { c.fillStyle = lg(c, 0, 1180, 0, 1920, [[0, '#c8d6e0'], [1, '#7a8a98']]); c.fillRect(0, 1180, W, 760); c.strokeStyle = 'rgba(90,110,130,0.5)'; c.lineWidth = 10; c.beginPath(); c.moveTo(0, 1200); c.quadraticCurveTo(540, 1160, W, 1210); c.stroke(); });
    const DOC = BD_SKIN.asia, PAT = BD_SKIN.pale;
    layer(ctx, cam, 1, () => {
        // the box: carried in from the upper left by her hand (palm down, fingers over the lid, thumb on its end), set
        // down into his open palm on the contact, then drawn a touch toward him as his fingers close
        const bx = lerp(360, 700, inQ) + 24 * out, by = lerp(720, 952, inQ) + 8 * con, brot = lerp(-0.2, 0, inQ);
        // HIS hand, palm up from the right (wrist off the right edge), the gown sleeve and the hospital band on the wrist
        const pw = [1120 + 10 * out, 1082 + 4 * Math.sin(t * 1.7)], pa = Math.PI + 0.08;
        b5Sleeve(ctx, 1560, 1150, pw[0] + 170, pw[1] + 22, 100, 72, '#a8c4d8', null);
        ctx.save(); ctx.fillStyle = '#3a2218'; b5Cap(ctx, pw[0] + 190, pw[1] + 22, 58, pw[0] + 6, pw[1] + 2, 48, 2.6); ctx.fill(); const fg = ctx.createLinearGradient(0, pw[1] - 60, 0, pw[1] + 60); fg.addColorStop(0, PAT.light); fg.addColorStop(0.6, PAT.base); fg.addColorStop(1, ttHex(mix(PAT.base, PAT.dark, 0.35))); ctx.fillStyle = fg; b5Cap(ctx, pw[0] + 190, pw[1] + 22, 58, pw[0] + 6, pw[1] + 2, 48); ctx.fill();
        ctx.fillStyle = '#3a4048'; b5Cap(ctx, pw[0] + 96, pw[1] + 12, 53, pw[0] + 70, pw[1] + 9, 52, 2.2); ctx.fill(); ctx.fillStyle = '#f4f6f8'; b5Cap(ctx, pw[0] + 96, pw[1] + 12, 53, pw[0] + 70, pw[1] + 9, 52); ctx.fill(); ctx.fillStyle = '#3a8ac8'; ctx.fillRect(pw[0] + 74, pw[1] - 18, 16, 22); ctx.restore();
        const pc = lerp(0.04, 0.55, close), PH = { x: pw[0], y: pw[1], ang: pa, s: 2.0, skin: PAT, curl: [pc * 0.9, pc, pc * 1.05, pc * 1.1], tcurl: lerp(0.3, 0.42, close), tang: lerp(0.05, 0.28, close), spread: lerp(0.35, 0.05, close), nails: false };
        b5Hand(ctx, PH);
        // the contact shadow of the box in his palm, then the box
        ctx.save(); ctx.fillStyle = `rgba(40,50,60,${0.25 * con})`; ctx.beginPath(); ctx.ellipse(bx + 30, by + 86, 170, 18, 0, 0, TAU); ctx.fill(); ctx.restore();
        b5Box(ctx, bx, by, 300, 160, 70, brot);
        // his fingers, closing, come up over the front of the box
        if (close > 0.3) { ctx.save(); ctx.globalAlpha = clamp((close - 0.3) / 0.2); b5Hand(ctx, PH); ctx.restore(); }
        // HER hand over the box (palm down): fingers curled over the lid, thumb against its near end; on the release the
        // fingers open and the hand lifts away up-left; the white coat sleeve over a blue scrub cuff, and a watch
        const dw = [bx - 276 - 40 * inQ * 0 - 230 * out, by - 230 - 150 * out], da = 0.35 - 0.15 * out;
        const dc = lerp(0.62, 0.22, out), dt = lerp(0.62, 0.06, smooth(clamp(out * 1.6)));
        const dsl = [dw[0] - Math.cos(da) * 30, dw[1] - Math.sin(da) * 30];
        b5Sleeve(ctx, dsl[0] - Math.cos(da) * 600, dsl[1] - Math.sin(da) * 600, dsl[0], dsl[1], 100, 74, '#f2f4f6', '#3a6a8a');
        ctx.save(); ctx.translate(dw[0] - 10, dw[1]); ctx.rotate(da); ctx.fillStyle = '#2a2e34'; ctx.fillRect(-12, -54, 26, 108); ctx.fillStyle = '#c8ccd2'; ellipse(ctx, 1, -50, 22, 17); ctx.fill(); ctx.restore();
        b5Hand(ctx, { x: dw[0], y: dw[1], ang: da, s: 1.9, skin: DOC, curl: [dc, dc * 1.05, dc * 1.08, dc * 1.12], tcurl: lerp(0.22, -0.1, out), tang: dt, spread: 0.06 });
    });
    bd2Light(ctx, '#b8bcc4', [{ x: 860, y: 380, r: 1500, c: '#fff6ea', k: 0.75, bloom: 120 }, { x: 560, y: 900, r: 700, c: '#ffffff', k: 0.3 }]);
}
