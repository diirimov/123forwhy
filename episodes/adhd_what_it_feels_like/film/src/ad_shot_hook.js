// ============================================================================
// WHAT ADHD FEELS LIKE · shot 1 "THE HOOK" 0.000 - 3.971, the title and the captions.
//   Extreme close-up of Theo in his bedroom. His eyes jump between thoughts that come out from behind his head in time
//   with the pluck tune (BM.t.pluck_X); each one is reflected in his pupils. The bell cascade (2.65) sends a wave round
//   all of them and his eyes chase it. Title "ADHD": one letter per spoken letter of the narration.
// ============================================================================
'use strict';
const HK = { x: 540, y: 1075, s: 2.3, T1: 3.971 };
// thoughts: [kind, t appear, angle on the ring (rad, 0 = right, clockwise on screen), ring radius factor, size, far 0/1]
const HK_TH = [
    ['notebook', 0.000, 128, 640, 1.0, 0], ['planet', 0.338, 962, 610, 1.0, 0], ['photo', 0.662, 112, 1160, 0.9, 0], ['rocket', 1.103, 972, 1170, 0.95, 0],
    ['staff', 1.324, 170, 1470, 0.9, 1], ['plane', 1.765, 930, 1455, 0.9, 1], ['door', 2.096, 104, 900, 0.8, 1], ['fish', 2.426, 980, 890, 0.85, 1]];
function hkThoughtPos(i, t) {
    const [, t0, hx, hy, , far] = HK_TH[i], u = t - t0, k = u < 0 ? 0 : backOut(clamp(u / 0.36), 1.7), a = Math.atan2(hy - (HK.y - 200), hx - HK.x);
    const sx = HK.x + Math.cos(a) * 120, sy = HK.y - 260 + Math.sin(a) * 120;   // born behind the head
    let x = lerp(sx, hx, k) + Math.sin(t * 0.9 + i * 1.7) * 9, y = lerp(sy, hy, k) + Math.sin(t * 1.6 + i * 2.3) * 12 * k;
    const out = easeIn(span(t, 3.66, 3.99), 2.2); x += Math.cos(a) * 700 * out; y += Math.sin(a) * 500 * out;   // flung outward into the cut
    return { x, y, k, u, far, a };
}
// which thought he looks at
function hkTarget(t) {
    if (t >= 2.647 && t < 3.5) { const n = BM.t.bell_Y.filter(e => e <= t && e >= 2.6).length; return [2, 0, 4, 6, 3, 7, 1, 5][Math.max(0, n - 1) % 8]; }   // the cascade: round the ring
    if (t >= 3.5) return -1;
    let j = 0; for (let i = 0; i < HK_TH.length; i++) if (t >= HK_TH[i][1] + 0.04) j = i; return j;
}
function hkGaze(t) {
    // saccade between successive targets: ~50 ms jump with a small overshoot, then hold with micro-drift
    const tgt = tt => { const j = hkTarget(tt); if (j < 0) return [0.02, -0.06]; const p = hkThoughtPos(j, Math.max(tt, HK_TH[j][1] + 0.3)); return [clamp((p.x - HK.x) / 470, -1, 1), clamp((p.y - HK.y) / 520, -1, 0.75)]; };
    let tc = 0; for (let k = 1; k <= 40; k++) { const tb = t - k / 120; if (tb < 0 || hkTarget(tb) !== hkTarget(t)) { tc = tb + 1 / 120; break; } }
    const cur = tgt(t), prev = tc > 0.01 ? tgt(tc - 0.02) : [0, 0], u = clamp((t - tc) / 0.055), e = easeOut(u, 3) + Math.sin(u * Math.PI) * 0.1;
    return [lerp(prev[0], cur[0], e) + fbm(t * 5, 3) * 0.03 - 0.015, lerp(prev[1], cur[1], e) + fbm(t * 5, 8) * 0.03 - 0.015, u < 1];
}
const hkActor = csActor(csKeys([
    [0.0, { yaw: -0.16, pitch: -0.03, roll: -0.02, browUp: 0.5, wide: 0.35, smile: 0.08, jaw: 0.05 }], [0.3, { yaw: -0.14 }, 'o'],
    [0.5, { yaw: 0.16, roll: 0.03, browUpR: 0.5, browUpL: 0 }, 'b'], [0.8, { yaw: -0.15, roll: -0.03, browUpL: 0.5, browUpR: 0, smile: 0.2 }, 'b'],
    [1.25, { yaw: 0.14, roll: 0.02, pitch: -0.02, browUp: 0.65, jaw: 0.1 }, 'b'], [1.5, { yaw: -0.13, pitch: 0.05, browUp: 0.3, browInL: 0.3 }, 'b'],
    [1.95, { yaw: 0.1, pitch: -0.07, roll: 0.03, browUp: 0.7, smile: 0.3 }, 'b'], [2.3, { yaw: -0.14, pitch: -0.02, roll: -0.03 }, 'b'], [2.6, { yaw: 0.1, pitch: 0.04, browUp: 0.5 }, 'b'],
    [2.9, { yaw: -0.07, pitch: -0.05, roll: 0.02, wide: 0.6, browUp: 0.8, jaw: 0.16, smile: 0.25 }, 'io'], [3.2, { yaw: 0.08, pitch: 0.03, roll: -0.02 }, 'io'], [3.5, { yaw: -0.03, pitch: -0.02, roll: 0 }, 'io'],
    [3.62, { yaw: 0.0, pitch: 0.0, wide: 0.2, browUp: 0.25, browIn: 0.0, smile: 0.32, jaw: 0.04, cheek: 0.3 }, 'o'], [3.97, { yaw: 0.02, smile: 0.36 }, 'io']]),
    { blinks: [[0.98, 0.13, 1], [2.52, 0.12, 0.6], [3.52, 0.15, 1]], breath: { rate: 22, amp: 1 }, drift: 0.008, lag: 1.3, seed: 4 });

