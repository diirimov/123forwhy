// ============================================================================
// PART C · 30.435 – 44.348 s : the dark section. Hallucinations; he wants water but cannot swallow;
// the two SPASM STOPS (36.957–37.391, 43.478–44.348) are frozen frames where only the drops move.
// Music: gong + deep plunk 30.435, shiver trill 33.044, plunk 33.913, angsel 35.0, stop 1, slam + plunk 37.391,
// choke + shiver 40.0, plunk 40.87, angsel 41.957, stop 2 (only drops).
// ============================================================================
'use strict';
const HP_DARK = { lampX: 180, lampY: 1200, winX: 820, winY: 420 };
// ---------------------------------------------------------------- 30.435 – 32.174  DARK: the room breathes and bends (plunk); he is curled on the floor in the corner
shot(30.435, 32.174, (ctx, tl, t) => {
    const pl = decayFrom('plunk', t, 0.5), br = 0.25 + 0.2 * Math.sin((t - 30.435) / BAR * TAU * 2);
    const c = hpCam([[0, { x: 0, y: 0, z: 1.12 }], [1.739, { x: 0, y: 0, z: 1.0 }]], tl, t, { drift: 5, punch: 0.06 });
    setRoom(ctx, t, c, Object.assign({}, HP_DARK, { lamp: 0.8 }));
    L(ctx, c, 1.0, () => {
        // his long shadow on the woven wall (the lamp is low on the left)
        ctx.save(); ctx.globalAlpha = 0.55; ctx.translate(760, 1200); ctx.scale(1.9, 1.5); ctx.transform(1, 0, -0.35, 1, 0, 0);
        hpVillager(ctx, 0, 0, 520, t, { sil: '#000', male: true, rigFace: false, walk: null }); ctx.restore();
        const P = hpSick(0.85);
        face(ctx, 560, 1000, 1.05, P, { browIn: 1, browUp: 0.8, wide: 0.6, lookX: -0.6, lookY: -0.3, sweat: 1, jaw: 0.1, frown: 0.8, press: 0.2, pitch: 0.25, roll: -0.12, breath: Math.sin(t * 6) * 0.6, tear: 0.4 }, HL.lamp, t);
        // knees drawn up in front of him (sarong), arms around them
        // V4: two knees drawn up under the sarong (each a rounded form with shading and folds), forearms in sleeves wrapped
        // round them, the hands gripping his own arms; everything trembles a little on the breath
        const kb = Math.sin(t * 6) * 4;
        for (const [kx, ky, r] of [[430, 1560, 210], [690, 1580, 220]]) {
            const kp = () => { ctx.beginPath(); ctx.moveTo(kx - r, 1990); ctx.lineTo(kx - r, ky + kb); ctx.bezierCurveTo(kx - r, ky - r * 0.95 + kb, kx + r, ky - r * 0.95 + kb, kx + r, ky + kb); ctx.lineTo(kx + r, 1990); ctx.closePath(); };
            kp(); ctx.fillStyle = hpPat(ctx, 'batik', 1.6); ctx.fill();
            ctx.save(); kp(); ctx.clip(); ctx.fillStyle = rg(ctx, kx - r * 0.3, ky - r * 0.5, 20, r * 1.6, [[0, 'rgba(255,190,120,0.16)'], [0.5, 'rgba(0,0,0,0.15)'], [1, 'rgba(0,0,0,0.6)']]); ctx.fillRect(kx - r, ky - r, 2 * r, 2000 - ky + r);
            ctx.strokeStyle = 'rgba(0,0,0,0.4)'; ctx.lineWidth = 7; for (const d of [-0.5, 0.1, 0.6]) { ctx.beginPath(); ctx.moveTo(kx + d * r, ky - r * 0.5); ctx.quadraticCurveTo(kx + d * r * 1.2, ky + 80, kx + d * r * 0.9, 1990); ctx.stroke(); } ctx.restore();
            kp(); ctx.strokeStyle = 'rgba(20,10,10,0.8)'; ctx.lineWidth = 4; ctx.stroke();
        }
        // forearms across the knees (sleeves from the elbows at the frame sides), hands gripping the opposite forearm
        hand(ctx, 535, 1650 + kb, 0.9, 2.2, -1, P.skin, HL.lamp, { curl: 0.8, armLen: 430, sleeveFrom: 170, sleeveW: 56, flare: 1.12 });
        hand(ctx, 600, 1665 + kb, 0.9, -2.25, 1, P.skin, HL.lamp, { curl: 0.85, armLen: 430, sleeveFrom: 170, sleeveW: 56, flare: 1.12 });
    });
    hpBulge(ctx, 0.3 * br + 0.9 * pl, 540, 900);
    hpWarp(ctx, t, 0.3 + pl, 0.004, 20, 2);
    impactBloom(ctx, t, 30.435, '#5060ff', 0.3, 0.5);
}, { post: { grade: 'rgba(50,40,160,0.24)', vig: 1.0 } });

