// ============================================================================
// ALZHEIMER'S · the opening (0 - 7.385 s): the music box -> the table -> her hope -> Mom's confusion -> the memory of
// the dance on the first emotional beat (bar 2, 1.846) -> Mom smiles at the memory -> the daughter understands -> the
// DROP on "daughter" (3.692) -> the warm past: laughing, dancing, the wedding, the baby.
// Cuts on beats (BM: 130 BPM, beat 0.4615 s). Present = pale blue/grey, past = gold/amber/rose.
// ============================================================================
'use strict';
// the lace cloth seen from just above the table (ECU of the music box)
function azTableECU(ctx, t, y0 = 1050) {
    ctx.save(); ctx.fillStyle = lg(ctx, 0, y0, 0, H, [[0, '#dfe6ee'], [0.4, '#c4ced8'], [1, '#7c8896']]); ctx.fillRect(-400, y0, W + 800, H - y0 + 600);
    ctx.beginPath(); ctx.rect(-400, y0, W + 800, H - y0 + 600); ctx.clip();
    ctx.strokeStyle = 'rgba(140,154,172,0.4)'; ctx.lineWidth = 2;
    for (let j = 0; j < 16; j++) { const v = Math.pow(j / 16, 1.7), y = lerp(y0 + 8, H + 300, v), k = lerp(0.6, 4.5, v);
        for (let i = -12; i <= 12; i++) { const x = W / 2 + (i + (j & 1) * 0.5) * 70 * k; ctx.beginPath(); ctx.ellipse(x, y, 24 * k, 8 * k, 0, 0, TAU); ctx.stroke(); ctx.beginPath(); ctx.ellipse(x, y, 9 * k, 3 * k, 0, 0, TAU); ctx.stroke(); } }
    ctx.fillStyle = lg(ctx, 0, y0, 0, y0 + 60, [[0, 'rgba(240,246,255,0.4)'], [1, 'rgba(240,246,255,0)']]); ctx.fillRect(-400, y0, W + 800, 60);
    ctx.restore();
}
// fingertips (the daughter's) letting go of the lid's front edge: x, y = the tips, k = 1 touching .. 0 gone
function azFingertips(ctx, x, y, s, k, P) {
    if (k <= 0.01) return; const S = P.skin;
    ctx.save(); ctx.translate(x + (1 - k) * 160, y - (1 - k) * 60); ctx.rotate(-0.5); ctx.scale(s, s);
    ctx.fillStyle = lg(ctx, 0, -60, 260, 60, [[0, S.light], [0.5, S.base], [1, ttHex(mix(S.base, S.dark, 0.3))]]);
    ctx.beginPath(); ctx.moveTo(300, -90); ctx.lineTo(60, -70); for (let i = 0; i < 3; i++) { const fy = -48 + i * 34; ctx.quadraticCurveTo(-10, fy - 14, -4, fy + 6); ctx.quadraticCurveTo(0, fy + 22, 60, fy + 18); } ctx.lineTo(300, 60); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = col(S.dark, 0.55); ctx.lineWidth = 2.4; ctx.stroke();
    for (let i = 0; i < 3; i++) { const fy = -48 + i * 34; ctx.fillStyle = col('#f8e0d8', 0.8); ellipse(ctx, 10, fy + 4, 12, 9); ctx.fill(); ctx.strokeStyle = col(S.dark, 0.3); ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(60, fy + 18); ctx.lineTo(160, fy + 18); ctx.stroke(); }
    ctx.fillStyle = AZ_DTR.knit; ctx.fillRect(230, -100, 120, 170);
    ctx.restore();
}

