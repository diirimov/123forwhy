// ============================================================================
// STOCKHOLM SYNDROME — 1973 · full film V3, section G (29.0909–36.3636 s, bars 17–20): DEVELOPING TRUST
// Time passes in the vault (day 2 -> day 4); the hostages and the two men begin to talk; small shared moments; the
// danger stays in every frame (the submachine gun is always within reach). Karin's change is gradual: curled and
// guarded (G2) -> she accepts a cup with both hands, a small nod (G5) -> she sits up with the cup, but her eyes still go
// to the gun (G6) -> the room, lived in (G7). No touching, no hand-holding, no flirting.
//   G1  29.091 – 30.000  insert: the gunman's wristwatch on the card table, time-lapse on the 8ths (the date flips
//                        24 -> 25, cups, wrappers and stubs pile up, the light goes night -> day); the gun beside it
//   G2  30.000 – 31.136  low, past Karin curled in the foreground (soft, arms locked round her knees): the partner pours
//                        coffee from the red thermos into the mug Maj holds out; he talks on the lead's phrase, Maj nods
//                        on the clap (30.457)
//   G3  31.136 – 32.500  the strings answer: Maj answers him, the mug in both hands, steam; a nod on 31.364, a short
//                        breath of a laugh on 31.818; Elin beside her (his leather jacket on her shoulders) listens, a
//                        small tired smile, pulls the jacket closed (32.05)
//   G4  32.500 – 33.636  the card game under the hanging lamp: Sven and the gunman on deposit drawers, the gun on the
//                        table by his elbow; a card slapped down on 32.727 (Fmaj7); on the clap (33.180) he lights Sven's
//                        cigarette, the flame on both faces
//   G5  33.636 – 34.545  Karin, sitting up, the blanket loose: the partner's hand offers her a mug; she looks at it, at
//                        him, takes it in both hands on the clap (34.093), a small nod on 34.318
//   G6a 34.545 – 34.997  E7#9: her eyes over the rim; they slide to the side (to the gun)
//   G6b 34.997 – 35.455  her look: the gun on the table among the cards, his hand resting on it (focus pulls in)
//   G7  35.455 – 36.364  high in the corner: the lived-in vault (litter, cups, the card game, the partner and Maj
//                        talking, Elin, Karin upright with her mug); the tom fill (35.909) turns every head up to the
//                        ceiling (a sound above them), his hand goes to the gun -> H
// ============================================================================
'use strict';
ssSection(29.0909, 36.3636, 'G');
// ---------------------------------------------------------------- where everyone is (vault metres; see SS_VAULT)
const SG = {
    karin: [0.36, 1.05], partner: [0.92, 1.86], maj: [1.45, 2.25], elin: [1.85, 3.05],
    table: [-1.16, 2.88], sven: [-1.56, 2.98], gunman: [-0.76, 2.98],
    seatP: [0.86, 1.86], seatS: [-1.74, 3.0], seatG: [-0.58, 3.0],
};
const SG_LAMP = '#ffc690', SG_STEEL = '#59625e';
// the vault's light on a world point (the warm lamp, the blue gap), mixed into a colour; k scales the lights
function sGLc(c, X, Y, Z, t, k = 1, a = 1, bk = 0.55) {
    const l = ssVaultLight(X, Y, Z, t, { b: sABeam(t, 0.1).b, beaconK: bk }); let m = mix(c, '#04060c', 0.3);
    m = mix(m, mix(c, SS_LAMP, 0.45), clamp(l.lamp * 1.05 * k)); m = mix(m, mix(c, SS_BLUE, 0.6), clamp(l.blue * 0.55 * k)); return col(m, a);
}
// a light rig for a figure at (X, Z): the lamp's side (x), warm key, a cool blue rim from the door
function sGLt(X, Z, t, o = {}) {
    const L = SS_VAULT.lamp, dx = L[0] - X, b = sABeam(t, 0.1).b;
    return Object.assign({ x: clamp(dx * 0.9, -0.75, 0.75) || 0.3, key: '#ffd4a4', amb: '#161a2c', rim: col(mix('#8aa6ff', '#c8d6ff', b)), rimK: 0.7 + 0.5 * b, k: 0.92 }, o);
}
// talk: the jaw opening on the syllables of a layer's notes (the lead = the speaker's phrase), with small shapes
function sGTalk(t, layer, k = 1, t0 = -1, t1 = 99) {
    let j = 0; for (const e of BM.events[layer] || []) { const te = e.t ?? e; if (te < t0 || te > t1) continue; const d = t - te; if (d < -0.02 || d > 0.5) continue;
        const dur = Math.min(0.32, (e.d || 0.12) + 0.06); j = Math.max(j, d < 0 ? 0 : d < 0.035 ? d / 0.035 : Math.max(0, 1 - (d - 0.035) / dur)); }
    return k * j * (0.75 + 0.25 * noise1(t * 9, 3));
}
// ---- V4 polish: conversational life (pure functions of t, no state)
// sGBr: a slow breath 0..1 (about 15 a minute), its own phase per person
function sGBr(t, seed, rate = 1.55) { return 0.5 + 0.5 * Math.sin(t * rate + seed * 2.399); }
// sGSac: micro-saccades: the eyes hop to a new fixation close to where they are aimed every ~0.5 s (each hop ~45 ms)
function sGSac(t, seed, amp = 0.045) {
    const per = 0.52, x = t / per + hash(seed * 7.3), i = Math.floor(x), f = x - i, k = smooth(clamp(f * per / 0.045));
    const P = j => [(hash(j * 3.17 + seed * 11.3) - 0.5) * 2 * amp, (hash(j * 5.71 + seed * 13.9) - 0.5) * 1.2 * amp];
    const a = P(i - 1), b = P(i); return [lerp(a[0], b[0], k), lerp(a[1], b[1], k)];
}
// sGLive: what a face does between the acted beats: it breathes (chest, shoulders, the lips parting a little on the
// in-breath), the head drifts slowly, the eyes make small hops; talking (o.lag: the talk envelope ~80 ms late) the head
// dips on the stresses and the brows lift with them
function sGLive(t, seed, o = {}) {
    const br = sGBr(t, seed, o.rate), sc = sGSac(t, seed, o.sac ?? 0.045), lag = o.lag || 0, k = o.k ?? 1;
    return { br, breath: 0.28 + 0.34 * br, shoulders: 0.07 * br * k, jaw: 0.012 * br,
        yaw: 0.03 * k * fbm(t * 0.55, seed + 1), pitch: 0.018 * k * fbm(t * 0.5, seed + 2) + 0.07 * lag, roll: 0.014 * k * fbm(t * 0.45, seed + 3) + 0.025 * lag * (hash(seed) > 0.5 ? 1 : -1),
        lookX: sc[0], lookY: sc[1], browUp: 0.14 * lag };
}
// adds a sGLive layer onto an expression (sums the angles, the gaze and the brows; the breath replaces the old one)
function sGAddLive(ex, L, keep = {}) {
    for (const key of ['yaw', 'pitch', 'roll', 'lookX', 'lookY', 'browUp', 'shoulders', 'jaw']) ex[key] = (ex[key] || 0) + L[key];
    ex.breath = (keep.breath || 0) + L.breath; return ex;
}
// the tired eyes of the later days: soft shadows under the eyes (multiply), k = wear
function sGWear(ctx, eyes, s, k, open = 1) {
    if (k < 0.05) return; ctx.save(); ctx.globalCompositeOperation = 'multiply';
    for (const [x, y] of eyes) { ctx.fillStyle = rg(ctx, x, y + 30 * s, 2, 44 * s, [[0, `rgba(150,96,90,${0.26 * k})`], [1, 'rgba(150,96,90,0)']]); ctx.beginPath(); ctx.ellipse(x, y + 30 * s, 46 * s, 20 * s, 0, 0, TAU); ctx.fill(); }
    ctx.restore();
}
// an affine map of the horizontal plane y = Y (world metres u = X, v = Z) around (X0, Z0): draw fn in metres
function sGOnFloor(ctx, C, X0, Y, Z0, fn) {
    const e = 0.04, p = cvP(C, X0, Y, Z0), px = cvP(C, X0 + e, Y, Z0), pz = cvP(C, X0, Y, Z0 + e);   // the plane's tangent at (X0, Z0)
    ctx.save(); ctx.transform((px[0] - p[0]) / e, (px[1] - p[1]) / e, (pz[0] - p[0]) / e, (pz[1] - p[1]) / e, p[0], p[1]); fn(); ctx.restore();
}
// ---------------------------------------------------------------- props
// a steel deposit drawer stood on end (a stool or, two stacked, a table): world box [x0, x1] x [0, h] x [z0, z1]
function sGBox(ctx, C, X, Z, w, d, h, t, o = {}) {
    const x0 = X - w / 2, x1 = X + w / 2, z0 = Z - d / 2, z1 = Z + d / 2, P = (x, y, z) => cvP(C, x, y, z), c0 = o.col || SG_STEEL;
    const Q = (pts, f) => { ctx.beginPath(); pts.forEach((q, i) => { const s = P(...q); i ? ctx.lineTo(s[0], s[1]) : ctx.moveTo(s[0], s[1]); }); ctx.closePath(); ctx.fillStyle = f; ctx.fill(); };
    const sc = C.f / z0;
    if (!o.noShadow) { const f = P(X + 0.04, 0, Z); contactShadow(ctx, f[0], f[1], w * 0.95 * C.f / Z, 0.7); contactShadow(ctx, f[0], f[1], w * 0.6 * C.f / Z, 0.6); }
    if (C.X < x0) Q([[x0, 0, z0], [x0, 0, z1], [x0, h, z1], [x0, h, z0]], sGLc(_dk(c0, 0.35), x0, h * 0.6, Z, t));
    if (C.X > x1) Q([[x1, 0, z0], [x1, 0, z1], [x1, h, z1], [x1, h, z0]], sGLc(_dk(c0, 0.3), x1, h * 0.6, Z, t));
    Q([[x0, 0, z0], [x1, 0, z0], [x1, h, z0], [x0, h, z0]], sGLc(c0, X, h * 0.5, z0, t));
    // the front: a recessed panel, the pull, a brass number plate, two rivets; the floor's dark at its foot
    const a = P(x0, h, z0), b = P(x1, 0, z0), fw = b[0] - a[0], fh = b[1] - a[1];
    ctx.strokeStyle = 'rgba(0,0,0,0.35)'; ctx.lineWidth = Math.max(1, sc * 0.006); ctx.strokeRect(a[0] + fw * 0.08, a[1] + fh * 0.1, fw * 0.84, fh * 0.8);
    ctx.strokeStyle = col(_lt(c0, 0.3), 0.25); ctx.beginPath(); ctx.moveTo(a[0] + fw * 0.08, a[1] + fh * 0.9); ctx.lineTo(a[0] + fw * 0.92, a[1] + fh * 0.9); ctx.stroke();
    if (!o.plain) { const hx = a[0] + fw * 0.5, hy = a[1] + fh * (o.pullY ?? 0.32);
        ctx.fillStyle = sGLc('#8a8e90', X, h * 0.7, z0, t); ctx.beginPath(); ctx.roundRect(hx - fw * 0.17, hy - sc * 0.012, fw * 0.34, sc * 0.026, sc * 0.01); ctx.fill();
        ctx.fillStyle = 'rgba(0,0,0,0.45)'; ctx.fillRect(hx - fw * 0.15, hy + sc * 0.012, fw * 0.3, sc * 0.008);
        ctx.fillStyle = sGLc('#c8a050', X, h * 0.5, z0, t); ctx.fillRect(hx - fw * 0.09, a[1] + fh * 0.55, fw * 0.18, fh * 0.13);
        ctx.fillStyle = 'rgba(40,24,8,0.6)'; ctx.font = `700 ${Math.max(6, fh * 0.08).toFixed(1)}px Inter`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(o.num || '214', hx, a[1] + fh * 0.617); }
    ctx.fillStyle = lg(ctx, 0, b[1] - fh * 0.12, 0, b[1], [[0, 'rgba(0,0,0,0)'], [1, 'rgba(0,0,0,0.4)']]); ctx.fillRect(a[0], b[1] - fh * 0.12, fw, fh * 0.12);
    if (C.Y > h) Q([[x0, h, z0], [x1, h, z0], [x1, h, z1], [x0, h, z1]], sGLc(_lt(c0, 0.12), X, h, Z, t, 1.15));
    // the top's front edge catching the lamp
    { const l = P(x0, h, z0), r = P(x1, h, z0); ctx.strokeStyle = sGLc('#b8c0bc', X, h, z0, t, 1.2, 0.8); ctx.lineWidth = Math.max(1, sc * 0.005); ctx.beginPath(); ctx.moveTo(l[0], l[1]); ctx.lineTo(r[0], r[1]); ctx.stroke(); }
    return { top: h, x0, x1, z0, z1 };
}
// a 1970s mug (glazed stoneware, cream, a brown band), drawn in cv2Cup's frame so cv2CupHold's fingers wrap it:
// body from y -30s (rim) to +40s, half-width 31s at the rim; o.fill 0..1 the coffee, o.view 0..1 how much of the
// mouth we see (0 side-on), o.handle -1/+1 the side the handle shows on (0 hidden behind), o.steam 0..1, o.t time
function sGMug(ctx, x, y, s, rot, Lt, o = {}) {
    const lx = Lt.x ?? 0.5, w0 = 31 * s, w1 = 27 * s, y0 = -30 * s, y1 = 40 * s, v = o.view ?? 0.28, ry = w0 * v, c = o.col || '#efe6d2', band = o.band || '#7a4a26';
    const sh = col(mix(c, Lt.amb || '#2a2030', 0.55)), hi = col(mix(c, '#ffffff', 0.35)), kc = col(mix(c, Lt.key || '#ffffff', 0.25));
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot || 0);
    // the handle (behind or beside)
    const hd = o.handle ?? 1;
    const handle = () => { ctx.strokeStyle = lg(ctx, 0, y0, 0, y1, [[0, kc], [1, sh]]); ctx.lineWidth = 9 * s; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(hd * (w0 - 2 * s), y0 + 14 * s); ctx.bezierCurveTo(hd * (w0 + 26 * s), y0 + 10 * s, hd * (w0 + 28 * s), y1 - 22 * s, hd * (w1 - 1 * s), y1 - 14 * s); ctx.stroke();
        ctx.strokeStyle = col(_dk(c, 0.5), 0.5); ctx.lineWidth = 1.4; ctx.stroke(); };
    if (hd && o.handleBehind) handle();
    // the body: a slightly tapered cylinder, a rounded foot, the glaze lit from the key side
    ctx.beginPath(); ctx.moveTo(-w0, y0); ctx.lineTo(-w1, y1 - 5 * s); ctx.quadraticCurveTo(-w1, y1 + ry * 0.6, 0, y1 + ry * 0.75); ctx.quadraticCurveTo(w1, y1 + ry * 0.6, w1, y1 - 5 * s); ctx.lineTo(w0, y0); ctx.closePath();
    ctx.fillStyle = lg(ctx, -w0, 0, w0, 0, lx < 0 ? [[0, hi], [0.22, kc], [0.62, col(c)], [1, sh]] : [[0, sh], [0.38, col(c)], [0.78, kc], [1, hi]]); ctx.fill();
    ctx.strokeStyle = TT_INK; ctx.lineWidth = 1.8; ctx.stroke();
    ctx.save(); ctx.clip();
    ctx.fillStyle = col(band, 0.85); ctx.beginPath(); ctx.ellipse(0, y0 + 12 * s, w0 * 1.05, ry + 1, 0, 0, Math.PI); ctx.lineTo(-w0 * 1.05, y0 + 19 * s); ctx.ellipse(0, y0 + 19 * s, w0 * 1.05, ry + 1, 0, Math.PI, 0, true); ctx.closePath(); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.28)'; ctx.fillRect((lx < 0 ? -0.62 : 0.42) * w0, y0 + 3 * s, 4 * s, y1 - y0 - 12 * s);   // the glaze's highlight
    ctx.fillStyle = lg(ctx, 0, y1 - 14 * s, 0, y1 + ry, [[0, 'rgba(0,0,0,0)'], [1, 'rgba(20,10,6,0.35)']]); ctx.fillRect(-w0 * 2, y1 - 14 * s, w0 * 4, 40 * s);
    ctx.restore();
    // the mouth: the rim's ellipse, the inside wall, the coffee at its level (a meniscus, the lamp's glint)
    ctx.fillStyle = col(mix(c, '#3a2a20', 0.35)); ctx.beginPath(); ctx.ellipse(0, y0, w0, ry, 0, 0, TAU); ctx.fill();
    const f = clamp(o.fill ?? 0.8);
    if (f > 0.02) { const yl = y0 + (1 - f) * (y1 - y0) * 0.85, wl = lerp(w0, w1, (1 - f) * 0.85) * 0.97;
        ctx.save(); ctx.beginPath(); ctx.ellipse(0, y0, w0 - 1.5 * s, Math.max(0.5, ry - 1.2 * s), 0, 0, TAU); ctx.clip();
        ctx.fillStyle = lg(ctx, -wl, yl, wl, yl, [[0, '#2a1608'], [0.6, '#4a2a12'], [1, '#2a1608']]); ctx.beginPath(); ctx.ellipse(0, yl, wl, Math.max(0.5, wl * v), 0, 0, TAU); ctx.fill();
        if (o.ripple) { ctx.strokeStyle = `rgba(200,150,100,${0.35 * o.ripple})`; ctx.lineWidth = 1.2; for (let k = 1; k <= 2; k++) { const rr = (k * 0.35 + ((o.t || 0) * 3) % 0.35) * wl; ctx.beginPath(); ctx.ellipse(o.rx || 0, yl, rr, rr * v, 0, 0, TAU); ctx.stroke(); } }
        ctx.fillStyle = `rgba(255,214,160,${0.35 * (Lt.k ?? 1)})`; ctx.beginPath(); ctx.ellipse(-lx * wl * 0.35, yl - wl * v * 0.2, wl * 0.22, Math.max(0.4, wl * v * 0.16), 0, 0, TAU); ctx.fill();
        ctx.restore(); }
    ctx.strokeStyle = hi; ctx.lineWidth = 2.2 * s; ctx.beginPath(); ctx.ellipse(0, y0, w0, ry, 0, 0, TAU); ctx.stroke();
    ctx.strokeStyle = TT_INK; ctx.lineWidth = 1.4; ctx.beginPath(); ctx.ellipse(0, y0, w0 + 1.1 * s, ry + 1.1 * s, 0, 0, TAU); ctx.stroke();
    if (hd && !o.handleBehind) handle();
    ctx.restore();
    if ((o.steam || 0) > 0.01) sGSteam(ctx, x + Math.sin(rot || 0) * -y0, y + Math.cos(rot || 0) * y0, s, o.steam, o.t || 0, o.seed || 1);
}
// steam: three soft curling wisps rising from (x, y), scale s, opacity k
function sGSteam(ctx, x, y, s, k, t, seed = 1) {
    ctx.save(); ctx.globalCompositeOperation = 'screen'; ctx.lineCap = 'round'; ctx.filter = `blur(${(3 * s + 1).toFixed(1)}px)`;
    for (let i = 0; i < 3; i++) { const ph = t * 0.9 + i * 0.37 + hash(seed + i), u = ph % 1;
        ctx.strokeStyle = `rgba(255,240,225,${0.22 * k * Math.sin(Math.PI * u)})`; ctx.lineWidth = (7 + 6 * u) * s; ctx.beginPath();
        for (let j = 0; j <= 10; j++) { const v = j / 10, yy = y - (20 + 110 * u) * s * v - 30 * s * u, xx = x + (i - 1) * 10 * s + Math.sin(v * 4 + ph * 6 + i) * (6 + 22 * v) * s; j ? ctx.lineTo(xx, yy) : ctx.moveTo(xx, yy); } ctx.stroke(); }
    ctx.restore();
}
// cv2CupHold draws the cup it holds with cv2Cup: o.cup.sgMug draws the 1970s mug instead, o.cup.sgSkip nothing (the
// second hand of a two-handed hold, whose cup the first hand already drew)
{ const _sgCup = cv2Cup; cv2Cup = function (ctx, x, y, s, rot, Lt, o = {}) { if (o.sgSkip) return; if (o.sgMug) return sGMug(ctx, x, y, s, rot, Lt, o); if (o.sgThermos) { const k = 0.92 * 74 * s / 0.085; return sGThermos(ctx, x, y + 0.3 * k * (o.thY ?? 0.5), k, rot, Lt, { open: true }); } return _sgCup(ctx, x, y, s, rot, Lt, o); }; }
// the thermos held in cv2CupHold's frame: its mouth in shot space (x, y, s, rot as given to cv2CupHold)
function sGThermosMouth(x, y, s, rot, thY = 0.5) { const k = 0.92 * 74 * s / 0.085, L = 0.3 * k * (1 - thY) + 0.085 * k * 0.52; return { mouth: [x + L * Math.sin(rot), y - L * Math.cos(rot)], k, L }; }
// the red thermos flask (1970s, enamelled steel, a cream screw cup on top or off), unit metres * k px; (x, y) the
// centre of its base; rot tilts it (+ clockwise, the mouth to the right); o.open: the cup and stopper off (pouring)
function sGThermos(ctx, x, y, k, rot, Lt, o = {}) {
    const lx = Lt.x ?? 0.5, w = 0.085 * k, h = 0.3 * k, red = o.col || '#b33a2a', cream = '#e8dcc2';
    const sh = col(mix(red, '#14080a', 0.55)), hi = col(mix(red, '#ffd8c0', 0.35));
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot);
    ctx.fillStyle = lg(ctx, -w / 2, 0, w / 2, 0, lx < 0 ? [[0, hi], [0.3, col(red)], [1, sh]] : [[0, sh], [0.7, col(red)], [1, hi]]);
    ctx.beginPath(); ctx.roundRect(-w / 2, -h, w, h, w * 0.18); ctx.fill(); ctx.strokeStyle = TT_INK; ctx.lineWidth = 1.6; ctx.stroke();
    ctx.fillStyle = 'rgba(255,240,230,0.35)'; ctx.fillRect((lx < 0 ? -0.32 : 0.2) * w, -h * 0.92, w * 0.1, h * 0.82);
    // a cream band with a painted line round the middle, the base ring
    ctx.fillStyle = col(mix(cream, Lt.amb || '#202030', 0.25)); ctx.fillRect(-w / 2, -h * 0.55, w, h * 0.06);
    ctx.fillStyle = col(_dk(red, 0.4)); ctx.fillRect(-w / 2, -h * 0.06, w, h * 0.06);
    // the shoulder and neck
    ctx.fillStyle = lg(ctx, -w / 2, 0, w / 2, 0, [[0, col(_dk(cream, 0.4))], [0.5, cream], [1, col(_dk(cream, 0.45))]]);
    ctx.beginPath(); ctx.moveTo(-w / 2, -h); ctx.quadraticCurveTo(-w / 2, -h - w * 0.32, -w * 0.3, -h - w * 0.36); ctx.lineTo(w * 0.3, -h - w * 0.36); ctx.quadraticCurveTo(w / 2, -h - w * 0.32, w / 2, -h); ctx.closePath(); ctx.fill(); ctx.stroke();
    if (!o.open) { ctx.fillStyle = lg(ctx, -w / 2, 0, w / 2, 0, [[0, col(_dk(cream, 0.35))], [0.45, col(_lt(cream, 0.1))], [1, col(_dk(cream, 0.45))]]); ctx.beginPath(); ctx.roundRect(-w * 0.52, -h - w * 1.05, w * 1.04, w * 0.72, w * 0.08); ctx.fill(); ctx.stroke();
        ctx.strokeStyle = 'rgba(0,0,0,0.2)'; ctx.lineWidth = 1; for (let i = 1; i < 6; i++) { ctx.beginPath(); ctx.moveTo(-w * 0.52 + i * w * 0.17, -h - w * 1.0); ctx.lineTo(-w * 0.52 + i * w * 0.17, -h - w * 0.4); ctx.stroke(); } }
    else { ctx.fillStyle = '#d8ccb4'; ctx.beginPath(); ctx.roundRect(-w * 0.26, -h - w * 0.52, w * 0.52, w * 0.18, w * 0.05); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#1a1210'; ctx.beginPath(); ctx.ellipse(0, -h - w * 0.52, w * 0.2, w * 0.05, 0, 0, TAU); ctx.fill(); }
    ctx.restore();
    // the mouth (for the stream), in the caller's space
    const mx = x + Math.sin(rot) * (h + w * 0.52), my = y - Math.cos(rot) * (h + w * 0.52); return { mouth: [mx, my], lip: [mx + Math.cos(rot) * w * 0.2, my + Math.sin(rot) * w * 0.2] };
}
// a stream of coffee from (x0, y0) leaving the lip with horizontal speed vx (px/s), falling under g (px/s^2) until
// yEnd; it thins as it falls; k 0..1 (its start and end: a thin first trickle, the last drops)
function sGStream(ctx, x0, y0, vx, g, yEnd, w, k, t, seed = 1) {
    if (k < 0.01) return; const pts = []; let tt = 0;
    while (true) { const x = x0 + vx * tt, y = y0 + 0.5 * g * tt * tt + 40 * tt; pts.push([x, y]); if (y >= yEnd || pts.length > 60) break; tt += 0.004; }
    const n = pts.length; if (n < 2) return;
    ctx.save(); ctx.lineCap = 'round';
    for (let pass = 0; pass < 2; pass++) { ctx.beginPath(); for (let i = 0; i < n; i++) { const [x, y] = pts[i]; i ? ctx.lineTo(x + 0.6 * noise1(t * 30 + i * 0.4, seed), y) : ctx.moveTo(x, y); }
        ctx.strokeStyle = pass ? `rgba(255,200,140,${0.45 * k})` : '#2e1808'; ctx.lineWidth = pass ? Math.max(0.8, w * 0.25 * k) : Math.max(1.2, w * k); ctx.stroke(); }
    ctx.restore();
    return pts[n - 1];
}
// playing cards: a card at (x, y) in the current space (unit = card height 1), rot, face up/down, rank/suit text
function sGCard(ctx, x, y, h, rot, up, rank, suit, Lt, o = {}) {
    const w = h * 0.68; ctx.save(); ctx.translate(x, y); ctx.rotate(rot); if (o.sy) ctx.scale(1, o.sy);
    ctx.fillStyle = 'rgba(0,0,0,0.25)'; ctx.fillRect(-w / 2 + h * 0.03, -h / 2 + h * 0.04, w, h);
    ctx.fillStyle = col(mix('#f4efe2', Lt.amb || '#303040', o.dim ?? 0.15)); ctx.beginPath(); ctx.roundRect(-w / 2, -h / 2, w, h, h * 0.06); ctx.fill(); ctx.strokeStyle = 'rgba(40,30,20,0.4)'; ctx.lineWidth = h > 5 ? Math.max(0.6, h * 0.01) : h * 0.01; ctx.stroke();
    if (!up) { ctx.fillStyle = col(mix('#9a2a28', Lt.amb || '#303040', o.dim ?? 0.15)); ctx.beginPath(); ctx.roundRect(-w * 0.42, -h * 0.44, w * 0.84, h * 0.88, h * 0.04); ctx.fill();
        if (h > 30) { ctx.strokeStyle = 'rgba(255,220,200,0.35)'; ctx.lineWidth = h > 5 ? Math.max(0.5, h * 0.008) : h * 0.008; for (let i = -6; i <= 6; i++) { ctx.beginPath(); ctx.moveTo(-w * 0.42, i * h * 0.07); ctx.lineTo(w * 0.42, i * h * 0.07 + w * 0.5); ctx.stroke(); } } }
    else { const red = suit === '♥' || suit === '♦'; ctx.fillStyle = red ? '#b8241e' : '#1a1a1e'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.save(); ctx.scale(h / 100, h / 100); const w1 = w * 100 / h;   // text at a 100-unit card (tiny card sizes would round the font to 0)
        ctx.font = '800 20px Inter'; ctx.fillText(rank, -w1 * 0.3, -34); ctx.font = '700 16px Inter'; ctx.fillText(suit, -w1 * 0.3, -18);
        ctx.font = '700 42px Inter'; ctx.fillText(suit, 0, 6); ctx.restore(); }
    ctx.restore();
}
// ---------------------------------------------------------------- G1 · the wristwatch, time-lapse (29.091 – 30.000)
// A macro over the card table, the depth of field shallow: the gunman's left forearm lies across the frame from the
// lower left (the striped mustard cuff) to the wrist at the centre, the back of the hand going out at the upper right;
// the steel watch on the wrist is sharp. Beyond, soft: the far table (the tin-lid ashtray, mugs, the discard pile);
// nearer, softer still: the gun lying on its side by his arm, its grip and magazine. On each 8th the film jumps hours
// ahead (stop motion): the hour hand sweeps, the minute hand is a blur, the date flips 24 -> 25 at midnight, the light
// goes night-blue and back to warm, and the table fills up (stubs, mugs, a sandwich paper, coffee rings).
const SG1_ST = [29.0909, 29.3182, 29.5455, 29.7727, 30.0];
const SG1_H = [22.6, 27.3, 33.8, 40.3, 46.8];   // hours since midnight of the 24th (27.3 = 03:18 on the 25th)
const SG1_J = [[0, 0, 0], [7, -5, 0.025], [-5, 3, -0.015], [5, 6, 0.02]];   // his arm shifts a little between the jumps (px, px, rad)
function sG1State(t) { let i = 0; while (i < 3 && t >= SG1_ST[i + 1]) i++; return i; }
function sG1Watch(ctx, x, y, r, hrs, Lt, t, o = {}) {
    const sq = o.sq ?? 0.8, rot = o.rot ?? 0;
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(1, sq);
    // the case: a cushion in brushed steel, bevelled, the crown at 3, its shadow on the strap and the wrist
    const cs = r * 1.08, cushion = (k) => { ctx.beginPath(); ctx.roundRect(-cs * k, -cs * k, cs * 2 * k, cs * 2 * k, cs * 0.55 * k); };
    ctx.save(); ctx.filter = `blur(${(r * 0.06).toFixed(1)}px)`; ctx.fillStyle = 'rgba(20,8,4,0.55)'; ctx.translate(r * 0.05, r * 0.2); cushion(1.04); ctx.fill(); ctx.restore();
    ctx.fillStyle = lg(ctx, 0, -r * 0.13, 0, r * 0.13, [[0, '#dce2e8'], [1, '#5a6068']]); ctx.beginPath(); ctx.roundRect(cs * 0.95, -r * 0.13, r * 0.2, r * 0.26, r * 0.05); ctx.fill();
    ctx.strokeStyle = 'rgba(0,0,0,0.5)'; ctx.lineWidth = r * 0.012; for (let i = 1; i < 6; i++) { ctx.beginPath(); ctx.moveTo(cs * 0.95 + i * r * 0.033, -r * 0.12); ctx.lineTo(cs * 0.95 + i * r * 0.033, r * 0.12); ctx.stroke(); }
    cushion(1); ctx.fillStyle = lg(ctx, -cs, -cs, cs, cs, [[0, '#f0f4f8'], [0.28, '#a8aeb6'], [0.55, '#60666e'], [0.8, '#c0c6ce'], [1, '#4a4e56']]); ctx.fill();
    ctx.strokeStyle = 'rgba(10,10,14,0.85)'; ctx.lineWidth = r * 0.022; ctx.stroke();
    ctx.save(); cushion(1); ctx.clip(); ctx.strokeStyle = 'rgba(255,255,255,0.1)'; ctx.lineWidth = r * 0.008; for (let i = -40; i < 40; i++) { ctx.beginPath(); ctx.moveTo(-cs, i * cs * 0.05); ctx.lineTo(cs, i * cs * 0.05 + cs * 0.3); ctx.stroke(); } ctx.restore();
    cushion(0.9); ctx.strokeStyle = 'rgba(255,255,255,0.4)'; ctx.lineWidth = r * 0.018; ctx.stroke();
    // the dial: a deep blue sunburst, baton markers, the date window at 3
    ctx.beginPath(); ctx.arc(0, 0, r * 0.84, 0, TAU); ctx.fillStyle = rg(ctx, -r * 0.2, -r * 0.25, 2, r * 0.95, [[0, '#4e70a2'], [0.6, '#223654'], [1, '#0e1628']]); ctx.fill();
    ctx.save(); ctx.clip(); ctx.globalAlpha = 0.15; for (let i = 0; i < 90; i++) { const a = i / 90 * TAU; ctx.strokeStyle = i % 2 ? '#a8c0e8' : '#000'; ctx.lineWidth = r * 0.025; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r); ctx.stroke(); } ctx.restore();
    ctx.strokeStyle = 'rgba(0,0,0,0.6)'; ctx.lineWidth = r * 0.03; ctx.beginPath(); ctx.arc(0, 0, r * 0.84, 0, TAU); ctx.stroke();
    ctx.strokeStyle = 'rgba(220,230,240,0.35)'; ctx.lineWidth = r * 0.008; for (let i = 0; i < 60; i++) { const a = i / 60 * TAU; ctx.beginPath(); ctx.moveTo(Math.cos(a) * r * 0.79, Math.sin(a) * r * 0.79); ctx.lineTo(Math.cos(a) * r * 0.82, Math.sin(a) * r * 0.82); ctx.stroke(); }
    for (let i = 0; i < 12; i++) { if (i === 3) continue; const a = i / 12 * TAU - Math.PI / 2, r0 = r * (i % 3 ? 0.62 : 0.55), r1 = r * 0.76;
        ctx.strokeStyle = '#eceff4'; ctx.lineWidth = r * (i % 3 ? 0.045 : 0.075); ctx.lineCap = 'butt'; ctx.beginPath(); ctx.moveTo(Math.cos(a) * r0, Math.sin(a) * r0); ctx.lineTo(Math.cos(a) * r1, Math.sin(a) * r1); ctx.stroke();
        ctx.strokeStyle = 'rgba(0,0,0,0.4)'; ctx.lineWidth = r * 0.01; ctx.stroke(); }
    const day = 24 + Math.floor(hrs / 24), flip = clamp(((hrs % 24) + 24) % 24 < 0.6 ? ((hrs % 24) / 0.6) : 1);
    ctx.fillStyle = '#f2efe6'; ctx.fillRect(r * 0.47, -r * 0.12, r * 0.28, r * 0.24); ctx.strokeStyle = '#c0c6ce'; ctx.lineWidth = r * 0.025; ctx.strokeRect(r * 0.47, -r * 0.12, r * 0.28, r * 0.24);
    ctx.save(); ctx.beginPath(); ctx.rect(r * 0.47, -r * 0.12, r * 0.28, r * 0.24); ctx.clip();
    ctx.fillStyle = '#14161c'; ctx.font = `800 ${(r * 0.19).toFixed(1)}px Inter`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(String(day), r * 0.61, r * 0.012 + (1 - flip) * r * 0.24); if (flip < 1) ctx.fillText(String(day - 1), r * 0.61, r * 0.012 - flip * r * 0.24); ctx.restore();
    ctx.fillStyle = 'rgba(225,232,242,0.7)'; ctx.font = `700 ${(r * 0.07).toFixed(1)}px Inter`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('AUTOMATIC', 0, r * 0.4); ctx.font = `800 ${(r * 0.085).toFixed(1)}px Inter`; ctx.fillText('SVEA', 0, -r * 0.34);
    // the hands: hour (sweeping), minute (o.blur: a fast smear), lume strips
    const ha = (hrs % 12) / 12 * TAU - Math.PI / 2, ma = (hrs % 1) * TAU - Math.PI / 2;
    const hand = (a, L, wd, lum) => { ctx.save(); ctx.rotate(a); ctx.fillStyle = 'rgba(0,0,0,0.35)'; ctx.translate(r * 0.03, r * 0.04); ctx.beginPath(); ctx.moveTo(-r * 0.12, -wd); ctx.lineTo(L, 0); ctx.lineTo(-r * 0.12, wd); ctx.fill(); ctx.translate(-r * 0.03, -r * 0.04);
        ctx.fillStyle = lg(ctx, 0, -wd, 0, wd, [[0, '#ffffff'], [0.5, '#c8ced6'], [1, '#8a9098']]); ctx.beginPath(); ctx.moveTo(-r * 0.12, -wd); ctx.lineTo(L * 0.92, -wd * 0.8); ctx.lineTo(L, 0); ctx.lineTo(L * 0.92, wd * 0.8); ctx.lineTo(-r * 0.12, wd); ctx.closePath(); ctx.fill();
        ctx.strokeStyle = 'rgba(0,0,0,0.55)'; ctx.lineWidth = r * 0.012; ctx.stroke(); ctx.fillStyle = lum; ctx.fillRect(L * 0.25, -wd * 0.42, L * 0.6, wd * 0.84); ctx.restore(); };
    if ((o.blur || 0) > 0.05) { ctx.save(); ctx.globalAlpha = 0.26 * o.blur; ctx.fillStyle = '#d0d8e2'; ctx.beginPath(); ctx.arc(0, 0, r * 0.74, 0, TAU); ctx.arc(0, 0, r * 0.14, 0, TAU, true); ctx.fill('evenodd'); ctx.restore(); ctx.globalAlpha = 1 - 0.7 * o.blur; hand(ma, r * 0.76, r * 0.035, '#d8f0d0'); ctx.globalAlpha = 1; }
    else hand(ma, r * 0.76, r * 0.035, '#d8f0d0');
    hand(ha, r * 0.5, r * 0.06, '#d8f0d0');
    ctx.fillStyle = '#d0d6de'; ctx.beginPath(); ctx.arc(0, 0, r * 0.05, 0, TAU); ctx.fill(); ctx.strokeStyle = 'rgba(0,0,0,0.5)'; ctx.lineWidth = r * 0.01; ctx.stroke();
    // the crystal: the lamp's reflection, a soft arc
    ctx.save(); ctx.beginPath(); ctx.arc(0, 0, r * 0.84, 0, TAU); ctx.clip(); ctx.globalCompositeOperation = 'screen';
    ctx.fillStyle = rg(ctx, -r * 0.3, -r * 0.5, 1, r * 0.65, [[0, col(Lt.key, 0.42 * (o.glint ?? 1))], [1, col(Lt.key, 0)]]); ctx.fillRect(-r, -r, 2 * r, 2 * r);
    ctx.strokeStyle = col('#ffffff', 0.28 * (o.glint ?? 1)); ctx.lineWidth = r * 0.045; ctx.beginPath(); ctx.arc(0, 0, r * 0.74, Math.PI * 1.08, Math.PI * 1.42); ctx.stroke(); ctx.restore();
    ctx.restore();
}
shot2(29.0909, 30.0, (ctx, lt, t) => {
    const st = sG1State(t), t0 = SG1_ST[st], u = clamp((t - t0) / (SG1_ST[st + 1] - t0)), hrs = lerp(SG1_H[st], SG1_H[st + 1], easeInOut(u, 1.6));
    const night = [0.1, 0.95, 0.0, 0.3][st], warm = 1 - night, hh = ssHand(t, 1.4, 81), jolt = Math.exp(-(t - t0) / 0.045), J = SG1_J[st];
    const Lt = { x: 0.2, key: col(mix('#ffd8a8', '#9ab0ff', night)), amb: col(mix('#3a3030', '#0c1230', night)), rim: '#ffd8a8', rimK: 0.5, k: lerp(1.0, 0.6, night) };
    const tc = (c, k = 1) => col(mix(mix(c, '#000000', 0.12), mix(c, '#283870', 0.55), night * k));   // the table's light: warm by day, blue at night
    ctx.save(); ctx.translate(hh.x + 3 * jolt, hh.y);
    // ---- the far table (soft): the steel top, coffee rings, the tin ashtray and its stubs, mugs, the sandwich paper
    cvBlurLayer(ctx, 'g1far', 9, c => {
        c.fillStyle = lg(c, 0, 0, 0, 160, [[0, tc('#2a2622')], [1, tc('#3e3a32')]]); c.fillRect(0, 0, W, 170);
        c.fillStyle = rg(c, 640, -80, 4, 520, [[0, col(SG_LAMP, 0.85 * warm)], [1, col(SG_LAMP, 0)]]); c.fillRect(0, -200, W, 520);
        c.fillStyle = col(mix('#6a4a2c', '#1a2030', night * 0.7)); c.beginPath(); c.moveTo(-40, 150); c.quadraticCurveTo(80, 20, 380, -10); c.lineTo(380, 150); c.closePath(); c.fill();   // Sven's blazer, across the table
        c.fillStyle = lg(c, 0, 140, 0, 1900, [[0, tc('#5a645e')], [0.35, tc('#76807a')], [0.75, tc('#5e6862')], [1, tc('#3e4642')]]); c.fillRect(0, 140, W, 1800);
        c.fillStyle = col(mix('#c8d0cc', '#6878a8', night), 0.6); c.fillRect(0, 138, W, 6);
        const R = rngFrom(771); c.lineWidth = 3; for (let i = 0; i < 40; i++) { const x = R() * W, y = 170 + R() * 900, a = R() * TAU, L = 20 + R() * 60; c.strokeStyle = i % 3 ? 'rgba(230,240,235,0.16)' : 'rgba(20,24,22,0.25)'; c.beginPath(); c.moveTo(x, y); c.lineTo(x + Math.cos(a) * L, y + Math.sin(a) * L * 0.6); c.stroke(); }
        for (const [x, y, k] of [[700, 560, 0], [180, 860, 1], [520, 300, 2], [880, 760, 3]]) { if (k > st) continue; c.strokeStyle = 'rgba(80,44,18,0.5)'; c.lineWidth = 7; c.beginPath(); c.ellipse(x, y, 150, 84, 0, 0.3, TAU - 0.6); c.stroke(); }
        // the discard pile (its top card changes) and the matchstick stake
        { const top = [['7', '♣'], ['J', '♥'], ['3', '♠'], ['K', '♦']][st]; c.save(); c.translate(160, 560); c.scale(1, 0.62); for (let i = 0; i < 3; i++) sGCard(c, i * 10, -i * 8, 330, 0.35 - i * 0.4, false, '', '', Lt, { dim: 0.2 + 0.5 * night }); sGCard(c, 0, 0, 330, -0.1 + st * 0.32, true, top[0], top[1], Lt, { dim: 0.15 + 0.5 * night }); c.restore(); }
        { const R2 = rngFrom(311); for (let i = 0; i < 6 + st * 4; i++) { const x = 470 + (R2() - 0.5) * 300, y = 640 + (R2() - 0.5) * 120, a = R2() * Math.PI; c.strokeStyle = tc('#d8b880', 0.5); c.lineWidth = 9; c.lineCap = 'round'; c.beginPath(); c.moveTo(x, y); c.lineTo(x + Math.cos(a) * 150, y + Math.sin(a) * 90); c.stroke(); c.fillStyle = '#9a2c1a'; c.beginPath(); c.arc(x, y, 11, 0, TAU); c.fill(); } }
        // the tin lid: grey ash, the stubs (2, 5, 8, 11)
        { const ax = 820, ay = 330, n = [2, 5, 8, 11][st]; c.fillStyle = tc('#a4a6a2'); c.beginPath(); c.ellipse(ax, ay, 230, 140, 0, 0, TAU); c.fill(); c.fillStyle = tc('#3a3a36'); c.beginPath(); c.ellipse(ax, ay, 200, 120, 0, 0, TAU); c.fill();
          c.fillStyle = 'rgba(170,170,166,0.7)'; for (let i = 0; i < 8 + st * 4; i++) { c.beginPath(); c.ellipse(ax + (hash(i * 3.1) - 0.5) * 300, ay + (hash(i * 5.7) - 0.5) * 170, 22, 13, 0, 0, TAU); c.fill(); }
          for (let i = 0; i < n; i++) { const a = hash(i * 7.7) * TAU, rr = 0.15 + hash(i * 2.3) * 0.7, x = ax + Math.cos(a) * rr * 170, y = ay + Math.sin(a) * rr * 100, b = hash(i * 9.1) * TAU;
              c.lineCap = 'round'; c.strokeStyle = tc('#efe6cc', 0.6); c.lineWidth = 30; c.beginPath(); c.moveTo(x, y); c.lineTo(x + Math.cos(b) * 80, y + Math.sin(b) * 48); c.stroke(); c.strokeStyle = tc('#d08a3e', 0.6); c.beginPath(); c.moveTo(x + Math.cos(b) * 55, y + Math.sin(b) * 33); c.lineTo(x + Math.cos(b) * 80, y + Math.sin(b) * 48); c.stroke(); } }
        // the sandwich paper (from state 2)
        if (st >= 2) { c.fillStyle = tc('#efe6d0', 0.5); smoothPath(c, [[-60, 300], [120, 230], [300, 300], [280, 430], [60, 470], [-60, 420]], true, 0.5); c.fill(); c.fillStyle = '#b07a3a'; c.beginPath(); c.ellipse(130, 350, 70, 22, 0.3, 0, TAU); c.fill(); }
        // mugs (a second one from state 1, the newest steaming)
        const mug = (x, y, k, f, st_) => { c.save(); c.translate(x, y); sGMug(c, 0, 0, k, 0, { x: 0.2, key: '#ffe0b8', amb: night > 0.5 ? '#202a50' : '#4a3a34', k: 1 }, { fill: f, view: 0.62, handle: 1, steam: st_, t, seed: 3 }); c.restore(); };
        if (st >= 1) mug(560, 20, 5.5, 0.1, 0); mug(130, 80, 6.5, [0.75, 0.3, 0.9, 0.5][st], 0.9);
    });
    // ---- the forearm across the frame: elbow (off the lower left) -> wrist (centre) -> the back of the hand (off the upper right)
    const ang = -0.31 + J[2], dx = Math.cos(ang), dy = Math.sin(ang), nx = -dy, ny = dx, S = SS.gunmanShirt.skin, base = S.base;
    const Wr = [800 + J[0], 880 + J[1]], E = [Wr[0] - dx * 1050, Wr[1] - dy * 1050], K = [Wr[0] + dx * 620, Wr[1] + dy * 620];
    const pt = (o, a, b) => [o[0] + dx * a + nx * b, o[1] + dy * a + ny * b];
    // its shadow on the table (the lamp is beyond: the shadow falls toward us)
    ctx.save(); ctx.filter = 'blur(26px)'; ctx.fillStyle = `rgba(10,6,4,${0.55 + 0.1 * night})`; ctx.beginPath(); const s0 = pt(E, 0, 300 + 90), s1 = pt(K, 300, 300 + 80), s2 = pt(K, 300, -150), s3 = pt(E, 0, -250); ctx.moveTo(s0[0], s0[1] + 60); ctx.lineTo(s1[0], s1[1] + 60); ctx.lineTo(s2[0], s2[1] + 60); ctx.lineTo(s3[0], s3[1] + 60); ctx.closePath(); ctx.fill(); ctx.restore();
    // one silhouette, elbow -> wrist -> the back of the hand leaving the frame at the right (no seam at the wrist):
    // the forearm widens toward the elbow, narrows at the wrist (the ulna's bump on the far side), the hand broadens
    const fw = (a) => a < 0 ? lerp(232, 345, clamp(-a / 1000)) * (1 + 0.05 * Math.exp(-Math.pow((a + 40) / 45, 2))) : lerp(232, 292, smooth(clamp(a / 260)));
    const limb = () => { ctx.beginPath(); const L = [], Rr = []; for (let i = 0; i <= 34; i++) { const a = -1100 + i * 50; L.push(pt(Wr, a, -fw(a))); Rr.push(pt(Wr, a, fw(a) * (a > 0 ? 0.97 : 1))); }
        ctx.moveTo(L[0][0], L[0][1]); for (const p of L) ctx.lineTo(p[0], p[1]); for (let i = Rr.length - 1; i >= 0; i--) ctx.lineTo(Rr[i][0], Rr[i][1]); ctx.closePath(); return [L, Rr]; };
    const [LL, RR] = limb(); ctx.fillStyle = lg(ctx, ...pt(Wr, -400, -330), ...pt(Wr, -400, 330), [[0, col(_lt(base, 0.18))], [0.35, col(base)], [0.8, col(_dk(base, 0.25))], [1, col(_dk(base, 0.45))]]); ctx.fill();
    ctx.save(); limb(); ctx.clip(); const R2 = rngFrom(551); ctx.lineWidth = 2.2;
    // the hand's back: the tendons fanning from the wrist, a vein, the knuckle line just beyond the frame edge
    for (let i = 0; i < 4; i++) { const b = (i - 1.5) * 120, q0 = pt(Wr, 40, b * 0.35), q1 = pt(Wr, 420, b);
        ctx.strokeStyle = col(_lt(base, 0.08), 0.2); ctx.lineWidth = 26; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(q0[0], q0[1]); ctx.lineTo(q1[0], q1[1]); ctx.stroke();
        ctx.strokeStyle = col(_dk(base, 0.3), 0.1); ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(q0[0] + nx * 15, q0[1] + ny * 15); ctx.lineTo(q1[0] + nx * 15, q1[1] + ny * 15); ctx.stroke(); }
    { const v0 = pt(Wr, -60, 90), v1 = pt(Wr, 120, 40), v2 = pt(Wr, 330, 120); ctx.strokeStyle = col(mix(base, '#6a7aa0', 0.35), 0.38); ctx.lineWidth = 12; ctx.beginPath(); ctx.moveTo(v0[0], v0[1]); ctx.quadraticCurveTo(v1[0], v1[1], v2[0], v2[1]); ctx.stroke(); }
    // two soft wrist creases (short, toward the near side), the ulna's highlight on the far side
    ctx.strokeStyle = col(_dk(base, 0.35), 0.3); ctx.lineWidth = 3; for (const o of [12, 30]) { const c0 = pt(Wr, o, 120), c1 = pt(Wr, o + 6, 230); ctx.beginPath(); ctx.moveTo(c0[0], c0[1]); ctx.quadraticCurveTo(...pt(Wr, o + 12, 180), c1[0], c1[1]); ctx.stroke(); }
    { const ub = pt(Wr, -40, -205); ctx.fillStyle = rg(ctx, ub[0], ub[1], 2, 80, [[0, col(_lt(base, 0.22), 0.55)], [1, col(base, 0)]]); ctx.beginPath(); ctx.arc(ub[0], ub[1], 80, 0, TAU); ctx.fill(); }
    for (let i = 0; i < 300; i++) { const a = -1050 + R2() * 1400, b = (R2() - 0.5) * 2 * fw(a) * 0.95, p = pt(Wr, a, b), an = ang + 0.5 + (R2() - 0.5) * 0.7, L = (a > 0 ? 10 : 16) + R2() * (a > 0 ? 12 : 22);
        if (a > -20 && a < 60) continue; ctx.strokeStyle = col(_dk(base, 0.75), (a > 0 ? 0.15 : 0.25) + 0.3 * R2()); ctx.lineWidth = 2.2; ctx.beginPath(); ctx.moveTo(p[0], p[1]); ctx.quadraticCurveTo(p[0] + Math.cos(an) * L * 0.5 + 4, p[1] + Math.sin(an) * L * 0.5, p[0] + Math.cos(an) * L, p[1] + Math.sin(an) * L); ctx.stroke(); }
    ctx.restore();
    ctx.strokeStyle = col(mix(S.dark, '#140804', 0.45), 0.6); ctx.lineWidth = 3.5; for (const side of [LL, RR]) { ctx.beginPath(); ctx.moveTo(side[0][0], side[0][1]); for (const p of side) ctx.lineTo(p[0], p[1]); ctx.stroke(); }
    // the cuff at the lower left: mustard, a darker stripe, turned back once, a button
    { const c0 = pt(Wr, -575, 0); ctx.save(); ctx.translate(c0[0], c0[1]); ctx.rotate(ang); const cw = 370;
      const cuff = () => { ctx.beginPath(); ctx.moveTo(-1500, -cw * 1.12); ctx.lineTo(0, -cw); ctx.quadraticCurveTo(30, 0, 0, cw); ctx.lineTo(-1500, cw * 1.2); ctx.closePath(); };
      ctx.save(); ctx.filter = 'blur(14px)'; ctx.fillStyle = 'rgba(0,0,0,0.45)'; ctx.translate(26, 26); cuff(); ctx.fill(); ctx.restore();
      cuff(); ctx.fillStyle = lg(ctx, 0, -cw, 0, cw, [[0, '#e2b45c'], [0.3, '#c89a46'], [0.75, '#8a6424'], [1, '#4a300a']]); ctx.fill();
      ctx.save(); ctx.clip();
      // the stripes run along the sleeve, bending round the cylinder (closer together toward its edges)
      for (let i = -9; i <= 9; i++) { const u = i / 9.5, yy = cw * Math.sin(u * Math.PI / 2) * 1.12; ctx.strokeStyle = i % 3 === 0 ? 'rgba(96,54,14,0.55)' : 'rgba(255,236,180,0.22)'; ctx.lineWidth = (i % 3 === 0 ? 13 : 5) * Math.cos(u * Math.PI / 2 * 0.9);
          ctx.beginPath(); ctx.moveTo(-1500, yy * 1.08); ctx.quadraticCurveTo(-200, yy, -6, yy * 0.98); ctx.stroke(); }
      // the turned-back band (a second layer, slightly wider), its fold line, soft folds behind it
      ctx.fillStyle = 'rgba(40,22,4,0.22)'; ctx.beginPath(); ctx.moveTo(-190, -cw * 1.2); ctx.quadraticCurveTo(-160, 0, -190, cw * 1.3); ctx.lineTo(-215, cw * 1.3); ctx.quadraticCurveTo(-185, 0, -215, -cw * 1.2); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = 'rgba(60,34,8,0.6)'; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(-190, -cw * 1.1); ctx.quadraticCurveTo(-160, 0, -190, cw * 1.2); ctx.stroke();
      ctx.strokeStyle = 'rgba(40,20,4,0.28)'; ctx.lineWidth = 16; for (const yy of [-0.5, 0.2, 0.7]) { ctx.beginPath(); ctx.moveTo(-520, cw * yy); ctx.quadraticCurveTo(-400, cw * (yy - 0.16), -270, cw * yy); ctx.stroke(); }
      ctx.restore(); ctx.strokeStyle = 'rgba(40,20,4,0.75)'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(0, -cw); ctx.quadraticCurveTo(30, 0, 0, cw); ctx.stroke();
      ctx.fillStyle = '#efe6cc'; ctx.beginPath(); ctx.arc(-80, -cw * 0.62, 14, 0, TAU); ctx.fill(); ctx.strokeStyle = 'rgba(0,0,0,0.45)'; ctx.lineWidth = 2; ctx.stroke(); ctx.fillStyle = 'rgba(0,0,0,0.45)'; for (const o of [-4, 4]) { ctx.beginPath(); ctx.arc(-80 + o, -cw * 0.62, 2.2, 0, TAU); ctx.fill(); } ctx.restore(); }
    // the strap round the wrist (curving over the arm's edges), then the watch
    const wc = pt(Wr, -110, 0), r = 150;
    { const half = fw(-110), sw = r * 1.2;
      for (const sd of [-1, 1]) { const a0 = pt(wc, 0, sd * r * 0.85), a1 = pt(wc, 0, sd * half);
          ctx.fillStyle = lg(ctx, a0[0], a0[1], a1[0], a1[1], [[0, '#6e4222'], [0.7, '#5a3418'], [1, '#1e0e06']]);
          ctx.beginPath(); const p0 = pt(a0, -sw / 2, 0), p1 = pt(a0, sw / 2, 0), p2 = pt(a1, sw / 2 - 10, 0), p3 = pt(a1, -sw / 2 + 10, 0); ctx.moveTo(p0[0], p0[1]); ctx.lineTo(p1[0], p1[1]); ctx.lineTo(p2[0], p2[1]); ctx.lineTo(p3[0], p3[1]); ctx.closePath(); ctx.fill();
          ctx.strokeStyle = 'rgba(20,8,2,0.7)'; ctx.lineWidth = 3; ctx.stroke();
          ctx.strokeStyle = 'rgba(232,204,150,0.55)'; ctx.setLineDash([10, 8]); ctx.lineWidth = 2.6; for (const k of [-0.38, 0.38]) { const q0 = pt(a0, k * sw, 0), q1 = pt(a1, k * (sw - 20), 0); ctx.beginPath(); ctx.moveTo(q0[0], q0[1]); ctx.lineTo(q1[0], q1[1]); ctx.stroke(); } ctx.setLineDash([]);
          if (sd > 0) for (let k = 0; k < 2; k++) { const h0 = pt(wc, 0, r * (1.35 + k * 0.4)); ctx.fillStyle = '#1a0c04'; ctx.beginPath(); ctx.ellipse(h0[0], h0[1], 7, 5, ang, 0, TAU); ctx.fill(); } } }
    sG1Watch(ctx, wc[0], wc[1], r, hrs, Lt, t, { rot: ang + 0.04, sq: 0.84, sqX: true, blur: u > 0.03 && u < 0.97 ? 1 : 0.3, glint: 0.4 + 0.6 * warm });
    // ---- the near table (softer): the gun on its side by his elbow, the grip and the magazine toward us
    cvBlurLayer(ctx, 'g1near', 4, c => { c.save(); c.translate(560, 1450); c.rotate(-0.30); contactShadow(c, 260, 60, 520, 0.6); ssGun(c, 0, 0, 12.5, 0, { x: 0.2, key: col(mix('#ffd8a8', '#9ab0ff', night)), amb: '#101018', k: 1.2 }, {}); c.restore(); });
    // the light: the lamp's warm pool from beyond by day, the night blue; a flicker on each jump
    ssLightPass(ctx, col(mix('#8a7c78', '#384068', night)), [{ x: 640, y: 150, r: 1250, c: col(mix('#fff2dc', '#90a8f0', night)), a: 0.95, core: 0.3 }, { x: 260, y: 1700, r: 760, c: '#6070a0', a: 0.15 + 0.3 * night }]);
    ctx.save(); ctx.globalCompositeOperation = 'screen'; ctx.fillStyle = `rgba(255,236,210,${0.14 * jolt})`; ctx.fillRect(0, 0, W, H); ctx.restore();
    ctx.restore();
}, { post: { grade: 'rgba(70,52,36,0.12)', vig: 1.0 }, name: 'G1 the wristwatch: time-lapse on the card table, the gun beside it' });

