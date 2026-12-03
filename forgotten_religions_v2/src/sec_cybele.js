// ============================================================================
// CYBELE (bars 2-11, 3.75-22.5 s). Story: Marcus, a young Roman carrying bread home through the market,
// hears drums, is swept up by the procession of the Great Mother, sees her statue, learns to dance,
// and witnesses the mourning of the Day of Blood (shown only through symbols: crimson cloth, red light, the pine of Attis).
// ============================================================================
'use strict';
const CYB = { t0: SB(2), t1: SB(12) };
const SUN = { x: -0.7, warm: '#ffcf8a', rim: '#ffe2b0', k: 1, cool: '#2a1030' };
const SUN_R = { x: 0.7, warm: '#ffcf8a', rim: '#ffe2b0', k: 1, cool: '#2a1030' };
const MARCUS = C2.marcus, MP = persona(101, { energy: 0.9, blink: 2.8, smile: 0.3, idleStyle: 0, expr: 'joy' });
const ROMANS = crowdOf('roman', 40, 7);

// a person who travels while dancing: walk() gives the feet & hips, the dance gives arms, head, face
function travelDance(t, P, o) {
    const w = walk(t, P, Object.assign({ lift: 26, bounce: 1.3 }, o));
    const d = dancer(t, P, { move: o.move, moves: o.moves, x: 0, y: 0, s: o.s, k: o.k ?? 1 });
    const p = Object.assign(d, { footL: w.footL, footR: w.footR, bob: d.bob * 0.5 + w.bob, hipX: w.hipX + (d.hipX || 0) * 0.5, yaw: (d.yaw || 0) * 0.5 + w.yaw * 0.6 });
    p.x = o.X(t); p.y = o.y + ((d.y || 0) - 0) * 0; p.s = o.s; if (o.light) p.light = o.light;
    if (o.lookAt !== undefined) { p.lookX = o.lookAt; }
    return p;
}
// reaction helper: k = how far into a reaction that started at te (with a personal delay)
const react = (t, te, P, dur = 0.35) => easeOut(span(t, te + Math.abs(P.lag) * 3 + hash(P.seed) * 0.25, te + Math.abs(P.lag) * 3 + hash(P.seed) * 0.25 + dur), 3);
// freeze during the stop-time roll: pose time holds at the stop, with a faint tremble
function holdT(t, stop, end) { return (t > stop && t < end) ? stop + (t - stop) * 0.08 : t; }