// ---------------------------------------------------------------- the room (far, out of focus; painted once)
function hkRoomPaint(x) {
    x.fillStyle = lgr(x, 0, 0, W, H, [[0, '#2f6a70'], [0.45, '#3a6f72'], [1, '#27474f']]); x.fillRect(0, 0, W, H);
    // window, screen right: amber morning through a half-drawn curtain
    x.fillStyle = '#17333a'; x.fillRect(700, 120, 440, 900);
    x.fillStyle = lgr(x, 0, 140, 0, 1000, [[0, '#fff0c4'], [0.5, '#ffc97a'], [1, '#ff9d58']]); x.fillRect(724, 144, 392, 852);
    x.fillStyle = '#ffe9b8'; ellipse(x, 960, 420, 120, 120); x.fill();
    x.fillStyle = '#2c5a54'; x.beginPath(); x.moveTo(724, 996); x.quadraticCurveTo(820, 820, 900, 900); x.quadraticCurveTo(1000, 760, 1116, 860); x.lineTo(1116, 996); x.fill();   // tree line
    x.strokeStyle = '#17333a'; x.lineWidth = 16; x.beginPath(); x.moveTo(920, 144); x.lineTo(920, 996); x.moveTo(724, 560); x.lineTo(1116, 560); x.stroke();
    x.fillStyle = lgr(x, 640, 0, 800, 0, [[0, '#c56a3e'], [0.5, '#e8935a'], [1, '#b85a34']]); x.beginPath(); x.moveTo(650, 90); x.lineTo(800, 90); x.quadraticCurveTo(760, 600, 790, 1080); x.lineTo(660, 1080); x.fill();
    // shelf with books, a globe, a trophy; posters; string lights
    x.fillStyle = '#5a3a2a'; x.fillRect(30, 520, 520, 26); x.fillRect(30, 260, 400, 22);
    const r = rngFrom(12); let bx = 50; for (let i = 0; i < 13; i++) { const bw = 22 + r() * 22, bh = 120 + r() * 80; x.fillStyle = ['#d8683a', '#3aa0a8', '#e8c15a', '#7a58c8', '#e8e0d0', '#2c4a8a'][i % 6]; x.fillRect(bx, 520 - bh, bw, bh); bx += bw + 3; }
    x.fillStyle = '#3aa0c8'; ellipse(x, 480, 450, 56, 56); x.fill(); x.fillStyle = '#e8c15a'; x.fillRect(90, 180, 50, 80); ellipse(x, 115, 170, 40, 30); x.fill();
    x.fillStyle = '#7a58c8'; x.fillRect(200, 150, 60, 110); x.fillStyle = '#e8935a'; x.fillRect(280, 170, 90, 90);
    x.fillStyle = '#1c2a5a'; x.fillRect(60, 640, 300, 420); x.fillStyle = '#ffb45a'; ellipse(x, 210, 800, 70, 70); x.fill(); x.fillStyle = '#8a4dff'; ellipse(x, 150, 940, 34, 34); x.fill();   // space poster
    x.fillStyle = '#e8e0d0'; x.fillRect(400, 660, 220, 300); x.fillStyle = '#d8453a'; x.fillRect(420, 690, 180, 120);
    for (let i = 0; i < 16; i++) { const lx = 20 + i * 70, ly = 70 + Math.sin(i * 0.9) * 34; x.fillStyle = ['#ffd27a', '#7ff0ff', '#ff9a6a', '#c9a2ff'][i % 4]; ellipse(x, lx, ly, 15, 15); x.fill(); }
    // bed corner and a desk lamp glow low in the frame
    x.fillStyle = '#254a66'; x.beginPath(); x.moveTo(0, 1500); x.quadraticCurveTo(300, 1380, 620, 1520); x.lineTo(620, 1920); x.lineTo(0, 1920); x.fill();
    x.fillStyle = '#e8e0d0'; x.beginPath(); x.ellipse(170, 1470, 190, 80, -0.1, 0, TAU); x.fill();
    x.fillStyle = '#4a2e22'; x.fillRect(700, 1380, 380, 540); x.fillStyle = '#ffd08a'; ellipse(x, 900, 1300, 90, 60); x.fill();
}
let HK_ROOM = null;
function hkRoom() {
    if (HK_ROOM) return HK_ROOM;
    const a = mkCanvas(W / 2, H / 2), ax = a.getContext('2d'); ax.scale(0.5, 0.5); hkRoomPaint(ax);
    HK_ROOM = mkCanvas(W / 2, H / 2); const bx = HK_ROOM.getContext('2d'); bx.filter = 'blur(9px)'; bx.drawImage(a, -20, -20, W / 2 + 40, H / 2 + 40); bx.filter = 'none';
    return HK_ROOM;
}

