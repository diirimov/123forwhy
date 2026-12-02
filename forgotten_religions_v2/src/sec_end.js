// ============================================================================
// ENDING (bars 28-31, 52.5-61.55 s): a museum at night. Visitors drift past three fragments — Cybele's crowned head,
// a broken Mithras relief, a scrap of Manichaean manuscript. On the beats the fragments remember: the ghosts of
// Marcus, Gaius and Shirin step out and dance together. Tag, then the button: the glass cracks, dust falls,
// and only the words remain.
// ============================================================================
'use strict';
const E1 = { a: SB(28), b: SB(32) + 2 };
const TAG = SB(31), BUTTON = (BM.events.button && BM.events.button[0] ? BM.events.button[0].t : ST(31, 8));
const MUSE = { x: 0.0, warm: '#ffe0b0', rim: '#fff0d0', k: 0.9, cool: '#05060e' };
function pedestal(ctx, x, y, w, h) {
    ctx.fillStyle = hgrad(ctx, x - w / 2, x + w / 2, [[0, '#3a3a44'], [0.5, '#22222a'], [1, '#101016']]); ctx.fillRect(x - w / 2, y - h, w, h);
    ctx.fillStyle = '#4a4a56'; ctx.fillRect(x - w / 2 - 10, y - h - 14, w + 20, 14); ctx.strokeStyle = INK; ctx.lineWidth = 2; ctx.strokeRect(x - w / 2, y - h, w, h);
    ctx.fillStyle = '#c8b890'; ctx.fillRect(x - 60, y - h * 0.6, 120, 40); ctx.fillStyle = '#3a3020'; ctx.fillRect(x - 46, y - h * 0.6 + 12, 92, 4); ctx.fillRect(x - 46, y - h * 0.6 + 22, 70, 4);
}
function spot(ctx, x, y0, y1, w, a) {      // ceiling spotlight cone
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    const g = ctx.createLinearGradient(0, y0, 0, y1); g.addColorStop(0, `rgba(255,236,200,${0.28 * a})`); g.addColorStop(1, `rgba(255,236,200,${0.04 * a})`);
    ctx.fillStyle = g; poly(ctx, [[x - 30, y0], [x + 30, y0], [x + w / 2, y1], [x - w / 2, y1]]); ctx.fill();
    ctx.restore(); glow(ctx, x, y1, w * 0.6, '#ffe8c0', 0.25 * a);
}
function cybeleHead(ctx, x, y, s, crack) {     // marble fragment: the crowned head
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    const m = () => { ctx.beginPath(); ctx.moveTo(-90, 0); ctx.bezierCurveTo(-100, -80, -90, -170, -60, -200); ctx.lineTo(60, -200); ctx.bezierCurveTo(90, -170, 100, -80, 80, -10); ctx.lineTo(40, 0); ctx.lineTo(20, -20); ctx.lineTo(-10, 0); ctx.closePath(); };
    inked(ctx, m, hgrad(ctx, -100, 100, [[0, '#f2ece0'], [1, '#8a8478']]), { lw: 3 });
    ctx.strokeStyle = '#6a645a'; ctx.lineWidth = 3; [-1, 1].forEach(sd => { ctx.beginPath(); ctx.moveTo(sd * 18, -120); ctx.quadraticCurveTo(sd * 36, -130, sd * 54, -120); ctx.stroke(); });
    ctx.beginPath(); ctx.moveTo(0, -116); ctx.lineTo(-6, -80); ctx.lineTo(6, -78); ctx.moveTo(-18, -54); ctx.quadraticCurveTo(0, -46, 18, -54); ctx.stroke();
    inked(ctx, () => { ctx.beginPath(); ctx.moveTo(-64, -200); ctx.lineTo(-70, -270); ctx.lineTo(30, -270); ctx.lineTo(20, -240); ctx.lineTo(50, -250); ctx.lineTo(64, -200); ctx.closePath(); }, '#cfc8b8', { lw: 3 });
    for (let i = 0; i < 3; i++) inkRect(ctx, -56 + i * 34, -296, 22, 30, '#c8c0b0', 2);
    if (crack > 0) cracks(ctx, 10, -150, crack, 5, 260, '#1a1410');
    ctx.restore();
}
function reliefFragment(ctx, x, y, s) {
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    ctx.beginPath(); ctx.moveTo(-200, 0); ctx.lineTo(-210, -260); ctx.lineTo(-90, -300); ctx.lineTo(40, -270); ctx.lineTo(120, -310); ctx.lineTo(210, -240); ctx.lineTo(190, 0); ctx.closePath(); ctx.save(); ctx.clip();
    ctx.fillStyle = '#9a8a78'; ctx.fillRect(-300, -400, 600, 500); ctx.globalAlpha = 0.55; tauroctony(ctx, 0, -150, 0.36, 0, 1); ctx.restore();
    ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.stroke(); ctx.restore();
}
function manuscriptScrap(ctx, x, y, s) {
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.rotate(-0.05);
    ctx.fillStyle = '#d8c49a'; ctx.beginPath(); ctx.moveTo(-150, -200); ctx.lineTo(130, -210); ctx.lineTo(150, -60); ctx.lineTo(120, 20); ctx.lineTo(-140, 10); ctx.lineTo(-160, -80); ctx.closePath(); ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 2.5; ctx.stroke();
    ctx.fillStyle = '#1e3a7a'; ctx.fillRect(-120, -180, 120, 90); ctx.strokeStyle = '#e0aa4c'; ctx.lineWidth = 4; ctx.strokeRect(-120, -180, 120, 90);
    ctx.fillStyle = '#f2e6c8'; for (let i = 0; i < 3; i++) { ellipse(ctx, -95 + i * 36, -150, 8, 9); ctx.fill(); ctx.fillRect(-102 + i * 36, -142, 14, 40); }
    ctx.strokeStyle = '#3a2010'; ctx.lineWidth = 2.5; for (let l = 0; l < 7; l++) { ctx.beginPath(); ctx.moveTo(20, -170 + l * 22); ctx.lineTo(110, -170 + l * 22); ctx.stroke(); ctx.beginPath(); ctx.moveTo(-120, -60 + l * 10); ctx.lineTo(100, -60 + l * 10); ctx.stroke(); }
    ctx.restore();
}
function ghost(ctx, draw, a) { if (a <= 0.01) return; ctx.save(); ctx.globalAlpha = a; draw(); ctx.restore(); }
shot(E1.a, E1.b, (ctx, lt, t) => {
    const remember = SB(30), crack = easeOut(span(t, BUTTON, BUTTON + 0.25), 3);
    const z = 1.02 + span(t, E1.a, TAG) * 0.08;
    ctx.save(); ctx.translate(W / 2, H * 0.55); ctx.scale(z, z); ctx.translate(-W / 2, -H * 0.55);
    // the hall
    ctx.fillStyle = vgrad(ctx, 0, 1500, [[0, '#06060c'], [1, '#14141c']]); ctx.fillRect(-200, -200, 1500, 1800);
    for (let i = 0; i < 5; i++) { ctx.fillStyle = '#101018'; ctx.fillRect(-100 + i * 300, 200, 40, 1200); }
    ctx.fillStyle = '#5a2a22'; ctx.fillRect(-200, 360, 1500, 90); ctx.fillStyle = '#e0c890'; ctx.font = '700 44px Cinzel'; ctx.textAlign = 'center'; ctx.fillText('RELIGIONS OF THE ANCIENT WORLD', 540, 420);
    ctx.fillStyle = vgrad(ctx, 1400, 2000, [[0, '#2a2a34'], [1, '#0c0c12']]); ctx.fillRect(-200, 1400, 1500, 700);
    const exA = [[185, 1560, 'cy'], [540, 1500, 'mi'], [895, 1560, 'ma']];
    const flick = i => { const L = EVT('bellacc').filter(e => e >= E1.a); return clamp(accentList(L, t - i * 0.05, { antic: 0.0, decay: 0.2, dip: 0 })); };
    exA.forEach(([x, y, k], i) => {
        spot(ctx, x, 0, y - 300, 300, 1 - crack * 0.6);
        pedestal(ctx, x, y, 240, 300);
        if (k === 'cy') cybeleHead(ctx, x, y - 314, 0.95, crack);
        if (k === 'mi') reliefFragment(ctx, x, y - 314, 0.72);
        if (k === 'ma') manuscriptScrap(ctx, x, y - 330, 0.85);
        // the fragment remembers: a glimpse of its past flickers above it on the bell accents
        const fl = flick(i) * (1 - span(t, remember - 0.2, remember)) * (1 - crack);
        if (fl > 0.02) glow(ctx, x, y - 520, 260, ['#ffb060', '#ff7050', '#fff2b0'][i], 0.6 * fl);
        // glass case
        ctx.strokeStyle = `rgba(200,220,255,${0.25})`; ctx.lineWidth = 3; ctx.strokeRect(x - 150, y - 660, 300, 346); ctx.fillStyle = 'rgba(180,200,255,0.04)'; ctx.fillRect(x - 150, y - 660, 300, 346);
        ctx.strokeStyle = 'rgba(255,255,255,0.18)'; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(x - 90, y - 700); ctx.lineTo(x - 40, y - 600); ctx.stroke();
    });
    // visitors drifting past in silhouette
    const VIS = [[0, 1, -260, 90, 1980, 1.1], [1, -1, 1300, 70, 2000, 1.15]];
    VIS.forEach(([i, dir, x0, v, y, s]) => { const P = persona(3000 + i), X = u => x0 + dir * v * (u - E1.a);
        fig(ctx, HEAR[(i * 4 + 1) % 16], u => { const p = walker(Math.min(u, TAG), P, { X, y, s, t0: E1.a, step: 0.62 }); p.sil = '#05050a'; return p; }, Math.min(t, TAG + 0.3)); });
    // the ghosts: Marcus, Gaius and Shirin step out of the past and dance together (bars 30-31)
    const gA = span(t, remember, remember + 0.4) * (1 - span(t, BUTTON, BUTTON + 0.12));
    if (gA > 0) {
        const G = [[MARCUS, MP, 260, 'vArms'], [GAIUS, GP, 540, 'clap'], [SHIRIN, SP_, 820, 'sway']];
        const freeze = t > TAG ? TAG + (t - TAG) * 0.05 : t;
        G.forEach(([ch, P, x, mv], i) => ghost(ctx, () => {
            glow(ctx, x, 1300, 320, ['#ffb060', '#ff7050', '#fff2b0'][i], 0.5);
            fig(ctx, ch, u => { const p = dancer(freeze, Object.assign({}, P, { energy: 1.1 }), { move: t > TAG ? 'vArms' : mv, x, y: 1760, s: 0.88, light: { ...MUSE, warm: '#ffd090', rim: ['#ffb060', '#ff8060', '#fff2b0'][i] } }); p.smile = 0.9; return p; }, t);
        }, gA * 0.85));
    }
    dustMotes(ctx, t, 50, [0, 0, W, H], '#e8e0d0', 13, 0.35);
    ctx.restore();
    // the button: the glass cracks, dust falls, the image drains to stone grey
    if (crack > 0) {
        grade(ctx, '#8a8a8a', crack * 0.7, 'saturation');
        cracks(ctx, 540, 900, crack, 11, 900, 'rgba(240,240,255,0.9)');
        debris(ctx, t, BUTTON, 540, 900, 60, 7, '#c8c0b0');
        flash(ctx, (1 - span(t, BUTTON, BUTTON + 0.18)) * 0.7);
    }
    grade(ctx, '#000', span(t, BUTTON + 0.4, BUTTON + 1.2) * 0.55, 'source-over');
    // the final loop: in the last 0.35 s the opening image returns, so the film can loop
    const loopK = span(t, E1.b - 0.4, E1.b);
    if (loopK > 0) { ctx.save(); ctx.globalAlpha = loopK; borrow(SB(8), SB(8) + 0.05, ctx, t); ctx.restore(); }
    vignette(ctx, 0.7);
});
cap(E1.a + 0.15, SB(30) - 0.1, ['Today, only fragments remain.'], ['fragments']);
cap(SB(30) + 0.05, TAG - 0.05, ['But once, they danced, feasted', 'and prayed to forgotten gods.'], ['forgotten', 'gods']);
title(BUTTON + 0.05, E1.b - 0.45, ['ONCE WORSHIPPED.', 'NOW ALMOST', 'FORGOTTEN.'], null, { y: 860, size: 96 });
