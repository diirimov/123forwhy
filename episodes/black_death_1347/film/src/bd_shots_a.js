// ============================================================================
// THE BLACK DEATH · shots S01-S12 (0 - 21.49 s): the ship arrives, the sick sailor, the title, Central Asia, the
// caravan, the trade-route map, Caffa, the hold, the flea, Yersinia pestis, the family.
// Clock: BM (src/beat_map.js). Bar b starts at BAR_T(b) (0-indexed). Helpers shared by all shot files live here.
// ============================================================================
'use strict';
// BAR_T(b) is defined in k2_base.js (same definition)
const KICKS = (BM.events.kick || []).map(e => e.t);
const MEL = BM.events.mel || [], FID = BM.events.fid || [];
// time since the last event of a list at or before t (Infinity if none)
function since(list, t) { let b = -1e9; for (const e of list) { const x = e.t ?? e; if (x <= t + 1e-6) b = x; else break; } return t - b; }
// a decaying pulse after each event: 1 at the event, falling with tau
function pls(list, t, tau = 0.12) { const d = since(list, t); return d < 0 || d > 6 * tau ? 0 : Math.exp(-d / tau); }
// the melody note sounding at t (recorder), or null
function melAt(t) { let m = null; for (const e of MEL) { if (e.t <= t + 1e-6) { if (t < e.t + e.d) m = e; } else break; } return m; }
// stateless walk distance along x for a figure that walks from t0 at speed v (px/s)
function walkX(t, t0, x0, v) { return x0 + Math.max(0, t - t0) * v; }
// a forearm + hand with a sleeve over it (from Tetanus V4 tt_shots_b.js armHand): the hand at (x,y), the forearm runs
// along local +y rotated by rot; o: ttHand options (curl, spread, armLen)
function armHand(ctx, x, y, s, rot, side, S, Lt, o, sleeve, cuff) { ttHand(ctx, x, y, s, rot, side, S, Lt, o); if (!sleeve) return;
    const L = (o.armLen ?? 420) * s; ctx.save(); ctx.translate(x, y); ctx.rotate(rot);
    ctx.fillStyle = lg(ctx, -60 * s, 0, 60 * s, 0, [[0, ttD(sleeve, 0.5)], [0.55, sleeve], [1, ttD(sleeve, 0.6)]]); tube(ctx, 0, 112 * s, 0, L + 40 * s, 56 * s, 66 * s, 6); ctx.fill(); ctx.strokeStyle = TT_INK; ctx.lineWidth = 2.5; ctx.stroke();
    ctx.strokeStyle = 'rgba(0,0,0,0.3)'; ctx.lineWidth = 3 * s; for (let k = 1; k < 4; k++) { ctx.beginPath(); ctx.moveTo(-40 * s, 112 * s + k * L * 0.22); ctx.quadraticCurveTo(0, 130 * s + k * L * 0.22, 44 * s, 104 * s + k * L * 0.22); ctx.stroke(); }
    if (cuff) { ctx.fillStyle = cuff; ctx.beginPath(); ctx.roundRect(-58 * s, 100 * s, 116 * s, 30 * s, 6 * s); ctx.fill(); }
    ctx.restore(); }