// ---------------------------------------------------------------- 0.000 - 0.462 · S01 ECU: the music box opens; the tune begins
shot(0, BB(0, 1), (ctx, lt, t, dur) => {
    const cam = stCam([[0, { z: 1.0, x: 0, y: 0 }], [dur, { z: 1.07, x: 0, y: -20 }]], lt, t, 0.004);
    soft(ctx, 's01bg', 8, x => layer(x, cam, 0.4, () => { x.save(); x.translate(-200, -60); x.scale(1.35, 1.35); azRoom(x, t, { photos: false }); x.restore(); }));
    const lid = lerp(0.42, 1, easeOut(span(t, 0, 0.32), 2.2));
    layer(ctx, cam, 1, () => {
        azTableECU(ctx, t, 760);
        azMusicBox(ctx, 540, 1240, 2.6, t, { lid, spin: azSpin(t), glow: 0.35 + 0.25 * azNote(t), big: 1.5 });
        azFingertips(ctx, 830, 760 - 300 * (lid - 0.42), 1.2, 1 - smooth(span(t, 0.06, 0.34)), AZ_DTR);
    });
    azRoomLight(ctx, cam, 1, [{ x: 540, y: 980, r: 620, c: '#ffd8a8', k: 0.35 + 0.2 * azNote(t) }]);
}, { post: { grade: AZ_GR.cool, vig: 0.9 }, name: 'S01 the music box opens' });

// ---------------------------------------------------------------- 0.462 - 0.923 · S02 the two at the table
shot(BB(0, 1), BB(0, 2), (ctx, lt, t, dur) => {
    const cam = stCam([[0, { z: 1.0, x: 0, y: 40 }], [dur, { z: 1.035, x: 0, y: 40 }]], lt, t);
    azRoomSoft(ctx, cam, t, 's02', 2.4, 0.6);
    const n = azNote(t);
    azPair(ctx, cam, t, { em: Object.assign({}, AZ_EX.lost, { yaw: 0.24, lookX: 0.25, lookY: 0.5, roll: 0.03, browUp: 0.35 + 0.05 * n }),
        ed: exAdd(AZ_EX.hopeful, { yaw: -0.28, lookX: -0.6, lookY: 0.05, roll: -0.05, smile: 0.06 * n }), d: { lean: -0.06 } });
    azRoomLight(ctx, cam, 1, [{ x: 545, y: 1330, r: 420, c: '#ffd8a8', k: 0.22 }]);
}, { post: { grade: AZ_GR.cool, vig: 0.8 }, name: 'S02 the table' });

// ---------------------------------------------------------------- 0.923 - 1.385 · S03 the daughter, hopeful
shot(BB(0, 2), BB(0, 3), (ctx, lt, t, dur) => {
    const cam = stCam([[0, { z: 1.0, x: 0, y: 0 }], [dur, { z: 1.05, x: 6, y: -6 }]], lt, t, 0.003);
    soft(ctx, 's03bg', 6, x => layer(x, cam, 0.4, () => { x.save(); x.translate(-560, 200); x.scale(1.25, 1.25); azRoom(x, t, {}); x.restore(); }));
    const nod = hit(t, BB(0, 2) + 0.24, 0.06, 0.25), n = azNote(t);
    const e = exAdd(AZ_EX.hopeful, { yaw: -0.26, lookX: -0.62, lookY: 0.12, roll: -0.06, pitch: 0.06 * nod, smile: 0.12 + 0.08 * n, cheek: 0.1, browIn: -0.15, browUp: -0.08 + 0.08 * nod });
    stCU(ctx, cam, { P: AZ_DTR, ex: e, Lt: AZ_LT.dayL, t, cx: 600, cy: 760, s: 1.95, twist: -0.3, lean: -0.03, armL: null, armR: null });
    azRoomLight(ctx, cam, 1.05, [{ x: 300, y: 600, r: 800, c: '#e8f0fa', k: 0.25 }]);
}, { post: { grade: AZ_GR.cool, vig: 0.85 }, name: 'S03 her hope' });