// ---------------------------------------------------------------- the thoughts (each a small illustration)
function hkPhoto(ctx, t) {   // a childhood memory: a polaroid of a kid flying a red kite at sunset
    ctx.fillStyle = 'rgba(0,0,0,0.3)'; ctx.fillRect(-98, -112, 204, 244); ctx.fillStyle = '#fbf6ea'; ctx.fillRect(-104, -120, 208, 244); ctx.strokeStyle = csA(CS_INK, 0.8); ctx.lineWidth = 3; ctx.strokeRect(-104, -120, 208, 244);
    ctx.save(); ctx.beginPath(); ctx.rect(-90, -106, 180, 176); ctx.clip();
    ctx.fillStyle = lgr(ctx, 0, -106, 0, 70, [[0, '#ff8a5a'], [0.5, '#ffc46a'], [1, '#ffe9a8']]); ctx.fillRect(-90, -106, 180, 176);
    ctx.fillStyle = '#fff2c0'; ellipse(ctx, 40, 10, 26, 26); ctx.fill();
    ctx.fillStyle = '#5a8a4a'; ctx.beginPath(); ctx.moveTo(-90, 40); ctx.quadraticCurveTo(-20, 0, 90, 46); ctx.lineTo(90, 70); ctx.lineTo(-90, 70); ctx.fill();
    ctx.fillStyle = '#2a3a2a'; ellipse(ctx, -46, 6, 9, 9); ctx.fill(); ctx.fillRect(-53, 14, 14, 26); ctx.strokeStyle = '#2a3a2a'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(-42, 20); ctx.lineTo(-28, 4); ctx.stroke();
    const kx = 30 + Math.sin(t * 2.2) * 10, ky = -70 + Math.cos(t * 1.7) * 6; ctx.strokeStyle = 'rgba(60,40,30,0.7)'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(-28, 4); ctx.quadraticCurveTo(0, -20, kx, ky); ctx.stroke();
    ctx.fillStyle = '#e8352a'; ctx.beginPath(); ctx.moveTo(kx, ky - 22); ctx.lineTo(kx + 15, ky); ctx.lineTo(kx, ky + 26); ctx.lineTo(kx - 15, ky); ctx.closePath(); ctx.fill(); ctx.strokeStyle = CS_INK; ctx.lineWidth = 2; ctx.stroke();
    ctx.restore();
}
function hkRocket(ctx, t) {
    const fl = 0.7 + 0.3 * Math.sin(t * 31);
    ctx.fillStyle = rgr(ctx, 0, 96, 2, 70, [[0, 'rgba(255,240,180,0.95)'], [0.4, 'rgba(255,150,60,0.7)'], [1, 'rgba(255,90,40,0)']]); ctx.beginPath(); ctx.moveTo(-22, 66); ctx.quadraticCurveTo(0, 80 + 110 * fl, 22, 66); ctx.fill();
    for (const sd of [-1, 1]) { ctx.beginPath(); ctx.moveTo(sd * 30, 20); ctx.quadraticCurveTo(sd * 66, 50, sd * 60, 92); ctx.lineTo(sd * 28, 64); ctx.closePath(); ctx.fillStyle = '#ff7a3c'; ctx.fill(); ctx.strokeStyle = CS_INK; ctx.lineWidth = 4; ctx.stroke(); }
    ctx.beginPath(); ctx.moveTo(0, -104); ctx.bezierCurveTo(46, -58, 42, 30, 30, 70); ctx.lineTo(-30, 70); ctx.bezierCurveTo(-42, 30, -46, -58, 0, -104); ctx.closePath();
    ctx.fillStyle = lgr(ctx, -40, 0, 40, 0, [[0, '#cfd6e2'], [0.4, '#fbf6ea'], [1, '#aab4c8']]); ctx.fill(); ctx.strokeStyle = CS_INK; ctx.lineWidth = 4.5; ctx.stroke();
    ctx.save(); ctx.clip(); ctx.fillStyle = '#ff7a3c'; ctx.fillRect(-50, -110, 100, 46); ctx.fillStyle = '#3a8f8a'; ctx.fillRect(-50, 40, 100, 12); ctx.restore();
    ctx.fillStyle = rgr(ctx, -5, -24, 2, 22, [[0, '#d8f6ff'], [1, '#3a9ad8']]); ellipse(ctx, 0, -18, 19, 19); ctx.fill(); ctx.strokeStyle = CS_INK; ctx.lineWidth = 4; ctx.stroke();
}
function hkStaff(ctx, t, ping) {   // a ribbon of music: five lines flowing in a wave, note heads riding it
    ctx.lineCap = 'round'; const yAt = (x, k) => Math.sin(x * 0.02 + t * 2.2) * 22 + (k - 2) * 15 + x * 0.12;
    for (let k = 0; k < 5; k++) { ctx.strokeStyle = col('#bfefff', 0.85); ctx.lineWidth = 3; ctx.beginPath(); for (let x = -130; x <= 130; x += 10) { const y = yAt(x, k); x === -130 ? ctx.moveTo(x, y) : ctx.lineTo(x, y); } ctx.stroke(); }
    [[-96, 3, '#ffb45a'], [-48, 1, '#ff8a3c'], [0, 2.5, '#c9a2ff'], [50, 0, '#7ff0ff'], [100, 1.5, '#ffb45a']].forEach(([x, k, c], i) => { const y = yAt(x, k), up = Math.max(0, Math.sin(t * 7.1 - i * 1.1)) * 6 * (0.4 + ping);
        ctx.save(); ctx.translate(x, y - up); ctx.rotate(-0.35); ctx.fillStyle = c; ellipse(ctx, 0, 0, 15, 11); ctx.fill(); ctx.strokeStyle = CS_INK; ctx.lineWidth = 3; ctx.stroke(); ctx.restore();
        ctx.strokeStyle = c; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(x + 12, y - up - 4); ctx.lineTo(x + 12, y - up - 62); ctx.stroke(); if (i % 2) { ctx.beginPath(); ctx.moveTo(x + 12, y - up - 62); ctx.quadraticCurveTo(x + 36, y - up - 50, x + 30, y - up - 28); ctx.stroke(); } });
}
function hkPlane(ctx, t) {   // a paper plane folded from a homework sheet
    ctx.lineJoin = 'round';
    ctx.beginPath(); ctx.moveTo(-110, 30); ctx.lineTo(110, -40); ctx.lineTo(-20, 54); ctx.closePath(); ctx.fillStyle = '#d8d0bc'; ctx.fill(); ctx.strokeStyle = CS_INK; ctx.lineWidth = 4; ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-110, 30); ctx.lineTo(110, -40); ctx.lineTo(-60, -34); ctx.closePath(); ctx.fillStyle = '#fffaf0'; ctx.fill(); ctx.stroke();
    ctx.save(); ctx.clip(); ctx.strokeStyle = 'rgba(90,140,200,0.5)'; ctx.lineWidth = 2; for (let i = 0; i < 7; i++) { ctx.beginPath(); ctx.moveTo(-110, -30 + i * 11); ctx.lineTo(110, -60 + i * 11); ctx.stroke(); } ctx.strokeStyle = '#2a4aa8'; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(-70, -16); ctx.lineTo(-10, -22); ctx.moveTo(-60, -4); ctx.lineTo(10, -12); ctx.stroke(); ctx.restore();
    ctx.beginPath(); ctx.moveTo(-20, 54); ctx.lineTo(110, -40); ctx.lineTo(-34, 22); ctx.closePath(); ctx.fillStyle = '#b8b0a0'; ctx.fill(); ctx.stroke();
}
function hkDoor(ctx, t) {   // an imagined door standing open onto a night sky
    ctx.fillStyle = rgr(ctx, 10, 0, 10, 190, [[0, 'rgba(140,110,255,0.5)'], [1, 'rgba(140,110,255,0)']]); ctx.fillRect(-200, -200, 400, 400);
    ctx.beginPath(); ctx.rect(-62, -118, 124, 236); ctx.fillStyle = lgr(ctx, 0, -118, 0, 118, [[0, '#1a1c6a'], [0.6, '#5a34c8'], [1, '#ff8a5a']]); ctx.fill();
    ctx.save(); ctx.clip(); const r = rngFrom(5); for (let i = 0; i < 26; i++) { ctx.fillStyle = col('#ffffff', 0.5 + 0.5 * Math.sin(t * 3 + i)); ellipse(ctx, -60 + r() * 120, -116 + r() * 170, 1 + r() * 2.2, 1 + r() * 2.2); ctx.fill(); } ctx.fillStyle = '#fff2c8'; ellipse(ctx, 22, -60, 20, 20); ctx.fill(); ctx.fillStyle = '#5a34c8'; ellipse(ctx, 30, -66, 17, 17); ctx.fill(); ctx.restore();
    ctx.strokeStyle = '#f2e6d0'; ctx.lineWidth = 12; ctx.strokeRect(-62, -118, 124, 236); ctx.strokeStyle = CS_INK; ctx.lineWidth = 3; ctx.strokeRect(-69, -125, 138, 250);
    ctx.beginPath(); ctx.moveTo(-62, -118); ctx.lineTo(-128, -96); ctx.lineTo(-128, 140); ctx.lineTo(-62, 118); ctx.closePath(); ctx.fillStyle = lgr(ctx, -128, 0, -62, 0, [[0, '#b85a34'], [1, '#e8935a']]); ctx.fill(); ctx.strokeStyle = CS_INK; ctx.lineWidth = 4; ctx.stroke();
    ctx.fillStyle = '#ffd27a'; ellipse(ctx, -76, 18, 7, 7); ctx.fill();
}
function hkFish(ctx, t) {   // a goldfish he once had, still swimming in its bowl
    ctx.beginPath(); ctx.ellipse(0, 6, 96, 90, 0, -2.5, -0.64, true); ctx.closePath(); ctx.fillStyle = 'rgba(170,230,255,0.24)'; ctx.fill();
    ctx.save(); ctx.clip(); ctx.fillStyle = lgr(ctx, 0, -40, 0, 96, [[0, 'rgba(70,200,235,0.75)'], [1, 'rgba(30,110,190,0.85)']]); ctx.fillRect(-100, -34, 200, 140);
    ctx.strokeStyle = 'rgba(255,255,255,0.7)'; ctx.lineWidth = 3; ctx.beginPath(); for (let x = -100; x <= 100; x += 10) ctx.lineTo(x, -34 + Math.sin(x * 0.08 + t * 4) * 3); ctx.stroke();
    ctx.strokeStyle = '#3a8a4a'; ctx.lineWidth = 6; ctx.lineCap = 'round'; for (const px of [-50, -36]) { ctx.beginPath(); ctx.moveTo(px, 96); ctx.quadraticCurveTo(px + Math.sin(t * 2 + px) * 12, 50, px + 6, 14); ctx.stroke(); }
    const fx = Math.sin(t * 1.5) * 34, dir = Math.cos(t * 1.5) > 0 ? 1 : -1, fy = 34 + Math.sin(t * 2.3) * 8;
    ctx.save(); ctx.translate(fx, fy); ctx.scale(dir, 1); ctx.fillStyle = '#ff8a2c'; ctx.beginPath(); ctx.moveTo(-22, 0); ctx.lineTo(-46, -16 + Math.sin(t * 12) * 5); ctx.lineTo(-46, 16 + Math.sin(t * 12) * 5); ctx.closePath(); ctx.fill(); ellipse(ctx, 0, 0, 26, 15); ctx.fill(); ctx.strokeStyle = CS_INK; ctx.lineWidth = 2.5; ctx.stroke(); ctx.fillStyle = '#fff'; ellipse(ctx, 13, -3, 5, 5); ctx.fill(); ctx.fillStyle = '#111'; ellipse(ctx, 14, -3, 2.4, 2.4); ctx.fill(); ctx.restore();
    ctx.restore();
    ctx.beginPath(); ctx.ellipse(0, 6, 96, 90, 0, -2.5, -0.64, true); ctx.strokeStyle = CS_INK; ctx.lineWidth = 4.5; ctx.stroke(); ctx.strokeStyle = 'rgba(255,255,255,0.7)'; ctx.lineWidth = 5; ctx.beginPath(); ctx.arc(0, 6, 78, 2.5, 3.3); ctx.stroke();
}
function hkThought(ctx, i, t) {
    const [kind, t0, , , sz] = HK_TH[i], p = hkThoughtPos(i, t); if (p.u < 0) return;
    const ping = Math.max(pulse(BM.t.pluck_X, t, 0.11) * (hkTarget(t) === i ? 1 : 0.25), t >= 2.6 && hkTarget(t) === i ? pulse(BM.t.bell_Y, t, 0.13) : 0, Math.exp(-p.u / 0.14));
    const s = sz * lerp(0.25, 1, p.k) * (1 + 0.13 * ping), rot = Math.sin(t * 1.1 + i * 1.9) * 0.1 + [-0.16, 0, 0.14, 0.55, -0.08, -0.3, 0.06, 0][i];
    ctx.save(); ctx.translate(p.x, p.y);
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; const gc = ['#ffc878', '#a070ff', '#ffb45a', '#ff9a5a', '#7ff0ff', '#bfe6ff', '#a070ff', '#58d8ff'][i]; ctx.fillStyle = rgr(ctx, 0, 0, 30, 230 * s, [[0, col(gc, 0.3 + 0.35 * ping)], [1, col(gc, 0)]]); ctx.fillRect(-260, -260, 520, 520); ctx.restore();
    ctx.rotate(rot); ctx.scale(s, s); ctx.globalAlpha = clamp(p.u / 0.07);
    if (kind === 'notebook') adNotebook(ctx, 0, 0, 0.36, 0, { shadow: 0 });
    else if (kind === 'planet') adPlanet(ctx, 0, 0, 76, t, { glow: 0, spin: 0.5 });
    else if (kind === 'photo') hkPhoto(ctx, t); else if (kind === 'rocket') hkRocket(ctx, t); else if (kind === 'staff') hkStaff(ctx, t, ping);
    else if (kind === 'plane') hkPlane(ctx, t); else if (kind === 'door') hkDoor(ctx, t); else hkFish(ctx, t);
    ctx.restore();
}
// a luminous thread from the temple to a thought
function hkThread(ctx, i, t) {
    const p = hkThoughtPos(i, t); if (p.u < 0) return;
    const sx = HK.x + Math.cos(p.a) * 300, sy = HK.y - 300 + Math.sin(p.a) * 330, a = (0.16 + 0.5 * Math.exp(-p.u / 0.25) + (hkTarget(t) === i ? 0.3 : 0)) * (1 - span(t, 3.6, 3.9));
    const mx = (sx + p.x) / 2 + Math.sin(t * 2 + i) * 26, my = (sy + p.y) / 2 - 60;
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.lineCap = 'round';
    for (const [w, k] of [[10, 0.25], [3, 1]]) { ctx.strokeStyle = col(['#ffc878', '#c9a2ff', '#ffb45a', '#ff9a5a', '#7ff0ff', '#bfe6ff', '#c9a2ff', '#58d8ff'][i], a * k); ctx.lineWidth = w; ctx.beginPath(); ctx.moveTo(sx, sy); ctx.quadraticCurveTo(mx, my, p.x, p.y); ctx.stroke(); }
    const u = (t * 1.6 + i * 0.37) % 1, bx = (1 - u) * (1 - u) * sx + 2 * (1 - u) * u * mx + u * u * p.x, by = (1 - u) * (1 - u) * sy + 2 * (1 - u) * u * my + u * u * p.y; ctx.fillStyle = col('#ffffff', a * 1.4); ellipse(ctx, bx, by, 4.5, 4.5); ctx.fill();
    ctx.restore();
}
// what he is looking at, mirrored in the pupil (eye-local units)
function hkRefl(t) {
    return (ctx, sd, lx, ly, pr, ir) => {
        const j = hkTarget(t); ctx.save(); ctx.globalCompositeOperation = 'lighter';
        const c = j < 0 ? '#ffd9a0' : ['#ffe2b0', '#b48cff', '#ffb45a', '#ff9a5a', '#7ff0ff', '#e6f2ff', '#a070ff', '#58d8ff'][j];
        ctx.fillStyle = rgr(ctx, lx, ly + 2, 1, ir, [[0, col(c, 0.26)], [1, col(c, 0)]]); ellipse(ctx, lx, ly, ir, ir); ctx.fill(); ctx.restore();
        if (j < 0) return;
        ctx.save(); ctx.translate(lx - 0.6, ly + 0.8); ctx.beginPath(); ctx.arc(0, 0, pr * 0.98, 0, TAU); ctx.clip(); ctx.scale(-1, 1);
        const k = HK_TH[j][0];
        if (k === 'planet') adPlanet(ctx, 0, 0, 2.5, t, { glow: 0, moon: 0 });
        else if (k === 'notebook') { ctx.rotate(-0.2); ctx.fillStyle = '#fff6e0'; ctx.fillRect(-4, -2.7, 3.8, 5.4); ctx.fillRect(0.2, -2.7, 3.8, 5.4); ctx.fillStyle = '#ff9a3c'; ctx.fillRect(1.4, -2, 2, 1.5); }
        else { ctx.fillStyle = col(c, 0.95); ellipse(ctx, 0, 0, 2.6, 3.2, 0.3); ctx.fill(); ctx.fillStyle = col('#ffffff', 0.8); ellipse(ctx, -0.6, -0.8, 1, 1.2); ctx.fill(); }
        ctx.restore();
    };
}

