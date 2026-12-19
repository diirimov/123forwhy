// ============================================================================
// STOCKHOLM SYNDROME — 1973 · full film V3, section I (45.4545–52.7273 s): THE RESCUE (the music's climax)
// 28 August 1973, the sixth day: the police had drilled holes through the vault ceiling; they pumped tear gas in; the
// two robbers gave up within about half an hour; the vault was opened and the hostages were brought out into the
// daylight of Norrmalmstorg, past the press. Some of them later defended their captors.
//   I1 45.455 – 46.364  the CLIMAX hit: white gas jets burst down through the drilled holes; the lamp swings; dust
//                       falls; the gunman, the partner and Sven look up; Karin, close in the foreground, recoils
//   I2 46.364 – 47.273  Karin coughing (a cupped hand over her nose and mouth, eyes squeezed, watering); behind her in
//                       the gas Elin pulls the leather jacket's collar over her nose, Maj coughs into her fist, Sven
//                       bent double
//   I3 47.273 – 48.182  at floor level: the gunman's hand lays the submachine gun on the floor and, on the kick
//                       (47.727), pushes it away across the lino; the open hand rises out of frame
//   I4 48.182 – 49.091  the phone's answer: the round door swings open; white light floods through the gas; the two
//                       robbers stand with their hands up against it; police in gas masks come through as silhouettes
//   I5 49.091 – 50.909  HARD CUT to the warm daylight of the square: the hostages are led out of KREDITBANKEN toward the
//                       lens by officers, squinting, Elin still in the jacket; press photographers' flashes pop on the
//                       brass 3+3+2; a TV camera, the barriers, the crowd, police cars
//   I6 50.909 – 52.273  "Some defended their captors": the robbers are led to a police car; the gunman looks back;
//                       Karin steps toward the police with an open palm (don't hurt them), an officer holding her arm
//   I7 52.273 – 52.727  the Syndrum fill: a press camera fires its flash into the lens on each hit, the last flash
//                       blooms to white (J's first shot follows)
// Restraint: nobody is hurt; the gas is white/grey; the coughs are bodies (jolts, hunched shoulders), never voices.
// ============================================================================
'use strict';
ssSection(45.4545, 52.7273, 'I');
const sI_TB = 45.4545;   // the climax hit: the gas bursts in
// ---------------------------------------------------------------- music helpers
function sIEv(layer, a, b) { return (BM.events[layer] || []).map(e => e.t ?? e).filter(x => x >= a && x < b); }
// ---------------------------------------------------------------- gas: cached puff sprites
// A puff is a cluster of soft lobes (lighter on top, greyer underneath) with a feathered edge; three variants.
const sI_SPR = {};
function sIPuff(k) {
    const key = 'p' + k; if (sI_SPR[key]) return sI_SPR[key];
    const N = 256, c = mkCanvas(N, N), x = c.getContext('2d'), r = rngFrom(9100 + k * 31);
    for (let i = 0; i < 54; i++) { const a = r() * TAU, d = Math.pow(r(), 0.75) * 66, R = 20 + r() * 44, px = 128 + Math.cos(a) * d, py = 128 + Math.sin(a) * d * 0.78;
        const top = clamp(0.6 - (py - 128) / 110), lc = mix('#6e7680', '#ffffff', top);
        const g = x.createRadialGradient(px - R * 0.25, py - R * 0.3, R * 0.05, px, py, R); g.addColorStop(0, col(lc, 0.32)); g.addColorStop(0.55, col(lc, 0.17)); g.addColorStop(1, col(lc, 0));
        x.fillStyle = g; x.beginPath(); x.arc(px, py, R, 0, TAU); x.fill(); }
    x.globalCompositeOperation = 'destination-in'; const g2 = x.createRadialGradient(128, 128, 30, 128, 128, 128); g2.addColorStop(0, 'rgba(0,0,0,1)'); g2.addColorStop(0.7, 'rgba(0,0,0,0.75)'); g2.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = g2; x.fillRect(0, 0, N, N);
    return sI_SPR[key] = c;
}
// ---------------------------------------------------------------- the gas field (world metres, the vault's frame)
// The three drilled holes (X, Z) in the ceiling; each starts on the hit (a few ms apart) and keeps pouring.
const sI_HOLES = [[-0.35, 2.85, 0.0], [0.62, 3.45, 0.025], [1.12, 2.35, 0.05]];
// the room's fill: how much gas has built up (0 before the hit -> ~1 by 48 s)
function sIFog(t) { return smooth(span(t, sI_TB + 0.1, 48.4)); }
// every puff alive at t: {X, Y, Z, R (m), a (opacity)}; jets (fast columns spreading as they slow and sink) and the
// room haze (big slow puffs, low first: tear gas is heavier than air)
let sI_tNow = 0;
function sIGasPuffs(t, o = {}) {
    sI_tNow = t; const out = [], V = SS_VAULT;
    if (t >= sI_TB - 0.02 && !o.noJets) for (let h = 0; h < sI_HOLES.length; h++) { const [hx, hz, dl] = sI_HOLES[h], t0 = sI_TB + dl, rate = 40;
        const nMax = Math.floor((t - t0) * rate); if (nMax < 0) continue; for (let n = Math.max(0, nMax - Math.round(4.2 * rate)); n <= nMax; n++) { const tn = t0 + n / rate, a = t - tn; if (a < 0) continue;
            const r1 = hash(h * 97.1 + n * 1.37), r2 = hash(h * 31.7 + n * 2.71), r3 = hash(h * 13.3 + n * 4.19), burst = n < 6 ? 1.45 : 1;
            const dist = burst * 1.75 * (1 - Math.exp(-a / 0.32)) + 0.12 * a, Y = Math.max(0.12 + 0.2 * r3, V.H - dist), th = r1 * TAU;
            const low = clamp((0.9 - Y) / 0.7), spread = 0.1 * Math.sqrt(a) + (0.25 + 0.3 * r2) * a * (0.35 + 0.9 * low);
            const R = Math.min(1.1, 0.04 + 0.4 * Math.sqrt(a) * (0.8 + 0.4 * r3)), al = clamp(a / 0.04) * Math.exp(-a / 2.4) * (0.5 + 0.2 * r2) * (n < 6 ? 1.3 : 1);
            out.push({ X: hx + Math.cos(th) * spread, Y, Z: hz + Math.sin(th) * spread * 0.8, R, a: al, k: (h + n) % 3, rot: r3 * TAU + a * (r1 - 0.5) }); } }
    // gas rolling out along the ceiling from each hole (the jets' backwash), drifting outward and slowly down
    if (t >= sI_TB && !o.noJets) for (let h = 0; h < sI_HOLES.length; h++) { const [hx, hz, dl] = sI_HOLES[h], t0 = sI_TB + dl + 0.05, rate = 9, nMax = Math.floor((t - t0) * rate); if (nMax < 0) continue;
        for (let n = Math.max(0, nMax - 40); n <= nMax; n++) { const a = t - (t0 + n / rate); if (a < 0) continue; const r1 = hash(h * 53.1 + n * 1.91), r2 = hash(h * 17.7 + n * 3.13), th = r1 * TAU, d = 0.55 * Math.pow(a, 0.7) * (0.6 + 0.6 * r2);
            out.push({ X: hx + Math.cos(th) * d, Y: SS_VAULT.H - 0.12 - 0.08 * a - 0.1 * r2, Z: hz + Math.sin(th) * d * 0.7, R: Math.min(0.9, 0.15 + 0.3 * Math.sqrt(a)), a: clamp(a / 0.15) * Math.exp(-a / 3) * 0.32, k: (n + h) % 3, rot: r2 * TAU + a * 0.3 }); } }
    const fog = sIFog(t) * (o.fogK ?? 1);
    if (fog > 0.01) { const r = rngFrom(4471); for (let i = 0; i < 46; i++) { const X0 = -2.4 + r() * 4.8, Z0 = 0.5 + r() * 4.4, Yb = Math.pow(r(), 1.6) * 2.3, R = 0.45 + r() * 0.6, ph = r() * TAU, sp = 0.05 + r() * 0.08;
        const fill = clamp((sIFog(t) * 2.4) - Yb / 2.3 * 1.2);   // low layers fill first
        out.push({ X: X0 + Math.sin(t * sp * 3 + ph) * 0.25 + (t - sI_TB) * sp * (r() - 0.5), Y: Yb + 0.08 * Math.sin(t * 0.7 + ph), Z: Z0 + Math.cos(t * sp * 2 + ph) * 0.2, R, a: 0.34 * fog * fill, k: i % 3, rot: ph + t * sp }); } }
    return out;
}
// draw the puffs whose depth is in [zA, zB) in a half-resolution layer, lit by a multiply light map, then composited
//   o.lights [{x, y, r, c, a}] screen-space lights for the gas (shot space), o.amb its ambient, o.alpha, o.blur
function sIGasDraw(ctx, C, puffs, zA, zB, key, o = {}) {
    const d = 2, w = Math.ceil(W / d), h = Math.ceil(H / d), L = pooled('sIgas' + key, w, h), x = L.getContext('2d'), M = ctx.getTransform();
    x.setTransform(M.a / d, M.b / d, M.c / d, M.d / d, M.e / d, M.f / d);
    const vis = puffs.filter(p => p.Z >= zA && p.Z < zB && p.Z > (C.near ?? 0.3) + 0.05).sort((a, b) => b.Z - a.Z);
    if (o.cores) sIJetCores(x, C, sI_tNow, zA, zB);
    for (const p of vis) { const q = cvP(C, p.X, p.Y, p.Z), r = p.R * C.f / p.Z * 1.25; if (q[0] < -r || q[0] > W + r || q[1] < -r || q[1] > H + r || p.a < 0.004) continue;
        x.save(); x.globalAlpha = clamp(p.a * (o.k ?? 1)); x.translate(q[0], q[1]); x.rotate(p.rot || 0); x.drawImage(sIPuff(p.k), -r, -r, r * 2, r * 2); x.restore(); }
    if (o.lights) ssLightPass(x, o.amb || '#8a90a0', o.lights, { atop: true });
    ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = o.alpha ?? 1; if (o.blur) ctx.filter = `blur(${o.blur}px)`; ctx.drawImage(L, 0, 0, w, h, 0, 0, W, H); ctx.restore();
}
// a screen-space light for the gas from a world point
function sIL(C, X, Y, Z, r, c, a, o = {}) { const p = cvP(C, X, Y, Z); return Object.assign({ x: p[0], y: p[1], r: r * C.f / Z, c, a }, o); }
// ---------------------------------------------------------------- the drilled holes and the light through them
function sIHoles(ctx, t, C, o = {}) {
    const V = SS_VAULT, k = o.k ?? 1;
    for (const [hx, hz, dl] of sI_HOLES) { if (hz < (C.near ?? 0.3) + 0.2) continue;
        const p = cvP(C, hx, V.H, hz), rx = 0.075 * C.f / hz, ry = rx * clamp(Math.abs(V.H - C.Y) / hz * 1.1, 0.15, 1);
        // the chipped crater round the hole, cracks radiating, then the hole (light from the floor above: a white core)
        ctx.save(); ctx.translate(p[0], p[1]); ctx.scale(1, ry / rx);
        const r = rngFrom(Math.round(hx * 100 + hz * 37)); ctx.strokeStyle = 'rgba(20,18,16,0.55)'; ctx.lineWidth = Math.max(1, rx * 0.06);
        for (let i = 0; i < 7; i++) { const a = r() * TAU, L = rx * (1.6 + r() * 1.8); ctx.beginPath(); ctx.moveTo(Math.cos(a) * rx * 0.9, Math.sin(a) * rx * 0.9); ctx.lineTo(Math.cos(a + 0.2) * L * 0.6, Math.sin(a + 0.2) * L * 0.6); ctx.lineTo(Math.cos(a - 0.1) * L, Math.sin(a - 0.1) * L); ctx.stroke(); }
        ctx.fillStyle = rg(ctx, 0, 0, rx * 0.5, rx * 1.7, [[0, 'rgba(30,28,26,0.9)'], [0.6, 'rgba(60,58,56,0.5)'], [1, 'rgba(90,88,86,0)']]); ctx.beginPath(); ctx.arc(0, 0, rx * 1.7, 0, TAU); ctx.fill();
        ctx.fillStyle = '#0e0c0a'; ctx.beginPath(); for (let i = 0; i <= 14; i++) { const a = i / 14 * TAU, rr = rx * (0.92 + 0.14 * hash(i * 3.1 + hx * 7)); ctx.lineTo(Math.cos(a) * rr, Math.sin(a) * rr); } ctx.closePath(); ctx.fill();
        ctx.fillStyle = rg(ctx, 0, 0, 0, rx * 0.8, [[0, col('#ffffff', 0.95 * k)], [0.5, col('#e8f0ff', 0.7 * k)], [1, col('#c8d8ff', 0)]]); ctx.beginPath(); ctx.arc(0, 0, rx * 0.8, 0, TAU); ctx.fill();
        ctx.restore();
        glow(ctx, p[0], p[1], rx * 4, '#e0ecff', 0.35 * k);
    }
}
// light shafts from the holes down through the gas (screen blend), their strength following the gas around them
function sIShafts(ctx, t, C, o = {}) {
    const V = SS_VAULT, k = (o.k ?? 1) * (0.35 + 0.65 * clamp((t - sI_TB) / 0.25));
    if (k < 0.01) return;
    ctx.save(); ctx.globalCompositeOperation = 'screen'; ctx.filter = `blur(${o.blur ?? 10}px)`;
    for (const [hx, hz, dl] of sI_HOLES) { if (hz < (C.near ?? 0.3) + 0.3) continue; const a = cvP(C, hx, V.H, hz), r0 = 0.06 * C.f / hz;
        const fx = hx + (hx - 0.4) * 0.15, b = cvP(C, fx, 0, hz - 0.2), r1 = 0.36 * C.f / (hz - 0.2), wob = 1 + 0.08 * fbm(t * 3 + hx, 9);
        ctx.fillStyle = lg(ctx, a[0], a[1], b[0], b[1], [[0, col('#f4f8ff', 0.3 * k * wob)], [0.45, col('#dfe8ff', 0.1 * k)], [1, col('#c8d4f0', 0.0)]]);
        ctx.beginPath(); ctx.moveTo(a[0] - r0, a[1]); ctx.lineTo(b[0] - r1, b[1]); ctx.lineTo(b[0] + r1, b[1]); ctx.lineTo(a[0] + r0, a[1]); ctx.closePath(); ctx.fill(); }
    ctx.restore();
}
// concrete crumbs and dust falling from the holes after the burst (gravity, a little drift, deterministic)
function sIDebris(ctx, t, C) {
    const V = SS_VAULT; ctx.save();
    for (let h = 0; h < sI_HOLES.length; h++) { const [hx, hz] = sI_HOLES[h]; for (let i = 0; i < 14; i++) { const t0 = sI_TB + hash(h * 7 + i * 1.3) * 0.35, a = t - t0; if (a < 0 || a > 1.2) continue;
        const Y = V.H - 0.5 * 9.8 * a * a; if (Y < 0) continue; const X = hx + (hash(i * 3.7 + h) - 0.5) * 0.25 * (1 + a), Z = hz + (hash(i * 5.1 + h) - 0.5) * 0.2, p = cvP(C, X, Y, Z), s = C.f / Z * (0.006 + 0.01 * hash(i + h * 11));
        ctx.fillStyle = hash(i * 9 + h) < 0.6 ? '#7a746c' : '#b8b0a4'; ctx.beginPath(); ctx.ellipse(p[0], p[1], s, s * 0.7, a * 9 + i, 0, TAU); ctx.fill(); } }
    ctx.restore();
}
// ---------------------------------------------------------------- coughing: a body's cough clock and face
// Onsets: some of the kicks and claps in the gas window, staggered per person (a few tens of ms late, never all on
// the same hit), some doubled; c the jolt (fast rise, decay), sq the eyes screwing shut around it.
const sI_CEV = {};
function sICoughs(seed, from = 45.7, to = 49.2, p = 0.55) {
    const key = seed + ':' + from + ':' + to + ':' + p; if (sI_CEV[key]) return sI_CEV[key];
    const src = sIEv('kick', from, to).concat(sIEv('clap', from, to)).sort((a, b) => a - b), L = [];
    src.forEach((x, i) => { if (hash(seed * 13.1 + i * 7.7) < p) { const d = 0.015 + hash(seed + i * 3.3) * 0.07; L.push(x + d); if (hash(seed * 2.2 + i) < 0.4) L.push(x + d + 0.15 + hash(i + seed) * 0.05); } });
    return sI_CEV[key] = L;
}
function sICough(t, seed, o = {}) {
    const L = o.list || sICoughs(seed, o.from, o.to, o.p); let c = 0, sq = 0;
    for (const t0 of L) { const d = t - t0; if (d < -0.1 || d > 0.9) continue; c = Math.max(c, ssGasp(t, t0, 0.045, 0.24)); sq = Math.max(sq, ssGasp(t, t0 - 0.05, 0.06, 0.6)); }
    return { c, sq };
}
// the face of someone in tear gas: eyes squeezed and watering, the brows knotted, the head jerking on each cough
function sIGasFace(t, seed, k, o = {}) {
    const C_ = sICough(t, seed, o), c = C_.c * k, sq = C_.sq * k, j = noise1(t * 23, seed) * 0.012 * k;
    return { c, sq, ex: { closed: clamp(0.22 * k + 0.7 * sq + 0.1 * c), squint: clamp(0.55 * k + 0.3 * sq), browIn: 0.35 + 0.45 * k, browDown: 0.2 * k + 0.25 * c, fearBrow: 0.25 * k, sad: 0.25 * k,
        tear: 0.5 * k + 0.3 * sq, jaw: 0.04 + 0.4 * c, pitch: 0.12 * c + j, shoulders: 0.25 * k + 0.4 * c, breath: 0.35 + 0.5 * c, flare: 0.5 * k, lipQ: 0.3 * k, roll: j * 2, blink: 0, still: true } };
}
// ---------------------------------------------------------------- lighting presets
const sI_GASLT = { x: -0.3, key: '#e8eeff', amb: '#2a3048', rim: '#f0f4ff', rimK: 1.0, k: 0.9 };
// the jets' cores: a column of fast gas from each hole down to the burst's front, widening, its edges churning
function sIJetCores(x, C, t, zA, zB) {
    const V = SS_VAULT;
    for (let h = 0; h < sI_HOLES.length; h++) { const [hx, hz, dl] = sI_HOLES[h], a = t - sI_TB - dl; if (a <= 0 || hz < zA || hz >= zB) continue;
        const front = 0.9 * (1 - Math.exp(-a / 0.2)), N = 14, L = [], R = [], k = clamp(a / 0.03) * (0.75 + 0.25 * Math.exp(-a / 0.6));
        for (let i = 0; i <= N; i++) { const u = i / N, Y = V.H - front * u, w = 0.03 + 0.12 * Math.pow(u, 1.2), wob = 0.04 * u * fbm(t * 4 - u * 3 + h * 7, h + 3);
            L.push(cvP(C, hx - w + wob, Y, hz)); R.push(cvP(C, hx + w + wob, Y, hz)); }
        const top = cvP(C, hx, V.H, hz), bot = cvP(C, hx, V.H - front, hz);
        x.save(); x.beginPath(); x.moveTo(L[0][0], L[0][1]); for (const q of L) x.lineTo(q[0], q[1]); for (let i = R.length - 1; i >= 0; i--) x.lineTo(R[i][0], R[i][1]); x.closePath();
        x.fillStyle = lg(x, top[0], top[1], bot[0], bot[1], [[0, col('#ffffff', 0.8 * k)], [0.6, col('#eef2f8', 0.35 * k)], [1, col('#dde2ea', 0.0)]]); x.filter = 'blur(2px)'; x.fill(); x.restore(); }
}
// the vault ceiling's board-formed concrete: the formwork joints, damp stains (the V1 ceiling is a flat gradient)
function sICeiling(ctx, t, C, o = {}) {
    const V = SS_VAULT, z0 = Math.max(C.near ?? 0.35, 0.45);
    ssTexY(ctx, C, V.H, V.X0, V.X1, z0, V.ZB, 'concrete', 1.6, 'overlay', 0.7);
    ctx.save(); cvQuad(ctx, C, [[V.X0, V.H, z0], [V.X1, V.H, z0], [V.X1, V.H, V.ZB], [V.X0, V.H, V.ZB]]); ctx.clip();
    ctx.strokeStyle = 'rgba(10,10,14,0.35)'; ctx.lineWidth = 1.5;
    for (let x = V.X0; x <= V.X1; x += 0.6) { const a = cvP(C, x, V.H, z0), b = cvP(C, x, V.H, V.ZB); ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.stroke(); }
    for (let z = 1.2; z < V.ZB; z += 1.2) { if (z < z0) continue; const a = cvP(C, V.X0, V.H, z), b = cvP(C, V.X1, V.H, z); ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.stroke(); }
    ctx.restore();
}
// ============================================================================ I1 · the gas bursts in (45.455 – 46.364)
// A low camera in the vault, looking up at the ceiling and the round door. On the hit three white jets slam down
// through the drilled holes (light from the floor above shining through them), crumbs of concrete fall, the caged
// lamp swings. The gunman (by the door, gun low) and the partner look up; Sven against the deposit boxes ducks; Karin,
// sitting close in the foreground, jolts and stares up, then the gas reaches her (46.0) and she screws her eyes shut.
shot2(sI_TB, 46.3636, (ctx, lt, t) => {
    const hit = Math.exp(-Math.max(0, t - sI_TB) / 0.22), sh = hit * 12, push = easeInOut(clamp(lt / 0.91), 2);
    const C = cvCam({ f: lerp(820, 870, push), cx: 540 + sh * noise1(t * 40, 3), hy: 1080 + sh * noise1(t * 37, 5), X: 0.3, Y: 0.92 }); C.near = 0.45;
    const swing = 0.22 * Math.sin((t - sI_TB) * 7.5) * Math.exp(-(t - sI_TB) / 0.9) * clamp((t - sI_TB) / 0.03);
    sAVault(ctx, t, C, { ajar: 0.42, beaconK: 0.55, lampSwing: swing });
    sICeiling(ctx, t, C);
    sIHoles(ctx, t, C, { k: 1 });
    const puffs = sIGasPuffs(t), fog = sIFog(t);
    const gasLt = [sIL(C, -0.35, 2.2, 2.85, 1.1, '#ffffff', 0.95), sIL(C, 0.62, 2.2, 3.45, 1.1, '#ffffff', 0.95), sIL(C, 1.12, 2.2, 2.35, 1.1, '#ffffff', 0.95), sIL(C, ...SS_VAULT.lamp, 1.6, '#ffd6a8', 0.8), sIL(C, 0.45, 1.0, 4.6, 1.6, '#9ab0ff', 0.35)];
    sIGasDraw(ctx, C, puffs, 3.95, 9, 'far', { lights: gasLt, amb: '#7c8496', blur: 2 });
    const look = smooth(span(t, sI_TB + 0.02, sI_TB + 0.14));
    // ---- the gunman by the door: the head snaps up to the holes, the gun dips; the gas reaches him and he coughs
    { const g = ssGasp(t, sI_TB + 0.03, 0.06, 0.5), G = sIGasFace(t, 51, smooth(span(t, 45.95, 46.3)), { from: 45.9 });
      const LtG = { x: -0.5, key: '#dfe6ff', amb: '#0a0c16', rim: '#f2f6ff', rimK: 2.2, k: 0.55 };
      sALit(ctx, 'iGm1', c => ssGunmanFig(c, C, 1.3, 3.95, LtG, t, { P: ssV3Cast('gunmanShirt', t), yaw: -0.12, aim: 0.02 - 0.04 * g, weight: -0.5 + 0.3 * g,
            ex: sAMerge({ yaw: -0.1 - 0.12 * look, pitch: -0.18 * look, lookX: -0.45 * look - 0.1, lookY: -0.85 * look, browUp: 0.45 * g + 0.2, wide: 0.4 * g, jaw: 0.12 * g, shoulders: 0.3 * g, browDown: 0.1, blink: 0 }, G.c > 0.05 ? G.ex : {}) }),
        { rims: [{ dx: 0, dy: 4, c: '#f0f4ff', a: 0.55, blur: 1.6 }, { dx: -3, dy: 0, c: SA_BLUE2, a: 0.3, blur: 2 }] }); }
    // ---- the partner, right: his hands fly up beside his head, he looks up
    { const g = ssGasp(t, sI_TB + 0.06, 0.07, 0.6), P = ssV3Cast('partner', t), up = easeOut(clamp((t - sI_TB - 0.04) / 0.16));
      const LtP = { x: -0.4, key: '#dfe6ff', amb: '#0a0c16', rim: '#f2f6ff', rimK: 2.0, k: 0.55 };
      sALit(ctx, 'iPt1', c => sBStand(c, C, 2.0, 3.3, P, LtP, t, { yaw: -0.3, weight: 0.4, ex: { yaw: -0.22, pitch: -0.15 * up, lookX: -0.5, lookY: -0.8 * up, browUp: 0.5 * g + 0.15, wide: 0.45 * g, jaw: 0.15 * g, browIn: 0.3, shoulders: 0.4 * up, blink: 0 },
            arms: (sL, sR, sF) => ({ L: { w: [lerp(sL[0] - 20 * sF, sL[0] + 30 * sF, up), lerp(sL[1] + 900 * sF, sL[1] - 300 * sF, up)], elbow: [sL[0] - lerp(60, 230, up) * sF, lerp(sL[1] + 480 * sF, sL[1] + 80 * sF, up)], hand: { pose: 'open', roll: 0.3, size: 0.9 } },
                                    R: { w: [lerp(sR[0] + 20 * sF, sR[0] - 30 * sF, up), lerp(sR[1] + 900 * sF, sR[1] - 300 * sF, up)], elbow: [sR[0] + lerp(60, 230, up) * sF, lerp(sR[1] + 480 * sF, sR[1] + 80 * sF, up)], hand: { pose: 'open', roll: 0.3, size: 0.9 } } }) }),
        { rims: [{ dx: 0, dy: 4, c: '#f0f4ff', a: 0.5, blur: 1.6 }, { dx: 3, dy: 0, c: SA_BLUE2, a: 0.3, blur: 2 }] }); }
    sIGasDraw(ctx, C, puffs, 1.4, 3.95, 'mid', { lights: gasLt, amb: '#7c8496', blur: 1.5, cores: true });
    sIDebris(ctx, t, C);
    const fp = (X, Y, Z, r, c, a) => { const p = cvP(C, X, Y, Z), s = C.f / Z; return { x: p[0], y: p[1], r: r * s, c, a }; };
    sAVaultFinish(ctx, t, C, { amb: col(mix('#262d4c', '#5a6078', fog * 0.6)), beaconK: 0.55, lampSwing: swing, lights: [fp(-0.35, 1.2, 2.85, 1.2, '#e8f0ff', 0.6), fp(0.62, 1.2, 3.45, 1.2, '#e8f0ff', 0.6), fp(1.12, 1.2, 2.35, 1.2, '#e8f0ff', 0.6),
        fp(-0.35, 2.5, 2.85, 0.9, '#dfe8ff', 0.45), fp(0.62, 2.5, 3.45, 0.9, '#dfe8ff', 0.45), fp(1.12, 2.5, 2.35, 0.9, '#dfe8ff', 0.45)] });
    sIShafts(ctx, t, C, { k: 1 });
    // ---- Karin, close in the foreground, sitting: she jolts on the hit and stares up at the jets, a hand to her
    // collar; the gas reaches her (46.0) and she screws her eyes shut
    { const g = ssGasp(t, sI_TB + 0.01, 0.05, 0.55), up = easeOut(clamp((t - sI_TB - 0.03) / 0.14)), reach = smooth(span(t, 45.93, 46.12)), hnd = easeOut(clamp((t - sI_TB - 0.05) / 0.2));
      const G = sIGasFace(t, 61, reach, { list: [46.02, 46.2] }), F = sAKarinFear(t, { seed: 41, rate: 2.2, sh: 0.4 });
      const P = ssAt(C, 0.1, 1.0, 0.7), s = P.s, fx = P.x, fy = P.y - 30 * g * s;
      let ex = sAMerge(F.e, { yaw: 0.2, pitch: -0.2 * up + 0.05, roll: -0.03, lookX: 0.5 * up + F.dart[0] * 0.3, lookY: -0.95 * up, wide: 0.3 + 0.55 * g, browUp: 0.3 + 0.5 * g, jaw: 0.06 + 0.28 * g,
          shoulders: F.e.shoulders + 0.4 * g, hairLag: 0.45 * g * Math.cos((t - sI_TB) * 20), blink: 0, still: true });
      if (reach > 0) ex = sAMerge(ex, { closed: lerp(0, G.ex.closed, reach), squint: G.ex.squint * reach, browIn: lerp(ex.browIn, G.ex.browIn, reach), browDown: G.ex.browDown * reach, jaw: lerp(ex.jaw, G.ex.jaw, reach),
          pitch: lerp(ex.pitch, ex.pitch * 0.4 + G.ex.pitch, reach), tear: lerp(ex.tear, G.ex.tear, reach), lookY: ex.lookY * (1 - 0.6 * reach), wide: ex.wide * (1 - reach) });
      const Lt = { x: 0.4, key: '#eef2ff', amb: '#141a30', rim: '#ffd0a0', rimK: 0.8, k: 0.9 };
      // her left hand (screen right) flies up to the collar and clutches it; the right arm stays down in her lap
      const arms = { R: { w: [fx + lerp(160, 40, hnd) * s, fy + lerp(760, 380, hnd) * s], elbow: [fx + lerp(250, 270, hnd) * s, fy + lerp(560, 640, hnd) * s], hand: { pose: lerp(0, 1, hnd) > 0.5 ? 'clasp' : 'relaxed', roll: 0.4, size: 0.95 }, topLit: true },
                     L: { w: [fx - 170 * s, fy + 860 * s], elbow: [fx - 270 * s, fy + 560 * s], hand: { pose: 'relaxed', roll: 0.2, size: 0.95 } } };
      sALit(ctx, 'iK1', c => hvFace(c, fx, fy, s, ssV3Cast('karin', t), ex, Lt, t, { arms }),
          { shade: ['#525a78', [{ x: fx + 260 * s, y: fy - 260 * s, r: 520 * s, c: '#f2f6ff', a: 0.7 }, { x: fx - 260 * s, y: fy + 120 * s, r: 300 * s, c: '#ffc890', a: 0.4 }]],
            rims: [{ dx: -Math.round(6 * s * 2), dy: Math.round(5 * s * 2), c: '#f4f8ff', a: 0.55, blur: 2.5 }, { dx: 5, dy: 2, c: '#ffc890', a: 0.2, blur: 2 }] });
      ssCatch(ctx, cvEyes(fx, fy, s, SS.karin, ex), s, '#f4f8ff', 0.8, { dx: 4, dy: -4, open: 1 - clamp(Math.max(ex.blink || 0, ex.closed || 0)) }); }
    sIGasDraw(ctx, C, puffs, 0.45, 1.4, 'near', { lights: gasLt, amb: '#8a92a4', blur: 3, k: 0.8 });
    // the hit: a white flash from the holes (the crash)
    flash(ctx, 0.5 * Math.exp(-Math.max(0, t - sI_TB) / 0.06), '236,242,255');
}, { post: { grade: 'rgba(120,140,190,0.16)', vig: 0.95 }, name: 'I1 the gas bursts in through the drilled holes' });
// ---------------------------------------------------------------- Elin's borrowed leather jacket (fallback drape)
// F owns the jacket (sFJacketDrape); if it is not loaded this draws the same idea: the gunman's brown leather jacket
// over her shoulders, the wide 70s collar standing up round her neck; o.up 0..1 pulls the collar up over her nose and
// mouth (her hand holds it there: o.hand gets the point to put the hand at)
function sIJacket(ctx, fx, fy, s, ex, Lt, o = {}) {
    const up = o.up || 0, sh = -(ex.shoulders || 0) * 34, lea = '#5e3a22', lx = Lt.x ?? 0.5;
    ctx.save(); ctx.translate(fx, fy); ctx.scale(s, s);
    // the two fronts falling from the shoulders, open over the jumper
    for (const sd of [-1, 1]) { ctx.beginPath(); ctx.moveTo(sd * 60, 200 + sh); ctx.bezierCurveTo(sd * 200, 230 + sh, sd * 330, 290 + sh, sd * 360, 400 + sh); ctx.lineTo(sd * 380, 1100); ctx.lineTo(sd * 140, 1100); ctx.bezierCurveTo(sd * 150, 700, sd * 120, 420, sd * 70, 300 + sh); ctx.closePath();
        ctx.fillStyle = lg(ctx, sd * 80, 0, sd * 380, 0, [[0, col(_dk(lea, 0.35))], [0.5 + 0.3 * lx * sd, col(_lt(lea, 0.12))], [1, col(_dk(lea, 0.4))]]); ctx.fill(); ctx.strokeStyle = 'rgba(20,10,6,0.6)'; ctx.lineWidth = 4; ctx.stroke();
        ctx.strokeStyle = col(_lt(lea, 0.35), 0.35); ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(sd * 150, 330 + sh); ctx.quadraticCurveTo(sd * 250, 360 + sh, sd * 320, 470 + sh); ctx.stroke(); }
    // the collar: standing round the neck, or pulled up in front of the mouth and nose
    const cy = lerp(230 + sh, 95, up), ch = lerp(90, 150, up), cw = lerp(150, 170, up);
    ctx.beginPath(); ctx.moveTo(-cw - 40, cy + ch * 0.9); ctx.quadraticCurveTo(-cw, cy - ch * 0.2, -cw * 0.3, cy - ch * 0.35); ctx.quadraticCurveTo(0, cy - ch * 0.25 - 20 * up, cw * 0.3, cy - ch * 0.35); ctx.quadraticCurveTo(cw, cy - ch * 0.2, cw + 40, cy + ch * 0.9);
    ctx.quadraticCurveTo(0, cy + ch * 1.2, -cw - 40, cy + ch * 0.9); ctx.closePath();
    ctx.fillStyle = lg(ctx, 0, cy - ch * 0.4, 0, cy + ch, [[0, col(_lt(lea, 0.2))], [0.5, col(lea)], [1, col(_dk(lea, 0.45))]]); ctx.fill(); ctx.strokeStyle = 'rgba(20,10,6,0.65)'; ctx.lineWidth = 4; ctx.stroke();
    ctx.strokeStyle = col(_lt(lea, 0.4), 0.4); ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(-cw * 0.7, cy - ch * 0.15); ctx.quadraticCurveTo(0, cy - ch * 0.05, cw * 0.7, cy - ch * 0.15); ctx.stroke();
    ctx.restore();
    if (o.hand) o.hand([fx + 40 * s, fy + (cy + ch * 0.35) * s]);
}
// ============================================================================ I2 · coughing in the gas (46.364 – 47.273)
// Karin, medium close: a cupped hand over her nose and mouth, her eyes screwed shut and streaming; she coughs on the
// kick (46.36), tries to look (46.55 – 46.75: squinting, peering, the hand dropping a little), coughs again on the
// clap (46.82) and the brass (47.05). Behind her in the gas (soft): Elin pulls the leather jacket's collar up over
// her nose, Maj coughs into her fist, Sven bent forward against the deposit boxes. A white shaft from a hole above-left.
shot2(46.3636, 47.2727, (ctx, lt, t) => {
    const hh = ssHand(t, 5, 91), push = easeInOut(clamp(lt / 0.91), 2), cK = [46.38, 46.83, 47.06, 47.2];
    const KC = sICough(t, 0, { list: cK }), peer = smooth(span(t, 46.52, 46.6)) * (1 - smooth(span(t, 46.76, 46.82)));
    ctx.save(); ctx.translate(hh.x + 540, hh.y + 900 + 6 * KC.c); const z = lerp(1.0, 1.04, push); ctx.scale(z, z); ctx.translate(-540, -900);
    const C = cvCam({ f: 1000, cx: 640, hy: 820, X: 0.35, Y: 1.35 }); C.near = 0.5;
    // ---- the background: the vault in gas, soft
    cvBlurLayer(ctx, 'iI2bg', 7, c => {
        sAVault(c, t, C, { ajar: 0.42, beaconK: 0.4, far: true }); sICeiling(c, t, C); sIHoles(c, t, C, { k: 0.8 });
        const puffs = sIGasPuffs(t), gl = [sIL(C, -0.35, 1.8, 2.85, 1.4, '#ffffff', 0.9), sIL(C, 0.62, 1.8, 3.45, 1.4, '#ffffff', 0.9), sIL(C, ...SS_VAULT.lamp, 1.6, '#ffd6a8', 0.8)];
        sIGasDraw(c, C, puffs, 1.7, 9, 'i2far', { lights: gl, amb: '#8a92a4' });
        const LtB = { x: -0.4, key: '#e8eeff', amb: '#202640', rim: '#f0f4ff', rimK: 1.2, k: 0.8 };
        // Sven, against the boxes at the back right: bent forward, coughing into his fist
        { const G = sIGasFace(t, 71, 1), P = ssV3Cast('sven', t), p = ssAt(C, 0.6, 1.05, 3.4), s = p.s;
          c.save(); c.beginPath(); c.rect(0, 0, W, p.y + 620 * s); c.clip(); hvFace(c, p.x, p.y + 30 * s * G.c, s, P, sAMerge(G.ex, { yaw: -0.3, pitch: 0.25 + G.ex.pitch, lookY: 0.4 }), LtB, t, { arms: { L: { w: [p.x - 60 * s, p.y + 200 * s], elbow: [p.x - 250 * s, p.y + 520 * s], hand: { pose: 'fist', roll: 0.5, size: 1 } }, R: { w: [p.x + 180 * s, p.y + 800 * s], elbow: [p.x + 280 * s, p.y + 520 * s], hand: { pose: 'relaxed' } } } }); c.restore(); }
        // Maj at the left, glasses fogged, coughing into her fist, shoulders hunched
        { const G = sIGasFace(t, 73, 1), P = ssV3Cast('maj', t), p = ssAt(C, 1.3, 1.12, 3.0), s = p.s, late = {};
          c.save(); c.beginPath(); c.rect(0, 0, W, p.y + 620 * s); c.clip(); hvFace(c, p.x, p.y + 25 * s * G.c, s, P, sAMerge(G.ex, { yaw: -0.3, pitch: 0.12 + G.ex.pitch, lookX: -0.2 }), LtB, t, { arms: { L: { w: [p.x - 170 * s, p.y + 800 * s], elbow: [p.x - 280 * s, p.y + 520 * s], hand: { pose: 'relaxed' } },
              R: { w: [p.x + 70 * s, p.y + 300 * s], elbow: [p.x + 240 * s, p.y + 560 * s], hand: { pose: 'fist' }, handFn: (cc, q) => { late.q = q; late.M = cc.getTransform(); return null; } } } });
          if (late.q) { c.save(); c.setTransform(late.M); const q = late.q; cvHand2(c, q.wx + q.fwdx * 6, q.wy + q.fwdy * 6, 1, Math.PI * 2 - 0.35, 1, P.skin, LtB, { pose: 'fist', roll: 0.6, size: 0.9 }); c.restore(); } c.restore(); }
        // Elin, right of centre: the leather jacket over her shoulders, its collar pulled up over her nose
        { const G = sIGasFace(t, 79, 1), P = ssV3Cast('elin', t), p = ssAt(C, 0.66, 1.15, 1.55), s = p.s, ex = sAMerge(G.ex, { yaw: -0.15, pitch: 0.06 + G.ex.pitch * 0.6, lookX: -0.3 }), up = 0.85 + 0.15 * G.c;
          c.save(); c.beginPath(); c.rect(0, 0, W, p.y + 640 * s); c.clip(); hvFace(c, p.x, p.y, s, P, ex, LtB, t, { arms: { L: { w: [p.x - 170 * s, p.y + 820 * s], elbow: [p.x - 270 * s, p.y + 540 * s], hand: { pose: 'relaxed' } }, R: { w: [p.x + 175 * s, p.y + 820 * s], elbow: [p.x + 275 * s, p.y + 540 * s], hand: { pose: 'relaxed' } } } });
          sIJacket(c, p.x, p.y, s, ex, LtB, { up, hand: w => cvHand2(c, w[0] + 40 * s, w[1] + 60 * s, s, Math.PI * 2 - 0.25, 1, P.skin, LtB, { pose: 'fist', roll: 0.5, size: 1.0 }) }); c.restore(); }
        // the gas lying on the floor: a bank of white over the lower half of the room, hiding everyone below the waist
        { const y0 = cvP(C, 0, 1.0, 2.6)[1], y1 = cvP(C, 0, 0.3, 1.6)[1]; c.fillStyle = lg(c, 0, y0, 0, y1, [[0, 'rgba(200,206,220,0)'], [0.45, 'rgba(205,210,222,0.85)'], [1, 'rgba(190,196,210,0.95)']]); c.fillRect(0, y0, W, H - y0); }
        sIGasDraw(c, C, puffs, 0.5, 1.7, 'i2mid', { lights: gl, amb: '#8a92a4', k: 0.4 });
        sIShafts(c, t, C, { k: 0.7, blur: 14 });
    });
    // ---- Karin
    { const G = sIGasFace(t, 0, 1, { list: cK }), s = 1.18, fx = 400, fy = 700 + 16 * KC.c;
      const lift = 1 - 0.35 * peer;   // the hand drops a little while she peers
      const ex = sAMerge(G.ex, { yaw: 0.12 + 0.15 * peer * Math.sin((t - 46.52) * 9), pitch: G.ex.pitch + 0.04, roll: -0.04 + G.ex.roll, closed: lerp(G.ex.closed, 0.45, peer), squint: lerp(G.ex.squint, 0.95, peer),
          lookX: 0.4 * Math.sin((t - 46.5) * 7) * peer, lookY: 0.1, tear: 0.85, browIn: 0.85, fearBrow: 0.5, sad: 0.45, shoulders: G.ex.shoulders + 0.15, hairLag: -0.25 * KC.c });
      const late = {}, keep = sd => (c, q) => { late[sd] = { M: c.getTransform(), q }; return null; };
      const arms = { R: { w: [fx + 85 * s, fy + lerp(195, 150, lift) * s], elbow: [fx + 300 * s, fy + 620 * s], hand: { pose: 'drape' }, handFn: keep('R'), topLit: true },
                     L: { w: [fx - 150 * s, fy + 1150 * s], elbow: [fx - 270 * s, fy + 640 * s], hand: { pose: 'relaxed' } } };
      const Lt = { x: -0.45, key: '#f0f4ff', amb: '#1a2038', rim: '#ffd0a0', rimK: 0.8, k: 0.92 }, P = ssV3Cast('karin', t);
      sALit(ctx, 'iK2', c => { hvFace(c, fx, fy, s, P, ex, Lt, t, { arms });
              const hand = (sd, pose, rot, roll, size) => { const L = late[sd]; if (!L) return; c.save(); c.setTransform(L.M); const q = L.q; cvHand2(c, q.wx + q.fwdx * 6, q.wy + q.fwdy * 6, 1, rot, sd === 'L' ? -1 : 1, P.skin, Lt, { pose, roll, size }); c.restore(); };
              hand('R', 'drape', -1.0 - 0.15 * (1 - lift) + 0.06 * KC.c, 1.35, 1.0); },
          { shade: ['#5a6280', [{ x: fx - 300 * s, y: fy - 250 * s, r: 600 * s, c: '#f4f8ff', a: 0.75 }, { x: fx + 300 * s, y: fy + 150 * s, r: 320 * s, c: '#ffc890', a: 0.35 }]],
            rims: [{ dx: 10, dy: 8, c: '#f4f8ff', a: 0.55, blur: 3 }, { dx: -6, dy: 2, c: '#ffc890', a: 0.18, blur: 2 }] });
      ssCatch(ctx, cvEyes(fx, fy, s, SS.karin, ex), s, '#f4f8ff', 0.7, { dx: -4, dy: -4, open: 1 - clamp(Math.max(ex.blink || 0, ex.closed || 0)) }); }
    // gas drifting across in front of her (near, soft)
    { const puffs = []; const r = rngFrom(7713); for (let i = 0; i < 9; i++) { const X0 = -1.4 + r() * 3.4, Y = 0.5 + r() * 1.4, Z = 0.7 + r() * 0.5, v = 0.15 + r() * 0.2; puffs.push({ X: X0 + (t - 46.36) * v, Y, Z, R: 0.25 + r() * 0.25, a: 0.18 + 0.1 * r(), k: i % 3, rot: r() * TAU + t * 0.3 }); }
      sIGasDraw(ctx, C, puffs, 0.5, 2, 'i2near', { lights: [{ x: 200, y: 300, r: 900, c: '#ffffff', a: 0.9 }], amb: '#9098aa', blur: 6 }); }
    ctx.restore();
}, { post: { grade: 'rgba(130,150,190,0.16)', vig: 0.95 }, name: 'I2 Karin coughing in the gas; Elin, Maj, Sven behind' });

