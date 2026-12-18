// ============================================================================
// COVID-19 · V4 full film, part B (25.455 – 32.727): inside her body on the drop, then the oximeter at night.
// The lung and air-sac macros are the Hantavirus film's (hvLungsM, hvAlveoliM); the virions are this film's own
// SARS-CoV-2 particle (cvVirion: teal envelope, crimson spike crown), so the enemy looks the same as in the title.
// ============================================================================
'use strict';
const CV_EV = k => (BM.events[k] || []).map(e => (typeof e === 'number' ? e : e.t));   // an event layer's times
const CV_KICK = CV_EV('kick'), CV_CLAP = CV_EV('clap');
// a virion's trip down the airway into one lung: from above the throat, down the trachea, into a main bronchus, out to
// a point in the lung; u 0..1
function cvAirPath(u, sd, tx, ty, top = 520) {
    const cx = 540, P = [[cx + sd * 8, top - 760], [cx + sd * 4, top - 220], [cx, top + 160], [cx + sd * 120, top + 300], [tx, ty]], T = [0, 0.25, 0.5, 0.66, 1];
    return cvCR(P, T, u);
}
const CV_V22 = (() => { const r = rngFrom(2201), V = []; for (let k = 0; k < 24; k++) { const sd = k % 2 ? 1 : -1; V.push({ sd, t0: 25.0 + k * 0.05 + r() * 0.04, dur: 0.95 + r() * 0.35, tx: 540 + sd * (120 + r() * 230), ty: 520 + 300 + r() * 560, R: 15 + r() * 8, rot: r() * TAU }); } return V; })();
// a spreading infection where a virion landed: a crimson bloom in the tissue, its cells lighting up one by one
function cvInfect(ctx, x, y, k, t, seed) {
    if (k <= 0) return; const r = rngFrom(seed);
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; glow(ctx, x, y, 40 + 110 * k, '#ff2a40', 0.28 * k); ctx.restore();
    for (let i = 0; i < 9; i++) { const a = r() * TAU, d = r() * 70 * k, rr = 5 + r() * 7, on = clamp(k * 3 - i * 0.25); if (on <= 0) continue;
        ctx.fillStyle = `rgba(255,${60 + r() * 60},${70 + r() * 40},${0.55 * on})`; ellipse(ctx, x + Math.cos(a) * d, y + Math.sin(a) * d, rr, rr); ctx.fill(); }
}
// ================================================================ 22 · the drop: into her lungs (25.455 – 27.273)
// On the drop we are inside her chest, tight on her throat: the breath she draws pulls a swarm of virions down the
// windpipe (they tumble past the lens), the camera falls back with them to the whole chest, and they scatter down
// both airway trees into the lungs. Wherever one lands the tissue starts to glow crimson.
shot(25.455, 27.273, (ctx, lt, t) => {
    const pb = easeInOut(clamp((t - 25.5) / 1.0), 2.2), kick = hvPls(CV_KICK, t, 0.1);
    const cam = { x: 0, y: lerp(-430, 40, pb), z: lerp(2.25, 1.02, pb) + 0.012 * kick, r: lerp(-0.04, 0, pb) };
    hvLungsM(ctx, t, cam, { flood: 0, rate: 3.0, hr: 98, air: true });
    layer(ctx, cam, 1.0, () => {
        for (const [i, v] of CV_V22.entries()) { const u = (t - v.t0) / v.dur;
            if (u >= 1) cvInfect(ctx, v.tx, v.ty, clamp((t - v.t0 - v.dur) / 0.7), t, 2300 + i); }
        for (const v of CV_V22) { const u = (t - v.t0) / v.dur; if (u < 0 || u >= 1.04) continue; const uu = easeIn(clamp(u), 1.4), p = cvAirPath(uu, v.sd, v.tx, v.ty);
            const shrink = 1 - 0.35 * clamp((u - 0.7) / 0.3);
            ctx.save(); ctx.globalAlpha = clamp((1.04 - u) / 0.1); cvVirion(ctx, p[0], p[1], v.R * shrink, t, { rot: v.rot + t * 2.2, tilt: 0.5, glowK: 0.8 }); ctx.restore(); }
    });
    // the breath's rush on the drop: streaks of air down the throat in the first beats
    if (t < 26.2) { const a = 1 - smooth(span(t, 25.8, 26.2)); ctx.save(); ctx.globalCompositeOperation = 'lighter'; const r = rngFrom(2202);
        for (let k = 0; k < 26; k++) { const x = 540 + (r() - 0.5) * 300 * (1 - pb), ph = (t * 2.6 + r()) % 1, y = lerp(-200, 2100, ph); ctx.strokeStyle = `rgba(150,200,255,${0.16 * a})`; ctx.lineWidth = 2 + r() * 3; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x, y + 160 + r() * 200); ctx.stroke(); } ctx.restore(); }
    if (t < 25.62) flash(ctx, 0.35 * (1 - (t - 25.455) / 0.165), '255,90,100');
}, { post: { grade: 'rgba(40,20,70,0.18)', vig: 1.0 }, name: 'S22 the drop: the virus into her lungs' });

