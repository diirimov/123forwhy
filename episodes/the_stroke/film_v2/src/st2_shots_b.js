// ============================================================================
// THE STROKE V2 · shots, act 2 (11.25 - 30 s): out of his pupil into the arteries; the clot lodges on 15.000 (the
// "wrong" section starts); brain cells beyond it flicker and go dark; then two full-screen stories told through
// motion: a clot (ischemic) and a bleed (hemorrhagic, the wall gives way on 26.25); pull out to the brain in his head
// as the siren light arrives. A small clock (top right) keeps running: help is on the way.
// ============================================================================
'use strict';
const ST2_CLOT_T = B_(8);                 // 15.000
const ST2_DIE0 = B_(8) + 0.15, ST2_DIE1 = B_(11) - 0.3;
const ST2_RUPT = B_(14);                  // 26.250: the wall gives way
function st2ClockA(t) { return smooth(span(t, 11.6, 12.0)) * (1 - smooth(span(t, 29.7, 30.0))); }

// ---------------------------------------------------------------- 11.25 - 15.0 · M1 the artery tree; the clot slides in
shot(B_(6), B_(8), (ctx, lt, t, dur) => {
    const cp = ST_CLOT_SEG.pts[0];
    const aim = (z, sy) => ({ x: cp[0] - W / 2, y: cp[1] - H / 2 - (sy - H / 2) / z, z });
    const k0 = { x: 0, y: 200, z: 1.0 }, k1 = aim(1.35, 760), k2 = aim(1.5, 760);
    const cam = stCam([[0, k0], [ST2_CLOT_T - B_(6) - 0.25, k1], [dur, k2]], lt, t, 0.008);
    stTissue(ctx, t, 'm1', {});
    layer(ctx, cam, 1, () => stArteries(ctx, t, { tClot: ST2_CLOT_T }));
    ttMedSpecks(ctx, t, 40, '#8ab4ff', 0.25, 7);
    // out of the pupil: the dark opens from the centre over the first 0.35 s
    const o = 1 - smooth(span(lt, 0, 0.35)); if (o > 0) { ctx.save(); ctx.fillStyle = `rgba(4,1,3,${o})`; ctx.beginPath(); ctx.rect(0, 0, W, H); ctx.arc(W / 2, 860, 1400 * (1 - o), 0, TAU, true); ctx.fill('evenodd'); ctx.restore(); }
    st2Clock(ctx, t, st2ClockA(t));
}, { post: { grade: ST_GR.cool, vig: 0.9, grain: 0.07 }, name: 'M1 the clot' });

// ---------------------------------------------------------------- 15.0 - 18.75 · M2 the brain cells beyond the clot
shot(B_(8), B_(10), (ctx, lt, t, dur) => {
    const cam = stCam([[0, { z: 1.08, x: 0, y: 0 }, t => easeOut(t, 3)], [0.3, { z: 1.0, x: 0, y: 0 }], [dur, { z: 1.14, x: 70, y: -50 }]], lt, t, 0.007);
    stTissue(ctx, t, 'm2', { c0: '#070b1c', c1: '#141c40', tone: '#2a3a8a', seed: 21 });
    soft(ctx, 'm2t', 3, x => layer(x, { x: cam.x * 0.5 + 150, y: cam.y * 0.5 - 380, z: 0.8 + (cam.z - 1) * 0.5 }, 1, () => { x.globalAlpha = 0.4; stArteries(x, t, { tClot: ST2_CLOT_T }); x.globalAlpha = 1; }));
    layer(ctx, cam, 1, () => stNeuronField(ctx, t, ST2_DIE0, ST2_DIE1));
    ttMedSpecks(ctx, t, 30, '#9ad0ff', 0.2, 11);
    flash(ctx, 0.2 * hit(t, ST2_CLOT_T, 0.02, 0.12), '255,80,80');
    st2Clock(ctx, t, st2ClockA(t));
}, { post: { grade: ST_GR.cool, vig: 0.9 }, name: 'M2 neurons' });
// ---------------------------------------------------------------- 18.75 - 20.625 · M2b the border: a dying cell beside a healthy one
shot(B_(10), B_(11), (ctx, lt, t, dur) => {
    const bx = W * 0.66 - 400, by = H * 0.42;
    const cam = stCam([[0, { z: 1.75, x: bx - W / 2, y: by - H / 2 + 120 }], [dur, { z: 1.95, x: bx - W / 2 + 30, y: by - H / 2 + 110 }]], lt, t, 0.007);
    stTissue(ctx, t, 'm2b', { c0: '#070b1c', c1: '#18204a', tone: '#2a3a8a', seed: 22 });
    layer(ctx, cam, 1, () => stNeuronField(ctx, t, ST2_DIE0, ST2_DIE1));
    ttMedSpecks(ctx, t, 26, '#9ad0ff', 0.22, 13);
    st2Clock(ctx, t, st2ClockA(t));
}, { post: { grade: ST_GR.cool, vig: 1 }, name: 'M2b the border' });