// ============================================================================ I3 · the surrender: the gun on the floor (47.273 – 48.182)
// Straight down on the lino from above, in the gas lying on the floor: the gunman's knees at the top of the frame (he
// is crouching, the knees jolting as he coughs); his hand brings the submachine gun down into frame and lays it on the
// floor (contact 47.45), lets go, moves to the stock and, on the kick (47.727), shoves it away: it slides and turns out
// of frame left through the gas. The empty hand lifts away toward the lens.
const sI_GUN = { down: 47.45, push: 47.727, up: 47.86 };
function sIGunPos(t) {
    const low = easeInOut(clamp((t - 47.2727) / (sI_GUN.down - 47.2727)), 2), push = t > sI_GUN.push ? 1 - Math.exp(-(t - sI_GUN.push) / 0.22) : 0;
    const bounce = t > sI_GUN.down ? 0.012 * Math.abs(Math.sin((t - sI_GUN.down) * 45)) * Math.exp(-(t - sI_GUN.down) / 0.05) : 0;
    return { x: lerp(640, 600, low) - 1300 * push, y: lerp(760, 960, low), rot: lerp(0.35, 0.06, low) - 0.55 * push, sc: lerp(1.18, 1.0, low) + bounce, lift: 1 - low, low, push };
}
const sI_GS = 9.6;
// gun-local (u along the gun from the grip toward the muzzle, v across) -> screen; the gun lies barrel-left (mirrored)
function sIGunPt(g, u, v) { const c = Math.cos(g.rot), s_ = Math.sin(g.rot), k = sI_GS * g.sc; return [g.x + (-u * c - v * s_) * k, g.y + (-u * s_ + v * c) * k]; }
function sIGunFloor(ctx, g, Lt) {
    // the shadow on the lino (offset while the gun is still in the air), then the gun on its side
    ctx.save(); ctx.translate(g.x + 40 * g.lift + 14, g.y + 70 * g.lift + 18); ctx.rotate(-g.rot); ctx.scale(-1, 1); ctx.filter = `blur(${3 + 14 * g.lift}px)`; ctx.globalAlpha = 0.55 - 0.25 * g.lift;
    ctx.fillStyle = '#0a0c12'; ctx.scale(sI_GS, sI_GS); ctx.beginPath(); ctx.roundRect(-33, -7, 94, 6, 2); ctx.fill(); ctx.beginPath(); ctx.roundRect(11, -2, 6, 22, 1); ctx.fill(); ctx.beginPath(); ctx.roundRect(-5, -2, 8, 13, 1); ctx.fill(); ctx.restore();
    ctx.save(); ctx.translate(g.x, g.y); ctx.scale(-g.sc, g.sc); ssGun(ctx, 0, 0, sI_GS, g.rot, Lt, { seed: 3 }); ctx.restore();
}
shot2(47.2727, 48.1818, (ctx, lt, t) => {
    const hh = ssHand(t, 3, 97), P = ssV3Cast('gunmanShirt', t), g = sIGunPos(t), G = sICough(t, 87, { list: [47.29, 47.52, 47.98, 48.14] });
    ctx.save(); ctx.translate(hh.x, hh.y);
    // ---- the lino from above: 30 cm tiles, worn, a scuff, the white of the gas light lying on it
    { ctx.fillStyle = '#5e6068'; ctx.fillRect(-40, -40, W + 80, H + 80); const T = 330, ox = 40, oy = 20;
      for (let i = -1; i < 5; i++) for (let j = -1; j < 7; j++) { const r = hash(i * 7.1 + j * 3.3); ctx.fillStyle = col(mix('#5a5c64', '#6c6e76', r)); ctx.fillRect(ox + i * T + 2, oy + j * T + 2, T - 4, T - 4); }
      ctx.strokeStyle = 'rgba(20,22,28,0.55)'; ctx.lineWidth = 3; for (let i = -1; i < 5; i++) { ctx.beginPath(); ctx.moveTo(ox + i * T, -40); ctx.lineTo(ox + i * T, H + 40); ctx.stroke(); } for (let j = -1; j < 7; j++) { ctx.beginPath(); ctx.moveTo(-40, oy + j * T); ctx.lineTo(W + 40, oy + j * T); ctx.stroke(); }
      ctx.strokeStyle = 'rgba(30,30,36,0.35)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(130, 1500); ctx.quadraticCurveTo(300, 1460, 420, 1530); ctx.stroke(); ctx.beginPath(); ctx.moveTo(760, 420); ctx.lineTo(880, 470); ctx.stroke();
      ctx.save(); ctx.globalCompositeOperation = 'screen'; ctx.fillStyle = rg(ctx, 560, 900, 40, 1100, [[0, 'rgba(220,228,245,0.26)'], [1, 'rgba(220,228,245,0)']]); ctx.fillRect(0, 0, W, H); ctx.restore(); }
    // ---- his shoes and trouser cuffs at the top of the frame (he is crouching over the gun), shifting on his coughs
    { const jy = 10 * G.c, tr = '#3a3026';
      for (const [x, sd] of [[360, -1], [720, 1]]) { const ang = sd * 0.16, cy = 210 + jy * (sd > 0 ? 1 : 0.6);
          ctx.save(); ctx.filter = 'blur(10px)'; ctx.fillStyle = 'rgba(8,10,16,0.5)'; ctx.beginPath(); ctx.ellipse(x + 20, cy + 40, 110, 190, ang, 0, TAU); ctx.fill(); ctx.restore();
          ctx.save(); ctx.translate(x, cy); ctx.rotate(ang);
          // the shoe: a brown leather toe box pointing at us, welt, laces, a shine
          ctx.fillStyle = '#16100c'; ctx.beginPath(); ctx.moveTo(-78, -150); ctx.bezierCurveTo(-92, 20, -80, 150, 0, 176); ctx.bezierCurveTo(80, 150, 92, 20, 78, -150); ctx.closePath(); ctx.fill();
          ctx.fillStyle = lg(ctx, -70, 0, 70, 0, [[0, '#2a1a10'], [0.45, '#5a3a22'], [1, '#24160c']]); ctx.beginPath(); ctx.moveTo(-70, -150); ctx.bezierCurveTo(-82, 20, -72, 140, 0, 164); ctx.bezierCurveTo(72, 140, 82, 20, 70, -150); ctx.closePath(); ctx.fill();
          ctx.fillStyle = 'rgba(255,240,220,0.35)'; ctx.beginPath(); ctx.ellipse(-22, 100, 16, 34, 0.1, 0, TAU); ctx.fill();
          ctx.strokeStyle = 'rgba(16,10,6,0.8)'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(-46, 40); ctx.quadraticCurveTo(0, 64, 46, 40); ctx.stroke();
          ctx.strokeStyle = 'rgba(200,180,150,0.55)'; ctx.lineWidth = 3; for (let k = 0; k < 4; k++) { const y = -40 + k * 22; ctx.beginPath(); ctx.moveTo(-24, y); ctx.lineTo(24, y + 12); ctx.moveTo(24, y); ctx.lineTo(-24, y + 12); ctx.stroke(); }
          // the trouser cuff falling over the instep
          ctx.fillStyle = lg(ctx, -100, 0, 100, 0, [[0, col(_dk(tr, 0.5))], [0.5, col(_lt(tr, 0.1))], [1, col(_dk(tr, 0.45))]]); ctx.beginPath(); ctx.moveTo(-104, -400); ctx.lineTo(104, -400); ctx.lineTo(98, -60); ctx.quadraticCurveTo(0, -20, -98, -60); ctx.closePath(); ctx.fill();
          ctx.strokeStyle = 'rgba(12,8,6,0.6)'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(-98, -60); ctx.quadraticCurveTo(0, -20, 98, -60); ctx.stroke(); ctx.strokeStyle = col(_dk(tr, 0.65), 0.5); ctx.beginPath(); ctx.moveTo(10, -400); ctx.lineTo(4, -70); ctx.stroke();
          ctx.restore(); } }
    // ---- concrete crumbs and dust from the drilling, scattered on the lino
    { const r = rngFrom(77); for (let i = 0; i < 70; i++) { const x = r() * W, y = 420 + r() * 1400, R = 2 + r() * r() * 11; ctx.fillStyle = col(mix('#8a8780', '#c8c4ba', r()), 0.85); ctx.beginPath(); ctx.ellipse(x, y, R, R * 0.75, r() * 3, 0, TAU); ctx.fill(); ctx.fillStyle = 'rgba(10,12,16,0.35)'; ctx.beginPath(); ctx.ellipse(x + R * 0.4, y + R * 0.5, R, R * 0.5, 0, 0, TAU); ctx.fill(); }
      ctx.save(); ctx.filter = 'blur(18px)'; ctx.fillStyle = 'rgba(200,196,186,0.22)'; ctx.beginPath(); ctx.ellipse(250, 1500, 260, 120, 0.3, 0, TAU); ctx.fill(); ctx.restore();
      // the corner of a mattress at the lower left, with a crumpled blanket
      ctx.save(); ctx.translate(-40, 1560); ctx.rotate(-0.12); ctx.fillStyle = '#1a1a1e'; ctx.beginPath(); ctx.roundRect(0, 6, 430, 420, 30); ctx.fill(); ctx.fillStyle = lg(ctx, 0, 0, 0, 400, [[0, '#8e8676'], [1, '#6a6458']]); ctx.beginPath(); ctx.roundRect(0, 0, 420, 420, 30); ctx.fill();
      ctx.strokeStyle = 'rgba(40,36,30,0.4)'; ctx.lineWidth = 2; for (let k = 1; k < 4; k++) { ctx.beginPath(); ctx.moveTo(0, k * 100); ctx.lineTo(420, k * 100 + 6); ctx.stroke(); }
      ctx.fillStyle = '#464c3c'; ctx.beginPath(); ctx.moveTo(120, 0); ctx.bezierCurveTo(200, -30, 330, 40, 440, 20); ctx.lineTo(440, 420); ctx.lineTo(220, 420); ctx.bezierCurveTo(160, 300, 200, 160, 120, 0); ctx.fill(); ctx.strokeStyle = 'rgba(200,190,150,0.35)'; ctx.lineWidth = 10; ctx.beginPath(); ctx.moveTo(150, 30); ctx.quadraticCurveTo(230, 200, 250, 420); ctx.stroke(); ctx.strokeStyle = 'rgba(16,18,12,0.55)'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(170, 60); ctx.quadraticCurveTo(250, 160, 240, 300); ctx.moveTo(260, 40); ctx.quadraticCurveTo(320, 150, 340, 280); ctx.stroke(); ctx.restore(); }
    // ---- the gun and his hand (the forearm reaching in from the top right, past his knee)
    const Lt = { x: -0.35, key: '#eef2ff', amb: '#1a2036', rim: '#f0f4ff', rimK: 1.0, k: 0.95 }, LtG = { x: -0.3, key: '#e8eeff', amb: '#1a1e2a', k: 0.9 };
    const rel = smooth(span(t, 47.5, 47.6)), toStock = smooth(span(t, 47.6, 47.71)), up = easeInOut(clamp((t - sI_GUN.up) / 0.3), 2);
    const gPush = sIGunPos(Math.min(t, sI_GUN.push)), onTop = sIGunPt(g, 10, -10), stockEnd = sIGunPt(gPush, -36, 0);
    const hold = 1 - smooth(span(t, sI_GUN.down - 0.06, sI_GUN.down + 0.04)); let w = [onTop[0] + 70 + 40 * hold, onTop[1] - 70 + 70 * hold - 80 * rel]; w = [lerp(w[0], stockEnd[0] + 100, toStock), lerp(w[1], stockEnd[1] - 10, toStock)];
    if (t > sI_GUN.push) { const k = smooth(clamp((t - sI_GUN.push) / 0.14)); w = [w[0] - 300 * k, w[1] + 10 * k]; }
    const hs = 1.22 + 0.3 * up;   // the hand grows a little as it lifts toward the lens
    w = [lerp(w[0], 980, up), lerp(w[1], -200, up)];
    const pose = t < 47.52 ? 'relaxed' : (t < sI_GUN.up ? 'flat' : 'open');
    const sh = [1200, -320], el = [lerp(w[0] + 300, w[0] + 260, toStock), lerp(w[1] - 260, w[1] - 330, toStock)];
    const hRot = t < 47.6 ? -1.75 : lerp(-1.75, -1.45, toStock) - 0.2 * up;
    sIGunFloor(ctx, g, LtG);
    // the arm's shadow on the floor, then the arm (lit from above)
    ctx.save(); ctx.filter = 'blur(14px)'; ctx.globalAlpha = 0.35; ctx.strokeStyle = '#0a0c12'; ctx.lineWidth = 120; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(sh[0] + 40, sh[1] + 80); ctx.lineTo(el[0] + 40, el[1] + 80); ctx.lineTo(w[0] + 40, w[1] + 80); ctx.stroke(); ctx.restore();
    sALit(ctx, 'iGm3', c => cvArm2(c, sh[0], sh[1], w[0], w[1], hs, 1, P, Lt, { kind: 'man', sleeve: 'shirt', col: P.shirtCol, elbow: el, hand: { pose, roll: 0.1, size: 1.0 }, handRot: hRot, topLit: true }),
        { shade: ['#6a7290', [{ x: 500, y: 700, r: 1200, c: '#f6f8ff', a: 0.85 }]], rims: [{ dx: 6, dy: 6, c: '#f4f8ff', a: 0.4, blur: 3 }] });
    // the gas lying on the floor, drifting; swirls where the gun lands and along its slide
    { const puffs = [], r = rngFrom(919), C = { f: 1000, cx: 540, hy: 960, X: 0, Y: 0, near: 0.1 };   // a flat "camera": X, Y -> screen at Z = 1
      for (let i = 0; i < 18; i++) { const x0 = -200 + r() * 1500, y0 = -100 + r() * 2000, v = 18 + r() * 30; puffs.push({ X: (x0 + (t - 47.27) * v - 540) / 1000, Y: (960 - y0) / 1000, Z: 1, R: 0.22 + r() * 0.25, a: 0.07 + 0.08 * r(), k: i % 3, rot: r() * TAU + t * 0.25 }); }
      for (let i = 0; i < 16; i++) { const land = i < 7, t0 = land ? sI_GUN.down + r() * 0.05 : sI_GUN.push + 0.03 + r() * 0.3, a = t - t0; if (a < 0) continue;
          const xs = land ? 250 + r() * 700 : lerp(600, g.x, r()), ys = 960 + (r() - 0.5) * 160 - a * 60;
          puffs.push({ X: (xs - 540) / 1000, Y: (960 - ys) / 1000, Z: 1, R: 0.05 + a * 0.3, a: 0.36 * Math.exp(-a / 0.6), k: i % 3, rot: r() * TAU + a }); }
      sIGasDraw(ctx, C, puffs, 0.5, 3, 'i3near', { lights: [{ x: 540, y: 900, r: 1300, c: '#ffffff', a: 0.95 }], amb: '#a0a8b8', blur: 4 }); }
    ctx.restore();
}, { post: { grade: 'rgba(130,150,190,0.16)', vig: 1.0 }, name: 'I3 the surrender, from above: the gun laid on the floor and shoved away' });
// ============================================================================ I4 · the door opens (48.182 – 49.091)
// A low camera in the gassed vault, square on to the round door. On the phone's answer (48.18) the door swings open:
// a white flood of light pours in through the gas, beams spread across the room and the two robbers, standing with
// their hands up on either side of the opening, become silhouettes with their long shadows reaching toward us; they
// turn their heads to the light and squint. Beyond the door two police officers in helmets and gas masks walk in out
// of the glare, a torch beam swinging.
const sI_DOOR = { t0: 48.2, t1: 48.8 };
function sIDoorAjar(t) { return lerp(0.42, 1.52, easeInOut(clamp((t - sI_DOOR.t0) / (sI_DOOR.t1 - sI_DOOR.t0)), 2)); }
function sIDoorK(t) { return smooth(span(t, sI_DOOR.t0 + 0.02, sI_DOOR.t0 + 0.42)); }
// a police officer of 1973 (navy uniform jacket, light-blue shirt, dark tie, dark trousers): a crowd identity made over
const sI_POL = {};
function sIPoliceP(seed) { return sI_POL[seed] || (sI_POL[seed] = ssPerson70(seed, { female: false, over: { top: 'blazer', blazer: '#222a3c', shirtCol: '#a8c0d8', tie: '#141a26', legs: '#1c2232', shoeCol: '#0e0c0c', glasses: undefined, hair: 'crop', hairCol: '#3a2a1e' } })); }
// headgear drawn over a face at (fx, fy, s): 'helmet' (a riot helmet with a gas mask: round eyepieces, a filter canister
// on the snout, straps) or 'cap' (a peaked uniform cap with a badge); yaw turns it with the face
function sIHeadgear(c, fx, fy, s, kind, o = {}) {
    const yaw = o.yaw || 0, dk = o.dark ?? '#141a26', mid = o.mid ?? '#2a3246', hi = o.hi ?? '#5a6478', sil = !!o.sil;
    c.save(); c.translate(fx, fy); c.scale(s, s);
    if (kind === 'helmet') {
        // the mask: rubber face piece over the face, eyepieces, the canister
        c.fillStyle = sil ? dk : '#2a2c30'; c.beginPath(); c.ellipse(yaw * 30, 40, 112, 150, 0, 0, TAU); c.fill();
        for (const sd of [-1, 1]) { const ex = yaw * 40 + sd * 44 * (1 - Math.abs(yaw) * 0.4); c.fillStyle = sil ? mid : '#4a4e56'; c.beginPath(); c.arc(ex, 2, 34, 0, TAU); c.fill();
            c.fillStyle = o.glint ? `rgba(230,240,255,${o.glint})` : (sil ? dk : '#1a2030'); c.beginPath(); c.arc(ex, 2, 25, 0, TAU); c.fill();
            if (!sil) { c.fillStyle = 'rgba(220,235,255,0.5)'; c.beginPath(); c.ellipse(ex - 8, -6, 8, 5, -0.5, 0, TAU); c.fill(); } }
        c.fillStyle = sil ? dk : '#3a3e46'; c.beginPath(); c.roundRect(yaw * 55 - 34, 96, 68, 82, 14); c.fill(); c.fillStyle = sil ? mid : '#5a5e66'; c.beginPath(); c.ellipse(yaw * 55, 178, 36, 14, 0, 0, TAU); c.fill();
        // the helmet: a dome with a rim, a visor ridge
        c.fillStyle = sil ? dk : mid; c.beginPath(); c.ellipse(yaw * 18, -84, 132, 118, 0, Math.PI, TAU); c.lineTo(132 + yaw * 18, -40); c.quadraticCurveTo(yaw * 18, -20, -132 + yaw * 18, -40); c.closePath(); c.fill();
        c.fillStyle = sil ? mid : hi; c.beginPath(); c.ellipse(yaw * 18, -52, 146, 26, 0, 0, TAU); c.fill(); c.fillStyle = sil ? dk : '#1a2030'; c.beginPath(); c.ellipse(yaw * 18, -46, 140, 18, 0, 0, Math.PI); c.fill();
        c.strokeStyle = sil ? dk : '#16181e'; c.lineWidth = 14; for (const sd of [-1, 1]) { c.beginPath(); c.moveTo(sd * 104 + yaw * 20, -40); c.quadraticCurveTo(sd * 118, 60, sd * 70, 130); c.stroke(); }
    } else {
        // the cap: a navy crown, a band, a black peak; the badge
        c.fillStyle = mid; c.beginPath(); c.moveTo(-128 + yaw * 14, -78); c.quadraticCurveTo(-150 + yaw * 20, -170, yaw * 30, -186); c.quadraticCurveTo(150 + yaw * 40, -170, 128 + yaw * 14, -78); c.closePath(); c.fill();
        c.fillStyle = dk; c.beginPath(); c.roundRect(-116 + yaw * 14, -100, 232, 34, 6); c.fill();
        c.fillStyle = '#0a0c10'; c.beginPath(); c.moveTo(-104 + yaw * 30, -70); c.quadraticCurveTo(yaw * 40, -40, 104 + yaw * 30, -70); c.quadraticCurveTo(yaw * 40, -54, -104 + yaw * 30, -70); c.fill();
        c.fillStyle = 'rgba(255,255,255,0.18)'; c.beginPath(); c.ellipse(-30 + yaw * 30, -60, 50, 6, 0, 0, TAU); c.fill();
        c.fillStyle = '#d8b850'; c.beginPath(); c.arc(yaw * 26, -112, 15, 0, TAU); c.fill(); c.fillStyle = '#8a6a20'; c.beginPath(); c.arc(yaw * 26, -112, 7, 0, TAU); c.fill();
        c.fillStyle = 'rgba(255,255,255,0.1)'; c.beginPath(); c.ellipse(-50 + yaw * 20, -150, 50, 18, -0.2, 0, TAU); c.fill();
    }
    c.restore();
}
// draw into a layer and flatten it to one colour (a silhouette in the glare), then composite at alpha a
function sISil(ctx, key, draw, colr, a = 1, o = {}) {
    const L = pooled('sIS' + key, W, H), lc = L.getContext('2d');
    lc.setTransform(1, 0, 0, 1, 0, 0); lc.globalAlpha = 1; lc.globalCompositeOperation = 'source-over'; lc.filter = 'none'; lc.clearRect(0, 0, W, H);
    lc.setTransform(ctx.getTransform()); lc.save(); draw(lc); lc.restore(); lc.setTransform(1, 0, 0, 1, 0, 0);
    lc.globalCompositeOperation = 'source-atop'; lc.fillStyle = colr; lc.fillRect(0, 0, W, H); if (o.after) o.after(lc); lc.globalCompositeOperation = 'source-over';
    ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = a; if (o.blur) ctx.filter = `blur(${o.blur}px)`; ctx.drawImage(L, 0, 0); ctx.restore();
}
function sI_C4(t) { const k = easeInOut(clamp((t - 48.1818) / 0.91), 2), hit = Math.exp(-Math.max(0, t - sI_DOOR.t0) / 0.25);
    return cvCam({ f: lerp(1290, 1350, k), cx: 540 + 3 * hit * noise1(t * 30, 2), hy: 1000 + 3 * hit * noise1(t * 33, 4), X: 0.45, Y: 0.62 }); }
