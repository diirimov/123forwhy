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
        { const G = sIGasFace(t, 71, 1), P = ssV3Cast('sven', t), p = ssAt(C, 0.3, 0.9, 3.5), s = p.s;
          c.save(); c.beginPath(); c.rect(0, 0, W, p.y + 620 * s); c.clip(); hvFace(c, p.x, p.y + 30 * s * G.c, s, P, sAMerge(G.ex, { yaw: -0.3, pitch: 0.25 + G.ex.pitch, lookY: 0.4 }), LtB, t, { arms: { L: { w: [p.x - 60 * s, p.y + 200 * s], elbow: [p.x - 250 * s, p.y + 520 * s], hand: { pose: 'fist', roll: 0.5, size: 1 } }, R: { w: [p.x + 180 * s, p.y + 800 * s], elbow: [p.x + 280 * s, p.y + 520 * s], hand: { pose: 'relaxed' } } } }); c.restore(); }
        // Maj at the left, glasses fogged, coughing into her fist, shoulders hunched
        { const G = sIGasFace(t, 73, 1), P = ssV3Cast('maj', t), p = ssAt(C, 1.6, 1.2, 3.0), s = p.s, late = {};
          c.save(); c.beginPath(); c.rect(0, 0, W, p.y + 620 * s); c.clip(); hvFace(c, p.x, p.y + 25 * s * G.c, s, P, sAMerge(G.ex, { yaw: -0.3, pitch: 0.12 + G.ex.pitch, lookX: -0.2 }), LtB, t, { arms: { L: { w: [p.x - 170 * s, p.y + 800 * s], elbow: [p.x - 280 * s, p.y + 520 * s], hand: { pose: 'relaxed' } },
              R: { w: [p.x + 70 * s, p.y + 300 * s], elbow: [p.x + 240 * s, p.y + 560 * s], hand: { pose: 'fist' }, handFn: (cc, q) => { late.q = q; late.M = cc.getTransform(); return null; } } } });
          if (late.q) { c.save(); c.setTransform(late.M); const q = late.q; cvHand2(c, q.wx + q.fwdx * 6, q.wy + q.fwdy * 6, 1, Math.PI * 2 - 0.35, 1, P.skin, LtB, { pose: 'fist', roll: 0.6, size: 0.9 }); c.restore(); } c.restore(); }
        // Elin, right of centre: the leather jacket over her shoulders, its collar pulled up over her nose
        { const G = sIGasFace(t, 79, 1), P = ssV3Cast('elin', t), p = ssAt(C, 0.98, 1.05, 1.9), s = p.s, ex = sAMerge(G.ex, { yaw: -0.15, pitch: 0.06 + G.ex.pitch * 0.6, lookX: -0.3 }), up = 0.85 + 0.15 * G.c;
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
      const arms = { R: { w: [fx + 95 * s, fy + lerp(255, 215, lift) * s], elbow: [fx + 300 * s, fy + 620 * s], hand: { pose: 'fist' }, handFn: keep('R'), topLit: true },
                     L: { w: [fx - 150 * s, fy + 1150 * s], elbow: [fx - 270 * s, fy + 640 * s], hand: { pose: 'relaxed' } } };
      const Lt = { x: -0.45, key: '#f0f4ff', amb: '#1a2038', rim: '#ffd0a0', rimK: 0.8, k: 0.92 }, P = ssV3Cast('karin', t);
      sALit(ctx, 'iK2', c => { hvFace(c, fx, fy, s, P, ex, Lt, t, { arms });
              const hand = (sd, pose, rot, roll, size) => { const L = late[sd]; if (!L) return; c.save(); c.setTransform(L.M); const q = L.q; cvHand2(c, q.wx + q.fwdx * 6, q.wy + q.fwdy * 6, 1, rot, sd === 'L' ? -1 : 1, P.skin, Lt, { pose, roll, size }); c.restore(); };
              hand('R', 'fist', -0.9 - 0.12 * (1 - lift) + 0.05 * KC.c, 0.6, 1.0); },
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
// ---- V4 polish: the aftermath in the body
// sITremor: the shakes once it is over: a physiological tremor (8-12 Hz, incommensurate sines and noise), in px
function sITremor(t, seed, a) {
    return [a * (0.55 * Math.sin(t * TAU * 9.1 + seed) + 0.35 * Math.sin(t * TAU * 11.7 + seed * 1.7) + 0.3 * noise1(t * 23, seed)),
            a * (0.55 * Math.sin(t * TAU * 8.3 + seed * 2.3) + 0.35 * Math.sin(t * TAU * 12.3 + seed * 0.7) + 0.3 * noise1(t * 21, seed + 5))];
}
// sIGaze: uncertain eyes: a list of [t, lookX, lookY] fixations, each reached by a quick hop (~55 ms)
function sIGaze(t, list) { let x = list[0][1], y = list[0][2];
    for (let i = 1; i < list.length; i++) { const k = smooth(clamp((t - list[i][0]) / 0.055)); if (k <= 0) break; x = lerp(x, list[i][1], k); y = lerp(y, list[i][2], k); } return [x, y]; }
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
    // V4: the hand shakes: a little while it holds the gun, plainly once it has let go of it and opens empty
    const trA = 1.8 + 4.2 * rel, tw = sITremor(t, 3.1, trA); w = [w[0] + tw[0], w[1] + tw[1]];
    const pose = t < 47.52 ? 'relaxed' : (t < sI_GUN.up ? 'flat' : 'open');
    const sh = [1200, -320], el = [lerp(w[0] + 300, w[0] + 260, toStock), lerp(w[1] - 260, w[1] - 330, toStock)];
    const hRot = (t < 47.6 ? -1.75 : lerp(-1.75, -1.45, toStock) - 0.2 * up) + 0.012 * trA * Math.sin(t * TAU * 10.3 + 1.1);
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
function sIPoliceP(seed) { return sI_POL[seed] || (sI_POL[seed] = ssPerson70(seed, { female: false, over: { top: 'blazer', blazer: '#222a3c', shirtCol: '#a8c0d8', tie: '#141a26', legs: '#1c2232', shoeCol: '#0e0c0c', glasses: undefined, hair: 'crop', hairCol: '#3a2a1e', sideburns: 0 } })); }
// headgear drawn over a face at (fx, fy, s): 'helmet' (a riot helmet with a gas mask: round eyepieces, a filter canister
// on the snout, straps) or 'cap' (a peaked uniform cap with a badge); yaw turns it with the face
function sIHeadgear(c, fx, fy, s, kind, o = {}) {
    // face units: the eye line is y 0, the crown about -250, the chin about +215, the temples about +-150
    const yaw = o.yaw || 0, dk = o.dark ?? '#141a26', mid = o.mid ?? '#2a3246', hi = o.hi ?? '#5a6478', sil = !!o.sil, X = k => yaw * k;
    c.save(); c.translate(fx, fy); c.scale(s, s);
    if (kind === 'helmet') {
        // the gas mask: a black rubber face piece from the brow to under the chin, two round eyepieces, the canister
        c.fillStyle = sil ? dk : '#24262a'; c.beginPath(); c.ellipse(X(40), 50, 150, 196, 0, 0, TAU); c.fill();
        for (const sd of [-1, 1]) { const ex = X(55) + sd * 64 * (1 - Math.abs(yaw) * 0.35); c.fillStyle = sil ? dk : '#4a4e56'; c.beginPath(); c.arc(ex, 4, 48, 0, TAU); c.fill();
            if (!sil) { c.fillStyle = '#141820'; c.beginPath(); c.arc(ex, 4, 36, 0, TAU); c.fill(); c.fillStyle = 'rgba(220,235,255,0.45)'; c.beginPath(); c.ellipse(ex - 12, -8, 11, 7, -0.5, 0, TAU); c.fill(); } }
        c.fillStyle = sil ? dk : '#383c44'; c.beginPath(); c.roundRect(X(75) - 50, 150, 100, 118, 22); c.fill(); c.fillStyle = sil ? dk : '#5a5e66'; c.beginPath(); c.ellipse(X(75), 268, 52, 18, 0, 0, TAU); c.fill();
        if (!sil) { c.strokeStyle = 'rgba(255,255,255,0.12)'; c.lineWidth = 6; for (let k = 0; k < 4; k++) { c.beginPath(); c.moveTo(X(75) - 44, 176 + k * 22); c.lineTo(X(75) + 44, 176 + k * 22); c.stroke(); } }
        // the helmet: a dome over the crown, a brim; its strap down past the mask
        c.fillStyle = sil ? dk : mid; c.beginPath(); c.ellipse(X(20), -118, 192, 196, 0, Math.PI, TAU); c.closePath(); c.fill();
        if (!sil) { c.fillStyle = 'rgba(255,255,255,0.14)'; c.beginPath(); c.ellipse(X(20) - 60, -210, 70, 40, -0.4, 0, TAU); c.fill(); }
        c.fillStyle = sil ? dk : hi; c.beginPath(); c.ellipse(X(24), -116, 212, 34, 0, 0, TAU); c.fill();
        c.strokeStyle = sil ? dk : '#16181e'; c.lineWidth = 16; for (const sd of [-1, 1]) { c.beginPath(); c.moveTo(sd * 168 + X(20), -110); c.quadraticCurveTo(sd * 172 + X(30), 40, sd * 112 + X(40), 190); c.stroke(); }
    } else {
        // the peaked cap: a navy crown flaring over a band, a black peak, the gilt badge
        c.fillStyle = mid; c.beginPath(); c.moveTo(-158 + X(14), -112); c.quadraticCurveTo(-200 + X(20), -280, X(30), -300); c.quadraticCurveTo(200 + X(40), -280, 158 + X(14), -112); c.closePath(); c.fill();
        c.fillStyle = 'rgba(255,255,255,0.1)'; c.beginPath(); c.ellipse(-60 + X(20), -250, 80, 26, -0.15, 0, TAU); c.fill();
        c.fillStyle = dk; c.beginPath(); c.roundRect(-160 + X(14), -158, 320, 54, 8); c.fill();
        c.fillStyle = '#0a0c10'; c.beginPath(); c.moveTo(-150 + X(34), -108); c.quadraticCurveTo(X(44), -60, 150 + X(34), -108); c.quadraticCurveTo(X(44), -88, -150 + X(34), -108); c.fill();
        c.fillStyle = 'rgba(255,255,255,0.2)'; c.beginPath(); c.ellipse(-40 + X(34), -92, 70, 7, 0, 0, TAU); c.fill();
        c.fillStyle = '#d8b850'; c.beginPath(); c.arc(X(30), -196, 22, 0, TAU); c.fill(); c.fillStyle = '#8a6a20'; c.beginPath(); c.arc(X(30), -196, 10, 0, TAU); c.fill();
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
    return cvCam({ f: lerp(1690, 1760, k), cx: 540 + 3 * hit * noise1(t * 30, 2), hy: 940 + 3 * hit * noise1(t * 33, 4), X: 0.45, Y: 0.62 }); }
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
    // gas pouring out of the hall through the opening, lit from behind
    { const puffs = [], r = rngFrom(3141); for (let i = 0; i < 26; i++) { const t0 = sI_DOOR.t0 + r() * 0.9, a = t - t0; if (a < 0) continue; const X = 0.45 + (r() - 0.5) * 1.6, Y = 0.2 + r() * 1.6;
          puffs.push({ X: X + (r() - 0.5) * a * 0.5, Y: Y + a * 0.1, Z: 6.2 - a * 1.4, R: 0.25 + 0.35 * a + 0.2 * r(), a: 0.2 * clamp(a / 0.2) * K, k: i % 3, rot: r() * TAU + a * 0.4 }); }
      sIGasDraw(ctx, C, puffs, 4.8, 12, 'hall', { lights: [{ x: dc[0], y: dc[1], r: R * 1.6, c: '#ffffff', a: 1 }], amb: '#9aa4b8', blur: 2 }); }
    // the officers: masked silhouettes walking in (from 48.5), a torch beam from the first
    const pol = [{ seed: 911, X0: 0.3, Z0: 7.3, t0: 48.42, v: 1.4, ph: 0.1, head: 0.04 }, { seed: 927, X0: 0.95, Z0: 7.8, t0: 48.5, v: 1.35, ph: 0.3, head: 0.04 }];
    for (let i = pol.length - 1; i >= 0; i--) { const o = pol[i]; if (t < o.t0) continue; const P = sIPoliceP(o.seed), out = {};
        const Z = sBWalkZ(Object.assign({ v: o.v, t0: o.t0, Z0: o.Z0, head: o.head }, {}), t), haze = clamp((Z - 6.4) / 3.2);
        sISil(ctx, 'pol' + i, c => { const Wk = sBWalk(c, C, P, { x: 0, key: '#ffffff', amb: '#202430', rim: '#ffffff', rimK: 0, k: 0.5 }, t, { X0: o.X0, Z0: o.Z0, t0: o.t0, v: o.v, head: o.head, cad: 1.75, ph: o.ph, shadow: 0,
                arms: W_ => { W_.fo.out = out; if (i === 0) return { R: { w: [W_.sockets.R[0] + 40 * W_.s, W_.sockets.R[1] + 520 * W_.s], elbow: [W_.sockets.R[0] + 70 * W_.s, W_.sockets.R[1] + 300 * W_.s], hand: { pose: 'fist', roll: 0.2, size: 0.9 } } }; } });
              if (out.eye) sIHeadgear(c, out.eye[0], out.eye[1] + 8 * out.s, out.s * 1.02, 'helmet', { sil: true }); },
            col(mix('#1c2232', '#c8d0e0', haze * 0.85)), clamp((t - o.t0) / 0.12),
            { after: lc => { if (!out.eye) return; const g = 0.5 + 0.5 * Math.sin(t * 9 + i); for (const sd of [-1, 1]) { lc.globalCompositeOperation = 'source-over'; lc.fillStyle = `rgba(230,240,255,${0.35 * g * (1 - haze)})`; lc.beginPath(); lc.arc(out.eye[0] + sd * 44 * out.s, out.eye[1] + 10 * out.s, 10 * out.s, 0, TAU); lc.fill(); } } });
        if (i === 0 && out.eye) { // the torch: a hot point at his hip and a beam sweeping across the gas toward us
            const hx = out.eye[0] + 150 * out.s, hy = out.eye[1] + 640 * out.s, sw = 0.5 * Math.sin((t - o.t0) * 3.2), ang = Math.PI / 2 + 0.5 + sw;
            ctx.save(); ctx.globalCompositeOperation = 'screen'; const L = 900; ctx.fillStyle = lg(ctx, hx, hy, hx + Math.cos(ang) * L, hy + Math.sin(ang) * L, [[0, 'rgba(255,250,235,0.55)'], [1, 'rgba(255,250,235,0)']]);
            ctx.beginPath(); ctx.moveTo(hx, hy); ctx.lineTo(hx + Math.cos(ang - 0.14) * L, hy + Math.sin(ang - 0.14) * L); ctx.lineTo(hx + Math.cos(ang + 0.14) * L, hy + Math.sin(ang + 0.14) * L); ctx.fill(); ctx.restore();
            glow(ctx, hx, hy, 60 * out.s * 4, '#fff6e0', 0.8 * (1 - haze * 0.5)); } }
    ssVaultDoor(ctx, t, C, { ajar }, 0.2, (c, X, Y, Z, k = 1) => mix(mix(c, '#04060c', 0.35), '#c8d2e8', 0.3 * K));
    ctx.restore();
    // ---- the light flooding into the vault: a bright pool on the floor from the door toward us, the robbers' shadows
    {   const q = (X, Z) => cvP(C, X, 0, Z), A = [q(-0.45, V.ZB), q(1.35, V.ZB), q(2.9, 0.9), q(-2.0, 0.9)];
        ctx.save(); ctx.globalCompositeOperation = 'screen'; ctx.fillStyle = lg(ctx, 0, A[0][1], 0, A[2][1], [[0, `rgba(235,242,255,${0.75 * K})`], [0.35, `rgba(220,230,250,${0.4 * K})`], [1, 'rgba(220,230,250,0)']]);
        ctx.beginPath(); A.forEach((p, i) => i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])); ctx.closePath(); ctx.fill(); ctx.restore();
        // the long shadows: from each robber's feet away from the opening's centre
        ctx.save(); ctx.filter = 'blur(10px)'; for (const [X, Z] of [[-0.25, 3.3], [1.15, 3.3]]) { const dX = (X - D.x) / (V.ZB - Z), z1 = 0.8, X1 = X + dX * (Z - z1);
            const p = [q(X - 0.22, Z), q(X + 0.22, Z), q(X1 + 0.75, z1), q(X1 - 0.75, z1)]; ctx.fillStyle = lg(ctx, 0, p[0][1], 0, p[2][1], [[0, `rgba(6,8,14,${0.7 * K})`], [1, `rgba(6,8,14,${0.25 * K})`]]);
            ctx.beginPath(); p.forEach((pp, i) => i ? ctx.lineTo(pp[0], pp[1]) : ctx.moveTo(pp[0], pp[1])); ctx.closePath(); ctx.fill(); } ctx.restore(); }
    // ---- the gas in the room (far layer), lit by the opening
    const puffs = sIGasPuffs(t, { fogK: 0.55 }), gasLt = [{ x: dc[0], y: dc[1], r: R * (1.2 + 1.0 * K), c: '#ffffff', a: 0.1 + 0.7 * K }, sIL(C, -0.35, 2.2, 2.85, 1.1, '#ffffff', 0.7), sIL(C, 0.62, 2.2, 3.45, 1.1, '#ffffff', 0.7), sIL(C, ...V.lamp, 1.4, '#ffd6a8', 0.5)];
    sIGasDraw(ctx, C, puffs, 3.4, 9, 'far', { lights: gasLt, amb: col(mix('#4a5264', '#6c7486', K)), blur: 2, k: 0.2 * (window.sIGK ?? 1) });
    // ---- the robbers, hands up, either side of the opening: backlit, their heads turning to the light, squinting
    const turn = smooth(span(t, sI_DOOR.t0 + 0.08, sI_DOOR.t0 + 0.32));
    for (const [who, X, sd, seed] of [['gunmanShirt', -0.25, 1, 131], ['partner', 1.15, -1, 147]]) {
        const P = ssV3Cast(who, t), G = sIGasFace(t, seed, 0.75, { from: 48.1 }), sq = 0.65 * K;
        const Lt = { x: sd * 0.5, key: '#eef2ff', amb: '#0c0e16', rim: '#f6f8ff', rimK: 2.6, k: 0.6 };
        let ex = sAMerge({ yaw: sd * (0.08 + (sd > 0 ? 0.32 : 0.42) * turn), pitch: sd > 0 ? 0.04 : -0.03 - 0.05 * turn, lookX: sd * (0.15 + 0.6 * turn), lookY: 0.05, browIn: 0.3, browUp: 0.25 * (1 - turn), wide: 0.25 * (1 - turn), shoulders: 0.35, blink: 0 }, G.c > 0.05 ? G.ex : {});
        ex.squint = Math.max(ex.squint || 0, sq); ex.closed = Math.max(ex.closed || 0, 0.25 * sq);
        sALit(ctx, 'iR4' + who, c => sBStand(c, C, X, 3.3, P, Lt, t, { yaw: sd * 0.22, weight: 0.3 * sd, ex,
            arms: (sL, sR, sF) => { const tr = 8 * G.c * sF, lo = sd < 0 ? 70 * sF : 0, qL = sITremor(t, seed, 9 * sF), qR = sITremor(t, seed + 17, 9 * sF);   // V4: the raised hands shake
                return { L: { w: [sL[0] - 120 * sF + qL[0], sL[1] - 560 * sF + tr + lo * 1.4 + qL[1]], elbow: [sL[0] - 210 * sF, sL[1] - 170 * sF + tr], hand: { pose: 'open', roll: 0.25, size: 0.9 } },
                         R: { w: [sR[0] + 120 * sF + qR[0], sR[1] - 560 * sF + tr + lo * 0.6 + qR[1]], elbow: [sR[0] + 210 * sF, sR[1] - 170 * sF + tr + lo * 0.5], hand: { pose: 'open', roll: 0.25, size: 0.9 } } }; } }),
            { shade: [col(mix('#3a4058', '#1a1e2c', K)), [sIL(C, ...V.lamp, 1.6, '#ffc890', 0.35 * (1 - K) + 0.12), sIL(C, X - sd * 0.6, 1.5, 1.0, 1.2, '#8090b0', 0.25)]],
              rims: [{ dx: sd * Math.round(3 + 6 * K), dy: -2, c: '#f6f8ff', a: 0.35 + 0.6 * K, blur: 2 + 3 * K }, { dx: sd * 2, dy: 0, c: '#ffffff', a: 0.5 * K, blur: 1 }] }); }
    // ---- light beams spreading from the opening through the gas, the mid and near gas, the bloom
    { ctx.save(); ctx.globalCompositeOperation = 'screen'; const rr = rngFrom(271);
      for (let i = 0; i < 9; i++) { const ang = Math.PI / 2 + (rr() - 0.5) * 2.6, wd = 0.03 + rr() * 0.06, L = 900 + rr() * 900, a = (0.03 + 0.05 * rr()) * K * (0.8 + 0.2 * Math.sin(t * 2 + i));
          ctx.fillStyle = lg(ctx, dc[0], dc[1], dc[0] + Math.cos(ang) * L, dc[1] + Math.sin(ang) * L, [[0, `rgba(240,245,255,${a})`], [1, 'rgba(240,245,255,0)']]);
          ctx.beginPath(); ctx.moveTo(dc[0] + Math.cos(ang + Math.PI / 2) * R * 0.5, dc[1] + Math.sin(ang + Math.PI / 2) * R * 0.5); ctx.lineTo(dc[0] + Math.cos(ang - wd) * L, dc[1] + Math.sin(ang - wd) * L); ctx.lineTo(dc[0] + Math.cos(ang + wd) * L, dc[1] + Math.sin(ang + wd) * L); ctx.lineTo(dc[0] - Math.cos(ang + Math.PI / 2) * R * 0.5, dc[1] - Math.sin(ang + Math.PI / 2) * R * 0.5); ctx.fill(); }
      ctx.restore(); }
    sAVaultFinish(ctx, t, C, { amb: col(mix('#262d4c', '#6a7290', K * 0.5)), beaconK: 0.4 * (1 - K), lights: [{ x: dc[0], y: dc[1], r: R * 1.5, c: '#f4f8ff', a: 0.5 * K }, { x: dc[0], y: dc[1] + R * 2.2, r: R * 2.0, c: '#e8eeff', a: 0.25 * K }] });
    glow(ctx, dc[0], dc[1], R * (1.3 + 0.5 * K), '#ffffff', 0.08 + 0.22 * K, 'screen');
}, { post: { grade: 'rgba(140,155,190,0.14)', vig: 0.95 }, name: 'I4 the vault door opens: light floods in, masked police come through' });
// ============================================================================ I5 · out into the daylight (49.091 – 50.364)
// HARD CUT on the brass (49.091), on a flashbulb: the warm late-afternoon light of Norrmalmstorg. Karin comes out of the
// bank toward the lens (the camera backs away in front of her), a grey blanket round her shoulders, an officer's hand
// on her shoulder; Elin behind her in the leather jacket; she squints and flinches at each flash (the brass 3+3+2:
// 49.091, 49.441, 49.773, 50.000). Behind them: the arched entrance of KREDITBANKEN, officers in caps, the crowd behind
// the barrier, a police car, photographers (all out of focus: a long lens on her face).
// the flashbulbs: [time, strength, side (-1 left of the lens .. 1 right)]
const sI_POPS = [[49.091, 1.0, -0.4], [49.441, 0.7, 0.6], [49.773, 0.75, -0.6], [50.0, 0.5, 0.45], [50.364, 1.0, 0.0], [50.682, 0.85, -0.3], [50.909, 0.6, 0.5], [51.364, 0.5, -0.6], [51.818, 0.45, 0.5]];
function sIPop(t, t0, a, tau = 0.11) { const d = t - t0; return d < 0 ? 0 : d < 0.015 ? a * d / 0.015 : a * Math.exp(-(d - 0.015) / tau); }
function sIFlash(t) { let a = 0, x = 0, last = -9; for (const [t0, k, sd] of sI_POPS) { const p = sIPop(t, t0, k); a += p; x += p * sd; if (t >= t0) last = t0; } return { a, x: a > 0.001 ? x / a : 0, last }; }
// the flinch at a flash: the eyes shut hard for ~0.15 s, the head turns away and drops a little
function sIFlinch(t, seed = 1) { const F = sIFlash(t), d = t - F.last; if (d < 0 || d > 0.6) return { k: 0, sd: 0 };
    const pop = sI_POPS.find(p => p[0] === F.last), k = (pop ? pop[1] : 0.5) * (d < 0.03 ? d / 0.03 : Math.exp(-(d - 0.03) / (0.16 + 0.04 * hash(seed)))); return { k, sd: pop ? pop[2] : 0 }; }
