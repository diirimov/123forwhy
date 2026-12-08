// ============================================================================
// KURU V2 film · shots, part D (48.0 – 67.593 s): the hidden years; the climax; the end of the practice; the callback.
// 48.0 impact (bar 29) · laughs 49.29 / 51.0 / 51.43 / 52.71 · the hysterical run 54.0 · crowd joins 54.74 · peak 54.857 ·
// laughs 56.14 / 57.86 / 58.29 / 59.57 · giggle run 60.86 · laugh run 61.29 · stop 61.714 · HA! 62.9 · the laugh sings the
// hook 63.43 · male answer 64.71 · final hit 65.143 · last laugh 65.69
// ============================================================================
'use strict';
const LAUGHS_D = [49.286, 51.0, 51.429, 52.714];
const yearAt = (t) => Math.round(lerp(1957, 2005, easeInOut(span(t, 48.15, 53.9), 1.6)));
function yearStamp(ctx, t, o = {}) {
    const y = yearAt(t), a = (o.a ?? 1) * easeOut(span(t, 48.1, 48.3));
    ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = a; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.font = `600 ${o.size || 120}px "Cormorant Garamond"`; ctx.lineWidth = 12; ctx.strokeStyle = 'rgba(0,0,0,0.75)'; ctx.lineJoin = 'round';
    ctx.strokeText(String(y), W / 2, o.y ?? 250); ctx.fillStyle = '#f5e8cc'; ctx.fillText(String(y), W / 2, o.y ?? 250);
    ctx.restore();
}
// a hidden ember inside the head: the prions, silent, growing slowly; it pulses on every laugh in the music
function ember(ctx, x, y, r, t, k) {
    const p = pulses(LAUGHS_D.concat(sylls('lf', t - 0.6, t + 0.05).map(s => s.t ?? s)), t, 0.18);
    glow(ctx, x, y, r * (1 + 0.3 * p), '#ff3a1a', (0.12 + 0.35 * p) * k, 'lighter');
    glow(ctx, x, y, r * 0.35, '#ffb080', (0.15 + 0.4 * p) * k, 'lighter');
}
// ---------------------------------------------------------------- 48.0 – 51.0: the village through the years (time-lapse)
// the seasons turn (rain, sun, night) on each beat; the round houses become iron-roofed houses; the year runs on
shot(48.0, 51.0, (ctx, tl, t, d) => {
    const u = span(tl, 0, d), beat = Math.floor((t - 48.0) / 0.4286), tods = ['day', 'dusk', 'night', 'morning', 'day', 'storm', 'dusk', 'morning'];
    const tod = tods[beat % tods.length], cam = { x: lerp(-30, 30, u), y: lerp(-60, 40, u), z: lerp(1.05, 1.18, u), r: 0 };
    villageSet(ctx, t * 3, cam, { tod: tod === 'storm' ? 'day' : tod, era: lerp(0, 0.75, easeInOut(u, 1.5)), mist: 1.1, wind: tod === 'storm' ? 1.5 : 0.6, rain: tod === 'storm' ? 0.9 : 0, smoke: 0.4, fires: tod === 'night' ? [[560, 1580, 0.5]] : null,
        mid: (c) => { // villagers pass in fast motion
            for (let i = 0; i < 3; i++) { const ph = (t * 0.9 + i * 0.37) % 1, x = lerp(-100, 1180, ph) * (i % 2 ? 1 : -1) + (i % 2 ? 0 : 1080); const P = Object.assign({ seed: 30 + i }, [PERS.w1, PERS.m1, PERS.b1][i]);
                figure(c, x, 1600 + i * 30, 0.42 + 0.04 * i, P, walkPose(t * 3 + i, { dir: i % 2 ? 1 : -1, seed: i }), LIGHTS.sun, t); }
        } });
    if (tod === 'storm') grade(ctx, '#203040', 0.35, 'multiply');
    const ph = (t - 48.0) % 0.4286; if (ph < 0.03) flash(ctx, (1 - ph / 0.03) * 0.12, '255,250,240');
    yearStamp(ctx, t);
}, { post: { grade: 'rgba(60,50,40,0.14)' }, flash: 0.3 });
// 51.0 – 54.0: one face through fifty years: the girl becomes a woman, the woman an elder; the ember inside never leaves
const AGES = [Object.assign({ seed: 9 }, PERS.g1), Object.assign({ seed: 5 }, PERS.w2), Object.assign({ seed: 6 }, PERS.e1)];
shot(51.0, 54.0, (ctx, tl, t, d) => {
    const u = span(tl, 0, d), Lt = LIGHTS.sun, ai = u * 2, i0 = Math.min(1, Math.floor(ai)), f = easeInOut(clamp((ai - i0 - 0.6) / 0.4), 2);
    const tod = ['morning', 'day', 'dusk'][Math.min(2, Math.floor(u * 3))];
    cuBackdrop(ctx, t, { tod, key: 'age' + tod, blur: 14, houseX: 840, sunX: 240 });
    const ex = { lookX: 0.1 * Math.sin(t * 0.7), browIn: 0.3 + 0.2 * u, press: 0.2, blink: blinkAt(t, 5) }, s = lerp(1.95, 2.15, u), y = 860;
    const dr = drift(t, 6, 4);
    ctx.save(); ctx.translate(dr.x, dr.y);
    face(ctx, 540, y, s, AGES[i0], ex, Lt, t, {});
    if (f > 0) { ctx.globalAlpha = f; face(ctx, 540, y, s, AGES[i0 + 1], ex, Lt, t, {}); }
    ctx.restore();
    // the ember behind the eyes — a little stronger each decade
    ember(ctx, 560 + dr.x, y - 60 * s + dr.y, 260, t, 0.5 + 0.5 * u);
    edgeDark(ctx, 0.3, 0.45);
    yearStamp(ctx, t, { y: 220, size: 110 });
}, { post: { grade: 'rgba(70,50,30,0.14)' } });
// ---------------------------------------------------------------- 54.0 – 54.857: the hysterical run — every face we have met, a cut per syllable
const HYST = [54.0, 54.107, 54.214, 54.321, 54.429, 54.536, 54.643, 54.75];
shot(54.0, 54.857, (ctx, tl, t) => {
    let i = 0; for (let k = 0; k < HYST.length; k++) if (t >= HYST[k] - 0.01) i = k;
    const cast = [SUFF.w, SUFF.g, SUFF.e, AGES[1], SUFF.w, SUFF.g, Object.assign({ seed: 3 }, PERS.m1), SUFF.e][i], tc = t - HYST[i];
    const bg = [{ tod: 'day', houseX: 860 }, { tod: 'dusk', houseX: 200, sunX: 800 }, { tod: 'night', house: false, fire: true, fireX: 200 }][i % 3];
    cuFace(ctx, t, cast, sufEx(t, 1.25, { yaw: (i % 2 ? 0.15 : -0.15) }), i % 3 === 2 ? LIGHTS.fire : LIGHTS.sun, { s: (2.1 + 0.08 * (i % 4)) * (1 + 0.07 * Math.exp(-tc / 0.06)), x: 540 + (i % 2 ? 50 : -50), y: 880, voice: 'lf', tremor: 1.5, key: 'h' + i % 3, bgo: Object.assign({ blur: 14 }, bg) });
    grade(ctx, '#ff2a1a', 0.1 + 0.03 * i, 'soft-light');
    edgeDark(ctx, 0.35, 0.45);
    if (tc < 0.035) flash(ctx, (1 - tc / 0.035) * 0.25, '255,230,220');
}, { post: { grade: 'rgba(90,30,30,0.18)' } });
// ---------------------------------------------------------------- 54.857 – 57.857: the peak — "Once symptoms appeared,"
// 54.857 – 56.143: the whole village caught in the laugh; the crowd voice is in the music; the camera rises on the flute
shot(54.857, 56.143, (ctx, tl, t, d) => {
    const u = easeInOut(span(tl, 0, d), 2), hit = Math.exp(-tl / 0.2), Lt = LIGHTS.dusk;
    const cam = { x: lerp(20, -20, u), y: lerp(200, 80, u), z: lerp(1.6, 1.4, u) * (1 + 0.06 * hit), r: lerp(0.02, -0.01, u) };
    villageSet(ctx, t, cam, { tod: 'dusk', sunX: 260, sunY: 700, dof: 2.5, mist: 1.3, smoke: 0.5, near: (c) => {
        const k = clamp(E('lf', t) + 0.5 * E('lm', t));
        [[200, 1830, 0.82, SUFF.w, 1, 0], [520, 1760, 0.72, Object.assign({ seed: 3 }, PERS.m1), 1, 0.7], [820, 1840, 0.8, SUFF.g, -1, 1.3], [360, 1650, 0.55, SUFF.e, 1, 2], [700, 1640, 0.55, Object.assign({ seed: 8 }, PERS.b1), -1, 2.6]].forEach(([x, y, s, P, dir, o], i) =>
            figure(c, x, y, s, P, idlePose(t + o, { dir, over: { turn: 0.4, lean: 0.12 + 0.12 * k, tremor: 1.2, kneel: i === 0 ? 1 : 0, handN: [120, -80 - 40 * k], handF: [-40, 40], tilt: (dir * -0.06) * k,
                ex: laughEx(t - i * 0.03, i === 1 ? 'lm' : 'lf', { fear: 1, tear: 1, stream: 0.8, gain: 1.15 }) } }), Lt, t));
    } });
    grade(ctx, '#ff3a1a', 0.12 * hit + 0.06, 'soft-light');
}, { post: { grade: 'rgba(90,40,40,0.2)' }, flash: 0.55 });
// 56.143 – 57.857: inside: the brain turns red; holes open on every laugh; the Purkinje cells go dark
shot(56.143, 57.857, (ctx, tl, t, d) => {
    const u = easeInOut(span(tl, 0, d), 2);
    ctx.fillStyle = '#060204'; ctx.fillRect(0, 0, W, H);
    tissueBg(ctx, t, { red: 0.6 + 0.4 * u, k: 0.9 });
    const z = lerp(1.25, 1.45, u), cx = 520, cy = 900;
    xrayHead(ctx, cx, cy, 1.15 * z, t, { xray: 1, jaw: clamp(E('lf', t) * 1.2), focus: 1, decay: lerp(0.3, 0.8, u), red: lerp(0.5, 1, u) });
    const k = pulses(sylls('lf', t - 1, t + 0.05).map(s => s.t ?? s), t, 0.12);
    glow(ctx, cx + 170 * z, cy + 90 * z, 360, '#ff3a1a', 0.2 + 0.3 * k, 'lighter');
}, { post: { grade: 'rgba(90,20,30,0.22)', grain: 0.07 } });
// 57.857 – 59.571: "there was no cure." — night; a mother holds her laughing daughter by the fire; the lamp of the
// doctors glows unhelpfully in the doorway
shot(57.857, 59.571, (ctx, tl, t, d) => {
    const u = easeInOut(span(tl, 0, d), 2), Lt = LIGHTS.fire, dr = drift(t, 5, 7);
    cuBackdrop(ctx, t, { tod: 'night', key: 'nocure', blur: 14, house: false, fire: true, fireX: 180 });
    hurricaneLamp(ctx, 930, 760, 0.55, t, 0.5 * (1 - 0.6 * u));
    ctx.save(); ctx.translate(dr.x, dr.y); const z = lerp(1, 1.06, u); ctx.translate(540, 900); ctx.scale(z, z); ctx.translate(-540, -900);
    // the mother, behind, cheek against her daughter's hair; the daughter in front, laughing, afraid
    face(ctx, 650, 640, 1.55, Object.assign({ seed: 5 }, PERS.w2), { browIn: 1, browUp: 0.7, tear: 1, stream: 1, lookX: -0.35, lookY: 0.45, press: 0.55, frown: 0.4, roll: -0.12, blink: blinkAt(t, 8) }, Lt, t, {});
    const tr = tremor(t, 1.2, 6), ex = laughEx(t, 'lf', { fear: 1, tear: 1, stream: 1, gain: 1.1 });
    face(ctx, 430 + tr.x * 3, 1010 + tr.y * 3, 1.5, SUFF.g, Object.assign(ex, { roll: 0.1 + tr.r, blink: blinkAt(t, 2) }), Lt, t, {});
    hand(ctx, 700, 1250, 1.0, -0.6, -1, SKIN.g1, Lt, { curl: 0.4, back: true, armLen: 500 });
    ctx.restore();
    edgeDark(ctx, 0.45, 0.55);
    grade(ctx, '#000000', 0.25 * u, 'multiply');
}, { post: { grade: 'rgba(80,40,20,0.22)' } });
// 59.571 – 61.714: the brain full of holes; the last prions joining the fibrils; on the giggle/laugh runs everything shakes
shot(59.571, 61.714, (ctx, tl, t, d) => {
    const u = easeInOut(span(tl, 0, d), 2), shake = pulses(sylls('lf', t - 0.4, t + 0.05).map(s => s.t ?? s), t, 0.08) * span(t, 60.8, 61.7);
    ctx.save(); ctx.translate(8 * shake * Math.sin(t * 90), 6 * shake * Math.cos(t * 77));
    tissueBg(ctx, t, { red: 1, k: 1, motes: 60 });
    soft(ctx, 'pkd', 3, x => purkinjeRow(x, t, { x: 0, y: 320, z: 0.85, r: 0 }, { decay: 0.9 }), 0.55);
    const r = rngFrom(91);
    for (let i = 0; i < 16; i++) { const th = 59.6 + i * 0.13, x = 100 + r() * 880, y = 500 + r() * 1100, rr = 50 + r() * 80, kk = clamp((t - th) / 0.1); if (kk > 0) vacuole(ctx, x, y, rr, kk, t, i + 20, Math.exp(-(t - th) / 0.12)); }
    fibril(ctx, 120, 1650, 960, 1500, t, { w: 46, pitch: 16, glowK: 0.8, grow: easeOut(span(tl, 0, 1.5)) });
    for (let i = 0; i < 6; i++) { const ph = clamp(u * 1.2 - i * 0.1); prp(ctx, lerp(200 + i * 120, 300 + i * 110, ph), lerp(700, 1540, ph), 0.36, i + t * 0.4, 1, t, i + 40, {}); }
    ctx.restore();
    grade(ctx, '#000000', easeIn(span(t, 61.45, 61.714)), 'source-over');
}, { post: { grade: 'rgba(90,20,30,0.2)', grain: 0.07 } });
// ---------------------------------------------------------------- 61.714 – 63.429: silence — "The practice ended."
// a page of the case register: the yearly count falls away; the line is drawn on the bars
const CASES = [200, 190, 160, 130, 100, 75, 55, 40, 30, 20, 14, 10, 7, 4, 3, 2, 1, 1, 0];
function caseChart(ctx, x, y, w, h, t, prog) {
    ctx.save(); ctx.translate(x, y);
    ctx.strokeStyle = 'rgba(30,30,60,0.75)'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, h); ctx.lineTo(w, h); ctx.stroke();
    ctx.fillStyle = 'rgba(30,30,60,0.8)'; ctx.font = 'italic 600 34px "Cormorant Garamond"'; ctx.textAlign = 'left'; ctx.fillText('deaths from kuru, per year', 10, -24);
    ctx.textAlign = 'center'; ['1957', '1970', '1980', '1990', '2005'].forEach((s, i) => ctx.fillText(s, i * w / 4, h + 44));
    const n = CASES.length, N = Math.max(1, Math.floor(prog * (n - 1) * 20));
    ctx.strokeStyle = '#a01a1a'; ctx.lineWidth = 8; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.beginPath();
    for (let j = 0; j <= N; j++) { const f = j / 20, i = Math.floor(f), fr = f - i, v = lerp(CASES[i], CASES[Math.min(n - 1, i + 1)], fr), px = f / (n - 1) * w, py = h - v / 210 * h; j ? ctx.lineTo(px, py) : ctx.moveTo(px, py); } ctx.stroke();
    ctx.restore();
}
shot(61.714, 63.429, (ctx, tl, t, d) => {
    const u = easeInOut(span(tl, 0, d), 2), cam = { x: 0, y: lerp(40, 0, u), z: lerp(1.25, 1.35, u), r: -0.02 };
    L(ctx, cam, 1, () => {
        desk(ctx, t, { lampX: 200, lampY: 300 });
        paper(ctx, 540, 960, 900, 900, -0.03, { seed: 8, draw: (c, w, h) => { c.save(); c.translate(-w / 2, -h / 2); caseChart(c, 110, 180, 700, 500, t, easeInOut(span(t, 61.85, 63.3), 1.6)); c.restore(); } });
        notebook(ctx, 640, 1720, 0.6, 0.08, t, { lines: 12, head: 'Kuru — 1957 – 2005' });
        hurricaneLamp(ctx, 140, 700, 0.8, t, 0.8);
    });
    // the crowd bursts out (62.9): the light returns — a warm flood across the desk, the next scene breaking in
    const b = easeOut(span(t, 62.9, 63.43), 2); if (b > 0) grade(ctx, '#ffd890', 0.25 * b, 'soft-light');
}, { post: { grade: 'rgba(80,60,30,0.16)' } });
// ---------------------------------------------------------------- 63.429 – 67.593: the callback
// 63.429 – 65.143: "Cases slowly declined." — the same extreme close-up as the opening; but this is her granddaughter,
// healthy, laughing freely in the morning sun; the camera pulls back the same way, into the village today
const GRAND = Object.assign({ seed: 9 }, PERS.g1);
shot(63.429, 64.714, (ctx, tl, t, d) => {
    const Lt = LIGHTS.sun, u = easeInOut(span(tl, 0, d), 2);
    const ex = laughEx(t, 'lf', { fear: 0, tear: 0, stream: 0, sweat: 0, gain: 0.9 }); ex.lookX = 0.15; ex.yaw = -0.04; ex.browUp = 0.25;
    cuFace(ctx, t, GRAND, ex, Lt, { s: lerp(2.7, 2.15, u), x: 540, y: lerp(820, 860, u), voice: 'lf', key: 'grand', bgo: { tod: 'morning', blur: 12, houseX: 300, sunX: 860 } });
    shafts(ctx, t, { x: 760, y: -200, ang: -0.3, n: 6, a: 0.16, w: 90, c: '#fff0c0' });
    edgeDark(ctx, 0.2, 0.35);
}, { post: { grade: 'rgba(80,60,30,0.08)' }, flash: 0.35 });
// 64.714 – 65.143: the male answer — her father laughs with her; children run across the yard of today's village
shot(64.714, 65.143, (ctx, tl, t) => {
    const Lt = LIGHTS.sun, cam = { x: 0, y: 220, z: 1.5 + 0.05 * tl, r: 0 };
    villageSet(ctx, t, cam, { tod: 'morning', era: 1, sunX: 860, sunY: 520, dof: 2.5, mist: 0.9, smoke: 0.3, near: (c) => {
        figure(c, 330, 1830, 0.85, Object.assign({ seed: 3 }, PERS.m1), idlePose(t, { dir: 1, over: { turn: 0.4, lean: 0.08, handN: [140, 40], ex: laughEx(t, 'lm', { fear: 0, tear: 0, stream: 0, sweat: 0, gain: 0.9 }) } }), Lt, t);
        figure(c, 760, 1850, 0.72, GRAND, idlePose(t + 1, { dir: -1, over: { turn: 0.45, handN: [100, -100], handF: [-40, 40], ex: laughEx(t, 'lf', { fear: 0, tear: 0, stream: 0, sweat: 0, gain: 0.8 }) } }), Lt, t);
    } });
}, { post: { grade: 'rgba(80,60,30,0.08)' }, flash: 0.3 });
// 65.143 – 67.593: the title on the final hit; the camera rises over the green hills into the morning; fade
shot(65.143, 67.6, (ctx, tl, t, d) => {
    const u = easeInOut(span(tl, 0, d), 2), cam = { x: 0, y: lerp(-80, -380, u), z: lerp(1.0, 1.08, u), r: 0 };
    villageSet(ctx, t, cam, { tod: 'morning', era: 1, sunX: 860, sunY: 480, dof: 1.5, mist: 1.2, smoke: 0.3 });
    grade(ctx, '#000000', 0.25, 'multiply');
}, { post: { grade: 'rgba(80,60,30,0.1)' }, flash: 0.5 });
