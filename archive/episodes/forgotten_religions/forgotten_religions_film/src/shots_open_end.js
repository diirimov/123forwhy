// ============================================================================
// OPENING HOOK (bars 0–1, 0–3.69 s) and ENDING (bars 28–33, 51.69–62.67 s)
// ============================================================================
'use strict';
// ---------------------------------------------------------------- the opening composition (also the loop target)
function openGoddess(ctx, t, lt, o = {}) {
    const cam = { x: 0, y: lerp(60, -20, easeOut(lt / 0.92, 2)), z: lerp(1.08, 1.0, easeOut(lt / 0.92, 3)) };
    withCam(ctx, cam, 0.2, () => duskSky(ctx, t, { sy: 1350, horizon: 1700, top: '#1a0408' }));
    withCam(ctx, cam, 0.7, () => {
        lion(ctx, 150, 1560, 0.85, false, t, 0.3 * bassP(t)); lion(ctx, 930, 1560, 0.85, true, t, 0.3 * bassP(t));
        cybeleStatue(ctx, 540, 1620, 0.92, t, { eye: 0.4 + 0.6 * noteOn('lead', t, 0.25) });
        brazier(ctx, 90, 1760, 1.0, t, 1, 3, 0.5 * kickP(t)); brazier(ctx, 990, 1760, 1.0, t, 1, 6, 0.5 * kickP(t));
    });
    // a ring of dancers at her feet, arms rising on each call note
    withCam(ctx, cam, 1, () => { for (let i = 0; i < 7; i++) { const x = 30 + i * 170, y = 1990 + (i % 2) * 60; fig(ctx, ROM[i + 3], tt => P(Object.assign(cyDance(tt, i, 1, i % 2 ? 0 : 2), { x, y, s: 0.92, light: LCY, sil: '#160307' })), t); } });
    godRays(ctx, 540, 380, 18, 1500, t, '#ffd08a', 0.14, Math.PI, 0, 4);
}
shot(0, SS(0, 8), (ctx, lt, t) => { openGoddess(ctx, t, lt); flash(ctx, 0.85 * Math.exp(-t / 0.12), '255,226,170'); });

// image 2: the secret underground temple; torches ignite on the echo notes
shot(SS(0, 8), SB(1), (ctx, lt, t) => {
    const ig = [8, 10, 11, 13, 14, 15].map(s => SS(0, s));
    const lit = ig.map(te => easeOut(clamp((t - te) / 0.1), 2));
    withCam(ctx, { x: 0, y: 0, z: 1.15 - 0.08 * lt }, 1, () => { miTemple(ctx, t, { lit, relief: 0.6, sky: 0.35 }); initiatesRow(ctx, t, lit.reduce((a, b) => a + b, 0) / 6); });
    ctx.fillStyle = `rgba(2,2,8,${0.6 * (1 - lit.reduce((a, b) => a + b, 0) / 6)})`; ctx.fillRect(0, 0, W, H);
});

// image 3: a human figure divided between radiant light and darkness; particles pour on each call note
function dividedHuman(ctx, t, lt, s = 1.75) {
    cosmosSplit(ctx, t, 1);
    ctx.save(); ctx.beginPath(); ctx.rect(0, 0, 540, H); ctx.clip(); luminousHuman(ctx, 540, 1500, s, t, 1, 0.6 * noteOn('lead', t, 0.2)); ctx.restore();
    ctx.save(); ctx.beginPath(); ctx.rect(540, 0, 540, H); ctx.clip(); ctx.filter = 'none';
    luminousHuman(ctx, 540, 1500, s, t, 0.15, 0);
    ctx.globalCompositeOperation = 'multiply'; ctx.fillStyle = '#3a1a6a'; ctx.fillRect(540, 0, 540, H); ctx.restore();
    ctx.strokeStyle = 'rgba(255,250,230,0.9)'; ctx.lineWidth = 3; ctx.beginPath(); for (let y = 200; y < 1900; y += 20) ctx.lineTo(540 + fbm(y * 0.01 + t * 4, 3) * 8, y); ctx.stroke();
    evTimes('lead').filter(te => te >= SB(1) - 0.01 && te < SB(2)).forEach((te, i) => lightMotes(ctx, t, { n: 22, seed: 700 + i, x: 470, y: 900, rx: 360, ry: 500, size: 3.5, color: '#ffe6a0', mode: 'burst', t0: te, speed: 1.6 }));
}
shot(SB(1), SS(1, 8), (ctx, lt, t) => { dividedHuman(ctx, t, lt); flash(ctx, 0.5 * Math.exp(-(t - SB(1)) / 0.1), '255,250,235'); });

