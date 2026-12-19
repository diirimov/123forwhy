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
    karin: [0.36, 1.05], partner: [0.86, 1.78], maj: [1.56, 2.36], elin: [1.98, 3.22],
    table: [-1.16, 2.98], sven: [-1.74, 2.98], gunman: [-0.58, 2.98],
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
// the tired eyes of the later days: soft shadows under the eyes (multiply), k = wear
function sGWear(ctx, eyes, s, k, open = 1) {
    if (k < 0.05) return; ctx.save(); ctx.globalCompositeOperation = 'multiply';
    for (const [x, y] of eyes) { ctx.fillStyle = rg(ctx, x, y + 30 * s, 2, 44 * s, [[0, `rgba(150,96,90,${0.26 * k})`], [1, 'rgba(150,96,90,0)']]); ctx.beginPath(); ctx.ellipse(x, y + 30 * s, 46 * s, 20 * s, 0, 0, TAU); ctx.fill(); }
    ctx.restore();
}
// an affine map of the horizontal plane y = Y (world metres u = X, v = Z) around (X0, Z0): draw fn in metres
function sGOnFloor(ctx, C, X0, Y, Z0, fn) {
    const p = cvP(C, X0, Y, Z0), px = cvP(C, X0 + 1, Y, Z0), pz = cvP(C, X0, Y, Z0 + 1);
    ctx.save(); ctx.transform(px[0] - p[0], px[1] - p[1], pz[0] - p[0], pz[1] - p[1], p[0], p[1]); fn(); ctx.restore();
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
{ const _sgCup = cv2Cup; cv2Cup = function (ctx, x, y, s, rot, Lt, o = {}) { if (o.sgSkip) return; if (o.sgMug) return sGMug(ctx, x, y, s, rot, Lt, o); return _sgCup(ctx, x, y, s, rot, Lt, o); }; }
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
    ctx.fillStyle = col(mix('#f4efe2', Lt.amb || '#303040', o.dim ?? 0.15)); ctx.beginPath(); ctx.roundRect(-w / 2, -h / 2, w, h, h * 0.06); ctx.fill(); ctx.strokeStyle = 'rgba(40,30,20,0.4)'; ctx.lineWidth = Math.max(0.6, h * 0.01); ctx.stroke();
    if (!up) { ctx.fillStyle = col(mix('#9a2a28', Lt.amb || '#303040', o.dim ?? 0.15)); ctx.beginPath(); ctx.roundRect(-w * 0.42, -h * 0.44, w * 0.84, h * 0.88, h * 0.04); ctx.fill();
        if (h > 30) { ctx.strokeStyle = 'rgba(255,220,200,0.35)'; ctx.lineWidth = Math.max(0.5, h * 0.008); for (let i = -6; i <= 6; i++) { ctx.beginPath(); ctx.moveTo(-w * 0.42, i * h * 0.07); ctx.lineTo(w * 0.42, i * h * 0.07 + w * 0.5); ctx.stroke(); } } }
    else { const red = suit === '♥' || suit === '♦'; ctx.fillStyle = red ? '#b8241e' : '#1a1a1e'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.font = `800 ${(h * 0.2).toFixed(1)}px Inter`; ctx.fillText(rank, -w * 0.3, -h * 0.34); ctx.font = `700 ${(h * 0.16).toFixed(1)}px Inter`; ctx.fillText(suit, -w * 0.3, -h * 0.18);
        ctx.font = `700 ${(h * 0.42).toFixed(1)}px Inter`; ctx.fillText(suit, 0, h * 0.06); }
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
    const Zf = Z - (o.fwd ?? 0.34), F = cvP(C, X, 0, Zf), s = 0.23 * C.f / Zf / 435 * (o.k ?? 1);
    fo = Object.assign({ legs: SG_SIT_LEGS, floorTilt: C.Y / Zf, weight: 0 }, fo);
    fo.hem = fo.hem ?? (CV2_BODY[P.female ? 'adultFull' : 'manFull'].hip[1] + 40);
    const S = cvFig2Solve(P, fo), fy = F[1] - S.low * s, hy = fy + Math.min(S.legs[-1].H[1], S.legs[1].H[1]) * s, hx = F[0] + S.hcx * s;
    const g = { F, s, S, fo, fy, hip: [hx, hy], Zf, X, Z };
    g.sock = sd => cvFig2Socket(F[0], F[1], s, P, fo, sd);
    g.box = (ctx, t, bo = {}) => { const zb = Z - 0.12, h = C.Y - (hy + (bo.drop ?? 0.075) * C.f / zb - C.hy) * zb / C.f;
        return sGBox(ctx, C, X + (bo.dx || 0), Z + 0.06, bo.w ?? 0.44, bo.d ?? 0.38, Math.max(0.2, h), t, bo); };
    g.draw = (ctx, Lt, t, bo) => { if (bo !== false) g.box(ctx, t, bo || {}); cvFig2(ctx, F[0], F[1], s, P, fo, Lt, t); };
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

// ---------------------------------------------------------------- G2 · the thermos (30.000 – 31.136)
// Low, past Karin in the foreground (soft, curled, the blanket round her, arms locked round her knees): the partner,
// on a drawer, pours coffee from the red thermos into the mug Maj holds out with both hands. He talks on the lead's
// phrase (30.0–30.9); the stream from 30.12 to 30.70, the level rising; Maj nods on the clap (30.457) and says thanks
// on 30.806. Karin's eyes go from the thermos to his face; she does not move otherwise.
shot2(30.0, 31.1364, (ctx, lt, t) => {
    const u = lt / 1.1364, hh = ssHand(t, 3, 41), BB = sABeam(t, 0.1), b = BB.b;
    const C = cvCam({ f: lerp(990, 1035, easeInOut(u, 2)), cx: 540 + hh.x, hy: 900 + hh.y, X: 0.98, Y: 0.66 }); C.near = 0.6;
    sAVault(ctx, t, C, { ajar: 0.42 });
    sGLitter(ctx, C, t, SG_LITTER.filter(q => q[1] > 2.2));
    // the pour's timing: the thermos tips from 30.04 to 30.14, pours to 30.70, rights itself by 30.82
    const tip = easeInOut(clamp((t - 30.04) / 0.12), 2) * (1 - easeInOut(clamp((t - 30.70) / 0.14), 2)), flow = clamp((t - 30.12) / 0.05) * (1 - clamp((t - 30.68) / 0.05)), lvl = lerp(0.12, 0.8, smooth(clamp((t - 30.14) / 0.56)));
    const nod = ssGasp(t, 30.457, 0.07, 0.3), thx = ssGasp(t, 30.806, 0.06, 0.35), talkP = sGTalk(t, 'lead', 0.55, 29.9, 30.95), talkM = sGTalk(t, 'lead', 0.4, 30.8, 30.95);
    // ---- Maj (sitting on a drawer by the right wall, turned to him, the mug held out in both hands)
    const PM = ssV3Cast('maj', t), LtM = sGLt(1.56, 2.36, t, { x: -0.55 }), exM = { yaw: -0.42, lookX: -0.75, lookY: 0.32 - 0.1 * nod, pitch: 0.16 + 0.12 * nod - 0.04 * thx, roll: 0.03, smile: 0.12 + 0.2 * thx, cheek: 0.1 + 0.2 * thx, browUp: 0.12, jaw: talkM + 0.02,
        blink: hxBlink(t, 531, 2.9), breath: 0.35 + 0.15 * Math.sin(t * 2.2), sad: 0.15, still: true };
    const gM = sGSeat(C, 1.56, 2.36, PM, { bodyYaw: -0.42, ex: exM, trousers: '#4a3a2a', shoe: '#5a2a1a' });
    const sM = gM.s, sLm = gM.sock(-1), sRm = gM.sock(1);
    const mug = [lerp(sLm[0], sRm[0], 0.5) - 175 * sM, Math.max(sLm[1], sRm[1]) + 330 * sM - 18 * sM * nod], mrot = -0.04;
    const mugO = { sgMug: 1, fill: lvl * (t > 30.12 ? 1 : 0.12 / 0.12) * (t < 30.12 ? 0 : 1) + (t < 30.12 ? 0.08 : 0), view: 0.42, handle: 1, ripple: flow, t, seed: 7 };
    const holdR = cv2CupHold(null, mug[0], mug[1], sM, mrot, 1, PM, LtM, { geom: true, elbow: [sRm[0] + 40 * sM, sRm[1] + 420 * sM], cup: mugO });
    gM.fo.arms = { R: { w: holdR.wrist, elbow: [sRm[0] + 20 * sM, sRm[1] + 430 * sM], handFn: (c) => { const M = c.getTransform(); c.setTransform(CV2_BASE); cv2CupHold(c, mug[0], mug[1], sM, mrot, 1, PM, LtM, { elbow: [sRm[0] + 20 * sM, sRm[1] + 430 * sM], cup: mugO, squeeze: 0.2 }); c.setTransform(M); } },
        L: { w: [mug[0] - 30 * sM, mug[1] + 70 * sM], elbow: [sLm[0] + 10 * sM, sLm[1] + 400 * sM], hand: { pose: 'cup', roll: -0.9, size: 0.95 } } };
    // ---- the partner (on a drawer, turned to Maj, leaning in to pour; the thermos in his right hand)
    const PP = ssV3Cast('partner', t), LtP = sGLt(0.86, 1.78, t, { x: -0.6 }), lean = 0.1 * tip;
    const exP = { yaw: 0.38, lookX: 0.55 + 0.25 * flow, lookY: 0.42 * flow + 0.1, pitch: 0.12 + 0.1 * tip, roll: -0.03, jaw: talkP * (1 - 0.6 * flow) + 0.03, smile: 0.06, browUp: 0.1 + 0.15 * talkP, blink: hxBlink(t, 533, 3.3), breath: 0.35 + 0.12 * Math.sin(t * 1.8), still: true };
    const gP = sGSeat(C, 0.86, 1.78, PP, { bodyYaw: 0.42, ex: exP, lean, trousers: '#384a66', shoe: '#2a1e16' });
    const sP = gP.s, sLp = gP.sock(-1), sRp = gP.sock(1);
    // the thermos: its mouth over the mug's centre when tipped (lerp from upright by his knee)
    const thK = sP * 435 / 0.23 * 0.72, rot = lerp(0.15, 1.95, tip), wT = 0.085 * thK, hT = 0.3 * thK, Lm = hT + wT * 0.52, dir = [Math.sin(rot), -Math.cos(rot)];
    const mouthAt = [lerp(sLp[0] + 120 * sP, mug[0] - 40 * sM, tip), lerp(sLp[1] + 300 * sP, mug[1] - 30 * sM - 150 * sP, tip)];
    const base = [mouthAt[0] - dir[0] * Lm, mouthAt[1] - dir[1] * Lm], grip = [base[0] + dir[0] * hT * 0.46, base[1] + dir[1] * hT * 0.46];
    gP.fo.arms = { L: { w: [grip[0] - dir[1] * wT * 0.9 - dir[0] * 20 * sP, grip[1] + dir[0] * wT * 0.9 - dir[1] * 20 * sP], elbow: [sLp[0] - 30 * sP, sLp[1] + 420 * sP],
            handFn: (c, q) => { const M = c.getTransform(); c.setTransform(CV2_BASE); const th = sGThermos(c, base[0], base[1], thK, rot, LtP, { open: true }); gP.mouth = th;
                cvHand2(c, grip[0] - dir[1] * wT * 0.35, grip[1] + dir[0] * wT * 0.35, sP, rot - Math.PI / 2 + 0.1, -1, PP.skin, LtP, { pose: 'hold', roll: 0.4, size: 1.08 }); c.setTransform(M); } },
        R: { behind: true, w: [sRp[0] + 140 * sP, sRp[1] + 560 * sP], elbow: [sRp[0] + 60 * sP, sRp[1] + 330 * sP], hand: { pose: 'relaxed', roll: 0.8, size: 1.08 } } };
    // ---- draw, back to front: Maj (further), her drawer; the partner and his; the stream over both
    const shadeM = ['#3a3448', [{ x: gM.hip[0] - 200 * sM, y: gM.hip[1] - 500 * sM, r: 700 * sM, c: '#ffd8b0', a: 0.55 }]];
    sALit(ctx, 'g2mj', c => gM.draw(c, LtM, t), { rims: [{ dx: 3, dy: 1, c: '#a8c0ff', a: 0.25 + 0.3 * b, blur: 1.5 }] });
    sALit(ctx, 'g2pt', c => gP.draw(c, LtP, t), { rims: [{ dx: 3, dy: 1, c: '#a8c0ff', a: 0.3 + 0.3 * b, blur: 1.5 }, { dx: -2, dy: 2, c: '#ffc890', a: 0.25, blur: 1.5 }] });
    if (gP.mouth && flow > 0.01) { const m = gP.mouth.lip, top = mug[1] - 30 * sM + (1 - mugO.fill) * 60 * sM; sGStream(ctx, m[0], m[1], 60, 2400, top, 7 * sP * 2.2, flow, t, 3); }
    sGLitter(ctx, C, t, SG_LITTER.filter(q => q[1] <= 2.2));
    // ---- Karin, foreground left, soft: curled, the blanket round her, arms locked round her knees; her eyes follow
    { const F = sAKarinFear(t, { seed: 37, rate: 1.7, sh: 0.25, lipQ: 0.35 }), look = smooth(span(t, 30.35, 30.55));
      const exK = sAMerge(F.e, { yaw: 0.52, pitch: 0.1 - 0.06 * look, roll: 0.05, lookX: 0.7, lookY: lerp(0.35, -0.05, look) + F.dart[1] * 0.5, fearBrow: 0.3, browIn: 0.35, sad: 0.25, blink: hxBlink(t, 535, 3.1), shoulders: 0.3 + F.e.shoulders * 0.5, still: true });
      const LtK = sGLt(0.36, 1.05, t, { x: 0.6 });
      cvBlurLayer(ctx, 'g2k', 5, c => sALit(c, 'g2kk', c2 => sAFloorSitter(c2, C, 0.3, 1.02, ssV3Cast('karin', t), exK, LtK, t, { seat: 0.72, k: 1.0, arms: 'hug', grip: 0.6, shawl: 760, pool: true,
          blanket: { col: '#585c66', stripe: '#c86a2a', seed: 9, kx: 0.0, kh: 0.0 }, skirt: '#6e1f2c', pants: '#c8a88e', shoe: '#3a1a14', jacket: '#f2e7d2', sleeve: '#585c66' }), { rims: [{ dx: 4, dy: 1, c: '#a8c0ff', a: 0.3 + 0.3 * b, blur: 2 }] })); }
    const fp = (X, Y, Z, r, c, a) => { const p = cvP(C, X, Y, Z), s = C.f / Z; return { x: p[0], y: p[1], r: r * s, c, a }; };
    sAVaultFinish(ctx, t, C, { amb: '#2a2f48', beaconK: 0.45, lights: [fp(1.2, 0.8, 2.1, 0.7, '#ffd8b0', 0.6), fp(0.86, 1.1, 1.78, 0.45, '#ffd8b0', 0.45), fp(1.56, 1.1, 2.36, 0.4, '#ffd8b0', 0.45)] });
}, { post: { grade: 'rgba(70,50,30,0.12)', vig: 0.95 }, name: 'G2 the thermos: the partner pours for Maj, past curled Karin' });