// ---------------------------------------------------------------- the statue of Cybele on her processional cart
function lionStatue(ctx, x, y, s, flip, t, o = {}) {           // couchant gilded lion, profile
    ctx.save(); ctx.translate(x, y); ctx.scale(flip ? -s : s, s);
    const gold = o.col || '#d8a040', dk = mix(gold, '#2a0a06', 0.55), lt = mix(gold, '#fff2c8', 0.45);
    const body = () => { ctx.beginPath(); ctx.moveTo(-170, 0); ctx.bezierCurveTo(-200, -40, -190, -120, -120, -130); ctx.bezierCurveTo(-40, -140, 40, -150, 90, -120); ctx.bezierCurveTo(130, -100, 140, -40, 150, 0); ctx.closePath(); };
    inked(ctx, body, hgrad(ctx, -200, 150, [[0, col(dk)], [0.6, col(gold)], [1, col(lt)]]), { lw: 3 });
    // tail curling
    ctx.strokeStyle = col(dk); ctx.lineWidth = 12; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(-170, -20); ctx.bezierCurveTo(-240, -10, -250, -80, -210, -90); ctx.stroke();
    ctx.fillStyle = col(dk); ellipse(ctx, -212, -96, 16, 20); ctx.fill();
    // forepaws
    [[110, 0], [160, 6]].forEach(([px, py]) => { inked(ctx, () => { ctx.beginPath(); ctx.ellipse(px + 40, py - 14, 56, 18, 0, 0, TAU); }, col(mix(gold, '#fff', 0.15)), { lw: 2.6 }); });
    // mane: layered flame-like tufts
    for (let i = 0; i < 14; i++) {
        const a = -Math.PI * 0.95 + i / 13 * Math.PI * 1.5, r0 = 95 + (i % 2) * 18;
        const cx = 120 + Math.cos(a) * r0 * 0.9, cy = -170 + Math.sin(a) * r0;
        inked(ctx, () => { ctx.beginPath(); ctx.moveTo(120 + Math.cos(a - 0.2) * 50, -170 + Math.sin(a - 0.2) * 50); ctx.quadraticCurveTo(cx + Math.cos(a + 0.6) * 30, cy + Math.sin(a + 0.6) * 30, cx, cy); ctx.quadraticCurveTo(cx - Math.cos(a) * 20, cy - Math.sin(a) * 20, 120 + Math.cos(a + 0.25) * 50, -170 + Math.sin(a + 0.25) * 50); ctx.closePath(); }, col(i % 2 ? dk : mix(gold, dk, 0.35)), { lw: 2 });
    }
    // face
    const face = () => { ctx.beginPath(); ctx.moveTo(110, -230); ctx.bezierCurveTo(170, -236, 210, -200, 214, -160); ctx.bezierCurveTo(216, -130, 196, -112, 170, -110); ctx.bezierCurveTo(140, -108, 100, -130, 96, -170); ctx.bezierCurveTo(94, -200, 96, -226, 110, -230); ctx.closePath(); };
    inked(ctx, face, hgrad(ctx, 96, 214, [[0, col(gold)], [1, col(lt)]]), { lw: 2.6 });
    ctx.fillStyle = INK; ellipse(ctx, 160, -178, 7, 5); ctx.fill(); ctx.fillStyle = '#fff2c0'; ellipse(ctx, 162, -179, 2, 2); ctx.fill();
    ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(196, -148); ctx.quadraticCurveTo(208, -142, 212, -150); ctx.moveTo(176, -126); ctx.quadraticCurveTo(196, -118, 206, -126); ctx.moveTo(146, -194); ctx.quadraticCurveTo(162, -198, 176, -190); ctx.stroke();
    ctx.fillStyle = INK; ellipse(ctx, 210, -156, 8, 6); ctx.fill();
    if (o.glint) glow(ctx, 150, -200, 200, '#fff0c0', o.glint);
    ctx.restore();
}
function cybeleStatue(ctx, x, y, s, t, o = {}) {   // enthroned goddess in painted marble: mural crown, veil, tympanum, patera. y = base of throne
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    const gold = '#e0aa4c', robe = o.robe || '#4a2266', robeD = mix(robe, '#0a0410', 0.55), robeL = mix(robe, '#d8a8e0', 0.4);
    const mant = o.mantle || '#9a1a2a', mantD = mix(mant, '#100204', 0.55), mantL = mix(mant, '#ffb0a0', 0.3);
    const skinL = '#fbe8c8', skin = '#ecc99a', skinD = '#a8784a';
    const lw = 3.2;
    // ---- throne: high back with gilded frame and rosettes
    inked(ctx, () => { ctx.beginPath(); ctx.moveTo(-330, 0); ctx.lineTo(-330, -900); ctx.quadraticCurveTo(0, -1000, 330, -900); ctx.lineTo(330, 0); ctx.closePath(); }, hgrad(ctx, -330, 330, [[0, '#f2dcb0'], [0.5, '#c8a070'], [1, '#5a3820']]), { lw });
    ctx.fillStyle = '#7a1420'; ctx.beginPath(); ctx.moveTo(-290, -60); ctx.lineTo(-290, -870); ctx.quadraticCurveTo(0, -950, 290, -870); ctx.lineTo(290, -60); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = '#e8b85a'; ctx.lineWidth = 7; ctx.beginPath(); ctx.moveTo(-270, -80); ctx.lineTo(-270, -850); ctx.quadraticCurveTo(0, -925, 270, -850); ctx.lineTo(270, -80); ctx.stroke();
    for (let i = 0; i < 7; i++) { const rx = -240 + i * 80; ctx.fillStyle = '#e8b85a'; ellipse(ctx, rx, -905 - Math.sin((i + 0.5) / 7 * Math.PI) * 40, 13, 13); ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 2; ctx.stroke(); }
    // armrests ending in carved lion heads
    [-1, 1].forEach(sd => { inked(ctx, () => { ctx.beginPath(); ctx.rect(sd > 0 ? 200 : -330, -470, 130, 60); }, '#c8a070', { lw }); ctx.fillStyle = '#e0aa4c'; ellipse(ctx, sd * 300, -440, 40, 40); ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 2.4; ctx.stroke(); ctx.fillStyle = INK; ellipse(ctx, sd * 312, -446, 5, 5); ctx.fill(); });
    // ---- lower body: two knees under heavy drapery, folds falling in U-curves between them
    const lap = () => { ctx.beginPath(); ctx.moveTo(-190, -420); ctx.bezierCurveTo(-250, -400, -250, -320, -230, -260); ctx.bezierCurveTo(-240, -170, -250, -80, -240, -10); ctx.lineTo(240, -10); ctx.bezierCurveTo(250, -80, 240, -170, 230, -260); ctx.bezierCurveTo(250, -320, 250, -400, 190, -420); ctx.bezierCurveTo(80, -440, -80, -440, -190, -420); ctx.closePath(); };
    inked(ctx, lap, hgrad(ctx, -250, 250, [[0, col(robeL)], [0.45, col(robe)], [1, col(robeD)]]), { lw });
    ctx.save(); lap(); ctx.clip();
    ctx.fillStyle = 'rgba(255,230,255,0.18)'; ellipse(ctx, -120, -330, 90, 50); ctx.fill(); ellipse(ctx, 120, -330, 90, 50); ctx.fill();          // knee highlights
    ctx.strokeStyle = col(robeD, 0.9); ctx.lineWidth = 6; ctx.lineCap = 'round';
    for (let i = 0; i < 4; i++) { const d = 40 + i * 42; ctx.beginPath(); ctx.moveTo(-d * 0.9, -300 + i * 6); ctx.quadraticCurveTo(0, -240 + i * 60, d * 0.9, -300 + i * 6); ctx.stroke(); }
    for (let i = 0; i < 6; i++) { const xx = -210 + i * 84; ctx.beginPath(); ctx.moveTo(xx * 0.8, -240); ctx.bezierCurveTo(xx * 0.9, -160, xx * 1.02, -90, xx * 1.06, -14); ctx.stroke(); }
    ctx.restore();
    ctx.fillStyle = gold; ctx.fillRect(-242, -34, 484, 24); ctx.strokeStyle = INK; ctx.lineWidth = 2.4; ctx.strokeRect(-242, -34, 484, 24);
    ctx.fillStyle = '#8a1a2a'; for (let i = 0; i < 12; i++) { ellipse(ctx, -220 + i * 40, -22, 6, 6); ctx.fill(); }
    // feet in sandals on a footstool
    inkRect(ctx, -190, 0, 380, 46, '#c8a070', 2.6); ctx.fillStyle = '#e8b85a'; ctx.fillRect(-190, 0, 380, 8);
    [-80, 80].forEach(fx => { inked(ctx, () => { ctx.beginPath(); ctx.ellipse(fx, 0, 44, 16, 0, Math.PI, TAU); ctx.closePath(); }, skin, { lw: 2.4 }); });
    // ---- mantle (crimson) draped across the lap from the left shoulder
    const mtl = () => { ctx.beginPath(); ctx.moveTo(-170, -640); ctx.bezierCurveTo(-260, -560, -270, -440, -240, -380); ctx.bezierCurveTo(-140, -330, 40, -360, 210, -410); ctx.bezierCurveTo(150, -440, -40, -430, -140, -470); ctx.bezierCurveTo(-170, -540, -150, -600, -120, -640); ctx.closePath(); };
    // ---- torso: shoulders, chiton with fine vertical folds and a high girdle
    const torso = () => { ctx.beginPath(); ctx.moveTo(-60, -700); ctx.bezierCurveTo(-130, -700, -175, -680, -180, -630); ctx.bezierCurveTo(-180, -560, -160, -480, -170, -410); ctx.lineTo(170, -410); ctx.bezierCurveTo(160, -480, 180, -560, 180, -630); ctx.bezierCurveTo(175, -680, 130, -700, 60, -700); ctx.closePath(); };
    inked(ctx, torso, hgrad(ctx, -180, 180, [[0, col(robeL)], [0.5, col(robe)], [1, col(robeD)]]), { lw });
    ctx.save(); torso(); ctx.clip(); ctx.strokeStyle = col(robeD, 0.7); ctx.lineWidth = 3.5;
    for (let i = 0; i < 9; i++) { const xx = -140 + i * 35; ctx.beginPath(); ctx.moveTo(xx * 0.5, -690); ctx.quadraticCurveTo(xx * 0.8, -600, xx, -420); ctx.stroke(); }
    ctx.restore();
    ctx.fillStyle = gold; ctx.beginPath(); ctx.moveTo(-170, -560); ctx.quadraticCurveTo(0, -540, 170, -560); ctx.lineTo(168, -536); ctx.quadraticCurveTo(0, -516, -168, -536); ctx.closePath(); ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 2; ctx.stroke();
    // neckline
    inked(ctx, () => { ctx.beginPath(); ctx.moveTo(-62, -700); ctx.quadraticCurveTo(0, -640, 62, -700); ctx.closePath(); }, skin, { lw: 2.4 });
    inked(ctx, mtl, hgrad(ctx, -270, 210, [[0, col(mantL)], [0.5, col(mant)], [1, col(mantD)]]), { lw });
    ctx.strokeStyle = col(mantD); ctx.lineWidth = 4; for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.moveTo(-200 + i * 20, -560 + i * 40); ctx.quadraticCurveTo(-60 + i * 30, -420 + i * 4, 160, -410 - i * 4); ctx.stroke(); }
    ctx.strokeStyle = gold; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(-240, -380); ctx.bezierCurveTo(-140, -330, 40, -360, 210, -410); ctx.stroke();
    // necklace with a pendant
    ctx.strokeStyle = gold; ctx.lineWidth = 7; ctx.beginPath(); ctx.moveTo(-58, -698); ctx.quadraticCurveTo(0, -630, 58, -698); ctx.stroke();
    ctx.fillStyle = '#c03040'; ellipse(ctx, 0, -652, 11, 13); ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 2; ctx.stroke();
    // ---- right arm resting on the knee, holding the patera (offering bowl)
    const armR = () => { ctx.beginPath(); ctx.moveTo(150, -690); ctx.bezierCurveTo(215, -660, 230, -580, 222, -510); ctx.bezierCurveTo(218, -470, 220, -440, 225, -420); ctx.lineTo(178, -420); ctx.bezierCurveTo(176, -460, 172, -500, 170, -540); ctx.bezierCurveTo(168, -600, 150, -640, 120, -660); ctx.closePath(); };
    inked(ctx, armR, hgrad(ctx, 120, 230, [[0, skinL], [1, skinD]]), { lw: 2.8 });
    inked(ctx, () => { ctx.beginPath(); ctx.moveTo(160, -700); ctx.bezierCurveTo(220, -690, 240, -640, 236, -600); ctx.lineTo(186, -610); ctx.bezierCurveTo(186, -640, 170, -670, 140, -680); ctx.closePath(); }, col(robe), { lw: 2.6 });   // sleeve
    inked(ctx, () => { ctx.beginPath(); ctx.ellipse(205, -410, 80, 20, -0.08, 0, TAU); }, hgrad(ctx, 125, 285, [[0, '#fff0b8'], [0.5, gold], [1, '#7a4a14']]), { lw: 2.8 });
    ctx.fillStyle = 'rgba(120,70,20,0.6)'; ellipse(ctx, 205, -414, 50, 9); ctx.fill();
    // ---- left arm raised to the tympanum (frame drum) resting on the throne
    const armL = () => { ctx.beginPath(); ctx.moveTo(-150, -690); ctx.bezierCurveTo(-215, -660, -236, -600, -240, -560); ctx.bezierCurveTo(-246, -530, -262, -520, -280, -520); ctx.lineTo(-282, -480); ctx.bezierCurveTo(-240, -480, -205, -510, -195, -560); ctx.bezierCurveTo(-185, -610, -160, -640, -120, -660); ctx.closePath(); };
    ctx.save(); ctx.translate(-300, -560); ctx.rotate(-0.12);
    inked(ctx, () => { ctx.beginPath(); ctx.ellipse(0, 0, 108, 124, 0, 0, TAU); }, '#5a3014', { lw });
    inked(ctx, () => { ctx.beginPath(); ctx.ellipse(0, 0, 92, 108, 0, 0, TAU); }, '#f2dcac', { lw: 2 });
    ctx.strokeStyle = 'rgba(150,40,30,0.75)'; ctx.lineWidth = 5; ctx.beginPath(); ctx.ellipse(0, 0, 58, 68, 0, 0, TAU); ctx.stroke();
    for (let i = 0; i < 8; i++) { const a = i / 8 * TAU; ctx.beginPath(); ctx.moveTo(Math.cos(a) * 18, Math.sin(a) * 21); ctx.lineTo(Math.cos(a) * 54, Math.sin(a) * 63); ctx.stroke(); }
    ctx.fillStyle = gold; for (let i = 0; i < 16; i++) { const a = i / 16 * TAU; ellipse(ctx, Math.cos(a) * 100, Math.sin(a) * 116, 5, 5); ctx.fill(); }
    if (o.drumGlow) glow(ctx, 0, 0, 280, '#fff0c0', o.drumGlow);
    ctx.restore();
    inked(ctx, armL, hgrad(ctx, -280, -120, [[0, skinD], [1, skinL]]), { lw: 2.8 });
    inked(ctx, () => { ctx.beginPath(); ctx.moveTo(-160, -700); ctx.bezierCurveTo(-220, -690, -240, -640, -236, -600); ctx.lineTo(-186, -610); ctx.bezierCurveTo(-186, -640, -170, -670, -140, -680); ctx.closePath(); }, col(robe), { lw: 2.6 });
    // ---- neck & head
    inked(ctx, () => { ctx.beginPath(); ctx.moveTo(-34, -700); ctx.lineTo(-30, -770); ctx.lineTo(30, -770); ctx.lineTo(34, -700); ctx.closePath(); }, hgrad(ctx, -34, 34, [[0, skinL], [1, skinD]]), { lw: 2.6 });
    // veil behind
    inked(ctx, () => { ctx.beginPath(); ctx.moveTo(-96, -900); ctx.bezierCurveTo(-170, -840, -190, -730, -185, -640); ctx.bezierCurveTo(-150, -660, -110, -680, -80, -700); ctx.bezierCurveTo(-95, -760, -100, -820, -80, -870); ctx.closePath(); }, '#f2e6cc', { lw: 2.6 });
    inked(ctx, () => { ctx.beginPath(); ctx.moveTo(96, -900); ctx.bezierCurveTo(170, -840, 190, -730, 185, -640); ctx.bezierCurveTo(150, -660, 110, -680, 80, -700); ctx.bezierCurveTo(95, -760, 100, -820, 80, -870); ctx.closePath(); }, '#cfbf9e', { lw: 2.6 });
    const head = () => { ctx.beginPath(); ctx.moveTo(0, -935); ctx.bezierCurveTo(60, -935, 84, -890, 82, -830); ctx.bezierCurveTo(80, -780, 50, -742, 0, -738); ctx.bezierCurveTo(-50, -742, -80, -780, -82, -830); ctx.bezierCurveTo(-84, -890, -60, -935, 0, -935); ctx.closePath(); };
    inked(ctx, head, hgrad(ctx, -82, 82, [[0, '#fff2d8'], [0.55, skin], [1, skinD]]), { lw });
    // hair: centre parting, waves framing the face
    ctx.fillStyle = '#6a3a1a';
    [-1, 1].forEach(sd => { ctx.beginPath(); ctx.moveTo(0, -930); ctx.bezierCurveTo(sd * 50, -935, sd * 82, -905, sd * 84, -850); ctx.bezierCurveTo(sd * 70, -860, sd * 64, -880, sd * 50, -876); ctx.bezierCurveTo(sd * 36, -900, sd * 16, -900, 0, -905); ctx.closePath(); ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 2; ctx.stroke();
        ctx.strokeStyle = 'rgba(200,140,80,0.5)'; ctx.lineWidth = 2; for (let k = 0; k < 3; k++) { ctx.beginPath(); ctx.moveTo(sd * (10 + k * 14), -912 + k * 4); ctx.quadraticCurveTo(sd * (40 + k * 12), -914 + k * 8, sd * (60 + k * 6), -880 + k * 6); ctx.stroke(); } });
    // face
    const open = o.eyes ?? 0.5;
    [-1, 1].forEach(sd => {
        const ex = sd * 33, ey = -838;
        ctx.fillStyle = '#fff8ec'; ctx.beginPath(); ctx.moveTo(ex - 20, ey); ctx.quadraticCurveTo(ex, ey - 13 * Math.max(open, 0.15), ex + 20, ey); ctx.quadraticCurveTo(ex, ey + 8 * Math.max(open, 0.15), ex - 20, ey); ctx.closePath(); ctx.fill();
        if (open > 0.1) { ctx.save(); ctx.clip(); ctx.fillStyle = '#4a2a14'; ellipse(ctx, ex + sd * -2, ey, 8, 8); ctx.fill(); ctx.fillStyle = '#120806'; ellipse(ctx, ex + sd * -2, ey, 4, 4); ctx.fill(); ctx.restore(); }
        if (o.eyeGlow) glow(ctx, ex, ey, 80, '#ffe8a0', o.eyeGlow);
        ctx.strokeStyle = '#3a1e0c'; ctx.lineWidth = 3.2; ctx.lineCap = 'round';
        ctx.beginPath(); ctx.moveTo(ex - 21, ey + 1); ctx.quadraticCurveTo(ex, ey - 14 * Math.max(open, 0.15), ex + 21, ey + 1); ctx.stroke();       // upper lid
        ctx.lineWidth = 2.4; ctx.beginPath(); ctx.moveTo(ex - 22, ey - 24); ctx.quadraticCurveTo(ex, ey - 34, ex + 24, ey - 24); ctx.stroke();       // brow
    });
    ctx.strokeStyle = 'rgba(140,80,40,0.7)'; ctx.lineWidth = 2.6; ctx.beginPath(); ctx.moveTo(-6, -834); ctx.quadraticCurveTo(-10, -800, -14, -790); ctx.quadraticCurveTo(-2, -782, 12, -790); ctx.stroke();
    ctx.fillStyle = '#b04838'; ctx.beginPath(); ctx.moveTo(-22, -768); ctx.quadraticCurveTo(-8, -778, 0, -772); ctx.quadraticCurveTo(8, -778, 22, -768); ctx.quadraticCurveTo(0, -756, -22, -768); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = '#6a2018'; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.moveTo(-22, -768); ctx.quadraticCurveTo(0, -764, 22, -768); ctx.stroke();
    ctx.fillStyle = 'rgba(230,120,100,0.22)'; ellipse(ctx, -50, -800, 18, 10); ctx.fill(); ellipse(ctx, 50, -800, 18, 10); ctx.fill();
    // ---- mural crown: a ring of city walls with towers & gates
    const cr = () => { ctx.beginPath(); ctx.moveTo(-84, -905); ctx.lineTo(-92, -995); ctx.lineTo(92, -995); ctx.lineTo(84, -905); ctx.closePath(); };
    inked(ctx, cr, hgrad(ctx, -92, 92, [[0, '#fff0b0'], [0.5, gold], [1, '#7a4a14']]), { lw });
    for (let i = 0; i < 5; i++) { const tx = -76 + i * 38; inkRect(ctx, tx - 15, -1040, 30, 48, i % 2 ? '#e8b85a' : '#c8902a', 2.6); for (let k = 0; k < 3; k++) { ctx.fillStyle = i % 2 ? '#e8b85a' : '#c8902a'; ctx.fillRect(tx - 15 + k * 11, -1052, 8, 12); } ctx.fillStyle = '#5a3a10'; ctx.fillRect(tx - 4, -1026, 8, 14); }
    ctx.fillStyle = '#5a3a10'; ctx.beginPath(); ctx.arc(0, -912, 14, Math.PI, 0); ctx.lineTo(14, -905); ctx.lineTo(-14, -905); ctx.closePath(); ctx.fill();
    if (o.halo) glow(ctx, 0, -860, 720, '#ffe0a0', 0.5 * o.halo);
    ctx.restore();
}
// the processional cart (thensa) with the statue, two lions, garlands, crimson drapes; x centre, y ground
function cybeleCart(ctx, x, y, s, t, o = {}) {
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    const roll = o.roll || 0;
    // platform
    inked(ctx, () => { ctx.beginPath(); ctx.rect(-620, -330, 1240, 120); }, hgrad(ctx, -620, 620, [[0, '#8a4a22'], [0.5, '#6a3416'], [1, '#3a1a0a']]), { lw: 3 });
    ctx.fillStyle = '#e0aa4c'; for (let i = 0; i < 16; i++) { ellipse(ctx, -580 + i * 77, -270, 10, 10); ctx.fill(); }
    // crimson drape with gold fringe hanging over the platform
    for (let i = 0; i < 6; i++) {
        const dx = -620 + i * 206, sw = Math.sin(t * 1.6 + i) * 6;
        ctx.fillStyle = i % 2 ? '#8e1424' : '#a81c2c'; ctx.beginPath(); ctx.moveTo(dx, -214); ctx.quadraticCurveTo(dx + 103 + sw, -120, dx + 206, -214); ctx.closePath(); ctx.fill();
        ctx.strokeStyle = '#e0aa4c'; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(dx, -214); ctx.quadraticCurveTo(dx + 103 + sw, -120, dx + 206, -214); ctx.stroke();
    }
    // wheels
    [-440, 440].forEach(wx => {
        ctx.save(); ctx.translate(wx, -110); ctx.rotate(roll);
        ctx.strokeStyle = INK; ctx.lineWidth = 34; ctx.beginPath(); ctx.arc(0, 0, 110, 0, TAU); ctx.stroke();
        ctx.strokeStyle = '#6a3a18'; ctx.lineWidth = 26; ctx.beginPath(); ctx.arc(0, 0, 110, 0, TAU); ctx.stroke();
        ctx.strokeStyle = '#5a2e12'; ctx.lineWidth = 12; for (let k = 0; k < 8; k++) { const a = k / 8 * TAU; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(Math.cos(a) * 100, Math.sin(a) * 100); ctx.stroke(); }
        ctx.fillStyle = '#c8902a'; ellipse(ctx, 0, 0, 22, 22); ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.stroke();
        ctx.restore();
    });
    cybeleStatue(ctx, 0, -330, 0.78, t, o);
    lionStatue(ctx, -350, -330, 0.88, true, t, { glint: o.glint });
    lionStatue(ctx, 350, -330, 0.88, false, t, { glint: o.glint });
    garland(ctx, -600, -340, -260, -360, 60, t, '#d8455a', 1); garland(ctx, 260, -360, 600, -340, 60, t, '#d8455a', 2);
    ctx.restore();
}

