'use strict';
// ============================================================================
// WHAT ADHD FEELS LIKE - full film, section 3: THE CLASSROOM (22.059 - 31.324 s). Cuts on beats (beat = 0.441176 s).
//   CL1 22.059-24.706  the match frame (adChalkFrame) -> one dolly back through the rows to the whole class
//   CL2 24.706-26.471  Theo, front: he wants to listen (keyboard burst behind him pulls his eyes)
//   CL3 26.471-27.353  the wall clock, macro (second hand on BM.t.clock)
//   CL4 27.353-28.235  a classmate's pen, macro (thumb on BM.t.pen, phone glow on BM.t.phone)
//   CL5 28.235-28.676  Theo's eyes: dragged back to the board, and away again on the tick
//   CL6 28.676-29.559  a classmate's bouncing leg under the desk (heel lands on kicks + bass)
//   CL7 29.559-30.441  the bird outside the window (chirps and hops on BM.t.drip), rack focus
//   CL8 30.441-31.324  his notebook: the margin rocket he has drawn lifts off (BM.t.pen 31.002)
// Everything is a pure function of t. No captions here (registered centrally); the band y 1470..1660 is kept free
// of faces and hands while a caption is up (23.3-25.9, 27.2-30.4).
// ============================================================================
const CL = { a: 22.059, b: 31.324, bt: 0.441176, t1: 24.706, t2: 26.471, t3: 27.353, t4: 28.235, t5: 28.676, t6: 29.559, t7: 30.441 };
const clEv = (list, a, b) => list.filter(e => e >= a - 1e-3 && e < b + 1e-3);

// keyed expression tracks with every channel present in every key (a channel missing from a key means 0, not 'hold')
function clKeys(keys) { const ch = new Set(); for (const k of keys) for (const c in k[1]) ch.add(c); return csKeys(keys.map(k => { const o = {}; for (const c of ch) o[c] = k[1][c] || 0; return [k[0], o, k[2]]; })); }
// ---------------------------------------------------------------- skins, outfits, the cast
function clSkin(base, o = {}) {
    return { base, light: csMix(base, '#fff0e0', o.l ?? 0.42), dark: csMix(base, '#3a1408', o.d ?? 0.5), shadow: csMix(base, '#7a3a24', 0.34), blush: csMix(base, '#e8624e', o.b ?? 0.4),
        lip: csMix(base, '#a8423c', 0.5), lipL: csMix(base, '#d88878', 0.5), lipD: csMix(base, '#5a1c1c', 0.6), brow: o.brow || '#2a1810' };
}
const CL_SK = { deep: clSkin('#8a5636', { l: 0.3, b: 0.25 }), brown: clSkin('#b07a52', { l: 0.34, b: 0.3 }), tan: clSkin('#d8a47c'), olive: clSkin('#dcb088'), fair: clSkin('#f4d2b8', { brow: '#7a4a28' }), rose: clSkin('#f0c4aa', { brow: '#5a3420' }), gold: clSkin('#e6bc8e') };
Object.assign(CS_OUTFIT, {
    clTeach: { c: '#c79a3c', hi: '#ecc878', d: '#7a5a1c', neck: 'tie', under: '#f6f0e4', tie: '#7a2c2c' },
    clRed: { c: '#d8544a', hi: '#f49a88', d: '#86282a', neck: 'roll' }, clYellow: { c: '#f0c048', hi: '#ffe59a', d: '#a87a1c', neck: 'roll' },
    clPurple: { c: '#8a66c8', hi: '#c0a6f0', d: '#4a3284', neck: 'roll' }, clNavy: { c: '#3c5a94', hi: '#7c9cd4', d: '#1c2c56', neck: 'vee', under: '#f4f0e8' },
    clGreen: { c: '#6aa860', hi: '#a8dc98', d: '#346a34', neck: 'roll' }, clPink: { c: '#f0a0b4', hi: '#ffd4de', d: '#b45a78', neck: 'vee', under: '#fff6ee' },
    clGrey: { c: '#9aa4b0', hi: '#d0d8e2', d: '#566070', neck: 'roll' }, clOrange: { c: '#f08a3c', hi: '#ffc088', d: '#a04c14', neck: 'vee', under: '#3a4a6a' },
    clWhite: { c: '#eef0f2', hi: '#ffffff', d: '#a4acb8', neck: 'vee', under: '#58a0d8' },
});
for (const k of ['clTeach', 'clRed', 'clYellow', 'clPurple', 'clNavy', 'clGreen', 'clPink', 'clGrey', 'clOrange', 'clWhite']) CS_SLEEVE[k] = { rib: true };
const clKid = (base, o) => Object.assign({}, base, { age: 0, grey: 0, beard: 0, glasses: false, pearl: false, pin: null, mole: null, noHood: true }, o);
Object.assign(CS_PERS, {
    clTeacher: Object.assign({}, CS_PERS.doc, { name: 'Mr. Okafor', skin: CL_SK.deep, age: 0.22, grey: 0.12, beard: 0, glasses: true, hairCol: '#1c1612', hairHi: '#5a4a40', hairD: '#0a0806', iris: '#4a2e1c', irisD: '#1c100a', browT: 1.3, seed: 71 }),
    clMaya: clKid(CS_PERS.elise, { name: 'Maya', skin: CL_SK.brown, hair: 'waves', hairCol: '#1e1410', hairHi: '#5c4234', hairD: '#0c0806', iris: '#4a2c18', irisD: '#1e120a', eyeS: 1.36, freckles: 0, pin: '#ff6a8a', seed: 101, w: 0.96, jaw: 0.94 }),
    clLeo: clKid(CS_PERS.theo, { name: 'Leo', skin: CL_SK.fair, hairCol: '#c8783a', hairHi: '#f0b070', hairD: '#7a3c14', iris: '#5a9a6a', irisD: '#24462e', freckles: 0.9, eyeS: 1.08, w: 1.04, jaw: 1.0, browT: 1.1, seed: 113, bodyW: 1.0 }),
    clAmara: clKid(CS_PERS.mom, { name: 'Amara', skin: CL_SK.deep, hair: 'bun', hairCol: '#1a120e', hairHi: '#4c3a30', hairD: '#080504', iris: '#3c2414', irisD: '#160c06', eyeS: 1.34, lashes: 0.9, lipT: 1.15, w: 0.98, jaw: 0.92, chin: 0.96, seed: 127 }),
    clJun: clKid(CS_PERS.doc, { name: 'Jun', skin: CL_SK.gold, hair: 'short', hairCol: '#16120f', hairHi: '#4a4038', hairD: '#060504', iris: '#3a2618', irisD: '#140c08', glasses: true, eyeS: 1.1, eyeTilt: 0.06, w: 1.0, jaw: 0.98, chin: 0.96, browT: 0.9, lipT: 0.9, noseW: 0.94, seed: 131 }),
    clSofia: clKid(CS_PERS.elise, { name: 'Sofia', skin: CL_SK.rose, hair: 'waves', hairCol: '#d8b068', hairHi: '#fbe6a8', hairD: '#8a6428', iris: '#5a8ac0', irisD: '#24405e', freckles: 0.5, eyeS: 1.3, seed: 139, pin: '#58c0e8' }),
    clBen: clKid(CS_PERS.theo, { name: 'Ben', skin: CL_SK.brown, hairCol: '#14100c', hairHi: '#44362c', hairD: '#060403', iris: '#4a3020', irisD: '#1a100a', w: 1.08, jaw: 1.12, chin: 1.0, eyeS: 1.06, browT: 1.7, lipT: 1.0, seed: 149, bodyW: 1.12 }),
    clNora: clKid(CS_PERS.mom, { name: 'Nora', skin: CL_SK.fair, hair: 'bun', hairCol: '#a8442c', hairHi: '#e88c5c', hairD: '#5a1c10', iris: '#6a8a4a', irisD: '#2c3e1e', freckles: 0.7, eyeS: 1.28, glasses: true, lashes: 0.8, seed: 151, w: 0.95 }),
    clOmar: clKid(CS_PERS.doc, { name: 'Omar', skin: CL_SK.olive, hair: 'short', hairCol: '#2a1c14', hairHi: '#6a5040', hairD: '#100a06', iris: '#5a4028', irisD: '#22160c', eyeS: 1.16, w: 1.03, jaw: 1.04, browT: 1.45, lipT: 0.95, seed: 163 }),
});

// ---------------------------------------------------------------- small props
function clPencil(ctx, x, y, len, rot, o = {}) {   // tip at (x, y), body toward +x after rot
    const w = o.w || 16, c = o.c || '#f2b632'; ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.lineJoin = 'round';
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(w * 1.6, -w / 2); ctx.lineTo(len, -w / 2); ctx.lineTo(len, w / 2); ctx.lineTo(w * 1.6, w / 2); ctx.closePath(); ctx.strokeStyle = CS_INK; ctx.lineWidth = Math.max(2, w * 0.28); ctx.stroke();
    ctx.fillStyle = lgr(ctx, 0, -w / 2, 0, w / 2, [[0, csMix(c, '#ffffff', 0.4)], [0.5, c], [1, csMix(c, '#000000', 0.32)]]); ctx.fillRect(w * 1.6, -w / 2, len - w * 1.6, w);
    ctx.fillStyle = '#e8c9a0'; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(w * 1.6, -w / 2); ctx.lineTo(w * 1.6, w / 2); ctx.closePath(); ctx.fill(); ctx.fillStyle = '#3a3a44'; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(w * 0.55, -w * 0.17); ctx.lineTo(w * 0.55, w * 0.17); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#c0c6cc'; ctx.fillRect(len - w * 1.5, -w / 2, w * 0.7, w); ctx.fillStyle = o.eraser || '#f08a9a'; ctx.beginPath(); ctx.roundRect(len - w * 0.8, -w / 2, w * 0.9, w, w * 0.25); ctx.fill();
    ctx.restore();
}
// the wall clock (world units: radius r). sec = seconds shown (integer jumps + a small overshoot wobble w)
function clClock(ctx, x, y, r, hh, mm, sec, w = 0, o = {}) {
    ctx.save(); ctx.translate(x, y); ctx.lineJoin = 'round'; ctx.lineCap = 'round';
    if (o.shadow !== 0) { ctx.fillStyle = 'rgba(60,40,30,0.25)'; ellipse(ctx, r * 0.1, r * 0.14, r * 1.06, r * 1.06); ctx.fill(); }
    ellipse(ctx, 0, 0, r, r); ctx.fillStyle = lgr(ctx, -r, -r, r, r, [[0, '#ff8a5a'], [0.5, '#e85a3a'], [1, '#a8321e']]); ctx.fill(); ctx.strokeStyle = CS_INK; ctx.lineWidth = r * 0.045; ctx.stroke();
    ellipse(ctx, 0, 0, r * 0.86, r * 0.86); ctx.fillStyle = rgr(ctx, -r * 0.2, -r * 0.3, r * 0.1, r * 1.1, [[0, '#fffdf6'], [0.7, '#f6eedc'], [1, '#d8cab0']]); ctx.fill(); ctx.strokeStyle = csA(CS_INK, 0.7); ctx.lineWidth = r * 0.025; ctx.stroke();
    for (let i = 0; i < 60; i++) { const a = i / 60 * TAU, big = i % 5 === 0, r0 = r * (big ? 0.7 : 0.77), r1 = r * 0.81; ctx.strokeStyle = big ? '#2a2430' : 'rgba(42,36,48,0.5)'; ctx.lineWidth = r * (big ? 0.03 : 0.012); ctx.beginPath(); ctx.moveTo(Math.sin(a) * r0, -Math.cos(a) * r0); ctx.lineTo(Math.sin(a) * r1, -Math.cos(a) * r1); ctx.stroke(); }
    if (o.nums !== 0) { ctx.fillStyle = '#2a2430'; ctx.font = `800 ${r * 0.17}px Inter`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; for (let i = 1; i <= 12; i++) { const a = i / 12 * TAU; ctx.fillText(String(i), Math.sin(a) * r * 0.57, -Math.cos(a) * r * 0.57 + r * 0.01); } }
    const hand = (a, len, wd, c, tail = 0.12) => { ctx.save(); ctx.rotate(a); ctx.strokeStyle = 'rgba(0,0,0,0.18)'; ctx.lineWidth = wd; ctx.beginPath(); ctx.moveTo(r * 0.02, r * tail + r * 0.03); ctx.lineTo(r * 0.02, -len + r * 0.03); ctx.stroke(); ctx.strokeStyle = c; ctx.beginPath(); ctx.moveTo(0, r * tail); ctx.lineTo(0, -len); ctx.stroke(); ctx.restore(); };
    hand((hh + mm / 60) / 12 * TAU, r * 0.42, r * 0.06, '#2a2430'); hand((mm + sec / 60) / 60 * TAU, r * 0.66, r * 0.042, '#2a2430');
    hand(sec / 60 * TAU + w, r * 0.74, r * 0.018, '#e8402c', 0.22);
    ctx.fillStyle = '#e8402c'; ellipse(ctx, 0, 0, r * 0.05, r * 0.05); ctx.fill(); ctx.fillStyle = '#fff'; ellipse(ctx, -r * 0.012, -r * 0.012, r * 0.016, r * 0.016); ctx.fill();
    if (o.glass !== 0) { ctx.save(); ellipse(ctx, 0, 0, r * 0.86, r * 0.86); ctx.clip(); ctx.fillStyle = lgr(ctx, -r, -r, r * 0.3, r * 0.5, [[0, 'rgba(255,255,255,0.5)'], [0.35, 'rgba(255,255,255,0.08)'], [0.36, 'rgba(255,255,255,0)']]); ctx.beginPath(); ctx.moveTo(-r, -r); ctx.lineTo(r * 0.5, -r); ctx.lineTo(-r * 0.6, r); ctx.lineTo(-r, r); ctx.closePath(); ctx.fill(); ctx.restore(); }
    ctx.restore();
}
// the classroom clock: 2:47 and counting; the second hand jumps on the soundtrack's clock ticks (extended backwards on the same grid)
function clClockState(t) { const T0 = 24.927, n = Math.floor((t - T0) / CL.bt + 1e-6), te = T0 + n * CL.bt; return { sec: 38 + n, w: -0.11 * adWobble(t, te, 9, 16) - 0.1 * Math.exp(-(t - te) / 0.03) - 0.014 * smooth(span(t, te + CL.bt - 0.08, te + CL.bt)), te }; }

// ---------------------------------------------------------------- CL1: the room seen from the back row
// World = the board's logical units on the front wall (board 0..2600 x 0..1400). The camera dollies back: a point at
// distance k in front of the wall (k in "depth units") is drawn at scale 3 / (D - k) about the camera axis (cx, cy).
function clCam(t) {
    const u = span(t, CL.a, 24.6), p = lerp(easeInOut(u, 2), easeOut(u, 2), 0.55), dr = 0.012 * span(t, 24.3, CL.t1);
    return { D: 2 * Math.pow(7.14 / 2, p + dr), cx: lerp(1226.667, 1300, p) + 14 * Math.sin((t - CL.a) * 0.9) * p, cy: lerp(700, 1500, p), p };
}
function clPt(C, X, Y, k = 0) { const sc = 3 / (C.D - k); return [540 + (X - C.cx) * sc, 960 + (Y - C.cy) * sc, sc]; }
function clOn(ctx, C, k, fn) { const sc = 3 / (C.D - k); ctx.save(); ctx.translate(540 - C.cx * sc, 960 - C.cy * sc); ctx.scale(sc, sc); fn(sc); ctx.restore(); }
let _clWall = null;
function clWall() {
    if (_clWall) return _clWall; const R = 0.5, c = mkCanvas(3600 * R, 3900 * R), g = c.getContext('2d'), r = rngFrom(771); g.scale(R, R); g.translate(500, 1200); g.lineJoin = 'round'; g.lineCap = 'round';
    // wall, wainscot, ceiling line
    g.fillStyle = lgr(g, 0, -1200, 0, 1800, [[0, '#f6e4c2'], [0.6, '#f2dcb6'], [1, '#e6c89e']]); g.fillRect(-500, -1200, 3600, 3000);
    g.fillStyle = lgr(g, 0, 1800, 0, 2700, [[0, '#7fb3a6'], [1, '#5a8e86']]); g.fillRect(-500, 1800, 3600, 900); g.fillStyle = '#f4ead6'; g.fillRect(-500, 1770, 3600, 46); g.strokeStyle = 'rgba(60,40,30,0.5)'; g.lineWidth = 5; g.strokeRect(-510, 1770, 3620, 46);
    for (let x = -460; x < 3100; x += 230) { g.strokeStyle = 'rgba(30,70,70,0.28)'; g.lineWidth = 6; g.strokeRect(x + 26, 1870, 180, 700); }
    g.fillStyle = '#fbf4e6'; g.fillRect(-500, -1200, 3600, 150); g.fillStyle = 'rgba(120,90,60,0.35)'; g.fillRect(-500, -1056, 3600, 14);
    for (let i = 0; i < 900; i++) { g.fillStyle = `rgba(${r() < 0.5 ? '255,250,235' : '150,110,70'},${0.02 + r() * 0.04})`; g.fillRect(-500 + r() * 3600, -1040 + r() * 2800, 3 + r() * 9, 2 + r() * 5); }
    // the solar system poster (top left)
    g.save(); g.translate(120, -900); g.rotate(-0.012); g.fillStyle = 'rgba(60,40,30,0.25)'; g.fillRect(12, 14, 900, 560); g.fillStyle = lgr(g, 0, 0, 900, 560, [[0, '#1c2458'], [1, '#3a1c5c']]); g.fillRect(0, 0, 900, 560); g.strokeStyle = '#fff8e8'; g.lineWidth = 14; g.strokeRect(7, 7, 886, 546);
    for (let i = 0; i < 70; i++) { g.fillStyle = `rgba(255,255,255,${0.3 + r() * 0.6})`; ellipse(g, 30 + r() * 840, 30 + r() * 500, 1.5 + r() * 3, 1.5 + r() * 3); g.fill(); }
    g.fillStyle = rgr(g, 40, 300, 10, 190, [[0, '#fff6c0'], [0.5, '#ffc04a'], [1, '#ff7a2a']]); ellipse(g, 40, 300, 170, 170); g.fill();
    [[270, 18, '#b0a8a0'], [340, 26, '#e8b870'], [420, 28, '#4aa0e8'], [495, 22, '#e86a3a'], [600, 58, '#e8c090'], [730, 48, '#e8d8a0'], [820, 30, '#8ad8e8'], [868, 26, '#5a7ae8']].forEach(([px, pr, pc], i) => { const py = 300 + Math.sin(i * 1.9) * 60; g.strokeStyle = 'rgba(255,255,255,0.16)'; g.lineWidth = 3; g.beginPath(); g.ellipse(40, 300, px - 40, (px - 40) * 0.52, 0, -0.9, 0.9); g.stroke();
        g.fillStyle = rgr(g, px - pr * 0.3, py - pr * 0.3, 1, pr * 1.2, [[0, csMix(pc, '#ffffff', 0.5)], [0.6, pc], [1, csMix(pc, '#000000', 0.5)]]); ellipse(g, px, py, pr, pr); g.fill(); if (i === 5) { g.strokeStyle = 'rgba(240,220,170,0.8)'; g.lineWidth = 7; g.beginPath(); g.ellipse(px, py, pr * 1.8, pr * 0.5, -0.3, 0, TAU); g.stroke(); } });
    g.fillStyle = '#fff8e8'; g.font = '800 54px Inter'; g.textAlign = 'center'; g.fillText('OUR SOLAR SYSTEM', 450, 76); g.restore();
    // the number line above the board
    for (let i = 0; i < 13; i++) { const x = 20 + i * 150, cc = ['#ff8a5a', '#ffc44a', '#7ac87a', '#5ab0e8', '#b08ae8'][i % 5]; g.fillStyle = 'rgba(60,40,30,0.2)'; g.fillRect(x + 6, -246, 130, 130); g.fillStyle = cc; g.fillRect(x, -252, 130, 130); g.fillStyle = '#fffaf0'; g.font = '800 84px Inter'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(String(i), x + 65, -183); }
    // "TODAY WE ARE..." banner and a star chart (top middle / right)
    g.save(); g.translate(1150, -880); g.fillStyle = 'rgba(60,40,30,0.2)'; g.fillRect(8, 10, 760, 250); g.fillStyle = '#fffaf0'; g.fillRect(0, 0, 760, 250); g.strokeStyle = '#5ab0e8'; g.lineWidth = 12; g.strokeRect(6, 6, 748, 238); g.fillStyle = '#2a3a5e'; g.font = '800 62px Inter'; g.textAlign = 'center'; g.textBaseline = 'alphabetic'; g.fillText('LISTEN \u00b7 THINK \u00b7 TRY', 380, 108); g.fillStyle = '#e85a3a'; g.font = '700 48px Inter'; g.fillText('one step at a time', 380, 188); g.restore();
    g.save(); g.translate(1200, -560); for (let i = 0; i < 5; i++) { g.fillStyle = ['#ff8a5a', '#ffc44a', '#7ac87a', '#5ab0e8', '#b08ae8'][i]; g.save(); g.translate(i * 150, 0); g.rotate((r() - 0.5) * 0.12); g.fillRect(0, 0, 120, 160); g.fillStyle = 'rgba(255,255,255,0.75)'; for (let k = 0; k < 4; k++) g.fillRect(14, 22 + k * 32, 60 + r() * 30, 10); g.restore(); } g.restore();
    // pennants along the ceiling
    for (let i = 0; i < 26; i++) { const x = -460 + i * 136, y0 = -1040 + Math.sin(i * 0.55) * 26 + 40; g.fillStyle = ['#ff8a5a', '#ffc44a', '#7ac87a', '#5ab0e8', '#b08ae8', '#f08aa8'][i % 6]; g.beginPath(); g.moveTo(x, y0); g.lineTo(x + 110, y0 + 6); g.lineTo(x + 56, y0 + 130); g.closePath(); g.fill(); g.strokeStyle = 'rgba(60,40,30,0.4)'; g.lineWidth = 3; g.stroke(); }
    // a PA speaker and the clock's shadow plate are live. Low shelf with books + a plant under the board's left
    g.fillStyle = '#b98a5a'; g.strokeStyle = CS_INK; g.lineWidth = 7; g.beginPath(); g.roundRect(-380, 1560, 1000, 1100, 10); g.fill(); g.stroke(); g.fillStyle = '#6a4428'; g.fillRect(-350, 1600, 940, 300); g.fillRect(-350, 1940, 940, 300);
    for (let s2 = 0; s2 < 2; s2++) { let x = -340; while (x < 560) { const w = 34 + r() * 44, h = 190 + r() * 90; g.fillStyle = ['#e85a3a', '#ffc44a', '#5ab0e8', '#7ac87a', '#b08ae8', '#f4ead6', '#2a3a5e'][Math.floor(r() * 7)]; g.fillRect(x, 1900 + s2 * 340 - h, w, h); g.strokeStyle = 'rgba(30,20,16,0.5)'; g.lineWidth = 3; g.strokeRect(x, 1900 + s2 * 340 - h, w, h); x += w + 3; } }
    return (_clWall = c);
}
// window light across the front wall and the board: warm panes with the muntin shadows, leaves moving in them
function clWallLight(ctx, t, k = 1) {
    ctx.save(); ctx.globalCompositeOperation = 'soft-light';
    for (let i = 0; i < 3; i++) { const x0 = -300 + i * 1080, sk = 420; ctx.save(); ctx.transform(1, 0, -0.42, 1, x0, -700);
        for (let a = 0; a < 2; a++) for (let b = 0; b < 3; b++) { ctx.fillStyle = `rgba(255,236,170,${0.5 * k})`; ctx.fillRect(a * 330, b * 560, 300, 530); }
        ctx.globalCompositeOperation = 'multiply'; for (let j = 0; j < 9; j++) { const lx = 60 + hash(i * 7 + j) * 560 + Math.sin(t * 1.1 + j * 2 + i) * 22, ly = 80 + hash(i * 3 + j * 5) * 1500 + Math.cos(t * 0.8 + j) * 16; ctx.fillStyle = `rgba(150,130,90,${0.2 * k})`; ellipse(ctx, lx, ly, 90, 50, j); ctx.fill(); }
        ctx.restore(); }
    ctx.restore();
}
function clRoomBack(ctx, C, t) {
    // floor (seen below the wall's foot at Y = 2700)
    const f0 = clPt(C, 0, 2700, 0), vy = 960;
    ctx.fillStyle = '#d8b488'; ctx.fillRect(0, 0, W, H);
    if (f0[1] < H) { ctx.fillStyle = lgr(ctx, 0, f0[1], 0, H, [[0, '#b98d62'], [1, '#e0bc8c']]); ctx.fillRect(0, f0[1], W, H - f0[1]); ctx.strokeStyle = 'rgba(90,56,30,0.3)'; ctx.lineWidth = 3;
        for (let i = -6; i <= 20; i++) { const X = i * 260, a = clPt(C, X, 2700, 0), b = [540 + (a[0] - 540) * 8, vy + (a[1] - vy) * 8]; ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.stroke(); } }
    clOn(ctx, C, 0, sc => {
        if (sc < 1.45) ctx.drawImage(clWall(), -500, -1200, 3600, 3900);
        // PA speaker
        if (sc < 1.4) { ctx.fillStyle = '#d8d2c4'; ctx.strokeStyle = CS_INK; ctx.lineWidth = 6; ctx.beginPath(); ctx.roundRect(1980, -560, 150, 210, 14); ctx.fill(); ctx.stroke(); ctx.fillStyle = '#5a5850'; for (let i = 0; i < 5; i++) ctx.fillRect(2000, -530 + i * 34, 110, 12); }
        adChalkBoard(ctx, 0, 0, 1, { frame: sc < 1.49 ? 1 : 0 });
        if (sc < 1.4) { const K = clClockState(t); clClock(ctx, 2360, -470, 170, 2, 47, K.sec, K.w); clWallLight(ctx, t, 1 - smooth((sc - 0.9) / 0.5)); }
        // a glare of daylight sliding over the board
        ctx.save(); ctx.beginPath(); ctx.rect(0, 0, 2600, 1400); ctx.clip(); ctx.globalCompositeOperation = 'screen'; const gk = smooth((1.45 - sc) / 0.6); ctx.transform(1, 0, -0.42, 1, 0, 0);
        ctx.fillStyle = lgr(ctx, 300, 0, 1500, 0, [[0, 'rgba(255,240,200,0)'], [0.3, `rgba(255,240,200,${0.14 * gk})`], [0.5, `rgba(255,240,200,${0.05 * gk})`], [0.7, `rgba(255,240,200,${0.12 * gk})`], [1, 'rgba(255,240,200,0)']]); ctx.fillRect(0, 0, 3400, 1400); ctx.restore();
    });
}