// a photographer of the day: a crowd identity with a camera raised to the eye (a black 1970s SLR body, a lens, a
// flash gun on top), drawn through sBStand; o.pop: the flash's brightness now
function sIPhotog(c, C, X, Z, P, Lt, t, o = {}) {
    const sd = o.sd ?? 1, out = {};
    sBStand(c, C, X, Z, P, Lt, t, { yaw: -sd * (o.yaw ?? 0.35), ex: { lookX: -sd * 0.3, yaw: -sd * 0.3, closed: 0.6, blink: 0 },
        arms: (sL, sR, s, fo) => { fo.out = out; return { L: { w: [sL[0] + 150 * s, sL[1] - 140 * s], elbow: [sL[0] - 70 * s, sL[1] + 170 * s], hand: { pose: 'hold', roll: 0.6 } }, R: { w: [sR[0] - 40 * s, sR[1] - 150 * s], elbow: [sR[0] + 110 * s, sR[1] + 170 * s], hand: { pose: 'hold', roll: -0.6 } } }; },
        after: (sL, sR, s0) => { if (!out.eye) return; const s = s0 * 1.3, ex = out.eye[0] - sd * 30 * s0, ey = out.eye[1] + 10 * s0;
            c.fillStyle = '#16161a'; c.beginPath(); c.roundRect(ex - 95 * s, ey - 55 * s, 190 * s, 110 * s, 12 * s); c.fill(); c.fillStyle = '#c8ccd2'; c.fillRect(ex - 95 * s, ey - 55 * s, 190 * s, 22 * s);
            c.fillStyle = '#0c0c10'; c.beginPath(); c.ellipse(ex - sd * 20 * s, ey + 8 * s, 52 * s, 52 * s, 0, 0, TAU); c.fill(); c.fillStyle = '#3a4a6a'; c.beginPath(); c.arc(ex - sd * 20 * s, ey + 8 * s, 30 * s, 0, TAU); c.fill();
            c.fillStyle = '#26262a'; c.fillRect(ex - 40 * s, ey - 150 * s, 80 * s, 96 * s); c.fillStyle = '#e8ecf2'; c.fillRect(ex - 34 * s, ey - 144 * s, 68 * s, 54 * s);
            if (o.pop > 0.02) { c.save(); c.globalCompositeOperation = 'lighter'; c.fillStyle = rg(c, ex, ey - 117 * s, 0, 420 * s, [[0, `rgba(255,255,255,${o.pop})`], [0.2, `rgba(240,244,255,${0.5 * o.pop})`], [1, 'rgba(220,230,255,0)']]); c.beginPath(); c.arc(ex, ey - 117 * s, 420 * s, 0, TAU); c.fill(); c.restore(); } } });
    return out;
}
// an officer of the day (cap): sBStand plus the cap at the face; returns the face's anchor
function sICop(c, C, X, Z, P, Lt, t, o = {}) { const out = {};
    sBStand(c, C, X, Z, P, Lt, t, Object.assign({}, o, { arms: (sL, sR, s, fo) => { fo.out = out; return o.arms ? o.arms(sL, sR, s, fo) : undefined; } }));
    if (out.eye) sIHeadgear(c, out.eye[0], out.eye[1], out.s, 'cap', { yaw: (o.yaw ?? 0.3) * 0.85 }); return out; }