// ================================================================ 23 · the air sacs (27.273 – 29.091)
// Down at the air sacs: virions drift in and fasten onto the thin walls by their spikes; where they hold, the wall
// glows red and the next one along lights up; white blood cells squeeze out of the capillaries and crawl toward them.
const CV_V23 = [[640, 860, 0.0, 1], [380, 700, 0.12, 2], [820, 1160, 0.24, 3], [450, 1240, 0.36, 4], [700, 600, 0.5, 5], [300, 1000, 0.62, 6]];
function cvWBC(ctx, x, y, r, t, seed, k = 1) {   // a white blood cell, crawling: a soft lobed body with a lobed nucleus
    const R = rngFrom(seed); ctx.save(); ctx.translate(x, y); ctx.globalAlpha = k;
    ctx.beginPath(); for (let i = 0; i <= 28; i++) { const a = i / 28 * TAU, rr = r * (1 + 0.12 * Math.sin(a * 3 + t * 2.4 + seed) + 0.08 * Math.sin(a * 5 - t * 3.1)); i ? ctx.lineTo(Math.cos(a) * rr, Math.sin(a) * rr) : ctx.moveTo(Math.cos(a) * rr, Math.sin(a) * rr); } ctx.closePath();
    ctx.fillStyle = rg(ctx, -r * 0.3, -r * 0.3, 2, r * 1.1, [[0, 'rgba(255,255,255,0.95)'], [0.7, 'rgba(230,230,245,0.88)'], [1, 'rgba(180,180,210,0.85)']]); ctx.fill(); ctx.strokeStyle = 'rgba(140,140,180,0.7)'; ctx.lineWidth = 2; ctx.stroke();
    ctx.fillStyle = 'rgba(150,120,200,0.75)'; for (let i = 0; i < 3; i++) { ellipse(ctx, (i - 1) * r * 0.28, Math.sin(i * 2 + seed) * r * 0.12, r * 0.22, r * 0.17, i * 0.6); ctx.fill(); }
    for (let i = 0; i < 12; i++) { ctx.fillStyle = 'rgba(200,190,230,0.6)'; ellipse(ctx, (R() - 0.5) * r * 1.3, (R() - 0.5) * r * 1.3, 2.5, 2.5); ctx.fill(); }
    ctx.restore();
}
shot(27.273, 29.091, (ctx, lt, t) => {
    const cam = { x: lerp(-20, 30, lt / 1.82), y: lerp(0, 60, lt / 1.82), z: 1.04 + 0.2 * easeInOut(lt / 1.82, 2), r: 0.02 - 0.03 * lt / 1.82 };
    hvAlveoliM(ctx, t, cam, { leak: 0.18 * smooth(span(t, 28.3, 29.0)), virus: 0, air: true, speed: 1 });
    layer(ctx, cam, 1.0, () => {
        for (const [i, [x, y, d, s]] of CV_V23.entries()) { const ta = 27.3 + d, u = clamp((t - ta) / 0.45), land = t >= ta + 0.45 ? t - ta - 0.45 : -1;
            const fx = x + 260 * (1 - easeOut(u, 2)) * (i % 2 ? 1 : -1), fy = y - 300 * (1 - easeOut(u, 2));
            if (land >= 0) { const k = clamp(land / 0.5); cvInfect(ctx, x, y + 30, k, t, 2400 + i); }
            if (u > 0) cvVirion(ctx, fx, fy, 30, t, { rot: s + t * (land >= 0 ? 0.3 : 1.6), tilt: 0.4, pulse: land >= 0 && land < 0.2 ? 1 - land / 0.2 : 0, glowK: 0.9 }); }
        // white cells: out of the big capillary (lower left) toward the nearest infections
        for (const [i, [x0, y0, x1, y1, d]] of [[260, 1520, 420, 1300, 28.25], [640, 1200, 760, 1170, 28.45], [920, 700, 760, 640, 28.6]].entries()) { const u = clamp((t - d) / 0.5);
            if (u > 0) cvWBC(ctx, lerp(x0, x1, easeOut(u, 2)), lerp(y0, y1, easeOut(u, 2)), 44 + 10 * smooth(u), t, 2500 + i, smooth(clamp(u * 3))); }
    });
}, { post: { grade: 'rgba(70,10,40,0.16)', vig: 1.0 }, name: 'S23 the air sacs: virions bind, white cells come' });

