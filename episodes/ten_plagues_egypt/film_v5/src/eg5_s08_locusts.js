// ============================================================================
// THE TEN PLAGUES OF EGYPT · V5 · PLAGUE VIII LOCUSTS (39.403-48.358)
// Exodus 10:12-16. "The LORD brought an east wind upon the land all that day, and all that night; and when it was
// morning, the east wind brought the locusts … they covered the face of the whole earth, so that the land was
// darkened; and they did eat every herb of the land, and all the fruit of the trees which the hail had left: and
// there remained not any green thing … Then Pharaoh called for Moses and Aaron in haste."
//
// Music: the BUILD (stop-time tabla hits 39.403 39.966 40.298 40.746 41.194 41.757 42.090 42.537, a glissando
// 42.125 → 42.975) and the PEAK (booms 42.985 and 46.567; tabla 44.105 44.776 45.895 46.567 47.687).
//   LC1a 39.403  wide: Nakht's green wheat field at the edge of the village; the east wind arrives in gusts on the
//                stop hits (the wheat, the fig tree, the palms and his linen all whip at once; a sheet of dust lifts)
//   LC1b 40.298  medium, low: Nakht shades his eyes and looks east; on 40.746 the horizon behind him turns brown
//   LC2  41.194  a rooftop: the neighbours turn toward the east one after another (a wave); the girl points
//   LC3  42.090  the glissando: the swarm wall rolls over the town, its shadow sweeping across the roofs
//   LC4a 42.985  the PEAK: the street engulfed, everyone flinches at once, locusts at every depth
//   LC4b 43.881  macro: locusts devour the fig leaves (bites eaten out of the leaf, mandibles working)
//   LC5  44.776  shielding: Nakht throws his cloth over his wife and daughter; neighbours beat at the swarm in a wave
//   LC6  46.567  the boom: the same field, stripped: bare stalks, a bare fig, ragged palms; Nakht alone
//   LC7  47.463  Pharaoh, defeated in a darkened hall, calls for Moses (47.687)
// Locusts are painted creatures (the desert locust: yellow gregarious adults, mottled forewings, fan hindwings,
// herringbone hind femurs, antennae), cached as sprites in several wing phases, levels of detail, blurs and motion
// streaks, and flown in depth layers with their own light. The swarm wall is a volume of insects (a cloud body with
// a grain of insects in it and insects at its edge), not a fog.
// ============================================================================
'use strict';
const LC = { A: 39.4030, B: 48.3582 };
LC.STOP = [39.403, 39.966, 40.298, 40.746, 41.194, 41.757, 42.090, 42.537];
LC.PEAK = 42.9851; LC.BOOM2 = 46.5672;
LC.hit = (t, t0, tau = 0.16, lead = 0.012) => { const u = t - (t0 - lead); return u < 0 ? 0 : Math.exp(-u / tau); };
LC.rise = (t, t0, d) => smooth(clamp((t - t0) / d));
// the wind: a gust on each stop hit, sustained once the swarm is near
LC.gust = function (t) {
    let g = 0.35;
    for (const s of LC.STOP) { const u = t - s + 0.02; if (u >= 0) g = Math.max(g, 0.35 + 0.75 * Math.exp(-u / 0.32) * (1 - Math.exp(-u / 0.03))); }
    if (t > 42.09) g = Math.max(g, 0.7 + 0.25 * smooth(clamp((t - 42.09) / 0.9)));
    return g + 0.06 * fbm(t * 3.1, 7);
};

// ================================================================ the locust (desert locust, gregarious adult)
// Side view (perched): body along +x (head at +x), 200 units long, feet on y = 40. Colours: v 0 yellow, 1 rosy.
LC.COL = [
    { body: '#cfa63c', dark: '#6a4818', belly: '#e8cf7a', teg: '#c6aa70', spot: '#4e3214', fem: '#d8b44c', tib: '#c49a48', eye: '#4a2c14' },
    { body: '#c08a5a', dark: '#5e3420', belly: '#dcb48a', teg: '#b8946c', spot: '#4a2a18', fem: '#c89a68', tib: '#b0704a', eye: '#3a2214' },
];
LC.ink = 'rgba(40,24,10,0.85)';
LC.side = function (x, v, ph, o = {}) {
    const C = LC.COL[v % 2], r = rngFrom(17 + v * 5), chew = o.chew || 0, step = o.step || 0, sil = o.sil;
    const fill = c => sil ? sil : c;
    x.save(); x.lineJoin = 'round'; x.lineCap = 'round';
    const hd = 6 * chew;   // the head dips when it bites
    // far legs (behind the body, darker)
    x.strokeStyle = fill(shade(C.tib, 0.35)); x.lineWidth = 3.4;
    const sL = Math.sin(step * TAU), sR = Math.sin(step * TAU + Math.PI);
    for (const [hx, kx, ky, fx_] of [[40, 52, 26, 60 + 6 * sR], [26, 20, 28, 30 - 6 * sL]]) { x.beginPath(); x.moveTo(hx, 12); x.lineTo(kx, ky); x.lineTo(fx_, 40); x.lineTo(fx_ + 8, 41); x.stroke(); }
    // far hind leg: femur and tibia behind the abdomen
    x.fillStyle = fill(shade(C.fem, 0.35)); x.beginPath(); x.moveTo(20, 4); x.quadraticCurveTo(-10, -30, -52, -26); x.quadraticCurveTo(-30, -8, 18, 14); x.closePath(); x.fill();
    x.strokeStyle = fill(shade(C.tib, 0.4)); x.lineWidth = 4; x.beginPath(); x.moveTo(-50, -24); x.lineTo(-14, 36); x.lineTo(4, 40); x.stroke();
    // abdomen: a long tapering tube, ringed
    const ab = new Path2D(); ab.moveTo(8, -12); ab.bezierCurveTo(-30, -16, -70, -12, -96, -4); ab.quadraticCurveTo(-104, 2, -96, 8); ab.bezierCurveTo(-70, 16, -30, 18, 8, 15); ab.closePath();
    x.fillStyle = fill(C.body); x.fill(ab);
    if (!sil) {
        x.save(); x.clip(ab);
        x.fillStyle = lg(x, 0, -14, 0, 18, [[0, col(C.dark, 0.55)], [0.35, 'rgba(0,0,0,0)'], [0.75, col(C.belly, 0.5)], [1, col(C.dark, 0.35)]]); x.fillRect(-110, -20, 130, 40);
        x.strokeStyle = col(C.dark, 0.55); x.lineWidth = 1.6; for (let k = 0; k < 9; k++) { const sx = -2 - k * 10.5; x.beginPath(); x.moveTo(sx, -16); x.quadraticCurveTo(sx - 3, 0, sx, 18); x.stroke(); }
        x.restore();
    }
    x.strokeStyle = LC.ink; x.lineWidth = 1.6; x.stroke(ab);
    // forewings (tegmina) folded along the back, past the abdomen: mottled, veined
    const tg = new Path2D(); tg.moveTo(44, -20); tg.bezierCurveTo(0, -26, -70, -22, -118, -12); tg.quadraticCurveTo(-126, -6, -116, -2); tg.bezierCurveTo(-70, -6, 0, -6, 42, -6); tg.closePath();
    x.fillStyle = fill(C.teg); x.fill(tg);
    if (!sil) {
        x.save(); x.clip(tg);
        x.fillStyle = C.spot; for (let k = 0; k < 26; k++) { const px = 30 - r() * 140, py = -18 + r() * 12, rr = 1.6 + r() * 3.4; x.globalAlpha = 0.35 + r() * 0.45; x.beginPath(); x.ellipse(px, py, rr * 1.4, rr, 0.1, 0, TAU); x.fill(); }
        x.globalAlpha = 1; x.strokeStyle = 'rgba(70,44,18,0.4)'; x.lineWidth = 0.9; for (let k = 0; k < 4; k++) { x.beginPath(); x.moveTo(40, -18 + k * 3.5); x.quadraticCurveTo(-40, -22 + k * 4, -116, -10 + k * 2); x.stroke(); }
        x.fillStyle = lg(x, 0, -26, 0, -4, [[0, 'rgba(255,240,200,0.35)'], [1, 'rgba(0,0,0,0.12)']]); x.fillRect(-130, -30, 180, 30);
        x.restore();
    }
    x.strokeStyle = LC.ink; x.lineWidth = 1.4; x.stroke(tg);
    // thorax: the saddle-shaped pronotum with its median ridge and a dark side band
    const th = new Path2D(); th.moveTo(6, -14); th.quadraticCurveTo(18, -27, 48, -24); th.quadraticCurveTo(56, -10, 52, 2); th.quadraticCurveTo(44, 18, 10, 17); th.closePath();
    x.fillStyle = fill(C.body); x.fill(th);
    if (!sil) { x.save(); x.clip(th); x.fillStyle = col(C.dark, 0.5); x.beginPath(); x.moveTo(8, -6); x.quadraticCurveTo(30, -14, 52, -10); x.lineTo(52, -2); x.quadraticCurveTo(30, -4, 8, 4); x.fill();
        x.fillStyle = 'rgba(255,240,190,0.35)'; x.beginPath(); x.moveTo(12, -16); x.quadraticCurveTo(26, -25, 46, -23); x.lineTo(46, -20); x.quadraticCurveTo(26, -21, 12, -12); x.fill(); x.restore(); }
    x.strokeStyle = LC.ink; x.lineWidth = 1.6; x.stroke(th);
    // head: tall oval, sloping face, the big compound eye, mouthparts (mandibles work when it chews)
    x.save(); x.translate(64, -6 + hd); x.rotate(0.12 + chew * 0.18);
    const hp = new Path2D(); hp.ellipse(0, 0, 15, 20, 0.25, 0, TAU);
    x.fillStyle = fill(C.body); x.fill(hp);
    if (!sil) {
        x.save(); x.clip(hp); x.fillStyle = lg(x, -14, 0, 14, 0, [[0, col(C.dark, 0.35)], [1, 'rgba(255,240,190,0.3)']]); x.fillRect(-20, -24, 40, 48); x.restore();
        x.fillStyle = C.eye; x.beginPath(); x.ellipse(3, -7, 7.5, 10, 0.2, 0, TAU); x.fill();
        x.strokeStyle = 'rgba(200,160,90,0.5)'; x.lineWidth = 1; for (let k = -1; k <= 1; k++) { x.beginPath(); x.moveTo(-2 + k * 3, -15); x.lineTo(1 + k * 3, 2); x.stroke(); }
        x.fillStyle = 'rgba(255,250,230,0.85)'; x.beginPath(); x.ellipse(5, -11, 2.2, 3, 0.3, 0, TAU); x.fill();
    }
    x.strokeStyle = LC.ink; x.lineWidth = 1.4; x.stroke(hp);
    // mandibles and palps
    const mo = chew ? 2.5 * Math.abs(Math.sin(ph * TAU * 2)) : 0;
    x.fillStyle = fill(shade(C.body, 0.45)); x.beginPath(); x.moveTo(4, 16); x.lineTo(12 + mo, 24); x.lineTo(2, 22); x.closePath(); x.fill();
    x.beginPath(); x.moveTo(-2, 17); x.lineTo(4 - mo, 26); x.lineTo(-6, 22); x.closePath(); x.fill();
    x.strokeStyle = fill(shade(C.body, 0.3)); x.lineWidth = 1.6; x.beginPath(); x.moveTo(6, 18); x.lineTo(14, 27); x.lineTo(12, 32); x.stroke();
    // antennae: two filiform antennae from between the eyes, curving up and forward, twitching
    const tw = o.tw || 0;
    x.strokeStyle = fill(shade(C.body, 0.4)); x.lineWidth = 2;
    for (const [dx, k] of [[0, 1], [3, 0.85]]) { x.beginPath(); x.moveTo(6 + dx, -18); x.quadraticCurveTo(20 + dx, -48 * k + tw * 6, 44 + dx + tw * 4, -58 * k + tw * 8); x.stroke(); }
    x.restore();
    // near front and middle legs
    x.strokeStyle = fill(C.tib); x.lineWidth = 3.6;
    for (const [hx, kx, ky, fx_] of [[46, 58, 24, 64 + 6 * sL], [30, 26, 28, 36 - 6 * sR]]) { x.beginPath(); x.moveTo(hx, 14); x.lineTo(kx, ky); x.lineTo(fx_, 40); x.stroke(); x.lineWidth = 2.4; x.beginPath(); x.moveTo(fx_, 40); x.lineTo(fx_ + 9, 41); x.stroke(); x.lineWidth = 3.6; }
    // near hind leg: the big femur with its herringbone, the spined tibia folded under it
    const fm = new Path2D(); fm.moveTo(24, 6); fm.bezierCurveTo(4, -22, -30, -36, -56, -30); fm.quadraticCurveTo(-62, -26, -56, -22); fm.bezierCurveTo(-32, -18, 0, -2, 20, 16); fm.closePath();
    x.fillStyle = fill(C.fem); x.fill(fm);
    if (!sil) { x.save(); x.clip(fm); x.strokeStyle = col(C.dark, 0.5); x.lineWidth = 1.3; for (let k = 0; k < 12; k++) { const u = k / 12, px = lerp(16, -50, u), py = lerp(4, -27, u); x.beginPath(); x.moveTo(px - 4, py - 6); x.lineTo(px, py); x.lineTo(px - 4, py + 6); x.stroke(); }
        x.fillStyle = lg(x, 0, -34, 0, 14, [[0, 'rgba(255,245,200,0.35)'], [1, col(C.dark, 0.3)]]); x.fillRect(-70, -40, 100, 60); x.restore(); }
    x.strokeStyle = LC.ink; x.lineWidth = 1.5; x.stroke(fm);
    x.strokeStyle = fill(C.tib); x.lineWidth = 4.6; x.beginPath(); x.moveTo(-56, -26); x.lineTo(-18, 37); x.stroke();
    x.lineWidth = 2.6; x.beginPath(); x.moveTo(-18, 37); x.lineTo(4, 41); x.stroke();
    if (!sil) { x.strokeStyle = 'rgba(60,30,14,0.7)'; x.lineWidth = 1; for (let k = 1; k < 8; k++) { const u = k / 8, px = lerp(-56, -18, u), py = lerp(-26, 37, u); x.beginPath(); x.moveTo(px - 1, py); x.lineTo(px - 5, py + 2); x.stroke(); } }
    x.restore();
};
// Flying (seen from above or below): body along +x, 200 units; ph 0..1 is the wing beat (the span foreshortens)
LC.fly = function (x, v, ph, o = {}) {
    const C = LC.COL[v % 2], sil = o.sil, fill = c => sil ? sil : c;
    const beat = 0.5 + 0.5 * Math.cos(ph * TAU), span = 0.22 + 0.78 * beat, sweep = (ph < 0.5 ? -1 : 1) * 10 * Math.sin(ph * TAU);
    x.save(); x.lineJoin = 'round'; x.lineCap = 'round';
    // hind legs trailing back along the abdomen
    x.strokeStyle = fill(C.tib); x.lineWidth = 3.4;
    for (const sd of [-1, 1]) { x.beginPath(); x.moveTo(10, sd * 9); x.lineTo(-42, sd * 24); x.lineTo(-96, sd * 16); x.stroke(); }
    x.lineWidth = 7; x.strokeStyle = fill(C.fem); for (const sd of [-1, 1]) { x.beginPath(); x.moveTo(8, sd * 9); x.lineTo(-38, sd * 23); x.stroke(); }
    // hindwings: broad translucent fans with radial veins
    for (const sd of [-1, 1]) {
        const tip = [-6 + sweep, sd * 118 * span], root = [12, sd * 6], tr = [-62, sd * (14 + 30 * span)];
        const hw = new Path2D(); hw.moveTo(root[0], root[1]); hw.quadraticCurveTo(10 + sweep * 0.5, sd * 70 * span, tip[0], tip[1]); hw.quadraticCurveTo(-46 + sweep, sd * 104 * span, tr[0], tr[1]); hw.quadraticCurveTo(-30, sd * 10, root[0] - 10, root[1]); hw.closePath();
        x.fillStyle = sil ? col('#2a1a10', 0.38) : 'rgba(236,214,150,0.5)'; x.fill(hw);
        x.strokeStyle = sil ? 'rgba(30,18,10,0.5)' : 'rgba(110,80,40,0.55)'; x.lineWidth = 1.1;
        for (let k = 0; k <= 6; k++) { const u = k / 6, e = P4.v(tip, tr, u); x.beginPath(); x.moveTo(root[0] - 4, root[1]); x.quadraticCurveTo(lerp(root[0], e[0], 0.5) + 4, lerp(root[1], e[1], 0.55), e[0], e[1]); x.stroke(); }
        x.lineWidth = 1.4; x.strokeStyle = sil ? 'rgba(30,18,10,0.6)' : 'rgba(90,60,26,0.6)'; x.stroke(hw);
    }
    // forewings: narrow, opaque, mottled
    for (const sd of [-1, 1]) {
        const tip = [10 + sweep * 1.2, sd * 108 * span], root = [26, sd * 7];
        const fw = new Path2D(); fw.moveTo(root[0], root[1]); fw.quadraticCurveTo(32 + sweep, sd * 60 * span, tip[0] + 6, tip[1]); fw.quadraticCurveTo(tip[0] - 8, tip[1] + sd * 6, tip[0] - 16, tip[1] - sd * 6 * span); fw.quadraticCurveTo(2, sd * 50 * span, 8, sd * 8); fw.closePath();
        x.fillStyle = fill(C.teg); x.fill(fw);
        if (!sil) { x.save(); x.clip(fw); const r = rngFrom(31 + sd); x.fillStyle = C.spot; for (let k = 0; k < 14; k++) { const u = r(), p = P4.v(root, tip, u); x.globalAlpha = 0.4 + r() * 0.4; x.beginPath(); x.ellipse(p[0] + (r() - 0.5) * 10, p[1], 2.5 + r() * 3, 2 + r() * 2, 0, 0, TAU); x.fill(); } x.restore(); }
        x.strokeStyle = LC.ink; x.lineWidth = 1.2; x.stroke(fw);
    }
    // body: abdomen, thorax, head with eyes, antennae
    const ab = new Path2D(); ab.ellipse(-44, 0, 54, 9, 0, 0, TAU);
    x.fillStyle = fill(C.body); x.fill(ab);
    if (!sil) { x.save(); x.clip(ab); x.strokeStyle = col(C.dark, 0.5); x.lineWidth = 1.4; for (let k = 0; k < 8; k++) { const sx = 2 - k * 11; x.beginPath(); x.moveTo(sx, -10); x.quadraticCurveTo(sx - 3, 0, sx, 10); x.stroke(); } x.fillStyle = col(C.dark, 0.4); x.fillRect(-100, -2, 100, 4); x.restore(); }
    x.strokeStyle = LC.ink; x.lineWidth = 1.3; x.stroke(ab);
    const th = new Path2D(); th.ellipse(26, 0, 22, 12.5, 0, 0, TAU); x.fillStyle = fill(C.body); x.fill(th);
    if (!sil) { x.fillStyle = col(C.dark, 0.5); x.fillRect(10, -3, 34, 6); }
    x.strokeStyle = LC.ink; x.stroke(th);
    const hp = new Path2D(); hp.ellipse(54, 0, 12, 11, 0, 0, TAU); x.fillStyle = fill(C.body); x.fill(hp); x.stroke(hp);
    if (!sil) { x.fillStyle = C.eye; for (const sd of [-1, 1]) { x.beginPath(); x.ellipse(56, sd * 8, 6, 4.5, 0, 0, TAU); x.fill(); } x.fillStyle = 'rgba(255,250,230,0.8)'; x.beginPath(); x.arc(58, -9, 1.6, 0, TAU); x.fill(); }
    x.strokeStyle = fill(shade(C.body, 0.4)); x.lineWidth = 2; for (const sd of [-1, 1]) { x.beginPath(); x.moveTo(62, sd * 4); x.quadraticCurveTo(84, sd * 8, 104, sd * 22); x.stroke(); }
    // front and middle legs tucked
    x.strokeStyle = fill(C.tib); x.lineWidth = 2.6; for (const sd of [-1, 1]) for (const [a, b] of [[[36, sd * 10], [44, sd * 22]], [[24, sd * 11], [18, sd * 24]]]) { x.beginPath(); x.moveTo(a[0], a[1]); x.lineTo(b[0], b[1]); x.lineTo(b[0] + 8, b[1] + sd * 4); x.stroke(); }
    x.restore();
};
// ---------------------------------------------------------------- sprites: LOD × variant × wing phase × treatment
// key: kind ('fly' | 'side' | 'chew'), size (body px), variant, phase index, treatment ('lit' | 'sil' | 'mb' (motion
// streak) | 'b1' | 'b2' (depth blur))
LC.NPH = 8;
LC.SPR = {};
LC.sprite = function (kind, size, v, pi, tr = 'lit') {
    const key = kind + size + '_' + v + '_' + pi + tr;
    let c = LC.SPR[key]; if (c) return c;
    if (tr === 'lit' || tr === 'sil') {
        const sc = size / 200, w = Math.ceil((kind === 'fly' ? 250 : 270) * sc + 8), h = Math.ceil((kind === 'fly' ? 260 : 150) * sc + 8);
        c = mkCanvas(w, h); const x = c.getContext('2d');
        const ox = kind === 'fly' ? w * 0.5 + 10 * sc : w * 0.5 + 8 * sc, oy = kind === 'fly' ? h / 2 : h * 0.5 + 8 * sc;
        x.translate(ox, oy); x.scale(sc, sc);
        const o = { sil: tr === 'sil' ? '#24160c' : null };
        if (kind === 'fly') LC.fly(x, v, pi / LC.NPH, o);
        else LC.side(x, v, pi / LC.NPH, Object.assign(o, { chew: kind === 'chew' ? 0.55 + 0.45 * Math.sin(pi / LC.NPH * TAU) : 0, step: kind === 'walk' ? pi / LC.NPH : 0, tw: Math.sin(pi * 1.7) }));
        c.ox = ox; c.oy = oy;
    } else {
        if (tr === 'sbm') {   // a blurred silhouette streak (an insect right at the lens)
            const b0 = LC.sprite(kind, size, v, pi, 'smb'), m = Math.ceil(size * 0.12 + 4);
            c = mkCanvas(b0.width + 2 * m, b0.height + 2 * m); const x = c.getContext('2d'); x.filter = `blur(${0.035 * size + 0.5}px)`; x.drawImage(b0, m, m); c.ox = b0.ox + m; c.oy = b0.oy + m;
            return LC.SPR[key] = c;
        }
        const base = LC.sprite(kind, size, v, pi, tr === 'smb' ? 'sil' : 'lit');
        const mx = tr === 'mb' || tr === 'smb' ? Math.ceil(size * 0.7) : Math.ceil(size * (tr === 'b1' ? 0.05 : 0.14) * 3 + 4), my = tr === 'mb' || tr === 'smb' ? 4 : mx;
        c = mkCanvas(base.width + 2 * mx, base.height + 2 * my); const x = c.getContext('2d');
        if (tr === 'mb' || tr === 'smb') { for (let k = 6; k >= 0; k--) { x.globalAlpha = k === 0 ? 1 : 0.2 * (1 - k / 7); x.drawImage(base, mx - k * size * 0.1, my); } }
        else { x.filter = `blur(${(tr === 'b1' ? 0.04 : 0.12) * size + 0.5}px)`; x.drawImage(base, mx, my); }
        c.ox = base.ox + mx; c.oy = base.oy + my;
    }
    return LC.SPR[key] = c;
};
LC.LODS = [16, 32, 64, 128, 256, 400];
LC.lod = px => { for (const s of LC.LODS) if (px <= s * 1.15) return s; return 400; };
// draw one locust at (x, y), body length px, heading ang (radians, 0 = facing +x), phase 0..1, treatment
LC.put = function (ctx, kind, x, y, px, ang, v, ph, tr = 'lit', a = 1, flip = 1) {
    if (px < 1.5) return;
    const sz = LC.lod(px), pi = ((Math.floor(ph * LC.NPH) % LC.NPH) + LC.NPH) % LC.NPH, c = LC.sprite(kind, sz, v, kind === 'side' ? 0 : pi, tr), k = px / sz;
    ctx.save(); ctx.globalAlpha = a; ctx.translate(x, y); ctx.rotate(ang); ctx.scale(k, k * flip); ctx.drawImage(c, -c.ox, -c.oy); ctx.restore();
};

