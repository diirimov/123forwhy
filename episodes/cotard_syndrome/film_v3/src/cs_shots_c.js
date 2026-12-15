// ============================================================================
// COTARD SYNDROME · shots, part C (39.403 - 62.500): the distortion, the recovery, the return.
//   S23 bar 22  shards: her face in a shattered mirror; the pieces drift apart on the kicks
//   S24 bar 23  the mirror corridor: frames inside frames, each echo of her colder; we fly in one frame per beat
//   S25 bar 24  the portrait wall: six portraits of her; one by one they empty
//   S26 bar 25  double exposure: her profile filled with the cold street; she dissolves; the tape stop drains it to black
//   S27 bar 26  RECOVER: the curtain opens; warm light crosses her face
//   S28 bar 27  the vanity mirror: Mom brushes her hair; the reflection steadies and warms
//   S29 bar 28  overhead: her hand draws the plate back; steam and colour return
//   S30 bar 29  the bakery window: her reflection appears; a small smile
//   S31 bar 30  RETURN: the embrace (her face on Mom's shoulder)
//   S32 bar 31  the engraving again, golden: the organs return as light, the heart beats on the kick
//   S33 bar 32  over her shoulder: her hand meets the mirror; the frost melts; the reflection smiles with her
//   S34 bar 33  her face in the sun, smiling; the run to the final hit
//   S35 60.896  the HIT: the mirror again, exactly as at frame 0 (the end flows into the start)
// ============================================================================
'use strict';
const C_KICKS = t0 => KICK_T.filter(x => x >= t0 - 0.01);
// ---------------------------------------------------------------- S23: the shattered mirror
function csShardGeom(seed, n, imp) {
    const r = rngFrom(seed); let polys = [[[-80, -80], [W + 80, -80], [W + 80, H + 80], [-80, H + 80]]];
    const area = p => { let a = 0; for (let i = 0; i < p.length; i++) { const [x0, y0] = p[i], [x1, y1] = p[(i + 1) % p.length]; a += x0 * y1 - x1 * y0; } return Math.abs(a / 2); };
    const cen = p => [p.reduce((a, q) => a + q[0], 0) / p.length, p.reduce((a, q) => a + q[1], 0) / p.length];
    let guard = 0;
    while (polys.length < n && guard++ < 400) {
        polys.sort((a, b) => area(b) - area(a)); const p = polys.shift(), c = cen(p);
        const ra = Math.atan2(c[1] - imp[1], c[0] - imp[0]), ang = r() < 0.62 ? ra + (r() - 0.5) * 0.3 : ra + Math.PI / 2 + (r() - 0.5) * 0.5, d = [Math.cos(ang), Math.sin(ang)];
        const o = [c[0] + (r() - 0.5) * 60, c[1] + (r() - 0.5) * 60], side = q => (q[0] - o[0]) * d[1] - (q[1] - o[1]) * d[0];
        const A = [], B = [];
        for (let i = 0; i < p.length; i++) { const a = p[i], b = p[(i + 1) % p.length], sa = side(a), sb = side(b);
            (sa >= 0 ? A : B).push(a);
            if (sa * sb < 0) { const tt = sa / (sa - sb), q = [lerp(a[0], b[0], tt), lerp(a[1], b[1], tt)]; A.push(q); B.push(q); } }
        if (A.length < 3 || B.length < 3) { polys.push(p); continue; }
        polys.push(A, B);
    }
    return polys.map(p => ({ p, c: cen(p), r: r(), r2: r(), r3: r(), r4: r() }));
}
const IMP23 = [560, 760], SHARDS = csShardGeom(123, 18, IMP23);
// numb: heavy lids, a slow blink that takes too long to reopen, a swallow, the eyes drifting off and back
const S23_E = csActor([
    [39.403, { yaw: -0.06, pitch: 0.03, lookX: 0.02, lookY: 0.05, lidL: 0.28, lidR: 0.24, pupil: -0.2, sad: 0.15 }],
    [40.3, { lookX: -0.12, lookY: 0.12, roll: -0.02 }, 'io'],
    [41.0, { lookX: 0.04, lookY: 0.02, roll: 0.0, lidL: 0.34, lidR: 0.3 }, 'io'],
], { blinks: [[40.55, 0.62, 1]], swallows: [40.95], breath: { rate: 7, amp: 0.4, seed: 231 }, seed: 232 });
shot(bt(22), bt(23), (ctx, u, t) => {
    const k = u / BAR, ks = C_KICKS(bt(22)), n = ks.filter(x => x <= t).length, last = ks[Math.max(0, n - 1)];
    const ex = n === 0 ? 0 : (n - 1 + easeOut(span(t, last, last + 0.22), 3)) / 4, kb = pulse(KICK_T, t, 0.12);
    const cam = { x: 0, y: 0, z: lerp(1.0, 1.08, k) + 0.02 * kb };
    // the picture in the glass: her cold face
    const pic = pooled('pic23', W, H), px = pic.getContext('2d'); px.setTransform(1, 0, 0, 1, 0, 0); px.clearRect(0, 0, W, H);
    px.fillStyle = lgr(px, 0, 0, W, H, [[0, '#2a3a4c'], [0.6, '#121c28'], [1, '#070b12']]); px.fillRect(0, 0, W, H);
    glow(px, 760, 420, 700, '#9fc4e6', 0.35, 'screen');
    csFig(px, 540, 820, 2.5, ELISE, E({}, S23_E(t), { ghost: 0.9, pallor: 1, hollow: 0.22 }), CS_LT.cold, t, { outfit: 'knit', breath: 0 });
    layer(ctx, cam, 1.0, () => {
        ctx.fillStyle = '#04060a'; ctx.fillRect(-300, -300, W + 600, H + 600);
        for (const S of SHARDS) {
            const dx = S.c[0] - IMP23[0], dy = S.c[1] - IMP23[1], L = Math.hypot(dx, dy) || 1, push = (14 + 70 * S.r) * ex * (0.4 + L / 900);
            const ox = dx / L * push, oy = dy / L * push, rot = (S.r2 - 0.5) * 0.22 * ex, io = (S.r3 - 0.5) * 60 * (0.2 + ex);
            ctx.save(); ctx.translate(S.c[0] + ox, S.c[1] + oy); ctx.rotate(rot); ctx.translate(-S.c[0], -S.c[1]);
            ctx.beginPath(); S.p.forEach((q, i) => i ? ctx.lineTo(q[0], q[1]) : ctx.moveTo(q[0], q[1])); ctx.closePath();
            ctx.save(); ctx.clip(); ctx.drawImage(pic, io, io * 0.5);
            // each shard catches the light differently; a few go colder or darker
            ctx.fillStyle = S.r4 < 0.3 ? 'rgba(160,200,240,0.16)' : S.r4 > 0.8 ? 'rgba(0,0,10,0.35)' : 'rgba(0,0,0,0)'; ctx.fillRect(-300, -300, W + 600, H + 600);
            ctx.fillStyle = lgr(ctx, S.c[0] - 200, S.c[1] - 200, S.c[0] + 200, S.c[1] + 200, [[0, `rgba(220,240,255,${0.12 + 0.18 * S.r2})`], [0.5, 'rgba(255,255,255,0)'], [1, 'rgba(0,0,0,0.2)']]); ctx.fillRect(-300, -300, W + 600, H + 600);
            ctx.restore();
            ctx.lineJoin = 'round'; ctx.strokeStyle = `rgba(230,244,255,${0.35 + 0.4 * S.r3})`; ctx.lineWidth = 2.2; ctx.stroke();
            ctx.strokeStyle = 'rgba(0,0,0,0.6)'; ctx.lineWidth = 5; ctx.globalCompositeOperation = 'destination-over'; ctx.stroke(); ctx.globalCompositeOperation = 'source-over';
            ctx.restore();
        }
        // glints at the impact on each kick
        glow(ctx, IMP23[0], IMP23[1], 260 + 200 * kb, '#e8f4ff', 0.45 * kb, 'screen');
    });
    csDust(ctx, t, { x: 0, y: 0, w: W, h: H, n: 50, a: 0.4, col: '#dff0ff', seed: 23, size: 2.5 });
}, { post: { bloom: 0.5, grade: 'rgba(30,60,110,0.2)', vig: 0.9 } });
for (const x of KICK_T.filter(x => x >= bt(22) - 0.01 && x < bt(23))) CS_FLASH.push([x, 0.16, '220,236,255', 0.06]);
// ---------------------------------------------------------------- S24: the mirror corridor (an echo chamber of frames)
shot(bt(23), bt(24), (ctx, u, t) => {
    const b = (t - bt(23)) / BEAT, P = Math.floor(b) + easeInOut(b - Math.floor(b), 3), fl = Math.floor(P), fr = P - fl;
    const cx = 540, cy = 880, q = 0.66;
    ctx.fillStyle = rgr(ctx, cx, cy, 20, 900, [[0, '#0c1624'], [1, '#03050a']]); ctx.fillRect(0, 0, W, H);
    for (let i = 8; i >= 0; i--) {
        const sc = Math.pow(q, i - fr) * 1.0, id = i + fl, depth = i - fr; if (sc > 4.5) continue;
        ctx.save(); ctx.translate(cx, cy); ctx.scale(sc, sc); ctx.translate(-cx, -cy);
        const rx = 430, ry = 640, cold = clamp(0.35 + depth * 0.12), fade = clamp(1 - depth * 0.11);
        // the depth fog over what is further in
        ctx.save(); csOval(ctx, cx, cy, rx, ry); ctx.clip(); ctx.fillStyle = `rgba(6,12,24,${0.28})`; ctx.fillRect(cx - rx, cy - ry, rx * 2, ry * 2);
        // her echo in this mirror: each copies the head turn a little later
        const lag = id * 0.14, yaw = 0.22 * Math.sin((t - lag) * 2.6 + 0.4), roll = 0.04 * Math.sin((t - lag) * 2.0);
        csAlphaGroup(ctx, 's24e', fade, c => csFig(c, cx + (id % 2 ? 14 : -14), cy + 300, 1.15, ELISE, { yaw, roll, pitch: 0.02, lookX: yaw * 0.6, ghost: clamp(0.55 + depth * 0.1), pallor: 1, hollow: 0.15, blink: id % 3 === 0 ? 0.3 : 0 }, CS_LT.coldL, t - lag, { outfit: 'knit', twist: yaw * 0.5, breath: 0 }));
        ctx.restore();
        ctx.globalAlpha = fade; csMirrorFrame(ctx, cx, cy, rx, ry, { cold: cold }); ctx.globalAlpha = 1;
        ctx.restore();
    }
    // a ripple ring on each kick (the echo)
    const kb = pulse(KICK_T, t, 0.25), lk = lastEvent(KICK_T, t), rr = (t - lk) * 1800;
    if (kb > 0.02) { ctx.save(); ctx.globalCompositeOperation = 'screen'; ctx.strokeStyle = `rgba(190,220,255,${0.35 * kb})`; ctx.lineWidth = 6; csOval(ctx, cx, cy, 200 + rr, 300 + rr * 1.5); ctx.stroke(); ctx.restore(); }
    csDrain(ctx, 0.35);
}, { post: { bloom: 0.5, grade: 'rgba(30,50,100,0.2)', vig: 0.9 } });
// ---------------------------------------------------------------- S25: the memory wall: six moments of her life; one by one she is erased from them
// (the rest of each memory stays: Mom still leans in, the swing still swings, the puppy still looks up at no one)
const CHILD = Object.assign({}, ELISE, { eyeS: 1.5, w: 1.0, jaw: 0.78, chin: 0.86, noseL: 0.72, noseW: 0.72, lipW: 0.86, lipT: 1.1, mole: null, freckles: 0.55, lashes: 0.7, seed: 12 });
const FRIEND1 = Object.assign({}, ELISE, { hairCol: '#c89a5a', hairHi: '#f0d494', hairD: '#7a5428', iris: '#4a6a9a', irisD: '#22344e', mole: null, freckles: 0.45, skin: CS_SKIN.mom, eyeS: 1.22, seed: 61, pin: '#e05a6a' });
const FRIEND2 = Object.assign({}, MOM, { age: 0.02, grey: 0, hairCol: '#22160e', hairHi: '#6a4a34', hairD: '#0a0604', skin: CS_SKIN.doc, pearl: false, eyeS: 1.24, lashes: 0.9, seed: 71 });
function m25Party(c, x, y, s, r) { c.save(); c.translate(x, y); c.rotate(r); c.scale(s, s); c.fillStyle = CS_INK; c.beginPath(); c.moveTo(-44, 4); c.lineTo(0, -120); c.lineTo(44, 4); c.closePath(); c.fill();
    c.fillStyle = '#e8486a'; c.beginPath(); c.moveTo(-40, 0); c.lineTo(0, -114); c.lineTo(40, 0); c.closePath(); c.fill(); c.save(); c.clip(); c.fillStyle = '#ffd24a'; for (let i = 0; i < 4; i++) { c.save(); c.translate(0, -20 - i * 28); c.rotate(-0.5); c.fillRect(-60, -5, 120, 10); c.restore(); } c.restore();
    c.fillStyle = '#7ad0ff'; ellipse(c, 0, -118, 10, 10); c.fill(); c.restore(); }