// ---------------------------------------------------------------- SHOT C1: the market street (bars 2-3)
// Marcus walks home with a basket of bread. Merchants call, people pass. Bar 3: drums far away -> heads turn. Roll: freeze.
const C1 = { a: SB(2), b: SB(4) };
const C1M = { stopT: SB(3) + BEAT * 1.2 };          // Marcus stops shortly after hearing the drums
const marcusX1 = t => { const v = 150, tt = t - C1.a, ts = C1M.stopT - C1.a; return 160 + (tt < ts ? v * tt : v * ts + v * 0.25 * (1 - Math.exp(-(tt - ts) * 4))); };
const CZ = { z: 1.14, y: 150 };
const BG_WALK = [
    { i: 0, dir: 1, x0: -300, v: 110, y: 1330, s: 0.42 }, { i: 1, dir: -1, x0: 1500, v: 120, y: 1345, s: 0.43 }, { i: 2, dir: -1, x0: 900, v: 90, y: 1320, s: 0.41 },
    { i: 3, dir: 1, x0: 300, v: 100, y: 1352, s: 0.44 }, { i: 4, dir: -1, x0: 2000, v: 130, y: 1338, s: 0.42 }, { i: 5, dir: 1, x0: -800, v: 125, y: 1326, s: 0.41 },
];
function c1Street(ctx, t, camX, o = {}) {
    // far: Palatine hill with the temple of the Great Mother, cypresses
    layer(ctx, { x: camX, y: CZ.y, z: CZ.z }, 0.12, () => {
        skyGrad(ctx, [[0, '#7aa6c8'], [0.45, '#e8c49a'], [0.7, '#f4b070'], [1, '#e88a4a']]);
        clouds(ctx, t, { y0: 0, h: 500, col: '#fff0d8', shade: '#d89a7a', a: 0.4, seed: 3 });
        birds(ctx, t, { y0: 140, n: 6, seed: 5, speed: 60 });
        glow(ctx, 200, 500, 700, '#fff0c0', 0.5);
        ctx.fillStyle = '#b07a5a'; ctx.beginPath(); ctx.moveTo(-600, 1000); ctx.bezierCurveTo(-200, 700, 400, 640, 900, 720); ctx.bezierCurveTo(1300, 780, 1600, 900, 1900, 1000); ctx.closePath(); ctx.fill();
        templeFront(ctx, 520, 760, 360, 300, t, { cols: 6 });
        for (let i = 0; i < 9; i++) { const cx = -300 + i * 230 + hash(i) * 60; ctx.fillStyle = '#4a5a3a'; ellipse(ctx, cx, 800 - hash(i + 4) * 60, 22, 110); ctx.fill(); }
    });
    // mid: the far side of the street, a row of insulae
    layer(ctx, { x: camX, y: CZ.y, z: CZ.z }, 0.55, () => {
        let x = -900; const r = rngFrom(21);
        for (let i = 0; i < 9; i++) {
            const w = 380 + r() * 260, h = 620 + r() * 260;
            insula(ctx, x, 1320, w, h, 30 + i, t, { cloth: i % 3 === 0 ? '#c0392b' : i % 3 === 1 ? '#3a6a8a' : null, litP: 0.15,
                onBalcony: (c, by, ww) => { for (let k = 0; k < 2; k++) { const ch = ROMANS[(i * 2 + k) % ROMANS.length], P = persona(300 + i * 2 + k);
                    fig(c, ch, tt => idle(tt, P, { x: 60 + k * (ww - 160) / 1.4, y: by + 40, s: 0.2, light: SUN, lookAt: o.look ? o.look(tt, P) : undefined }), t); } } });
            x += w + 30 + r() * 40;
        }
        kerb(ctx, -1200, 5000, 1330);
        basaltStreet(ctx, -1200, 5000, 1348, 1500, { sun: '#ffd090' });
        // background people walking both ways along the far pavement
        BG_WALK.forEach(b => {
            const P = persona(400 + b.i), ch = ROMANS[(b.i * 5 + 3) % ROMANS.length], X = tt => b.x0 + b.dir * b.v * (tt - C1.a);
            const lk = o.look ? o.look(t, P) : 0;
            if (lk > 0.3 && o.freezeWalk) { fig(ctx, ch, tt => idle(tt, P, { x: X(Math.min(tt, o.freezeWalk(P))), y: b.y, s: b.s, light: SUN, lookAt: 1 }), t); return; }
            shadowEll(ctx, X(t), b.y, 70 * b.s / 0.42, 0.3);
            fig(ctx, ch, tt => walker(tt, P, { X, y: b.y, s: b.s, light: SUN, t0: C1.a + hash(b.i) * 0.3, step: 0.42 + hash(b.i + 3) * 0.1 }), t);
        });
    });
}
shot(C1.a, C1.b, (ctx, lt, t) => {
    const hear = SB(3);                            // the drums enter in the music
    const look = (tt, P) => react(tt, hear, P, 0.4);
    const tf = holdT(t, ST(3, 12), C1.b);           // freeze during the roll
    const mx = marcusX1(t);
    const camX = mx - 430 + lt * 10;
    const quake = t > ST(3, 12) ? accentList(EVT('roll'), t, { antic: 0.02, decay: 0.05, dip: 0 }) : 0;
    ctx.save(); ctx.translate((hash(Math.floor(t * 60)) - 0.5) * quake * 6, 0);
    c1Street(ctx, tf, camX, { look, freezeWalk: P => hear + 0.4 + hash(P.seed) * 0.3 });
    layer(ctx, { x: camX, y: CZ.y, z: CZ.z }, 1, () => {
        // near shops: baker's counter with an awning, fruit seller, amphorae
        basaltStreet(ctx, -600, 4000, 1500, 2100, { seed: 5, sun: '#ffc070', stone: '#7a6a5e' });
        const bx = 640;
        counter(ctx, bx, 1560, 300, 150, '#d0aa7a');
        for (let k = 0; k < 5; k++) { ctx.fillStyle = '#c8823a'; ellipse(ctx, bx + 40 + k * 55, 1400 - (k % 2) * 6, 28, 18); ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 1.5; ctx.stroke(); }
        // baker behind the counter: calls out to the street, holds a loaf up
        const PB = persona(501);
        fig(ctx, ROMANS[11], tt => { const p = idle(tf, PB, { x: bx + 160, y: 1560, s: 0.62, light: SUN, lookAt: look(tf, PB) > 0.5 ? 1 : -0.4 });
            const call = Math.max(0, Math.sin(tf * 3.1)) * (1 - look(tf, PB));
            p.armR = arm(lerp(90, 120, call), lerp(140, -120, call), 1); p.handR = { ...H_GRIP, prop: 'loaf' }; p.mouthOpen = call * 0.6; p.browOut = call * 0.5;
            p.yaw = lerp(-0.3, 0.6, look(tf, PB)); return p; }, t);
        awning(ctx, bx - 60, 860, 420, 70, t, '#b0402a', 1);
        ctx.fillStyle = '#5a3a20'; ctx.fillRect(bx - 66, 860, 12, 720); ctx.fillRect(bx + 354, 860, 12, 720);   // the stall's posts hold the awning up
        hangingThings(ctx, bx - 40, 935, 3, t, 'pots', 1);
        // amphorae stacked by the doorway
        [[60, 1620, 0.9, -0.08], [130, 1630, 0.95, 0.06], [200, 1615, 0.85, 0.12]].forEach(([ax, ay, sc, ln], i) => amphora(ctx, ax, ay, sc, ['#b0602c', '#a04a24', '#c07038'][i], ln + Math.sin(t * 6) * quake * 0.05));
        // a boy chases a street dog up the street ahead of Marcus; when the drums start both stop dead, the dog barks, the boy points
        const runK = 1 - look(t, persona(505)), stopK = hear + 0.35, XD = tt => -200 + 530 * (Math.min(tt, stopK) - C1.a);   // stops right of the baker's counter
        const dxk = XD(tf);
        shadowEll(ctx, dxk + 130, 1690, 70, 0.3);
        dog(ctx, dxk + 130, 1690, 0.6, tf, { dir: 1, speed: runK, col: '#9a6a3a', bark: runK < 0.5 ? Math.abs(Math.sin(tf * 12)) : 0 });
        const PK = persona(506, { energy: 1.2 });
        shadowEll(ctx, dxk - 60, 1700, 60, 0.3);
        fig(ctx, ROMANS[22], tt => { const ttf = holdT(tt, ST(3, 12), C1.b); const p = ttf < stopK ? walker(ttf, PK, { X: u => XD(u) - 60, y: 1700, s: 0.44, light: SUN, t0: C1.a, step: 0.2 }) : idle(ttf, PK, { x: XD(ttf) - 60, y: 1700, s: 0.44, light: SUN, lookAt: 1 });
            p.smile = 0.8 * runK + 0.1; p.mouthOpen = 0.35 + 0.2 * (1 - runK); if (ttf >= stopK) { p.armR = arm(200, -150, 1); p.handR = H_POINT; p.browOut = 0.9; p.yaw = 0.7; } return p; }, t);
        // a woman with a water jar walking the other way, and a man leading... both react
        const PW = persona(503), XW = tt => 1500 - 95 * (tt - C1.a);
        const wlook = look(t, PW);
        shadowEll(ctx, XW(Math.min(t, hear + 0.5)), 1720, 110, 0.35);
        fig(ctx, ROMANS[14], tt => { const p = wlook > 0.4 ? idle(tf, PW, { x: XW(hear + 0.5), y: 1720, s: 0.78, light: SUN, lookAt: 1 }) : walker(tf, PW, { X: XW, y: 1720, s: 0.78, light: SUN, t0: C1.a });
            p.armL = arm(-70, -150, -1); p.handL = { ...H_GRIP, rot: 0 }; return p; }, t);
        if (wlook <= 0.4 || true) { const jx = XW(Math.min(t, hear + 0.5)); amphora(ctx, jx - 54, 1720 - 0.78 * 650, 0.45, '#b0602c', 0.2); }
        // MARCUS: walks with the basket, hears, stops, turns towards the sound, curious
        const lookM = react(t, hear + 0.15, MP, 0.5);
        shadowEll(ctx, mx, 1780, 140, 0.4);
        fig(ctx, MARCUS, tt => {
            const ttf = holdT(tt, ST(3, 12), C1.b);
            const p = ttf < C1M.stopT ? walker(ttf, MP, { X: marcusX1, y: 1780, s: 0.92, light: SUN, t0: C1.a })
                : idle(ttf, MP, { x: marcusX1(ttf), y: 1780, s: 0.92, light: SUN, lookAt: 1 });
            p.armR = arm(96, 120, 1); p.handR = { ...H_GRIP, prop: 'basket', rot: 0 }; p.basketSwing = Math.sin(tt * 4.2) * 0.12 * (1 - lookM);
            p.yaw = lerp(p.yaw || 0.3, 0.75, lookM); p.lookX = lerp(p.lookX || 0, 1, lookM); p.browOut = lookM * 0.7; p.mouthOpen = lookM * 0.25;
            if (tt > ST(3, 12)) { p.lidL = p.lidR = 1.15; p.browOut = 1; }
            return p;
        }, t);
    });
    // sharp foreground framing: a fruit stall corner on the left, braids of garlic and herbs hanging from its beam
    layer(ctx, { x: camX, y: CZ.y, z: CZ.z }, 1.35, () => {
        const fx = camX * 1.35 + 110;   // keep the stall at the left edge as the camera tracks
        ctx.fillStyle = '#4a2e18'; ctx.fillRect(fx - 40, 700, 34, 1500); ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.strokeRect(fx - 40, 700, 34, 1500);
        ctx.fillStyle = '#5a3a20'; ctx.fillRect(fx - 200, 760, 360, 26); ctx.strokeRect(fx - 200, 760, 360, 26);
        hangingThings(ctx, fx - 150, 786, 4, t, 'garlic', 3);   // 'garlic' falls through to the generic bundle drawing
        fruitCrate(ctx, fx - 260, 1790, 340, 160, '#b8283a', 4); fruitCrate(ctx, fx - 120, 1860, 260, 140, '#e0b030', 5);
    });
    vignette(ctx, 0.35);
    ctx.restore();
});
title(C1.a + 0.1, C1.a + 2.6, ['THE CULT', 'OF CYBELE'], 'ROME · 204 BC – 4TH CENTURY AD', { y: 300 });