// ---------------------------------------------------------------- S01 · THE HARBOUR, MESSINA 1347 (0 - 1.791)
// The cog glides in from the right, sail half set, lantern burning; rats run along the quay on the hook's notes.
shot(BAR_T(0), BAR_T(1), (ctx, lt, t, dur) => {
    const cam = { x: -40 + lt * 30, y: 0, z: 1.0 + lt * 0.02, r: 0 };
    bdHarbour(ctx, t, cam, { horizon: 860, sun: [780, 600], townX: 0 });
    const shipX = lerp(1180, 600, easeOut(clamp((t + 0.6) / 2.6), 2));
    layer(ctx, cam, 0.8, () => {
        bdCog(ctx, shipX, 1180, 0.78, t, { sail: 0.55, dir: -1, crew: (c, deck) => {
            const Lt = BD_LT.dusk; for (const [x, k] of [[-200, 0], [60, 1], [260, 2]]) ttFigure(c, x, deck, 0.2, bdTownsperson(200 + k), ttIdlePose(t + k, { turn: 0.2 + 0.1 * k, handN: k === 1 ? [40, -160 + Math.sin(t * 5) * 30] : undefined }), Lt, t); } });
    });
    // the quay in the foreground: planks, a bollard with a rope, barrels, sacks, a lantern post; rats
    layer(ctx, cam, 1.25, () => {
        ctx.fillStyle = lg(ctx, 0, 1480, 0, 1920, [[0, '#4a3a2c'], [1, '#1a120c']]); ctx.fillRect(-400, 1480, W + 800, 500);
        ctx.strokeStyle = 'rgba(10,6,4,0.55)'; ctx.lineWidth = 3; for (let k = 0; k < 9; k++) { const y = 1490 + k * k * 6; ctx.beginPath(); ctx.moveTo(-400, y); ctx.lineTo(W + 400, y); ctx.stroke(); }
        ctx.fillStyle = 'rgba(255,190,120,0.12)'; ctx.fillRect(-400, 1480, W + 800, 6);
        ttBarrel(ctx, 140, 1640, 1.0, '#5a3a22', 0.6); ttBarrel(ctx, 250, 1700, 1.1, '#4a3020', 0.6); ttSack(ctx, 900, 1660, 1.1, '#8a7656', 2); ttSack(ctx, 990, 1700, 1.0, '#7a6648', 5); ttCrate(ctx, 760, 1720, 160, 120, '#5a4028', 3);
        // bollard + a mooring rope up toward the ship (it slackens as the ship slows)
        ctx.fillStyle = lg(ctx, 470, 0, 530, 0, [[0, '#2a1a10'], [0.5, '#6a4a2a'], [1, '#2a1a10']]); ctx.fillRect(470, 1560, 60, 120); ellipse(ctx, 500, 1560, 36, 12); ctx.fill();
        ctx.strokeStyle = '#8a6a40'; ctx.lineWidth = 9; ctx.beginPath(); ctx.moveTo(500, 1580); ctx.quadraticCurveTo(lerp(700, 560, lt / dur), 1420, shipX * 0.8 + 80, 1060); ctx.stroke();
        // lantern post
        ctx.fillStyle = '#2a1a10'; ctx.fillRect(40, 1100, 22, 600); ttLantern(ctx, 80, 1150, 1.1, t, 1); glow(ctx, 80, 1140, 300, '#ffb060', 0.45 * (0.9 + 0.1 * Math.sin(t * 11)));
        // rats: one runs down the rope on the first hook notes, two scurry between the barrels on the kicks
        const r1 = clamp((t - 0.05) / 1.2); bdRat(ctx, lerp(shipX * 0.8 + 60, 520, easeInOut(r1, 2)), lerp(1080, 1560, easeInOut(r1, 2)), 0.55, t, { dir: -1, rot: -0.55 * (1 - r1) });
        bdRat(ctx, 300 + 380 * easeInOut(clamp((t - 0.45) / 1.1), 2), 1790, 0.75, t, { dir: 1, seed: 2 });
        bdRat(ctx, 1100 - 260 * easeOut(clamp((t - 0.9) / 0.8), 2), 1745, 0.6, t + 0.3, { dir: -1, seed: 5, sniff: t > 1.6 });
    });
    fogLayer(ctx, t, 1100, 300, 'rgb(255,200,170)', 0.12, 18, 3);
}, { post: { grade: 'rgba(120,60,60,0.12)' }, name: 'S01 harbour' });