shot(0, HK.T1, (ctx, u, t) => {
    const push = easeOut(t / 4, 1.6), cam = { x: Math.sin(t * 0.8) * 5, y: -10 * push, z: 1 + 0.07 * push + 0.2 * easeIn(span(t, 3.72, 3.99), 2), r: Math.sin(t * 0.7) * 0.004 };
    const ex = hkActor(t), [gx, gy] = hkGaze(t);
    ex.lookX = gx * 0.95; ex.lookY = gy * 0.9; ex.yaw = (ex.yaw || 0) * 0.55 + gx * 0.1; ex.pitch = (ex.pitch || 0) + gy * 0.035;
    ex.pupil = 0.25 + 0.5 * pulse(BM.t.pluck_X, t, 0.2); ex.wind = 0.12 + 0.14 * pulse(BM.kicks, t, 0.2);
    layer(ctx, cam, 0.35, () => { ctx.drawImage(hkRoom(), -60, -60, W + 120, H + 120);
        csShafts(ctx, t, [{ x0: 1100, y0: 200, x1: 160, y1: 1500, w0: 90, w1: 330, a: 0.34, col: '#ffd9a0' }, { x0: 1120, y0: 520, x1: 300, y1: 1900, w0: 70, w1: 280, a: 0.22, col: '#ffc88a', ph: 2 }]);
        csDust(ctx, t, { x: 0, y: 200, w: W, h: 1500, n: 70, seed: 3, a: 0.5, size: 2.6, lit: (x, y) => clamp(1.2 - Math.abs((x - 1100) * 0.8 + (y - 200) * 0.58) / 420) }); });
    // thoughts behind him: far ones (soft), threads, near ones
    const born = i => t - HK_TH[i][1] < 0.2;
    layer(ctx, cam, 0.9, () => { HK_TH.forEach((th, i) => hkThread(ctx, i, t)); HK_TH.forEach((th, i) => { if (born(i)) hkThought(ctx, i, t); }); });
    layer(ctx, cam, 1, () => {
        window.AD_REFL = hkRefl(t);
        csFig(ctx, HK.x, HK.y, HK.s, CS_PERS.theo, ex, CS_LT.amber, t, { outfit: 'hoodie', t });
        window.AD_REFL = null;
        // the colour of the thought he is on, washing over the shadow side of his face and hair
        const j = hkTarget(t); if (j >= 0) { const p = hkThoughtPos(j, t), c = ['#ffc878', '#a070ff', '#ffb45a', '#ff9a5a', '#7ff0ff', '#bfe6ff', '#a070ff', '#58d8ff'][j]; ctx.save(); ctx.globalCompositeOperation = 'soft-light'; ctx.fillStyle = rgr(ctx, p.x, p.y, 40, 640, [[0, col(c, 0.4)], [1, col(c, 0)]]); ctx.fillRect(0, 0, W, H); ctx.restore(); }
    });
    layer(ctx, cam, 1.12, () => { HK_TH.forEach((th, i) => { if (!born(i) && th[5]) hkThought(ctx, i, t); }); });
    layer(ctx, cam, 1.25, () => { HK_TH.forEach((th, i) => { if (!born(i) && !th[5]) hkThought(ctx, i, t); }); });
    // foreground: out-of-focus dust and two warm bokeh near the lens
    layer(ctx, cam, 1.5, () => csBokeh(ctx, t, { x: -100, y: 1250, w: W + 200, h: 700, n: 9, r: 90, a: 0.16, cols: ['#ffc878', '#7fe0e8', '#ffb45a'], seed: 21 }));
}, { post: { bloom: t => 0.3 + 0.1 * pulse(BM.kicks, t, 0.18), grade: 'rgba(255,186,120,0.10)', vig: 0.62, grain: 0.05 } });