// ---------------------------------------------------------------- 1.385 - 1.846 · S04 Mom: polite confusion; the tune reaches her
shot(BB(0, 3), B_(1), (ctx, lt, t, dur) => {
    const cam = stCam([[0, { z: 1.02, x: 0, y: 0 }], [dur, { z: 1.09, x: -8, y: 10 }]], lt, t, 0.003);
    soft(ctx, 's04bg', 6, x => layer(x, cam, 0.4, () => { x.save(); x.translate(-40, 220); x.scale(1.25, 1.25); azRoom(x, t, {}); x.restore(); }));
    const spark = easeInOut(span(t, 1.56, 1.8), 2), n = azNote(t);
    let e = Object.assign({}, AZ_EX.lost, { yaw: 0.22, lookX: 0.3, lookY: 0.48, roll: 0.04, browIn: 0.22, browUp: 0.42, smile: 0.1 });
    e = exMix(e, { browIn: 0.05, browUp: 0.5, wide: 0.15, open: 1.06, lookY: 0.25, lookX: 0.15, yaw: 0.18, smile: 0.05, roll: 0.02, pitch: -0.04 }, spark);
    stCU(ctx, cam, { P: AZ_MOM, ex: e, Lt: AZ_LT.day, t, cx: 500, cy: 760, s: 1.95, twist: 0.3, lean: 0.02, armL: null, armR: null });
    // the music box's warm light rising on her face from below
    azRoomLight(ctx, cam, 1.0, [{ x: 560, y: 1500, r: 900, c: '#ffcf98', k: 0.18 + 0.25 * spark + 0.1 * n }]);
}, { post: { grade: AZ_GR.cool, vig: 0.85 }, name: 'S04 Mom confused' });

// ---------------------------------------------------------------- 1.846 - 2.769 · S05 MEMORY: the dance (first emotional beat)
function azDanceCouple(ctx, cam, t, o = {}) {
    const turn = o.turn ?? 0, sway = Math.sin(turn * TAU) * 0.08, bob = Math.sin(t * TAU / BM.beat / 2) * 6;
    const lag = Math.sin(turn * TAU + 0.6);
    const eh = Object.assign({}, AZ_EX.tender, { yaw: 0.32, lookX: 0.6, lookY: 0.08, roll: 0.06 + sway * 0.5, smile: 0.62, cheek: 0.55 });
    const ey = exAdd(AZ_EX.laugh, { yaw: -0.32, lookX: -0.45, lookY: -0.05, roll: -0.08 - sway * 0.5, jaw: 0.12 * azNote(t, 0.12) - 0.08, hairLag: lag * 0.8 });
    const hx = o.hx ?? 330, yx = o.yx ?? 760, y0 = o.y ?? 1080, s = o.s ?? 1.0;
    const Him = { P: AZ_HIM, ex: eh, Lt: AZ_LT.gold, t, x: hx + sway * 120, y: y0 + bob, s, twist: 0.45, lean: 0.04 + sway * 0.4,
        armL: { hand: [-230, 560], ang: 1.75, curl: [0.4, 0.45, 0.5, 0.5], tcurl: 0.3 }, armR: { hand: [430, 330], ang: 0.2, curl: [0.5, 0.55, 0.6, 0.6], tcurl: 0.4 } };
    const Her = { P: o.P || AZ_YOUNG, ex: ey, Lt: AZ_LT.goldL, t, x: yx + sway * 120, y: y0 + 30 + bob, s: s * 0.95, twist: -0.48, lean: -0.05 + sway * 0.4,
        armL: { hand: [-275, 70], elbow: [-300, 300], ang: 2.5, curl: [0.45, 0.5, 0.55, 0.6], tcurl: 0.35 }, armR: { hand: [240, 520], ang: 1.7, curl: [0.4, 0.45, 0.5, 0.5], tcurl: 0.3 } };
    layer(ctx, cam, 1, () => { stFig(ctx, Him); stFig(ctx, Object.assign({}, Her, { pass: 'body' })); if (o.skirt) o.skirt(ctx); stFig(ctx, Object.assign({}, Her, { pass: 'arms' })); });
}
shot(B_(1), BB(1, 2), (ctx, lt, t, dur) => {
    const u = lt / dur, cam = stCam([[0, { z: 1.08, x: 30, y: 0, r: 0.025 }], [dur, { z: 1.0, x: -30, y: 10, r: -0.02 }]], lt, t, 0.006);
    soft(ctx, 's05bg', 5, x => layer(x, cam, 0.35, () => azBallroom(x, t, { scroll: -lt * 900, couples: false })));
    azDanceCouple(ctx, cam, t, { turn: lt / (BM.bar * 2), s: 1.25, hx: 290, yx: 810, y: 1060 });
    // light streaks sweeping past as they turn
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; for (let k = 0; k < 5; k++) { const x = ((k * 330 - lt * 2600) % 1700 + 1700) % 1700 - 300; ctx.fillStyle = lg(ctx, x - 60, 0, x + 60, 0, [[0, 'rgba(255,200,130,0)'], [0.5, 'rgba(255,214,160,0.16)'], [1, 'rgba(255,200,130,0)']]); ctx.fillRect(x - 60, 0, 120, H); } ctx.restore();
    glow(ctx, W * 0.5, H * 0.22, 800, '#ffcc8a', 0.08 + 0.06 * azNote(t));
}, { post: { grade: AZ_GR.gold, vig: 0.85, bloom: 0.2, grain: 0.09 }, name: 'S05 memory: the dance' });
AZ_FLASH.push([B_(1), 0.75, '255,226,180']);