// ---------------------------------------------------------------- SHOT C2: the procession bursts in (bars 4-5)
const C2s = { a: SB(4), b: SB(6) };
const PROC = [   // procession members, offset behind the leader (they travel right -> left)
    { ch: C2.gallus1, P: persona(601, { moveset: 'gallus' }), move: 'whirl', off: 0, y: 1660, s: 0.9 },
    { ch: C2.gallus2, P: persona(602), move: 'drum', off: 260, y: 1600, s: 0.84 },
    { ch: C2.gallus3, P: persona(603), move: 'cymbal', off: 470, y: 1690, s: 0.92 },
    { ch: ROMANS[20], P: persona(604), move: 'aulos', off: 700, y: 1610, s: 0.84 },
    { ch: ROMANS[21], P: persona(605, { moveset: 'ecstatic' }), move: null, off: 880, y: 1700, s: 0.94 },
    { ch: ROMANS[22], P: persona(606, { moveset: 'ecstatic' }), move: null, off: 1080, y: 1620, s: 0.84 },
    { ch: C2.gallus1, P: persona(607), move: 'drum', off: 1250, y: 1680, s: 0.9 },
    { ch: ROMANS[23], P: persona(608, { moveset: 'ecstatic' }), move: null, off: 1450, y: 1610, s: 0.84 },
];
const procX = t => 950 - 260 * (t - C2s.a) - 260 * easeOut(span(t, C2s.a, C2s.a + 0.6), 2) * 0.6;
shot(C2s.a, C2s.b, (ctx, lt, t) => {
    const follow = SB(5);
    const camX = -260 + Math.max(0, t - follow) * -150 + easeOut(lt / 0.5, 3) * 0 + Math.sin(lt * 0.8) * 8;
    const hitShake = decayFrom('crash', t, 0.08);
    ctx.save(); ctx.translate((hash(Math.floor(t * 60)) - 0.5) * hitShake * 18, (hash(Math.floor(t * 60) + 9) - 0.5) * hitShake * 12);
    c1Street(ctx, t, camX, { look: () => 1, freezeWalk: () => C2s.a });
    layer(ctx, { x: camX, y: CZ.y, z: CZ.z }, 1, () => {
        basaltStreet(ctx, -1600, 3000, 1500, 2100, { seed: 5, sun: '#ffc070', stone: '#7a6a5e' });
        // bystanders pressed against the walls: they step back, then clap along
        for (let i = 0; i < 7; i++) {
            const P = persona(620 + i, { moveset: 'watcher' }), x = -600 + i * 330 + hash(i) * 80, y = 1540 + (i % 2) * 20;
            fig(ctx, ROMANS[(i * 3 + 25) % 40], tt => {
                const back = react(tt, C2s.a, P, 0.3);
                const p = dancer(tt, P, { move: tt < C2s.a + 1.2 ? 'watch' : (i % 2 ? 'clap' : 'watch'), x: x - back * 30, y: y - back * 10, s: 0.66, light: SUN, lookAt: procX(tt) > x ? 0.9 : -0.9, k: 0.6 });
                return p;
            }, t);
        }
        // procession: travels right to left, every member with their own job
        const items = PROC.map((m, i) => ({ y: m.y, draw: (c, tt) => {
            const X = u => procX(u) + m.off;
            shadowEll(c, X(t), m.y, 120 * m.s, 0.35);
            fig(c, m.ch, u => travelDance(u, m.P, { X, y: m.y, s: m.s, move: m.move, moves: m.move ? undefined : MOVESETS.ecstatic, light: SUN, step: BEAT, t0: C2s.a, lookAt: -0.6 }), t);
        } }));
        // Marcus: jumps back at the crash (basket falls), stares, then grins and follows
        const mx0 = 360, mfollow = u => mx0 - 230 * Math.max(0, u - follow) * easeIn(span(u, follow, follow + 0.5), 2);
        items.push({ y: 1780, draw: (c) => {
            shadowEll(c, mfollow(t), 1780, 140, 0.4);
            fig(c, MARCUS, u => {
                const jump = accentAt(u, C2s.a + 0.03, { antic: 0.0, decay: 0.25, dip: 0, wob: 0.6 });
                let p = u < follow ? idle(u, MP, { x: mx0 + 40 * easeOut(span(u, C2s.a, C2s.a + 0.25), 3), y: 1780, s: 0.92, light: SUN, lookAt: procX(u) + 300 > mx0 ? 0.9 : -0.8 })
                    : walker(u, MP, { X: mfollow, y: 1780, s: 0.92, light: SUN, t0: follow });
                const stare = span(u, C2s.a, C2s.a + 0.2) * (1 - span(u, C2s.a + 1.4, C2s.a + 1.8));
                if (u < follow) {
                    p.bob = (p.bob || 0) - Math.max(0, jump) * 60; p.armL = arm(-140, -40 - jump * 40, -1); p.armR = arm(130, -20 - jump * 40, 1); p.handL = H_OPEN; p.handR = H_OPEN;
                    p.lidL = p.lidR = 1 + stare * 0.2; p.browOut = stare; p.mouthOpen = stare * 0.6; p.lean = -0.06 * stare;
                    const grin = span(u, C2s.a + 1.4, C2s.a + 2.0); p.smile = grin; p.mouthOpen = Math.max(p.mouthOpen, grin * 0.3);
                    if (grin > 0) { p.armL = arm(-100, 140, -1); p.armR = arm(100, 140, 1); p.bob += Math.sin(u / BEAT * TAU) * 6 * grin; }
                } else { p.smile = 0.9; p.mouthOpen = 0.25; p.lookX = -0.6; }
                return p;
            }, t);
        } });
        // the dropped basket and bread rolling away
        items.push({ y: 1790, draw: (c) => {
            const td = C2s.a + 0.05, fallK = clamp((t - td) / 0.35);
            const bx = 470, by = lerp(1640, 1780, easeIn(fallK, 2));
            c.save(); c.translate(bx, by); c.rotate(fallK * 1.3); basket(c, 0, 0, 120, 70, fallK >= 1 ? null : 'bread', 3); c.restore();
            if (fallK >= 1) for (let k = 0; k < 5; k++) {
                const tt = t - td - 0.35, d = (1 - Math.exp(-tt * 2.2)) * (120 + k * 70) * (k % 2 ? 1 : -0.7);
                const bounce = Math.abs(Math.sin(tt * 9 + k)) * 30 * Math.exp(-tt * 3);
                c.save(); c.translate(bx + d, 1782 - bounce - 10); c.rotate(d / 30); c.fillStyle = '#c8823a'; ellipse(c, 0, 0, 22, 15); c.fill(); c.strokeStyle = INK; c.lineWidth = 2; c.stroke(); c.restore();
            }
        } });
        drawCast(ctx, t, items);
        petals(ctx, t, 30, [-1200, 300, 3000, 1600], 4, 0.9);
    });
    layer(ctx, { x: camX, y: CZ.y, z: CZ.z }, 1.7, () => {   // foreground spectators' heads, bobbing
        [[-120, 0], [1160, 2]].forEach(([x, i]) => { const P = persona(650 + i); fig(ctx, ROMANS[30 + i], tt => { const p = dancer(tt, P, { move: 'watch', x: x - camX * 0.7 * 0, y: 2900, s: 1.3, k: 1 }); p.sil = '#1a0e12'; return p; }, t); });
    });
    vignette(ctx, 0.35);
    ctx.restore();
});