// ================================================================ the swarm
// A flying layer: n locusts in a wrapping box, depth z (0 far … 1 near) sets size (px0 → px1, geometric), speed
// (parallax), haze and treatment. Each insect has its own wing-beat rate, heading jitter and turbulent drift; all of it
// is a pure function of t. o: { seed, n, box: [x0, y0, x1, y1], z: [z0, z1], px: [px0, px1], v (px/s at px1), ang,
// turb (px at px1), sil (backlit fraction), mb (px above which a motion streak), blur (px above which near-lens blur),
// haze: [colour, a] (far ones sink into it), mask (x, y, z) -> 0..1, kind ('fly'), alpha, angJ (heading jitter) }
LC.swarm = function (ctx, t, o) {
    const r = rngFrom(o.seed * 7919 + 1), [x0, y0, x1, y1] = o.box, sx = x1 - x0, sy = y1 - y0, n = o.n;
    const [z0, z1] = o.z || [0, 1], [p0, p1] = o.px || [6, 60], ang0 = o.ang ?? 0, v0 = o.v ?? 300, turb = o.turb ?? 40;
    const items = [];
    for (let i = 0; i < n; i++) {
        const z = lerp(z0, z1, Math.pow(r(), o.zPow ?? 1)), px = p0 * Math.pow(p1 / p0, z), kv = px / p1;
        const bx = r() * sx, by = r() * sy, va = ang0 + (r() - 0.5) * (o.spread ?? 0.35), vv = v0 * kv * (0.75 + r() * 0.5), f = 13 + r() * 6, ph0 = r(), v = r() < 0.3 ? 1 : 0, sRoll = r(), sd = r() * 100;
        const tx = turb * kv * fbm(t * 0.6 + sd, i % 97), ty = turb * kv * 0.8 * fbm(t * 0.55 + sd + 31, (i + 13) % 97);
        let x = bx + Math.cos(va) * vv * t + tx, y = by + Math.sin(va) * vv * t + ty;
        x = x0 + ((x % sx) + sx) % sx; y = y0 + ((y % sy) + sy) % sy;
        const m = o.mask ? o.mask(x, y, z) : 1; if (m <= 0.02) continue;
        const ang = va + (o.angJ ?? 0.35) * fbm(t * 1.3 + sd, (i + 7) % 97);
        items.push([z, x, y, px * (o.mask && o.maskSize ? (0.6 + 0.4 * m) : 1), ang, f, ph0, v, sRoll, m]);
    }
    items.sort((a, b) => a[0] - b[0]);
    const sil = o.sil ?? 0.5, mb = o.mb ?? 70, bl = o.blur ?? 1e9, al = o.alpha ?? 1;
    for (const [z, x, y, px, ang, f, ph0, v, sRoll, m] of items) {
        const ph = (t * f + ph0) % 1, isSil = sRoll < sil;
        const tr = px > bl ? 'sbm' : px > mb ? (isSil ? 'smb' : 'mb') : px > bl * 0.55 ? 'b1' : (isSil ? 'sil' : 'lit');
        const a = al * Math.min(1, m * 1.5) * (o.haze ? lerp(o.haze[1], 1, z) : 1);
        LC.put(ctx, o.kind || 'fly', x, y, px, ang, v, ph, tr, a, sRoll > 0.5 ? 1 : -1);
    }
};
// a grain of insects for the volume of the swarm: tiny dashes (bodies with blurred wings) and a few glints
LC.speckTile = function (key, dark, light, dens = 1) {
    return W4.cache('LC_speck' + key, 512, 512, (x) => {
        const r = rngFrom(97 + key.length * 13);
        for (let i = 0; i < 3400 * dens; i++) {
            const px = r() * 512, py = r() * 512, L = 0.8 + r() * 2.2, a = (r() - 0.5) * 0.6, lt = r() < 0.12, wv = r() < 0.4;
            for (const dx of [0, 512, -512]) for (const dy of [0, 512, -512]) { const qx = px + dx, qy = py + dy; if (qx < -8 || qx > 520 || qy < -8 || qy > 520) continue;
                if (wv) { x.fillStyle = col(light, 0.16); x.beginPath(); x.ellipse(qx, qy, 1.2, 3.2, a, 0, TAU); x.fill(); }
                x.strokeStyle = lt ? col(light, 0.55 + r() * 0.35) : col(dark, 0.5 + r() * 0.45); x.lineWidth = 1.1 + r() * 1.1; x.lineCap = 'round';
                x.beginPath(); x.moveTo(qx - Math.cos(a) * L, qy - Math.sin(a) * L); x.lineTo(qx + Math.cos(a) * L, qy + Math.sin(a) * L); x.stroke(); }
        }
    });
};
// draw a cached cloud body (a canvas) as a swarm: the grain of insects streams through it (source-atop), optional
// feathered leading edge (feather: [xFrom, xTo] in canvas px: opaque → clear)
LC.volume = function (ctx, t, img, dx, dy, o = {}) {
    const w = img.width, h = img.height, c = pooled('LC_vol' + (o.slot || 0), w, h), x = c.getContext('2d');
    x.setTransform(1, 0, 0, 1, 0, 0); x.globalCompositeOperation = 'source-over'; x.globalAlpha = 1; x.clearRect(0, 0, w, h);
    x.drawImage(img, 0, 0);
    if (o.feather) { x.globalCompositeOperation = 'destination-in'; const g = x.createLinearGradient(o.feather[0], 0, o.feather[1], 0); g.addColorStop(0, 'rgba(0,0,0,1)'); g.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = g; x.fillRect(0, 0, w, h); }
    x.globalCompositeOperation = 'source-atop';
    const tile = LC.speckTile(o.tile || 'a', o.dark || '#2a1a0c', o.light || '#f0d090', o.dens || 1), sp = o.speed || [180, -20];
    for (const [k, a] of [[1, 0.75], [1.9, 0.5]]) {
        const ox = (((t * sp[0] * k) % 512) + 512) % 512, oy = (((t * sp[1] * k) % 512) + 512) % 512; x.globalAlpha = a * (o.grain ?? 1);
        x.save(); x.translate(ox - 512, oy - 512); x.scale(1 / k, 1 / k);
        for (let yy = 0; yy < (h + 1024) * k; yy += 512) for (let xx = 0; xx < (w + 1024) * k; xx += 512) x.drawImage(tile, xx, yy);
        x.restore();
    }
    ctx.save(); ctx.globalAlpha = o.alpha ?? 1; ctx.drawImage(c, dx, dy, o.w || w, o.h || h); ctx.restore();
};

// ================================================================ the wind: gust fronts travel west across the land
// east is screen left: each stop hit sends a gust front rushing to the right; once the swarm is close it never drops
LC.windAt = function (x, t, sp = 1500) {
    let g = 0.28 + 0.05 * fbm(t * 2.2 + x * 0.004, 3);
    for (const s of LC.STOP) { const u = t - s + 0.02 - (x + 150) / sp; if (u > 0) g = Math.max(g, 0.28 + 0.8 * Math.exp(-u / 0.42) * (1 - Math.exp(-u / 0.045))); }
    if (t > 42.0) g = Math.max(g, 0.62 + 0.3 * smooth(clamp((t - 42.0) / 1.0)) + 0.1 * fbm(t * 3 + x * 0.006, 9));
    if (t > 46.45) g = lerp(g, 0.16 + 0.04 * fbm(t * 1.5 + x * 0.004, 4), smooth(clamp((t - 46.45) / 0.3)));   // after the swarm: the wind drops
    return g;
};
LC.LF = QT.lit(0.6, '#ffd6a0', '#3a2a34', '#ffe4b8', { rimK: 0.85, rimA: 0.6 });   // late sun from the west (right)

// ================================================================ the field at the edge of the village (LC1a, LC1b, LC6)
LC.YH = 900;   // horizon
LC.ps = y => Math.max(0.02, (y - LC.YH) / 500);   // perspective scale of the ground at screen y
LC.fieldBG = function () {
    const Lw = LC.LF.Lw;
    return W4.cache('LC_fieldBG', W + 200, H, (x) => {
        x.translate(100, 0);
        W4.sky(x, -100, 0, W + 200, LC.YH + 20, [[0, '#7f8ea4'], [0.4, '#b8b2a8'], [0.75, '#e6c89c'], [1, '#f2d4a2']], { wash: 0.3, sun: [880, 640, 40, '#fff2cc', 0.85] });
        x.drawImage(W4.cloudField('LC_fhi', W + 200, 420, 61, { oct: [[600, 50, 0.55], [220, 22, 0.28], [70, 10, 0.17]], env: v => 0.8 + 0.4 * Math.sin(v * Math.PI), th: 0.52, soft: 0.14, sun: [980, 600], off: 26, light: '#fff0d6', base: '#d8c6b4', shade: '#9a90a0', amb: 0.55, edgeK: 1.1, thickK: 0.7, alpha: 0.75 }), -100, 60);
        x.drawImage(W4.streaks('LC_fst', W + 200, 260, 9, '#f6e2c0', 0.4), -100, 560);
        // the eastern desert: low pale ridges on the left horizon
        x.fillStyle = 'rgba(206,178,140,1)'; x.beginPath(); x.moveTo(-100, LC.YH + 4); for (let i = 0; i <= 20; i++) { const xx = -100 + i * 32; x.lineTo(xx, LC.YH - 16 - 22 * Math.sin(i * 0.9) * Math.sin(i * 0.37) - (i < 10 ? 10 : 0)); } x.lineTo(560, LC.YH + 4); x.closePath(); x.fill();
        // the village on its rise to the west (right): roofs, a temple pylon, a grove
        const far = 'rgba(196,170,138,1)';
        for (let i = 0; i < 14; i++) { x.save(); x.globalAlpha = 0.7; W4.palm(x, 330 + i * 58 + (i * 37 % 30), LC.YH + 6, 0.2 + (i % 3) * 0.03, 300 + i, 0, { L: Lw, noDates: true, frond: '#7e8a5e', trunk: '#9a8468' }); x.restore(); }
        x.fillStyle = far; for (let i = 0; i < 8; i++) { const bx = 560 + i * 62, bh = 22 + (i * 29 % 26); x.fillRect(bx, LC.YH - bh, 54 + (i % 3) * 10, bh + 4); }
        x.save(); x.globalAlpha = 0.85; W4.pylon(x, 850, LC.YH + 2, 0.3, Lw, { c: '#d2b892' }); x.restore();
        W4.fade(x, 300, 700, W + 100, 220, '#ecd2a8', 0.38);
        // the earth of the field
        x.fillStyle = lg(x, 0, LC.YH, 0, H, [[0, '#8a7a4a'], [0.12, '#6a6236'], [0.5, '#4e4426'], [1, '#2e2616']]); x.fillRect(-100, LC.YH, W + 200, H - LC.YH);
        // the canal across the middle distance and its far bank; a shaduf on the near bank at the left
        const cy0 = LC.YH + 30; x.fillStyle = lg(x, 0, cy0, 0, cy0 + 14, [[0, '#c8c0b0'], [1, '#e8d4ae']]); x.beginPath(); x.moveTo(-100, cy0 + 2); x.quadraticCurveTo(400, cy0 - 4, W + 100, cy0 + 8); x.lineTo(W + 100, cy0 + 18); x.quadraticCurveTo(400, cy0 + 12, -100, cy0 + 16); x.closePath(); x.fill();
        x.strokeStyle = 'rgba(90,70,40,0.6)'; x.lineWidth = 2; x.beginPath(); x.moveTo(-100, cy0 + 16); x.quadraticCurveTo(400, cy0 + 12, W + 100, cy0 + 18); x.stroke();
        x.save(); x.translate(70, cy0 + 4); x.strokeStyle = '#5a4428'; x.lineWidth = 3; x.beginPath(); x.moveTo(-10, 0); x.lineTo(0, -46); x.lineTo(10, 0); x.stroke(); x.lineWidth = 2.4; x.beginPath(); x.moveTo(-34, -30); x.lineTo(52, -58); x.stroke(); x.fillStyle = '#6a5034'; x.beginPath(); x.arc(-34, -28, 6, 0, TAU); x.fill(); x.lineWidth = 1; x.beginPath(); x.moveTo(52, -58); x.lineTo(52, -20); x.stroke(); x.beginPath(); x.ellipse(52, -18, 5, 4, 0, 0, TAU); x.fill(); x.restore();
        // the far field: rows of young wheat dissolving into the distance (painted once; the wind sheen is live)
        const r = rngFrom(5);
        for (let y = cy0 + 22; y < 1090; y += 2 + LC.ps(y) * 6) {
            const s = LC.ps(y), c = col(mix('#7c9a46', '#a8a878', clamp(1 - s * 2.2)), 0.95);
            x.strokeStyle = c; x.lineWidth = Math.max(1, 3 * s);
            x.beginPath(); for (let xx = -100; xx < W + 100; xx += 3 + 8 * s) { const hh = (16 + r() * 10) * s + 1; x.moveTo(xx, y); x.lineTo(xx + (r() - 0.3) * 4 * s, y - hh); } x.stroke();
            x.strokeStyle = col('#3a4a22', 0.35); x.lineWidth = 1; x.beginPath(); x.moveTo(-100, y + 0.5); x.lineTo(W + 100, y + 0.5); x.stroke();
        }
        P4.texAtop(x, 'wash', 0.25, 'soft-light', 2);
    });
};
// a sheen of wind on the far field: lighter bands sweeping right with each gust front
LC.fieldSheen = function (ctx, t, y0, y1, a = 1) {
    ctx.save(); ctx.globalCompositeOperation = 'screen';
    for (const s of LC.STOP) { const u = t - s; if (u < -0.1 || u > 1.6) continue;
        const xf = -300 + u * 1500;
        for (const [dx, k] of [[0, 1], [-260, 0.6], [-520, 0.35]]) { const g = ctx.createLinearGradient(xf + dx - 160, 0, xf + dx + 60, 0); g.addColorStop(0, 'rgba(255,240,190,0)'); g.addColorStop(0.7, `rgba(255,240,190,${0.22 * k * a * Math.exp(-u / 0.9)})`); g.addColorStop(1, 'rgba(255,240,190,0)'); ctx.fillStyle = g; ctx.fillRect(xf + dx - 160, y0, 220, y1 - y0); } }
    ctx.restore();
};
// rows of young wheat (strip 0 → 1: green → bitten to bare stubble). Plants bend with LC.windAt; the near rows grow
// in perspective. o: { y0, y1, strip, seed, cam: [x shift] }
LC.wheat = function (ctx, t, o) {
    const strip = o.strip || 0, r = rngFrom(o.seed || 11), y0 = o.y0 ?? 1080, y1 = o.y1 ?? 1960, YH = o.yh ?? LC.YH, KS = o.k || 1, ps = y => Math.max(0.02, (y - YH) / 500) * KS;
    ctx.save(); ctx.lineCap = 'round';
    for (let y = y0; y < y1; y += 3 + ps(y) * 13) {
        const s = ps(y), sp = 7 + 24 * s, haze = clamp(1 - s * 1.6);
        const cS = col(mix(mix('#4e6e2a', '#b8a060', strip), '#a8a878', haze * 0.6)), cL = col(mix(mix('#86a844', '#c8aa6a', strip), '#c0c090', haze * 0.6)), cE = col(mix(mix('#a8b858', '#b89a58', strip), '#c8c098', haze * 0.6));
        for (let x = -60 + r() * sp; x < W + 60; x += sp * (0.7 + r() * 0.6)) {
            if (o.skip && o.skip(x, y)) { r(); r(); r(); continue; }
            const w = LC.windAt(x, t), hh = (70 + r() * 40) * s * (1 - 0.6 * strip * (0.6 + r() * 0.4)), ph = r() * 6.28, lean = r() - 0.5;
            const b = (0.12 + 0.55 * w) * (1 - strip * 0.7) + 0.08 * Math.sin(t * 9 * w + ph + x * 0.03) * w + lean * 0.12;
            const tip = [x + Math.sin(b) * hh, y - Math.cos(b) * hh], mid = [x + Math.sin(b * 0.4) * hh * 0.5, y - hh * 0.55];
            ctx.strokeStyle = r() < 0.5 ? cS : cL; ctx.lineWidth = Math.max(0.8, 2.4 * s);
            ctx.beginPath(); ctx.moveTo(x, y); ctx.quadraticCurveTo(mid[0], mid[1], tip[0], tip[1]); ctx.stroke();
            if (strip < 0.5) {
                // two leaf blades arching out and streaming with the wind
                ctx.strokeStyle = cL; ctx.lineWidth = Math.max(0.8, 3.2 * s * (1 - strip * 2));
                for (const [u, sd] of [[0.3, -1], [0.55, 1]]) { const p = [lerp(x, tip[0], u * u), lerp(y, tip[1], u)], L = hh * 0.55, a0 = -Math.PI / 2 + sd * 0.9 + b * 1.6;
                    ctx.beginPath(); ctx.moveTo(p[0], p[1]); ctx.quadraticCurveTo(p[0] + Math.cos(a0) * L * 0.6, p[1] + Math.sin(a0) * L * 0.6, p[0] + Math.cos(a0 + sd * 0.9 + b) * L + w * 14 * s, p[1] + Math.sin(a0 + 0.9) * L * 0.4); ctx.stroke(); }
                // the young ear
                if (s > 0.25) { const ea = Math.atan2(tip[1] - mid[1], tip[0] - mid[0]); ctx.save(); ctx.translate(tip[0], tip[1]); ctx.rotate(ea); ctx.fillStyle = cE; ctx.beginPath(); ctx.ellipse(5 * s, 0, 9 * s, 2.6 * s + 0.5, 0, 0, TAU); ctx.fill(); ctx.restore(); }
            } else if (s > 0.3 && r() < 0.5) {   // ragged bitten tips
                ctx.strokeStyle = 'rgba(90,70,40,0.8)'; ctx.lineWidth = Math.max(0.8, 1.6 * s); ctx.beginPath(); ctx.moveTo(tip[0], tip[1]); ctx.lineTo(tip[0] + 6 * s, tip[1] + 4 * s); ctx.stroke();
            }
        }
        if (o.after) o.after(ctx, y, s);
    }
    ctx.restore();
};
// dust streaming off the ground in sheets on the gusts (and continuously when the swarm is near)
LC.dustSheets = function (ctx, t, y0, y1, k = 1, c = '#d8bc8c') {
    ctx.save();
    for (let i = 0; i < 14; i++) {
        const sd = hash(i * 3.7 + 1), yy = lerp(y0, y1, hash(i * 1.9 + 2)), L = 220 + 360 * hash(i * 5.1), vx = 900 + 700 * hash(i * 2.3);
        let a = 0; for (const s of LC.STOP) { const u = t - s - 0.05 - i * 0.012; if (u > 0) a = Math.max(a, Math.exp(-u / 0.6) * (1 - Math.exp(-u / 0.08))); }
        if (t > 42.0) a = Math.max(a, 0.5 * (1 - smooth(clamp((t - 46.45) / 0.3))));
        if (a < 0.02) continue;
        const x = ((t * vx + sd * 2400) % 2400) - 600;
        const g = ctx.createRadialGradient(0, 0, 0, 0, 0, 1); g.addColorStop(0, col(c, 0.22 * a * k)); g.addColorStop(1, col(c, 0));
        ctx.save(); ctx.translate(x, yy); ctx.scale(L, 26 + 40 * hash(i * 7.7)); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, 1, 0, TAU); ctx.fill(); ctx.restore();
    }
    ctx.restore();
};
// the far swarm rising on the eastern horizon: a dark band of insects (k 0 → 1 grows it)
LC.farBand = function () {
    return W4.cloudField('LC_farband', 1400, 420, 71, { oct: [[260, 90, 0.5], [110, 44, 0.27], [44, 18, 0.15], [16, 8, 0.08]], env: v => smooth(clamp((v - 0.12) / 0.5)) * 1.25, th: 0.42, soft: 0.12, sun: [1500, 200], off: 16,
        light: '#b08a54', base: '#6a5034', shade: '#3a2a1c', amb: 0.4, edgeK: 1.0, thickK: 1.0, alpha: 0.95, cutBase: false });
};
LC.farSwarm = function (ctx, t, x, yb, w, h, k, o = {}) {
    if (k <= 0.01) return;
    const img = LC.farBand();
    LC.volume(ctx, t, img, x, yb - h, { w, h, alpha: k, feather: [img.width * (o.edge ?? 0.55), img.width * 0.95], speed: [120, -6], slot: 1, dark: '#24160c', light: '#e8c890', grain: 0.8 });
};

