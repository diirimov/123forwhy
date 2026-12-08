// ============================================================================
// HANTAVIRUS 1993 · V2 · the opening (0 – 7.059): the hook, under the only spoken line
// "In 1993, people started drowning on dry land." (In 0.13 · 1993 0.43 · people 1.46 · started 1.86 ·
// drowning 2.21 · on 2.60 · dry 2.70 · land 2.95; voice 0.12–3.63). Kick on every beat from 0; claps from 3.971;
// tom fill 6.618–6.955 + riser into the GROOVE A crash at 7.059.
// The image system of the whole film is set here: a dry desert painted as if it were underwater (caustic light
// rippling over sand and skin, bubbles escaping a mouth into dry air): drowning on dry land.
// ============================================================================
'use strict';
const RUN = HV.runner, FIA = HV.fian;
const LT_DAWN = { x: 0.62, key: '#ffcf98', amb: '#2a2238', rim: '#ffd8a8', rimK: 0.95, k: 1 };
const LT_DAWNB = { x: 0.55, key: '#bfe4ff', amb: '#14203a', rim: '#9ae0ff', rimK: 1.0, k: 0.9 };   // the "underwater" key
const HV_EV = k => (BM.events[k] || []).map(e => e.t ?? e);
const HK = HV_EV('kick'), HC = HV_EV('clap'), HT = HV_EV('tom'), HH = HV_EV('hook');
function hvSince(list, t) { let d = Infinity; for (const x of list) if (x <= t + 1e-6) d = t - x; return d; }
function hvPls(list, t, tau = 0.12) { const d = hvSince(list, t); return d === Infinity ? 0 : Math.exp(-d / tau); }
// ---------------------------------------------------------------- water light in dry air
// caustics: the classic iterated-sine water caustic, evaluated per frame on a small buffer, scaled up soft, screened on
function hvCaustics(ctx, t, a = 0.5, o = {}) {
    const w = 120, h = 214, c = pooled('caus', w, h), x = c.getContext('2d'), img = x.createImageData(w, h), D = img.data, sc = o.sc ?? 1, sp = o.speed ?? 0.5;
    const tt = t * sp + 23;
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
        let px = (i / w) * 6.28318 * 1.6 * sc - 250, py = (j / w) * 6.28318 * 1.6 * sc - 250, ix = px, iy = py, cc = 1;
        for (let n = 0; n < 4; n++) { const tn = tt * (1 - 3.5 / (n + 1)); const nx = px + Math.cos(tn - ix) + Math.sin(tn + iy), ny = py + Math.sin(tn - iy) + Math.cos(tn + ix); ix = nx; iy = ny;
            cc += 1 / Math.hypot(px / (Math.sin(ix + tn) / 0.005), py / (Math.cos(iy + tn) / 0.005)); }
        cc /= 4; cc = 1.17 - Math.pow(cc, 1.4); const v = Math.pow(Math.abs(cc), 8);
        const k = (j * w + i) * 4, b = clamp(v) * 255; D[k] = b * 0.75; D[k + 1] = b * 0.95; D[k + 2] = b; D[k + 3] = 255; }
    x.putImageData(img, 0, 0);
    ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalCompositeOperation = 'screen'; ctx.globalAlpha = a; ctx.imageSmoothingEnabled = true; ctx.imageSmoothingQuality = 'high';
    if (o.clip) { ctx.beginPath(); ctx.rect(...o.clip); ctx.clip(); }
    ctx.filter = 'blur(2px)'; ctx.drawImage(c, 0, 0, w, h, o.x ?? 0, o.y ?? 0, o.w ?? W, o.h ?? H); ctx.filter = 'none'; ctx.restore();
}
// a bubble: a thin bright ring, a highlight, a faint refraction of the dark inside
function hvBubble(ctx, x, y, r, a = 1) {
    ctx.fillStyle = `rgba(190,230,255,${0.12 * a})`; ellipse(ctx, x, y, r, r); ctx.fill();
    ctx.strokeStyle = `rgba(235,250,255,${0.85 * a})`; ctx.lineWidth = Math.max(1.2, r * 0.13); ellipse(ctx, x, y, r, r); ctx.stroke();
    ctx.fillStyle = `rgba(255,255,255,${0.9 * a})`; ellipse(ctx, x - r * 0.38, y - r * 0.4, r * 0.24, r * 0.17, -0.6); ctx.fill();
    ctx.strokeStyle = `rgba(255,255,255,${0.45 * a})`; ctx.lineWidth = Math.max(1, r * 0.08); ctx.beginPath(); ctx.arc(x, y, r * 0.7, 0.3, 1.2); ctx.stroke();
}
// a stream of bubbles escaping a point (the mouth) and rising, wobbling, growing; `bursts` are times of big exhalations
function hvBubbleStream(ctx, t, x, y, s, k, bursts = [], seed = 3, drift = 0) {
    if (k <= 0.01) return;
    for (let i = 0; i < 26; i++) { const h1 = hash(i * 7 + seed), h2 = hash(i * 13 + seed), born = (h1 * 2.2), life = 1.3 + h2;
        const age = ((t - born) % life + life) % life, u = age / life, rr = (4 + 10 * h2) * (1 + u * 0.8) * s;
        hvBubble(ctx, x + Math.sin(age * (5 + h1 * 4) + i) * 14 * s * (0.3 + u) + (h1 - 0.5) * 30 * s + drift * age * (200 + 120 * h1) * s, y - age * (220 + 160 * h2) * s * (drift ? 0.55 : 1), rr, k * (u < 0.1 ? u / 0.1 : 1) * (1 - Math.pow(u, 3))); }
    for (const b of bursts) { const d = t - b; if (d < 0 || d > 1.4) continue;
        for (let i = 0; i < 16; i++) { const h1 = hash(i * 31 + b * 100), h2 = hash(i * 17 + b * 50), sp = 300 + 500 * h1, rr = (8 + 22 * h2) * s * (1 + d * 0.5);
            hvBubble(ctx, x + (h2 - 0.5) * 120 * s * (0.3 + d) + Math.sin(d * 8 + i) * 10 * s + drift * d * (400 + 300 * h1) * s, y - 10 * s - d * sp * s - d * d * 120 * s, rr, k * clamp(1 - d / 1.4) * clamp(d / 0.05)); } }
}
// the underwater wash: a blue-green tint deepening, light from above (the surface), drifting particles
function hvSubmerge(ctx, t, k) {
    if (k <= 0.01) return;
    ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.globalCompositeOperation = 'soft-light'; ctx.fillStyle = `rgba(20,120,170,${0.55 * k})`; ctx.fillRect(0, 0, W, H);
    ctx.globalCompositeOperation = 'source-over'; ctx.fillStyle = lg(ctx, 0, 0, 0, H, [[0, `rgba(120,220,255,${0.08 * k})`], [1, `rgba(0,20,50,${0.4 * k})`]]); ctx.fillRect(0, 0, W, H);
    ctx.restore();
}
// ---------------------------------------------------------------- the runner, bust, running at the camera
// the stride locks to the kicks: the foot lands on each kick (the body at its lowest), the shoulders rotate
// against the stride, the arms pump into frame (near and far hand alternate on each beat).
// a forearm with real form: tapered from the elbow to the wrist, shaded across its axis, the brachioradialis swell,
// the ulna ridge, a few veins; then the hand at the wrist (ttHand without its own tube)
function hvForearm(ctx, ex, ey, wx, wy, s, S, Lt, ho = {}) {
    const lx = Lt.x ?? 0.5, a = Math.atan2(wy - ey, wx - ex), L_ = Math.hypot(wx - ex, wy - ey), nx = -Math.sin(a), ny = Math.cos(a), w0 = 58 * s, w1 = 34 * s;
    const P = [[ex + nx * w0, ey + ny * w0], [lerp(ex, wx, 0.3) + nx * w0 * 1.08, lerp(ey, wy, 0.3) + ny * w0 * 1.08], [wx + nx * w1, wy + ny * w1], [wx - nx * w1 * 0.9, wy - ny * w1 * 0.9], [lerp(ex, wx, 0.4) - nx * w0 * 0.92, lerp(ey, wy, 0.4) - ny * w0 * 0.92], [ex - nx * w0 * 0.95, ey - ny * w0 * 0.95]];
    smoothPath(ctx, P, true, 0.4); ctx.fillStyle = ttLimbG(ctx, ex, ey, wx, wy, w0, S.base, 0, lx); ctx.fill(); ctx.strokeStyle = col(S.dark, 0.5); ctx.lineWidth = 2.4; ctx.stroke();
    ctx.save(); smoothPath(ctx, P, true, 0.4); ctx.clip();
    ctx.strokeStyle = col(S.light, 0.35); ctx.lineWidth = 10 * s; ctx.beginPath(); ctx.moveTo(lerp(ex, wx, 0.1) + nx * w0 * 0.5, lerp(ey, wy, 0.1) + ny * w0 * 0.5); ctx.quadraticCurveTo(lerp(ex, wx, 0.4) + nx * w0 * 0.75, lerp(ey, wy, 0.4) + ny * w0 * 0.75, wx + nx * w1 * 0.4, wy + ny * w1 * 0.4); ctx.stroke();
    ctx.strokeStyle = col(S.dark, 0.25); ctx.lineWidth = 3 * s; ctx.beginPath(); ctx.moveTo(lerp(ex, wx, 0.15) - nx * w0 * 0.3, lerp(ey, wy, 0.15) - ny * w0 * 0.3); ctx.quadraticCurveTo(lerp(ex, wx, 0.6) - nx * w0 * 0.1, lerp(ey, wy, 0.6) - ny * w0 * 0.1, wx - nx * w1 * 0.2, wy - ny * w1 * 0.2); ctx.stroke();
    ctx.strokeStyle = col('#4a5a8a', 0.18); ctx.lineWidth = 3 * s; ctx.beginPath(); ctx.moveTo(lerp(ex, wx, 0.5) + nx * w0 * 0.2, lerp(ey, wy, 0.5) + ny * w0 * 0.2); ctx.quadraticCurveTo(lerp(ex, wx, 0.75) + nx * w0 * 0.05, lerp(ey, wy, 0.75), wx + nx * w1 * 0.1, wy + ny * w1 * 0.1); ctx.stroke();
    const r = rngFrom(4); for (let k = 0; k < 14; k++) { const u = r(), v = (r() - 0.5) * 1.4; ctx.fillStyle = `rgba(255,246,232,${0.25 + r() * 0.3})`; ellipse(ctx, lerp(ex, wx, u) + nx * w0 * v * (1 - u * 0.4), lerp(ey, wy, u) + ny * w0 * v * (1 - u * 0.4), 2 * s, 3 * s); ctx.fill(); }   // sweat
    ctx.restore();
    ttHand(ctx, wx + Math.cos(a) * 20 * s, wy + Math.sin(a) * 20 * s, (ho.hs ?? 0.9) * s, a + Math.PI / 2, ho.side ?? 1, S, Lt, Object.assign({ arm: false, back: true }, ho));
}
function hvRunBob(t) { const d = hvSince(HK, t), ph = clamp(d / BM.beat), side = Math.round((t - (t - d)) / BM.beat) % 2;
    const n = HK.filter(x => x <= t + 1e-6).length; return { y: -Math.sin(ph * Math.PI) * 22 + 8 * Math.exp(-d / 0.05), roll: (n % 2 ? 1 : -1) * 0.035 * Math.cos(ph * Math.PI), side: n % 2 ? 1 : -1, ph }; }