// ---------------------------------------------------------------- the square in front of the temple of the Great Mother
// the city behind the Palatine square: hills with houses and temples, an aqueduct, pines and cypresses, in sunset haze
function romeSkyline(ctx, t, red) {
    const haze = (c, k) => col(mix(mix(c, '#f0b080', k), '#5a0a14', red * 0.7));
    // far hills
    ctx.fillStyle = haze('#a86a5a', 0.55); ctx.beginPath(); ctx.moveTo(-900, 1120);
    [[-900, 700], [-600, 620], [-300, 680], [0, 560], [250, 620], [540, 700], [820, 560], [1100, 610], [1400, 560], [1700, 660], [2000, 720], [2000, 1120]].forEach(([x, y]) => ctx.lineTo(x, y)); ctx.closePath(); ctx.fill();
    // houses climbing the hills (roof, wall, two rows of windows), drawn back to front
    const r = rngFrom(77);
    for (let row = 0; row < 3; row++) for (let i = 0; i < 26; i++) {
        const x = -900 + i * 110 + r() * 60, w = 70 + r() * 70, hh = 50 + r() * 70 + row * 10;
        const base = 720 + row * 90 + Math.sin(x * 0.004) * 50 - (Math.abs(x - 540) > 500 ? 60 : 0);
        const wall = haze(['#e0b890', '#d8a070', '#f0d0a8', '#c89070'][Math.floor(r() * 4)], 0.45 - row * 0.12);
        ctx.fillStyle = wall; ctx.fillRect(x, base - hh, w, hh + 60);
        ctx.fillStyle = haze('#a0402a', 0.4 - row * 0.1); poly(ctx, [[x - 6, base - hh], [x + w + 6, base - hh], [x + w * 0.5, base - hh - 18 - r() * 10]]); ctx.fill();
        ctx.fillStyle = `rgba(60,25,20,${0.35 + row * 0.1})`; for (let k = 0; k < Math.floor(w / 26); k++) { ctx.fillRect(x + 8 + k * 26, base - hh + 14, 9, 13); if (hh > 80) ctx.fillRect(x + 8 + k * 26, base - hh + 42, 9, 13); }
        if (r() < 0.3) { glow(ctx, x + 12, base - hh + 20, 26, '#ffb060', 0.5); }
    }
    // a second temple on the hill to the right and a domed building to the left
    ctx.save(); ctx.globalAlpha = 0.8; templeFront(ctx, 1080, 860, 300, 260, t, { cols: 6, acroteria: true }); ctx.restore();
    ctx.fillStyle = haze('#e8c8a0', 0.4); ctx.fillRect(-40, 760, 200, 120); ctx.beginPath(); ctx.arc(60, 760, 100, Math.PI, 0); ctx.fill();
    ctx.strokeStyle = 'rgba(80,40,30,0.5)'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(60, 760, 100, Math.PI, 0); ctx.stroke();
    // aqueduct striding across the left distance
    ctx.fillStyle = haze('#c89878', 0.5);
    ctx.fillRect(-900, 900, 1100, 26);
    for (let i = 0; i < 16; i++) { const x = -900 + i * 70; ctx.fillRect(x, 926, 16, 200); ctx.fillStyle = haze('#c89878', 0.5); }
    ctx.strokeStyle = haze('#8a5a48', 0.45); ctx.lineWidth = 4; for (let i = 0; i < 15; i++) { const x = -892 + i * 70 + 8; ctx.beginPath(); ctx.arc(x + 27, 960, 27, Math.PI, 0); ctx.stroke(); }
    // umbrella pines and cypresses on the skyline, swaying a little
    const pine = (x, y, s) => { ctx.save(); ctx.translate(x, y); ctx.rotate(Math.sin(t * 0.9 + x) * 0.02); ctx.scale(s, s);
        ctx.fillStyle = haze('#3a2a1a', 0.2); ctx.fillRect(-5, -160, 10, 160);
        ctx.fillStyle = haze('#2e4a26', 0.25); ellipse(ctx, 0, -175, 90, 34); ctx.fill(); ellipse(ctx, -40, -160, 50, 24); ctx.fill(); ellipse(ctx, 45, -162, 55, 24); ctx.fill(); ctx.restore(); };
    const cypress = (x, y, s) => { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.rotate(Math.sin(t * 1.1 + x) * 0.025);
        ctx.fillStyle = haze('#24402a', 0.2); ctx.beginPath(); ctx.moveTo(0, -230); ctx.quadraticCurveTo(34, -110, 18, 0); ctx.lineTo(-18, 0); ctx.quadraticCurveTo(-34, -110, 0, -230); ctx.fill(); ctx.restore(); };
    [[-300, 830, 1.1], [300, 790, 0.9], [880, 770, 1.0], [1300, 800, 1.2]].forEach(([x, y, s]) => pine(x, y, s));
    [[-120, 900, 1], [-80, 910, 0.8], [180, 880, 0.9], [960, 880, 1], [1000, 890, 0.8], [1500, 900, 1.1]].forEach(([x, y, s]) => cypress(x, y, s));
    // haze over the distance
    ctx.fillStyle = vgrad(ctx, 700, 1120, [[0, `rgba(255,190,130,${0.0})`], [1, col(mix('#ffb080', '#a01020', red), 0.45)]]); ctx.fillRect(-1000, 700, 3200, 420);
}
// tall festival poles with long two-tailed streamers fluttering in the wind (fill the sky, move all the time)
function festivalPole(ctx, x, y0, y1, t, red, seed) {
    ctx.fillStyle = '#5a3a20'; ctx.fillRect(x - 7, y1, 14, y0 - y1); ctx.strokeStyle = INK; ctx.lineWidth = 2; ctx.strokeRect(x - 7, y1, 14, y0 - y1);
    ctx.fillStyle = '#e0b040'; ellipse(ctx, x, y1 - 10, 14, 16); ctx.fill(); ctx.stroke();
    const cols = [col(mix('#c0182a', '#7a0a14', red)), col(mix('#f2c040', '#a06020', red)), col(mix('#6a2a8a', '#3a0a2a', red))];
    for (let k = 0; k < 3; k++) {
        const top = y1 + 20 + k * 50, L = 300 - k * 50, n = 14;
        ctx.fillStyle = cols[k]; ctx.beginPath(); ctx.moveTo(x, top);
        const pt = (u, side) => { const wv = Math.sin(t * 5 - u * 7 + seed + k) * 26 * u + Math.sin(t * 2.3 - u * 3 + k) * 14 * u; return [x + u * L * (seed % 2 ? -1 : 1), top + side * (14 - u * 6) + wv + u * 40]; };
        for (let i = 0; i <= n; i++) ctx.lineTo(...pt(i / n, -1));
        ctx.lineTo(...pt(0.92, 0));
        for (let i = n; i >= 0; i--) ctx.lineTo(...pt(i / n, 1));
        ctx.closePath(); ctx.fill(); ctx.strokeStyle = 'rgba(30,10,10,0.6)'; ctx.lineWidth = 2; ctx.stroke();
    }
}
// big painted sunset cumulus: a cluster of lit puffs with a warm top and a shadowed belly, drifting slowly
function cumulus(ctx, x, y, s, t, red, seed) {
    const r = rngFrom(seed); x += Math.sin(t * 0.05 + seed) * 20 + t * 6;
    const lit = col(mix('#fff0d8', '#ff9a7a', red)), mid = col(mix('#f4c4a0', '#c0484a', red)), shade = col(mix('#c88a8a', '#5a1020', red));
    const puffs = []; for (let i = 0; i < 11; i++) { const u = i / 10; puffs.push([(u - 0.5) * 520 * s + (r() - 0.5) * 60 * s, -Math.sin(u * Math.PI) * 90 * s - r() * 40 * s, (50 + r() * 50 + Math.sin(u * Math.PI) * 40) * s]); }
    ctx.save(); ctx.translate(x, y);
    ctx.fillStyle = shade; puffs.forEach(([px, py, pr]) => { ellipse(ctx, px, py + pr * 0.25, pr, pr * 0.8); ctx.fill(); });
    ctx.fillStyle = mid; puffs.forEach(([px, py, pr]) => { ellipse(ctx, px - pr * 0.08, py, pr * 0.92, pr * 0.7); ctx.fill(); });
    ctx.fillStyle = lit; puffs.forEach(([px, py, pr]) => { ellipse(ctx, px - pr * 0.18, py - pr * 0.22, pr * 0.62, pr * 0.42); ctx.fill(); });
    ctx.fillStyle = shade; ctx.fillRect(-300 * s, 0, 600 * s, 0); ctx.restore();
}
function squareBack(ctx, t, o = {}) {           // sky + city + Palatine temple + colonnades + festival dressing (drawn in a parallax layer by the caller)
    const red = o.red || 0;
    skyGrad(ctx, [[0, col(mix('#6a8ab8', '#2a0610', red))], [0.4, col(mix('#f0c890', '#8e1a1e', red))], [0.62, col(mix('#ffb060', '#e0482a', red))], [0.8, col(mix('#e8783a', '#6a0a14', red))]], -400, 1500);
    glow(ctx, 760, 620, 520, mix('#fff0c0', '#ff5a2a', red), 0.55);                       // low sun behind the hill
    ctx.fillStyle = col(mix('#fff4d0', '#ff8a5a', red), 0.9); ellipse(ctx, 760, 640, 70, 70); ctx.fill();
    sunbeams(ctx, 760, 640, -Math.PI / 2 - 0.4, 1400, 1400, 7, t, mix('#ffe2a0', '#ff6a4a', red), 0.08);
    clouds(ctx, t, { y0: -150, h: 650, col: mix('#fff0d8', '#ff8a6a', red), shade: mix('#d89a7a', '#4a0a14', red), a: 0.35, seed: 8, n: 8 });
    cumulus(ctx, 120, 300, 1.0, t, red, 3); cumulus(ctx, 900, 200, 0.85, t, red, 5); cumulus(ctx, 480, 70, 0.7, t, red, 7); cumulus(ctx, -250, 120, 0.9, t, red, 11); cumulus(ctx, 1350, 360, 1.1, t, red, 13);
    birds(ctx, t, { y0: 60, n: 9, seed: 9, speed: 80, x0: -200 });
    romeSkyline(ctx, t, red);
    glow(ctx, 540, 820, 900, mix('#fff0c0', '#ff6a3a', red), 0.45);
    festivalPole(ctx, 105, 1120, 150, t, red, 2); festivalPole(ctx, 975, 1120, 150, t, red, 1);
    garland(ctx, 105, 300, 300, 470, 70, t, '#d8455a', 3); garland(ctx, 780, 470, 975, 300, 70, t, '#d8455a', 4);
    templeFront(ctx, 540, 1120, 760, 680, t, { cols: 6, inner: (c, y0, h) => { glow(c, 0, y0 + h * 0.6, 260, '#ff9a40', 0.5); } });
    garland(ctx, 190, 580, 890, 580, 60, t, '#d8455a', 5);
    [-560, 1640].forEach(x => { for (let i = 0; i < 4; i++) column(ctx, x + (x < 0 ? i * 120 : -i * 120), 560, 1120, 50); inkRect(ctx, x < 0 ? x - 60 : x - 420, 520, 480, 44, '#eadac0'); });
    // braziers on the temple steps, smoke drifting up past the columns
    [[250, 1120, 1], [830, 1120, 2]].forEach(([x, y, sd]) => { brazier(ctx, x, y, 0.55, t, 1, sd); incense(ctx, x, y - 120, t, 0.5, sd, 620, red > 0.5 ? '90,40,40' : '230,210,200'); });
}
function squareFloor(ctx, y0, y1, red = 0) {
    ctx.fillStyle = vgrad(ctx, y0, y1, [[0, col(mix('#c8a47a', '#7a2a24', red))], [1, col(mix('#6a4a38', '#2a0a0e', red))]]); ctx.fillRect(-3000, y0, 9000, y1 - y0);
    ctx.strokeStyle = 'rgba(60,30,20,0.3)'; ctx.lineWidth = 2;
    for (let i = 0; i < 14; i++) { const y = y0 + Math.pow(i / 14, 1.6) * (y1 - y0); ctx.beginPath(); ctx.moveTo(-3000, y); ctx.lineTo(6000, y); ctx.stroke(); }
    for (let i = -20; i < 20; i++) { ctx.beginPath(); ctx.moveTo(540 + i * 60, y0); ctx.lineTo(540 + i * 260, y1); ctx.stroke(); }
}