// ---------------------------------------------------------------- shared: seated figures, litter
// a person sitting on a deposit drawer pulled out as a stool: the feet on the floor o.fwd metres in front of the hips
// (scale from the feet's depth, as V2's bench reader), the drawer drawn under the hips so the seat always meets it.
// fo: cvFig2's options (legs default to a seated pose). Returns the geometry; call .draw() to paint box + figure.
const SG_SIT_LEGS = { L: { th: 1.42, kn: 1.5, ab: 0.1, fd: 0.35 }, R: { th: 1.36, kn: 1.46, ab: 0.05, fa: 0.04, fd: 0.55 } };
function sGSeat(C, X, Z, P, fo, o = {}) {
    const Zf = Z - (o.fwd ?? 0.34), F = cvP(C, X, 0, Zf), s = 0.23 * C.f / (Z - 0.06) / 435 * (o.k ?? 1);
    fo = Object.assign({ legs: SG_SIT_LEGS, floorTilt: 0.75 * Math.max(0, C.Y - 0.42) / Zf, weight: 0 }, fo);
    fo.hem = fo.hem ?? (CV2_BODY[P.female ? 'adultFull' : 'manFull'].hip[1] + 40);
    const S = cvFig2Solve(P, fo), fy = F[1] - S.low * s, hy = fy + Math.min(S.legs[-1].H[1], S.legs[1].H[1]) * s, hx = F[0] + S.hcx * s;
    const g = { F, s, S, fo, fy, hip: [hx, hy], Zf, X, Z };
    g.sock = sd => cvFig2Socket(F[0], F[1], s, P, fo, sd);
    g.box = (ctx, t, bo = {}) => { const zb = Z - 0.12, h = C.Y - (hy + (bo.drop ?? 0.075) * C.f / zb - C.hy) * zb / C.f;
        return sGBox(ctx, C, X + (bo.dx || 0), Z + 0.06, bo.w ?? 0.44, bo.d ?? 0.38, Math.max(0.2, h), t, bo); };
    // lean (rad, + toward screen right): the upper body pivots on the hip; arm targets and handFn drawing are then in the
    // leaning frame (g.li maps a shot point into it, g.lp maps it back out)
    const rotP = (p, a) => { const dx = p[0] - hx, dy = p[1] - hy, c = Math.cos(a), sn = Math.sin(a); return [hx + dx * c - dy * sn, hy + dx * sn + dy * c]; };
    g.lean = 0; g.lp = p => rotP(p, g.lean); g.li = p => rotP(p, -g.lean);
    g.draw = (ctx, Lt, t, bo) => { if (bo !== false) g.box(ctx, t, bo || {}); if (!g.lean) return cvFig2(ctx, F[0], F[1], s, P, fo, Lt, t);
        const _hv = hvFace, a = g.lean; hvFace = function (c, ...r) { c.save(); c.translate(hx, hy); c.rotate(a); c.translate(-hx, -hy); try { return _hv(c, ...r); } finally { c.restore(); } };
        try { return cvFig2(ctx, F[0], F[1], s, P, fo, Lt, t); } finally { hvFace = _hv; } };
    g.inLean = (ctx, fn) => { ctx.save(); ctx.translate(hx, hy); ctx.rotate(g.lean); ctx.translate(-hx, -hy); fn(); ctx.restore(); };
    return g;
}
// the lived-in floor (it grows over the days): cups, sandwich papers, a newspaper, a pillow of coats, a thermos lid
function sGLitter(ctx, C, t, items) {
    const b = sABeam(t, 0.1).b;
    for (const it of items) { const [X, Z, k, r = 0, sd = 1] = it; if (Z < (C.near ?? 0.6) + 0.05) continue; const p = cvP(C, X, 0, Z), s = C.f / Z, l = ssVaultLight(X, 0.2, Z, t, { b });
        const lc = (c, a = 1) => col(mix(mix(mix(c, '#04060c', 0.45), mix(c, SS_LAMP, 0.5), clamp(l.lamp)), mix(c, SS_BLUE, 0.6), clamp(l.blue * 0.5)), a);
        const flat = fn => sGOnFloor(ctx, C, X, 0.003, Z, () => { ctx.rotate(r); fn(); });
        if (k === 'wrap') { contactShadow(ctx, p[0], p[1], s * 0.12, 0.3); flat(() => { ctx.fillStyle = lc('#e8e0c8'); smoothPath(ctx, [[-0.1, -0.06], [0.02, -0.09], [0.11, -0.04], [0.08, 0.07], [-0.04, 0.09], [-0.11, 0.03]], true, 0.5); ctx.fill();
            ctx.strokeStyle = lc('#9a9078', 0.7); ctx.lineWidth = 0.006; ctx.beginPath(); ctx.moveTo(-0.07, -0.03); ctx.lineTo(0.05, 0.04); ctx.moveTo(-0.02, -0.07); ctx.lineTo(0.0, 0.06); ctx.stroke(); }); }
        if (k === 'news') flat(() => { ctx.fillStyle = lc('#d8d2c0'); ctx.fillRect(-0.2, -0.14, 0.4, 0.28); ctx.fillStyle = lc('#c8c0ac'); ctx.fillRect(-0.2, -0.14, 0.2, 0.28);
            ctx.fillStyle = lc('#3a3a3a', 0.8); ctx.fillRect(-0.18, -0.12, 0.17, 0.035); ctx.fillStyle = lc('#5a5a5a', 0.45); for (let i = 0; i < 9; i++) { ctx.fillRect(-0.18, -0.07 + i * 0.022, 0.07, 0.008); ctx.fillRect(-0.09, -0.07 + i * 0.022, 0.07, 0.008); ctx.fillRect(0.02, -0.12 + i * 0.026, 0.16, 0.009); } });
        if (k === 'mug') { contactShadow(ctx, p[0], p[1], s * 0.07, 0.5); sGMug(ctx, p[0], p[1] - 40 * s * 0.0011, s * 0.0011, 0, { x: 0.3, key: lc('#ffe0b8'), amb: '#141828' }, { fill: sd > 0 ? 0.3 : 0, view: clamp(C.Y / Z * 1.2, 0.15, 0.7), handle: sd }); }
        if (k === 'cup') { contactShadow(ctx, p[0], p[1], s * 0.05, 0.5); ctx.fillStyle = lc('#e8e0cc'); ctx.beginPath(); ctx.moveTo(p[0] - s * 0.032, p[1] - s * 0.085); ctx.lineTo(p[0] + s * 0.032, p[1] - s * 0.085); ctx.lineTo(p[0] + s * 0.024, p[1]); ctx.lineTo(p[0] - s * 0.024, p[1]); ctx.closePath(); ctx.fill();
            ctx.fillStyle = lc('#bfb7a2'); ctx.beginPath(); ctx.ellipse(p[0], p[1] - s * 0.085, s * 0.032, s * 0.032 * clamp(C.Y / Z, 0.1, 0.8), 0, 0, TAU); ctx.fill(); }
        if (k === 'coats') { contactShadow(ctx, p[0], p[1], s * 0.45, 0.55); ctx.fillStyle = lc('#3a3a46'); smoothPath(ctx, [[p[0] - s * 0.42, p[1]], [p[0] - s * 0.3, p[1] - s * 0.14], [p[0] + s * 0.05, p[1] - s * 0.18], [p[0] + s * 0.4, p[1] - s * 0.09], [p[0] + s * 0.44, p[1]]], true, 0.6); ctx.fill();
            ctx.fillStyle = lc('#6a4a2e'); smoothPath(ctx, [[p[0] - s * 0.2, p[1] - s * 0.06], [p[0] - s * 0.1, p[1] - s * 0.2], [p[0] + s * 0.2, p[1] - s * 0.22], [p[0] + s * 0.3, p[1] - s * 0.1], [p[0] + s * 0.1, p[1] - s * 0.04]], true, 0.6); ctx.fill();
            ctx.strokeStyle = lc('#22222a'); ctx.lineWidth = s * 0.01; ctx.beginPath(); ctx.moveTo(p[0] - s * 0.3, p[1] - s * 0.1); ctx.quadraticCurveTo(p[0] - s * 0.1, p[1] - s * 0.03, p[0] + s * 0.1, p[1] - s * 0.08); ctx.stroke(); }
        if (k === 'lid') { contactShadow(ctx, p[0], p[1], s * 0.05, 0.4); ctx.fillStyle = lc('#d8ccb4'); ctx.beginPath(); ctx.ellipse(p[0], p[1] - s * 0.02, s * 0.04, s * 0.04 * clamp(C.Y / Z, 0.1, 0.8), 0, 0, TAU); ctx.fill(); ctx.fillRect(p[0] - s * 0.04, p[1] - s * 0.02, s * 0.08, s * 0.02); }
        if (k === 'butt') { ctx.fillStyle = lc('#e8e0d0'); ctx.fillRect(p[0] - s * 0.012, p[1] - s * 0.004, s * 0.024, s * 0.006); ctx.fillStyle = lc('#c88a40'); ctx.fillRect(p[0] + s * 0.006, p[1] - s * 0.004, s * 0.008, s * 0.006); }
    }
}
const SG_LITTER = [[0.15, 1.75, 'wrap', 0.4], [0.62, 2.35, 'news', -0.3], [1.2, 3.1, 'cup'], [1.32, 3.05, 'cup'], [-0.1, 2.6, 'lid'], [0.35, 3.6, 'wrap', 1.1], [1.9, 2.0, 'mug', 0, -1], [-0.3, 1.5, 'butt'], [-0.2, 1.62, 'butt'],
    [1.0, 4.2, 'coats'], [-0.5, 3.3, 'wrap', 2.0], [-1.8, 3.9, 'news', 0.5], [-1.5, 1.9, 'cup'], [-1.6, 1.85, 'mug', 0, 1], [0.05, 4.0, 'cup']];