function sIBarrier(c, C, X0, X1, Z) { if (typeof sJBarrier === 'function') return sJBarrier(c, C, X0, X1, Z);
    const a = cvP(C, X0, 1.0, Z), b = cvP(C, X1, 1.0, Z), q = C.f / Z, h = 0.18 * q; c.fillStyle = '#e8e2d4'; c.fillRect(a[0], a[1], b[0] - a[0], h); c.fillStyle = '#b8302a'; for (let x = a[0]; x < b[0]; x += q * 0.8) c.fillRect(x, a[1], q * 0.4, h); }
function sIPoliceCar(c, C, X, Z, t, dir = -1) {
    if (typeof sJPoliceCar === 'function' && dir === -1) return sJPoliceCar(c, C, X, Z, t, { b: 0.6, k: 1 });
    sBCar70(c, C, { X, Z, dir, col: '#1c1e24', dist: 0, seed: 7, ax: 'x' }); const p = cvP(C, X + 0.2 * dir, 1.52, Z), q = C.f / Z, door = cvP(C, X + 0.4 * dir, 0.75, Z);
    c.fillStyle = '#f2f0ea'; c.fillRect(door[0] - q * 0.65, door[1] - q * 0.28, q * 1.3, q * 0.4); c.fillStyle = '#1c1e24'; c.font = `800 ${Math.max(6, q * 0.22)}px Inter`; c.textAlign = 'center'; c.fillText('POLIS', door[0], door[1] + q * 0.02);
    c.fillStyle = '#2a50d8'; c.fillRect(p[0] - q * 0.09, p[1] - q * 0.12, q * 0.18, q * 0.12); }