// ---------------------------------------------------------------- SHOT C3a: the statue revealed (bar 6)
const C3 = { a: SB(6), b: SB(7) };
shot(C3.a, C3.b, (ctx, lt, t) => {
    const u = easeInOut(span(t, C3.a, C3.a + 1.55), 3);
    const cam = { x: 0, y: lerp(900, -40, u), z: lerp(1.25, 1.0, u) + span(t, C3.a + 1.55, C3.b) * 0.03 };
    layer(ctx, cam, 0.25, () => squareBack(ctx, t));
    layer(ctx, cam, 0.6, () => {
        sunbeams(ctx, 540, 300, Math.PI / 2, 1900, 900, 9, t, '#ffe2a0', 0.12 + 0.12 * decayFrom('call', t, 0.4));
        // a distant crowd around the cart, small dancing figures
        for (let i = 0; i < 14; i++) { const P = persona(700 + i, { moveset: 'crowd' }); fig(ctx, ROMANS[i % 40], tt => { const p = dancer(tt, P, { x: -200 + i * 110 + hash(i) * 40, y: 1500 + (i % 3) * 14, s: 0.34, light: SUN_R, k: 0.8 }); return p; }, t); }
    });
    layer(ctx, cam, 1, () => {
        squareFloor(ctx, 1560, 2600);
        const bell = decayFrom('bellacc', t, 0.35);
        cybeleCart(ctx, 540, 2000, 1.32, t, { glint: 0.3 + bell * 0.5, halo: 0.4 + 0.5 * u + bell * 0.3, eyes: 0.35, roll: -lt * 0.3 });
        incense(ctx, 80, 1900, t, 0.6, 3, 900); incense(ctx, 1000, 1900, t, 0.6, 5, 900);
        brazier(ctx, 60, 2000, 1.2, t, 1, 2); brazier(ctx, 1020, 2000, 1.2, t, 1, 3);
        petals(ctx, t, 40, [-200, 0, 1500, 2200], 6, 0.9);
    });
    // foreground silhouettes: raised arms of worshippers greeting the goddess
    layer(ctx, cam, 1.5, () => {
        [[-40, 0], [260, 1], [760, 2], [1080, 3]].forEach(([x, i]) => { const P = persona(720 + i); fig(ctx, ROMANS[33 + i], tt => { const p = dancer(tt, P, { move: 'vArms', x, y: 2780 + (i % 2) * 60, s: 0.95, k: 0.8 }); p.sil = '#1a0a0e'; return p; }, t); });
    });
    vignette(ctx, 0.4);
});

// ---------------------------------------------------------------- SHOT C3b: a priest shows Marcus how to dance (bar 7)
const C3b = { a: SB(7), b: SB(8) };
shot(C3b.a, C3b.b, (ctx, lt, t) => {
    // a three-quarter angle across the square: the temple pushed off to the left, musicians and dancing groups between us and it,
    // the priest close in the left foreground teaching Marcus face to face
    const stop = ST(7, 12), kick = accent('kick', t, { antic: 0.04, decay: 0.12, dip: 0.1 });
    const cam = { x: -20 + lt * 30, y: 60, z: 1.06 + lt * 0.025, r: -0.02 };
    layer(ctx, cam, 0.2, () => squareBack(ctx, t));
    layer(ctx, cam, 0.5, () => {
        squareFloor(ctx, 1200, 3000);
        glow(ctx, 540, 900, 700, '#ffd090', 0.3);
        // a loose crowd ring, in small groups (pairs dancing face to face, onlookers clapping, a father with a child on his shoulders)
        const G = [[-280, 1340, 'clap', 0], [-210, 1350, 'groove', 1], [30, 1335, 'vArms', 0], [95, 1345, 'shimmy', 1], [330, 1330, 'watch', 0], [610, 1340, 'pump', 0], [680, 1350, 'hop', 1], [960, 1335, 'clap', 0], [1030, 1345, 'sway', 1], [1300, 1340, 'vArms', 0]];
        G.forEach(([x, y, mv, f], i) => { const P = persona(740 + i, { moveset: 'crowd' }); fig(ctx, ROMANS[(i * 7 + 5) % 40], tt => { const p = dancer(holdT(tt, stop, C3b.b), P, { move: mv, x, y, s: 0.4, light: SUN_R }); if (f) p.flip = -1; return p; }, t); });
        const PF = persona(752); fig(ctx, ROMANS[9], tt => idle(holdT(tt, stop, C3b.b), PF, { x: 430, y: 1345, s: 0.42, light: SUN_R, lookAt: 1, calm: true }), t);
        const PC = persona(753, { energy: 1.3 }); fig(ctx, ROMANS[23], tt => { const p = dancer(holdT(tt, stop, C3b.b), PC, { move: 'vArms', x: 430, y: 1345 - 0.42 * 640, s: 0.22, light: SUN_R }); p.smile = 1; return p; }, t);
    });
    layer(ctx, cam, 0.72, () => {
        // the musicians' corner: frame drum, cymbals and the double aulos, playing to each other
        const M = [[360, 1560, 'drum', C2.gallus1, 1], [490, 1575, 'cymbal', C2.gallus3, -1], [610, 1560, 'aulos', ROMANS[20], -1]];
        M.forEach(([x, y, mv, ch, f], i) => { const P = persona(770 + i, { energy: 1.2 }); shadowEll(ctx, x, y, 60, 0.3); fig(ctx, ch, tt => { const p = dancer(holdT(tt, stop, C3b.b), P, { move: mv, x, y, s: 0.6, light: SUN_R }); p.flip = f; p.smile = 0.7; return p; }, t); });
        // two women whirling together on the right, holding hands
        [[930, 1580, 1], [1050, 1590, -1]].forEach(([x, y, f], i) => { const P = persona(780 + i, { energy: 1.2 }); shadowEll(ctx, x, y, 60, 0.3); fig(ctx, ROMANS[[4, 17][i]], tt => { const p = dancer(holdT(tt, stop, C3b.b), P, { move: 'sway', x, y, s: 0.62, light: SUN_R }); p.flip = f; p.armR = arm(150, -40, 1); p.handR = H_GRIP; p.smile = 1; p.yaw = 0.5 * f; return p; }, t); });
        petals(ctx, t, 30, [-200, 600, 1700, 1300], 5, 0.8);
    });
    layer(ctx, cam, 1, () => {
        // Marcus copies: late and stiff at first, then on the beat and smiling. He turns his body toward the priest.
        const learn = span(t, C3b.a + 0.2, C3b.a + 1.3);
        const MPl = Object.assign({}, MP, { lag: lerp(0.2, 0.0, learn), energy: lerp(0.4, 1.1, learn), amp: lerp(0.5, 1.1, learn), _drumList: null, _cymList: null });
        shadowEll(ctx, 780, 2020, 180, 0.4);
        fig(ctx, MARCUS, tt => { const p = dancer(holdT(tt, stop, C3b.b), MPl, { move: 'clap', x: 780, y: 2020, s: 1.08, light: SUN_R, lookAt: -0.9, k: lerp(0.5, 1, learn) });
            p.yaw = -0.45; p.lookX = -0.8; p.smile = learn; p.browIn = (1 - learn) * 0.6; p.browOut = (1 - learn) * 0.4; p.mouthOpen = learn * 0.35;
            if (tt > stop) { const w = span(tt, stop, C3b.b); p.armL = arm(-120, lerp(40, -260, w), -1); p.armR = arm(120, lerp(40, -260, w), 1); p.handL = p.handR = H_OPEN; p.mouthOpen = 0.6 * w; p.lidL = p.lidR = 1.1; p.lookX = 0; p.yaw = 0; }
            return p; }, t);
    });
    layer(ctx, cam, 1.25, () => {
        // the priest, close to camera on the left, cropped at the waist: big clear claps, grinning at Marcus, leaning in
        const PG = persona(760, { energy: 1.2, smile: 0.8 });
        fig(ctx, C2.gallus2, tt => { const p = dancer(holdT(tt, stop, C3b.b), PG, { move: 'clap', x: 150, y: 2420, s: 1.5, light: SUN_R, lookAt: 1 });
            p.yaw = 0.55; p.lookX = 1; p.lean = (p.lean || 0) + 0.08; p.smile = 1; p.mouthOpen = Math.max(p.mouthOpen || 0, 0.3) + kick * 0.2; p.browOut = 0.6;
            if (tt > stop) { const w = span(tt, stop, C3b.b); p.armL = arm(-120, lerp(40, -260, w), -1); p.armR = arm(120, lerp(40, -260, w), 1); p.handL = p.handR = H_OPEN; p.mouthOpen = 0.5 * w; p.lookX = 0; }
            return p; }, t);
    });
    vignette(ctx, 0.4);
});