// Maj on her drawer by the right wall, turned to her left, the mug held in both hands in front of her (the far hand
// round it, the near hand's fingers on its other side); o.exAdd her face, o.nod lowers the mug a little, o.fill/ripple/
// steam the coffee. Returns {g, mug, s, MK, Lt, draw(ctx)}.
function sGMajFig(C, t, o = {}) {
    const PM = ssV3Cast('maj', t), LtM = sGLt(SG.maj[0], SG.maj[1], t, { x: -0.55, k: 1.0 }), nod = o.nod || 0;
    const exM = Object.assign({ yaw: -0.4, lookX: -0.5, lookY: 0.3, open: 0.9, fearBrow: 0, browIn: 0.1, pitch: 0.14, roll: 0.03, smile: 0.18, cheek: 0.15, browUp: 0.06, press: 0, lipQ: 0, jaw: 0.02,
        blink: hxBlink(t, 531, 2.9), breath: 0.35 + 0.15 * Math.sin(t * 2.2), sad: 0.12, still: true }, o.exAdd || {});
    const gM = sGSeat(C, SG.maj[0], SG.maj[1], PM, { bodyYaw: -0.4, ex: exM, trousers: '#4a3a2a', shoe: '#5a2a1a' });
    const sM = gM.s, sLm = gM.sock(-1), sRm = gM.sock(1), MK = 2.1;
    const mug = [lerp(sLm[0], sRm[0], 0.5) - (o.mx ?? 250) * sM, Math.max(sLm[1], sRm[1]) + (o.my ?? 380) * sM + 12 * sM * nod], mrot = o.mrot ?? -0.05;
    const mugO = { sgMug: 1, fill: o.fill ?? 0.75, view: o.view ?? 0.5, handle: o.handle ?? 1, handleBehind: true, ripple: o.ripple || 0, steam: o.steam || 0, t, seed: 7 }, elM = [sLm[0] + 10 * sM, sLm[1] + 450 * sM];
    const holdL = cv2CupHold(null, mug[0], mug[1], sM * MK, mrot, -1, PM, LtM, { geom: true, elbow: elM, size: 1 / MK, cup: mugO });
    const elM2 = [sRm[0] + 40 * sM, sRm[1] + 460 * sM], holdR = cv2CupHold(null, mug[0], mug[1], sM * MK, mrot, 1, PM, LtM, { geom: true, elbow: elM2, size: 1 / MK, gripY: 0.08, cup: { sgSkip: 1 } });
    const hL = (c, over) => cv2CupHold(c, mug[0], mug[1], sM * MK, mrot, -1, PM, LtM, { elbow: elM, size: 1 / MK, cup: mugO, squeeze: 0.15, over }), hR = (c, over) => cv2CupHold(c, mug[0], mug[1], sM * MK, mrot, 1, PM, LtM, { elbow: elM2, size: 1 / MK, gripY: 0.08, cup: { sgSkip: 1 }, squeeze: 0.15, over });
    const inBase = fn => c => { const M = c.getTransform(); c.setTransform(CV2_BASE); fn(c, false); c.setTransform(M); };
    gM.fo.arms = { L: { w: holdL.wrist, elbow: elM, handFn: inBase(hL) }, R: { w: holdR.wrist, elbow: elM2, handFn: inBase(hR) } };
    return { g: gM, mug, s: sM, MK, Lt: LtM, P: PM, draw: c => { gM.draw(c, LtM, t, o.box); if (gM.lean) gM.inLean(c, () => { hL(c, true); hR(c, true); }); else { hL(c, true); hR(c, true); } } };
}
// ---------------------------------------------------------------- G2 · the thermos (30.000 – 31.136)
// A two-shot past Karin (the soft shape of her blanketed shoulder and head at the lower left, watching): the partner,
// on a drawer, pours coffee from the red thermos into the mug Maj holds out with both hands. He talks on the lead's
// phrase (30.0–30.9); the stream from 30.12 to 30.70, the level rising; Maj nods on the clap (30.457) and says thanks
// on 30.806. Karin's eyes go from the thermos to his face; nothing else of her moves.
shot2(30.0, 31.1364, (ctx, lt, t) => {
    const u = lt / 1.1364, hh = ssHand(t, 3, 41), BB = sABeam(t, 0.1), b = BB.b;
    const C = cvCam({ f: lerp(1660, 1740, easeInOut(u, 2)), cx: 540 + hh.x, hy: 640 + hh.y, X: 1.2, Y: 1.1 }); C.near = 0.6;
    sAVault(ctx, t, C, { ajar: 0.42 });
    sGLitter(ctx, C, t, SG_LITTER.filter(q => q[1] > 2.2));
    // the pour: the thermos tips from 30.04 to 30.14, pours to 30.70, rights itself by 30.84
    const tip = easeInOut(clamp((t - 30.03) / 0.13), 2) * (1 - easeInOut(clamp((t - 30.70) / 0.14), 2)), flow = clamp((t - 30.13) / 0.04) * (1 - clamp((t - 30.68) / 0.05)), lvl = t < 30.13 ? 0.1 : lerp(0.1, 0.78, smooth(clamp((t - 30.15) / 0.56)));
    const nod = ssGasp(t, 30.457, 0.07, 0.3), thx = ssGasp(t, 30.806, 0.06, 0.35), talkP = sGTalk(t, 'lead', 0.5, 29.9, 30.7), talkM = sGTalk(t, 'lead', 0.35, 30.78, 30.95);
    // V4: who looks where. Maj watches his face while he talks, drops her eyes to the mug for the pour (gM), looks up to
    // him again for the thanks; he glances up from the stream to her face on her nod (gU) and nods back to her thanks (nb)
    const gM = smooth(span(t, 30.06, 30.15)) * (1 - smooth(span(t, 30.66, 30.76))), gU = smooth(span(t, 30.41, 30.46)) * (1 - smooth(span(t, 30.55, 30.62))), nb = ssGasp(t, 30.87, 0.08, 0.3);
    const LM = sGLive(t, 71, { lag: sGTalk(t - 0.08, 'lead', 0.35, 30.78, 30.95) }), LP = sGLive(t, 72, { lag: sGTalk(t - 0.08, 'lead', 0.5, 29.9, 30.7) * (1 - 0.6 * flow) });
    const exMj = sGAddLive({ yaw: -0.4, roll: 0.03, lookX: lerp(-0.56, -0.44, gM), lookY: lerp(0.06, 0.4, gM) - 0.12 * nod, pitch: 0.12 + 0.06 * gM + 0.14 * nod - 0.04 * thx, smile: 0.18 + 0.25 * thx, cheek: 0.15 + 0.25 * thx, jaw: talkM + 0.02, browUp: 0.06 + 0.08 * (1 - gM) }, LM);
    const MJ = sGMajFig(C, t, { exAdd: exMj, nod, fill: lvl, ripple: flow, handle: 1 });
    // her weight: she leans a little toward the pour, holding the mug out, and settles back after it
    MJ.g.lean = -0.022 * gM + 0.008 * Math.sin(t * 0.8 + 2);
    const mug = MJ.g.lp(MJ.mug), sM = MJ.s, MK = MJ.MK;
    // ---- the partner (on a drawer, turned to Maj; the thermos in his right hand, the left on his knee)
    const PP = ssV3Cast('partner', t), LtP = sGLt(SG.partner[0], SG.partner[1], t, { x: -0.6, k: 1.0 });
    const fl2 = flow * (1 - gU);
    const exP = sGAddLive({ yaw: 0.36, lookX: 0.5 + 0.3 * fl2, lookY: 0.45 * fl2 + 0.12, pitch: 0.1 + 0.12 * tip + 0.09 * nb, roll: -0.03, jaw: talkP * (1 - 0.6 * flow) + 0.03, smile: 0.05 + 0.1 * nb, cheek: 0.06 * nb, open: 0.88, browDown: 0.05, browUp: 0.08 * talkP + 0.06 * gU, blink: hxBlink(t, 533, 3.3), still: true }, LP);
    const gP = sGSeat(C, SG.partner[0], SG.partner[1], PP, { bodyYaw: 0.42, ex: exP, trousers: '#384a66', shoe: '#2a1e16' });
    // his weight: he leans in over the pour and sits back up after it (the thermos is placed in his leaning frame)
    gP.lean = 0.035 * tip + 0.007 * Math.sin(t * 0.9 + 1);
    const sP = gP.s, sLp = gP.sock(-1), sRp = gP.sock(1), TK = 1.6;
    // the thermos (in cv2CupHold's frame, the hand over its middle): tipped from upright on his knee to the pour; his
    // far hand (on Maj's side) holds it, the near hand rests on his knee
    const rot = lerp(0.25, 2.05, tip), thY = 0.5, mo0 = sGThermosMouth(0, 0, sP * TK, rot, thY), target = [mug[0] - 4 * sM, mug[1] - 34 * sM * MK - 110 * sP];
    const rest = [sRp[0] + 120 * sP, sRp[1] + 520 * sP], th0 = [lerp(rest[0], target[0] - mo0.mouth[0], tip), lerp(rest[1], target[1] - mo0.mouth[1], tip)], th = gP.li(th0);
    const elP = [sRp[0] + 10 * sP, sRp[1] + 420 * sP], thO = { sgThermos: 1, thY };
    const holdP = cv2CupHold(null, th[0], th[1], sP * TK, rot, -1, PP, LtP, { geom: true, elbow: elP, size: 1.08 / TK, cup: thO });
    const kL = [gP.F[0] + gP.S.legs[-1].K[0] * sP, gP.fy + gP.S.legs[-1].K[1] * sP];
    gP.fo.arms = { R: { w: holdP.wrist, elbow: elP, handFn: (c) => { const M = c.getTransform(); c.setTransform(CV2_BASE); cv2CupHold(c, th[0], th[1], sP * TK, rot, -1, PP, LtP, { elbow: elP, size: 1.08 / TK, cup: thO, squeeze: 0.1 }); c.setTransform(M); } },
        L: { w: [kL[0] + 30 * sP, kL[1] - 120 * sP], elbow: [sLp[0] - 90 * sP, sLp[1] + 400 * sP], hand: { pose: 'drape', roll: -0.4, size: 1.08 } } };
    // ---- draw, back to front: Maj, the partner, the stream (from his thermos into her mug)
    sALit(ctx, 'g2mj', c => MJ.draw(c), { rims: [{ dx: 3, dy: 1, c: '#a8c0ff', a: 0.25 + 0.3 * b, blur: 1.5 }] });
    sALit(ctx, 'g2pt', c => gP.draw(c, LtP, t), { rims: [{ dx: 3, dy: 1, c: '#a8c0ff', a: 0.3 + 0.3 * b, blur: 1.5 }, { dx: -2, dy: 2, c: '#ffc890', a: 0.25, blur: 1.5 }] });
    if (flow > 0.01) { const m = gP.lp(sGThermosMouth(th[0], th[1], sP * TK, rot, thY).mouth), top = mug[1] - 30 * sM * MK + (1 - lvl) * 60 * sM * MK; sGStream(ctx, m[0] + 4, m[1] + 2, 40, 2600, top, 9 * sP, flow, t, 3); }
    sGLitter(ctx, C, t, SG_LITTER.filter(q => q[1] <= 2.2));
    const fp = (X, Y, Z, r, c, a) => { const p = cvP(C, X, Y, Z), s = C.f / Z; return { x: p[0], y: p[1], r: r * s, c, a }; };
    sAVaultFinish(ctx, t, C, { amb: '#5a5060', beaconK: 0.45, lamp: 0.9, lights: [fp(1.2, 0.85, 2.05, 0.8, '#ffd8b0', 0.75), fp(SG.partner[0], 1.15, SG.partner[1], 0.55, '#ffe0c0', 0.6), fp(SG.maj[0], 1.1, SG.maj[1], 0.5, '#ffe0c0', 0.6)] });
}, { post: { grade: 'rgba(70,50,30,0.12)', vig: 0.95 }, name: 'G2 the thermos: the partner pours for Maj, past Karin' });

