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
// the seasons turn (rain, sun, night) on each beat; the round houses become iron-roofed houses; the year runs on. In the
// middle of it one person stands still while time rushes past: a girl who grows, beat by beat, into a young mother
const AGE_U = (t) => lerp(0, 0.5, easeInOut(span(t, 48.1, 50.9), 1.3)) + 0.5 * easeInOut(span(t, 51.0, 53.9), 1.2);
shot(48.0, 51.0, (ctx, tl, t, d) => {
    const u = span(tl, 0, d), beat = Math.floor((t - 48.0) / 0.4286), tods = ['day', 'dusk', 'night', 'morning', 'day', 'storm', 'dusk', 'morning'];
    const tod = tods[beat % tods.length], cam = { x: lerp(-30, 30, u), y: lerp(40, 140, u), z: lerp(1.12, 1.3, u), r: 0 };
    const au = AGE_U(t), P = agedPersona(au), Lt = tod === 'night' ? LIGHTS.fire : tod === 'dusk' ? LIGHTS.dusk : LIGHTS.sun, shiver = pulses([49.286], t, 0.3);
    villageSet(ctx, t * 3, cam, { tod: tod === 'storm' ? 'day' : tod, era: lerp(0, 0.75, easeInOut(u, 1.5)), mist: 1.1, wind: tod === 'storm' ? 1.5 : 0.6, rain: tod === 'storm' ? 0.9 : 0, smoke: 0.4, fires: tod === 'night' ? [[760, 1580, 0.5]] : null,
        mid: (c) => { // villagers pass in fast motion
            for (let i = 0; i < 3; i++) { const ph = (t * 0.9 + i * 0.37) % 1, x = lerp(-100, 1180, ph) * (i % 2 ? 1 : -1) + (i % 2 ? 0 : 1080); const Q = Object.assign({ seed: 30 + i }, [PERS.w1, PERS.m1, PERS.b1][i]);
                figure(c, x, 1600 + i * 30, 0.42 + 0.04 * i, Q, walkPose(t * 3 + i, { dir: i % 2 ? 1 : -1, seed: i }), LIGHTS.sun, t); }
        },
        near: (c) => { // she stands still at the centre of the years and grows; on the 49.29 laugh a shiver runs through her
            const sc = lerp(0.95, 1.3, clamp(au / 0.4)), fy = lerp(1760, 2080, clamp(au / 0.3));
            contactShadow(c, 540, fy + 4, 120 * sc * 1.6, 0.45);
            figure(c, 540, fy, sc, P, idlePose(t, { dir: 1, seed: 4, over: { turn: 0.45, tremor: 0.6 * shiver, handN: [60, 40], handF: [-60, 40], ex: { yaw: 0.3, lookX: 0.4, browIn: 0.2 + 0.6 * shiver, smile: 0.25 * shiver, cheek: 0.3 * shiver, press: 0.3 } } }), Lt, t);
        } });
    if (tod === 'storm') grade(ctx, '#203040', 0.35, 'multiply');
    const ph = (t - 48.0) % 0.4286; if (ph < 0.03) flash(ctx, (1 - ph / 0.03) * 0.05, '255,250,240');
    yearStamp(ctx, t);
}, { post: { grade: 'rgba(60,50,40,0.14)' }, flash: 0.15 });
// 51.0 – 54.0: one face through fifty years, unbroken: the young mother's face slowly hollows, the hair greys, the lids
// grow heavy; the light passes from morning to dusk; the ember inside never leaves, it pulses on each laugh in the music
shot(51.0, 54.0, (ctx, tl, t, d) => {
    const u = span(tl, 0, d), au = AGE_U(t), P = agedPersona(au), Lt = u < 0.6 ? LIGHTS.sun : LIGHTS.dusk;
    const tod = ['morning', 'day', 'dusk'][Math.min(2, Math.floor(u * 3))];
    cuBackdrop(ctx, t, { tod, key: 'age' + tod, blur: 14, houseX: 840, sunX: 240 });
    const lp = pulses(LAUGHS_D, t, 0.25);
    const ex = { lookX: 0.25 + 0.1 * Math.sin(t * 0.7), lookY: 0.1 * u, browIn: 0.3 + 0.3 * u + 0.3 * lp, browUp: 0.2 * lp, press: 0.25, smile: 0.2 * lp, cheek: 0.25 * lp, blink: blinkAt(t, 5), yaw: lerp(0.38, 0.22, u), pitch: lerp(-0.05, 0.12, u), roll: lerp(0.02, -0.03, u), breath: 0.3 * Math.sin(t * 2), shoulders: 0.2 * lp };
    const s = lerp(2.0, 2.25, easeInOut(u, 2)), x = 610, y = 880;
    const dr = drift(t, 6, 4);
    ctx.save(); ctx.translate(dr.x, dr.y); face(ctx, x, y, s, P, ex, Lt, t, {}); ctx.restore();
    ember(ctx, x + 40 + dr.x, y - 60 * s + dr.y, 260, t, 0.5 + 0.5 * u);
    edgeDark(ctx, 0.3, 0.45);
    yearStamp(ctx, t, { y: 220, size: 110 });
}, { post: { grade: 'rgba(70,50,30,0.14)' } });
// ---------------------------------------------------------------- 54.0 – 54.857: the hysterical run — every face we have met, a cut per syllable
const HYST = [54.0, 54.107, 54.214, 54.321, 54.429, 54.536, 54.643, 54.75];
shot(54.0, 54.857, (ctx, tl, t) => {
    let i = 0; for (let k = 0; k < HYST.length; k++) if (t >= HYST[k] - 0.01) i = k;
    const cast = [SUFF.w, SUFF.g, SUFF.e, agedPersona(0.3), SUFF.w, SUFF.g, Object.assign({ seed: 3 }, PERS.m1), SUFF.e][i], tc = t - HYST[i];
    const bg = [{ tod: 'day', houseX: 860 }, { tod: 'dusk', houseX: 200, sunX: 800 }, { tod: 'night', house: false, fire: true, fireX: 200 }][i % 3];
    const F = [[2.4, -0.36, -0.2, 640, 900], [1.8, 0.4, 0.2, 430, 870], [2.7, -0.2, 0.3, 600, 950], [2.0, 0.42, -0.15, 420, 880], [1.7, -0.44, 0.1, 650, 860], [2.5, 0.3, -0.3, 440, 920], [2.1, -0.38, 0.15, 620, 880], [2.9, 0.1, -0.1, 540, 960]][i];
    const ex = sufEx(t, 1.25, { yaw: F[1] }); ex.pitch = (ex.pitch || 0) + F[2];
    cuFace(ctx, t, cast, ex, i % 3 === 2 ? LIGHTS.fire : LIGHTS.sun, { s: F[0] * (1 + 0.05 * Math.exp(-tc / 0.06)), x: F[3], y: F[4], voice: 'lf', tremor: 1.5, key: 'h' + i % 3, bgo: Object.assign({ blur: 14 }, bg) });
    grade(ctx, '#ff2a1a', 0.1 + 0.03 * i, 'soft-light');
    edgeDark(ctx, 0.35, 0.45);
    if (tc < 0.035) flash(ctx, (1 - tc / 0.035) * 0.1, '255,230,220');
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
}, { post: { grade: 'rgba(90,40,40,0.2)' }, flash: 0.25 });
// 56.143 – 57.857: inside: the brain turns red; holes open on every laugh; the Purkinje cells go dark
shot(56.143, 57.857, (ctx, tl, t, d) => {
    const u = easeInOut(span(tl, 0, d), 2);
    ctx.fillStyle = '#060204'; ctx.fillRect(0, 0, W, H);
    tissueBg(ctx, t, { red: 0.6 + 0.4 * u, k: 0.9 });
    const z = lerp(1.25, 1.45, u), cx = 520, cy = 900;
    xrayHead(ctx, cx, cy, 1.15 * z, t, { xray: 1, jaw: clamp(E('lf', t) * 1.2), focus: 1, decay: lerp(0.3, 0.8, u), red: lerp(0.5, 1, u) });
    const k = pulses(sylls('lf', t - 1, t + 0.05).map(s => s.t ?? s), t, 0.12);
    glow(ctx, cx + 170 * z, cy + 90 * z, 360, '#ff3a1a', 0.2 + 0.3 * k, 'lighter');
    // match cut: we arrive through her eye — the pupil opens into the x-ray on the laugh (56.143)
    const io = easeInOut(span(tl, 0, 0.42), 2.4);
    if (io < 1) {
        const ex_ = clamp(1 - io), R0 = lerp(30, 1500, io), ecx = 225, ecy = 780;
        ctx.save(); ctx.beginPath(); ctx.rect(0, 0, W, H); ctx.arc(ecx, ecy, R0, 0, TAU, true); ctx.clip('evenodd');
        face(ctx, 540, 900, 5.2 * (1 + 0.35 * io), SUFF.w, Object.assign(laughEx(t, 'lf', { fear: 1, tear: 1, stream: 1 }), { squint: 0, open: 1.2, wide: 0.6, lookX: 0, lookY: 0, blink: 0 }), LIGHTS.dusk, t, {});
        ctx.restore();
        ctx.strokeStyle = `rgba(255,90,60,${0.6 * ex_})`; ctx.lineWidth = 14; ctx.beginPath(); ctx.arc(ecx, ecy, R0, 0, TAU); ctx.stroke();
    }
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
    ctx.save(); ctx.translate(3 * shake * Math.sin(t * 90), 2 * shake * Math.cos(t * 77)); const zz = 1 + 0.025 * shake; ctx.translate(540, 960); ctx.scale(zz, zz); ctx.translate(-540, -960);
    tissueBg(ctx, t, { red: 1, k: 1, motes: 60 });
    soft(ctx, 'pkd', 3, x => purkinjeRow(x, t, { x: 0, y: 320, z: 0.85, r: 0 }, { decay: 0.9 }), 0.55);
    const r = rngFrom(91);
    for (let i = 0; i < 16; i++) { const th = 59.6 + i * 0.13, x = 100 + r() * 880, y = 500 + r() * 1100, rr = 50 + r() * 80, kk = clamp((t - th) / 0.1); if (kk > 0) vacuole(ctx, x, y, rr, kk, t, i + 20, Math.exp(-(t - th) / 0.12)); }
    fibril(ctx, 120, 1650, 960, 1500, t, { w: 46, pitch: 16, glowK: 0.8, grow: easeOut(span(tl, 0, 1.5)) });
    for (let i = 0; i < 6; i++) { const ph = clamp(u * 1.2 - i * 0.1); prp(ctx, lerp(200 + i * 120, 300 + i * 110, ph), lerp(700, 1540, ph), 0.36, i + t * 0.4, 1, t, i + 40, {}); }
    ctx.restore();
    // the stop (61.714): one last hole opens in the middle of the tissue and swallows the frame
    const sw = easeIn(span(t, 61.3, 61.714), 2.2);
    if (sw > 0) { const R0 = 1300 * sw; ctx.fillStyle = '#000'; ctx.beginPath(); ctx.arc(560, 980, R0, 0, TAU); ctx.fill();
        ctx.strokeStyle = `rgba(255,120,100,${0.5 * (1 - sw)})`; ctx.lineWidth = 18; ctx.stroke(); ctx.strokeStyle = `rgba(120,10,20,${0.6 * (1 - sw)})`; ctx.lineWidth = 50; ctx.stroke(); }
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
    const u = easeInOut(span(tl, 0, d), 2), cam = { x: -20, y: lerp(40, 0, u), z: lerp(1.08, 1.15, u), r: -0.02 };
    L(ctx, cam, 1, () => {
        desk(ctx, t, { lampX: 200, lampY: 300 });
        paper(ctx, 540, 960, 900, 900, -0.03, { seed: 8, draw: (c, w, h) => { c.save(); c.translate(-w / 2, -h / 2); caseChart(c, 110, 180, 700, 500, t, easeInOut(span(t, 61.85, 63.3), 1.6)); c.restore(); } });
        notebook(ctx, 640, 1720, 0.6, 0.08, t, { lines: 12, head: 'Kuru — 1957 – 2005' });
        hurricaneLamp(ctx, 140, 700, 0.8, t, 0.8);
    });
    // the crowd bursts out (62.9): the light returns — a warm flood across the desk, the next scene breaking in
    const b = easeOut(span(t, 62.9, 63.43), 2);
    if (b > 0) { const xw = lerp(-300, 1400, b); ctx.save(); ctx.globalCompositeOperation = 'lighter';
        ctx.fillStyle = lg(ctx, xw - 500, 0, xw + 200, 0, [[0, 'rgba(255,220,150,0)'], [0.7, `rgba(255,220,150,${0.3 * b})`], [1, 'rgba(255,220,150,0)']]);
        ctx.beginPath(); ctx.moveTo(xw - 700, 0); ctx.lineTo(xw + 200, 0); ctx.lineTo(xw + 600, H); ctx.lineTo(xw - 300, H); ctx.closePath(); ctx.fill(); ctx.restore();
        grade(ctx, '#ffd890', 0.2 * b, 'soft-light'); }
}, { post: { grade: 'rgba(80,60,30,0.16)' } });
// ---------------------------------------------------------------- 63.429 – 67.593: the callback
// 63.429 – 65.143: "Cases slowly declined." — the same extreme close-up as the opening; but this is her granddaughter,
// healthy, laughing freely in the morning sun; the camera pulls back the same way, into the village today
const GRAND = Object.assign({ seed: 9 }, PERS.g1);
shot(63.429, 64.714, (ctx, tl, t, d) => {
    const Lt = LIGHTS.sun, u = easeInOut(span(tl, 0, d), 2);
    const ex = laughEx(t, 'lf', { fear: 0, tear: 0, stream: 0, sweat: 0, gain: 0.9 }); ex.lookX = 0.25; ex.yaw = 0.3 + ex.yaw; ex.pitch = (ex.pitch || 0) - 0.12; ex.browUp = 0.25;
    cuFace(ctx, t, GRAND, ex, Lt, { s: lerp(2.7, 2.15, u), x: lerp(480, 460, u), y: lerp(820, 860, u), voice: 'lf', key: 'grand', bgo: { tod: 'morning', blur: 12, houseX: 300, sunX: 860 } });
    shafts(ctx, t, { x: 760, y: -200, ang: -0.3, n: 6, a: 0.16, w: 90, c: '#fff0c0' });
    edgeDark(ctx, 0.2, 0.35);
}, { post: { grade: 'rgba(80,60,30,0.08)' }, flash: 0.15 });
// 64.714 – 65.143: the male answer — her father laughs with her; children run across the yard of today's village
shot(64.714, 65.143, (ctx, tl, t) => {
    const Lt = LIGHTS.sun, cam = { x: 0, y: 220, z: 1.5 + 0.05 * tl, r: 0 };
    villageSet(ctx, t, cam, { tod: 'morning', era: 1, sunX: 860, sunY: 520, dof: 2.5, mist: 0.9, smoke: 0.3, near: (c) => {
        figure(c, 330, 1830, 0.85, Object.assign({ seed: 3 }, PERS.m1), idlePose(t, { dir: 1, over: { turn: 0.4, lean: 0.08, handN: [140, 40], ex: laughEx(t, 'lm', { fear: 0, tear: 0, stream: 0, sweat: 0, gain: 0.9 }) } }), Lt, t);
        figure(c, 760, 1850, 0.72, GRAND, idlePose(t + 1, { dir: -1, over: { turn: 0.45, handN: [100, -100], handF: [-40, 40], ex: laughEx(t, 'lf', { fear: 0, tear: 0, stream: 0, sweat: 0, gain: 0.8 }) } }), Lt, t);
    } });
}, { post: { grade: 'rgba(80,60,30,0.08)' }, flash: 0.15 });
// 65.143 – 67.593: the title on the final hit; the camera rises over the green hills into the morning; fade
shot(65.143, 67.6, (ctx, tl, t, d) => {
    const u = easeInOut(span(tl, 0, d), 2), cam = { x: 0, y: lerp(-80, -380, u), z: lerp(1.0, 1.08, u), r: 0 };
    villageSet(ctx, t, cam, { tod: 'morning', era: 1, sunX: 860, sunY: 480, dof: 1.5, mist: 1.2, smoke: 0.3 });
    grade(ctx, '#000000', 0.25, 'multiply');
}, { post: { grade: 'rgba(80,60,30,0.1)' }, flash: 0.25 });