// ---------------------------------------------------------------- 32.174 – 33.913  his shadow on the wall becomes a dog; the jaw opens; it shivers on the trill (33.044)
shot(32.174, 33.913, (ctx, tl, t) => {
    const m = easeInOut(span(t, 32.3, 33.0), 2), sv = t > 33.044 ? 1 : 0;
    const c = hpCam([[0, { x: 0, y: -40, z: 1.0 }], [1.739, { x: 40, y: -80, z: 1.15 }]], tl, t, { drift: 4 });
    setRoom(ctx, t, c, Object.assign({}, HP_DARK, { lamp: 1.3, lampX: 120 }));
    L(ctx, c, 0.9, () => {
        const sh = sv ? shake(t, 14, 7, 30) : { x: 0, y: 0 };
        ctx.save(); ctx.globalAlpha = 0.92; ctx.translate(sh.x, sh.y);
        // the human shadow fades as the dog's grows out of it (head first)
        ctx.save(); ctx.globalAlpha *= 1 - m; ctx.translate(620, 1450); ctx.scale(1.7, 1.6); hpVillager(ctx, 0, 0, 600, t, { sil: '#000', male: true, rigFace: false }); ctx.restore();
        ctx.save(); ctx.globalAlpha *= m; hpDog(ctx, 520, 1500, 2.2 * (0.8 + 0.2 * m), t, { sil: '#000', dir: -1, head: -0.1, jaw: 0.3 + 0.5 * decayFrom('clap', t, 0.2) + 0.3 * sv, snarl: 0, ears: 1, moving: 0, phase: 0.25, tail: 0.2 }); ctx.restore();
        ctx.restore();
    });
    // he, in the right foreground, back to us, turns his head to see it
    L(ctx, c, 1.25, () => { face(ctx, 900, 1450, 1.6, hpSick(0.85), { yaw: -0.5, lookX: -1, browIn: 1, browUp: 1, wide: 1, sweat: 1, jaw: 0.3 * m, roll: 0.05 }, HL.lamp, t); });
    if (sv) hpDouble(ctx, 0.8 * (0.5 + 0.5 * Math.sin(t * 60)), 18, 4, 0.4);
}, { post: { grade: 'rgba(50,40,160,0.24)', vig: 1.0 } });