// ---------------------------------------------------------------- SHOT C4: the ecstatic dance (bar 8) + inserts (bar 9)
const C4 = { a: SB(8), b: SB(9) };
const DROWS = [
    { n: 11, y: 1330, s: 0.42, x0: -250, dx: 150, seed: 800, depth: 0.7 },
    { n: 7, y: 1520, s: 0.62, x0: -180, dx: 230, seed: 820, depth: 0.85 },
];
shot(C4.a, C4.b, (ctx, lt, t, dur) => {
    // a low camera tracking sideways WITH the procession: the dancers stream past in profile, the goddess's cart rolls behind them,
    // and the drummer and cymbal player fill the foreground, close enough to see their faces
    const kick = accent('kick', t, { antic: 0.04, decay: 0.12, dip: 0.1 }), u = lt / (C4.b - C4.a);
    const cam = { x: lerp(-160, 260, u), y: -40 + kick * 5, z: 1.0 + decayFrom('crash', t, 0.3) * 0.04, r: 0.03 };
    layer(ctx, cam, 0.15, () => { ctx.save(); ctx.translate(0, 120); squareBack(ctx, t); ctx.restore(); });
    layer(ctx, cam, 0.4, () => {
        festivalPole(ctx, 160, 1380, 420, t, 0, 3); festivalPole(ctx, 1120, 1380, 460, t, 0, 4);
        cybeleCart(ctx, 780 + lt * 60, 1400, 0.6, t, { halo: 0.8 + decayFrom('bellacc', t, 0.3) * 0.5, glint: 0.5, roll: -lt * 0.6 });
        sunbeams(ctx, 760, 700, Math.PI / 2, 1700, 900, 9, t, '#ffe2a0', 0.12);
    });
    layer(ctx, cam, 0.62, () => {   // the far file of dancers, in loose clusters, each on its own move
        squareFloor(ctx, 1230, 3000);   // the paved square runs right up to the temple steps: the dancers stand on stone
        const F = [[-260, 'clap'], [-170, 'groove'], [20, 'vArms'], [150, 'hop'], [230, 'shimmy'], [470, 'pump'], [560, 'clap'], [800, 'whirl'], [1010, 'sway'], [1090, 'vArms'], [1300, 'hop']];
        F.forEach(([x, mv], i) => { const P = persona(800 + i, { energy: 1.1 + hash(i) * 0.3 }); const xx = x + lt * 40, y = 1540 + (i % 3) * 14; shadowEll(ctx, xx, y, 45, 0.3);
            fig(ctx, i % 4 === 0 ? [C2.gallus1, C2.gallus3][i % 2] : ROMANS[(800 + i * 3) % 40], tt => { const p = dancer(tt, P, { move: mv, x: xx, y, s: 0.46, light: SUN_R }); p.flip = i % 3 === 0 ? -1 : 1; return p; }, t); });
    });
    layer(ctx, cam, 1, () => {
        // Marcus, mid-frame, now one of them: he whirls hand in hand with a young gallus, both laughing
        const PG = persona(850, { moveset: 'gallus', energy: 1.3 });
        shadowEll(ctx, 470 + lt * 80, 1890, 140, 0.4); shadowEll(ctx, 700 + lt * 80, 1900, 140, 0.4);
        fig(ctx, C2.gallus1, tt => { const p = dancer(tt, PG, { move: 'spin', x: 470 + (tt - C4.a) * 80, y: 1890, s: 0.94, light: SUN_R }); p.flip = 1; p.armR = arm(200, -40, 1); p.handR = H_GRIP; p.smile = 1; p.mouthOpen = 0.4; p.yaw = 0.5; return p; }, t);
        fig(ctx, MARCUS, tt => { const p = dancer(tt, Object.assign({}, MP, { energy: 1.25, amp: 1.2 }), { x: 700 + (tt - C4.a) * 80, y: 1900, s: 0.96, moves: ['vArms', 'hop', 'pump', 'vArms'], light: SUN_R });
            p.armL = arm(-200, -40, -1); p.handL = H_GRIP; p.smile = 1; p.mouthOpen = Math.max(p.mouthOpen || 0, 0.4); p.yaw = -0.45; p.lookX = -0.7; return p; }, t);
        petals(ctx, t, 60, [-200, -100, 1500, 2300], 9, 1);
        dustBeat(ctx, t, 40, [0, 1700, W, 300], 4, 0.5);
    });
    layer(ctx, cam, 1.45, () => {
        // foreground musicians, cropped by the frame: frame drum on the left, cymbals on the right, faces lit by the sun
        const PD = persona(870, { energy: 1.3 }), PCm = persona(871, { energy: 1.3 });
        fig(ctx, C2.gallus2, tt => { const p = dancer(tt, PD, { move: 'drum', x: 150 + cam.x * 1.45 - lt * 30, y: 2820, s: 1.5, light: SUN_R }); p.flip = 1; p.yaw = 0.5; p.smile = 0.8; p.mouthOpen = 0.3 + kick * 0.3; p.browOut = kick * 0.6; return p; }, t);
        fig(ctx, C2.gallus3, tt => { const p = dancer(tt, PCm, { move: 'cymbal', x: 960 + cam.x * 1.45 - lt * 30, y: 2840, s: 1.45, light: SUN_R }); p.flip = -1; p.yaw = -0.4; p.lidL = p.lidR = 0.7; p.smile = 0.6; return p; }, t);
    });
    flash(ctx, decayFrom('crash', t, 0.12) * 0.5);
    vignette(ctx, 0.35);
});

// inserts on bar 9: four close-ups, half a beat-bar each
const INS = [
    { a: SB(9), what: 'drum' }, { a: SB(9) + BEAT * 1, what: 'cymbal' }, { a: SB(9) + BEAT * 2, what: 'aulos' }, { a: SB(9) + BEAT * 3, what: 'face' },
];
INS.forEach((I, k) => shot(I.a, k < 3 ? INS[k + 1].a : SB(10), (ctx, lt, t) => {
    const push = 1 + lt * 0.08;
    ctx.save(); ctx.translate(W / 2, H / 2); ctx.scale(push, push); ctx.translate(-W / 2, -H / 2);
    // warm, blurred crowd behind
    skyGrad(ctx, [[0, '#f0a050'], [0.5, '#c0502a'], [1, '#4a1418']], 0, H);
    for (let i = 0; i < 14; i++) glow(ctx, (hash(i * 3 + k) * W), 400 + hash(i * 7 + k) * 1200, 160 + hash(i) * 200, i % 2 ? '#ffd27a' : '#ff7a4a', 0.35);
    const L = SUN_R;
    if (I.what === 'drum') {
        const P = persona(602);
        fig(ctx, C2.gallus2, tt => dancer(tt, P, { move: 'drum', x: 760, y: 3300, s: 3.2, light: L }), t);
        dustBeat(ctx, t, 30, [200, 300, 700, 700], 7, 0.8);
    } else if (I.what === 'cymbal') {
        const P = persona(603);
        fig(ctx, C2.gallus3, tt => dancer(tt, P, { move: 'cymbal', x: 540, y: 3000, s: 2.9, light: L }), t);
    } else if (I.what === 'aulos') {
        const P = persona(604);
        fig(ctx, ROMANS[20], tt => dancer(tt, P, { move: 'aulos', x: 520, y: 3200, s: 3.0, light: L }), t);
    } else if (I.what === 'feet') {
        // a ring of dancing feet stamping the paving, dust kicking up on every kick
        squareFloor(ctx, 900, H);
        for (let i = 0; i < 4; i++) { const P = persona(880 + i, { energy: 1.3 }); fig(ctx, ROMANS[i * 7 % 40], tt => { const p = dancer(tt, P, { move: i % 2 ? 'hop' : 'shimmy', x: 140 + i * 270, y: 1500 + (i % 2) * 120, s: 2.0, light: L }); return p; }, t); }
        const d = decayFrom('kick', t, 0.18); ctx.fillStyle = `rgba(230,190,140,${0.4 * d})`; for (let i = 0; i < 30; i++) { ellipse(ctx, hash(i) * W, 1450 + hash(i + 9) * 250 - (1 - d) * 80, 30 + hash(i + 3) * 40, 14); ctx.fill(); }
    } else {
        fig(ctx, MARCUS, tt => { const p = dancer(tt, Object.assign({}, MP, { energy: 1.3 }), { move: 'vArms', x: 540, y: 3500, s: 3.4, light: L }); p.smile = 1; p.mouthOpen = 0.5; p.lidL = p.lidR = 0.75; return p; }, t);
        petals(ctx, t, 50, [0, 0, W, H], 12, 1);
    }
    ctx.restore();
    flash(ctx, (1 - clamp(lt / 0.06)) * 0.35);
    vignette(ctx, 0.5);
}));