// ---------------------------------------------------------------- classmates from behind
// K: { skin, hair: [type, c, hi, d], top: [c, hi, d], w, acc }. Local units: head centre at (0,0), head half-width ~125.
const CL_BACK = [
    { n: 'Maya', skin: CL_SK.brown, hair: ['long', '#1e1410', '#5c4234', '#0c0806'], top: ['#d8544a', '#f49a88', '#86282a'], acc: 'band', accC: '#ff6a8a' },
    { n: 'Leo', skin: CL_SK.fair, hair: ['crop', '#c8783a', '#f0b070', '#7a3c14'], top: ['#f0c048', '#ffe59a', '#a87a1c'], w: 1.06 },
    { n: 'Amara', skin: CL_SK.deep, hair: ['puffs', '#1a120e', '#4c3a30', '#080504'], top: ['#8a66c8', '#c0a6f0', '#4a3284'], accC: '#ffc44a' },
    { n: 'Jun', skin: CL_SK.gold, hair: ['crop', '#16120f', '#4a4038', '#060504'], top: ['#3c5a94', '#7c9cd4', '#1c2c56'], acc: 'phones' },
    { n: 'Sofia', skin: CL_SK.rose, hair: ['pony', '#d8b068', '#fbe6a8', '#8a6428'], top: ['#6aa860', '#a8dc98', '#346a34'], accC: '#58c0e8' },
    { n: 'Ben', skin: CL_SK.brown, hair: ['curly', '#14100c', '#44362c', '#060403'], top: ['#f08a3c', '#ffc088', '#a04c14'], w: 1.14 },
    { n: 'Nora', skin: CL_SK.fair, hair: ['braids', '#a8442c', '#e88c5c', '#5a1c10'], top: ['#f0a0b4', '#ffd4de', '#b45a78'], accC: '#fffaf0' },
    { n: 'Omar', skin: CL_SK.olive, hair: ['crop', '#2a1c14', '#6a5040', '#100a06'], top: ['#9aa4b0', '#d0d8e2', '#566070'], acc: 'cap', accC: '#e85a3a', w: 1.04 },
    { n: 'Ivy', skin: CL_SK.tan, hair: ['bob', '#3a2a5a', '#8a70c8', '#1a1230'], top: ['#eef0f2', '#ffffff', '#a4acb8'], acc: 'stripes', accC: '#58a0d8' },
];
function clBackKid(ctx, x, y, s, K, t, o = {}) {
    const S = K.skin, [ht, hc, hh, hd] = K.hair, [tc, thi, td] = K.top, w = K.w || 1, br0 = Math.sin(t * (o.rate || 1.7) + (o.ph || 0)) * 3 + (o.shrug || 0), br = br0 + (o.shL || 0), brR = br0 + (o.shR || 0), tilt = o.tilt || 0, hdx = o.hdx || 0, hdy = o.hdy || 0;
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.rotate(o.lean || 0); ctx.lineJoin = 'round'; ctx.lineCap = 'round';
    // torso
    const back = () => { ctx.beginPath(); ctx.moveTo(-96, 150); ctx.bezierCurveTo(-170, 176, -290 * w, 196 - br * 0.5, -330 * w, 300 - br); ctx.bezierCurveTo(-372 * w, 400, -380 * w, 640, -372 * w, 1100); ctx.lineTo(372 * w, 1100); ctx.bezierCurveTo(380 * w, 640, 372 * w, 400, 330 * w, 300 - brR); ctx.bezierCurveTo(290 * w, 196 - brR * 0.5, 170, 176, 96, 150); ctx.closePath(); };
    back(); ctx.strokeStyle = CS_INK; ctx.lineWidth = 7; ctx.stroke(); ctx.fillStyle = lgr(ctx, -380, 0, 380, 0, [[0, csMix(tc, thi, 0.6)], [0.35, tc], [1, td]]); ctx.fill();
    ctx.save(); back(); ctx.clip();
    if (K.acc === 'stripes') { ctx.fillStyle = csA(K.accC, 0.85); for (let i = 0; i < 9; i++) ctx.fillRect(-400, 250 + i * 100, 800, 44); ctx.fillStyle = lgr(ctx, -380, 0, 380, 0, [[0, 'rgba(255,255,255,0.2)'], [0.5, 'rgba(0,0,0,0)'], [1, 'rgba(20,30,60,0.35)']]); ctx.fillRect(-400, 100, 800, 1100); }
    ctx.fillStyle = lgr(ctx, 0, 300, 0, 1100, [[0, 'rgba(30,20,40,0)'], [1, 'rgba(30,20,40,0.4)']]); ctx.fillRect(-400, 300, 800, 900);
    ctx.strokeStyle = csA(td, 0.55); ctx.lineWidth = 5; for (const sd of [-1, 1]) { ctx.beginPath(); ctx.moveTo(sd * 250 * w, 250); ctx.bezierCurveTo(sd * 268 * w, 400, sd * 250 * w, 600, sd * 262 * w, 1100); ctx.stroke(); }
    ctx.strokeStyle = csA(thi, 0.4); ctx.lineWidth = 7; ctx.beginPath(); ctx.moveTo(-318 * w, 306); ctx.bezierCurveTo(-270 * w, 220, -180, 196, -110, 172); ctx.stroke();
    ctx.strokeStyle = csA(td, 0.7); ctx.lineWidth = 12; ctx.beginPath(); ctx.moveTo(-98, 160); ctx.quadraticCurveTo(0, 204, 98, 160); ctx.stroke();   // neckline
    ctx.restore();
    // head (tilts about the neck)
    ctx.save(); ctx.translate(hdx, 120 + hdy); ctx.rotate(tilt); ctx.translate(0, -120);
    ctx.fillStyle = lgr(ctx, -70, 0, 70, 0, [[0, S.base], [0.6, S.shadow], [1, csMix(S.shadow, S.dark, 0.5)]]); ctx.strokeStyle = CS_INK; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(-58, 60); ctx.lineTo(-66, 176); ctx.lineTo(66, 176); ctx.lineTo(58, 60); ctx.closePath(); ctx.fill(); ctx.stroke();
    for (const sd of [-1, 1]) { ctx.beginPath(); ctx.ellipse(sd * 122, 14, 20, 34, sd * 0.16, 0, TAU); ctx.fillStyle = sd < 0 ? S.base : S.shadow; ctx.fill(); ctx.strokeStyle = CS_INK; ctx.lineWidth = 5; ctx.stroke(); }
    const skull = () => { ctx.beginPath(); ctx.moveTo(-124, -10); ctx.bezierCurveTo(-134, -120, -78, -170, 0, -172); ctx.bezierCurveTo(78, -170, 134, -120, 124, -10); ctx.bezierCurveTo(120, 52, 96, 96, 60, 112); ctx.lineTo(-60, 112); ctx.bezierCurveTo(-96, 96, -120, 52, -124, -10); ctx.closePath(); };
    const hg = () => rgr(ctx, -40, -90, 20, 250, [[0, csMix(hc, hh, 0.55)], [0.5, hc], [1, hd]]);
    const strands = (n, seed, fn) => { const r = rngFrom(seed); for (let i = 0; i < n; i++) { ctx.strokeStyle = r() < 0.5 ? csA(hd, 0.3 + r() * 0.2) : csA(hh, 0.22 + r() * 0.2); ctx.lineWidth = 2 + r() * 3; fn(r, i); } };
    const sway = Math.sin(t * 1.4 + (o.ph || 0)) * 5 - tilt * 60 + (o.swing || 0);
    if (ht === 'long' || ht === 'bob') { const L = ht === 'long' ? 380 : 150; ctx.beginPath(); ctx.moveTo(-128, -40); ctx.bezierCurveTo(-146, -190, 146, -190, 128, -40); ctx.bezierCurveTo(150, 60, 164 + sway * 0.4, L * 0.6, 146 + sway, L); ctx.bezierCurveTo(60 + sway, L + 34, -60 + sway, L + 34, -146 + sway, L); ctx.bezierCurveTo(-164 + sway * 0.4, L * 0.6, -150, 60, -128, -40); ctx.closePath();
        ctx.fillStyle = lgr(ctx, -150, -180, 150, L, [[0, csMix(hc, hh, 0.6)], [0.4, hc], [1, hd]]); ctx.fill(); ctx.strokeStyle = CS_INK; ctx.lineWidth = 6; ctx.stroke(); ctx.save(); ctx.clip(); strands(34, 9 + L, (r) => { const x0 = -140 + r() * 280; ctx.beginPath(); ctx.moveTo(x0 * 0.4, -170); ctx.bezierCurveTo(x0 * 0.9, -60, x0 + sway * 0.4, L * 0.4, x0 + sway, L + 30); ctx.stroke(); });
        ctx.strokeStyle = csA(hh, 0.3); ctx.lineWidth = 20; ctx.beginPath(); ctx.ellipse(0, -30, 104, 112, 0, Math.PI * 1.12, Math.PI * 1.8); ctx.stroke(); ctx.restore();
        if (K.acc === 'band') { ctx.strokeStyle = CS_INK; ctx.lineWidth = 26; ctx.beginPath(); ctx.moveTo(-132, -70); ctx.quadraticCurveTo(0, -130, 132, -70); ctx.stroke(); ctx.strokeStyle = K.accC; ctx.lineWidth = 18; ctx.stroke(); }
    } else {
        if (ht === 'pony') { ctx.save(); ctx.translate(0, 10); ctx.rotate(sway * 0.012); ctx.beginPath(); ctx.moveTo(-34, 0); ctx.bezierCurveTo(-90, 80, -70, 250, -10 + sway, 330); ctx.bezierCurveTo(60 + sway, 250, 90, 90, 34, 0); ctx.closePath(); ctx.fillStyle = lgr(ctx, -70, 0, 70, 300, [[0, csMix(hc, hh, 0.5)], [0.5, hc], [1, hd]]); ctx.strokeStyle = CS_INK; ctx.lineWidth = 6; ctx.stroke(); ctx.fill(); ctx.save(); ctx.clip(); strands(14, 31, (r) => { const x0 = -50 + r() * 100; ctx.beginPath(); ctx.moveTo(x0 * 0.4, 0); ctx.bezierCurveTo(x0 * 1.3, 100, x0, 220, sway + x0 * 0.3, 330); ctx.stroke(); }); ctx.restore(); ctx.restore(); }
        if (ht === 'braids') for (const sd of [-1, 1]) { ctx.save(); ctx.translate(sd * 96, 70); ctx.rotate(sd * 0.1 + sway * 0.01); for (let i = 0; i < 7; i++) { ctx.beginPath(); ctx.ellipse(Math.sin(i * 1.4) * 4, i * 42, 30 - i * 1.6, 27, 0, 0, TAU); ctx.fillStyle = i % 2 ? hc : csMix(hc, hh, 0.35); ctx.strokeStyle = CS_INK; ctx.lineWidth = 5; ctx.stroke(); ctx.fill(); } ctx.fillStyle = K.accC; ctx.strokeStyle = CS_INK; ctx.lineWidth = 4; ctx.beginPath(); ctx.roundRect(-20, 276, 40, 22, 8); ctx.fill(); ctx.stroke(); ctx.restore(); }
        if (ht === 'puffs') for (const sd of [-1, 1]) { ctx.beginPath(); const r = rngFrom(5 + sd); for (let i = 0; i <= 16; i++) { const a = i / 16 * TAU, rr = 92 + r() * 16, px = sd * 128 + Math.cos(a) * rr, py = -124 + Math.sin(a) * rr; i ? ctx.lineTo(px, py) : ctx.moveTo(px, py); } ctx.closePath(); ctx.fillStyle = rgr(ctx, sd * 118, -150, 10, 120, [[0, csMix(hc, hh, 0.6)], [0.6, hc], [1, hd]]); ctx.strokeStyle = CS_INK; ctx.lineWidth = 6; ctx.stroke(); ctx.fill(); }
        if (ht === 'curly') { ctx.beginPath(); const r = rngFrom(17); for (let i = 0; i <= 26; i++) { const a = Math.PI * 0.86 + i / 26 * Math.PI * 1.28, rr = 176 + r() * 22, px = Math.cos(a) * rr * 0.98, py = -44 + Math.sin(a) * rr; i ? ctx.quadraticCurveTo(Math.cos(a - 0.03) * (rr + 22), -44 + Math.sin(a - 0.03) * (rr + 22), px, py) : ctx.moveTo(px, py); } ctx.closePath(); ctx.fillStyle = hg(); ctx.strokeStyle = CS_INK; ctx.lineWidth = 6; ctx.stroke(); ctx.fill(); }
        skull(); ctx.strokeStyle = CS_INK; ctx.lineWidth = 6; ctx.stroke(); ctx.fillStyle = hg(); ctx.fill();
        ctx.save(); skull(); ctx.clip();
        if (ht === 'crop') { ctx.fillStyle = csA(S.shadow, 0.5); ctx.fillRect(-140, 70, 280, 60); strands(46, 3 + hc.charCodeAt(2), (r) => { const a = r() * TAU, d = 20 + r() * 120; ctx.beginPath(); ctx.moveTo(10 + Math.cos(a) * d * 0.4, -70 + Math.sin(a) * d * 0.4); ctx.lineTo(10 + Math.cos(a + 0.5) * d, -70 + Math.sin(a + 0.5) * d); ctx.stroke(); }); }
        else if (ht === 'curly' || ht === 'puffs') { const r = rngFrom(23); for (let i = 0; i < 60; i++) { ctx.strokeStyle = r() < 0.5 ? csA(hh, 0.3) : csA(hd, 0.5); ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(-120 + r() * 240, -160 + r() * 260, 8 + r() * 8, r() * 6, r() * 6 + 3.6); ctx.stroke(); } if (ht === 'puffs') { ctx.strokeStyle = csA(hd, 0.8); ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(0, -172); ctx.lineTo(0, 100); ctx.stroke(); } }
        else strands(30, 41, (r) => { const x0 = -120 + r() * 240; ctx.beginPath(); ctx.moveTo(x0 * 0.3, -168); ctx.bezierCurveTo(x0 * 0.9, -90, x0 * 0.7, 0, x0 * 0.2, 60); ctx.stroke(); });
        ctx.strokeStyle = csA(hh, 0.28); ctx.lineWidth = 18; ctx.beginPath(); ctx.ellipse(0, -30, 96, 108, 0, Math.PI * 1.12, Math.PI * 1.8); ctx.stroke(); ctx.restore();
        if (ht === 'pony') { ctx.fillStyle = K.accC; ctx.strokeStyle = CS_INK; ctx.lineWidth = 5; ctx.beginPath(); ctx.ellipse(0, 22, 44, 22, 0, 0, TAU); ctx.fill(); ctx.stroke(); }
        if (ht === 'puffs') for (const sd of [-1, 1]) { ctx.fillStyle = K.accC; ctx.strokeStyle = CS_INK; ctx.lineWidth = 4; ctx.beginPath(); ctx.ellipse(sd * 84, -100, 16, 22, sd * 0.7, 0, TAU); ctx.fill(); ctx.stroke(); }
        if (K.acc === 'cap') { ctx.beginPath(); ctx.moveTo(-130, -30); ctx.bezierCurveTo(-140, -150, -70, -186, 0, -186); ctx.bezierCurveTo(70, -186, 140, -150, 130, -30); ctx.quadraticCurveTo(0, -4, -130, -30); ctx.closePath(); ctx.fillStyle = lgr(ctx, -130, 0, 130, 0, [[0, csMix(K.accC, '#ffffff', 0.3)], [0.5, K.accC], [1, csMix(K.accC, '#000000', 0.35)]]); ctx.strokeStyle = CS_INK; ctx.lineWidth = 6; ctx.stroke(); ctx.fill(); ctx.strokeStyle = 'rgba(0,0,0,0.25)'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(0, -186); ctx.lineTo(0, -16); ctx.stroke(); ctx.fillStyle = '#fffaf0'; ctx.strokeStyle = CS_INK; ctx.beginPath(); ctx.roundRect(-30, -40, 60, 22, 8); ctx.fill(); ctx.stroke(); }
        if (K.acc === 'phones') { ctx.strokeStyle = CS_INK; ctx.lineWidth = 30; ctx.beginPath(); ctx.moveTo(-104, 150); ctx.quadraticCurveTo(0, 210, 104, 150); ctx.stroke(); ctx.strokeStyle = '#e85a3a'; ctx.lineWidth = 20; ctx.stroke(); for (const sd of [-1, 1]) { ctx.fillStyle = '#3a3440'; ctx.strokeStyle = CS_INK; ctx.lineWidth = 5; ctx.beginPath(); ctx.ellipse(sd * 112, 150, 30, 44, sd * 0.3, 0, TAU); ctx.fill(); ctx.stroke(); } }
    }
    ctx.restore();
    ctx.restore();
}
// a school desk + chair for a kid seen from behind (same local frame as clBackKid): part 'desk' before the kid, 'chair' after
function clSeat(ctx, x, y, s, part, seed = 1, t = 0) {
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.lineJoin = 'round';
    if (part === 'desk') { const r = rngFrom(seed * 13 + 1);
        ctx.fillStyle = '#6a6e78'; ctx.fillRect(-430, 560, 26, 700); ctx.fillRect(404, 560, 26, 700);
        ctx.beginPath(); ctx.roundRect(-470, 470, 940, 96, 16); ctx.fillStyle = lgr(ctx, 0, 470, 0, 566, [[0, '#f0d2a0'], [0.4, '#d8b07a'], [1, '#a87c4c']]); ctx.fill(); ctx.strokeStyle = CS_INK; ctx.lineWidth = 7; ctx.stroke();
        // things on the desk, to either side of the kid
        const side = r() < 0.5 ? -1 : 1; ctx.save(); ctx.translate(side * 360, 470); ctx.fillStyle = ['#e85a3a', '#5ab0e8', '#7ac87a', '#b08ae8'][Math.floor(r() * 4)]; ctx.strokeStyle = CS_INK; ctx.lineWidth = 5; ctx.beginPath(); ctx.roundRect(-80, -34, 160, 34, 6); ctx.fill(); ctx.stroke(); ctx.fillStyle = '#fffaf0'; ctx.beginPath(); ctx.roundRect(-74, -60, 150, 28, 4); ctx.fill(); ctx.stroke(); ctx.restore();
        ctx.save(); ctx.translate(-side * 370, 470); if (r() < 0.6) { ctx.fillStyle = ['#58c0e8', '#f08aa8', '#ffc44a'][Math.floor(r() * 3)]; ctx.strokeStyle = CS_INK; ctx.lineWidth = 5; ctx.beginPath(); ctx.roundRect(-30, -150, 60, 150, 14); ctx.fill(); ctx.stroke(); ctx.fillStyle = '#fffaf0'; ctx.beginPath(); ctx.roundRect(-20, -178, 40, 32, 6); ctx.fill(); ctx.stroke(); }
        else { ctx.fillStyle = '#3a4a6a'; ctx.strokeStyle = CS_INK; ctx.lineWidth = 5; ctx.beginPath(); ctx.roundRect(-60, -70, 120, 70, 10); ctx.fill(); ctx.stroke(); for (let i = 0; i < 4; i++) { ctx.fillStyle = ['#e85a3a', '#ffc44a', '#7ac87a', '#5ab0e8'][i]; ctx.fillRect(-44 + i * 24, -124 - (i % 2) * 14, 14, 60); } } ctx.restore();
    } else {
        ctx.fillStyle = '#6a6e78'; ctx.strokeStyle = CS_INK; ctx.lineWidth = 6; for (const sd of [-1, 1]) { ctx.beginPath(); ctx.roundRect(sd * 250 - 14, 420, 28, 800, 8); ctx.fill(); ctx.stroke(); }
        ctx.beginPath(); ctx.roundRect(-300, 470, 600, 300, 60); ctx.fillStyle = lgr(ctx, -300, 470, 300, 770, [[0, '#5aa0c8'], [0.5, '#3c7ea8'], [1, '#24547a']]); ctx.fill(); ctx.stroke();
        ctx.fillStyle = 'rgba(255,255,255,0.22)'; ctx.beginPath(); ctx.roundRect(-270, 492, 540, 40, 20); ctx.fill(); ctx.fillStyle = 'rgba(10,30,50,0.5)'; ctx.beginPath(); ctx.roundRect(-90, 590, 180, 46, 23); ctx.fill();
    }
    ctx.restore();
}