// ================================================================ the sycamore fig at the field's edge
LC.figSkel = function (seed) {
    const key = 'LC_figsk' + seed; if (LC[key]) return LC[key];
    const r = rngFrom(seed), segs = [], tips = [];
    const grow = (p, ang, L, w, d) => {
        const q = [p[0] + Math.sin(ang) * L, p[1] - Math.cos(ang) * L], m = [lerp(p[0], q[0], 0.5) + (r() - 0.5) * L * 0.2, lerp(p[1], q[1], 0.5)];
        segs.push({ p, m, q, w0: w, w1: w * 0.72, d });
        if (d >= 4 || L < 40) { tips.push({ q, ang, d }); return; }
        const n = d === 0 ? 3 : 2 + (r() < 0.35 ? 1 : 0);
        for (let i = 0; i < n; i++) { const a = ang + (i / (n - 1 || 1) - 0.5) * (d === 0 ? 1.7 : 1.1) + (r() - 0.5) * 0.3; grow(q, a, L * (0.66 + r() * 0.16), w * 0.68, d + 1); }
    };
    grow([0, 0], 0.04, 170, 40, 0);
    const leaves = [];
    for (const tp of tips) for (let k = 0; k < 24; k++) { const a = r() * TAU, rr = Math.sqrt(r()) * 110; leaves.push({ x: tp.q[0] + Math.cos(a) * rr * 1.2, y: tp.q[1] + Math.sin(a) * rr * 0.75 - 10, rot: r() * TAU, s: 0.8 + r() * 0.5, h: r(), c: r(), ph: r() * 6.28 }); }
    leaves.sort((a, b) => a.y - b.y);
    return LC[key] = { segs, tips, leaves };
};
LC.fig = function (ctx, x, y, s, t, strip, o = {}) {
    const S = LC.figSkel(o.seed || 13), wind = LC.windAt(x, t), lx = 0.6;
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    const sway = (wind - 0.28) * 0.05 + 0.012 * Math.sin(t * 2.1);
    const bend = p => { const h = clamp(-p[1] / 600); return [p[0] + sway * 600 * h * h, p[1]]; };
    // shadow pool under the crown
    ctx.save(); ctx.globalCompositeOperation = 'multiply'; ctx.fillStyle = rg(ctx, 40, 8, 0, 300, [[0, `rgba(60,44,30,${0.45 * (1 - strip * 0.6)})`], [1, 'rgba(60,44,30,0)']]); ctx.scale(1, 0.18); ctx.beginPath(); ctx.arc(40, 40, 300, 0, TAU); ctx.fill(); ctx.restore();
    // branches: bark grey-brown, lit on the sun side
    ctx.lineCap = 'round';
    for (const pass of [0, 1, 2]) for (const g of S.segs) {
        const p = bend(g.p), m = bend(g.m), q = bend(g.q);
        ctx.strokeStyle = pass === 0 ? '#3e3226' : pass === 1 ? '#6e5e4a' : 'rgba(255,224,170,0.45)';
        ctx.lineWidth = pass === 0 ? g.w0 + 4 : pass === 1 ? g.w0 : g.w0 * 0.22;
        const off = pass === 2 ? g.w0 * 0.3 : 0;
        ctx.beginPath(); ctx.moveTo(p[0] + off, p[1]); ctx.quadraticCurveTo(m[0] + off, m[1], q[0] + off, q[1]); ctx.stroke();
    }
    // the crown's shadowed interior (a dark mass behind the leaves), thinning as it is eaten
    if (strip < 0.9) { ctx.fillStyle = col('#24341a', 0.85 * (1 - strip)); for (const tp of S.tips) { const p = bend(tp.q); ctx.beginPath(); ctx.ellipse(p[0] + 6, p[1] - 4, 100, 66, 0, 0, TAU); ctx.fill(); } }
    // leaves: broad, rounded, two greens, lit from the west; they flutter and vanish as they are eaten
    for (const L of S.leaves) {
        if (L.h < strip) continue;
        const p = bend([L.x, L.y]), fl = Math.sin(t * (6 + 10 * wind) + L.ph) * 0.35 * wind;
        const lit = clamp(0.5 + (L.x / 300) * lx * 0.6 - (L.y + 400) / 900);
        const base = mix(mix('#3e5e2a', '#6a8a3a', L.c), '#98a058', 0.15), c2 = mix(base, '#e8e0a0', 0.35 * lit), cS = mix(base, '#1a2a14', 0.45 * (1 - lit));
        ctx.save(); ctx.translate(p[0] + wind * 16 * Math.sin(L.ph), p[1]); ctx.rotate(L.rot + fl + wind * 0.4); ctx.scale(L.s, L.s);
        ctx.fillStyle = col(cS); ctx.beginPath(); ctx.ellipse(1.5, 2, 21, 15, 0, 0, TAU); ctx.fill();
        ctx.fillStyle = col(c2); ctx.beginPath(); ctx.ellipse(0, 0, 20, 14, 0, 0, TAU); ctx.fill();
        ctx.strokeStyle = col(cS, 0.6); ctx.lineWidth = 1.2; ctx.beginPath(); ctx.moveTo(-16, 0); ctx.lineTo(16, 0); ctx.stroke();
        ctx.restore();
    }
    ctx.restore();
};

// ================================================================ linen in the wind and the hoe
// a strip of linen fixed along a → b, streaming toward +x (wind 0 hangs, 1 flies flat); the folds are shaded by the
// slope of the ripple (light on the crests that face the sun, dark in the troughs)
LC.cloth = function (ctx, a, b, len, t, wind, c, seed, o = {}) {
    const N = 18, top = [], bot = [], sh = [];
    const hang = 1 - clamp(wind), fr = 9 + 9 * wind, amp = (6 + 16 * wind) * (o.amp ?? 1) * len / 200;
    for (let i = 0; i <= N; i++) {
        const u = i / N, ph = u * 6.5 - t * fr + seed, wv = Math.sin(ph) * amp * u + Math.sin(u * 11 - t * fr * 1.7 + seed * 2) * amp * 0.35 * u;
        const dx = u * len * (0.25 + 0.75 * wind), dy = u * len * hang * 0.95 + u * u * 14 * hang;
        top.push([a[0] + dx, a[1] + dy + wv]); bot.push([b[0] + dx * (o.taper ?? 0.96), b[1] + dy + wv * 1.15 + u * u * 6]);
        sh.push(Math.cos(ph) * Math.min(1, u * 4));
    }
    ctx.save();
    for (let i = 0; i < N; i++) {
        const k = sh[i], cc = k > 0 ? mix(c, o.light || '#fff6e4', 0.3 * k) : mix(c, o.dark || '#5a4a38', -0.62 * k);
        ctx.fillStyle = col(cc, o.a ?? 1); ctx.beginPath(); ctx.moveTo(top[i][0], top[i][1]); ctx.lineTo(top[i + 1][0] + 0.6, top[i + 1][1]); ctx.lineTo(bot[i + 1][0] + 0.6, bot[i + 1][1]); ctx.lineTo(bot[i][0], bot[i][1]); ctx.closePath(); ctx.fill();
    }
    ctx.strokeStyle = o.ink || 'rgba(60,40,24,0.45)'; ctx.lineWidth = o.lw || 1.6; ctx.beginPath(); top.forEach((p, i) => i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])); ctx.stroke();
    ctx.beginPath(); bot.forEach((p, i) => i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])); ctx.stroke();
    ctx.restore();
    return { top, bot };
};
// the Egyptian hoe (mer): a wooden handle, a broad wooden blade lashed to it at an acute angle by a twisted rope.
// h1 the upper hand, h2 the lower hand (figure space); the blade hangs from the far end toward the ground
LC.hoe = function (c, h1, h2, Lw, o = {}) {
    const d = P4.nrm(P4.sub(h2, h1)), L = o.L ?? 470, E = P4.add(h1, P4.mul(d, L)), B = P4.add(h1, P4.mul(d, -40));
    const ang = Math.atan2(d[1], d[0]) + (o.side ?? 1) * 2.35, bl = o.bl ?? 230, T = P4.add(E, [Math.cos(ang) * bl, Math.sin(ang) * bl]);
    c.save(); c.lineCap = 'round';
    // blade: a long flat paddle, wider toward its tip
    const n = [-Math.sin(ang), Math.cos(ang)], bp = new Path2D();
    bp.moveTo(E[0] + n[0] * 8, E[1] + n[1] * 8); bp.lineTo(T[0] + n[0] * 22, T[1] + n[1] * 22); bp.quadraticCurveTo(T[0] + Math.cos(ang) * 16, T[1] + Math.sin(ang) * 16, T[0] - n[0] * 22, T[1] - n[1] * 22); bp.lineTo(E[0] - n[0] * 8, E[1] - n[1] * 8); bp.closePath();
    c.fillStyle = '#7a5a36'; c.fill(bp); c.strokeStyle = 'rgba(40,24,12,0.8)'; c.lineWidth = 3; c.stroke(bp);
    c.strokeStyle = 'rgba(255,220,170,0.35)'; c.lineWidth = 4; c.beginPath(); c.moveTo(E[0] + n[0] * 5, E[1] + n[1] * 5); c.lineTo(T[0] + n[0] * 17, T[1] + n[1] * 17); c.stroke();
    // handle
    c.strokeStyle = 'rgba(40,24,12,0.9)'; c.lineWidth = 17; c.beginPath(); c.moveTo(B[0], B[1]); c.lineTo(E[0], E[1]); c.stroke();
    c.strokeStyle = '#8a6a40'; c.lineWidth = 12; c.stroke(); c.strokeStyle = 'rgba(255,226,180,0.4)'; c.lineWidth = 3; c.beginPath(); c.moveTo(B[0] - 3, B[1] - 3); c.lineTo(E[0] - 3, E[1] - 3); c.stroke();
    // the rope between the handle and the blade
    const r1 = P4.add(h1, P4.mul(d, L * 0.62)), r2 = P4.add(E, [Math.cos(ang) * bl * 0.45, Math.sin(ang) * bl * 0.45]);
    c.strokeStyle = '#5a4428'; c.lineWidth = 7; c.beginPath(); c.moveTo(r1[0], r1[1]); c.lineTo(r2[0], r2[1]); c.stroke();
    c.strokeStyle = 'rgba(220,190,140,0.6)'; c.lineWidth = 2; c.setLineDash([5, 6]); c.stroke(); c.setLineDash([]);
    c.restore();
    return { E, T };
};

// ================================================================ LC1a: the field; the east wind arrives in gusts
LC.N1 = { x: 690, y: 1500, s: 0.6 };
LC.nakhtPF1 = function (tt) {
    // hoeing toward the east (fd -1, screen left): the hoe swings up and bites down; on the second stop the gust hits
    // his face: he straightens and throws a forearm across his eyes; the third stop staggers him a half step
    const stroke = u => { const up = Math.max(0, Math.sin(u * Math.PI)); return { fd: -1, yaw: -0.22, x: 0, lean: 0.36 - 0.1 * up, bend: 0.22, hipY: -418, shrug: 0.1,
        armR: { w: [-120 - 30 * up, -380 - 200 * up], hand: 'grip', bend: 1, front: true }, armL: { w: [-40 - 10 * up, -470 - 160 * up], hand: 'grip', bend: 1 },
        legL: { f: [-96, 0] }, legR: { f: [64, 0] }, head: { ex: { yaw: -0.2, lookY: 0.5, browIn: 0.2, pitch: 0.18 } } }; };
    const hit = { fd: -1, yaw: -0.3, x: 18, lean: -0.08, bend: 0.04, hipY: -436, shrug: 0.45,
        armR: { w: [-70, -430], hand: 'grip', bend: 1 }, armL: { w: K => P4.add(K.face.brow, [-30, 2]), hand: 'cover', bend: 1, front: true, ha: 0.3 },
        legL: { f: [-96, 0] }, legR: { f: [70, 0] }, head: { dx: 4, ex: { yaw: -0.34, squint: 0.85, browIn: 0.9, browDown: 0.4, jaw: 0.08, frown: 0.5, pitch: -0.06, lookX: -0.4 } } };
    const stag = Object.assign({}, hit, { x: 40, lean: -0.14, legR: { f: [104, 0] }, head: { dx: 6, ex: { yaw: -0.36, squint: 0.95, browIn: 1, browDown: 0.5, jaw: 0.12, frown: 0.6, pitch: -0.1, lookX: -0.5 } } });
    const peer = Object.assign({}, stag, { lean: -0.04, head: { dx: 4, ex: { yaw: -0.4, squint: 0.65, browIn: 0.8, browUp: 0.2, frown: 0.4, lookX: -0.8, lookY: -0.1 } } });
    return HU.seq([[39.30, stroke(0.0)], [39.52, stroke(1)], [39.70, stroke(0.02)], [39.90, stroke(0.35)], [39.966, stroke(0.3)], [40.06, hit], [40.29, hit], [40.33, stag], [40.6, peer]], tt);
};
// chaff and torn leaves tumbling across on the gust fronts
LC.chaff = function (ctx, t, y0, y1, n, k = 1, c = '#d8c08a') {
    ctx.save(); ctx.lineCap = 'round';
    for (let i = 0; i < n; i++) {
        const yy = lerp(y0, y1, hash(i * 2.1 + 5)), vx = 700 + 900 * hash(i * 3.3), sz = 3 + 6 * hash(i * 7.1);
        let a = 0; for (const s of LC.STOP) { const u = t - s - 0.04 - hash(i) * 0.1; if (u > 0) a = Math.max(a, Math.exp(-u / 0.5) * (1 - Math.exp(-u / 0.05))); }
        if (t > 42.0) a = Math.max(a, 0.8 * (1 - smooth(clamp((t - 46.45) / 0.3))));
        if (a * k < 0.05) continue;
        const x = ((t * vx + hash(i * 9.7) * 2600) % 2600) - 700, y = yy - 30 * Math.sin(t * 5 + i) - 60 * fbm(t * 1.3 + i, i % 50), ang = t * (8 + 10 * hash(i * 4.4)) + i;
        ctx.strokeStyle = col(mix(c, '#7a6a3a', hash(i * 6.6)), a * k); ctx.lineWidth = sz * 0.5;
        ctx.beginPath(); ctx.moveTo(x - Math.cos(ang) * sz, y - Math.sin(ang) * sz * 0.4); ctx.lineTo(x + Math.cos(ang) * sz, y + Math.sin(ang) * sz * 0.4); ctx.stroke();
    }
    ctx.restore();
};
LC.shot1a = function (ctx, t, lt, dur) {
    const u = lt / dur, LT = LC.LF, Lw = LT.Lw, pan = -100 + 46 * u;
    ctx.save();
    // slow push and drift with the wind
    const z = 1.0 + 0.04 * u; ctx.translate(W / 2, 1200); ctx.scale(z, z); ctx.translate(-W / 2, -1200);
    ctx.drawImage(LC.fieldBG(), pan, 0);
    // the first hint of the swarm on the eastern horizon: a brown smudge under the clouds
    LC.farSwarm(ctx, t, -160, LC.YH + 6, 820, 70 + 30 * u, 0.5 + 0.2 * u, { edge: 0.3 });
    LC.fieldSheen(ctx, t, 930, 1090, 1);
    // middle distance: palms by the canal (live, whipping)
    for (const [px, py, ps, sd] of [[860, 1050, 0.42, 3], [960, 1040, 0.36, 4], [1040, 1062, 0.46, 5]]) {
        const w = LC.windAt(px, t); W4.palm(ctx, px + pan + 100, py, ps, sd, t * (1 + w), { wind: w * 2.2, L: Lw, noDates: true }); }
    W4.haze(ctx, 960, 1100, '#e8cfa4', 0.18);
    // the sycamore fig at the field's edge, and the linen left on its branch
    LC.fig(ctx, 150, 1330, 1.12, t, 0, { seed: 13 });
    const wl = LC.windAt(220, t);
    LC.cloth(ctx, [262, 1082], [262, 1112], 90 + 80 * wl, t, clamp(wl * 1.05), '#ece2c8', 3, { amp: 1.2 });
    // the wheat up to the dyke path, with Nakht standing in it at his row
    const N = LC.N1;
    let done = false;
    LC.wheat(ctx, t, { y0: 1090, y1: 1700, strip: 0, seed: 11, after: (c, y) => {
        if (y < N.y || done) return; done = true;
        const [Lc, lx] = QT.layer('LC_n1', c);
        QT.humanLive(lx, N.x, N.y, N.s, C4.nakht, LC.nakhtPF1, LT, t, { live: { seed: 1.3 }, wind: -1.4 * LC.windAt(N.x, t),
            props: (cc, K, arms, st) => { if (st !== 'back') return; const h1 = arms.L.Wr, h2 = arms.R.Wr; if (t < 40.06) LC.hoe(cc, h1, h2, Lw, { L: 520, side: -1 });
                else { const g = arms.R.Wr; LC.hoe(cc, P4.add(g, [0, -60]), P4.add(g, [-30, 60]), Lw, { L: 460, side: -1 }); } } });
        LC.shadow(c, Lc, N.y, { a: 0.4, k: 0.16, skew: -1.4, blur: 5 });
        c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.drawImage(Lc, 0, 0); c.restore();
    } });
    // the dyke path along the field (near): packed earth, his water jar and basket, dust torn off it by the gusts
    ctx.fillStyle = lg(ctx, 0, 1690, 0, H, [[0, '#a88a5a'], [0.08, '#c4a474'], [0.5, '#9a7c50'], [1, '#5e4a30']]);
    ctx.beginPath(); ctx.moveTo(-60, 1712); ctx.quadraticCurveTo(500, 1684, W + 60, 1706); ctx.lineTo(W + 60, H + 40); ctx.lineTo(-60, H + 40); ctx.closePath(); ctx.fill();
    ctx.save(); ctx.beginPath(); ctx.rect(0, 1680, W, 260); ctx.clip(); P4.texAtop(ctx, 'sand', 0.0, 'source-over', 1); ctx.restore();
    W4.tufts(ctx, -40, 1700, W + 40, 1760, 40, 23, '#6a7a3a', t, LC.windAt(500, t) * 1.5);
    P4.contact(ctx, 300, 1820, 70, 12, 0.45);
    W4.jar(ctx, 300, 1822, 0.62, Lw, {});
    P4.contact(ctx, 860, 1800, 90, 14, 0.4);
    W4.basket(ctx, 860, 1800, 0.7, Lw, 3, {});
    for (const [s0, x0] of [[39.966, 200], [40.298, 560], [39.403, 820]]) W4.dust(ctx, x0, 1730, 1.6, t, s0 + 0.03, 40 + x0, '#d8bc8c', { n: 14, life: 1.4, dir: -0.25, spread: 0.5 });
    LC.dustSheets(ctx, t, 1000, 1700, 1.4);
    LC.chaff(ctx, t, 900, 1800, 70, 1);
    ctx.restore();
    LC.nearLeaves(ctx, t, 0.4);
};
// big soft wheat blades right at the lens (bottom corners), streaming with the wind
LC.nearLeaves = function (ctx, t, k = 1, strip = 0) {
    const c = pooled('LC_near', W, 640), x = c.getContext('2d'); x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, W, 640); x.lineCap = 'round';
    const r = rngFrom(77);
    for (let i = 0; i < 16; i++) {
        const bx = i < 8 ? r() * 300 - 60 : W - r() * 300 + 60, by = 640 + r() * 60, h = 260 + r() * 300, w = LC.windAt(bx, t), ph = r() * 6.3;
        const b = 0.15 + 0.6 * w + 0.1 * Math.sin(t * 8 * w + ph) * w, tip = [bx + Math.sin(b) * h, by - Math.cos(b) * h], mid = [bx + Math.sin(b * 0.4) * h * 0.5, by - h * 0.55];
        x.strokeStyle = col(mix(mix('#3e5a22', '#6a5a30', strip), '#2a3a18', r() * 0.6)); x.lineWidth = 14 + r() * 10;
        x.beginPath(); x.moveTo(bx, by); x.quadraticCurveTo(mid[0], mid[1], tip[0], tip[1]); x.stroke();
        x.strokeStyle = col(mix('#9ab85a', '#c8aa6a', strip), 0.5); x.lineWidth = 4; x.beginPath(); x.moveTo(bx + 4, by); x.quadraticCurveTo(mid[0] + 4, mid[1], tip[0] + 2, tip[1]); x.stroke();
    }
    ctx.save(); ctx.globalAlpha = k; ctx.filter = 'blur(7px)'; ctx.drawImage(c, 0, H - 640); ctx.restore();
};