// ================================================================ 24 · pneumonia (29.091 – 30.909)
// Back out to the whole chest: the lungs are inflamed (their glow pulses red with the heart, which is beating faster)
// and fluid rises in them from the bottom, sac by sac, the white of an X-ray "white-out"; her breaths get shallow and quick.
shot(29.091, 30.909, (ctx, lt, t) => {
    const u = lt / 1.818, cam = { x: 0, y: lerp(-40, 120, easeInOut(u, 2)), z: lerp(1.0, 1.14, easeInOut(u, 2)), r: 0 };
    const flood = lerp(0.12, 0.6, easeInOut(u, 1.6)), hr = 128;
    hvLungsM(ctx, t, cam, { flood, rate: 4.4, hr, air: true, breath: 0.5 + 0.5 * Math.sin(t * 4.4) * (1 - 0.5 * u) });
    layer(ctx, cam, 1.0, () => { const beat = Math.exp(-((t * hr / 60) % 1) / 0.14);
        ctx.save(); ctx.globalCompositeOperation = 'lighter'; for (const sd of [-1, 1]) glow(ctx, 540 + sd * 200, 900, 420, '#ff2a3a', 0.12 + 0.1 * beat); ctx.restore();
        for (let i = 0; i < 12; i++) { const sd = i % 2 ? 1 : -1, x = 540 + sd * (120 + hash(i * 7) * 220), y = 780 + hash(i * 3) * 560; cvInfect(ctx, x, y, 0.5 + 0.3 * Math.sin(t * 3 + i), t, 2600 + i); } });
}, { post: { grade: 'rgba(60,20,50,0.16)', vig: 1.0 }, name: 'S24 pneumonia: the lungs fill' });