// ---------------------------------------------------------------- CL1: the teacher at the board
const clTeachAct = csActor(clKeys([
    [22.0, { yaw: 0.5, lookX: 0.7, lookY: -0.1, pitch: -0.02, browUp: 0.2, smile: 0.15 }],
    [22.44, { yaw: 0.52, lookX: 0.75, pitch: -0.05, browUp: 0.3 }, 'io'], [22.52, { yaw: 0.5, lookX: 0.75, pitch: 0.04, browUp: 0.1, jaw: 0.25 }, 's'],
    [22.88, { yaw: 0.5, lookX: 0.75, pitch: -0.04, browUp: 0.35, jaw: 0.1 }, 'io'], [22.96, { yaw: 0.48, lookX: 0.7, pitch: 0.04, jaw: 0.3 }, 's'],
    [23.12, { yaw: 0.4, lookX: -0.3, pitch: 0, jaw: 0.05 }, 'io'], [23.5, { yaw: -0.06, lookX: -0.1, lookY: 0.2, pitch: 0.03, browUp: 0.5, smile: 0.35, roll: 0.03 }, 'b'],
    [24.2, { yaw: -0.14, lookX: -0.25, lookY: 0.2, browUp: 0.3, smile: 0.3, roll: -0.02 }, 'io'], [24.75, { yaw: 0.06, lookX: 0.2, lookY: 0.2, browUp: 0.55, smile: 0.4, roll: 0.03 }, 'io'],
]), { blinks: [[22.7, 0.14, 1], [23.3, 0.16, 1], [24.3, 0.14, 1]], breath: { rate: 15, amp: 1 }, drift: 0.008, lag: 0.5, seed: 71 });
function clTeacher(ctx, C, t) {
    const [x, y, sc] = clPt(C, 560, 1050, 0.4), s = 0.72 * sc, P = CS_PERS.clTeacher, ex = clTeachAct(t);
    // he is talking once he has turned to the class (syllables on the pluck / bass grid)
    const talk = smooth(span(t, 23.3, 23.5)), syl = pulseAt(clEv(BM.t.bass, 23.3, 24.75), t, 0.07); ex.jaw = (ex.jaw || 0) + talk * (0.1 + 0.32 * syl); ex.oh = talk * 0.2 * syl;
    // pointer tip: two taps under the equation (22.5 whistle + kick, 22.941 kick), then it comes down as he turns
    const wl = (X, Y) => clPt(C, X, Y, 0), mixp = (a, b, k) => [lerp(a[0], b[0], k), lerp(a[1], b[1], k)];
    let T = [800, 900]; const key = [[22.059, [790, 880]], [22.34, [860, 930]], [22.44, [835, 880]], [22.5, [985, 1012]], [22.6, [960, 965]], [22.8, [1100, 940]], [22.89, [1150, 915]], [22.941, [1228, 1012]], [23.04, [1200, 960]]];
    for (let i = 0; i < key.length - 1; i++) if (t >= key[i][0]) { const hit = key[i + 1][0] === 22.5 || key[i + 1][0] === 22.941, u = span(t, key[i][0], key[i + 1][0]); T = mixp(key[i][1], key[i + 1][1], hit ? easeIn(u, 2.6) : easeInOut(u, 2)); }
    if (t >= 23.04) T = key[key.length - 1][1];
    const low = smoother(span(t, 23.02, 23.5)), ges = Math.sin((t - 23.5) * TAU / (CL.bt * 2)) * smooth(span(t, 23.5, 23.8));
    const S = csShoulderPt(x, y, s, P, { }, 1), Tw = wl(T[0], T[1]), Tl = [x + (560 + 60 * ges) * s, y + (980 - 40 * Math.abs(ges)) * s], Tp = mixp(Tw, Tl, low);
    const Lp = 380 * s, dx = Tp[0] - S[0], dy = Tp[1] - S[1], dd = Math.hypot(dx, dy) || 1, ux = dx / dd, uy = dy / dd;
    const hd = clamp(dd - Lp, 150 * s, 760 * s), hx = lerp(S[0] + ux * hd, x + (330 + 30 * ges) * s, low), hy = lerp(S[1] + uy * hd, y + (760 - 20 * Math.abs(ges)) * s, low), fr = Math.atan2(Tp[1] - hy, Tp[0] - hx), fs = s * 0.9;
    ex.shrugR = 0.2 * (1 - low);
    // trousers under the bust so he stands on the floor
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.fillStyle = '#3a4258'; ctx.strokeStyle = CS_INK; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(-250, 1380); ctx.lineTo(-230, 2400); ctx.lineTo(230, 2400); ctx.lineTo(250, 1380); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.restore();
    const H = adGripArmH(hx, hy, fs, fr), fig = { outfit: 'clTeach', t, arms: [{ sd: 1, hand: H, defer: true, noHand: true }] };
    csFig(ctx, x, y, s, P, ex, CS_LT.sunL, t, fig);
    for (const A of fig.deferred || []) csArm(ctx, A);
    adGrip(ctx, hx, hy, fs, fr, 'back', { skin: P.skin, lx: -0.6 });
    // the pointer: a wooden stick with a red tip
    const tipx = hx + Math.cos(fr) * (Lp + 60 * s), tipy = hy + Math.sin(fr) * (Lp + 60 * s), bx = hx - Math.cos(fr) * 90 * s, by = hy - Math.sin(fr) * 90 * s;
    ctx.save(); ctx.lineCap = 'round'; ctx.strokeStyle = CS_INK; ctx.lineWidth = 24 * s; ctx.beginPath(); ctx.moveTo(bx, by); ctx.lineTo(tipx, tipy); ctx.stroke(); ctx.strokeStyle = '#c89858'; ctx.lineWidth = 15 * s; ctx.stroke();
    ctx.strokeStyle = '#e8402c'; ctx.beginPath(); ctx.moveTo(tipx - Math.cos(fr) * 44 * s, tipy - Math.sin(fr) * 44 * s); ctx.lineTo(tipx, tipy); ctx.stroke(); ctx.restore();
    adGrip(ctx, hx, hy, fs, fr, 'front', { skin: P.skin, lx: -0.6, squeeze: 0.4 });
    // chalk dust knocked loose by each tap
    for (const [te, X, Y] of [[22.5, 985, 1012], [22.941, 1228, 1012]]) { const u = t - te; if (u < 0 || u > 0.6) continue; const p0 = wl(X, Y), r = rngFrom(te * 100 | 0); ctx.save(); ctx.globalCompositeOperation = 'lighter';
        for (let i = 0; i < 14; i++) { const a = -Math.PI * (0.1 + 0.8 * r()), v = (60 + r() * 160) * sc, px = p0[0] + Math.cos(a) * v * easeOut(u / 0.6, 2.5), py = p0[1] + Math.sin(a) * v * easeOut(u / 0.6, 2.5) + 140 * sc * u * u; ctx.fillStyle = `rgba(255,255,245,${0.7 * (1 - u / 0.6)})`; ellipse(ctx, px, py, (3 + r() * 5) * sc, (3 + r() * 5) * sc); ctx.fill(); }
        ctx.strokeStyle = `rgba(255,255,245,${0.9 * (1 - span(u, 0, 0.25))})`; ctx.lineWidth = 5 * sc; ctx.beginPath(); ctx.arc(p0[0], p0[1], (20 + 130 * easeOut(u / 0.25, 2)) * sc, 0, TAU); ctx.stroke(); ctx.restore(); }
}
// the rows: [backIdx | 'theo', X, k, phase]. Depth k from the wall; heads at Y = 1800.
const CL_ROWS = [
    [[0, 559, 2.2, 0.3], [1, 1010, 2.2, 1.7], [4, 1560, 2.2, 2.9], [7, 2131, 2.2, 4.1]],
    [['theo', 1082, 3.5, 0], [2, 1397, 3.5, 2.2], [6, 1773, 3.5, 3.4]],
    [[5, 851, 4.6, 1.1], [8, 1520, 4.6, 2.6]],
];
function clRaisedArm(ctx, x, y, s, K, k, t, k2 = k, k3 = k) {   // a back-view kid's right arm going up (k 0..1+), the hand seen from the back
    if (k <= 0.01) return; const w = K.w || 1, sh = [x + 300 * w * s, y + 330 * s], wv = (Math.sin(t * 7.3) * 0.035 + Math.sin(t * 3.1 + 1) * 0.03) * clamp(k), wv2 = (Math.sin(t * 7.3 - 0.7) * 0.05 + Math.sin(t * 3.1 + 0.4) * 0.04) * clamp(k2), wv3 = Math.sin(t * 7.3 - 1.5) * 0.12 * clamp(k3);
    const a = lerp(1.2, -1.42, clamp(k)) + wv, el = [sh[0] + Math.cos(a) * 250 * s + 60 * s * Math.sin(clamp(k) * Math.PI), sh[1] + Math.sin(a) * 250 * s], a2 = lerp(0.6, -1.62, k2) + wv2, wr = [el[0] + Math.cos(a2) * 230 * s, el[1] + Math.sin(a2) * 230 * s];
    const [tc, thi, td] = K.top; ctx.save(); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    for (const [p, q, w0] of [[sh, el, 128], [el, wr, 104]]) { ctx.strokeStyle = CS_INK; ctx.lineWidth = (w0 + 12) * s; ctx.beginPath(); ctx.moveTo(p[0], p[1]); ctx.lineTo(q[0], q[1]); ctx.stroke(); }
    for (const [p, q, w0] of [[sh, el, 128], [el, wr, 104]]) { ctx.strokeStyle = lgr(ctx, p[0] - 60 * s, 0, p[0] + 60 * s, 0, [[0, csMix(tc, thi, 0.5)], [1, td]]); ctx.lineWidth = w0 * s; ctx.beginPath(); ctx.moveTo(p[0], p[1]); ctx.lineTo(q[0], q[1]); ctx.stroke(); }
    ctx.restore();
    adHandOpen(ctx, wr[0] + Math.cos(a2) * 40 * s, wr[1] + Math.sin(a2) * 40 * s, s * 1.25, lerp(0.6, -1.62, k3) + Math.PI / 2 + wv3, { skin: K.skin, spread: 0.5 + 0.3 * k3, curl: [0.1, 0.05, 0.1, 0.2], thumb: 0.8, flip: true, lx: -0.6 });
}
// one back-view kid's pose at time t: everyone breathes at their own rate and shifts their weight; each has one small thing of their own.
// Bodies lead, heads follow (offset keys), so nothing turns as a single joint.
function clKidPose(id, t, ph) {
    const o = { ph, rate: 1.35 + 0.5 * hash(ph * 7.1), tilt: 0.022 * fbm(t * 0.55 + ph * 3.1, 2) + 0.012 * Math.sin(t * 0.9 + ph), hdx: 5 * fbm(t * 0.4 + ph * 5.3, 4), hdy: 2.5 * fbm(t * 0.5 + ph, 6), lean: 0.012 * fbm(t * 0.33 + ph * 2.3, 8), shrug: 0, shL: 0, shR: 0 }; let raise = 0, raise2 = 0, raise3 = 0;
    if (id === 0) { const up = smooth(span(t, 24.12, 24.3)) * (1 - smooth(span(t, 24.52, 24.68))), wr = 1 - up;   // Maya writes (the writing shoulder works), looks up at the board, goes back to it
        o.shR += 5 * Math.sin(t * 15) * wr + 2.5 * Math.sin(t * 6.3) * wr; o.hdy += 12 * wr - 5 * up; o.tilt += 0.07 * wr - 0.02 * up; o.hdx += 8 * wr; o.lean += 0.02 * wr - 0.012 * smooth(span(t, 24.06, 24.24)); }
    if (id === 1) { const kb = smooth(span(t, 23.76, 24.02)), k1 = backOut(span(t, 23.84, 24.24), 1.2), sg = smooth(span(t, 23.9, 24.4));   // Leo: a sigh goes out of him, then the head sinks sideways (chip, 23.823)
        o.tilt += 0.3 * k1; o.hdy += 26 * k1; o.hdx += 10 * k1; o.lean += 0.05 * kb; o.shrug += 5 * Math.sin(span(t, 23.7, 23.9) * Math.PI) - 8 * sg; o.shL += -6 * k1; }
    if (id === 4) { const ant = Math.sin(span(t, 23.24, 23.36) * Math.PI);   // Sofia: hand up on the bell cascade (23.382): a dip, the shoulder, then elbow, then the hand
        raise = backOut(span(t, 23.36, 23.62), 1.6) - 0.06 * ant; raise2 = backOut(span(t, 23.41, 23.7), 1.9) - 0.1 * ant; raise3 = backOut(span(t, 23.46, 23.78), 2.2);
        const str = smooth(span(t, 24.0, 24.3)); o.lean += -0.03 * clamp(raise) - 0.015 * str + 0.01 * ant; o.hdy += -8 * clamp(raise) + 5 * ant - 4 * str; o.shR += 14 * clamp(raise) + 5 * str; o.tilt += -0.04 * clamp(raise2); raise += 0.03 * str; raise2 += 0.05 * str; }
    if (id === 2) { const kb = smooth(span(t, 24.04, 24.34)), k1 = smooth(span(t, 24.12, 24.44)); o.lean += 0.06 * kb; o.tilt += 0.2 * k1; o.hdx += 30 * k1; o.shR += 8 * kb; o.hdy += 2 * Math.sin(t * 17) * smooth(span(t, 24.4, 24.5)); }   // Amara leans over to whisper (run-up, 24.265)
    if (id === 6) { const k1 = smooth(span(t, 24.2, 24.46)), lf = smooth(span(t, 24.44, 24.54));   // Nora listens... and tries not to laugh: the shoulders give her away
        o.tilt += -0.14 * k1 + 0.05 * lf; o.hdx += -16 * k1; o.lean += -0.03 * smooth(span(t, 24.14, 24.4)); o.shrug += lf * (5 + 4 * Math.sin(t * 40)); o.hdy += 12 * lf + 2 * lf * Math.sin(t * 40 + 1); }
    if (id === 7) { const e = t - lastEvent(BM.kicks, t), nd = e < 0 ? 0 : Math.exp(-e / 0.12) * Math.sin(Math.min(1, e / 0.05) * Math.PI / 2); o.hdy += 7 * nd; o.shrug += -2.5 * (e < 0.04 ? 0 : Math.exp(-(e - 0.04) / 0.14)); o.tilt += 0.03 * Math.sin(t * TAU / CL.bt / 4); }   // Omar: the beat is in his neck, his shoulders answer a moment later
    if (id === 5) { const inh = smooth(span(t, 23.86, 24.2)), out = smooth(span(t, 24.4, 24.66)), k1 = inh * (1 - out);   // Ben: a yawn he cannot stop. Shoulders up, head back, then everything drops
        o.shrug += 16 * k1 - 5 * out; o.hdy += -16 * smooth(span(t, 23.94, 24.28)) * (1 - smooth(span(t, 24.46, 24.7))) + 6 * out; o.tilt += 0.07 * k1; o.lean += -0.025 * k1; o.shL += 5 * k1; }
    if (id === 8) { const k1 = smooth(span(t, 24.1, 24.26)) * (1 - smooth(span(t, 24.52, 24.66))), kb = smooth(span(t, 24.16, 24.36)) * (1 - smooth(span(t, 24.56, 24.7)));   // Ivy steals a look at the clock (head first, the shoulders barely follow)
        o.tilt += -0.08 - 0.03 * Math.sin(t * 1.3) + 0.2 * k1; o.hdx += 22 * k1; o.hdy += -9 * k1; o.lean += 0.02 * kb; }
    return { o, raise, raise2, raise3 };
}
function clRow(ctx, C, t, ri) {
    for (const [id, X, k, ph] of CL_ROWS[ri]) {
        if (C.D - k < 0.25) continue; const [x, y, sc] = clPt(C, X, 1800, k), s = 0.72 * sc; if (y - 260 * s > H + 40) continue;
        clSeat(ctx, x, y - 30 * s, s * 0.94, 'desk', ri * 10 + X, t);
        if (id === 'theo') {   // he sits up straight and leans in: trying
            const up = backOut(span(t, 24.02, 24.3), 1.5), nod = pulse([24.5], t, 0.12);
            dkBackTheo(ctx, x, y - 14 * s * up + 5 * s * nod, s * 0.86, t, { rot: -0.015 * up, rim: '#ffe8b0', rimK: 0.5 });
        } else { const K = CL_BACK[id], P = clKidPose(id, t, ph), Q = clKidPose(id, t - 0.1, ph), o = P.o;
            o.swing = (Q.o.hdx - o.hdx) * 1.1 + (Q.o.tilt - o.tilt) * 150 + (Q.o.lean - o.lean) * 300;   // hair and braids arrive late
            adShadow(ctx, x, y + 420 * s, 380 * s, 150 * s, 0.22);                                      // the kid's own shade on the chair back and desk
            clBackKid(ctx, x, y, s, K, t, o); if (P.raise) clRaisedArm(ctx, x, y, s, K, P.raise, t, P.raise2, P.raise3); }
        clSeat(ctx, x, y, s, 'chair');
    }
}
function clDust(ctx, t, a = 0.3) { csDust(ctx, t, { x: 0, y: 0, w: W, h: H, n: 46, seed: 31, a, size: 2.8, col: '#fff0c8' }); }
shot(CL.a, CL.t1, (ctx, u, t) => {
    const C = clCam(t);
    clRoomBack(ctx, C, t);
    if (t > CL.a + 1e-4) clTeacher(ctx, C, t);
    clRow(ctx, C, t, 0); clRow(ctx, C, t, 1);
    // warm afternoon light raking in from the windows on the left, over everyone
    const p = C.p;
    if (p > 0.3) { csSoft(ctx, 'clR3', 5, c => clRow(c, C, t, 2), 0.5);
        csShafts(ctx, t, [{ x0: -200, y0: 200, x1: 1300, y1: 1500, w0: 120, w1: 420, a: 0.2, col: '#ffe2a0' }, { x0: -200, y0: 700, x1: 1300, y1: 1900, w0: 100, w1: 380, a: 0.16, col: '#ffd890', ph: 2 }], smooth((p - 0.3) / 0.5));
        ctx.save(); ctx.globalCompositeOperation = 'multiply'; ctx.fillStyle = lgr(ctx, 0, 0, W, 0, [[0, 'rgba(255,255,255,1)'], [0.55, 'rgba(255,255,255,1)'], [1, `rgba(150,140,180,${1})`]]); ctx.globalAlpha = 0.35 * smooth((p - 0.3) / 0.5); ctx.fillRect(0, 0, W, H); ctx.restore();
        clDust(ctx, t, 0.3 * smooth((p - 0.4) / 0.4)); }
}, { post: { bloom: t => 0.05 + 0.06 * pulseAt([22.5, 22.941], t, 0.12), grade: 'rgba(255,214,150,0.07)', vig: t => 0.2 + 0.4 * span(t, 22.2, 24.2), grain: 0.045 } });