// triptych: the three images snap together on the echo, then a whip push into Cybele
function triptych(ctx, t, ins, glowK = [0, 0, 0], o = {}) {
    fill(ctx, '#060408');
    const panels = [
        (c) => { c.save(); c.translate(-540, -960); openGoddess(c, t, 0.9); c.restore(); },
        (c) => { c.save(); c.translate(0, -60); c.scale(0.95, 0.95); tauroctony(c, 0, 0, t, 1); c.restore(); },
        (c) => { c.save(); c.translate(-540, -1300); dividedHuman(c, t, 0, 1.2); c.restore(); },
    ];
    [0, 1, 2].forEach(i => {
        const k = ins[i]; if (k <= 0) return;
        const y = 330 + i * 630, off = (1 - easeOut(k, 3)) * (i % 2 ? 1200 : -1200);
        ctx.save(); ctx.translate(540 + off, y); ctx.beginPath(); ctx.rect(-500, -290, 1000, 580); ctx.clip();
        ctx.save(); ctx.scale(0.55, 0.55); panels[i](ctx); ctx.restore();
        if (glowK[i] > 0) { ctx.fillStyle = `rgba(255,230,180,${0.25 * glowK[i]})`; ctx.globalCompositeOperation = 'lighter'; ctx.fillRect(-500, -290, 1000, 580); }
        ctx.restore();
        ctx.save(); ctx.translate(540 + off, y); ctx.strokeStyle = '#e8b452'; ctx.lineWidth = 5; ctx.strokeRect(-500, -290, 1000, 580); ctx.restore();
        if (o.labels) { ctx.save(); ctx.globalAlpha = k; ctx.fillStyle = '#f3e6cc'; ctx.font = '700 34px Cinzel'; ctx.textAlign = 'center'; ctx.lineWidth = 8; ctx.strokeStyle = 'rgba(0,0,0,0.85)'; const lab = ['CYBELE', 'MITHRAS', 'MANI'][i]; ctx.strokeText(lab, 540 + off, y + 260); ctx.fillText(lab, 540 + off, y + 260); ctx.restore(); }
    });
}
shot(SS(1, 8), SB(2), (ctx, lt, t) => {
    const ins = [SS(1, 8), SS(1, 10), SS(1, 13)].map(te => clamp((t - te) / 0.14));
    const wz = easeIn(span(t, SS(1, 14), SB(2)), 3);
    ctx.save(); ctx.translate(540, 330); ctx.scale(1 + wz * 2.6, 1 + wz * 2.6); ctx.translate(-540, -330);
    triptych(ctx, t, ins, [noteOn('bass', t, 0.15), noteOn('bass', t - 0.02, 0.15), noteOn('bass', t - 0.04, 0.15)]);
    ctx.restore();
    flash(ctx, 0.8 * wz * wz, '255,230,190');
});

