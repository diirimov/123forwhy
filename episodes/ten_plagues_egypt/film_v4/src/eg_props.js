// ============================================================================
// THE TEN PLAGUES OF EGYPT · V2 props and painters shared by the opening's shots (from the V1 eg_open.js, with the
// V1 shot definitions removed; the V2 shots are in eg_shots.js).
// ============================================================================
'use strict';
const EGO = { sunX: 330, sunH: 200 };
const HOOK_T = EVT('hook');
function hookSteps(t, a, b) { let s = 0; for (const h of HOOK_T) { if (h < a - 1e-6 || h >= b) continue; if (h > t) break; s += easeOut(clamp((t - h) / 0.32), 2); } return s; }
const LT_FACE = { x: -0.55, key: '#ffc888', amb: '#1c1030', rim: '#ffd890', rimK: 0.9, k: 1 };
const LT_BACK = { x: -0.75, key: '#ffb868', amb: '#180c24', rim: '#ffd890', rimK: 1, k: 0.7 };
// ---------------------------------------------------------------- shared painters
function egDust(ctx, t, seed, n, x0, y0, w, h, c = '#ffe0a0', a = 0.5) {
    const r = rngFrom(seed); ctx.save(); ctx.globalCompositeOperation = 'lighter';
    for (let i = 0; i < n; i++) {
        const sp = 6 + r() * 16, ph = r() * 100, x = x0 + ((r() * w + t * sp * (r() < 0.5 ? 1 : -0.6) + Math.sin(t * 0.7 + ph) * 14) % w + w) % w, y = y0 + ((r() * h - t * sp * 0.4 + Math.cos(t * 0.5 + ph) * 10) % h + h) % h;
        const rr = 1.2 + r() * 2.8, tw = 0.5 + 0.5 * Math.sin(t * (1 + r() * 3) + ph);
        ctx.fillStyle = col(c, a * tw * (0.4 + r() * 0.6)); ctx.beginPath(); ctx.arc(x, y, rr, 0, TAU); ctx.fill();
    }
    ctx.restore();
}
// the world, rendered once into a pooled canvas and drawn back blurred (shallow depth of field behind close-ups)
function egWorldBlur(ctx, cam, t, o, blur) {
    const c = pooled('egwb', W, H), x = c.getContext('2d');
    egWorld(x, cam, t, o);
    ctx.save(); ctx.filter = `blur(${blur}px)`; ctx.drawImage(c, 0, 0); ctx.restore();
}
// a red under-glow from the river on whatever is drawn below it (faces close to the water)
function egRedGlow(ctx, x, y, r, a) { ctx.save(); ctx.globalCompositeOperation = 'soft-light'; ctx.fillStyle = rg(ctx, x, y, 0, r, [[0, col('#ff3a2a', a)], [1, col('#ff3a2a', 0)]]); ctx.fillRect(0, 0, W, H); ctx.restore(); }
// ---------------------------------------------------------------- the palace terrace (S1 foreground)
function egTerrace(ctx, t, o = {}) {
    const yTop = o.y ?? 1330;
    // the parapet: a lit coping on top (it catches the low sun), a painted khekher frieze, the shaded stone face
    ctx.fillStyle = lg(ctx, 0, yTop - 26, 0, yTop + 10, [[0, '#ffe6b0'], [0.4, '#e8b870'], [1, '#8a5a3a']]); ctx.fillRect(-20, yTop - 26, W + 40, 36);
    ctx.fillStyle = lg(ctx, 0, yTop + 10, 0, H, [[0, '#4a2c2c'], [0.3, '#2e1a22'], [1, '#140a10']]); ctx.fillRect(-20, yTop + 10, W + 40, H - yTop);
    ctx.fillStyle = col('#000000', 0.35); ctx.fillRect(-20, yTop + 10, W + 40, 14);
    // frieze: alternating lapis / gold / carnelian panels with a dark rule above and below
    const fy = yTop + 40, fh = 56;
    for (let i = -1; i < 24; i++) {
        const x = i * 48 + 6, c = ['#1f3f94', '#c8962e', '#9a2a22', '#c8962e'][((i % 4) + 4) % 4];
        ctx.fillStyle = col(c, 0.7); ctx.beginPath(); ctx.moveTo(x, fy + fh); ctx.lineTo(x, fy + 12); ctx.quadraticCurveTo(x + 18, fy - 4, x + 36, fy + 12); ctx.lineTo(x + 36, fy + fh); ctx.fill();
        ctx.fillStyle = col('#f0d090', 0.25); ctx.fillRect(x + 15, fy + 18, 6, fh - 24);
    }
    ctx.fillStyle = col('#e8c070', 0.5); ctx.fillRect(-20, fy - 8, W + 40, 4); ctx.fillRect(-20, fy + fh + 6, W + 40, 4);
    // the warm bounce along the coping
    glow(ctx, 260, yTop - 10, 520, '#ffb060', 0.18, 'lighter');
}
// a papyrus column in the near foreground, backlit: a dark shaft with a gold rim, bands, an open umbel capital
function egFgColumn(ctx, x, w, yTop, yBot, t) {
    ctx.save();
    ctx.fillStyle = lg(ctx, x - w / 2, 0, x + w / 2, 0, [[0, '#1a0e12'], [0.7, '#2a1a1a'], [0.92, '#6a4630'], [1, '#e8b070']]);
    ctx.fillRect(x - w / 2, yTop + 210, w, yBot - yTop - 210);
    // bands under the capital (painted: lapis, gold, carnelian)
    for (let q = 0; q < 5; q++) { ctx.fillStyle = ['#16245a', '#8a6420', '#5a1a14', '#8a6420', '#16245a'][q]; ctx.fillRect(x - w / 2, yTop + 210 + q * 16, w, 10); }
    // umbel capital: a flaring bell with sepal lines
    ctx.fillStyle = lg(ctx, x - w, 0, x + w, 0, [[0, '#140a0e'], [0.75, '#2c1c1c'], [0.95, '#8a6038'], [1, '#f0c080']]);
    ctx.beginPath(); ctx.moveTo(x - w / 2, yTop + 214); ctx.quadraticCurveTo(x - w * 1.05, yTop + 120, x - w * 1.05, yTop + 30); ctx.lineTo(x + w * 1.05, yTop + 30); ctx.quadraticCurveTo(x + w * 1.05, yTop + 120, x + w / 2, yTop + 214); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = col('#3a6a4a', 0.5); ctx.lineWidth = 3; for (let q = -4; q <= 4; q++) { ctx.beginPath(); ctx.moveTo(x + q * w * 0.09, yTop + 210); ctx.lineTo(x + q * w * 0.24, yTop + 36); ctx.stroke(); }
    ctx.fillStyle = '#1a1012'; ctx.fillRect(x - w * 0.8, yTop - 10, w * 1.6, 44);
    ctx.fillStyle = col('#f0c080', 0.6); ctx.fillRect(x + w * 0.8 - 6, yTop - 10, 6, 44);
    ctx.restore();
}
// ---------------------------------------------------------------- S1 · the terrace (0 → 1.791)
// the tide: from far upstream it crawls downstream toward the palace, a step forward on every note of the hook
function egFrontS1(t) { return 2900 - 900 * easeInOut(clamp(t / 1.79), 1.4) - 300 * hookSteps(t, 0, 1.79); }
// ---------------------------------------------------------------- S2a · the jar (1.791 → 2.687)
function egJar(ctx, x, y, s, rot) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
    const body = () => { ctx.beginPath(); ctx.moveTo(-46, -120); ctx.quadraticCurveTo(-60, -98, -110, -60); ctx.bezierCurveTo(-170, -10, -150, 120, -70, 170); ctx.quadraticCurveTo(0, 196, 70, 170); ctx.bezierCurveTo(150, 120, 170, -10, 110, -60); ctx.quadraticCurveTo(60, -98, 46, -120); ctx.closePath(); };
    body(); ctx.fillStyle = rg(ctx, -50, -30, 10, 210, [[0, '#e8945a'], [0.45, '#b8603a'], [1, '#5a2414']]); ctx.fill();
    ctx.save(); body(); ctx.clip();
    // painted bands: a black line, a lapis band with lotus petals, a black line
    ctx.strokeStyle = '#2a140c'; ctx.lineWidth = 6; ctx.beginPath(); ctx.ellipse(0, -30, 170, 26, 0, 0, Math.PI); ctx.stroke();
    ctx.fillStyle = '#1f3f94'; ctx.beginPath(); ctx.ellipse(0, -8, 170, 30, 0, 0, Math.PI); ctx.ellipse(0, 10, 170, 30, 0, Math.PI, 0, true); ctx.fill();
    ctx.fillStyle = '#e8c070'; for (let q = -6; q <= 6; q++) { const xx = q * 22, yy = 10 + Math.sqrt(Math.max(0, 1 - (xx / 170) ** 2)) * 26; ctx.beginPath(); ctx.moveTo(xx - 7, yy - 6); ctx.quadraticCurveTo(xx, yy - 24, xx + 7, yy - 6); ctx.fill(); }
    ctx.strokeStyle = '#2a140c'; ctx.lineWidth = 6; ctx.beginPath(); ctx.ellipse(0, 50, 170, 32, 0, 0, Math.PI); ctx.stroke();
    ctx.fillStyle = col('#fff0d0', 0.22); ctx.beginPath(); ctx.ellipse(-70, -20, 26, 80, 0.2, 0, TAU); ctx.fill();
    ctx.restore();
    ctx.strokeStyle = '#2a120a'; ctx.lineWidth = 4; body(); ctx.stroke();
    // neck and rim (we look down into the mouth: a dark ellipse)
    ctx.fillStyle = lg(ctx, -50, 0, 50, 0, [[0, '#c87448'], [0.5, '#e0905a'], [1, '#7a3a20']]); ctx.fillRect(-48, -150, 96, 34);
    ctx.fillStyle = '#d0804c'; ctx.beginPath(); ctx.ellipse(0, -150, 60, 20, 0, 0, TAU); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#2a0e08'; ctx.beginPath(); ctx.ellipse(0, -150, 44, 13, 0, 0, TAU); ctx.fill();
    ctx.restore();
}
// close water seen from above at a slant: sky reflected gold far, turquoise near; perspective ripples
function egWaterClose(ctx, t, o = {}) {
    const hz = o.hz ?? -200;
    ctx.fillStyle = lg(ctx, 0, 0, 0, H, [[0, '#d8a060'], [0.18, '#7aa0a0'], [0.5, '#2a7a8a'], [1, '#0e3a52']]); ctx.fillRect(0, 0, W, H);
    // the far bank's reflection at the top: a dark band of palms and houses, broken by ripples
    for (let i = 0; i < 40; i++) { const y = 40 + i * 6, a = 0.5 * (1 - i / 40); ctx.fillStyle = col('#1a3020', a); const off = Math.sin(t * 2 + i * 0.9) * 12; ctx.fillRect(off - 20, y, W + 40, 3); }
    // ripples: horizontal glints, denser and shorter toward the top
    const r = rngFrom(41); ctx.lineCap = 'round';
    for (let i = 0; i < 260; i++) {
        const v = r(), y = 120 + Math.pow(v, 1.6) * (H - 100), k = 0.3 + v * 1.4, x = ((r() * W * 1.4 + t * (20 + r() * 30) * (r() < 0.5 ? 1 : -1)) % (W * 1.4) + W * 1.4) % (W * 1.4) - W * 0.2;
        const len = (20 + r() * 60) * k, a = 0.12 + 0.3 * r();
        ctx.strokeStyle = col(r() < 0.55 ? '#f0f8f0' : '#06283a', a); ctx.lineWidth = 1.5 + 2.5 * k * r();
        ctx.beginPath(); ctx.moveTo(x - len / 2, y + Math.sin(t * 3 + i) * 2 * k); ctx.quadraticCurveTo(x, y - 3 * k, x + len / 2, y + Math.sin(t * 3 + i + 1) * 2 * k); ctx.stroke();
    }
}
// ink-in-water: crimson clouds that bloom out of a point and spread, with curling filaments (no gore: colour only)
function egBloom(ctx, cx, cy, t, t0, o = {}) {
    const u = t - t0; if (u <= 0) return;
    const r = rngFrom(o.seed || 51), n = o.n || 46, sc = o.s || 1;
    ctx.save();
    for (let i = 0; i < n; i++) {
        const st = r() * (o.spread ?? 0.5), uu = u - st; const a0 = r() * TAU, sp = (120 + r() * 360) * sc, rr0 = (30 + r() * 60) * sc;
        if (uu <= 0) { r(); r(); continue; }
        const g = 1 - Math.exp(-uu / 0.55), d = sp * g, px = cx + Math.cos(a0) * d + Math.sin(t * 0.9 + i) * 10 * g, py = cy + Math.sin(a0) * d * 0.55 + Math.cos(t * 0.7 + i) * 6 * g;
        const rad = rr0 * (0.4 + 1.8 * g), al = (0.35 + 0.3 * r()) * clamp(uu / 0.12) * (o.a ?? 1);
        const c1 = r() < 0.5 ? '#9a0e14' : '#c0222a';
        ctx.fillStyle = rg(ctx, px, py, 0, rad, [[0, col(c1, al)], [0.55, col('#7a0a10', al * 0.6)], [1, col('#7a0a10', 0)]]);
        ctx.beginPath(); ctx.ellipse(px, py, rad * 1.25, rad * 0.7, a0 * 0.3, 0, TAU); ctx.fill();
    }
    // filaments: curling threads of red that lead the cloud
    ctx.lineCap = 'round';
    for (let i = 0; i < 18; i++) {
        const a0 = hash(i * 3.1 + (o.seed || 0)) * TAU, L = (160 + hash(i * 7.7) * 300) * sc * (1 - Math.exp(-u / 0.5)), cu = (hash(i * 1.9) - 0.5) * 2.4;
        ctx.strokeStyle = col('#b0141c', 0.35 * clamp(u / 0.15)); ctx.lineWidth = (3 + hash(i * 4.4) * 5) * sc;
        ctx.beginPath(); ctx.moveTo(cx, cy);
        for (let q = 1; q <= 8; q++) { const v = q / 8, ang = a0 + cu * v + Math.sin(t * 1.5 + i + v * 3) * 0.2; ctx.lineTo(cx + Math.cos(ang) * L * v, cy + Math.sin(ang) * L * v * 0.55); }
        ctx.stroke();
    }
    ctx.restore();
}
function egRings(ctx, cx, cy, t, t0, n = 4, sc = 1) {
    for (let i = 0; i < n; i++) { const u = t - t0 - i * 0.12; if (u <= 0) continue; const R = (40 + 420 * (1 - Math.exp(-u / 0.6))) * sc, a = 0.5 * Math.exp(-u / 0.7);
        ctx.strokeStyle = col('#f4fff8', a); ctx.lineWidth = 3; ctx.beginPath(); ctx.ellipse(cx, cy, R, R * 0.36, 0, 0, TAU); ctx.stroke();
        ctx.strokeStyle = col('#04202e', a * 0.6); ctx.lineWidth = 3; ctx.beginPath(); ctx.ellipse(cx, cy + 5, R * 0.98, R * 0.35, 0, 0, TAU); ctx.stroke(); }
}
function egLotusPads(ctx, t, seed) {
    // lily pads and two blue lotus flowers floating at the frame edges, slightly soft (out of focus), drifting
    const r = rngFrom(seed); ctx.save(); ctx.filter = 'blur(2px)';
    const pads = [[60, 1500, 150], [180, 1750, 190], [-20, 1250, 120], [1010, 1580, 170], [930, 1840, 200], [1060, 1300, 110], [120, 520, 70], [990, 640, 80]];
    for (const [x0, y0, R] of pads) {
        const x = x0 + Math.sin(t * 0.5 + x0) * 8, y = y0 + Math.cos(t * 0.6 + y0) * 4, rot = r() * TAU, notch = 0.35;
        ctx.save(); ctx.translate(x, y); ctx.scale(1, 0.42); ctx.rotate(rot);
        ctx.fillStyle = col('#06202a', 0.35); ctx.beginPath(); ctx.moveTo(0, 0); ctx.arc(8, 14, R, notch, TAU - 0.05); ctx.closePath(); ctx.fill();
        ctx.fillStyle = rg(ctx, -R * 0.3, -R * 0.3, 4, R * 1.1, [[0, '#7aa848'], [0.6, '#3e7a30'], [1, '#24521e']]); ctx.beginPath(); ctx.moveTo(0, 0); ctx.arc(0, 0, R, notch, TAU - 0.05); ctx.closePath(); ctx.fill();
        ctx.strokeStyle = col('#1a3a14', 0.5); ctx.lineWidth = 3; for (let q = 0; q < 9; q++) { const aa = notch + (TAU - notch) * q / 9; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(Math.cos(aa) * R * 0.9, Math.sin(aa) * R * 0.9); ctx.stroke(); }
        ctx.strokeStyle = col('#d8f0a0', 0.4); ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(0, 0, R - 2, notch + 0.3, Math.PI); ctx.stroke();
        ctx.restore();
    }
    // blue lotus (Nymphaea caerulea): pointed petals, a gold heart
    for (const [x0, y0, sc] of [[150, 1660, 1.0], [960, 1720, 1.15]]) {
        const x = x0 + Math.sin(t * 0.5 + x0) * 8, y = y0 + Math.cos(t * 0.6 + y0) * 4;
        ctx.save(); ctx.translate(x, y); ctx.scale(sc, sc);
        for (let q = 0; q < 9; q++) { const aa = -Math.PI / 2 + (q / 8 - 0.5) * 2.6, L = q % 2 ? 70 : 90;
            ctx.save(); ctx.rotate(aa + Math.PI / 2); ctx.fillStyle = lg(ctx, 0, 0, 0, -L, [[0, '#e8f0ff'], [0.5, '#8aa8f0'], [1, '#4a6ad8']]); ctx.beginPath(); ctx.moveTo(-14, 0); ctx.quadraticCurveTo(-18, -L * 0.6, 0, -L); ctx.quadraticCurveTo(18, -L * 0.6, 14, 0); ctx.closePath(); ctx.fill(); ctx.restore(); }
        ctx.fillStyle = '#f2c040'; ctx.beginPath(); ctx.ellipse(0, -6, 18, 10, 0, 0, TAU); ctx.fill();
        ctx.restore();
    }
    ctx.restore();
}
// ---------------------------------------------------------------- S2b · Nefret recoils (2.687 → 3.582)
const EX_SHOCK = { browIn: 0.9, browUp: 0.9, wide: 0.55, open: 1.15, jaw: 0.2, flare: 0.35, nostril: 0.2 };
// ---------------------------------------------------------------- S3 · THE DROP: the aerial (3.582 → 6.269)
function egFrontS3(t) { return 700 - 2700 * easeOut(clamp((t - 3.40) / 1.9), 1.7); }
// ---------------------------------------------------------------- S4 · the quay (6.269 → 8.507)
// Sahu in his papyrus skiff (a backlit silhouette with a gold rim) heaves the net on 7.164: it comes up pouring red
function egFisher(ctx, x, y, s, t, heave) {
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    const ink = '#1a0c0a', rim = '#ffc870', bob = Math.sin(t * 2.1) * 3;
    ctx.translate(0, bob);
    // reflection of the hull on the red water
    ctx.fillStyle = col('#3a0408', 0.5); ctx.beginPath(); ctx.ellipse(0, 26, 330, 22, 0, 0, TAU); ctx.fill();
    // the skiff: a papyrus crescent, bound ends upturned, lashings
    ctx.fillStyle = lg(ctx, 0, -40, 0, 30, [[0, '#8a6a32'], [0.5, '#5a401c'], [1, '#2a1a0c']]); ctx.beginPath(); ctx.moveTo(-340, -86); ctx.quadraticCurveTo(-260, 20, 0, 24); ctx.quadraticCurveTo(260, 20, 340, -96); ctx.quadraticCurveTo(250, -12, 0, -16); ctx.quadraticCurveTo(-250, -12, -340, -86); ctx.fill();
    ctx.strokeStyle = col('#e0b060', 0.55); ctx.lineWidth = 3; for (let q = -7; q <= 7; q++) { ctx.beginPath(); ctx.moveTo(q * 38, -16 + Math.abs(q) * 1.4); ctx.lineTo(q * 38, 20 - Math.abs(q) * 1.0); ctx.stroke(); }
    ctx.strokeStyle = col('#ffd890', 0.6); ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(-330, -84); ctx.quadraticCurveTo(-250, -12, 0, -16); ctx.quadraticCurveTo(250, -12, 330, -94); ctx.stroke();
    // the man: braced, leaning back as he hauls. torso / head / kilt as one silhouette, gold rim on the sun side
    const lean = -0.12 - 0.38 * heave, px = -30, py = -18;
    const sh = [px + Math.sin(lean) * -200, py - Math.cos(lean) * 200];
    ctx.strokeStyle = ink; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    ctx.lineWidth = 30; ctx.beginPath(); ctx.moveTo(px - 8, py); ctx.lineTo(px - 70, py + 6); ctx.lineTo(px - 96, -10); ctx.stroke();   // back leg, kneeling
    ctx.beginPath(); ctx.moveTo(px + 12, py); ctx.lineTo(px + 70, py - 50); ctx.lineTo(px + 92, -12); ctx.stroke();                      // front leg, braced
    ctx.save(); ctx.translate(px, py); ctx.rotate(lean);
    ctx.fillStyle = ink;
    ctx.beginPath(); ctx.moveTo(-40, 6); ctx.lineTo(44, 6); ctx.lineTo(34, -74); ctx.lineTo(-30, -74); ctx.closePath(); ctx.fill();
    ctx.beginPath(); ctx.moveTo(-30, -70); ctx.quadraticCurveTo(-46, -150, -44, -190); ctx.quadraticCurveTo(0, -212, 44, -190); ctx.quadraticCurveTo(46, -150, 30, -70); ctx.closePath(); ctx.fill();
    ctx.fillRect(-12, -222, 24, 30); ctx.beginPath(); ctx.ellipse(2, -246, 30, 34, 0, 0, TAU); ctx.fill();
    ctx.strokeStyle = rim; ctx.lineWidth = 4; ctx.beginPath(); ctx.ellipse(2, -246, 30, 34, 0, Math.PI * 0.55, Math.PI * 1.4); ctx.stroke(); ctx.beginPath(); ctx.moveTo(-44, -188); ctx.quadraticCurveTo(-46, -150, -30, -70); ctx.stroke();
    ctx.restore();
    // arms: shoulder → hands on the net's rope, rising with the heave
    const hnx = 140 + 40 * heave, hny = -110 - 170 * heave;
    ctx.strokeStyle = ink; ctx.lineWidth = 22; ctx.beginPath(); ctx.moveTo(sh[0], sh[1]); ctx.quadraticCurveTo((sh[0] + hnx) / 2, sh[1] + 40, hnx, hny); ctx.stroke();
    ctx.fillStyle = ink; ctx.beginPath(); ctx.arc(hnx, hny, 17, 0, TAU); ctx.fill();
    ctx.strokeStyle = rim; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(sh[0], sh[1] - 11); ctx.quadraticCurveTo((sh[0] + hnx) / 2, sh[1] + 28, hnx, hny - 12); ctx.stroke();
    // the net: a deep bag of mesh hanging from his fists to the water, dripping and streaming red
    const nb = 30, nw = 220;
    const bag = () => { ctx.beginPath(); ctx.moveTo(hnx - 16, hny); ctx.bezierCurveTo(hnx - nw * 0.7, hny + 60, hnx - nw * 0.6, nb, hnx - 20, nb + 6); ctx.lineTo(hnx + 60, nb + 6); ctx.bezierCurveTo(hnx + nw * 0.5, nb, hnx + nw * 0.45, hny + 60, hnx + 16, hny); ctx.closePath(); };
    ctx.save(); bag(); ctx.clip();
    ctx.fillStyle = col('#5a0a10', 0.35 + 0.3 * heave); ctx.fillRect(hnx - 400, hny - 20, 800, 400);
    ctx.strokeStyle = col('#2a1810', 0.9); ctx.lineWidth = 2.6;
    for (let q = -14; q <= 14; q++) { ctx.beginPath(); ctx.moveTo(hnx + q * 22 - 200, hny - 10); ctx.lineTo(hnx + q * 22 + 200, nb + 200); ctx.stroke(); ctx.beginPath(); ctx.moveTo(hnx + q * 22 + 200, hny - 10); ctx.lineTo(hnx + q * 22 - 200, nb + 200); ctx.stroke(); }
    ctx.restore();
    ctx.strokeStyle = col('#3a2416', 1); ctx.lineWidth = 4; bag(); ctx.stroke();
    if (heave > 0.05) {
        for (let q = 0; q < 10; q++) { const v = (q + 0.5) / 10, sx = hnx + (v - 0.55) * nw * 0.95, sy = nb - 40 - 60 * Math.sin(v * Math.PI) * (1 - heave * 0.3);
            ctx.strokeStyle = col('#b8161e', 0.85 * heave); ctx.lineWidth = 5 + 4 * hash(q); ctx.beginPath(); ctx.moveTo(sx, sy); ctx.quadraticCurveTo(sx + 3, sy + 30, sx + Math.sin(t * 5 + q) * 3, nb + 26); ctx.stroke();
            for (let d = 0; d < 2; d++) { const ph = ((t * 2.6 + hash(q * 3 + d)) % 1), dy = lerp(sy, nb + 26, ph); ctx.fillStyle = col('#e02a2e', 0.9 * heave); ctx.beginPath(); ctx.ellipse(sx + 2, dy, 4.5, 8, 0, 0, TAU); ctx.fill(); } }
        egRings(ctx, hnx, nb + 26, t, 7.164, 3, 0.45);
    }
    ctx.restore();
}
function egDeadFish(ctx, x, y, s, rot, t, seed) {
    // a Nile perch floating on its side, still; a pale belly, a darker back, the tail and fins; a ring of ripples
    ctx.save(); ctx.translate(x, y + Math.sin(t * 1.6 + seed) * 2); ctx.rotate(rot + Math.sin(t * 0.8 + seed) * 0.03); ctx.scale(s, s * 0.62);
    ctx.strokeStyle = col('#ffd0b0', 0.35); ctx.lineWidth = 3; ctx.beginPath(); ctx.ellipse(10, 4, 150, 56, 0, 0, TAU); ctx.stroke();
    ctx.fillStyle = col('#2a0004', 0.4); ctx.beginPath(); ctx.ellipse(10, 14, 120, 30, 0, 0, TAU); ctx.fill();
    const body = () => { ctx.beginPath(); ctx.moveTo(-110, 0); ctx.bezierCurveTo(-90, -40, 10, -46, 70, -16); ctx.lineTo(70, 16); ctx.bezierCurveTo(10, 46, -90, 40, -110, 0); ctx.closePath(); };
    body(); ctx.fillStyle = lg(ctx, 0, -44, 0, 44, [[0, '#5a6a66'], [0.45, '#b8c2b8'], [0.7, '#e8ece0'], [1, '#c8ccc0']]); ctx.fill();
    ctx.fillStyle = '#7a8480'; ctx.beginPath(); ctx.moveTo(64, -12); ctx.lineTo(118, -40); ctx.quadraticCurveTo(104, 0, 118, 40); ctx.lineTo(64, 12); ctx.closePath(); ctx.fill();   // tail
    ctx.beginPath(); ctx.moveTo(-30, -40); ctx.quadraticCurveTo(0, -66, 30, -38); ctx.closePath(); ctx.fill();   // dorsal fin
    ctx.strokeStyle = col('#3a4440', 0.6); ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(-76, -22); ctx.quadraticCurveTo(-84, 0, -76, 22); ctx.stroke();   // gill
    ctx.fillStyle = '#f2f2ea'; ctx.beginPath(); ctx.arc(-92, -6, 8, 0, TAU); ctx.fill(); ctx.fillStyle = '#26221e'; ctx.beginPath(); ctx.arc(-92, -6, 4, 0, TAU); ctx.fill();
    ctx.strokeStyle = col('#1a1a18', 0.7); ctx.lineWidth = 2.5; body(); ctx.stroke();
    ctx.restore();
}
const EX_ALARM = { browIn: 0.75, browUp: 0.85, wide: 0.6, open: 1.15, jaw: 0.12, press: 0.2 };
// ---------------------------------------------------------------- S5 · Pharaoh turns away (8.507 → 10.746)