// the bank's entrance and the square in front of it, seen from just outside (warm light from the right)
const sI_CROWD = (() => { const r = rngFrom(5521), L = []; for (let i = 0; i < 14; i++) { const left = i < 7; L.push({ X: (left ? -6.4 : 2.2) + (i % 7) * 0.62 + (r() - 0.5) * 0.25, Z: 9.0 + (i % 2) * 0.45 + r() * 0.2, P: ssPerson70(5530 + i), yaw: (left ? 0.45 : -0.45) + (r() - 0.5) * 0.3 }); } return L; })();
function sIBankBG(c, t, C) {
    const Lt = { x: 0.6, key: '#ffe0b8', amb: '#6a5a68', rim: '#ffd8a0', rimK: 1.0, k: 1 };
    c.fillStyle = '#c8b8a0'; c.fillRect(0, 0, W, H);
    ssFrontFacade(c, C, 10.5, -14, 14, 21, { col: '#e2d6c0', bay: 2.0, arch: true, letters: 'KREDITBANKEN' });
    // the entrance: the arch behind them, its double doors open, the dim banking hall inside
    { const a = cvP(C, -0.85, 3.4, 10.4), b = cvP(C, 0.95, 0, 10.4), q = C.f / 10.4; c.fillStyle = '#1e1a1a'; c.beginPath(); c.moveTo(a[0], b[1]); c.lineTo(a[0], a[1] + q * 0.9); c.arc((a[0] + b[0]) / 2, a[1] + q * 0.9, (b[0] - a[0]) / 2, Math.PI, TAU); c.lineTo(b[0], b[1]); c.closePath(); c.fill();
      c.fillStyle = '#5a3a22'; c.fillRect(a[0] + q * 0.05, a[1] + q * 1.1, q * 0.32, b[1] - a[1] - q * 1.1); c.fillRect(b[0] - q * 0.37, a[1] + q * 1.1, q * 0.32, b[1] - a[1] - q * 1.1);
      c.fillStyle = 'rgba(255,220,160,0.25)'; c.fillRect(a[0] + q * 0.5, a[1] + q * 1.4, b[0] - a[0] - q * 1.0, q * 1.2); }
    // the pavement
    cvQuad(c, C, [[-14, 0, 0.6], [14, 0, 0.6], [14, 0, 10.5], [-14, 0, 10.5]]); c.fillStyle = '#b8aa96'; c.fill(); ssTexY(c, C, 0, -14, 14, 0.6, 10.5, 'stone', 0.9, 'overlay', 0.6);
    const items = [];
    for (const m of sI_CROWD) items.push({ z: m.Z, f: () => sBStand(c, C, m.X, m.Z, m.P, Lt, t, { yaw: m.yaw, ex: { lookX: m.yaw, yaw: m.yaw * 0.8 } }) });
    items.push({ z: 8.6, f: () => { sIBarrier(c, C, -7, -1.4, 8.6); sIBarrier(c, C, 1.6, 7, 8.6); } });
    items.push({ z: 7.4, f: () => sIPoliceCar(c, C, 4.6, 7.4, t, -1) });
    for (const [X, Z, yw, sd] of [[-1.5, 8.9, 0.4, 921], [1.7, 9.1, -0.4, 923], [-3.0, 6.8, 0.6, 925]]) items.push({ z: Z, f: () => sICop(c, C, X, Z, sIPoliceP(sd), Lt, t, { yaw: yw, ex: { lookX: yw } }) });
    for (const [X, Z, sd, seed] of [[-2.2, 5.6, -1, 5561], [2.6, 5.9, 1, 5563], [3.5, 6.6, 1, 5565]]) items.push({ z: Z, f: () => sIPhotog(c, C, X, Z, ssPerson70(seed, { female: seed === 5565 }), Lt, t, { sd, pop: 0 }) });
    items.sort((a, b) => b.z - a.z); for (const it of items) it.f();
    ssLightPass(c, '#9a8a90', [{ x: W + 200, y: 400, r: 1500, c: '#fff0d4', a: 0.85 }, { x: 540, y: C.hy, r: 900, c: '#ffe8c8', a: 0.35 }]);
}
const sI_BGC = {};
function sIBankBGCached(blur = 6) {
    const key = 'bank' + blur; if (sI_BGC[key]) return sI_BGC[key];
    const C = cvCam({ f: 900, cx: 540, hy: 900, X: 0.3, Y: 1.62 }); C.near = 0.6;
    const h = mkCanvas(W / 2, H / 2), hc = h.getContext('2d'); hc.setTransform(0.5, 0, 0, 0.5, 0, 0); sIBankBG(hc, 49.5, C);
    const cv = mkCanvas(W, H), c2 = cv.getContext('2d'); c2.fillStyle = '#8a7a70'; c2.fillRect(0, 0, W, H); c2.filter = `blur(${blur}px)`; c2.imageSmoothingQuality = 'high'; c2.drawImage(h, -20, -20, W + 40, H + 40); c2.filter = 'none';
    return (sI_BGC[key] = { cv, C });
}
// Karin walking toward the lens in the blanket (a bust: bob, sway); o: {fx, fy, s, ex, Lt, F (flash), shade extra}
function sIKarinDay(ctx, t, G, ex, Lt, F) {
    const s = G.s, fx = G.fx, fy = G.fy, fl = clamp(F.a);
    sALit(ctx, 'iK5' + (G.key || ''), c => { c.save(); c.beginPath(); c.rect(-200, -200, W + 400, fy + 900 * s); c.clip(); hvFace(c, fx, fy, s, SS.karin, ex, Lt, t, { arms: G.arms || { L: false, R: false } }); c.restore();
            ssBlanket(c, fx + 10, fy + 296 * s - (ex.shoulders || 0) * 30 * s, 3000, 345 * s, Lt, t, { col: '#585c66', stripe: null, seed: 9, kx: 0.4, rim: '#ffd29a', rimK: 0.22, breath: ex.breath });
            if (G.after) G.after(c, fx, fy, s); },
        { shade: ['#5c5a64', [{ x: fx + 300 * s, y: fy - 60 * s, r: 520 * s, c: '#fff0dc', a: 0.85, core: 0.3 }, { x: fx - 120 * s, y: fy + 40 * s, r: 380 * s, c: '#b4b2b4', a: 0.45 },
                { x: fx + F.x * 260 * s, y: fy - 20 * s, r: 620 * s, c: '#ffffff', a: 0.9 * fl }, { x: fx, y: fy + 560 * s, r: 520 * s, c: '#bcae9e', a: 0.4 }, { x: fx + 260 * s, y: fy + 720 * s, r: 820 * s, c: '#e0dcd4', a: 0.6 }].concat(G.lights || [])],
          pools: [{ x: fx + F.x * 200 * s, y: fy, r: 420 * s, c: '#ffffff', a: 0.25 * fl }],
          rims: [{ dx: -Math.round(7 * s), dy: Math.round(2 * s), c: '#ffd29a', a: 0.42, blur: 3 * s }] });
    const eyes = cvEyes(fx, fy, s, SS.karin, ex), open = 1 - clamp(Math.max(ex.blink || 0, ex.closed || 0));
    if (typeof sJBags === 'function') sJBags(ctx, eyes, s, open, ex);
    ssCatch(ctx, eyes, s, '#fff0d8', 0.32, { dx: 5, dy: 6, open }); ssCatch(ctx, eyes, s, '#ffffff', 0.9 * fl, { dx: -3 + F.x * 5, dy: 4, open });
    return { eyes };
}
// Karin's face in the daylight after the vault: exhausted, squinting at the light, wet eyes; the flinches at the flashes
function sIKarinDayEx(t, o = {}) {
    const fl = sIFlinch(t, 5), d = ssDart(t, 93, 0.03, 1.6), br = 0.5 + 0.5 * Math.sin(TAU * (t - 49) / 2.2);
    return { open: 0.7, sad: 0.32, browIn: 0.45 + 0.3 * fl.k, browUp: 0.12, fearBrow: 0.15, tear: 0.5, squint: 0.45 + 0.5 * fl.k, closed: 0.85 * fl.k, jaw: 0.05 + 0.03 * br, breath: 0.3 + 0.3 * br,
        shoulders: 0.35 + 0.2 * fl.k, lookX: (o.lookX ?? 0.1) + d.x, lookY: (o.lookY ?? 0.15) + d.y, yaw: (o.yaw ?? 0.05) - 0.22 * fl.k * Math.sign(fl.sd || 1), pitch: (o.pitch ?? 0.06) + 0.08 * fl.k, roll: 0.02 + 0.04 * fl.k,
        blink: fl.k > 0.1 ? 0 : hxBlink(t, 77, 2.4), still: true, pallor: 0.12, hairLag: 0.12 * Math.sin(t * 11) };
}
shot2(49.0909, 50.3636, (ctx, lt, t) => {
    const u = clamp(lt / 1.27), F = sIFlash(t), fl = clamp(F.a), walk = (t - 49.0909) * 1.9 * TAU;
    // the background (out of focus), drifting as the camera backs away in front of them
    { const B = sIBankBGCached(6), z = lerp(1.1, 1.03, u); ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.translate(W / 2 + 10 * Math.sin(walk / 2), H * 0.42); ctx.scale(z, z); ctx.translate(-W / 2, -H * 0.42); ctx.drawImage(B.cv, 0, 0); ctx.restore();
      // the photographers' flashbulbs in the crowd (bokeh), warm sun haze from the right
      ctx.save(); ctx.globalCompositeOperation = 'lighter'; for (const [t0, x, y, r] of [[49.30, 180, 820, 70], [49.62, 930, 760, 60], [49.92, 300, 700, 55], [50.18, 860, 840, 75]]) { const a = sIPop(t, t0, 0.9); if (a < 0.01) continue;
          ctx.fillStyle = rg(ctx, x, y, 0, r * 2.4, [[0, `rgba(255,255,255,${0.85 * a})`], [0.3, `rgba(240,244,255,${0.4 * a})`], [1, 'rgba(220,230,255,0)']]); ctx.beginPath(); ctx.arc(x, y, r * 2.4, 0, TAU); ctx.fill(); } ctx.restore();
      ctx.save(); ctx.globalCompositeOperation = 'screen'; ctx.fillStyle = rg(ctx, W + 100, 260, 0, 900, [[0, 'rgba(255,214,160,0.42)'], [1, 'rgba(255,200,140,0)']]); ctx.fillRect(0, 0, W, H); ctx.restore(); }
    const Lt = { x: lerp(0.55, -0.2, fl), key: col(mix('#ffdcb0', '#ffffff', fl)), amb: '#3a3038', rim: '#ffd29a', rimK: 0.9, k: 0.92 + 0.25 * fl };
    // ---- Elin behind, right: the leather jacket over her shoulders, held closed; blinking at the light
    { const s = lerp(0.6, 0.64, u), fx = 760 + 6 * Math.sin(walk / 2 + 1), fy = 600 + 7 * Math.abs(Math.sin(walk / 2 + 1)), fe = sIFlinch(t - 0.03, 9), P = ssV3Cast('elin', t);
      // V4: her exhale comes a moment after Karin's (the shoulders drop, the eyes close), then her eyes go to Karin
      const exE = smooth(span(t, 49.5, 49.68)) * (1 - smooth(span(t, 49.95, 50.25))), gE = sIGaze(t, [[49.09, -0.25, 0.15], [50.05, -0.5, 0.2], [50.24, -0.3, 0.32]]);
      const ex = { yaw: -0.2 - 0.2 * fe.k, lookX: gE[0], lookY: gE[1], squint: (0.5 + 0.4 * fe.k) * (1 - 0.4 * exE), closed: Math.max(0.8 * fe.k, 0.5 * exE), browIn: 0.5 - 0.2 * exE, sad: 0.3, tear: 0.4, shoulders: 0.5 - 0.25 * exE, jaw: 0.07 * exE, pitch: 0.08 - 0.04 * exE, breath: 0.35 + 0.3 * (1 - exE), blink: fe.k > 0.1 ? 0 : hxBlink(t, 31, 2.1), still: true };
      cvBlurLayer(ctx, 'iE5', 1.2, c => sALit(c, 'iE5', cc => { cc.save(); cc.beginPath(); cc.rect(-200, -200, W + 400, H + 400); cc.clip();
              const jk = typeof sFJacketDrape === 'function';
              if (jk) sFJacketDrape(cc, fx, fy, s, Lt, t, { P, ex, layer: 'back', close: 0.7 });
              hvFace(cc, fx, fy, s, P, ex, Lt, t, { arms: { L: false, R: false }, hem: 2400 });
              if (jk) sFJacketDrape(cc, fx, fy, s, Lt, t, { P, ex, layer: 'front', close: 0.7 }); else sIJacket(cc, fx, fy, s, ex, Lt, { up: 0 });
              cc.restore(); },
            { shade: ['#6a6068', [{ x: fx + 300 * s, y: fy - 60 * s, r: 600 * s, c: '#fff0dc', a: 0.8 }, { x: fx + F.x * 300 * s, y: fy, r: 700 * s, c: '#ffffff', a: 0.8 * fl }]], rims: [{ dx: -4, dy: 1, c: '#ffd29a', a: 0.4, blur: 2 }] }), 1); }
    // ---- the officer at Karin's side, left, half out of frame, his hand on her shoulder; his cap
    const k = { s: lerp(1.04, 1.12, u), fx: 430 + 8 * Math.sin(walk / 2), fy: 720 + 10 * Math.abs(Math.sin(walk / 2)) };
    { const s = k.s * 0.74, fx = 70 + 6 * Math.sin(walk / 2 + 0.5), fy = 560 + 9 * Math.abs(Math.sin(walk / 2 + 0.5)), P = sIPoliceP(931);
      const ex = { yaw: 0.35, lookX: 0.2, lookY: 0.1, browDown: 0.2, press: 0.2, blink: hxBlink(t, 13, 3.0), squint: 0.3 };
      sALit(ctx, 'iC5', c => { hvFace(c, fx, fy, s, P, ex, Lt, t, { arms: { L: false, R: false }, hem: 2400 }); sIHeadgear(c, fx, fy, s, 'cap', { yaw: 0.3 }); },
        { shade: ['#6a6068', [{ x: fx + 400 * s, y: fy - 60 * s, r: 600 * s, c: '#fff0dc', a: 0.75 }, { x: fx + F.x * 300 * s, y: fy, r: 700 * s, c: '#ffffff', a: 0.8 * fl }]], rims: [{ dx: -4, dy: 1, c: '#ffd29a', a: 0.35, blur: 2 }] }); }
    // ---- Karin
    // V4: relief: between the first flashes she breathes in and lets it all out (49.2 - 49.75): the shoulders drop under
    // the blanket, the eyes close, the lips part, the brows let go; then the eyes start to move (the officer, the
    // crowd on either side, down), uncertain, and the tension comes back into the brows and the mouth
    const inh = smooth(span(t, 49.17, 49.33)) * (1 - smooth(span(t, 49.33, 49.5))), exh = smooth(span(t, 49.33, 49.5)) * (1 - smooth(span(t, 49.8, 50.15)));
    const gz = sIGaze(t, [[49.09, 0.05, 0.15], [49.86, -0.42, 0.08], [50.02, 0.32, 0.12], [50.16, 0.05, 0.34], [50.27, -0.2, 0.12]]), tens = smooth(span(t, 49.85, 50.1));
    const ex = sIKarinDayEx(t, { lookX: gz[0], yaw: 0.06 + 0.06 * gz[0], lookY: gz[1], pitch: 0.06 - 0.05 * exh + 0.03 * inh });
    ex.shoulders += 0.14 * inh - 0.22 * exh; ex.breath += 0.35 * inh - 0.15 * exh; ex.closed = Math.max(ex.closed, 0.55 * smooth(span(t, 49.4, 49.5)) * (1 - smooth(span(t, 49.7, 49.82))));
    ex.jaw += 0.09 * exh; ex.browIn = ex.browIn - 0.25 * exh + 0.12 * tens; ex.fearBrow += 0.12 * tens; ex.press = 0.3 * tens * (1 - exh); ex.lipQ = 0.15 * tens; ex.squint *= 1 - 0.5 * exh;
    sIKarinDay(ctx, t, Object.assign({ key: 'a' }, k, { after: (c, fx, fy, s) => {
        // the officer's hand on her (screen-left) shoulder, over the blanket: his navy sleeve from the left edge
        const hx = fx - 330 * s, hy = fy + 300 * s, P = sIPoliceP(931), LtH = Object.assign({}, Lt);
        cvArm2(c, -160, fy + 330 * s, hx, hy, s * 1.0, -1, P, LtH, { kind: 'man', sleeve: 'shirt', col: '#222a3c', elbow: [hx - 230 * s, hy + 150 * s], hand: { pose: 'drape', roll: 0.5, size: 1.0 }, handRot: 1.95, topLit: true }); } }), ex, Lt, F);
    // the flash on the cut and each pop (from the lens side)
    flash(ctx, 0.55 * sIPop(t, 49.0909, 1) + 0.18 * (fl - sIPop(t, 49.0909, 1)), '255,252,246');
}, { post: { grade: 'rgba(255,214,160,0.1)', vig: 0.85 }, name: 'I5 out into the daylight: Karin in the blanket, the flashbulbs' });
// ============================================================================ I5b · the press (50.364 – 50.909)
// The reverse: what she walks into. The press pack behind the police line, facing the lens, cameras up; on the brass
// (50.364, 50.682) their flashes fire straight at us; a television camera on a shoulder at the right; the crowd behind
// the barrier, a police car's beacon. Faces above the caption.
const sI_PRESSB = [[-0.32, 1.85, 5571, false, 0.2, 50.364], [0.88, 2.1, 5575, true, -0.22, 50.682], [0.22, 2.75, 5573, false, 0.05, 50.5], [1.3, 3.4, 5577, false, -0.15, 50.42]];
function sIPressBG(c, t, C) {
    const Lt = { x: 0.6, key: '#ffe0b8', amb: '#6a5a68', rim: '#ffd8a0', rimK: 1.0, k: 1 }, ex = [];
    for (let i = 0; i < 16; i++) { const r = rngFrom(5600 + i), X = -4.6 + i * 0.62 + (r() - 0.5) * 0.3, Z = 6.6 + (i % 3) * 0.4 + r() * 0.2, P = ssPerson70(5610 + i), yw = (r() - 0.5) * 0.5;
        ex.push({ z: Z, f: () => sBStand(c, C, X, Z, P, Lt, t, { yaw: yw, ex: { lookX: yw * 0.5, yaw: yw * 0.7 } }) }); }
    ex.push({ z: 6.2, f: () => sIBarrier(c, C, -6, 6, 6.2) });
    ex.push({ z: 9.0, f: () => sIPoliceCar(c, C, -3.6, 9.0, t, -1) });
    for (const [X, Z, yw, sd] of [[2.6, 5.4, -0.3, 941], [-2.4, 5.6, 0.3, 943]]) ex.push({ z: Z, f: () => sICop(c, C, X, Z, sIPoliceP(sd), Lt, t, { yaw: yw, ex: { lookX: yw } }) });
    sBSquare(c, t, C, { extra: ex });
}
function sIPressBGCached() {
    if (sI_BGC.press) return sI_BGC.press; const C = cvCam({ f: 1300, cx: 540, hy: 760, X: 0.3, Y: 1.45 }); C.near = 0.6;
    const h = mkCanvas(W / 2, H / 2), hc = h.getContext('2d'); hc.setTransform(0.5, 0, 0, 0.5, 0, 0); sIPressBG(hc, 50.5, C);
    const cv = mkCanvas(W, H), c2 = cv.getContext('2d'); c2.filter = 'blur(5px)'; c2.imageSmoothingQuality = 'high'; c2.drawImage(h, -16, -16, W + 32, H + 32); c2.filter = 'none';
    return (sI_BGC.press = { cv, C });
}
// a shoulder-borne TV camera of the time (a boxy body, a long lens with a hood, a handle; no maker's marks)
function sITVCam(c, x, y, s, sd) { c.save(); c.translate(x, y); c.scale(s * sd, s);
    c.fillStyle = '#2a2c30'; c.beginPath(); c.roundRect(-40, -150, 380, 210, 18); c.fill(); c.fillStyle = '#4a4e56'; c.fillRect(-40, -150, 380, 30);
    c.fillStyle = '#1a1a1e'; c.beginPath(); c.roundRect(-260, -120, 230, 150, 10); c.fill(); c.fillStyle = '#0a0a0c'; c.beginPath(); c.ellipse(-262, -45, 34, 86, 0, 0, TAU); c.fill(); c.fillStyle = '#3a4a6a'; c.beginPath(); c.ellipse(-266, -45, 20, 56, 0, 0, TAU); c.fill();
    c.strokeStyle = '#141416'; c.lineWidth = 22; c.beginPath(); c.moveTo(40, -150); c.quadraticCurveTo(150, -250, 260, -150); c.stroke();
    c.fillStyle = '#c8302a'; c.beginPath(); c.arc(300, -100, 12, 0, TAU); c.fill(); c.restore(); }