function m25Cap(c, x, y, s, r) { c.save(); c.translate(x, y); c.rotate(r); c.scale(s, s); c.fillStyle = '#1a1c24'; c.beginPath(); c.moveTo(-70, 10); c.quadraticCurveTo(0, -30, 70, 10); c.lineTo(66, 30); c.quadraticCurveTo(0, 8, -66, 30); c.closePath(); c.fill();
    c.fillStyle = '#22252e'; c.strokeStyle = CS_INK; c.lineWidth = 3; c.beginPath(); c.moveTo(-120, -4); c.lineTo(0, -40); c.lineTo(120, -4); c.lineTo(0, 30); c.closePath(); c.fill(); c.stroke();
    c.strokeStyle = '#e8b840'; c.lineWidth = 4; c.beginPath(); c.moveTo(0, -4); c.quadraticCurveTo(70, 0, 96, 30); c.lineTo(98, 70); c.stroke(); c.fillStyle = '#e8b840'; c.fillRect(92, 64, 12, 26); c.restore(); }
function m25Puppy(c, x, y, s, t, lookX) { c.save(); c.translate(x, y); c.scale(s, s); const wag = Math.sin(t * 14) * 0.5;
    c.save(); c.translate(70, 40); c.rotate(-0.9 + wag); c.fillStyle = CS_INK; c.beginPath(); c.roundRect(-9, -70, 18, 74, 9); c.fill(); c.fillStyle = '#d8a868'; c.beginPath(); c.roundRect(-6, -67, 12, 68, 6); c.fill(); c.restore();
    c.fillStyle = CS_INK; ellipse(c, 10, 60, 86, 62); c.fill(); c.fillStyle = rgr(c, -10, 30, 10, 90, [[0, '#f0cc90'], [1, '#c88a4a']]); ellipse(c, 10, 60, 82, 58); c.fill();
    c.save(); c.translate(-10 + lookX * 10, -20); c.rotate(-0.12 + lookX * 0.1);
    for (const sd of [-1, 1]) { c.fillStyle = CS_INK; ellipse(c, sd * 58, 8, 26, 48, sd * 0.35); c.fill(); c.fillStyle = '#8a5428'; ellipse(c, sd * 58, 8, 22, 44, sd * 0.35); c.fill(); }
    c.fillStyle = CS_INK; ellipse(c, 0, 0, 64, 58); c.fill(); c.fillStyle = rgr(c, -16, -20, 8, 70, [[0, '#f8dca8'], [1, '#d4985a']]); ellipse(c, 0, 0, 60, 54); c.fill();
    c.fillStyle = '#fff4e4'; ellipse(c, 0, 26, 34, 24); c.fill();
    for (const sd of [-1, 1]) { c.fillStyle = '#1a120c'; ellipse(c, sd * 22 + lookX * 6, -8, 9, 10); c.fill(); c.fillStyle = '#fff'; ellipse(c, sd * 22 + lookX * 6 + 3, -11, 3, 3); c.fill(); }
    c.fillStyle = '#2a1a12'; ellipse(c, 0, 14, 11, 8); c.fill(); c.fillStyle = '#f07a8a'; ellipse(c, 0, 38, 9, 12 + 2 * Math.sin(t * 9)); c.fill();
    c.restore(); c.fillStyle = '#d83a3a'; c.fillRect(-48, 26, 96, 10); c.fillStyle = '#ffd24a'; ellipse(c, 0, 40, 7, 7); c.fill(); c.restore(); }