// ---------------------------------------------------------------- 33.913 – 35.652  PLUNK: his wife comes in; to him her face stretches and warps; ANGSEL (35.0, 35.326) snaps it back
shot(33.913, 35.652, (ctx, tl, t) => {
    const back = pulses([35.0, 35.326], t, 0.25, 0.02), dist = (t < 35.0 ? easeInOut(span(t, 33.913, 34.6), 2) : Math.max(0, 1 - (t - 35.0) / 0.4)) * (1 - 0.6 * back);
    const c = hpCam([[0, { x: 0, y: 0, z: 1.0 }], [1.739, { x: 0, y: 0, z: 1.12 }]], tl, t, { drift: 4, impact: 0.05 });
    setRoom(ctx, t, c, Object.assign({}, HP_DARK, { lamp: 0.9 })); hpBlurAll(ctx, 6);
    L(ctx, c, 1.0, () => {
        // V4: the distortion is a fever's, not a cartoon's: a slow lean and a slight asymmetric stretch (no rubber
        // face), the eyes sinking into shadow, the light coming from below, the mouth falling open; the face never
        // smiles. The ANGSEL snaps it back.
        ctx.save(); ctx.translate(540, 900); ctx.transform(1 - 0.05 * dist, 0.04 * dist * Math.sin(t * 1.7), -0.1 * dist, 1 + 0.16 * dist, 0, 0); ctx.rotate(Math.sin(t * 1.9) * 0.035 * dist); ctx.translate(-540, -900);
        const P = Object.assign({}, HP.wife, { eyeS: 1.04 + 0.1 * dist });
        face(ctx, 540, 760, 1.3, P, { browIn: 0.9, browUp: 0.7 + 0.2 * dist, wide: 0.3 + 0.5 * dist, jaw: 0.1 + 0.45 * dist, frown: 0.6 * dist, smile: 0, press: 0, lookX: 0.1 - 0.15 * dist, lookY: 0.1 + 0.2 * dist, blink: 0, asym: 0.5 * dist }, HL.lampR, t);
        // the eye sockets fall into shadow and the light comes from beneath (multiply, so the face stays the same face)
        ctx.save(); ctx.globalCompositeOperation = 'multiply';
        for (const sd of [-1, 1]) { ctx.fillStyle = rg(ctx, 540 + sd * 92, 750, 30, 105, [[0, `rgba(30,20,60,${0.55 * dist})`], [0.55, `rgba(60,50,100,${0.35 * dist})`], [1, "rgba(255,255,255,0)"]]); ctx.fillRect(540 + sd * 92 - 110, 640, 220, 220); }
        ctx.fillStyle = lg(ctx, 0, 450, 0, 1000, [[0, `rgba(30,25,70,${0.75 * dist})`], [0.6, `rgba(120,110,170,${0.3 * dist})`], [1, 'rgba(255,255,255,0)']]); ctx.fillRect(200, 380, 680, 640);
        ctx.restore();
        
        ctx.restore();
    });
    hpWarp(ctx, t, dist * 1.2, 0.01, 26, 6); hpDouble(ctx, dist, 24, 0, 0.35);
    impactBloom(ctx, t, 33.913, '#6070ff', 0.25, 0.4);
}, { post: { grade: 'rgba(60,40,150,0.22)', vig: 1.0 } });