// ---------------------------------------------------------------- S02 · ON DECK: THE SICK SAILOR (1.791 - 3.582)
// Sailors haul on the kicks; the lantern swings round on 'death' (bar 2 downbeat) and reveals the sailor slumped at
// the mast: fever sweat, unfocused eyes. A slow push-in on the held D6 (2.46 s).
shot(BAR_T(1), BAR_T(2), (ctx, lt, t, dur) => {
    const push = easeInOut(clamp((t - 2.3) / 1.2), 2), cam = { x: 30 * push, y: -40 * push, z: 1 + 0.08 * push, r: Math.sin(t * 1.1) * 0.01 };
    layer(ctx, cam, 0.2, () => bdSky(ctx, t, { kind: 'dusk', sun: [200, 700], y1: 1200 }));
    layer(ctx, cam, 0.4, () => { bdSea(ctx, t, 1050, 2000, { c0: '#5a4a6a', c1: '#141a2a', streakX: 200 }); ctx.save(); ctx.translate(0, 120); bdWaterfront(ctx, t, 960, { lit: 0.5, towerAt: 2, seed: 9 }); ctx.restore(); });
    // deck: planks in perspective, bulwark, the mast and its rigging
    layer(ctx, cam, 1, () => {
        ctx.fillStyle = lg(ctx, 0, 1300, 0, 1920, [[0, '#5a3e26'], [1, '#2a1a10']]); ctx.beginPath(); ctx.moveTo(-300, 1920); ctx.lineTo(-300, 1340); ctx.lineTo(W + 300, 1300); ctx.lineTo(W + 300, 1920); ctx.closePath(); ctx.fill();
        ctx.strokeStyle = 'rgba(10,6,2,0.5)'; ctx.lineWidth = 3; for (let k = -6; k < 14; k++) { ctx.beginPath(); ctx.moveTo(540 + k * 60, 1310); ctx.lineTo(540 + k * 220, 1920); ctx.stroke(); }
        ctx.fillStyle = lg(ctx, 0, 1150, 0, 1320, [[0, '#6a4a2c'], [1, '#3a2414']]); ctx.fillRect(-300, 1180, W + 600, 140); ctx.strokeStyle = '#1a0e06'; ctx.lineWidth = 4; ctx.strokeRect(-300, 1180, W + 600, 140);
        for (let k = 0; k < 12; k++) { ctx.fillStyle = '#2a1a0e'; ctx.fillRect(-200 + k * 120, 1180, 18, 140); }
        // hauling sailors (background, behind the mast), hands on the halyard on the kicks
        for (const [x, k, d] of [[700, 0, 1], [950, 1, -1]]) { const hk = pls(KICKS, t + k * 0.05, 0.2), rx = (820 - x) / 0.42 * d;
            ttFigure(ctx, x, 1380, 0.42, bdTownsperson(210 + k, { sex: 'm', adult: true }), ttIdlePose(t + k, { turn: 0.15, dir: d, lean: 0.1 + 0.08 * hk, seed: k + 3, handN: [rx - 60, -230 + 70 * hk], handF: [rx - 80, -120 + 70 * hk], ex: TT_EX.work }), BD_LT.dusk, t); }
        ctx.strokeStyle = '#8a6a40'; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(820, -200); ctx.lineTo(820 - 40 * pls(KICKS, t, 0.18), 1300); ctx.stroke();
        // the mast (left), shrouds
        ctx.fillStyle = lg(ctx, 230, 0, 330, 0, [[0, '#2a1a10'], [0.45, '#7a5432'], [1, '#2a1a10']]); ctx.fillRect(230, -400, 100, 1800);
        ctx.strokeStyle = 'rgba(30,20,10,0.9)'; ctx.lineWidth = 5; for (let j = 0; j < 5; j++) { ctx.beginPath(); ctx.moveTo(320, -300); ctx.lineTo(560 + j * 120, 1200); ctx.stroke(); }
    });
    // the swinging lantern: it swings round on 'death' and its light finds the sailor
    const sw = Math.sin((t - 1.74) * 3.2) * Math.exp(-Math.max(0, t - 1.74) * 0.6) * 0.6, reveal = easeOut(clamp((t - 1.72) / 0.35), 2);
    layer(ctx, cam, 1.08, () => {
        // the sick sailor slumped against the mast: hood back, sweat, glassy eyes; he lifts his head toward us
        const lift = easeInOut(clamp((t - 2.4) / 0.9), 2), ex = ttMix(TT_EX.sick, TT_EX.fever, 0.5); ex.yaw = 0.18; ex.pitch = 0.35 - 0.3 * lift; ex.lookY = 0.3 - 0.35 * lift; ex.lookX = 0.1; ex.roll = -0.08; ex.blink = blinkAt(t, 7) * 0.8; ex.tear = 0.25;
        ex.shoulders = 0.2 + 0.1 * Math.sin(t * 9);
        ttFace(ctx, 390, 1000 + 10 * Math.sin(t * 2), 0.82, BD_PERS.sailor, ex, Object.assign({}, BD_LT.hold, { x: 0.65 }), t);
        // the lower body falls into shadow; his hand clutches the cape at his chest, trembling with the chills
        ctx.fillStyle = lg(ctx, 0, 1250, 0, 1920, [[0, 'rgba(10,6,8,0)'], [1, 'rgba(10,6,8,0.75)']]); ctx.fillRect(-300, 1250, W + 600, 700);
        const tr = Math.sin(t * 31) * 2.5 + Math.sin(t * 23) * 2;
        ttHand(ctx, 250 + tr, 1290 - 20 * lift, 0.52, 0.35, 1, BD_PERS.sailor.skin, BD_LT.hold, { arm: false, curl: 0.8, spread: 0 });
        // dark-lit before the lantern finds him
        ctx.fillStyle = `rgba(6,4,10,${0.62 * (1 - reveal)})`; ctx.fillRect(-200, 0, W + 400, H + 200);
    });
    layer(ctx, cam, 1.3, () => { const px = 860, py = 380; ctx.save(); ctx.translate(px, py); ctx.rotate(sw); ctx.strokeStyle = '#1a1008'; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(0, -500); ctx.lineTo(0, 0); ctx.stroke(); ttLantern(ctx, 0, 70, 1.6, t, 1); ctx.restore();
        glow(ctx, px + Math.sin(sw) * 70, py + 60, 520, '#ffb060', 0.35 + 0.25 * reveal); glow(ctx, 520, 1000, 700, '#ff9a40', 0.18 * reveal); });
    fogLayer(ctx, t, 1350, 400, 'rgb(40,30,50)', 0.25, 12, 5);
}, { post: { grade: 'rgba(110,50,40,0.16)', vig: 0.95 }, name: 'S02 sick sailor' });