const MEM25 = [
    { x: 296, y: 440, w: 400, h: 400, r: -0.06, fr: 'polaroid', name: 'birthday',
      bg: (c, t, w, h) => { c.fillStyle = lgr(c, 0, 0, 0, h, [[0, '#2a1810'], [1, '#6a3c22']]); c.fillRect(0, 0, w, h); const r = rngFrom(301); for (let i = 0; i < 12; i++) glow(c, r() * w, 20 + r() * 120, 20, ['#ffd890', '#ff9a7a', '#a8e0ff'][i % 3], 0.6, 'screen');
          csFig(c, 292, 196, 0.46, MOM, { yaw: -0.32, pitch: 0.06, lookX: -0.5, lookY: 0.25, smile: 0.7, cheek: 0.6, lidLow: 0.3, browUp: 0.15 }, CS_LT.sunL, t, { outfit: 'cardigan', twist: -0.3, breath: 0 }); },
      el: (c, t) => { csFig(c, 128, 214, 0.42, CHILD, { yaw: 0.28, pitch: 0.14, lookX: 0.3, lookY: 0.5, oh: 0.55, open: 1.2, cheek: 0.5, browUp: 0.3 }, CS_LT.sun, t, { outfit: 'knit', twist: 0.25, breath: 0 }); m25Party(c, 122, 130, 0.42, -0.25); },
      fg: (c, t, w, h) => { c.fillStyle = '#8a5a3a'; c.fillRect(0, 352, w, 60); c.fillStyle = '#f4ece0'; ellipse(c, 205, 350, 110, 18); c.fill();
          c.fillStyle = CS_INK; c.beginPath(); c.roundRect(122, 290, 166, 62, 10); c.fill(); c.fillStyle = lgr(c, 0, 290, 0, 352, [[0, '#ffe0e8'], [0.3, '#f6b8c8'], [1, '#d88aa0']]); c.beginPath(); c.roundRect(125, 293, 160, 56, 8); c.fill(); c.fillStyle = '#fff4f6'; ellipse(c, 205, 294, 80, 10); c.fill();
          for (let i = 0; i < 7; i++) { const cx = 145 + i * 20; c.fillStyle = ['#7ad0ff', '#ffd24a', '#e8486a'][i % 3]; c.fillRect(cx - 3, 262, 6, 30); glow(c, cx, 252, 26, '#ffcf70', 0.75 + 0.2 * Math.sin(t * 17 + i), 'screen'); c.fillStyle = '#fff3c0'; ellipse(c, cx + Math.sin(t * 11 + i) * 1.5, 254, 3.5, 7); c.fill(); }
          glow(c, 205, 270, 200, '#ffb860', 0.35, 'screen'); } },
    { x: 796, y: 480, w: 360, h: 470, r: 0.045, fr: 'oval', name: 'swing',
      swing: t => 0.26 * Math.sin(t * 2.3),
      bg: (c, t, w, h) => { c.fillStyle = lgr(c, 0, 0, 0, h, [[0, '#8ec4e8'], [0.6, '#f6e0b0'], [1, '#e8b878']]); c.fillRect(0, 0, w, h); glow(c, w * 0.8, h * 0.2, 160, '#fff6d0', 0.6, 'screen');
          c.fillStyle = '#7aa05a'; c.fillRect(0, h - 70, w, 70); c.fillStyle = '#3e2a1a'; c.beginPath(); c.moveTo(-10, 30); c.quadraticCurveTo(w / 2, 6, w + 10, 40); c.lineTo(w + 10, 58); c.quadraticCurveTo(w / 2, 26, -10, 50); c.closePath(); c.fill();
          const r = rngFrom(302); for (let i = 0; i < 24; i++) { c.fillStyle = ['#5a8a3a', '#7aaa4a', '#4a7030'][i % 3]; ellipse(c, r() * w, 14 + r() * 40, 18 + r() * 14, 12 + r() * 8, r()); c.fill(); }
          const a = MEM25[1].swing(t); c.save(); c.translate(w / 2, 40); c.rotate(a); c.strokeStyle = '#d8c8a8'; c.lineWidth = 4; for (const sd of [-1, 1]) { c.beginPath(); c.moveTo(sd * 70, 0); c.lineTo(sd * 70, 360); c.stroke(); } c.restore(); },
      el: (c, t, w) => { const a = MEM25[1].swing(t), px = w / 2 + Math.sin(a) * 262, py = 40 + Math.cos(a) * 262;
          csFig(c, px, py - 20, 0.42, CHILD, { yaw: 0.1, roll: -a * 0.5, pitch: -0.05, lookX: 0.2, lookY: -0.2, smile: 0.85, cheek: 0.7, lidLow: 0.35, hairLag: a * 40, hairLift: 8 + 10 * Math.abs(Math.cos(t * 2.3)) }, CS_LT.sun, t, { outfit: 'knit', breath: 0 }); },
      fg: (c, t, w) => { const a = MEM25[1].swing(t); c.save(); c.translate(w / 2, 40); c.rotate(a); c.fillStyle = CS_INK; c.fillRect(-92, 356, 184, 22); c.fillStyle = '#a06a3a'; c.fillRect(-88, 359, 176, 16); c.restore(); } },
    { x: 304, y: 960, w: 440, h: 320, r: 0.03, fr: 'wood', name: 'piano',
      bg: (c, t, w, h) => { c.fillStyle = lgr(c, 0, 0, w, 0, [[0, '#4a3020'], [1, '#a07048']]); c.fillRect(0, 0, w, h); glow(c, w * 0.85, h * 0.25, 220, '#ffd8a0', 0.45, 'screen');
          c.fillStyle = '#141014'; c.fillRect(0, 60, 170, 200); c.fillStyle = 'rgba(255,255,255,0.08)'; c.fillRect(10, 70, 150, 8); c.fillStyle = '#f4ecd8'; c.save(); c.translate(70, 110); c.rotate(-0.08); c.fillRect(-46, -40, 92, 70); c.fillStyle = '#3a3030'; for (let i = 0; i < 5; i++) c.fillRect(-40, -30 + i * 12, 80, 1.5); c.restore(); },
      el: (c, t) => { csFig(c, 262, 178, 0.42, ELISE, { yaw: -0.4, pitch: 0.22, lookX: -0.5, lookY: 0.6, lidL: 0.3, lidR: 0.3, smile: 0.35, cheek: 0.2, roll: 0.04 * Math.sin(t * 3) }, CS_LT.sunL, t, { outfit: 'knit', twist: -0.3, breath: 0 }); },
      fg: (c, t, w, h) => { c.fillStyle = '#141014'; c.fillRect(0, 248, w, h - 248); c.fillStyle = '#f8f4ea'; c.beginPath(); c.moveTo(0, 260); c.lineTo(w, 250); c.lineTo(w, 296); c.lineTo(0, 310); c.closePath(); c.fill();
          c.strokeStyle = 'rgba(40,30,30,0.6)'; c.lineWidth = 1.5; for (let i = 0; i <= 26; i++) { const x = i * w / 26; c.beginPath(); c.moveTo(x, 260 - i * 0.38); c.lineTo(x, 310 - i * 0.55); c.stroke(); }
          c.fillStyle = '#141014'; for (let i = 0; i < 26; i++) { if ([2, 6, 9, 13, 16].includes(i % 7)) continue; if (i % 7 === 2 || i % 7 === 6) continue; const x = i * w / 26 + w / 52; c.fillRect(x - 4, 258 - i * 0.38, 9, 26); } } },
    { x: 790, y: 1010, w: 360, h: 400, r: 0.07, fr: 'polaroid', name: 'graduation',
      bg: (c, t, w, h) => { c.fillStyle = lgr(c, 0, 0, 0, h, [[0, '#6ab0e0'], [1, '#d8ecf4']]); c.fillRect(0, 0, w, h); glow(c, w * 0.2, 60, 140, '#ffffff', 0.5, 'screen'); c.fillStyle = '#c8b8a0'; c.fillRect(0, h - 120, w, 120); c.fillStyle = '#a89880'; for (let i = 0; i < 5; i++) c.fillRect(20 + i * 74, h - 200, 34, 80);
          csFig(c, 246, 200, 0.48, MOM, { yaw: -0.42, roll: -0.16, pitch: 0.05, lookX: -0.4, blink: 0.85, smile: 0.75, cheek: 0.7, tear: 0.4 }, CS_LT.sunL, t, { outfit: 'cardigan', twist: -0.4, breath: 0 }); },
      el: (c, t) => { csFig(c, 140, 196, 0.48, ELISE, { yaw: 0.2, roll: 0.1, pitch: -0.02, lookX: 0.1, lookY: -0.1, smile: 0.9, cheek: 0.8, lidLow: 0.4, open: 1.05, jaw: 0.15 }, CS_LT.sun, t, { outfit: 'knit', twist: 0.2, breath: 0 }); m25Cap(c, 134, 102, 0.52, 0.14); },
      fg: () => {} },
    { x: 326, y: 1452, w: 460, h: 330, r: -0.05, fr: 'instant', name: 'beach',
      bg: (c, t, w, h) => { c.fillStyle = lgr(c, 0, 0, 0, h, [[0, '#f4a868'], [0.45, '#ffd8a0'], [0.55, '#3a6a8a'], [0.75, '#6a9ab0'], [0.76, '#e8cc98'], [1, '#c8a070']]); c.fillRect(0, 0, w, h);
          glow(c, w * 0.5, h * 0.48, 120, '#fff0c0', 0.9, 'screen'); c.fillStyle = 'rgba(255,240,200,0.6)'; for (let i = 0; i < 6; i++) c.fillRect(w * 0.5 - 50 + i * 4, h * 0.52 + i * 10, 100 - i * 8, 3);
          csFig(c, 92, 236, 0.44, FRIEND1, { yaw: 0.25, roll: 0.08, lookX: 0.3, smile: 0.8, cheek: 0.7, open: 1.1, jaw: 0.3, lidLow: 0.4 }, CS_LT.sunL, t, { outfit: 'coat', twist: 0.2, breath: 0 });
          csFig(c, 370, 238, 0.44, FRIEND2, { yaw: -0.25, roll: -0.06, lookX: -0.3, smile: 0.75, cheek: 0.6, blink: 0.8 }, CS_LT.sunL, t, { outfit: 'cardigan', twist: -0.2, breath: 0 }); },
      el: (c, t) => { csFig(c, 232, 226, 0.46, ELISE, { yaw: 0.05, roll: -0.04, lookY: -0.05, smile: 0.95, cheek: 0.85, lidLow: 0.5, open: 1.15, jaw: 0.35, hairLag: 10 * Math.sin(t * 2), hairLift: 6 }, CS_LT.sunL, t, { outfit: 'knit', breath: 0 }); },
      fg: () => {} },
    { x: 790, y: 1500, w: 340, h: 340, r: -0.04, fr: 'silver', name: 'puppy',
      bg: (c, t, w, h) => { c.fillStyle = lgr(c, 0, 0, 0, h, [[0, '#c8d890'], [1, '#6a9040']]); c.fillRect(0, 0, w, h); const r = rngFrom(306); for (let i = 0; i < 14; i++) glow(c, r() * w, r() * h * 0.6, 30, '#fff4c0', 0.4, 'screen'); },
      el: (c, t) => { csFig(c, 118, 176, 0.46, ELISE, { yaw: 0.25, roll: 0.14, pitch: 0.1, lookX: 0.4, lookY: 0.5, blink: 0.9, smile: 0.9, cheek: 0.85, open: 1.1, jaw: 0.25 }, CS_LT.sun, t, { outfit: 'knit', twist: 0.2, breath: 0 }); },
      fg: (c, t, w, h, e) => m25Puppy(c, 228, 236, 0.86, t, lerp(-0.6, -0.25, e)) },
];
const P25_T = [bt(24, 1), bt(24, 4), bt(24, 6), bt(24, 8), bt(24, 12), bt(24, 14)];
function m25Frame(ctx, M, pic, e, g) {
    const { w, h, fr } = M; ctx.save(); ctx.translate(M.x, M.y); ctx.rotate(M.r);
    const pad = fr === 'polaroid' ? [22, 22, 22, 82] : fr === 'instant' ? [18, 18, 18, 56] : fr === 'wood' ? [30, 30, 30, 30] : fr === 'silver' ? [24, 24, 24, 24] : [0, 0, 0, 0];
    const x0 = -w / 2, y0 = -h / 2;
    ctx.save(); ctx.filter = 'blur(10px)'; ctx.fillStyle = 'rgba(0,0,0,0.5)'; if (fr === 'oval') { ellipse(ctx, 12, 18, w / 2 + 34, h / 2 + 34); ctx.fill(); } else ctx.fillRect(x0 - pad[0] + 10, y0 - pad[1] + 16, w + pad[0] + pad[2], h + pad[1] + pad[3]); ctx.restore();
    if (fr === 'polaroid' || fr === 'instant') { ctx.fillStyle = '#f6f2ea'; ctx.fillRect(x0 - pad[0], y0 - pad[1], w + pad[0] + pad[2], h + pad[1] + pad[3]); ctx.strokeStyle = 'rgba(60,40,20,0.25)'; ctx.lineWidth = 2; ctx.strokeRect(x0 - pad[0], y0 - pad[1], w + pad[0] + pad[2], h + pad[1] + pad[3]);
        ctx.strokeStyle = 'rgba(40,50,90,0.55)'; ctx.lineWidth = 3; ctx.lineCap = 'round'; ctx.beginPath(); const yy = y0 + h + pad[3] * 0.55; let xx = x0 + 20; ctx.moveTo(xx, yy); const r = rngFrom(M.x | 0); while (xx < x0 + w * 0.55) { xx += 8 + r() * 8; ctx.lineTo(xx, yy + (r() - 0.5) * 10); } ctx.stroke();
        // a strip of tape
        ctx.fillStyle = 'rgba(240,230,200,0.6)'; ctx.save(); ctx.translate(0, y0 - pad[1] + 2); ctx.rotate(0.06); ctx.fillRect(-50, -16, 100, 30); ctx.restore(); }
    ctx.save(); if (fr === 'oval') { ctx.beginPath(); ctx.ellipse(0, 0, w / 2, h / 2, 0, 0, TAU); ctx.clip(); } else { ctx.beginPath(); ctx.rect(x0, y0, w, h); ctx.clip(); }
    const slices = 7; for (let s = 0; s < slices; s++) { const sy = s * h / slices, off = (hash(M.x * 3 + s) - 0.5) * 70 * (g + e * (1 - e) * 2); ctx.drawImage(pic, 0, sy, w, h / slices + 1, x0 + off, y0 + sy, w, h / slices + 1); }
    ctx.fillStyle = `rgba(210,226,246,${0.35 * g})`; ctx.fillRect(x0, y0, w, h);
    ctx.fillStyle = lgr(ctx, x0, y0, x0 + w, y0 + h, [[0, 'rgba(255,255,255,0.14)'], [0.4, 'rgba(255,255,255,0)'], [1, 'rgba(0,0,0,0.18)']]); ctx.fillRect(x0, y0, w, h);
    ctx.restore();
    if (fr === 'oval') { ctx.strokeStyle = '#3a2a14'; ctx.lineWidth = 34; ctx.beginPath(); ctx.ellipse(0, 0, w / 2 + 14, h / 2 + 14, 0, 0, TAU); ctx.stroke(); ctx.strokeStyle = lgr(ctx, -w / 2, -h / 2, w / 2, h / 2, [[0, '#f0d08a'], [0.5, '#a07a3a'], [1, '#e0b870']]); ctx.lineWidth = 22; ctx.stroke(); }
    else if (fr === 'wood') { ctx.strokeStyle = CS_INK; ctx.lineWidth = 38; ctx.strokeRect(x0 - 15, y0 - 15, w + 30, h + 30); ctx.strokeStyle = lgr(ctx, x0, y0, x0 + w, y0 + h, [[0, '#8a5a32'], [0.5, '#5a3418'], [1, '#7a4a26']]); ctx.lineWidth = 30; ctx.strokeRect(x0 - 15, y0 - 15, w + 30, h + 30); }
    else if (fr === 'silver') { ctx.strokeStyle = CS_INK; ctx.lineWidth = 32; ctx.strokeRect(x0 - 12, y0 - 12, w + 24, h + 24); ctx.strokeStyle = lgr(ctx, x0, y0, x0 + w, y0 + h, [[0, '#f0f2f6'], [0.5, '#8a909a'], [1, '#d8dce4']]); ctx.lineWidth = 24; ctx.strokeRect(x0 - 12, y0 - 12, w + 24, h + 24); }
    ctx.restore();
}
shot(bt(24), bt(25), (ctx, u, t) => {
    const k = u / BAR, cam = { x: lerp(-20, 20, k), y: lerp(-60, 60, k), z: lerp(1.1, 1.02, easeOut(k, 2)), r: lerp(-0.012, 0.008, k) };
    layer(ctx, cam, 1.0, () => {
        csWallpaper(ctx, -300, -300, W + 600, H + 600, { wall: '#6a7684', seed: 12 });
        ctx.fillStyle = lgr(ctx, 0, 0, W, 0, [[0, 'rgba(10,16,28,0.55)'], [0.5, 'rgba(10,16,28,0.1)'], [1, 'rgba(10,16,28,0.55)']]); ctx.fillRect(-300, -300, W + 600, H + 600);
        MEM25.forEach((M, i) => {
            const e = easeInOut(span(t, P25_T[i], P25_T[i] + 0.42), 2), g = pulse([P25_T[i]], t, 0.08), { w, h } = M;
            const pc = pooled('m25p', w, h), px = pc.getContext('2d'), ec = pooled('m25e', w, h), exx = ec.getContext('2d');
            px.setTransform(1, 0, 0, 1, 0, 0); px.globalAlpha = 1; px.filter = 'none'; px.globalCompositeOperation = 'source-over'; px.clearRect(0, 0, w, h);
            M.bg(px, t, w, h, e);
            if (e < 1) { exx.setTransform(1, 0, 0, 1, 0, 0); exx.clearRect(0, 0, w, h); M.el(exx, t, w, h);
                px.save(); px.globalAlpha = 1 - e; if (e > 0) px.filter = `blur(${(e * 8).toFixed(2)}px)`; px.drawImage(ec, 0, 0); px.restore(); }
            M.fg(px, t, w, h, e);
            // the memory loses its colour once she is gone from it
            if (e > 0) { px.save(); px.globalCompositeOperation = 'saturation'; px.fillStyle = `rgba(128,128,128,${0.55 * e})`; px.fillRect(0, 0, w, h); px.globalCompositeOperation = 'multiply'; px.fillStyle = `rgba(170,186,210,${0.5 * e})`; px.fillRect(0, 0, w, h); px.restore(); }
            m25Frame(ctx, M, pc, e, g);
            glow(ctx, M.x, M.y - h / 2 - 40, 280, '#ffe0b0', 0.18 * (1 - e * 0.7), 'screen');
            if (e > 0 && e < 1) { const pts = []; const r = rngFrom(70 + i); for (let j = 0; j < 46; j++) pts.push([M.x + (r() - 0.5) * w * 0.5, M.y + (r() - 0.5) * h * 0.6]); csMotes(ctx, pts, e, { lift: 180, a: 0.85, seed: 80 + i, size: 2.6 }); }
        });
    });
    csDrain(ctx, 0.3);
}, { post: { bloom: 0.4, grade: 'rgba(30,50,90,0.14)', vig: 0.86 } });
for (const x of P25_T) CS_FLASH.push([x, 0.1, '220,236,255', 0.05]);
// ---------------------------------------------------------------- S26: double exposure; she dissolves; the tape stop drains it to black
shot(bt(25), bt(26), (ctx, u, t) => {
    const ts = BM.tape_stop.t0, te = BM.tape_stop.t1, s = span(t, ts, te), tt = t < ts ? t : ts + (t - ts) * (1 - 0.5 * s), k = (tt - bt(25)) / BAR;
    const cam = { x: 0, y: lerp(0, -20, k) + 60 * easeIn(s, 2), z: lerp(1.0, 1.08, k) - 0.05 * easeIn(s, 2) };
    layer(ctx, cam, 0.8, () => { ctx.fillStyle = lgr(ctx, 0, 0, 0, H, [[0, '#d8e2ea'], [1, '#9aa8b6']]); ctx.fillRect(-300, -300, W + 600, H + 600); glow(ctx, 820, 500, 800, '#ffffff', 0.5, 'screen'); });
    layer(ctx, cam, 1.0, () => {
        const de = pooled('de26', W, H), dx = de.getContext('2d'); dx.setTransform(1, 0, 0, 1, 0, 0); dx.clearRect(0, 0, W, H);
        csFig(dx, 500, 760, 2.1, ELISE, { yaw: 0.55, pitch: 0.06, lookX: 0.4, blink: 0.5, ghost: 1 }, CS_LT.cold, tt, { outfit: 'coat', twist: 0.4, breath: 0 });
        // inside the silhouette: the cold street and the crowd (the world she no longer belongs to)
        dx.globalCompositeOperation = 'source-atop'; dx.globalAlpha = 0.92; dx.save(); dx.translate(-60, 300); dx.scale(1.1, 1.1); csStreet(dx, tt, { cold: 0.85 }); csCrowd(dx, tt, { z0: 0.35, z1: 0.7, n: 14, speed: 1500, seed: 33, smear: 5 }); dx.restore(); dx.globalAlpha = 1;
        // the dissolve: holes eaten in from the back of the head and the shoulders
        dx.globalCompositeOperation = 'destination-out'; const r = rngFrom(260), ek = clamp(k * 1.1);
        for (let i = 0; i < 520; i++) { const x = 380 + r() * 700, y = 150 + r() * 1700, th = (x - 380) / 700 * 0.7 + r() * 0.3; if (th > ek) continue; const rr = 6 + r() * 26 * (ek - th + 0.2); dx.fillStyle = `rgba(0,0,0,${clamp((ek - th) * 4)})`; dx.beginPath(); dx.arc(x, y, rr, 0, TAU); dx.fill(); }
        dx.globalCompositeOperation = 'source-over';
        ctx.save(); ctx.filter = 'drop-shadow(0 0 14px rgba(60,90,130,0.5))'; ctx.drawImage(de, 0, 0); ctx.restore();
        const pts = []; const r2 = rngFrom(261); for (let j = 0; j < 160; j++) pts.push([560 + r2() * 480, 200 + r2() * 1500]);
        csMotes(ctx, pts, clamp(k * 1.2), { lift: 400, vx: 300, a: 0.8, seed: 26, size: 3, col: '#5a6e86', mode: 'source-over' });
    });
    csDrain(ctx, 0.3);
    // the tape stop: the light sinks to black
    if (s > 0) { ctx.save(); csReset(ctx); ctx.fillStyle = `rgba(0,0,0,${easeIn(s, 2)})`; ctx.fillRect(0, 0, W, H); ctx.restore(); }
}, { post: { bloom: 0.3, grade: 'rgba(40,60,90,0.12)', vig: 0.85 } });
// ---------------------------------------------------------------- S27: RECOVER: the curtain opens, warm light crosses her face
// numb at first; the light reaches her eyes (she squints, a small flinch), she breathes in, opens her eyes to it,
// swallows, and the first trace of a smile comes
const S27_E = csActor([
    [46.567, { yaw: -0.05, pitch: 0.16, lookX: 0.0, lookY: 0.6, lidL: 0.42, lidR: 0.42, pupil: -0.2, sad: 0.12 }],
    [47.05, { pitch: 0.15, lookY: 0.55 }, 'io'],
    [47.22, { squint: 0.45, lidL: 0.55, lidR: 0.5, browIn: 0.25, headDx: -6, yaw: -0.08 }, 's'],              // the light hits her eyes
    [47.6, { squint: 0.2, lidL: 0.22, lidR: 0.2, browIn: 0.1, browUp: 0.2, headDx: 0, yaw: 0.1, pitch: 0.08, lookX: 0.25, lookY: 0.15, pupil: 0 }, 'io'],
    [47.95, { yaw: 0.22, pitch: 0.02, lookX: 0.38, lookY: -0.05, lidL: 0.05, lidR: 0.05, squint: 0.1, browUp: 0.35, wet: 0.5, sad: 0.0 }, 'io'],
    [48.358, { smile: 0.22, smileR: 0.08, cheek: 0.2, lidLow: 0.12, wet: 0.55 }, 'io'],
], { blinks: [[46.85, 0.42, 0.9], [47.75, 0.18]], sighs: [47.32], swallows: [47.98], breath: { rate: 9, amp: 0.7, seed: 271 }, seed: 272 });
shot(bt(26), bt(27), (ctx, u, t) => {
    const k = u / BAR, cam = { x: lerp(10, -10, k), y: 0, z: lerp(1.04, 1.12, easeInOut(k, 2)) };
    const sw = easeInOut(span(t, bt(26, 1), bt(26, 9)), 2), xe = lerp(W + 260, -420, sw);   // the light's edge sweeps right to left
    const e0 = S27_E(t), ex = cold => E({}, e0, cold ? { ghost: 0.7, pallor: 0.8, smile: 0, cheek: 0 } : {});
    const scene = (c, cold) => {
        c.fillStyle = cold ? lgr(c, 0, 0, W, 0, [[0, '#0e1420'], [1, '#26303e']]) : lgr(c, 0, 0, W, 0, [[0, '#6a3e26'], [0.6, '#d89a5a'], [1, '#ffe0a8']]); c.fillRect(-300, -300, W + 600, H + 600);
        csFig(c, 470, 860, 2.2, ELISE, ex(cold), cold ? CS_LT.coldL : CS_LT.sun, t, { outfit: 'knit', twist: 0.1 });
    };
    layer(ctx, cam, 1.0, () => scene(ctx, true));
    const lit = pooled('lit27', W, H), lx = lit.getContext('2d'); lx.setTransform(1, 0, 0, 1, 0, 0); lx.clearRect(0, 0, W, H);
    layer(lx, cam, 1.0, () => scene(lx, false));
    csShafts(lx, t, [{ x0: 1250, y0: 120, x1: 200, y1: 1000, w0: 120, w1: 360, a: 0.22, col: '#ffd9a0' }, { x0: 1250, y0: 600, x1: 300, y1: 1500, w0: 80, w1: 260, a: 0.16, col: '#ffe6bc', ph: 2 }]);
    csDust(lx, t, { x: 0, y: 0, w: W, h: H, n: 80, a: 0.55, seed: 27 });
    lx.globalCompositeOperation = 'destination-in'; lx.fillStyle = lgr(lx, xe - 160, 0, xe + 160, 0, [[0, 'rgba(0,0,0,0)'], [1, '#000']]); lx.fillRect(0, 0, W, H); lx.globalCompositeOperation = 'source-over';
    ctx.drawImage(lit, 0, 0);
    ctx.save(); ctx.filter = 'blur(10px)'; const cxp = xe - 40;
    ctx.fillStyle = lgr(ctx, cxp - 300, 0, cxp + 40, 0, [[0, 'rgba(240,236,226,0)'], [0.6, 'rgba(240,236,226,0.22)'], [1, 'rgba(255,250,240,0.5)']]); ctx.fillRect(cxp - 300, -100, 340, H + 200);
    ctx.strokeStyle = 'rgba(255,255,255,0.18)'; ctx.lineWidth = 14; for (let i = 0; i < 5; i++) { const x = cxp - 40 - i * 60; ctx.beginPath(); ctx.moveTo(x, -100); ctx.bezierCurveTo(x + 20, 600, x - 20, 1200, x + 10, H + 100); ctx.stroke(); }
    ctx.restore();
    glow(ctx, W + 60, 300, 700, '#ffd8a0', 0.5 * sw, 'screen');
}, { post: { bloom: 0.42, grade: 'rgba(60,40,30,0.1)', vig: 0.78 } });
CS_FLASH.push([bt(26), 0.2, '255,226,180', 0.15]);
// ---------------------------------------------------------------- S28: the vanity mirror: Mom beside her (her face clear in the glass), a hand on her shoulder
// the reflection lags and jitters at first, then steadies; Elise's eyes find Mom's in the mirror; Mom squeezes her shoulder;
// the corner of Elise's mouth lifts
const S28_EL = csActor([
    [48.358, { yaw: -0.04, pitch: 0.06, roll: 0.02, lookX: -0.05, lookY: 0.12, lidL: 0.25, lidR: 0.22, sad: 0.15 }],
    [48.9, { lookX: 0.12, lookY: 0.05, lidL: 0.12, lidR: 0.1 }, 'io'],
    [49.25, { yaw: 0.06, roll: 0.04, lookX: 0.42, lookY: -0.02, browUp: 0.25, browIn: 0.2, wet: 0.5 }, 'io'],   // she finds Mom's eyes
    [49.7, { smileR: 0.3, cheek: 0.2, sad: 0.0, browIn: 0.3 }, 'io'],
    [50.149, { smile: 0.28, smileR: 0.12, cheek: 0.35, lidLow: 0.15, wet: 0.55 }, 'io'],
], { blinks: [[48.62, 0.16], [49.52, 0.2]], swallows: [49.42], breath: { rate: 10, amp: 0.6, seed: 281 }, seed: 282 });
const S28_MOM = csActor([
    [48.358, { yaw: -0.3, pitch: 0.08, roll: -0.12, lookX: -0.45, lookY: 0.15, smile: 0.35, cheek: 0.3, browUp: 0.3, browIn: 0.35, wet: 0.45 }],
    [49.0, { roll: -0.16, pitch: 0.14, headDy: 4 }, 'io'],                     // a small nod
    [49.3, { roll: -0.14, pitch: 0.06, headDy: 0, smile: 0.5, cheek: 0.5, lidLow: 0.2 }, 'io'],
    [50.149, { smile: 0.55, wet: 0.55 }, 'io'],
], { blinks: [[48.8, 0.18], [49.9, 0.2]], breath: { rate: 12, amp: 0.5, seed: 283 }, seed: 284 });
shot(bt(27), bt(28), (ctx, u, t) => {
    const k = u / BAR, warm = smooth(span(t, bt(27), bt(27, 12))), cam = { x: 0, y: lerp(-80, -110, k), z: lerp(1.34, 1.42, easeInOut(k, 2)) };
    const jit = (1 - smooth(span(t, bt(27), bt(27, 8)))), sq = pulse([bt(27, 8)], t, 0.35);
    layer(ctx, cam, 0.95, () => bedroomWall(ctx, t, { cold: 0.4 * (1 - warm) }));
    layer(ctx, cam, 1.0, () => {
        mirWorld(ctx, t, { cold: 0.6 * (1 - warm) });
        const { cx, cy, rx, ry } = MIR;
        // her reflection runs late and unsteady at first (the old symptom), then keeps time with her
        const lagT = t - 0.18 * jit, el = S28_EL(lagT), ex = E({}, el, { ghost: 0.5 * (1 - warm), pallor: 0.6 * (1 - warm), yaw: (el.yaw || 0) + Math.sin(t * 13) * 0.02 * jit });
        const EX = cx - 70 + Math.sin(t * 17) * 6 * jit, EY = cy + 70, ES = 1.12;
        ctx.save(); csOval(ctx, cx, cy, rx, ry); ctx.clip();
        // Mom: beside and a little behind her, her face clear, tilted toward her daughter
        // Mom's hand rests on her daughter's near shoulder: the arm runs from Mom's shoulder down behind Elise (her body hides
        // the elbow), the forearm comes over the top of the shoulder, and the hand lies on it, fingers over the front
        const MH = { x: cx + 66, y: cy + 372 + 3 * sq, rot: Math.PI + 0.3, s: 0.8, grips: [0.34 + 0.18 * sq, 0.36 + 0.18 * sq, 0.38 + 0.18 * sq, 0.42 + 0.18 * sq], spread: 0.02, press: 0.3 + 0.5 * sq, skin: MOM.skin, ring: true, warm: 0.4, lx: 0.5, armLen: 205 };
        const mo = { outfit: 'cardigan', twist: -0.25, arms: [{ sd: -1, elbow: [cx + 54, cy + 500], rU: [50, 44], rF: [44, 36], hand: MH }] };
        csFig(ctx, cx + 190, cy - 60, 0.92, MOM, S28_MOM(t), CS_LT.sunL, t, mo);
        csFig(ctx, EX, EY, ES, ELISE, ex, ex.ghost > 0.5 ? CS_LT.coldL : CS_LT.sunL, lagT, { outfit: 'knit', twist: (ex.yaw || 0) * 0.6 });
        // the hand again, in front: only below the top line of her shoulder (the wrist goes back over it, out of sight)
        csContact(ctx, MH.x - 10, MH.y + 64, 70, 24, 0.32, -0.1, 9);
        ctx.save(); ctx.beginPath(); ctx.moveTo(cx - 400, cy + 352); ctx.lineTo(cx + 20, cy + 352); ctx.quadraticCurveTo(cx + 110, cy + 354, cx + 220, cy + 390); ctx.lineTo(cx + 400, cy + 384); ctx.lineTo(cx + 400, cy + 800); ctx.lineTo(cx - 400, cy + 800); ctx.closePath(); ctx.clip();
        csHandBack(ctx, MH); ctx.restore();
        ctx.restore();
        mirFrameAndGlass(ctx, t, { cold: 0.3 * (1 - warm), frost: 0.3 * (1 - warm), sheen: 0.16 });
        vanityProps(ctx, t, { cold: 0.5 * (1 - warm) });
    });
    csShafts(ctx, t, [{ x0: 1200, y0: 200, x1: 200, y1: 900, w0: 90, w1: 260, a: 0.16 * warm, col: '#ffd9a0' }]);
    csDust(ctx, t, { x: 0, y: 200, w: W, h: 1300, n: 60, a: 0.4 * warm, seed: 28 });
    csDrain(ctx, 0.5 * (1 - warm));
}, { post: { bloom: 0.35, grade: 'rgba(60,40,30,0.1)', vig: 0.72 } });
// ---------------------------------------------------------------- S29: overhead: her hand draws the plate back; steam and colour return
// her arm comes from her shoulder below the frame: the sleeve runs off the bottom edge; the fingers hook the near rim
shot(bt(28), bt(29), (ctx, u, t) => {
    const k = u / BAR, sx = [bt(28, 4), bt(28, 12)];
    const p1 = easeOut(span(t, sx[0], sx[0] + 0.3), 3), p2 = easeOut(span(t, sx[1], sx[1] + 0.35), 3);
    const pull = 0.35 * p1 + 0.65 * p2, reach = easeOut(span(t, bt(28), bt(28, 3)), 2), py = lerp(430, 1000, pull), warm = smooth(span(t, bt(28, 2), bt(29)));
    const pr = clamp(0.35 * reach + 0.5 * (pulse([sx[0]], t, 0.3) + pulse([sx[1]], t, 0.35)) + 0.15 * reach);   // the fingertips press as they pull
    const cam = { x: 0, y: lerp(-20, 20, k), z: 1.02 };
    layer(ctx, cam, 1.0, () => {
        csTableTop(ctx, t, { cold: 1 - warm });
        csNapkin(ctx, 170, 1250, 1.0, 0.2, '#c84a3a', 1 - warm);
        csGlassTop(ctx, 880, 560, 1.3, '#ffb030', 1 - warm);
        // the arm: its shadow on the table first (the arm lies on / just above the table: the shadow hugs it)
        const H0 = { x: lerp(600, 572, reach), y: lerp(2050, py + 318, reach), rot: -0.08 + 0.05 * pull, s: 1.6, grips: [0.42, 0.46, 0.46, 0.5].map(v => v + 0.12 * pr), spread: 0.02, press: pr, skin: ELISE.skin, ghost: 0.6 * (1 - warm), lx: 0.4, warm: 0.4 * warm, t };
        const A = { sh: [860, 2420], s: 1.6, outfit: 'knit', skin: ELISE.skin, ghost: 0.6 * (1 - warm), lx: 0.4, bend: 'out', mid: 560, Lu: 470, Lf: 410, rU: [62, 54], rF: [54, 44], hand: H0, t };
        ctx.save(); ctx.globalAlpha = 0.5; ctx.translate(26, 34); ctx.filter = 'blur(14px) brightness(0)'; csArm(ctx, Object.assign({}, A, { hand: Object.assign({}, H0) })); ctx.restore();
        csPlateTop(ctx, 560, py, 1.45, t, { cold: 1 - warm, steam: warm });
        // contact: the fingertips on the porcelain (small, dark, tight)
        for (const fx of [-36, -11, 13, 35]) { const p = csHandPt(H0, fx, -70); csContact(ctx, p[0], p[1] - 6, 16, 10, 0.32 * reach, 0, 4); }
        csArm(ctx, A);
    });
    csShafts(ctx, t, [{ x0: -100, y0: -100, x1: 900, y1: 1500, w0: 140, w1: 420, a: 0.16 * warm, col: '#ffd59a' }]);
    csDust(ctx, t, { x: 0, y: 0, w: W, h: H, n: 60, a: 0.45 * warm, seed: 29 });
    csDrain(ctx, 0.7, { mask: m => { m.setTransform(1, 0, 0, 1, 0, 0); m.clearRect(0, 0, W, H); const R = lerp(0, 1500, warm); const g = m.createRadialGradient(560, py, Math.max(0, R - 400), 560, py, R + 300); g.addColorStop(0, 'rgba(255,255,255,0)'); g.addColorStop(1, '#fff'); m.fillStyle = g; m.fillRect(0, 0, W, H); } });
}, { post: { bloom: 0.4, grade: 'rgba(70,40,20,0.1)', vig: 0.68 } });
// ---------------------------------------------------------------- S30: the bakery window: her reflection appears; a small smile
const S30_E = csActor([
    [51.94, { yaw: 0.45, pitch: 0.02, lookX: 0.35, lookY: 0.05, browIn: 0.15, sad: 0.08 }],
    [52.3, { lookX: 0.4, lookY: 0.08 }, 'io'],
    [52.6, { wide: 0.3, browUp: 0.45, browIn: 0.1, headDx: -6, oh: 0.15 }, 's'],              // there she is
    [52.95, { wide: 0.1, browUp: 0.3, headDx: 0, roll: 0.05, wet: 0.45 }, 'io'],
    [53.35, { smile: 0.4, cheek: 0.35, lidLow: 0.15, browUp: 0.15, roll: 0.07 }, 'io'],
], { blinks: [[52.78, 0.18]], swallows: [52.85], breath: { rate: 10, amp: 0.6, seed: 301 }, seed: 302 });
shot(bt(29), bt(30), (ctx, u, t) => {
    const k = u / BAR, cam = { x: lerp(-10, 20, k), y: 0, z: lerp(1.04, 1.1, easeInOut(k, 2)) }, ap = smooth(span(t, bt(29, 2), bt(29, 10)));
    const ex = S30_E(t), rex = mirrorEx(Object.assign({}, ex), { y0: -0.0 });
    layer(ctx, cam, 1.0, () => {
        bakeryFront(ctx, t, { refl: c => { c.save(); c.fillStyle = `rgba(40,24,20,${0.35 * ap})`; c.filter = 'blur(40px)'; c.beginPath(); c.ellipse(640, 1100, 300, 420, 0, 0, TAU); c.fill(); c.filter = 'none'; c.globalAlpha = 0.55 * ap;
            csFig(c, 640, 1060, 1.3, ELISE, Object.assign(rex, { yaw: -0.4, lookX: -0.35 }), CS_LT.sunL, t, { outfit: 'coat', twist: -0.35 });
            c.restore(); } });
    });
    layer(ctx, cam, 1.2, () => { csFig(ctx, 200, 1200, 1.45, ELISE, ex, CS_LT.sun, t, { outfit: 'coat', twist: 0.4 }); });
    glow(ctx, 700, 900, 500, '#ffd8a0', 0.25 * ap, 'screen');
    csDust(ctx, t, { x: 0, y: 300, w: W, h: 1400, n: 50, a: 0.35, seed: 30 });
}, { post: { bloom: 0.45, grade: 'rgba(70,40,30,0.08)', vig: 0.72 } });
// ---------------------------------------------------------------- S31: RETURN: the warm cup (V3: replaces V2's embrace)
// Morning, the kitchen table. Two cuts on the bar's half:
//   S31a (close): Mom slides a cup of tea across to her; her hands come up and close round it on the beat, and the warmth
//   goes into her fingers (the cup she could not feel in S04/S05 is warm again); Mom's hand lets go and draws back.
//   S31b (the two of them, across the table): she looks up at Mom and smiles; Mom lets out the breath she has been
//   holding, smiling, a tear. Their faces stay apart: the touch is the cup.
const S31_CUT = bt(30, 8), S31_CUP = csKeys([[53.731, { x: 930 }], [54.15, { x: 560 }, 'o']]), S31_Y = 1190, S31_S = 2.1;
function s31Table(ctx, t, o = {}) {
    // close on the tabletop: warm wood, a linen runner with a red woven stripe, the window's light lying across it
    const wood = '#b07a4e';
    ctx.fillStyle = lgr(ctx, 0, -300, 0, H + 300, [[0, csMix(wood, '#2a160c', 0.3)], [0.4, wood], [1, csMix(wood, '#1a0e08', 0.3)]]); ctx.fillRect(-400, -400, W + 800, H + 800);
    const r = rngFrom(3131);
    for (let i = -4; i < 12; i++) { const x = i * 170 + 40; ctx.save(); ctx.translate(x, 0); ctx.rotate(-0.42);
        ctx.fillStyle = csA(i % 2 ? '#ffffff' : '#000000', 0.045); ctx.fillRect(0, -900, 170, H + 1800);
        ctx.strokeStyle = csA(csMix(wood, '#000000', 0.45), 0.55); ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(0, -900); ctx.lineTo(0, H + 900); ctx.stroke();
        ctx.strokeStyle = csA(csMix(wood, '#000000', 0.3), 0.22); ctx.lineWidth = 2; for (let k = 0; k < 6; k++) { const xx = 16 + r() * 140; ctx.beginPath(); ctx.moveTo(xx, -900); ctx.bezierCurveTo(xx + 12, 200, xx - 12, 1200, xx + 8, H + 900); ctx.stroke(); }
        ctx.restore(); }
    ctx.save(); ctx.translate(540, 1080); ctx.rotate(-0.42);
    ctx.fillStyle = lgr(ctx, -330, 0, 330, 0, [[0, '#e8dcc6'], [0.5, '#f8f0e2'], [1, '#e2d4bc']]); ctx.fillRect(-330, -1800, 660, 3600);
    ctx.strokeStyle = csA(CS_INK, 0.3); ctx.lineWidth = 2; ctx.strokeRect(-330, -1800, 660, 3600);
    for (const x of [-300, -284, 284, 300]) { ctx.strokeStyle = csA('#b8483a', 0.55); ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(x, -1800); ctx.lineTo(x, 1800); ctx.stroke(); }
    ctx.strokeStyle = csA('#c8b89c', 0.35); ctx.lineWidth = 1.5; for (let y = -1800; y < 1800; y += 9) { ctx.beginPath(); ctx.moveTo(-330, y); ctx.lineTo(330, y); ctx.stroke(); }
    ctx.restore();
    // the window's light: two soft panes across the runner
    ctx.save(); ctx.globalCompositeOperation = 'screen'; ctx.filter = 'blur(26px)'; ctx.fillStyle = 'rgba(255,214,150,0.24)';
    for (const [x, y] of [[300, 300], [700, 380]]) { ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + 300, y + 40); ctx.lineTo(x + 140, y + 900); ctx.lineTo(x - 160, y + 860); ctx.closePath(); ctx.fill(); } ctx.restore();
    // the jar of flowers and the teapot, out of focus at the top of the frame
    csSoft(ctx, 's31bg', 10, c => { csFlowers(c, 250, 330, 1.2, t, { cols: ['#f4a0a0', '#fff0e0', '#f8d0a0'] });
        c.save(); c.translate(860, 300); c.fillStyle = 'rgba(40,20,10,0.3)'; c.beginPath(); c.ellipse(10, 40, 200, 40, 0, 0, TAU); c.fill(); c.fillStyle = '#f2e8da'; c.beginPath(); c.moveTo(-170, 30); c.bezierCurveTo(-200, -190, 200, -190, 170, 30); c.quadraticCurveTo(0, 70, -170, 30); c.fill();
          c.lineWidth = 34; c.strokeStyle = '#efe4d4'; c.beginPath(); c.moveTo(-170, -70); c.quadraticCurveTo(-260, -90, -300, -170); c.stroke(); c.beginPath(); c.ellipse(190, -70, 56, 64, 0, -1.6, 1.6); c.lineWidth = 22; c.stroke();
          c.fillStyle = '#b8483a'; c.fillRect(-160, -50, 320, 12); c.fillStyle = '#e8dccb'; c.beginPath(); c.ellipse(0, -150, 80, 22, 0, 0, TAU); c.fill(); c.restore(); }, 0.5);
}
shot(bt(30), S31_CUT, (ctx, u, t) => {
    const k = u / (S31_CUT - bt(30)), punch = pulse([54.18], t, 0.35), cam = { x: lerp(20, -10, k), y: lerp(30, 0, k), z: lerp(1.0, 1.07, easeInOut(k, 2)) + 0.015 * punch };
    const cx = csTrack(S31_CUP, t).x, cy = S31_Y;
    const reach = easeInOut(span(t, 53.86, 54.17), 2), hold = easeOut(span(t, 54.12, 54.34), 2), rel = easeInOut(span(t, 54.17, 54.55), 2), rhk = easeOut(span(t, 54.2, 54.52), 2);
    const warm = smooth(span(t, 54.17, 54.62)), sq = Math.sin(t * 2.6);
    layer(ctx, cam, 0.9, () => s31Table(ctx, t));
    layer(ctx, cam, 1.0, () => {
        csContact(ctx, cx + 10, cy + 26, 200, 34, 0.32);
        csTeacup(ctx, cx, cy, S31_S, t, { flip: true, steam: 0.55 + 0.6 * warm, bend: -30 * (1 - warm) });
        // Mom's hand: it brings the cup over by its side, lets go after her hands take it, and draws back out of frame
        const mh = { x: cx + 196 + 360 * rel, y: cy - 84 + 40 * rel, rot: -1.62 - 0.2 * rel, mirror: true, s: 1.36, grips: [0.34, 0.36, 0.4, 0.44].map(v => v - 0.22 * rel), spread: 0.04 + 0.06 * rel, ring: true, skin: MOM.skin, lx: -0.6, cuff: '#b4643e', armLen: 430, cuffLen: 420, t };
        if (rel < 0.999) csHandBack(ctx, mh);
        // her hands: up off the table, round the cup (left on the beat, right once Mom's is gone); a breath of a squeeze
        const L0 = { x: 190, y: 1690, rot: 1.0 }, L1 = { x: cx - 166, y: cy - 74, rot: 1.45 }, R0 = { x: 900, y: 2250, rot: -0.7 }, R1 = { x: cx + 150, y: cy - 40, rot: -1.3 };
        const gr = v => [v, v + 0.05, v + 0.08, v + 0.12];
        const LH = { x: lerp(L0.x, L1.x, reach), y: lerp(L0.y, L1.y, reach) - 50 * Math.sin(Math.PI * reach), rot: lerp(L0.rot, L1.rot, reach), s: 1.3, grips: gr(0.16 + 0.26 * hold + 0.02 * sq * hold), spread: 0.03 + 0.05 * Math.sin(Math.PI * reach) - 0.03 * hold, press: 0.45 * hold, warm: 0.15 + 0.85 * warm, skin: ELISE.skin, lx: 0.6, cuff: '#efe4cf', armLen: 430, cuffLen: 420, t };
        const RH = { x: lerp(R0.x, R1.x, rhk), y: lerp(R0.y, R1.y, rhk) - 40 * Math.sin(Math.PI * rhk), rot: lerp(R0.rot, R1.rot, rhk), mirror: true, s: 1.3, grips: gr(0.16 + 0.26 * easeOut(span(t, 54.42, 54.6), 2)), spread: 0.03 + 0.05 * Math.sin(Math.PI * rhk) - 0.03 * rhk, press: 0.4 * rhk, warm: 0.15 + 0.85 * warm, skin: ELISE.skin, lx: 0.6, cuff: '#efe4cf', armLen: 430, cuffLen: 420, t };
        csContact(ctx, LH.x - 60, LH.y + 120, 150, 30, 0.2 * (1 - reach) + 0.15, -0.3, 16);
        csHandBack(ctx, RH); csHandBack(ctx, LH);
        // the warmth: a glow from the cup that spreads into her fingers, and a ring of light on the beat
        glow(ctx, cx, cy - 90, 320, '#ffb060', 0.4 * warm * (0.85 + 0.15 * sq), 'screen');
        if (t > 54.17) { const v = span(t, 54.17, 54.6); ctx.save(); ctx.globalCompositeOperation = 'screen'; ctx.strokeStyle = `rgba(255,200,130,${0.45 * (1 - v)})`; ctx.lineWidth = 10 * (1 - v) + 2; ctx.filter = 'blur(6px)'; ctx.beginPath(); ctx.ellipse(cx, cy - 80, 190 + 260 * v, 70 + 100 * v, 0, 0, TAU); ctx.stroke(); ctx.restore(); }
    });
    csShafts(ctx, t, [{ x0: 900, y0: -100, x1: 300, y1: 1600, w0: 160, w1: 420, a: 0.13, col: '#ffdcaa' }]);
    csDust(ctx, t, { x: 0, y: 0, w: W, h: H, n: 70, a: 0.5, seed: 31 });
    ctx.save(); ctx.globalCompositeOperation = 'soft-light'; ctx.fillStyle = lgr(ctx, W, 0, 0, H, [[0, 'rgba(255,210,140,0.32)'], [1, 'rgba(60,30,40,0.36)']]); ctx.fillRect(0, 0, W, H); ctx.restore();
    csWarm(ctx, 0.15 + 0.2 * warm);
}, { post: { bloom: 0.45, grade: 'rgba(80,44,24,0.08)', vig: 0.7 } });
const S31_E = csActor([
    [54.627, { yaw: 0.26, pitch: 0.16, roll: 0.02, lookX: 0.32, lookY: 0.55, browUp: 0.3, browIn: 0.12, wet: 0.4 }],
    [54.86, { yaw: 0.3, pitch: 0.05, lookX: 0.66, lookY: -0.04, browUp: 0.26, browIn: 0.08, wet: 0.5 }, 'io'],     // she looks up at Mom
    [55.1, { smile: 0.46, cheek: 0.45, lidLow: 0.14, browUp: 0.14, browIn: 0.14, wet: 0.6 }, 'io'],
    [55.522, { smile: 0.56, cheek: 0.52, roll: 0.04 }, 'io'],
], { blinks: [[54.7, 0.16]], swallows: [54.95], breath: { rate: 12, amp: 0.7, seed: 311 }, seed: 312 });
const S31_M = csActor([
    [54.627, { yaw: -0.42, pitch: 0.12, lookX: -0.5, lookY: 0.5, browIn: 0.35, browUp: 0.42, sad: 0.2, press: 0.2 }],
    [54.9, { pitch: 0.05, lookX: -0.66, lookY: 0.04, browUp: 0.42, wide: 0.12, press: 0 }, 'io'],          // their eyes meet
    [55.18, { smile: 0.52, cheek: 0.44, sad: 0, browIn: 0.12, browUp: 0.24, wide: 0, lidLow: 0.16, tear: 0.55, wet: 0.7 }, 'io'],
    [55.522, { smile: 0.6, cheek: 0.5, tear: 0.62, roll: -0.04 }, 'io'],
], { blinks: [[55.36, 0.18]], sighs: [55.0], breath: { rate: 10, amp: 0.8, seed: 315 }, seed: 316 });
shot(S31_CUT, bt(31), (ctx, u, t) => {
    const k = u / (bt(31) - S31_CUT), cam = { x: lerp(0, 10, k), y: lerp(10, -10, k), z: lerp(1.02, 1.08, easeInOut(k, 2)) };
    layer(ctx, cam, 0.6, () => {
        csWallpaper(ctx, -400, -400, W + 800, H + 800, { wall: CS_ROOM.wall, seed: 9 });
        csSoft(ctx, 's31win', 8, c => csWindow(c, 330, -200, 420, 1300, t, { wind: 0.4, open: 0.4, sunX: 0.5, sunY: 0.3 }), 0.5);
        ctx.save(); ctx.globalCompositeOperation = 'screen'; ctx.fillStyle = rgr(ctx, 540, 520, 40, 900, [[0, 'rgba(255,226,176,0.6)'], [1, 'rgba(255,200,140,0)']]); ctx.fillRect(-400, -400, W + 800, H + 800); ctx.restore();
        csBokeh(ctx, t, { x: 260, y: 100, w: 560, h: 900, n: 10, r: 70, cols: ['#fff0c8', '#ffd090', '#ffe8b8'], a: 0.28, seed: 33 }); });
    layer(ctx, cam, 1.0, () => {
        csFig(ctx, 836, 820, 1.4, MOM, S31_M(t), CS_LT.sunL, t, { outfit: 'cardigan', twist: -0.36 });
        csFig(ctx, 262, 880, 1.52, ELISE, S31_E(t), CS_LT.sun, t, { outfit: 'knit', twist: 0.38 });
        // the tea's steam rising between them from the cup in her hands (below frame)
        csSteam(ctx, 540, 1900, 80, t, 1, { n: 3, h: 900, lw: 16, a: 0.22 });
    });
    csShafts(ctx, t, [{ x0: 600, y0: -100, x1: 520, y1: 1500, w0: 160, w1: 380, a: 0.2, col: '#ffdcaa' }]);
    csDust(ctx, t, { x: 0, y: 0, w: W, h: H, n: 60, a: 0.45, seed: 34, lit: (x, y) => clamp(1 - Math.abs(x - 540) / 380) });
    glow(ctx, 540, 420, 500, '#fff0d0', 0.3, 'screen');
    csWarm(ctx, 0.35);
}, { post: { bloom: 0.5, grade: 'rgba(80,40,20,0.08)', vig: 0.7 } });
CS_FLASH.push([bt(30), 0.25, '255,232,190', 0.15], [54.18, 0.18, '255,226,180', 0.06]);
// ---------------------------------------------------------------- S32: the engraving again, golden: the organs return, the heart beats on the kick
// her hand rises to her chest (as in S08, from her shoulder) and feels it: a beat under her palm; her eyes open to it
const ORG_R = [bt(31, 0), bt(31, 4), bt(31, 6), bt(31, 8), bt(31, 12)];
const S32_E = csActor([
    [55.522, { yaw: 0.06, pitch: 0.12, lookY: 0.4, blink: 0.9, smile: 0.2, browUp: 0.2 }],
    [55.8, { browUp: 0.4, browIn: 0.3, oh: 0.15, smile: 0.15 }, 's'],                            // the first beat under her hand
    [56.4, { pitch: 0.16, browUp: 0.3, browIn: 0.2, oh: 0, smile: 0.35, cheek: 0.3 }, 'io'],
    [56.75, { pitch: 0.2, lookY: 0.75, blink: 0, wet: 0.6, smile: 0.4 }, 'io'],                 // eyes open: she looks down at her hand
    [57.313, { pitch: 0.18, smile: 0.5, cheek: 0.45, lidLow: 0.2 }, 'io'],
], { sighs: [55.9], blinks: [[57.05, 0.16]], breath: { rate: 13, amp: 0.7, seed: 321 }, seed: 322 });
shot(bt(31), bt(32), (ctx, u, t) => {
    const k = u / BAR, cam = { x: 0, y: lerp(30, -30, k), z: lerp(1.1, 1.0, easeOut(k, 2)) }, back = ORG_R.map(tt => smooth(span(t, tt, tt + 0.3))), hb = pulse(KICK_T, t, 0.15);
    layer(ctx, cam, 0.6, () => { ctx.fillStyle = rgr(ctx, 540, 900, 50, 1300, [[0, '#4a2a18'], [1, '#140a06']]); ctx.fillRect(-300, -300, W + 600, H + 600); });
    layer(ctx, cam, 1.0, () => {
        const ex = S32_E(t), lift = easeOut(span(t, bt(31), bt(31) + 0.42), 2.5), pr = 0.35 + 0.35 * hb * back[0];
        const by = (ex.breathK || 0) * 7, hx = lerp(560, 600, lift), hy = lerp(1560, 1082, lift) + by - 3 * hb * back[0];
        const o = { outfit: 'knit', arms: [{ sd: -1, defer: true, split: false, hand: { x: hx, y: hy, rot: lerp(0.5, 0.95, lift), s: 1.42, grips: [0.12 + 0.06 * pr, 0.1 + 0.05 * pr, 0.12 + 0.05 * pr, 0.18], spread: 0.08, press: pr, warm: 0.4, t } }] };
        csFig(ctx, 540, 520, 1.5, ELISE, ex, CS_LT.sun, t, o);
        ctx.save(); ctx.globalCompositeOperation = 'multiply';
        csRibcage(ctx, 540, 836, 1.25, { a: 0.75, col: '#b8702a', gold: true, organs: { heart: back[0], lungL: back[1], lungR: back[2], liver: back[3], stomach: back[4] }, glow: 0.6 });
        ctx.globalCompositeOperation = 'screen';
        csRibcage(ctx, 540, 836, 1.25, { a: 0.7, col: '#ffd28a', gold: true, organs: { heart: back[0], lungL: back[1], lungR: back[2], liver: back[3], stomach: back[4] }, beat: hb * back[0], glow: 1.4 });
        glow(ctx, 575, 1080, 200 + 90 * hb, '#ffb070', (0.3 + 0.5 * hb) * back[0], 'screen');
        ctx.restore();
        for (let i = 0; i < 5; i++) { const pts = []; const r = rngFrom(140 + i), c = [[575, 1080], [400, 1050], [690, 1050], [430, 1300], [680, 1310]][i]; for (let j = 0; j < 40; j++) pts.push([c[0] + (r() - 0.5) * 520, c[1] + 220 + r() * 260]);
            const v = span(t, ORG_R[i] - 0.45, ORG_R[i] + 0.1); if (v > 0 && v < 1) csMotes(ctx, pts, v, { lift: 260, a: 0.9, seed: 150 + i, size: 3, col: '#ffd48a' }); }
        csContact(ctx, hx + 30, hy + 40, 120, 90, 0.3 * lift, 0.9, 14);
        for (const a of o.deferred || []) csArm(ctx, a);
        // the heartbeat line, alive now
        ctx.strokeStyle = 'rgba(255,210,150,0.6)'; ctx.lineWidth = 3; ctx.beginPath(); const y0 = 1560; ctx.moveTo(0, y0); const lk = lastEvent(KICK_T, t), ph = (t - lk) * 2200;
        for (let x = 0; x <= W; x += 6) { const d = x - ph; ctx.lineTo(x, y0 + (d > -60 && d < 60 ? -Math.sin((d + 60) / 120 * TAU) * 60 * Math.exp(-Math.abs(d) / 40) : 0)); } ctx.stroke();
    });
}, { post: { bloom: 0.55, grade: 'rgba(80,40,20,0.1)', vig: 0.88 } });
// ---------------------------------------------------------------- S33: over her shoulder: her hand meets the mirror; the frost melts
// one pose drives both: her real right arm (from her shoulder, the back of the hand toward us) and its reflection
// (the palm, its forearm running back to the reflected shoulder); the fingertips meet at the glass
const S33_E = csActor([
    [57.313, { yaw: 0.08, pitch: 0.03, lookX: 0.05, lookY: 0.05, browUp: 0.2, browIn: 0.15, wet: 0.4, sad: 0.05 }],
    [57.9, { lookX: 0.25, lookY: 0.12, browUp: 0.3 }, 'io'],                                         // she watches the hands meet
    [58.15, { wide: 0.15, browUp: 0.4, oh: 0.1 }, 's'],                                             // touch
    [58.6, { lookX: 0.02, lookY: 0.0, smile: 0.4, cheek: 0.4, lidLow: 0.2, wide: 0, oh: 0, browUp: 0.2 }, 'io'],
    [59.104, { smile: 0.5, cheek: 0.5, roll: 0.05 }, 'io'],
], { blinks: [[58.42, 0.18]], breath: { rate: 11, amp: 0.6, seed: 331 }, seed: 332 });
function s33Pose(t) {
    const rise = easeInOut(span(t, bt(32), bt(32, 6)), 2), touch = bt(32, 6), pr = smooth(span(t, touch - 0.05, touch + 0.15)) * (0.7 + 0.15 * Math.sin((t - touch) * 3));
    return { rise, touch, pr, x: lerp(760, 812, rise), y: lerp(1820, 1010, rise), rot: lerp(0.4, 0.04, rise), spread: 0.05 + 0.13 * rise, grips: [0.2, 0.18, 0.2, 0.26].map(v => v * (1 - rise) + 0.06) };
}
shot(bt(32), bt(33), (ctx, u, t) => {
    const k = u / BAR, cam = { x: 0, y: lerp(-40, -70, k), z: lerp(1.18, 1.26, easeInOut(k, 2)) };
    const P = s33Pose(t), melt = easeOut(span(t, P.touch, P.touch + 1.0), 2), ex = S33_E(t);
    layer(ctx, cam, 0.95, () => bedroomWall(ctx, t));
    layer(ctx, cam, 1.0, () => {
        mirWorld(ctx, t, {});
        // the reflection: the same pose, mirrored in depth: the palm faces us, its arm runs to the reflected right shoulder
        const rx = P.x + 34, ry = P.y - 16, RH = { x: rx, y: ry, rot: P.rot, s: 0.9, palm: true, spread: P.spread, grips: P.grips, press: P.pr, skin: ELISE.skin, lx: 0.6 };
        ctx.save(); csOval(ctx, MIR.cx, MIR.cy, MIR.rx, MIR.ry); ctx.clip();
        csFig(ctx, MIR.cx + 20, MIR.cy + 40, 1.12, ELISE, ex, CS_LT.sunL, t, { outfit: 'knit', twist: 0.05,
            arms: [{ sd: 1, split: false, layer: 'front', bend: 'out', Lu: 360, Lf: 300, rU: [54, 46], rF: [44, 36], hand: RH }] });
        ctx.restore();
        csFrost(ctx, MIR.cx, MIR.cy, MIR.rx, MIR.ry, 0.55 * (1 - melt), 5);
        mirFrameAndGlass(ctx, t, { frost: 0, sheen: 0.14 });
        if (t > P.touch) glow(ctx, P.x, P.y - 60, 160 + 400 * melt, '#ffe0b0', 0.5 * (1 - melt * 0.5), 'screen');
    });
    layer(ctx, cam, 1.2, () => {
        // her back; then her right arm from her shoulder (upper arm, elbow out, forearm up to the glass); the hand's back toward us
        csBackHead(ctx, 300, 1420, 1.55, ELISE, t, { outfit: 'knit' });
        const H0 = { x: P.x, y: P.y, rot: P.rot, s: 1.0, spread: P.spread, grips: P.grips, press: P.pr, skin: ELISE.skin, lx: -0.5, t };
        csContact(ctx, P.x + 4, P.y - 30, 60, 80, 0.16 * P.pr, 0, 10);
        csArm(ctx, { sh: [660, 1800], s: 1.55, outfit: 'knit', skin: ELISE.skin, lx: -0.5, elbow: [lerp(900, 946, P.rise), lerp(1900, 1560, P.rise)], rU: [62, 50], rF: [44, 32], hand: H0, t });
    });
    csShafts(ctx, t, [{ x0: 1200, y0: 200, x1: 200, y1: 900, w0: 90, w1: 260, a: 0.16, col: '#ffd9a0' }]);
    csDust(ctx, t, { x: 0, y: 200, w: W, h: 1300, n: 60, a: 0.45, seed: 33 });
}, { post: { bloom: 0.4, grade: 'rgba(60,40,30,0.1)', vig: 0.72 } });
// ---------------------------------------------------------------- S34: her face in the sun, smiling (a real smile: cheeks lift, eyes crinkle); the run to the hit
const S34_E = csActor([
    [59.104, { yaw: 0.22, pitch: 0.02, lookX: 0.25, lookY: -0.02, smile: 0.25, cheek: 0.2, browUp: 0.1, wet: 0.45 }],
    [59.5, { yaw: 0.14, lookX: 0.08, lookY: -0.04, smile: 0.62, cheek: 0.6, lidLow: 0.4, squint: 0.15, browUp: 0.15 }, 'io'],   // the smile reaches her eyes
    [59.85, { roll: 0.06, pitch: -0.03, smile: 0.75, cheek: 0.72, lidLow: 0.5, open: 1.05, jaw: 0.1 }, 'io'],                     // a breath of a laugh
    [60.3, { roll: 0.03, pitch: 0.0, yaw: 0.18, lookX: 0.18, smile: 0.66, cheek: 0.62, lidLow: 0.38, jaw: 0 }, 'io'],
    [60.896, { yaw: 0.2, lookX: 0.22, smile: 0.6 }, 'io'],
], { blinks: [[60.12, 0.18]], sighs: [59.78], breath: { rate: 12, amp: 0.6, seed: 341 }, seed: 342 });
shot(bt(33), BM.final_hit, (ctx, u, t) => {
    const k = u / (BM.final_hit - bt(33)), cam = { x: 0, y: lerp(0, -30, k), z: lerp(1.0, 1.08, easeInOut(k, 2)) + 0.12 * easeIn(span(t, bt(33, 8), BM.final_hit), 3) };
    layer(ctx, cam, 0.6, () => { ctx.fillStyle = lgr(ctx, 0, 0, W, H, [[0, '#ffe8c0'], [0.5, '#e8a868'], [1, '#7a4a30']]); ctx.fillRect(-300, -300, W + 600, H + 600);
        csBokeh(ctx, t, { x: 0, y: 0, w: W, h: 1400, n: 18, r: 90, cols: ['#fff2cc', '#ffd598', '#ffe8b8'], a: 0.32, seed: 34 }); });
    layer(ctx, cam, 1.0, () => { csFig(ctx, 520, 880, 2.25, ELISE, S34_E(t), CS_LT.sun, t, { outfit: 'knit', twist: 0.2 }); });
    csShafts(ctx, t, [{ x0: 1250, y0: 100, x1: 200, y1: 1000, w0: 120, w1: 380, a: 0.2, col: '#ffd9a0' }, { x0: 1250, y0: 600, x1: 300, y1: 1500, w0: 80, w1: 260, a: 0.14, col: '#ffe6bc', ph: 2 }]);
    csDust(ctx, t, { x: 0, y: 0, w: W, h: H, n: 80, a: 0.5, seed: 34 });
    glow(ctx, W + 40, 260, 620, '#ffd8a0', 0.4, 'screen');
    csWarm(ctx, 0.3);
}, { post: { bloom: 0.5, grade: 'rgba(80,40,20,0.08)', vig: 0.68 } });
// ---------------------------------------------------------------- S35: the HIT: the mirror again, exactly as at frame 0 (S01 drawn at t - 62.5)
shot(BM.final_hit, BM.duration + 0.001, (ctx, u, t) => { const tl = t - BM.duration; S01_FN(ctx, tl, tl); }, { post: S01_POST });
CS_FLASH.push([BM.final_hit, 0.85, '255,240,214', 0.22]);
// ---------------------------------------------------------------- captions
function csCaptions() {
    cap(0.10, 1.80, ['She was alive.'], ['alive'], { wordTimes: [[0.10, 0.30, 0.52]] });
    cap(1.86, 3.80, ['But she believed', 'she was dead.'], ['dead'], { hlCol: '#a9dcff', wordTimes: [[1.88, 2.02, 2.15], [2.78, 2.95, 3.10]] });
    cap(5.45, 8.25, ['Something felt wrong.'], ['wrong'], { hlCol: '#a9dcff', y: 1720 });
    cap(12.70, 15.90, ['She believed her', 'organs were gone.'], ['organs', 'gone'], { hlCol: '#a9dcff' });
    cap(19.90, 23.15, ['Why eat if you\'re', 'already dead?'], ['dead'], { hlCol: '#a9dcff', y: 330 });
    cap(27.87, 31.10, ['She felt like she', 'no longer existed.'], ['existed'], { hlCol: '#a9dcff', y: 1720 });
    cap(39.95, 42.95, ['A rare neuropsychiatric', 'condition.'], ['rare'], { hlCol: '#a9dcff', y: 330 });
    cap(47.20, 50.04, ['But recovery', 'is possible.'], ['recovery'], { hlCol: '#ffd28a', y: 1700 });
    cap(54.66, 57.20, ['She began to believe', 'she was alive.'], ['alive'], { hlCol: '#ffd28a', y: 1740 });
    cap(58.60, 61.80, ['She was always alive.'], ['always', 'alive'], { hlCol: '#ffd28a', y: 1700 });
}