shot2(50.3636, 50.9091, (ctx, lt, t) => {
    const B = sIPressBGCached(), u = clamp(lt / 0.55), F = sIFlash(t), fl = clamp(F.a), hh = ssHand(t, 4, 55), zm = lerp(1.0, 1.05, easeInOut(u, 2));
    ctx.save(); ctx.translate(hh.x, hh.y); ctx.translate(W / 2, 760); ctx.scale(zm, zm); ctx.translate(-W / 2, -760);
    { const z = 1.0; ctx.save(); ctx.translate(W / 2, H * 0.45); ctx.scale(z, z); ctx.translate(-W / 2, -H * 0.45); ctx.drawImage(B.cv, 0, 0); ctx.restore(); }
    const C = cvCam({ f: 1300, cx: 540, hy: 760, X: 0.3, Y: 1.45 }); C.near = 0.6;
    const Lt = { x: 0.6, key: col(mix('#ffe0b8', '#ffffff', fl * 0.6)), amb: '#5a4a58', rim: '#ffd8a0', rimK: 1.0, k: 1 + 0.2 * fl };
    // the beacon of the car behind, turning (bokeh)
    { const b = sABeam(t, 0.3), p = cvP(B.C, -3.4, 1.46, 9.0); ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = rg(ctx, p[0], p[1], 0, 140, [[0, `rgba(150,175,255,${0.7 * b.b})`], [1, 'rgba(60,90,255,0)']]); ctx.beginPath(); ctx.arc(p[0], p[1], 140, 0, TAU); ctx.fill(); ctx.restore(); }
    // the TV cameraman, right, the camera on his shoulder, its red tally light on
    { const P = ssPerson70(5581, { female: false, over: { top: 'leather70', leather: '#3a2a1e', legs: '#2e3a4a' } }), out = {};
      sALit(ctx, 'iTV', c => { sBStand(c, C, -0.72, 3.05, P, Lt, t, { yaw: 0.3, weight: 0.3, ex: { yaw: -0.25, lookX: -0.3, closed: 0.7, blink: 0 },
            arms: (sL, sR, s, fo) => { fo.out = out; return { L: { w: [sL[0] + 60 * s, sL[1] - 120 * s], elbow: [sL[0] - 120 * s, sL[1] + 140 * s], hand: { pose: 'hold', roll: 0.5 } }, R: { w: [sR[0] + 20 * s, sR[1] - 80 * s], elbow: [sR[0] + 160 * s, sR[1] + 140 * s], hand: { pose: 'hold', roll: -0.5 } } }; },
            after: (sL, sR, s) => { if (out.eye) sITVCam(c, out.eye[0] + 120 * s, out.eye[1] + 20 * s, s * 1.9, 1); } }); },
        { shade: ['#7a6a70', [{ x: W + 100, y: 500, r: 1100, c: '#fff0d4', a: 0.8 }, { x: 540, y: 700, r: 900, c: '#ffffff', a: 0.7 * fl }]], rims: [{ dx: -5, dy: 0, c: '#ffd8a0', a: 0.45, blur: 2 }] }); }
    // the photographers facing us, staggered, each firing on his beat
    const order = sI_PRESSB.slice().sort((a, b) => b[1] - a[1]);
    for (const [X, Z, seed, fem, yw, tp] of order) { const P = ssPerson70(seed, { female: fem, over: fem ? { top: 'blouse70', blouse: '#3e5c74', skirt: '#2a2e3a', legs: '#2a2e3a' } : { top: seed === 5573 ? 'knit70' : 'blazer', blazer: '#4a4a52', knitCol: '#6a5a3a' } });
        const pop = sIPop(t, tp, 1), sd = X < 0.3 ? -1 : 1;
        sALit(ctx, 'iPh' + seed, c => sIPhotog(c, C, X, Z, P, Lt, t, { sd: -sd, yaw: yw * -sd, pop }),
            { shade: ['#7a6a70', [{ x: W + 100, y: 500, r: 1100, c: '#fff0d4', a: 0.8 }, { x: 540, y: 700, r: 900, c: '#ffffff', a: 0.7 * fl }]], rims: [{ dx: -5, dy: 0, c: '#ffd8a0', a: 0.45, blur: 2 }] }); }
    // the police line in front of them: a wooden barrier on trestles, close to the lens
    sALit(ctx, 'iBar5', c => { sIBarrier(c, C, -2.4, 3.0, 1.55); const q = C.f / 1.55; c.fillStyle = '#5a4a3a'; for (const X of [-0.55, 1.45]) { const a = cvP(C, X, 1.0, 1.55), b = cvP(C, X, 0, 1.55); c.save(); c.translate(a[0], a[1]); c.rotate(0.22); c.fillRect(-q * 0.035, 0, q * 0.07, b[1] - a[1]); c.rotate(-0.44); c.fillRect(-q * 0.035, 0, q * 0.07, b[1] - a[1]); c.restore(); } },
        { shade: ['#8a7a80', [{ x: W + 100, y: 700, r: 1200, c: '#fff0d4', a: 0.8 }, { x: 540, y: 900, r: 900, c: '#ffffff', a: 0.8 * fl }]] });
    ctx.restore();
    // the flashes straight into the lens: a white burst, a blue-green after-image ring
    flash(ctx, 0.55 * sIPop(t, 50.3636, 1, 0.07) + 0.45 * sIPop(t, 50.682, 1, 0.07) + 0.15 * sIPop(t, 50.5, 0.6, 0.06) + 0.12 * sIPop(t, 50.42, 0.5, 0.06), '255,253,248');
}, { post: { grade: 'rgba(255,214,160,0.1)', vig: 0.9 }, name: 'I5b the press pack, flashes into the lens' });