// ---------------------------------------------------------------- S03 · TITLE OVER THE BOW (3.582 - 5.373)
// Low angle from the water: the bow cuts toward camera, the lantern swings; the title lands on the downbeat.
shot(BAR_T(2), BAR_T(3), (ctx, lt, t, dur) => {
    const cam = { x: 0, y: 40 - lt * 30, z: 1.04 + lt * 0.05, r: -0.03 + lt * 0.02 };
    layer(ctx, cam, 0.15, () => bdSky(ctx, t, { kind: 'dusk', sun: [300, 760], y1: 1300, cloudA: 0.42, cy1: 700 }));
    layer(ctx, cam, 0.35, () => { ctx.save(); ctx.translate(0, 300); bdWaterfront(ctx, t, 1000, { lit: 0.6, towerAt: 6, seed: 11 }); ctx.restore(); });
    layer(ctx, cam, 0.5, () => bdSea(ctx, t, 1340, 2400, { c0: '#5a4a6a', c1: '#0a1020', streakX: 300 }));
    layer(ctx, cam, 1.0, () => { bdCog(ctx, 760 - lt * 60, 1700, 1.55, t, { sail: 0.85, dir: -1, roll: 1.4 }); });
    // rats leap from the bow line onto the quay on the kicks (foreground silhouettes)
    layer(ctx, cam, 1.3, () => { ctx.fillStyle = lg(ctx, 0, 1720, 0, 1920, [[0, '#2a1e16'], [1, '#0a0604']]); ctx.fillRect(-300, 1740, W + 600, 300);
        for (let i = 0; i < 4; i++) { const k0 = KICKS.find(k => k >= BAR_T(2) + i * 0.448 - 0.01) || 0, u = clamp((t - k0) / 0.5); if (t < k0) continue; bdRat(ctx, lerp(560 + i * 70, 120 + i * 140, u), 1745 - Math.sin(u * Math.PI) * 120, 0.7, t, { dir: -1, seed: i, run: 1 }); } });
    fogLayer(ctx, t, 1500, 400, 'rgb(255,190,160)', 0.14, 20, 7);
}, { post: { grade: 'rgba(130,50,40,0.18)' }, name: 'S03 title bow' });