// ---------------------------------------------------------------- G3 · the answer (31.136 – 32.500)
// The strings answer the lead: Maj, the full mug in both hands, steam rising, answers him (off screen left) on the
// strings' phrase; a nod on 31.364, a short breath of a laugh on 31.818 (the shoulders, the eyes); Elin beside her on
// the floor, his leather jacket over her shoulders, listens with a small tired smile and pulls the jacket closed
// (32.05).
function sGElin(ctx, C, t, o = {}) {
    const PE = ssV3Cast('elin', t), Lt = sGLt(SG.elin[0], SG.elin[1], t, { x: -0.5, k: 1.0 }), c = o.close ?? 1;
    const ex = Object.assign({ yaw: -0.36, lookX: -0.55, lookY: 0.05, pitch: 0.08, roll: -0.04, open: 0.78, smile: 0.12, cheek: 0.1, sad: 0.2, browIn: 0.15, blink: hxBlink(t, 541, 3.4), breath: 0.3 + 0.12 * Math.sin(t * 1.7), still: true }, o.ex || {});
    const jk = { close: c, col: '#5e3a22' };
    if (typeof sFSitter === 'function' && typeof sFJacketDrape === 'function')
        return sALit(ctx, o.key || 'gel', cc => sFSitter(cc, C, SG.elin[0], SG.elin[1], PE, ex, Lt, t, { arms: 'lapels', close: c, jacket: jk }), { rims: [{ dx: 3, dy: 1, c: '#a8c0ff', a: 0.3, blur: 1.5 }] });
    return sALit(ctx, o.key || 'gel', cc => sAFloorSitter(cc, C, SG.elin[0], SG.elin[1], PE, ex, Lt, t, { seat: 0.72, arms: 'hug', grip: 0.5, shawl: 760, blanket: { col: '#5e3a22', stripe: null, seed: 4 }, pants: '#3a3240', shoe: '#2a1a10', jacket: '#c8902c', sleeve: '#5e3a22' }));
}
shot2(31.1364, 32.5, (ctx, lt, t) => {
    const u = lt / 1.3636, hh = ssHand(t, 3, 43), b = sABeam(t, 0.1).b;
    const C = cvCam({ f: lerp(3300, 3420, easeInOut(u, 2)), cx: 540 + hh.x, hy: 610 + hh.y, X: 1.54, Y: 1.12 }); C.near = 0.6;
    sAVault(ctx, t, C, { ajar: 0.42 });
    sGLitter(ctx, C, t, SG_LITTER.filter(q => q[1] > 2.5));
    const nod = ssGasp(t, 31.364, 0.07, 0.3), laugh = ssGasp(t, 31.818, 0.05, 0.45), talk = sGTalk(t, 'strings_lead', 0.45, 31.1, 32.7), close = lerp(0.55, 1, easeInOut(clamp((t - 31.98) / 0.22), 2));
    // V4: Maj talks to him (off left) and holds his eyes; with the laugh her eyes go to Elin (eL), who is already
    // looking at her, and come back to him; a moment's look down into the mug before the last phrase (dn). Elin
    // listens: small nods with Maj's stresses (the clap at 32.271), her lips parting with the laugh, the jacket closed
    const eL = smooth(span(t, 31.86, 31.93)) * (1 - smooth(span(t, 32.1, 32.18))), dn = smooth(span(t, 32.2, 32.26)) * (1 - smooth(span(t, 32.36, 32.42))), en = ssGasp(t, 32.271, 0.08, 0.32);
    const LM = sGLive(t, 73, { lag: sGTalk(t - 0.08, 'strings_lead', 0.45, 31.1, 32.7) }), LE = sGLive(t, 74, { k: 0.8 });
    // Elin (further back, right), then Maj
    sGElin(ctx, C, t, { key: 'g3el', close, ex: sGAddLive({ yaw: -0.36, smile: 0.12 + 0.12 * laugh + 0.06 * eL, cheek: 0.1 + 0.15 * laugh, lookX: -0.6, lookY: 0.12 - 0.05 * laugh, open: 0.76 - 0.06 * laugh, jaw: 0.03 * laugh, pitch: 0.08 + 0.04 * (close - 0.55) + 0.07 * en, roll: -0.04 - 0.03 * eL, blink: hxBlink(t, 541, 3.4) }, LE) });
    const MJ = sGMajFig(C, t, { exAdd: sGAddLive({ yaw: -0.38 + 0.1 * eL, roll: 0.03, lookX: lerp(-0.62, 0.5, eL), lookY: 0.05 + 0.04 * eL + 0.32 * dn, pitch: 0.06 + 0.12 * nod - 0.05 * laugh + 0.04 * dn, smile: 0.22 + 0.35 * laugh, cheek: 0.2 + 0.35 * laugh, open: 0.9 - 0.25 * laugh - 0.1 * dn, jaw: talk + 0.06 * laugh, browUp: 0.1 + 0.15 * talk, shoulders: 0.25 * laugh }, LM), nod: nod + 0.4 * laugh, fill: 0.74, steam: 0.9, mx: 230, my: 360 });
    // her weight: back a little with the laugh, forward again into the last phrase
    MJ.g.lean = 0.025 * smooth(span(t, 31.82, 31.95)) * (1 - smooth(span(t, 32.15, 32.45))) + 0.007 * Math.sin(t * 0.85 + 0.5);
    sALit(ctx, 'g3mj', c => MJ.draw(c), { rims: [{ dx: 3, dy: 1, c: '#a8c0ff', a: 0.25 + 0.3 * b, blur: 1.5 }] });
    const fp = (X, Y, Z, r, c, a) => { const p = cvP(C, X, Y, Z), s = C.f / Z; return { x: p[0], y: p[1], r: r * s, c, a }; };
    sAVaultFinish(ctx, t, C, { amb: '#5a5060', beaconK: 0.35, lamp: 0.9, lights: [fp(SG.maj[0], 1.05, SG.maj[1], 0.45, '#ffe0c0', 0.6), fp(SG.elin[0], 0.7, SG.elin[1], 0.45, '#ffe0c0', 0.5), fp(SG.maj[0] - 0.2, 0.8, SG.maj[1] - 0.2, 0.3, '#ffd8a8', 0.5)] });
}, { post: { grade: 'rgba(70,50,30,0.12)', vig: 0.95 }, name: 'G3 the answer: Maj talks, the mug in both hands; Elin in the jacket listens' });