// ---------------------------------------------------------------- 35.652 – 37.391  she gives him a cup of water; he is desperate for it; brings it to his lips ... SPASM STOP 1 (frozen)
function drinkScene(ctx, t, td, o = {}) {
    // td: the time the pose is taken from (the stop freezes td while t keeps running for the drops)
    const u = easeInOut(span(td, 35.75, 36.9), 2);
    const c = { x: 0, y: 0, z: 1.0 + 0.18 * u + (o.zoom || 0), r: 0 }; const d = drift(td, 3, 5); c.x += d.x; c.y += d.y;
    setRoom(ctx, td, c, Object.assign({}, HP_DARK, { lamp: 1 })); hpBlurAll(ctx, 7);
    const P = hpSick(0.9);
    L(ctx, c, 1.0, () => {
        const ex = { yaw: 0.25, browIn: 1, browUp: 0.6 + 0.4 * u, wide: 0.5 + 0.4 * u, lookX: 0.3, lookY: 0.5 - 0.5 * u, sweat: 1, jaw: 0.3 * (1 - u) + 0.08, flare: 0.3, spasm: 0.3 + 0.7 * u, pitch: -0.1 * u, breath: Math.sin(td * 9) * 0.5, lip: 0.5 };
        face(ctx, 470, 740, 1.4, P, ex, HL.lamp, td);
        // cracked dry lips
        ctx.strokeStyle = 'rgba(90,40,30,0.6)'; ctx.lineWidth = 2; for (let k = 0; k < 5; k++) { ctx.beginPath(); ctx.moveTo(500 + k * 18, 935); ctx.lineTo(503 + k * 18, 950); ctx.stroke(); }
        // the cup: from her hand (lower left) into his (it rises to his mouth)
        const gx = lerp(300, 650, u), gy = lerp(1500, 1110, u), tilt = -0.3 * u, tr = tremor(td, 2 + 2 * u, 9);
        ctx.save(); ctx.translate(gx + tr.x, gy + tr.y); ctx.rotate(tilt); ctx.translate(-gx, -gy);
        hpGripHand(ctx, gx, gy - 120, 220, 1.1, P.skin, HL.lamp, 'back', { flip: true, armRot: -0.5 });
        hpGlass(ctx, gx, gy, 220, 330, { level: 0.7, t: td, tilt: -tilt, tremble: 2 + 3 * u, lx: -1 });
        hpGripHand(ctx, gx, gy - 120, 220, 1.1, P.skin, HL.lamp, 'front', { flip: true, armRot: -0.5 });
        ctx.restore();
        // her hands letting go (bottom left), fingers together
        // V4: her hand supports the cup's base as she passes it, then drops away out of frame (no floating hand)
        const hu = easeIn(clamp(u / 0.4), 2), hx = gx - 30 - 120 * hu, hy = gy + 60 + 760 * hu;
        if (hy < 2150) hand(ctx, hx, hy, 1.0, 0.35 - 0.3 * hu, -1, HP.wife.skin, HL.lamp, { curl: 0.45, spread: 0, armLen: 520, sleeveFrom: 150, sleeveW: 58, flare: 1.15 });
    });
}
shot(35.652, 36.957, (ctx, tl, t) => { drinkScene(ctx, t, t); hpCutFlash(ctx, tl, '120,140,255', 0.25); }, { post: { grade: 'rgba(60,50,140,0.2)', vig: 1.0 } });
shot(36.957, 37.391, (ctx, tl, t) => {
    // the freeze: last frame held, punch-in on a heartbeat, desaturated red; his throat outlined, locked
    const hb = Math.exp(-((t - 36.957) % 0.2174) / 0.06);
    drinkScene(ctx, t, 36.95, { zoom: 0.06 + 0.02 * hb });
    hpFreezeLook(ctx, 0.85, 'rgba(200,40,40,0.35)');
    ctx.save(); ctx.strokeStyle = `rgba(255,80,60,${0.7 + 0.3 * hb})`; ctx.lineWidth = 6; ctx.setLineDash([16, 10]);
    ctx.beginPath(); ctx.ellipse(500, 1080, 120, 150, 0, 0, TAU); ctx.stroke(); ctx.setLineDash([]); ctx.restore();
    // the stuttering drops are the only things that move
    for (const e of evsIn('spasm_drop', 36.9, t + 0.01)) { const u = t - e.t; hpDrop(ctx, 640 + hash(e.t * 9) * 80, 1170 + u * u * 2400, 9, 1, clamp(1 - u * 3)); }
    flash(ctx, 0.25 * hb, '255,255,255');
}, { post: { grade: 'rgba(140,20,30,0.22)', vig: 1.1, grain: 0.1 } });