// ---------------------------------------------------------------- 20.625 - 24.375 · M3 full screen: a clot (ischemic)
shot(B_(11), B_(13), (ctx, lt, t, dur) => {
    const tc = B_(11) + 1.4;   // 22.03: lodges on the bar's beat 3 region
    const [x0, y0] = st2VPt(0.55);
    const cam = stCam([[0, { z: 1.0, x: -120, y: 120, r: -0.03 }], [1.6, { z: 1.12, x: (x0 - W / 2) * 0.5, y: (y0 - H / 2) * 0.3, r: -0.01 }], [dur, { z: 1.22, x: (x0 - W / 2) * 0.6 + 40, y: (y0 - H / 2) * 0.3 - 20, r: 0 }]], lt, t, 0.007);
    stTissue(ctx, t, 'm3', { c0: '#060a18', c1: '#101a3c', tone: '#2a3a8a', seed: 31 });
    layer(ctx, cam, 1, () => st2VesselScene(ctx, t, { kind: 'clot', tc, cs: 0.55 }));
    ttMedSpecks(ctx, t, 26, '#9ad0ff', 0.2, 17);
    flash(ctx, 0.18 * hit(t, tc, 0.02, 0.12), '120,170,255');
    st2MedLabel(ctx, t, B_(11) + 0.1, 'ISCHEMIC STROKE', 'a clot blocks blood flow', '#7ac8ff');
    st2Clock(ctx, t, st2ClockA(t));
}, { post: { grade: ST_GR.cool, vig: 0.85, grain: 0.07 }, name: 'M3 clot full screen' });

// ---------------------------------------------------------------- 24.375 - 28.125 · M4 full screen: a bleed (hemorrhagic)
shot(B_(13), B_(15), (ctx, lt, t, dur) => {
    // aim at the weak spot (keep it at (540, 760) on screen), push in until it gives way, then pull back to see the spread
    const [x0, y0] = st2VPt(0.5), a0 = st2VDir(0.5), P = [x0 + Math.sin(a0) * 260, y0 - Math.cos(a0) * 260];
    const aim = (z, sx, sy) => ({ x: P[0] - W / 2 - (sx - W / 2) / z, y: P[1] - H / 2 - (sy - H / 2) / z, z });
    const cam = stCam([[0, Object.assign(aim(1.2, 560, 760), { r: 0.03 })], [ST2_RUPT - B_(13), Object.assign(aim(1.42, 540, 760), { r: 0.02 })], [dur, Object.assign(aim(1.0, 600, 700), { r: 0 })]], lt, t, 0.007);
    const imp = hit(t, ST2_RUPT, 0.01, 0.18); cam.x += 12 * imp * Math.sin(t * 70); cam.y += 10 * imp;
    stTissue(ctx, t, 'm4', { c0: '#14060a', c1: '#2a0c16', tone: '#6a1a2a', seed: 41 });
    layer(ctx, cam, 1, () => st2VesselScene(ctx, t, { kind: 'bleed', tc: ST2_RUPT, cs: 0.5 }));
    ttMedSpecks(ctx, t, 22, '#ffb0a0', 0.16, 19);
    flash(ctx, 0.28 * hit(t, ST2_RUPT, 0.015, 0.14), '255,70,60');
    st2MedLabel(ctx, t, B_(13) + 0.1, 'HEMORRHAGIC STROKE', 'a weak vessel bursts and bleeds', '#ff7a6a');
    st2Clock(ctx, t, st2ClockA(t));
}, { post: { grade: 'rgba(140,20,40,0.16)', vig: 0.85, grain: 0.07 }, name: 'M4 bleed full screen' });