// ---------------------------------------------------------------- CL2: Theo from the front, the class behind him
let _clBackWall = null;
function clBackWall() {   // the back of the room (already out of focus): cubbies with backpacks, a pin board, the door, the window wall at screen right
    if (_clBackWall) return _clBackWall; const c = mkCanvas(1240, 1000), g0 = c.getContext('2d'), sharp = mkCanvas(1240, 1000), g = sharp.getContext('2d'), r = rngFrom(88); g.lineJoin = 'round';
    g.fillStyle = lgr(g, 0, 0, 0, 1000, [[0, '#f4e2c0'], [1, '#e2c49a']]); g.fillRect(0, 0, 1240, 1000);
    g.fillStyle = '#7fb3a6'; g.fillRect(0, 620, 1240, 380); g.fillStyle = '#f4ead6'; g.fillRect(0, 606, 1240, 22);
    // pin board with drawings
    g.fillStyle = '#b98a5a'; g.fillRect(250, 90, 560, 330); g.fillStyle = '#d8b07a'; g.fillRect(264, 104, 532, 302);
    for (let i = 0; i < 10; i++) { g.save(); g.translate(300 + (i % 5) * 102, 140 + Math.floor(i / 5) * 140); g.rotate((r() - 0.5) * 0.2); g.fillStyle = ['#fffaf0', '#ffe8a0', '#c8e8ff', '#ffd0d8', '#d8f0c8'][i % 5]; g.fillRect(0, 0, 84, 106); g.fillStyle = ['#e85a3a', '#5ab0e8', '#7ac87a', '#b08ae8', '#ffc44a'][Math.floor(r() * 5)]; ellipse(g, 42, 46, 22, 22); g.fill(); g.fillStyle = '#e85a3a'; ellipse(g, 42, 6, 5, 5); g.fill(); g.restore(); }
    // cubbies and backpacks
    g.fillStyle = '#a87850'; g.fillRect(180, 470, 700, 240); for (let i = 0; i < 6; i++) { g.fillStyle = '#6a4428'; g.fillRect(192 + i * 115, 482, 103, 216); g.fillStyle = ['#e85a3a', '#5ab0e8', '#ffc44a', '#7ac87a', '#b08ae8', '#f08aa8'][i]; g.beginPath(); g.roundRect(204 + i * 115, 540 + r() * 30, 80, 140, 24); g.fill(); g.fillStyle = 'rgba(255,255,255,0.3)'; g.fillRect(222 + i * 115, 590, 44, 40); }
    // door at the left with a wired-glass pane
    g.fillStyle = '#c89860'; g.fillRect(-20, 120, 190, 880); g.fillStyle = '#e8f4ff'; g.fillRect(40, 200, 90, 200); g.strokeStyle = '#8a6030'; g.lineWidth = 10; g.strokeRect(-20, 120, 190, 880);
    // the window wall, receding at screen right: bright daylight
    g.fillStyle = '#ecd6b0'; g.beginPath(); g.moveTo(930, 0); g.lineTo(1240, 0); g.lineTo(1240, 1000); g.lineTo(930, 1000); g.closePath(); g.fill();
    g.fillStyle = lgr(g, 0, 60, 0, 640, [[0, '#a8d8f8'], [0.7, '#e4f4ff'], [1, '#fff6d8']]); g.beginPath(); g.moveTo(980, 70); g.lineTo(1240, 20); g.lineTo(1240, 660); g.lineTo(980, 600); g.closePath(); g.fill();
    for (let i = 0; i < 9; i++) { g.fillStyle = `rgba(${90 + r() * 50},${150 + r() * 40},${70 + r() * 30},0.9)`; ellipse(g, 1010 + r() * 240, 120 + r() * 260, 50 + r() * 50, 40 + r() * 40); g.fill(); }
    g.strokeStyle = '#6a4a30'; g.lineWidth = 12; g.beginPath(); g.moveTo(1240, 400); g.quadraticCurveTo(1120, 380, 1030, 420); g.stroke();
    g.strokeStyle = '#fbf4e6'; g.lineWidth = 16; g.beginPath(); g.moveTo(980, 70); g.lineTo(1240, 20); g.lineTo(1240, 660); g.lineTo(980, 600); g.closePath(); g.moveTo(1100, 46); g.lineTo(1100, 630); g.moveTo(980, 330); g.lineTo(1240, 330); g.stroke();
    g0.filter = 'blur(7px)'; g0.drawImage(sharp, 0, 0); g0.filter = 'none'; g0.globalCompositeOperation = 'screen'; g0.fillStyle = rgr(g0, 1180, 300, 20, 620, [[0, 'rgba(255,246,210,0.75)'], [1, 'rgba(255,246,210,0)']]); g0.fillRect(0, 0, 1240, 1000);
    return (_clBackWall = c);
}
// a front-view classmate at a desk. o: { outfit, ex, arms, post(F) }
function clFrontKid(ctx, P, x, y, s, t, ex, o = {}) {
    const B = adBody(x, y, s, ex); ctx.save(); B.apply(ctx);
    const fig = { outfit: o.outfit, t, arms: o.arms };
    csFig(ctx, x, y, s, P, ex, CS_LT.sun, t, fig);
    if (o.over) o.over(ctx);
    ctx.restore();
}
function clDeskFront(ctx, x, y, s, seed = 1) {   // a desk top seen from the front (covers the kid below the chest)
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.lineJoin = 'round'; const r = rngFrom(seed * 7 + 3);
    ctx.fillStyle = 'rgba(40,30,40,0.3)'; ctx.fillRect(-440, -40, 880, 60);
    ctx.beginPath(); ctx.roundRect(-470, 0, 940, 70, 12); ctx.fillStyle = lgr(ctx, 0, 0, 0, 70, [[0, '#f2d6a6'], [0.3, '#dcb680'], [1, '#a87c4c']]); ctx.fill(); ctx.strokeStyle = CS_INK; ctx.lineWidth = 7; ctx.stroke();
    ctx.fillStyle = lgr(ctx, 0, 70, 0, 1500, [[0, '#8a6a4c'], [0.3, '#7a5c44'], [1, '#5a4438']]); ctx.fillRect(-452, 70, 904, 1500); ctx.strokeStyle = 'rgba(60,40,30,0.5)'; ctx.lineWidth = 5; ctx.strokeRect(-452, 70, 904, 1500);
    ctx.restore();
}
const CL2_KB = clEv(BM.t.keyboard, 25.5, 26.2);
const clTheo2 = csActor(clKeys([
    [24.6, { lean: 0.0, bodyDy: 0, yaw: 0.1, pitch: -0.07, lookX: 0.34, lookY: -0.2, browUp: 0.6, browIn: 0.2, sad: 0.15, wide: 0.4, smile: 0.12, jaw: 0.05 }],
    [24.92, { yaw: 0.11, pitch: -0.09, lookX: 0.36, lookY: -0.22, browUp: 0.66, browIn: 0.2, sad: 0.15, jaw: 0.1, wide: 0.45, smile: 0.12, bodyDy: -8 }, 'io'],
    [25.08, { yaw: 0.11, pitch: 0.03, lookX: 0.34, lookY: -0.24, browUp: 0.5, browIn: 0.2, sad: 0.1, jaw: 0.16, wide: 0.3, smile: 0.16, bodyDy: 2 }, 'io'],      // nod
    [25.24, { yaw: 0.1, pitch: -0.06, lookX: 0.34, lookY: -0.2, browUp: 0.6, browIn: 0.2, sad: 0.12, jaw: 0.05, wide: 0.4, smile: 0.14 }, 'io'],
    [25.36, { yaw: 0.05, pitch: 0.15, lookX: 0.08, lookY: 0.7, browUp: 0.15, browIn: 0.25, press: 0.4, lidL: 0.2, lidR: 0.2 }, 'io'],  // down to the page: writes
    [25.6, { yaw: 0.04, pitch: 0.16, lookX: 0.04, lookY: 0.74, browIn: 0.28, press: 0.45, lidL: 0.2, lidR: 0.2 }, 'l'],
    [25.68, { yaw: 0.0, pitch: 0.1, lookX: -0.62, lookY: 0.05, verge: 0.35, browUpL: 0.4, browUp: 0.2, wide: 0.3, press: 0.2 }, 's'],             // the typing behind him: eyes first
    [25.86, { yaw: -0.26, pitch: 0.02, lookX: -0.56, lookY: 0.05, verge: 0.35, browUpL: 0.4, browUp: 0.25, wide: 0.3, jaw: 0.08, roll: -0.04 }, 'io'],   // ...then the head
    [26.0, { yaw: -0.26, pitch: 0.03, lookX: -0.54, lookY: 0.05, verge: 0.35, browUpL: 0.35, browUp: 0.2, wide: 0.25, jaw: 0.08, roll: -0.04 }, 'l'],
    [26.1, { yaw: 0.0, pitch: 0.04, lookX: 0.3, lookY: -0.15, browIn: 0.5, browDown: 0.2, press: 0.6, squint: 0.25, roll: 0 }, 's'],  // no. Listen.
    [26.22, { yaw: 0.11, pitch: -0.05, lookX: 0.36, lookY: -0.2, browIn: 0.55, browDown: 0.12, browUp: 0.2, press: 0.65, wide: 0.2, lean: 0.03, bodyDy: -8 }, 'b'],
    [26.3, { yaw: 0.08, pitch: -0.08, lookX: -0.44, lookY: -0.62, verge: 0.2, browIn: 0.3, browUp: 0.4, press: 0.4, wide: 0.3, lean: 0.03 }, 's'],     // tick: up to the clock
    [26.5, { yaw: -0.06, pitch: -0.16, lookX: -0.42, lookY: -0.62, verge: 0.2, browUp: 0.55, press: 0.15, jaw: 0.08, wide: 0.3, lean: 0.02 }, 'io'],
]), { blinks: [[25.3, 0.15, 1], [26.04, 0.13, 1]], breath: { rate: 17, amp: 1 }, drift: 0.006, lag: 1, seed: 53 });
function clTheoLight(c, x, y, s) {   // light that falls only on him: window key from screen right, cool fill left
    c.save(); c.globalCompositeOperation = 'source-atop';
    c.fillStyle = lgr(c, x + 420 * s, 0, x - 60 * s, 0, [[0, 'rgba(255,196,120,0.16)'], [1, 'rgba(255,196,120,0)']]); c.fillRect(0, 0, W, H);
    c.fillStyle = lgr(c, x - 420 * s, 0, x - 80 * s, 0, [[0, 'rgba(120,70,60,0.2)'], [1, 'rgba(120,70,60,0)']]); c.fillRect(0, 0, W, H);
    c.fillStyle = lgr(c, 0, y + 300 * s, 0, y + 900 * s, [[0, 'rgba(40,40,80,0)'], [1, 'rgba(40,40,80,0.3)']]); c.fillRect(0, 0, W, H);
    c.restore();
}
const clBl = (t, list) => { let b = 0; for (const e of list) b = Math.max(b, clamp(1 - Math.abs(t - e - 0.055) / 0.055)); return b; };   // blinks at the given times (0.11 s each)
const clEnv = (t, a0, a1, b0, b1) => smooth(span(t, a0, a1)) * (1 - smooth(span(t, b0, b1)));
// The class behind Theo. Everybody is doing their own small thing on their own clock: bodies lead, heads follow, eyes go first on every look.
function clClassBehind(ctx, t, far) {
    const kb = pulseAt(CL2_KB, t, 0.05), kbi = CL2_KB.filter(e => e <= t).length, br = (r, ph) => 2.2 * Math.sin(t * r + ph);
    if (far) {   // the far row
        // Omar: a yawn he tries to hold in, shoulders up and head back; afterwards two wet blinks and a look at the clock
        { const yw = clEnv(t, 24.86, 25.08, 25.42, 25.64), sh = clEnv(t, 24.9, 25.2, 25.34, 25.62), dn = smooth(span(t, 25.5, 25.8)), ce = smooth(span(t, 25.94, 26.03)), chd = smooth(span(t, 26.0, 26.22));
            clFrontKid(ctx, CS_PERS.clOmar, 1050 + 10 * sh - 6 * dn, 520 - 16 * sh + 9 * dn, 0.4, t, { yaw: -0.1 + 0.1 * sh, pitch: -0.2 * yw + 0.08 * dn - 0.09 * chd, roll: 0.14 * sh - 0.05 * dn, headDy: -8 * yw, lookX: 0.3 * (1 - yw) - 0.2 * ce, lookY: -0.2 - 0.45 * ce + 0.2 * chd, oh: 0.75 * yw, jaw: 0.55 * yw, browUp: 0.5 * yw + 0.3 * ce, squint: 0.5 * yw,
                blink: Math.max(0.95 * clEnv(t, 24.98, 25.12, 25.5, 25.66), clBl(t, [25.74, 25.9])), shrugL: 0.5 * sh, shrugR: 0.62 * sh, bodyDy: br(1.5, 0.4) - 6 * sh + 4 * dn, lean: -0.02 * sh }, { outfit: 'clGrey' }); }
        // Nora: hand up and she means it. The arm stretches, the hand lags the arm; by the end the arm is getting heavy
        { const str = backOut(span(t, 24.78, 25.0), 1.8), tired = smooth(span(t, 25.9, 26.4)), w1 = Math.sin(t * 6.1), w2 = Math.sin(t * 6.1 - 0.9), w3 = Math.sin(t * 6.1 - 1.7), up = 14 * str - 22 * tired, bn = Math.abs(Math.sin(t * 6.1)) * (1 - 0.7 * tired);
            clFrontKid(ctx, CS_PERS.clNora, 880 + 5 * w2 * (1 - tired), 512 - 5 * str - 7 * bn + 7 * tired, 0.4, t, { yaw: 0.16, lookX: 0.42 + 0.06 * Math.sin(t * 0.8), lookY: -0.3, wide: 0.4 - 0.2 * tired, smile: 0.5 - 0.2 * tired, browUp: 0.6 + 0.12 * w2 - 0.3 * tired, jaw: 0.1, blink: clBl(t, [25.42, 26.2]), shrugR: 0.35 + 0.1 * str - 0.15 * tired, roll: -0.04 * str, lean: -0.02 * str },
                { outfit: 'clPink', arms: [{ sd: 1, hand: { x: 985 + 15 * w2 * (1 - 0.6 * tired) + 10 * tired, y: 300 - up - 10 * bn, s: 0.36, rot: 0.1 + 0.26 * w3 * (1 - 0.6 * tired) + 0.2 * tired, spread: 0.6 - 0.2 * tired, palm: true }, bend: 'out' }] }); }
        // Ben: asleep on his fist. The head sinks... and jerks back up
        { const droop = smooth(span(t, 24.8, 25.9)), jerk = backOut(span(t, 25.94, 26.06), 2.2), dz = droop * (1 - jerk), awake = clEnv(t, 25.96, 26.04, 26.2, 26.42);
            clFrontKid(ctx, CS_PERS.clBen, 705, 532, 0.41, t, { roll: 0.3 + 0.07 * dz, yaw: -0.1, pitch: 0.1 + 0.1 * dz, blink: 1 - 0.75 * awake, browUp: 0.6 * awake, headDx: 26 + 10 * dz, headDy: 26 + 30 * dz - 16 * awake, jaw: 0.12 + 0.05 * Math.sin(t * 1.6) + 0.06 * dz, lean: 0.06 + 0.06 * dz, bodyDy: br(1.2, 2) + 8 * dz - 8 * awake }, { outfit: 'clOrange', arms: [{ sd: 1, hand: { x: 790 + 2 * dz, y: 560 + 5 * dz, s: 0.36, rot: -0.5, grip: 0.5 }, bend: 'down' }] }); }
        // Leo: watching the window. When the bird lands (26.148) his eyebrows notice first
        { const bd = smooth(span(t, 26.0, 26.16));
            clFrontKid(ctx, CS_PERS.clLeo, 400 + 9 * Math.sin(t * 1.9 + 0.6) + 8 * bd, 516 + 4 * Math.sin(t * 3.8) - 12 * bd, 0.4, t, { yaw: 0.5 + 0.05 * bd, pitch: -0.12, lookX: 0.5 + 0.08 * Math.sin(t * 0.7), lookY: -0.4, smile: 0.25 + 0.25 * bd, browUp: 0.3 + 0.4 * bd, wide: 0.3 * bd, roll: 0.05, blink: clBl(t, [25.2, 25.92]), bodyDy: br(1.7, 3) }, { outfit: 'clYellow' }); }
        // Amara whispers something to Sofia (leans in: shoulder, then head), sits back pleased with herself and checks the teacher did not see
        const lnB = clEnv(t, 24.7, 24.94, 25.42, 25.66), lnH = clEnv(t, 24.78, 25.04, 25.5, 25.76), talk = clEnv(t, 24.86, 24.96, 25.38, 25.46), syl = Math.pow(Math.abs(Math.sin(t * 17 + 1.3 * Math.sin(t * 5.3))), 1.4);
        // Sofia listens with her eyes down, then the laugh gets out: squeezed eyes, shaking shoulders, a hand over her mouth
        { const lf = smooth(span(t, 25.38, 25.52)), lf2 = clamp(lf - 0.5 * smooth(span(t, 26.1, 26.4))), shk = Math.sin(t * 38), hu = backOut(span(t, 25.44, 25.62), 1.4);
            clFrontKid(ctx, CS_PERS.clSofia, 232 - 16 * lnB + 12 * lf2, 520 + 6 * lnB - 8 * lf2 + 5 * lf2 * shk, 0.4, t, { yaw: -0.3 * lnH - 0.12 * (1 - lnH) + 0.1 * lf, roll: -0.12 * lnH - 0.03, pitch: 0.16 * lf2, lookX: -0.45 * lnH + 0.2 * lf, lookY: 0.25 * lnH, smile: 0.3 + 0.3 * lnH + 0.3 * lf2, cheek: 0.4 + 0.3 * lf2, squint: 0.2 + 0.6 * lf2, jaw: 0.25 * lf2 * (0.5 + 0.5 * shk),
                blink: Math.max(clBl(t, [25.0]), 0.6 * lf2), headDx: -30 * lnH, headDy: 6 * lf2 * shk, lean: -0.1 * lnB + 0.06 * lf2, shrugL: 0.3 * lf2 * (1 + shk), shrugR: 0.3 * lf2 * (1 - 0.6 * shk), bodyDy: br(1.6, 1) + 2 * lf2 * shk },
                { outfit: 'clGreen', arms: hu > 0.02 ? [{ sd: -1, hand: { x: 220, y: lerp(690, 594, hu) + 2 * lf2 * shk, s: 0.33, rot: 0.5, grip: 0.6, tcurl: 0.8 }, bend: 'down' }] : undefined }); }
        { const sat = smooth(span(t, 25.5, 25.74)), ce = smooth(span(t, 25.7, 25.8)), chd = smooth(span(t, 25.78, 25.98));
            clFrontKid(ctx, CS_PERS.clAmara, 56 + 26 * lnB - 8 * sat, 524 + 6 * lnB - 6 * sat, 0.4, t, { yaw: 0.36 * lnH + 0.1 * (1 - lnH) - 0.12 * chd, roll: 0.14 * lnH, lookX: 0.6 * lnH - 0.25 * ce + 0.15 * chd, lookY: -0.2 * ce, jaw: 0.08 + 0.3 * talk * syl, smile: 0.3 + 0.35 * sat, press: 0.4 * sat, cheek: 0.3 * sat, headDx: 36 * lnH, lean: 0.13 * lnB - 0.04 * sat, browUp: 0.3 + 0.2 * talk * Math.sin(t * 5.3),
                blink: clBl(t, [25.54, 26.26]), shrugR: 0.3 * lnB, bodyDy: br(1.4, 5) }, { outfit: 'clPurple' }); }
        for (const [x, sd] of [[56, 1], [232, 2], [400, 3], [705, 4], [880, 5], [1050, 6]]) { adShadow(ctx, x, 520 + 330 * 0.4 + 4, 170, 22, 0.3); clDeskFront(ctx, x, 520 + 330 * 0.4, 0.4, sd); }
    } else {   // the row right behind him: Jun typing on his tablet (keyboard bursts), Maya chewing her pencil
        const jit = kb * (kbi % 2 ? 1 : -1), ge = clEnv(t, 24.98, 25.06, 25.3, 25.4), gh = clEnv(t, 25.04, 25.2, 25.34, 25.5), typ = smooth(span(t, 25.5, 25.6));   // a guilty look up at the teacher before he starts
        clFrontKid(ctx, CS_PERS.clJun, 170 + 7 * jit * typ, 612 - 16 * gh + 12 * typ + 5 * kb, 0.62, t, { yaw: 0.06 + 0.1 * gh + 0.05 * jit * typ, pitch: 0.2 - 0.2 * gh + 0.06 * typ, roll: 0.05 * jit * typ, lookX: 0.2 * ge, lookY: 0.8 - 0.95 * ge + 0.25 * gh, lidL: 0.3 * (1 - ge), lidR: 0.3 * (1 - ge), press: 0.3, browIn: 0.2 + 0.2 * typ, browUp: 0.3 * ge, shrugL: 0.55 * Math.max(0, jit) + 0.15 * typ, shrugR: 0.55 * Math.max(0, -jit) + 0.15 * typ,
            headDy: 7 * kb, smile: 0.15 + 0.15 * typ, blink: clBl(t, [25.42, 26.2]), bodyDy: br(1.5, 0.7), lean: 0.015 * typ }, { outfit: 'clNavy' });
        // Maya: chewing her pencil at the board... until the typing next to her gets on her nerves (eyes, then head)
        const ae = smooth(span(t, 25.74, 25.84)), ah = smooth(span(t, 25.82, 26.04)), chew = Math.pow(0.5 + 0.5 * Math.sin(t * TAU / CL.bt), 1.6) * (1 - 0.8 * ae), rock = Math.sin(t * TAU / (2 * CL.bt) + 0.8) * (1 - ah), mx = 12 * rock - 26 * ah, my = 4 * Math.abs(rock) - 8 * ah;
        clFrontKid(ctx, CS_PERS.clMaya, 905 + mx, 612 + my, 0.62, t, { yaw: 0.22 - 0.46 * ah + 0.04 * rock, lean: 0.03 * rock - 0.07 * ah, lookX: 0.5 - 0.95 * ae + 0.3 * ah, lookY: -0.2 + 0.35 * ae, roll: 0.06 + 0.05 * rock - 0.14 * ah, jaw: 0.12 + 0.12 * chew, browUp: 0.2 * (1 - ae), browIn: 0.45 * ae, browDown: 0.2 * ah, squint: 0.2 * ah, blink: clBl(t, [25.1, 25.7]), bodyDy: br(1.8, 4), verge: 0.3 },
            { outfit: 'clRed', arms: [{ sd: -1, hand: { x: 868 + mx - 14 * ah, y: 742 + my + 5 * chew + 40 * ah, s: 0.5, rot: 0.5 + 0.3 * ah, grip: 0.75, tcurl: 0.8 }, bend: 'down' }],
            over: c => clPencil(c, 888 + mx - 14 * ah, 706 + my + 5 * chew + 40 * ah, 150, 2.2 + 0.3 * ah, { w: 13, c: '#58c0e8' }) });
        adShadow(ctx, 170, 612 + 330 * 0.62 + 6, 270, 34, 0.32); adShadow(ctx, 905, 612 + 330 * 0.62 + 6, 270, 34, 0.32);
        clDeskFront(ctx, 170, 612 + 330 * 0.62, 0.62, 21); clDeskFront(ctx, 905, 612 + 330 * 0.62, 0.62, 22);
        // Jun's tablet, propped on the desk, lighting his face on every key
        ctx.save(); ctx.translate(170, 812); adShadow(ctx, 0, 8, 120, 16, 0.4); ctx.fillStyle = '#2a2e3a'; ctx.strokeStyle = CS_INK; ctx.lineWidth = 4; ctx.beginPath(); ctx.roundRect(-74, -92, 148, 96, 8); ctx.fill(); ctx.stroke(); ctx.fillStyle = '#3a4050'; ctx.fillRect(-84, 0, 168, 12);
        ctx.globalCompositeOperation = 'screen'; ctx.fillStyle = rgr(ctx, 0, -150, 10, 190, [[0, `rgba(150,200,255,${0.3 + 0.4 * kb})`], [1, 'rgba(150,200,255,0)']]); ctx.fillRect(-200, -340, 400, 340); ctx.restore();
    }
}
function clTheoDesk(ctx, t, wr) {   // his own desk across the bottom of the frame: the notebook, a pencil case
    ctx.save(); ctx.fillStyle = 'rgba(30,20,30,0.35)'; ctx.fillRect(0, 1660, W, 50);
    ctx.fillStyle = lgr(ctx, 0, 1690, 0, 1920, [[0, '#f4d8a8'], [0.5, '#dcb680'], [1, '#c09460']]); ctx.fillRect(-20, 1690, W + 40, 240); ctx.strokeStyle = CS_INK; ctx.lineWidth = 7; ctx.beginPath(); ctx.moveTo(-20, 1690); ctx.lineTo(W + 20, 1690); ctx.stroke();
    ctx.strokeStyle = 'rgba(120,80,40,0.25)'; ctx.lineWidth = 3; for (let i = 0; i < 5; i++) { ctx.beginPath(); ctx.moveTo(-20, 1730 + i * 44); ctx.bezierCurveTo(300, 1722 + i * 44, 700, 1744 + i * 44, 1100, 1730 + i * 44); ctx.stroke(); }
    adShadow(ctx, 440, 1856, 330, 60, 0.3); adShadow(ctx, 904, 1836, 150, 26, 0.42);
    ctx.save(); ctx.translate(430, 1842); ctx.transform(1, 0, -0.1, 0.42, 0, 0); adNotebook(ctx, 0, 0, 0.62, 0.04, {}); ctx.restore();
    ctx.save(); ctx.translate(900, 1800); ctx.fillStyle = '#e85a3a'; ctx.strokeStyle = CS_INK; ctx.lineWidth = 6; ctx.beginPath(); ctx.roundRect(-110, -36, 220, 72, 30); ctx.fill(); ctx.stroke(); ctx.strokeStyle = '#fffaf0'; ctx.lineWidth = 4; ctx.setLineDash([10, 8]); ctx.beginPath(); ctx.moveTo(-90, -8); ctx.lineTo(90, -8); ctx.stroke(); ctx.restore();
    ctx.restore();
}
shot(CL.t1, CL.t2, (ctx, u, t, d) => {
    // his attention, as the lens: the typing behind him pulls focus off him (25.6-26.1); at the end the clock's tick takes it away, up and left
    const pull = clEnv(t, 25.6, 25.8, 26.02, 26.14), out = easeIn(span(t, 26.3, CL.t2), 1.5), tick = pulseAt([24.927, 25.368, 25.809, 26.25], t, 0.06);
    const pz = (1 + 0.055 * easeOut(u / d, 1.6)) * (1 + 0.004 * tick + 0.02 * out), px = 540 + 5 * fbm(t * 0.6, 11) + 12 * pull + 12 * out, py = 800 + 4 * fbm(t * 0.5, 12) + 4 * pull + 24 * out, ox = 540, oy = 800;
    const nearB = 4 - 2.8 * pull + 4 * out, farB = 5.5 - 1.5 * pull + 4 * out, theoB = 1.5 * pull + 3.2 * out;
    ctx.save(); ctx.translate(px, py); ctx.scale(pz, pz); ctx.translate(-ox, -oy);
    // back wall (parallax: it moves less)
    ctx.save(); ctx.translate(540, 500); ctx.scale(1 - 0.03 * (pz - 1) * 10, 1 - 0.03 * (pz - 1) * 10); ctx.translate(-540, -500); ctx.drawImage(clBackWall(), -80, -60); ctx.restore();
    // the bird arrives on the branch outside (drips 26.148, 26.369): a small dark shape, out of focus
    { const k = easeOut(span(t, 25.95, 26.148), 2), hop = pulse([26.369], t, 0.08); if (k > 0) { ctx.save(); ctx.filter = 'blur(3px)'; ctx.translate(lerp(1160, 1020, k), lerp(240, 322, k) - 12 * hop); ctx.fillStyle = '#5a3a2a'; ellipse(ctx, 0, 0, 20, 15); ctx.fill(); ellipse(ctx, -14, -12, 10, 9); ctx.fill(); ctx.fillStyle = '#e8703a'; ellipse(ctx, -6, 4, 11, 9); ctx.fill(); ctx.restore(); } }
    csSoft(ctx, 'clFar', farB, c => { c.setTransform(c.getTransform().multiply(new DOMMatrix([pz, 0, 0, pz, px - ox * pz, py - oy * pz]))); clClassBehind(c, t, true); }, 0.5);
    csSoft(ctx, 'clNear', nearB, c => { c.setTransform(c.getTransform().multiply(new DOMMatrix([pz, 0, 0, pz, px - ox * pz, py - oy * pz]))); clClassBehind(c, t, false); }, 0.5);
    if (pull > 0.01) { ctx.fillStyle = `rgba(150,200,255,${0.05 * pull})`; ctx.fillRect(-100, 500, 500, 500); }
    // window light and a soft haze between the class and him
    ctx.fillStyle = lgr(ctx, 0, 300, 0, 1300, [[0, 'rgba(255,236,190,0.1)'], [1, 'rgba(255,236,190,0.22)']]); ctx.fillRect(-100, -100, 1300, 2200);
    // Theo
    const x = 540, y = 800, s = 1.25, ex = clTheo2(t), B = adBody(x, y, s, ex);
    const wk = span(t, 25.36, 25.62) * (1 - span(t, 25.62, 25.7)), wr = wk > 0 ? Math.sin((t - 25.36) * 30) * wk : 0, wr2 = wk > 0 ? Math.cos((t - 25.36) * 21) * wk : 0;
    const pang = Math.PI + 0.3 + wr * 0.03, phs = 0.66, hx = 470 + wr * 8 + 12 * wk, hy = 1832 + wr2 * 4, pw = tmPenWrist(hx, hy, phs, pang), HR = adOpenArmH(pw[0] - 20, pw[1] - 14, 1.0, pang - 0.72);
    csAlphaGroup(ctx, 'clT2', 1, c => {
        c.save(); B.apply(c);
        const fig = { outfit: 'hoodie', t, arms: [{ sd: -1, hand: HR, defer: true, noHand: true, bend: 'out' }] };
        csFig(c, x, y, s, CS_PERS.theo, ex, CS_LT.amber, t, fig);
        c.restore();
        clTheoLight(c, x, y, s);
        c.save(); c.globalCompositeOperation = 'destination-out'; c.fillRect(0, 1694, W, 400); c.restore();   // he is behind the desk
        window._clDef = fig.deferred;
    }, `blur(${theoB.toFixed(2)}px)`);
    clTheoDesk(ctx, t, wr);
    // forearms and hands rest on the desk (in front of it)
    csAlphaGroup(ctx, 'clT2h', 1, c => {
        for (const A of window._clDef || []) csArm(c, A);
        c.save(); c.globalCompositeOperation = 'source-atop'; c.fillStyle = 'rgba(40,40,80,0.2)'; c.fillRect(0, 0, W, H); c.restore();   // the sleeve sits in the same low light as his chest
        tmPenHand(c, hx, hy, phs, pang, { squeeze: 2 * wk, col: '#f2b632' });
        c.save(); c.globalCompositeOperation = 'source-atop'; c.fillStyle = lgr(c, 700, 0, 300, 0, [[0, 'rgba(255,196,120,0.14)'], [1, 'rgba(255,196,120,0)']]); c.fillRect(0, 0, W, H); c.restore();
    }, `blur(${theoB.toFixed(2)}px)`);
    ctx.restore();
    if (out > 0.01) { ctx.fillStyle = `rgba(40,26,40,${0.14 * out})`; ctx.fillRect(0, 0, W, H); }
    csShafts(ctx, t, [{ x0: 1300, y0: 100, x1: 100, y1: 1300, w0: 140, w1: 460, a: 0.16, col: '#ffe6a8' }], 1);
    clDust(ctx, t, 0.28);
}, { post: { bloom: 0.06, grade: 'rgba(255,214,150,0.07)', vig: 0.55, grain: 0.045 } });