// ---------------------------------------------------------------- 37.391 – 39.130  SLAM: the spasm throws his head back; the cup flies; water bursts on the plunk
shot(37.391, 39.13, (ctx, tl, t) => {
    const e0 = t - 37.391, sp = Math.exp(-e0 / 0.35), hit = Math.exp(-e0 / 0.12);
    const c = hpCam([[0, { x: 0, y: -40, z: 1.25 }], [1.739, { x: 0, y: 0, z: 1.08 }]], tl, t, { drift: 4, shake: 18 * sp }); c.r = shake(t, 1, 3, 20).r * 30 * sp;
    setRoom(ctx, t, c, Object.assign({}, HP_DARK, { lamp: 1 })); hpBlurAll(ctx, 6);
    const P = hpSick(0.9);
    L(ctx, c, 1.0, () => {
        const jerk = pulses([37.391, 37.826, 38.261, 38.696], t, 0.14, 0.02);
        face(ctx, 470 - 30 * hit, 760 - 60 * hit, 1.4, P, { yaw: 0.2, browIn: 1, browUp: 1, wide: 1, open: 1.3, jaw: 0.55 + 0.25 * jerk, spasm: 1, swallow: jerk, pitch: -1.0 * sp - 0.4 * jerk, roll: -0.15 * sp, flare: 0.5, shoulders: 0.8 * sp + 0.5 * jerk, sweat: 1, tear: 0.6, lookY: -0.3 }, HL.lamp, t);
        // the cup tumbles out of frame, spilling, and the water explodes upward in the lamp light
        const cu = e0, cx = 650 + 900 * cu, cy = 1110 - 600 * cu + 1800 * cu * cu, cr = cu * 9;
        if (cy < 2300) { ctx.save(); ctx.translate(cx, cy); ctx.rotate(cr); ctx.translate(-cx, -cy); hpGlass(ctx, cx, cy, 220, 330, { level: 0.25, t, tilt: 0, lx: -1 }); ctx.restore(); }
        hpSplash(ctx, 620, 1000, t, 37.391, 3.0, 4, { n: 40, power: 1.3, spread: 3.2, dur: 1.2 });
        hpSpill(ctx, 650, 960, 500, -900, t, 37.391, 37.5, 1.6, 5);
    });
    impactBloom(ctx, t, 37.391, '#ffffff', 0.5, 0.2);
}, { post: { grade: 'rgba(60,50,140,0.2)', vig: 1.0 } });

// ---------------------------------------------------------------- 39.130 – 40.000  on the floor, choking; she holds him (two shot)
shot(39.13, 40.0, (ctx, tl, t) => {
    const c = hpCam([[0, { x: 0, y: 0, z: 1.0 }], [0.87, { x: -20, y: 0, z: 1.06 }]], tl, t, { drift: 4 });
    setRoom(ctx, t, { x: c.x, y: c.y + 300, z: c.z, r: 0 }, Object.assign({}, HP_DARK, { lamp: 1 })); hpBlurAll(ctx, 5);
    L(ctx, c, 1.0, () => {
        const ch = pulses(evsIn('kick', 39.0, 40.1), t, 0.1, 0.02);
        // V3: both heads higher so the caption sits below his chin; the hands belong to sleeved arms
        face(ctx, 330, 560, 1.05, HP.wife, { yaw: 0.3, lookX: 0.8, lookY: 0.4, browIn: 1, browUp: 0.9, jaw: 0.3, tear: 0.8, stream: 0.6, blink: 0 }, HL.lampR, t);
        { const kb = HP.wife.kebaya || '#e8eef2', el = [100, 1430], wr = [285, 1165];
          ctx.fillStyle = lg(ctx, el[0] - 60, 0, el[0] + 60, 0, [[0, shade(kb, 0.35)], [0.6, kb], [1, shade(kb, 0.2)]]); tube(ctx, el[0], el[1], wr[0], wr[1], 64, 48, 4); ctx.fill(); ctx.strokeStyle = 'rgba(20,10,10,0.7)'; ctx.lineWidth = 3.5; ctx.stroke();
          ctx.strokeStyle = 'rgba(0,0,0,0.18)'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(el[0] + 20, el[1] - 30); ctx.quadraticCurveTo(200, 1300, wr[0] - 10, wr[1] + 20); ctx.stroke(); }
        face(ctx, 700, 820, 1.15, hpSick(0.95), { yaw: -0.2, roll: 0.25, browIn: 1, browUp: 1, wide: 0.9, jaw: 0.6 + 0.2 * ch, spasm: 1, swallow: ch, pitch: -0.5 - 0.3 * ch, sweat: 1, tear: 0.6 }, HL.lamp, t);
        // his hand clutching the collar below the jaw (knuckles tighten on the kicks); hers resting on his shoulder
        hpHandS(ctx, 650 + 6 * ch, 1235, 1.1, -0.22, 1, hpSick(0.95).skin, HL.lamp, { curl: 0.62 + 0.15 * ch, spread: 0, armLen: 560, sleeve: HP.made.shirt, sleeveFrom: 110, sleeveW: 60 });
        // V4: her arm comes from her own shoulder: the upper arm down to the elbow, the forearm across his chest, the
        // hand on his far shoulder (V3's arm entered from the frame edge)
        // her hand on his shoulder (its forearm runs behind him, drawn before his body)
        hand(ctx, 300, 1170, 0.95, 2.3, -1, HP.wife.skin, HL.lampR, { curl: 0.22, spread: 0, arm: false });
    });
}, { post: { grade: 'rgba(60,50,140,0.2)', vig: 1.0 } });