// ---------------------------------------------------------------- 28.125 - 30.0 · M5 pull out: the brain inside his head
// (profile silhouette); the starved area glows cold; at 29.3 the blue/red siren light sweeps across: they are here
shot(B_(15), B_(16), (ctx, lt, t, dur) => {
    const u = easeOut(span(t, B_(15), B_(15) + 1.2), 2.6);
    ctx.fillStyle = '#070912'; ctx.fillRect(0, 0, W, H);
    const s = lerp(2.4, 1.0, u), cx = W / 2 + 20, cy = 820;
    ctx.save(); ctx.translate(cx, cy); ctx.scale(s, s);
    // his head in profile, facing left: a dark silhouette with a rim light
    const head = () => { ctx.beginPath(); ctx.moveTo(-250, -120); ctx.bezierCurveTo(-270, -330, -60, -440, 120, -400); ctx.bezierCurveTo(330, -350, 380, -120, 330, 60); ctx.bezierCurveTo(310, 160, 250, 230, 230, 420); ctx.lineTo(-60, 440); ctx.lineTo(-70, 300); ctx.bezierCurveTo(-140, 300, -200, 290, -210, 230); ctx.lineTo(-216, 170); ctx.lineTo(-250, 150); ctx.lineTo(-226, 110); ctx.lineTo(-240, 70); ctx.bezierCurveTo(-270, 50, -300, 10, -280, -20); ctx.bezierCurveTo(-270, -60, -250, -80, -250, -120); ctx.closePath(); };
    ctx.fillStyle = '#121826'; head(); ctx.fill(); ctx.strokeStyle = 'rgba(140,180,255,0.55)'; ctx.lineWidth = 5 / s; head(); ctx.stroke();
    ctx.restore();
    st2Brain(ctx, cx + 20 * s, cy - 150 * s, 0.82 * s, t, { glow: 0.8, tint: '#c89aa6', rim: '#7aa4ff', zone: { x: -150, y: -110, r: 150, k: 0.9 + 0.1 * heartP(t), c: '#3a5aa0' } });
    const pz = [cx + (20 - 150 * 0.82) * s, cy + (-150 - 110 * 0.82) * s]; glow(ctx, pz[0], pz[1], 220 * s, '#5aa8ff', 0.35 * (0.6 + 0.4 * heartP(t)));
    // the siren light arrives (alternating blue / red sweeps from the right)
    const sir = smooth(span(t, 29.2, 29.7)); if (sir > 0) { const ph = Math.floor(t * 4) % 2, c = ph ? '255,60,60' : '60,110,255';
        ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = lg(ctx, W, 0, 0, 0, [[0, `rgba(${c},${0.45 * sir})`], [0.6, `rgba(${c},${0.1 * sir})`], [1, `rgba(${c},0)`]]); ctx.fillRect(0, 0, W, H); ctx.restore(); }
    st2Clock(ctx, t, st2ClockA(t));
}, { post: { grade: ST_GR.night, vig: 0.9 }, name: 'M5 the brain in his head' });
