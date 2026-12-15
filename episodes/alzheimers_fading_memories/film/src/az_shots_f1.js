// ============================================================================
// ALZHEIMER'S final · F1 (9.231 - 11.077) · the kitchen, long ago: she taught her daughter to dance.
// One shot. Low on the sunny kitchen floor: the little girl's red shoes standing on her mother's cream shoes; they step
// on the beat. A whip-tilt (motion blur, on 9.92) climbs the polka-dot dress to their faces: the girl looks up
// laughing, her mother laughs down at her, their hands joined, swaying. The cymbal at 11.08 cuts to the mind.
// ============================================================================
'use strict';
const AZ_F1 = 9.231, AZ_F1_END = BM.bars[6];   // 11.077
// the feet, side view, low and close: Mom (left) faces right, the girl (right) faces left, standing on her mother's
// shoes. Framed from Mom's calves down; the girl's dress hem near the top. They step on the beat (the near pair, then
// the far pair), swaying; the sun from the window (right) rims the legs and throws soft shadows to the left.
function azDanceFeet(ctx, t, o = {}) {
    const S = AZ_SKIN.young, SK = AZ_SKIN_KID, ph = (t - AZ_F1) / BM.beat, sway = Math.sin(Math.PI * ph) * 14, step = k => Math.max(0, Math.sin(Math.PI * (ph + k))) ** 2;
    const lift = [step(0) * 26, step(1) * 26];
    const C = azKC(0), fy = 1150;
    // the base cabinets behind (oak doors, brass pulls), the kick plate, the sunny checkered floor
    ctx.fillStyle = lg(ctx, 0, -200, 0, fy, [[0, C.cabD], [0.5, C.cab], [1, C.cabD]]); ctx.fillRect(-200, -200, W + 400, fy + 200);
    for (let k = 0; k < 4; k++) { const x = -160 + k * 440; ctx.strokeStyle = col(C.cabD, 0.9); ctx.lineWidth = 8; ctx.strokeRect(x, -160, 410, fy - 120); ctx.fillStyle = col(C.cabL, 0.18); ctx.fillRect(x + 20, -140, 140, fy - 160); stRect(ctx, x + 180, 120, 80, 16, '#c8a050', 5); }
    ctx.fillStyle = '#3a2210'; ctx.fillRect(-200, fy - 70, W + 400, 70);
    ctx.save(); ctx.beginPath(); ctx.rect(-200, fy, W + 400, 1000); ctx.clip();
    for (let j = 0; j < 12; j++) for (let i = -10; i < 20; i++) { const y0 = fy + Math.pow(j / 12, 1.45) * 800, y1 = fy + Math.pow((j + 1) / 12, 1.45) * 800, sx = y => 1 + (y - fy) / 220;
        ctx.fillStyle = (i + j) % 2 ? C.floorA : C.floorB; ctx.beginPath(); ctx.moveTo(540 + (i * 150 - 540) * sx(y0), y0); ctx.lineTo(540 + ((i + 1) * 150 - 540) * sx(y0), y0); ctx.lineTo(540 + ((i + 1) * 150 - 540) * sx(y1), y1); ctx.lineTo(540 + (i * 150 - 540) * sx(y1), y1); ctx.closePath(); ctx.fill(); }
    ctx.fillStyle = 'rgba(255,240,220,0.08)'; ctx.fillRect(-200, fy, W + 400, 1000);
    ctx.globalCompositeOperation = 'screen'; ctx.fillStyle = rg(ctx, 860, fy + 320, 20, 700, [[0, 'rgba(255,214,150,0.6)'], [1, 'rgba(255,214,150,0)']]); ctx.fillRect(-200, fy, W + 400, 1000); ctx.globalCompositeOperation = 'source-over';
    ctx.restore();
    const ink = '#2a1a12';
    const cap = (x0, y0, r0, x1, y1, r1, sk, rim = 0.6) => { ctx.fillStyle = ink; b5Cap(ctx, x0, y0, r0, x1, y1, r1, 3); ctx.fill();
        ctx.fillStyle = lg(ctx, x0 - r0, 0, x0 + r0, 0, [[0, sk.dark], [0.3, sk.base], [0.62, sk.light], [0.86, sk.base], [1, ttHex(mix(sk.light, '#fff4dc', 0.5))]]); b5Cap(ctx, x0, y0, r0, x1, y1, r1); ctx.fill();
        ctx.save(); b5Cap(ctx, x0, y0, r0, x1, y1, r1); ctx.clip(); ctx.strokeStyle = col('#fff0d0', rim * 0.5); ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(x0 + r0 - 4, y0); ctx.lineTo(x1 + r1 - 4, y1); ctx.stroke(); ctx.restore(); };
    const pump = (x, y, s, dk) => { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); const c0 = dk ? '#d8c4a2' : '#f6e8cc', c1 = dk ? '#a08a6a' : '#cdb48c';
        ctx.fillStyle = ink; ctx.beginPath(); ctx.moveTo(-98, -62); ctx.quadraticCurveTo(-112, -10, -94, 2); ctx.lineTo(-72, 2); ctx.lineTo(-68, -14); ctx.quadraticCurveTo(40, -4, 152, 3); ctx.quadraticCurveTo(180, -6, 172, -32); ctx.quadraticCurveTo(122, -66, 40, -68); ctx.quadraticCurveTo(-30, -62, -98, -62); ctx.closePath(); ctx.fill();
        ctx.fillStyle = lg(ctx, 0, -66, 0, 0, [[0, c0], [0.65, c1], [1, '#6a5638']]); ctx.beginPath(); ctx.moveTo(-91, -57); ctx.quadraticCurveTo(-103, -12, -89, -4); ctx.lineTo(-76, -4); ctx.lineTo(-72, -19); ctx.quadraticCurveTo(40, -9, 149, -2); ctx.quadraticCurveTo(169, -8, 165, -29); ctx.quadraticCurveTo(119, -61, 40, -63); ctx.quadraticCurveTo(-30, -57, -91, -57); ctx.closePath(); ctx.fill();
        ctx.fillStyle = 'rgba(255,255,255,0.5)'; ctx.beginPath(); ctx.ellipse(100, -40, 44, 7, -0.2, 0, TAU); ctx.fill();
        ctx.strokeStyle = 'rgba(110,90,60,0.5)'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(-86, -14); ctx.quadraticCurveTo(40, -4, 150, 0); ctx.stroke();
        ctx.fillStyle = '#4a3420'; ctx.fillRect(-94, -8, 24, 10); ctx.restore(); };
    const mj = (x, y, s, rot, dk) => { ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s); const c0 = dk ? '#a83028' : '#d83a2e', c1 = dk ? '#5a1410' : '#8a1a14';
        ctx.fillStyle = ink; ctx.beginPath(); ctx.moveTo(66, -52); ctx.quadraticCurveTo(82, -10, 68, 3); ctx.lineTo(-76, 3); ctx.quadraticCurveTo(-98, -4, -92, -27); ctx.quadraticCurveTo(-62, -54, 0, -56); ctx.closePath(); ctx.fill();
        ctx.fillStyle = lg(ctx, 0, -50, 0, 0, [[0, c0], [0.55, c0], [1, c1]]); ctx.beginPath(); ctx.moveTo(61, -47); ctx.quadraticCurveTo(75, -10, 63, -3); ctx.lineTo(-73, -3); ctx.quadraticCurveTo(-91, -8, -86, -27); ctx.quadraticCurveTo(-59, -49, 0, -51); ctx.closePath(); ctx.fill();
        ctx.fillStyle = 'rgba(255,236,226,0.8)'; ctx.beginPath(); ctx.ellipse(-44, -36, 24, 5, 0.25, 0, TAU); ctx.fill(); ctx.beginPath(); ctx.ellipse(40, -30, 8, 14, 0.3, 0, TAU); ctx.fill();
        ctx.strokeStyle = c1; ctx.lineWidth = 9; ctx.beginPath(); ctx.moveTo(-8, -53); ctx.quadraticCurveTo(18, -74, 36, -55); ctx.stroke(); ctx.fillStyle = '#f2e6c8'; ctx.beginPath(); ctx.arc(36, -55, 6, 0, TAU); ctx.fill();
        ctx.fillStyle = '#efe6d6'; ctx.fillRect(-74, -3, 138, 5); ctx.restore(); };
    for (const [k, dx, dy, dk] of [[0, 96, -70, 1], [1, 0, 0, 0]]) {
        const ly = lift[k], mx = 300 + dx + sway, sy = 1520 + dy - ly;
        ctx.save(); if (dk) ctx.filter = 'brightness(0.72) saturate(0.9)';
        // soft contact shadow, cast left
        if (!dk) { ctx.fillStyle = `rgba(50,24,8,${0.5 - ly * 0.008})`; ctx.filter = 'blur(16px)'; ctx.beginPath(); ctx.ellipse(mx + 120, 1530, 380, 34, 0, 0, TAU); ctx.fill(); ctx.filter = 'none'; }
        // her leg: the calf (bulging at the back, to the left), the ankle, the instep above the vamp
        cap(mx - 150, -120, 90, mx - 120, 700, 64, S); cap(mx - 120, 700, 64, mx - 104, sy - 190, 42, S);
        ctx.fillStyle = ink; ctx.beginPath(); ctx.ellipse(mx - 30, sy - 150, 96, 40, 0.42, 0, TAU); ctx.fill(); ctx.fillStyle = lg(ctx, mx - 110, sy - 200, mx + 40, sy - 110, [[0, S.base], [0.6, S.light], [1, S.base]]); ctx.beginPath(); ctx.ellipse(mx - 30, sy - 150, 92, 36, 0.42, 0, TAU); ctx.fill();
        pump(mx, sy, 2.4, dk);
        // the girl: her shoe on her mother's toe box (tilted with it), her ankle sock, her shin up to her hem
        const gx = mx + 300, gy = sy - 150, rot = 0.27;
        cap(gx + 92, 360, 50, gx + 84, gy - 112, 33, SK);
        ctx.fillStyle = ink; b5Cap(ctx, gx + 84, gy - 200, 38, gx + 78, gy - 88, 38, 3); ctx.fill();
        ctx.fillStyle = lg(ctx, gx + 40, 0, gx + 120, 0, [[0, '#cfcac2'], [0.55, '#ffffff'], [1, '#e2ded6']]); b5Cap(ctx, gx + 84, gy - 200, 38, gx + 78, gy - 88, 38); ctx.fill();
        ctx.strokeStyle = 'rgba(170,160,150,0.8)'; ctx.lineWidth = 3; for (let q = -3; q <= 3; q++) { ctx.beginPath(); ctx.arc(gx + 84 + q * 11, gy - 200, 7, 0, Math.PI); ctx.stroke(); }
        mj(gx, gy, 1.75, rot, dk);
        ctx.restore();
    }
    // the girl's dress hem (mustard, pleated), swinging
    const sw2 = Math.sin(Math.PI * ph - 0.6) * 16, hy = 400, gx0 = 560 + sway;
    ctx.fillStyle = ink; ctx.beginPath(); ctx.moveTo(gx0 - 6, -200); ctx.lineTo(1300, -200); ctx.lineTo(1300, hy + 6); for (let k = 0; k <= 8; k++) ctx.lineTo(1300 - k * 92, hy + 6 + (k % 2 ? 16 : -2) + 8 * Math.sin(k * 1.7 - ph)); ctx.lineTo(gx0 - 6 - sw2 * 0.4, hy - 4); ctx.closePath(); ctx.fill();
    ctx.fillStyle = lg(ctx, gx0, 0, gx0 + 560, 0, [[0, '#9a6e1c'], [0.3, '#e2b04a'], [0.7, '#d9a63a'], [1, '#a87a22']]); ctx.beginPath(); ctx.moveTo(gx0, -200); ctx.lineTo(1300, -200); ctx.lineTo(1300, hy); for (let k = 0; k <= 8; k++) ctx.lineTo(1300 - k * 92, hy + (k % 2 ? 16 : -2) + 8 * Math.sin(k * 1.7 - ph)); ctx.lineTo(gx0 - sw2 * 0.4, hy - 10); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = 'rgba(120,60,20,0.35)'; ctx.lineWidth = 6; for (let k = 0; k < 7; k++) { ctx.beginPath(); ctx.moveTo(gx0 + 50 + k * 92, -200); ctx.lineTo(gx0 + 44 + k * 92, hy); ctx.stroke(); }
    ctx.fillStyle = lg(ctx, 0, hy - 80, 0, hy + 10, [[0, 'rgba(255,230,180,0)'], [1, 'rgba(255,230,180,0.25)']]); ctx.fillRect(gx0, hy - 80, 800, 96);
}
// the faces: the girl near (right, lower) looking up, laughing; her mother bends to her, laughing; hands joined
const AZ_F1_KID = [[9.92, { shut: 0.7, smile: 0.76, cheek: 0.52, squint: 0.08, open: 1.06, wide: 0.1, browUp: 0.42, lookX: -0.5, lookY: -0.55, yaw: -0.22, roll: -0.12, pitch: -0.1 }],
    [10.38, { shut: 0.62, smile: 0.84, cheek: 0.6, squint: 0.16, roll: -0.18 }, { shape: 'settle' }], [10.62, { smile: 0.8, squint: 0.1, roll: -0.13 }], [11.08, { smile: 0.82, roll: -0.16 }]];