// ================================================================ the swarm wall (LC1b far, LC2, LC3)
// a towering cloud of insects, lit from the low western sun (right): billowed top, a dense dark base
LC.wall = function () {
    return W4.cloudField('LC_wall', 1200, 1000, 83, { oct: [[380, 160, 0.5], [150, 70, 0.27], [60, 28, 0.15], [22, 10, 0.08]], env: v => smooth(clamp((v - 0.04) / 0.55)) * 1.35, th: 0.46, soft: 0.1, sun: [1500, 300], off: 22,
        light: '#d8a868', base: '#7a5a36', shade: '#2e1e12', amb: 0.34, edgeK: 0.95, thickK: 1.1, topK: 0.22, alpha: 1, wash: 0.25, res: 3 });
};
// the wall as insects: where the cloud is thick it is a solid brown body; where it thins (the billowed edges, the leading
// front) it breaks up into separate dots, dense to sparse, each a locust seen from a kilometre away (made once)
LC.wallI = function () {
    return W4.cache('LC_wallI', 1200, 1000, (x, w, h) => {
        const src = LC.wall(), tmp = pooled('LC_wallTmp', w, h), tx = tmp.getContext('2d');
        tx.drawImage(src, 0, 0); const S = tx.getImageData(0, 0, w, h).data;
        tx.clearRect(0, 0, w, h); tx.filter = 'blur(14px)'; tx.drawImage(src, 0, 0); tx.filter = 'none'; const B = tx.getImageData(0, 0, w, h).data;
        const out = x.createImageData(w, h), d = out.data, cs = 4, cw = Math.ceil(w / cs), r = rngFrom(4242), th = new Float32Array(cw * Math.ceil(h / cs) * 3);
        for (let i = 0; i < th.length; i++) th[i] = r();
        for (let y = 0; y < h; y++) for (let xx = 0; xx < w; xx++) {
            const k = (y * w + xx) * 4, aS = S[k + 3] / 255, aB = B[k + 3] / 255; if (aB <= 0.01 && aS <= 0.01) continue;
            const ci = ((y / cs) | 0) * cw + ((xx / cs) | 0), cx = ((xx / cs) | 0) * cs + 1 + th[ci * 3 + 1] * 2, cy = ((y / cs) | 0) * cs + 1 + th[ci * 3 + 2] * 2;
            const core = clamp((aS - 0.72) / 0.22), dens = Math.max(aB, aS) ** 0.9, rr = (xx - cx) ** 2 + ((y - cy) * 1.6) ** 2, dot = th[ci * 3] < dens * 1.05 && rr < 2.6 ? 1 : 0;
            const a = Math.max(core * aS, dot * 0.95), kk = core * aS >= dot * 0.95 ? k : k;
            d[k] = lerp(B[k] * 0.72, S[kk], core); d[k + 1] = lerp(B[k + 1] * 0.72, S[kk + 1], core); d[k + 2] = lerp(B[k + 2] * 0.72, S[kk + 2], core); d[k + 3] = 255 * a;
        }
        x.putImageData(out, 0, 0);
    });
};
LC.wallDraw = function (ctx, t, x, yb, w, h, k = 1, o = {}) {
    if (k <= 0.01 || h < 4) return;
    const img = LC.wallI();
    LC.volume(ctx, t, img, x, yb - h, { w, h, alpha: k, feather: o.feather || [img.width * (o.edge ?? 0.62), img.width * 0.98], speed: o.speed || [160, -14], slot: o.slot || 2, dark: '#24160c', light: '#f4d494', grain: o.grain ?? 0.9, dens: 1.2 });
};

// ================================================================ LC1b: medium, low: Nakht shades his eyes and looks east
LC.N2 = { x: 780, y: 2010, s: 1.2 };
LC.nakhtPF2 = function (tt) {
    const shade = { fd: -1, yaw: -0.3, x: 0, lean: -0.03, bend: 0.02, hipY: -440, shrug: 0.25,
        armR: { w: K => P4.add(K.face.brow, [-26, -18]), hand: 'open', bend: -1, front: true, ha: -1.35 }, armL: { w: [-70, -440], hand: 'grip', bend: -1 },
        legL: { f: [-60, 0] }, legR: { f: [60, 0] }, head: { ex: { yaw: -0.36, squint: 0.7, browIn: 0.7, browUp: 0.15, frown: 0.25, lookX: -0.85, lookY: -0.05, pitch: -0.04 } } };
    const lean = Object.assign({}, shade, { lean: 0.05, x: -10, head: { dx: -6, ex: { yaw: -0.4, squint: 0.8, browIn: 0.8, frown: 0.3, lookX: -0.95, lookY: -0.05, pitch: 0.0 } } });
    // the horizon turns brown: his eyes open, the hand comes down off his brow, the chin drops, a half step back
    const see = Object.assign({}, shade, { lean: -0.1, x: 22, shrug: 0.55, armR: { w: K => P4.add(K.face.chin, [-40, 160]), hand: 'open', bend: 1, front: true, ha: 0.3 },
        head: { dx: 4, ex: { yaw: -0.38, wide: 0.9, browUp: 1, browIn: 0.8, jaw: 0.14, frown: 1, lookX: -0.9, lookY: -0.12, pitch: -0.08 } } });
    const dread = Object.assign({}, see, { lean: -0.06, armR: { w: K => P4.add(K.face.mouth, [-6, 72]), hand: 'fist', bend: 1, front: true, ha: 0.1 }, head: { dx: 2, ex: { yaw: -0.36, wide: 0.75, browUp: 0.9, browIn: 1, jaw: 0.08, frown: 1, press: 0.3, lookX: -0.9, lookY: -0.1 } } });
    return HU.seq([[40.2, shade], [40.55, lean], [40.75, lean], [40.92, see], [41.1, dread]], tt);
};
LC.shot1b = function (ctx, t, lt, dur) {
    const u = lt / dur, LT = LC.LF, Lw = LT.Lw, k2 = LC.rise(t, 40.70, 0.5);
    const YH2 = 1250, kz = 1.4;
    // the sky and the far field, enlarged and soft (the lens is on Nakht)
    ctx.fillStyle = '#7f8ea4'; ctx.fillRect(0, 0, W, H);
    ctx.save(); ctx.filter = 'blur(2px)'; ctx.drawImage(LC.fieldBG(), -380 - 30 * u, YH2 - LC.YH * kz, (W + 200) * kz, H * kz); ctx.restore();
    // the swarm rises over the eastern horizon on 40.746: a brown wall towering up, the light going out of the sky
    ctx.save(); ctx.globalCompositeOperation = 'multiply'; ctx.fillStyle = lg(ctx, 0, 0, W, 0, [[0, `rgba(120,96,80,${0.6 * k2})`], [0.7, `rgba(200,180,160,${0.3 * k2})`], [1, 'rgba(255,255,255,0)']]); ctx.fillRect(0, 0, W, H); ctx.restore();
    LC.farSwarm(ctx, t, -260, YH2 + 4, 1100, 110, 0.7, { edge: 0.35 });
    LC.wallDraw(ctx, t, -420 + 60 * k2, YH2 + 10, 1250, 60 + 560 * k2, k2, { edge: 0.5 });
    if (k2 > 0) LC.swarm(ctx, t, { seed: 21, n: Math.round(90 * k2), box: [-100, YH2 - 600 * k2, 760, YH2 - 20], z: [0, 0.5], px: [3, 12], v: 90, ang: 0.05, turb: 14, sil: 0.9, alpha: k2, mask: (x, y) => clamp(1.2 - x / 700) });
    // the wheat around him (low: the plants are big), Nakht between the rows
    const N = LC.N2;
    let done = false;
    LC.wheat(ctx, t, { y0: YH2 + 8, y1: 1960, strip: 0, seed: 12, yh: YH2, k: 1.7, after: (c, y) => {
        if (y < 1640 || done) return; done = true;
        QT.humanLive(c, N.x, N.y, N.s, C4.nakht, LC.nakhtPF2, LT, t, { live: { seed: 1.3 }, wind: -1.4 * LC.windAt(N.x, t),
            props: (cc, K, arms, st) => { if (st !== 'back') return; const g = arms.L.Wr; LC.hoe(cc, P4.add(g, [8, -80]), P4.add(g, [-6, 60]), Lw, { L: 600, side: 1, bl: 240 }); } });
    } });
    LC.dustSheets(ctx, t, 1150, 1600, 1.1);
    LC.chaff(ctx, t, 700, 1700, 50, 1);
    LC.nearLeaves(ctx, t, 0.85);
};

// ================================================================ LC2: the rooftops: the neighbours turn east one after another
LC.LR = QT.lit(0.55, '#ffd6a0', '#3a2a34', '#ffe4b8', { rimK: 0.8, rimA: 0.55 });
LC.HAND_POINT = { c: [[0.04, 0.04, 0.03], [1.5, 1.6, 1.1], [1.55, 1.65, 1.1], [1.5, 1.6, 1.1]], sp: 0.02, th: [0.35, 0.8], thc: 0.8 };
// the far town under the eastern sky: roofs, palms and the temple pylon (transparent above the roofline)
LC.roofsFar = function () {
    const Lw = LC.LR.Lw;
    return W4.cache('LC_roofsFar', W + 120, 1200, (x) => {
        x.translate(60, 0);
        for (let i = 0; i < 10; i++) { x.save(); x.globalAlpha = 0.8; W4.palm(x, -40 + i * 128 + (i * 37 % 50), 1000, 0.26 + (i % 3) * 0.04, 410 + i, 0, { L: Lw, noDates: true, frond: '#6a7258', trunk: '#8a7a66' }); x.restore(); }
        x.fillStyle = '#b8a084'; for (let i = 0; i < 14; i++) { const bx = -60 + i * 86 + (i % 3) * 12, bh = 30 + (i * 31 % 50); x.fillRect(bx, 1000 - bh, 70 + (i % 2) * 24, bh + 40); }
        x.save(); x.globalAlpha = 0.9; W4.pylon(x, 900, 1010, 0.42, Lw, { c: '#ccb08a' }); x.restore();
        W4.fade(x, -60, 760, W + 120, 300, '#d8c0a0', 0.4);
        for (const [hx, hy, hw, hh, sd] of [[-50, 1150, 200, 150, 30], [140, 1130, 170, 170, 0], [520, 1140, 220, 130, -26], [740, 1160, 260, 170, 0]]) W4.house(x, hx, hy, hw, hh, 900 + hx, Lw, { side: sd });
        W4.fade(x, -60, 960, W + 120, 240, '#d8c0a0', 0.18);
    });
};
// our roof: the packed-mud floor, the parapet, a pole and line for the washing, jars, a palm-rib shade
LC.roofNear = function () {
    const Lw = LC.LR.Lw;
    return W4.cache('LC_roofNear', W + 120, H, (x) => {
        x.translate(60, 0);
        // the neighbours' roof across the lane (mid): a wall top at 1290; the lane behind is in shade
        x.fillStyle = lg(x, 0, 1080, 0, 1600, [[0, '#a08a6c'], [1, '#7a644a']]); x.fillRect(-60, 1080, W + 120, 520);
        W4.house(x, -60, 1580, 520, 420, 711, Lw, { side: 0, parapet: 26 });
        W4.house(x, 760, 1580, 420, 420, 713, Lw, { side: -40, parapet: 22 });
        W4.house(x, 440, 1590, 340, 330, 717, Lw, { side: 0, parapet: 18 });
        // our roof floor and its parapet (front edge low, the side wall on the left)
        x.fillStyle = lg(x, 0, 1520, 0, H, [[0, '#c8a87c'], [0.25, '#b8966a'], [1, '#7a5e40']]); x.beginPath(); x.moveTo(-60, 1540); x.lineTo(W + 60, 1526); x.lineTo(W + 60, H); x.lineTo(-60, H); x.closePath(); x.fill();
        P4.texAtop(x, 'sand', 0.45, 'overlay', 1.3);
        x.fillStyle = '#d8c09a'; x.beginPath(); x.moveTo(-60, 1530); x.lineTo(W + 60, 1516); x.lineTo(W + 60, 1546); x.lineTo(-60, 1560); x.closePath(); x.fill();
        x.strokeStyle = 'rgba(80,56,36,0.5)'; x.lineWidth = 2; x.beginPath(); x.moveTo(-60, 1560); x.lineTo(W + 60, 1546); x.stroke();
        // the shade frame on the right: poles and a palm-rib mat
        x.strokeStyle = '#6a5034'; x.lineWidth = 12; for (const px of [880, 1080]) { x.beginPath(); x.moveTo(px, 1700); x.lineTo(px - 6, 1180); x.stroke(); }
        x.fillStyle = '#a88a5a'; x.beginPath(); x.moveTo(840, 1170); x.lineTo(1140, 1160); x.lineTo(1150, 1196); x.lineTo(830, 1206); x.closePath(); x.fill();
        x.strokeStyle = 'rgba(70,50,30,0.5)'; x.lineWidth = 2; for (let i = 0; i < 30; i++) { const xx = 836 + i * 10.5; x.beginPath(); x.moveTo(xx, 1172); x.lineTo(xx + 2, 1204); x.stroke(); }
        // the washing pole on the left
        x.strokeStyle = '#5e4630'; x.lineWidth = 14; x.beginPath(); x.moveTo(70, 1760); x.lineTo(84, 1010); x.stroke(); x.strokeStyle = 'rgba(255,226,180,0.4)'; x.lineWidth = 3; x.beginPath(); x.moveTo(76, 1760); x.lineTo(90, 1010); x.stroke();
        // jars along the parapet
        for (const [jx, jy, js] of [[180, 1640, 0.8], [250, 1660, 0.62], [990, 1720, 0.9]]) { P4.contact(x, jx, jy, 60 * js, 10 * js, 0.4); W4.jar(x, jx, jy, js, Lw, {}); }
    });
};
LC.nebetPF2 = function (tt) {
    // hanging a sheet on the line (arms up, facing the camera side), then she turns east on the wave; a hand to her chest,
    // then to her mouth
    const hang = { fd: 1, yaw: 0.34, x: 0, lean: 0.04, hipY: -440, armL: { w: [-120, -900], hand: 'grip', bend: 1 }, armR: { w: [80, -910], hand: 'grip', bend: -1 },
        legL: { f: [-56, 0] }, legR: { f: [56, 0] }, head: { ex: { yaw: 0.3, pitch: -0.18, lookY: -0.5, browUp: 0.15 } } };
    const hang2 = Object.assign({}, hang, { armL: { w: [-100, -880], hand: 'grip', bend: 1 }, armR: { w: [110, -900], hand: 'grip', bend: -1 } });
    const turn = { fd: -1, yaw: -0.42, x: -10, lean: -0.06, hipY: -440, shrug: 0.4, armL: { w: [-140, -520], hand: 'relax', bend: 1 }, armR: { w: K => P4.add(K.face.chin, [10, 110]), hand: 'cover', bend: -1, front: true },
        legL: { f: [-70, 0] }, legR: { f: [52, 0] }, head: { ex: { yaw: -0.48, wide: 0.7, browUp: 0.9, browIn: 0.6, jaw: 0.1, frown: 0.6, lookX: -0.8, lookY: -0.2, pitch: -0.1 } } };
    const mouth = Object.assign({}, turn, { armL: { w: [-120, -560], hand: 'relax', bend: 1 }, armR: { w: K => P4.add(K.face.mouth, [4, 60]), hand: 'cover', bend: -1, front: true, fsU: 0.62, fsF: 0.86 },
        head: { ex: { yaw: -0.46, wide: 0.9, browUp: 1, browIn: 0.9, jaw: 0.12, frown: 0.9, lookX: -0.8, lookY: -0.25, pitch: -0.12 } } });
    const notice = Object.assign({}, hang2, { head: { ex: { yaw: 0.36, pitch: 0.22, lookX: 0.6, lookY: 0.6, browUp: 0.5, browIn: 0.4 } } });
    return HU.seq([[41.1, hang], [41.3, hang2], [41.36, hang2], [41.46, notice], [41.5, notice], [41.64, turn], [41.85, turn], [42.0, mouth]], tt);
};
LC.NB2 = { x: 350, y: 1800, s: 0.86 }; LC.TY2 = { x: 610, y: 1770, s: 0.76 };
// Nebet's skirt at the thigh, in Tiy's figure space (the girl tugs at it)
LC.skirt2 = tt => { const N = LC.NB2, T = LC.TY2, K = HU.skel(C4.nebet, HU.pose(LC.nebetPF2(tt)), tt), h = K.S.hipR;
    return [(N.x + (h[0] + 14) * N.s - T.x) / T.s, (N.y + (h[1] + 130) * N.s - T.y) / T.s]; };
LC.tiyPF2 = function (tt) {
    // at her mother's side; she turns, then on 41.757 points at the horizon with her whole arm, up on her toes
    // she has already seen it: half turned away from us toward the east, she pulls at her mother's dress (41.3)
    const tug = k => ({ fd: -1, yaw: -0.5, x: 0, lean: 0.02 - 0.04 * k, shrug: 0.25, armL: { w: () => P4.add(LC.skirt2(tt), [16 * k, 6 * k]), hand: 'grip', bend: -1, pin: true },
        armR: { w: [44, -300], hand: 'relax', bend: -1 }, legL: { f: [-40, 0] }, legR: { f: [40, 0] },
        head: { ex: { yaw: -0.55, pitch: -0.18, wide: 0.5, browUp: 0.8, browIn: 0.5, lookX: -0.8, lookY: -0.4 } } });
    const idle = tug(0);
    const turn = { fd: -1, yaw: -0.4, x: -6, lean: -0.04, shrug: 0.3, armL: { w: [-120, -420], hand: 'relax', bend: 1 }, armR: { w: [60, -420], hand: 'relax', bend: -1 }, legL: { f: [-50, 0] }, legR: { f: [36, 0] },
        head: { ex: { yaw: -0.46, wide: 0.6, browUp: 0.7, lookX: -0.8, lookY: -0.3, pitch: -0.14 } } };
    const point = Object.assign({}, turn, { lean: 0.08, x: -20, hipY: -360, armL: { w: [-330, -1060], hand: LC.HAND_POINT, bend: 1, front: true, ha: -0.3 }, armR: { w: [-10, -520], hand: 'fist', bend: -1 },
        head: { ex: { yaw: -0.48, wide: 0.9, browUp: 1, browIn: 0.4, jaw: 0.3, lookX: -0.9, lookY: -0.4, pitch: -0.2 } } });
    return HU.seq([[41.1, idle], [41.26, idle], [41.33, tug(1)], [41.4, tug(0)], [41.47, tug(1)], [41.56, tug(0.3)], [41.66, turn], [41.72, turn], [41.80, point], [42.1, point]], tt);
};
// a neighbour on the far roof: rolling a mat, then he straightens and turns east, a hand up to shade his eyes
LC.neighPF = (t0, k = 1) => tt => {
    const work = { fd: 1, yaw: 0.3, lean: 0.4, bend: 0.25, hipY: -400, armL: { w: [60, -260], hand: 'grip', bend: 1 }, armR: { w: [170, -250], hand: 'grip', bend: -1 }, legL: { f: [-60, 0] }, legR: { f: [70, 0] },
        head: { ex: { yaw: 0.3, lookY: 0.6, pitch: 0.2 } } };
    const look = { fd: -1, yaw: -0.4, lean: -0.05, hipY: -440, shrug: 0.3, armL: { w: K => P4.add(K.face.brow, [-24, -2]), hand: 'cover', bend: 1, front: true }, armR: { w: [80, -420], hand: 'relax', bend: -1 },
        legL: { f: [-60, 0] }, legR: { f: [60, 0] }, head: { ex: { yaw: -0.45, squint: 0.5, browIn: 0.8, browUp: 0.4, frown: 0.6, lookX: -0.8, lookY: -0.2 } } };
    return HU.seq([[t0 - 0.4, work], [t0, work], [t0 + 0.2 * k, look]], tt);
};
LC.P2 = { neighA: C5.citizen(811, { female: false }), neighB: C5.citizen(823, { female: true }), elder: C5.citizen(837, { female: false, elder: true }) };
LC.shot2 = function (ctx, t, lt, dur) {
    const u = lt / dur, LT = LC.LR, Lw = LT.Lw, kw = 0.8 + 0.2 * u, dk = LC.rise(t, 41.194, 0.9);
    ctx.save();
    const z = 1.0 + 0.03 * u; ctx.translate(W / 2, 1100); ctx.scale(z, z); ctx.translate(-W / 2 + 20 * u, -1100);
    // sky: the east (left) darkening under the swarm; the low sun behind us on the right
    ctx.fillStyle = lg(ctx, 0, 0, 0, 1100, [[0, '#6c7088'], [0.55, '#b8a896'], [1, '#e8c89a']]); ctx.fillRect(-60, 0, W + 120, 1200);
    ctx.save(); ctx.globalCompositeOperation = 'multiply'; ctx.fillStyle = lg(ctx, 0, 0, W, 0, [[0, `rgba(110,84,66,${0.7 * kw})`], [0.65, `rgba(190,170,150,${0.4 * kw})`], [1, 'rgba(255,255,255,0)']]); ctx.fillRect(-60, 0, W + 120, 1200); ctx.restore();
    ctx.drawImage(W4.streaks('LC_fst', W + 200, 260, 9, '#f6e2c0', 0.4), -100, 640);
    // the wall over the eastern town, rolling closer: its sunlit right face, insects at its edge
    LC.wallDraw(ctx, t, -480 + 80 * u, 1010, 1450, 820 + 120 * u, 1, { edge: 0.55 });
    LC.swarm(ctx, t, { seed: 31, n: 160, box: [-100, 260, 900, 1000], z: [0, 0.45], px: [3, 12], v: 110, ang: 0.08, turb: 16, sil: 0.85, mask: (x, y) => clamp(1.3 - x / 800) });
    ctx.drawImage(LC.roofsFar(), -60, 0);
    // a shadow comes over the far town from the left
    ctx.save(); ctx.globalCompositeOperation = 'multiply'; ctx.fillStyle = lg(ctx, -200 + 500 * dk, 0, 300 + 500 * dk, 0, [[0, 'rgba(120,96,80,0.75)'], [1, 'rgba(255,255,255,0)']]); ctx.fillRect(-60, 800, W + 120, 420); ctx.restore();
    // the neighbours on the far roofs (the wave starts with them)
    const [Lf, lf] = QT.layer('LC_r2f', ctx);
    QT.humanLive(lf, 260, 980, 0.2, LC.P2.neighA, LC.neighPF(41.24), LT, t, { live: { seed: 2.1 } });
    QT.humanLive(lf, 640, 1010, 0.21, LC.P2.neighB, LC.neighPF(41.33), LT, t, { live: { seed: 2.7 } });
    ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.drawImage(Lf, 0, 0); ctx.restore();
    // the near roofs, then the old neighbour across the lane, then us
    ctx.drawImage(LC.roofNear(), -60, 0);
    QT.humanLive(ctx, 940, 1170, 0.34, LC.P2.elder, LC.neighPF(41.40, 1.4), LT, t, { live: { seed: 3.3 } });
    // the washing line: from the pole to the shade frame; the sheet she was hanging whips toward the right
    const wl = LC.windAt(300, t), line = [[90, 1030], [880, 1100]];
    ctx.strokeStyle = 'rgba(70,50,30,0.8)'; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(line[0][0], line[0][1]); ctx.quadraticCurveTo(480, 1090 + 10 * Math.sin(t * 9), line[1][0], line[1][1]); ctx.stroke();
    LC.cloth(ctx, [100, 1040], [100, 1240], 220 + 70 * wl, t, clamp(0.5 + wl * 0.6), '#ddd2ba', 5, { amp: 2.2, taper: 0.9 });
    LC.cloth(ctx, [640, 1082], [640, 1200], 150 + 40 * wl, t, clamp(0.4 + wl * 0.6), '#c8ae7e', 8, { amp: 2 });
    // Nebet and Tiy
    const [Ln, ln] = QT.layer('LC_r2n', ctx);
    LC.lowS(ln, 0.75, 'n2', x => {
        QT.humanLive(x, LC.NB2.x, LC.NB2.y, LC.NB2.s, C4.nebet, LC.nebetPF2, LT, t, { live: { seed: 4.4 }, wind: 0.6 * LC.windAt(430, t) });
        QT.humanLive(x, LC.TY2.x, LC.TY2.y, LC.TY2.s, C4.tiy, LC.tiyPF2, LT, t, { live: { seed: 2.2 }, wind: 0.6 * LC.windAt(700, t) }); });
    LC.shadow(ctx, Ln, 1840, { a: 0.35, k: 0.14, skew: -1.2, blur: 6 });
    ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.drawImage(Ln, 0, 0); ctx.restore();
    LC.dustSheets(ctx, t, 1100, 1750, 1.0);
    LC.chaff(ctx, t, 800, 1700, 60, 1);
    // the first scouts: a few locusts already blowing past (big, motion-streaked)
    LC.swarm(ctx, t, { seed: 33, n: 7, box: [-200, 300, W + 200, 1300], z: [0.5, 1], px: [26, 70], v: 900, ang: 0.12, turb: 60, sil: 0.2, mb: 40, alpha: LC.rise(t, 41.5, 0.3) });
    ctx.restore();
};