// ---------------------------------------------------------------- the title: one letter per spoken letter, never still
const HK_TITLE = { t0: [0.9, 1.07, 1.24, 1.41], out: 4.42, y: 232 };
function adTitle(ctx, t) {
    if (t < HK_TITLE.t0[0] - 0.02 || t > HK_TITLE.out + 0.25) return;
    const cols = ['#ff8a3c', '#3fe0ff', '#b48cff', '#ffc24a'], L = 'ADHD', size = 300;
    ctx.save(); ctx.font = `900 ${size}px Inter`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round';
    const ws = [...L].map(c => ctx.measureText(c).width), gap = -6, tot = ws.reduce((a, b) => a + b, 0) + gap * 3; let x = W / 2 - tot / 2;
    const outA = 1 - easeIn(span(t, HK_TITLE.out, HK_TITLE.out + 0.22), 2);
    const band = clamp((t - 0.88) / 0.2) * outA; ctx.fillStyle = lgr(ctx, 0, 30, 0, 440, [[0, `rgba(8,14,30,${0.62 * band})`], [0.7, `rgba(8,14,30,${0.4 * band})`], [1, 'rgba(8,14,30,0)']]); ctx.fillRect(0, 0, W, 440);
    [...L].forEach((ch, i) => {
        const u = t - HK_TITLE.t0[i], cx = x + ws[i] / 2; x += ws[i] + gap; if (u < 0) return;
        const pop = backOut(clamp(u / 0.2), 2.6), hop = pulse(BM.beats, t - i * BM.s16, 0.1), restless = Math.sin(t * (2.1 + i * 0.7) + i * 2) * 0.022 + [-0.035, 0.03, -0.02, 0.045][i];
        ctx.save(); ctx.translate(cx, HK_TITLE.y - hop * 20 + (1 - outA) * -60 * (i % 2 ? 1 : 1.4)); ctx.rotate(restless * pop + (1 - pop) * 0.3); ctx.scale(pop * (1 + hop * 0.05), pop * (1 + hop * 0.05)); ctx.globalAlpha = outA;
        for (let k = 9; k >= 1; k--) { ctx.fillStyle = csMix(cols[i], '#1a1030', 0.42); ctx.fillText(ch, k * 1.6, k * 2.4); }   // extrusion
        ctx.lineWidth = 20; ctx.strokeStyle = '#141024'; ctx.strokeText(ch, 0, 0);
        ctx.fillStyle = lgr(ctx, 0, -size * 0.4, 0, size * 0.4, [[0, '#fffdf4'], [0.55, '#fff2d6'], [1, csMix(cols[i], '#ffffff', 0.45)]]); ctx.fillText(ch, 0, 0);
        ctx.lineWidth = 5; ctx.strokeStyle = cols[i]; ctx.strokeText(ch, 0, 0);
        ctx.restore();
    });
    ctx.restore();
}
// captions: the single narration line, and the one text caption of the opening
function csCaptions() {
    cap(0.04, 3.0, ['This is what ADHD', 'can feel like.'], ['ADHD'], { y: 1712, hlCol: '#ffc24a', wordTimes: [[0.04, 0.26, 0.5, 0.9], [1.62, 1.86, 2.18]] });
    cap(9.6, 12.0, ['One thought leads', 'to another.'], ['another'], { y: 1560, hlCol: '#3fe0ff' });
}