const AZ_F1_MOM = [[9.92, { shut: 0.55, smile: 0.76, cheek: 0.7, squint: 0.4, browUp: 0.32, jaw: 0.02, lookX: 0.46, lookY: 0.6, yaw: 0.22, roll: 0.16, pitch: 0.1 }],
    [10.4, { shut: 0.45, smile: 0.82, cheek: 0.76, squint: 0.48, jaw: 0.04, roll: 0.2 }, { shape: 'settle' }], [11.08, { smile: 0.8, roll: 0.17 }]];
function azF1Faces(ctx, t, lt) {
    const ph = (t - AZ_F1) / BM.beat, sway = Math.sin(Math.PI * ph);
    const cam = { z: 1 + 0.03 * clamp((t - 9.92) / 1.2), x: 0, y: 0, r: 0.02 * sway };
    soft(ctx, 'f1kit', 7, x => layer(x, cam, 0.35, () => { x.save(); x.translate(540, 900); x.scale(1.35, 1.35); x.translate(-540 - 120 + sway * 6, -700); azKitchen(x, t, { era: 0, h: 8, m: 20 }); x.restore(); }));
    glow(ctx, 900, 420, 700, '#ffd8a0', 0.22);
    // she bends to her daughter: her head tipped toward the little one, both laughing; they sway together
    const M = { P: AZ_YOUNG, ex: azWithBlink(azAct(AZ_F1_MOM, t), t, [10.7]), Lt: AZ_LT.gold, t, cx: 400 + sway * 16, cy: 760, s: 1.2, twist: 0.2, lean: 0.12 + 0.03 * sway, armL: null, armR: null };
    const K = { P: AZ_KID, ex: azWithBlink(azAct(AZ_F1_KID, t), t, [10.95]), Lt: AZ_LT.goldL, t, cx: 710 + sway * 20, cy: 1150, s: 1.42, twist: -0.22, lean: -0.06 - 0.03 * sway, armL: null, armR: null };
    stCU(ctx, cam, M); stCU(ctx, cam, K);
    azPetals(ctx, t, 30, 91, ['#fff4dc', '#ffe8c0'], [0, 0, W, H], { fall: -20, drift: 30, size: 3, a: 0.45 });
    ctx.save(); ctx.globalCompositeOperation = 'screen'; ctx.fillStyle = lg(ctx, 1080, 200, 200, 1300, [[0, 'rgba(255,214,160,0.2)'], [1, 'rgba(255,214,160,0)']]); ctx.fillRect(0, 0, W, H); ctx.restore();
}
const AZ_F1_TILT = 9.92;
shot(AZ_F1, AZ_F1_END, (ctx, lt, t, dur) => {
    // feet (held), then the whip-tilt up the dress to the faces (0.2 s, motion-blurred), then the faces
    const u = easeInOut(clamp((t - AZ_F1_TILT) / 0.2), 2.2), v = clamp((t - AZ_F1_TILT) / 0.2);
    if (u < 1) { const c = pooled('f1feet', W, H), x = c.getContext('2d'); x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, W, H); x.save(); const z = 1 + 0.04 * clamp(lt / 0.7); x.translate(540, 1200); x.scale(z, z); x.translate(-540, -1200); azDanceFeet(x, t); x.restore();
        ctx.save(); ctx.translate(0, u * H * 1.1); if (v > 0 && v < 1) ctx.filter = `blur(${(10 * Math.sin(Math.PI * v)).toFixed(1)}px)`; ctx.drawImage(c, 0, 0); ctx.restore(); }
    if (u > 0) { const c = pooled('f1face', W, H), x = c.getContext('2d'); x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, W, H); x.save(); azF1Faces(x, t, lt); x.restore();
        ctx.save(); ctx.translate(0, (u - 1) * H * 1.1); if (v > 0 && v < 1) ctx.filter = `blur(${(10 * Math.sin(Math.PI * v)).toFixed(1)}px)`; ctx.drawImage(c, 0, 0); ctx.restore(); }
    // the dress between them during the tilt (polka dots streaking past)
    if (v > 0 && v < 1) { const y = (u - 0.5) * H * 1.1 + H / 2; ctx.save(); ctx.filter = 'blur(12px)'; ctx.fillStyle = '#efe4cc'; ctx.fillRect(0, y - 420, W * 0.6, 840); ctx.fillStyle = '#d9a63a'; ctx.fillRect(W * 0.58, y - 300, W * 0.42, 600); ctx.restore(); }
}, { post: { grade: AZ_GR.gold, vig: 0.84, bloom: 0.1, grain: 0.08 }, name: 'F1 the kitchen dance' });