shot2(48.1818, 49.0909, (ctx, lt, t) => {
    const C = sI_C4(t); C.near = 0.45; const ajar = sIDoorAjar(t), K = sIDoorK(t), V = SS_VAULT, D = V.door;
    const dc = cvP(C, D.x, D.y, V.ZB), R = C.f * D.r / V.ZB;
    sAVault(ctx, t, C, { ajar, beaconK: 0.5 * (1 - K) });
    sICeiling(ctx, t, C); sIHoles(ctx, t, C, { k: 0.8 });
    // ---- the hall beyond the opening: white glare, gas pouring, two masked officers walking in out of it; the door
    ctx.save(); ctx.beginPath(); ctx.arc(dc[0], dc[1], R * 0.995, 0, TAU); ctx.clip();
    { const a = 0.08 + 0.92 * K;
      ctx.fillStyle = '#06080e'; ctx.fillRect(dc[0] - R, dc[1] - R, 2 * R, 2 * R);
      ctx.globalAlpha = a; ctx.fillStyle = rg(ctx, dc[0] + R * 0.15, dc[1] - R * 0.2, 4, R * 1.3, [[0, '#ffffff'], [0.35, '#eef3fc'], [0.8, '#a8b4c8'], [1, '#6a7488']]); ctx.fillRect(dc[0] - R, dc[1] - R, 2 * R, 2 * R);
      // the far hall: a doorway and a corridor wall, barely there in the glare
      const q = (X, Y, Z) => cvP(C, X, Y, Z); ctx.fillStyle = 'rgba(120,130,150,0.35)'; const w0 = q(-0.9, 2.6, 8.5), w1 = q(1.9, 0, 8.5); ctx.fillRect(w0[0], w0[1], w1[0] - w0[0], w1[1] - w0[1]);
      ctx.fillStyle = 'rgba(255,255,255,0.9)'; const d0 = q(0.15, 2.1, 8.5), d1 = q(1.05, 0, 8.5); ctx.fillRect(d0[0], d0[1], d1[0] - d0[0], d1[1] - d0[1]);
      ctx.fillStyle = 'rgba(90,100,120,0.4)'; const f0 = q(-1.2, 0, 8.5); ctx.beginPath(); ctx.moveTo(f0[0], f0[1]); ctx.lineTo(w1[0] + 200, f0[1]); ctx.lineTo(dc[0] + R, dc[1] + R); ctx.lineTo(dc[0] - R, dc[1] + R); ctx.fill();
      ctx.globalAlpha = 1; }
    // the officers: masked silhouettes walking in (from 48.5), a torch beam from the first
    const pol = [{ seed: 911, X0: 0.25, Z0: 8.0, t0: 48.42, v: 1.5, ph: 0.1, head: 0.04 }, { seed: 927, X0: 1.05, Z0: 8.4, t0: 48.5, v: 1.45, ph: 0.55, head: 0.1 }];
    for (let i = pol.length - 1; i >= 0; i--) { const o = pol[i]; if (t < o.t0) continue; const P = sIPoliceP(o.seed), out = {};
        const Z = sBWalkZ(Object.assign({ v: o.v, t0: o.t0, Z0: o.Z0, head: o.head }, {}), t), haze = clamp((Z - 6.2) / 2.4);
        sISil(ctx, 'pol' + i, c => { const Wk = sBWalk(c, C, P, { x: 0, key: '#ffffff', amb: '#202430', rim: '#ffffff', rimK: 0, k: 0.5 }, t, { X0: o.X0, Z0: o.Z0, t0: o.t0, v: o.v, head: o.head, cad: 1.0, ph: o.ph, shadow: 0,
                arms: W_ => { W_.fo.out = out; if (i === 0) return { R: { w: [W_.sockets.R[0] + 40 * W_.s, W_.sockets.R[1] + 520 * W_.s], elbow: [W_.sockets.R[0] + 70 * W_.s, W_.sockets.R[1] + 300 * W_.s], hand: { pose: 'fist', roll: 0.2, size: 0.9 } } }; } });
              if (out.eye) sIHeadgear(c, out.eye[0], out.eye[1] + 8 * out.s, out.s * 1.02, 'helmet', { sil: true }); },
            col(mix('#1c2232', '#c8d0e0', haze * 0.85)), clamp((t - o.t0) / 0.12),
            { after: lc => { if (!out.eye) return; const g = 0.5 + 0.5 * Math.sin(t * 9 + i); for (const sd of [-1, 1]) { lc.globalCompositeOperation = 'source-over'; lc.fillStyle = `rgba(230,240,255,${0.35 * g * (1 - haze)})`; lc.beginPath(); lc.arc(out.eye[0] + sd * 44 * out.s, out.eye[1] + 10 * out.s, 10 * out.s, 0, TAU); lc.fill(); } } });
        if (i === 0 && out.eye) { // the torch: a hot point at his hip and a beam sweeping across the gas toward us
            const hx = out.eye[0] + 150 * out.s, hy = out.eye[1] + 640 * out.s, sw = 0.5 * Math.sin((t - o.t0) * 3.2), ang = Math.PI / 2 + 0.5 + sw;
            ctx.save(); ctx.globalCompositeOperation = 'screen'; const L = 900; ctx.fillStyle = lg(ctx, hx, hy, hx + Math.cos(ang) * L, hy + Math.sin(ang) * L, [[0, 'rgba(255,250,235,0.55)'], [1, 'rgba(255,250,235,0)']]);
            ctx.beginPath(); ctx.moveTo(hx, hy); ctx.lineTo(hx + Math.cos(ang - 0.14) * L, hy + Math.sin(ang - 0.14) * L); ctx.lineTo(hx + Math.cos(ang + 0.14) * L, hy + Math.sin(ang + 0.14) * L); ctx.fill(); ctx.restore();
            glow(ctx, hx, hy, 60 * out.s * 4, '#fff6e0', 0.8 * (1 - haze * 0.5)); } }
    // gas pouring out of the hall through the opening, lit from behind
    { const puffs = [], r = rngFrom(3141); for (let i = 0; i < 26; i++) { const t0 = sI_DOOR.t0 + r() * 0.9, a = t - t0; if (a < 0) continue; const X = 0.45 + (r() - 0.5) * 1.6, Y = 0.2 + r() * 1.6;
          puffs.push({ X: X + (r() - 0.5) * a * 0.5, Y: Y + a * 0.1, Z: 6.2 - a * 1.4, R: 0.25 + 0.35 * a + 0.2 * r(), a: 0.35 * clamp(a / 0.2) * K, k: i % 3, rot: r() * TAU + a * 0.4 }); }
      sIGasDraw(ctx, C, puffs, 4.8, 12, 'hall', { lights: [{ x: dc[0], y: dc[1], r: R * 1.6, c: '#ffffff', a: 1 }], amb: '#9aa4b8', blur: 2 }); }
    ssVaultDoor(ctx, t, C, { ajar }, 0.2, (c, X, Y, Z, k = 1) => mix(mix(c, '#04060c', 0.35), '#c8d2e8', 0.3 * K));
    ctx.restore();
    // ---- the light flooding into the vault: a bright pool on the floor from the door toward us, the robbers' shadows
    {   const q = (X, Z) => cvP(C, X, 0, Z), A = [q(-0.45, V.ZB), q(1.35, V.ZB), q(2.9, 0.9), q(-2.0, 0.9)];
        ctx.save(); ctx.globalCompositeOperation = 'screen'; ctx.fillStyle = lg(ctx, 0, A[0][1], 0, A[2][1], [[0, `rgba(235,242,255,${0.75 * K})`], [0.35, `rgba(220,230,250,${0.4 * K})`], [1, 'rgba(220,230,250,0)']]);
        ctx.beginPath(); A.forEach((p, i) => i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])); ctx.closePath(); ctx.fill(); ctx.restore();
        // the long shadows: from each robber's feet away from the opening's centre
        ctx.save(); ctx.filter = 'blur(10px)'; for (const [X, Z] of [[-0.42, 3.3], [1.32, 3.3]]) { const dX = (X - D.x) / (V.ZB - Z), z1 = 0.8, X1 = X + dX * (Z - z1);
            const p = [q(X - 0.22, Z), q(X + 0.22, Z), q(X1 + 0.75, z1), q(X1 - 0.75, z1)]; ctx.fillStyle = lg(ctx, 0, p[0][1], 0, p[2][1], [[0, `rgba(6,8,14,${0.7 * K})`], [1, `rgba(6,8,14,${0.25 * K})`]]);
            ctx.beginPath(); p.forEach((pp, i) => i ? ctx.lineTo(pp[0], pp[1]) : ctx.moveTo(pp[0], pp[1])); ctx.closePath(); ctx.fill(); } ctx.restore(); }
    // ---- the gas in the room (far layer), lit by the opening
    const puffs = sIGasPuffs(t, { fogK: 1 }), gasLt = [{ x: dc[0], y: dc[1], r: R * (1.4 + 2.2 * K), c: '#ffffff', a: 0.35 + 0.65 * K }, sIL(C, -0.35, 2.2, 2.85, 1.1, '#ffffff', 0.7), sIL(C, 0.62, 2.2, 3.45, 1.1, '#ffffff', 0.7), sIL(C, ...V.lamp, 1.4, '#ffd6a8', 0.5)];
    sIGasDraw(ctx, C, puffs, 3.4, 9, 'far', { lights: gasLt, amb: col(mix('#4a5264', '#6c7486', K)), blur: 2, k: 0.4 * (window.sIGK ?? 1) });
    // ---- the robbers, hands up, either side of the opening: backlit, their heads turning to the light, squinting
    const turn = smooth(span(t, sI_DOOR.t0 + 0.08, sI_DOOR.t0 + 0.32));
    for (const [who, X, sd, seed] of [['gunmanShirt', -0.42, 1, 131], ['partner', 1.32, -1, 147]]) {
        const P = ssV3Cast(who, t), G = sIGasFace(t, seed, 0.75, { from: 48.1 }), sq = 0.65 * K;
        const Lt = { x: sd * 0.5, key: '#eef2ff', amb: '#0c0e16', rim: '#f6f8ff', rimK: 2.6, k: 0.6 };
        let ex = sAMerge({ yaw: sd * (0.08 + 0.32 * turn), pitch: 0.04, lookX: sd * (0.15 + 0.6 * turn), lookY: 0.05, browIn: 0.3, browUp: 0.25 * (1 - turn), wide: 0.25 * (1 - turn), shoulders: 0.35, blink: 0 }, G.c > 0.05 ? G.ex : {});
        ex.squint = Math.max(ex.squint || 0, sq); ex.closed = Math.max(ex.closed || 0, 0.25 * sq);
        sALit(ctx, 'iR4' + who, c => sBStand(c, C, X, 3.3, P, Lt, t, { yaw: sd * 0.22, weight: 0.3 * sd, ex,
            arms: (sL, sR, sF) => { const tr = 8 * G.c * sF; return { L: { w: [sL[0] + 30 * sF, sL[1] - 290 * sF + tr], elbow: [sL[0] - 220 * sF, sL[1] + 70 * sF + tr], hand: { pose: 'open', roll: 0.3, size: 0.9 } },
                                                                 R: { w: [sR[0] - 30 * sF, sR[1] - 290 * sF + tr], elbow: [sR[0] + 220 * sF, sR[1] + 70 * sF + tr], hand: { pose: 'open', roll: 0.3, size: 0.9 } } }; } }),
            { shade: [col(mix('#3a4058', '#1a1e2c', K)), [sIL(C, ...V.lamp, 1.6, '#ffc890', 0.35 * (1 - K) + 0.12), sIL(C, X - sd * 0.6, 1.5, 1.0, 1.2, '#8090b0', 0.25)]],
              rims: [{ dx: sd * Math.round(3 + 6 * K), dy: -2, c: '#f6f8ff', a: 0.35 + 0.6 * K, blur: 2 + 3 * K }, { dx: sd * 2, dy: 0, c: '#ffffff', a: 0.5 * K, blur: 1 }] }); }
    // ---- light beams spreading from the opening through the gas, the mid and near gas, the bloom
    { ctx.save(); ctx.globalCompositeOperation = 'screen'; const rr = rngFrom(271);
      for (let i = 0; i < 9; i++) { const ang = Math.PI / 2 + (rr() - 0.5) * 2.6, wd = 0.04 + rr() * 0.08, L = 900 + rr() * 900, a = (0.06 + 0.08 * rr()) * K * (0.8 + 0.2 * Math.sin(t * 2 + i));
          ctx.fillStyle = lg(ctx, dc[0], dc[1], dc[0] + Math.cos(ang) * L, dc[1] + Math.sin(ang) * L, [[0, `rgba(240,245,255,${a})`], [1, 'rgba(240,245,255,0)']]);
          ctx.beginPath(); ctx.moveTo(dc[0] + Math.cos(ang + Math.PI / 2) * R * 0.5, dc[1] + Math.sin(ang + Math.PI / 2) * R * 0.5); ctx.lineTo(dc[0] + Math.cos(ang - wd) * L, dc[1] + Math.sin(ang - wd) * L); ctx.lineTo(dc[0] + Math.cos(ang + wd) * L, dc[1] + Math.sin(ang + wd) * L); ctx.lineTo(dc[0] - Math.cos(ang + Math.PI / 2) * R * 0.5, dc[1] - Math.sin(ang + Math.PI / 2) * R * 0.5); ctx.fill(); }
      ctx.restore(); }
    sIGasDraw(ctx, C, puffs.filter(p => p.Y > 1.3 || p.Z > 2.2), 1.2, 3.4, 'mid', { lights: gasLt, amb: col(mix('#4a5264', '#6c7486', K)), blur: 1.5, k: 0.3 * (window.sIGK ?? 1) });
    sAVaultFinish(ctx, t, C, { amb: col(mix('#262d4c', '#6a7290', K * 0.5)), beaconK: 0.4 * (1 - K), lights: [{ x: dc[0], y: dc[1], r: R * (1.5 + 2.5 * K), c: '#f4f8ff', a: 0.8 * K }, { x: dc[0], y: dc[1] + R * 2.2, r: R * 2.6, c: '#e8eeff', a: 0.4 * K }] });
    glow(ctx, dc[0], dc[1], R * (1.3 + 0.5 * K), '#ffffff', 0.08 + 0.22 * K, 'screen');
}, { post: { grade: 'rgba(140,155,190,0.14)', vig: 0.95 }, name: 'I4 the vault door opens: light floods in, masked police come through' });