// ============================================================================ I6 · "Some defended their captors" (50.909 – 52.273)
// The robbers, their hands cuffed in front, are walked by officers in caps to a police car on the left (its rear door
// open); the gunman looks back over his shoulder (51.5). In the right foreground Karin, the blanket round her, steps
// toward them with her hand out, palm open — don't hurt them — her mouth open on the words we don't hear; an officer
// behind her holds her back by the shoulder. The press keeps firing (50.909, 51.364, 51.818). Not romantic: a plea.
function sISquareBG6(c, t, C) {
    const Lt = { x: 0.6, key: '#ffe0b8', amb: '#6a5a68', rim: '#ffd8a0', rimK: 1.0, k: 1 }, ex = [];
    for (let i = 0; i < 14; i++) { const r = rngFrom(5700 + i), X = -2.0 + i * 0.6 + (r() - 0.5) * 0.3, Z = 11.5 + (i % 3) * 0.4 + r() * 0.2, P = ssPerson70(5710 + i), yw = -0.3 + (r() - 0.5) * 0.4;
        ex.push({ z: Z, f: () => sBStand(c, C, X, Z, P, Lt, t, { yaw: yw, ex: { lookX: -0.5, yaw: yw } }) }); }
    ex.push({ z: 11.0, f: () => sIBarrier(c, C, -3, 8, 11.0) });
    for (const [X, Z, sd, seed] of [[3.6, 8.6, 1, 5761], [4.4, 9.4, 1, 5763], [5.3, 8.9, 1, 5765]]) ex.push({ z: Z, f: () => sIPhotog(c, C, X, Z, ssPerson70(seed, { female: seed === 5763 }), Lt, t, { sd: 1, yaw: 0.6, pop: 0 }) });
    ex.push({ z: 6.4, f: () => sIPoliceCar(c, C, -2.3, 6.4, t, -1) });
    ex.push({ z: 9.8, f: () => sIPoliceCar(c, C, 6.4, 9.8, t, -1) });
    sBSquare(c, t, C, { extra: ex });
}
function sISquareBG6Cached() {
    if (sI_BGC.sq6) return sI_BGC.sq6; const C = cvCam({ f: 1000, cx: 540, hy: 820, X: 0.6, Y: 1.62 }); C.near = 0.6;
    const h = mkCanvas(W / 2, H / 2), hc = h.getContext('2d'); hc.setTransform(0.5, 0, 0, 0.5, 0, 0); sISquareBG6(hc, 51.5, C);
    const cv = mkCanvas(W, H), c2 = cv.getContext('2d'); c2.filter = 'blur(3px)'; c2.imageSmoothingQuality = 'high'; c2.drawImage(h, -8, -8, W + 16, H + 16); c2.filter = 'none';
    return (sI_BGC.sq6 = { cv, C });
}
// the walk to the car: [who, cast, X0, Z0, t0, v, head, phase]; the officers keep step beside their man
const sI_LEAD = [['gun', 'gunmanShirt', 0.55, 6.5, 50.9, 1.05, -0.95, 0.1], ['copG', 931, 0.95, 6.72, 50.9, 1.05, -0.95, 0.55], ['copG2', 933, 0.1, 6.3, 50.9, 1.05, -0.95, 0.35],
    ['pt', 'partner', 1.7, 7.7, 50.9, 1.0, -0.95, 0.7], ['copP', 935, 2.2, 8.0, 50.9, 1.0, -0.95, 0.25]];