// ---------------------------------------------------------------- CL3: the clock (macro, low angle). Second hand on BM.t.clock.
function clWhip(ctx, u, dir = 1, col = '255,244,220') {   // a short directional smear at the head of a shot (whip-pan arrival)
    const k = 1 - easeOut(span(u, 0, 0.12), 2); if (k <= 0.01) return; ctx.save(); ctx.globalCompositeOperation = 'screen';
    for (let i = 0; i < 14; i++) { const y = hash(i * 3.7) * H, h = 30 + hash(i * 9.1) * 160; ctx.fillStyle = lgr(ctx, dir > 0 ? 0 : W, 0, dir > 0 ? W : 0, 0, [[0, `rgba(${col},0)`], [0.5, `rgba(${col},${0.16 * k})`], [1, `rgba(${col},0)`]]); ctx.fillRect(0, y, W, h); }
    ctx.restore();
}
function clHairFg(c, x, y, s, t) {   // the top of his head from behind, as a soft foreground: a dome of overlapping tufts with light on the window side
    const base = '#553220', hi = '#8e5c38', dk = '#27140e';
    c.save(); c.translate(x, y + Math.sin(t * 1.9) * 3); c.scale(s, s); c.lineJoin = 'round';
    c.fillStyle = rgr(c, -90, -230, 30, 420, [[0, csMix(base, hi, 0.5)], [0.6, base], [1, dk]]); c.beginPath(); c.ellipse(0, 0, 330, 300, 0, 0, TAU); c.fill();
    const tuft = (a, r, L, w, bend, col, col2) => { c.save(); c.rotate(a); c.translate(0, -r); c.rotate(bend); c.beginPath(); c.moveTo(-w, 10); c.bezierCurveTo(-w * 1.25, -L * 0.45, -w * 0.5, -L * 0.85, w * 0.9, -L); c.bezierCurveTo(w * 0.5, -L * 0.7, w * 1.25, -L * 0.35, w, 10); c.closePath();
        c.fillStyle = lgr(c, -w, 0, w, 0, [[0, col], [1, col2]]); c.fill(); c.strokeStyle = csA('#1a0c08', 0.85); c.lineWidth = 6; c.stroke();
        c.lineWidth = 3.5; c.lineCap = 'round'; for (const k of [-0.45, 0.05, 0.5]) { c.strokeStyle = k > 0.3 ? csA('#1a0c08', 0.5) : csA('#c08a58', 0.45); c.beginPath(); c.moveTo(w * k, 0); c.quadraticCurveTo(w * (k - 0.25), -L * 0.45, w * (0.35 + k * 0.2), -L * 0.84); c.stroke(); } c.restore(); };
    for (let ring = 0; ring < 4; ring++) { const n = [13, 11, 8, 5][ring], r = [290, 215, 135, 50][ring];
        for (let i = 0; i < n; i++) { const h = hash(ring * 31 + i * 7.3), h2 = hash(ring * 17 + i * 3.1 + 5), a = lerp(-1.75, 1.75, (i + 0.5 * (ring % 2) + 0.7 * h) / n), lit = clamp(0.55 - a * 0.4 + 0.25 * h2 - ring * 0.02);
            tuft(a, r, [215, 180, 150, 130][ring] * (0.7 + 0.7 * h), 36 + 20 * h2, (h - 0.5) * 1.5 + 0.12 * Math.sin(t * 2 + i), csMix(dk, hi, lit * 0.55), csMix(dk, base, lit * 0.5)); } }
    c.restore();
    c.save(); c.globalCompositeOperation = 'source-atop'; c.fillStyle = rgr(c, x - 200, y - 380, 20, 520, [[0, 'rgba(255,214,150,0.26)'], [1, 'rgba(255,200,130,0)']]); c.fillRect(0, 1200, W, 800);
    c.fillStyle = lgr(c, 0, 1740, 0, 1920, [[0, 'rgba(40,20,30,0)'], [1, 'rgba(40,20,30,0.4)']]); c.fillRect(0, 1200, W, 800); c.restore();
}
shot(CL.t2, CL.t3, (ctx, u, t, d) => {
    const K = clClockState(t), tk = Math.exp(-Math.max(0, t - K.te) / 0.05) * (t >= 26.69 ? 1 : 0);
    const z = lerp(0.6, 1, backOut(span(u, 0, 0.2), 1.8)) * (1 + 0.1 * u / d) * (1 + 0.02 * tk), rot = -0.16 + 0.05 * u / d + 0.006 * adWobble(t, K.te, 14, 12);
    // focus snaps onto the clock as his eyes arrive; just before the cut the pen's click-to-come drags the lens off it, to the right
    const fin = 1 - smoother(span(u, 0.02, 0.17)), out = easeIn(span(t, 27.23, CL.t3), 1.6), cb = 7 * fin + 5 * out, dx = 6 * fbm(t * 0.7, 21) - 44 * out, dy = 5 * fbm(t * 0.6, 22) + 12 * out;
    ctx.fillStyle = '#ecd6ae'; ctx.fillRect(0, 0, W, H);
    ctx.save(); ctx.translate(560 + dx, 760 + dy); ctx.rotate(rot); ctx.scale(z * 1.22, z * 1.22 * 0.93);
    // the wall around it (soft), window light sliding over
    ctx.save(); ctx.scale(2.5, 2.5); ctx.translate(-2360, 470); ctx.filter = 'blur(1.2px)'; ctx.drawImage(clWall(), -500, -1200, 3600, 3900); ctx.filter = 'none'; clWallLight(ctx, t, 0.9); ctx.restore();
    // cast shadow (the window is to the left: shadow falls right and down), then the clock
    ctx.save(); ctx.filter = 'blur(18px)'; ctx.fillStyle = 'rgba(70,40,30,0.4)'; ellipse(ctx, 60, 70, 432, 432); ctx.fill(); ctx.restore();
    if (cb > 0.15) csAlphaGroup(ctx, 'clClk', 1, c => clClock(c, 0, 0, 425, 2, 47, K.sec, K.w, { shadow: 0 }), `blur(${cb.toFixed(2)}px)`); else clClock(ctx, 0, 0, 425, 2, 47, K.sec, K.w, { shadow: 0 });
    // the tick: two small arcs thrown off the second hand's tip
    if (tk > 0.02) { const a = K.sec / 60 * TAU, tx = Math.sin(a) * 330, ty = -Math.cos(a) * 330; ctx.strokeStyle = `rgba(232,64,44,${0.8 * tk})`; ctx.lineWidth = 7; ctx.lineCap = 'round'; for (const k of [1, 2]) { ctx.beginPath(); ctx.arc(tx, ty, 26 + k * 30 * (1.4 - tk), a - Math.PI / 2 - 0.7, a - Math.PI / 2 + 0.7); ctx.stroke(); } }
    ctx.restore();
    // his own hair at the bottom of the frame, out of focus: this is where he is looking
    csSoft(ctx, 'clHairFg', 11, c => clHairFg(c, 380 + 26 * u / d, 1930 - 18 * u / d, 1, t), 0.5);
    csShafts(ctx, t, [{ x0: -200, y0: 100, x1: 1200, y1: 1100, w0: 120, w1: 400, a: 0.16, col: '#ffe6a8' }], 1);
    if (out > 0.01) { ctx.fillStyle = `rgba(40,26,40,${0.12 * out})`; ctx.fillRect(0, 0, W, H); }
    clDust(ctx, t, 0.3); clWhip(ctx, u, 1);
}, { post: { bloom: t => 0.06 + 0.08 * pulseAt([26.691, 27.132], t, 0.08), grade: 'rgba(255,214,150,0.08)', vig: 0.75, grain: 0.045 } });

