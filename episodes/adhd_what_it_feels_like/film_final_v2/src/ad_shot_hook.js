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
    ['notebook', 0.000, 112, 790, 0.82, 0], ['planet', 0.338, 962, 610, 1.0, 0], ['photo', 0.662, 118, 1190, 0.9, 0], ['rocket', 1.103, 972, 1170, 0.95, 0],
    ['staff', 1.324, 170, 1480, 0.95, 1], ['plane', 1.765, 930, 1455, 0.9, 1], ['door', 2.096, 950, 500, 0.62, 1], ['fish', 2.426, 985, 880, 0.85, 1]];
// V2: thoughts live in the space round his head. z: -1 behind him .. +1 toward the lens (they are drawn behind or in
// front of him accordingly, scaled and defocused by depth). Each has a life of its own after it is born:
//   the planet swings round the back of his head and comes out on the other side, the paper plane cuts across in front
//   of his chin (he flinches), the rocket launches, the photo tumbles, the ribbon of music slides across his chest.
function hkThoughtPos(i, t) {
    const [kind, t0, hx, hy, , far] = HK_TH[i], u = t - t0, k = u < 0 ? 0 : backOut(clamp(u / 0.36), 1.7), a = Math.atan2(hy - (HK.y - 200), hx - HK.x);
    const sx = HK.x + Math.cos(a) * 120, sy = HK.y - 260 + Math.sin(a) * 120;   // born behind the head
    // every thought drifts on its own path, at its own tempo, and breathes toward and away from the lens
    const f1 = 0.62 + 0.23 * ((i * 5) % 7) / 3, f2 = 1.05 + 0.3 * ((i * 3) % 5) / 2, sway = Math.sin(t * f1 + i * 1.7);
    let x = lerp(sx, hx, k) + (sway * 13 + Math.sin(t * f2 * 1.7 + i) * 4) * k, y = lerp(sy, hy, k) + (Math.sin(t * f2 + i * 2.3) * 14 + Math.cos(t * f1 * 0.6 + i * 4.1) * 7) * k;
    let z = lerp(-1, 0.42 + 0.42 * Math.sin(t * (0.7 + 0.12 * (i % 4)) + i * 2.1), clamp(u / 0.3)), rot = 0, flip = 1, gone = 0, blur = 0;
    if (kind === 'planet') { const o = smoother(span(t, 1.55, 3.05)), th = -0.2 - o * (Math.PI - 0.4);      // round the back of his head
        x = HK.x + Math.cos(th) * 420 * lerp(clamp(k), 1, o) + sway * 6 * (1 - o); y = lerp(lerp(sy, hy, k), 590, o) - Math.sin(o * Math.PI) * 70 + Math.sin(t * 1.6) * 10; z = u < 0.3 ? z : lerp(z, Math.sin(th) * 1.0 + 0.1, smoother(span(t, 1.5, 1.8))); }
    if (kind === 'plane') { const f = span(t, 2.74, 3.3), e = easeInOut(f, 1.6); if (f > 0) { x = lerp(hx, -260, e); y = lerp(hy, 1200, e) - Math.sin(e * Math.PI) * 70 + Math.sin(e * 9) * 12; z = 0.5 + Math.sin(e * Math.PI) * 0.75; rot = -0.5 * Math.sin(e * Math.PI) + 0.2 * Math.sin(e * 9); flip = -1; blur = Math.sin(e * Math.PI) * 3; if (f >= 1) gone = 1; } else { rot = Math.sin(t * 2.4) * 0.08; } }
    if (kind === 'rocket') { const l = easeIn(span(t, 3.28, 3.8), 2.4); y -= l * 1700; x += Math.sin(t * 30) * 3 * span(t, 3.1, 3.3) * (1 - l) - l * 60; rot = -0.06 * l; z = 0.6 + 0.3 * l; }
    if (kind === 'staff') { x += smoother(span(t, 1.6, 3.6)) * 190; z = 0.75; }
    if (kind === 'door') { z = -0.75; }
    if (kind === 'photo') { flip = Math.cos(0.75 * Math.sin(t * 1.35 + 1)); rot = 0.12 * Math.sin(t * 1.1 + 2); }
    if (kind === 'notebook') { rot = 0.07 * Math.sin(t * 1.3); z = 0.55 + 0.25 * Math.sin(t * 0.7); }
    const out = easeIn(span(t, 3.66, 3.99), 2.2); { const a2 = Math.atan2(y - (HK.y - 200), x - HK.x); x += Math.cos(a2) * 700 * out; y += Math.sin(a2) * 500 * out; z += out * 0.6; }   // flung outward into the cut
    if (kind === 'fish') { x += Math.sin(t * 1.15) * 16; rot = 0.1 * Math.sin(t * 1.15 + 1.2); }
    if (kind === 'door') { rot = 0.05 * Math.sin(t * 0.9); }
    blur = Math.max(blur, clamp((z - 0.72) * 5, 0, 1.6));   // very near the lens: slightly out of focus
    return { x, y, k, u, far, a, z, rot, flip, gone, blur, sc: 1 + 0.3 * z };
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
    [3.62, { yaw: 0.0, pitch: 0.0, wide: 0.15, browUp: 0.1, browUpR: 0.4, browIn: 0.0, smile: 0.2, smileL: 0.3, jaw: 0.04, cheek: 0.25 }, 'o'], [3.97, { yaw: 0.02, smile: 0.24, smileL: 0.36 }, 'io']]),
    { blinks: [[0.52, 0.1, 0.6], [0.98, 0.13, 1], [1.74, 0.11, 1], [2.34, 0.1, 0.55], [3.52, 0.16, 1]], breath: { rate: 24, amp: 1.25 }, drift: 0.008, lag: 1.3, seed: 4 });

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
const HK_GC = ['#ffc878', '#a070ff', '#ffb45a', '#ff9a5a', '#7ff0ff', '#bfe6ff', '#a070ff', '#58d8ff'];
function hkPageFlip(ctx, t, u) {   // a page of the notebook turning by itself; a pencil line being written on the next one
    const f = (u % 1.25) / 0.42, w = 176, h = 216; ctx.save(); ctx.lineJoin = 'round';
    const wr = clamp((u % 1.25) / 1.2); ctx.strokeStyle = '#2a4aa8'; ctx.lineWidth = 3; ctx.lineCap = 'round'; ctx.beginPath(); for (let k = 0; k <= 20 * wr; k++) { const xx = 24 + k * 6.4, yy = 62 + Math.sin(k * 1.9) * 4; k ? ctx.lineTo(xx, yy) : ctx.moveTo(xx, yy); } ctx.stroke();
    if (f < 1) { const ph = f * Math.PI, c = Math.cos(ph), lift = Math.sin(ph) * 26, x1 = w * c; ctx.beginPath(); ctx.moveTo(0, -h / 2); ctx.lineTo(x1, -h / 2 - lift); ctx.lineTo(x1, h / 2 - lift); ctx.lineTo(0, h / 2); ctx.closePath(); ctx.fillStyle = c > 0 ? '#fffaf0' : '#e9e2d2'; ctx.fill(); ctx.strokeStyle = csA(CS_INK, 0.8); ctx.lineWidth = 2.5; ctx.stroke();
        ctx.strokeStyle = 'rgba(90,140,200,0.45)'; ctx.lineWidth = 1.5; for (let k = 1; k < 8; k++) { const yy = -h / 2 + k * h / 8; ctx.beginPath(); ctx.moveTo(0, yy); ctx.lineTo(x1, yy - lift); ctx.stroke(); } }
    ctx.restore();
}
function hkThought(ctx, i, t) {
    const [kind, t0, , , sz] = HK_TH[i], p = hkThoughtPos(i, t); if (p.u < 0 || p.gone) return;
    const ping = Math.max(pulse(BM.t.pluck_X, t, 0.11) * (hkTarget(t) === i ? 1 : 0.25), t >= 2.6 && hkTarget(t) === i ? pulse(BM.t.bell_Y, t, 0.13) : 0, Math.exp(-p.u / 0.14));
    const s = sz * lerp(0.25, 1, p.k) * (1 + 0.13 * ping) * p.sc, rot = Math.sin(t * 1.1 + i * 1.9) * 0.06 + [-0.16, 0, 0.1, 0.3, -0.08, -0.3, 0.06, 0][i] + p.rot;
    const body = c => { c.save(); c.translate(p.x, p.y);
        c.save(); c.globalCompositeOperation = 'lighter'; const gc = HK_GC[i]; c.fillStyle = rgr(c, 0, 0, 30, 230 * s, [[0, col(gc, 0.3 + 0.35 * ping)], [1, col(gc, 0)]]); c.fillRect(-300, -300, 600, 600); c.restore();
        c.rotate(rot); c.scale(s * p.flip, s); c.globalAlpha = clamp(p.u / 0.07) * (p.z < -0.3 ? 0.9 : 1);
        if (kind === 'notebook') { adNotebook(c, 0, 0, 0.36, 0, { shadow: 0 }); hkPageFlip(c, t, p.u); }
        else if (kind === 'planet') adPlanet(c, 0, 0, 76, t, { glow: 0, spin: 0.9 });
        else if (kind === 'photo') hkPhoto(c, t); else if (kind === 'staff') hkStaff(c, t, ping);
        else if (kind === 'rocket') { const l = span(t, 3.2, 3.4); if (l > 0) { c.save(); c.globalCompositeOperation = 'lighter'; c.fillStyle = rgr(c, 0, 150, 4, 150, [[0, `rgba(255,220,150,${0.8 * l})`], [1, 'rgba(255,120,40,0)']]); c.beginPath(); c.moveTo(-34, 66); c.quadraticCurveTo(0, 90 + 520 * l, 34, 66); c.fill(); c.restore(); } hkRocket(c, t); }
        else if (kind === 'plane') hkPlane(c, t); else if (kind === 'door') hkDoor(c, t); else hkFish(c, t);
        c.restore(); };
    const bl = p.blur + (p.z < -0.3 ? 2.2 : 0);
    if (bl > 0.4) csAlphaGroup(ctx, 'hkT' + i, 1, body, `blur(${bl.toFixed(1)}px)`); else body(ctx);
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
    // the eyes lead and the head carries a share of every look, so the irises never have to go to their limits
    ex.lookX = gx * 0.78; ex.lookY = gy * 0.85; ex.yaw = (ex.yaw || 0) * 0.5 + gx * 0.17; ex.pitch = (ex.pitch || 0) + gy * 0.05;
    ex.pupil = 0.25 + 0.5 * pulse(BM.t.pluck_X, t, 0.2); ex.wind = 0.12 + 0.14 * pulse(BM.kicks, t, 0.2);
    // overwhelm builds: the brows knit, the shoulders creep up, the breath gets shallow; then it lets go
    const load = smoother(span(t, 0.6, 3.3)) * (1 - smoother(span(t, 3.45, 3.75)));
    ex.browIn = (ex.browIn || 0) + 0.3 * load; ex.browUp = (ex.browUp || 0) * (1 - 0.3 * load) + 0.22 * load; ex.sad = 0.3 * load; ex.browInL = (ex.browInL || 0) + 0.2 * load * Math.max(0, Math.sin(t * 2.1)); ex.squintR = 0.14 * load * Math.max(0, Math.sin(t * 1.7 + 1)); ex.tense = 0.5 * load;
    ex.shoulders = (ex.shoulders || 0) + 0.42 * load + 0.05 * pulse(BM.kicks, t, 0.12) * load; ex.shrugL = 0.12 * load * Math.sin(t * 1.9); ex.jaw = (ex.jaw || 0) + 0.1 * load;
    // the paper plane cuts across under his nose at ~3.0: he pulls back and blinks
    const fl = pulse(t, 3.0, 0.1), flS = adWobble(t, 2.94, 4, 8);
    ex.pitch -= 0.1 * fl; ex.blink = Math.max(ex.blink || 0, clamp(fl * 1.4)); ex.headDy = -14 * fl; ex.browUp = Math.max(ex.browUp || 0, fl);
    const yawNow = ex.yaw; ex.lean = yawNow * 0.07 - 0.015 * flS; ex.bodyDx = yawNow * 26; ex.bodyDy = -10 * fl + 5 * load; ex.squash = -0.012 * fl;
    const B = adBody(HK.x, HK.y, HK.s, ex);
    layer(ctx, cam, 0.35, () => { ctx.drawImage(hkRoom(), -60, -60, W + 120, H + 120);
        csShafts(ctx, t, [{ x0: 1100, y0: 200, x1: 160, y1: 1500, w0: 90, w1: 330, a: 0.34, col: '#ffd9a0' }, { x0: 1120, y0: 520, x1: 300, y1: 1900, w0: 70, w1: 280, a: 0.22, col: '#ffc88a', ph: 2 }]);
        csDust(ctx, t, { x: 0, y: 200, w: W, h: 1500, n: 70, seed: 3, a: 0.5, size: 2.6, lit: (x, y) => clamp(1.2 - Math.abs((x - 1100) * 0.8 + (y - 200) * 0.58) / 420) }); });
    const P = HK_TH.map((th, i) => hkThoughtPos(i, t)), order = HK_TH.map((th, i) => i).sort((a, b) => P[a].z - P[b].z);
    // behind him: threads, then every thought whose depth is behind his head
    layer(ctx, cam, 0.9, () => { HK_TH.forEach((th, i) => { if (!P[i].gone && HK_TH[i][0] !== 'plane') hkThread(ctx, i, t); }); order.forEach(i => { if (P[i].z < 0) hkThought(ctx, i, t); }); });
    layer(ctx, cam, 1, () => {
        csAlphaGroup(ctx, 'hkFig', 1, c => {
            window.AD_REFL = hkRefl(t);
            c.save(); B.apply(c); csFig(c, HK.x, HK.y, HK.s, CS_PERS.theo, ex, CS_LT.amber, t, { outfit: 'hoodie', t }); c.restore();
            window.AD_REFL = null;
            c.save(); c.globalCompositeOperation = 'source-atop';
            // every thought lights him from where it is; the nearest ones the most
            P.forEach((p, i) => { if (p.u < 0 || p.gone || HK_TH[i][0] === 'plane') return; const w = 0.42 * (0.16 + (hkTarget(t) === i ? 0.3 : 0) + 0.3 * Math.exp(-p.u / 0.2)) * clamp(0.6 + 0.5 * p.z, 0.25, 1.2); c.fillStyle = rgr(c, p.x, p.y, 30, 600, [[0, col(HK_GC[i], w)], [1, col(HK_GC[i], 0)]]); c.fillRect(p.x - 600, p.y - 600, 1200, 1200); });
            // and the ones in front of him throw soft shadows on him
            P.forEach((p, i) => { if (p.u < 0.3 || p.gone || p.z < 0.3) return; const r = 120 * HK_TH[i][4] * p.sc; c.fillStyle = rgr(c, p.x - 26, p.y + 44, r * 0.2, r * 1.25, [[0, `rgba(40,22,40,${0.2 + 0.16 * p.z})`], [1, 'rgba(40,22,40,0)']]); c.fillRect(p.x - 400, p.y - 400, 800, 800); });
            c.restore();
        }, 'blur(0px)');
    });
    // in front of him, far to near
    layer(ctx, cam, 1.12, () => { order.forEach(i => { if (P[i].z >= 0 && P[i].z < 0.6) hkThought(ctx, i, t); }); });
    layer(ctx, cam, 1.25, () => { order.forEach(i => { if (P[i].z >= 0.6) hkThought(ctx, i, t); }); });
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
    // ---- full film (15-62 s). All of these sit in the band y 1470..1660: shots keep faces and hands out of it while a caption is up.
    cap(16.3, 19.5, ['Sometimes, everything', 'feels important at once.'], ['everything'], { y: 1560, hlCol: '#ffb45a' });
    cap(23.3, 25.9, ['He wants to listen.'], ['listen'], { y: 1560, hlCol: '#ffd27a' });
    cap(27.2, 30.4, ['His attention', 'keeps drifting.'], ['drifting'], { y: 1560, hlCol: '#3fe0ff' });
    cap(38.5, 41.0, ['Hours felt like minutes.'], ['Hours', 'minutes'], { y: 1560, hlCol: '#c9a0ff' });
    cap(43.3, 46.2, ['\u201cWhy didn\u2019t you', 'even try?\u201d'], ['try'], { y: 1560, hlCol: '#ff8a6a' });
    cap(47.25, 49.4, ['But he was trying.'], ['was', 'trying'], { y: 1560, hlCol: '#ffd27a' });
    cap(50.8, 54.2, ['Sometimes, a little', 'support helps.'], ['support'], { y: 1560, hlCol: '#7ff0c0' });
    cap(57.2, 59.6, ['ADHD isn\u2019t laziness.'], ['isn\u2019t', 'laziness'], { y: 1712, hlCol: '#ffb45a' });
    cap(59.75, 62.0, ['It\u2019s a struggle you', 'can\u2019t always see.'], ['can\u2019t', 'always', 'see'], { y: 1712, hlCol: '#3fe0ff' });
}