// ---------------------------------------------------------------- ENDING
// E1 (bar 28): the lights of the religion go out region by region; manuscripts remain
const FADE_T = { rome: SS(28, 0), hippo: SS(28, 0), alex: SS(28, 4), ctes: SS(28, 4), merv: SS(28, 8), samar: SS(28, 8), turfan: SS(28, 12), changan: SS(28, 12), quanzhou: SS(28, 14) };
shot(SB(28), SB(29), (ctx, lt, t) => {
    const fade = {}, cities = {}; Object.keys(CITIES).forEach(k => { cities[k] = 1; fade[k] = easeOut(clamp((t - FADE_T[k]) / (k === 'quanzhou' ? 0.8 : 0.3)), 2); });
    historicalMap(ctx, t, { cities, routes: ROUTES.map(() => 1), fade });
    ctx.fillStyle = `rgba(10,4,20,${0.4 * easeIn(span(t, SS(28, 12), SB(29)), 2)})`; ctx.fillRect(0, 0, W, H);
    // manuscripts and paintings remain, drifting up where the lights died
    [[220, 1350, -0.12, SS(28, 4)], [540, 1450, 0.05, SS(28, 8)], [860, 1350, 0.14, SS(28, 12)]].forEach(([x, y, r, te], i) => manuscript(ctx, x, y - 30 * (t - te), 0.85, r, t, easeOut(clamp((t - te) / 0.3), 2), i + 4));
});
// E2 (bar 29): the three identities together, pulsing in turn on the call / echo
shot(SB(29), SB(30), (ctx, lt, t) => {
    const p = [SS(29, 0), SS(29, 4), SS(29, 8)].map(te => (t >= te ? Math.exp(-(t - te) / 0.3) : 0));
    const all = t >= SS(29, 12) ? Math.exp(-(t - SS(29, 12)) / 0.35) : 0;
    triptych(ctx, t, [1, 1, 1], [p[0] + all, p[1] + all, p[2] + all], { labels: true });
});
// E3–E5 (bars 30–32): the museum — the artifacts that survived; dust moves with the beats
function museum(ctx, t, camX, o = {}) {
    fill(ctx, '#07070c');
    const g = ctx.createLinearGradient(0, 1300, 0, H); g.addColorStop(0, '#16141c'); g.addColorStop(1, '#050508'); ctx.fillStyle = g; ctx.fillRect(-2000, 1300, 6000, 800);
    ctx.save(); ctx.translate(-camX, 0);
    // wall panels
    for (let i = -2; i < 8; i++) { ctx.fillStyle = i % 2 ? '#0e0d14' : '#11101a'; ctx.fillRect(i * 600, 0, 600, 1300); }
    const cases = [[0, 'cybele'], [700, 'relief'], [1400, 'ms'], [2100, 'cybele2']];
    cases.forEach(([x, kind], i) => {
        // spotlight cone
        ctx.save(); ctx.globalCompositeOperation = 'lighter'; const sg = ctx.createLinearGradient(x + 540, 0, x + 540, 1400); sg.addColorStop(0, 'rgba(255,236,200,0.22)'); sg.addColorStop(1, 'rgba(255,236,200,0)');
        ctx.fillStyle = sg; ctx.beginPath(); ctx.moveTo(x + 500, -10); ctx.lineTo(x + 580, -10); ctx.lineTo(x + 800, 1380); ctx.lineTo(x + 280, 1380); ctx.closePath(); ctx.fill(); ctx.restore();
        // plinth
        ctx.fillStyle = '#1c1a22'; ctx.fillRect(x + 360, 1100, 360, 420); ctx.fillStyle = '#2a2632'; ctx.fillRect(x + 340, 1080, 400, 30);
        // the artifact
        if (kind === 'cybele' || kind === 'cybele2') { ctx.save(); ctx.translate(x + 540, 1080); ctx.scale(0.36, 0.36); lion(ctx, -330, 0, 0.6, false, t); lion(ctx, 330, 0, 0.6, true, t); cybeleStatue(ctx, 0, 0, 0.62, t, { glow: 0.3 }); ctx.restore(); }
        else if (kind === 'relief') { ctx.save(); ctx.translate(x + 540, 830); ctx.scale(0.36, 0.36); tauroctony(ctx, 0, 0, t, 0.6); ctx.restore(); }
        else { manuscript(ctx, x + 540, 960, 0.9, 0.0, t, 1, 9); }
        // glass case with reflections
        ctx.strokeStyle = 'rgba(200,220,255,0.35)'; ctx.lineWidth = 3; ctx.strokeRect(x + 340, 640, 400, 440);
        ctx.fillStyle = 'rgba(200,220,255,0.05)'; ctx.fillRect(x + 340, 640, 400, 440);
        ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.strokeStyle = 'rgba(255,255,255,0.18)'; ctx.lineWidth = 18; ctx.beginPath(); ctx.moveTo(x + 380, 700); ctx.lineTo(x + 460, 640); ctx.stroke(); ctx.restore();
        // plaque
        ctx.fillStyle = '#c8a060'; ctx.fillRect(x + 470, 1180, 140, 40); ctx.fillStyle = '#1c1a22'; ctx.font = '700 16px Inter'; ctx.textAlign = 'center'; ctx.fillText(['CYBELE', 'MITHRAS', 'MANI', 'CYBELE'][i], x + 540, 1206);
    });
    ctx.restore();
    dustBeat(ctx, t, 140, [0, 100, W, 1300], 77, 0.9, '#ffe8c0');
}
shot(SB(30), SB(32), (ctx, lt, t) => {
    const camX = lerp(-300, 1400, easeInOut(lt / (SB(32) - SB(30)), 1.6));
    museum(ctx, t, camX);
});
cap(SB(31) + 0.1, END_T(), ['ONCE WORSHIPPED.', 'NOW ALMOST FORGOTTEN.'], ['FORGOTTEN'], { size: 70, wordTimes: [[SB(31) + 0.1, SS(31, 4)], [SB(32) + 0.02, SS(32, 3), SS(32, 6)]], y: 1300 });
function END_T() { return BM.duration - 0.1; }
// E5–E6 (bar 32 → end): push into the statuette, the FINAL HIT cracks the stone, and the image returns to the start (loop)
shot(SB(32), BM.duration + 1, (ctx, lt, t) => {
    const ft = evTimes('final_hit')[0] || SB(33);
    const push = easeInOut(span(t, SB(32), ft), 2);
    const sh = shake(t, 22 * (t >= ft ? Math.exp(-(t - ft) / 0.3) : 0), 9);
    ctx.save(); ctx.translate(540 + sh.x, 900 + sh.y); ctx.scale(lerp(1.0, 2.2, push), lerp(1.0, 2.2, push)); ctx.translate(-540, -900);
    museum(ctx, t, 2100);
    ctx.restore();
    if (t >= ft) {
        const k = easeOut(clamp((t - ft) / 0.25), 3);
        cracks(ctx, 540, 860, k, 7, 1100);
        debris(ctx, t, ft, 540, 860, 70, 13, '#8a7a60');
        dustBeat(ctx, t, 60, [100, 500, 980, 1400], 99, 1, '#fff0d0');
        // through the crack, the goddess returns (dissolve into the opening composition for the loop)
        const back = easeInOut(span(t, ft + 0.5, BM.duration - 0.05), 2);
        if (back > 0) { ctx.save(); ctx.globalAlpha = back; openGoddess(ctx, t, 0); ctx.restore(); }
        flash(ctx, 0.9 * Math.exp(-(t - ft) / 0.12), '255,236,200');
    }
});

// opening narration subtitles (split at the measured pause in the voice: 0.10–1.58 | 1.78–2.73)
cap(0.1, 1.6, ['Three forgotten religions'], ['forgotten'], { y: 1500, size: 76 });
cap(1.76, 3.35, ['of humanity.'], ['humanity'], { y: 1500, size: 76 });