// ---------------------------------------------------------------- CL4: the pen (macro). Thumb clicks on BM.t.pen, a phone lights up on BM.t.phone.
const CL_PEN = [27.472, 27.913];
function clPress(t) {   // thumb press 0..1 (a small lift before each click, the slam on the event, a springy release)
    let c = 0; for (const e of CL_PEN) { const v = t - e; if (v < -0.1 || v > 0.3) continue;
        c += v < -0.035 ? -0.3 * Math.sin(span(v, -0.1, -0.035) * Math.PI / 2) : v < 0 ? lerp(-0.3, 1, easeIn(span(v, -0.035, 0), 1.6)) : v < 0.06 ? 1 : 1 - backOut(span(v, 0.06, 0.2), 2.2); }
    return c;
}
// a hand wrapped round a click pen held upright, seen from the back of the hand; the forearm leaves to +x. Local units ~ px at s = 1.
// Fingers of different lengths fold away round the barrel; the thumb arches over the top and presses the clicker (c = press).
function clPenFist(ctx, x, y, s, S, c, tipOut, o = {}) {
    const cp = clamp(c), ink = CS_INK, lw = 5.5, O = CS_OUTFIT[o.outfit || 'clRed']; ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.rotate(-0.05 + 0.012 * cp); ctx.lineJoin = 'round'; ctx.lineCap = 'round';
    const sk = (x0, y0, x1, y1) => lgr(ctx, x0, y0, x1, y1, [[0, S.light], [0.5, S.base], [1, csMix(S.base, S.dark, 0.4)]]);
    const blob = (f, fill) => { ctx.beginPath(); f(); ctx.closePath(); ctx.strokeStyle = ink; ctx.lineWidth = lw; ctx.stroke(); ctx.fillStyle = fill; ctx.fill(); };
    const metal = () => lgr(ctx, -12, 0, 12, 0, [[0, '#f4f6fa'], [0.5, '#c0c8d4'], [1, '#7a8494']]);
    // --- the pen (behind everything): barrel, clip, the clicker under the thumb, the nib below the little finger
    const px = -34, top = -92, cy = -138 + 15 * cp;
    ctx.save(); ctx.translate(px, 0);
    blob(() => { ctx.roundRect(-6.5, cy, 13, 40, 4); }, metal());
    blob(() => { ctx.roundRect(-12, top - 22, 24, 250, 6); }, lgr(ctx, -12, 0, 12, 0, [[0, '#6ab0ff'], [0.35, '#2a74e0'], [1, '#143a8a']]));
    ctx.fillStyle = 'rgba(255,255,255,0.5)'; ctx.fillRect(-7, top - 16, 4, 236);
    blob(() => { ctx.roundRect(-12, top - 22, 24, 16, 3); }, metal());
    blob(() => { ctx.roundRect(10, top - 18, 9, 78, 3); }, '#c0c8d4');                                                       // clip
    blob(() => { ctx.moveTo(-12, 128); ctx.lineTo(12, 128); ctx.lineTo(5, 168); ctx.lineTo(-5, 168); }, metal());
    if (tipOut > 0.02) { ctx.strokeStyle = ink; ctx.lineWidth = 7; ctx.beginPath(); ctx.moveTo(0, 166); ctx.lineTo(0, 166 + 16 * tipOut); ctx.stroke(); ctx.strokeStyle = '#d8dce4'; ctx.lineWidth = 3.4; ctx.stroke(); ctx.fillStyle = '#1a2a6a'; ellipse(ctx, 0, 168 + 16 * tipOut, 2.4, 2.4); ctx.fill(); }
    ctx.restore();
    // --- four fingers (little finger first, the index on top): each leaves its knuckle, runs over the barrel and turns under it
    const q = 3 * cp;   // the grip tightens a touch on the press
    const F = [[20, 57, -46, 35, 31, 0.05], [6, 22, -72, 42, 37, 0.02], [-2, -20, -84, 45, 39, -0.02], [4, -62, -76, 43, 38, -0.06]];   // knuckle x, y, tip x, w0, w1, fan
    for (const [kx, ky, tx, w0, w1, fan] of F) { const L = kx - tx + q, ty = ky + Math.sin(fan) * L;
        tmFinger(ctx, [kx + 22, ky], [kx - L * 0.5, ky + (ty - ky) * 0.3 - 5], [tx - q, ty + 5], w0, w1, { S, flip: 1, lw });
        ctx.fillStyle = rgr(ctx, tx - q - 6, ty + 8, 1, w1 * 0.62, [[0, csA(S.dark, 0.34)], [1, csA(S.dark, 0)]]); ellipse(ctx, tx - q + 2, ty + 5, w1 * 0.42, w1 * 0.46); ctx.fill();    // the turn under the barrel
        ctx.fillStyle = csA('#fff6ea', 0.38); ellipse(ctx, kx - L * 0.5, ky + (ty - ky) * 0.4 - w0 * 0.24, L * 0.26, 4.5, fan); ctx.fill(); }
    // --- thumb, in two phalanges: it leaves the hand at the web above the index knuckle, rises to the IP joint and folds down so the pad sits on the clicker.
    // We see it from its back/side, so the nail is a plate lying along the top of the last phalanx, not a disc on the tip.
    { const mcp = [70, -106], ip = [18 - 3 * cp, -165 + 8 * cp], tip = [-40, -151 + 15 * cp];   // proximal ~75, distal ~58: shorter than the index, thicker
        const seg = (P, Q, w0, w1, cap) => { const a = Math.atan2(Q[1] - P[1], Q[0] - P[0]), L = Math.hypot(Q[0] - P[0], Q[1] - P[1]); ctx.save(); ctx.translate(P[0], P[1]); ctx.rotate(a);
            ctx.beginPath(); ctx.moveTo(0, -w0 / 2); ctx.bezierCurveTo(L * 0.35, -w0 * 0.53, L * 0.7, -w1 * 0.54, L - cap * w1 * 0.3, -w1 / 2);
            ctx.bezierCurveTo(L + cap * w1 * 0.42, -w1 * 0.46, L + cap * w1 * 0.42, w1 * 0.46, L - cap * w1 * 0.3, w1 / 2); ctx.bezierCurveTo(L * 0.7, w1 * 0.56, L * 0.35, w0 * 0.55, 0, w0 / 2); ctx.arc(0, 0, w0 / 2, Math.PI / 2, -Math.PI / 2); ctx.closePath(); return [a, L]; };
        const fillSeg = (P, Q, w0, w1) => { ctx.fillStyle = lgr(ctx, 0, -w0 / 2, 0, w0 / 2, [[0, S.light], [0.45, S.base], [1, csMix(S.base, S.dark, 0.42)]]); ctx.fill(); };
        // the thenar mass (thumb metacarpal) that the hand's back will overlap
        blob(() => { ctx.ellipse(112, -70, 50, 28, -0.36, 0, TAU); }, sk(60, -110, 160, -30));
        // outlines first, then fills: the two phalanges read as one finger with a real knuckle
        for (const pass of [0, 1]) { for (const [P, Q, w0, w1, cap] of [[mcp, ip, 54, 45, 0], [ip, tip, 45, 36, 1]]) { seg(P, Q, w0, w1, cap); if (!pass) { ctx.strokeStyle = ink; ctx.lineWidth = lw * 2; ctx.stroke(); } else fillSeg(P, Q, w0, w1); ctx.restore(); }
            ctx.beginPath(); ctx.arc(ip[0] + 1, ip[1] + 2, 22.5, 0, TAU); if (!pass) { ctx.strokeStyle = ink; ctx.lineWidth = lw * 2; ctx.stroke(); } else { ctx.fillStyle = rgr(ctx, ip[0] - 4, ip[1] - 10, 2, 36, [[0, S.light], [0.6, S.base], [1, csMix(S.base, S.dark, 0.3)]]); ctx.fill(); } }
        // IP knuckle: a soft bump of light on top, creases over the joint, the fold of skin inside the bend
        ctx.fillStyle = rgr(ctx, ip[0] + 4, ip[1] - 8, 1, 22, [[0, csA('#fff2e2', 0.55)], [1, csA('#fff2e2', 0)]]); ctx.fillRect(ip[0] - 22, ip[1] - 30, 48, 48);
        ctx.strokeStyle = csA(S.dark, 0.32); ctx.lineWidth = 1.8; for (const k of [-5, 1, 7]) { ctx.beginPath(); ctx.moveTo(ip[0] + k - 5, ip[1] - 15 + Math.abs(k) * 0.4); ctx.quadraticCurveTo(ip[0] + k + 3, ip[1] - 6, ip[0] + k + 1, ip[1] + 5); ctx.stroke(); }
        ctx.strokeStyle = csA(S.dark, 0.5); ctx.lineWidth = 2.4; ctx.beginPath(); ctx.moveTo(ip[0] + 2, ip[1] + 23); ctx.quadraticCurveTo(ip[0] + 12 + 3 * cp, ip[1] + 16, ip[0] + 16, ip[1] + 24 + 3 * cp); ctx.stroke();
        // the last phalanx in its own frame: +x to the tip, +y is the top (nail) side
        const [a, L] = seg(ip, tip, 45, 36, 1); ctx.clip();
        ctx.fillStyle = csA(S.blush, 0.2 + 0.3 * cp); ellipse(ctx, L * 0.86, -9, 20, 9); ctx.fill();                                            // the pad, flushed where it presses
        const nail = () => { ctx.beginPath(); ctx.moveTo(L * 0.5, 19); ctx.bezierCurveTo(L * 0.44, 14, L * 0.44, 5, L * 0.52, 1); ctx.bezierCurveTo(L * 0.72, -2.5, L * 0.94, -2, L * 1.06, 3); ctx.bezierCurveTo(L * 1.13, 9, L * 1.1, 16, L * 1.0, 19.5); ctx.bezierCurveTo(L * 0.85, 22, L * 0.66, 22, L * 0.5, 19); ctx.closePath(); };
        nail(); ctx.fillStyle = lgr(ctx, 0, 22, 0, -2, [[0, csMix('#fbe6dc', S.light, 0.25)], [0.6, csMix('#f2c8ba', S.base, 0.3)], [1, csMix('#e0a898', S.base, 0.4)]]); ctx.fill(); ctx.strokeStyle = csA(S.dark, 0.6); ctx.lineWidth = 2; ctx.stroke();
        ctx.save(); nail(); ctx.clip(); ctx.fillStyle = csA('#fff8f2', 0.75); ctx.beginPath(); ctx.ellipse(L * 0.47, 10, 8, 11, 0, 0, TAU); ctx.fill();                   // lunula
        ctx.fillStyle = csA('#fffaf4', 0.8); ctx.beginPath(); ctx.moveTo(L * 0.99, -4); ctx.quadraticCurveTo(L * 1.03, 9, L * 0.97, 24); ctx.lineTo(L * 1.2, 24); ctx.lineTo(L * 1.2, -4); ctx.closePath(); ctx.fill();   // free edge
        ctx.strokeStyle = csA('#ffffff', 0.6); ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(L * 0.58, 15); ctx.quadraticCurveTo(L * 0.76, 17.5, L * 0.93, 15); ctx.stroke(); ctx.restore();
        ctx.strokeStyle = csA(S.dark, 0.3); ctx.lineWidth = 1.6; ctx.beginPath(); ctx.moveTo(L * 0.42, 20); ctx.quadraticCurveTo(L * 0.39, 10, L * 0.45, 0); ctx.stroke();    // the nail fold
        ctx.restore(); }
    // --- back of the hand: the knuckle ridge (index highest and proudest), narrowing to the wrist
    const dors = () => { ctx.moveTo(196, -48); ctx.bezierCurveTo(168, -60, 150, -70, 120, -76); ctx.bezierCurveTo(90, -84, 56, -90, 30, -92);
        ctx.bezierCurveTo(8, -94, -4, -82, 4, -62); ctx.quadraticCurveTo(6, -44, 0, -38); ctx.bezierCurveTo(-10, -30, -10, -12, 0, -4); ctx.quadraticCurveTo(8, 0, 6, 6);
        ctx.bezierCurveTo(-2, 14, -2, 30, 8, 36); ctx.quadraticCurveTo(16, 40, 18, 44); ctx.bezierCurveTo(12, 54, 16, 70, 32, 76); ctx.bezierCurveTo(70, 84, 130, 70, 196, 60); };
    blob(dors, sk(20, -100, 110, 90));
    ctx.save(); ctx.beginPath(); dors(); ctx.closePath(); ctx.clip();
    ctx.fillStyle = lgr(ctx, 0, 20, 0, 90, [[0, csA(S.dark, 0)], [1, csA(S.dark, 0.34)]]); ctx.fillRect(-20, 10, 240, 90);                 // underside
    for (const [kx, ky, r] of [[20, -64, 24], [10, -20, 25], [18, 22, 22], [32, 58, 18]]) { ctx.fillStyle = rgr(ctx, kx, ky - 3, 1, r, [[0, csA('#fff2e2', 0.6)], [1, csA('#fff2e2', 0)]]); ctx.fillRect(kx - r, ky - r, 2 * r, 2 * r); ctx.fillStyle = csA(S.blush, 0.2 + 0.14 * cp); ellipse(ctx, kx + 5, ky + 4, r * 0.55, r * 0.42); ctx.fill();
        ctx.strokeStyle = csA(S.dark, 0.13); ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(kx + 20, ky + 1); ctx.quadraticCurveTo(110, ky * 0.55, 190, ky * 0.25 + 4); ctx.stroke(); }   // tendons fanning to the wrist
    ctx.fillStyle = rgr(ctx, 168, -50, 1, 26, [[0, csA('#fff2e2', 0.5)], [1, csA('#fff2e2', 0)]]); ctx.fillRect(140, -78, 56, 56);        // the wrist bone
    ctx.strokeStyle = csA(S.dark, 0.25); ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(150, -62); ctx.quadraticCurveTo(142, 0, 152, 62); ctx.stroke();   // the wrist crease (the hand is cocked up a little)
    ctx.restore();
    // --- the sleeve: her knit, a ribbed cuff, the forearm dropping away to the desk edge
    ctx.save(); ctx.translate(184, 4); ctx.rotate(0.13);
    blob(() => { ctx.moveTo(18, -76); ctx.bezierCurveTo(120, -96, 220, -108, 380, -104); ctx.lineTo(380, 128); ctx.bezierCurveTo(220, 116, 120, 100, 18, 82); }, lgr(ctx, 0, -100, 0, 120, [[0, O.hi], [0.4, O.c], [1, O.d]]));
    ctx.strokeStyle = csA(O.d, 0.45); ctx.lineWidth = 3; for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.moveTo(86 + i * 62, -88 - i * 3); ctx.quadraticCurveTo(100 + i * 62, 0, 80 + i * 62, 96 + i * 4); ctx.stroke(); }
    blob(() => { ctx.moveTo(4, -58); ctx.bezierCurveTo(16, -72, 40, -74, 46, -62); ctx.bezierCurveTo(54, -20, 54, 30, 46, 72); ctx.bezierCurveTo(40, 82, 14, 80, 4, 66); ctx.bezierCurveTo(-4, 30, -4, -20, 4, -58); }, lgr(ctx, 0, -70, 0, 80, [[0, csMix(O.hi, '#ffffff', 0.25)], [0.45, O.c], [1, O.d]]));
    ctx.strokeStyle = csA(O.d, 0.55); ctx.lineWidth = 2; for (let i = 0; i < 8; i++) { const yy = -50 + i * 16; ctx.beginPath(); ctx.moveTo(6, yy); ctx.quadraticCurveTo(26, yy + 3, 46, yy); ctx.stroke(); }
    ctx.restore();
    ctx.restore();
}
shot(CL.t3, CL.t4, (ctx, u, t, d) => {
    const c = clPress(t), cp = clamp(c), hit = pulseAt(CL_PEN, t, 0.07), ding = pulseAt([27.794], t, 0.5) * (t >= 27.794 ? 1 : 0), S = CL_SK.brown;
    const z = (1 + 0.06 * u / d) * (1 + 0.018 * hit), cx = 470 + 5 * fbm(t * 0.8, 31), cy = 930 + 4 * fbm(t * 0.7, 32), flick = clEnv(t, 27.794, 27.825, 27.84, 27.9), sl = lerp(260, 0, easeOut(span(u, 0, 0.16), 3));
    // the room behind, far out of focus; a phone lights up under a desk on the ding
    ctx.save(); ctx.translate(540 - sl * 0.3, 960); ctx.scale(2.1, 2.1); ctx.translate(-540, -520); ctx.filter = `blur(${(7 - 3.5 * flick).toFixed(2)}px) brightness(0.78) saturate(0.6)`; ctx.drawImage(clBackWall(), -160, -40); ctx.restore();
    csBokeh(ctx, t, { x: 0, y: 100, w: W, h: 1100, n: 12, r: 70, a: 0.16, seed: 4, cols: ['#ffe6a8', '#a8d8f8', '#ffc88a'] });
    if (ding > 0.01) { ctx.save(); ctx.globalCompositeOperation = 'screen'; ctx.fillStyle = rgr(ctx, 170, 1210, 10, 330, [[0, `rgba(170,215,255,${0.85 * ding})`], [0.3, `rgba(120,180,255,${0.4 * ding})`], [1, 'rgba(120,180,255,0)']]); ctx.fillRect(0, 800, 600, 800);
        ctx.filter = 'blur(9px)'; ctx.fillStyle = `rgba(235,245,255,${0.9 * ding})`; ctx.translate(170, 1210); ctx.rotate(-0.2); ctx.beginPath(); ctx.roundRect(-46, -80, 92, 160, 14); ctx.fill(); ctx.restore(); }
    ctx.save(); ctx.translate(cx + sl, cy); ctx.rotate(-0.05 + 0.02 * u / d); ctx.scale(z, z); ctx.translate(-cx, -cy);
    // the desk he rests on, a worksheet, an eraser (soft)
    ctx.fillStyle = lgr(ctx, 0, 1380, 0, 1920, [[0, '#e8c890'], [1, '#c09460']]); ctx.fillRect(-300, 1380, 1700, 700); ctx.fillStyle = 'rgba(60,40,30,0.35)'; ctx.fillRect(-300, 1372, 1700, 12);
    ctx.save(); ctx.filter = 'blur(2.5px)'; ctx.fillStyle = '#fffaf0'; ctx.transform(1, 0, -0.5, 0.5, 300, 1440); ctx.fillRect(-200, 0, 760, 700); ctx.strokeStyle = 'rgba(90,140,200,0.5)'; ctx.lineWidth = 4; for (let i = 1; i < 9; i++) { ctx.beginPath(); ctx.moveTo(-170, i * 74); ctx.lineTo(520, i * 74); ctx.stroke(); } ctx.restore();
    const g = 2.3, fx = 470, fy = 930 + 5 * cp;
    const tipOut = t < CL_PEN[0] ? 0 : t < CL_PEN[1] ? easeOut(span(t, CL_PEN[0], CL_PEN[0] + 0.05), 2) : 1 - easeOut(span(t, CL_PEN[1], CL_PEN[1] + 0.05), 2);
    adShadow(ctx, fx + 110, 1392, 330 * (1 + 0.04 * cp), 46, 0.4 + 0.06 * cp); adShadow(ctx, fx - 78, 1388, 60, 14, 0.3 + 0.2 * tipOut); adShadow(ctx, fx + 560, 1400, 330, 44, 0.3);   // the hand, the pen's tip, the forearm
    csAlphaGroup(ctx, 'clPenH', 1, c2 => { clPenFist(c2, fx, fy, g, S, c, tipOut);
        c2.save(); c2.globalCompositeOperation = 'source-atop'; c2.fillStyle = lgr(c2, 900, 0, 300, 0, [[0, 'rgba(255,214,140,0.22)'], [1, 'rgba(255,214,140,0)']]); c2.fillRect(0, 0, W, H); c2.fillStyle = lgr(c2, 0, 1000, 0, 1350, [[0, 'rgba(90,50,60,0)'], [1, 'rgba(90,50,60,0.28)']]); c2.fillRect(0, 0, W, H); c2.restore(); }, `blur(${(1.8 * flick).toFixed(2)}px)`);
    // click: three short lines thrown from the clicker
    if (hit > 0.03) { const kx = fx + (-34) * g, ky = fy + (-166) * g; ctx.strokeStyle = `rgba(255,255,255,${hit})`; ctx.lineWidth = 9; ctx.lineCap = 'round'; for (const a of [-2.5, -1.9, -1.2, -0.6]) { const r0 = 70 + 90 * (1 - hit), r1 = r0 + 50; ctx.beginPath(); ctx.moveTo(kx - 40 + Math.cos(a) * r0, ky + Math.sin(a) * r0); ctx.lineTo(kx - 40 + Math.cos(a) * r1, ky + Math.sin(a) * r1); ctx.stroke(); } }
    ctx.restore();
    csShafts(ctx, t, [{ x0: 1300, y0: 0, x1: 0, y1: 1200, w0: 140, w1: 420, a: 0.14, col: '#ffe6a8' }], 1);
    clDust(ctx, t, 0.25); clWhip(ctx, u, -1);
}, { post: { bloom: t => 0.07 + 0.1 * pulseAt(CL_PEN, t, 0.08) + 0.1 * pulseAt([27.794], t, 0.3), grade: 'rgba(255,214,150,0.08)', vig: 0.8, grain: 0.045 } });

// ---------------------------------------------------------------- CL5: Theo, close. Dragging his eyes back to the board; the tick takes them again.
const clTheo5 = csActor(clKeys([
    [28.2, { yaw: 0.27, pitch: 0.08, lookX: 0.52, lookY: 0.4, verge: 0.3, browUpL: 0.2, browIn: 0.1, jaw: 0.06 }],
    [28.28, { yaw: 0.27, pitch: 0.08, lookX: 0.52, lookY: 0.4, verge: 0.3, browIn: 0.2 }, 'l'],
    [28.34, { yaw: 0.16, pitch: 0.0, lookX: -0.2, lookY: -0.25, browIn: 0.6, browDown: 0.25, press: 0.6, squint: 0.2 }, 's'],     // back to the board. Focus.
    [28.44, { yaw: 0.04, pitch: -0.03, lookX: -0.24, lookY: -0.26, browIn: 0.7, browDown: 0.3, press: 0.75, squint: 0.25, tense: 0.4, lean: -0.01 }, 'io'],
    [28.5, { yaw: 0.0, pitch: -0.07, lookX: -0.46, lookY: -0.62, verge: 0.2, browIn: 0.4, browUp: 0.35, press: 0.5, wide: 0.3 }, 's'],        // tick (28.456): the clock again
    [28.58, { yaw: -0.02, pitch: -0.09, lookX: -0.46, lookY: -0.62, verge: 0.2, browIn: 0.4, browUp: 0.3, press: 0.5, wide: 0.25 }, 'l'],
    [28.65, { yaw: 0.0, pitch: -0.02, lookX: 0.22, lookY: 0.62, browIn: 0.7, browDown: 0.3, press: 0.7, squint: 0.2, tense: 0.4 }, 's'],        // and already something under the desks (the eyes drop first)
    [28.7, { yaw: 0.03, pitch: 0.08, lookX: 0.22, lookY: 0.66, browIn: 0.7, browDown: 0.3, press: 0.7, squint: 0.2, tense: 0.4 }, 'io'],
]), { breath: { rate: 20, amp: 1.2 }, drift: 0.005, lag: 1.2, seed: 54 });
shot(CL.t4, CL.t5, (ctx, u, t, d) => {
    const out = easeIn(span(t, 28.6, CL.t5), 1.5), tick = pulseAt([28.456], t, 0.07);
    const x = 540 + 6 * fbm(t * 1.1, 3), y = 790 + 5 * fbm(t * 1.0, 9) - 22 * out, s = (1.92 + 0.12 * u / d) * (1 + 0.012 * tick), ex = clTheo5(t), B = adBody(x, y, s, ex);
    ctx.save(); ctx.translate(540, 700); ctx.scale(2.3, 2.3); ctx.translate(-540 - 30 * u / d, -470); ctx.filter = 'blur(3px) brightness(0.92)'; ctx.drawImage(clBackWall(), -80, -60); ctx.restore();
    csSoft(ctx, 'clFar5', 14, c => { c.translate(540, 700); c.scale(2.3, 2.3); c.translate(-540 - 40 * u / d, -470); clClassBehind(c, t, false); }, 0.33);
    ctx.fillStyle = 'rgba(255,236,190,0.14)'; ctx.fillRect(0, 0, W, H);
    csAlphaGroup(ctx, 'clT5', 1, c => { c.save(); B.apply(c); csFig(c, x, y, s, CS_PERS.theo, ex, CS_LT.amber, t, { outfit: 'hoodie', t }); c.restore(); clTheoLight(c, x, y, s); }, `blur(${(2.6 * out).toFixed(2)}px)`);
    if (out > 0.01) { ctx.fillStyle = `rgba(40,26,40,${0.12 * out})`; ctx.fillRect(0, 0, W, H); }
    csShafts(ctx, t, [{ x0: 1300, y0: 100, x1: 100, y1: 1300, w0: 140, w1: 460, a: 0.16, col: '#ffe6a8' }], 1);
    clDust(ctx, t, 0.28); clWhip(ctx, u, 1);
}, { post: { bloom: 0.06, grade: 'rgba(255,214,150,0.07)', vig: 0.8, grain: 0.045 } });