function hvRunArms(ctx, t, x, y, s, P, Lt, k = 1, o = {}) {
    // two forearms swinging up from the bottom edge: the hand (a loose fist) rises to chest height on its beat
    const n = HK.filter(q => q <= t + 1e-6).length, d = hvSince(HK, t), ph = clamp(d / BM.beat);
    for (const sd of [-1, 1]) { const mine = (n % 2 ? 1 : -1) === sd, u = mine ? Math.sin(ph * Math.PI * 0.5 + Math.PI * 0.5) : Math.sin(ph * Math.PI * 0.5);   // up then down
        const lift = (mine ? 1 - ph : ph) * k, hx = x + sd * (310 - 30 * lift) * s, hy = y + (600 - 220 * lift) * s + (o.drop || 0);
        ttHand(ctx, hx, hy, 0.95 * s, sd * (0.35 - 0.25 * lift), sd, P.skin, Lt, { arm: true, armLen: 520, curl: 0.72, back: true, spread: 0.05 }); }
}
function hvRunnerBust(ctx, t, x, y, s, ex, Lt, o = {}) {
    const b = hvRunBob(t);
    ctx.save(); ctx.translate(x, y + b.y * s); ctx.rotate(b.roll);
    hvFace(ctx, 0, 0, s, RUN, Object.assign({ sweat: 0.7, roll: b.roll * 0.6 }, ex), Lt, t);
    ctx.restore();
    if (o.arms !== false) hvRunArms(ctx, t, x, y + b.y * s, s, RUN, Lt, o.armK ?? 1, o);
    return b;
}
// ---------------------------------------------------------------- 1 · "In 1993," (0 – 1.46): the runner at dawn
// MCU, slight low angle, camera retreating ahead of him. He runs hard and steady on the kicks; sweat, the red
// headband; the sun just over the mesas behind his shoulder. On 1993 (0.43) the first hitch: he coughs a breath
// and a thin stream of bubbles slips from his lips into the dry air; caustic light starts to ripple over him.
shot(0, 1.46, (ctx, lt, t) => {
    const cam = { x: 40 - lt * 30, y: -30, z: 1.0 + lt * 0.02, r: 0 };
    soft(ctx, 'h1bg', 5, c => hvDesert(c, t, cam, { tod: 'dawn', hz: 1120, sunX: 840, sunY: 1050, disc: true, dustN: 60 }));
    // sun flare behind his right shoulder
    glow(ctx, 840, 1050, 520, '#ffcf98', 0.35, 'screen');
    const hitch = smooth(span(t, 0.43, 0.6)) * (1 - 0.6 * smooth(span(t, 0.7, 1.2)));
    const ex = { breath: 0.35 + 0.25 * Math.sin(t * 9), jaw: 0.28 + 0.18 * hitch + 0.06 * Math.sin(t * 9), browIn: 0.25 + 0.35 * hitch, browUp: 0.15 + 0.25 * hitch, squint: 0.25 - 0.2 * hitch, wide: 0.15 * hitch, lookX: 0.04, lookY: -0.04, yaw: 0.08, flare: 0.4, sweat: 0.75, shoulders: 0.15 * hitch };
    hvRunnerBust(ctx, t, 520, 740, 1.72, ex, LT_DAWN, { arms: false });
    // the first bubbles (from 1993 on), caustics creeping in from the top
    const bk = smooth(span(t, 0.43, 0.75));
    hvBubbleStream(ctx, t, 520 + 80, 740 + hvRunBob(t).y * 1.72 + 128 * 1.72, 1.0, bk * 0.85, [0.45], 5, 1);
    hvCaustics(ctx, t, 0.22 * smooth(span(t, 0.4, 1.4)), { sc: 1.1 });
}, { post: { grade: 'rgba(80,40,90,0.16)' }, name: 'hook runner MCU' });
// ---------------------------------------------------------------- 2 · "people started" (1.46 – 2.21): ECU, the gasp
// Closer, he slows; the breath will not come. His mouth opens wide on "started" (1.86): a burst of bubbles; his hand
// flies to his throat; the world turns blue-green, the caustics play over his face: he is underwater in the desert.
shot(1.46, 2.206, (ctx, lt, t) => {
    const cam = { x: 60, y: 0, z: 1.06 + lt * 0.05, r: 0 };
    const gasp = smooth(span(t, 1.8, 1.95)), sub = smooth(span(t, 1.5, 2.2));
    soft(ctx, 'h2bg', 7, c => hvDesert(c, t, cam, { tod: 'dawn', hz: 1260, sunX: 900, sunY: 1180, disc: true, dustN: 30 }));
    glow(ctx, 900, 1180, 500, '#ffcf98', 0.3 * (1 - sub * 0.6), 'screen');
    const kick = hvPls(HK, t, 0.08), sh = shake(t, 2 + 6 * gasp + 3 * kick, 4, 12);
    const ex = { breath: 0.8 * gasp + 0.3, jaw: 0.35 + 0.55 * gasp + 0.05 * Math.sin(t * 30) * gasp, browIn: 0.6 + 0.3 * gasp, browUp: 0.55 + 0.35 * gasp, wide: 0.3 + 0.6 * gasp, flare: 0.8, nostril: 0.6 * gasp, neck: 0.7 * gasp, shoulders: 0.5 * gasp, lookY: -0.12 * gasp, lookX: 0.02, pitch: -0.08 * gasp, sweat: 0.9, cyan: 0.25 * sub, pallor: 0.1 * sub, yaw: 0.05, tear: 0.2 * gasp };
    const x = 540 + sh.x, y = 640 + sh.y, s = 1.92 + 0.06 * lt;
    ctx.save(); ctx.rotate(sh.r); hvFace(ctx, x, y, s, RUN, ex, Object.assign({}, LT_DAWN, { key: mix_('#ffcf98', '#bfe4ff', sub), rim: mix_('#ffd8a8', '#9ae0ff', sub) }), t); ctx.restore();
    // the hand: it comes up from below and clutches at the throat (fingers together, not a splayed fan)
    const hu = easeOut(clamp((t - 1.62) / 0.3), 3);
    if (hu > 0) { const wy = lerp(2200, y + 400 * s, hu), wx = x + 70; hvForearm(ctx, wx + 90, wy + 520, wx, wy, 1.9, RUN.skin, LT_DAWN, { curl: 0.55 + 0.25 * gasp, spread: 0.0, hs: 1.05, side: -1 }); }
    hvSubmerge(ctx, t, sub * 0.85);
    hvCaustics(ctx, t, 0.3 + 0.25 * sub, { sc: 1.0 });
    hvBubbleStream(ctx, t, x + 70, y + 150 * s, 1.4, 0.8 + 0.2 * gasp, [1.86], 9, 1);
}, { post: { grade: 'rgba(20,80,120,0.2)' }, name: 'hook gasp ECU' });
// ---------------------------------------------------------------- 3 · "drowning" (2.206 – 2.95): through the chest
// Cut on the kick at "drowning": the X-ray. Both lungs fill from the bottom while we watch (0.1 -> 0.75), bubbles
// rush up the airways; on each kick the fluid sloshes higher.
shot(2.206, 2.95, (ctx, lt, t) => {
    const cam = { x: 0, y: 40 - lt * 40, z: 1.08 + lt * 0.08, r: 0 }, kick = hvPls(HK, t, 0.1);
    const fl = 0.12 + 0.62 * easeInOut(clamp(lt / 0.72), 2) + 0.03 * kick;
    hvLungsM(ctx, t, cam, { flood: fl, hr: 138, rate: 6, air: false });
    layer(ctx, cam, 1, () => { for (let k = 0; k < 3; k++) hvBubbleStream(ctx, t, 540 + (k - 1) * 30, 640 - k * 40, 0.8, 0.8, [2.206, 2.647], 20 + k); });
    hvCaustics(ctx, t, 0.12, { sc: 1.3 });
}, { post: { grade: 'rgba(30,60,120,0.2)' }, name: 'hook lungs flood' });
// ---------------------------------------------------------------- 4 · "on dry land" (2.95 – 3.529): he goes down
// Wide, low on the cracked lakebed: he staggers and drops to his knees on the kick at 3.088; dust bursts from the
// clay; one hand on his chest, the other braced on the ground. The playa runs to the mesas; nothing for miles.
function hvKneelPose(t, t0, o = {}) {
    const u = easeIn(clamp((t - t0 + 0.13) / 0.13), 2), heave = Math.max(0, Math.sin((t - t0) * 9)) * 0.5 * clamp((t - t0) / 0.3);
    return { dir: o.dir ?? 1, turn: 0.3, kneel: u, lean: lerp(0.28, 0.34, u), hx: lerp(-30, 0, u), hy: lerp(-20, 0, u), footN: [lerp(150, 80, u), 0], footF: [lerp(-120, -60, u), 0],
        handN: [lerp(80, 150, u), lerp(260, 600, u)], handF: [lerp(70, 60, u), lerp(240, 120, u)], curlN: 0.2, curlF: 0.7,
        ex: Object.assign({ jaw: 0.75, wide: 0.6, browIn: 0.7, browUp: 0.6, breath: 0.9, shoulders: 0.4 + heave, neck: 0.6, flare: 1, cyan: 0.35, pallor: 0.15, sweat: 0.9, lookY: 0.15, pitch: 0.1 }, o.ex || {}) };
}
function hvDustBurst(ctx, t, t0, x, y, s, T, n = 30) {
    const d = t - t0; if (d < 0 || d > 2.2) return; const r = rngFrom(Math.round(t0 * 100));
    for (let k = 0; k < n; k++) { const a = Math.PI + r() * Math.PI, sp = (120 + r() * 380) * s, px = x + Math.cos(a) * sp * (1 - Math.exp(-d * 3)) * 1.4, py = y + Math.sin(a) * sp * 0.35 * (1 - Math.exp(-d * 3)) - d * 40 * s, rr = (30 + r() * 70) * s * (0.5 + d);
        ctx.fillStyle = rg(ctx, px, py, 1, rr, [[0, col(mix(T.ground, T.key, 0.3), 0.35 * (1 - d / 2.2))], [1, col(T.ground, 0)]]); ctx.fillRect(px - rr, py - rr, rr * 2, rr * 2); }
}
// backlit silhouette: the figure is drawn offscreen, filled with a dusky body colour, and the sun burns a rim around
// its outline (a copy tinted the rim colour, then the dark body shifted away from the light). Hides rig joints in wides.
function hvSilhouette(ctx, cam, fn, o = {}) {
    const c = pooled('hvsil', W, H), x = c.getContext('2d');
    let ret; layer(x, cam, 1, () => { ret = fn(x); });
    const r = pooled('hvsilr', W, H), rx = r.getContext('2d');
    rx.drawImage(c, 0, 0); rx.globalCompositeOperation = 'source-atop'; rx.fillStyle = o.rim || '#ffd6a0'; rx.fillRect(0, 0, W, H);
    x.globalCompositeOperation = 'source-atop';
    const g = x.createLinearGradient(0, o.y0 ?? 900, 0, o.y1 ?? 1800); g.addColorStop(0, o.top || '#3a2436'); g.addColorStop(1, o.bot || '#1c1220');
    x.fillStyle = g; x.fillRect(0, 0, W, H);
    // keep a ghost of the drawn detail (headband, bib) so it is not a flat cut-out
    x.globalCompositeOperation = 'source-over';
    ctx.save(); ctx.globalAlpha = 0.9; ctx.drawImage(r, 0, 0); ctx.restore();
    const dx = o.dx ?? 0, dy = o.dy ?? 3;
    ctx.save(); ctx.translate(dx, dy); ctx.scale(1, 1); ctx.drawImage(c, 0, 0); ctx.restore();
    ctx.save(); ctx.globalAlpha = o.ghost ?? 0.16; ctx.globalCompositeOperation = 'soft-light'; layer(ctx, cam, 1, () => fn(ctx, true)); ctx.restore();
    glow(ctx, o.gx ?? 540, o.gy ?? 1100, o.gr ?? 260, o.rim || '#ffd6a0', 0.12, 'screen');
    return ret;
}
shot(2.95, 3.529, (ctx, lt, t) => {
    const cam = { x: -20 + lt * 20, y: 60, z: 1.0 + lt * 0.03, r: -0.01 }, T = HV_TOD.dawn, kneelT = 3.088;
    hvDesert(ctx, t, cam, { tod: 'dawn', hz: 1000, sunX: 560, sunY: 985, disc: true, sunA: 0.85, rayK: 0.8, dustN: 70, clear: [200, 900, 1200] });
    const pose = tt => { const p = hvKneelPose(tt, kneelT); p.ex.yaw = 0.2; p.turn = 0.15; return p; };
    const F = hvSilhouette(ctx, cam, c => figF(c, 540, 1660, 1.32, Object.assign({}, RUN, { outfit: 'runner' }), pose, LT_DAWN, t, { lag: 0.5 }), { gx: 560, gy: 985, gr: 420 });
    layer(ctx, cam, 1, () => { hvDustBurst(ctx, t, kneelT, 540, 1660, 1.2, T, 26); if (F) hvBubbleStream(ctx, t, F.head[0] + 40, F.head[1] + 30, 0.7, 0.7, [3.088], 31, 1); });
    glow(ctx, 560, 985, 300, '#fff0d0', 0.35, 'screen');
    hvCaustics(ctx, t, 0.16, { sc: 1.6, clip: [0, 980, W, H - 980] });
}, { post: { grade: 'rgba(80,40,90,0.16)' }, name: 'hook knees wide' });
// ---------------------------------------------------------------- 5 · title (3.529 – 5.294): FOUR CORNERS, USA · 1993
// Low profile, the sun right behind him: he kneels in silhouette against the dawn, gasping on the claps (3.971,
// 4.853: the shoulders heave, a cough of bubbles). The title assembles from blowing dust grains in the sky.
shot(3.529, 5.294, (ctx, lt, t) => {
    const cam = { x: 30 - lt * 16, y: -20 + lt * 6, z: 1.04 + lt * 0.025, r: 0 }, T = HV_TOD.dawn;
    hvDesert(ctx, t, cam, { tod: 'dawn', hz: 1180, sunX: 600, sunY: 1150, disc: true, sunA: 0.75, rayK: 0.9, dustN: 120, plants: false, seed: 2 });
    const clapH = hvPls(HC, t, 0.16);
    layer(ctx, cam, 1, () => {
        // a few sage and a juniper on the playa edge so the ground is never bare
        const tod = HV_TOD.dawn; hvSage(ctx, 140, 1580, 1.0, tod, t, 4, { sunL: -1 }); hvTuft(ctx, 960, 1560, 1.0, tod, t, 7, true); hvJuniper(ctx, 1000, 1500, 0.55, tod, t, 12, { sunL: -1 });
        const pose = tt => { const p = hvKneelPose(tt, 3.088, { dir: 1, ex: { yaw: 0.25, shoulders: 0.5 + 0.8 * hvPls(HC, tt, 0.16), jaw: 0.7 + 0.3 * hvPls(HC, tt, 0.16) } }); p.dir = 1; p.turn = 0.12; p.handF = [40, 130]; p.handN = [140, 610]; p.lean = 0.3 + 0.08 * hvPls(HC, tt, 0.2); return p; };
    });
    { const pose = tt => { const p = hvKneelPose(tt, 3.088, { dir: 1, ex: { yaw: 0.25, shoulders: 0.5 + 0.8 * hvPls(HC, tt, 0.16), jaw: 0.7 + 0.3 * hvPls(HC, tt, 0.16) } }); p.dir = 1; p.turn = 0.12; p.handF = [40, 130]; p.handN = [140, 610]; p.lean = 0.3 + 0.08 * hvPls(HC, tt, 0.2); return p; };
      hvSilhouette(ctx, cam, c => figF(c, 520, 1720, 1.18, Object.assign({}, RUN, { outfit: 'runner' }), pose, { x: -0.9, key: '#ffb070', amb: '#2a1a30', rim: '#ffe0b0', rimK: 1.2, k: 0.55 }, t, { lag: 0.5 }), { gx: 600, gy: 1150, gr: 500, y0: 1000, y1: 1750 }); }
    // rim light: the sun behind him burns around his silhouette
    glow(ctx, 600, 1150, 700, '#ffc890', 0.3 + 0.1 * clapH, 'screen');
    hvCaustics(ctx, t, 0.1, { sc: 1.7, clip: [0, 1180, W, H - 1180] });
}, { post: { grade: 'rgba(90,40,60,0.18)' }, name: 'title silhouette' });
// ---------------------------------------------------------------- 6 · (5.294 – 6.618): he looks up
// MCU from low in front, the sun right behind him (a burning rim, the face in cool shadow): he kneels, head bowed,
// fighting for each breath on the kicks; on the clap at 5.735 his shoulders heave; at 6.1 he lifts his head into
// the lens, eyes wide, a tear running: he does not understand what is happening to him.
shot(5.294, 6.618, (ctx, lt, t) => {
    const cam = { x: -20 + lt * 14, y: 0, z: 1.02 + lt * 0.03, r: 0.015 };
    soft(ctx, 'h6bg', 5, c => hvDesert(c, t, cam, { tod: 'dawn', hz: 1240, sunX: 600, sunY: 1150, disc: true, sunA: 0.8, dustN: 80, seed: 2 }));
    const kick = hvPls(HK, t, 0.1), clap = hvPls(HC, t, 0.16), up = smooth(span(t, 6.0, 6.35));
    const ex = { pitch: lerp(0.32, -0.02, up), lookY: lerp(0.35, -0.04, up), lookX: 0.02, jaw: 0.55 + 0.25 * kick + 0.15 * clap, breath: 0.5 + 0.5 * kick, shoulders: 0.35 + 0.5 * clap + 0.25 * kick, browIn: 0.8, browUp: 0.55 + 0.3 * up, wide: 0.2 + 0.6 * up, neck: 0.6, flare: 1, tear: 0.5 + 0.4 * up, stream: up, cyan: 0.35, pallor: 0.15, sweat: 0.9, yaw: -0.06 };
    const LB = { x: 0.15, key: '#c8b8d8', amb: '#1a1428', rim: '#ffd29a', rimK: 1.6, k: 0.75 };
    const y = 760 + 40 * (1 - up) + 10 * kick;
    hvFace(ctx, 540, y, 1.78, RUN, ex, LB, t);
    // the sun bleeds around his silhouette
    glow(ctx, 600, 1150, 620, '#ffcf98', 0.32 + 0.08 * kick, 'screen'); glow(ctx, 600, 1150, 160, '#fff4e0', 0.4, 'screen');
    hvCaustics(ctx, t, 0.2, { sc: 1.2 });
    hvBubbleStream(ctx, t, 540 + 90, y + 140 * 1.78, 0.9, 0.55, [5.735], 51, 1);
}, { post: { grade: 'rgba(70,40,90,0.18)' }, name: 'he looks up' });