// ================================================================ LC3: the glissando: the swarm wall rolls over the town
// an elevated wide over the roofs of the town toward the east; the rows of houses climb to the horizon; the wall towers
// over them and advances; its shadow sweeps across the roofs row by row, and the people on them run
LC.TROWS = [   // base y, house w range, h range, roof depth, palms
    [1040, [34, 60], [22, 34], 10, 0.3], [1090, [50, 84], [34, 50], 16, 0.32], [1170, [70, 120], [50, 74], 22, 0.36],
    [1290, [110, 170], [74, 104], 30, 0.42], [1460, [160, 240], [110, 150], 40, 0.5], [1700, [230, 330], [160, 210], 52, 0.62], [2010, [320, 440], [230, 290], 66, 0.8]];
LC.townRows = function () {
    const Lw = LC.LR.Lw;
    return LC._tr || (LC._tr = LC.TROWS.map(([by, wr, hr, rd, pk], i) => {
        const r = rngFrom(500 + i * 17), hs = [];
        for (let x = -80 - r() * 60; x < W + 120;) { const w = lerp(wr[0], wr[1], r()), h = lerp(hr[0], hr[1], r()), gap = r() < 0.25 ? lerp(8, 30, r()) * pk * 2 : 0; hs.push({ x, w, h, by: by + (r() - 0.5) * 6 * pk, sd: r() < 0.3 ? (r() - 0.5) * 40 * pk : 0, seed: 600 + i * 40 + hs.length, gap }); x += w + gap - 2; }
        return { by, rd, pk, hs };
    }));
};
LC.townImg = function () {
    const Lw = LC.LR.Lw;
    return W4.cache('LC_town', W + 120, H + 200, (x) => {
        x.translate(60, 0);
        const rows = LC.townRows();
        // the far horizon: palms, the river glint, the pylon
        for (let i = 0; i < 16; i++) { x.save(); x.globalAlpha = 0.75; W4.palm(x, -40 + i * 76 + (i * 31 % 40), 1016, 0.12 + (i % 3) * 0.02, 700 + i, 0, { L: Lw, noDates: true, frond: '#6a7258', trunk: '#8a7a66' }); x.restore(); }
        x.save(); x.globalAlpha = 0.85; W4.pylon(x, 620, 1030, 0.26, Lw, { c: '#ccb08a' }); x.restore();
        rows.forEach((R, i) => {
            const { rd, pk } = R;
            { const hmax = Math.max(...R.hs.map(h => h.h)); x.fillStyle = lg(x, 0, R.by - hmax - rd, 0, R.by, [[0, '#a8906c'], [1, '#6e5a42']]); x.fillRect(-60, R.by - hmax - rd, W + 120, hmax + rd); }
            // the roofs of this row seen from above: a lighter band behind the facades, with mats, jars, grain and ladders
            for (const h of R.hs) {
                const top = h.by - h.h, r = rngFrom(h.seed);
                x.fillStyle = mix('#e8d2aa', '#cdb48a', r()); x.beginPath(); x.moveTo(h.x + 4 * pk, top - rd); x.lineTo(h.x + h.w + 6 * pk, top - rd); x.lineTo(h.x + h.w, top); x.lineTo(h.x, top); x.closePath(); x.fill();
                if (r() < 0.6) { x.fillStyle = col(mix('#b89058', '#8a6a3a', r()), 0.9); x.fillRect(h.x + h.w * (0.15 + 0.5 * r()), top - rd * 0.75, h.w * 0.22, rd * 0.45); }   // a mat of drying grain
                if (r() < 0.5) { const jx = h.x + h.w * (0.2 + 0.6 * r()); x.fillStyle = '#a65a34'; x.beginPath(); x.ellipse(jx, top - rd * 0.45, 5 * pk, 7 * pk, 0, 0, TAU); x.fill(); }
                if (r() < 0.35) { x.strokeStyle = '#5a4430'; x.lineWidth = 2.5 * pk; const lx = h.x + h.w * 0.85; x.beginPath(); x.moveTo(lx, top - rd * 0.1); x.lineTo(lx + 6 * pk, top - rd - 30 * pk); x.moveTo(lx + 10 * pk, top - rd * 0.1); x.lineTo(lx + 16 * pk, top - rd - 30 * pk); x.stroke(); }
            }
            if (pk > 0.33) for (let k = 0; k < 3; k++) { const px = (k * 431 + i * 173) % (W + 100) - 40; x.save(); W4.palm(x, px, R.by - 30 * pk, 0.18 * pk / 0.5, 720 + i * 7 + k, 0, { L: Lw, noDates: true }); x.restore(); }
            for (const h of R.hs) {
                const r = rngFrom(h.seed + 5);
                if (h.w >= 110) W4.house(x, h.x, h.by, h.w, h.h, h.seed, Lw, { side: h.sd, parapet: 4 + 10 * pk, bare: r() < 0.3 ? 1 : 0, frieze: r() < 0.2, awning: r() < 0.3 ? { c: ['#e8dcc0', '#c8a060', '#b06a4a'][Math.floor(r() * 3)] } : null, win: r() < 0.5 ? 1 : 0 });
                else {   // small far houses: plain plaster blocks, a dark door, the sunlit right edge
                    const pc = W4.PLASTER[Math.floor(r() * W4.PLASTER.length)], top = h.by - h.h;
                    x.fillStyle = mix(pc, '#c8b8a0', 0.2); x.fillRect(h.x, top, h.w, h.h);
                    x.fillStyle = col('#fff0d0', 0.35); x.fillRect(h.x + h.w - 3 * pk, top, 3 * pk, h.h);
                    x.fillStyle = col('#6a5040', 0.35); x.fillRect(h.x, top, 2 * pk, h.h);
                    x.fillStyle = 'rgba(40,24,16,0.8)'; const dw = Math.max(3, h.w * 0.14); x.fillRect(h.x + h.w * (0.2 + 0.5 * r()), h.by - h.h * 0.5, dw, h.h * 0.5);
                    x.fillStyle = mix(pc, '#fff4e0', 0.25); x.fillRect(h.x - 1, top - 3 * pk, h.w + 2, 3 * pk);
                }
            }
            // haze with distance
            W4.fade(x, -60, R.by - 260, W + 120, 300, '#e0c8a4', 0.5 * (1 - pk));
        });
    });
};
LC.runR = (t, ph, o = {}) => {   // QT.runPose mirrored: running to the right (away from the east)
    const p = QT.runPose(t, ph, o);
    return Object.assign(p, { fd: 1, yaw: 0.3, legL: { f: [-p.legL.f[0], p.legL.f[1]], bend: 1 }, legR: { f: [-p.legR.f[0], p.legR.f[1]], bend: 1 },
        armL: Object.assign({}, p.armL, { w: [-p.armL.w[0], p.armL.w[1]] }), armR: Object.assign({}, p.armR, { w: [-p.armR.w[0], p.armR.w[1]] }), head: { ex: Object.assign({}, p.head.ex, { yaw: 0.3, lookX: -0.3 }) } });
};
LC.RUNNERS = [   // row index (they run on that row's roofs), start x, speed px/s, scale, seed, female, child, look-back phase
    [3, 120, 240, 0.12, 901, 0, 0], [3, 420, 260, 0.12, 902, 1, 0], [4, 60, 330, 0.17, 903, 0, 0], [4, 300, 300, 0.16, 904, 1, 1], [4, 700, 340, 0.17, 905, 0, 0],
    [5, 200, 420, 0.24, 906, 1, 0], [5, 520, 450, 0.25, 907, 0, 0], [2, 300, 170, 0.08, 908, 0, 0], [2, 640, 180, 0.08, 909, 1, 0]];
LC.shot3 = function (ctx, t, lt, dur) {
    const u = lt / dur, g = smooth(clamp((t - 42.12) / 0.86)), LT = LC.LR, Lw = LT.Lw;
    ctx.save();
    // the camera tilts up a little with the glissando (the wall grows over us)
    const ty = 120 * g, z = 1.0 + 0.05 * g; ctx.translate(W / 2, 1000); ctx.scale(z, z); ctx.translate(-W / 2, -1000 + ty);
    // sky: the wall leaves only a strip of light on the right
    ctx.fillStyle = lg(ctx, 0, -200, 0, 1060, [[0, '#5a5c74'], [0.6, '#a89884'], [1, '#e2c296']]); ctx.fillRect(-60, -200, W + 120, 1300);
    ctx.save(); ctx.globalCompositeOperation = 'multiply'; ctx.fillStyle = lg(ctx, 0, 0, W, 0, [[0, 'rgba(90,70,56,0.85)'], [0.5 + 0.4 * g, `rgba(150,130,110,${0.6})`], [1, 'rgba(255,255,255,0.1)']]); ctx.fillRect(-60, -200, W + 120, 1300); ctx.restore();
    // the wall: its front rolls right across the sky; a second, nearer body over it on the left; insects pour off the edge
    LC.wallDraw(ctx, t, -700 + 650 * g, 1060, 1700, 1300, 1, { edge: 0.62, slot: 2, speed: [220, -20] });
    LC.wallDraw(ctx, t, -1100 + 900 * g, 1110, 1500, 1500, 0.9 * g, { edge: 0.55, slot: 3, speed: [300, -30] });
    const ex = -700 + 650 * g + 1700 * 0.75;   // the leading edge (screen x)
    LC.swarm(ctx, t, { seed: 41, n: 420, box: [-100, -200, W + 100, 1040], z: [0, 0.6], px: [3, 16], v: 160, ang: 0.06, turb: 22, sil: 0.85, mask: (x, y) => clamp((ex + 260 - x) / 320) });
    LC.swarm(ctx, t, { seed: 47, n: 60, box: [-100, -100, W + 100, 1000], z: [0.55, 0.8], px: [14, 30], v: 380, ang: 0.08, turb: 40, sil: 0.9, mb: 60, mask: (x, y) => clamp((ex + 120 - x) / 240) });
    // the town (cached), then the shadow of the swarm sweeping over it from the left, row by row (near rows later)
    ctx.drawImage(LC.townImg(), -60, 0);
    {
        ctx.save(); ctx.globalCompositeOperation = 'multiply';
        const sx = -500 + 1900 * g;
        ctx.beginPath(); ctx.moveTo(-60, 980);
        for (let y = 980; y <= H + 200; y += 40) { const lag = (y - 1000) * 0.55 + 80 * fbm(y * 0.01 + t * 0.6, 5); ctx.lineTo(sx - lag, y); }
        ctx.lineTo(-60, H + 200); ctx.closePath();
        ctx.fillStyle = 'rgba(96,74,62,0.78)'; ctx.filter = 'blur(24px)'; ctx.fill(); ctx.filter = 'none';
        ctx.restore();
    }
    // the people on the roofs run west (right), away from it
    const rows = LC.townRows();
    const [Lp, lp] = QT.layer('LC_r3p', ctx);
    for (const [ri, x0, sp, s, seed, fem, ch] of LC.RUNNERS) {
        const R = rows[ri], P = C5.citizen(seed, { female: !!fem, child: !!ch }), x = x0 + sp * lt + 40 * g, h = R.hs.find(h => x >= h.x && x < h.x + h.w) || R.hs[0];
        const y = h.by - h.h - R.rd * 0.4;
        QT.humanLive(lp, x, y, s, P, tt => LC.runR(tt, seed * 0.013), LT, t, { live: { seed: seed * 0.1, still: 1 } });
    }
    ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.drawImage(Lp, 0, 0); ctx.restore();
    LC.dustSheets(ctx, t, 1000, 1900, 1.2);
    LC.chaff(ctx, t, 900, 1900, 80, 1);
    // nearer and nearer: big insects blow past the lens as the glissando climbs
    LC.swarm(ctx, t, { seed: 43, n: Math.round(6 + 34 * g), box: [-200, 200, W + 200, 1900], z: [0.3, 1], px: [14, 110], v: 1300, ang: 0.1, turb: 80, sil: 0.35, mb: 40, blur: 90, alpha: 0.4 + 0.6 * g });
    ctx.restore();
};

// ================================================================ the street (LC4a, LC5): the land darkened
LC.LD = QT.lit(0.35, '#e8b070', '#2a1c20', '#ffc880', { rimK: 0.95, rimA: 0.65, keyA: 'rgba(232,176,112,0.22)', shadowA: 'rgba(30,20,24,0.55)' });
LC.street = function () {
    const Lw = LC.LD.Lw;
    return W4.cache('LC_street', W + 160, H, (x) => {
        x.translate(80, 0);
        // the back row (over the roofs of the front row) and the closing temple gate in the middle distance
        x.fillStyle = '#6a5846'; x.fillRect(-80, 760, W + 160, 500);
        for (const [hx, hw, hh, sd] of [[-90, 230, 330, 0], [130, 170, 380, 0], [690, 200, 360, 0], [880, 260, 320, 0]]) W4.house(x, hx, 1120, hw, hh, 1300 + hx, Lw, { side: sd, bare: 0, win: 1 });
        x.save(); W4.pylon(x, 520, 1130, 0.52, Lw, { c: '#c8ac86' }); x.restore();
        W4.fade(x, -80, 700, W + 160, 460, '#5a4434', 0.32);
        // the street ground
        x.fillStyle = lg(x, 0, 1420, 0, H, [[0, '#8e7454'], [0.3, '#7a6244'], [1, '#4a3a28']]); x.fillRect(-80, 1420, W + 160, H - 1420);
        P4.texAtop(x, 'sand', 0.5, 'overlay', 1.4);
        // the front row: two houses with doors and awnings, a gap (a lane) between them
        W4.house(x, -100, 1480, 470, 560, 1411, Lw, { side: 0, bare: 1, frieze: true, awning: { c: '#c8a060', h: 330, d: 34 }, win: 1 });
        x.fillStyle = lg(x, 360, 0, 470, 0, [[0, '#3a2c22'], [1, '#5a4836']]); x.fillRect(370, 1000, 110, 480);
        W4.house(x, 470, 1490, 330, 520, 1417, Lw, { side: 0, bare: 0, awning: { c: '#e8dcc0', h: 300, d: 30 }, win: 1, door: false });
        W4.house(x, 800, 1480, 420, 580, 1423, Lw, { side: -30, bare: 1, win: 2, awning: { c: '#b06a4a', h: 340, d: 34 } });
        // a market stall at the foot of the middle house: baskets of green onions and leeks, a mat
        for (const [bx, bs, sd] of [[520, 0.9, 5], [610, 0.8, 6], [700, 0.95, 7]]) { P4.contact(x, bx, 1546, 60 * bs, 10 * bs, 0.45); W4.basket(x, bx, 1546, bs, Lw, sd, {}); }
        x.fillStyle = '#5e8a38'; for (let i = 0; i < 40; i++) { const r = hash(i * 3.3), bx = 480 + (i % 3) * 92 + r * 50, by = 1480 + hash(i * 1.7) * 12; x.fillRect(bx, by - 26 * hash(i * 5.1), 3, 26 * hash(i * 5.1) + 4); }
        x.fillStyle = 'rgba(20,12,8,0.35)'; x.fillRect(-80, 1478, W + 160, 10);
    });
};
// locusts settled on surfaces (seeded positions inside boxes; more appear over time; they twitch and crawl a little)
LC.perched = function (ctx, t, boxes, n, t0, seed, o = {}) {
    const r = rngFrom(seed);
    for (let i = 0; i < n; i++) {
        const b = boxes[Math.floor(r() * boxes.length)], x = lerp(b[0], b[2], r()), y = lerp(b[1], b[3], r()), ta = t0 + r() * (o.spread ?? 0.8), ang = (o.ang ?? 0) + (r() - 0.5) * (o.angJ ?? 1.2), v = r() < 0.3 ? 1 : 0, px = (o.px || [18, 30])[0] + r() * ((o.px || [18, 30])[1] - (o.px || [18, 30])[0]);
        const crawlV = r() * 14, fl = r() < 0.5 ? 1 : -1;
        if (t < ta) continue;
        const u = t - ta, land = clamp(u / 0.12), cr = crawlV * u;
        LC.put(ctx, u < 0.12 ? 'fly' : (o.kind || 'walk'), x + Math.cos(ang) * cr - (1 - land) * 60, y + Math.sin(ang) * cr - (1 - land) * 20, px * (o.k || 1), ang + (fl < 0 ? Math.PI : 0), v, (t * 3 + r()) % 1, o.sil ? 'sil' : 'lit', o.a ?? 1, fl);
    }
};
// shielding (not a dance): shoulders up, the body turned away from the swarm (it comes from the left), the head down and
// away, the near forearm up across the face, the other hand pulled in to the chest
LC.shield = (o = {}) => ({ fd: o.fd || 1, yaw: o.yaw ?? 0.3, x: o.x || 0, lean: 0.12, bend: 0.22, hipY: o.hipY ?? -424, shrug: 0.9,
    // both hands up over the ducked head, elbows forward (one forearm across the face with a hand at the waist read as a dance pose)
    armL: { w: K => P4.add(K.face.brow, [-54, -52]), hand: 'cover', bend: -1, front: true, ha: 0.3 }, armR: { w: K => P4.add(K.face.brow, [46, -70]), hand: 'cover', bend: 1, front: true, ha: -0.3 },
    legL: { f: [-56, 0] }, legR: { f: [70, 0] }, head: { dy: 8, ex: { yaw: 0.45, squint: 1, browIn: 1, browDown: 0.3, jaw: 0.12, frown: 1, pitch: 0.28, lookX: 0.5, lookY: 0.4 } } });
LC.lookUp = (o = {}) => ({ fd: o.fd || 1, yaw: o.yaw ?? -0.1, x: o.x || 0, lean: -0.08, hipY: -440, shrug: 0.3, armL: { w: [-110, -440], hand: 'relax', bend: 1 }, armR: { w: [110, -440], hand: 'relax', bend: -1 },
    legL: { f: [-50, 0] }, legR: { f: [56, 0] }, head: { ex: { yaw: -0.25, wide: 0.9, browUp: 1, browIn: 0.6, jaw: 0.25, frown: 0.7, pitch: -0.25, lookX: -0.4, lookY: -0.8 } } });
