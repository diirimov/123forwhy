// ============================================================================
// THE MAD HATTERS · V3 kit for 16 – 60 s: hand tip positions (to put a needle, a thread or a spoon exactly in the
// fingers), a seasonal window, an antique wall clock, the translucent head (mercury reaching the brain), silver
// mercury particles, a dinner table setting, a spoon, a newspaper. All pure functions of t.
// ============================================================================
'use strict';
// world positions of the index and thumb tips of a b5Hand, and the point between them (the pinch)
function mhHandTips(o) {
    const P = b5HandParts(o), idx = P.find(p => p.kind === 'seg' && p.f === 3 && p.j === 2), th = P.find(p => p.kind === 'seg' && p.f === 4 && p.j === 2);
    const c = Math.cos(o.ang || 0), s = Math.sin(o.ang || 0), tf = ([x, y]) => { const xx = x * o.s, yy = y * o.s * (o.flip ? -1 : 1); return [o.x + c * xx - s * yy, o.y + s * xx + c * yy]; };
    const a = tf(idx.b), b = tf(th.b); return { index: a, thumb: b, pinch: [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2] };
}
const MH_PINCH = { curl: [1.15, 1.1, 1.0, 0.72], tcurl: 0.42, tang: 0.05, spread: 0.02 };   // index and thumb meet
// silver quicksilver particle with a soft glow
function mhHgDot(ctx, x, y, r, a = 1) {
    if (a <= 0.01) return;
    ctx.save(); ctx.globalAlpha = a; glow(ctx, x, y, r * 4, '#c8d8ff', 0.35 * a);
    ctx.fillStyle = rg(ctx, x - r * 0.35, y - r * 0.4, r * 0.1, r * 1.1, [[0, '#ffffff'], [0.45, '#c4ccd8'], [1, '#4a5260']]); ellipse(ctx, x, y, r, r); ctx.fill(); ctx.restore();
}
// ---------------------------------------------------------------- a workshop window onto the seasons (u: 0 summer, .25 autumn, .5 winter, .75 spring, 1 summer)
function mhSeasonWindow(ctx, x, y, w, h, u, t) {
    const S = [{ sky0: '#a8c8e8', sky1: '#e8f0e0', leaf: '#4a7a3a', ground: '#6a8a4a' }, { sky0: '#c8b090', sky1: '#f0d8b0', leaf: '#c8702a', ground: '#8a6a3a' },
        { sky0: '#8a98a8', sky1: '#d8dce0', leaf: null, ground: '#e8ecf0' }, { sky0: '#b0c8e0', sky1: '#f0f0e0', leaf: '#8ab858', ground: '#7a9a5a' }, { sky0: '#a8c8e8', sky1: '#e8f0e0', leaf: '#4a7a3a', ground: '#6a8a4a' }];
    const q = clamp(u) * 4, i = Math.min(3, Math.floor(q)), f = smooth(clamp((q - i - 0.55) / 0.45)), A = S[i], B = S[i + 1], M = k => mix(A[k] || B[k] || '#000000', B[k] || A[k] || '#000000', f);
    ctx.save(); ctx.beginPath(); ctx.rect(x, y, w, h); ctx.clip();
    ctx.fillStyle = lg(ctx, 0, y, 0, y + h, [[0, col(M('sky0'))], [1, col(M('sky1'))]]); ctx.fillRect(x, y, w, h);
    // the houses across the lane
    ctx.fillStyle = col('#6a5a50', 0.8); ctx.fillRect(x, y + h * 0.45, w, h * 0.55);
    for (let k = 0; k < 4; k++) { ctx.fillStyle = col(k % 2 ? '#7a5a48' : '#8a6a52', 0.9); ctx.fillRect(x + k * w * 0.27 - 10, y + h * (0.38 + (k % 2) * 0.06), w * 0.25, h); ctx.fillStyle = 'rgba(40,30,30,0.5)'; ctx.fillRect(x + k * w * 0.27 + 14, y + h * 0.52, w * 0.07, h * 0.1); }
    // snow on the roofs (winter)
    const wint = i === 2 ? 1 - f : i === 1 ? f : 0; if (wint > 0.01) { ctx.fillStyle = col('#f4f6fa', wint); for (let k = 0; k < 4; k++) ctx.fillRect(x + k * w * 0.27 - 10, y + h * (0.38 + (k % 2) * 0.06) - 6, w * 0.25, 10); ctx.fillStyle = col('#eef2f6', wint * 0.9); ctx.fillRect(x, y + h * 0.86, w, h * 0.14); }
    // the tree in front, leaves by season
    ctx.strokeStyle = '#3a2a20'; ctx.lineCap = 'round'; ctx.lineWidth = w * 0.05; ctx.beginPath(); ctx.moveTo(x + w * 0.7, y + h); ctx.lineTo(x + w * 0.66, y + h * 0.35); ctx.stroke();
    ctx.lineWidth = w * 0.02; for (const [a, l] of [[-2.2, 0.3], [-1.0, 0.28], [-2.7, 0.22], [-0.5, 0.2]]) { ctx.beginPath(); ctx.moveTo(x + w * 0.66, y + h * 0.42); ctx.lineTo(x + w * 0.66 + Math.cos(a) * w * l, y + h * 0.42 + Math.sin(a) * w * l); ctx.stroke(); }
    const leaf = i === 2 ? (f > 0 ? B.leaf : null) : M('leaf'), la = i === 2 ? f : i === 1 ? 1 - f * 1 : 1;
    if (leaf && la > 0.02) { const r = rngFrom(41); for (let k = 0; k < 70; k++) { const px = x + w * (0.66 + (r() - 0.5) * 0.6), py = y + h * (0.22 + r() * 0.3); ctx.fillStyle = col(r() < 0.5 ? leaf : mix(leaf, '#1a2010', 0.25), 0.85 * la); ellipse(ctx, px + Math.sin(t * 1.5 + k) * 2, py, w * 0.03, w * 0.022, r() * 3); ctx.fill(); } }
    // falling leaves (autumn) and snow (winter)
    const fallA = i === 1 ? 1 : i === 0 ? f : 0, snowA = i === 2 ? 1 : i === 1 ? f : i === 3 ? 1 - f : 0;
    for (let k = 0; k < 26; k++) { const r = rngFrom(k + 500), sp = 0.15 + r() * 0.15, ph = (t * sp + r()) % 1, px = x + w * (r() + Math.sin(t * 1.3 + k) * 0.05), py = y + ph * h;
        if (fallA > 0.02 && k < 12) { ctx.fillStyle = col(k % 2 ? '#c8702a' : '#a84a1a', fallA); ellipse(ctx, px, py, w * 0.025, w * 0.014, t * 3 + k); ctx.fill(); }
        if (snowA > 0.02) { ctx.fillStyle = col('#ffffff', 0.85 * snowA); ellipse(ctx, px, (y + ((t * 0.25 * (0.6 + r()) + r()) % 1) * h), 3 + r() * 3, 3 + r() * 3); ctx.fill(); } }
    ctx.restore();
    // the frame and the glazing bars
    ctx.strokeStyle = '#2a1a10'; ctx.lineWidth = 26; ctx.strokeRect(x, y, w, h); ctx.lineWidth = 12; ctx.beginPath(); ctx.moveTo(x + w / 2, y); ctx.lineTo(x + w / 2, y + h); ctx.moveTo(x, y + h * 0.5); ctx.lineTo(x + w, y + h * 0.5); ctx.stroke();
    ctx.fillStyle = 'rgba(255,255,255,0.06)'; ctx.beginPath(); ctx.moveTo(x + 20, y + 20); ctx.lineTo(x + w * 0.3, y + 20); ctx.lineTo(x + 20, y + h * 0.4); ctx.closePath(); ctx.fill();
    ctx.fillStyle = lg(ctx, 0, y + h, 0, y + h + 40, [[0, '#5a3a22'], [1, '#2a1a10']]); ctx.fillRect(x - 30, y + h, w + 60, 40);
}
// ---------------------------------------------------------------- an antique wall clock (pendulum tick-tock on the beats)
function mhWallClock(ctx, x, y, s, t, o = {}) {
    const sw = 0.22 * Math.cos(Math.PI * t / BM.beat), hh = o.hours ?? 3.05, mm = o.mins ?? 12 + t * 0.4;
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    ctx.fillStyle = lg(ctx, -120, 0, 120, 0, [[0, '#2a1608'], [0.45, '#6a3e1c'], [1, '#1a0e06']]); ctx.beginPath(); ctx.moveTo(-110, -120); ctx.quadraticCurveTo(0, -220, 110, -120); ctx.lineTo(110, 560); ctx.lineTo(70, 620); ctx.lineTo(-70, 620); ctx.lineTo(-110, 560); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = '#a07a40'; ctx.lineWidth = 4; ctx.stroke();
    // the pendulum window
    ctx.fillStyle = '#120a06'; ctx.fillRect(-70, 80, 140, 440); ctx.save(); ctx.beginPath(); ctx.rect(-70, 80, 140, 440); ctx.clip(); ctx.translate(0, 70); ctx.rotate(sw);
    ctx.strokeStyle = '#b08a40'; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, 360); ctx.stroke(); ctx.fillStyle = rg(ctx, -10, 350, 4, 50, [[0, '#ffe8a0'], [0.5, '#c89a40'], [1, '#6a4a18']]); ellipse(ctx, 0, 370, 42, 42); ctx.fill(); ctx.restore();
    ctx.fillStyle = 'rgba(255,255,255,0.06)'; ctx.fillRect(-60, 90, 30, 420);
    // the face
    ctx.fillStyle = rg(ctx, -20, -40, 10, 100, [[0, '#fff8e8'], [1, '#d8c8a0']]); ellipse(ctx, 0, -20, 92, 92); ctx.fill(); ctx.strokeStyle = '#a07a40'; ctx.lineWidth = 8; ctx.stroke();
    ctx.strokeStyle = '#2a1a10'; for (let k = 0; k < 12; k++) { const a = k / 12 * TAU; ctx.lineWidth = k % 3 ? 2 : 5; ctx.beginPath(); ctx.moveTo(Math.sin(a) * 70, -20 - Math.cos(a) * 70); ctx.lineTo(Math.sin(a) * 82, -20 - Math.cos(a) * 82); ctx.stroke(); }
    const ha = hh / 12 * TAU + mm / 720 * TAU, ma = mm / 60 * TAU; ctx.lineCap = 'round';
    ctx.lineWidth = 7; ctx.beginPath(); ctx.moveTo(0, -20); ctx.lineTo(Math.sin(ha) * 44, -20 - Math.cos(ha) * 44); ctx.stroke(); ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(0, -20); ctx.lineTo(Math.sin(ma) * 66, -20 - Math.cos(ma) * 66); ctx.stroke();
    ctx.fillStyle = '#2a1a10'; ellipse(ctx, 0, -20, 7, 7); ctx.fill();
    ctx.restore();
}
// ---------------------------------------------------------------- the translucent head in profile (facing right) with the brain
function mhXrayHead(ctx, x, y, s, t, o = {}) {
    const tox = o.tox ?? 0, fire = o.fire ?? 0;
    const pr = [[-262, -120], [-205, -268], [-90, -322], [50, -318], [170, -236], [212, -110], [208, -48], [262, 34], [258, 52], [214, 78], [222, 108], [208, 132], [220, 158], [200, 232], [130, 282], [96, 330], [104, 640], [-150, 640], [-150, 330], [-232, 190], [-276, 30]];
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    const path = () => smoothPath(ctx, pr, true, 0.7);
    path(); ctx.fillStyle = 'rgba(210,170,150,0.10)'; ctx.fill(); ctx.strokeStyle = 'rgba(240,210,190,0.45)'; ctx.lineWidth = 4; ctx.stroke();
    ctx.save(); path(); ctx.clip();
    // the skull, faint
    ctx.strokeStyle = 'rgba(240,230,210,0.18)'; ctx.lineWidth = 14; ctx.beginPath(); ctx.ellipse(-30, -120, 245, 190, -0.08, Math.PI * 0.9, Math.PI * 2.2); ctx.stroke();
    // the carotid artery from the neck up to the base of the brain (pulses on the kicks)
    const pul = o.pulse ?? 0; ctx.strokeStyle = `rgba(220,60,70,${0.65 + 0.3 * pul})`; ctx.lineWidth = 16 + 6 * pul; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(40, 660); ctx.bezierCurveTo(50, 420, 20, 250, -30, 60); ctx.stroke();
    // the brain: cerebrum, cerebellum, stem
    const bc = mix('#e8a0b8', '#8a8a98', clamp(tox * 0.7));
    ctx.fillStyle = rg(ctx, -10, -180, 20, 260, [[0, tint(bc, 0.2)], [0.7, col(bc)], [1, shade(bc, 0.3)]]); ctx.beginPath(); ctx.ellipse(-30, -130, 205, 148, -0.06, 0, TAU); ctx.fill();
    ctx.fillStyle = shade(bc, 0.15); ctx.beginPath(); ctx.ellipse(-160, 30, 78, 52, 0.2, 0, TAU); ctx.fill();
    ctx.fillStyle = lg(ctx, -80, 0, 0, 0, [[0, shade(bc, 0.3)], [0.6, shade(bc, 0.05)], [1, shade(bc, 0.3)]]); ctx.beginPath(); ctx.moveTo(-90, -20); ctx.quadraticCurveTo(-70, 80, -62, 150); ctx.quadraticCurveTo(-60, 240, -56, 330); ctx.lineTo(-30, 330); ctx.quadraticCurveTo(-26, 240, -20, 150); ctx.quadraticCurveTo(-6, 70, 10, -20); ctx.closePath(); ctx.fill();
    // gyri: soft folds, a darker groove with a lighter ridge beside it
    ctx.save(); ctx.beginPath(); ctx.ellipse(-30, -130, 205, 148, -0.06, 0, TAU); ctx.clip(); const r = rngFrom(9); ctx.lineCap = 'round';
    for (let k = 0; k < 30; k++) { const cx0 = -220 + r() * 400, cy0 = -260 + r() * 260, a0 = r() * TAU, L = 50 + r() * 60, pts = [];
        for (let q = 0; q <= 8; q++) { const v = q / 8; pts.push([cx0 + Math.cos(a0) * L * (v - 0.5) * 2 + Math.sin(v * 9 + k) * 14, cy0 + Math.sin(a0) * L * (v - 0.5) * 2 + Math.cos(v * 9 + k) * 14]); }
        for (const [cc, lw, dy] of [[col(mix(bc, '#401020', 0.45), 0.5), 7, 0], [col(mix(bc, '#ffffff', 0.35), 0.4), 4, -6]]) { ctx.strokeStyle = cc; ctx.lineWidth = lw; ctx.beginPath(); pts.forEach(([x_, y_], i) => i ? ctx.lineTo(x_, y_ + dy) : ctx.moveTo(x_, y_ + dy)); ctx.stroke(); } }
    ctx.fillStyle = rg(ctx, -60, -200, 10, 220, [[0, 'rgba(255,255,255,0.18)'], [1, 'rgba(255,255,255,0)']]); ctx.fillRect(-260, -300, 460, 330);
    ctx.restore();
    // where the mercury settles: a grey bloom, and misfiring sparks
    if (tox > 0.01) { const r2 = rngFrom(31); for (let k = 0; k < 60; k++) { const a = r2() * TAU, d = Math.sqrt(r2()), px = -30 + Math.cos(a) * 190 * d, py = -130 + Math.sin(a) * 135 * d; if (r2() < tox) mhHgDot(ctx, px, py, 4 + r2() * 4, 0.8 * clamp(tox * 1.5 - r2() * 0.5)); } }
    if (fire > 0.01) { const r3 = rngFrom(Math.floor(t * 12) + 77); for (let k = 0; k < 5; k++) { const px = -200 + r3() * 340, py = -240 + r3() * 220; ctx.strokeStyle = `rgba(255,120,90,${0.8 * fire})`; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(px, py); for (let q = 0; q < 4; q++) ctx.lineTo(px + (r3() - 0.5) * 90, py + (r3() - 0.5) * 90); ctx.stroke(); glow(ctx, px, py, 40, '#ff6a50', 0.5 * fire); } }
    // the spinal cord and a nerve to the arm
    ctx.strokeStyle = 'rgba(250,230,160,0.55)'; ctx.lineWidth = 10; ctx.beginPath(); ctx.moveTo(-45, 320); ctx.lineTo(-60, 660); ctx.stroke();
    ctx.restore();
    ctx.restore();
}
// ---------------------------------------------------------------- the spoon (bowl at the origin, handle to -x)
function mhSpoon(ctx, x, y, s, rot, soup = 0) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
    ctx.fillStyle = lg(ctx, 0, -8, 0, 8, [[0, '#f0f0f0'], [0.5, '#a8a8b0'], [1, '#606068']]); ctx.beginPath(); ctx.moveTo(-36, -6); ctx.lineTo(-250, -9); ctx.quadraticCurveTo(-262, 0, -250, 9); ctx.lineTo(-36, 6); ctx.closePath(); ctx.fill();
    ctx.fillStyle = rg(ctx, -6, -8, 2, 46, [[0, '#ffffff'], [0.6, '#b8b8c0'], [1, '#585860']]); ctx.beginPath(); ctx.ellipse(0, 0, 44, 30, 0, 0, TAU); ctx.fill(); ctx.strokeStyle = '#3a3a40'; ctx.lineWidth = 2; ctx.stroke();
    if (soup > 0.02) { ctx.fillStyle = col('#c88a3a', 0.9); ctx.beginPath(); ctx.ellipse(2, 2, 36 * soup, 22 * soup, 0, 0, TAU); ctx.fill(); ctx.fillStyle = 'rgba(255,240,200,0.6)'; ellipse(ctx, -8, -4, 10 * soup, 4 * soup); ctx.fill(); }
    ctx.restore();
}
// a soup bowl seen from the front-above
function mhBowl(ctx, x, y, s, t, o = {}) {
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    ctx.fillStyle = 'rgba(0,0,0,0.3)'; ellipse(ctx, 0, 70, 190, 34); ctx.fill();
    ctx.fillStyle = lg(ctx, -170, 0, 170, 0, [[0, '#b8b0a0'], [0.4, '#f4eee0'], [1, '#8a8478']]); ctx.beginPath(); ctx.moveTo(-170, 0); ctx.quadraticCurveTo(-150, 90, 0, 92); ctx.quadraticCurveTo(150, 90, 170, 0); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#f8f2e4'; ellipse(ctx, 0, 0, 170, 44); ctx.fill(); ctx.strokeStyle = '#4a6a8a'; ctx.lineWidth = 4; ctx.beginPath(); ctx.ellipse(0, 0, 160, 40, 0, 0, TAU); ctx.stroke();
    ctx.fillStyle = rg(ctx, -30, 0, 10, 150, [[0, '#e0a050'], [1, '#a8682a']]); ellipse(ctx, 0, 6, 146, 32); ctx.fill();
    if (o.ripple) { ctx.strokeStyle = `rgba(255,230,180,${0.5 * o.ripple})`; ctx.lineWidth = 2; for (let k = 1; k <= 3; k++) { const rr = ((t * 2 + k / 3) % 1); ctx.beginPath(); ctx.ellipse(o.rx || 20, 8, 120 * rr, 26 * rr, 0, 0, TAU); ctx.stroke(); } }
    mhSteam(ctx, 0, -10, t, 0.3, 4, 120, 200);
    ctx.restore();
}
// ---------------------------------------------------------------- the 1941 newspaper
function mhNewspaper(ctx, x, y, s, rot, t, o = {}) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
    const w = 760, h = 1000; ctx.fillStyle = 'rgba(0,0,0,0.35)'; ctx.fillRect(-w / 2 + 18, -h / 2 + 22, w, h);
    ctx.fillStyle = lg(ctx, -w / 2, -h / 2, w / 2, h / 2, [[0, '#efe4c8'], [0.6, '#e4d6b4'], [1, '#cdbb92']]); ctx.fillRect(-w / 2, -h / 2, w, h);
    ctx.fillStyle = '#1a140e'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.font = '700 74px Cinzel'; ctx.fillText('THE EVENING STAR', 0, -h / 2 + 76);
    ctx.fillRect(-w / 2 + 30, -h / 2 + 122, w - 60, 4); ctx.fillRect(-w / 2 + 30, -h / 2 + 160, w - 60, 2);
    ctx.font = '600 24px Inter'; ctx.fillText('DECEMBER 1941', 0, -h / 2 + 142);
    ctx.font = '900 84px Inter'; ctx.fillText('MERCURY', 0, -h / 2 + 250); ctx.fillText('BANNED IN', 0, -h / 2 + 340); ctx.fillText('HAT MAKING', 0, -h / 2 + 430);
    ctx.font = '700 32px Inter'; ctx.fillText('26 States End the Use of Quicksilver in Felt', 0, -h / 2 + 500);
    ctx.fillRect(-w / 2 + 30, -h / 2 + 530, w - 60, 2);
    // columns of body text (grey bars) and a photograph of a factory floor
    ctx.fillStyle = '#5a5044'; const r = rngFrom(5);
    for (let c = 0; c < 3; c++) for (let l = 0; l < 22; l++) { const lw = (w - 100) / 3 - 20, lx = -w / 2 + 40 + c * ((w - 100) / 3 + 10); if (c === 1 && l < 10) continue; ctx.fillRect(lx, -h / 2 + 560 + l * 19, lw * (l % 7 === 6 ? 0.5 + r() * 0.3 : 0.92 + r() * 0.08), 7); }
    const px = -w / 2 + 40 + (w - 100) / 3 + 10, py = -h / 2 + 552, pw = (w - 100) / 3 - 10, ph = 180;
    ctx.fillStyle = lg(ctx, 0, py, 0, py + ph, [[0, '#8a8070'], [1, '#3a342c']]); ctx.fillRect(px, py, pw, ph);
    ctx.fillStyle = '#2a241e'; for (let k = 0; k < 5; k++) { ctx.beginPath(); ellipse(ctx, px + 24 + k * 42, py + 110, 14, 16); ctx.fill(); ctx.fillRect(px + 14 + k * 42, py + 124, 22, 50); }
    // paper texture: fold line, foxing
    ctx.fillStyle = 'rgba(90,70,40,0.12)'; ctx.fillRect(-2, -h / 2, 4, h); for (let k = 0; k < 30; k++) { ctx.fillStyle = `rgba(140,100,50,${0.05 + r() * 0.07})`; ellipse(ctx, (r() - 0.5) * w, (r() - 0.5) * h, 10 + r() * 30, 8 + r() * 20); ctx.fill(); }
    ctx.restore();
}