// ---------------------------------------------------------------- G4 · the card game (32.500 – 33.636)
// Under the caged lamp: Sven and the gunman on drawers either side of a table of two stacked drawers. His submachine
// gun lies on the table by his elbow the whole time. Sven raises a card (32.6) and slaps it down on the Fmaj7 downbeat
// (32.727): the matches jump, the gunman's brows go up, a half smile; on the clap (33.180) the gunman flicks his
// lighter and holds the flame to Sven's cigarette, the flame lights both faces; Sven draws, the tip glows (33.3),
// smoke. Kicks: the gunman taps his cards on the table (33.0, 33.4). No hostility, no warmth either.
function sGFan(ctx, x, y, h, rot, n, spread, Lt, o = {}) {
    for (let i = 0; i < n; i++) { const a = rot + (i - (n - 1) / 2) * spread; sGCard(ctx, x + Math.sin(a) * h * 0.38, y - Math.cos(a) * h * 0.38, h, a, !!o.up, o.ranks ? o.ranks[i] : 'K', o.suits ? o.suits[i] : '♠', Lt, { sy: o.sy, dim: o.dim ?? 0.25 }); }
}
function sGCig(ctx, x, y, s, rot, k, t, o = {}) {   // a cigarette from (x, y) (the lips) along rot, length in s units; k: the tip's glow
    const L = 150 * s, w = 13 * s; ctx.save(); ctx.translate(x, y); ctx.rotate(rot);
    ctx.fillStyle = '#f2ede2'; ctx.fillRect(0, -w / 2, L, w); ctx.fillStyle = '#c8823c'; ctx.fillRect(0, -w / 2, L * 0.28, w);
    ctx.fillStyle = 'rgba(0,0,0,0.18)'; ctx.fillRect(0, w * 0.15, L, w * 0.35);
    if (o.lit) { ctx.fillStyle = '#5a4a40'; ctx.fillRect(L - w * 0.4, -w / 2, w * 0.6, w); ctx.fillStyle = rg(ctx, L + w * 0.1, 0, 0, w * 2.2, [[0, col('#ffd080', 0.9 * k)], [0.4, col('#ff6020', 0.6 * k)], [1, col('#ff4010', 0)]]); ctx.beginPath(); ctx.arc(L + w * 0.1, 0, w * 2.2, 0, TAU); ctx.fill(); }
    ctx.restore();
    return [x + Math.cos(rot) * L, y + Math.sin(rot) * L];
}
function sGSmoke(ctx, x, y, s, k, t, t0, seed = 1) {   // a thin rising ribbon of smoke from (x, y), born at t0
    if (k < 0.01 || t < t0) return; const age = t - t0, n = 18; ctx.save(); ctx.lineCap = 'round';
    for (let pass = 0; pass < 2; pass++) { ctx.beginPath(); for (let i = 0; i <= n; i++) { const u = i / n, hgt = Math.min(age * 260, 420) * u * s * 2.4, sw = Math.sin(u * 5 + t * 2.2 + seed) * 22 * s * u + noise1(t * 0.8 + u * 3, seed) * 30 * s * u;
            const px = x + sw, py = y - hgt; i ? ctx.lineTo(px, py) : ctx.moveTo(px, py); }
        ctx.strokeStyle = `rgba(220,214,226,${(pass ? 0.18 : 0.08) * k})`; ctx.lineWidth = (pass ? 5 : 16) * s * 2; ctx.stroke(); }
    ctx.restore();
}
function sGLighter(ctx, x, y, s, rot, flame, t, o = {}) {   // a steel petrol lighter, the lid open; flame 0..1
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot); const w = 40 * s, h = 62 * s;
    ctx.fillStyle = lg(ctx, -w / 2, 0, w / 2, 0, [[0, '#5a5e64'], [0.35, '#d8dce2'], [0.6, '#9aa0a8'], [1, '#3a3e44']]); ctx.beginPath(); ctx.roundRect(-w / 2, -h, w, h, 6 * s); ctx.fill(); ctx.strokeStyle = 'rgba(10,10,12,0.6)'; ctx.lineWidth = 1.5; ctx.stroke();
    if (o.open) { ctx.fillStyle = lg(ctx, -w / 2, 0, w / 2, 0, [[0, '#4a4e54'], [0.5, '#c8ccd2'], [1, '#3a3e44']]); ctx.beginPath(); ctx.roundRect(w * 0.4, -h - 34 * s, w * 0.9, 34 * s, 5 * s); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#6a6e74'; ctx.fillRect(-w * 0.32, -h - 18 * s, w * 0.64, 18 * s); ctx.fillStyle = '#1a1a1c'; for (let i = 0; i < 3; i++) ctx.fillRect(-w * 0.26 + i * w * 0.2, -h - 15 * s, w * 0.1, 10 * s); }
    ctx.restore();
    if (flame > 0.01) { const fx = x + Math.sin(rot) * (h + 22 * s), fy = y - Math.cos(rot) * (h + 22 * s), fl = 1 + 0.12 * noise1(t * 22, 3), fh = 70 * s * flame * fl;
        ctx.save(); ctx.globalCompositeOperation = 'screen'; ctx.fillStyle = rg(ctx, fx, fy - fh * 0.3, 0, fh * 2.6, [[0, col('#ffd890', 0.5 * flame)], [0.4, col('#ff9a40', 0.18 * flame)], [1, 'rgba(255,120,40,0)']]); ctx.beginPath(); ctx.arc(fx, fy - fh * 0.3, fh * 2.6, 0, TAU); ctx.fill(); ctx.restore();
        ctx.fillStyle = lg(ctx, fx, fy, fx, fy - fh, [[0, col('#5a8aff', 0.8 * flame)], [0.2, col('#ffe8b0', 0.95 * flame)], [0.6, col('#ffb040', 0.9 * flame)], [1, col('#ff7020', 0)]]);
        ctx.beginPath(); ctx.moveTo(fx - fh * 0.16, fy); ctx.quadraticCurveTo(fx - fh * 0.2, fy - fh * 0.55, fx + fh * 0.05 * noise1(t * 17, 5), fy - fh); ctx.quadraticCurveTo(fx + fh * 0.2, fy - fh * 0.55, fx + fh * 0.16, fy); ctx.closePath(); ctx.fill();
        return [fx, fy - fh * 0.5]; }
    return null;
}
function sGQ(c, q) {   // an arm's wrist and elbow (handFn's local frame) in the shot's space, the hand's rotation there
    const M = c.getTransform(), I = CV2_BASE.inverse(), tp = p => { const d = I.transformPoint(M.transformPoint(new DOMPoint(p[0], p[1]))); return [d.x, d.y]; };
    const w = tp([q.wx, q.wy]), e = tp(q.el), dx = w[0] - e[0], dy = w[1] - e[1], l = Math.hypot(dx, dy) || 1;
    return { w, e, fx: dx / l, fy: dy / l, rot: Math.atan2(dy, dx) + Math.PI / 2 };
}
shot2(32.5, 33.6364, (ctx, lt, t) => {
    const u = lt / 1.1364, hh = ssHand(t, 3, 47), b = sABeam(t, 0.1).b, TX = SG.table[0], TZ = SG.table[1], top = 0.6;
    const C = cvCam({ f: lerp(2300, 2380, easeInOut(u, 2)), cx: 540 + hh.x, hy: 330 + hh.y, X: TX + 0.02, Y: 1.7 }); C.near = 0.6;
    sAVault(ctx, t, C, { ajar: 0.42 });
    sGLitter(ctx, C, t, SG_LITTER.filter(q => q[1] > 3.2));
    // ---- the beats: the card up (32.5 – 32.64), slapped down on the Fmaj7 downbeat (32.727); the gunman takes up his
    // lighter (32.9), offers it (– 33.15), flicks it on the clap (33.18), Sven leans in, draws (33.28), sits back
    const raise = smooth(span(t, 32.5, 32.64)), down = t >= 32.727 ? 1 : 0, slap = ssGasp(t, 32.727, 0.02, 0.25);
    const jump = t > 32.727 ? Math.max(0, Math.sin(Math.min(1, (t - 32.727) / 0.16) * Math.PI)) * Math.exp(-(t - 32.727) * 4) : 0;
    const take = smooth(span(t, 32.88, 32.97)), reach = smooth(span(t, 32.96, 33.15)) * (1 - smooth(span(t, 33.47, 33.62)));
    const lean = smooth(span(t, 33.02, 33.18)) * (1 - smooth(span(t, 33.42, 33.6)));
    const lidOpen = t >= 33.12 && t < 33.47, flame = t >= 33.18 ? 1 - smooth(span(t, 33.43, 33.47)) : 0, drawK = ssGasp(t, 33.28, 0.12, 0.35), lit = t > 33.3;
    const tap = ssPulse('kick', t, 0.08, 0.01), held = take > 0.5;
    // ---- the table: two drawers stood on end, a third laid across as the top (the caged lamp right above it)
    const pT = (dx, dz, y = top) => cvP(C, TX + dx, y, TZ + dz);
    const PS = ssV3Cast('sven', t), PG = ssV3Cast('gunmanShirt', t), LtS = sGLt(SG.sven[0], SG.sven[1], t, { x: 0.55, k: 1.0 }), LtG = sGLt(SG.gunman[0], SG.gunman[1], t, { x: -0.4, k: 1.0 });
    // V4: the talk across the table. After the slap Sven looks up at him and says something short (sw: two syllables on
    // the offbeats), the gunman meets his eyes (mG) with the half smile, answers with a word as he takes the lighter
    // (gw); both watch the flame; Sven, drawing, lifts his eyes to him and gives a small nod of thanks (sn, 33.45), and
    // the gunman holds the look a moment before his eyes go back down to his cards
    const sU = smooth(span(t, 32.76, 32.81)) * (1 - smooth(span(t, 32.95, 33.0))), sw = 0.32 * ssGasp(t, 32.8, 0.035, 0.11) + 0.24 * ssGasp(t, 32.9, 0.03, 0.1);
    const mG = smooth(span(t, 32.75, 32.8)) * (1 - smooth(span(t, 32.86, 32.9))), gw = 0.28 * ssGasp(t, 32.98, 0.035, 0.12);
    const sU2 = smooth(span(t, 33.38, 33.44)), sn = ssGasp(t, 33.46, 0.07, 0.28), mG2 = smooth(span(t, 33.4, 33.46)) * (1 - smooth(span(t, 33.56, 33.62)));
    const LS = sGLive(t, 75, { lag: 0.4 * ssGasp(t - 0.06, 32.8, 0.035, 0.2) }), LG = sGLive(t, 76, { lag: 0.5 * ssGasp(t - 0.06, 32.98, 0.035, 0.18) });
    const exS = sGAddLive({ yaw: 0.5, lookX: 0.5 - 0.3 * raise * (1 - down) - 0.1 * lean + 0.12 * Math.max(sU, sU2), lookY: lerp(0.4 + 0.3 * lean, 0.05, Math.max(sU, sU2 * (1 - 0.5 * lean))), pitch: 0.14 + 0.06 * raise * (1 - down) + 0.05 * lean - 0.04 * sU + 0.08 * sn, roll: 0.02, smile: 0.05 + 0.2 * slap + 0.14 * down * (1 - lean), cheek: 0.08 + 0.14 * down,
        browUp: 0.12 * raise * (1 - down) + 0.1 * sU, jaw: sw, press: 0.3 * lit, open: 0.86 - 0.2 * drawK, blink: hxBlink(t, 551, 3.3), still: true }, LS, { breath: 0.4 * drawK });
    const exG = sGAddLive({ yaw: -0.5, lookX: -0.5 + 0.1 * reach - 0.08 * Math.max(mG, mG2), lookY: lerp(0.5 - 0.3 * slap - 0.1 * reach, 0.02, Math.max(mG, mG2)), pitch: 0.14 - 0.04 * mG, roll: -0.02, browUp: 0.1 + 0.35 * slap, browDown: 0.08, smile: 0.06 + 0.16 * down * (1 - reach) + 0.06 * mG2, cheek: 0.05 + 0.1 * down * (1 - reach),
        jaw: gw, open: 0.84, blink: hxBlink(t, 553, 3.7), still: true }, LG);
    const gS = sGSeat(C, SG.sven[0], SG.sven[1] + 0.02, PS, { bodyYaw: 0.5, ex: exS, trousers: '#3a3b42', shoe: '#2a1a10' });
    const gG = sGSeat(C, SG.gunman[0], SG.gunman[1] + 0.02, PG, { bodyYaw: -0.5, ex: exG, trousers: '#46352a', shoe: '#2a1a10' });
    gS.lean = 0.1 * lean + 0.008 * Math.sin(t * 0.9 + 0.3) - 0.015 * slap; gG.lean = -0.05 * reach + 0.007 * Math.sin(t * 0.75 + 2.1) + 0.012 * slap;
    const sS = gS.s, sG = gG.s;
    // Sven's cigarette, unlit in his lips (in his leaning frame), its tip in the shot
    const mouth0 = [gS.F[0] + 70 * sS, gS.fy + 165 * sS], cr0 = 0.22, tip0 = [mouth0[0] + Math.cos(cr0) * 150 * sS, mouth0[1] + Math.sin(cr0) * 150 * sS], cigTip = gS.lp(tip0);
    // ---- the hands' places (shot space). Sven's playing hand: at his chest with the card, up beside his head, slapped flat
    // on the pile. The gunman's far hand: on the table by the gun, on the lighter, then up under the cigarette's tip.
    const LH = 1.7;   // the lighter's scale (a petrol lighter is ~57 mm: two thirds of a palm)
    const fdir = r => [Math.sin(r), -Math.cos(r)], fistC = (w, r, s) => { const d = fdir(r); return [w[0] + d[0] * 128 * s, w[1] + d[1] * 128 * s]; };
    const rOffer = -Math.PI / 2 + 0.25, dO = fdir(rOffer), lightPt = pT(0.16, -0.14);
    // the flame's upper half wraps the tip: the lighter's base 215 (x LH/1.7) under it, the fist 60 under the base
    // (the lighter tilted toward him, so the fist stays clear of his chest: base = tip - 215 u, fist = base - 60 u)
    const LR = -0.28, uL = [Math.sin(LR), -Math.cos(LR)], fcO = [cigTip[0] - uL[0] * (215 * LH / 1.7 + 60) * sG, cigTip[1] - uL[1] * (215 * LH / 1.7 + 60) * sG];
    const wOffer = [fcO[0] - dO[0] * 128 * sG, fcO[1] - dO[1] * 128 * sG];
    const dT = fdir(-Math.PI / 2 - 0.1), wTake = [lightPt[0] - dT[0] * 128 * sG, lightPt[1] + 10 * sG - dT[1] * 128 * sG];
    const wRest = pT(0.25, -0.05);
    const gHand = take < 1 ? [lerp(wRest[0], wTake[0], take), lerp(wRest[1], wTake[1], take)] : [lerp(wTake[0], wOffer[0], reach), lerp(wTake[1], wOffer[1], reach)];
    const sPile = pT(-0.2, -0.09);
    // ---- the drawers they sit on, the table, what lies on it
    gS.box(ctx, t, { w: 0.42, num: '231' }); gG.box(ctx, t, { w: 0.42, num: '186' });
    sGBox(ctx, C, TX, TZ, 0.44, 0.4, 0.3, t, { pullY: 0.35 }); sGBox(ctx, C, TX, TZ, 0.5, 0.44, top, t, { noShadow: true, pullY: 0.25, num: '209' });
    sGOnFloor(ctx, C, TX, top + 0.002, TZ, () => { const Lt = { amb: '#2a2430', key: '#ffe0b8' };
        ctx.strokeStyle = 'rgba(200,210,205,0.18)'; ctx.lineWidth = 0.002; for (let i = 0; i < 6; i++) { ctx.beginPath(); ctx.moveTo(-0.21 + i * 0.07, -0.2); ctx.lineTo(-0.18 + i * 0.07, 0.19); ctx.stroke(); }
        ctx.strokeStyle = 'rgba(80,46,20,0.45)'; ctx.lineWidth = 0.005; ctx.beginPath(); ctx.ellipse(-0.15, 0.13, 0.035, 0.035, 0, 0, TAU); ctx.stroke(); ctx.beginPath(); ctx.ellipse(0.1, 0.16, 0.035, 0.035, 0, 0, TAU); ctx.stroke();
        ctx.save(); ctx.scale(1, -1);   // card space: up = away from the lens
        sGCard(ctx, -0.06, 0.06, 0.09, 0.3, true, 'Q', '♣', Lt, {}); sGCard(ctx, -0.09, 0.04, 0.09, -0.2, true, '3', '♦', Lt, {});
        if (down) sGCard(ctx, -0.08, 0.07 - 0.004 * jump, 0.09, 0.12 + 0.05 * jump, true, '7', '♥', Lt, {});
        sGCard(ctx, -0.17, -0.08, 0.09, 1.4, false, '', '', Lt, {}); sGCard(ctx, -0.172, -0.077, 0.09, 1.42, false, '', '', Lt, {}); sGCard(ctx, -0.174, -0.074, 0.09, 1.43, false, '', '', Lt, {});
        for (let i = 0; i < 9; i++) { const R = rngFrom(900 + i), x = (i < 4 ? -0.05 : 0.03) + R() * 0.06, y = (i < 4 ? 0.15 : 0.12) + R() * 0.05, j = jump * 0.012 * R(); ctx.strokeStyle = '#e8d8a8'; ctx.lineWidth = 0.004; ctx.beginPath(); ctx.moveTo(x, y + j); ctx.lineTo(x + Math.cos(R() * 6) * 0.04, y + j + Math.sin(R() * 6) * 0.04); ctx.stroke();
            ctx.fillStyle = '#b8302a'; ctx.beginPath(); ctx.arc(x, y + j, 0.004, 0, TAU); ctx.fill(); }
        ctx.restore();
        // the gun lying on its side on his half, the muzzle to the wall; its thickness a darker copy toward the lens
        const gun = (dy, f) => { ctx.save(); ctx.translate(0.07, 0.04 + dy); ctx.scale(1, -1); ctx.rotate(-0.7); if (f) ctx.filter = f; ssGun(ctx, 0, 0, 0.0058, 0, { x: -0.3, key: '#ffe0c0', amb: '#141418' }, {}); ctx.restore(); };
        ctx.save(); ctx.filter = 'blur(0.012px)'; ctx.fillStyle = 'rgba(8,8,12,0.4)'; ctx.translate(0.09, 0.03); ctx.rotate(0.7); ctx.beginPath(); ctx.ellipse(0, 0, 0.28, 0.045, 0, 0, TAU); ctx.fill(); ctx.restore();
        gun(-0.016, 'brightness(0.35)'); gun(0, null);
        // the lighter on the table until he takes it up
        if (!held) { ctx.save(); ctx.translate(0.16, -0.14); ctx.rotate(0.5); ctx.fillStyle = 'rgba(0,0,0,0.35)'; ctx.fillRect(-0.017, -0.026, 0.04, 0.06); ctx.fillStyle = lg(ctx, -0.02, 0, 0.02, 0, [[0, '#5a5e64'], [0.4, '#d8dce2'], [1, '#3a3e44']]); ctx.fillRect(-0.019, -0.029, 0.038, 0.058); ctx.restore(); }
        // the hands' soft shadows on the top
        ctx.fillStyle = 'rgba(10,8,12,0.3)'; ctx.filter = 'blur(0.01px)';
        if (down) { ctx.beginPath(); ctx.ellipse(-0.13, -0.1, 0.08, 0.04, 0, 0, TAU); ctx.fill(); }
        ctx.globalAlpha = 1 - clamp(reach * 2); ctx.beginPath(); ctx.ellipse(0.18, -0.06, 0.08, 0.04, 0, 0, TAU); ctx.fill(); ctx.filter = 'none'; ctx.globalAlpha = 1; });
    // the tin-lid ashtray (Sven's corner) and a mug at the back
    { const s = C.f / TZ, a = pT(-0.17, -0.16); ctx.fillStyle = '#4a4e52'; ctx.beginPath(); ctx.ellipse(a[0], a[1], 0.06 * s, 0.06 * s * 0.3, 0, 0, TAU); ctx.fill(); ctx.fillStyle = '#26262a'; ctx.beginPath(); ctx.ellipse(a[0], a[1] - 1, 0.047 * s, 0.047 * s * 0.27, 0, 0, TAU); ctx.fill();
      for (let i = 0; i < 4; i++) { ctx.fillStyle = '#e8e0d0'; ctx.fillRect(a[0] - 0.035 * s + i * 0.018 * s, a[1] - 0.006 * s - jump * 3, 0.016 * s, 0.005 * s); }
      const m = pT(-0.11, 0.15); contactShadow(ctx, m[0], m[1], 0.06 * s, 0.5); sGMug(ctx, m[0], m[1] - jump * 2, s * 0.0011, 0, { x: -0.3, key: '#ffe0b8', amb: '#201c28' }, { fill: 0.3, view: 0.3, handle: -1 }); }
    // ---- Sven. Near hand (L): his cards, a fist at his chest; far hand (R): plays
    const fl = flame > 0.01 ? { key: col(mix('#ffd4a4', '#ffb060', 0.5 * flame)), k: 1 + 0.25 * flame } : {};
    { const s = sS, sL = gS.sock(-1), sR = gS.sock(1), rF = 1.2;
      const wL = [sL[0] + 200 * s, sL[1] + 420 * s + 3 * s * Math.sin(t * 1.6)], eL = [sL[0] - 10 * s, sL[1] + 540 * s];
      const wPre = [sR[0] + 120 * s, sR[1] + 400 * s], wUp = [sR[0] + 170 * s, sR[1] - 40 * s], wDn = gS.li(sPile);
      const wR = down ? wDn : [lerp(wPre[0], wUp[0], raise), lerp(wPre[1], wUp[1], raise)];
      const eR = down ? [sR[0] + 150 * s, sR[1] + 380 * s] : [lerp(sR[0] + 60 * s, sR[0] + 230 * s, raise), lerp(sR[1] + 540 * s, sR[1] + 330 * s, raise)];
      gS.fo.arms = {
          L: { w: wL, elbow: eL, handFn: (c, q0) => { const M = c.getTransform(); c.setTransform(CV2_BASE); const fc = fistC(wL, rF, s);
              sGFan(c, fc[0], fc[1] - 20 * s, 165 * s, rF - Math.PI / 2, 5, 0.22, LtS, {}); cvHand2(c, wL[0], wL[1], s, rF, 1, PS.skin, LtS, { pose: 'fist', roll: 0.6, size: 1.08 }); c.setTransform(M); } },
          R: { w: wR, elbow: eR, handFn: (c, q0) => { const q = sGQ(c, q0), M = c.getTransform(); c.setTransform(CV2_BASE);
              if (down) cvHand2(c, wR[0], wR[1], s, Math.PI / 2 + 0.1, 1, PS.skin, LtS, { pose: 'flat', roll: -1.1, size: 1.08 });
              else { const r = q.rot, d = fdir(r); sGCard(c, wR[0] + d[0] * 290 * s, wR[1] + d[1] * 290 * s, 165 * s, r, true, '7', '♥', LtS, { dim: 0.1 }); cvHand2(c, wR[0], wR[1], s, r, 1, PS.skin, LtS, { pose: 'pinch', roll: -0.5, size: 1.08 }); }
              c.setTransform(M); } } }; }
    // ---- the gunman. Near hand (R): his cards, tapped on the kicks; far hand (L): the table, the lighter, the flame
    let flamePt = null;
    { const s = sG, sL = gG.sock(-1), sR = gG.sock(1), rF = -1.2;
      const wR = [sR[0] - 200 * s, sR[1] + 420 * s - 5 * s * tap], eR = [sR[0] + 10 * s, sR[1] + 540 * s];
      const wL = gG.li(gHand), eL = [lerp(sL[0] - 130 * s, sL[0] - 110 * s, reach), lerp(sL[1] + 390 * s, sL[1] + 330 * s, reach)];
      const rL = held ? lerp(-Math.PI / 2 - 0.1, rOffer, reach) : -Math.PI / 2 - 0.3;
      gG.fo.arms = {
          R: { w: wR, elbow: eR, handFn: (c) => { const M = c.getTransform(); c.setTransform(CV2_BASE); const fc = fistC(wR, rF, s);
              sGFan(c, fc[0], fc[1] - 20 * s, 165 * s, rF + Math.PI / 2, 5, 0.22, LtG, {}); cvHand2(c, wR[0], wR[1], s, rF, -1, PG.skin, LtG, { pose: 'fist', roll: 0.6, size: 1.08 }); c.setTransform(M); } },
          L: { w: wL, elbow: eL, handFn: (c) => { const M = c.getTransform(); c.setTransform(CV2_BASE);
              if (held) { const fc = fistC(wL, rL, s), lr = LR * reach, k = (10 + 50 * reach) * s, lb = [fc[0] + Math.sin(lr) * k, fc[1] - Math.cos(lr) * k];
                  const fp = sGLighter(c, lb[0], lb[1], s * LH, lr, flame, t, { open: lidOpen }); if (fp) flamePt = gG.lp(fp);
                  cvHand2(c, wL[0], wL[1], s, rL, -1, PG.skin, LtG, { pose: 'fist', roll: 0.6, size: 1.08 }); }
              else cvHand2(c, wL[0], wL[1], s, rL, -1, PG.skin, LtG, { pose: 'drape', roll: 1.1, size: 1.08 });
              c.setTransform(M); } } }; }
    // ---- draw: Sven, his cigarette, the gunman (his arm reaches in front of Sven), the smoke
    sALit(ctx, 'g4sv', c => { gS.draw(c, Object.assign({}, LtS, fl), t, false); gS.inLean(c, () => sGCig(c, mouth0[0], mouth0[1], sS, cr0, lit ? 0.5 + 0.5 * drawK : 0, t, { lit })); }, { rims: [{ dx: -3, dy: 1, c: '#a8c0ff', a: 0.25 + 0.3 * b, blur: 1.5 }] });
    sALit(ctx, 'g4gm', c => gG.draw(c, Object.assign({}, LtG, fl), t, false), { rims: [{ dx: 3, dy: 1, c: '#a8c0ff', a: 0.25 + 0.3 * b, blur: 1.5 }] });
    if (lit) sGSmoke(ctx, cigTip[0], cigTip[1], sS, 0.9, t, 33.3, 5);
    const fp = (X, Y, Z, r, c, a) => { const p = cvP(C, X, Y, Z), s = C.f / Z; return { x: p[0], y: p[1], r: r * s, c, a }; };
    const lights = [fp(TX, 0.8, TZ - 0.1, 0.7, '#ffd8b0', 0.65), fp(SG.sven[0], 1.15, TZ, 0.4, '#ffe0c0', 0.5), fp(SG.gunman[0], 1.15, TZ, 0.4, '#ffe0c0', 0.5)];
    if (flame > 0.01 && flamePt) lights.push({ x: flamePt[0], y: flamePt[1], r: 330, c: '#ffb868', a: 0.9 * flame });
    sAVaultFinish(ctx, t, C, { amb: '#544a58', beaconK: 0.2, lamp: 1.0, lights });
}, { post: { grade: 'rgba(80,52,28,0.12)', vig: 0.95 }, name: 'G4 the card game: the slap, the light' });
// ---------------------------------------------------------------- G5 · the cup (33.636 – 34.545)
// Close on Karin, sitting up now, the blanket fallen loose round her shoulders (open at the front: her blouse, the
// chain). The partner's arm comes in from the right, a mug held out by its handle (33.64 – 33.86). Her eyes: the mug,
// up to him (33.88), the mug again; her hand lets go of the blanket and takes it, round the body, on the clap
// (34.093) - only then does he let go of the handle and draw back (34.15 – 34.45); her other hand comes up to it and
// she brings it in to her chest; a small nod (34.318). Guarded still: the brows never quite let go, no smile.
// the blanket hanging loose from the shoulders, open down the front: (x, yS) the shoulder line's middle, w the
// half-width, yB the bottom; o.slip lowers the right side (sliding off the shoulder)
function sGShawl(ctx, x, yS, w, yB, Lt, t, o = {}) {
    const c = o.col || '#585c66', st = o.stripe || '#c86a2a', lx = Lt.x ?? 0.5, br = (o.breath || 0) * w * 0.02, sl = (o.slip || 0) * w;
    const panel = (sd) => { const y0 = yS - br + (sd > 0 ? sl : 0), op = (o.open ?? 0.5) + (sd > 0 ? 0.06 : 0);
        return [[x + sd * 0.26 * w, y0 - 0.02 * w], [x + sd * 0.7 * w, y0 - 0.01 * w], [x + sd * 0.98 * w, y0 + 0.14 * w], [x + sd * 1.1 * w, y0 + 0.5 * w], [x + sd * 1.17 * w, y0 + 1.4 * w], [x + sd * 1.3 * w, yB],
            [x + sd * op * w, yB], [x + sd * op * 0.9 * w, y0 + 1.6 * w], [x + sd * 0.4 * w, y0 + 0.75 * w], [x + sd * 0.3 * w, y0 + 0.3 * w]]; };
    const fill = (pts, sd) => { ctx.save(); ctx.beginPath(); smoothPath(ctx, pts, true, 0.45); ctx.closePath();
        const lit = sd * lx > 0 ? 1 : 0; ctx.fillStyle = lg(ctx, x + sd * 0.3 * w, 0, x + sd * 1.3 * w, 0, [[0, col(mix(c, Lt.key || '#fff', (0.1 + 0.12 * lit) * (Lt.k ?? 1)))], [0.6, c], [1, col(_dk(c, 0.45 - 0.2 * lit))]]); ctx.fill();
        ctx.strokeStyle = col(_dk(c, 0.7), 0.55); ctx.lineWidth = Math.max(1.5, w * 0.012); ctx.stroke(); ctx.clip();
        // light on the shoulder, the fall into shadow, folds hanging from the shoulder, the wool's speckle
        ctx.fillStyle = lg(ctx, 0, yS, 0, yS + w * 0.7, [[0, col(mix(c, Lt.key || '#fff', 0.28 * (Lt.k ?? 1)), 0.55)], [1, col(c, 0)]]); ctx.fillRect(x - 3 * w, yS - w, 6 * w, 2 * w);
        ctx.fillStyle = lg(ctx, 0, yS + w, 0, yB, [[0, col(_dk(c, 0.6), 0)], [1, col(_dk(c, 0.6), 0.5)]]); ctx.fillRect(x - 3 * w, yS, 6 * w, yB - yS);
        const r = rngFrom((o.seed || 9) + sd * 7); ctx.lineCap = 'round';
        for (let k = 0; k < 5; k++) { const a = (k + 0.3 + r() * 0.4) / 5, sx = x + sd * lerp(0.45, 1.05, a) * w, sy = yS + w * (0.25 + r() * 0.25), ex = sx + sd * (0.12 + r() * 0.1) * w, ey = yB, mx = lerp(sx, ex, 0.5) + (r() - 0.5) * w * 0.12;
            ctx.strokeStyle = col(_dk(c, 0.55), 0.32); ctx.lineWidth = Math.max(1.5, w * 0.045); ctx.beginPath(); ctx.moveTo(sx, sy); ctx.quadraticCurveTo(mx, lerp(sy, ey, 0.5), ex, ey); ctx.stroke();
            ctx.strokeStyle = col(mix(c, Lt.key || '#fff', 0.3), 0.14); ctx.lineWidth = Math.max(1, w * 0.02); ctx.beginPath(); ctx.moveTo(sx + sd * w * 0.035, sy); ctx.quadraticCurveTo(mx + sd * w * 0.035, lerp(sy, ey, 0.5), ex + sd * w * 0.035, ey); ctx.stroke(); }
        const yy = yS + w * 2.5; for (const [dy, lw] of [[0, 0.045], [w * 0.09, 0.02]]) { ctx.strokeStyle = col(st, 0.75); ctx.lineWidth = Math.max(1.5, w * lw); ctx.beginPath(); ctx.moveTo(x - 1.5 * w, yy + dy); ctx.quadraticCurveTo(x, yy + dy + w * 0.1, x + 1.5 * w, yy + dy); ctx.stroke(); }
        ctx.fillStyle = col(_dk(c, 0.3), 0.2); for (let k = 0; k < 50; k++) ctx.fillRect(x + sd * r() * 1.3 * w, yS + r() * (yB - yS), Math.max(1, w * 0.02), Math.max(1, w * 0.012));
        ctx.restore();
        // the turned-over inner edge: the blanket's thickness, lit
        ctx.save(); ctx.lineCap = 'round'; ctx.strokeStyle = col(mix(c, Lt.key || '#fff', 0.22)); ctx.lineWidth = Math.max(2, w * 0.05); ctx.beginPath(); const e = pts.slice(6).concat([pts[0]]); smoothPath(ctx, e, false, 0.45); ctx.stroke();
        ctx.strokeStyle = col(_dk(c, 0.7), 0.5); ctx.lineWidth = Math.max(1, w * 0.012); ctx.stroke(); ctx.restore(); };
    // the lap: the blanket gathered across her knees, under both hanging sides
    ctx.save(); ctx.beginPath(); ctx.moveTo(x - 1.4 * w, yB + 10); ctx.lineTo(x - 1.25 * w, yS + 2.3 * w); ctx.quadraticCurveTo(x, yS + 2.05 * w, x + 1.25 * w, yS + 2.3 * w); ctx.lineTo(x + 1.4 * w, yB + 10); ctx.closePath();
    ctx.fillStyle = lg(ctx, 0, yS + 2.1 * w, 0, yB, [[0, col(mix(c, Lt.key || '#fff', 0.12))], [1, col(_dk(c, 0.5))]]); ctx.fill(); ctx.restore();
    fill(panel(-1), -1); fill(panel(1), 1);
}
shot2(33.6364, 34.5455, (ctx, lt, t) => {
    const u = lt / 0.9091, hh = ssHand(t, 2.5, 61), BB = sABeam(t, 0.1), b = BB.b;
    // ---- the room behind her, soft: the far end of the vault, the lamp over the card table
    const Cb = cvCam({ f: 1150, cx: 380 + hh.x * 0.5, hy: 560 + hh.y * 0.5, X: -0.2, Y: 1.05 }); Cb.near = 0.6;
    cvBlurLayer(ctx, 'g5bg', 10, c => { sAVault(c, t, Cb, { ajar: 0.42, far: true }); sAVaultFinish(c, t, Cb, { amb: '#4a4252', beaconK: 0.25, lamp: 0.95 }); });
    // ---- the beats
    const enter = easeOut(span(t, 33.64, 33.86), 2.5), toMug = smooth(span(t, 33.7, 33.78)), toHim = smooth(span(t, 33.86, 33.93)) * (1 - smooth(span(t, 33.98, 34.04)));
    const reachL = smooth(span(t, 33.97, 34.093)), let_ = t >= 34.13, back = smooth(span(t, 34.15, 34.45)), reachR = smooth(span(t, 34.13, 34.22)), pull = easeInOut(span(t, 34.14, 34.42), 2);
    const nod = ssGasp(t, 34.318, 0.07, 0.3), sitUp = smooth(span(t, 33.64, 34.3));
    // V4: her lips part on a barely voiced word as she nods (kw, 'tack'), the head drifts a little, the shoulders breathe
    const kw = ssGasp(t, 34.3, 0.04, 0.16), LK = sGLive(t, 77, { k: 0.7, sac: 0 });
    const P = ssV3Cast('karin', t), PP = ssV3Cast('partner', t);
    const F = sAKarinFear(t, { seed: 61, rate: 1.4, sh: 0.3 - 0.12 * sitUp, lipQ: 0.3 });
    const ex = sAMerge(F.e, { yaw: 0.24 + LK.yaw, pitch: 0.1 - 0.06 * sitUp + 0.1 * nod + 0.05 * toMug * (1 - toHim) + LK.pitch, roll: 0.02 + LK.roll, lookX: lerp(lerp(-0.2, 0.42, toMug), 0.72, toHim) + F.dart[0] * 0.4, lookY: lerp(lerp(0.25, 0.35, toMug), -0.3, toHim) + 0.12 * pull + F.dart[1] * 0.4,
        fearBrow: 0.28 - 0.1 * sitUp, browIn: 0.35 - 0.1 * sitUp, browUp: 0.1 + 0.08 * toHim, wide: 0.06 + 0.08 * toHim, tear: 0.15, sad: 0.12, press: 0.25 * (1 - nod) * (1 - kw), jaw: 0.02 + 0.03 * nod + 0.07 * kw + 0.012 * sGBr(t, 77), lipQ: 0.2,
        blink: Math.max(hxBlink(t, 507, 3.1), t > 34.33 && t < 34.47 ? Math.sin((t - 34.33) / 0.14 * Math.PI) : 0), still: true });
    const s = lerp(0.8, 0.84, easeInOut(u, 2)), fx = 470 + hh.x, fy = 640 + hh.y + 14 * s * (1 - sitUp);
    const Lt = { x: 0.55, key: '#ffd8aa', amb: '#141a2c', rim: col(mix('#8aa6ff', '#c8d6ff', b)), rimK: 0.8 + 0.5 * b, k: 0.95 };
    // ---- the mug: held out to her, then in her hands, brought in to her chest
    const MK = 2.3, sm = s * MK, mOff = [fx + 360 * s, fy + 640 * s], mIn = [fx + 60 * s, fy + 600 * s];
    const ent = [(1 - enter) * (W + 200 - mOff[0]), (1 - enter) * 120 * s];   // it comes in with his hand
    const m = [lerp(mOff[0], mIn[0], pull) + ent[0], lerp(mOff[1], mIn[1], pull) + 10 * s * nod + ent[1]], mrot = lerp(-0.06, 0.02, pull);
    const mugO = { sgMug: 1, fill: 0.7, view: 0.42, handle: 1, steam: 0.7, t, seed: 11 };
    const sL = cv2Socket(fx, fy, s, P, ex, { kind: 'adult' }, -1), sR = cv2Socket(fx, fy, s, P, ex, { kind: 'adult' }, 1);
    const elL = [sL[0] + 40 * s, sL[1] + 470 * s], elR = [sR[0] + 20 * s, sR[1] + 480 * s];
    const hL = (c, over) => cv2CupHold(c, m[0], m[1], sm, mrot, -1, P, Lt, { elbow: elL, size: 1 / MK, cup: mugO, squeeze: 0.12, over });
    const hR = (c, over) => cv2CupHold(c, m[0], m[1], sm, mrot, 1, P, Lt, { elbow: elR, size: 1 / MK, gripY: 0.1, cup: { sgSkip: 1 }, squeeze: 0.12, over });
    const wHL = cv2CupHold(null, m[0], m[1], sm, mrot, -1, P, Lt, { geom: true, elbow: elL, size: 1 / MK, cup: mugO }).wrist;
    const wHR = cv2CupHold(null, m[0], m[1], sm, mrot, 1, P, Lt, { geom: true, elbow: elR, size: 1 / MK, gripY: 0.1, cup: { sgSkip: 1 } }).wrist;
    // before: her left hand holds the blanket's edges together at her breastbone; the right lies in her lap (out of frame)
    const clutch = [fx + 10 * s, fy + 560 * s], lapR = [sR[0] + 60 * s, sR[1] + 1250 * s];
    const wL = reachL < 1 ? [lerp(clutch[0], wHL[0], reachL), lerp(clutch[1], wHL[1], reachL)] : wHL;
    const wR = reachR < 1 ? [lerp(lapR[0], wHR[0], reachR), lerp(lapR[1], wHR[1], reachR)] : wHR;
    const inBase = fn => c => { const M = c.getTransform(); c.setTransform(CV2_BASE); fn(c); c.setTransform(M); };
    const handL = c => { if (reachL >= 1) hL(c, false); else { const d = [wHL[0] - clutch[0], wHL[1] - clutch[1]]; cvHand2(c, wL[0], wL[1], s, lerp(0.5, Math.atan2(d[1], d[0]) + Math.PI / 2, reachL), -1, P.skin, Lt, { pose: reachL > 0.05 ? 'cup' : 'fist', roll: 0.7, size: 1 }); } };
    const handR = c => { if (reachR >= 1) hR(c, false); else if (reachR > 0) { const d = [wHR[0] - lapR[0], wHR[1] - lapR[1]]; cvHand2(c, wR[0], wR[1], s, Math.atan2(d[1], d[0]) + Math.PI / 2, 1, P.skin, Lt, { pose: 'cup', roll: 0.7, size: 1 }); } };
    const arms = { L: { w: wL, elbow: reachL < 1 ? [lerp(sL[0] + 10 * s, elL[0], reachL), lerp(sL[1] + 500 * s, elL[1], reachL)] : elL, handFn: inBase(handL) },
        R: { w: wR, elbow: elR, handFn: inBase(handR) } };
    // ---- the partner's arm and hand (from beyond the right edge), his fingers through the handle
    const hd = [m[0] + (31 + 30) * sm, m[1] - 30 * sm + 34 * sm];   // the handle's outer curve
    const wP = [hd[0] + 138 * s + 520 * back, hd[1] + 6 * s + 120 * back];   // the fist's middle on the handle
    const shP = [W + 230, fy + 260 * s], elP = [lerp(shP[0], wP[0], 0.5) + 40 * s, lerp(shP[1], wP[1], 0.5) + 190 * s];
    const LtP = { x: 0.6, key: '#ffd8aa', amb: '#141a2c', k: 0.95 }, holding = !let_ && reachL < 1, stillHolds = !let_;
    // ---- draw: her (the torso and arms), the loose blanket over the shoulders, her hands again over its edges, his arm
    sALit(ctx, 'g5k', c => { hvFace(c, fx, fy, s, P, ex, Lt, t, { kind: 'adult', hem: CV2_BODY.adult.hip[1] + 60, arms });
            sGShawl(c, fx - 6 * s, fy + 300 * s + 30 * s * (ex.shoulders - 0.3), 345 * s, H + 60, Lt, t, { open: 0.5 + 0.05 * sitUp, slip: 0.08 + 0.1 * sitUp, breath: ex.breath, seed: 9 });
            if (reachL > 0 && reachL < 1) inBase(handL)(c); else if (reachL >= 1) hL(c, true); else inBase(handL)(c);
            if (reachR >= 1) hR(c, true); else if (reachR > 0) inBase(handR)(c); },
        { rims: [{ dx: 6, dy: 2, c: '#a8c0ff', a: 0.2 + 0.45 * b, blur: 2.5 }, { dx: -4, dy: 2, c: '#ffc890', a: 0.25, blur: 2 }] });
    if (stillHolds) { if (holding) sGMug(ctx, m[0], m[1], sm, mrot, Lt, mugO); }
    if (back < 0.999) sALit(ctx, 'g5p', c => {
        if (!stillHolds && reachL < 1) sGMug(c, m[0], m[1], sm, mrot, Lt, mugO);
        cvArm2(c, shP[0], shP[1], wP[0], wP[1], s, 1, PP, LtP, { sleeve: 'blazer', col: PP.leather || '#4e6680', elbow: elP, handFn: (cc, q) => {
            cvHand2(cc, q.wx + q.fwdx * 6 * s, q.wy + q.fwdy * 6 * s, s, -Math.PI / 2 + 0.12 + 0.3 * back, -1, PP.skin, LtP, { pose: stillHolds ? 'fist' : 'relaxed', roll: 0.9, size: 1.08 }); } }); },
        { rims: [{ dx: -4, dy: 2, c: '#ffc890', a: 0.2, blur: 2 }] });
    ssCatch(ctx, cvEyes(fx, fy, s, P, ex), s, '#ffd8a8', 0.35, { dx: 5, dy: 5, open: 1 - clamp(ex.blink || 0) });
}, { post: { grade: 'rgba(70,50,30,0.12)', vig: 1.0 }, name: 'G5 the cup: Karin takes it' });