LC.manPF4 = function (tt) {
    const sh = LC.shield({ yaw: 0.35 });
    // one hard swat across at them, then he hunches again
    const sw = k => Object.assign({}, sh, { armR: { w: k ? [-300, -640] : [200, -860], hand: 'open', bend: -1, front: true, ha: k ? 0.7 : -0.2 }, head: { dy: 6, ex: { yaw: 0.1, squint: 0.9, browIn: 1, jaw: 0.3, frown: 1, pitch: 0.12, lookX: -0.6 } } });
    return HU.seq([[42.90, LC.lookUp()], [42.985, LC.lookUp()], [43.07, sh], [43.32, sh], [43.44, sw(0)], [43.56, sw(1)], [43.72, sh]], tt);
};
LC.momPF4 = (cx, cy) => function (tt) {
    // she turns her back to the swarm and gathers the boy in: one hand over his head, the other arm round his back
    const sh = LC.shield({ yaw: 0.4, hipY: -432 });
    // (the boy hunches lower than his standing head height: her hands go to his ducked head and his back, below her chest)
    const wrap = { fd: 1, yaw: 0.45, lean: 0.24, bend: 0.26, hipY: -430, shrug: 0.8, armL: { w: [cx + 40, cy + 190], hand: 'cover', bend: 1, front: true, ha: 0.3 }, armR: { w: [cx + 120, cy + 270], hand: 'cup', bend: -1, front: true },
        legL: { f: [-50, 0] }, legR: { f: [70, 0] }, head: { dy: 6, ex: { yaw: 0.45, squint: 0.9, browIn: 1, frown: 1, jaw: 0.08, pitch: 0.36, lookX: 0.2, lookY: 0.7 } } };
    return HU.seq([[42.90, LC.lookUp({ yaw: 0.1 })], [42.985, LC.lookUp({ yaw: 0.1 })], [43.07, sh], [43.22, sh], [43.42, wrap]], tt);
};
LC.boyPF4 = function (tt) {
    // he presses into his mother's side, both hands over his head
    const hide = { fd: 1, yaw: 0.45, lean: 0.18, x: 10, shrug: 1, armL: { w: K => P4.add(K.face.eye, [-10, -70]), hand: 'cover', bend: 1, front: true }, armR: { w: K => P4.add(K.face.eye, [70, -50]), hand: 'cover', bend: -1, front: true },
        legL: { f: [-40, 0] }, legR: { f: [40, 0] }, head: { dy: 12, ex: { yaw: 0.45, squint: 1, browIn: 1, frown: 1, jaw: 0.2, pitch: 0.3 } } };
    return HU.seq([[42.90, LC.lookUp()], [42.985, LC.lookUp()], [43.08, Object.assign({}, LC.shield({ yaw: 0.3 }), { hipY: -340 })], [43.3, hide]], tt);
};
LC.P4C = { man: C5.citizen(1001, { female: false }), mom: C5.citizen(1013, { female: true }), boy: C5.citizen(1021, { child: true, female: false }), runA: C5.citizen(1031, { female: false }), runB: C5.citizen(1043, { female: true }), old: C5.citizen(1057, { elder: true, female: true }) };
LC.dim = (t, t0 = 42.985) => LC.rise(t, t0 - 0.02, 0.18);
LC.shot4a = function (ctx, t, lt, dur) {
    const u = lt / dur, LT = LC.LD, Lw = LT.Lw;
    ctx.save();
    const z = 1.04 - 0.03 * u; ctx.translate(W / 2, 1200); ctx.scale(z, z); ctx.translate(-W / 2 - 10 * u, -1200);
    // the sky is the swarm: a dark brown seething mass with the light coming through in places
    ctx.fillStyle = '#4a3626'; ctx.fillRect(-80, -100, W + 160, 1300);
    LC.wallDraw(ctx, t, -300, 1250, 1700, 1500, 1, { feather: [1190, 1200], slot: 2, speed: [260, -30], grain: 1 });
    ctx.save(); ctx.globalCompositeOperation = 'screen'; ctx.fillStyle = rg(ctx, 900, 250, 0, 700, [[0, 'rgba(255,190,110,0.35)'], [1, 'rgba(255,190,110,0)']]); ctx.fillRect(-80, -100, W + 160, 1300); ctx.restore();
    LC.swarm(ctx, t, { seed: 51, n: 420, box: [-100, -100, W + 100, 1300], z: [0, 0.5], px: [3, 12], v: 200, ang: 0.08, turb: 30, sil: 0.8 });
    ctx.drawImage(LC.street(), -80, 0);
    // the street darkens with the swarm; light falls through gaps in shafts
    ctx.save(); ctx.globalCompositeOperation = 'multiply'; ctx.fillStyle = 'rgba(150,120,110,0.55)'; ctx.fillRect(-80, 0, W + 160, H); ctx.restore();
    P4.shaft(ctx, [820, -60], [940, -60], [420, 1900], [700, 1900], '#ffcf8a', 0.22, 7, t);
    P4.shaft(ctx, [300, -60], [360, -60], [60, 1700], [200, 1700], '#ffcf8a', 0.12, 8, t);
    // settled already on the walls, the awnings and the baskets (more land each moment)
    LC.perched(ctx, t, [[-100, 900, 370, 1460], [470, 980, 800, 1480], [800, 900, 1180, 1460]], 90, 42.9, 61, { px: [14, 24], angJ: 6.3, spread: 0.9 });
    LC.perched(ctx, t, [[480, 1440, 760, 1550]], 40, 42.95, 63, { px: [14, 22], angJ: 6.3, spread: 0.7, kind: 'chew' });
    LC.perched(ctx, t, [[-60, 1560, W + 60, 1900]], 50, 42.95, 65, { px: [22, 36], angJ: 1.0, spread: 0.9 });
    // the people: running in the middle distance, an old woman crouched at a door; the front three flinch on the boom
    LC.lowres(ctx, 0.5, lp => {
        for (const [P, x0, y0, s, sp, ph] of [[LC.P4C.runA, 300, 1560, 0.42, 420, 0.1], [LC.P4C.runB, 620, 1540, 0.38, 380, 0.37]]) {
            P4.contact(lp, x0 + sp * lt, y0, 70 * s, 12 * s, 0.4);
            QT.humanLive(lp, x0 + sp * lt, y0, s, P, tt => Object.assign(LC.runR(tt, ph), { armL: { w: K => P4.add(K.face.brow, [-50, -50]), hand: 'open', bend: 1, front: true }, armR: { w: K => P4.add(K.face.brow, [50, -70]), hand: 'cover', bend: -1, front: true } }), LT, t, { live: { seed: ph * 10, still: 1 } });
        }
        P4.contact(lp, 960, 1580, 50, 9, 0.45);
        QT.humanLive(lp, 960, 1580, 0.42, LC.P4C.old, tt => Object.assign(LC.shield({ yaw: 0.3 }), { hipY: -230, lean: 0.5, legL: { f: [-80, 0], bend: 1, kneel: true }, legR: { f: [70, 0], bend: 1, kneel: true } }), LT, t, { live: { seed: 7.7 } });
    });
    // mid-layer flight between the houses and the front people
    LC.swarm(ctx, t, { seed: 53, n: 180, box: [-100, 600, W + 100, 1800], z: [0.3, 0.6], px: [8, 26], v: 500, ang: 0.15, turb: 50, sil: 0.4, mb: 22 });
    const [Lf, lf] = QT.layer('LC_s4f', ctx);
    const momX = 720, momY = 1960, momS = 1.0, boyX = 480, boyY = 1950, boyS = 0.9;
    LC.lowS(lf, 0.68, 'f4', x => {
        QT.humanLive(x, 190, 1790, 0.76, LC.P4C.man, LC.manPF4, LT, t, { live: { seed: 5.1 } });
        QT.humanLive(x, boyX, boyY, boyS, LC.P4C.boy, LC.boyPF4, LT, t, { live: { seed: 6.3 } });
        QT.humanLive(x, momX, momY, momS, LC.P4C.mom, LC.momPF4((boyX - momX) / momS, (boyY - 640 - momY) / momS), LT, t, { live: { seed: 5.9 }, wind: 1.2 }); });
    P4.contact(ctx, 190, 1792, 90, 14, 0.45);
    ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.drawImage(Lf, 0, 0); ctx.restore();
    // a few have landed on them: on the man's shoulder and the mother's veil
    LC.perched(ctx, t, [[130, 1080, 260, 1180], [640, 900, 820, 1100]], 6, 43.1, 67, { px: [26, 34], angJ: 2, spread: 0.6 });
    // near: big insects whipping across the lens, out of focus; the air thick with them
    LC.swarm(ctx, t, { seed: 55, n: 14, box: [-300, 0, W + 300, H], z: [0.6, 1], px: [40, 200], v: 1500, ang: 0.12, turb: 120, sil: 0.5, mb: 50, blur: 150 });
    LC.chaff(ctx, t, 800, 1900, 60, 0.8, '#a89060');
    ctx.restore();
};

// ================================================================ LC4b: macro: the locusts devour the fig leaves
// a fig twig against the darkened air; locusts at the leaf edges eat holes that grow while we watch; one lands on 44.105
LC.LEAVES = [   // petiole x, y, angle, length, width, seed
    [700, 940, -2.3, 430, 330, 1], [520, 600, -2.0, 360, 280, 2], [780, 520, -0.9, 330, 250, 3], [360, 1040, -2.9, 300, 230, 4], [830, 1060, -0.5, 280, 210, 5]];
LC.leafPath = (L, Wd) => { const p = new Path2D(); p.moveTo(18, 0); p.bezierCurveTo(10, -Wd * 0.42, L * 0.38, -Wd * 0.58, L * 0.7, -Wd * 0.36); p.quadraticCurveTo(L * 0.97, -Wd * 0.14, L, 0); p.quadraticCurveTo(L * 0.97, Wd * 0.14, L * 0.7, Wd * 0.36); p.bezierCurveTo(L * 0.38, Wd * 0.58, 10, Wd * 0.42, 18, 0); p.closePath(); return p; };
// the edge point of the leaf at parameter a (0 = tip, ±1 = base, sign = side), in leaf space
LC.leafEdge = (L, Wd, a) => { const u = 1 - Math.abs(a), s = Math.sign(a) || 1; return [18 + (L - 18) * u, s * Wd * 0.5 * Math.sin(Math.PI * Math.pow(u, 0.8)) * (u < 0.15 ? u / 0.15 : 1) * 0.92]; };
LC.leaf = function (ctx, i, t, bites, o = {}) {
    const [px, py, ang, L, Wd, sd] = LC.LEAVES[i], c = pooled('LC_leaf' + i, Math.ceil(L + 40), Math.ceil(Wd + 40)), x = c.getContext('2d');
    x.setTransform(1, 0, 0, 1, 0, 0); x.globalCompositeOperation = 'source-over'; x.clearRect(0, 0, c.width, c.height); x.translate(10, c.height / 2);
    const lp = LC.leafPath(L, Wd);
    x.fillStyle = lg(x, 0, -Wd / 2, 0, Wd / 2, [[0, '#4e7a32'], [0.5, '#3e6828'], [1, '#2a4a1c']]); x.fill(lp);
    x.save(); x.clip(lp);
    // veins: the midrib and the laterals, pale; the blade between them softly domed
    x.strokeStyle = 'rgba(200,220,150,0.55)'; x.lineWidth = 4; x.beginPath(); x.moveTo(10, 0); x.quadraticCurveTo(L * 0.5, 6, L, 0); x.stroke();
    x.lineWidth = 2; for (let k = 1; k < 8; k++) { const u = k / 8.5, bx = lerp(20, L, u); for (const sg of [-1, 1]) { x.beginPath(); x.moveTo(bx, 3 * u); x.quadraticCurveTo(bx + 40, sg * Wd * 0.2, bx + 70, sg * Wd * 0.42); x.stroke(); } }
    x.fillStyle = 'rgba(255,220,150,0.16)'; x.beginPath(); x.ellipse(L * 0.55, -Wd * 0.22, L * 0.35, Wd * 0.16, 0.1, 0, TAU); x.fill();
    x.restore();
    // the bites: a brown rim, then the hole (a scalloped arc of small bites)
    for (const b of bites) {
        if (b.r < 1) continue;
        const e = LC.leafEdge(L, Wd, b.a), r = rngFrom(b.seed || 7);
        const cuts = [[e[0], e[1], b.r * 0.85]]; for (let k = 0; k < 7; k++) { const aa = (k / 6 - 0.5) * 2.6 + b.dir, rr = b.r * (0.32 + 0.12 * r()); cuts.push([e[0] + Math.cos(aa) * b.r * 0.72, e[1] + Math.sin(aa) * b.r * 0.72, rr]); }
        x.save(); x.clip(lp); x.fillStyle = 'rgba(120,90,40,0.85)'; for (const [cx, cy, rr] of cuts) { x.beginPath(); x.arc(cx, cy, rr + 3.5, 0, TAU); x.fill(); } x.restore();
        x.globalCompositeOperation = 'destination-out'; for (const [cx, cy, rr] of cuts) { x.beginPath(); x.arc(cx, cy, rr, 0, TAU); x.fill(); } x.globalCompositeOperation = 'source-over';
    }
    x.strokeStyle = 'rgba(20,30,10,0.0)';
    // onto the scene: the leaf hangs from its petiole and trembles
    const sw = 0.05 * Math.sin(t * 7 + sd) + 0.03 * fbm(t * 2 + sd, sd) + (o.jolt || 0);
    ctx.save(); ctx.translate(px, py); ctx.rotate(ang + sw);
    ctx.save(); ctx.globalCompositeOperation = 'multiply'; ctx.globalAlpha = 0.35; ctx.filter = 'blur(14px)'; ctx.drawImage(c, -10 + 24, -c.height / 2 + 30); ctx.restore();
    ctx.drawImage(c, -10, -c.height / 2);
    // the leaf's rim of warm light along its upper edge
    ctx.save(); ctx.globalCompositeOperation = 'screen'; ctx.globalAlpha = 0.5; ctx.translate(-10, -c.height / 2); ctx.clip(LC.leafPath(L, Wd), 'nonzero'); ctx.restore();
    ctx.restore();
    // returns the leaf → screen transform for placing insects on it
    const ca = Math.cos(ang + sw), sa = Math.sin(ang + sw);
    return (lx, ly) => [px + (lx) * ca - ly * sa, py + (lx) * sa + ly * ca];
};
LC.macroBG = function () {
    return W4.cache('LC_macroBG', W, H, (x) => {
        x.fillStyle = lg(x, 0, 0, 0, H, [[0, '#3a2a1c'], [0.5, '#5a4028'], [1, '#2a1e14']]); x.fillRect(0, 0, W, H);
        x.filter = 'blur(26px)'; x.drawImage(LC.wall(), -300, -100, 1800, 1500); x.filter = 'none';
        x.fillStyle = rg(x, 860, 300, 0, 700, [[0, 'rgba(255,190,110,0.4)'], [1, 'rgba(255,190,110,0)']]); x.globalCompositeOperation = 'screen'; x.fillRect(0, 0, W, H); x.globalCompositeOperation = 'source-over';
        // the rest of the crown below, out of focus: dark leaf masses with a few lit edges
        x.filter = 'blur(22px)'; const r = rngFrom(91);
        for (let i = 0; i < 26; i++) { const bx = r() * W, by = 1150 + r() * 800, rr = 70 + r() * 120; x.fillStyle = col(mix('#1e3014', '#3e5a26', r()), 0.9); x.beginPath(); x.ellipse(bx, by, rr * 1.3, rr, r() * 3, 0, TAU); x.fill(); }
        for (let i = 0; i < 10; i++) { const bx = r() * W, by = 1150 + r() * 700; x.fillStyle = 'rgba(200,170,90,0.25)'; x.beginPath(); x.arc(bx, by, 30 + r() * 30, 0, TAU); x.fill(); }
        x.filter = 'none';
    });
};
LC.shot4b = function (ctx, t, lt, dur) {
    const u = lt / dur, land = 44.105;
    ctx.save();
    // a slow drift across the twig
    ctx.drawImage(LC.macroBG(), -60, -60, W + 120, H + 120);
    // a second twig far behind, out of focus
    ctx.save(); ctx.filter = 'blur(10px)'; ctx.globalAlpha = 0.7; ctx.translate(-260, 620); ctx.scale(0.8, 0.8); for (const i of [0, 2, 4]) LC.leaf(ctx, i, t + 3, [{ a: 0.4, r: 60, dir: Math.PI * 1.5, seed: 11 }]); ctx.restore();
    const z = 1.5 + 0.05 * u; ctx.translate(700, 760); ctx.scale(z, z); ctx.translate(-700 + 20 - 30 * u, -820);
    // out-of-focus flyers behind
    LC.swarm(ctx, t, { seed: 71, n: 60, box: [-100, -100, W + 100, H], z: [0, 0.6], px: [10, 60], v: 300, ang: 0.1, turb: 60, sil: 1, mb: 1e9, blur: 20, alpha: 0.6 });
    // the twig
    ctx.strokeStyle = '#4a3a28'; ctx.lineCap = 'round'; ctx.lineWidth = 34; ctx.beginPath(); ctx.moveTo(1200, 1300); ctx.quadraticCurveTo(760, 900, 560, 720); ctx.stroke();
    ctx.strokeStyle = 'rgba(255,210,150,0.35)'; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(1200, 1286); ctx.quadraticCurveTo(764, 886, 566, 708); ctx.stroke();
    ctx.strokeStyle = '#4a3a28'; ctx.lineWidth = 14; for (const [a, b] of [[[700, 940], [760, 880]], [[600, 760], [540, 620]], [[640, 800], [790, 540]], [[900, 1080], [960, 1060]]]) { ctx.beginPath(); ctx.moveTo(b[0], b[1]); ctx.lineTo(a[0], a[1]); ctx.stroke(); }
    // bites: each grows while its locust eats (radius by time); old holes already there
    const g1 = clamp((t - 43.7) / 1.2), g2 = clamp((t - 43.5) / 1.4), g5 = clamp((t - 44.25) / 0.6);
    const B = [
        [{ a: 0.55, r: 30 + 70 * g1, dir: Math.PI * 1.45, seed: 1 }, { a: -0.7, r: 36, dir: Math.PI * 0.5, seed: 2 }],
        [{ a: 0.02, r: 40 + 60 * g2, dir: Math.PI, seed: 3 }, { a: 0.6, r: 28, dir: Math.PI * 1.5, seed: 4 }],
        [{ a: -0.4, r: 44, dir: Math.PI * 0.5, seed: 5 }, { a: 0.3, r: 30, dir: Math.PI * 1.5, seed: 6 }, { a: 0.05, r: 60, dir: Math.PI, seed: 7 }],
        [{ a: 0.3, r: 50, dir: Math.PI * 1.5, seed: 8 }, { a: -0.5, r: 40, dir: Math.PI * 0.5, seed: 9 }],
        [{ a: -0.45, r: 10 + 40 * g5, dir: Math.PI * 0.5, seed: 10 }]];
    const tf = [];
    for (const i of [3, 1, 2, 0, 4]) tf[i] = LC.leaf(ctx, i, t, B[i], { jolt: i === 4 ? 0.12 * LC.hit(t, land, 0.25) * Math.sin((t - land) * 30) : 0 });
    // the eaters: each sits on its leaf with its head in its bite (feet on the blade), jaws working
    const eat = (i, bi, px, side, v, ph) => {
        const [, , , L, Wd] = LC.LEAVES[i], b = B[i][bi], e = LC.leafEdge(L, Wd, b.a);
        const front = [e[0] + Math.cos(b.dir + Math.PI) * b.r * 0.6, e[1] + Math.sin(b.dir + Math.PI) * b.r * 0.6], hs = tf[i](front[0], front[1]), lc = tf[i](L * 0.5, 0);
        // it stands on the blade, legs down, its head in the bite: the body leans toward the edge it eats
        const d = [hs[0] - lc[0], hs[1] - lc[1]], left = d[0] < 0, tilt = clamp(Math.atan2(d[1], Math.abs(d[0]) + 1e-3), -0.5, 0.5);
        const a2 = left ? Math.PI - tilt : tilt, flip = left ? -1 : 1;
        const ox = hs[0] - Math.cos(a2) * px * 0.33, oy = hs[1] - Math.sin(a2) * px * 0.33 - px * 0.06;
        LC.put(ctx, 'chew', ox, oy, px, a2, v, (t * 5.5 + ph) % 1, 'lit', 1, flip);
    };
    eat(0, 0, 330, 1, 0, 0.1);
    eat(1, 0, 250, 1, 1, 0.5);
    eat(3, 0, 200, 1, 0, 0.3);
    // a walker on the twig
    LC.put(ctx, 'walk', 820 + 40 * u, 1000 + 36 * u, 230, -2.4, 1, (t * 3) % 1, 'lit', 1, -1);
    // the lander: it comes in out of the air on 44.105, wings flared, and grips the right leaf; then it eats
    if (t < land) { const k = clamp((t - (land - 0.3)) / 0.3), sx = lerp(1000, 880, easeOut(k, 2)), sy = lerp(420, 990, easeOut(k, 2)); if (k > 0) LC.put(ctx, 'fly', sx, sy, 260, 2.1, 0, (t * 16) % 1, 'lit'); }
    else eat(4, 0, 280, 1, 0, 0.7);
    // near: a blurred silhouette crossing the lens now and then; frass and leaf crumbs falling
    ctx.fillStyle = 'rgba(90,110,50,0.8)'; for (let i = 0; i < 26; i++) { const x0 = 400 + hash(i * 3.1) * 500, ph = (t * (0.6 + hash(i)) + hash(i * 7.3)) % 1, y = 700 + ph * 900; ctx.fillRect(x0 + 20 * Math.sin(t * 6 + i), y, 4 + 4 * hash(i * 2.2), 3); }
    ctx.restore();
    // foreground: a big leaf right at the lens across the bottom, dark and soft; near insects crossing
    ctx.save(); ctx.filter = 'blur(14px)'; ctx.globalAlpha = 0.95; ctx.translate(260 - 700 * 1.9, 1960 - 940 * 1.9); ctx.scale(1.9, 1.9);
    LC.leaf(ctx, 0, t + 7, [{ a: -0.3, r: 70, dir: Math.PI * 0.5, seed: 12 }]); ctx.restore();
    ctx.save(); ctx.globalCompositeOperation = 'multiply'; ctx.fillStyle = lg(ctx, 0, 1300, 0, H, [[0, 'rgba(255,255,255,1)'], [1, 'rgba(90,70,60,1)']]); ctx.fillRect(0, 1300, W, H - 1300); ctx.restore();
    LC.swarm(ctx, t, { seed: 73, n: 4, box: [-300, 0, W + 300, H], z: [0.8, 1], px: [160, 300], v: 900, ang: 0.2, turb: 100, sil: 1, mb: 40, blur: 150 });
};