// ---------------------------------------------------------------- CL6: the bouncing leg (low angle under the desks). The heel lands on kicks + bass.
const CL_LEG = Array.from(new Set(clEv(BM.t.bass, 28.55, 29.7).concat(clEv(BM.kicks, 28.55, 29.7)).map(e => Math.round(e * 1000) / 1000))).sort((a, b) => a - b).filter((e, i, A) => i === 0 || e - A[i - 1] > 0.07);
function clHeel(t) {   // heel height 0..1 between consecutive landings; returns [h, time since last landing]
    let i = -1; for (let k = 0; k < CL_LEG.length; k++) if (CL_LEG[k] <= t) i = k; if (i < 0 || i >= CL_LEG.length - 1) return [0, 9];
    const a = CL_LEG[i], b = CL_LEG[i + 1], gap = b - a, v = (t - a) / gap; return [Math.pow(Math.sin(v * Math.PI), 0.8) * clamp(gap / 0.2, 0.45, 1), t - a];
}
function clSneaker(ctx, th) {   // local: ball of the foot at (0,0), toe toward -x, heel toward +x; th = heel lift angle
    ctx.save(); ctx.rotate(-th); ctx.lineJoin = 'round'; ctx.lineCap = 'round';
    const sole = () => { ctx.beginPath(); ctx.moveTo(-96, -2); ctx.bezierCurveTo(-104, 22, -90, 30, -60, 30); ctx.lineTo(236, 30); ctx.bezierCurveTo(252, 30, 254, 6, 246, -6); ctx.lineTo(-90, -8); ctx.closePath(); };
    const upper = () => { ctx.beginPath(); ctx.moveTo(-92, -4); ctx.bezierCurveTo(-98, -52, -52, -72, -8, -80); ctx.bezierCurveTo(30, -90, 70, -150, 96, -196); ctx.lineTo(214, -196); ctx.bezierCurveTo(224, -130, 250, -60, 246, -4); ctx.closePath(); };
    upper(); ctx.strokeStyle = CS_INK; ctx.lineWidth = 8; ctx.stroke(); ctx.fillStyle = lgr(ctx, 0, -200, 0, 0, [[0, '#f06a54'], [0.6, '#d8443a'], [1, '#a02a2a']]); ctx.fill();
    ctx.save(); upper(); ctx.clip(); ctx.fillStyle = '#fffaf0'; ctx.beginPath(); ctx.moveTo(-100, 0); ctx.bezierCurveTo(-100, -60, -50, -70, -18, -72); ctx.bezierCurveTo(-8, -40, -10, -14, -14, 0); ctx.closePath(); ctx.fill(); ctx.strokeStyle = 'rgba(42,22,16,0.5)'; ctx.lineWidth = 3; ctx.stroke();
    ctx.fillStyle = '#fffaf0'; ellipse(ctx, 176, -150, 26, 26); ctx.fill(); ctx.strokeStyle = CS_INK; ctx.lineWidth = 4; ctx.stroke(); ctx.strokeStyle = '#3c5a94'; ctx.lineWidth = 7; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(164, -158); ctx.lineTo(188, -158); ctx.moveTo(164, -143); ctx.lineTo(188, -143); ctx.stroke();
    ctx.strokeStyle = 'rgba(255,255,255,0.28)'; ctx.lineWidth = 8; ctx.beginPath(); ctx.moveTo(110, -180); ctx.bezierCurveTo(90, -120, 40, -80, -10, -66); ctx.stroke();
    ctx.fillStyle = 'rgba(60,10,20,0.3)'; ctx.fillRect(-100, -30, 360, 30); ctx.restore();
    ctx.strokeStyle = '#fffaf0'; ctx.lineWidth = 8; for (let i = 0; i < 5; i++) { const u = i / 4, lx = lerp(4, 84, u), ly = lerp(-84, -178, u); ctx.strokeStyle = CS_INK; ctx.lineWidth = 12; ctx.beginPath(); ctx.moveTo(lx - 14, ly - 8); ctx.lineTo(lx + 22, ly + 12); ctx.stroke(); ctx.strokeStyle = '#fffaf0'; ctx.lineWidth = 7; ctx.stroke(); }
    sole(); ctx.strokeStyle = CS_INK; ctx.lineWidth = 8; ctx.stroke(); ctx.fillStyle = lgr(ctx, 0, -8, 0, 30, [[0, '#fffaf0'], [1, '#c8c0b0']]); ctx.fill(); ctx.strokeStyle = 'rgba(42,22,16,0.35)'; ctx.lineWidth = 3; for (let i = 0; i < 12; i++) { ctx.beginPath(); ctx.moveTo(-70 + i * 26, 12); ctx.lineTo(-70 + i * 26, 28); ctx.stroke(); }
    ctx.restore();
}
function clFloorUnder(ctx, t, px) {   // the floor and what stands on it, seen from down low
    ctx.fillStyle = lgr(ctx, 0, 0, 0, 1100, [[0, '#6a5a54'], [0.5, '#9a8068'], [1, '#c8a880']]); ctx.fillRect(-400, -300, 1900, 1500);
    ctx.fillStyle = lgr(ctx, 0, 1060, 0, 1920, [[0, '#b08a5e'], [0.2, '#d2ac7a'], [1, '#e8c898']]); ctx.fillRect(-400, 1060, 1900, 1200);
    ctx.strokeStyle = 'rgba(90,56,30,0.3)'; ctx.lineWidth = 4; for (let i = -8; i <= 16; i++) { ctx.beginPath(); ctx.moveTo(540 + (i * 130 - 540) * 0.35 + px * 0.2, 1060); ctx.lineTo(540 + (i * 130 - 540) * 2.6 + px, 2100); ctx.stroke(); }
    ctx.fillStyle = 'rgba(40,24,20,0.35)'; ctx.fillRect(-400, 1040, 1900, 26);
}
shot(CL.t5, CL.t6, (ctx, u, t, d) => {
    const [h, since] = clHeel(t), land = Math.exp(-since / 0.045), kick = pulseAt(clEv(BM.kicks, 28.6, 29.6), t, 0.07);
    const out = easeIn(span(t, 29.46, CL.t6), 1.6), ox = 5 * fbm(t * 0.8, 41) - 26 * out, oy = 4 * fbm(t * 0.7, 42) + 44 * out;   // handheld; at the end the window pulls the lens up and away
    const px = lerp(60, -60, u / d), z = (1.04 + 0.08 * u / d) * (1 + 0.012 * land + 0.006 * kick), rot = 0.11 - 0.03 * u / d + 0.004 * Math.sin(since * 60) * land;
    ctx.save(); ctx.translate(540 + ox, 1000 + 5 * land + oy); ctx.rotate(rot); ctx.scale(z, z); ctx.translate(-540, -1130);
    // far: the wall foot, other desks' legs, a backpack, two pairs of distant feet (all soft)
    csSoft(ctx, 'clLegBg', 11, c => { c.translate(540 + ox * 0.6, 1000 + 5 * land + oy * 0.6); c.rotate(rot); c.scale(z, z); c.translate(-540 + px * 0.25, -1130);
        clFloorUnder(c, t, px * 0.25);
        for (const xx of [-80, 200, 620, 900, 1180]) { c.fillStyle = '#7a7e88'; c.fillRect(xx, 300, 22, 790); c.fillStyle = '#c8a070'; c.fillRect(xx - 60, 260, 300, 46); }
        c.fillStyle = '#5ab0e8'; c.strokeStyle = CS_INK; c.lineWidth = 6; c.beginPath(); c.roundRect(700, 830, 220, 270, 60); c.fill(); c.stroke(); c.fillStyle = '#2a74b0'; c.beginPath(); c.roundRect(730, 950, 160, 110, 24); c.fill();
        for (const [fx, cc] of [[330, '#3a3a44'], [1010, '#f0a0b4']]) { c.fillStyle = '#3c5a94'; c.fillRect(fx, 760, 60, 300); c.fillRect(fx + 90, 760, 60, 300); c.fillStyle = cc; c.beginPath(); c.roundRect(fx - 40, 1040, 110, 44, 16); c.fill(); c.beginPath(); c.roundRect(fx + 50, 1040, 110, 44, 16); c.fill(); }
    }, 0.33);
    ctx.save(); ctx.globalCompositeOperation = 'saturation'; ctx.fillStyle = 'rgba(128,128,128,0.32)'; ctx.fillRect(-400, -400, 1900, 2800); ctx.restore();   // everything that is not the leg loses a little colour
    ctx.fillStyle = 'rgba(255,230,180,0.1)'; ctx.fillRect(-400, -400, 1900, 2800);
    ctx.translate(px, 0);
    // the near floor planks are sharp under the foot
    ctx.strokeStyle = 'rgba(90,56,30,0.25)'; ctx.lineWidth = 5; for (let i = -3; i <= 9; i++) { ctx.beginPath(); ctx.moveTo(i * 170 - 100, 1330); ctx.lineTo(i * 230 - 260, 2100); ctx.stroke(); }
    // the kid's own chair and desk: chair legs behind the leg, the desk's underside above
    const dj = 2.5 * land * Math.sin(since * 70);
    ctx.fillStyle = lgr(ctx, 0, 0, 40, 0, [[0, '#a8aeb8'], [0.5, '#7a808c'], [1, '#4a4e58']]); ctx.strokeStyle = CS_INK; ctx.lineWidth = 7;
    for (const [lx, ly, lh] of [[760, 700, 760], [1010, 660, 880]]) { ctx.save(); ctx.translate(lx, ly); ctx.beginPath(); ctx.roundRect(0, 0, 40, lh, 10); ctx.fill(); ctx.stroke(); ctx.fillStyle = '#2a2a30'; ctx.beginPath(); ctx.roundRect(-6, lh - 30, 52, 36, 10); ctx.fill(); ctx.stroke(); ctx.restore(); ctx.fillStyle = lgr(ctx, 0, 0, 40, 0, [[0, '#a8aeb8'], [0.5, '#7a808c'], [1, '#4a4e58']]); }
    ctx.fillStyle = '#3c7ea8'; ctx.beginPath(); ctx.roundRect(640, 610 + dj * 0.3, 620, 110, 30); ctx.fill(); ctx.stroke();   // seat
    const [bx, by] = [300, 1500], th = 0.62 * h, ax = bx + Math.cos(-th) * 168 - Math.sin(-th) * -150, ay = by + Math.sin(-th) * 168 + Math.cos(-th) * -150;   // ankle
    const kx = ax + 110 - 30 * h, ky = ay - 600, hipx = 1260, hipy = 640 + 6 * h;
    // contact shadow under the shoe (it thins when the heel is up)
    adShadow(ctx, bx - 10, by + 44, 170, 34, 0.85);                                                                                   // the ball of the foot never leaves the floor
    adShadow(ctx, bx + 150 + 18 * h, by + 46 + 8 * h, (180 + 80 * h) * (1 + 0.14 * land), 34 + 20 * h, 0.82 * (1 - 0.66 * h) + 0.16 * land);   // the heel's shadow: tight and dark on impact, wide and faint at the top
    adShadow(ctx, 82, 1576, 100, 22, 0.5); adShadow(ctx, 782, 1470, 90, 20, 0.5); adShadow(ctx, 1032, 1550, 90, 20, 0.5);
    // jeans: thigh (hip off frame right) then shin over it; a rolled cuff; a striped sock
    const limb = (x0, y0, x1, y1, w0, w1, c0, c1) => { const a = Math.atan2(y1 - y0, x1 - x0), L = Math.hypot(x1 - x0, y1 - y0); ctx.save(); ctx.translate(x0, y0); ctx.rotate(a); ctx.beginPath(); ctx.moveTo(0, -w0 / 2); ctx.bezierCurveTo(L * 0.3, -w0 * 0.56, L * 0.7, -w1 * 0.56, L, -w1 / 2); ctx.arc(L, 0, w1 / 2, -Math.PI / 2, Math.PI / 2); ctx.bezierCurveTo(L * 0.7, w1 * 0.56, L * 0.3, w0 * 0.56, 0, w0 / 2); ctx.arc(0, 0, w0 / 2, Math.PI / 2, -Math.PI / 2); ctx.closePath(); ctx.strokeStyle = CS_INK; ctx.lineWidth = 8; ctx.stroke(); ctx.fillStyle = lgr(ctx, 0, -w0 / 2, 0, w0 / 2, [[0, c0], [1, c1]]); ctx.fill(); ctx.restore(); };
    limb(hipx, hipy, kx, ky, 300, 250, '#6a92d0', '#2c4a86');
    ctx.save(); ctx.translate(ax, ay); ctx.strokeStyle = CS_INK; ctx.lineWidth = 8; ctx.fillStyle = '#fffaf0'; ctx.beginPath(); ctx.roundRect(-62, -150, 124, 150, 20); ctx.fill(); ctx.stroke(); ctx.fillStyle = '#e85a3a'; ctx.fillRect(-58, -120, 116, 16); ctx.fillStyle = '#3c5a94'; ctx.fillRect(-58, -92, 116, 16); ctx.restore();
    ctx.save(); ctx.translate(bx, by); clSneaker(ctx, th); ctx.restore();
    limb(kx, ky, ax + 4, ay - 150, 250, 170, '#7aa2e0', '#34549a');
    ctx.save(); ctx.translate(ax + 4, ay - 150); ctx.rotate(Math.atan2(ay - 150 - ky, ax + 4 - kx) - Math.PI / 2); ctx.beginPath(); ctx.roundRect(-96, -44, 192, 64, 16); ctx.strokeStyle = CS_INK; ctx.lineWidth = 8; ctx.stroke(); ctx.fillStyle = lgr(ctx, -96, 0, 96, 0, [[0, '#a8c4f0'], [1, '#5a7cc0']]); ctx.fill(); ctx.restore();
    // knee highlight + creases behind the knee that work as it pumps
    ctx.strokeStyle = 'rgba(255,255,255,0.3)'; ctx.lineWidth = 12; ctx.lineCap = 'round'; ctx.beginPath(); ctx.arc(kx + 8, ky + 6, 96, Math.PI * 0.95, Math.PI * 1.45); ctx.stroke();
    ctx.strokeStyle = 'rgba(20,34,80,0.45)'; ctx.lineWidth = 6; for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.moveTo(kx + 90 + i * 22, ky + 60 - i * 14 - 10 * h); ctx.quadraticCurveTo(kx + 40 + i * 14, ky + 110 - 10 * h, kx + 60 + i * 20, ky + 170 + i * 10); ctx.stroke(); }
    // the lace bow flops a beat behind the heel
    { const [h2] = clHeel(t - 0.05), lx = bx + Math.cos(-th) * 30 - Math.sin(-th) * -110, ly = by + Math.sin(-th) * 30 + Math.cos(-th) * -110; ctx.strokeStyle = CS_INK; ctx.lineWidth = 11; ctx.lineCap = 'round'; for (const sd of [-1, 1]) { ctx.beginPath(); ctx.moveTo(lx, ly); ctx.quadraticCurveTo(lx + sd * 50, ly - 50 + 60 * h2, lx + sd * 64 - 10, ly + 30 - 50 * (h - h2)); ctx.strokeStyle = CS_INK; ctx.lineWidth = 11; ctx.stroke(); ctx.strokeStyle = '#fffaf0'; ctx.lineWidth = 6; ctx.stroke(); } }
    // landing: a puff and two short impact lines at the heel
    if (land > 0.05 && since < 0.12) { const hx = bx + 236, hy = by + 26; ctx.strokeStyle = `rgba(255,250,235,${0.85 * land})`; ctx.lineWidth = 8; for (const a of [-0.25, -0.75, -1.2]) { const r0 = 26 + 60 * (1 - land), r1 = r0 + 36; ctx.beginPath(); ctx.moveTo(hx + Math.cos(a) * r0, hy + Math.sin(a) * r0); ctx.lineTo(hx + Math.cos(a) * r1, hy + Math.sin(a) * r1); ctx.stroke(); } }
    // the desk above shakes with it: its underside, a hanging backpack strap that swings
    ctx.fillStyle = lgr(ctx, 0, 380, 0, 470, [[0, '#8a6038'], [1, '#c89860']]); ctx.strokeStyle = CS_INK; ctx.lineWidth = 8; ctx.beginPath(); ctx.roundRect(-200, 372 + dj, 1100, 96, 14); ctx.fill(); ctx.stroke();
    ctx.fillStyle = lgr(ctx, 0, 0, 44, 0, [[0, '#a8aeb8'], [0.5, '#7a808c'], [1, '#4a4e58']]); ctx.beginPath(); ctx.roundRect(60, 468 + dj, 44, 1100, 10); ctx.fill(); ctx.stroke();
    ctx.restore();
    // foreground: a chair leg sliding past, far out of focus
    csSoft(ctx, 'clLegFg', 34, c => { c.fillStyle = 'rgba(86,84,96,0.36)'; c.beginPath(); c.roundRect(930 + px * 2.2, -100, 190, 2200, 60); c.fill(); }, 0.33);
    if (out > 0.01) { ctx.save(); ctx.globalCompositeOperation = 'screen'; ctx.fillStyle = rgr(ctx, 1080, 0, 50, 1500, [[0, `rgba(255,240,200,${0.3 * out})`], [1, 'rgba(255,240,200,0)']]); ctx.fillRect(0, 0, W, H); ctx.restore(); }
    clDust(ctx, t, 0.22); clWhip(ctx, u, -1);
}, { post: { bloom: 0.06, grade: 'rgba(255,214,150,0.08)', vig: 0.9, grain: 0.05 } });

// ---------------------------------------------------------------- CL7: the bird outside (rack focus from the window frame). Chirps + hops on BM.t.drip.
let _clOut = null;
function clOutside() {   // sky, far roofs, the tree's mass of leaves (static part)
    if (_clOut) return _clOut; const c = mkCanvas(1400, 2100), g = c.getContext('2d'), r = rngFrom(5151);
    g.fillStyle = lgr(g, 0, 0, 0, 2100, [[0, '#7cc0f0'], [0.55, '#c4e6fa'], [0.8, '#fdf2d0'], [1, '#ffe2a8']]); g.fillRect(0, 0, 1400, 2100);
    for (const [cx, cy, cs] of [[260, 300, 1.2], [1000, 200, 0.9], [700, 620, 0.7]]) { g.fillStyle = 'rgba(255,255,255,0.85)'; for (let i = 0; i < 6; i++) { ellipse(g, cx + (i - 2.5) * 70 * cs, cy + Math.sin(i * 1.7) * 18 * cs, 90 * cs, 54 * cs); g.fill(); } }
    for (let i = 0; i < 6; i++) { const x = i * 250 - 40, h = 150 + r() * 120; g.fillStyle = ['#d8c8b8', '#c8b8a8', '#e0d0c0'][i % 3]; g.fillRect(x, 1700 - h, 210, h + 400); g.fillStyle = ['#b86a4a', '#a85a44', '#8a6a5a'][i % 3]; g.beginPath(); g.moveTo(x - 16, 1700 - h); g.lineTo(x + 105, 1630 - h); g.lineTo(x + 226, 1700 - h); g.closePath(); g.fill(); g.fillStyle = 'rgba(160,210,240,0.8)'; g.fillRect(x + 40, 1730 - h, 44, 54); g.fillRect(x + 124, 1730 - h, 44, 54); }
    g.fillStyle = '#8fb078'; for (let i = 0; i < 16; i++) { ellipse(g, r() * 1400, 1760 + r() * 120, 160 + r() * 120, 110 + r() * 60); g.fill(); }
    // the near tree's canopy (top right) and its leaves
    for (let i = 0; i < 90; i++) { const x = 760 + r() * 760, y = -80 + r() * 760 - (x - 760) * 0.2, rr = 60 + r() * 90; g.fillStyle = ['#4f9a4c', '#5fae52', '#3f8644', '#78c060'][Math.floor(r() * 4)]; ellipse(g, x, y, rr, rr * 0.8, r() * 3); g.fill(); }
    for (let i = 0; i < 60; i++) { const x = 720 + r() * 700, y = r() * 700; g.fillStyle = 'rgba(190,240,150,0.5)'; ellipse(g, x, y, 14 + r() * 14, 8 + r() * 6, r() * 3); g.fill(); }
    return (_clOut = c);
}
function clLeaf(ctx, x, y, a, L, c0, c1) { ctx.save(); ctx.translate(x, y); ctx.rotate(a); ctx.beginPath(); ctx.moveTo(0, 0); ctx.bezierCurveTo(L * 0.3, -L * 0.34, L * 0.8, -L * 0.24, L, 0); ctx.bezierCurveTo(L * 0.8, L * 0.24, L * 0.3, L * 0.34, 0, 0); ctx.closePath(); ctx.strokeStyle = CS_INK; ctx.lineWidth = 5; ctx.stroke(); ctx.fillStyle = lgr(ctx, 0, -L * 0.3, 0, L * 0.3, [[0, c0], [1, c1]]); ctx.fill(); ctx.strokeStyle = 'rgba(30,70,30,0.5)'; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(4, 0); ctx.lineTo(L * 0.9, 0); ctx.stroke(); ctx.restore(); }
// a small round garden bird, facing screen left. o: { open (beak), squash, tail, head (tilt), blink, wing (0 folded .. 1 spread up, -1 down) }
function clBird(ctx, x, y, s, o = {}) {
    const sq = o.squash || 0, wing = o.wing || 0; ctx.save(); ctx.translate(x, y); ctx.scale(s * (1 + sq * 0.5), s * (1 - sq)); ctx.rotate(o.rot || 0); ctx.lineJoin = 'round'; ctx.lineCap = 'round';
    // legs
    if (!o.fly) { ctx.strokeStyle = CS_INK; ctx.lineWidth = 9; for (const lx of [-14, 22]) { ctx.beginPath(); ctx.moveTo(lx, -40); ctx.lineTo(lx - 4, 0); ctx.stroke(); ctx.strokeStyle = '#d88a4a'; ctx.lineWidth = 5; ctx.stroke(); ctx.strokeStyle = CS_INK; ctx.lineWidth = 9; ctx.beginPath(); ctx.moveTo(lx - 22, 2); ctx.lineTo(lx + 14, 2); ctx.stroke(); ctx.strokeStyle = '#d88a4a'; ctx.lineWidth = 5; ctx.stroke(); ctx.strokeStyle = CS_INK; ctx.lineWidth = 9; } }
    // tail
    ctx.save(); ctx.translate(74, -92); ctx.rotate(-0.25 + (o.tail || 0)); ctx.beginPath(); ctx.moveTo(-10, -16); ctx.lineTo(120, -30); ctx.lineTo(126, 6); ctx.lineTo(-4, 22); ctx.closePath(); ctx.strokeStyle = CS_INK; ctx.lineWidth = 7; ctx.stroke(); ctx.fillStyle = lgr(ctx, 0, -30, 0, 20, [[0, '#8a6a52'], [1, '#5a4030']]); ctx.fill(); ctx.restore();
    // far wing when flying
    if (o.fly) { ctx.save(); ctx.translate(10, -130); ctx.rotate(-0.3 - wing * 1.1); ctx.beginPath(); ctx.moveTo(-30, 0); ctx.bezierCurveTo(-10, -120, 80, -200, 150, -190); ctx.bezierCurveTo(130, -100, 90, -30, 50, 10); ctx.closePath(); ctx.strokeStyle = CS_INK; ctx.lineWidth = 7; ctx.stroke(); ctx.fillStyle = '#5a4030'; ctx.fill(); ctx.restore(); }
    // body
    const body = () => { ctx.beginPath(); ctx.moveTo(-84, -96); ctx.bezierCurveTo(-92, -40, -50, -24, 0, -26); ctx.bezierCurveTo(60, -28, 100, -60, 96, -108); ctx.bezierCurveTo(92, -160, 40, -186, -10, -178); ctx.bezierCurveTo(-60, -172, -80, -140, -84, -96); ctx.closePath(); };
    body(); ctx.strokeStyle = CS_INK; ctx.lineWidth = 7; ctx.stroke(); ctx.fillStyle = lgr(ctx, 0, -180, 0, -24, [[0, '#a8866a'], [0.6, '#8a6a52'], [1, '#6a4e3c']]); ctx.fill();
    ctx.save(); body(); ctx.clip(); ctx.fillStyle = rgr(ctx, -44, -74, 6, 74, [[0, '#ff9a52'], [0.7, '#f07a3a'], [1, '#d85a2a']]); ellipse(ctx, -50, -70, 62, 56, 0.3); ctx.fill(); ctx.fillStyle = 'rgba(255,250,240,0.85)'; ellipse(ctx, -6, -30, 64, 26, 0.1); ctx.fill(); ctx.restore();
    // head
    ctx.save(); ctx.translate(-52, -168); ctx.rotate(o.head || 0);
    ctx.beginPath(); ctx.ellipse(0, 0, 58, 54, 0, 0, TAU); ctx.strokeStyle = CS_INK; ctx.lineWidth = 7; ctx.stroke(); ctx.fillStyle = lgr(ctx, 0, -54, 0, 54, [[0, '#b08e70'], [1, '#8a6a52']]); ctx.fill();
    ctx.save(); ctx.clip(); ctx.fillStyle = '#f07a3a'; ellipse(ctx, -22, 40, 50, 34, 0.2); ctx.fill(); ctx.restore();
    const op = o.open || 0; ctx.fillStyle = '#f2b840'; ctx.strokeStyle = CS_INK; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.moveTo(-50, -8); ctx.lineTo(-96, -4 - op * 22); ctx.lineTo(-52, 8); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.beginPath(); ctx.moveTo(-52, 6); ctx.lineTo(-90, 6 + op * 18); ctx.lineTo(-50, 18); ctx.closePath(); ctx.fillStyle = '#d89a28'; ctx.fill(); ctx.stroke();
    if (op > 0.3) { ctx.fillStyle = '#a03a3a'; ctx.beginPath(); ctx.moveTo(-56, 4); ctx.lineTo(-82, 2 + op * 4); ctx.lineTo(-56, 10); ctx.closePath(); ctx.fill(); }
    const bl = o.blink || 0; ctx.fillStyle = '#1a1210'; ellipse(ctx, -18, -10, 11, 11 * (1 - bl * 0.9) + 0.6); ctx.fill(); if (bl < 0.5) { ctx.fillStyle = '#fff'; ellipse(ctx, -21, -14, 3.6, 3.6); ctx.fill(); }
    ctx.restore();
    // near wing
    ctx.save(); ctx.translate(24, -124);
    if (o.fly) { ctx.rotate(-0.2 - wing * 1.25); ctx.beginPath(); ctx.moveTo(-40, 6); ctx.bezierCurveTo(-20, -130, 80, -230, 170, -220); ctx.bezierCurveTo(150, -120, 100, -30, 50, 20); ctx.closePath(); }
    else { ctx.rotate(0.12 + (o.flutter || 0)); ctx.beginPath(); ctx.moveTo(-44, -20); ctx.bezierCurveTo(0, -44, 70, -30, 112, 14); ctx.bezierCurveTo(70, 36, 0, 40, -36, 20); ctx.closePath(); }
    ctx.strokeStyle = CS_INK; ctx.lineWidth = 7; ctx.stroke(); ctx.fillStyle = lgr(ctx, 0, -40, 0, 40, [[0, '#7a5a44'], [1, '#4e3626']]); ctx.fill(); ctx.strokeStyle = 'rgba(255,230,200,0.3)'; ctx.lineWidth = 4; for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.moveTo(-10 + i * 30, o.fly ? -30 - i * 30 : -6); ctx.lineTo(30 + i * 30, o.fly ? -70 - i * 40 : 12); ctx.stroke(); }
    ctx.restore();
    ctx.restore();
}
const CL_CHIRP = [29.678, 29.898];
function clBirdScene(ctx, t, u) {   // everything outside the glass
    ctx.drawImage(clOutside(), -160, -90);
    const off = 30.33, fly = t >= off, hopU = span(t, 29.898, 30.02), hop = Math.sin(hopU * Math.PI) * (hopU < 1 ? 1 : 0), landed = t - 30.02, crouch = smooth(span(t, 30.2, 30.3)) * (fly ? 0 : 1);
    const dip = 14 * adWobble(t, 30.02, 4.5, 6) * (t < off ? 1 : 0) - 30 * adWobble(t, off, 3.5, 4) + 4 * Math.sin(t * 2) + 10 * crouch;
    const bxp = lerp(640, 560, easeInOut(hopU, 2)), sway = Math.sin(t * 1.3) * 0.02;
    // the branch: from the trunk off frame right, bending under him
    const by0 = 1010, pt = v => [lerp(1240, 300, v), by0 + 60 * (1 - v) - 90 * v * v + dip * Math.sin(v * Math.PI * 0.9) * (0.5 + v * 0.6)];
    ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    for (const [lw, c] of [[46, CS_INK], [36, '#7a5236']]) { ctx.strokeStyle = c; ctx.beginPath(); for (let i = 0; i <= 20; i++) { const [x, y] = pt(i / 20), w = lw * (1 - 0.55 * i / 20); if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y); } ctx.lineWidth = lw; ctx.stroke(); }
    ctx.strokeStyle = 'rgba(255,220,170,0.35)'; ctx.lineWidth = 8; ctx.beginPath(); for (let i = 0; i <= 20; i++) { const [x, y] = pt(i / 20); i ? ctx.lineTo(x, y - 9) : ctx.moveTo(x, y - 9); } ctx.stroke();
    // twigs + leaves that shake when he lands and when he leaves
    const shake = adWobble(t, 30.02, 7, 5) * 0.2 - adWobble(t, off, 6, 4) * 0.3;
    [[0.96, -1.9, 120], [0.84, -1.2, 130], [0.7, 1.3, 110], [0.5, -1.6, 140], [0.36, 1.1, 120], [0.2, -1.3, 150], [0.1, 1.5, 120], [0.62, -0.9, 100]].forEach(([v, a, L], i) => { const [x, y] = pt(v), aa = a + sway * (1 + i % 3) + shake * (i % 2 ? 1 : -1) + 0.05 * Math.sin(t * 2.2 + i * 1.7);
        ctx.strokeStyle = CS_INK; ctx.lineWidth = 10; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + Math.cos(aa) * 44, y + Math.sin(aa) * 44); ctx.stroke(); ctx.strokeStyle = '#7a5236'; ctx.lineWidth = 5; ctx.stroke();
        clLeaf(ctx, x + Math.cos(aa) * 40, y + Math.sin(aa) * 40, aa + 0.3, L, '#8fd068', '#4f9a4c'); clLeaf(ctx, x + Math.cos(aa) * 36, y + Math.sin(aa) * 36, aa - 0.7, L * 0.7, '#7cc060', '#3f8644'); });
    // the bird
    const ch = Math.max(pulseAt([CL_CHIRP[0]], t, 0.09), pulseAt([CL_CHIRP[1]], t, 0.09)), [, byB] = pt((1240 - bxp) / 940);
    if (!fly) { const look = smooth(span(t, 30.08, 30.16)) * (1 - smooth(span(t, 30.26, 30.32)));
        clBird(ctx, bxp, byB - 18 - 46 * hop + 16 * crouch, 1.5, { open: clamp(ch * 1.3), squash: -0.1 * ch + 0.12 * clamp(1 - landed / 0.08) * (landed > 0 ? 1 : 0) - 0.08 * hop + 0.14 * crouch, tail: -0.3 * ch + 0.25 * adWobble(t, 30.02, 6, 6), head: -0.14 * ch + 0.34 * look, blink: pulse([30.2], t, 0.04), flutter: -0.5 * hop, rot: -0.06 * ch });
    } else { const v = (t - off) / 0.13, fx = bxp - 520 * v * v - 60 * v, fy = byB - 60 - 760 * v; clBird(ctx, fx, fy, 1.5, { fly: 1, wing: Math.sin(v * 10), rot: -0.5, open: 0, tail: 0.2 }); }
    // each chirp: three small notes of sound leaving the beak (arcs, like the water-drop tone that plays)
    CL_CHIRP.forEach((e, i) => { const v = t - e; if (v < 0 || v > 0.3) return; const k = v / 0.3, ox = (i ? 560 : 640) - 150, oy = byB - 300; ctx.strokeStyle = `rgba(255,255,255,${0.95 * (1 - k)})`; ctx.lineWidth = 8; for (let j = 0; j < 3; j++) { ctx.beginPath(); ctx.arc(ox + 60, oy + 30, 50 + j * 36 + 70 * easeOut(k, 2), Math.PI * 0.95, Math.PI * 1.35); ctx.stroke(); } });
    // a feather left spinning in the air after take-off
    if (fly) { const v = t - off; ctx.save(); ctx.translate(bxp - 40 + 30 * Math.sin(v * 9), byB - 150 + 160 * v); ctx.rotate(v * 7); ctx.fillStyle = '#8a6a52'; ctx.strokeStyle = CS_INK; ctx.lineWidth = 4; ctx.beginPath(); ctx.ellipse(0, 0, 30, 9, 0, 0, TAU); ctx.fill(); ctx.stroke(); ctx.restore(); }
}
function clWindowFrame(ctx, t) {   // the window's muntins and sill, the inside wall, a plant on the sill
    ctx.lineJoin = 'round'; const fc = lgr(ctx, 0, 0, 1080, 0, [[0, '#fdf6e8'], [1, '#e6d8be']]);
    ctx.fillStyle = '#e9d3aa'; ctx.fillRect(-200, -200, 280, 2400); ctx.fillRect(1010, -200, 300, 2400); ctx.fillRect(-200, -200, 1500, 250); ctx.fillRect(-200, 1500, 1500, 700);
    ctx.fillStyle = fc; ctx.strokeStyle = CS_INK; ctx.lineWidth = 8;
    for (const [x, y, w, h] of [[40, 30, 70, 1500], [960, 30, 70, 1500], [40, 30, 990, 70], [80, 400, 900, 50]]) { ctx.beginPath(); ctx.rect(x, y, w, h); ctx.fill(); ctx.stroke(); }
    ctx.fillStyle = 'rgba(120,90,60,0.25)'; ctx.fillRect(110, 100, 14, 300); ctx.fillRect(110, 450, 14, 1020); ctx.fillRect(110, 100, 850, 12); ctx.fillRect(110, 450, 850, 12);
    ctx.fillStyle = lgr(ctx, 0, 1470, 0, 1580, [[0, '#fffaf0'], [1, '#d8c8a8']]); ctx.beginPath(); ctx.rect(-40, 1470, 1160, 96); ctx.fill(); ctx.stroke(); ctx.fillStyle = 'rgba(90,60,40,0.3)'; ctx.fillRect(-40, 1566, 1160, 24);
    // a small plant in a pot at the right of the sill
    ctx.fillStyle = '#d8744a'; ctx.beginPath(); ctx.moveTo(850, 1330); ctx.lineTo(1010, 1330); ctx.lineTo(990, 1474); ctx.lineTo(870, 1474); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.fillStyle = '#e88a5a'; ctx.beginPath(); ctx.roundRect(838, 1306, 184, 40, 8); ctx.fill(); ctx.stroke();
    for (let i = 0; i < 7; i++) clLeaf(ctx, 930, 1310, -Math.PI / 2 + (i - 3) * 0.42 + 0.04 * Math.sin(t * 1.5 + i), 150 + (i % 2) * 40, '#6ac070', '#2e7a44');
}
shot(CL.t6, CL.t7, (ctx, u, t, d) => {
    const out = easeIn(span(t, 30.35, CL.t7), 1.6), rack = smoother(span(u, 0.06, 0.3)), z = lerp(0.92, 1, backOut(span(u, 0, 0.18), 1.5)) * (1 + 0.1 * u / d) * (1 + 0.012 * pulseAt(CL_CHIRP, t, 0.07)), cx = 560 + 5 * fbm(t * 0.8, 51), cy = 900 + 4 * fbm(t * 0.7, 52) - 56 * out, bl = 11 * (1 - rack), fl = 15 * rack;
    const T = (c, par) => { c.translate(cx, cy); c.scale(z * par, z * par); c.translate(-cx - 20 * u / d * par, -cy); };
    if (bl > 0.6) csSoft(ctx, 'clBirdO', bl, c => { T(c, 1); clBirdScene(c, t, u); }, 0.5); else { ctx.save(); T(ctx, 1); clBirdScene(ctx, t, u); ctx.restore(); }
    // the glass: a faint reflection of the classroom's lights
    ctx.save(); ctx.globalCompositeOperation = 'screen'; ctx.fillStyle = lgr(ctx, 0, 0, 900, 1500, [[0, 'rgba(255,255,255,0.16)'], [0.3, 'rgba(255,255,255,0.03)'], [0.5, 'rgba(255,255,255,0.1)'], [0.8, 'rgba(255,255,255,0)']]); ctx.fillRect(0, 0, W, H); ctx.restore();
    if (fl > 0.6) csSoft(ctx, 'clBirdF', fl, c => { T(c, 1.16); clWindowFrame(c, t); }, 0.5); else { ctx.save(); T(ctx, 1.16); clWindowFrame(ctx, t); ctx.restore(); }
    // sun through the leaves
    ctx.save(); ctx.globalCompositeOperation = 'screen'; ctx.fillStyle = rgr(ctx, 900, 200, 20, 900, [[0, 'rgba(255,244,200,0.4)'], [1, 'rgba(255,244,200,0)']]); ctx.fillRect(0, 0, W, H); ctx.restore();
    clDust(ctx, t, 0.2); clWhip(ctx, u, 1);
}, { post: { bloom: t => 0.08 + 0.08 * pulseAt(CL_CHIRP, t, 0.1), grade: 'rgba(255,224,160,0.06)', vig: 0.7, grain: 0.045 } });