// ---------------------------------------------------------------- 40.000 – 40.870  CHOKE + shiver: ECU throat, the muscles lock in tremor (F–E trill)
shot(40.0, 40.87, (ctx, tl, t) => {
    const tr = shake(t, 6 + 6 * (t > 40.0 ? 1 : 0), 5, 26);
    fill(ctx, '#0c0608');
    const P = hpSick(0.95);
    ctx.save(); ctx.translate(tr.x, tr.y);
    // the face from the chin down: throat, the Adam's apple jumping, hand clawing the collar
    face(ctx, 540, -120, 2.8, P, { pitch: -0.8, jaw: 0.6, spasm: 1, swallow: 0.5 + 0.5 * Math.sin(t * 50), sweat: 1, shoulders: 0.6 }, HL.lamp, t);
    // V3: his fist clenched in the shirt at the collar (fabric bunched under the knuckles), the arm in its sleeve
    ctx.strokeStyle = 'rgba(80,70,60,0.45)'; ctx.lineWidth = 5; for (let k = 0; k < 4; k++) { ctx.beginPath(); ctx.moveTo(560 + k * 40, 1040 + k * 6); ctx.quadraticCurveTo(640 + k * 20, 1130, 600 + k * 50, 1260); ctx.stroke(); }
    hpFist(ctx, 650, 1120, 2.5, -0.35 + 0.03 * Math.sin(t * 40), P.skin);
    ctx.restore();
    hpDouble(ctx, 0.6, 10, 4, 0.3);
}, { post: { grade: 'rgba(120,30,40,0.22)', vig: 1.1 } });

// ---------------------------------------------------------------- 40.870 – 41.957  PLUNK: one drop leaves the table's edge and falls into the spilled water; his reflection breaks
shot(40.87, 41.957, (ctx, tl, t) => {
    const c = hpCam([[0, { x: 0, y: 0, z: 1.0 }], [1.087, { x: 0, y: 40, z: 1.12 }]], tl, t, { drift: 2 });
    fill(ctx, '#0a0608');
    L(ctx, c, 1.0, () => {
        // floor boards, a wide puddle holding his face (upside down, wavering)
        ctx.fillStyle = vgr(ctx, 700, 1920, [[0, '#2a1a10'], [1, '#100806']]); ctx.fillRect(-200, 700, W + 400, 1400);
        ctx.strokeStyle = 'rgba(0,0,0,0.5)'; ctx.lineWidth = 5; for (let k = 0; k < 9; k++) { ctx.beginPath(); ctx.moveTo(-300 + k * 200, 700); ctx.lineTo(-800 + k * 320, 1920); ctx.stroke(); }
        hpPuddle(ctx, 540, 1250, 470, 150, t, [{ t: 40.87, x: 540, y: 1220, R: 420 }], { c0: 'rgba(60,50,80,0.75)', c1: 'rgba(20,16,26,0.85)', reflect: (x) => {
            x.save(); x.translate(540, 1240); x.scale(1, -0.55); const wob = Math.exp(-(t - 40.87) / 0.6); x.translate(Math.sin(t * 20) * 20 * wob, 0);
            face(x, 0, -60, 0.9, hpSick(0.95), { browIn: 1, browUp: 1, wide: 1, jaw: 0.4, sweat: 1 }, HL.lamp, t, { bust: false }); x.restore();
            x.fillStyle = 'rgba(40,30,60,0.35)'; x.fillRect(0, 1000, W, 500); } });
        // the table edge at the top with the drop hanging, falling, landing on the plunk
        ctx.fillStyle = '#3a2414'; ctx.fillRect(-100, 0, W + 200, 260); ctx.fillStyle = '#1a0e06'; ctx.fillRect(-100, 250, W + 200, 20);
        hpFallingDrop(ctx, 540, 270, 1220, t, 40.87 + 0.42, 2.2, { squash: 0.3 });
        ctx.fillStyle = 'rgba(200,230,255,0.8)'; if (t < 40.87 + 0.1) { hpDrop(ctx, 540, 280 + 900 * Math.max(0, t - 40.87) ** 2, 18, 1.2, 1); }
        hpSplash(ctx, 540, 1220, t, 40.87, 2.2, 3, { n: 18 });
    });
}, { post: { grade: 'rgba(60,50,140,0.22)', vig: 1.0 } });

