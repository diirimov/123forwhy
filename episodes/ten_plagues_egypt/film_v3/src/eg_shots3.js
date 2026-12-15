// ============================================================================
// THE TEN PLAGUES OF EGYPT · V3 · plagues VII–X and the Exodus (32.239 → 65.000 on the LOCKED track A), told as the
// biblical account (Exodus 9:22 – 12:42). Every cut and action sits on a measured event of the score.
//   HAIL (32.239)      H1 the staff raised to the storm, lightning on the duff (33.134) and the clap (33.582) · H2 hail
//                      and fire flatten the barley and flax, fire runs along the ground on the duff (34.925) · H3 Meryt
//                      shields Kha in a doorway, lightning on 36.716 · H4 Pharaoh at the window: afraid on 38.508
//   LOCUSTS (39.403)   LC1 the staff stretched east, the wind gusts on the stop-time hits · LC2 palms bend, a brown band
//                      on the horizon · LC3 Nefret looks up, the light dims on each hit · LC4 the wall rushes in on the
//                      gliss · LC5 THE PEAK (42.985): the city engulfed · LC6 a crowd shields in unison on the claps ·
//                      LC7 the stripped field (46.567) · LC8 Pharaoh shields his face
//   DARKNESS (48.358)  D1 the sun goes dark over the city · D2 a man and his lamp · D3a far off, Goshen has light ·
//                      D3b Pharaoh's face by a trembling lamp
//   FIRSTBORN (53.731) X1 the marked door closes (55.075) · X2 a cold mist passes down the lane; lamps die on the kicks,
//                      the marked house keeps its light · X3 (57.313) the empty chair, the toy, Pharaoh kneeling, the crown
//                      on the floor · X4 his grief; the hand opens: "Go" (60.000)
//   EXODUS (60.896)    E1 dawn: the long column leaves along the clear Nile · E2 Pharaoh alone on the terrace · E3 the
//                      final hit (64.478): the S1 close-up again, the face hardening, looping into frame 0
// Moses and Aaron appear only as backlit silhouettes; no gore; Meryt and Kha are not in the firstborn sequence.
// ============================================================================
'use strict';
const C3 = {
    lampMan: egCitizen(163), shieldA: egCitizen(131, { female: true }), shieldB: egCitizen(137, { female: false }), shieldC: egCitizen(141, { old: true, female: false }),
    shieldD: egCitizen(149, { female: true, old: true }), servant: egCitizen(157),
};
const LT_STORM = { x: 0.6, key: '#b8c8ff', amb: '#0a1020', rim: '#d8e4ff', rimK: 1, k: 0.8 };
const LT_LAMP = { x: -0.45, key: '#ffb060', amb: '#06040a', rim: '#ff9a40', rimK: 0.85, k: 0.9 };
const LT_MOON = { x: 0.5, key: '#a9bcff', amb: '#0b1230', rim: '#c8d4ff', rimK: 0.9, k: 0.7 };
const LT_DAWN = { x: 0.55, key: '#ffd8a8', amb: '#1a2030', rim: '#ffe6c0', rimK: 0.95, k: 1 };
const LT_DUST = { x: 0.5, key: '#f0c890', amb: '#2a1a10', rim: '#ffd890', rimK: 0.8, k: 0.85 };
function ltK(L, k, rimK) { return Object.assign({}, L, { k: L.k * k, rimK: (rimK ?? 1) * L.rimK }); }
// a distant city skyline in silhouette on a horizon line: flat roofs, a pylon, an obelisk, palms (screen space)
function egSkyline(ctx, hy, seed, c, s = 1, t = 0, o = {}) {
    const r = rngFrom(seed); ctx.fillStyle = c;
    ctx.beginPath(); ctx.moveTo(-20, hy + 4);
    let x = -20;
    while (x < W + 20) { const w = (20 + r() * 60) * s, h = (10 + r() * 34) * s; ctx.lineTo(x, hy - h); ctx.lineTo(x + w, hy - h); x += w; if (r() < 0.25) { ctx.lineTo(x, hy - h * 0.4); } }
    ctx.lineTo(W + 20, hy + 4); ctx.closePath(); ctx.fill();
    const px = o.pylonX ?? 380; ctx.beginPath(); ctx.moveTo(px - 70 * s, hy); ctx.lineTo(px - 56 * s, hy - 96 * s); ctx.lineTo(px - 10 * s, hy - 96 * s); ctx.lineTo(px - 4 * s, hy); ctx.moveTo(px + 4 * s, hy); ctx.lineTo(px + 10 * s, hy - 96 * s); ctx.lineTo(px + 56 * s, hy - 96 * s); ctx.lineTo(px + 70 * s, hy); ctx.closePath(); ctx.fill();
    const ox = o.obeliskX ?? 700; ctx.beginPath(); ctx.moveTo(ox - 7 * s, hy); ctx.lineTo(ox - 5 * s, hy - 120 * s); ctx.lineTo(ox, hy - 132 * s); ctx.lineTo(ox + 5 * s, hy - 120 * s); ctx.lineTo(ox + 7 * s, hy); ctx.closePath(); ctx.fill();
    for (let i = 0; i < (o.palms ?? 9); i++) egPalmSil(ctx, r() * W, hy + 2, (0.35 + r() * 0.3) * s, o.bend || 0, t, c, i);
}
// a palm in silhouette (screen space): trunk curve and fronds; bend 0..1 bows it to -x (east wind from the right)
function egPalmSil(ctx, x, y, s, bend, t, c, seed = 0) {
    const sw = Math.sin(t * 2.3 + seed) * 0.04 + bend * (0.55 + 0.12 * Math.sin(t * 9 + seed * 1.7));
    const top = [x - Math.sin(sw) * 260 * s, y - Math.cos(sw) * 260 * s];
    ctx.strokeStyle = c; ctx.fillStyle = c; ctx.lineCap = 'round'; ctx.lineWidth = 9 * s;
    ctx.beginPath(); ctx.moveTo(x, y); ctx.quadraticCurveTo(x + 14 * s, y - 140 * s, top[0], top[1]); ctx.stroke();
    for (let f = 0; f < 9; f++) { const a = -Math.PI / 2 + (f - 4) * 0.42 - sw * 1.6 - bend * 0.5, L = (110 + 30 * Math.sin(f * 2.1)) * s, droop = 40 * s + bend * 30 * s;
        const ex = top[0] + Math.cos(a) * L - bend * 60 * s, ey = top[1] + Math.sin(a) * L * 0.6 + droop;
        ctx.lineWidth = 7 * s; ctx.beginPath(); ctx.moveTo(top[0], top[1]); ctx.quadraticCurveTo((top[0] + ex) / 2, (top[1] + ey) / 2 - 30 * s, ex, ey); ctx.stroke(); }
}
// a ground plane gradient below a horizon line, with a few soft furrows
function egPlain(ctx, hy, c0, c1, t, o = {}) {
    ctx.fillStyle = lg(ctx, 0, hy, 0, H, [[0, c0], [1, c1]]); ctx.fillRect(-20, hy, W + 40, H - hy + 20);
    if (o.furrows) { ctx.strokeStyle = col(o.furrows, 0.25); for (let i = 1; i < 14; i++) { const y = hy + Math.pow(i / 14, 2.2) * (H - hy); ctx.lineWidth = 1 + i * 0.4; ctx.beginPath(); ctx.moveTo(-20, y); ctx.lineTo(W + 20, y + 6); ctx.stroke(); } }
}
// lightning envelope over several strike times
function egStrikes(t, list) { let m = 0; for (const s of list) m = Math.max(m, egStrike(t, s)); return m; }
// ================================================================ VII · HAIL (32.239 → 39.403)
const H_STRIKES = [33.134, 33.582, 34.925, 35.821, 36.716, 38.508];
// ---------------------------------------------------------------- H1 · the staff raised to the storm (32.239 → 34.030)
shot(32.2388, 34.0299, (ctx, u, t) => {
    const p = u / 1.791, fl = egStrikes(t, H_STRIKES), sheet = 0.22 * Math.max(0, fbm(t * 5, 31)) + 0.1;
    const cam = egCam({ x: 0, z: 0, h: 10, f: 1000, hy: 1180 - 30 * p });
    egStormSky(ctx, cam, t, { fire: 0.35 + 0.3 * clamp((t - 33.2) / 0.6), wind: 2.2, seed: 21, flash: Math.max(fl, sheet) });
    // the cloud base glows from within (sheet lightning between the strikes)
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = rg(ctx, 420 + 200 * Math.sin(t * 1.3), 380, 0, 700, [[0, col('#6a7ab8', 0.22 * Math.max(fl, sheet))], [1, col('#6a7ab8', 0)]]); ctx.fillRect(0, 0, W, cam.hy); ctx.restore();
    egBolt(ctx, 300, -40, 230, cam.hy - 6, 71, egStrike(t, 33.134), 7);
    egBolt(ctx, 860, -40, 980, cam.hy - 4, 73, egStrike(t, 33.582), 6);
    egSkyline(ctx, cam.hy, 33, ttHex(mix('#141626', '#6a74a0', 0.6 * fl)), 1.1, t, { pylonX: 300, obeliskX: 820, bend: 0.25 });
    const fk = clamp((t - 33.2) / 0.5);
    if (fk > 0) { egGroundFire(ctx, t, [[230, cam.hy - 2, 0.3 * fk, 1], [266, cam.hy, 0.22 * fk, 2], [980, cam.hy, 0.28 * clamp((t - 33.62) / 0.4), 3]], 1); glow(ctx, 240, cam.hy - 20, 260, '#ff7a2a', 0.3 * fk); }
    egPlain(ctx, cam.hy, ttHex(mix('#2a2c3c', '#5a6088', 0.5 * fl)), '#0a0b12', t, { furrows: '#3a4058' });
    // the rise (rock and scrub, rim-lit by the flashes) and the figure: he raises the staff to the sky on the downbeat
    const gy = 1500;
    ctx.fillStyle = lg(ctx, 0, gy - 160, 0, H, [[0, ttHex(mix('#1c1e2c', '#4a5274', 0.55 * fl))], [1, '#05060a']]); ctx.beginPath(); ctx.moveTo(-40, gy + 70); ctx.quadraticCurveTo(520, gy - 170, 1140, gy - 10); ctx.lineTo(1140, H + 20); ctx.lineTo(-40, H + 20); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = col('#c8d4ff', 0.15 + 0.5 * fl); ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(-40, gy + 70); ctx.quadraticCurveTo(520, gy - 170, 1140, gy - 10); ctx.stroke();
    { const r = rngFrom(5); ctx.fillStyle = '#06070c'; for (let i = 0; i < 26; i++) { const x = r() * W, y = gy - 60 + r() * 90 + Math.abs(x - 560) * 0.12, h = 20 + r() * 50; ctx.beginPath(); ctx.moveTo(x - 4, y + 10); ctx.lineTo(x + Math.sin(t * 4 + i) * 6, y - h); ctx.lineTo(x + 5, y + 10); ctx.closePath(); ctx.fill(); } }
    const lift = easeOut(clamp((t - 32.2388 + 0.06) / 0.4), 2.2);
    egRobed(ctx, 640, gy - 40, 0.62, { arm: [lerp(0.4, 2.45, lift), lerp(0.5, 2.75, lift)], arm2: [lerp(0.2, 0.5, lift), lerp(0.1, 0.7, lift)], open: 0.3, staff: 1, staffAng: lerp(0.1, -0.32, lift), staffL: 640, lean: -0.04 * lift, wind: 0.9, t, dir: -1, c: '#07080e', rim: ttHex(mix('#6a7ab0', '#ffffff', fl)), rimSide: 1 });
    glow(ctx, 640, gy - 700, 500, '#8a9aff', 0.12 * fl);
    const hk = clamp((t - 33.25) / 0.6);
    if (hk > 0) egHail(ctx, t, { seed: 13, n: Math.round(320 * hk), slant: -0.28, gy: H });
    egMood(ctx, 'storm', 0.45);
    if (fl > 0.02) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = col('#9aaaff', 0.12 * fl); ctx.fillRect(0, 0, W, H); ctx.restore(); }
}, { post: { grade: 'rgba(30,40,90,0.2)', vig: 0.85 } });
// ---------------------------------------------------------------- H2 · hail and fire in the barley and flax (34.030 → 35.821)
const H2_FIRE = (() => { const r = rngFrom(229), L = []; for (let i = 0; i < 26; i++) { const u = i / 25; L.push({ X: lerp(-7, 6, u) + (r() - 0.5) * 0.8, Z: 8 + 4 * Math.sin(u * 5.2) + r() * 2, d: u * 0.75 + r() * 0.1, s: 0.5 + r() * 0.35, sd: i }); } return L; })();
shot(34.0299, 35.8209, (ctx, u, t) => {
    const p = u / 1.791, fl = egStrikes(t, H_STRIKES);
    const cam = egCam({ x: 0.3 * p, z: -0.2 + 0.5 * p, h: 1.15, f: 950, hy: 760 });
    egStormSky(ctx, cam, t, { fire: 0.55, wind: 2.6, seed: 23, flash: fl });
    egBolt(ctx, 640, -40, 560, cam.hy - 4, 75, egStrike(t, 34.925), 7);
    egSkyline(ctx, cam.hy, 35, ttHex(mix('#100e14', '#5a5470', 0.6 * fl)), 0.8, t, { pylonX: 820, obeliskX: 180, palms: 6, bend: 0.3 });
    egPlain(ctx, cam.hy, '#2a2418', '#0a0806', t);
    // the fire runs along the ground from the left on the duff (34.925): each tongue lights in turn, then keeps burning
    const run = clamp((t - 34.925) / 0.85), fireK = clamp((t - 34.92) / 0.1);
    const pts = [];
    for (const f of H2_FIRE) { const k = clamp((run - f.d) / 0.12); if (k <= 0) continue; const q = egP(cam, f.X, 0, f.Z); if (!q) continue; pts.push([q[0], q[1], f.s * q[2] / 130 * k, f.sd]); }
    if (pts.length) { pts.sort((a, b) => a[1] - b[1]); for (let i = 0; i < pts.length; i += 3) { const q = pts[i]; glow(ctx, q[0], q[1] - 40 * q[2], 220 * q[2], '#ff6a20', 0.1 * fireK); } }
    // the field: hail sweeps in from the far rows and flattens the barley and flax toward us (Exodus 9:25, 31)
    const flat = clamp((t - 34.15) / 1.3);
    egField(ctx, cam, t, { seed: 17, n: 1500, w: 8, d: 24, z0: 2.8, wind: 1.3, flat, flatDelay: (X, Z) => (1 - (Z - cam.z) / 26) * 0.7, c: '#8a7840', ear: '#b89a50' });
    egGroundFire(ctx, t, pts, 0.8 * fireK);
    // the nearest stalks: soft, dark, beaten down last
    egLayer(ctx, 'egH2fg', 7, c2 => egField(c2, cam, t, { seed: 18, n: 170, w: 2.6, d: 1.7, z0: 1.05, wind: 1.6, flat: clamp(flat * 1.15 - 0.2), c: '#3a2c18', ear: '#5a4828' }));
    egHail(ctx, t, { seed: 15, n: 420, slant: -0.3, gy: H, ground: [cam.hy + 30, H], nb: 170 });
    // the fire lights the field orange from below; the lightning cold from above
    ctx.save(); ctx.globalCompositeOperation = 'soft-light'; ctx.fillStyle = lg(ctx, 0, cam.hy, 0, H, [[0, col('#ff7a2a', 0.0)], [0.4, col('#ff7a2a', 0.45 * fireK)], [1, col('#ff5a1a', 0.2 * fireK)]]); ctx.fillRect(0, cam.hy, W, H - cam.hy); ctx.restore();
    if (fl > 0.02) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = col('#9aaaff', 0.14 * fl); ctx.fillRect(0, 0, W, H); ctx.restore(); }
    egMood(ctx, 'storm', 0.4);
}, { post: { grade: 'rgba(40,30,60,0.2)', vig: 0.95 } });
// ---------------------------------------------------------------- H3 · Meryt shields Kha in the doorway (35.821 → 37.164)
function egDoorway(ctx, t, fl, o = {}) {
    // a mud-brick house front at night in the storm, a deep doorway (dark interior with an oven glow) centred
    const dx0 = o.x0 ?? 250, dx1 = o.x1 ?? 830, top = o.top ?? 300;
    ctx.fillStyle = '#04050a'; ctx.fillRect(0, 0, W, H);
    // interior: a far wall faintly lit by the oven at the left, shelves with jars
    ctx.fillStyle = lg(ctx, dx0, 0, dx1, 0, [[0, '#2a140c'], [0.4, '#140a08'], [1, '#0a0608']]); ctx.fillRect(dx0, top, dx1 - dx0, H);
    glow(ctx, dx0 + 80, 1100, 420, '#ff8a3a', 0.28 * (0.85 + 0.15 * fbm(t * 4, 2)));
    ctx.fillStyle = '#1e100a'; for (let i = 0; i < 3; i++) ctx.fillRect(dx0 + 60 + i * 140, 520, 110, 10);
    for (let i = 0; i < 5; i++) { ctx.fillStyle = ['#3a2014', '#2a160e', '#40261a'][i % 3]; ellipse(ctx, dx0 + 90 + i * 80, 500, 26, 34); ctx.fill(); }
    // the wall around the doorway: plastered brick, cold storm light from the upper right
    const wall = ttHex(mix('#3a3848', '#a8b0d0', 0.55 * fl));
    ctx.fillStyle = lg(ctx, 0, 0, W, H, [[0, wall], [1, ttHex(mix('#14141e', '#4a5070', 0.5 * fl))]]);
    ctx.beginPath(); ctx.rect(0, 0, W, H); ctx.moveTo(dx0, H + 10); ctx.lineTo(dx0, top); ctx.lineTo(dx1, top); ctx.lineTo(dx1, H + 10); ctx.closePath(); ctx.fill('evenodd');
    ctx.strokeStyle = col('#000', 0.18); ctx.lineWidth = 2; for (let y = 40; y < H; y += 58) { const off = (Math.floor(y / 58) % 2) * 60; for (let x = -off; x < W; x += 120) { if (x > dx0 - 110 && x < dx1 && y > top) continue; ctx.strokeRect(x, y, 120, 58); } }
    // the lintel and the jambs (wood), deep reveal
    ctx.fillStyle = '#2a1c14'; ctx.fillRect(dx0 - 40, top - 60, dx1 - dx0 + 80, 64);
    ctx.fillStyle = col('#c8d4ff', 0.12 + 0.3 * fl); ctx.fillRect(dx0 - 40, top - 60, dx1 - dx0 + 80, 6);
    ctx.fillStyle = '#1a120c'; ctx.fillRect(dx0 - 36, top, 36, H); ctx.fillRect(dx1, top, 36, H);
}
shot(35.8209, 37.1642, (ctx, u, t) => {
    const p = u / 1.343, fl = egStrikes(t, H_STRIKES);
    egDoorway(ctx, t, fl, { top: 250 });
    // the two at the threshold: she holds him against her, looking up at the sky; the flash on 36.716 makes her flinch
    // (a blink, the shoulders up) and he burrows into her
    const fk = clamp((t - 36.716) / 0.08) * Math.exp(-Math.max(0, t - 36.8) / 0.4);
    const Lt = Object.assign({}, LT_STORM, { k: 0.45 + 0.7 * fl, rimK: 0.6 + 0.6 * fl });
    egMotherChild(ctx, 560 + 4 * p, 700 + 14 * fk, 0.98, t, 1, 1, Lt, { mlook: 0.35, mlookY: -0.35, myaw: 0.2, mpitch: -0.08 + 0.06 * fk, mblink: fk > 0.35 ? 1 : null, mlean: -0.03 * fk });
    // hail and the wet ground outside, in front of the step (the bottom of the frame)
    egHail(ctx, t, { seed: 19, n: 360, slant: -0.22, gy: H, ground: [1560, H], nb: 140 });
    ctx.fillStyle = lg(ctx, 0, 1560, 0, H, [[0, col('#1a1c28', 0.0)], [0.2, col('#1a1c28', 0.85)], [1, '#06070c']]); ctx.fillRect(0, 1560, W, H - 1560);
    if (fl > 0.02) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = col('#9aaaff', 0.16 * fl); ctx.fillRect(0, 0, W, H); ctx.restore(); }
    egMood(ctx, 'storm', 0.35);
}, { post: { grade: 'rgba(30,40,90,0.22)', vig: 0.9 } });
// ---------------------------------------------------------------- H4 · Pharaoh at the window: afraid (37.164 → 39.403)
shot(37.1642, 39.4030, (ctx, u, t) => {
    const p = u / 2.239, fl = egStrikes(t, H_STRIKES), th = egStrike(t, 37.612) * 0.5;
    const cam = egCam({ x: -3.5, z: 6, h: 1.7, f: 950, hy: 900 });
    egLayer(ctx, 'egH4b', 5, c2 => { egThroneHall(c2, cam, t, { lit: 0.05, fire: 0.5, storm: true }); egMood(c2, 'storm', 0.7);
        if (fl > 0.02) { c2.save(); c2.globalCompositeOperation = 'lighter'; c2.fillStyle = col('#9aaaff', 0.25 * fl); c2.fillRect(0, 0, W, H); c2.restore(); } });
    // the window at the left: a tall stone grille open on the storm; hail streaks and the flash behind it
    const wx0 = 40, wx1 = 330, wy0 = 260, wy1 = 1150;
    ctx.save(); ctx.beginPath(); ctx.rect(wx0, wy0, wx1 - wx0, wy1 - wy0); ctx.clip();
    ctx.fillStyle = lg(ctx, 0, wy0, 0, wy1, [[0, ttHex(mix('#2a3456', '#e0e8ff', fl))], [1, ttHex(mix('#3a3a5a', '#8a9ad0', fl))]]); ctx.fillRect(wx0, wy0, wx1 - wx0, wy1 - wy0);
    egBolt(ctx, 220, wy0 - 20, 140, wy1, 77, egStrike(t, 38.508), 5);
    egHail(ctx, t, { seed: 21, n: 160, slant: -0.25 });
    ctx.restore();
    ctx.fillStyle = '#16121a'; for (let i = 1; i < 4; i++) ctx.fillRect(lerp(wx0, wx1, i / 4) - 9, wy0, 18, wy1 - wy0);
    ctx.fillStyle = '#2a2230'; ctx.fillRect(wx0 - 24, wy0 - 30, wx1 - wx0 + 48, 34); ctx.fillRect(wx0 - 24, wy1, wx1 - wx0 + 48, 30);
    // the cold window light falls across the floor and on him
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = lg(ctx, wx1, 0, 900, 0, [[0, col('#8aa0ff', 0.1 + 0.3 * fl)], [1, col('#8aa0ff', 0)]]); ctx.beginPath(); ctx.moveTo(wx1, wy0); ctx.lineTo(1080, 700); ctx.lineTo(1080, 1700); ctx.lineTo(wx1, wy1); ctx.closePath(); ctx.fill(); ctx.restore();
    // Pharaoh: hard and watchful; thunder (37.612) makes him blink; the great flash (38.508) breaks it: the eyes go wide,
    // the head pulls back, the hand comes up to his chest (Exodus 9:27)
    const L = egLife(t, 7, { rate: 0.4 }), fear = easeOut(clamp((t - 38.508) / 0.18), 2), hand = easeInOut(clamp((t - 38.6) / 0.45), 2);
    const G = egGaze(t, 38.52, 0.0, -0.45, -0.2, -0.32, 0.3, 0.04);
    const ex = egLive(Object.assign({}, exMix(EG_EX.hard, EG_EX.fear, fear), { yaw: G.yaw, lookX: G.lookX, lookY: -0.08 - 0.1 * fear, pitch: lerp(-0.1, 0.04, fear), blink: th > 0.3 ? 1 : G.blink }), L, 0.5);
    const Lt = Object.assign({}, LT_STORM, { x: -0.6, k: 0.6 + 0.6 * fl, rimK: 0.7 + 0.5 * fl });
    egHalf(ctx, 640 + 10 * p - 18 * fear, 1030 + 8 * fear, 0.92, EG_PERS.pharaoh, { by: lerp(-0.25, -0.35, fear), breath: L.breath + 0.4 * fear, sL: 0.05 + 0.15 * fear, sR: 0.05 + 0.2 * fear, lean: -0.04 * fear, head: { ex },
        R: armMix({ elbow: [300, 620], hand: [280, 1000], front: true, hp: HP_REST }, { elbow: [330, 520], hand: [40, 300], front: true, hp: HP_CHEST, ang: -2.2 }, hand),
        L: { elbow: [-300, 620], hand: [-280, 1000], front: true, hp: HP_REST } }, Lt, t);
    if (fl > 0.02) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = col('#9aaaff', 0.1 * fl); ctx.fillRect(0, 0, W, H); ctx.restore(); }
}, { post: { grade: 'rgba(30,40,90,0.24)', vig: 0.95 } });
// ================================================================ VIII · LOCUSTS (39.403 → 48.358)
const LC_HITS = [39.403, 39.627, 39.851, 39.966, 40.298, 41.194, 41.418, 41.642, 41.757, 42.090];
function egGust(t) { let g = 0; for (const h of LC_HITS) if (t >= h) g = Math.max(g, Math.exp(-(t - h) / 0.16)); return g; }
// an amber wind sky: a hazy gradient, streaming cloud bands, dust streaks blowing right → left (the east wind)
function egWindSky(ctx, t, hy, o = {}) {
    const brown = o.brown || 0;
    ctx.fillStyle = lg(ctx, 0, 0, 0, hy, [[0, ttHex(mix('#5a4a6a', '#3a2a1a', brown))], [0.55, ttHex(mix('#c89060', '#8a5a2a', brown))], [1, ttHex(mix('#f4d8a0', '#c08a48', brown))]]); ctx.fillRect(-20, -20, W + 40, hy + 40);
    glow(ctx, o.sunX ?? 860, o.sunY ?? hy - 380, 420, '#fff0c8', 0.5 * (1 - brown));
    const r = rngFrom(o.seed || 61);
    for (let i = 0; i < 26; i++) { const y = r() * (hy - 80), w = 300 + r() * 600, h = 16 + r() * 40, sp = 260 + r() * 340, x = W + 300 - ((r() * (W + 900) + t * sp * (1 + 2 * (o.gust || 0))) % (W + 900));
        ctx.fillStyle = col(r() < 0.5 ? '#fff0d0' : '#8a5a3a', 0.12 + 0.12 * r()); ctx.beginPath(); ctx.ellipse(x, y, w / 2, h / 2, -0.04, 0, TAU); ctx.fill(); }
}
function egDustStreaks(ctx, t, n, a, seed = 63, y0 = 0, y1 = H) {
    const r = rngFrom(seed); ctx.save(); ctx.lineCap = 'round';
    for (let i = 0; i < n; i++) { const y = lerp(y0, y1, r()), sp = 900 + r() * 1400, L = 60 + r() * 220, x = W + 300 - ((r() * (W + 600) + t * sp) % (W + 600));
        ctx.strokeStyle = col('#f0d8a8', a * (0.3 + 0.7 * r())); ctx.lineWidth = 1 + r() * 2.5; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + L, y - L * 0.04); ctx.stroke(); }
    ctx.restore();
}
// ---------------------------------------------------------------- LC1 · the staff stretched east (39.403 → 40.298)
shot(39.4030, 40.2985, (ctx, u, t) => {
    const g = egGust(t), hy = 1500;
    egWindSky(ctx, t, hy, { gust: g, sunX: 900, sunY: 820 });
    egSkyline(ctx, hy, 39, '#4a3020', 0.9, t, { pylonX: 760, obeliskX: 960, bend: 0.4 + 0.3 * g, palms: 7 });
    egPlain(ctx, hy, '#6a4a2a', '#1a0e08', t);
    egDustStreaks(ctx, t, 60, 0.25 + 0.4 * g, 63, 300, 1900);
    // low angle, close: he stretches the staff out over the land toward the east (Exodus 10:13); every stop-time hit
    // is a gust that snaps the robe and the headcloth
    const reach = easeOut(clamp((t - 39.403 + 0.05) / 0.25), 2);
    egRobed(ctx, 300 - 16 * g, 1990, 1.0, { arm: [lerp(1.0, 1.62, reach), lerp(1.2, 1.78, reach)], arm2: [0.3, 0.5], staff: 1, staffAng: lerp(0.6, Math.PI / 2 - 0.3, reach), staffL: 760, staffL0: 200, lean: 0.06, wind: 0.5 + 1.1 * g, t, dir: 1, c: '#140c08', rim: '#ffe0a8', rimSide: 1 });
    egMood(ctx, 'haze', 0.5);
}, { post: { grade: 'rgba(90,60,30,0.14)', vig: 0.85 } });
// ---------------------------------------------------------------- LC2 · palms bend; a brown band on the horizon (40.298 → 41.194)
shot(40.2985, 41.1940, (ctx, u, t) => {
    const p = u / 0.8955, g = egGust(t);
    const cam = egCam({ x: 150, z: -250 + 30 * p, h: 45, f: 1100, hy: 760 });
    egWorld(ctx, cam, t, Object.assign({}, EGO, { ominous: 0.35, sunX: 820, sunH: 220 }));
    // the band: a dark brown wall rising behind the eastern horizon (right), its top ragged with fingers
    const top = cam.hy - 110 - 120 * p;
    ctx.save(); ctx.globalCompositeOperation = 'multiply'; ctx.fillStyle = lg(ctx, 0, top - 40, 0, cam.hy + 60, [[0, 'rgba(255,255,255,0)'], [0.25, 'rgba(120,80,50,0.85)'], [1, 'rgba(90,60,40,0.9)']]); ctx.fillRect(0, top - 40, W, cam.hy + 100 - top); ctx.restore();
    egSwarmMass(ctx, t, { seed: 43, n: 2600, x0: 200, x1: W + 100, front: top, depth: 140, dir: -1, c: '#3a2410', g: '#2a1808', s: 1.4, a: 0.9 });
    egDustStreaks(ctx, t, 50, 0.2 + 0.3 * g, 65, 200, 1500);
    // the palms in the foreground bow toward the west on the gusts
    for (const [x, s, sd] of [[60, 2.6, 1], [1010, 2.2, 2], [880, 1.3, 3]]) egPalmSil(ctx, x, H + 60, s, 0.35 + 0.5 * g + 0.15 * Math.sin(t * 3 + sd), t, '#1a100a', sd);
    egMood(ctx, 'haze', 0.6);
}, { post: { grade: 'rgba(90,60,30,0.16)' } });
// ---------------------------------------------------------------- LC3 · Nefret looks up; the light dims on each hit (41.194 → 42.090)
shot(41.1940, 42.0896, (ctx, u, t) => {
    const p = u / 0.8956, steps = [41.194, 41.418, 41.642, 41.757];
    let dim = 0; for (const s of steps) dim += 0.22 * easeOut(clamp((t - s) / 0.08), 2);
    const cam = egCam({ x: 0.4, z: 3, h: 1.6, f: 900, hy: 820 });
    egLayer(ctx, 'egLC3b', 10, c2 => { egLane(c2, cam, t, { seed: 21, lit: 1 - 0.7 * dim, sunX: 760, sunH: 300 }); egMood(c2, 'haze', 0.6); });
    // her eyes jump to a new patch of sky on each hit; the head follows a little; fear grows
    const jumps = [[41.194, 0.35, -0.5], [41.418, 0.6, -0.6], [41.642, 0.1, -0.7], [41.757, 0.45, -0.55]];
    let lx = 0.2, ly = -0.35; for (const [jt, x, y] of jumps) { const k = clamp((t - jt) / 0.05); lx = lerp(lx, x, k); ly = lerp(ly, y, k); }
    const L = egLife(t, 3, { rate: 0.5 }), fear = clamp(dim * 1.2);
    const ex = egLive(Object.assign({}, exMix(EG_EX.concern, EG_EX.fear, fear), { yaw: 0.22 + 0.06 * lx, lookX: lx, lookY: ly, pitch: -0.12 - 0.04 * fear, blink: 0 }), L, 0.4);
    egHalf(ctx, 520 - 10 * p, 1180, 1.12, EG_PERS.nefret, { by: -0.3, breath: L.breath + 0.4 * fear, sL: 0.1 * fear, sR: 0.12 * fear, head: { ex } }, ltK(LT_DUST, 1 - 0.55 * dim), t);
    // the shadow edge of the swarm sweeps across the frame from the right on each hit
    const edge = W + 200 - 380 * dim * 4 / 0.88 / 4;
    ctx.save(); ctx.globalCompositeOperation = 'multiply'; ctx.fillStyle = lg(ctx, edge - 220, 0, edge + 220, 0, [[0, 'rgba(255,255,255,0)'], [1, `rgba(110,80,60,${0.75 * clamp(dim * 1.5)})`]]); ctx.fillRect(edge - 220, 0, W + 400, H); ctx.restore();
    egSwarm(ctx, t, { n: Math.round(60 * dim), seed: 81, x: 700, y: 300, w: 900, h: 500, s: 0.45, kind: 'locust', ang: Math.PI, wobble: 60, vx: -200 });
    egDustStreaks(ctx, t, 30, 0.25, 67, 0, 1200);
}, { post: { grade: 'rgba(90,60,30,0.16)' } });
// ---------------------------------------------------------------- LC4 · the wall rushes in on the gliss (42.090 → 42.985)
shot(42.0896, 42.9851, (ctx, u, t) => {
    const p = u / 0.8955, e = easeIn(clamp((t - 42.11) / 0.86), 2.2);
    const cam = egCam({ x: 60, z: -350 + 40 * p, h: 26, f: 1150, hy: 860 });
    egWorld(ctx, cam, t, Object.assign({}, EGO, { ominous: 0.5, sunX: 760, sunH: 260 }));
    const front = lerp(cam.hy + 30, H + 700, e);
    ctx.save(); ctx.globalCompositeOperation = 'multiply'; ctx.fillStyle = lg(ctx, 0, front - 900, 0, front + 160, [[0, 'rgba(70,46,26,0.95)'], [0.8, 'rgba(140,100,60,0.7)'], [1, 'rgba(255,255,255,0)']]); ctx.fillRect(0, -100, W, front + 300); ctx.restore();
    egSwarmMass(ctx, t, { seed: 45, n: 7000, x0: -120, x1: W + 120, front, depth: 1400, dir: 1, c: '#2a1a0c', g: '#1e1208', s: 2.4 });
    // scouts ahead of the front: locusts big enough to read, streaming toward us
    egSwarm(ctx, t, { n: 160, seed: 83, x: 540, y: front + 120, w: 1300, h: 420, s: 0.45 + 0.9 * e, kind: 'locust', ang: Math.PI * 0.55, wobble: 90 });
    egMood(ctx, 'haze', 0.5);
}, { post: { grade: 'rgba(90,60,30,0.2)' } });
// ---------------------------------------------------------------- LC5 · THE PEAK: the city engulfed (42.985 → 44.776)
const LC5_NEAR = [[42.99, 1, 0.35], [43.21, -1, 0.6], [43.43, 1, 0.22], [43.88, -1, 0.75], [44.33, 1, 0.45], [44.55, -1, 0.3]];
shot(42.9851, 44.7761, (ctx, u, t) => {
    const p = u / 1.791;
    const cam = egCam({ x: 120 - 40 * p, z: -420 + 160 * p, h: 140 - 30 * p, f: 1150, hy: 560 });
    egWorld(ctx, cam, t, Object.assign({}, EGO, { ominous: 0.6, sunX: 640, sunH: 300 }));
    // the swarm covers the face of the land (Exodus 10:15): a brown pall, the sun a dull disc, grain everywhere
    ctx.save(); ctx.globalCompositeOperation = 'multiply'; ctx.fillStyle = lg(ctx, 0, 0, 0, H, [[0, 'rgba(90,60,36,0.92)'], [0.5, 'rgba(130,94,56,0.75)'], [1, 'rgba(110,80,50,0.7)']]); ctx.fillRect(0, 0, W, H); ctx.restore();
    glow(ctx, 640, 260, 160, '#ffd890', 0.35); ctx.fillStyle = col('#f0d8a0', 0.4); ctx.beginPath(); ctx.arc(640, 260, 46, 0, TAU); ctx.fill();
    egSwarmMass(ctx, t, { seed: 47, n: 9000, x0: -120, x1: W + 120, front: H + 1400, depth: 2600, dir: 1, c: '#2a1a0c', g: '#1a1006', s: 2.2 });
    egSwarm(ctx, t, { n: 650, seed: 85, x: 540, y: 960, w: 1500, h: 2000, s: 0.32, kind: 'locust', ang: Math.PI, vx: -420, wrap: true, wobble: 80 });
    egSwarm(ctx, t, { n: 110, seed: 86, x: 540, y: 960, w: 1500, h: 2000, s: 0.85, kind: 'locust', ang: Math.PI, vx: -700, wrap: true, wobble: 120 });
    // locusts the size of a hand whip past the lens on the hook notes
    for (const [t0, d, yy] of LC5_NEAR) { const k = (t - t0) / 0.38; if (k < 0 || k > 1) continue; const x = d > 0 ? lerp(W + 300, -300, k) : lerp(-300, W + 300, k);
        ctx.save(); ctx.filter = 'blur(5px)'; egLocust(ctx, x, yy * H + Math.sin(k * 9) * 30, 4.6 + 1.2 * Math.sin(t0 * 7), d > 0 ? Math.PI : 0, t, Math.round(t0 * 100), { fly: 1, a: 1 }); ctx.restore(); }
    egMood(ctx, 'haze', 0.4);
}, { post: { grade: 'rgba(100,70,30,0.2)', vig: 0.9 } });
// ---------------------------------------------------------------- LC6 · a crowd shields in unison (44.776 → 46.567)
function shieldArms(duck, kind) {   // four different ways to shield: duck 0..1 pulls the arms in tighter
    const overR = { elbow: [lerp(380, 320, duck), lerp(-300, -220, duck)], hand: [lerp(-10, 20, duck), lerp(-540, -480, duck)], front: true, hp: HP_REST, ang: -Math.PI / 2 - 0.9 };
    const overL = { elbow: [lerp(-380, -320, duck), lerp(-260, -190, duck)], hand: [lerp(30, 0, duck), lerp(-500, -450, duck)], front: true, hp: HP_REST, ang: -Math.PI / 2 + 0.9 };
    const eyesR = { elbow: [lerp(380, 340, duck), lerp(60, 120, duck)], hand: [lerp(-130, -110, duck), lerp(-300, -270, duck)], front: true, hp: HP_REST, ang: -Math.PI + 0.3 };
    const mouthR = { elbow: [330, 380], hand: [40, -130], front: true, handS: 0.9, hp: HP_MOUTH, ang: -0.3 };
    const downL = { elbow: [-310, 620], hand: [-290, 1000], front: true, hp: HP_GRIP };
    const collarL = { elbow: [-320, 420], hand: [-60, 90], front: true, hp: HP_GRIP, ang: 0.4 };
    return [{ R: overR, L: overL }, { R: eyesR, L: downL }, { R: mouthR, L: overL }, { R: overR, L: collarL }][kind];
}
shot(44.7761, 46.5672, (ctx, u, t) => {
    const p = u / 1.791;
    const cam = egCam({ x: 0.2, z: 1.5 + 0.4 * p, h: 1.6, f: 900, hy: 760 });
    egLayer(ctx, 'egLC6b', 6, c2 => { egLane(c2, cam, t, { seed: 25, lit: 0.45, sunX: 600, sunH: 300 }); egMood(c2, 'haze', 0.7);
        c2.save(); c2.globalCompositeOperation = 'multiply'; c2.fillStyle = 'rgba(150,110,70,0.6)'; c2.fillRect(0, 0, W, H); c2.restore();
        egSwarm(c2, t, { n: 900, seed: 87, x: 540, y: 700, w: 1300, h: 1100, s: 0.3, kind: 'locust', ang: Math.PI, vx: -300, wrap: true, wobble: 60 }); });
    // they duck together on the claps (45.224, 46.119): the whole group as one
    let duck = 0; for (const c of [45.224, 46.119]) duck = Math.max(duck, Math.exp(-Math.max(0, t - c) / 0.35) * clamp((t - c + 0.05) / 0.05));
    const crowd = [[C3.shieldD, 300, 930, 0.46, 0.2, 0.06], [C3.shieldC, 820, 920, 0.44, -0.25, 0.03], [C3.shieldA, 250, 1210, 0.64, 0.3, 0], [C3.shieldB, 800, 1190, 0.66, -0.3, 0.04]];
    crowd.forEach(([P, x, y, s, yaw, lag], i) => {
        const d = Math.exp(-Math.max(0, t - 45.224 - lag) / 0.35) * clamp((t - 45.224 - lag + 0.05) / 0.05), d2 = Math.exp(-Math.max(0, t - 46.119 - lag) / 0.35) * clamp((t - 46.119 - lag + 0.05) / 0.05), dk = Math.max(d, d2);
        const L = egLife(t, 300 + i * 7, { rate: 0.8 });
        const ex = egLive(Object.assign({}, EG_EX2.pain, { squint: 0.7 + 0.3 * dk, yaw, lookX: yaw * 0.5, lookY: 0.3, pitch: 0.12 + 0.2 * dk }), L, 0.4);
        egHalf(ctx, x, y + 24 * dk * s, s, P, Object.assign({ by: [0.1, -0.2, 0.25, -0.1][i], breath: L.breath + 0.4, sL: 0.3 + 0.2 * dk, sR: 0.3 + 0.2 * dk, lean: [0.04, 0.02, 0.08, 0.1][i] + 0.06 * dk, head: { ex } }, shieldArms(dk, [0, 1, 2, 3][i])), ltK(LT_DUST, 0.75), t);
    });
    egSwarm(ctx, t, { n: 110, seed: 89, x: 540, y: 900, w: 1300, h: 1500, s: 0.9, kind: 'locust', ang: Math.PI, vx: -520, wrap: true, wobble: 100 });
    egDustStreaks(ctx, t, 30, 0.18, 69, 0, 1300);
    egMood(ctx, 'haze', 0.4);
}, { post: { grade: 'rgba(100,70,30,0.2)' } });
// ---------------------------------------------------------------- LC7 · the stripped field (46.567 → 47.463)
function egBareTree(ctx, x, y, s, t, c) {
    ctx.strokeStyle = c; ctx.lineCap = 'round';
    const br = (x0, y0, a, L, w, d, seed) => { if (d > 5 || L < 6) return; const sw = Math.sin(t * 1.5 + seed) * 0.03; const x1 = x0 + Math.sin(a + sw) * L, y1 = y0 - Math.cos(a + sw) * L;
        ctx.lineWidth = w; ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1); ctx.stroke();
        br(x1, y1, a - 0.45 - 0.1 * Math.sin(seed), L * 0.72, w * 0.66, d + 1, seed * 2 + 1); br(x1, y1, a + 0.38 + 0.1 * Math.cos(seed), L * 0.68, w * 0.62, d + 1, seed * 2 + 2); };
    br(x, y, 0.05, 170 * s, 22 * s, 0, 1);
}
shot(46.5672, 47.4627, (ctx, u, t) => {
    const p = u / 0.8955;
    const cam = egCam({ x: 0, z: -0.3 + 0.5 * p, h: 1.3, f: 950, hy: 800 });
    egWindSky(ctx, t, cam.hy, { brown: 0.5, sunX: 620, sunY: 500, seed: 71 });
    // the swarm lifting away into the sky, thinning
    egSwarmMass(ctx, t, { seed: 49, n: 3000, x0: -100, x1: W + 100, front: 560 - 160 * p, depth: 600, dir: -1, c: '#3a2410', g: '#2a1808', s: 1.6, a: 0.85 });
    egSkyline(ctx, cam.hy, 47, '#3a2818', 0.7, t, { pylonX: 200, obeliskX: 900, palms: 0 });
    egPlain(ctx, cam.hy, '#7a5a38', '#2a1a0e', t, { furrows: '#4a3420' });
    egBareTree(ctx, 760, cam.hy + 90, 1.4, t, '#2a1a10');
    // the field after the swarm: bare stalks, ears gone, many broken (Exodus 10:15: "there remained not any green thing")
    egField(ctx, cam, t, { seed: 19, n: 1200, w: 8, d: 22, z0: 2.4, wind: 0.5, flat: 0.35, bare: 1, c: '#8a7450' });
    egLayer(ctx, 'egLC7fg', 7, c2 => egField(c2, cam, t, { seed: 20, n: 150, w: 2.4, d: 1.5, z0: 1.0, wind: 0.6, flat: 0.4, bare: 1, c: '#4a3a24' }));
    egSwarm(ctx, t, { n: 60, seed: 91, x: 540, y: 600, w: 1200, h: 700, s: 0.55, kind: 'locust', ang: -Math.PI / 2 - 0.3, vy: -500, vx: -200, wobble: 60 });
    egMood(ctx, 'pale', 0.4);
}, { post: { grade: 'rgba(90,70,40,0.18)' } });
// ---------------------------------------------------------------- LC8 · Pharaoh shields his face (47.463 → 48.358)
shot(47.4627, 48.3582, (ctx, u, t) => {
    const p = u / 0.8955;
    const cam = egCam({ x: 0.6, z: 14, h: 1.8, f: 950, hy: 760 });
    egLayer(ctx, 'egLC8b', 6, c2 => { egThroneHall(c2, cam, t, { lit: 0.4, fire: 0.5 }); egMood(c2, 'haze', 0.8);
        c2.save(); c2.globalCompositeOperation = 'multiply'; c2.fillStyle = 'rgba(160,120,80,0.6)'; c2.fillRect(0, 0, W, H); c2.restore();
        egSwarm(c2, t, { n: 700, seed: 93, x: 540, y: 700, w: 1300, h: 1100, s: 0.3, kind: 'locust', ang: Math.PI, vx: -260, wrap: true, wobble: 60 }); });
    // forearm across his eyes against the swarm; on the clap (47.910) he lowers it: the face of a beaten man (10:16)
    const low = easeInOut(clamp((t - 47.86) / 0.35), 2), L = egLife(t, 7, { rate: 0.6 });
    const ex = egLive(Object.assign({}, exMix(Object.assign({}, EG_EX2.pain, { squint: 0.9 }), EG_EX2.defeat, low), { yaw: -0.18, lookX: -0.1 + 0.2 * low, lookY: 0.2 * low, pitch: 0.1 * low, blink: low < 0.4 ? 1 : 0 }), L, 0.5);
    egHalf(ctx, 560, 1080, 0.92, EG_PERS.pharaoh, { by: -0.15, breath: L.breath + 0.3, sR: 0.25 * (1 - low), lean: 0.04, head: { ex },
        R: armMix({ elbow: [360, 120], hand: [-120, -300], front: true, hp: HP_REST, ang: -Math.PI + 0.3 }, { elbow: [320, 600], hand: [300, 980], front: true, hp: HP_REST }, low),
        L: { elbow: [-310, 620], hand: [-290, 1000], front: true, hp: HP_REST } }, ltK(LT_DUST, 0.85), t);
    egSwarm(ctx, t, { n: 60, seed: 95, x: 540, y: 900, w: 1300, h: 1500, s: 1.0, kind: 'locust', ang: Math.PI, vx: -600, wrap: true, wobble: 110 });
}, { post: { grade: 'rgba(100,70,30,0.18)' } });
// ================================================================ IX · DARKNESS (48.358 → 53.731)
// black out everything but a pool of light (a lamp): multiply with a radial gradient
function egDarkMask(ctx, x, y, r0, r1, a = 1, c = '#000') {
    ctx.save(); ctx.globalCompositeOperation = 'multiply';
    ctx.fillStyle = rg(ctx, x, y, r0, r1, [[0, 'rgba(255,255,255,1)'], [0.5, `rgba(${Math.round(255 - 200 * a)},${Math.round(255 - 205 * a)},${Math.round(255 - 190 * a)},1)`], [1, `rgba(${Math.round(255 * (1 - a))},${Math.round(255 * (1 - a))},${Math.round(255 * (1 - a * 0.97))},1)`]]);
    ctx.fillRect(-50, -50, W + 100, H + 100); ctx.restore();
}
// ---------------------------------------------------------------- D1 · the sun goes dark over the city (48.358 → 50.149)
shot(48.3582, 50.1493, (ctx, u, t) => {
    // the darkness falls in three waves: the downbeat, then each clap (48.806, 49.701) pushes it further down;
    // it never goes fully black: the roofs stay readable as cold grey shapes
    const wave = (t0, d) => easeInOut(clamp((t - t0) / d), 1.6);
    const p = u / 1.791, dk = 0.34 * wave(48.40, 0.42) + 0.33 * wave(48.80, 0.5) + 0.33 * wave(49.70, 0.42);
    const cam = egCam({ x: 300, z: -150 + 30 * p, h: 90, f: 1100, hy: 650 });
    egWorld(ctx, cam, t, Object.assign({}, EGO, { sunX: 330, sunH: 200, ominous: 0.2 + 0.6 * dk }));
    egTerrace(ctx, t, { y: 1480 });
    // the darkness comes down from the top of the sky like ink and takes the light from everything (Exodus 10:21-22)
    const edge = lerp(-300, H + 500, dk);
    ctx.save(); ctx.globalCompositeOperation = 'multiply';
    ctx.fillStyle = lg(ctx, 0, edge - 900, 0, edge + 300, [[0, 'rgba(96,104,146,1)'], [0.75, 'rgba(140,148,186,1)'], [1, 'rgba(255,255,255,1)']]); ctx.fillRect(0, -50, W, H + 100);
    ctx.fillStyle = `rgba(${Math.round(255 - 140 * dk)},${Math.round(255 - 135 * dk)},${Math.round(255 - 105 * dk)},1)`; ctx.fillRect(0, 0, W, H);
    ctx.restore();
    // the sun: a black disc slides over it, leaving a thin cold ring, then the ring fades too
    const sun = [330 + cam.px * 0.15, cam.hy - 200], cover = clamp(dk * 1.5);
    ctx.fillStyle = col('#05060a', cover); ctx.beginPath(); ctx.arc(sun[0] + 70 * (1 - cover), sun[1] - 24 * (1 - cover), 62, 0, TAU); ctx.fill();
    if (cover > 0.85) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.strokeStyle = col('#c8d4ff', 0.55 * (1 - clamp((dk - 0.8) / 0.2))); ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(sun[0], sun[1], 64, 0, TAU); ctx.stroke(); glow(ctx, sun[0], sun[1], 160, '#8aa0ff', 0.22 * (1 - dk)); ctx.restore(); }
    // a darkness that may be felt: black mist rolling over the roofs
    egLayer(ctx, 'egD1f', 16, c2 => egSwarmCloud(c2, t, { seed: 12, n: 30, x: 540, y: lerp(300, 1100, dk), w: 1600, h: 900, r: 280, c: '#05060c', a: 0.55 * dk, mode: 'source-over' }));
}, { post: { grade: 'rgba(20,24,60,0.22)', vig: 1 } });
// ---------------------------------------------------------------- D2 · a man and his lamp (50.149 → 51.045)
shot(50.1493, 51.0448, (ctx, u, t) => {
    const p = u / 0.8955;
    const cam = egCam({ x: 0.2, z: 0, h: 1.3, f: 800, hy: 900 });
    egHouseRoom(ctx, cam, t, { lit: 0.25, oven: 0 });
    // he sits with the lamp held up, eyes searching the dark; on the clap (50.597) the flame shrinks as if pressed down,
    // then recovers (Exodus 10:23: "they saw not one another")
    const press = Math.exp(-Math.max(0, t - 50.597) / 0.25) * clamp((t - 50.56) / 0.04), fk = 1 - 0.45 * press;
    const L = egLife(t, 163, { rate: 0.6 }), look = Math.sin((t - 50.15) * 3.1);
    // the lamp is held close under his chin: one hand under it, the other cupped round the flame
    const HX = 520, HY = 990, S = 0.84, lamp = [575, 1240 - 6 * Math.sin(t * 1.3)];
    const ex = egLive(Object.assign({}, EG_EX.fear, { yaw: 0.12 + 0.12 * look, lookX: 0.25 + 0.5 * look, lookY: -0.12, pitch: -0.04, squint: 0.25 }), L, 0.4);
    const lx = (X, Y) => [(X - HX) / S, (Y - HY) / S];
    egHalf(ctx, HX, HY, S, C3.lampMan, { by: 0.15, breath: L.breath + 0.3, sR: 0.08, sL: 0.06, head: { ex },
        L: { elbow: [-250, 560], hand: lx(lamp[0] - 6, lamp[1] + 30), front: true, hp: { view: 'side', curl: [0.42, 0.46, 0.5, 0.54], thumbCurl: 0.3, thumbOut: 0.2 }, ang: 0.15 },
        R: { elbow: [380, 560], hand: lx(lamp[0] + 122, lamp[1] - 8), front: true, handS: 0.86, hp: { view: 'side', curl: [0.32, 0.36, 0.42, 0.46], thumbCurl: 0.25, thumbOut: 0.15 }, ang: -Math.PI / 2 - 0.22 } },
        Object.assign({}, LT_LAMP, { x: 0.55, k: 0.85 * fk }), t);
    egOilLamp(ctx, lamp[0], lamp[1], 1.05, t, fk, 5);
    egDarkMask(ctx, lamp[0] + 76, lamp[1] - 60, 80 * fk, 700 * fk, 0.96);
    glow(ctx, lamp[0] + 76, lamp[1] - 40, 220 * fk, '#ffb060', 0.25 * fk);
}, { post: { grade: 'rgba(30,20,10,0.1)', vig: 1 } });
// ---------------------------------------------------------------- D3a · far off, Goshen has light (51.045 → 52.836)
function egGoshen(ctx, x, y, s, t) {
    const r = rngFrom(77);
    glow(ctx, x, y - 60 * s, 700 * s, '#ffb060', 0.35); glow(ctx, x, y - 30 * s, 300 * s, '#ffd8a0', 0.3);
    for (let i = 0; i < 34; i++) { const hx = x + (r() - 0.5) * 900 * s, w = (50 + r() * 70) * s, h = (40 + r() * 60) * s, hy = y - Math.abs(hx - x) * 0.04 - r() * 30 * s;
        ctx.fillStyle = ttHex(mix('#3a2418', '#8a5a34', 0.6 - Math.abs(hx - x) / (900 * s))); ctx.fillRect(hx - w / 2, hy - h, w, h);
        ctx.fillStyle = col('#ffcf80', 0.9); if (r() < 0.8) ctx.fillRect(hx - w * 0.2, hy - h * 0.6, w * 0.16, h * 0.22); if (r() < 0.6) ctx.fillRect(hx + w * 0.12, hy - h * 0.45, w * 0.18, h * 0.45);
        if (r() < 0.3) { const wx = hx + w * 0.21, ph = (t * (0.4 + r() * 0.5) + r()) % 1; ctx.fillStyle = col('#1a0c06', 0.85); ctx.fillRect(wx - 4 * s + Math.sin(ph * 6) * 4 * s, hy - h * 0.42, 6 * s, h * 0.42); } }
    for (let i = 0; i < 8; i++) egPalmSil(ctx, x + (r() - 0.5) * 1000 * s, y + 4, (0.45 + r() * 0.3) * s, 0, t, '#1a0e08', i + 40);
}
shot(51.0448, 52.8358, (ctx, u, t) => {
    const p = u / 1.791, z = 1 + 0.12 * easeInOut(p, 1.5);
    ctx.fillStyle = lg(ctx, 0, 0, 0, H, [[0, '#010103'], [0.5, '#04050a'], [1, '#020204']]); ctx.fillRect(0, 0, W, H);
    ctx.save(); ctx.translate(540, 1000); ctx.scale(z, z); ctx.translate(-540, -1000);
    egGoshen(ctx, 600, 1000, 0.9, t);
    // a canal between: the lights shiver in it
    ctx.fillStyle = '#05060a'; ctx.fillRect(-200, 1010, W + 400, 90);
    { const r = rngFrom(79); ctx.save(); ctx.globalCompositeOperation = 'lighter'; for (let i = 0; i < 60; i++) { const x = 600 + (r() - 0.5) * 820, y = 1020 + r() * 70, w = 10 + r() * 40; ctx.fillStyle = col('#ffb060', 0.15 + 0.25 * Math.max(0, Math.sin(t * 3 + i))); ctx.fillRect(x + Math.sin(t * 2 + i) * 6, y, w, 2); } ctx.restore(); }
    ctx.restore();
    // our side: black ground, the dead stalks catching only the far light on their edges
    ctx.fillStyle = '#010102'; ctx.fillRect(0, 1100, W, H - 1100);
    { const r = rngFrom(83); ctx.lineCap = 'round'; for (let i = 0; i < 70; i++) { const x = r() * W, y = 1300 + r() * 620, h = 80 + r() * 200, sw = Math.sin(t * 0.8 + i) * 6; ctx.strokeStyle = '#020203'; ctx.lineWidth = 4 + r() * 4; ctx.beginPath(); ctx.moveTo(x, y); ctx.quadraticCurveTo(x + sw, y - h * 0.6, x + sw * 2, y - h); ctx.stroke();
        ctx.strokeStyle = col('#ffb060', 0.12 + 0.12 * r()); ctx.lineWidth = 1.2; ctx.beginPath(); ctx.moveTo(x + 2, y); ctx.quadraticCurveTo(x + sw + 2, y - h * 0.6, x + sw * 2 + 2, y - h); ctx.stroke(); } }
}, { post: { grade: 'rgba(10,10,30,0.1)', vig: 1 } });
// ---------------------------------------------------------------- D3b · Pharaoh by a trembling lamp (52.836 → 53.731)
shot(52.8358, 53.7313, (ctx, u, t) => {
    const p = u / 0.8955;
    const gut = Math.exp(-Math.max(0, t - 53.284) / 0.22) * clamp((t - 53.25) / 0.04), fk = (1 - 0.55 * gut) * (0.92 + 0.08 * Math.sin(t * 31));
    const cam = egCam({ x: 0.4, z: 12, h: 1.8, f: 950, hy: 760 });
    egLayer(ctx, 'egD3bb', 6, c2 => { egThroneHall(c2, cam, t, { lit: 0, fire: 0.3 }); });
    const L = egLife(t, 7, { rate: 0.6 }), dart = Math.sin((t - 52.84) * 7) * (1 - gut), down = easeOut(clamp((t - 53.3) / 0.15), 2);
    const ex = egLive(Object.assign({}, EG_EX.fear, { yaw: 0.18, lookX: lerp(0.15 + 0.35 * dart, 0.5, down), lookY: lerp(-0.05, 0.5, down), pitch: 0.06 * down, squint: 0.1 }), L, 0.5);
    egHalf(ctx, 560 + 6 * p, 1120, 1.0, EG_PERS.pharaoh, { by: -0.1, breath: L.breath + 0.4, sL: 0.1, sR: 0.1, head: { ex } }, Object.assign({}, LT_LAMP, { x: 0.6, k: 0.9 * fk }), t);
    // the lamp, held up by a servant's hand from the lower right
    const lx = 860 + 6 * Math.sin(t * 2.1), ly = 1180;
    ctx.save(); ctx.fillStyle = '#1a0e08'; ctx.lineCap = 'round'; ctx.strokeStyle = '#2a160c'; ctx.lineWidth = 70; ctx.beginPath(); ctx.moveTo(1180, 1700); ctx.lineTo(lx + 20, ly + 40); ctx.stroke(); ctx.restore();
    egOilLamp(ctx, lx - 40, ly, 1.0, t, fk, 9);
    egDarkMask(ctx, lx + 40, ly - 60, 90 * fk, 820 * fk, 0.97);
    glow(ctx, lx + 36, ly - 40, 200 * fk, '#ffb060', 0.25 * fk);
}, { post: { grade: 'rgba(30,20,10,0.1)', vig: 1 } });
// ================================================================ X · FIRSTBORN (53.731 → 60.896)
// ---------------------------------------------------------------- X1 · the marked door closes (53.731 → 55.522)
function egBloodMark(ctx, x0, x1, top, bot, prog, seed) {   // a brushed lamb's-blood smear on the lintel and down both posts
    const r = rngFrom(seed); ctx.save(); ctx.lineCap = 'round';
    const strokes = [[x0 - 20, top - 30, x1 + 20, top - 34, 0], [x0 - 18, top - 10, x0 - 14, bot, 0.35], [x1 + 18, top - 10, x1 + 14, bot, 0.7]];
    strokes.forEach(([ax, ay, bx, by, d], i) => { const k = clamp((prog - d) / 0.3); if (k <= 0) return; const ex = lerp(ax, bx, k), ey = lerp(ay, by, k);
        for (let j = 0; j < 7; j++) { const off = (j - 3) * 5; ctx.strokeStyle = col(j % 2 ? '#6a0e0c' : '#7a1610', 0.55 + 0.25 * r()); ctx.lineWidth = 6 + r() * 6;
            ctx.beginPath(); if (i === 0) { ctx.moveTo(ax, ay + off); ctx.lineTo(ex, ey + off + Math.sin(j) * 3); } else { ctx.moveTo(ax + off, ay); ctx.lineTo(ex + off * 0.8, ey); } ctx.stroke(); } });
    ctx.restore();
}
shot(53.7313, 55.5224, (ctx, u, t) => {
    const p = u / 1.791, x0 = 330, x1 = 750, top = 520, bot = 1560;
    // moonlit mud-brick front
    ctx.fillStyle = lg(ctx, 0, 0, W, H, [[0, '#2a3456'], [1, '#0c1020']]); ctx.fillRect(0, 0, W, H);
    ctx.strokeStyle = col('#000', 0.22); ctx.lineWidth = 2; for (let y = 20; y < H; y += 62) { const off = (Math.floor(y / 62) % 2) * 66; for (let x = -off; x < W; x += 132) ctx.strokeRect(x, y, 132, 62); }
    // the doorway: warm light inside; the door leaf swings shut on the clap (55.075)
    const close = easeIn(clamp((t - 54.86) / 0.215), 2.2), gap = lerp(x1 - x0 - 40, 0, close);
    ctx.fillStyle = '#100806'; ctx.fillRect(x0, top, x1 - x0, bot - top);
    if (gap > 1) { ctx.fillStyle = lg(ctx, x0, 0, x0 + gap, 0, [[0, '#ffc070'], [1, '#c8702a']]); ctx.fillRect(x0, top, gap, bot - top);
        ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = lg(ctx, 0, bot, 0, H, [[0, col('#ffb060', 0.35 * (1 - close))], [1, col('#ffb060', 0)]]); ctx.beginPath(); ctx.moveTo(x0, bot); ctx.lineTo(x0 + gap, bot); ctx.lineTo(x0 + gap * 1.6 + 80, H); ctx.lineTo(x0 - 120, H); ctx.closePath(); ctx.fill(); ctx.restore(); }
    // the leaf (planks, a bar), seen edge-on as it swings
    ctx.fillStyle = lg(ctx, x0 + gap, 0, x1, 0, [[0, '#4a2c1a'], [1, '#2a180c']]); ctx.fillRect(x0 + gap, top, x1 - x0 - gap, bot - top);
    ctx.strokeStyle = col('#140a06', 0.7); ctx.lineWidth = 3; for (let i = 1; i < 6; i++) { const xx = lerp(x0 + gap, x1, i / 6); ctx.beginPath(); ctx.moveTo(xx, top); ctx.lineTo(xx, bot); ctx.stroke(); }
    if (close >= 1) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = col('#ffb060', 0.8); ctx.fillRect(x0 + 6, bot - 5, x1 - x0 - 12, 5); glow(ctx, (x0 + x1) / 2, bot, 300, '#ff9a40', 0.18); ctx.restore(); }
    // lintel and posts (wood), the mark already on them; the last stroke on the right post as we arrive
    ctx.fillStyle = '#3a2a20'; ctx.fillRect(x0 - 50, top - 70, x1 - x0 + 100, 70); ctx.fillRect(x0 - 40, top, 40, bot - top); ctx.fillRect(x1, top, 40, bot - top);
    egBloodMark(ctx, x0, x1, top, bot, lerp(0.75, 1, clamp((t - 53.73) / 0.45)), 11);
    // the hand with the hyssop withdraws inside (53.73 → 54.5): a linen sleeve backlit by the room, a fist round the
    // stems, the bunch of hyssop; clipped to the doorway (the arm is inside the house)
    const hk = clamp((t - 53.73) / 0.75);
    if (hk < 1 && gap > 60) {
        const e = easeInOut(hk, 1.8), wx = lerp(x1 - 70, x0 - 90, e), wy = lerp(1060, 1150, e) + 10 * Math.sin(hk * 5);
        ctx.save(); ctx.beginPath(); ctx.rect(x0, 0, W - x0, H); ctx.clip();
        const sx = wx - 330, sy = wy + 150, a = Math.atan2(wy - sy, wx - sx), nx = -Math.sin(a), ny = Math.cos(a);
        ctx.fillStyle = lg(ctx, wx + nx * 46, wy + ny * 46, wx - nx * 46, wy - ny * 46, [[0, '#4a4650'], [0.55, '#a89e8e'], [1, '#ffe4b0']]);
        ctx.beginPath(); ctx.moveTo(sx + nx * 50, sy + ny * 50); ctx.lineTo(wx - 14 * Math.cos(a) + nx * 36, wy - 14 * Math.sin(a) + ny * 36); ctx.lineTo(wx - 14 * Math.cos(a) - nx * 32, wy - 14 * Math.sin(a) - ny * 32); ctx.lineTo(sx - nx * 50, sy - ny * 50); ctx.closePath(); ctx.fill();
        ctx.strokeStyle = col('#1a1418', 0.6); ctx.lineWidth = 3; ctx.stroke();
        // the hyssop bunch: stems out of the fist, small grey-green leaves, the tips dark from the dipping
        const r = rngFrom(17), ha = a - 0.5, hx = wx + Math.cos(a) * 92, hy = wy + Math.sin(a) * 92;
        ctx.strokeStyle = '#4a5030'; ctx.lineWidth = 4; for (let i = 0; i < 7; i++) { const sa = ha - 0.5 + i * 0.16, L = 120 + r() * 40; ctx.beginPath(); ctx.moveTo(hx, hy); ctx.quadraticCurveTo(hx + Math.cos(sa) * L * 0.5, hy + Math.sin(sa) * L * 0.5 - 10, hx + Math.cos(sa) * L, hy + Math.sin(sa) * L); ctx.stroke(); }
        for (let i = 0; i < 46; i++) { const sa = ha - 0.6 + r() * 1.2, L = 70 + r() * 110, lx = hx + Math.cos(sa) * L, ly = hy + Math.sin(sa) * L;
            ctx.fillStyle = L > 150 ? ttHex(mix('#5a6a3a', '#4a1210', 0.6)) : ttHex(mix('#6a7a4a', '#9aa070', r() * 0.4)); ellipse(ctx, lx, ly, 9, 4.5, sa + (r() - 0.5)); ctx.fill(); }
        egHand(ctx, wx, wy, 1.3, a, C3.servant, Object.assign({}, LT_LAMP, { x: 0.15 }), Object.assign({}, HP_GRIP, { view: 'side', curl: [0.7, 0.74, 0.78, 0.8], thumbCurl: 0.55 }));
        ctx.restore();
    }
    // moon from the upper left, mist low on the ground
    glow(ctx, 120, 160, 500, '#a9bcff', 0.18);
    egLayer(ctx, 'egX1m', 14, c2 => egSwarmCloud(c2, t, { seed: 31, n: 14, x: 540, y: 1700, w: 1400, h: 300, r: 220, c: '#8a9ac8', a: 0.18, mode: 'source-over' }));
    egMood(ctx, 'night', 0.35);
}, { post: { grade: 'rgba(20,30,80,0.22)', vig: 1 } });
// ---------------------------------------------------------------- X2 · the mist passes down the lane (55.522 → 57.313)
const X2_KICKS = EVT('kick').filter(k => k > 55.5 && k < 57.4);
shot(55.5224, 57.3134, (ctx, u, t) => {
    const p = u / 1.791;
    const cam = egCam({ x: 0.3, z: -0.4 + 0.5 * p, h: 1.6, f: 900, hy: 820 });
    const marked = s => s.sd > 0 && s.i === 2;
    const LN = egLane(ctx, cam, t, { seed: 3, lit: 0, night: true, river: 'dark', mark: s => marked(s) ? 1 : 0, skyFn: (c, cm) => { c.fillStyle = lg(c, 0, 0, 0, cm.hy, [[0, '#04060e'], [1, '#121a34']]); c.fillRect(-50, -50, W + 100, cm.hy + 60); glow(c, 860, 200, 260, '#a9bcff', 0.25); c.fillStyle = '#dfe6ff'; c.beginPath(); c.arc(860, 200, 34, 0, TAU); c.fill(); } });
    grade(ctx, '#3a4878', 0.82);
    // the mist front comes down the lane toward us; each house it reaches loses its light on the next kick; the
    // marked house keeps its lamp (Exodus 12:23)
    const Zf = lerp(36, -3, easeInOut(clamp((t - 55.6) / 1.6), 1.2));
    const tAt = Z => 55.6 + 1.6 * clamp((36 - Z) / 39);   // approximate time the front reaches Z
    for (const l of LN.lamps) {
        const keep = l.sd > 0 && (l.id % 500) % 1000 === 2;
        let out = 0; if (!keep) { const tp = tAt(l.Z), kk = X2_KICKS.find(k => k >= tp) ?? tp; out = clamp((t - kk) / 0.06); }
        glow(ctx, l.x, l.y, 1.6 * l.k * (keep ? 1.2 : 1), '#ffb060', 0.75 * (1 - out));
        if (out > 0 && out < 1) glow(ctx, l.x, l.y, 0.6 * l.k, '#ffe0b0', 0.6 * Math.sin(Math.PI * out));
    }
    const fy = egP(cam, 0, 0, Math.max(cam.z + 0.7, Zf)); const yF = fy ? fy[1] : H;
    egLayer(ctx, 'egX2m', 18, c2 => {
        c2.fillStyle = lg(c2, 0, cam.hy - 120, 0, yF + 60, [[0, col('#c8d4ff', 0.0)], [0.3, col('#b8c8f0', 0.28)], [0.9, col('#a8b8e8', 0.4)], [1, col('#a8b8e8', 0)]]); c2.fillRect(0, cam.hy - 120, W, yF - cam.hy + 180);
        egSwarmCloud(c2, t, { seed: 33, n: 18, x: 540, y: yF - 40, w: 1300, h: 160, r: 160, c: '#c8d4ff', a: 0.3, mode: 'source-over' }); });
    egDust(ctx, t, 59, 30, 0, 400, W, 1500, '#c8d4ff', 0.25);
}, { post: { grade: 'rgba(20,30,80,0.24)', vig: 1 } });
// ---------------------------------------------------------------- X3 · the empty chair, the toy, Pharaoh kneeling (57.313 → 59.104)
function egChildChair(ctx, x, y, s, L = 1) {   // a small chair with lion legs and a woven seat
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    const w = ttHex(mix('#a8703a', '#141020', 0.6 * (1 - L))), wd = ttHex(mix('#5a3418', '#0a0810', 0.6 * (1 - L)));
    ctx.fillStyle = wd; for (const lx of [-120, 100]) { ctx.beginPath(); ctx.moveTo(lx, -200); ctx.lineTo(lx + 24, -200); ctx.lineTo(lx + 30, -30); ctx.lineTo(lx + 44, -10); ctx.lineTo(lx + 44, 0); ctx.lineTo(lx - 6, 0); ctx.lineTo(lx, -30); ctx.closePath(); ctx.fill(); }
    ctx.fillStyle = w; ctx.fillRect(-140, -230, 290, 34); ctx.fillStyle = ttHex(mix('#d8b870', '#1a1820', 0.6 * (1 - L))); for (let i = 0; i < 12; i++) ctx.fillRect(-130 + i * 23, -226, 12, 26);
    ctx.fillStyle = w; ctx.beginPath(); ctx.moveTo(-140, -230); ctx.lineTo(-150, -470); ctx.lineTo(-110, -470); ctx.lineTo(-104, -230); ctx.closePath(); ctx.fill(); ctx.fillRect(-150, -470, 270, 30); ctx.fillRect(-150, -380, 250, 18);
    ctx.restore();
}
// a child's bed (side view): a wooden frame on lion legs, a cord base under white linen that hangs in folds, a
// painted footboard, a wooden headrest; moonlight from the upper left
function egChildBed(ctx, x, y, s, t) {
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    const wood = '#5a3a26', woodL = '#8a6a5a', ink = '#0c0810';
    for (const [lx, d] of [[-300, -1], [290, 1]]) {   // legs ending in lion paws
        ctx.fillStyle = lg(ctx, lx - 20, 0, lx + 30, 0, [[0, woodL], [1, wood]]); ctx.beginPath(); ctx.moveTo(lx - 18, -170); ctx.lineTo(lx + 18, -170); ctx.quadraticCurveTo(lx + 10, -80, lx + 22, -30); ctx.lineTo(lx + 22 + 26 * d, -12); ctx.lineTo(lx + 22 + 26 * d, 0); ctx.lineTo(lx - 26, 0); ctx.quadraticCurveTo(lx - 14, -80, lx - 18, -170); ctx.closePath(); ctx.fill();
        ctx.strokeStyle = col(ink, 0.6); ctx.lineWidth = 3; ctx.stroke(); }
    ctx.fillStyle = lg(ctx, 0, -200, 0, -160, [[0, woodL], [1, wood]]); ctx.fillRect(-340, -200, 680, 34); ctx.strokeStyle = col(ink, 0.6); ctx.lineWidth = 3; ctx.strokeRect(-340, -200, 680, 34);
    // footboard (right), painted bands
    ctx.fillStyle = lg(ctx, 300, -420, 340, -200, [[0, woodL], [1, wood]]); ctx.fillRect(300, -420, 40, 220);
    for (let i = 0; i < 4; i++) { ctx.fillStyle = ['#2a4a8a', '#b88a3a', '#8a2a2a', '#2a6a6a'][i]; ctx.fillRect(304, -400 + i * 48, 32, 18); }
    // the mattress top recedes (we look down on it a little): a far rail, the linen plane, a rolled cover at the foot
    ctx.fillStyle = wood; ctx.fillRect(-300, -312, 590, 16);
    ctx.fillStyle = lg(ctx, 0, -310, 0, -232, [[0, '#7a84b0'], [1, '#c8cee8']]); ctx.beginPath(); ctx.moveTo(-300, -300); ctx.lineTo(292, -300); ctx.lineTo(300, -232); ctx.lineTo(-330, -230); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = col('#4a5276', 0.4); ctx.lineWidth = 3; for (const [ax, bx] of [[-200, -230], [-60, -80], [80, 70], [200, 210]]) { ctx.beginPath(); ctx.moveTo(ax, -298); ctx.quadraticCurveTo((ax + bx) / 2 + 14, -266, bx, -234); ctx.stroke(); }
    ctx.fillStyle = lg(ctx, 0, -320, 0, -240, [[0, '#e8ecf8'], [1, '#8a92ba']]); ctx.beginPath(); ctx.ellipse(232, -262, 52, 34, -0.1, 0, TAU); ctx.fill(); ctx.strokeStyle = col(ink, 0.35); ctx.lineWidth = 2; ctx.stroke();
    // linen: the front edge, folds hanging over the rail
    ctx.fillStyle = lg(ctx, 0, -250, 0, -120, [[0, '#d8dcef'], [0.5, '#9aa2c8'], [1, '#4a5276']]);
    ctx.beginPath(); ctx.moveTo(-330, -230); ctx.lineTo(300, -232); ctx.lineTo(300, -150);
    for (let i = 0; i <= 12; i++) { const xx = 300 - i * 52.5, yy = -150 + (i % 2 ? 26 : 0) + 6 * Math.sin(t * 0.8 + i); ctx.lineTo(xx, yy); }
    ctx.lineTo(-330, -230); ctx.closePath(); ctx.fill(); ctx.strokeStyle = col(ink, 0.45); ctx.lineWidth = 2.5; ctx.stroke();
    ctx.strokeStyle = col('#3a4060', 0.35); ctx.lineWidth = 3; for (let i = 1; i < 12; i++) { const xx = 300 - i * 52.5; ctx.beginPath(); ctx.moveTo(xx, -205); ctx.lineTo(xx + (i % 2 ? 6 : -6), -150 + (i % 2 ? 22 : 0)); ctx.stroke(); }
    // the headrest at the left end (a curved support on a stem)
    ctx.fillStyle = '#c8a878'; ctx.beginPath(); ctx.moveTo(-290, -380); ctx.quadraticCurveTo(-240, -330, -190, -380); ctx.lineTo(-180, -368); ctx.quadraticCurveTo(-240, -308, -300, -368); ctx.closePath(); ctx.fill();
    ctx.fillRect(-252, -350, 24, 60); ctx.fillRect(-280, -296, 80, 14); ctx.strokeStyle = col(ink, 0.5); ctx.lineWidth = 2; ctx.strokeRect(-280, -296, 80, 14);
    ctx.restore();
}
shot(57.3134, 59.1045, (ctx, u, t) => {
    const p = u / 1.791;
    const cam = egCam({ x: 0.3, z: 10 + 0.6 * p, h: 1.4, f: 950, hy: 820 });
    egLayer(ctx, 'egX3b', 6, c2 => { egThroneHall(c2, cam, t, { lit: 0, fire: 0.12, emptyThrone: true }); egMood(c2, 'night', 1); });
    // the moon comes in from a high window at the left and falls on the bed
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = lg(ctx, 200, 0, 700, 1300, [[0, col('#8aa0ff', 0.02)], [0.6, col('#8aa0ff', 0.16)], [1, col('#8aa0ff', 0)]]);
    ctx.beginPath(); ctx.moveTo(120, -20); ctx.lineTo(420, -20); ctx.lineTo(1000, 1300); ctx.lineTo(420, 1300); ctx.closePath(); ctx.fill(); ctx.restore();
    egDust(ctx, t, 41, 40, 260, 200, 600, 1000, '#c8d4ff', 0.35);
    // Pharaoh kneels behind his son's bed, bowed; his hand rests on the empty linen, near the toy (Exodus 12:29-30)
    const L = egLife(t, 7, { rate: 0.28 }), sob = Math.max(0, Math.sin((t - 57.31) * 2 * Math.PI / 0.8955)) * 0.5;
    const ex = egLive(Object.assign({}, EG_EX2.grief, { yaw: 0.28, lookX: 0.35, lookY: 0.9, pitch: 0.42, blink: 1 }), L, 0.25);
    const BX = 560, BY = 1420, BS = 1.15, HX = 470, HY = 900, S = 0.74, lx = (X, Y) => [(X - HX) / S, (Y - HY) / S], top = BY - 236 * BS;
    const pose = { by: 0.55 + 0.04 * sob, breath: L.breath + 0.2, lean: 0.08, sR: 0.05, sL: 0.12, head: { ex, dx: 10 },
        R: { elbow: [360, 560], hand: lx(BX + 20, top - 34), front: true, handS: 0.62, hp: { view: 'front', palm: false, curl: [0.12, 0.14, 0.16, 0.2], spread: 0.08, thumbOut: 0.3 }, ang: 0.5 },
        L: { elbow: [-330, 600], hand: lx(BX - 170, top - 30), front: true, handS: 0.62, hp: { view: 'side', curl: [0.5, 0.55, 0.6, 0.65], thumbCurl: 0.4 }, ang: 0.2 } };
    const Lm = Object.assign({}, LT_MOON, { x: 0.25, k: 0.8 });
    // he kneels: nothing of him shows below the bed's rail (the dark under the bed)
    ctx.save(); ctx.beginPath(); ctx.rect(0, 0, W, top + 40); ctx.clip();
    egHalf(ctx, HX, HY + 4 * sob, S, EG_PERS.pharaoh, pose, Lm, t, { noFrontArms: true });
    ctx.restore();
    ctx.fillStyle = lg(ctx, 0, top + 20, 0, BY + 40, [[0, '#06070e'], [1, '#020306']]); ctx.fillRect(BX - 360 * BS, top + 20, 720 * BS, BY - top + 10);
    egChildBed(ctx, BX, BY, BS, t);
    egHalf(ctx, HX, HY + 4 * sob, S, EG_PERS.pharaoh, pose, Lm, t, { armsOnly: true });
    egToy(ctx, BX + 150, top - 44, 0.62, 0.75);
    // the empty chair in the soft foreground
    egLayer(ctx, 'egX3f', 7, c2 => egChildChair(c2, 130, 1960, 1.1, 0.35));
    glow(ctx, 600, 900, 500, '#8aa0ff', 0.08);
}, { post: { grade: 'rgba(20,30,80,0.26)', vig: 1 } });
// ---------------------------------------------------------------- X4 · grief; the hand opens: "Go" (59.104 → 60.896)
shot(59.1045, 60.8955, (ctx, u, t) => {
    const p = u / 1.791, rel = easeInOut(clamp((t - 59.96) / 0.5), 2), lift = easeInOut(clamp((t - 60.0) / 0.6), 2);
    const cam = egCam({ x: -0.6, z: 14, h: 1.8, f: 950, hy: 760 });
    egLayer(ctx, 'egX4b', 7, c2 => { egThroneHall(c2, cam, t, { lit: 0, fire: 0.1 }); egMood(c2, 'night', 1); });
    const L = egLife(t, 7, { rate: 0.35 });
    const ex = egLive(Object.assign({}, exMix(EG_EX2.grief, EG_EX2.defeat, lift), { yaw: -0.15, lookX: lerp(-0.1, -0.45, lift), lookY: lerp(0.6, 0.15, lift), pitch: lerp(0.28, 0.08, lift), blink: lift < 0.3 ? 1 : 0 }), L, 0.35);
    // the fist pressed to his heart opens, and the open hand stays flat on his chest
    const fist = { elbow: [300, 640], hand: [90, 260], front: true, handS: 0.82, hp: { view: 'front', palm: false, curl: [0.88, 0.9, 0.9, 0.92], spread: 0.02, thumbCurl: 0.6, thumbOut: 0.1 }, ang: -2.5 };
    const open = { elbow: [310, 650], hand: [100, 270], front: true, handS: 0.82, hp: { view: 'front', palm: false, curl: [0.1, 0.12, 0.14, 0.18], spread: 0.06, thumbCurl: 0.15, thumbOut: 0.2 }, ang: -2.5 };
    egHalf(ctx, 560 - 8 * p, 1010 - 10 * lift, 1.12, EG_PERS.pharaoh, { by: -0.15, breath: L.breath + 0.2, sR: 0.1 * (1 - rel), lean: 0.06 * (1 - lift), head: { ex },
        R: armMix(fist, open, rel), L: { elbow: [-300, 620], hand: [-280, 1000], front: true, hp: HP_REST } }, Object.assign({}, LT_MOON, { k: 0.85 }), t);
    glow(ctx, 900, 1500, 600, '#ff9a40', 0.06);
}, { post: { grade: 'rgba(20,30,80,0.24)', vig: 1 } });
// ================================================================ THE EXODUS (60.896 → 65.000)
// a long column of walkers in world space along the east bank, leaving at dawn (people with bundles, donkeys)
function egColumn(ctx, cam, t, o = {}) {
    const r = rngFrom(o.seed || 97), n = o.n || 600, items = [];
    for (let i = 0; i < n; i++) { const Z = (o.z0 || 20) + i * (o.gap || 2.2) + r() * 1.2 + t * 1.2, X = egRiverX(Z) + EG_RW / 2 + (o.off || 30) + (r() - 0.5) * 8; items.push([X, Z, r(), r(), r()]); }
    items.sort((a, b) => b[1] - a[1]);
    for (const [X, Z, a, b, c] of items) {
        const q = egP(cam, X, 0, Z); if (!q || q[0] < -40 || q[0] > W + 40 || q[1] > H + 40) continue; const k = q[2], hz = egHaze(cam, Z);
        const robe = egMix(['#e8dcc4', '#c8a878', '#8a6a48', '#d8c8a8', '#a87850'][Math.floor(a * 5)], hz), sk = egMix('#5a3420', hz);
        if (k < 2.2) { ctx.fillStyle = robe; ctx.fillRect(q[0] - k * 0.25, q[1] - k * 1.7, Math.max(1, k * 0.5), k * 1.7); continue; }
        const ph = t * 2.2 + a * 6, st = Math.sin(ph) * 0.18 * k;
        if (b < 0.08) {   // a donkey with packs
            ctx.fillStyle = egMix('#6a5a50', hz); ellipse(ctx, q[0], q[1] - 0.9 * k, 0.7 * k, 0.28 * k); ctx.fill(); ellipse(ctx, q[0] + 0.75 * k, q[1] - 1.15 * k, 0.2 * k, 0.14 * k); ctx.fill();
            ctx.fillStyle = robe; ctx.fillRect(q[0] - 0.4 * k, q[1] - 1.3 * k, 0.6 * k, 0.35 * k);
            ctx.strokeStyle = egMix('#4a3a30', hz); ctx.lineWidth = Math.max(1, 0.08 * k); ctx.beginPath(); ctx.moveTo(q[0] - 0.5 * k, q[1] - 0.7 * k); ctx.lineTo(q[0] - 0.5 * k + st, q[1]); ctx.moveTo(q[0] + 0.5 * k, q[1] - 0.7 * k); ctx.lineTo(q[0] + 0.5 * k - st, q[1]); ctx.stroke(); continue; }
        const h = (c < 0.15 ? 1.15 : 1.7) * k;   // some children
        ctx.strokeStyle = sk; ctx.lineWidth = Math.max(1, 0.09 * k); ctx.beginPath(); ctx.moveTo(q[0], q[1] - h * 0.42); ctx.lineTo(q[0] + st, q[1]); ctx.moveTo(q[0], q[1] - h * 0.42); ctx.lineTo(q[0] - st, q[1]); ctx.stroke();
        ctx.fillStyle = robe; ctx.beginPath(); ctx.moveTo(q[0] - 0.13 * h, q[1] - h * 0.86); ctx.lineTo(q[0] + 0.13 * h, q[1] - h * 0.86); ctx.lineTo(q[0] + 0.2 * h, q[1] - h * 0.3); ctx.lineTo(q[0] - 0.2 * h, q[1] - h * 0.3); ctx.closePath(); ctx.fill();
        ctx.fillStyle = sk; ctx.beginPath(); ctx.arc(q[0], q[1] - h * 0.93, 0.08 * h, 0, TAU); ctx.fill();
        if (c > 0.55) { ctx.fillStyle = egMix(['#b8884a', '#8a5a3a', '#d8c098'][Math.floor(c * 3) % 3], hz); ellipse(ctx, q[0] - 0.1 * h, q[1] - h * (c > 0.8 ? 1.06 : 0.7), 0.13 * h, 0.09 * h); ctx.fill(); }
        if (c > 0.3 && c < 0.4) { ctx.strokeStyle = egMix('#6a4a2a', hz); ctx.lineWidth = Math.max(1, 0.05 * k); ctx.beginPath(); ctx.moveTo(q[0] + 0.2 * h, q[1]); ctx.lineTo(q[0] + 0.24 * h, q[1] - h * 1.05); ctx.stroke(); }
    }
}
// ---------------------------------------------------------------- the departing people, seen from behind against the dawn
// back-view silhouettes (local units: 1000 = the figure's height, feet at y 0), backlit: a dark body with a gold rim
// kinds: 0 man (headcloth), 1 woman (long veil), 2 woman with a jar on her head, 3 carrier (sack on the back),
//        4 elder (stooped, staff), 5 child, 6 father with a child on his shoulders
function egWalkerPath(kind, ph, wind, t, wv = 1) {
    const P = new Path2D(), ch = kind === 5, el = kind === 4;
    const st = Math.sin(ph), bob = -14 * Math.abs(Math.sin(ph)), sway = 12 * st;
    const sh = (ch ? -720 : el ? -740 : -790) + bob, hy0 = (ch ? -850 : el ? -835 : -885) + bob, hr = ch ? 86 : 64;
    const swx = (el ? 0.9 : 1) * (ch ? 0.82 : 1) * wv, hem = (ch ? -150 : -130) + bob * 0.5;
    // legs and feet under the hem: the swing foot lifts and draws away (up, smaller) while the stance foot is planted
    for (const sd of [-1, 1]) { const lift = Math.max(0, sd * st), fx = sd * 44 + sway * 0.3, fy = -lift * 46;
        P.rect(fx - 20, hem + 10, 40, fy - hem - 4); P.ellipse(fx, fy - 10, 30 - 8 * lift, 18 - 5 * lift, 0, 0, TAU); }
    // robe: round shoulders, a slightly narrower waist, a hem that swings with the stride
    const hs = 150 * swx, hw = 118 * swx, hb = (kind === 1 || kind === 2 ? 168 : 152) * swx, k = 18 * st;
    P.moveTo(-hs + 30 + sway, sh - 30); P.lineTo(hs - 30 + sway, sh - 30); P.quadraticCurveTo(hs + sway, sh - 10, hs - 2 + sway, sh + 70);
    P.quadraticCurveTo(hw + sway * 0.6, -440, hb - k, hem); P.quadraticCurveTo(0, hem + 16, -hb - k, hem);
    P.quadraticCurveTo(-hw + sway * 0.6, -440, -hs + 2 + sway, sh + 70); P.quadraticCurveTo(-hs + sway, sh - 10, -hs + 30 + sway, sh - 30); P.closePath();
    // head and neck (the stooped elder carries his head low and forward, so the shoulders hunch over it)
    P.rect(-28 + sway, hy0 + 30, 56, sh - hy0); P.ellipse(sway, hy0, hr * 0.92, hr * 1.08, 0, 0, TAU);
    if (el) { P.moveTo(-hs + 20 + sway, sh + 10); P.quadraticCurveTo(sway, sh - 110, hs - 20 + sway, sh + 10); P.closePath(); }
    // head cloth (men) or veil (women): over the crown, falling to the shoulders or far down the back, lifting in the wind
    const fl = wind * (0.6 + 0.4 * Math.sin(t * 6 + ph));
    if (kind === 1 || kind === 2) { P.moveTo(-74 + sway, hy0 - 40); P.quadraticCurveTo(sway, hy0 - 112, 74 + sway, hy0 - 40);
        P.quadraticCurveTo(140 + sway, sh + 60, 150 + 30 * fl + sway, -520); P.quadraticCurveTo(sway, -490 + 20 * fl, -150 + sway, -540); P.quadraticCurveTo(-140 + sway, sh + 60, -74 + sway, hy0 - 40); P.closePath(); }
    else if (!ch) { P.moveTo(-70 + sway, hy0 - 30); P.quadraticCurveTo(sway, hy0 - 104, 70 + sway, hy0 - 30); P.lineTo(104 + 24 * fl + sway, sh + 24); P.lineTo(-104 + sway, sh + 24); P.closePath(); }
    // arms in sleeves, swinging a little against the legs
    const arm = (sd, hx, hy) => { const sx = sd * (hs - 20) + sway, sy = sh + 30, f = hy < sy ? -1 : 1;
        P.moveTo(sx - 34 * f, sy); P.lineTo(sx + 34 * f, sy); P.lineTo(hx + 22 * f, hy); P.lineTo(hx - 22 * f, hy); P.closePath(); P.ellipse(hx, hy + (f > 0 ? 14 : -10), 24, 32, 0, 0, TAU); };
    const ay = ch ? -410 : -430;
    if (kind === 2) { arm(-1, -70 + sway, hy0 - 120); arm(1, hs + 10 + sway, ay + 14 * st); }
    else if (kind === 3) { arm(-1, -hs - 10 + sway, ay - 14 * st); arm(1, 70 + sway, sh - 40); }
    else if (kind === 6) { arm(-1, -120 + sway, sh - 90); arm(1, 120 + sway, sh - 90); }
    else { arm(-1, -hs - 12 + sway, ay - 16 * st); arm(1, hs + 12 + sway, ay + 16 * st); }
    // what they carry
    if (kind === 2) { P.ellipse(sway - 4, hy0 - 170, 70, 62, 0, 0, TAU); P.rect(sway - 30, hy0 - 260, 60, 60); P.ellipse(sway, hy0 - 258, 44, 14, 0, 0, TAU); }
    if (kind === 3) { P.ellipse(sway - 10, sh + 190, 150, 175, 0.08, 0, TAU); P.ellipse(sway + 70, sh - 20, 46, 40, 0, 0, TAU); }
    // a child astride the shoulders: the thighs spread over them, the small back and head above the father's head
    if (kind === 6) { const cs = Math.sin(ph * 0.5) * 6; P.ellipse(sway, sh - 30, 150, 46, 0, 0, TAU);
        P.moveTo(sway - 92, sh - 40); P.lineTo(sway + 92, sh - 40); P.lineTo(sway + 70 + cs, sh - 290); P.lineTo(sway - 70 + cs, sh - 290); P.closePath();
        P.ellipse(sway + cs, sh - 300, 80, 40, 0, 0, TAU); P.rect(sway + cs - 22, sh - 350, 44, 50); P.ellipse(sway + cs * 1.3, sh - 400, 58, 66, 0, 0, TAU); }
    return P;
}
function egWalkerBack(ctx, x, y, hp, t, o = {}) {
    const s = hp / 1000, kind = o.kind || 0, ph = o.ph || 0, dark = o.c || '#1a1218', rim = o.rim || '#ffd690', ra = o.ra ?? 1;
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    const P = egWalkerPath(kind, ph, o.wind ?? 0.4, t, o.wv || 1);
    if (ra > 0.02) { ctx.globalAlpha = ra; ctx.strokeStyle = lg(ctx, 0, -1300, 0, 0, [[0, rim], [0.5, col(rim, 0.55)], [0.8, col(rim, 0.12)], [1, col(rim, 0)]]); ctx.lineWidth = Math.max(18, 1.6 / s); ctx.lineJoin = 'round'; ctx.stroke(P); ctx.globalAlpha = 1; }
    ctx.fillStyle = lg(ctx, 0, -1100, 0, 0, [[0, ttHex(mix(dark, rim, 0.14))], [0.5, dark], [1, ttHex(mix(dark, '#000000', 0.25))]]); ctx.fill(P);
    // the staff (elders, some men): planted every other step, the top swaying
    if (o.staff) { const a = 0.06 * Math.sin(ph * 0.5); ctx.strokeStyle = dark; ctx.lineWidth = 20; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(196, -10); ctx.lineTo(196 + Math.sin(a) * 1150, -1150 * Math.cos(a)); ctx.stroke(); }
    ctx.restore();
}
// a donkey from behind: rump, swinging tail, saddle-bags and a bundle, the ears showing over the load
function egDonkeyBack(ctx, x, y, hp, t, o = {}) {
    const s = hp / 1000, ph = o.ph || 0, dark = o.c || '#1a1218', rim = o.rim || '#ffd690', st = Math.sin(ph), P = new Path2D();
    for (const sd of [-1, 1]) { const lift = Math.max(0, sd * st); P.rect(sd * 86 - 22, -560, 44, 560 - lift * 50); P.ellipse(sd * 86, -lift * 50 - 12, 30, 16, 0, 0, TAU); }
    P.ellipse(0, -700, 175, 165, 0, 0, TAU);
    for (const sd of [-1, 1]) { P.rect(sd * 200 - 70, -850, 140, 190); const e0 = sd > 0 ? 60 : -120, e1 = sd > 0 ? 120 : -60; P.moveTo(e0, -1000); P.lineTo(sd * 96, -1160); P.lineTo(e1, -1000); P.closePath(); }
    P.ellipse(0, -930, 190, 95, 0, 0, TAU);
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    ctx.strokeStyle = col(rim, 0.85); ctx.lineWidth = Math.max(26, 2.4 / s); ctx.lineJoin = 'round'; ctx.stroke(P);
    ctx.fillStyle = dark; ctx.fill(P);
    const sw = Math.sin(t * 4 + ph) * 40; ctx.strokeStyle = dark; ctx.lineWidth = 18; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(0, -800); ctx.quadraticCurveTo(sw * 0.5, -620, sw, -440); ctx.stroke();
    ctx.restore();
}
function egSheepBack(ctx, x, y, hp, t, o = {}) {
    const s = hp / 1000, ph = o.ph || 0, st = Math.sin(ph), dark = o.c || '#2a2026', P = new Path2D();
    for (const sd of [-1, 1]) P.rect(sd * 70 - 18, -380, 36, 380 - Math.max(0, sd * st) * 40);
    for (let i = 0; i < 9; i++) { const a = i / 9 * TAU; P.ellipse(Math.cos(a) * 140, -620 + Math.sin(a) * 150, 92, 92, 0, 0, TAU); }
    P.ellipse(0, -620, 170, 180, 0, 0, TAU);
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    ctx.strokeStyle = col(o.rim || '#ffe0a0', 0.95); ctx.lineWidth = Math.max(34, 2.4 / s); ctx.stroke(P); ctx.fillStyle = dark; ctx.fill(P); ctx.restore();
}
// the column on a road that snakes away toward the rising sun (screen space from a low ground camera)
const EX_ROBES = ['#e8dcc4', '#c8a878', '#8a6a48', '#d8c8a8', '#a87850', '#6a4a5a', '#4a5a6a', '#9a5a3a'];
function egExRoadX(Z) { return 0.6 + 10 * Math.sin(Z / 70) * clamp((Z - 10) / 50); }
function egExColumn(ctx, cam, t, o = {}) {
    const r = rngFrom(o.seed || 401), t0 = o.t0 || 0, v = o.v ?? 1.3, items = [], zMax = o.zMax || 900;
    // the near rows walk on the beat (a foot lands on every beat); the rest keep their own pace and phase
    for (let i = 0; i < 1400; i++) {
        const Zr = (o.z0 || 2.4) + i * 0.62 + r() * 0.4 + v * (t - t0); if (Zr > zMax) break;
        const m = Zr < 9 ? 2 : 2 + Math.floor(r() * 4), wide = 2.4 + 3.4 * clamp(Zr / 50);
        for (let j = 0; j < m; j++) {
            let lat = (r() - 0.5) * 2 * wide; const a = r(), b = r(), c = r();
            if (Zr < 9) lat = j === 0 ? 0.5 + r() * 1.5 : -2.4 + r() * 1.1;   // near: a stream at the right, others passing at the left; the middle stays open
            let kind = a < 0.05 ? 'donkey' : a < 0.09 ? 'sheep' : a < 0.27 ? 0 : a < 0.47 ? 1 : a < 0.55 ? 2 : a < 0.67 ? 3 : a < 0.73 ? 4 : a < 0.88 ? 5 : a < 0.93 ? 6 : 0;
            if (Zr < 10 && kind === 6) kind = 3;
            const X = egExRoadX(Zr) + lat;
            const near = Zr < 14, rate = near ? 1 : 0.86 + b * 0.28;
            const ph = Math.PI * (t - t0) / BEAT * rate + (near ? (i % 2) * Math.PI : c * TAU);
            items.push({ X, Z: Zr + j * 0.12, kind, ph, a, b, c, staff: kind === 4 || (kind === 0 && b < 0.25) });
            if (kind === 'sheep') for (let q = 0; q < 4; q++) items.push({ X: X + (r() - 0.5) * 1.6, Z: Zr + (r() - 0.5) * 1.2, kind: 'sheep', ph: c * TAU + q, a, b: r(), c });
        }
    }
    items.sort((p, q) => q.Z - p.Z);
    const sunX = o.sunX ?? 560, hzc = o.haze || '#f0b880';
    // long shadows toward the camera (the sun is ahead of them)
    ctx.save();
    for (const it of items) { if (it.Z > 120) continue; const L = 4.2, sk = (it.X - (sunX - W / 2) / 60) * 0.05, wd = it.kind === 'donkey' ? 0.45 : 0.26;
        const z1 = Math.max(cam.z + 0.7, it.Z - L), a = egP(cam, it.X - wd, 0, it.Z), b = egP(cam, it.X + wd, 0, it.Z), c = egP(cam, it.X + wd * 1.4 - sk * (it.Z - z1), 0, z1), d = egP(cam, it.X - wd * 1.4 - sk * (it.Z - z1), 0, z1);
        if (!a || !b || !c || !d) continue; ctx.fillStyle = lg(ctx, 0, a[1], 0, c[1], [[0, col('#1a0e0c', 0.34)], [1, col('#1a0e0c', 0)]]); ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.lineTo(c[0], c[1]); ctx.lineTo(d[0], d[1]); ctx.closePath(); ctx.fill(); }
    ctx.restore();
    for (const it of items) {
        const q = egP(cam, it.X, 0, it.Z); if (!q || q[0] < -500 || q[0] > W + 500) continue;
        const k = q[2], hz = clamp(1 - Math.exp(-(it.Z - cam.z) / 320)) * 0.62;
        const dark = ttHex(mix(mix('#1a1218', EX_ROBES[Math.floor(it.c * 8) % 8], 0.16), hzc, hz)), rim = ttHex(mix('#ffc070', '#ffe0a8', hz));
        if (it.kind === 'donkey') { const hp = 1.25 * k; if (hp < 6) { ctx.fillStyle = dark; ctx.fillRect(q[0] - hp * 0.2, q[1] - hp, hp * 0.4, hp); continue; } egDonkeyBack(ctx, q[0], q[1], hp, t, { ph: it.ph, c: dark, rim }); continue; }
        if (it.kind === 'sheep') { const hp = 0.75 * k; if (hp < 5) { ctx.fillStyle = dark; ctx.fillRect(q[0] - hp * 0.2, q[1] - hp * 0.8, hp * 0.4, hp * 0.8); continue; } egSheepBack(ctx, q[0], q[1], hp, t, { ph: it.ph, c: ttHex(mix('#4a3a34', hzc, hz)), rim }); continue; }
        const hp = (it.kind === 5 ? 1.1 : it.kind === 4 ? 1.6 : 1.68 + 0.12 * it.b) * k;
        if (hp < 9) { ctx.fillStyle = dark; ctx.fillRect(q[0] - hp * 0.16, q[1] - hp * 0.86, hp * 0.32, hp * 0.86); ctx.beginPath(); ctx.arc(q[0], q[1] - hp * 0.9, Math.max(0.6, hp * 0.08), 0, TAU); ctx.fill(); continue; }
        egWalkerBack(ctx, q[0], q[1], hp, t, { kind: it.kind, ph: it.ph, c: dark, rim, ra: clamp((hp - 16) / 140) * 0.9, staff: it.staff, wv: 0.88 + 0.3 * it.a });
    }
    return items;
}
// ---------------------------------------------------------------- E1 · dawn: the people walk out of Egypt into the sunrise (60.896 → 62.687)
shot(60.8955, 62.6866, (ctx, u, t) => {
    const p = u / 1.791, e = easeInOut(p, 1.6), sunX = 560;
    const cam = egCam({ x: 0, z: 0, h: 1.15 + 0.55 * e, f: 1100, hy: 1080 - 46 * e });
    const hy = cam.hy, sunY = hy - 40 - 14 * p;
    egSky(ctx, cam, t, Object.assign({}, EGO, { sunX, sunH: hy - sunY }));
    egHorizon(ctx, cam, t, { pyramids: [] });
    // the plain, backlit: bright at the horizon under the sun, dark at our feet; the glare on the ground
    ctx.fillStyle = lg(ctx, 0, hy, 0, H, [[0, '#f0c08a'], [0.05, '#c08858'], [0.3, '#6a4430'], [1, '#24140e']]); ctx.fillRect(-20, hy, W + 40, H - hy + 20);
    ctx.save(); ctx.translate(sunX, hy + 6); ctx.scale(1, 0.16); glow(ctx, 0, 0, 900, '#ffb060', 0.55, 'lighter'); ctx.restore();
    // the trodden road: a pale band snaking away to the sun
    ctx.fillStyle = lg(ctx, 0, hy, 0, H, [[0, col('#f0b880', 0.36)], [0.3, col('#e8b07a', 0.2)], [1, col('#e8b07a', 0.04)]]); ctx.beginPath(); let first = true;
    for (let Z = 1.2; Z < 3000; Z *= 1.08) { const q = egP(cam, egExRoadX(Z) - 2.6 - 0.002 * Z, 0, Z); if (!q) continue; first ? ctx.moveTo(q[0], q[1]) : ctx.lineTo(q[0], q[1]); first = false; }
    for (let Z = 3000; Z > 1.2; Z /= 1.08) { const q = egP(cam, egExRoadX(Z) + 2.6 + 0.002 * Z, 0, Z); if (q) ctx.lineTo(q[0], q[1]); }
    ctx.closePath(); ctx.fill();
    // palms and scrub at the edges of the plain
    for (const [X, Z, sd, b] of [[-46, 130, 1, 0.1], [-40, 150, 2, 0.05], [-58, 170, 3, 0.12], [-30, 260, 4, 0], [44, 110, 5, 0.08], [52, 124, 6, 0.04], [70, 200, 7, 0.1], [-120, 300, 8, 0]]) {
        const q = egP(cam, X, 0, Z); if (!q) continue; egPalmSil(ctx, q[0], q[1], q[2] * 12 / 260, b, t, ttHex(mix('#2a1a1c', '#e8a878', clamp(Z / 500))), sd); }
    // dust raised by the column, glowing in the low sun
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    for (let j = 0; j < 16; j++) { const Z = 12 + j * j * 1.6, q = egP(cam, egExRoadX(Z), 1.0, Z); if (!q) continue; glow(ctx, q[0], q[1], Math.min(380, 3.2 * q[2] + 30), '#ffb878', 0.1 + 0.04 * Math.sin(t * 2 + j), 'lighter'); }
    ctx.restore();
    egExColumn(ctx, cam, t, { seed: 401, t0: 60.8955, sunX });
    egBirds(ctx, t, 260 + 80 * p, sunY - 260, 7, { vx: 60, s: 1.1, c: '#2a1a24' });
    egMood(ctx, 'dawn', 0.55);
    egFlare(ctx, sunX, sunY, 0.55);
    egDust(ctx, t, 77, 60, 0, 300, W, 1500, '#ffe0a0', 0.5);
}, { post: { grade: 'rgba(40,60,100,0.10)' } });
// ---------------------------------------------------------------- E2 · Pharaoh alone on the terrace (62.687 → 64.478)
shot(62.6866, 64.4776, (ctx, u, t) => {
    const p = u / 1.791;
    const cam = egCam({ x: 300, z: -120, h: 96, f: 1120, hy: 640 });
    egLayer(ctx, 'egE2w', 3.5, c2 => {
        egWorld(c2, cam, t, Object.assign({}, EGO, { sunX: 820, sunH: 90 }));
        // far off along the east bank, the dust of the departing column hangs gold in the low sun
        c2.save(); c2.globalCompositeOperation = 'lighter'; for (let j = 0; j < 12; j++) { const Z = 500 + j * 260, q = egP(cam, egRiverX(Z) + EG_RW / 2 + 30, 8, Z); if (q) glow(c2, q[0], q[1], 60 + 0.4 * q[2] * 120, '#ffc080', 0.16, 'lighter'); } c2.restore();
        egColumn(c2, cam, t - 60, { seed: 98, n: 900, z0: 420, gap: 3.2, off: 22 });
        egMood(c2, 'dawn', 0.7);
        egTerrace(c2, t, { y: 1480 });
    });
    // he watches them go; on the doum (63.582) his eyes drop; the breeze; a slow push
    const L = egLife(t, 7, { rate: 0.3 }), drop = easeInOut(clamp((t - 63.58) / 0.5), 2);
    const ex = egLive(Object.assign({}, EG_EX2.defeat, { yaw: -0.26, lookX: -0.62, lookY: lerp(0.08, 0.42, drop), pitch: lerp(0.02, 0.14, drop) }), L, 0.4);
    const z = 1 + 0.03 * p;
    ctx.save(); ctx.translate(540, 900); ctx.scale(z, z); ctx.translate(-540, -900);
    egHalf(ctx, 790, 1225, 0.98, EG_PERS.pharaoh, { by: 0.45, breath: L.breath, sL: 0.02, sR: 0.04, lean: 0.03, head: { ex, dx: -16 } }, LT_DAWN, t);
    ctx.restore();
    egFlare(ctx, 820, 550, 0.35);
}, { post: { grade: 'rgba(40,60,110,0.12)' } });
// ---------------------------------------------------------------- E3 · the final hit: S1 again, the face hardens (64.478 → 65.000)
// the same camera, light and pose as frame 0 (S1 at t → 0), so the last frame flows into the first: as the caption
// says he let them go, his face sets again (Exodus 14:5: "Pharaoh's heart was turned against the people")
shot(64.4776, 65.0, (ctx, u, t) => {
    const tt = t - 65.0, hard = easeInOut(clamp((t - 64.52) / 0.42), 2);
    const cam = egCam({ x: 330, z: -120, h: 96, f: 1120, hy: 650, px: 0 });
    egLayer(ctx, 'egS1w', 9, c2 => {
        egWorld(c2, cam, tt, Object.assign({ front: egFrontS1, zNear: cam.z + 150 }, EGO));
        egBirds(c2, tt, -160, 430, 7, { vx: 95, s: 1.1, c: '#22162a' });
        egTerrace(c2, tt, { y: 1450 });
    });
    godRays(ctx, EGO.sunX, 650 - EGO.sunH, 14, 1500, tt, '#ffd8a0', 0.10, Math.PI * 0.9, Math.PI * 0.55, 5);
    egDust(ctx, tt, 11, 60, 0, 200, W, 1300, '#ffe2a8', 0.4);
    const L = egLife(tt, 7, { rate: 0.32, gazeAmt: 0.05 }); L.blink = 0;
    const G = egGaze(tt, 0.448, 0.32, -0.62, -0.42, -0.5, 0.55, 0.08), turn = G.hk;
    const s1 = Object.assign({}, EG_EX.regal, { yaw: G.yaw, lookX: G.lookX, lookY: lerp(-0.04, 0.2, G.e) - 0.04 * turn, pitch: lerp(-0.1, 0.03, turn), smile: 0.14 + 0.06 * turn, asym: 0.35, blink: G.blink, squint: 0.14 + 0.1 * turn });
    const sad = Object.assign({}, EG_EX2.defeat, { yaw: G.yaw, lookX: G.lookX, lookY: 0.3, pitch: 0.1, asym: 0.2 });
    const s1z = Object.assign({}, s1); for (const key in sad) if (!(key in s1z)) s1z[key] = 0;   // keys only the sad face uses go to rest
    const ex = egLive(exMix(sad, s1z, hard), L, 0.7);
    egLayer(ctx, 'egS1p', 0, c2 => egHalf(c2, 560, 1190, 1.38, EG_PERS.pharaoh, { by: -0.42, breath: L.breath, sL: 0.05, sR: 0.02, head: { ex, dx: -18 } }, LT_SUN, tt));
}, { post: { grade: 'rgba(40,50,110,0.14)' } });