// ---------------------------------------------------------------- G6a · her eyes over the rim (34.545 – 34.997): E7#9
// Close: the mug in both hands under her nose, the steam going up past her eyes. On the E7#9 her eyes slide off him,
// left, to the card table (34.6 – 34.8); the head does not move; the brows tighten a little. Not trust yet.
shot2(34.5455, 34.9973, (ctx, lt, t) => {
    const hh = ssHand(t, 2, 67), b = sABeam(t, 0.1).b, slide = easeInOut(span(t, 34.6, 34.8), 2);
    const Cb = cvCam({ f: 1300, cx: 640 + hh.x * 0.4, hy: 520 + hh.y * 0.4, X: 0.7, Y: 1.0 }); Cb.near = 0.6;
    cvBlurLayer(ctx, 'g6abg', 14, c => { sAVault(c, t, Cb, { ajar: 0.42, far: true }); sAVaultFinish(c, t, Cb, { amb: '#3e3848', beaconK: 0.25, lamp: 0.9 }); });
    const P = ssV3Cast('karin', t), F = sAKarinFear(t, { seed: 67, rate: 1.4, sh: 0.2, lipQ: 0.3 });
    const ex = sAMerge(F.e, { yaw: 0.12, pitch: 0.06, roll: 0.01, lookX: lerp(0.3, -0.85, slide) + F.dart[0] * 0.2, lookY: lerp(0.22, 0.14, slide), fearBrow: 0.25 + 0.15 * slide, browIn: 0.3 + 0.22 * slide, browUp: 0.08,
        wide: 0.05 + 0.1 * slide, tear: 0.15, sad: 0.1, press: 0.2, jaw: 0.02, lipQ: 0.2, blink: 0, still: true });
    const s = lerp(1.8, 1.86, span(t, 34.545, 34.997)), fx = 540 + hh.x, fy = 640 + hh.y;
    const Lt = { x: 0.55, key: '#ffd8aa', amb: '#141a2c', rim: col(mix('#8aa6ff', '#c8d6ff', b)), rimK: 0.8 + 0.5 * b, k: 0.95 };
    const MK = 2.3, sm = s * MK, m = [fx + 30 * s, fy + 240 * s + 30 * sm], mrot = 0.02, mugO = { sgMug: 1, fill: 0.62, view: 0.22, handle: 1, steam: 0.9, t, seed: 13 };
    const sL = cv2Socket(fx, fy, s, P, ex, { kind: 'adult' }, -1), sR = cv2Socket(fx, fy, s, P, ex, { kind: 'adult' }, 1), elL = [sL[0] + 40 * s, sL[1] + 470 * s], elR = [sR[0] + 20 * s, sR[1] + 480 * s];
    const hL = (c, over) => cv2CupHold(c, m[0], m[1], sm, mrot, -1, P, Lt, { elbow: elL, size: 1 / MK, cup: mugO, squeeze: 0.14, over });
    const hR = (c, over) => cv2CupHold(c, m[0], m[1], sm, mrot, 1, P, Lt, { elbow: elR, size: 1 / MK, gripY: 0.1, cup: { sgSkip: 1 }, squeeze: 0.14, over });
    const wL = cv2CupHold(null, m[0], m[1], sm, mrot, -1, P, Lt, { geom: true, elbow: elL, size: 1 / MK, cup: mugO }).wrist, wR = cv2CupHold(null, m[0], m[1], sm, mrot, 1, P, Lt, { geom: true, elbow: elR, size: 1 / MK, gripY: 0.1, cup: { sgSkip: 1 } }).wrist;
    const inBase = fn => c => { const M = c.getTransform(); c.setTransform(CV2_BASE); fn(c, false); c.setTransform(M); };
    sALit(ctx, 'g6a', c => { hvFace(c, fx, fy, s, P, ex, Lt, t, { kind: 'adult', hem: CV2_BODY.adult.hip[1] + 60, arms: { L: { w: wL, elbow: elL, handFn: inBase(hL) }, R: { w: wR, elbow: elR, handFn: inBase(hR) } } });
            sGShawl(c, fx - 6 * s, fy + 300 * s + 30 * s * (ex.shoulders - 0.3), 345 * s, H + 60, Lt, t, { open: 0.55, slip: 0.18, breath: ex.breath, seed: 9 }); hL(c, true); hR(c, true); },
        { rims: [{ dx: 8, dy: 2, c: '#a8c0ff', a: 0.2 + 0.45 * b, blur: 3 }, { dx: -5, dy: 2, c: '#ffc890', a: 0.25, blur: 2 }] });
    ssCatch(ctx, cvEyes(fx, fy, s, P, ex), s, '#ffd8a8', 0.35, { dx: 5, dy: 5, open: 1 });
}, { post: { grade: 'rgba(70,50,30,0.12)', vig: 1.05 }, name: 'G6a her eyes over the rim slide to the gun' });