// ---------------------------------------------------------------- 41.957 – 43.478  a bowl of water on the floor: he crawls back from it; ANGSEL — he flinches away twice
shot(41.957, 43.478, (ctx, tl, t) => {
    const fl = pulses([41.957, 42.283], t, 0.18, 0.02), away = easeOut(span(t, 41.957, 43.3), 2);
    const c = hpCam([[0, { x: 0, y: 0, z: 1.0 }], [1.52, { x: 0, y: 0, z: 1.1 }]], tl, t, { drift: 3, impact: 0.05 });
    setRoom(ctx, t, { x: c.x, y: c.y + 420, z: c.z, r: 0 }, Object.assign({}, HP_DARK, { lamp: 0.9 })); hpBlurAll(ctx, 5);
    L(ctx, c, 1.0, () => {
        ctx.fillStyle = vgr(ctx, 1150, 1920, [[0, '#2a1a10'], [1, '#100806']]); ctx.fillRect(-200, 1150, W + 400, 900);
        face(ctx, 560 + 120 * away, 640 - 60 * away + 40 * fl, 1.05, hpSick(0.95), { yaw: -0.15 - 0.3 * fl, lookX: -0.3, lookY: 0.8, browIn: 1, browUp: 1, wide: 1, jaw: 0.4, spasm: 0.6 + 0.4 * fl, pitch: 0.2 - 0.6 * fl, roll: 0.1 * fl, sweat: 1 }, HL.lamp, t);
        // V4: the bowl stands on a low wooden offering table (dulang) in the foreground: a top with grain, a front edge
        // catching the lamp, legs running out of frame; a contact shadow under the bowl's foot ring
        ctx.fillStyle = lg(ctx, 0, 1690, 0, 1800, [[0, '#3a2414'], [1, '#5a3820']]); ctx.beginPath(); ctx.moveTo(60, 1690); ctx.lineTo(1020, 1690); ctx.lineTo(1110, 1800); ctx.lineTo(-30, 1800); ctx.closePath(); ctx.fill();
        ctx.strokeStyle = 'rgba(20,10,4,0.45)'; ctx.lineWidth = 2; for (let k = 1; k < 6; k++) { ctx.beginPath(); ctx.moveTo(60 - 18 * k, 1690 + 18 * k); ctx.quadraticCurveTo(540, 1692 + 18 * k + 4 * Math.sin(k), 1020 + 18 * k, 1690 + 18 * k); ctx.stroke(); }
        ctx.fillStyle = lg(ctx, 0, 1800, 0, 1850, [[0, '#7a4a26'], [1, '#2a160a']]); ctx.fillRect(-30, 1800, 1140, 46);
        ctx.strokeStyle = 'rgba(255,190,120,0.45)'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(-30, 1801); ctx.lineTo(1110, 1801); ctx.stroke();
        ctx.fillStyle = '#1e1008'; ctx.fillRect(40, 1846, 70, 200); ctx.fillRect(970, 1846, 70, 200);
        ctx.fillStyle = rg(ctx, 540, 1762, 10, 300, [[0, 'rgba(0,0,0,0.6)'], [0.6, 'rgba(0,0,0,0.25)'], [1, 'rgba(0,0,0,0)']]); ctx.save(); ctx.translate(540, 1762); ctx.scale(1, 0.18); ctx.translate(-540, -1762); ellipse(ctx, 540, 1762, 300, 300); ctx.fill(); ctx.restore();
        ctx.fillStyle = '#3a1a0c'; ellipse(ctx, 540, 1752, 120, 18); ctx.fill();
        // the clay bowl in the foreground: its surface trembles on every water event, ripples light up
        ctx.fillStyle = lg(ctx, 260, 0, 820, 0, [[0, '#4a2412'], [0.5, '#8a4a24'], [1, '#3a1a0c']]); ctx.beginPath(); ctx.moveTo(250, 1540); ctx.quadraticCurveTo(540, 1980, 830, 1540); ctx.closePath(); ctx.fill();
        ctx.fillStyle = '#2a120a'; ellipse(ctx, 540, 1540, 290, 60); ctx.fill();
        ctx.save(); ellipse(ctx, 540, 1546, 270, 52); ctx.clip(); ctx.fillStyle = rg(ctx, 540, 1546, 10, 270, [[0, 'rgba(120,150,190,0.9)'], [1, 'rgba(30,40,60,0.9)']]); ctx.fillRect(250, 1480, 600, 140);
        glow(ctx, 450, 1540, 120, '#ffc080', 0.4);
        for (const e of waterEvents(t - 1.2, t + 0.01)) hpRipple(ctx, 540, 1546, t, e.t, 220, 0.2, 2, 0.6);
        ctx.restore();
    });
}, { post: { grade: 'rgba(60,50,140,0.22)', vig: 1.0 } });