// ---------------------------------------------------------------- 2.769 - 3.231 · S06 Mom smiles at the memory
shot(BB(1, 2), BB(1, 3), (ctx, lt, t, dur) => {
    const cam = stCam([[0, { z: 1.08, x: -8, y: 10 }], [dur, { z: 1.13, x: -10, y: 14 }]], lt, t, 0.003);
    soft(ctx, 's06bg', 6, x => layer(x, cam, 0.4, () => { x.save(); x.translate(-40, 220); x.scale(1.25, 1.25); azRoom(x, t, {}); x.restore(); }));
    const sm = easeOut(span(t, 2.78, 3.1), 2), n = azNote(t);
    const e = Object.assign({}, AZ_EX.dreamy, { yaw: 0.2, lookX: 0.05, lookY: -0.12, roll: 0.07 * sm, smile: 0.12 + 0.36 * sm, cheek: 0.3 * sm, open: 0.86, browUp: 0.32 });
    stCU(ctx, cam, { P: AZ_MOM, ex: e, Lt: AZ_LT.day, t, cx: 500, cy: 760, s: 1.95, twist: 0.3, lean: 0.02, armL: null, armR: null });
    // the memory's gold still on her face, fading
    azRoomLight(ctx, cam, 1.0, [{ x: 760, y: 640, r: 900, c: '#ffcf98', k: 0.38 * (1 - 0.5 * sm) + 0.1 * n }]);
}, { post: { grade: AZ_GR.cool, vig: 0.85, bloom: 0.12 }, name: 'S06 Mom remembers him' });

// ---------------------------------------------------------------- 3.231 - 3.692 · S07 the daughter understands
shot(BB(1, 3), AZ_DROP, (ctx, lt, t, dur) => {
    const cam = stCam([[0, { z: 1.02, x: 0, y: 0 }], [dur, { z: 1.1, x: 8, y: -4 }]], lt, t, 0.003);
    soft(ctx, 's07bg', 6, x => layer(x, cam, 0.4, () => { x.save(); x.translate(-560, 200); x.scale(1.25, 1.25); azRoom(x, t, {}); x.restore(); }));
    const fall = easeInOut(span(t, 3.25, 3.55), 2), sw = hit(t, 3.5, 0.05, 0.16);
    const e = exMix(exAdd(AZ_EX.hopeful, { yaw: -0.26, lookX: -0.62, lookY: 0.12, roll: -0.06 }), Object.assign({}, AZ_EX.falling, { yaw: -0.22, lookX: -0.5, lookY: 0.22, roll: -0.03, tear: 0.45 }), fall);
    e.jaw = (e.jaw || 0) + 0.03 * sw;
    stCU(ctx, cam, { P: AZ_DTR, ex: e, Lt: AZ_LT.dayL, t, cx: 600, cy: 760 + 8 * fall, s: 1.95, twist: -0.3, lean: -0.03 + 0.02 * fall, armL: null, armR: null, breathK: 1.4 });
    azRoomLight(ctx, cam, 0.95 - 0.1 * fall, [{ x: 300, y: 600, r: 800, c: '#e8f0fa', k: 0.2 }]);
}, { post: { grade: AZ_GR.cold, vig: 0.9 }, name: 'S07 she understands' });

