// eg4_qt4.js — quality test, the tenth plague (montage 10.749 → 15.667): THE FIRSTBORN. "And it came to pass, that at
// midnight the LORD smote all the firstborn in the land of Egypt, from the firstborn of Pharaoh that sat on his throne
// ... And Pharaoh rose up in the night, he, and all his servants ... and there was a great cry in Egypt" (Exod 12:29-30).
// Told with restraint: the prince lies as if asleep under linen; nothing graphic; grief carries the scene.
// One royal bedchamber at night, two cameras, one continuous action across the cut.
// G1 (10.749 → 12.540) wide tableau: the prince on a lion-legged bed in a shaft of moonlight; Pharaoh kneels behind the
//    bed holding his son's hand on the boy's chest; the queen kneels at the head, one hand pressed over her mouth, the
//    other on the pillow by his head; a maid and an old servant kneel in the doorway; the crook and flail lie dropped
//    on the painted floor. Pharaoh's shoulders heave on the clap (11.197); the queen sways on the doum (11.645); the
//    lamp by the door goes out on the clap (12.093) and its smoke rises.
// G2 (12.540 → 15.667) close on the three faces: Pharaoh weeping over the hand he holds; his eyes close (12.988); sobs
//    (13.436, 13.884); a held breath, his head lifting in a silent cry (14.05); on the last boom (14.331) the right lamp
//    gutters and he collapses: hips back onto his heels, his head comes down onto his folded arms beside his son's
//    face; one more shudder (14.779); stillness; the fade.
QT.GL = QT.lit(0.6, '#ffc488', '#161a30', '#b4c4ff', { rimK: 0.95, rimA: 0.6 });     // lamplight from the right, moon rim
QT.GM = QT.lit(-0.6, '#d8e2ff', '#141a30', '#ffc890', { rimK: 0.55, rimA: 0.35 });   // moonlight from the upper left (the prince)
// ---------------------------------------------------------------- painted decoration
QT.GC = { blue: '#24489a', green: '#2f7a5a', red: '#a83a26', black: '#1c1410', gold: '#c8902a', turq: '#2f9a90' };
// a hieroglyph (simple, recognisable signs), centred at cx,cy, about 22 units tall at s = 1
QT.glyph = function (x, kind, cx, cy, s, c) {
    x.save(); x.translate(cx, cy); x.scale(s, s); x.fillStyle = c; x.strokeStyle = c; x.lineWidth = 2.3; x.lineCap = 'round'; x.lineJoin = 'round';
    switch (kind % 14) {
        case 0: x.beginPath(); x.ellipse(0, -6.5, 3.8, 5, 0, 0, TAU); x.stroke(); x.fillRect(-7, -1.6, 14, 2.8); x.fillRect(-1.4, -0.5, 2.8, 11.5); break;            // ankh
        case 1: x.beginPath(); x.moveTo(-8, 0); x.quadraticCurveTo(0, -6.5, 8, 0); x.quadraticCurveTo(0, 5, -8, 0); x.stroke(); x.beginPath(); x.arc(0, -0.6, 2.5, 0, TAU); x.fill();
            x.beginPath(); x.moveTo(-8, -6.5); x.quadraticCurveTo(0, -10.5, 8, -6.5); x.stroke(); x.beginPath(); x.moveTo(-1.5, 3.4); x.lineTo(-3, 10); x.moveTo(2.5, 3.4); x.quadraticCurveTo(8, 9, 4, 10); x.stroke(); break;   // eye
        case 2: x.beginPath(); x.moveTo(0, 11); x.quadraticCurveTo(-5.5, 0, 0.5, -11); x.quadraticCurveTo(4, 0, 0, 11); x.fill(); x.fillRect(-0.8, 8, 1.6, 4); break;    // reed leaf
        case 3: x.beginPath(); for (let i = 0; i <= 8; i++) x.lineTo(-9 + i * 2.25, i % 2 ? -2.2 : 2.2); x.stroke(); break;                                       // water
        case 4: x.beginPath(); x.moveTo(-7.5, 4); x.quadraticCurveTo(0, -8, 7.5, 4); x.closePath(); x.fill(); break;                                               // loaf
        case 5: x.beginPath(); x.arc(0, 0, 6, 0, TAU); x.stroke(); x.beginPath(); x.arc(0, 0, 1.7, 0, TAU); x.fill(); break;                                      // sun
        case 6: x.beginPath(); x.ellipse(0.5, 2.5, 4.6, 7.5, 0.15, 0, TAU); x.fill(); x.beginPath(); x.arc(-0.8, -6.2, 3.8, 0, TAU); x.fill();                    // owl
            x.beginPath(); x.moveTo(3, 8); x.lineTo(7, 11); x.lineTo(2, 11); x.fill(); x.fillStyle = '#efe2c4'; x.beginPath(); x.arc(-2.2, -6.6, 1.1, 0, TAU); x.fill(); break;
        case 7: x.beginPath(); x.moveTo(-9, 3); x.quadraticCurveTo(-5, -3, -1, 3); x.quadraticCurveTo(3, 8, 7, 1); x.stroke(); x.beginPath(); x.ellipse(8, 0, 2.6, 2, -0.3, 0, TAU); x.fill();
            x.beginPath(); x.moveTo(7.5, -1.5); x.lineTo(6.5, -4.5); x.moveTo(9.5, -1.5); x.lineTo(10, -4.5); x.stroke(); break;                                  // horned viper
        case 8: x.beginPath(); x.moveTo(-7, -1); x.quadraticCurveTo(0, 9, 7, -1); x.closePath(); x.fill(); x.beginPath(); x.arc(6.5, -1, 2.6, -1.6, 1.2); x.stroke(); break;   // basket
        case 9: x.beginPath(); x.ellipse(0, 0, 8, 3.2, 0, 0, TAU); x.fill(); break;                                                                                 // mouth
        case 10: x.fillRect(-2.2, -10, 4.4, 21); for (let i = 0; i < 4; i++) x.fillRect(-6, -9 + i * 3.2, 12, 1.8); x.fillRect(-5, 10, 10, 2); break;            // djed
        case 11: x.beginPath(); x.moveTo(-1, 11); x.quadraticCurveTo(-4, 0, 1, -11); x.quadraticCurveTo(7, -6, 3, 2); x.quadraticCurveTo(1, 6, -1, 11); x.fill(); break;   // feather
        case 12: x.beginPath(); x.moveTo(-7, 8); x.lineTo(-7, -6); x.lineTo(7, -6); x.lineTo(7, 8); x.stroke(); break;                                               // house
        case 13: x.beginPath(); x.moveTo(-9, 2); x.lineTo(3, 2); x.quadraticCurveTo(8, 1, 9, -2); x.lineTo(6, -2); x.lineTo(3, -1); x.lineTo(-9, -1); x.closePath(); x.fill(); break;   // arm
    }
    x.restore();
};
QT.glyphColumn = function (x, cx, y0, y1, seed, s = 1, colsIn) {
    const r = rngFrom(seed), cols = colsIn || [QT.GC.blue, QT.GC.green, QT.GC.red, QT.GC.black, QT.GC.blue];
    for (let y = y0 + 14 * s; y < y1 - 12 * s;) {
        const k = Math.floor(r() * 14), c = cols[Math.floor(r() * cols.length)];
        if ((k === 3 || k === 9 || k === 4) && r() < 0.6) { QT.glyph(x, k, cx - 6 * s, y, s * 0.62, c); QT.glyph(x, Math.floor(r() * 14), cx + 7 * s, y, s * 0.62, cols[Math.floor(r() * cols.length)]); y += 18 * s; }
        else { QT.glyph(x, k, cx, y, s * 0.9, c); y += 27 * s; }
    }
};
// the khekher frieze (knotted reed bundles) along the top of a wall
QT.khekher = function (x, x0, x1, y, h) {
    x.save(); x.fillStyle = '#efe0c0'; x.fillRect(x0, y, x1 - x0, h);
    const cs = [QT.GC.green, QT.GC.red, QT.GC.blue], w = 24;
    for (let i = 0, xx = x0; xx < x1; i++, xx += w) {
        const cx = xx + w / 2, c = cs[i % 3];
        x.fillStyle = c; x.beginPath(); x.moveTo(cx - 7, y + h); x.lineTo(cx - 7, y + h * 0.42); x.quadraticCurveTo(cx - 9, y + h * 0.18, cx, y + 4); x.quadraticCurveTo(cx + 9, y + h * 0.18, cx + 7, y + h * 0.42); x.lineTo(cx + 7, y + h); x.fill();
        x.fillStyle = '#efe0c0'; x.beginPath(); x.ellipse(cx, y + h * 0.5, 4.5, 6, 0, 0, TAU); x.fill(); x.fillStyle = c; x.beginPath(); x.arc(cx, y + h * 0.5, 2, 0, TAU); x.fill();
        x.fillStyle = 'rgba(28,20,16,0.85)'; x.fillRect(cx - 7, y + h * 0.7, 14, 3);
    }
    x.fillStyle = QT.GC.black; x.fillRect(x0, y + h - 3, x1 - x0, 3); x.restore();
};
// the palace-façade dado: recessed niches in red, black and yellow
QT.serekh = function (x, x0, x1, y, h) {
    x.save(); x.fillStyle = '#9a3a24'; x.fillRect(x0, y, x1 - x0, h);
    for (let xx = x0, i = 0; xx < x1; xx += 46, i++) {
        x.fillStyle = '#d6a648'; x.fillRect(xx + 6, y + 10, 34, h - 20);
        x.fillStyle = '#1c1410'; x.fillRect(xx + 12, y + 18, 22, h - 36);
        x.fillStyle = i % 2 ? QT.GC.blue : QT.GC.green; x.fillRect(xx + 17, y + 26, 12, h - 52);
    }
    x.fillStyle = QT.GC.black; x.fillRect(x0, y, x1 - x0, 6); x.fillRect(x0, y + h - 8, x1 - x0, 8);
    x.fillStyle = QT.GC.blue; x.fillRect(x0, y + 7, x1 - x0, 3); x.restore();
};
// the winged sun disc with two uraei: wings in three feather tiers
QT.wingedSun = function (x, cx, cy, span) {
    x.save(); x.translate(cx, cy); const s = span / 760; x.scale(s, s);
    for (const sd of [-1, 1]) {
        x.save(); x.scale(sd, 1);
        // the wing: upper edge arches from the disc, lower edge is the row of primary feather tips
        const tiers = [[QT.GC.blue, 0, 26, 1], [QT.GC.red, 22, 46, 0.97], [QT.GC.green, 44, 80, 0.92]];
        for (const [c, a, b, ext] of tiers) {
            const top = u => -12 - 34 * Math.sin(u * Math.PI * 0.62) + u * 16, xe = 380 * ext;
            x.fillStyle = c; x.beginPath(); x.moveTo(40, top(0) + a);
            for (let i = 0; i <= 20; i++) { const u = i / 20; x.lineTo(40 + u * (xe - 40), top(u) + a * (1 - u * 0.35)); }
            for (let i = 20; i >= 0; i--) { const u = i / 20; x.lineTo(40 + u * (xe - 40), top(u) + b * (1 - u * 0.3) + (c === QT.GC.green ? 8 * Math.abs(Math.sin(u * 60)) : 0)); }
            x.closePath(); x.fill();
            // feather divisions
            x.strokeStyle = 'rgba(239,226,196,0.75)'; x.lineWidth = 2;
            for (let i = 1; i < 30; i++) { const u = i / 30; const px = 40 + u * (xe - 40); x.beginPath(); x.moveTo(px, top(u) + a * (1 - u * 0.35) + 2); x.lineTo(px + 2, top(u) + b * (1 - u * 0.3) - 1); x.stroke(); }
        }
        x.strokeStyle = QT.GC.black; x.lineWidth = 2.5; x.beginPath(); for (let i = 0; i <= 20; i++) { const u = i / 20; x.lineTo(40 + u * 340, -12 - 34 * Math.sin(u * Math.PI * 0.62) + u * 16); } x.stroke();
        // uraeus hanging at the disc's side
        x.fillStyle = QT.GC.green; x.beginPath(); x.moveTo(36, -10); x.quadraticCurveTo(58, 8, 44, 30); x.quadraticCurveTo(34, 50, 52, 62); x.lineTo(46, 66); x.quadraticCurveTo(26, 50, 38, 28); x.quadraticCurveTo(48, 10, 32, -4); x.fill();
        x.fillStyle = '#d6a648'; x.beginPath(); x.ellipse(52, 66, 7, 5, 0.4, 0, TAU); x.fill();
        x.restore();
    }
    const g = x.createRadialGradient(-10, -14, 4, 0, 0, 40); g.addColorStop(0, '#ff8a5a'); g.addColorStop(0.6, '#c8402a'); g.addColorStop(1, '#8a2a1a');
    x.fillStyle = g; x.beginPath(); x.arc(0, 0, 40, 0, TAU); x.fill(); x.strokeStyle = '#d6a648'; x.lineWidth = 5; x.stroke();
    x.restore();
};
// a royal cartouche: a rope oval with a tie bar, signs inside
QT.cartouche = function (x, cx, cy, w, h, seed) {
    x.save();
    const r = w / 2; x.fillStyle = '#efe2c4'; x.beginPath(); x.roundRect(cx - r, cy - h / 2, w, h, r); x.fill();
    x.strokeStyle = '#d6a648'; x.lineWidth = 7; x.stroke(); x.strokeStyle = QT.GC.black; x.lineWidth = 2; x.beginPath(); x.roundRect(cx - r - 4, cy - h / 2 - 4, w + 8, h + 8, r + 4); x.stroke();
    x.beginPath(); x.roundRect(cx - r + 4, cy - h / 2 + 4, w - 8, h - 8, r - 4); x.stroke();
    x.fillStyle = '#d6a648'; x.fillRect(cx - r - 10, cy + h / 2 + 2, w + 20, 9); x.fillStyle = QT.GC.black; x.fillRect(cx - r - 10, cy + h / 2 + 10, w + 20, 2);
    const rr = rngFrom(seed), cols = [QT.GC.blue, QT.GC.red, QT.GC.green, QT.GC.black];
    for (let y = cy - h / 2 + 30; y < cy + h / 2 - 18; y += 30) QT.glyph(x, Math.floor(rr() * 14), cx, y, w / 50, cols[Math.floor(rr() * 4)]);
    x.restore();
};
// a papyrus-bundle column with an open (campaniform) capital and binding bands
QT.papyrusColumn = function (x, cx, top, base, r, Lw, seed) {
    const capH = r * 2.1, shaftTop = top + capH;
    const look = W4.look(Lw, { tex: 'plaster', texA: 0.5, texS: 0.9, core: 0.75, coreBlur: 34, occ: 0.3, hi: 0.32, hiBlur: 18, inkW: 1.2 });
    P4.paint(x, [cx - r * 2, top - 30, cx + r * 2, base + 30], [P4.path([[cx - r * 0.9, base], [cx - r, shaftTop + 40], [cx - r * 0.92, shaftTop], [cx + r * 0.92, shaftTop], [cx + r, shaftTop + 40], [cx + r * 0.9, base]], true, 0.2)], '#dcc8a0', look, a => {
        // the bundle's stems as soft vertical ribs
        for (let i = -3; i <= 3; i++) { const u = i / 3.4; a.strokeStyle = 'rgba(110,80,60,0.28)'; a.lineWidth = 3; a.beginPath(); a.moveTo(cx + u * r * 0.9, base); a.lineTo(cx + u * r * 0.92, shaftTop + 10); a.stroke(); }
        // painted bands under the capital and at the foot
        const bands = [[QT.GC.blue, 0], [QT.GC.gold, 12], [QT.GC.red, 22], [QT.GC.gold, 32], [QT.GC.green, 42]];
        for (const [c, o] of bands) { a.fillStyle = c; a.fillRect(cx - r * 1.05, shaftTop + 30 + o, r * 2.1, 8); }
        a.fillStyle = 'rgba(40,70,120,0.55)'; for (let i = 0; i < 5; i++) { const px = cx - r * 0.8 + i * r * 0.4; a.beginPath(); a.moveTo(px - 10, shaftTop + 82); a.lineTo(px, shaftTop + 150); a.lineTo(px + 10, shaftTop + 82); a.fill(); }
        a.fillStyle = QT.GC.blue; a.fillRect(cx - r, base - 60, r * 2, 10); a.fillStyle = QT.GC.red; a.fillRect(cx - r, base - 46, r * 2, 6);
    });
    // the capital: an open papyrus umbel, painted with sepals
    P4.paint(x, [cx - r * 2, top - 30, cx + r * 2, shaftTop + 30], [P4.path([[cx - r * 0.92, shaftTop + 2], [cx - r * 1.2, shaftTop - capH * 0.35], [cx - r * 1.65, top + 10], [cx - r * 1.7, top], [cx + r * 1.7, top], [cx + r * 1.65, top + 10], [cx + r * 1.2, shaftTop - capH * 0.35], [cx + r * 0.92, shaftTop + 2]], true, 0.35)], '#d8c294', look, a => {
        for (let i = -4; i <= 4; i++) { const u = i / 4; a.fillStyle = i % 2 ? 'rgba(47,122,90,0.8)' : 'rgba(36,72,154,0.75)'; a.beginPath(); a.moveTo(cx + u * r * 0.5, shaftTop); a.lineTo(cx + u * r * 1.55 - 14, top + 14); a.lineTo(cx + u * r * 1.55 + 14, top + 14); a.closePath(); a.fill(); }
        a.fillStyle = QT.GC.gold; a.fillRect(cx - r * 1.7, top, r * 3.4, 10); a.fillStyle = QT.GC.red; a.fillRect(cx - r * 1.7, top + 10, r * 3.4, 4);
    });
    // abacus block
    P4.paint(x, [cx - r * 1.4, top - 40, cx + r * 1.4, top + 4], [P4.poly([[cx - r * 1.05, top], [cx - r * 1.05, top - 34], [cx + r * 1.05, top - 34], [cx + r * 1.05, top]])], '#cdb48a', look);
};
// a tall lamp stand (bronze stem, tripod feet, an alabaster bowl); returns the wick point
QT.lampStand = function (x, cx, base, h, Lw) {
    const top = base - h, look = W4.look(Lw, { tex: 'wood', texA: 0.25, core: 0.7, coreBlur: 8, hi: 0.55, hiBlur: 5, inkW: 1.1 });
    P4.paint(x, [cx - 70, top - 40, cx + 70, base + 10], [
        P4.limb([[cx, base - 40], [cx, top + 30]], () => 6, { n: 6 }),
        P4.limb([[cx, base - 50], [cx - 46, base]], () => 4.5, { n: 4 }), P4.limb([[cx, base - 50], [cx + 46, base]], () => 4.5, { n: 4 }), P4.limb([[cx, base - 50], [cx + 6, base + 4]], () => 4, { n: 4 }),
        P4.path([[cx - 10, base - 66], [cx, base - 78], [cx + 10, base - 66], [cx, base - 54]], true, 0.5),
        P4.path([[cx - 9, top + 60], [cx, top + 48], [cx + 9, top + 60], [cx, top + 72]], true, 0.5),
        P4.path([[cx - 26, top + 30], [cx + 26, top + 30], [cx + 14, top + 40], [cx - 14, top + 40]], true, 0.2)], '#8a6a3a', look);
    P4.paint(x, [cx - 60, top - 30, cx + 60, top + 40], [P4.path([[cx - 44, top + 4], [cx - 36, top + 22], [cx, top + 32], [cx + 36, top + 22], [cx + 44, top + 4]], true, 0.4)], '#e8dcc4', W4.look(Lw, { tex: 'plaster', texA: 0.4, core: 0.5, coreBlur: 10, hi: 0.4 }), a => {
        a.fillStyle = '#4a3020'; a.beginPath(); a.ellipse(cx, top + 4, 44, 7, 0, 0, TAU); a.fill(); a.fillStyle = '#c8a050'; a.beginPath(); a.ellipse(cx, top + 5, 38, 4.5, 0, 0, TAU); a.fill();
    });
    return [cx + 6, top - 2];
};
// an oil-lamp flame: a teardrop with a hot core; k = life (0 = out), flick = flicker, lean = draught
QT.lampFlame = function (ctx, p, t, seed, k = 1, lean = 0, s = 1) {
    if (k <= 0.01) return;
    const f = 0.85 + 0.15 * noise1(t * 9 + seed) + 0.08 * noise1(t * 23 + seed * 3), h = 30 * s * k * f, w = 9 * s * Math.sqrt(k), sw = (noise1(t * 6 + seed * 2) - 0.5) * 6 * s + lean * 18 * s;
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    glow(ctx, p[0], p[1] - h * 0.4, 130 * s * k, '#ff9a40', 0.34 * k * f);
    glow(ctx, p[0], p[1] - h * 0.3, 44 * s * k, '#ffd090', 0.5 * k);
    const g = ctx.createLinearGradient(p[0], p[1], p[0], p[1] - h);
    g.addColorStop(0, 'rgba(120,150,255,0.55)'); g.addColorStop(0.18, 'rgba(255,190,90,0.95)'); g.addColorStop(0.6, 'rgba(255,150,50,0.8)'); g.addColorStop(1, 'rgba(255,110,30,0)');
    ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(p[0] - w, p[1]); ctx.quadraticCurveTo(p[0] - w * 1.1, p[1] - h * 0.45, p[0] + sw, p[1] - h); ctx.quadraticCurveTo(p[0] + w * 1.1, p[1] - h * 0.45, p[0] + w, p[1]); ctx.quadraticCurveTo(p[0], p[1] + w * 0.6, p[0] - w, p[1]); ctx.fill();
    ctx.fillStyle = 'rgba(255,250,220,0.85)'; ctx.beginPath(); ctx.ellipse(p[0] + sw * 0.15, p[1] - h * 0.28, w * 0.38, h * 0.22, 0, 0, TAU); ctx.fill();
    ctx.restore();
};
// a gabled chest on short legs, painted panels
QT.chest = function (x, x0, y1, w, h, Lw) {
    const look = W4.look(Lw, { tex: 'wood', texA: 0.4, core: 0.6, coreBlur: 12, hi: 0.35 });
    P4.paint(x, [x0 - 10, y1 - h - 60, x0 + w + 10, y1 + 6], [P4.poly([[x0, y1 - 14], [x0, y1 - h], [x0 + w, y1 - h], [x0 + w, y1 - 14]]), P4.poly([[x0 - 4, y1 - h], [x0 + w * 0.2, y1 - h - 44], [x0 + w * 0.8, y1 - h - 44], [x0 + w + 4, y1 - h]]), P4.poly([[x0 + 4, y1], [x0 + 4, y1 - 16], [x0 + 18, y1 - 16], [x0 + 18, y1]]), P4.poly([[x0 + w - 18, y1], [x0 + w - 18, y1 - 16], [x0 + w - 4, y1 - 16], [x0 + w - 4, y1]])], '#5a3a22', look, a => {
        a.fillStyle = '#d6a648'; a.fillRect(x0 + 8, y1 - h + 8, w - 16, 5); a.fillRect(x0 + 8, y1 - 26, w - 16, 5);
        for (let i = 0; i < 3; i++) { const px = x0 + 14 + i * (w - 28) / 3; a.fillStyle = '#e8dcc0'; a.fillRect(px + 4, y1 - h + 20, (w - 28) / 3 - 8, h - 52); a.fillStyle = i === 1 ? QT.GC.blue : QT.GC.red; a.fillRect(px + 10, y1 - h + 28, (w - 28) / 3 - 20, h - 68);
            QT.glyph(a, [0, 10, 0][i], px + (w - 28) / 6, y1 - h / 2 - 8, 1.1, '#d6a648'); }
        a.fillStyle = '#d6a648'; a.beginPath(); a.moveTo(x0 + w * 0.2, y1 - h - 40); a.lineTo(x0 + w * 0.8, y1 - h - 40); a.lineTo(x0 + w * 0.8, y1 - h - 34); a.lineTo(x0 + w * 0.2, y1 - h - 34); a.fill();
    });
};
// an ostrich-feather fan on a long gilded staff, leaning against the wall
QT.flabellum = function (x, base, top, Lw) {
    const look = W4.look(Lw, { tex: 'wood', texA: 0.3, core: 0.5, coreBlur: 6, hi: 0.5 });
    P4.paint(x, [Math.min(base[0], top[0]) - 120, top[1] - 160, Math.max(base[0], top[0]) + 120, base[1] + 10], [P4.limb([base, top], () => 5.5, { n: 8 })], '#c8963c', look);
    const r = rngFrom(31); x.save(); x.translate(top[0], top[1]); x.rotate(Math.atan2(top[0] - base[0], base[1] - top[1]));
    for (let i = 0; i < 15; i++) { const a = -1.25 + i / 14 * 2.5, L = 120 + r() * 14; x.save(); x.rotate(a);
        const g = x.createLinearGradient(0, 0, 0, -L); g.addColorStop(0, '#d8ccb4'); g.addColorStop(1, i % 2 ? '#f2ece0' : '#cfc2a8'); x.fillStyle = g;
        x.beginPath(); x.moveTo(-3, 0); x.quadraticCurveTo(-16, -L * 0.6, -6, -L); x.quadraticCurveTo(10, -L * 0.7, 3, 0); x.fill();
        x.strokeStyle = 'rgba(120,100,80,0.35)'; x.lineWidth = 1; x.beginPath(); x.moveTo(0, 0); x.lineTo(-2, -L * 0.95); x.stroke(); x.restore(); }
    x.fillStyle = '#d6a648'; x.beginPath(); x.ellipse(0, 0, 22, 12, 0, Math.PI, 0); x.fill(); x.restore();
};
// ---------------------------------------------------------------- the bedchamber (room space = the G1 camera)
QT.RM = { wallTop: 236, wallBase: 1186, vp: [540, 820], lampR: [1000, 1258, 470], lampL: [292, 1214, 420], win: [92, 300, 262, 410] };
QT.royalRoom = function (x) {
    const Lw = QT.GL.Lw, R = QT.RM;
    // the ceiling: deep blue with yellow five-pointed stars, two architraves running back over the columns
    x.fillStyle = lg(x, 0, 0, 0, R.wallTop, [[0, '#18244e'], [1, '#22346a']]); x.fillRect(-200, -100, 1480, R.wallTop + 100);
    const r = rngFrom(101);
    for (let row = 0; row < 7; row++) {
        const v = row / 6, y = lerp(-30, R.wallTop - 18, Math.pow(v, 0.7)), sc = lerp(1.25, 0.55, v), step = lerp(76, 44, v);
        for (let xx = -60 + (row % 2) * step / 2; xx < 1140; xx += step) {
            x.save(); x.translate(xx + (r() - 0.5) * 6, y); x.scale(sc, sc * lerp(0.75, 0.45, v)); x.fillStyle = '#e8b84a'; x.beginPath();
            for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? 4 : 11; x.lineTo(Math.cos(a) * rr, Math.sin(a) * rr); } x.closePath(); x.fill(); x.restore();
        }
    }
    for (const [x0, x1] of [[-60, 120], [960, 1140]]) {   // architraves (seen from below, receding to the back wall)
        x.fillStyle = '#b8a07a'; x.beginPath(); x.moveTo(x0, -100); x.lineTo(x1, -100); x.lineTo(lerp(x1, R.vp[0], 0.12), R.wallTop); x.lineTo(lerp(x0, R.vp[0], 0.12), R.wallTop); x.closePath(); x.fill();
        x.fillStyle = QT.GC.blue; x.fillRect(Math.min(x0, x1) + 20, -100, 10, R.wallTop + 100); x.fillStyle = QT.GC.red; x.fillRect(Math.min(x0, x1) + 36, -100, 6, R.wallTop + 100);
    }
    x.fillStyle = 'rgba(10,8,20,0.55)'; x.fillRect(-200, R.wallTop - 8, 1480, 10);
    // the back wall: lime plaster, the khekher frieze, a yellow inscription band, the painted field
    P4.paint(x, [-200, R.wallTop, 1280, R.wallBase], [P4.poly([[-200, R.wallTop], [1280, R.wallTop], [1280, R.wallBase], [-200, R.wallBase]])], '#e4d2ac', W4.look(Lw, { tex: 'plaster', texA: 0.6, texS: 1.2, core: 0, occ: 0, hi: 0, inkW: 0, form: 0.25 }));
    QT.khekher(x, -200, 1280, R.wallTop, 64);
    x.fillStyle = '#e8c060'; x.fillRect(-200, R.wallTop + 66, 1480, 46); x.fillStyle = QT.GC.blue; x.fillRect(-200, R.wallTop + 64, 1480, 4); x.fillRect(-200, R.wallTop + 110, 1480, 4);
    { const rr = rngFrom(7); for (let xx = -180; xx < 1270; xx += 25) QT.glyph(x, Math.floor(rr() * 14), xx, R.wallTop + 89, 0.85, rr() < 0.7 ? QT.GC.blue : QT.GC.red); }
    // the winged sun high over the bed; two cartouches; columns of text either side; a plain deep-ochre panel behind
    // Pharaoh's head so his face reads cleanly
    x.fillStyle = '#b07a3a'; x.fillRect(424, 520, 336, 470); x.strokeStyle = QT.GC.black; x.lineWidth = 3; x.strokeRect(424, 520, 336, 470);
    x.strokeStyle = '#d6a648'; x.lineWidth = 5; x.strokeRect(434, 530, 316, 450);
    QT.wingedSun(x, 592, 438, 640);
    QT.cartouche(x, 370, 690, 64, 250, 3); QT.cartouche(x, 814, 690, 64, 250, 9);
    for (const [cx, sd] of [[302, 1], [248, 2], [882, 3], [936, 4], [990, 5]]) { x.strokeStyle = 'rgba(28,20,16,0.5)'; x.lineWidth = 1.5; x.beginPath(); x.moveTo(cx - 25, 560); x.lineTo(cx - 25, 1000); x.stroke(); QT.glyphColumn(x, cx, 560, 1000, 40 + sd, 1.05); }
    // the high window at the left (stone grille, the moonlit sky beyond)
    { const [x0, y0, x1, y1] = R.win; x.fillStyle = lg(x, 0, y0, 0, y1, [[0, '#9fb4ec'], [1, '#6a80c0']]); x.fillRect(x0, y0, x1 - x0, y1 - y0);
      x.fillStyle = '#c8b48c'; for (let k = 0; k <= 6; k++) x.fillRect(x0 + k * (x1 - x0) / 6 - 6, y0, 12, y1 - y0);
      x.fillStyle = '#8a7656'; x.fillRect(x0 - 12, y0 - 10, x1 - x0 + 24, 12); x.fillRect(x0 - 12, y1 - 2, x1 - x0 + 24, 14); }
    // the doorway at the back left: a painted cavetto lintel, the dark passage with a far lamp, a half-drawn curtain
    { const x0 = 18, x1 = 214, y0 = 610;
      x.fillStyle = lg(x, 0, y0, 0, R.wallBase, [[0, '#120c10'], [1, '#24160e']]); x.fillRect(x0, y0, x1 - x0, R.wallBase - y0);
      x.fillStyle = rg(x, 150, 900, 0, 120, [[0, 'rgba(255,150,70,0.4)'], [1, 'rgba(255,150,70,0)']]); x.fillRect(x0, y0, x1 - x0, R.wallBase - y0);
      x.fillStyle = 'rgba(70,44,30,0.8)'; x.fillRect(x0 + 40, 1000, x1 - x0 - 70, 186);
      P4.paint(x, [x0 - 30, y0 - 90, x1 + 30, R.wallBase], [P4.poly([[x0 - 20, R.wallBase], [x0 - 20, y0], [x0, y0], [x0, R.wallBase]]), P4.poly([[x1, R.wallBase], [x1, y0], [x1 + 20, y0], [x1 + 20, R.wallBase]]), P4.poly([[x0 - 30, y0], [x0 - 36, y0 - 66], [x1 + 36, y0 - 66], [x1 + 30, y0]])], '#d2bc94', W4.look(Lw, { tex: 'plaster', texA: 0.5, core: 0.5, coreBlur: 10 }), a => {
          a.fillStyle = QT.GC.blue; a.fillRect(x0 - 36, y0 - 66, x1 - x0 + 72, 8); a.fillStyle = QT.GC.red; a.fillRect(x0 - 36, y0 - 54, x1 - x0 + 72, 6); a.fillStyle = QT.GC.green; a.fillRect(x0 - 36, y0 - 44, x1 - x0 + 72, 6);
          QT.wingedSun(a, (x0 + x1) / 2, y0 - 22, 200); });
      P4.paint(x, [x0, y0, x0 + 90, R.wallBase], [P4.path([[x0, y0], [x0 + 78, y0], [x0 + 70, y0 + 200], [x0 + 82, y0 + 420], [x0 + 64, R.wallBase], [x0, R.wallBase]], true, 0.35)], '#a84a34', W4.look(Lw, { tex: 'linen', texA: 0.5, core: 0.6, coreBlur: 16, hi: 0.2 }), a => {
          a.strokeStyle = 'rgba(40,10,10,0.35)'; a.lineWidth = 3; for (let k = 0; k < 4; k++) { a.beginPath(); a.moveTo(x0 + 14 + k * 16, y0); a.quadraticCurveTo(x0 + 10 + k * 17, y0 + 300, x0 + 8 + k * 15, R.wallBase); a.stroke(); }
          a.fillStyle = '#d6a648'; a.fillRect(x0, y0 + 4, 80, 8); }); }
    // the right corner: a gabled chest, the flabellum leaning on the wall
    QT.flabellum(x, [966, 1186], [930, 650], Lw);
    QT.chest(x, 880, 1196, 170, 104, Lw);
    // the dado
    QT.serekh(x, -200, 1280, 1010, 176);
    x.fillStyle = 'rgba(16,10,8,0.6)'; x.fillRect(-200, R.wallBase - 4, 1480, 8);
    // the floor: polished gypsum in perspective, joints running to the vanishing point, a painted pool in front
    x.fillStyle = lg(x, 0, R.wallBase, 0, 1920, [[0, '#b8a07c'], [1, '#d4bc94']]); x.fillRect(-200, R.wallBase, 1480, 1920 - R.wallBase);
    P4.texAtop(x, 'plaster', 0.35, 'overlay', 1.2);
    x.save(); x.strokeStyle = 'rgba(70,50,36,0.35)'; x.lineWidth = 2;
    for (let i = -12; i <= 12; i++) { const bx = R.vp[0] + i * 150, at = y => R.vp[0] + (bx - R.vp[0]) * (y - R.vp[1]) / (1920 - R.vp[1]); x.beginPath(); x.moveTo(at(R.wallBase), R.wallBase); x.lineTo(bx, 1920); x.stroke(); }
    for (let j = 0; j < 9; j++) { const y = R.wallBase + Math.pow(j / 8, 1.8) * (1920 - R.wallBase); x.beginPath(); x.moveTo(-200, y); x.lineTo(1280, y); x.stroke(); }
    x.restore();
    // the painted pool (as in the palace floors of the age): water, lotus, fish, a border of papyrus clumps
    { const y0 = 1470, y1 = 1940, inset = u => lerp(150, -40, u);
      const pool = P4.poly([[inset(0), y0], [1080 - inset(0), y0], [1080 - inset(1), y1], [inset(1), y1]]);
      P4.paint(x, [-60, y0 - 40, 1140, y1], [pool], '#3a6a8a', W4.look(Lw, { tex: 'plaster', texA: 0.45, core: 0, occ: 0.3, hi: 0, form: 0.2, inkW: 1.4 }), a => {
          a.strokeStyle = 'rgba(200,230,255,0.45)'; a.lineWidth = 2;
          for (let j = 0; j < 9; j++) { const y = y0 + 24 + j * 52 * (1 + j * 0.06); a.beginPath(); for (let i = 0; i <= 40; i++) { const xx = -40 + i * 30; a.lineTo(xx, y + (i % 2 ? -3 : 3) * (1 + j * 0.08)); } a.stroke(); }
          const rf = rngFrom(17);
          for (let i = 0; i < 9; i++) { const fx = 160 + rf() * 760, fy = y0 + 40 + rf() * 400, sc = 0.7 + (fy - y0) / 500, dir = rf() < 0.5 ? -1 : 1;
              a.save(); a.translate(fx, fy); a.scale(dir * sc, sc * 0.55); a.fillStyle = i % 3 ? '#c8a050' : '#a8b8b0'; a.beginPath(); a.ellipse(0, 0, 26, 10, 0, 0, TAU); a.fill(); a.beginPath(); a.moveTo(22, 0); a.lineTo(36, -9); a.lineTo(36, 9); a.fill();
              a.fillStyle = '#1c1410'; a.beginPath(); a.arc(-16, -2, 2, 0, TAU); a.fill(); a.restore(); }
          for (let i = 0; i < 7; i++) { const lx = 200 + rf() * 680, ly = y0 + 30 + rf() * 380, sc = 0.8 + (ly - y0) / 400;
              a.save(); a.translate(lx, ly); a.scale(sc, sc * 0.5); a.fillStyle = '#2f7a5a'; a.beginPath(); a.arc(0, 0, 24, 0.3, TAU - 0.3); a.lineTo(0, 0); a.fill();
              a.fillStyle = '#efe6d8'; for (const d of [-10, 0, 10]) { a.beginPath(); a.moveTo(d * 0.3, -6); a.quadraticCurveTo(d * 1.5, -30, d, -40); a.quadraticCurveTo(d * 0.5, -26, d * 0.3, -6); a.fill(); } a.restore(); }
      });
      for (let i = 0; i < 14; i++) { const u = i / 13, px = lerp(inset(0) - 10, 1080 - inset(0) + 10, u);   // papyrus clumps along the far edge
          for (let k = -2; k <= 2; k++) { x.strokeStyle = QT.GC.green; x.lineWidth = 3; x.beginPath(); x.moveTo(px + k * 4, y0 + 4); x.lineTo(px + k * 9, y0 - 46 - Math.abs(k) * -6); x.stroke();
              x.fillStyle = '#3a8a5a'; x.beginPath(); x.moveTo(px + k * 9, y0 - 46 + Math.abs(k) * 6); x.lineTo(px + k * 9 - 12, y0 - 64 + Math.abs(k) * 6); x.quadraticCurveTo(px + k * 9, y0 - 72 + Math.abs(k) * 6, px + k * 9 + 12, y0 - 64 + Math.abs(k) * 6); x.closePath(); x.fill(); } }
    }
    // the moon's patch on the floor in front of the bed and the far columns
    QT.papyrusColumn(x, 16, R.wallTop - 6, 1262, 74, Lw, 3);
    QT.papyrusColumn(x, 1074, R.wallTop - 6, 1262, 74, Lw, 5);
    // the right lamp stand (its flame is drawn live) and the left one by the door (it goes out)
    QT.lampStand(x, R.lampR[0], R.lampR[1], R.lampR[2], Lw);
    QT.lampStand(x, R.lampL[0], R.lampL[1], R.lampL[2], Lw);
    // the crook and the flail, dropped on the floor in front
    QT.regalia(x, Lw);
    // ---- night: everything sinks into blue; the lamp on the right (live flame) warms the right half; moonlight left
    x.save(); x.globalCompositeOperation = 'multiply';
    x.fillStyle = lg(x, 0, 0, 1080, 0, [[0, '#3a4678'], [0.5, '#4a4a74'], [1, '#6a5464']]); x.fillRect(-200, -100, 1480, 2100);
    x.fillStyle = lg(x, 0, 0, 0, 1920, [[0, 'rgba(60,64,110,1)'], [0.3, 'rgba(255,255,255,1)'], [0.75, 'rgba(255,255,255,1)'], [1, 'rgba(90,90,130,1)']]); x.fillRect(-200, -100, 1480, 2100);
    x.restore();
    x.save(); x.globalCompositeOperation = 'screen';
    x.fillStyle = rg(x, R.lampR[0], R.lampR[1] - R.lampR[2], 0, 820, [[0, 'rgba(255,170,90,0.62)'], [0.35, 'rgba(255,140,70,0.3)'], [1, 'rgba(255,120,60,0)']]); x.fillRect(-200, -100, 1480, 2100);
    x.restore();
};
// the crook (heqa) and the flail (nekhakha): gold and lapis bands; lying across each other on the floor
QT.regalia = function (x, Lw) {
    const look = W4.look(QT.GM.Lw, { core: 0.6, coreBlur: 7, hi: 0.8, hiBlur: 5, hiC: 'rgba(230,236,255,0.8)', inkW: 1.6, rim: 'rgba(255,190,120,0.6)', rimA: 0.5 });
    const bands = (a, P, Q, w, n) => { const d = P4.sub(Q, P), L = P4.len(d), u = P4.mul(d, 1 / L), nn = P4.perp(u);
        for (let i = 0; i < n; i++) { const p0 = P4.add(P, P4.mul(u, (i + 0.18) * L / n)), p1 = P4.add(P, P4.mul(u, (i + 0.62) * L / n)); a.fillStyle = i % 2 ? '#2a4aa0' : '#1c2c74'; a.beginPath(); a.moveTo(p0[0] + nn[0] * w, p0[1] + nn[1] * w); a.lineTo(p1[0] + nn[0] * w, p1[1] + nn[1] * w); a.lineTo(p1[0] - nn[0] * w, p1[1] - nn[1] * w); a.lineTo(p0[0] - nn[0] * w, p0[1] - nn[1] * w); a.fill(); } };
    // soft shadows on the floor
    x.save(); x.globalCompositeOperation = 'multiply'; x.filter = 'blur(9px)'; x.strokeStyle = 'rgba(10,10,30,0.6)'; x.lineCap = 'round';
    x.lineWidth = 30; x.beginPath(); x.moveTo(70, 1882); x.lineTo(690, 1624); x.stroke(); x.beginPath(); x.moveTo(210, 1640); x.lineTo(610, 1902); x.stroke(); x.restore();
    // the flail first (under the crook): a handle, then three strands of beads and gold cones fanned on the floor
    const f0 = [196, 1612], f1 = [588, 1866];
    P4.paint(x, [160, 1570, 640, 1910], [P4.limb([f0, f1], u => lerp(15, 13, u), { n: 12 }), P4.path([[f1[0] - 6, f1[1] - 22], [f1[0] + 26, f1[1] - 4], [f1[0] + 18, f1[1] + 16], [f1[0] - 14, f1[1] + 4]], true, 0.4)], '#d8a848', look, a => { bands(a, f0, f1, 16, 11); });
    for (let k = 0; k < 3; k++) { let p = P4.add(f1, [14, -10 + k * 13]); const dir = P4.nrm([1, 0.12 + k * 0.32]);
        for (let i = 0; i < 9; i++) { const q = P4.add(p, P4.mul(dir, 21)); const cone = i % 3 === 2;
            x.fillStyle = cone ? '#e0b050' : (i % 2 ? '#c8902a' : '#2a4aa0'); x.beginPath(); if (cone) { x.moveTo(q[0] - 10, q[1] - 8); x.lineTo(q[0] + 12, q[1]); x.lineTo(q[0] - 10, q[1] + 8); x.closePath(); } else x.ellipse(q[0], q[1], 10, 7.5, Math.atan2(dir[1], dir[0]), 0, TAU); x.fill();
            x.strokeStyle = 'rgba(20,14,10,0.65)'; x.lineWidth = 1.4; x.stroke(); x.fillStyle = 'rgba(235,240,255,0.55)'; x.beginPath(); x.arc(q[0] - 3, q[1] - 3, 2.4, 0, TAU); x.fill(); p = q; } }
    // the crook: a long staff ending in a hook, lapis and gold bands
    const c0 = [58, 1872], c1 = [636, 1630], hook = [[c1[0] - 6, c1[1] + 3], [c1[0] + 46, c1[1] - 30], [c1[0] + 92, c1[1] - 18], [c1[0] + 98, c1[1] + 22], [c1[0] + 70, c1[1] + 44], [c1[0] + 46, c1[1] + 36]];
    P4.paint(x, [20, 1560, 760, 1920], [P4.limb([c0, c1], u => lerp(15, 13, u), { n: 14 }), P4.limb(hook, u => lerp(13, 10.5, u), { n: 22 })], '#d8a848', look, a => { bands(a, c0, c1, 16, 15); });
};
QT.BED = { x0: 250, x1: 880, far: 1084, near: 1140, rail: 1176, floorN: 1296, floorF: 1246 };
QT.lionLeg = function (x, cx, top, bot, dir, hind, Lw, c) {
    const H = bot - top, P = (a, b) => [cx + dir * a, top + b * H];
    const pts = hind ? [P(20, 0), P(22, 0.25), P(14, 0.5), P(8, 0.72), P(10, 0.84), P(28, 0.93), P(31, 1), P(-14, 1), P(-12, 0.86), P(-8, 0.74), P(-24, 0.5), P(-20, 0.2), P(-20, 0)]
                     : [P(18, 0), P(17, 0.3), P(11, 0.68), P(12, 0.82), P(30, 0.92), P(32, 1), P(-14, 1), P(-12, 0.86), P(-10, 0.7), P(-16, 0.38), P(-20, 0)];
    P4.paint(x, [cx - 50, top - 6, cx + 50, bot + 30], [P4.path(pts, true, 0.45)], c, W4.look(Lw, { tex: 'wood', texA: 0.3, core: 0.7, coreBlur: 10, hi: 0.7, hiBlur: 6, inkW: 1.4 }), a => {
        a.strokeStyle = 'rgba(70,40,20,0.55)'; a.lineWidth = 1.6;
        for (let i = 0; i < 4; i++) { const px = cx + dir * (14 + i * 4.5); a.beginPath(); a.moveTo(px, top + H * 0.9); a.lineTo(px + dir * 2, top + H * 0.99); a.stroke(); }
        a.beginPath(); a.moveTo(cx - dir * 6, top + H * 0.2); a.quadraticCurveTo(cx + dir * 6, top + H * 0.45, cx - dir * 2, top + H * 0.62); a.stroke();
    });
    const dc = cx + dir * 8;
    P4.paint(x, [dc - 30, bot - 4, dc + 30, bot + 26], [P4.poly([[dc - 22, bot], [dc + 22, bot], [dc + 20, bot + 20], [dc - 20, bot + 20]])], '#8a6a3a', W4.look(Lw, { tex: 'wood', texA: 0.3, core: 0.6, coreBlur: 6, hi: 0.5 }), a => { a.strokeStyle = 'rgba(40,24,14,0.6)'; a.lineWidth = 2; for (const yy of [bot + 6, bot + 13]) { a.beginPath(); a.moveTo(dc - 21, yy); a.lineTo(dc + 21, yy); a.stroke(); } });
};
QT.royalBed = function (x) {
    const Lw = QT.GL.Lw, B = QT.BED, gold = '#c8963c';
    // far legs, dark
    for (const fx of [B.x0 + 50, B.x1 - 34]) QT.lionLeg(x, fx + 16, B.rail - 6, B.floorF, fx > 500 ? 1 : -1, fx < 500, QT.GL.Lw, '#6a4a2a');
    // the footboard at the foot (left): a tall panel, gilded frame, inlaid with lotus and the tyet
    P4.paint(x, [B.x0 - 30, 880, B.x0 + 60, B.near + 10], [P4.path([[B.x0 - 8, B.near], [B.x0 - 14, 950], [B.x0 + 4, 916], [B.x0 + 40, 910], [B.x0 + 46, 950], [B.x0 + 40, B.near]], true, 0.25)], '#5a3a22', W4.look(Lw, { tex: 'wood', texA: 0.4, core: 0.6, coreBlur: 10, hi: 0.35 }), a => {
        a.fillStyle = gold; a.fillRect(B.x0 - 16, 940, 64, 8); a.fillRect(B.x0 - 12, 1080, 56, 7);
        a.fillStyle = '#e8dcc0'; a.fillRect(B.x0, 956, 26, 116); a.fillStyle = QT.GC.blue; a.fillRect(B.x0 + 4, 962, 18, 104);
        QT.glyph(a, 0, B.x0 + 13, 992, 1.0, gold); QT.glyph(a, 10, B.x0 + 13, 1038, 1.0, gold);
    });
    // the mattress: folded linen pads on the cord lattice; a top surface and the front face with woven borders
    P4.paint(x, [B.x0 - 10, B.far - 30, B.x1 + 20, B.rail + 6], [P4.path([[B.x0 + 4, B.far + 4], [B.x0 + 30, B.far - 4], [B.x1 - 20, B.far - 6], [B.x1 + 4, B.far + 2], [B.x1 + 8, B.near + 12], [B.x0, B.near + 12]], true, 0.3)], '#e6dfd2', W4.look(QT.GM.Lw, { tex: 'linen', texA: 0.55, texS: 0.7, core: 0.45, coreBlur: 16, hi: 0.35, inkW: 1.2 }), a => {
        a.fillStyle = 'rgba(70,70,110,0.28)'; a.fillRect(B.x0, B.near - 4, B.x1 - B.x0 + 10, 18);
        a.fillStyle = QT.GC.blue; a.fillRect(B.x0, B.near + 1, B.x1 - B.x0 + 8, 3); a.fillStyle = QT.GC.red; a.fillRect(B.x0, B.near + 6, B.x1 - B.x0 + 8, 2);
        a.strokeStyle = 'rgba(90,90,120,0.25)'; a.lineWidth = 2; for (let i = 0; i < 9; i++) { const px = B.x0 + 40 + i * 64; a.beginPath(); a.moveTo(px, B.near + 10); a.quadraticCurveTo(px + 10, B.far + 30, px + 4, B.far); a.stroke(); }
    });
    // the rail: gilded, inlaid with blue and red
    P4.paint(x, [B.x0 - 20, B.near, B.x1 + 26, B.rail + 10], [P4.poly([[B.x0 - 12, B.near + 10], [B.x1 + 16, B.near + 10], [B.x1 + 18, B.rail], [B.x0 - 14, B.rail]])], gold, W4.look(Lw, { tex: 'wood', texA: 0.25, core: 0.6, coreBlur: 8, hi: 0.7, hiBlur: 5, inkW: 1.4 }), a => {
        for (let xx = B.x0; xx < B.x1; xx += 26) { a.fillStyle = (xx / 26) % 2 < 1 ? QT.GC.blue : QT.GC.red; a.fillRect(xx + 4, B.near + 18, 16, 10); }
        a.fillStyle = 'rgba(40,24,14,0.6)'; a.fillRect(B.x0 - 14, B.rail - 3, B.x1 - B.x0 + 32, 3);
    });
    // the near legs: lion hind leg at the foot, foreleg at the head, paws on ribbed drums
    QT.lionLeg(x, B.x0 + 36, B.rail - 4, B.floorN - 20, -1, true, Lw, gold);
    QT.lionLeg(x, B.x1 - 28, B.rail - 4, B.floorN - 20, 1, false, Lw, gold);
};
// the boy's headrest and cushion at the head end (on the mattress)
QT.headrest = function (x, cx, base, Lw, sc = 1) {
    x.save(); x.translate(cx, base); x.scale(sc, sc); x.translate(-cx, -base);
    P4.paint(x, [cx - 50, base - 60, cx + 50, base + 6], [P4.path([[cx - 30, base], [cx - 26, base - 8], [cx - 7, base - 10], [cx - 6, base - 30], [cx - 34, base - 44], [cx - 30, base - 52], [cx, base - 40], [cx + 30, base - 52], [cx + 34, base - 44], [cx + 6, base - 30], [cx + 7, base - 10], [cx + 26, base - 8], [cx + 30, base]], true, 0.35)], '#efe6d6', W4.look(QT.GM.Lw, { tex: 'plaster', texA: 0.3, core: 0.6, coreBlur: 6, hi: 0.5 }), a => { a.fillStyle = '#d6a648'; a.fillRect(cx - 7, base - 24, 14, 4); });
    x.restore();
};
QT.pad = function (x, Lw) {
    P4.paint(x, [700, 1040, 900, 1110], [P4.path([[742, 1088], [760, 1072], [800, 1078], [846, 1070], [878, 1080], [884, 1094], [860, 1104], [800, 1100], [752, 1102]], true, 0.45)], '#e4e0ea', W4.look(Lw, { tex: 'linen', texA: 0.5, core: 0.5, coreBlur: 10, hi: 0.5, hiBlur: 8, inkW: 1.1, drop: 0.3 }), a => {
        a.strokeStyle = 'rgba(60,66,120,0.3)'; a.lineWidth = 3; a.beginPath(); a.moveTo(770, 1092); a.quadraticCurveTo(810, 1084, 860, 1090); a.stroke(); });
};
// ---------------------------------------------------------------- people
QT.BOY = { fx: 296, fy: 1046, s: 0.86, rot: Math.PI / 2 };
QT.boyRoom = p => [QT.BOY.fx - QT.BOY.s * p[1], QT.BOY.fy + QT.BOY.s * p[0]];      // figure → room
QT.boyFig = q => [(q[1] - QT.BOY.fy) / QT.BOY.s, -(q[0] - QT.BOY.fx) / QT.BOY.s];  // room → figure
QT.PH = { x: 548, y: 1250, s: 0.94 };
// Pharaoh holds his son's hand on the boy's chest through both shots. He weeps; his eyes close (12.988); two sobs
// (13.436, 13.884); a held breath, his head lifting in a silent cry (14.05); on the boom (14.331) he collapses: hips
// back onto his heels, torso folding over the bed, his brow coming down onto their joined hands; one last shudder
// (14.779), then stillness.
QT.phLife = function (t) {
    const sob = QT.hit([11.197, 13.436, 13.884, 14.779], t, 0.22, 0.02), drop = easeOut(clamp((t - 14.331) / 0.34), 2.2);
    const pre = smooth(clamp((t - 14.05) / 0.26)) * (1 - drop), closeE = smooth(clamp((t - 12.988) / 0.2));
    const wave = Math.sin(t * 6.2) * 0.5 + 0.5;
    return { sob, lift: 0, drop, pre, closeE, wave };
};
QT.DROPK = 0.8;   // how far he folds: his brow comes to rest on their joined hands
QT.phBase = L => ({ x: QT.PH.x - 130 * QT.DROPK * L.drop, y: QT.PH.y, s: QT.PH.s });
QT.phPose = function (t, L) {
    const d = L.drop * QT.DROPK, pr = L.pre, sb = L.sob * (1 - 0.5 * L.drop);
    const lean = 0.3 + 0.05 * sb - 0.07 * pr + 0.48 * d, pitch = 0.34 + 0.08 * sb - 0.34 * pr + 0.4 * d;
    const fb = 138 * d;   // the feet stay planted while the hips sink back
    return { fd: 1, yaw: 0.36 - 0.06 * d, hipY: -206 - 6 * pr + 58 * d, lean, bend: 0.22 + 0.78 * d, breath: 0.3 + 0.6 * sb + 0.5 * pr, shrug: 0.9 * sb + 0.4 * pr - 0.4 * d,
        legL: { f: [-150 + fb, 0], bend: -1, kneel: true }, legR: { f: [-110 + fb, 0], bend: -1, kneel: true },
        head: { dx: 4, dy: 4 * sb, ex: { yaw: 0.36 - 0.1 * d, pitch, roll: -0.04 * d, browIn: 1, browUp: 0.85 + 0.15 * pr - 0.3 * d,
            squint: Math.min(1, lerp(0.32, 0.9, Math.max(L.closeE, d)) + 0.12 * sb) * (1 - 0.35 * pr), blink: L.drop > 0.5 ? 1 : 0,
            tear: 1, stream: 0.5 + 0.3 * L.closeE + 0.2 * d, frown: 0.7, jaw: (0.14 + 0.18 * sb) * (1 - pr) + 0.42 * pr - 0.08 * d, press: 0.25 * d,
            lookX: 0.45, lookY: 0.65 - 0.4 * pr, cheek: 0.2 + 0.2 * pr } } };
};
QT.phHands = function (t, L, pose) {
    return P4.add([668, 1052], [4 * L.drop, 3 * L.sob - 6 * L.drop]);
};
QT.drawPharaoh = function (ctx, t, L, pose, J, o = {}) {
    const P = QT.phBase(L), F = p => [(p[0] - P.x) / P.s, (p[1] - P.y) / P.s];
    const full = Object.assign({}, pose, {
        armL: { w: F(P4.add(J, [-16, 8])), hand: 'cup', bend: -1, front: true, ha: 0.35 },
        armR: { w: F(P4.add(J, [16, -10])), hand: 'cup', bend: -1, front: true, ha: -0.2 } });
    return QT.human(ctx, P.x, P.y, P.s, C4.pharaoh, full, QT.GL, t, o);
};
// the prince: a child lying on his side facing us, under linen to the chest, his top arm over the sheet (held)
QT.drawBoy = function (ctx, t, J) {
    const B = QT.BOY, BM = ctx.getTransform();
    const sheet = (c) => {
        c.save(); c.setTransform(BM);
        const R = QT.boyRoom, Bd = QT.BED, Lm = QT.GM.Lw;
        const ft = R([-6, 24]), ch = R([72, -470]), hem = x => Bd.near + 30 + 6 * Math.sin(x * 0.09) + 3 * Math.sin(x * 0.23);
        // 1. the drape hanging over the mattress edge: in shade, vertical folds, a scalloped hem
        const dr = [[ft[0] - 4, Bd.near - 4]]; for (let xx = ft[0] - 2; xx <= ch[0] + 6; xx += 12) dr.push([xx, hem(xx)]); dr.push([ch[0] + 8, Bd.near - 6]);
        P4.paint(c, [ft[0] - 30, Bd.near - 30, ch[0] + 30, Bd.near + 60], [P4.path(dr, true, 0.3)], '#cfcbd6', W4.look(Lm, { tex: 'linen', texA: 0.5, texS: 0.7, core: 0.5, coreBlur: 10, occ: 0.3, hi: 0.15, inkW: 1.2, drop: 0.45, dropD: 7, dropBlur: 6 }), a => {
            P4.soft(a, 2, a => {
            for (let xx = ft[0] + 14; xx < ch[0]; xx += 34 + 10 * Math.sin(xx)) { a.strokeStyle = 'rgba(40,44,90,0.3)'; a.lineWidth = 6; a.beginPath(); a.moveTo(xx, Bd.near); a.quadraticCurveTo(xx + 4, Bd.near + 16, xx - 2, hem(xx)); a.stroke(); a.strokeStyle = 'rgba(255,255,255,0.25)'; a.lineWidth = 3; a.beginPath(); a.moveTo(xx + 9, Bd.near); a.lineTo(xx + 8, hem(xx + 8)); a.stroke(); }
            }); a.fillStyle = QT.GC.blue; for (let xx = ft[0]; xx < ch[0] + 6; xx += 3) a.fillRect(xx, hem(xx) - 7, 3, 3);
        });
        // 2. the body and the mattress top under the linen: lit by the moon from above; the hip high, the waist dipping,
        //    the drawn-up knees, the feet tenting the cloth
        const top = [[-64, -478], [-60, -440], [-50, -398], [-62, -352], [-68, -312], [-60, -262], [-55, -214], [-56, -176], [-48, -132], [-42, -86], [-40, -48], [-50, -14], [-44, 14], [-14, 26]].map(R);
        const pts = [...top, [ft[0] - 6, Bd.near - 2], [lerp(ft[0], ch[0], 0.5), Bd.near + 2], [ch[0] + 8, Bd.near - 4], R([60, -480]), R([8, -488])];
        P4.paint(c, [Bd.x0 - 20, 900, Bd.x1 + 20, Bd.near + 30], [P4.path(pts, true, 0.42)], '#e9e6ee', W4.look(Lm, { tex: 'linen', texA: 0.55, texS: 0.7, core: 0.55, coreBlur: 22, occ: 0.25, hi: 0.6, hiBlur: 14, hiC: 'rgba(236,242,255,0.85)', bounce: 0.25, bounceC: 'rgba(255,190,140,0.55)', inkW: 1.3, drop: 0.35, dropD: 6 }), a => {
            P4.soft(a, 3, a => { a.lineCap = 'round';
            const folds = [[[-66, -320], [10, -300], [86, -282]], [[-58, -250], [20, -236], [90, -244]], [[-54, -182], [10, -170], [80, -186]], [[-46, -120], [20, -112], [90, -96]], [[-42, -60], [16, -52], [90, -40]], [[-62, -400], [-10, -392], [40, -412]]];
            for (const f of folds) { const q = f.map(R); a.strokeStyle = 'rgba(60,66,120,0.3)'; a.lineWidth = 8; a.beginPath(); P4.cr(a, q, false, 0.5); a.stroke(); a.strokeStyle = 'rgba(255,255,255,0.4)'; a.lineWidth = 3.5; a.beginPath(); P4.cr(a, q.map(p => [p[0] + 7, p[1] - 3]), false, 0.5); a.stroke(); }
            // the crease where the linen turns over the mattress edge
            a.strokeStyle = 'rgba(50,56,110,0.4)'; a.lineWidth = 6; a.beginPath(); a.moveTo(ft[0], Bd.near - 4); a.lineTo(ch[0] + 6, Bd.near - 6); a.stroke();
            });
            // the turned-down hem across the chest, with a woven blue border
            const h0 = R([-64, -478]), h1 = R([60, -480]); a.strokeStyle = '#dcd8e2'; a.lineWidth = 11; a.beginPath(); a.moveTo(h0[0] + 3, h0[1] + 2); a.quadraticCurveTo(h0[0] - 12, (h0[1] + h1[1]) / 2, h1[0], h1[1]); a.stroke();
            a.strokeStyle = QT.GC.blue; a.lineWidth = 2.5; a.beginPath(); a.moveTo(h0[0] + 9, h0[1] + 2); a.quadraticCurveTo(h0[0] - 6, (h0[1] + h1[1]) / 2, h1[0] + 6, h1[1]); a.stroke();
        });
        c.restore();
    };
    ctx.save(); ctx.translate(B.fx, B.fy); ctx.rotate(B.rot);
    const pose = { fd: -1, yaw: -0.1, lean: 0, bend: 0.12, breath: 0,
        armL: { w: QT.boyFig(J), hand: 'limp', bend: 1, front: true, ha: 0.25 }, armR: { w: [16, -470], hand: 'relax', behind: true },
        head: { dx: 0, dy: 0, ex: { yaw: -0.1, pitch: 0.04, roll: 0.08, blink: 1, squint: 0.15, jaw: 0.03, browUp: 0.05 } } };
    const r = HU.draw(ctx, 0, 0, B.s, C4.prince, pose, Object.assign({}, QT.GM.Lt, { x: -0.7 }), t, { L: QT.GM.L, noLegs: true, noCloth: true, props: (c, K, arms, st) => { if (st === 'back') sheet(c); } });
    ctx.restore();
    return r;
};
QT.QW = [4, 14, 0.1];   // her far hand pressed over her mouth (wrist offset from the mouth, hand angle)
QT.drawQueen = function (ctx, t) {
    const sway = QT.hit([11.645], t, 0.35, 0.02), sh = 0.5 + 0.5 * Math.sin(t * 7.1);
    // kneeling at the head of the bed (as the two mourners kneel at either end of a bier), facing her son: one hand over
    // her mouth, the other resting on his head
    const X = 934, Y = 1244, S = 0.86, F = p => [(p[0] - X) / S, (p[1] - Y) / S];
    const pose = { fd: -1, yaw: -0.36, hipY: -204, lean: 0.3 + 0.08 * sway, bend: 0.22, breath: 0.35 + 0.3 * sh, shrug: 0.3 * sh + 0.5 * sway,
        armL: { w: K => P4.add(K.face.mouth, [QT.QW[0], QT.QW[1]]), hand: 'cover', bend: 1, front: true, fsU: 0.62, fsF: 0.86, ha: QT.QW[2] },
        armR: { w: F([884, 1006 + 3 * sway]), hand: 'open', bend: 1, front: true, ha: 0.5 },
        legL: { f: [150, 0], bend: 1, kneel: true }, legR: { f: [110, 0], bend: 1, kneel: true },
        head: { dx: -2, dy: 5 * sway, ex: { yaw: -0.36, pitch: 0.3 + 0.06 * sway, browIn: 1, browUp: 0.85, squint: 0.55, tear: 1, stream: 0.55, frown: 0.55, lookX: -0.5, lookY: 0.55 } } };
    return QT.human(ctx, X, Y, S, C4.takhat, pose, QT.GL, t);
};
QT.drawServants = function (ctx, t) {
    const LS = QT.GL, b = 0.5 + 0.5 * Math.sin(t * 5.3);
    // in the doorway: a maid kneeling with her face in her hands; an old servant kneeling, bowed, his hands on his knees
    QT.human(ctx, 150, 1208, 0.6, C4.maid, { fd: 1, yaw: 0.32, hipY: -200, lean: 0.34 + 0.03 * b, bend: 0.3, breath: 0.4 * b,
        armR: { w: K => P4.add(K.face.mouth, [4, 60]), hand: 'cover', bend: -1, front: true, fsU: 0.62, fsF: 0.86, ha: 0.1 },
        armL: { w: K => P4.add(K.face.mouth, [-12, 40]), hand: 'cover', bend: -1, front: true, fsU: 0.66, fsF: 0.86, ha: 0.25 },
        legL: { f: [-150, 0], bend: -1, kneel: true }, legR: { f: [-112, 0], bend: -1, kneel: true },
        head: { ex: { yaw: 0.32, pitch: 0.42, squint: 0.85, browIn: 1, browUp: 0.75, tear: 0.7 } } }, LS, t);
    QT.human(ctx, 58, 1214, 0.62, C4.servant, { fd: 1, yaw: 0.28, hipY: -200, lean: 0.5, bend: 0.35, breath: 0.3 * b,
        armL: { w: [90, -190], hand: 'relax', bend: -1, front: true }, armR: { w: [120, -200], hand: 'relax', bend: -1 },
        legL: { f: [-140, 0], bend: -1, kneel: true }, legR: { f: [-100, 0], bend: -1, kneel: true },
        head: { ex: { yaw: 0.3, pitch: 0.5, squint: 0.9, blink: 1, browIn: 1, browUp: 0.6 } } }, LS, t);
};
// ---------------------------------------------------------------- the scene, drawn under a camera
QT.lampLife = t => { const gut = t >= 14.331 ? Math.exp(-(t - 14.331) / 0.6) : 0; return { L: 1 - smooth(clamp((t - 12.093) / 0.12)), R: 1 - 0.6 * gut, gut }; };
QT.royalScene = function (ctx, t, bgKey, bedKey, xf, pre) {
    const R = QT.RM, L = QT.phLife(t), lamps = QT.lampLife(t);
    // the room (cached under this camera)
    const M0 = ctx.getTransform();
    ctx.save(); ctx.setTransform(pre); ctx.drawImage(W4.cache(bgKey, W, H, x => { xf(x); QT.royalRoom(x); }), 0, 0); ctx.restore();
    // live light: the door lamp's warm pool while it burns; the moon shaft with drifting motes; the right lamp's flicker
    const fl = 0.9 + 0.1 * noise1(t * 7 + 3);
    if (lamps.L > 0.01) P4.light(ctx, R.lampL[0], R.lampL[1] - R.lampL[2], 520, '#ff9a50', 0.34 * lamps.L * (0.9 + 0.1 * noise1(t * 8 + 9)), 'screen', 1.1);
    P4.light(ctx, R.lampR[0], R.lampR[1] - R.lampR[2], 640, '#ff9a50', 0.12 * (fl - 0.9) * 10 * lamps.R - 0.0, 'screen');
    P4.shaft(ctx, [R.win[0], R.win[3]], [R.win[2], R.win[3]], [330, 1170], [860, 1150], '#a8bcff', 0.16, 3, t);
    P4.light(ctx, 470, 1560, 520, '#8ea4f0', 0.3, 'screen', 0.42);
    P4.light(ctx, R.lampR[0], 1520, 300, '#ff9a50', 0.22 * lamps.R * fl, 'screen', 1.9);
    if (lamps.L > 0.01) P4.light(ctx, R.lampL[0], 1430, 200, '#ff9a50', 0.18 * lamps.L, 'screen', 1.8);
    { const r = rngFrom(77); ctx.save(); ctx.globalCompositeOperation = 'screen';
      for (let i = 0; i < 46; i++) { const u = r(), v = r(), sp = 8 + r() * 14, ph = r() * 50; const yy = lerp(R.win[3], 1150, v) - ((t * sp + ph) % 60) + 30, edge = lerp(lerp(R.win[0], R.win[2], u), lerp(330, 860, u), v);
          const a = 0.25 + 0.35 * r(); ctx.fillStyle = `rgba(200,214,255,${a})`; ctx.beginPath(); ctx.arc(edge + Math.sin(t * 0.7 + ph) * 8, yy, 1.2 + r() * 1.6, 0, TAU); ctx.fill(); }
      ctx.restore(); }
    // smoke from the door lamp after it goes out
    if (t > 12.093) { const u = t - 12.093, p = [R.lampL[0] + 6, R.lampL[1] - R.lampL[2] - 4]; ctx.save(); ctx.lineCap = 'round';
        for (let k = 0; k < 3; k++) { ctx.strokeStyle = `rgba(190,190,210,${0.22 * Math.exp(-u / 2.4) * (1 - k * 0.25)})`; ctx.lineWidth = 3 + k * 2.5; ctx.beginPath();
            for (let i = 0; i <= 24; i++) { const v = i / 24, h = v * Math.min(260, 40 + u * 160); ctx.lineTo(p[0] + Math.sin(v * 7 - t * 2.2 + k) * (6 + v * 26) + v * 30, p[1] - h); } ctx.stroke(); }
        ctx.restore(); }
    // behind the bed: servants in the doorway, Pharaoh (kneeling), the queen
    if (!QT.noServants) QT.drawServants(ctx, t);
    const pose = QT.phPose(t, L), J = QT.phHands(t, L, pose);
    const [Pc, px] = QT.layer('G1p', ctx);
    const PR = QT.drawPharaoh(px, t, L, pose, J);
    ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.drawImage(Pc, 0, 0); ctx.restore();
    QT.drawQueen(ctx, t);
    // the deep shadow under the bed (over whatever is behind it), then the bed (cached under this camera), the prince
    { const B = QT.BED; ctx.save(); ctx.globalCompositeOperation = 'multiply'; ctx.filter = `blur(${8 * P4.dev(ctx).s}px)`; ctx.fillStyle = 'rgba(6,6,16,0.96)';
      ctx.beginPath(); ctx.moveTo(B.x0 - 6, B.rail - 4); ctx.lineTo(B.x1 + 10, B.rail - 4); ctx.lineTo(B.x1 + 40, B.floorN + 10); ctx.lineTo(B.x0 - 40, B.floorN + 10); ctx.closePath(); ctx.fill(); ctx.restore(); }
    ctx.save(); ctx.setTransform(pre); ctx.drawImage(W4.cache(bedKey, W, H, x => { xf(x); QT.royalBed(x); }), 0, 0); ctx.restore();
    QT.headrest(ctx, 818, QT.BED.near - 4, QT.GM.Lw, 0.95);
    QT.pad(ctx, QT.GM.Lw);
    QT.lastBoy = QT.drawBoy(ctx, t, J);
    // Pharaoh's forearms and hands lie over his son: lay them again from his layer, masked to the forearms and hands
    { const mc = pooled('qtG1m', W, H), mx = mc.getContext('2d'); mx.setTransform(1, 0, 0, 1, 0, 0); mx.globalCompositeOperation = 'source-over'; mx.clearRect(0, 0, W, H);
      const PB = QT.phBase(L); mx.setTransform(M0); mx.translate(PB.x, PB.y); mx.scale(PB.s, PB.s); mx.strokeStyle = '#000'; mx.lineCap = 'round'; mx.lineJoin = 'round';
      for (const k of ['L', 'R']) { const A = PR.arms[k], tip = P4.add(A.Wr, [-Math.sin(A.ang) * 80, Math.cos(A.ang) * 80]);
          mx.lineWidth = 46; mx.beginPath(); mx.moveTo(P4.v(A.E, A.S0, 0.35)[0], P4.v(A.E, A.S0, 0.35)[1]); mx.lineTo(A.E[0], A.E[1]); mx.lineTo(A.Wr[0], A.Wr[1]); mx.stroke();
          mx.lineWidth = 70; mx.beginPath(); mx.moveTo(A.Wr[0], A.Wr[1]); mx.lineTo(tip[0], tip[1]); mx.stroke(); }
      // his head and the nemes lappets: above the sheet before the collapse (no visible change), resting on his son after it
      { const K = PR.K, hc = P4.v(K.face.brow, K.face.chin, 0.4); mx.fillStyle = '#000'; mx.beginPath(); mx.arc(hc[0], hc[1] - 10, 128, 0, TAU); mx.fill();
        mx.lineWidth = 150; mx.beginPath(); mx.moveTo(hc[0], hc[1]); mx.lineTo(K.neck0[0], K.neck0[1]); mx.stroke(); }
      const [Pc2, px2] = QT.layer('G1p2', ctx); QT.drawPharaoh(px2, t, L, pose, J, { noLegs: true, noCloth: true });
      mx.setTransform(1, 0, 0, 1, 0, 0); mx.globalCompositeOperation = 'source-in'; mx.drawImage(Pc2, 0, 0); mx.globalCompositeOperation = 'source-over';
      ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.drawImage(mc, 0, 0); ctx.restore(); }
    // after the collapse his head rests on his folded forearms: the head alone, laid over them
    if (L.drop > 0.02) { const PB = QT.phBase(L), K = PR.K, ex = Object.assign({}, pose.head.ex); ex.roll = (ex.roll || 0) + K.neckAng * 0.6;
      ctx.save(); ctx.translate(PB.x, PB.y); ctx.scale(PB.s, PB.s); ttFace(ctx, K.face.eye[0], K.face.eye[1], K.face.hk, C4.pharaoh, ex, QT.GL.Lt, t, { bust: false }); ctx.restore(); }
    if (window.QTDBG) { const dot = (p, c) => { ctx.save(); ctx.fillStyle = c; ctx.beginPath(); ctx.arc(p[0], p[1], 9, 0, TAU); ctx.fill(); ctx.restore(); };
        dot(J, '#ff00ff'); const P = QT.phBase(L), toR = q => [P.x + P.s * q[0], P.y + P.s * q[1]];
        for (const k of ['L', 'R']) { const A = PR.arms[k]; dot(toR(A.S0), k === 'L' ? '#00ff00' : '#ff0000'); dot(toR(A.E), k === 'L' ? '#00aa00' : '#aa0000'); dot(toR(A.Wr), k === 'L' ? '#88ff88' : '#ff8888'); }
        const BR = QT.lastBoy; if (BR) for (const k of ['L', 'R']) { const A = BR.arms[k]; dot(QT.boyRoom(A.S0), k === 'L' ? '#00ffff' : '#ffff00'); dot(QT.boyRoom(A.E), k === 'L' ? '#00aaaa' : '#aaaa00'); dot(QT.boyRoom(A.Wr), k === 'L' ? '#aaffff' : '#ffffaa'); } }
    // flames (live)
    QT.lampFlame(ctx, [R.lampR[0] + 6, R.lampR[1] - R.lampR[2] - 2], t, 5, 0.65 + 0.35 * lamps.R, t >= 14.331 ? -1.4 * Math.exp(-(t - 14.331) / 0.4) : 0, 1.15);
    if (lamps.L > 0) QT.lampFlame(ctx, [R.lampL[0] + 6, R.lampL[1] - R.lampL[2] - 2], t, 9, lamps.L, 0, 1.0);
    if (lamps.gut > 0.01) P4.light(ctx, R.lampR[0], R.lampR[1] - R.lampR[2], 900, '#2a3060', 0.55 * lamps.gut, 'multiply');
    // warm key light on the faces from the right lamp, cool on the left
    ctx.save(); ctx.globalCompositeOperation = 'soft-light'; ctx.fillStyle = lg(ctx, 200, 0, 1080, 0, [[0, 'rgba(60,80,160,0.35)'], [0.6, 'rgba(255,170,90,0.0)'], [1, `rgba(255,170,90,${0.35 * lamps.R})`]]); ctx.fillRect(-200, -200, 1480, 2400); ctx.restore();
    return { L, J };
};
// ---------------------------------------------------------------- the shots
QT.G2 = { c: [736, 940], c2: [540, 900], k: 2.05 };
QT.g2xf = x => { x.translate(QT.G2.c2[0], QT.G2.c2[1]); x.scale(QT.G2.k, QT.G2.k); x.translate(-QT.G2.c[0], -QT.G2.c[1]); };
QT.shotG1 = function (ctx, t, lt) {
    const z = 1 + 0.045 * smooth(clamp(lt / 1.8)), cx = 560, cy = 900;
    ctx.save(); ctx.translate(cx, cy); ctx.scale(z, z); ctx.translate(-cx, -cy);
    QT.royalScene(ctx, t, 'royalG1', 'royalBedG1', x => {}, ctx.getTransform());
    ctx.restore();
};
QT.shotG2 = function (ctx, t, lt) {
    const z = 1 + 0.035 * smooth(clamp(lt / 3.0)), cx = 540, cy = 900;
    ctx.save(); ctx.translate(cx, cy); ctx.scale(z, z); ctx.translate(-cx, -cy);
    const pre = ctx.getTransform(); QT.g2xf(ctx);
    QT.noServants = true; QT.royalScene(ctx, t, 'royalG2', 'royalBedG2', QT.g2xf, pre); QT.noServants = false;
    ctx.restore();
};
QT.SHOTS.push({ a: 10.749, b: 12.540, fn: QT.shotG1, post: { grade: 'rgba(30,40,90,0.16)', vig: 0.62, grain: 0.065 } });
QT.SHOTS.push({ a: 12.540, b: QT.DUR, fn: QT.shotG2, post: { grade: 'rgba(30,40,90,0.16)', vig: 0.66, grain: 0.065 } });
QT.SHOTS.sort((a, b) => a.a - b.a);