// ---------------------------------------------------------------- SHOT C5: the Day of Blood, told by symbols (bars 10-11)
const C5 = { a: SB(10), b: SB(12) };
function pineOfAttis(ctx, x, y, s, t) {           // the sacred stone pine of Attis (umbrella canopy), trunk bound in crimson wool, hung with violets
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.rotate(Math.sin(t * 1.3) * 0.025);
    const trunk = () => { ctx.beginPath(); ctx.moveTo(-18, 0); ctx.bezierCurveTo(-20, -300, 10, -560, -10, -760); ctx.lineTo(16, -760); ctx.bezierCurveTo(34, -560, 6, -300, 18, 0); ctx.closePath(); };
    inked(ctx, trunk, hgrad(ctx, -20, 30, [[0, '#7a4a2a'], [1, '#2a160c']]), { lw: 3 });
    [[-10, -760, -150, -820], [6, -760, 140, -830], [0, -740, -40, -860]].forEach(([x0, y0, x1, y1]) => { ctx.strokeStyle = INK; ctx.lineWidth = 16; ctx.beginPath(); ctx.moveTo(x0, y0); ctx.quadraticCurveTo((x0 + x1) / 2, y1 + 30, x1, y1); ctx.stroke(); ctx.strokeStyle = '#4a2a16'; ctx.lineWidth = 10; ctx.stroke(); });
    // umbrella canopy: overlapping dark clumps, lighter on top
    const r = rngFrom(5);
    for (let i = 0; i < 16; i++) { const cx = (r() - 0.5) * 480, cy = -860 - r() * 90 + Math.abs(cx) * 0.12, rx = 70 + r() * 60, ry = 34 + r() * 22;
        ctx.fillStyle = i < 8 ? '#1e3418' : '#2e4a22'; ellipse(ctx, cx, cy + 10, rx, ry); ctx.fill(); ctx.fillStyle = 'rgba(160,200,110,0.22)'; ellipse(ctx, cx - 10, cy - ry * 0.4, rx * 0.7, ry * 0.35); ctx.fill(); }
    ctx.strokeStyle = INK; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.ellipse(0, -880, 290, 70, 0, Math.PI * 0.05, Math.PI * 0.95); ctx.stroke();
    // crimson wool bands wound around the trunk
    for (let i = 0; i < 7; i++) { const yy = -260 - i * 42; ctx.strokeStyle = '#a01424'; ctx.lineWidth = 16; ctx.beginPath(); ctx.moveTo(-22, yy + 12); ctx.quadraticCurveTo(0, yy - 4, 24, yy - 10); ctx.stroke(); ctx.strokeStyle = '#e04050'; ctx.lineWidth = 4; ctx.stroke(); }
    // garland of violets hanging from the branches
    for (let k = -1; k <= 1; k += 2) for (let i = 0; i < 9; i++) { const u = i / 8; ctx.fillStyle = i % 2 ? '#7a4aa8' : '#9a6ac8'; ellipse(ctx, k * (20 + u * 200), -800 + Math.sin(u * Math.PI) * 90, 8, 8); ctx.fill(); }
    // ribbons trailing in the wind
    for (let k = 0; k < 3; k++) { ctx.strokeStyle = k === 1 ? '#e8d8b0' : '#b01828'; ctx.lineWidth = 7; ctx.beginPath(); ctx.moveTo(0, -500 + k * 26); for (let j = 1; j <= 10; j++) ctx.lineTo(-j * 24, -500 + k * 26 + j * 12 + Math.sin(t * 4 + j * 0.8 + k) * 12); ctx.stroke(); }
    ctx.restore();
}
// a mourner's grief, played on the music: rocking on the knees, chest-beats on the kick, arms flung up and head thrown back on the bells
function griever(tt, P, o) {
    const p = idle(tt, P, { x: o.x, y: o.y, s: o.s, light: o.light, noReact: true, calm: true }), i = o.i || 0;
    const rock = Math.sin(tt / BEAT * Math.PI + i * 1.7) * 0.5 + 0.5;
    const beat = accent('kick', tt - i * 0.04, { antic: 0.05, decay: 0.16, dip: 0 }), fling = clamp(accent('bellacc', tt - i * 0.06, { antic: 0.1, decay: 0.5, dip: 0 }) + accent('crash', tt, { antic: 0.1, decay: 0.6, dip: 0 }));
    p.kneel = 1; p.lean = 0.3 + rock * 0.18 - fling * 0.4; p.pitch = lerp(0.45, -0.35, fling); p.smile = -0.9; p.browIn = 1; p.browOut = -0.4;
    const mode = (i + Math.floor(tt / (BEAT * 2))) % 3;   // each mourner cycles through their own gestures, out of step with the others
    if (fling > 0.2) { p.armL = arm(-150, -300, -1); p.armR = arm(150, -300, 1); p.handL = p.handR = H_OPEN; p.mouthOpen = 0.5 * fling; p.lidL = p.lidR = 0.3; }
    else if (mode === 0) { p.armL = arm(-30, -170, -1); p.armR = arm(30, -170, 1); p.handL = p.handR = H_OPEN; p.lidL = p.lidR = 0.2; }        // face buried in the hands
    else if (mode === 1) { p.armL = arm(-20, lerp(-30, -70, beat), -1); p.armR = arm(lerp(60, 20, beat), lerp(-120, -60, beat), 1); p.handL = p.handR = H_FIST; p.lidL = p.lidR = 0.25; p.mouthOpen = 0.25 * beat; }   // beating the chest
    else { p.armL = arm(-140, -60 - rock * 60, -1); p.armR = arm(140, -60 - rock * 60, 1); p.handL = p.handR = H_OPEN; p.lidL = p.lidR = 0.35; p.mouthOpen = 0.3; }   // arms reaching out, rocking
    return p;
}
shot(C5.a, C5.b, (ctx, lt, t) => {
    // THE DAY OF BLOOD, told plainly: dusk turns red; torches are lit; the priests carry the sacred pine of Attis on a litter
    // towards the goddess; the Galli kneel and grieve with their hands over their faces; Marcus watches, moved.
    const red = easeInOut(span(t, C5.a, C5.a + 1.4), 2);
    const stop = ST(11, 12);
    const cam = { x: 0, y: lerp(0, 120, span(t, C5.a, C5.b)), z: 1 + span(t, C5.a, C5.b) * 0.12 };
    const ML = { ...SUN_R, warm: '#ff6a4a', rim: '#ff8a6a' };
    const CU = SB(11);   // cut on the downbeat of bar 11 to Marcus's face
    const wipe = () => { const w = easeIn(span(t, stop, C5.b), 2);
        if (w > 0) { ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); cloth(ctx, lerp(W + 100, -300, w), -100, 1600, 2200, t, { color: '#7a0a16', dark: '#2a0206', light: '#c0283a', seed: 9, wind: 1.6 }); ctx.restore(); } };
    if (t >= CU) {
        // CLOSE-UP: torchlight on Marcus's wet face; behind him, out of focus, the Galli throw up their arms and beat their chests; the pine passes
        const l2 = t - CU, cc = { x: l2 * 18, y: 0, z: 1 + l2 * 0.05 };
        layer(ctx, cc, 0.15, () => { ctx.save(); ctx.translate(W / 2, 700); ctx.scale(1.6, 1.6); ctx.translate(-W / 2, -700); squareBack(ctx, t, { red: 1 }); ctx.restore(); });
        layer(ctx, cc, 0.4, () => { glow(ctx, 180, 900, 600, '#ff7a30', 0.5); glow(ctx, 900, 820, 600, '#ff7a30', 0.45); flame(ctx, 180, 980, 80, 200, t, 1, 41); flame(ctx, 900, 900, 80, 200, t, 1, 42);
            pineOfAttis(ctx, lerp(820, 1000, span(t, CU, C5.b)), 1500, 1.15, t); });
        layer(ctx, cc, 0.6, () => {
            [[120, 1900, 0], [380, 1960, 1], [760, 1950, 2], [1000, 1910, 0]].forEach(([x, y, i], k) => { const P = persona(960 + k);
                fig(ctx, [C2.gallus1, C2.gallus2, C2.gallus3][i], tt => { const p = griever(holdT(tt, stop, C5.b) + k * 0.23, P, { x, y, s: 1.05, light: ML, i: k + 1 }); p.sil = '#3a0610'; return p; }, t); });
        });
        layer(ctx, cc, 1, () => {
            fig(ctx, MARCUS, tt => { const ttf = holdT(tt, stop, C5.b); const p = idle(ttf, MP, { x: 560, y: 3280, s: 3.1, light: ML, lookAt: 0.5, noReact: true, calm: true });
                const sob = Math.max(0, Math.sin((ttf - CU) * 7)) * span(ttf, CU + 0.4, CU + 0.8);
                p.browIn = 1.2; p.browOut = -0.5; p.smile = -1; p.mouthOpen = 0.08 + sob * 0.18; p.lidL = p.lidR = 0.62 - sob * 0.1; p.tear = 0.6 + span(ttf, CU, CU + 1) * 0.6; p.pitch = 0.05 + sob * 0.05; p.lookX = 0.5; p.lookY = -0.2;
                p.armR = arm(104, 170, 1); p.handR = H_REL; p.armL = arm(-104, 170, -1); return p; }, t);
            petals(ctx, t, 30, [0, 0, W, H], 14, 0.9, ['#7a4aa8', '#9a6ac8', '#8a0e1e']);
        });
        grade(ctx, '#ff2a1a', 0.22, 'multiply');
        vignette(ctx, 0.75, '20,0,4');
        wipe();
        return;
    }

    layer(ctx, cam, 0.2, () => squareBack(ctx, t, { red }));
    layer(ctx, cam, 0.55, () => {
        cybeleCart(ctx, 540, 1350, 0.62, t, { halo: 0.3, glint: 0.2, robe: '#5a1424', eyes: 0.05 });
        // a row of mourners in dark cloaks behind the cart, heads bowed (silhouettes against the red sky)
        for (let i = 0; i < 9; i++) { const P = persona(940 + i), x = 40 + i * 125 + (i > 3 ? 120 : 0); if (x > 380 && x < 700) continue;
            fig(ctx, ROMANS[(i * 7 + 2) % 40], tt => { const p = idle(holdT(tt, stop, C5.b), P, { x, y: 1440, s: 0.42, light: ML, noReact: true }); p.pitch = 0.4; p.head = (i % 2 ? 0.1 : -0.1); p.armL = arm(-20, 60, -1); p.armR = arm(i % 3 ? 20 : 30, i % 3 ? 70 : -110, 1); p.smile = 0; p.browIn = 0.8; p.lidL = p.lidR = 0.3; p.sil = '#3a0a10'; return p; }, t); }
    });
    layer(ctx, cam, 0.8, () => {
        // tall torches being lit along the square
        [[150, 0], [930, 1]].forEach(([x, i]) => { const lit = easeOut(span(t, C5.a + 0.3 + i * 0.4, C5.a + 0.8 + i * 0.4), 2);
            ctx.fillStyle = '#3a2214'; ctx.fillRect(x - 8, 1080, 16, 520); ctx.strokeStyle = INK; ctx.lineWidth = 2; ctx.strokeRect(x - 8, 1080, 16, 520);
            ctx.fillStyle = '#5a3418'; poly(ctx, [[x - 26, 1060], [x + 26, 1060], [x + 14, 1100], [x - 14, 1100]]); ctx.fill(); ctx.stroke();
            if (lit > 0) { flame(ctx, x, 1064, 70 * lit, 170 * lit, t, 1, 20 + i); glow(ctx, x, 1010, 520 * lit, '#ff7a30', 0.45 * lit); incense(ctx, x, 900, t, 0.45 * lit, 30 + i, 700, '60,30,30'); } });
    });
    layer(ctx, cam, 1, () => {
        squareFloor(ctx, 1450, 2600, red);
        // the sacred pine on a litter, carried on the shoulders of two priests, walking slowly in from the left (keeps clear of the goddess)
        const PX = u => lerp(-280, 290, easeOut(span(u, C5.a, SB(11) + 0.2), 1.4));
        const tf = holdT(t, stop, C5.b), px = PX(tf), sh = 1318 + Math.abs(Math.sin(tf / (BEAT * 2) * Math.PI)) * -6;
        for (let i = 0; i < 2; i++) { const P = persona(900 + i, { energy: 0.4, idleStyle: 0 }); const dx = i ? 170 : -170;
            fig(ctx, [C2.gallus2, C2.gallus3][i], tt => { const p = walker(holdT(tt, stop, C5.b), P, { X: u => PX(u) + dx, y: 1760, s: 0.66, light: ML, t0: C5.a, step: BEAT * 2, armSwing: 0 });
                p.armL = arm(-96, -64, -1); p.armR = arm(88, -84, 1); p.handL = p.handR = H_GRIP; p.pitch = 0.06; p.smile = 0; p.browIn = 0.7; p.lidL = p.lidR = 0.6; return p; }, t); }
        // the litter: two poles resting on the bearers' shoulders, a gilded platform; the pine stands on it, swaying with their steps
        const sway = Math.sin(tf / BEAT * Math.PI) * 0.03;
        ctx.save(); ctx.translate(px, sh); ctx.rotate(sway);
        ctx.fillStyle = '#6a3a1a'; ctx.fillRect(-230, -8, 460, 16); ctx.strokeStyle = INK; ctx.lineWidth = 2.5; ctx.strokeRect(-230, -8, 460, 16);
        inkRect(ctx, -90, -40, 180, 34, '#c8902a', 2.5); ctx.fillStyle = '#8a1e2a'; ctx.fillRect(-90, -30, 180, 8);
        pineOfAttis(ctx, 0, -40, 0.8, t);
        ctx.restore();
        // the Galli in mourning: kneeling, rocking; they beat their chests on the kick and fling their arms to the sky on the bell accents
        [[880, 1660, 0], [1030, 1760, 1], [960, 1960, 2]].forEach(([x, y, i]) => { const P = persona(910 + i);
            fig(ctx, [C2.gallus1, C2.gallus2, C2.gallus3][i], tt => griever(holdT(tt, stop, C5.b), P, { x, y, s: 0.8, light: { ...SUN_R, warm: '#ff5a3a', rim: '#ff7a5a' }, i }), t); });
        // Marcus, quiet now, hand on his chest, watching the pine pass
        shadowEll(ctx, 640, 2040, 170, 0.4);
        fig(ctx, MARCUS, tt => { const p = idle(holdT(tt, stop, C5.b), MP, { x: 640, y: 2040, s: 1.12, light: ML, lookAt: -0.7, noReact: true }); p.armR = arm(-10, 40, 1); p.handR = H_OPEN; p.browIn = 1; p.browOut = -0.3; p.smile = -0.8; p.lidL = p.lidR = 0.75; p.pitch = 0.08; p.tear = span(tt, C5.a + 0.6, C5.a + 1.6); return p; }, t);
        petals(ctx, t, 26, [-200, 0, 1500, 2200], 14, 0.8, ['#7a4aa8', '#9a6ac8', '#8a0e1e']);   // violets and red petals, the flowers of Attis
    });
    grade(ctx, '#ff2a1a', 0.22 * red, 'multiply');
    vignette(ctx, 0.5 + 0.2 * red, '20,0,4');
    // red cloth sweeping across the camera on the roll -> wipe into Mithras
    wipe();
});