// ================================================================ THE DROP (3.692): the warm past
AZ_FLASH.push([AZ_DROP, 0.9, '255,232,190']);
// ---------------------------------------------------------------- 3.692 - 4.615 · P1 the young woman laughing in golden light
shot(AZ_DROP, BB(2, 2), (ctx, lt, t, dur) => {
    const cam = stCam([[0, { z: 1.12, x: 0, y: -10 }], [dur, { z: 1.02, x: 10, y: 0 }]], lt, t, 0.008);
    soft(ctx, 'p1bg', 5, x => layer(x, cam, 0.35, () => azGarden(x, t, { sunX: 830, sunY: 560, scroll: -lt * 120 })));
    const n = azNote(t, 0.12), wind = Math.sin(t * 2.2) * 0.5 + 0.5;
    const e = exAdd(AZ_EX.laugh, { yaw: -0.18, lookX: 0.25, lookY: -0.05, roll: -0.06 + 0.04 * Math.sin(t * 3), jaw: 0.14 * n - 0.06, pitch: -0.05 * n, hairLag: 0.6 * wind });
    stCU(ctx, cam, { P: AZ_YOUNG, ex: e, Lt: AZ_LT.goldL, t, cx: 520, cy: 720, s: 1.85, twist: -0.2, lean: -0.02, armL: null, armR: null, shrugL: 0.2 * n, shrugR: 0.2 * n });
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; azPetals(ctx, t, 24, 31, ['#fff4d0', '#ffe2a8'], [-100, -200, W + 200, H + 200], { fall: 70, drift: -40, size: 5, a: 0.55 }); ctx.restore();
    glow(ctx, 900, 380, 600, '#ffe2a8', 0.16);
}, { post: { grade: AZ_GR.gold, vig: 0.8, bloom: 0.22, grain: 0.09 }, name: 'P1 her laugh' });

// ---------------------------------------------------------------- 4.615 - 5.538 · P2 dancing (wider): the hall turns around them
function azSkirt(ctx, x, y, s, t, turn, c) {
    const fl = 0.5 + 0.5 * Math.sin(turn * TAU * 2), sw = Math.sin(turn * TAU) * 40;
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    ctx.fillStyle = lg(ctx, -420, 0, 420, 0, [[0, ttHex(mix(c, '#000000', 0.35))], [0.5, c], [1, ttHex(mix(c, '#000000', 0.4))]]);
    ctx.beginPath(); ctx.moveTo(-200, 0); ctx.bezierCurveTo(-260 - 80 * fl, 300, -420 - 60 * fl + sw, 600, -460 - 70 * fl + sw, 900);
    for (let k = 0; k <= 8; k++) { const u = k / 8, x_ = lerp(-460 - 70 * fl, 460 + 70 * fl, u) + sw, y_ = 900 + Math.sin(u * Math.PI * 4 + turn * 9) * 26; ctx.lineTo(x_, y_); }
    ctx.bezierCurveTo(420 + 60 * fl + sw, 600, 260 + 80 * fl, 300, 200, 0); ctx.closePath(); ctx.fill(); ctx.strokeStyle = ST2_INK; ctx.lineWidth = 4; ctx.stroke();
    ctx.save(); ctx.clip(); ctx.fillStyle = col('#c4646a', 0.5); for (let yy = 40; yy < 950; yy += 50) for (let xx = -500; xx < 500; xx += 50) { ellipse(ctx, xx + ((yy / 50) % 2) * 25 + sw * yy / 900, yy, 5, 5); ctx.fill(); }
    ctx.strokeStyle = col(ttHex(mix(c, '#000000', 0.4)), 0.5); ctx.lineWidth = 5; for (let k = -3; k <= 3; k++) { ctx.beginPath(); ctx.moveTo(k * 50, 20); ctx.quadraticCurveTo(k * 90 + sw * 0.5, 450, k * 130 + sw, 900); ctx.stroke(); } ctx.restore();
    ctx.restore();
}
shot(BB(2, 2), B_(3), (ctx, lt, t, dur) => {
    const cam = stCam([[0, { z: 1.0, x: -40, y: 0, r: -0.03 }], [dur, { z: 1.08, x: 40, y: -20, r: 0.03 }]], lt, t, 0.006);
    soft(ctx, 'p2bg', 3.5, x => layer(x, cam, 0.35, () => azBallroom(x, t, { scroll: 300 + lt * 1100 })));
    const turn = 0.3 + lt / BM.bar;
    azDanceCouple(ctx, cam, t, { turn, s: 0.62, hx: 380, yx: 660, y: 860, skirt: c => azSkirt(c, 660 + Math.sin(turn * TAU) * 0.08 * 120, 860 + 30 + 0.62 * 0.95 * 690, 0.62 * 0.95, t, turn, AZ_YOUNG.knit) });
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; for (let k = 0; k < 6; k++) { const x = ((k * 300 + lt * 2200) % 1800 + 1800) % 1800 - 360; ctx.fillStyle = lg(ctx, x - 40, 0, x + 40, 0, [[0, 'rgba(255,200,130,0)'], [0.5, 'rgba(255,214,160,0.12)'], [1, 'rgba(255,200,130,0)']]); ctx.fillRect(x - 40, 0, 80, H); } ctx.restore();
}, { post: { grade: AZ_GR.amber, vig: 0.82, bloom: 0.22, grain: 0.09 }, name: 'P2 dancing' });