// ---------------------------------------------------------------- CL8: his notebook. The rocket he has drawn in the margin lifts off (pen click, 31.002).
const CL8 = { nx: 130, ny: 800, ns: 1.5, nr: -0.06, p0: [292, 182], hd: 0.62, go: 31.002 };
function clDoodleRocket(ctx, k, flame, glow, t) {   // local: centre of the rocket, nose toward -y. k = how much of it is drawn (0..1)
    const pen = csMix('#2a4aa8', '#bff0ff', glow), st = (f) => { ctx.beginPath(); f(); ctx.stroke(); };
    ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.strokeStyle = pen; ctx.lineWidth = 4.2;
    if (glow > 0.02) { ctx.shadowColor = `rgba(90,220,255,${glow})`; ctx.shadowBlur = 26 * glow; }
    st(() => { ctx.moveTo(0, -64); ctx.bezierCurveTo(28, -34, 28, 18, 19, 46); ctx.lineTo(-19, 46); ctx.bezierCurveTo(-28, 18, -28, -34, 0, -64); });
    st(() => { ctx.arc(0, -14, 10, 0, TAU); }); st(() => { ctx.moveTo(-17, -36); ctx.quadraticCurveTo(0, -30, 17, -36); });
    st(() => { ctx.moveTo(-21, 16); ctx.lineTo(-40, 56); ctx.lineTo(-19, 44); ctx.moveTo(21, 16); ctx.lineTo(40, 56); ctx.lineTo(19, 44); });
    // hatching on the dark side (a kid's shading)
    ctx.lineWidth = 2.2; for (let i = 0; i < 5; i++) st(() => { ctx.moveTo(8, -20 + i * 13); ctx.lineTo(20, -28 + i * 13); });
    // the flame: the last thing he draws; then it burns
    ctx.lineWidth = 4.2; const fl = flame, fk = clamp(k);
    if (fk > 0) { ctx.strokeStyle = csMix(pen, '#ffb040', clamp(fl)); if (fl > 0.02) { ctx.shadowColor = `rgba(255,150,40,${clamp(fl)})`; ctx.shadowBlur = 30 * clamp(fl); }
        const L = 44 + 70 * fl + (fl > 0 ? 14 * Math.sin(t * 70) * fl : 0), pts = [[-12, 48], [-15, 48 + L * 0.45], [-6, 48 + L * 0.32], [0, 48 + L], [6, 48 + L * 0.32], [15, 48 + L * 0.45], [12, 48]];
        ctx.beginPath(); const n = fk * (pts.length - 1); for (let i = 0; i <= Math.floor(n); i++) { i ? ctx.lineTo(pts[i][0], pts[i][1]) : ctx.moveTo(pts[i][0], pts[i][1]); } const i0 = Math.floor(n), fr = n - i0; if (i0 < pts.length - 1) ctx.lineTo(lerp(pts[i0][0], pts[i0 + 1][0], fr), lerp(pts[i0][1], pts[i0 + 1][1], fr)); ctx.stroke(); }
    ctx.shadowBlur = 0;
}
function clDoodleStar(ctx, x, y, r, pop, glow) { ctx.save(); ctx.translate(x, y); ctx.rotate(pop * 0.8); const rr = r * (1 + 1.3 * pop); ctx.strokeStyle = csMix('#2a4aa8', '#fff6c0', Math.max(glow, pop)); ctx.lineWidth = 3; ctx.lineCap = 'round'; if (pop > 0.03 || glow > 0.03) { ctx.shadowColor = `rgba(255,236,150,${Math.max(pop, glow)})`; ctx.shadowBlur = 22; }
    ctx.beginPath(); for (let i = 0; i < 4; i++) { const a = i * Math.PI / 4, q = i % 2 ? 0.6 : 1; ctx.moveTo(-Math.cos(a) * rr * q, -Math.sin(a) * rr * q); ctx.lineTo(Math.cos(a) * rr * q, Math.sin(a) * rr * q); } ctx.stroke(); ctx.restore(); }
shot(CL.t7, CL.b, (ctx, u, t, d) => {
    const N = CL8, v = clamp((t - N.go) / (CL.b - N.go)), fly = t >= N.go, dist = 760 * v * v + 70 * v, hx = Math.sin(N.hd), hy = -Math.cos(N.hd);
    const rumble = smooth(span(t, 30.9, N.go)) * (fly ? 0 : 1), rx = N.p0[0] + hx * dist + rumble * 2.4 * Math.sin(t * 90), ry = N.p0[1] + hy * dist + rumble * 2.4 * Math.cos(t * 77);
    const glow = fly ? easeOut(v * 2.2, 2) : 0.25 * rumble, flame = fly ? 1 : rumble * 0.7, drawK = span(t, 30.3, 30.6);
    // notebook -> screen
    const c0 = Math.cos(N.nr), s0 = Math.sin(N.nr), toS = (X, Y) => [N.nx + N.ns * (c0 * X - s0 * Y), N.ny + N.ns * (s0 * X + c0 * Y)];
    const R0 = toS(N.p0[0], N.p0[1]), R = toS(rx, ry), fol = easeInOut(span(t, 30.92, CL.b), 2), z = (1 + 0.05 * u / d) * (1 + 0.42 * easeIn(v, 1.7)) * (1 + 0.02 * pulseAt([N.go], t, 0.06));
    const fx = lerp(R0[0], R[0], 0.8), fy = lerp(R0[1], R[1], 0.8), tx = lerp(540, 540 - (fx - 540) * 1, fol), ty = lerp(960, 900 - (fy - 960) * 1, fol);
    ctx.save(); ctx.translate(tx, ty); ctx.rotate(0.03 * u / d - 0.1 * easeIn(v, 2)); ctx.scale(z, z); ctx.translate(-540, -960);
    // the desk top
    ctx.fillStyle = lgr(ctx, 0, 0, 1080, 1920, [[0, '#f0d2a0'], [0.5, '#dcb680'], [1, '#c69a64']]); ctx.fillRect(-1600, -1600, 4400, 5200);
    ctx.strokeStyle = 'rgba(120,80,40,0.22)'; ctx.lineWidth = 4; for (let i = -10; i < 30; i++) { ctx.beginPath(); ctx.moveTo(-1600, i * 120); ctx.bezierCurveTo(-200, i * 120 - 30, 900, i * 120 + 34, 2800, i * 120 - 10); ctx.stroke(); }
    // an eraser, a ruler, pencil shavings: the things on a desk
    ctx.save(); ctx.translate(900, 420); ctx.rotate(0.5); adShadow(ctx, 8, 10, 90, 50, 0.3); ctx.fillStyle = '#f08a9a'; ctx.strokeStyle = CS_INK; ctx.lineWidth = 6; ctx.beginPath(); ctx.roundRect(-70, -34, 140, 68, 14); ctx.fill(); ctx.stroke(); ctx.fillStyle = '#5ab0e8'; ctx.beginPath(); ctx.roundRect(-70, -34, 60, 68, [14, 0, 0, 14]); ctx.fill(); ctx.stroke(); ctx.restore();
    ctx.save(); ctx.translate(960, 1500); ctx.rotate(-1.2); adShadow(ctx, 0, 14, 380, 50, 0.25); ctx.fillStyle = 'rgba(255,224,120,0.9)'; ctx.strokeStyle = CS_INK; ctx.lineWidth = 6; ctx.beginPath(); ctx.roundRect(-380, -36, 760, 72, 8); ctx.fill(); ctx.stroke(); ctx.strokeStyle = 'rgba(42,22,16,0.6)'; ctx.lineWidth = 3; for (let i = 0; i < 37; i++) { ctx.beginPath(); ctx.moveTo(-360 + i * 20, -36); ctx.lineTo(-360 + i * 20, i % 5 ? -18 : -6); ctx.stroke(); } ctx.restore();
    adNotebook(ctx, N.nx, N.ny, N.ns, N.nr, {});
    ctx.save(); ctx.translate(N.nx, N.ny); ctx.rotate(N.nr); ctx.scale(N.ns, N.ns);
    // repaint the margin of the right page: the doodles there are alive in this shot
    ctx.fillStyle = lgr(ctx, 0, 0, 446, 0, [[0, '#cfc6b4'], [0.1, '#f4eedf'], [1, '#fffaf0']]); ctx.fillRect(118, 4, 322, 284);
    ctx.strokeStyle = 'rgba(90,140,200,0.32)'; ctx.lineWidth = 2; for (let i = 6; i < 12; i++) { const yy = -236 + i * 44; ctx.beginPath(); ctx.moveTo(118, yy); ctx.lineTo(430, yy); ctx.stroke(); }
    // imagination leaking onto the page: the paper darkens toward space around the rocket once it burns
    if (glow > 0.02) { ctx.save(); ctx.globalCompositeOperation = 'multiply'; ctx.fillStyle = rgr(ctx, rx, ry, 40, 900, [[0, `rgba(120,130,220,${0.1 * glow})`], [0.4, `rgba(40,40,120,${0.62 * glow})`], [1, `rgba(20,20,80,${0.8 * glow})`]]); ctx.fillRect(-1600, -1600, 3600, 3600); ctx.restore(); }
    // stars (two of them twinkle on the drips), a ringed planet, the launch trail
    const pops = [pulse([30.882], t, 0.16) * (t >= 30.882 ? 1 : 0), pulse([31.222], t, 0.16) * (t >= 31.222 ? 1 : 0)];
    [[190, 70, 9, 0], [398, 60, 7, 1], [236, 250, 8, -1], [410, 236, 6, -1], [150, 196, 5, -1], [520, -120, 9, -1], [600, 40, 7, -1], [470, -330, 8, -1], [700, -260, 9, -1], [640, -480, 6, -1], [840, -420, 8, -1]].forEach(([sx, sy, sr, pi], i) => {
        if (i >= 5 && glow < 0.05) return; const a = i >= 5 ? glow : 1, st = fly ? 60 * easeIn(v, 2) * (1 + i % 3) : 0;
        ctx.globalAlpha = a; clDoodleStar(ctx, sx - hx * st, sy - hy * st, sr, pi >= 0 ? pops[pi] : 0, glow * 0.8);
        if (st > 4) { ctx.strokeStyle = `rgba(190,240,255,${0.5 * glow})`; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(sx - hx * st, sy - hy * st); ctx.lineTo(sx - hx * st * 2.6, sy - hy * st * 2.6); ctx.stroke(); } ctx.globalAlpha = 1; });
    ctx.save(); ctx.translate(390, 150); ctx.rotate(-0.3); ctx.strokeStyle = csMix('#2a4aa8', '#ffd9a0', glow * 0.8); ctx.lineWidth = 3.4; if (glow > 0.05) { ctx.shadowColor = `rgba(255,200,120,${glow})`; ctx.shadowBlur = 18; } ctx.beginPath(); ctx.arc(0, 0, 24, 0, TAU); ctx.stroke(); ctx.beginPath(); ctx.ellipse(0, 0, 44, 11, 0, 0.5, Math.PI * 2 - 0.5 + 0.0); ctx.stroke(); ctx.restore();
    if (fly) { ctx.strokeStyle = `rgba(42,74,168,0.8)`; ctx.lineWidth = 3.4; ctx.setLineDash([10, 12]); ctx.beginPath(); ctx.moveTo(N.p0[0] - hx * 60, N.p0[1] - hy * 60); ctx.lineTo(rx - hx * 110, ry - hy * 110); ctx.stroke(); ctx.setLineDash([]);
        for (let i = 0; i < 6; i++) { const pd = dist * (i + 0.5) / 6, age = clamp((dist - pd) / 300), px2 = N.p0[0] + hx * (pd - 70) + Math.sin(i * 2.4) * 14, py2 = N.p0[1] + hy * (pd - 70) + Math.cos(i * 1.7) * 14; ctx.strokeStyle = `rgba(42,74,168,${0.7 * (1 - age * 0.6)})`; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(px2, py2, 8 + 16 * age, 0.4 + i, 5.6 + i); ctx.stroke(); } }
    ctx.save(); ctx.translate(rx, ry); ctx.rotate(N.hd + rumble * 0.03 * Math.sin(t * 60)); ctx.scale(1 + 0.25 * easeIn(v, 2), 1 + 0.25 * easeIn(v, 2)); clDoodleRocket(ctx, drawK, flame, glow, t); ctx.restore();
    ctx.restore();
    // his hand and pencil: the last stroke of the flame, then it lifts away and hovers (he is watching it now)
    { const fl0 = toS(N.p0[0] - hx * 96 + 8 * Math.sin(drawK * 9), N.p0[1] - hy * 96), away = easeInOut(span(t, 30.6, 30.95), 2), lift = Math.sin(clamp(away) * Math.PI / 2);
        const tipx = fl0[0] + 230 * away + 14 * Math.sin(drawK * 19) * (1 - away), tipy = fl0[1] + 330 * away - 20 * lift, hs = 1.32 * (1 + 0.06 * lift), rot = -0.62 + 0.14 * away + 0.03 * Math.sin(drawK * 16) * (1 - away);
        const pa = 0.72 + rot + 0.62, ps = 1.0 * (1 + 0.06 * lift), wrp = tmPenWrist(tipx, tipy, ps, pa);
        csAlphaGroup(ctx, 'clT8h', 1, c => { tmPenHand(c, tipx, tipy, ps, pa, { lift, squeeze: 2 * (1 - away) * Math.abs(Math.sin(drawK * 19)), col: '#f2b632' });
            dkSleeve(c, wrp[0] + 430, wrp[1] + 660, wrp[0] - 4, wrp[1] - 6, 280, 136, { bend: 26 });
            c.save(); c.globalCompositeOperation = 'source-atop'; c.fillStyle = lgr(c, 0, 1100, 0, 1920, [[0, 'rgba(60,40,60,0)'], [1, 'rgba(60,40,60,0.22)']]); c.fillRect(0, 0, W, H); c.restore(); }, 'blur(0px)'); }
    ctx.restore();
    // warm window light across the desk; the frame darkens to the doodle as it takes him
    csShafts(ctx, t, [{ x0: 1300, y0: -100, x1: 0, y1: 1500, w0: 160, w1: 520, a: 0.14 * (1 - glow), col: '#ffe6a8' }], 1);
    clDust(ctx, t, 0.2); clWhip(ctx, u, -1, '170,215,255');
}, { post: { bloom: t => 0.07 + 0.3 * span(t, 31.0, 31.324), grade: 'rgba(255,214,150,0.06)', vig: t => 0.7 + 0.5 * span(t, 30.95, 31.324), grain: 0.045 } });