// ---------------------------------------------------------------- G6b · what she looks at (34.997 – 35.455)
// From above, close: the drawer-top table among the cards and matches, the submachine gun lying on its side, the
// gunman's hand resting on the receiver (his mustard cuff in from the right). Out of focus, pulled sharp (35.0 – 35.2);
// one finger taps the steel on the snare (35.227). The game goes on around it.
shot2(34.9973, 35.4545, (ctx, lt, t) => {
    const hh = ssHand(t, 2, 71), u = span(t, 34.997, 35.455), foc = 1 - easeOut(span(t, 35.0, 35.2), 2), tap = ssGasp(t, 35.227, 0.03, 0.16), b = sABeam(t, 0.1).b;
    cvBlurLayer(ctx, 'g6b', 12 * foc, c => {
        c.save(); c.translate(540 + hh.x, 900 + hh.y); c.scale(lerp(1.0, 1.05, u), lerp(1.0, 1.05, u)); c.rotate(-0.06); c.translate(-540, -900);
        // the drawer's steel top: brushed, scratched, a coffee ring, the lamp's pool from above
        c.fillStyle = lg(c, 0, 0, 0, H, [[0, '#4e5852'], [0.5, '#68726c'], [1, '#3e4642']]); c.fillRect(-200, -200, W + 400, H + 400);
        c.fillStyle = rg(c, 520, 760, 40, 1000, [[0, 'rgba(255,200,140,0.32)'], [1, 'rgba(255,200,140,0)']]); c.fillRect(-200, -200, W + 400, H + 400);
        const R = rngFrom(77); c.lineCap = 'round'; for (let i = 0; i < 70; i++) { const x = R() * W, y = R() * H, l = 40 + R() * 160, a = 0.1 + R() * 0.3; c.strokeStyle = `rgba(210,220,214,${0.05 + 0.08 * R()})`; c.lineWidth = 1 + R() * 1.5; c.beginPath(); c.moveTo(x, y); c.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l); c.stroke(); }
        c.strokeStyle = 'rgba(80,46,20,0.4)'; c.lineWidth = 9; c.beginPath(); c.ellipse(860, 420, 95, 95, 0, 0, TAU); c.stroke();
        c.strokeStyle = 'rgba(20,24,22,0.55)'; c.lineWidth = 6; c.strokeRect(-40, 120, W + 80, 1520);   // the drawer's rolled edge
        const LtC = { amb: '#2a2430', key: '#ffe0b8' };
        sGCard(c, 260, 470, 250, 0.35, true, 'Q', '♣', LtC, {}); sGCard(c, 330, 500, 250, -0.15, true, '3', '♦', LtC, {}); sGCard(c, 300, 455, 250, 0.12, true, '7', '♥', LtC, {});
        sGCard(c, 120, 1180, 250, 1.3, false, '', '', LtC, {}); sGCard(c, 124, 1172, 250, 1.33, false, '', '', LtC, {});
        for (let i = 0; i < 7; i++) { const r = rngFrom(300 + i), x = 600 + r() * 260, y = 300 + r() * 120, a = r() * 6; c.strokeStyle = '#e8d8a8'; c.lineWidth = 7; c.beginPath(); c.moveTo(x, y); c.lineTo(x + Math.cos(a) * 110, y + Math.sin(a) * 110); c.stroke(); c.fillStyle = '#b8302a'; c.beginPath(); c.arc(x, y, 9, 0, TAU); c.fill(); }
        // the gun: its soft shadow, then the steel, lying across the frame (the muzzle to the upper left)
        c.save(); c.filter = 'blur(18px)'; c.fillStyle = 'rgba(8,8,12,0.5)'; c.translate(560, 960); c.rotate(-0.55); c.beginPath(); c.ellipse(20, 40, 560, 80, 0, 0, TAU); c.fill(); c.restore();
        ssGun(c, 560, 930, 11.5, Math.PI - 0.55, { x: 0.3, key: '#ffe0c0', amb: '#141418', k: 1.2 }, { flip: true });
        // his hand on the receiver, the mustard cuff coming in from the right; the index lifts and taps on 35.227
        const PG = ssV3Cast('gunmanShirt', t), LtG = { x: 0.3, key: '#ffe0c0', amb: '#1a1620', k: 1.0 }, wx = 760, wy = 770 - 6 * tap;
        c.save(); c.translate(wx, wy); c.rotate(-0.42); c.fillStyle = 'rgba(10,8,10,0.35)'; c.filter = 'blur(14px)'; c.fillRect(-20, 30, 520, 200); c.filter = 'none';
        c.fillStyle = lg(c, 0, -110, 0, 110, [[0, '#e0b040'], [0.5, '#c8902c'], [1, '#8a5e18']]); c.beginPath(); c.roundRect(-25, -105, 640, 210, 30); c.fill(); c.strokeStyle = 'rgba(40,24,8,0.6)'; c.lineWidth = 3; c.stroke();
        c.strokeStyle = 'rgba(120,70,10,0.35)'; c.lineWidth = 4; for (let i = 0; i < 10; i++) { c.beginPath(); c.moveTo(0 + i * 60, -100); c.lineTo(0 + i * 60, 100); c.stroke(); }
        c.fillStyle = '#e8d090'; c.beginPath(); c.arc(30, 50, 10, 0, TAU); c.fill(); c.restore();
        cvHand2(c, wx - 34, wy + 14, 1.7, -Math.PI / 2 - 0.42 - 0.05 * tap, -1, PG.skin, LtG, { poseA: 'drape', poseB: 'point', k: 0.35 * tap, roll: -1.1, size: 1.08 });
        c.restore();
        c.fillStyle = rg(c, 540, 900, 300, 1200, [[0, 'rgba(0,0,0,0)'], [1, 'rgba(6,6,12,0.55)']]); c.fillRect(0, 0, W, H);
        c.fillStyle = `rgba(90,120,255,${0.08 * b})`; c.fillRect(0, 0, W, H); });
}, { post: { grade: 'rgba(80,52,28,0.14)', vig: 1.1 }, name: 'G6b the gun on the table, his hand on it' });