// ---------------------------------------------------------------- 5.538 - 6.462 · P3 the wedding: petals, the arch
shot(B_(3), BB(3, 2), (ctx, lt, t, dur) => {
    const cam = stCam([[0, { z: 1.08, x: 0, y: -30 }], [dur, { z: 1.0, x: 0, y: 0 }]], lt, t, 0.006);
    soft(ctx, 'p3bg', 4, x => layer(x, cam, 0.35, () => azArch(x, t, {})));
    const n = azNote(t, 0.12), look = easeInOut(span(t, 5.9, 6.2), 2);
    const eb = exAdd(AZ_EX.laugh, { yaw: -0.12 - 0.12 * look, lookX: 0.05 - 0.4 * look, lookY: -0.05, roll: -0.05, jaw: 0.12 * n - 0.05 });
    const eh = Object.assign({}, AZ_EX.joy, { yaw: 0.38, lookX: 0.6, lookY: 0.04, roll: 0.05 });
    layer(ctx, cam, 1, () => {
        stFig(ctx, { P: AZ_HIM, ex: eh, Lt: AZ_LT.rose, t, x: 330, y: 900, s: 0.92, twist: 0.4, lean: 0.04, armL: { hand: [-240, 560], ang: 1.8, curl: [0.4, 0.45, 0.5, 0.5], tcurl: 0.3 }, armR: { hand: [380, 420], ang: 0.4, curl: [0.5, 0.5, 0.55, 0.55], tcurl: 0.4 } });
        const B = stFig(ctx, { P: AZ_BRIDE, ex: eb, Lt: AZ_LT.roseL, t, x: 720, y: 930, s: 0.88, twist: -0.25, lean: -0.03,
            armL: { hand: [-60, 400], elbow: [-250, 330], ang: 0.2, curl: [0.7, 0.75, 0.8, 0.8], tcurl: 0.6 }, armR: { hand: [60, 410], elbow: [240, 340], ang: Math.PI - 0.2, curl: [0.7, 0.75, 0.8, 0.8], tcurl: 0.6 } });
        azBouquet(ctx, 720, 930 + 0.88 * 380, 1.25, t);
    });
    ctx.save(); azPetals(ctx, t, 46, 61, ['#ffd8e0', '#ffffff', '#f4b8c8', '#fff0f4'], [-100, -300, W + 200, H + 400], { fall: 160, drift: 30, size: 9, a: 0.9 }); ctx.restore();
    glow(ctx, 540, 260, 700, '#fff0e0', 0.12);
}, { post: { grade: AZ_GR.rose, vig: 0.8, bloom: 0.22, grain: 0.09 }, name: 'P3 the wedding' });
function azBouquet(ctx, x, y, s, t) {
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    ctx.fillStyle = '#5a7a3a'; for (let k = 0; k < 9; k++) { const a = -Math.PI / 2 + (k - 4) * 0.35; ellipse(ctx, Math.cos(a) * 100, 20 + Math.sin(a) * 60, 40, 14, a); ctx.fill(); }
    ctx.fillStyle = '#8a9a5a'; ctx.fillRect(-18, 40, 36, 200); ctx.fillStyle = '#f6f0e4'; ctx.fillRect(-26, 60, 52, 40);
    const r = rngFrom(3); for (let k = 0; k < 13; k++) { const a = r() * TAU, R = r() * 80, px = Math.cos(a) * R, py = Math.sin(a) * R * 0.6 - 10, s_ = 26 + r() * 10, c = ['#ffffff', '#f8d8e0', '#f0c0cc', '#fff4f0'][k % 4];
        ctx.fillStyle = c; ellipse(ctx, px, py, s_, s_ * 0.9); ctx.fill(); ctx.strokeStyle = 'rgba(170,110,120,0.5)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(px, py, s_ * 0.55, 0.3, 4.6); ctx.stroke(); ctx.beginPath(); ctx.arc(px + 2, py, s_ * 0.25, 2, 6); ctx.stroke(); }
    ctx.restore();
}

// ---------------------------------------------------------------- 6.462 - 7.385 · P4 her baby: morning light through the curtains
shot(BB(3, 2), B_(4), (ctx, lt, t, dur) => {
    const cam = stCam([[0, { z: 1.0, x: 0, y: 0 }], [dur, { z: 1.07, x: -10, y: 10 }]], lt, t, 0.004);
    soft(ctx, 'p4bg', 4, x => layer(x, cam, 0.35, () => azNursery(x, t, { winX: 860 })));
    const rock = Math.sin(t * TAU / (BM.beat * 4)) * 0.03, n = azNote(t);
    const e = Object.assign({}, AZ_EX.tender, { yaw: -0.08, lookX: 0.1, lookY: 0.72, pitch: 0.1, roll: -0.05 + rock, smile: 0.55 + 0.05 * n, cheek: 0.5 });
    layer(ctx, cam, 1, () => {
        const F = { P: AZ_YOUNG, ex: e, Lt: AZ_LT.goldL, t, x: 520, y: 820, s: 1.2, twist: -0.1, lean: rock * 0.5,
            armL: { hand: [-40, 270], elbow: [-300, 380], ang: 0.2, curl: [0.4, 0.45, 0.5, 0.5], tcurl: 0.3 }, armR: { hand: [200, 230], elbow: [330, 400], ang: Math.PI + 0.3, curl: [0.3, 0.35, 0.4, 0.45], tcurl: 0.3 } };
        stFig(ctx, F);
        azBaby(ctx, 590 + rock * 200, 820 + 1.2 * 250, 1.6, -0.2 + rock, t, { smile: n });
    });
    glow(ctx, 860, 500, 700, '#ffe2b0', 0.3);
}, { post: { grade: AZ_GR.amber, vig: 0.8, bloom: 0.22, grain: 0.09 }, name: 'P4 her baby' });

// ---------------------------------------------------------------- captions (the narration's words)
function azCaptions() {
    cap(0.05, 1.86, ['SHE REMEMBERED', 'HER FIRST LOVE…'], ['FIRST', 'LOVE']);
    cap(1.98, 3.72, ['BUT FORGOT', 'HER OWN DAUGHTER.'], ['DAUGHTER']);
    cap(4.12, 7.22, ['A LIFETIME ONCE', 'FILLED WITH MEMORIES.'], ['MEMORIES']);
}
