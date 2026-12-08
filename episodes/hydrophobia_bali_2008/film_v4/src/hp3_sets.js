// HYDROPHOBIA V3 — set pieces lifted from film_v2/src/hp2_sets.js (foliage, frangipani, banyan, lantern, gate, shrine, umbrella)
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