// ================================================================ 25 · the oximeter (30.909 – 32.727)
// Night. Her hand on the duvet, a pulse oximeter clipped on her finger; behind it, out of focus, her face on the pillow,
// breathing fast. Its number steps down on each note of the falling line: 94, 93, 91, 90, 88, 86, 84, 82; below 90 it
// turns amber, then red, the alarm triangle blinking; the pulse bar jumps with her racing heart.
const CV_SPO2 = [[30.909, 94], [31.26, 93], [31.37, 91], [31.59, 90], [31.818, 88], [32.045, 86], [32.273, 84], [32.5, 82]];
function cvOxi(ctx, x, y, s, rot, t, o = {}) {
    let v = 95, tv = 0; for (const [ti, n] of CV_SPO2) if (t >= ti) { v = n; tv = ti; }
    const tick = Math.exp(-(t - tv) / 0.06), pr = Math.round(lerp(112, 126, clamp((t - 30.9) / 1.8))), beat = Math.exp(-((t * pr / 60) % 1) / 0.1);
    const c = v >= 90 ? '#8ae8ff' : (v >= 86 ? '#ffc040' : '#ff5a46');
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
    // the clip's shell: dark grey plastic over the fingertip (the finger goes in at the left), the hinge at the back
    ctx.fillStyle = 'rgba(0,0,0,0.35)'; ctx.beginPath(); ctx.roundRect(-150, -66, 330, 150, 46); ctx.fill();
    ctx.fillStyle = lg(ctx, 0, -80, 0, 80, [[0, '#4a5058'], [0.35, '#2a2e36'], [1, '#14161a']]); ctx.beginPath(); ctx.roundRect(-160, -80, 330, 150, 50); ctx.fill(); ctx.strokeStyle = 'rgba(160,170,190,0.4)'; ctx.lineWidth = 3; ctx.stroke();
    ctx.fillStyle = '#20242a'; ctx.beginPath(); ctx.roundRect(150, -60, 40, 110, 14); ctx.fill();
    // the screen (OLED, black), its glow on the finger and the duvet
    ctx.fillStyle = '#05070a'; ctx.beginPath(); ctx.roundRect(-120, -56, 250, 100, 14); ctx.fill();
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; glow(ctx, 0, -8, 260, c, 0.2 + 0.25 * tick); ctx.restore();
    ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic'; ctx.fillStyle = col(c, 0.75); ctx.font = '800 17px Inter'; ctx.fillText('SpO2%', -108, -32);
    ctx.fillStyle = col(_lt(c, 0.2 * tick)); ctx.font = `800 ${Math.round(66 + 6 * tick)}px Inter`; ctx.fillText(String(v), -110, 32);
    ctx.fillStyle = col('#9ad8ff', 0.8); ctx.font = '800 15px Inter'; ctx.fillText('PR bpm', 26, -32); ctx.font = '800 40px Inter'; ctx.fillText(String(pr), 26, 20);
    // the pulse bar and the heart blinking with her pulse
    ctx.fillStyle = col('#9ad8ff', 0.25); ctx.fillRect(110, -40, 10, 76); ctx.fillStyle = col('#9ad8ff', 0.95); ctx.fillRect(110, 36 - 76 * (0.2 + 0.8 * beat), 10, 76 * (0.2 + 0.8 * beat));
    ctx.fillStyle = col('#ff6a6a', 0.3 + 0.7 * beat); ctx.font = '22px Inter'; ctx.fillText('♥', 90, 36);
    if (v < 90 && (t * 3.3) % 1 < 0.6) { ctx.fillStyle = c; ctx.beginPath(); ctx.moveTo(-20, -48); ctx.lineTo(-4, -22); ctx.lineTo(-36, -22); ctx.closePath(); ctx.fill(); ctx.fillStyle = '#05070a'; ctx.font = '800 18px Inter'; ctx.textAlign = 'center'; ctx.fillText('!', -20, -26); }
    ctx.restore();
    return { c, tick };
}
shot(30.909, 32.727, (ctx, lt, t) => {
    const Lt = { x: 0.4, key: '#a8bce8', amb: '#0c1222', rim: '#7aa0e8', rimK: 0.6, k: 0.62 };
    const breath = Math.sin(t * 5.2), z = 1.03 + 0.05 * easeInOut(lt / 1.82, 2);
    ctx.save(); ctx.translate(560, 1000); ctx.scale(z, z); ctx.translate(-560, -1000);
    // her face on the pillow, behind, out of focus: eyes half closed, lips parted, breathing fast
    soft(ctx, 's25bg', 6, c => {
        c.fillStyle = '#141c30'; c.fillRect(0, 0, W, H);
        c.fillStyle = lg(c, 0, 0, 0, 900, [[0, '#3a4a6a'], [1, '#202a44']]); c.beginPath(); c.roundRect(60, 120, 900, 620, 140); c.fill();
        cvHairSpread(c, 560, 470, 0.9, CV_MAYA_K.hairCol, 251, t);
        const ex = Object.assign({}, CVX.smile, { smile: 0, cheek: 0, shut: 0.82, closed: 0.35, browIn: 0.5, fearBrow: 0.5, jaw: 0.16 + 0.06 * breath, yaw: 0.12, roll: -0.2, pitch: -0.02, sweat: 0.5, pallor: 0.35, breath: 0.5 + 0.45 * breath, blink: 0 });
        hvFace(c, 560, 470, 0.9, CV_MAYA_K, ex, Lt, t, { arms: { L: false, R: false } });
        c.fillStyle = lg(c, 0, 820, 0, 1920, [[0, '#4a5a7e'], [1, '#2a3450']]); c.beginPath(); c.moveTo(-100, 900); c.bezierCurveTo(300, 820, 700, 900, 1200, 840); c.lineTo(1200, 2100); c.lineTo(-100, 2100); c.fill();
        cvBlindStripes(c, 0.45, 0.12, 0);
    });
    // the duvet near us, sharp: its folds in the moonlight
    ctx.fillStyle = lg(ctx, 0, 1050, 0, 1920, [[0, 'rgba(70,86,120,0.0)'], [0.2, '#3e4c6e'], [1, '#26304a']]); ctx.beginPath(); ctx.moveTo(-100, 1180); ctx.bezierCurveTo(300, 1080, 700, 1180, 1200, 1100); ctx.lineTo(1200, 2100); ctx.lineTo(-100, 2100); ctx.fill();
    ctx.strokeStyle = 'rgba(140,160,210,0.16)'; ctx.lineWidth = 18; for (const [a, b] of [[120, 1300], [560, 1260], [900, 1400]]) { ctx.beginPath(); ctx.moveTo(a, b); ctx.quadraticCurveTo(a + 120, b + 300, a + 30, b + 640); ctx.stroke(); }
    // her hand on it, the index finger in the clip (pointing right); it rises with her quick breaths
    const hx = 250, hy = 1560 + 6 * breath, hs = 2.1, fd = -0.22, hr = fd + Math.PI / 2;
    const pose = { f: [0.06, 0.42, 0.52, 0.6], sp: 0.08, th: { abd: 0.35, opp: 0.2, flex: 0.25 } };
    // the sleeve of her cardigan into the frame from the lower left
    ctx.save(); ctx.translate(hx, hy); ctx.rotate(hr); ctx.fillStyle = lg(ctx, -90 * hs, 0, 90 * hs, 0, [[0, '#4a2418'], [0.5, '#7a3a26'], [1, '#3a1c12']]); ctx.beginPath(); ctx.roundRect(-74 * hs, 10 * hs, 148 * hs, 900, 50 * hs); ctx.fill(); ctx.restore();
    const h = cvHand2(ctx, hx, hy, hs, hr, -1, CV_MAYA_K.skin, Lt, { pose, roll: 0.15 });
    const kn = h.knuckles[0], tp = h.tips[0], d = Math.atan2(tp[1] - kn[1], tp[0] - kn[0]);
    const o = cvOxi(ctx, tp[0] - Math.cos(d) * 32, tp[1] - Math.sin(d) * 32, 1.05, d, t);
    // the screen's light on the duvet and her knuckles
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; glow(ctx, tp[0], tp[1] + 30, 360, o.c, 0.12 + 0.12 * o.tick); ctx.restore();
    ctx.restore();
}, { post: { grade: 'rgba(20,30,80,0.24)', vig: 1.05 }, name: 'S25 the oximeter: 94 to 82' });
