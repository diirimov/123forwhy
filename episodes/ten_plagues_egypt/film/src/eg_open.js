// ============================================================================
// THE TEN PLAGUES OF EGYPT · the opening (preview): 0 → 10.746 s = the intro hook (bars 1–2) and the first phrase of
// the full groove (bars 3–6). Story (Exodus 7:14–24, told as the biblical account):
//   S1  0.000–1.791  over Pharaoh's shoulder on the palace terrace: the city, the Nile, the low sun; a crimson tide
//                    crawls downstream toward us, surging on each note of the hook. Narration starts.
//   S2a 1.791–2.687  insert at the water's edge: Nefret's hands dip a clay jar; red blooms out of the clear water on
//                    the hook notes (2.015 2.239 2.354).
//   S2b 2.687–3.582  cut on the hook's high E-flat (2.687) = "Egypt": Nefret recoils, a gasp; the river behind her red.
//   S3  3.582–6.269  THE DROP: an aerial crane over the city as the tide sweeps the whole Nile; the title slams in.
//   S4  6.269–8.507  the quay: a mother pulls her son back from the edge on the clap (6.716); a fisherman heaves his
//                    net on the bar-5 downbeat (7.164) and it pours red; dead fish drift. "The Nile turned to blood."
//   S5  8.507–10.746 cut on the clap: Pharaoh, lit red from below. His chin lifts on the clap 9.403; on the clap
//                    10.299 he turns his face away from the river. "Pharaoh would not listen." (Exodus 7:22–23)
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
shot(0, 1.7910, (ctx, u, t) => {
    const p = u / 1.791, e = easeInOut(p, 2);
    const cam = egCam({ x: 300 - 14 * e, z: -90 + 50 * e, h: 92 - 5 * e, f: 1120, hy: 640 });
    egWorld(ctx, cam, t, Object.assign({ front: egFrontS1, zNear: cam.z + 150 }, EGO));
    egBirds(ctx, t, -140 + 40 * u, 420, 7, { vx: 95, s: 1.1, c: '#22162a' });
    egDust(ctx, t, 11, 70, 0, 300, W, 1100, '#ffe2a8', 0.45);
    egTerrace(ctx, t, { y: 1330 });
    egFgColumn(ctx, 40, 190, 70, 1400, t);
    ctx.fillStyle = lg(ctx, 0, 0, 0, 92, [[0, '#120a12'], [0.8, '#2a1a1c'], [1, '#6a4a30']]); ctx.fillRect(-10, -10, W + 20, 104);
    ctx.fillStyle = col('#e2b046', 0.55); ctx.fillRect(-10, 70, W + 20, 5); ctx.fillStyle = col('#1f3f94', 0.6); for (let i = 0; i < 30; i++) ctx.fillRect(i * 40 + 8, 80, 22, 8);
    // Pharaoh, from behind: he stands at the parapet looking down at the river; he turns his head a little toward it
    const sway = Math.sin(t * 1.1) * 3;
    egNemesBack(ctx, 790 + sway, 1150, 1.0, EG_PERS.pharaoh, LT_BACK, t, { turn: 0.12 + 0.14 * e, dir: -1 });
}, { post: { grade: 'rgba(40,50,110,0.16)' } });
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
shot(1.7910, 2.6866, (ctx, u, t) => {
    egWaterClose(ctx, t);
    // the jar goes in on the downbeat; red blooms around it on the hook notes 2.015 / 2.239 / 2.354
    const dip = easeOut(clamp(u / 0.2), 2), lift = easeIn(clamp((u - 0.78) / 0.12), 2);
    const jx = 560 + Math.sin(t * 2) * 4, jy = 840 + 150 * dip - 40 * lift, wl = 1010;   // wl: the waterline on the jar
    egRings(ctx, jx, wl, t, 1.791 + 0.08, 4, 1);
    egBloom(ctx, jx, wl + 30, t, 2.015, { seed: 51, n: 40, s: 1.15 });
    egBloom(ctx, jx - 120, wl + 120, t, 2.239, { seed: 57, n: 24, s: 0.9 });
    egBloom(ctx, jx + 140, wl + 60, t, 2.354, { seed: 63, n: 24, s: 0.9 });
    // the jar: the part under the water is tinted and wavers; then the dry part above
    ctx.save(); ctx.beginPath(); ctx.rect(0, wl, W, H); ctx.clip(); ctx.globalAlpha = 0.55; egJar(ctx, jx + Math.sin(t * 9) * 3, jy, 1.0, 0.04); ctx.globalAlpha = 1;
    ctx.fillStyle = col('#0e4a5a', 0.35); ctx.fillRect(0, wl, W, H); ctx.restore();
    ctx.save(); ctx.beginPath(); ctx.rect(0, 0, W, wl); ctx.clip(); egJar(ctx, jx, jy, 1.0, 0.04); ctx.restore();
    ctx.strokeStyle = col('#f8fff8', 0.7); ctx.lineWidth = 4; ctx.beginPath(); ctx.ellipse(jx, wl, 150, 28, 0, 0.1, Math.PI - 0.1); ctx.stroke();
    // her hands on the jar's shoulders (forearms come down from above; fingers together, gripping)
    const S = EG_PERS.nefret.skin, LH = { x: -0.5, rim: '#ffe0b0' };
    for (const sd of [-1, 1]) {
        const a = 0.62, hx = jx + sd * 112, hy = jy - 52, rot = Math.PI + sd * a;   // the forearm runs up and OUT (a V), never crossing
        ttHand(ctx, hx, hy, 0.92, rot, sd, S, LH, { curl: 0.18, spread: 0.0, armLen: 900 });
        // a gold bangle at the wrist, across the forearm
        const dx = -Math.sin(rot), dy = Math.cos(rot), bx = hx + dx * 0.92 * 105, by = hy + dy * 0.92 * 105;
        ctx.save(); ctx.translate(bx, by); ctx.rotate(rot); ctx.fillStyle = lg(ctx, -44, 0, 44, 0, [[0, '#7a4a10'], [0.4, '#ffe08a'], [1, '#7a4a10']]); ctx.beginPath(); ctx.roundRect(-46, -11, 92, 22, 8); ctx.fill(); ctx.restore();
    }
    egLotusPads(ctx, t, 71);
    egDust(ctx, t, 13, 30, 0, 0, W, H, '#fff0c0', 0.35);
}, { post: { grade: 'rgba(30,60,100,0.18)' } });
// ---------------------------------------------------------------- S2b · Nefret recoils (2.687 → 3.582)
const EX_SHOCK = { browIn: 0.9, browUp: 0.9, wide: 0.55, open: 1.15, jaw: 0.2, flare: 0.35, nostril: 0.2 };
shot(2.6866, 3.5821, (ctx, u, t) => {
    // behind her: the river, already red, the far bank soft
    const cam = egCam({ x: 120, z: -40, h: 3.2, f: 900, hy: 820 });
    egWorldBlur(ctx, cam, t, Object.assign({ front: () => -2000, zNear: cam.z + 30 }, EGO, { sunX: 220, sunH: 260 }), 7);
    const k = easeOut(clamp(u / 0.22), 2), rec = backOut(clamp(u / 0.3), 1.8);
    const ex = Object.assign({}, EX_SHOCK, { jaw: 0.2 * k + 0.02 * Math.sin(t * 9) * k, yaw: 0.14 - 0.05 * rec, pitch: -0.12 * rec, lookY: 0.35, lookX: 0.12, roll: -0.04 * rec, breath: 0.6 });
    ex.wide *= k; ex.browUp *= (0.4 + 0.6 * k);
    const x = 530 - 18 * rec, y = 820 - 40 * rec + Math.sin(t * 13) * 2 * k;
    ttFace(ctx, x, y, 1.62, EG_PERS.nefret, ex, Object.assign({}, LT_FACE, { x: -0.45 }), t, {});
    egRedGlow(ctx, 560, 1500, 900, 0.55);
    egDust(ctx, t, 17, 26, 0, 0, W, 1200, '#ffd8a0', 0.3);
}, { post: { grade: 'rgba(60,30,60,0.18)' } });
// ---------------------------------------------------------------- S3 · THE DROP: the aerial (3.582 → 6.269)
function egFrontS3(t) { return 700 - 2700 * easeOut(clamp((t - 3.40) / 1.9), 1.7); }
shot(3.5821, 6.2687, (ctx, u, t) => {
    const p = u / 2.687, e = easeOut(p, 1.6);
    const cam = egCam({ x: 60 - 30 * e, z: -1000 + 160 * e, h: 560 - 70 * e, f: 1300, hy: 470 + 30 * e });
    egWorld(ctx, cam, t, Object.assign({ front: egFrontS3, ominous: 0.15 * e }, EGO));
    egBirds(ctx, t, -300 + 60 * u, 720, 9, { vx: 110, s: 1.3, c: '#1c1224', seed: 5 });
    egDust(ctx, t, 19, 40, 0, 400, W, 1200, '#ffe0a0', 0.3);
}, { post: { grade: 'rgba(40,40,110,0.18)' } });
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
shot(6.2687, 8.5075, (ctx, u, t) => {
    // the camera stands on a low jetty out in the river, looking upstream: red water everywhere, the city on both banks
    const p = u / 2.239, cam = egCam({ x: 70, z: -40 + 6 * p, h: 2.6, f: 950, hy: 800 });
    egWorld(ctx, cam, t, Object.assign({ front: () => -3000, zNear: cam.z + 25 }, EGO, { sunX: 300, sunH: 230, ominous: 0.2 }));
    // dead fish drift on the water (Exodus 7:21)
    for (const [fx_, fy, fs, fr, sd] of [[700, 960, 0.38, 0.2, 1], [930, 1010, 0.42, -0.3, 2], [860, 1650, 1.05, 0.25, 3], [700, 1820, 1.2, -0.15, 4], [1010, 1780, 0.9, 2.9, 5]]) egDeadFish(ctx, fx_ + Math.sin(t * 0.4 + sd) * 6, fy, fs, fr, t, sd);
    // the fisherman heaves on the bar-5 downbeat (7.164): a small dip of anticipation, then the net comes up
    const dip = Math.sin(Math.PI * clamp((t - 6.98) / 0.18)) * (t < 7.164 ? 1 : 0), up = t > 7.1642 ? easeOut(clamp((t - 7.1642) / 0.45), 2.2) : 0;
    egFisher(ctx, 820, 1140, 0.74, t, clamp(up - 0.1 * dip));
    // Meryt pulls Kha back from the edge on the clap 6.716; he turns up to her; she keeps staring at the river
    const pull = backOut(clamp((t - 6.62) / 0.3), 1.5), look2 = easeInOut(clamp((t - 7.2) / 0.35), 2);
    const exM = Object.assign({}, EX_ALARM, { yaw: 0.3, lookX: 0.45, lookY: 0.15, jaw: 0.08 + 0.16 * pull, wide: 0.35 + 0.4 * pull, pitch: -0.05 * pull });
    ttFace(ctx, 280 - 24 * pull, 680, 0.98, EG_PERS.meryt, exM, LT_FACE, t, {});
    const kx = 520 - 96 * pull, ky = 975 + 8 * pull;
    const exK = Object.assign({}, EX_ALARM, { yaw: lerp(0.4, -0.25, look2), lookX: lerp(0.5, -0.3, look2), lookY: lerp(0.2, -0.45, look2), jaw: 0.14 * pull, wide: 0.6 * pull, browUp: 0.6 + 0.3 * pull });
    ttFace(ctx, kx, ky, 0.7, EG_PERS.kha, exK, LT_FACE, t, {});
    // her forearm wraps across his chest from behind, the hand on his far shoulder
    if (pull > 0.02) {
        const S = EG_PERS.meryt.skin, hx = kx + 118, hy = ky + 236, ex_ = kx - 260, ey_ = ky + 420, rot = Math.atan2(-(ex_ - hx), ey_ - hy);
        ctx.save(); ctx.globalAlpha = clamp(pull * 3);
        ttHand(ctx, hx, hy, 0.6, rot, 1, S, { x: -0.5, rim: '#ffe0b0' }, { curl: 0.55, spread: 0.0, armLen: 760 });
        ctx.restore();
    }
    egRedGlow(ctx, 540, 1700, 1100, 0.45);
}, { post: { grade: 'rgba(50,30,70,0.2)' } });
// ---------------------------------------------------------------- S5 · Pharaoh turns away (8.507 → 10.746)
shot(8.5075, 10.7463, (ctx, u, t) => {
    const p = u / 2.239;
    const cam = egCam({ x: 240, z: -160, h: 105, f: 1100, hy: 600 });
    egWorldBlur(ctx, cam, t, Object.assign({ front: () => -3000, zNear: cam.z + 120, ominous: 0.35 + 0.25 * p }, EGO, { sunX: 200, sunH: 150 }), 3);
    egTerrace(ctx, t, { y: 1420 });
    // performance: stern watch → chin lifts on the clap 9.403 (the heart hardens) → he turns away on the clap 10.299
    const lift = easeOut(clamp((t - 9.36) / 0.28), 2), turn = easeInOut(clamp((t - 10.22) / 0.42), 2), antic = Math.sin(Math.PI * clamp((t - 10.12) / 0.12)) * (t < 10.24 ? 1 : 0);
    const ex = { browDown: 0.35 + 0.25 * lift, browIn: 0.2, press: 0.45 + 0.25 * lift, squint: 0.15 + 0.3 * lift, frown: 0.2, lookX: lerp(-0.45, 0.55, turn), lookY: lerp(0.35, 0.05, lift), yaw: lerp(-0.32, 0.3, turn) - 0.03 * antic, pitch: -0.14 * lift + 0.04 * turn, breath: 0.4 };
    const exit = easeIn(clamp((t - 10.36) / 0.39), 2.2), x = 640 + 30 * turn + 860 * exit + Math.sin(t * 0.9) * 3, y = 720 - 10 * lift + 20 * exit;
    const Lt = Object.assign({}, LT_FACE, { x: lerp(-0.65, -0.85, turn), key: '#ffb47a' });
    ttFace(ctx, x, y, 1.28, EG_PERS.pharaoh, ex, Lt, t, {});
    egRedGlow(ctx, 300, 1500, 1000, 0.6 * (1 - 0.4 * turn));
    egDust(ctx, t, 23, 24, 0, 200, W, 1100, '#ffd0a0', 0.28);
}, { post: { grade: 'rgba(60,20,40,0.22)' } });