shot2(50.9091, 52.2727, (ctx, lt, t) => {
    const B = sISquareBG6Cached(), u = clamp(lt / 1.364), F = sIFlash(t), fl = clamp(F.a), hh = ssHand(t, 6, 61);
    ctx.save(); ctx.translate(hh.x, hh.y);
    { const z = lerp(1.0, 1.035, easeInOut(u, 2)); ctx.save(); ctx.translate(W * 0.35, H * 0.42); ctx.scale(z, z); ctx.translate(-W * 0.35, -H * 0.42); ctx.drawImage(B.cv, 0, 0); ctx.restore(); }
    const C = Object.assign({}, B.C); C.near = 0.6; const zC = lerp(1.0, 1.035, easeInOut(u, 2));
    const Lt = { x: 0.6, key: col(mix('#ffe0b8', '#ffffff', fl * 0.5)), amb: '#5a4a58', rim: '#ffd8a0', rimK: 1.0, k: 1 + 0.15 * fl };
    // bokeh pops in the press behind (right)
    { ctx.save(); ctx.globalCompositeOperation = 'lighter'; for (const [t0, X, Z] of [[50.909, 3.6, 8.6], [51.364, 4.4, 9.4], [51.818, 5.3, 8.9], [51.1, 4.4, 9.4]]) { const a = sIPop(t, t0, 0.9); if (a < 0.01) continue; const p = cvP(C, X + 0.1, 1.85, Z), r = 60;
        ctx.fillStyle = rg(ctx, p[0], p[1], 0, r * 2.4, [[0, `rgba(255,255,255,${0.85 * a})`], [0.3, `rgba(240,244,255,${0.4 * a})`], [1, 'rgba(220,230,255,0)']]); ctx.beginPath(); ctx.arc(p[0], p[1], r * 2.4, 0, TAU); ctx.fill(); } ctx.restore(); }
    // ---- the walk to the car (mid-ground), sorted far to near
    ctx.save(); ctx.translate(W * 0.35, H * 0.42); ctx.scale(zC, zC); ctx.translate(-W * 0.35, -H * 0.42);
    const look = smooth(span(t, 51.42, 51.62)) * (1 - smooth(span(t, 52.05, 52.25)));
    const walkers = sI_LEAD.map(([who, cast, X0, Z0, t0, v, head, ph]) => ({ who, cast, o: { X0, Z0, t0, v, head, ph, cad: 1.5 } })).map(w => Object.assign(w, { z: sBWalkZ(w.o, t) })).sort((a, b) => b.z - a.z);
    // all five in ONE lit layer (they share the light): one full-frame shade + rim pass instead of five
    sALit(ctx, 'iW6', c => { for (const w of walkers) { const isCop = typeof w.cast === 'number', P = isCop ? sIPoliceP(w.cast) : ssV3Cast(w.cast, t), out = {};
        const exO = w.who === 'gun' ? { yaw: lerp(-0.35, 0.5, look), lookX: lerp(-0.4, 0.85, look), lookY: 0.05, browIn: 0.35, sad: 0.25 * look, blink: hxBlink(t, 51, 2.8) } : (w.who === 'pt' ? { yaw: -0.4, lookX: -0.3, pitch: 0.12, browIn: 0.3 } : { yaw: -0.3, lookX: -0.2, press: 0.2 });
        sBWalk(c, C, P, Lt, t, Object.assign({}, w.o, { ex: exO,
                arms: W_ => { W_.fo.out = out; const S = W_.sockets, s = W_.s;
                    if (!isCop) { const cx = (S.L[0] + S.R[0]) / 2, cy = S.L[1] + 560 * s;   // cuffed in front
                        return { L: { w: [cx - 18 * s, cy], elbow: [S.L[0] - 30 * s, S.L[1] + 330 * s], hand: { pose: 'clasp', roll: 0.6, size: 0.86 } }, R: { w: [cx + 18 * s, cy + 6 * s], elbow: [S.R[0] + 30 * s, S.R[1] + 330 * s], hand: { pose: 'clasp', roll: -0.6, size: 0.86 } } }; }
                    // an officer: the inner hand on the arm of the man beside him (toward the gunman / the partner)
                    const sd = (w.who === 'copG2') ? 1 : -1, key = sd < 0 ? 'L' : 'R', S_ = S[key];
                    return { [key]: { w: [S_[0] + sd * 300 * s, S_[1] + 360 * s], elbow: [S_[0] + sd * 110 * s, S_[1] + 330 * s], hand: { pose: 'hold', roll: 0.3 * sd, size: 0.86 } } }; } }));
              if (isCop && out.eye) sIHeadgear(c, out.eye[0], out.eye[1], out.s, 'cap', { yaw: -0.3 });
              if (!isCop && out.eye) { const cx = out.eye[0], cy = out.eye[1] + 1260 * out.s; c.strokeStyle = '#c8ccd4'; c.lineWidth = Math.max(1, 10 * out.s); c.beginPath(); c.ellipse(cx - 18 * out.s, cy, 22 * out.s, 12 * out.s, 0, 0, TAU); c.ellipse(cx + 18 * out.s, cy, 22 * out.s, 12 * out.s, 0, 0, TAU); c.stroke(); } } },
        { shade: ['#8a7a80', [{ x: W + 100, y: 500, r: 1300, c: '#fff0d4', a: 0.8 }, { x: 540, y: 700, r: 1000, c: '#ffffff', a: 0.5 * fl }]], rims: [{ dx: -4, dy: 0, c: '#ffd8a0', a: 0.4, blur: 1.5 }] });
    ctx.restore();
    // ---- Karin, right foreground: she steps toward them, her hand out, palm open; the officer's hand on her shoulder
    {   const step = easeInOut(clamp((t - 51.0) / 0.4), 2), reach = easeOut(clamp((t - 51.05) / 0.35)), say = smooth(span(t, 51.32, 51.45)) * (1 - 0.6 * smooth(span(t, 51.95, 52.15)));
        const pull = smooth(span(t, 51.6, 51.9)), fx = 800 - 70 * step + 25 * pull, fy = 760 + 18 * step, s = 1.0 + 0.04 * step, fl2 = sIFlinch(t, 7);
        // V4: her eyes cannot settle: on the men, to the officer's hand on her shoulder as he holds her back (51.66), back,
        // down (52.0), back; between the words the lips press and the jaw tightens; the shoulders heave a little
        const gz = sIGaze(t, [[50.9, -0.8, 0.08], [51.66, 0.45, 0.3], [51.8, -0.75, 0.1], [52.0, -0.45, 0.38], [52.12, -0.82, 0.06]]), cl = smooth(span(t, 51.0, 51.2)) * (1 - say), hv = 0.5 + 0.5 * Math.sin(t * TAU * 1.3);
        const ex = { open: 0.85, sad: 0.25 + 0.25 * say, browIn: 0.55 + 0.1 * cl, browUp: 0.45 + 0.2 * say, fearBrow: 0.55, tear: 0.55, squint: 0.15 + 0.4 * fl2.k, closed: 0.5 * fl2.k, press: 0.35 * cl, flare: 0.25 * cl,
            jaw: 0.05 * (1 - cl) + 0.32 * say * (0.75 + 0.25 * Math.sin((t - 51.3) * 19)), lipQ: 0.25 * say + 0.15 * cl, yaw: -0.48 + 0.04 * (gz[0] + 0.8), pitch: 0.02 - 0.05 * step, roll: -0.04, lookX: gz[0], lookY: gz[1], shoulders: 0.3 + 0.08 * hv, breath: 0.45 + 0.25 * hv,
            blink: fl2.k > 0.1 ? 0 : hxBlink(t, 81, 2.6), still: true, pallor: 0.1, hairLag: 0.3 * Math.sin((t - 51.0) * 9) * Math.exp(-Math.max(0, t - 51.0) / 0.5) };
        // V4: the outstretched hand shakes (more as she speaks), the fingers never quite still
        const tq = sITremor(t, 11.3, (2 + 5 * reach + 2 * say) * s);
        const arms = { L: { w: [fx - lerp(200, 470, reach) * s + tq[0], fy + lerp(820, 400, reach) * s + tq[1]], elbow: [fx - lerp(260, 340, reach) * s + 0.3 * tq[0], fy + lerp(560, 500, reach) * s + 0.3 * tq[1]], hand: { pose: reach > 0.5 ? 'open' : 'relaxed', roll: lerp(0.2, -0.35, reach) + 0.04 * reach * Math.sin(t * TAU * 9.7), size: 1.0 }, topLit: true, handRot: lerp(-0.2, -1.25, reach) + 0.03 * reach * Math.sin(t * TAU * 10.9 + 0.6) }, R: false };
        sIKarinDay(ctx, t, { key: 'b', s, fx, fy, arms, lights: [{ x: fx - 500 * s, y: fy + 300 * s, r: 400 * s, c: '#fff0dc', a: 0.6 }], after: (c, fx_, fy_, s_) => {
            const hx = fx_ + 330 * s_, hy = fy_ + 300 * s_, P = sIPoliceP(939);
            cvArm2(c, W + 160, fy_ + 330 * s_ + 40 * pull, hx, hy, s_ * 1.0, 1, P, Lt, { kind: 'man', sleeve: 'shirt', col: '#222a3c', elbow: [hx + 230 * s_, hy + 150 * s_], hand: { pose: 'drape', roll: 0.5, size: 1.0 }, handRot: -1.95, topLit: true }); } }, ex, Lt, F);
    }
    ctx.restore();
    flash(ctx, 0.3 * sIPop(t, 50.909, 0.6) + 0.25 * sIPop(t, 51.364, 0.5) + 0.25 * sIPop(t, 51.818, 0.45), '255,252,246');
}, { post: { grade: 'rgba(255,214,160,0.1)', vig: 0.9 }, name: 'I6 Some defended their captors: Karin pleads as the men are taken to the car' });
// ============================================================================ I7 · the flash (52.273 – 52.727)
// The Syndrum fill: a press photographer close to the lens, the camera at his eye, fires his flash straight at us on
// each hit (52.273, 52.395, 52.500, 52.623); the last flash blooms to white, out of which J's first shot (her face,
// lit by the next flashbulb) comes.
const sI_FILL = [52.2727, 52.3955, 52.5, 52.6227];
function sISLR(c, x, y, s, pop, Lt) {   // a 1970s SLR seen from the front, the flash gun in the hot shoe; s: px per cm
    c.save(); c.translate(x, y);
    // the body: black leatherette with the chrome top plate, the prism hump
    c.fillStyle = '#c8ccd2'; c.beginPath(); c.roundRect(-7.2 * s, -4.6 * s, 14.4 * s, 2.2 * s, 0.6 * s); c.fill();
    c.fillStyle = '#b0b4ba'; c.beginPath(); c.moveTo(-2.4 * s, -4.6 * s); c.lineTo(-1.6 * s, -6.6 * s); c.lineTo(1.6 * s, -6.6 * s); c.lineTo(2.4 * s, -4.6 * s); c.closePath(); c.fill();
    c.fillStyle = '#18181c'; c.beginPath(); c.roundRect(-7.2 * s, -2.6 * s, 14.4 * s, 6.4 * s, 0.7 * s); c.fill();
    c.strokeStyle = 'rgba(255,255,255,0.08)'; c.lineWidth = 1; for (let k = 0; k < 18; k++) { c.beginPath(); c.moveTo(-7 * s + k * 0.8 * s, -2.4 * s); c.lineTo(-7 * s + k * 0.8 * s, 3.6 * s); c.stroke(); }
    c.fillStyle = '#d8dce2'; c.beginPath(); c.arc(5.6 * s, -5.2 * s, 0.7 * s, 0, TAU); c.fill(); c.fillStyle = '#2a2a2e'; c.beginPath(); c.arc(-5.4 * s, -5.0 * s, 0.9 * s, 0, TAU); c.fill();
    // the lens: barrel rings, the front element (a reflection of the square, the flash's glint)
    for (const [r, cc] of [[3.6, '#0e0e10'], [3.3, '#2a2a2e'], [2.9, '#111114'], [2.6, '#1a1e2a']]) { c.fillStyle = cc; c.beginPath(); c.arc(0, 0.6 * s, r * s, 0, TAU); c.fill(); }
    c.fillStyle = rg(c, -0.8 * s, -0.2 * s, 0.1 * s, 2.6 * s, [[0, '#6a7aa0'], [0.5, '#2a3450'], [1, '#0a0c14']]); c.beginPath(); c.arc(0, 0.6 * s, 2.3 * s, 0, TAU); c.fill();
    c.fillStyle = 'rgba(255,240,220,0.55)'; c.beginPath(); c.ellipse(-0.9 * s, -0.3 * s, 0.7 * s, 0.35 * s, -0.6, 0, TAU); c.fill();
    c.strokeStyle = 'rgba(220,220,230,0.35)'; c.lineWidth = Math.max(1, 0.12 * s); c.beginPath(); c.arc(0, 0.6 * s, 3.45 * s, 0, TAU); c.stroke();
    // the flash gun: a foot in the shoe, the body, the white diffuser facing us
    c.fillStyle = '#2a2a2e'; c.fillRect(-1.0 * s, -8.6 * s, 2.0 * s, 2.2 * s); c.fillStyle = '#1e1e22'; c.beginPath(); c.roundRect(-3.2 * s, -14.2 * s, 6.4 * s, 5.8 * s, 0.6 * s); c.fill();
    c.fillStyle = col(mix('#d8dce4', '#ffffff', pop)); c.beginPath(); c.roundRect(-2.8 * s, -13.8 * s, 5.6 * s, 3.6 * s, 0.4 * s); c.fill();
    c.strokeStyle = 'rgba(120,130,150,0.5)'; c.lineWidth = 1; for (let k = 1; k < 6; k++) { c.beginPath(); c.moveTo(-2.8 * s + k * 0.93 * s, -13.8 * s); c.lineTo(-2.8 * s + k * 0.93 * s, -10.2 * s); c.stroke(); }
    if (pop > 0.01) { c.globalCompositeOperation = 'lighter'; c.fillStyle = rg(c, 0, -12 * s, 0, 40 * s * (0.6 + 0.4 * pop), [[0, `rgba(255,255,255,${pop})`], [0.12, `rgba(255,252,240,${0.8 * pop})`], [0.4, `rgba(220,230,255,${0.25 * pop})`], [1, 'rgba(200,220,255,0)']]);
        c.beginPath(); c.arc(0, -12 * s, 40 * s, 0, TAU); c.fill();
        c.strokeStyle = `rgba(255,255,255,${0.5 * pop})`; c.lineWidth = 0.4 * s; for (let k = 0; k < 6; k++) { const a = k / 6 * Math.PI + 0.3; c.beginPath(); c.moveTo(-Math.cos(a) * 28 * s, -12 * s - Math.sin(a) * 28 * s); c.lineTo(Math.cos(a) * 28 * s, -12 * s + Math.sin(a) * 28 * s); c.stroke(); } }
    c.restore();
}
shot2(52.2727, 52.7273, (ctx, lt, t) => {
    let pop = 0; for (const t0 of sI_FILL) pop = Math.max(pop, sIPop(t, t0, 1, 0.045));
    const last = smooth(span(t, 52.64, 52.705)), kick = sI_FILL.reduce((a, t0) => a + (t >= t0 ? Math.exp(-(t - t0) / 0.05) : 0), 0), hh = ssHand(t, 7, 77);
    ctx.save(); ctx.translate(hh.x + 4 * kick * noise1(t * 40, 2), hh.y + 6 * kick);
    // the square behind him, far out of focus (the press background, softened)
    { const B = sIPressBGCached(); ctx.save(); ctx.filter = 'blur(10px)'; ctx.translate(W / 2, H * 0.4); ctx.scale(1.25, 1.25); ctx.translate(-W / 2, -H * 0.4); ctx.drawImage(B.cv, 0, 0); ctx.restore(); }
    // the photographer (the one from the press pack): his face behind the camera, his left eye shut, the right at the finder
    const P = ssPerson70(5571, { female: false, over: { top: 'blazer', blazer: '#4a4a52' } }), s = 1.25, fx = 560, fy = 700;
    const Lt = { x: 0.6, key: col(mix('#ffe0b8', '#ffffff', pop * 0.5)), amb: '#5a4a58', rim: '#ffd8a0', rimK: 1.0, k: 1 + 0.2 * pop };
    const ex = { yaw: 0.08, lookX: 0.1, closed: 0.0, squint: 0.4, browDown: 0.3, press: 0.25, pitch: 0.02, blink: 0 };
    const late = {}, keep = sd => (c, q) => { late[sd] = { M: c.getTransform(), q }; return null; };
    const cam = [fx - 40 * s, fy + 60 * s], cs = 21 * s;   // the camera: over his right eye (screen left); px per cm
    sALit(ctx, 'iP7', c => { hvFace(c, fx, fy, s, P, ex, Lt, t, { arms: { L: { w: [cam[0] - 6.2 * cs, cam[1] + 3.2 * cs], elbow: [fx - 380 * s, fy + 620 * s], hand: { pose: 'hold' }, handFn: keep('L') },
                                                                          R: { w: [cam[0] + 6.6 * cs, cam[1] + 3.0 * cs], elbow: [fx + 420 * s, fy + 600 * s], hand: { pose: 'hold' }, handFn: keep('R') } }, hem: 2400 });
            // his hands round the body (the camera covers all but the fingers at its ends), then the camera
            for (const sd of ['L', 'R']) { const L = late[sd]; if (!L) continue; c.save(); c.setTransform(L.M); const q = L.q;
                cvHand2(c, q.wx + q.fwdx * 6, q.wy + q.fwdy * 6, 1, sd === 'L' ? 0.35 : -0.35, sd === 'L' ? -1 : 1, P.skin, Lt, { pose: 'hold', roll: sd === 'L' ? 0.5 : -0.5, size: 1.0 }); c.restore(); }
            sISLR(c, cam[0], cam[1], cs, pop, Lt); },
        { shade: ['#6a5a60', [{ x: W + 100, y: 500, r: 1100, c: '#fff0d4', a: 0.8 }, { x: fx, y: fy - 200, r: 900, c: '#ffffff', a: 0.9 * pop }]], rims: [{ dx: -5, dy: 0, c: '#ffd8a0', a: 0.45, blur: 2 }] });
    ctx.restore();
    // each hit: the flash into the lens; the last one blooms to white (J's first shot comes out of it)
    flash(ctx, Math.max(0.6 * pop, last), '255,253,248');
}, { post: { grade: 'rgba(255,214,160,0.08)', vig: 0.85 }, name: 'I7 the flash into the lens on the Syndrum fill' });
