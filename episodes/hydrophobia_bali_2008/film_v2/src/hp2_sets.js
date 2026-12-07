// ============================================================================
// HYDROPHOBIA V2 — sets. Inked, layered Balinese environments in the house style (flat colour, near-black ink,
// a soft form shade and a rim on the lit side). Everything moves with the music: foliage nods on the kicks and
// sways on the wind envelope, lanterns swing on the kicks, leaves drip on the water layer, the kerosene light
// flickers on the kempli. Every set is closed at the back: a temple, a wall, a volcano, a doorway.
// ============================================================================
'use strict';
const HP2_INK = INK;
const hpInk = (ctx, path, fill, o = {}) => inked(ctx, path, fill, Object.assign({ lw: o.lw ?? 2.6, rim: o.rim || '#ffd8a0', rimA: o.rimA ?? 0, rimDx: o.rimDx ?? 3, rimDy: -2, rimW: o.rimW ?? 6 }, o));
const kickNod = (t, tau = 0.28) => decayFrom('kick', t, tau);
const hpLightK = (t) => 0.88 + 0.06 * Math.sin(t * 17) + 0.05 * fbm(t * 7, 4) + 0.1 * decayFrom('kempli', t, 0.08);

// ---------------------------------------------------------------- foliage
// one leaf from the origin along -y; kinds: banana (long, torn), ear (taro / elephant ear), frond (narrow), monstera
function hpLeaf(ctx, len, w, fill, o = {}) {
    const k = o.kind || 'banana', bend = o.bend || 0;
    const path = () => { ctx.beginPath(); ctx.moveTo(0, 0);
        if (k === 'ear') { ctx.bezierCurveTo(w * 1.1, -len * 0.1, w * 1.0, -len * 0.75, bend * len * 0.2, -len); ctx.bezierCurveTo(-w * 1.0, -len * 0.75, -w * 1.1, -len * 0.1, 0, 0); }
        else { ctx.quadraticCurveTo(w + bend * len * 0.15, -len * 0.45, bend * len * 0.3, -len); ctx.quadraticCurveTo(-w + bend * len * 0.15, -len * 0.5, 0, 0); }
        ctx.closePath(); };
    hpInk(ctx, path, fill, { lw: o.lw ?? 2.2, rim: o.rim, rimA: o.rimA ?? 0, rimDx: o.rimDx ?? 3 });
    if (o.detail === false) return;
    ctx.save(); path(); ctx.clip();
    ctx.fillStyle = 'rgba(0,0,0,0.22)'; ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(-w + bend * len * 0.15, -len * 0.5, bend * len * 0.3, -len); ctx.lineTo(bend * len * 0.15, -len * 0.5); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = o.vein || 'rgba(230,255,200,0.25)'; ctx.lineWidth = Math.max(1.5, w * 0.05); ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(bend * len * 0.12, -len * 0.5, bend * len * 0.3, -len); ctx.stroke();
    ctx.lineWidth = Math.max(1, w * 0.025); ctx.strokeStyle = 'rgba(0,0,0,0.25)';
    const nv = k === 'ear' ? 6 : 12;
    for (let i = 1; i < nv; i++) { const u = i / nv, mx = bend * len * 0.3 * u * u, my = -len * u; for (const sd of [-1, 1]) { ctx.beginPath(); ctx.moveTo(mx, my); ctx.lineTo(mx + sd * w * 1.2, my + (k === 'ear' ? len * 0.12 : -len * 0.06)); ctx.stroke(); } }
    if (k === 'banana' && o.torn !== false) { ctx.strokeStyle = 'rgba(0,0,0,0.6)'; ctx.lineWidth = 2; const r = rngFrom(o.seed || 3); for (let i = 0; i < 4; i++) { const u = 0.25 + r() * 0.6, sd = r() < 0.5 ? -1 : 1; ctx.beginPath(); ctx.moveTo(bend * len * 0.3 * u * u + sd * w * 0.15, -len * u); ctx.lineTo(sd * w * 1.3 + bend * len * 0.3 * u * u, -len * u - len * 0.05); ctx.stroke(); } }
    ctx.restore();
}
// a clump of leaves rooted at (x, y): nods on the kicks, sways with the wind; o.drip = ground y: water-layer drops fall from the tips
function hpFoliage(ctx, x, y, s, t, o = {}) {
    const r = rngFrom((o.seed || 1) * 31 + 7), n = o.n || 7, kind = o.kind || 'banana';
    const c = o.c || '#1e3a22', c2 = o.c2 || '#2e5232', spread = o.spread ?? 1.6, dir = o.dir ?? 0;
    const w0 = hpWind(t + (o.seed || 1) * 0.37, o.wind ?? 1), kn = kickNod(t) * (o.nod ?? 1);
    const tips = [];
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    const leaves = [];
    for (let i = 0; i < n; i++) {
        const u = n === 1 ? 0.5 : i / (n - 1), a = dir + (u - 0.5) * spread + (r() - 0.5) * 0.25;
        const len = (o.len || 420) * (0.7 + r() * 0.5) * (1 - Math.abs(u - 0.5) * 0.3), w = len * (kind === 'ear' ? 0.42 : kind === 'frond' ? 0.12 : 0.2);
        leaves.push({ a, len, w, ph: r() * 6, col: r() < 0.5 ? c : c2, bend: (u - 0.5) * 0.9, sd: r() });
    }
    leaves.sort((A, B) => A.len - B.len);
    for (const L of leaves) {
        const sw = Math.sin(t * 1.4 + L.ph) * 0.05 + w0 * 0.12 * (L.a > 0 ? 1 : 0.6) + kn * 0.06 * (L.a > 0 ? 1 : -1);
        const a = L.a + sw, stem = (o.stem ?? 0.25) * L.len;
        ctx.save(); ctx.rotate(a);
        if (stem > 0) { ctx.strokeStyle = col(mix(L.col, '#000', 0.2)); ctx.lineWidth = L.w * 0.14 + 3; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, -stem); ctx.stroke(); }
        ctx.translate(0, -stem);
        hpLeaf(ctx, L.len, L.w, L.col, { kind, bend: L.bend, rim: o.rim, rimA: o.rimA ?? 0.5, rimDx: o.rimDx ?? 3, seed: Math.floor(L.sd * 100), detail: o.detail, lw: 2.2 / Math.max(0.4, s) });
        ctx.restore();
        const ta = a, tl = stem + L.len * 0.98;
        tips.push([x + Math.sin(ta) * tl * s + Math.cos(ta) * L.bend * L.len * 0.3 * s, y - Math.cos(ta) * tl * s + Math.sin(ta) * L.bend * L.len * 0.3 * s]);
    }
    ctx.restore();
    if (o.drip !== undefined) {   // the drops gather at the leaf tips and fall on the water layer
        const ev = o.dripEv || 'water';
        for (const e of evsIn(ev, t - 0.9, t + 0.9)) {
            const tp = tips[Math.floor(hash(e.t * 13.1 + (o.seed || 1)) * tips.length)]; if (!tp || tp[1] > o.drip - 30) continue;
            hpFallingDrop(ctx, tp[0], tp[1], o.drip, t, e.t, (o.dropS ?? 1.1) * Math.max(0.6, s * 1.4), { splash: o.splash !== false, ripple: o.ripple !== false, squash: 0.2, g: 2600 });
        }
    }
    return tips;
}
// frangipani tree: forked grey branches, leaf rosettes, white-yellow flowers; petals fall on the melody
function hpFrangipani(ctx, x, y, s, t, o = {}) {
    const r = rngFrom((o.seed || 3) * 13), c = o.c || '#4a4038', lc = o.leaf || '#2a4a2a';
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    const tips = [];
    const branch = (x0, y0, a, len, d) => {
        const sw = Math.sin(t * 0.9 + d + x0 * 0.01) * 0.02 + hpWind(t, 0.6) * 0.03;
        const x1 = x0 + Math.sin(a + sw) * len, y1 = y0 - Math.cos(a + sw) * len;
        ctx.strokeStyle = HP2_INK; ctx.lineWidth = 34 * Math.pow(0.68, d) + 4; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(x0, y0); ctx.quadraticCurveTo((x0 + x1) / 2 + 10, (y0 + y1) / 2, x1, y1); ctx.stroke();
        ctx.strokeStyle = c; ctx.lineWidth = 34 * Math.pow(0.68, d); ctx.stroke();
        if (o.rim) { ctx.strokeStyle = col(o.rim, 0.5); ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(x0 + 8, y0); ctx.quadraticCurveTo((x0 + x1) / 2 + 18, (y0 + y1) / 2, x1 + 6, y1); ctx.stroke(); }
        if (d < 3) { branch(x1, y1, a - 0.45 - r() * 0.2, len * 0.72, d + 1); branch(x1, y1, a + 0.45 + r() * 0.2, len * 0.72, d + 1); }
        else tips.push([x1, y1]);
    };
    branch(0, 0, o.lean || 0, 260, 0);
    for (const [tx, ty] of tips) {
        ctx.save(); ctx.translate(tx, ty);
        for (let k = 0; k < 7; k++) { ctx.save(); ctx.rotate(-1.4 + k * 0.47 + Math.sin(t + tx) * 0.05); hpLeaf(ctx, 120, 24, k % 2 ? lc : col(mix(lc, '#000', 0.2)), { kind: 'frond', rim: o.rim, rimA: 0.3, detail: false, lw: 2 }); ctx.restore(); }
        for (let k = 0; k < 4; k++) { const fx = Math.cos(k * 1.7) * 26, fy = -20 + Math.sin(k * 2.3) * 16; for (let p = 0; p < 5; p++) { const a = p * TAU / 5 + k; ctx.fillStyle = '#fff8ec'; ctx.beginPath(); ctx.ellipse(fx + Math.cos(a) * 9, fy + Math.sin(a) * 9, 10, 6, a, 0, TAU); ctx.fill(); } ctx.fillStyle = '#f2c040'; ellipse(ctx, fx, fy, 5, 5); ctx.fill(); }
        ctx.restore();
    }
    ctx.restore();
    if (o.petals) for (const e of evsIn('melody', t - 2.5, t + 0.01)) { const u = t - e.t, tp = tips[Math.floor(hash(e.t * 7) * tips.length)]; if (!tp) continue;
        const px = x + tp[0] * s + Math.sin(u * 3 + e.t) * 30 * s, py = y + tp[1] * s + u * 160 * s; if (py > (o.ground ?? 1e9)) continue;
        ctx.save(); ctx.translate(px, py); ctx.rotate(u * 3 + e.t); ctx.globalAlpha = clamp(1 - u / 2.5); for (let p = 0; p < 5; p++) { const a = p * TAU / 5; ctx.fillStyle = '#fff8ec'; ctx.beginPath(); ctx.ellipse(Math.cos(a) * 8 * s, Math.sin(a) * 8 * s, 9 * s, 5 * s, a, 0, TAU); ctx.fill(); } ctx.restore(); }
}
// banyan with aerial roots and the black-and-white poleng cloth round its trunk
function hpBanyan(ctx, x, y, s, t, o = {}) {
    const c = o.c || '#2a2420', rim = o.rim;
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    const tr = () => { ctx.beginPath(); ctx.moveTo(-200, 0); ctx.bezierCurveTo(-150, -120, -120, -360, -150, -620); ctx.lineTo(150, -620); ctx.bezierCurveTo(120, -360, 150, -120, 220, 0); ctx.closePath(); };
    hpInk(ctx, tr, c, { rim, rimA: rim ? 0.5 : 0, lw: 3 });
    ctx.strokeStyle = 'rgba(0,0,0,0.35)'; ctx.lineWidth = 6; for (let k = -3; k <= 3; k++) { ctx.beginPath(); ctx.moveTo(k * 40, -600); ctx.bezierCurveTo(k * 34 + 10, -400, k * 44, -200, k * 56, 0); ctx.stroke(); }
    // poleng
    ctx.save(); ctx.beginPath(); ctx.moveTo(-132, -230); ctx.lineTo(132, -230); ctx.lineTo(138, -110); ctx.lineTo(-140, -110); ctx.closePath(); ctx.clip();
    ctx.fillStyle = '#efe8da'; ctx.fillRect(-150, -240, 300, 140); ctx.fillStyle = '#141012'; for (let i = -7; i < 7; i++) for (let j = 0; j < 7; j++) if ((i + j) % 2 === 0) ctx.fillRect(i * 22, -240 + j * 22, 22, 22);
    ctx.fillStyle = 'rgba(0,0,0,0.3)'; ctx.fillRect(-150, -240, 60, 140); ctx.restore();
    ctx.strokeStyle = HP2_INK; ctx.lineWidth = 3; ctx.strokeRect(-134, -230, 270, 120);
    // aerial roots swaying a little
    ctx.strokeStyle = col(mix(c, '#000', 0.15)); for (let k = 0; k < 16; k++) { const rx = -360 + k * 50 + (k % 3) * 9, top = -760 - (k % 4) * 30, sw = Math.sin(t * 0.8 + k) * 6 + hpWind(t + k * 0.1, 0.6) * 10;
        ctx.lineWidth = 3 + (k % 3); ctx.beginPath(); ctx.moveTo(rx, top); ctx.quadraticCurveTo(rx + sw, top + 300, rx + sw * 2, top + 520 + (k % 5) * 60); ctx.stroke(); }
    // canopy: overlapping dark clumps with lit edges
    const r = rngFrom(o.seed || 5);
    for (let k = 0; k < 14; k++) { const cx = -420 + r() * 840, cy = -760 - r() * 360, rr = 150 + r() * 120, sw = Math.sin(t * 0.7 + k) * 6 + hpWind(t, 0.5) * 8;
        const cl = () => { ctx.beginPath(); for (let i = 0; i <= 14; i++) { const a = i / 14 * TAU, rq = rr * (0.85 + 0.15 * Math.sin(i * 2.7 + k)); i ? ctx.lineTo(cx + sw + Math.cos(a) * rq, cy + Math.sin(a) * rq * 0.7) : ctx.moveTo(cx + sw + Math.cos(a) * rq, cy + Math.sin(a) * rq * 0.7); } ctx.closePath(); };
        hpInk(ctx, cl, k % 2 ? (o.leaf || '#1c2e1e') : col(mix(o.leaf || '#1c2e1e', '#000', 0.25)), { rim, rimA: rim ? 0.35 : 0, lw: 2.5 }); }
    ctx.restore();
}
// ---------------------------------------------------------------- lights
// a hanging woven lantern on a cord: swings on the kicks; returns its light
function hpLantern(ctx, x, y0, len, s, t, o = {}) {
    const seed = o.seed || 1, sw = Math.sin(t * 1.9 + seed) * 0.05 + accent('kick', t, { antic: 0.06, decay: 0.3, dip: 0.3 }) * 0.07 * (seed % 2 ? 1 : -1) + hpWind(t + seed, 0.5) * 0.05;
    const bx = x + Math.sin(sw) * len * s, by = y0 + Math.cos(sw) * len * s, fl = hpLightK(t + seed) * (o.k ?? 1);
    ctx.strokeStyle = HP2_INK; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(x, y0); ctx.lineTo(bx, by - 40 * s); ctx.stroke();
    glow(ctx, bx, by, 260 * s * fl, o.glow || '#ffa040', 0.45 * fl);
    ctx.save(); ctx.translate(bx, by); ctx.rotate(sw); ctx.scale(s, s);
    const body = () => { ctx.beginPath(); ctx.ellipse(0, 0, 30, 42, 0, 0, TAU); };
    hpInk(ctx, body, rg(ctx, -6, -8, 4, 44, [[0, '#fff2c0'], [0.5, o.c || '#ffb050'], [1, '#a0401a']]), { lw: 2.2 });
    ctx.strokeStyle = 'rgba(90,30,10,0.55)'; ctx.lineWidth = 2; for (let k = -2; k <= 2; k++) { ctx.beginPath(); ctx.ellipse(0, 0, Math.abs(k) * 7 + 2, 42, 0, 0, TAU); ctx.stroke(); }
    ctx.fillStyle = '#2a1a10'; ctx.fillRect(-16, -48, 32, 8); ctx.fillRect(-12, 40, 24, 8);
    ctx.strokeStyle = o.tassel || '#c82a2a'; ctx.lineWidth = 3; for (let k = -1; k <= 1; k++) { ctx.beginPath(); ctx.moveTo(k * 4, 48); ctx.lineTo(k * 6 + Math.sin(t * 3 + k) * 3, 80); ctx.stroke(); }
    ctx.restore();
    return fl;
}
// ---------------------------------------------------------------- architecture
// the family compound gate (angkul-angkul): brick body, carved paras stone, a black thatch roof in two tiers
function hpGate(ctx, x, y, s, t, o = {}) {
    const rim = o.rim, br = o.brick ?? true;
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    const body = () => { ctx.beginPath(); ctx.moveTo(-150, 0); ctx.lineTo(-150, -40); ctx.lineTo(-130, -40); ctx.lineTo(-130, -420); ctx.lineTo(130, -420); ctx.lineTo(130, -40); ctx.lineTo(150, -40); ctx.lineTo(150, 0); ctx.closePath(); };
    hpInk(ctx, body, br ? hpPat(ctx, 'brick', 0.8) : (o.c || '#6a4a3a'), { rim, rimA: rim ? 0.55 : 0, lw: 3 });
    ctx.save(); body(); ctx.clip(); ctx.fillStyle = o.shade || 'rgba(30,10,8,0.35)'; ctx.fillRect(-200, -500, 400, 520); ctx.fillStyle = lg(ctx, -150, 0, 150, 0, [[0, 'rgba(0,0,0,0.35)'], [0.5, 'rgba(0,0,0,0)'], [1, 'rgba(0,0,0,0.2)']]); ctx.fillRect(-200, -500, 400, 520); ctx.restore();
    // carved stone bands and a carved head (karang) over the door
    const stone = o.stone || '#8a8478';
    [[-140, -60, 280, 20], [-140, -300, 280, 18], [-136, -420, 272, 26]].forEach(([a, b, w, h]) => hpInk(ctx, () => { ctx.beginPath(); ctx.rect(a, b, w, h); }, stone, { lw: 2 }));
    hpInk(ctx, () => { ctx.beginPath(); ctx.ellipse(0, -330, 44, 30, 0, 0, TAU); }, stone, { lw: 2 });
    ctx.fillStyle = 'rgba(0,0,0,0.5)'; ellipse(ctx, -16, -334, 7, 5); ctx.fill(); ellipse(ctx, 16, -334, 7, 5); ctx.fill(); ctx.fillRect(-20, -318, 40, 6);
    // doorway with wooden doors ajar and a glow behind
    const dw = 70, dh = 200;
    ctx.fillStyle = o.lit ? rg(ctx, 0, -100, 10, 160, [[0, col('#ffb060', 0.9 * o.lit)], [1, '#1a0c08']]) : '#120a08'; ctx.fillRect(-dw / 2, -60 - dh, dw, dh);
    const door = sd => () => { ctx.beginPath(); ctx.moveTo(sd * dw / 2, -60); ctx.lineTo(sd * dw / 2, -60 - dh); ctx.lineTo(sd * (dw / 2 - 26), -60 - dh + 8); ctx.lineTo(sd * (dw / 2 - 26), -66); ctx.closePath(); };
    [-1, 1].forEach(sd => hpInk(ctx, door(sd), '#5a3420', { lw: 2 }));
    // roof: two tiers of black ijuk thatch with a crown ornament
    [[-170, -420, 170, -500, 110], [-120, -500, 120, -560, 70]].forEach(([a, b, c2, d, w2]) => { const rf = () => { ctx.beginPath(); ctx.moveTo(a, b); ctx.lineTo(-w2, d); ctx.lineTo(w2, d); ctx.lineTo(c2, b); ctx.quadraticCurveTo(0, b + 12, a, b); ctx.closePath(); };
        hpInk(ctx, rf, o.roof || '#1a1614', { rim, rimA: rim ? 0.45 : 0, lw: 2.5 }); ctx.strokeStyle = 'rgba(255,255,255,0.06)'; ctx.lineWidth = 2; for (let k = 0; k < 14; k++) { const u = k / 13; ctx.beginPath(); ctx.moveTo(lerp(a, c2, u), b); ctx.lineTo(lerp(-w2, w2, u), d); ctx.stroke(); } });
    hpInk(ctx, () => { ctx.beginPath(); ctx.moveTo(-14, -560); ctx.lineTo(0, -610); ctx.lineTo(14, -560); ctx.closePath(); }, stone, { lw: 2 });
    // offerings on the step
    if (o.canang !== false) { hpCanang(ctx, -100, -42, 0.8); hpCanang(ctx, 96, -42, 0.7); if (o.smoke !== false) hpSmoke(ctx, -90, -60, t, 0.35, 3, 200); }
    ctx.restore();
}
// a compound wall: brick with stone bands, carved caps, moss at the foot
function hpWall2(ctx, x0, x1, y, h, o = {}) {
    hpWall(ctx, x0, x1, y, h, { shade: o.shade || 'rgba(30,10,8,0.3)', step: o.step ?? 180, cap: o.cap || '#6a645a', moss: true, scale: o.scale ?? 0.8 });
    ctx.strokeStyle = HP2_INK; ctx.lineWidth = 2.5; ctx.strokeRect(x0, y - h, x1 - x0, h);
    if (o.rim) { ctx.strokeStyle = col(o.rim, 0.5); ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(x0, y - h - 12); ctx.lineTo(x1, y - h - 12); ctx.stroke(); }
}
// a small house shrine (pelinggih): stone plinth, a little wooden house under a black thatch roof, cloth, offerings, incense
function hpShrine(ctx, x, y, s, t, o = {}) {
    const rim = o.rim, stone = o.stone || '#7a746a';
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    hpInk(ctx, () => { ctx.beginPath(); ctx.moveTo(-90, 0); ctx.lineTo(-80, -160); ctx.lineTo(80, -160); ctx.lineTo(90, 0); ctx.closePath(); }, stone, { rim, rimA: rim ? 0.4 : 0 });
    ctx.fillStyle = 'rgba(0,0,0,0.2)'; for (let k = 1; k < 4; k++) ctx.fillRect(-88, -k * 40, 176, 5);
    hpInk(ctx, () => { ctx.beginPath(); ctx.rect(-60, -290, 120, 130); }, '#6a3a22', { rim, rimA: rim ? 0.4 : 0 });
    ctx.fillStyle = o.lit ? col('#ffb060', 0.8 * o.lit) : '#1a0e08'; ctx.fillRect(-30, -260, 60, 80);
    // the cloth wrapped round the plinth (white or poleng) and a yellow sash
    ctx.fillStyle = o.cloth || '#efe8da'; ctx.fillRect(-84, -120, 168, 50); ctx.fillStyle = '#e8b030'; ctx.fillRect(-84, -84, 168, 12);
    if (o.poleng) { ctx.fillStyle = '#141012'; for (let i = -4; i < 4; i++) for (let j = 0; j < 2; j++) if ((i + j) % 2 === 0) ctx.fillRect(i * 21, -120 + j * 21, 21, 21); }
    const rf = () => { ctx.beginPath(); ctx.moveTo(-110, -280); ctx.lineTo(-30, -400); ctx.lineTo(30, -400); ctx.lineTo(110, -280); ctx.quadraticCurveTo(0, -270, -110, -280); ctx.closePath(); };
    hpInk(ctx, rf, '#1a1614', { rim, rimA: rim ? 0.45 : 0 });
    hpCanang(ctx, -30, -160, 0.9); hpCanang(ctx, 34, -160, 0.8);
    if (o.smoke !== false) hpSmoke(ctx, 0, -180, t, 0.4, (o.seed || 1), 260);
    ctx.restore();
    if (o.umbrella) hpUmbrella(ctx, x + 130 * s, y, s, t, o);
}
// the ceremonial umbrella (tedung): tall pole, a fringed canopy; turns a little in the wind
function hpUmbrella(ctx, x, y, s, t, o = {}) {
    const sw = Math.sin(t * 1.3 + x) * 0.03 + kickNod(t) * 0.02;
    ctx.save(); ctx.translate(x, y); ctx.rotate(sw); ctx.scale(s, s);
    ctx.strokeStyle = HP2_INK; ctx.lineWidth = 10; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, -520); ctx.stroke(); ctx.strokeStyle = '#c8a040'; ctx.lineWidth = 6; ctx.stroke();
    const cp = () => { ctx.beginPath(); ctx.moveTo(-110, -470); ctx.quadraticCurveTo(0, -560, 110, -470); ctx.lineTo(110, -440); ctx.lineTo(-110, -440); ctx.closePath(); };
    hpInk(ctx, cp, o.ucol || '#e8b030', { rim: o.rim, rimA: o.rim ? 0.5 : 0 });
    ctx.strokeStyle = '#f2e8c8'; ctx.lineWidth = 2; for (let k = 0; k < 18; k++) { const px = -108 + k * 12.7; ctx.beginPath(); ctx.moveTo(px, -440); ctx.lineTo(px + Math.sin(t * 4 + k) * 2, -420); ctx.stroke(); }
    ctx.restore();
}
// a guardian statue (raksasa) on a pedestal, wrapped in a poleng sarong; o.turn rotates the head, o.eyes lights them
function hpStatue(ctx, x, y, s, t, o = {}) {
    const stone = o.stone || '#6a665c', rim = o.rim;
    ctx.save(); ctx.translate(x, y); ctx.scale(s * (o.flip ? -1 : 1), s);
    hpInk(ctx, () => { ctx.beginPath(); ctx.rect(-90, -120, 180, 120); }, col(mix(stone, '#000', 0.15)), { rim, rimA: rim ? 0.4 : 0 });
    // squatting body
    hpInk(ctx, () => { ctx.beginPath(); ctx.moveTo(-80, -120); ctx.quadraticCurveTo(-100, -240, -60, -330); ctx.lineTo(60, -330); ctx.quadraticCurveTo(100, -240, 80, -120); ctx.closePath(); }, stone, { rim, rimA: rim ? 0.45 : 0 });
    ctx.save(); ctx.beginPath(); ctx.rect(-90, -230, 180, 110); ctx.clip(); ctx.fillStyle = '#efe8da'; ctx.fillRect(-100, -240, 200, 130); ctx.fillStyle = '#141012'; for (let i = -5; i < 5; i++) for (let j = 0; j < 6; j++) if ((i + j) % 2 === 0) ctx.fillRect(i * 20, -240 + j * 20, 20, 20); ctx.restore();
    ctx.strokeStyle = HP2_INK; ctx.lineWidth = 2.5; ctx.strokeRect(-88, -230, 176, 110);
    // club held across the chest
    hpInk(ctx, () => { ctx.beginPath(); ctx.moveTo(-70, -250); ctx.lineTo(80, -330); ctx.lineTo(92, -316); ctx.lineTo(-62, -238); ctx.closePath(); }, col(mix(stone, '#000', 0.25)));
    // head: bulging eyes, fangs, a crown; o.turn swings it toward the viewer
    const tu = o.turn || 0;
    ctx.save(); ctx.translate(tu * 14, -400); ctx.rotate(tu * 0.25);
    hpInk(ctx, () => { ctx.beginPath(); ctx.ellipse(0, 0, 76, 80, 0, 0, TAU); }, stone, { rim, rimA: rim ? 0.5 : 0 });
    hpInk(ctx, () => { ctx.beginPath(); ctx.moveTo(-70, -40); ctx.lineTo(-56, -110); ctx.lineTo(-20, -84); ctx.lineTo(0, -126); ctx.lineTo(20, -84); ctx.lineTo(56, -110); ctx.lineTo(70, -40); ctx.closePath(); }, col(mix(stone, '#c8a040', 0.25)));
    [-1, 1].forEach(sd => { ctx.fillStyle = '#e8e2d4'; ellipse(ctx, sd * 30 + tu * 10, -10, 20, 18); ctx.fill(); ctx.strokeStyle = HP2_INK; ctx.lineWidth = 2.5; ctx.stroke();
        ctx.fillStyle = o.eyes ? `rgba(255,${Math.round(80 - 60 * o.eyes)},40,1)` : '#141012'; ellipse(ctx, sd * 30 + tu * 16, -8, 8, 8); ctx.fill();
        if (o.eyes) glow(ctx, sd * 30 + tu * 16, -8, 40, '#ff3020', 0.8 * o.eyes); });
    ctx.fillStyle = '#2a0c0c'; ctx.beginPath(); ctx.moveTo(-40, 30); ctx.quadraticCurveTo(0, 66 + (o.jaw || 0) * 20, 40, 30); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#e8e2d4'; [-26, 26].forEach(fx => { ctx.beginPath(); ctx.moveTo(fx - 7, 30); ctx.lineTo(fx, 58); ctx.lineTo(fx + 7, 30); ctx.closePath(); ctx.fill(); });
    ctx.restore();
    // hibiscus tucked behind the ear and moss
    ctx.fillStyle = '#d82a3a'; ellipse(ctx, 70, -430, 14, 12); ctx.fill();
    ctx.restore();
}
// ---------------------------------------------------------------- ground
// a wet street: packed earth with stones; puddles reflect the sky colour and every water-layer drop rings them
function hpGround(ctx, y0, y1, t, o = {}) {
    ctx.fillStyle = vgr(ctx, y0, y1, [[0, o.top || '#3a2c24'], [1, o.bot || '#1a120e']]); ctx.fillRect(-600, y0, W + 1200, y1 - y0 + 400);
    const r = rngFrom(o.seed || 9);
    ctx.fillStyle = 'rgba(0,0,0,0.18)'; for (let i = 0; i < 70; i++) { const u = r(), yy = lerp(y0, y1, u * u), sz = lerp(3, 14, u); ellipse(ctx, -300 + r() * (W + 600), yy, sz * 1.6, sz * 0.6); ctx.fill(); }
    (o.puddles || []).forEach(([px, py, rx, ry], i) => {
        const drops = evsIn(o.ev || 'water', t - 1.2, t + 0.01).filter(e => hash(e.t * 3 + i) < 0.5).map(e => ({ t: e.t, x: px + (hash(e.t * 7 + i) - 0.5) * rx, y: py + (hash(e.t * 11 + i) - 0.5) * ry * 0.8, R: rx * 0.45 }));
        hpPuddle(ctx, px, py, rx, ry, t, drops, { c0: o.pc0 || 'rgba(120,110,140,0.55)', c1: o.pc1 || 'rgba(40,30,50,0.6)', reflect: o.reflect ? (cx) => o.reflect(cx, px, py, rx, ry, i) : null });
    });
}