// ================================================================ LC5: shielding: Nakht throws a sheet over his wife and daughter
// at their door; behind them the neighbours beat at the swarm with baskets and palm branches in a wave (45.224, 45.895)
LC.T5 = { a: 44.7761, throw0: 45.02, land: 45.224, wave: 45.895, b: 46.5672 };
LC.nakhtPF5 = function (tt) {
    // he runs in from the left (the field) with the sheet; flings it up; then stands over them holding it like a roof
    const run = k => Object.assign(LC.runR(tt, 0.05), { x: -240 + 220 * k, armL: { w: [-60, -520], hand: 'grip', bend: 1 }, armR: { w: [70, -540], hand: 'grip', bend: -1, front: true } });
    const wind = { fd: 1, yaw: 0.3, x: -30, lean: 0.25, bend: 0.2, hipY: -414, shrug: 0.3, armL: { w: [-240, -400], hand: 'grip', bend: 1 }, armR: { w: [-180, -360], hand: 'grip', bend: -1, front: true },
        legL: { f: [-120, 0] }, legR: { f: [60, 0] }, head: { ex: { yaw: 0.35, squint: 0.7, browIn: 1, frown: 0.9, jaw: 0.25, lookX: 0.4, pitch: 0.05 } } };
    const fling = { fd: 1, yaw: 0.3, x: 0, lean: -0.1, bend: -0.05, hipY: -440, shrug: 0.6, armL: { w: [120, -1010], hand: 'grip', bend: 1 }, armR: { w: [220, -980], hand: 'grip', bend: -1, front: true },
        legL: { f: [-80, 0] }, legR: { f: [110, 0] }, head: { ex: { yaw: 0.3, squint: 0.8, browIn: 1, frown: 1, jaw: 0.4, lookX: 0.6, lookY: -0.5, pitch: -0.2 } } };
    const hold = { fd: 1, yaw: 0.35, x: 30, lean: 0.2, bend: 0.12, hipY: -432, shrug: 0.8, armL: { w: [170, -960], hand: 'grip', bend: 1 }, armR: { w: [250, -930], hand: 'grip', bend: -1, front: true },
        legL: { f: [-60, 0] }, legR: { f: [100, 0] }, head: { dy: 6, ex: { yaw: 0.4, squint: 1, browIn: 1, browDown: 0.3, frown: 1, jaw: 0.12, pitch: 0.2, lookX: 0.4, lookY: 0.2 } } };
    const brace = Object.assign({}, hold, { lean: 0.28, hipY: -424, head: { dy: 10, ex: { yaw: 0.45, squint: 1, browIn: 1, frown: 1, press: 0.5, pitch: 0.32, lookX: 0.5, lookY: 0.5 } } });
    return HU.seq([[44.70, run(0)], [44.86, run(0.6)], [44.98, wind], [45.04, wind], [45.17, fling], [45.24, hold], [45.80, hold], [45.95, brace]], tt);
};
LC.NB5 = { x: 590, y: 1790, s: 0.9 }; LC.TY5 = { x: 720, y: 1800, s: 0.88 };
// a point on Tiy (her skeleton at tt) in Nebet's figure space
LC.onTiy5 = (tt, f) => { const N = LC.NB5, T = LC.TY5, K = HU.skel(C4.tiy, HU.pose(LC.tiyPF5(tt)), tt), p = f(K); return [(T.x + p[0] * T.s - N.x) / N.s, (T.y + p[1] * T.s - N.y) / N.s]; };
LC.nebetPF5 = function (tt) {
    // hunched over Tiy with her back to the swarm, one arm round the girl's back, a hand cupped over her head; she looks
    // up as the sheet comes over, then bows her head over the girl
    const hunch = { fd: 1, yaw: 0.35, lean: 0.24, bend: 0.22, hipY: -428, shrug: 0.8,
        armR: { w: () => LC.onTiy5(tt, K => P4.add(K.face.brow, [30, -40])), hand: 'cup', bend: 1, front: true, pin: true, ha: 0.6 },
        armL: { w: K => P4.add(K.at(0, 150), [20, 0]), hand: 'fist', bend: 1, front: true, ha: 0.2 },
        legL: { f: [-50, 0] }, legR: { f: [60, 0] }, head: { dy: 6, ex: { yaw: 0.4, squint: 0.9, browIn: 1, frown: 1, jaw: 0.15, pitch: 0.25, lookX: 0.3, lookY: 0.3 } } };
    const up = Object.assign({}, hunch, { lean: 0.1, head: { ex: { yaw: 0.25, wide: 0.6, browUp: 1, browIn: 0.8, jaw: 0.25, frown: 0.7, pitch: -0.25, lookX: -0.3, lookY: -0.7 } } });
    const bow = Object.assign({}, hunch, { lean: 0.3, bend: 0.3, head: { dy: 8, ex: { yaw: 0.45, squint: 1, browIn: 1, frown: 1, tear: 0.35, pitch: 0.4, lookX: 0.4, lookY: 0.5 } } });
    return HU.seq([[44.7, hunch], [45.05, hunch], [45.16, up], [45.3, up], [45.46, bow]], tt);
};
LC.tiyPF5 = function (tt) {
    // pressed against her mother; after the wave she peeks up from under the sheet at the insects on it
    const hide = { fd: -1, yaw: -0.4, lean: 0.12, shrug: 1, armL: { w: K => P4.add(K.face.eye, [-30, 90]), hand: 'fist', bend: 1, front: true }, armR: { w: K => P4.add(K.face.mouth, [10, 70]), hand: 'cover', bend: -1, front: true },
        legL: { f: [-40, 0] }, legR: { f: [30, 0] }, head: { dy: 8, ex: { yaw: -0.4, squint: 1, browIn: 1, frown: 1, jaw: 0.1, pitch: 0.3, lookY: 0.4 } } };
    const peek = Object.assign({}, hide, { lean: 0.02, armR: { w: K => P4.add(K.face.chin, [10, 120]), hand: 'fist', bend: -1, front: true }, head: { dy: 2, ex: { yaw: -0.25, wide: 0.8, browUp: 1, browIn: 0.7, jaw: 0.18, frown: 0.8, pitch: -0.3, lookX: -0.2, lookY: -0.9 } } });
    return HU.seq([[44.7, hide], [45.98, hide], [46.14, peek]], tt);
};
// a neighbour beating at the swarm: a basket or a palm branch swung overhead and down, on each beat (offset in a wave)
LC.beaterPF = (t0s, dir = 1) => tt => {
    const up = { fd: dir, yaw: 0.25 * dir, lean: -0.1, hipY: -436, shrug: 0.5, armL: { w: [-60 * dir, -1000], hand: 'grip', bend: 1 }, armR: { w: [80 * dir, -990], hand: 'grip', bend: -1, front: true },
        legL: { f: [-70, 0] }, legR: { f: [80, 0] }, head: { ex: { yaw: 0.2 * dir, squint: 0.8, browIn: 1, frown: 1, jaw: 0.35, pitch: -0.2, lookY: -0.6 } } };
    const down = { fd: dir, yaw: 0.25 * dir, lean: 0.3, bend: 0.2, hipY: -410, shrug: 0.2, armL: { w: [240 * dir, -440], hand: 'grip', bend: 1 }, armR: { w: [320 * dir, -480], hand: 'grip', bend: -1, front: true },
        legL: { f: [-70, 0] }, legR: { f: [90, 0] }, head: { ex: { yaw: 0.3 * dir, squint: 1, browIn: 1, frown: 1, jaw: 0.3, pitch: 0.15, lookX: 0.5 * dir } } };
    const keys = [[44.6, down]];
    for (const t0 of t0s) keys.push([t0 - 0.16, up], [t0, down]);
    return HU.seq(keys, tt);
};
LC.P5 = { b1: C5.citizen(1103, { female: false }), b2: C5.citizen(1117, { female: true }), b3: C5.citizen(1129, { female: false, elder: true }) };
LC.shot5 = function (ctx, t, lt, dur) {
    const u = lt / dur, LT = LC.LD, Lw = LT.Lw, T = LC.T5;
    ctx.save();
    const z = 1.0 + 0.04 * u; ctx.translate(W / 2, 1300); ctx.scale(z, z); ctx.translate(-W / 2, -1300);
    // the swarm sky over the street
    ctx.fillStyle = '#4a3626'; ctx.fillRect(-80, -100, W + 160, 1400);
    LC.wallDraw(ctx, t, -400, 1250, 1800, 1500, 1, { feather: [1190, 1200], slot: 2, speed: [260, -30], grain: 1 });
    LC.swarm(ctx, t, { seed: 81, n: 280, box: [-100, -100, W + 100, 1000], z: [0, 0.5], px: [3, 12], v: 200, ang: 0.08, turb: 30, sil: 0.8 });
    // the street, closer: our house and door on the left, the lane, the neighbour's house on the right
    ctx.save(); ctx.translate(150 - 80 * 1.45, 1720 - 1480 * 1.45); ctx.scale(1.45, 1.45); ctx.drawImage(LC.street(), -80, 0); ctx.restore();
    ctx.save(); ctx.globalCompositeOperation = 'multiply'; ctx.fillStyle = 'rgba(150,120,110,0.5)'; ctx.fillRect(-80, 0, W + 160, H); ctx.restore();
    P4.shaft(ctx, [760, -60], [900, -60], [520, 1950], [820, 1950], '#ffcf8a', 0.2, 9, t);
    LC.perched(ctx, t, [[-60, 700, 640, 1650], [820, 700, 1150, 1650]], 110, 44.5, 83, { px: [16, 28], angJ: 6.3, spread: 1.6 });
    // the neighbours beating, in front of the house across the lane (a wave: each one a little after the last)
    const beat = [T.land, 45.56, T.wave, 46.23];
    LC.lowres(ctx, 0.5, lb => {
        [[LC.P5.b1, 890, 1600, 0.5, 0, 'frond'], [LC.P5.b2, 1000, 1620, 0.48, 0.11, 'basket'], [LC.P5.b3, 1090, 1590, 0.46, 0.22, 'frond']].forEach(([P, x, y, s, off, prop], i) => {
            P4.contact(lb, x, y, 70 * s, 12 * s, 0.45);
            QT.humanLive(lb, x, y, s, P, LC.beaterPF(beat.map(b => b + off), -1), LT, t, { live: { seed: 8 + i },
                props: (c, K, arms, st) => { if (st !== 'front') return; const h = P4.v(arms.L.Wr, arms.R.Wr, 0.5), ang = Math.atan2(arms.R.Wr[1] - arms.R.E[1], arms.R.Wr[0] - arms.R.E[0]);
                    if (prop === 'frond') QT.frond(c, h[0], h[1], 1.4, ang, t, '#5a6a3a'); else { c.save(); c.translate(h[0], h[1]); c.rotate(ang + Math.PI / 2); W4.basket(c, 0, 60, 1.6, Lw, 4, {}); c.restore(); } } });
        });
    });
    // the family at the wall, the sheet, Nakht
    const [Lf, lf] = QT.layer('LC_s5f', ctx);
    const NB = LC.NB5, TY = LC.TY5, NK = { x: 290, y: 1800, s: 0.95 };
    LC.lowS(lf, 0.64, 'f5', lf => {
    let G = null; const inv = lf.getTransform().inverse();
    QT.humanLive(lf, NK.x, NK.y, NK.s, C4.nakht, LC.nakhtPF5, LT, t, { live: { seed: 1.3 }, wind: 1,
        props: (c, K, arms, st) => { if (st !== 'front') return; const M = inv.multiply(c.getTransform()); const tp = p => { const q = M.transformPoint(new DOMPoint(p[0], p[1])); return [q.x, q.y]; }; G = { a: tp(arms.L.Wr), b: tp(arms.R.Wr) }; } });
    QT.humanLive(lf, TY.x, TY.y, TY.s, C4.tiy, LC.tiyPF5, LT, t, { live: { seed: 2.2 } });
    QT.humanLive(lf, NB.x, NB.y, NB.s, C4.nebet, LC.nebetPF5, LT, t, { live: { seed: 4.4 } });
    // the sheet: streaming from his hands as he runs and flings it; then a sagging roof from his raised hands over the
    // two heads, its far end hanging down behind the girl; insects land on it
    if (G) {
        const { a, b } = G, m = P4.v(a, b, 0.5);
        const kc = clamp((t - (T.land - 0.05)) / 0.1);
        if (kc < 1) { lf.save(); lf.globalAlpha = 1 - kc; LC.cloth(lf, [a[0], a[1]], [b[0], b[1] + 30], 300, t, t < T.throw0 ? 0.85 : 0.6, '#d8ccb2', 13, { amp: 2.4, taper: 0.8 }); lf.restore(); }
        if (kc > 0) {
            const bounce = 16 * Math.exp(-Math.max(0, t - T.land) / 0.14) * Math.sin(Math.max(0, t - T.land) * 28), wv = 6 * Math.sin(t * 9) + 4 * Math.sin(t * 15);
            const crest = [NB.x - 10, NB.y - 0.98 * 980 + bounce], far = [TY.x + 120, TY.y - 0.96 * 760 + wv], farLo = [TY.x + 150, TY.y - 0.96 * 520 + wv];
            const out = [[m[0] - 10, m[1] - 20], [lerp(m[0], crest[0], 0.5), crest[1] - 34], [crest[0], crest[1] - 26], [lerp(crest[0], far[0], 0.6), crest[1] + 6 + wv], [far[0], far[1]], [farLo[0] + 10 * Math.sin(t * 12), farLo[1]],
                [farLo[0] - 40, farLo[1] - 20], [lerp(crest[0], far[0], 0.55), crest[1] + 150 + wv], [crest[0] - 40, crest[1] + 110], [lerp(m[0], crest[0], 0.45), m[1] + 70], [m[0] + 6, m[1] + 40]];
            lf.save(); lf.globalAlpha = kc;
            P4.paint(lf, [m[0] - 120, crest[1] - 200, farLo[0] + 160, farLo[1] + 120], [P4.path(out, true, 0.42)], '#d6c8aa', W4.look(Lw, { tex: 'linen', texA: 0.5, core: 0.7, coreBlur: 16, hi: 0.3, inkW: 1.2 }), mm => {
                mm.strokeStyle = 'rgba(90,70,50,0.4)'; mm.lineWidth = 3;
                for (let q = 0; q < 5; q++) { const v = (q + 0.5) / 5; mm.beginPath(); mm.moveTo(lerp(m[0], far[0], v * 0.3), lerp(m[1], crest[1], 0.6)); mm.quadraticCurveTo(lerp(crest[0], far[0], v), crest[1] + 10, lerp(crest[0], farLo[0], v), lerp(crest[1] + 120, farLo[1], v)); mm.stroke(); }
            });
            lf.restore();
            if (kc >= 1) LC.perched(lf, t, [[crest[0] - 120, crest[1] - 20, crest[0] + 120, crest[1] + 60], [crest[0] + 60, crest[1] + 10, far[0], far[1] + 60]], 18, T.land + 0.08, 85, { px: [22, 34], angJ: 6.3, spread: 1.1 });
        }
    }
    });
    LC.shadow(ctx, Lf, 1800, { a: 0.3, k: 0.1, skew: -0.3, blur: 10 });
    ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.drawImage(Lf, 0, 0); ctx.restore();
    // insects crawling on the ground; the air thick; near ones across the lens
    LC.perched(ctx, t, [[-60, 1780, W + 60, 1920]], 40, 44.6, 87, { px: [26, 40], angJ: 1, spread: 1.6 });
    LC.swarm(ctx, t, { seed: 89, n: 160, box: [-100, 500, W + 100, 1900], z: [0.3, 0.65], px: [8, 28], v: 520, ang: 0.15, turb: 50, sil: 0.4, mb: 22 });
    LC.swarm(ctx, t, { seed: 91, n: 10, box: [-300, 0, W + 300, H], z: [0.6, 1], px: [40, 200], v: 1500, ang: 0.12, turb: 120, sil: 0.5, mb: 50, blur: 150 });
    LC.chaff(ctx, t, 800, 1900, 50, 0.8, '#a89060');
    ctx.restore();
};

// ================================================================ LC6: the boom: the same field, stripped bare
LC.fieldBareBG = function () {
    return W4.cache('LC_fieldBare', W + 200, H, (x) => {
        x.drawImage(LC.fieldBG(), 0, 0);
        // the field drained of green: brown earth and stubble
        x.save(); x.globalCompositeOperation = 'saturation'; x.fillStyle = 'rgba(128,128,128,0.85)'; x.fillRect(0, LC.YH - 120, W + 200, H); x.restore();
        x.save(); x.globalCompositeOperation = 'multiply'; x.fillStyle = 'rgba(200,160,110,0.9)'; x.fillRect(0, LC.YH - 120, W + 200, H); x.restore();
        // the sky: the swarm gone west (right) as a dark mass over the village; the east pale and empty
        x.save(); x.globalCompositeOperation = 'multiply'; x.fillStyle = lg(x, 0, 0, W + 200, 0, [[0, 'rgba(235,228,220,1)'], [0.55, 'rgba(200,180,160,1)'], [1, 'rgba(120,96,80,1)']]); x.fillRect(0, 0, W + 200, LC.YH + 20); x.restore();
        x.save(); x.globalCompositeOperation = 'saturation'; x.fillStyle = 'rgba(128,128,128,0.4)'; x.fillRect(0, 0, W + 200, LC.YH); x.restore();
    });
};
LC.nakhtPF6 = function (tt) {
    // alone in the stubble: he looks along the stripped rows (left, then right), the hoe slips from his fingers; he stoops,
    // pulls up one bare stalk and straightens to look at it in his hand
    const look = k => ({ fd: -1, yaw: -0.15, x: 0, lean: 0.08, bend: 0.24, hipY: -436, shrug: -0.05, armL: { w: [-60, -350], hand: 'relax', bend: 1 }, armR: { w: [70, -350], hand: 'limp', bend: -1 },
        legL: { f: [-56, 0] }, legR: { f: [52, 0] }, head: { dy: 4, ex: { yaw: -0.35 + 0.5 * k, pitch: 0.22, browIn: 1, browUp: 0.7, frown: 0.5, squint: 0.25, lookX: -0.6 + 1.2 * k, lookY: 0.4, tear: 0.2 } } });
    const drop = Object.assign(look(1), { armR: { w: [80, -330], hand: 'open', bend: -1 } });
    const reach = { fd: -1, yaw: -0.2, x: -6, lean: 0.62, bend: 0.3, hipY: -404, shrug: 0.1, legL: { f: [-70, 0] }, legR: { f: [52, 0] },
        armL: { w: [-20, -330], hand: 'relax', bend: 1 }, armR: { w: [-128, -300], hand: 'grip', bend: -1, front: true, ha: 0.2 },
        head: { dy: 6, ex: { yaw: -0.2, pitch: 0.5, browIn: 1, browUp: 0.7, frown: 0.6, squint: 0.3, lookY: 0.9, lookX: -0.3, tear: 0.3 } } };
    const hold = { fd: -1, yaw: -0.22, x: -6, lean: 0.1, bend: 0.28, hipY: -438, shrug: 0.15, legL: { f: [-70, 0] }, legR: { f: [52, 0] },
        armL: { w: [-40, -350], hand: 'relax', bend: 1 }, armR: { w: [-150, -580], hand: 'grip', bend: -1, front: true, ha: -0.2 },
        head: { dy: 4, ex: { yaw: -0.3, pitch: 0.05, browIn: 1, browUp: 0.95, frown: 0.5, squint: 0.35, press: 0.5, lookY: -0.1, lookX: -0.75, tear: 0.6 } } };
    return HU.seq([[46.5, look(0)], [46.62, look(0)], [46.86, look(1)], [46.95, look(1)], [46.99, drop], [47.04, drop], [47.17, reach], [47.21, reach], [47.36, hold]], tt);
};
// the stalk he pulls up: stripped to the stem, a frayed head with no grain (figure space, from his fist)
LC.stalk = function (c, A, t) {
    if (t < 47.19) return;
    const g = A.Wr, sw = 0.06 * Math.sin(t * 5), top = [g[0] - 20 + 160 * Math.sin(-0.05 + sw), g[1] - 160 * Math.cos(-0.05 + sw)], bot = [g[0] + 6, g[1] + 46];
    c.save(); c.lineCap = 'round'; c.strokeStyle = '#7a6438'; c.lineWidth = 7; c.beginPath(); c.moveTo(bot[0], bot[1]); c.quadraticCurveTo(g[0] - 10, g[1] - 90, top[0], top[1]); c.stroke();
    c.strokeStyle = '#ecd8a0'; c.lineWidth = 4; c.stroke();
    c.strokeStyle = '#b89a5c'; c.lineWidth = 2; for (let i = 0; i < 5; i++) { const a = -1.9 + i * 0.35; c.beginPath(); c.moveTo(top[0], top[1]); c.lineTo(top[0] + 26 * Math.cos(a), top[1] + 26 * Math.sin(a) - 4); c.stroke(); }
    c.restore();
};
LC.shot6 = function (ctx, t, lt, dur) {
    const u = lt / dur, LT = QT.lit(0.6, '#e8d0b0', '#3a2a34', '#f0dcc0', { rimK: 0.5, rimA: 0.35 }), Lw = LT.Lw, pan = -100 + 46 * u;
    ctx.save();
    const z = 1.04 + 0.03 * u; ctx.translate(W / 2, 1200); ctx.scale(z, z); ctx.translate(-W / 2, -1200);
    ctx.drawImage(LC.fieldBareBG(), pan, 0);
    // the swarm moving off west over the village (right): a dark band, mirrored so its edge trails back toward us
    ctx.save(); ctx.translate(W, 0); ctx.scale(-1, 1); LC.farSwarm(ctx, t, -300, LC.YH + 6, 900, 300 - 80 * u, 0.95, { edge: 0.4 }); ctx.restore();
    LC.swarm(ctx, t, { seed: 95, n: 40, box: [300, 500, W + 100, 900], z: [0, 0.4], px: [3, 9], v: 120, ang: 0, turb: 14, sil: 1, mask: (x) => clamp((x - 300) / 500) });
    // the palms by the canal, ragged and brown
    for (const [px, py, ps, sd] of [[860, 1050, 0.42, 3], [960, 1040, 0.36, 4], [1040, 1062, 0.46, 5]]) W4.palm(ctx, px + pan + 100, py, ps, sd, t, { wind: 0.3, L: Lw, noDates: true, frond: '#7a6a48', trunk: '#8a7458' });
    W4.haze(ctx, 960, 1100, '#d8c4a8', 0.22);
    // the fig: bare branches, a few leaves left; the linen still on its branch, limp
    LC.fig(ctx, 150, 1330, 1.12, t, 0.96, { seed: 13 });
    LC.cloth(ctx, [262, 1082], [262, 1112], 70, t, 0.12, '#d8ccb4', 3, { amp: 0.5 });
    // the stubble, Nakht at his row
    const N = LC.N1;
    let done = false;
    LC.wheat(ctx, t, { y0: 1090, y1: 1700, strip: 1, seed: 11, after: (c, y) => {
        if (y < N.y || done) return; done = true;
        const [Lc, lx] = QT.layer('LC_n6', c);
        QT.humanLive(lx, N.x, N.y, N.s, C4.nakht, LC.nakhtPF6, LT, t, { live: { seed: 1.9 },
            props: (cc, K, arms, st) => { if (st === 'front') LC.stalk(cc, arms.R, t); if (st !== 'back' || t > 46.98) return; const g = arms.R.Wr; LC.hoe(cc, P4.add(g, [0, -40]), P4.add(g, [10, 60]), Lw, { L: 470, side: 1 }); } });
        if (t > 46.98) {   // the hoe falls flat into the stubble
            const k = easeOut(clamp((t - 46.98) / 0.22), 2), ang = lerp(1.45, 0.06, k), b = [N.x + 50, N.y + 4];
            c.save(); c.translate(b[0], b[1]); c.scale(N.s, N.s); LC.hoe(c, [Math.cos(-ang) * -40, Math.sin(-ang) * -40], [Math.cos(-ang) * 60, Math.sin(-ang) * 60], Lw, { L: 470, side: 1 }); c.restore();
            W4.dust(c, N.x + 180, N.y + 6, 0.8, t, 47.18, 77, '#c8b090', { n: 8, life: 1.0 });
        }
        LC.shadow(c, Lc, N.y, { a: 0.3, k: 0.16, skew: -1.2, blur: 6 });
        c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.drawImage(Lc, 0, 0); c.restore();
    } });
    // the dyke path: dead and dying insects, a few still crawling; the empty basket on its side, the jar
    ctx.fillStyle = lg(ctx, 0, 1690, 0, H, [[0, '#a88a5a'], [0.08, '#bca070'], [0.5, '#94785a'], [1, '#5e4a30']]);
    ctx.beginPath(); ctx.moveTo(-60, 1712); ctx.quadraticCurveTo(500, 1684, W + 60, 1706); ctx.lineTo(W + 60, H + 40); ctx.lineTo(-60, H + 40); ctx.closePath(); ctx.fill();
    P4.contact(ctx, 300, 1820, 70, 12, 0.45); W4.jar(ctx, 300, 1822, 0.62, Lw, {});
    P4.contact(ctx, 860, 1800, 90, 14, 0.4); ctx.save(); ctx.translate(860, 1790); ctx.rotate(1.2); W4.basket(ctx, 0, 0, 0.7, Lw, 3, {}); ctx.restore();
    LC.perched(ctx, t, [[-40, 1720, W + 40, 1900]], 26, 46.0, 97, { px: [20, 34], angJ: 6.3, spread: 0.2, kind: 'side', sil: false });
    LC.perched(ctx, t, [[100, 1730, 900, 1880]], 6, 46.0, 99, { px: [22, 30], angJ: 0.6, spread: 0.1 });
    ctx.restore();
};