// ---------------------------------------------------------------- 43.478 – 44.348  SPASM STOP 2: frozen terror; the first raindrops hit the sill, one per stuttering drop
shot(43.478, 44.348, (ctx, tl, t) => {
    const hb = Math.exp(-((t - 43.478) % 0.2174) / 0.07);
    fill(ctx, '#05060c');
    ctx.save(); ctx.translate(540, 760); ctx.scale(1 + 0.25 * span(t, 43.478, 44.348) + 0.01 * hb, 1 + 0.25 * span(t, 43.478, 44.348) + 0.01 * hb); ctx.translate(-540, -760);
    // ECU of one eye: the window and the rain reflected in it
    face(ctx, 380, 900, 4.2, hpSick(0.95), { browIn: 1, browUp: 1, wide: 1, open: 1.35, lookX: 0.4, sweat: 1, spasm: 1 }, HL.moon, 43.478, { bust: false });
    ctx.restore();
    hpFreezeLook(ctx, 0.8, 'rgba(120,140,220,0.3)');
    // the window (upper right), live: the drops hit the sill exactly on the spasm drops
    ctx.save(); ctx.fillStyle = '#0a0c18'; ctx.fillRect(640, 1060, 420, 360); ctx.beginPath(); ctx.rect(660, 1080, 380, 320); ctx.clip();
    ctx.fillStyle = vgr(ctx, 1080, 1400, SKY.storm); ctx.fillRect(660, 1080, 380, 320);
    for (const e of evsIn('spasm_drop', 43.4, t + 0.01)) { const x = 690 + hash(e.t * 31) * 320; hpSplash(ctx, x, 1390, t, e.t, 0.8, Math.floor(e.t * 100), { n: 8, power: 0.6 }); }
    hpRain(ctx, t, 0.4 * span(t, 43.5, 44.3), [660, 1080, 380, 320], { n: 60, seed: 4 });
    ctx.restore();
    ctx.strokeStyle = '#2a1a10'; ctx.lineWidth = 14; ctx.strokeRect(653, 1073, 394, 334);
    flash(ctx, 0.2 * hb, '255,255,255');
}, { post: { grade: 'rgba(40,60,160,0.22)', vig: 1.1, grain: 0.1 } });