// ================================================================ SETS
// 1. the village street: walls and gates on both sides, a penjor arch, lanterns, banyan, and a temple gate closing it
function setStreet(ctx, t, c, o = {}) {
    const tod = o.tod || 'dusk', rim = o.rim || (tod === 'night' ? '#a8c0ff' : tod === 'day' ? '#fff0d0' : '#ffb080'), lit = o.lit ?? (tod === 'day' ? 0 : 1);
    const fog = o.fog || (tod === 'night' ? '#1a2040' : tod === 'day' ? '#c8d8e0' : '#c07a80');
    L(ctx, c, 0.08, () => hpSky(ctx, t, tod === 'night' ? 'night' : tod === 'day' ? 'day' : 'dusk', { y0: -500, y1: 1200, sun: tod === 'dusk' ? [760, 760, 70] : null, moon: tod === 'night' ? [800, 300, 50] : null, clouds: 6, seed: o.seed || 11 }));
    L(ctx, c, 0.22, () => { hpAgung(ctx, 600, 980, 0.75, tod === 'night' ? '#1a1c34' : tod === 'day' ? '#6a7a8a' : '#4a3048', { rim: tod === 'dusk' ? 'rgba(255,170,130,0.6)' : null }); fogLayer(ctx, t, 860, 260, fog, 0.45, 18, 3); });
    L(ctx, c, 0.38, () => { hpTreeLine(ctx, -500, 1600, 1000, 140, tod === 'night' ? '#0e1020' : tod === 'day' ? '#3a5a3a' : '#2a1a2a', 4);
        hpMeru(ctx, 220, 1010, 0.75, 9, { c: tod === 'day' ? '#3a2a2a' : '#1a0e16', rim: col(rim, 0.7) }); hpMeru(ctx, 900, 1020, 0.6, 7, { c: tod === 'day' ? '#3a2a2a' : '#1a0e16', rim: col(rim, 0.7) });
        [[-60, 1060, 0.8, 1], [400, 1040, 0.7, 2], [1060, 1060, 0.85, 3], [700, 1050, 0.6, 4]].forEach(([px, py, ss, sd]) => hpPalm(ctx, px, py, ss, t, sd, { c: tod === 'day' ? '#2a3a2a' : '#120c16', rim: col(rim, 0.6) }));
        fogLayer(ctx, t, 1000, 160, fog, 0.35, 14, 5); });
    // the far end: the temple's split gate closing the street, with walls running off
    L(ctx, c, 0.55, () => {
        ctx.fillStyle = vgr(ctx, 1170, 1340, [[0, tod === 'day' ? '#8a7460' : '#2a1e20'], [1, tod === 'day' ? '#6a5444' : '#3a2a26']]); ctx.fillRect(-400, 1170, 1900, 200);
        hpWall2(ctx, -400, 1500, 1180, 120, { rim });
        hpCandiBentar(ctx, 540, 1180, 0.62, { c: tod === 'day' ? '#6a3a2e' : '#2a1416', rim: col(rim, 0.8), brick: true, stone: '#8a8478' });
        if (lit) glow(ctx, 540, 1100, 220, '#ffa050', 0.4 * lit);
        hpPenjor(ctx, 300, 1190, 0.55, t, 3, { c: '#2a1c10' }); hpPenjor(ctx, 780, 1190, 0.55, t, 4, { dir: -1, c: '#2a1c10' });
        fogLayer(ctx, t, 1150, 120, fog, 0.25, 12, 7);
    });
    // middle: compound gates and walls on both sides, lanterns, foliage
    L(ctx, c, 0.78, () => {
        const roofC = tod === 'day' ? '#3a2a22' : '#140c10';
        [[-160, 1150, 0.7], [140, 1140, 0.55], [960, 1150, 0.6], [1220, 1150, 0.75]].forEach(([bx, by, bs], i) => hpBale(ctx, bx, by, bs, { c: roofC, lit: lit * (i % 2 ? 0.7 : 0.4), w: 320 }));
        hpFoliage(ctx, 40, 1150, 0.42, t, { n: 6, seed: 12, kind: 'ear', rim, c: '#16281a', c2: '#1e3422', detail: false }); hpFoliage(ctx, 1010, 1150, 0.45, t, { n: 6, seed: 13, kind: 'frond', rim, c: '#16281a', c2: '#1e3422', detail: false });
        hpWall2(ctx, -500, 240, 1330, 190, { rim }); hpWall2(ctx, 840, 1600, 1330, 190, { rim });
        hpGate(ctx, 90, 1330, 0.62, t, { rim, lit: lit * 0.8 }); hpGate(ctx, 1000, 1330, 0.6, t, { rim, lit: lit * 0.6 });
        hpFoliage(ctx, -60, 1150, 0.55, t, { n: 7, seed: 3, rim, c: '#1a3020', c2: '#24402a' }); hpFoliage(ctx, 1150, 1150, 0.6, t, { n: 6, seed: 4, rim, c: '#1a3020', c2: '#24402a' });
        hpPenjor(ctx, 230, 1340, 0.85, t, 5, { c: '#3a2a14' }); hpPenjor(ctx, 860, 1340, 0.85, t, 6, { dir: -1, c: '#3a2a14' });
        if (lit) { hpLantern(ctx, 330, 820, 180, 0.8, t, { seed: 1 }); hpLantern(ctx, 760, 840, 160, 0.75, t, { seed: 2 }); }
    });
    // the street floor
    L(ctx, c, 1.0, () => hpGround(ctx, 1320, 2100, t, { top: tod === 'day' ? '#7a6450' : '#3a2a26', bot: tod === 'day' ? '#4a3a2e' : '#1a100e', puddles: o.puddles ?? [[300, 1700, 170, 34], [820, 1820, 140, 28]], pc0: tod === 'day' ? 'rgba(170,200,220,0.6)' : 'rgba(150,120,160,0.55)' }));
    if (o.near !== false) L(ctx, c, 1.0, () => { hpBanyan(ctx, -120, 1560, 0.75, t, { rim, seed: 8 }); });
}
// 2. the family bale at night: a carved post-and-beam room, woven bamboo wall, offerings shelf, kerosene lamp,
// a doorway onto the rain-dark courtyard (rain + lightning outside), a mosquito net, a pandan mat
function setBale(ctx, t, c, o = {}) {
    const fl = hpLightK(t), lampX = o.lampX ?? 250, lampY = o.lampY ?? 760, rain = o.rain ?? 1, storm = o.storm || 0;
    const lightning = storm ? Math.max(0, ...evsIn('crash', t - 0.5, t + 0.01).map(e => Math.exp(-(t - e.t) / 0.08)), ...evsIn('angsel', t - 0.4, t + 0.01).map(e => 0.6 * Math.exp(-(t - e.t) / 0.06))) * storm : 0;
    L(ctx, c, 0.6, () => {
        // the doorway (right): night courtyard in rain, a shrine and palms in silhouette, lightning
        const dx = o.doorX ?? 760, dy = 360, dw = 300, dh = 900;
        ctx.save(); ctx.beginPath(); ctx.rect(dx, dy, dw, dh); ctx.clip();
        ctx.fillStyle = vgr(ctx, dy, dy + dh, [[0, '#0a1028'], [1, '#141a30']]); ctx.fillRect(dx, dy, dw, dh);
        hpPalm(ctx, dx + 220, dy + dh, 0.9, t, 7, { c: '#06080e', rim: lightning > 0.05 ? col('#e0e8ff', lightning) : null });
        hpShrine(ctx, dx + 110, dy + dh - 20, 0.6, t, { stone: '#1a1c24', smoke: false, rim: lightning > 0.05 ? '#e0e8ff' : null });
        hpFoliage(ctx, dx + 20, dy + dh, 0.5, t, { n: 6, seed: 2, c: '#080c10', c2: '#0c1218', detail: false, rimA: 0 });
        if (rain) hpRain(ctx, t, rain, [dx, dy, dw, dh], { n: 90, slant: -0.15, a: 0.6, seed: 3 });
        if (lightning > 0) { ctx.fillStyle = `rgba(200,215,255,${0.75 * lightning})`; ctx.fillRect(dx, dy, dw, dh); }
        ctx.restore();
        // back wall: woven bamboo (gedeg) between carved posts
        ctx.save(); ctx.beginPath(); ctx.rect(-600, -400, W + 1200, 2400); ctx.rect(dx + dw, dy, -dw, dh); ctx.clip('evenodd');
        ctx.fillStyle = hpPat(ctx, 'gedeg', 0.55); ctx.fillRect(-600, -400, W + 1200, 2400); ctx.fillStyle = 'rgba(70,30,10,0.35)'; ctx.fillRect(-600, -400, W + 1200, 2400);
        ctx.fillStyle = rg(ctx, lampX, lampY, 40, 1000, [[0, 'rgba(255,150,60,0.0)'], [0.3, 'rgba(40,14,6,0.45)'], [0.7, 'rgba(10,4,4,0.82)'], [1, 'rgba(4,2,2,0.94)']]); ctx.fillRect(-600, -400, W + 1200, 2400);
        ctx.restore();
        ctx.strokeStyle = HP2_INK; ctx.lineWidth = 4; ctx.strokeRect(dx, dy, dw, dh);
        // posts with carved capitals, the roof beams
        [-20, 520, dx - 30, dx + dw + 10].forEach((px, i) => { hpInk(ctx, () => { ctx.beginPath(); ctx.rect(px, 120, 46, 1400); }, lg(ctx, px, 0, px + 46, 0, [[0, '#2a1608'], [0.4, '#6a3a1a'], [1, '#2a1608']]), { rim: '#ffc080', rimA: 0.35 * fl, rimDx: -3 });
            hpInk(ctx, () => { ctx.beginPath(); ctx.moveTo(px - 16, 240); ctx.lineTo(px + 62, 240); ctx.lineTo(px + 50, 280); ctx.lineTo(px - 4, 280); ctx.closePath(); }, '#8a5a2a'); });
        hpInk(ctx, () => { ctx.beginPath(); ctx.rect(-600, 150, W + 1200, 60); }, '#3a2010');
        // shelf with offerings, a framed photo, a calendar
        hpInk(ctx, () => { ctx.beginPath(); ctx.rect(80, 560, 360, 22); }, '#5a3418');
        hpCanang(ctx, 140, 560, 1.1); hpCanang(ctx, 230, 560, 1.0);
        hpInk(ctx, () => { ctx.beginPath(); ctx.rect(300, 440, 100, 120); }, '#c8b890'); ctx.fillStyle = '#5a4a3a'; ctx.fillRect(312, 452, 76, 96); ctx.fillStyle = '#c8a888'; ellipse(ctx, 336, 490, 12, 15); ctx.fill(); ellipse(ctx, 366, 494, 11, 14); ctx.fill();
        hpSmoke(ctx, 180, 540, t, 0.35, 5, 300);
    });
    // floor: pandan mat, the mosquito net, the lamp on its stand
    L(ctx, c, 0.85, () => {
        ctx.fillStyle = vgr(ctx, 1280, 2000, [[0, '#4a3018'], [1, '#22140a']]); ctx.fillRect(-600, 1280, W + 1200, 900);
        ctx.fillStyle = hpPat(ctx, 'gedeg', 0.7); ctx.globalAlpha = 0.35; ctx.fillRect(-600, 1300, W + 1200, 900); ctx.globalAlpha = 1;
        ctx.fillStyle = rg(ctx, lampX, lampY + 400, 30, 900, [[0, 'rgba(255,170,80,0.18)'], [0.5, 'rgba(0,0,0,0.5)'], [1, 'rgba(0,0,0,0.85)']]); ctx.fillRect(-600, 1280, W + 1200, 900);
        if (o.net) { const sw = Math.sin(t * 0.9) * 10 + hpWind(t, 0.6) * 14; ctx.fillStyle = 'rgba(230,230,220,0.12)'; ctx.beginPath(); ctx.moveTo(-100, 240); ctx.lineTo(560, 240); ctx.quadraticCurveTo(600 + sw, 900, 640 + sw * 1.5, 1500); ctx.lineTo(-200, 1500); ctx.closePath(); ctx.fill();
            ctx.strokeStyle = 'rgba(240,240,230,0.2)'; ctx.lineWidth = 2; for (let k = 0; k < 9; k++) { ctx.beginPath(); ctx.moveTo(-100 + k * 82, 240); ctx.quadraticCurveTo(-90 + k * 90 + sw, 900, -120 + k * 100 + sw * 1.5, 1500); ctx.stroke(); } }
    });
    if (o.lamp !== false) L(ctx, c, 0.85, () => { hpInk(ctx, () => { ctx.beginPath(); ctx.rect(lampX - 30, lampY, 60, 16); }, '#3a2414'); hpLamp(ctx, lampX, lampY, 1.8, t, { k: o.lampK ?? 1 }); });
    return { fl, lightning };
}
// 3. the family temple courtyard (sanggah): shrines, an umbrella, frangipani, a guardian statue, the gate, wet stone
function setCourt(ctx, t, c, o = {}) {
    const tod = o.tod || 'night', rim = o.rim || (tod === 'dawn' ? '#ffd0a0' : '#a8c0ff');
    L(ctx, c, 0.1, () => hpSky(ctx, t, tod === 'dawn' ? 'dawn' : tod === 'storm' ? 'storm' : 'night', { y0: -500, y1: 1300, moon: tod === 'night' ? [820, 260, 46] : null, sun: tod === 'dawn' ? [880, 980, 60] : null, clouds: 7, seed: 23 }));
    L(ctx, c, 0.3, () => { hpAgung(ctx, 380, 1060, 0.6, tod === 'dawn' ? '#6a5070' : '#14162a'); hpTreeLine(ctx, -500, 1600, 1080, 150, tod === 'dawn' ? '#3a2838' : '#0a0c18', 9); hpPalm(ctx, 120, 1100, 0.8, t, 3, { c: '#0a0c14' }); hpPalm(ctx, 980, 1110, 0.9, t, 5, { c: '#0a0c14' }); });
    L(ctx, c, 0.6, () => { hpWall2(ctx, -500, 1600, 1220, 160, { rim });
        hpShrine(ctx, 260, 1260, 0.85, t, { rim, lit: tod === 'dawn' ? 0 : 0.6, umbrella: true }); hpShrine(ctx, 560, 1250, 1.0, t, { rim, poleng: true, seed: 2 }); hpShrine(ctx, 840, 1260, 0.8, t, { rim, seed: 3 });
        hpFrangipani(ctx, 980, 1300, 0.9, t, { rim, petals: true, ground: 1500 }); });
    L(ctx, c, 1.0, () => { hpGround(ctx, 1280, 2100, t, { top: tod === 'dawn' ? '#5a4a44' : '#26222a', bot: '#141016', puddles: o.puddles ?? [[540, 1640, 220, 40]], pc0: tod === 'dawn' ? 'rgba(255,200,170,0.5)' : 'rgba(120,130,180,0.55)', reflect: o.reflect });
        if (o.statues !== false) { hpStatue(ctx, 80, 1600, 0.75, t, { rim, turn: o.turnL || 0, eyes: o.eyes || 0 }); hpStatue(ctx, 1000, 1600, 0.75, t, { rim, flip: true, turn: o.turnR || 0, eyes: o.eyes || 0 }); } });
}
// 4. the rice terraces under Agung (time of day animated by o.tod: 'day' | 'dusk' | 'night' | 'dawn')
function setFields(ctx, t, c, o = {}) {
    const tod = o.tod || 'day';
    L(ctx, c, 0.08, () => hpSky(ctx, t, tod, { y0: -500, y1: 1100, sun: o.sun || null, moon: o.moon || null, clouds: 7, seed: 31 }));
    L(ctx, c, 0.2, () => { hpAgung(ctx, 560, 900, 0.9, tod === 'night' ? '#141830' : tod === 'dusk' ? '#4a3048' : '#5a6a80', { rim: tod === 'dusk' ? 'rgba(255,170,120,0.6)' : null }); fogLayer(ctx, t, 820, 200, tod === 'night' ? '#1a2040' : '#d8d0d0', 0.4, 18, 3); });
    L(ctx, c, 0.45, () => { hpTreeLine(ctx, -500, 1600, 950, 120, tod === 'night' ? '#0a0c18' : '#2a3a26', 6); [[80, 980, 0.6, 1], [300, 960, 0.5, 2], [880, 975, 0.65, 3]].forEach(([px, py, ss, sd]) => hpPalm(ctx, px, py, ss, t, sd, { c: tod === 'night' ? '#080a12' : '#1a2a1a' })); });
    L(ctx, c, 0.7, () => hpTerraces(ctx, t, 960, 2000, tod === 'night' ? { water0: '#1a2240', water1: '#2a3456', riceCol: '#1a2a1a', bank: '#0a0a10' } : tod === 'dusk' ? { water0: '#c07a70', water1: '#7a4a5a', riceCol: '#2a3a1a', bank: '#2a1418' } : { water0: '#8ab08a', water1: '#a8c890', riceCol: '#3a7a22', bank: '#4a3a22' }));
}
// 5. the clinic: an open-air ward corridor (2008 Bali hospital): green-painted wall bands, louvres, fluorescent tubes,
// ceiling fans turning on the beat, benches; staff and families are drawn by the shot
function setClinic(ctx, t, c, o = {}) {
    const flick = o.flicker ?? 1, fl = 1 - flick * 0.35 * (hash(Math.floor(t * 12)) < 0.12 ? 1 : 0) - flick * 0.25 * decayFrom('clap', t, 0.05);
    L(ctx, c, 0.6, () => {
        ctx.fillStyle = '#d8d8c8'; ctx.fillRect(-600, -400, W + 1200, 2400);
        // one-point corridor
        const vx = 540, vy = 900;
        ctx.fillStyle = '#c8ccb8'; ctx.beginPath(); ctx.moveTo(-600, -400); ctx.lineTo(vx - 150, vy - 260); ctx.lineTo(vx - 150, vy + 140); ctx.lineTo(-600, 2200); ctx.closePath(); ctx.fill();
        ctx.fillStyle = '#c0c4b0'; ctx.beginPath(); ctx.moveTo(1680, -400); ctx.lineTo(vx + 150, vy - 260); ctx.lineTo(vx + 150, vy + 140); ctx.lineTo(1680, 2200); ctx.closePath(); ctx.fill();
        // green dado band on both walls
        ctx.fillStyle = '#5a8a74'; ctx.beginPath(); ctx.moveTo(-600, 1500); ctx.lineTo(vx - 150, vy + 40); ctx.lineTo(vx - 150, vy + 140); ctx.lineTo(-600, 2200); ctx.closePath(); ctx.fill();
        ctx.beginPath(); ctx.moveTo(1680, 1500); ctx.lineTo(vx + 150, vy + 40); ctx.lineTo(vx + 150, vy + 140); ctx.lineTo(1680, 2200); ctx.closePath(); ctx.fill();
        // end of the corridor: a door with a sign and daylight
        ctx.fillStyle = '#e8f0e8'; ctx.fillRect(vx - 150, vy - 260, 300, 400); glow(ctx, vx, vy - 60, 360, '#f0fff8', 0.5);
        hpInk(ctx, () => { ctx.beginPath(); ctx.rect(vx - 60, vy - 140, 120, 280); }, '#8ab0a0');
        hpInk(ctx, () => { ctx.beginPath(); ctx.rect(vx - 90, vy - 230, 180, 50); }, '#c83a2a'); ctx.fillStyle = '#fff'; ctx.font = '800 30px Inter'; ctx.textAlign = 'center'; ctx.fillText('ISOLASI', vx, vy - 194);
        // doors and louvred windows receding on both sides
        for (let k = 0; k < 5; k++) { const u = Math.pow(0.62, k), lx = lerp(vx - 150, -600, u), ly0 = lerp(vy - 260, -400, u), ly1 = lerp(vy + 140, 2200, u), w2 = 220 * u;
            for (const sd of [-1, 1]) { const x0 = sd < 0 ? lx + w2 * 0.6 : W - (lx + w2 * 0.6), y0 = lerp(ly0, ly1, 0.3), y1 = lerp(ly0, ly1, 0.75);
                ctx.fillStyle = '#4a6a5a'; ctx.fillRect(Math.min(x0, x0 + sd * w2 * 0.5), y0, w2 * 0.5, y1 - y0); ctx.strokeStyle = 'rgba(0,0,0,0.3)'; ctx.lineWidth = 2 * u + 1; for (let j = 0; j < 8; j++) { ctx.beginPath(); ctx.moveTo(Math.min(x0, x0 + sd * w2 * 0.5), lerp(y0, y1, j / 8)); ctx.lineTo(Math.max(x0, x0 + sd * w2 * 0.5), lerp(y0, y1, j / 8)); ctx.stroke(); } } }
        // ceiling: fluorescent tubes (flicker) and fans that turn a quarter on each beat
        for (let k = 0; k < 4; k++) { const u = Math.pow(0.6, k), y = lerp(vy - 260, -300, u), w2 = 300 * u;
            ctx.fillStyle = `rgba(240,255,250,${0.95 * fl})`; ctx.fillRect(vx - w2 / 2, y, w2, 14 * u + 3); glow(ctx, vx, y, 300 * u, '#e8fff4', 0.35 * fl);
            const fy = y + 70 * u, ang = (t / BEAT) * Math.PI / 2 + k; ctx.save(); ctx.translate(vx + (k % 2 ? 180 : -180) * u, fy); ctx.scale(1, 0.25); ctx.fillStyle = 'rgba(40,40,40,0.7)'; for (let b = 0; b < 3; b++) { ctx.save(); ctx.rotate(ang + b * TAU / 3); ctx.fillRect(0, -10 * u, 160 * u, 20 * u); ctx.restore(); } ctx.restore(); }
        // tiled floor
        ctx.fillStyle = '#a8a898'; ctx.beginPath(); ctx.moveTo(-600, 2200); ctx.lineTo(vx - 150, vy + 140); ctx.lineTo(vx + 150, vy + 140); ctx.lineTo(1680, 2200); ctx.closePath(); ctx.fill();
        ctx.strokeStyle = 'rgba(0,0,0,0.12)'; ctx.lineWidth = 2; for (let k = -8; k <= 8; k++) { ctx.beginPath(); ctx.moveTo(vx + k * 18, vy + 140); ctx.lineTo(vx + k * 280, 2200); ctx.stroke(); } for (let k = 0; k < 10; k++) { const y = lerp(vy + 140, 2200, Math.pow(k / 10, 2)); ctx.beginPath(); ctx.moveTo(-600, y); ctx.lineTo(1680, y); ctx.stroke(); }
        for (const sd of [-1, 1]) for (let k = 0; k < 3; k++) { const u = Math.pow(0.62, k + 0.6), bx = sd < 0 ? lerp(vx - 150, -600, u) + 260 * u : W - (lerp(vx - 150, -600, u) + 260 * u), by = lerp(vy + 140, 2200, u) - 60 * u, bw = 300 * u;
            ctx.fillStyle = '#3a4a6a'; ctx.fillRect(bx - bw / 2, by - 70 * u, bw, 24 * u); ctx.fillRect(bx - bw / 2, by - 140 * u, bw, 16 * u); ctx.fillStyle = '#20202a'; ctx.fillRect(bx - bw / 2 + 6 * u, by - 46 * u, 8 * u, 46 * u); ctx.fillRect(bx + bw / 2 - 14 * u, by - 46 * u, 8 * u, 46 * u);
            ctx.fillStyle = '#f0ece0'; ctx.fillRect(bx - 50 * u, by - 520 * u, 100 * u, 140 * u); ctx.fillStyle = '#c83a2a'; ctx.fillRect(bx - 40 * u, by - 505 * u, 80 * u, 20 * u); ctx.fillStyle = 'rgba(40,40,40,0.5)'; for (let j = 0; j < 4; j++) ctx.fillRect(bx - 40 * u, by - 470 * u + j * 18 * u, 80 * u * (0.5 + 0.5 * hash(k * 9 + j + sd)), 6 * u); }
        // a wet streak on the floor reflecting the tubes
        ctx.fillStyle = `rgba(240,255,250,${0.12 * fl})`; ctx.beginPath(); ctx.moveTo(vx - 20, vy + 150); ctx.lineTo(vx + 20, vy + 150); ctx.lineTo(vx + 200, 2200); ctx.lineTo(vx - 200, 2200); ctx.closePath(); ctx.fill();
    });
    return fl;
}
// 6. the village edge at dusk: a dyke road between flooded paddies, mist, palms, the village behind (the stray appears)
function setEdge(ctx, t, c, o = {}) {
    L(ctx, c, 0.08, () => hpSky(ctx, t, 'dusk', { y0: -500, y1: 1200, sun: [540, 980, 90], clouds: 6, seed: 41 }));
    L(ctx, c, 0.25, () => { hpAgung(ctx, 820, 1010, 0.6, '#3a2040', { rim: 'rgba(255,160,120,0.5)' }); fogLayer(ctx, t, 940, 200, '#d08080', 0.5, 20, 3); });
    L(ctx, c, 0.45, () => { hpTreeLine(ctx, -500, 1600, 1060, 120, '#1a0e1a', 3); hpMeru(ctx, 160, 1060, 0.5, 5, { c: '#140a12', rim: 'rgba(255,150,110,0.6)' });
        for (let k = 0; k < 7; k++) hpPalm(ctx, -100 + k * 190 + (k % 2) * 40, 1080, 0.5 + (k % 3) * 0.1, t, k + 2, { c: '#100810', rim: 'rgba(255,150,110,0.5)' }); });
    L(ctx, c, 0.7, () => {
        // flooded paddies reflecting the sunset, with rice tufts; the dyke road running into the distance
        ctx.fillStyle = vgr(ctx, 1080, 2000, [[0, '#c07060'], [0.3, '#6a3a4a'], [1, '#1a1018']]); ctx.fillRect(-600, 1080, W + 1200, 1000);
        ctx.strokeStyle = 'rgba(255,200,160,0.25)'; ctx.lineWidth = 2; for (let k = 0; k < 18; k++) { const y = 1090 + k * k * 3; ctx.beginPath(); ctx.moveTo(-600, y); ctx.lineTo(1700, y + Math.sin(t + k) * 2); ctx.stroke(); }
        ctx.strokeStyle = 'rgba(20,30,10,0.7)'; ctx.lineWidth = 2; const r = rngFrom(4); for (let i = 0; i < 160; i++) { const u = r(), y = 1100 + u * u * 900, x = -500 + r() * 2100, h2 = 6 + u * 40, sw = hpWind(t + x * 0.001, 0.5) * 6 * u; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + sw, y - h2); ctx.moveTo(x, y); ctx.lineTo(x - 4 + sw, y - h2 * 0.8); ctx.stroke(); }
        ctx.fillStyle = '#2a1a1a'; ctx.beginPath(); ctx.moveTo(520, 1090); ctx.lineTo(560, 1090); ctx.lineTo(900, 2100); ctx.lineTo(180, 2100); ctx.closePath(); ctx.fill();
        ctx.strokeStyle = 'rgba(255,170,130,0.35)'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(560, 1090); ctx.lineTo(900, 2100); ctx.stroke();
        fogLayer(ctx, t, 1150, 260, '#e0a0a0', 0.4, 16, 9);
    });
}