// ================================================================ LC7: Pharaoh in the darkened hall calls for Moses (Exodus 10:16)
LC.LH = QT.lit(0.62, '#ffb870', '#1a1220', '#ffd49a', { rimK: 0.95, rimA: 0.6, keyA: 'rgba(255,184,112,0.3)', shadowA: 'rgba(26,18,32,0.6)' });
LC.hall = function () {
    const Lw = LC.LH.Lw;
    return W4.cache('LC_hall', W, H, (x) => {
        // the back wall: painted plaster, a glyph band, the winged sun over the door; the floor polished stone
        x.fillStyle = lg(x, 0, 0, 0, 1500, [[0, '#2a2026'], [0.5, '#4a3a32'], [1, '#5a4434']]); x.fillRect(0, 0, W, 1500);
        x.save(); x.globalAlpha = 0.55; for (const cx of [140, 300, 780, 940]) QT.glyphColumn(x, cx, 420, 1240, 7 + cx, 0.9); x.restore();
        x.fillStyle = '#6a5440'; x.fillRect(0, 380, W, 26); x.fillStyle = QT.GC.blue; x.fillRect(0, 406, W, 10); x.fillStyle = QT.GC.red; x.fillRect(0, 416, W, 6);
        // the great door at the back, open on the brown, insect-filled daylight
        x.fillStyle = '#8a6a48'; x.fillRect(436, 640, 208, 640); x.fillStyle = '#c89a62'; x.fillRect(452, 660, 176, 620);
        x.save(); x.globalAlpha = 0.9; QT.wingedSun(x, 540, 600, 230); x.restore();
        x.fillStyle = lg(x, 0, 1280, 0, H, [[0, '#4a382c'], [0.4, '#3a2c24'], [1, '#22180f']]); x.fillRect(0, 1280, W, H - 1280);
        x.strokeStyle = 'rgba(0,0,0,0.25)'; x.lineWidth = 2; for (let i = -8; i < 9; i++) { x.beginPath(); x.moveTo(540 + i * 30, 1280); x.lineTo(540 + i * 260, H); x.stroke(); }
        for (let k = 0; k < 6; k++) { const y = 1280 + Math.pow(k / 6, 1.6) * 640; x.beginPath(); x.moveTo(0, y); x.lineTo(W, y); x.stroke(); }
        // the dais and the throne (gilded, a lion-legged seat with a high back), to the left of centre
        x.fillStyle = '#5a4636'; x.fillRect(120, 1330, 640, 46); x.fillStyle = '#6a5442'; x.fillRect(150, 1300, 580, 34);
        x.fillStyle = '#7a5a2a'; x.fillRect(250, 940, 40, 370); x.fillStyle = '#b8862a'; x.fillRect(254, 944, 32, 362);
        x.fillStyle = '#9a7028'; x.fillRect(250, 1120, 290, 40); x.fillStyle = QT.GC.blue; x.fillRect(262, 960, 18, 150);
        QT.lionLeg(x, 300, 1160, 1300, 1, false, Lw, '#b8862a'); QT.lionLeg(x, 510, 1160, 1300, 1, false, Lw, '#a8781e');
        // two great papyrus columns framing the shot (near, left and right), lamp stands between
        QT.papyrusColumn(x, 40, -80, 1560, 120, Lw, 3); QT.papyrusColumn(x, 1050, -80, 1600, 130, Lw, 4);
        LC.lampTop = [QT.lampStand(x, 880, 1420, 520, Lw), QT.lampStand(x, 190, 1460, 520, Lw)];
    });
};
LC.pharaohPF7 = function (tt) {
    // sitting slumped on the throne's edge, his head in his hand; on 47.687 he lifts it, and calls out with his arm flung
    // toward the door, the hand beckoning: "Bring Moses!" (the shoulder rises, the elbow stays soft)
    const legs = { legL: { f: [150, 0], bend: -1 }, legR: { f: [212, 0], bend: -1 } };
    const sit = Object.assign({ fd: 1, yaw: 0.3, x: 0, lean: 0.36, bend: 0.36, hipY: -262, shrug: 0.4, armL: { w: K => P4.add(K.face.brow, [-20, -10]), hand: 'cover', bend: 1, front: true, ha: 0.3 },
        armR: { w: [178, -300], hand: 'limp', bend: -1, front: true, ha: 0.2 }, head: { dy: 8, ex: { yaw: 0.3, pitch: 0.4, browIn: 1, browUp: 0.6, squint: 0.7, frown: 0.7, lookY: 0.7 } } }, legs);
    const lift = Object.assign({}, sit, { lean: 0.12, bend: 0.1, shrug: 0.5, armL: { w: [-30, -300], hand: 'grip', bend: 1 },
        head: { dy: 0, ex: { yaw: 0.35, pitch: -0.1, browIn: 1, browUp: 0.9, wide: 0.5, frown: 0.6, jaw: 0.1, lookX: 0.6, lookY: -0.1 } } });
    const wind = Object.assign({}, lift, { lean: 0.06, shrug: 0.3, armR: { w: [110, -420], hand: 'relax', bend: 1, front: true, ha: 0.2 } });
    const call = Object.assign({}, lift, { lean: 0.22, shrug: 0.75, armR: { w: [270, -600], hand: 'open', bend: 1, front: true, ha: -0.5 },
        head: { dy: -2, ex: { yaw: 0.42, pitch: -0.15, browIn: 1, browUp: 1, wide: 0.6, frown: 0.8, jaw: 0.55, lookX: 0.8, lookY: -0.2 } } });
    const bk = Math.max(0, Math.sin(TAU * 3.2 * (tt - 48.02))) * LC.rise(tt, 48.0, 0.05);
    const beckon = Object.assign({}, call, { shrug: 0.6, armR: { w: [252, -584 + 18 * bk], hand: HU.handBlend('open', 'cup', 0.2 + 0.7 * bk), bend: 1, front: true, ha: -0.4 + 1.0 * bk },
        head: { dy: -2, ex: { yaw: 0.42, pitch: -0.12, browIn: 1, browUp: 1, frown: 0.9, jaw: 0.3 + 0.2 * bk, lookX: 0.8, lookY: -0.2 } } });
    return HU.seq([[47.40, sit], [47.62, sit], [47.687, lift], [47.73, wind], [47.82, call], [47.98, call], [48.04, beckon]], tt);
};
// Pharaoh's linen seated (the shared kilt turns into sleeves when the thighs swing forward): a pleated drape from the
// belt over both thighs, falling in folds from the knees, the royal apron hanging between them (figure space, 'back')
LC.drape7 = function (c, K, Lw, tt, P) {
    const p = LC.pharaohPF7(tt), G = [HU.legGeo(K, -1, p.legL), HU.legGeo(K, 1, p.legR)], sway = 3 * Math.sin(tt * 1.7);
    const shape = (g, back) => { const d = P4.nrm(P4.sub(g.Kn, g.Hp)), up = d[0] >= 0 ? [d[1], -d[0]] : [-d[1], d[0]], L = P4.len(P4.sub(g.Kn, g.Hp));
        const at = (u, v) => P4.add(P4.add(g.Hp, P4.mul(d, u * L)), P4.mul(up, v));
        // V5 review: slimmer (the linen lies over the thigh, it is not a bolster) and a shorter fall below the knee
        const kn = P4.add(g.Kn, P4.mul(d, 12)), hemF = [kn[0] + 2 + sway, kn[1] + 30], hemB = [g.Kn[0] - 20 + sway, g.Kn[1] + 36];
        return { path: [at(-0.3, 32), at(0.1, 28), at(0.7, 23), P4.add(kn, P4.mul(up, 12)), P4.add(kn, P4.mul(up, -4)), hemF, [lerp(hemF[0], hemB[0], 0.5), hemF[1] + 6], hemB, at(0.55, -18), at(0.1, -22), at(-0.35, -16)],
            top: [at(-0.25, 50), at(0.75, 40)], bot: [at(0.0, -42), hemF], kn, hemF, hemB, d, up }; };
    const look = W4.look(Lw, { tex: 'linen', texA: 0.45, core: 0.62, coreBlur: 14, hi: 0.4, hiBlur: 4, inkW: 1.2 });
    const far = shape(G[1], true), near = shape(G[0], false);
    for (const [S, base] of [[far, '#bdb39c'], [near, P.linen || '#f2ecdc']]) {
        const box = [Math.min(...S.path.map(q => q[0])) - 30, Math.min(...S.path.map(q => q[1])) - 30, Math.max(...S.path.map(q => q[0])) + 30, Math.max(...S.path.map(q => q[1])) + 30];
        P4.paint(c, box, [P4.path(S.path, true, 0.45)], base, look, a => {
            // pleats fanning from the belt to the knee, then hanging folds below it
            a.lineCap = 'round';
            for (let i = 0; i < 9; i++) { const v = i / 8, p0 = P4.v(S.path[0], S.path[10], v), p1 = P4.v(P4.add(S.kn, P4.mul(S.up, 26)), S.hemB, v * 0.9);
                a.strokeStyle = 'rgba(255,250,236,0.55)'; a.lineWidth = 2.4; a.beginPath(); a.moveTo(p0[0], p0[1]); a.quadraticCurveTo(lerp(p0[0], p1[0], 0.6), lerp(p0[1], p1[1], 0.4) - 10, p1[0], p1[1]); a.stroke();
                a.strokeStyle = 'rgba(120,98,70,0.35)'; a.lineWidth = 1.6; a.beginPath(); a.moveTo(p0[0] + 5, p0[1] + 2); a.quadraticCurveTo(lerp(p0[0], p1[0], 0.6) + 5, lerp(p0[1], p1[1], 0.4) - 8, p1[0] + 5, p1[1] + 2); a.stroke(); }
            for (let i = 0; i < 6; i++) { const v = (i + 0.5) / 6, q0 = P4.v(S.kn, S.hemB, v * 0.95), q1 = [q0[0] + 2 * Math.sin(i * 2.1), q0[1] + 56 - 10 * Math.abs(v - 0.4)];
                a.strokeStyle = 'rgba(110,88,64,0.4)'; a.lineWidth = 2; a.beginPath(); a.moveTo(q0[0], q0[1]); a.lineTo(q1[0], q1[1]); a.stroke(); }
            // the hang below the knee in shade
            a.fillStyle = lg(a, 0, S.kn[1], 0, S.hemF[1] + 20, [[0, 'rgba(80,60,60,0)'], [1, 'rgba(80,60,60,0.3)']]); a.fillRect(box[0], S.kn[1], box[2] - box[0], S.hemF[1] - S.kn[1] + 30);
        });
    }
    // the belt and the royal apron, hanging between the knees
    const b0 = P4.add(near.path[0], [6, -4]), b1 = P4.v(near.path[1], near.path[2], 0.35), bm = P4.v(b0, b1, 0.85), kmid = P4.v(near.kn, far.kn, 0.5), ab = [kmid[0] + 6 + sway, kmid[1] + 50];
    c.save(); c.lineCap = 'round'; c.strokeStyle = P.belt || EG_GOLD; c.lineWidth = 10; c.beginPath(); c.moveTo(b0[0], b0[1]); c.lineTo(b1[0], b1[1]); c.stroke();
    // the apron lies along the lap to the knees: kept narrow with only three bands (a wide striped panel read as a plank)
    if (P.apron) { c.fillStyle = P.apron; c.globalAlpha = 0.9; c.beginPath(); c.moveTo(bm[0] - 12, bm[1]); c.lineTo(bm[0] + 13, bm[1]); c.lineTo(ab[0] + 18, ab[1]); c.lineTo(ab[0] - 15, ab[1] + 3); c.closePath(); c.fill(); c.globalAlpha = 1;
        c.strokeStyle = EG_LAPIS; c.lineWidth = 2.2; for (let i = 1; i < 4; i++) { const v = i / 4 + 0.08; c.beginPath(); c.moveTo(lerp(bm[0] - 12, ab[0] - 15, v), lerp(bm[1], ab[1] + 3, v)); c.lineTo(lerp(bm[0] + 13, ab[0] + 18, v), lerp(bm[1], ab[1], v)); c.stroke(); }
        c.strokeStyle = 'rgba(60,40,20,0.5)'; c.lineWidth = 1.4; c.beginPath(); c.moveTo(bm[0] - 12, bm[1]); c.lineTo(ab[0] - 15, ab[1] + 3); c.lineTo(ab[0] + 18, ab[1]); c.lineTo(bm[0] + 13, bm[1]); c.stroke(); }
    c.restore();
};
LC.servantPF7 = function (tt) {
    // the servant at the door: he hears his name, turns and runs out (right) to fetch them
    const stand = { fd: -1, yaw: -0.3, lean: 0.04, armL: { w: [-60, -420], hand: 'relax', bend: 1 }, armR: { w: [70, -420], hand: 'relax', bend: -1 }, legL: { f: [-40, 0] }, legR: { f: [40, 0] },
        head: { ex: { yaw: -0.35, browUp: 0.5, browIn: 0.6, frown: 0.4, lookX: -0.5, pitch: 0.1 } } };
    const turn = Object.assign({}, stand, { head: { ex: { yaw: -0.4, wide: 0.7, browUp: 1, lookX: -0.8, pitch: -0.05 } } });
    if (tt < 47.98) return HU.seq([[47.4, stand], [47.75, stand], [47.86, turn]], tt);
    return Object.assign(LC.runR(tt, 0.2), { x: (tt - 47.98) * 520 });
};
LC.shot7 = function (ctx, t, lt, dur) {
    const u = lt / dur, LT = LC.LH, Lw = LT.Lw;
    ctx.save();
    const z = 1.0 + 0.05 * u; ctx.translate(W / 2, 1100); ctx.scale(z, z); ctx.translate(-W / 2, -1100);
    ctx.drawImage(LC.hall(), 0, 0);
    // through the door: the brown day thick with locusts
    ctx.save(); ctx.beginPath(); ctx.rect(452, 660, 176, 620); ctx.clip(); ctx.fillStyle = '#b88a58'; ctx.fillRect(452, 660, 176, 620);
    LC.swarm(ctx, t, { seed: 101, n: 70, box: [430, 640, 660, 1290], z: [0, 0.6], px: [4, 16], v: 300, ang: 0.1, turb: 20, sil: 1 }); ctx.restore();
    P4.shaft(ctx, [456, 700], [624, 700], [300, 1920], [900, 1920], '#e0a870', 0.14, 11, t);
    // lamplight
    for (const [i, p] of LC.lampTop.entries()) QT.lampFlame(ctx, p, t, 5 + i, 1, 0.1 * Math.sin(t * 2 + i), 1.2);
    // Pharaoh on the throne, the servant by the door
    const [Lp, lp] = QT.layer('LC_s7p', ctx);
    QT.humanLive(lp, 640 + (t > 47.98 ? 0 : 0), 1290, 0.5, C5.citizen(1201, { female: false }), LC.servantPF7, LT, t, { live: { seed: 3.9 } });
    QT.humanLive(lp, 330, 1340, 0.98, C4.pharaoh, LC.pharaohPF7, LT, t, { live: { seed: 6.1 }, noCloth: true, props: (c, K, arms, st) => { if (st === 'back') LC.drape7(c, K, Lw, t, C4.pharaoh); } });
    LC.shadow(ctx, Lp, 1340, { a: 0.35, k: 0.12, skew: 0.8, blur: 8 });
    ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.drawImage(Lp, 0, 0); ctx.restore();
    // locusts on the floor, the dais and the throne; a few flying in the lamplight
    LC.perched(ctx, t, [[0, 1380, W, 1900], [140, 1300, 740, 1370]], 70, 47.0, 103, { px: [18, 34], angJ: 6.3, spread: 0.8 });
    LC.perched(ctx, t, [[250, 940, 290, 1300]], 6, 47.0, 105, { px: [16, 22], angJ: 1.2, ang: -1.57, spread: 0.6 });
    LC.swarm(ctx, t, { seed: 107, n: 26, box: [-100, 300, W + 100, 1500], z: [0.2, 0.7], px: [10, 30], v: 220, ang: 0.4, turb: 80, sil: 0.6, mb: 30 });
    // the warm pool of lamplight and the cold edges
    ctx.save(); ctx.globalCompositeOperation = 'multiply'; ctx.fillStyle = rg(ctx, 520, 1100, 200, 1100, [[0, 'rgba(255,255,255,1)'], [1, 'rgba(70,56,64,1)']]); ctx.fillRect(0, 0, W, H); ctx.restore();
    ctx.restore();
};


// ================================================================ cost savers
// draw fn at a reduced resolution k (depth of field for the middle distance, and 1/k² of the cost), then scale it up
LC.lowres = function (ctx, k, fn) {
    const w = Math.ceil(W * k), h = Math.ceil(H * k), c = pooled('LC_lowres', w, h), x = c.getContext('2d');
    x.setTransform(1, 0, 0, 1, 0, 0); x.globalAlpha = 1; x.globalCompositeOperation = 'source-over'; x.filter = 'none'; x.clearRect(0, 0, w, h);
    const m = ctx.getTransform(); x.setTransform(m.a * k, m.b * k, m.c * k, m.d * k, m.e * k, m.f * k);
    fn(x);
    ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.imageSmoothingQuality = 'high'; ctx.drawImage(c, 0, 0, w, h, 0, 0, W, H); ctx.restore();
};
// figures drawn at k resolution into their own slot and scaled back (the painted rig's cost goes with k^2)
LC.lowS = function (ctx, k, slot, fn) {
    const w = Math.ceil(W * k), h = Math.ceil(H * k), c = pooled('LC_lowS' + slot, w, h), x = c.getContext('2d');
    x.setTransform(1, 0, 0, 1, 0, 0); x.globalAlpha = 1; x.globalCompositeOperation = 'source-over'; x.filter = 'none'; x.clearRect(0, 0, w, h);
    const m = ctx.getTransform(); x.setTransform(m.a * k, m.b * k, m.c * k, m.d * k, m.e * k, m.f * k);
    const r = fn(x);
    ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.imageSmoothingEnabled = true; ctx.imageSmoothingQuality = 'high'; ctx.drawImage(c, 0, 0, w, h, 0, 0, W, H); ctx.restore();
    return r;
};
// QT.shadow at half resolution (the blur is the cost): the layer's silhouette sheared onto the ground at gy
LC.shadow = function (ctx, layer, gy, o = {}) {
    const k = 0.5, s = pooled('LC_sh', W * k, H * k), sx = s.getContext('2d');
    sx.setTransform(1, 0, 0, 1, 0, 0); sx.globalCompositeOperation = 'source-over'; sx.clearRect(0, 0, W * k, H * k);
    sx.drawImage(layer, 0, 0, W * k, H * k); sx.globalCompositeOperation = 'source-in'; sx.fillStyle = o.c || 'rgb(70,44,52)'; sx.fillRect(0, 0, W * k, H * k); sx.globalCompositeOperation = 'source-over';
    const kk = o.k ?? 0.22, sk = o.skew ?? 0.9;
    ctx.save(); ctx.setTransform(1, 0, -sk, -kk, sk * gy, gy + kk * gy); ctx.globalCompositeOperation = 'multiply'; ctx.globalAlpha = o.a ?? 0.5; ctx.filter = `blur(${(o.blur ?? 5) * k}px)`;
    ctx.drawImage(s, 0, 0, W * k, H * k, 0, 0, W, H); ctx.restore();
};

// ================================================================ registration (tiles 39.4030 → 48.3582 exactly)
LC.POST = { grade: 'rgba(120,80,40,0.14)', vig: 0.6, grain: 0.07 };
F5.shot(39.4030, 40.2980, LC.shot1a, LC.POST);
F5.shot(40.2980, 41.1940, LC.shot1b, LC.POST);
F5.shot(41.1940, 42.0900, LC.shot2, LC.POST);
F5.shot(42.0900, 42.9851, LC.shot3, LC.POST);
F5.shot(46.5672, 47.4627, LC.shot6, { grade: 'rgba(120,100,80,0.16)', vig: 0.65, grain: 0.075 });
F5.shot(47.4627, 48.3582, LC.shot7, { grade: 'rgba(60,40,60,0.2)', vig: 0.85, grain: 0.08 });
F5.shot(44.7761, 46.5672, LC.shot5, { grade: 'rgba(110,70,40,0.18)', vig: 0.75, grain: 0.08 });
F5.shot(43.8806, 44.7761, LC.shot4b, { grade: 'rgba(110,70,40,0.16)', vig: 0.85, grain: 0.08 });
F5.shot(42.9851, 43.8806, LC.shot4a, { grade: 'rgba(110,70,40,0.18)', vig: 0.75, grain: 0.08 });