// ---------------------------------------------------------------- G7 · the room (35.455 – 36.364): the tom fill
// High in the corner over the door side: the lived-in vault. Left, the card game under the lamp (Sven, the gunman, the
// gun on the table); in front, Karin sitting up with her mug; right, the partner on his drawer, Maj, Elin in the
// jacket. The litter of three days. On the tom fill (35.909) the heads come up one after another toward the ceiling,
// toward the noise of the police outside; on 36.136 the gunman's hand closes on the gun.
shot2(35.4545, 36.3636, (ctx, lt, t) => {
    const u = lt / 0.9091, hh = ssHand(t, 2, 73), b = sABeam(t, 0.1).b, TX = SG.table[0], TZ = SG.table[1], top = 0.6;
    const C = cvCam({ f: lerp(720, 760, easeInOut(u, 2)), cx: 540 + hh.x, hy: 330 + hh.y, X: 0.2, Y: 2.1 }); C.near = 0.6;
    sAVault(ctx, t, C, { ajar: 0.42 });
    sGLitter(ctx, C, t, SG_LITTER);
    const up = d => smooth(span(t, 35.909 + d, 36.02 + d)), grab = smooth(span(t, 36.1, 36.16));
    // ---- the card table and the men
    const pT = (dx, dz, y = top) => cvP(C, TX + dx, y, TZ + dz);
    const PS = ssV3Cast('sven', t), PG = ssV3Cast('gunmanShirt', t), LtS = sGLt(SG.sven[0], SG.sven[1], t, { x: 0.55, k: 1.0 }), LtG = sGLt(SG.gunman[0], SG.gunman[1], t, { x: -0.4, k: 1.0 });
    const kS = up(0.0), kG = up(0.05);
    const gS = sGSeat(C, SG.sven[0], SG.sven[1] + 0.02, PS, { bodyYaw: 0.5, ex: { yaw: 0.5 - 0.2 * kS, lookX: 0.4 - 0.2 * kS, lookY: 0.45 - 0.9 * kS, pitch: 0.12 - 0.22 * kS, blink: hxBlink(t, 551, 3.3), still: true }, trousers: '#3a3b42', shoe: '#2a1a10' });
    const gG = sGSeat(C, SG.gunman[0], SG.gunman[1] + 0.02, PG, { bodyYaw: -0.5, ex: { yaw: -0.5 + 0.25 * kG, lookX: -0.4 + 0.3 * kG, lookY: 0.45 - 0.9 * kG, pitch: 0.12 - 0.22 * kG, browDown: 0.2 * kG, blink: hxBlink(t, 553, 3.7), still: true }, trousers: '#46352a', shoe: '#2a1a10' });
    gS.box(ctx, t, { w: 0.42, num: '231' }); gG.box(ctx, t, { w: 0.42, num: '186' });
    sGBox(ctx, C, TX, TZ, 0.44, 0.4, 0.3, t, { pullY: 0.35 }); sGBox(ctx, C, TX, TZ, 0.5, 0.44, top, t, { noShadow: true, pullY: 0.25, num: '209' });
    sGOnFloor(ctx, C, TX, top + 0.002, TZ, () => { const Lt = { amb: '#2a2430', key: '#ffe0b8' }; ctx.save(); ctx.scale(1, -1);
        sGCard(ctx, -0.06, 0.06, 0.09, 0.3, true, 'Q', '♣', Lt, {}); sGCard(ctx, -0.08, 0.07, 0.09, 0.12, true, '7', '♥', Lt, {}); sGCard(ctx, -0.17, -0.08, 0.09, 1.4, false, '', '', Lt, {}); ctx.restore();
        const gun = (dy, f) => { ctx.save(); ctx.translate(0.07, 0.04 + dy); ctx.scale(1, -1); ctx.rotate(-0.7); if (f) ctx.filter = f; ssGun(ctx, 0, 0, 0.0058, 0, { x: -0.3, key: '#ffe0c0', amb: '#141418' }, {}); ctx.restore(); };
        gun(-0.016, 'brightness(0.35)'); gun(0, null); });
    { const s = C.f / TZ, mg = pT(-0.11, 0.15); sGMug(ctx, mg[0], mg[1], s * 0.0011, 0, { x: -0.3, key: '#ffe0b8', amb: '#201c28' }, { fill: 0.3, view: 0.45, handle: -1 }); }
    { const s = gS.s, sL = gS.sock(-1), sR = gS.sock(1), wL = [sL[0] + 200 * s, sL[1] + 420 * s], wR = pT(-0.2, -0.09);
      gS.fo.arms = { L: { w: wL, elbow: [sL[0] - 10 * s, sL[1] + 540 * s], handFn: c => { const M = c.getTransform(); c.setTransform(CV2_BASE); const d = [Math.sin(1.2), -Math.cos(1.2)];
              sGFan(c, wL[0] + d[0] * 128 * s, wL[1] + d[1] * 128 * s - 20 * s, 165 * s, 1.2 - Math.PI / 2, 5, 0.22, LtS, {}); cvHand2(c, wL[0], wL[1], s, 1.2, 1, PS.skin, LtS, { pose: 'fist', roll: 0.6, size: 1.08 }); c.setTransform(M); } },
          R: { w: wR, elbow: [sR[0] + 150 * s, sR[1] + 380 * s], handFn: c => { const M = c.getTransform(); c.setTransform(CV2_BASE); cvHand2(c, wR[0], wR[1], s, Math.PI / 2 + 0.1, 1, PS.skin, LtS, { pose: 'flat', roll: -1.1, size: 1.08 }); c.setTransform(M); } } }; }
    { const s = gG.s, sL = gG.sock(-1), sR = gG.sock(1), wR = [sR[0] - 200 * s, sR[1] + 420 * s], wL0 = pT(0.25, -0.05), wL1 = pT(0.16, 0.0), wL = [lerp(wL0[0], wL1[0], grab), lerp(wL0[1], wL1[1], grab)];
      gG.fo.arms = { R: { w: wR, elbow: [sR[0] + 10 * s, sR[1] + 540 * s], handFn: c => { const M = c.getTransform(); c.setTransform(CV2_BASE); const d = [Math.sin(-1.2), -Math.cos(-1.2)];
              sGFan(c, wR[0] + d[0] * 128 * s, wR[1] + d[1] * 128 * s - 20 * s, 165 * s, -1.2 + Math.PI / 2, 5, 0.22, LtG, {}); cvHand2(c, wR[0], wR[1], s, -1.2, -1, PG.skin, LtG, { pose: 'fist', roll: 0.6, size: 1.08 }); c.setTransform(M); } },
          L: { w: wL, elbow: [sL[0] - 120 * s, sL[1] + 380 * s], handFn: c => { const M = c.getTransform(); c.setTransform(CV2_BASE); cvHand2(c, wL[0], wL[1], s, -Math.PI / 2 - 0.3, -1, PG.skin, LtG, { poseA: 'drape', poseB: 'fist', k: grab, roll: 1.1, size: 1.08 }); c.setTransform(M); } } }; }
    sALit(ctx, 'g7sv', c => gS.draw(c, LtS, t, false), { rims: [{ dx: -2, dy: 1, c: '#a8c0ff', a: 0.25 + 0.3 * b, blur: 1 }] });
    sALit(ctx, 'g7gm', c => gG.draw(c, LtG, t, false), { rims: [{ dx: 2, dy: 1, c: '#a8c0ff', a: 0.25 + 0.3 * b, blur: 1 }] });
    // ---- right: Elin in the jacket (far), Maj with her mug, the partner on his drawer
    const kE = up(0.12), kM = up(0.08), kP = up(0.03);
    sGElin(ctx, C, t, { key: 'g7el', ex: { lookY: 0.05 - 0.8 * kE, pitch: 0.08 - 0.2 * kE, yaw: -0.36 + 0.2 * kE } });
    const MJ = sGMajFig(C, t, { exAdd: { lookY: 0.3 - 0.9 * kM, pitch: 0.14 - 0.24 * kM, smile: 0.08 * (1 - kM), cheek: 0.05 }, fill: 0.55, handle: 1 });
    sALit(ctx, 'g7mj', c => MJ.draw(c), { rims: [{ dx: 2, dy: 1, c: '#a8c0ff', a: 0.25 + 0.3 * b, blur: 1 }] });
    { const PP = ssV3Cast('partner', t), LtP = sGLt(SG.partner[0], SG.partner[1], t, { x: 0.4, k: 1.0 });
      const gP = sGSeat(C, SG.partner[0], SG.partner[1], PP, { bodyYaw: -0.3, ex: { yaw: -0.3 + 0.15 * kP, lookX: -0.4 + 0.3 * kP, lookY: 0.3 - 0.9 * kP, pitch: 0.1 - 0.22 * kP, blink: hxBlink(t, 561, 3.1), still: true }, trousers: '#384a66', shoe: '#2a1a10' });
      const s = gP.s, sL = gP.sock(-1), sR = gP.sock(1), kL = gP.sock(-1);
      gP.fo.arms = { L: { w: [sL[0] + 40 * s, sL[1] + 700 * s], elbow: [sL[0] - 40 * s, sL[1] + 420 * s], hand: { pose: 'drape', roll: 1.1 } }, R: { w: [sR[0] - 30 * s, sR[1] + 710 * s], elbow: [sR[0] + 40 * s, sR[1] + 420 * s], hand: { pose: 'drape', roll: 1.1 } } };
      sALit(ctx, 'g7pt', c => gP.draw(c, LtP, t, { w: 0.42, num: '117' }), { rims: [{ dx: -2, dy: 1, c: '#a8c0ff', a: 0.25 + 0.3 * b, blur: 1 }] }); }
    // ---- Karin, nearest: sitting up against the drawers, the blanket round her, the mug at her chest; she looks up last
    { const kK = up(0.17), P = ssV3Cast('karin', t), Lt = sGLt(SG.karin[0], SG.karin[1], t, { x: 0.5, k: 1.0 });
      const ex = { yaw: 0.2 - 0.1 * kK, lookX: -0.3 + 0.2 * kK, lookY: 0.3 - 0.9 * kK, pitch: 0.12 - 0.24 * kK, fearBrow: 0.2 + 0.2 * kK, browIn: 0.3, wide: 0.1 * kK, press: 0.2, blink: hxBlink(t, 571, 3.0), breath: 0.35 + 0.1 * Math.sin(t * 1.8), still: true };
      sALit(ctx, 'g7k', c => { const R = ssSitter(c, C, SG.karin[0], SG.karin[1], P, ex, Lt, t, { seat: 0.84, hands: false, blanket: { col: '#585c66', stripe: '#c86a2a', seed: 9, kx: -0.3, kh: 0.2 } });
          const s = R.s, m = [R.A.x + 40 * s, R.A.y + 560 * s];
          cv2CupHold(c, m[0], m[1], s * 2.3, 0.02, -1, P, Lt, { elbow: [m[0] - 200 * s, m[1] + 300 * s], size: 1 / 2.3, cup: { sgMug: 1, fill: 0.6, view: 0.5, handle: 1, steam: 0.6, t, seed: 17 }, squeeze: 0.12 });
          cv2CupHold(c, m[0], m[1], s * 2.3, 0.02, 1, P, Lt, { elbow: [m[0] + 200 * s, m[1] + 300 * s], size: 1 / 2.3, gripY: 0.1, cup: { sgSkip: 1 }, squeeze: 0.12 }); },
        { rims: [{ dx: 3, dy: 1, c: '#a8c0ff', a: 0.3 + 0.3 * b, blur: 1.5 }] }); }
    const fp = (X, Y, Z, r, c, a) => { const p = cvP(C, X, Y, Z), s = C.f / Z; return { x: p[0], y: p[1], r: r * s, c, a }; };
    sAVaultFinish(ctx, t, C, { amb: '#4e4656', beaconK: 0.35, lamp: 1.0, lights: [fp(TX, 0.8, TZ, 0.8, '#ffd8b0', 0.55), fp(SG.maj[0], 1.0, SG.maj[1], 0.6, '#ffe0c0', 0.4), fp(SG.karin[0], 0.8, SG.karin[1], 0.5, '#ffe0c0', 0.45)] });
}, { post: { grade: 'rgba(70,50,30,0.12)', vig: 1.0 }, name: 'G7 the room: three days lived in; heads up on the tom fill' });


