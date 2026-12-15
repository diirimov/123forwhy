// eg4_qt3.js — quality test, the second plague (montage 0 → 3.585): FROGS. "The river shall bring forth frogs
// abundantly, which shall go up and come into thine house, and into thy bedchamber, and upon thy bed ... and into thine
// ovens, and into thy kneadingtroughs" (Exodus 8:3).
// One painted room seen by two cameras. F1 (0 → 1.794) low on the floor: a big frog lands in front of the lens on the
// first kick (0.003); Hemet recoils by her bed; on the darbuka roll (0.898) frogs pour in through the sunlit doorway and
// spread across the floor toward us. F2 (1.794 → 3.585) closer on Hemet backed against the wall: frogs on the bed, in
// the kneading trough and on the jars; one leaps onto the bed beside her on the clap (2.242); during the glissando
// (2.725 → 3.575) a second wave floods across the floor; she turns her face away on 3.137.
QT.IL = QT.lit(-0.62, '#ffdcae', '#3a2630', '#ffe6c0', { rimK: 0.75, rimA: 0.5 });
// ---------------------------------------------------------------- the room (F1 camera = room space)
QT.lotusBand = function (x, x0, x1, y, h) {
    x.save(); x.fillStyle = '#efe2c4'; x.fillRect(x0, y, x1 - x0, h);
    x.fillStyle = '#1f4a6a'; x.fillRect(x0, y, x1 - x0, 5); x.fillRect(x0, y + h - 5, x1 - x0, 5);
    x.fillStyle = '#b8402a'; x.fillRect(x0, y + 7, x1 - x0, 3); x.fillRect(x0, y + h - 10, x1 - x0, 3);
    for (let k = 0, xx = x0 + 10; xx < x1; k++, xx += 30) {
        const cx = xx + 15, b = y + h - 12;
        if (k % 2 === 0) {   // an open lotus: green sepals, blue and white petals
            x.fillStyle = '#3a7a5a'; x.beginPath(); x.moveTo(cx, b); x.lineTo(cx - 11, b - h * 0.45); x.lineTo(cx, b - h * 0.3); x.lineTo(cx + 11, b - h * 0.45); x.closePath(); x.fill();
            x.fillStyle = '#2e6a9a'; for (const d of [-7, 0, 7]) { x.beginPath(); x.moveTo(cx + d * 0.4, b - h * 0.28); x.quadraticCurveTo(cx + d * 1.6, b - h * 0.62, cx + d * 1.1, b - h * 0.72); x.quadraticCurveTo(cx + d * 0.6, b - h * 0.55, cx + d * 0.4, b - h * 0.28); x.fill(); }
        } else {             // a bud
            x.fillStyle = '#3a7a5a'; x.beginPath(); x.moveTo(cx, b); x.quadraticCurveTo(cx - 8, b - h * 0.4, cx, b - h * 0.62); x.quadraticCurveTo(cx + 8, b - h * 0.4, cx, b); x.fill();
            x.fillStyle = '#b8402a'; x.beginPath(); x.moveTo(cx, b - h * 0.36); x.quadraticCurveTo(cx - 4, b - h * 0.5, cx, b - h * 0.64); x.quadraticCurveTo(cx + 4, b - h * 0.5, cx, b - h * 0.36); x.fill();
        }
    }
    x.restore();
};
QT.room = function (x) {
    const Lw = QT.IL.Lw;
    // ceiling: palm-log beams over reed matting
    x.fillStyle = '#4a3424'; x.fillRect(-400, -200, 1900, 360);
    for (let i = 0; i < 16; i++) { const bx = -380 + i * 120; x.fillStyle = '#6a4a30'; x.fillRect(bx, -200, 54, 352); x.fillStyle = 'rgba(255,220,170,0.12)'; x.fillRect(bx + 6, -200, 8, 352); x.fillStyle = 'rgba(0,0,0,0.3)'; x.fillRect(bx + 44, -200, 10, 352); }
    x.fillStyle = 'rgba(20,10,8,0.5)'; x.fillRect(-400, 140, 1900, 14);
    // the back wall: lime plaster over mudbrick, a lotus frieze, a red dado with black and blue lines
    P4.paint(x, [-400, 140, 1500, 1160], [P4.poly([[-400, 150], [1500, 150], [1500, 1150], [-400, 1150]])], '#dcc6a0', W4.look(Lw, { tex: 'plaster', texA: 0.7, texS: 1.2, core: 0.0, occ: 0, hi: 0, inkW: 0, form: 0.2 }));
    P4.texAtop(x, 'wash', 0.35, 'soft-light', 1.6);
    QT.lotusBand(x, -400, 1500, 176, 70);
    x.fillStyle = '#a85634'; x.fillRect(-400, 960, 1900, 190); x.fillStyle = '#1e1612'; x.fillRect(-400, 952, 1900, 9); x.fillStyle = '#2e5a8a'; x.fillRect(-400, 968, 1900, 6);
    P4.texAtop(x, 'plaster', 0.3, 'overlay', 1.4);
    // wall stains, a crack, soot above the oven
    x.save(); x.globalCompositeOperation = 'multiply'; x.fillStyle = rg(x, 90, 700, 0, 260, [[0, 'rgba(90,70,60,0.55)'], [1, 'rgba(90,70,60,0)']]); x.fillRect(-170, 440, 520, 520);
    x.strokeStyle = 'rgba(90,64,44,0.4)'; x.lineWidth = 2; x.beginPath(); x.moveTo(980, 260); x.lineTo(990, 380); x.lineTo(970, 470); x.moveTo(990, 380); x.lineTo(1030, 420); x.stroke(); x.restore();
    { // a painted panel between the door and the bed: papyrus marsh, a pair of ducks, fish in a blue river band
      const X0 = 480, X1 = 760, Y0 = 440, Y1 = 700; x.save(); x.fillStyle = '#e8d8b4'; x.fillRect(X0, Y0, X1 - X0, Y1 - Y0);
      x.fillStyle = '#2e6a9a'; x.fillRect(X0, Y1 - 60, X1 - X0, 60); x.strokeStyle = 'rgba(255,255,255,0.5)'; x.lineWidth = 1.5; for (let k = 0; k < 9; k++) { x.beginPath(); x.moveTo(X0 + 10 + k * 30, Y1 - 40); x.lineTo(X0 + 22 + k * 30, Y1 - 44); x.lineTo(X0 + 34 + k * 30, Y1 - 40); x.stroke(); }
      for (const [fx3, fy3] of [[X0 + 60, Y1 - 26], [X0 + 170, Y1 - 20]]) { x.fillStyle = '#c8b070'; x.beginPath(); x.ellipse(fx3, fy3, 20, 8, 0, 0, TAU); x.fill(); x.beginPath(); x.moveTo(fx3 + 18, fy3); x.lineTo(fx3 + 30, fy3 - 7); x.lineTo(fx3 + 30, fy3 + 7); x.fill(); }
      for (let k = 0; k < 11; k++) { const sx2 = X0 + 14 + k * 25, top = Y0 + 50 + (k % 3) * 18; x.strokeStyle = '#3a7a4a'; x.lineWidth = 3; x.beginPath(); x.moveTo(sx2, Y1 - 60); x.lineTo(sx2 + (k % 2 ? 4 : -4), top); x.stroke(); x.fillStyle = '#3a7a4a'; x.beginPath(); x.moveTo(sx2 + (k % 2 ? 4 : -4), top); x.lineTo(sx2 - 14, top - 22); x.quadraticCurveTo(sx2, top - 30, sx2 + 18, top - 22); x.closePath(); x.fill(); }
      for (const [dx3, dy3] of [[X0 + 200, Y0 + 70], [X0 + 236, Y0 + 96]]) { x.fillStyle = '#7a4a2a'; x.beginPath(); x.ellipse(dx3, dy3, 18, 9, -0.2, 0, TAU); x.fill(); x.fillStyle = '#2e5a3a'; x.beginPath(); x.arc(dx3 + 16, dy3 - 9, 6, 0, TAU); x.fill(); x.fillStyle = '#e0a040'; x.beginPath(); x.moveTo(dx3 + 21, dy3 - 9); x.lineTo(dx3 + 30, dy3 - 7); x.lineTo(dx3 + 21, dy3 - 5); x.fill(); x.strokeStyle = '#f0e8d8'; x.lineWidth = 2; x.beginPath(); x.moveTo(dx3 - 14, dy3 - 2); x.quadraticCurveTo(dx3, dy3 - 14, dx3 + 10, dy3 - 4); x.stroke(); }
      x.strokeStyle = '#6a4a2e'; x.lineWidth = 6; x.strokeRect(X0, Y0, X1 - X0, Y1 - Y0); x.strokeStyle = '#b8402a'; x.lineWidth = 2; x.strokeRect(X0 + 6, Y0 + 6, X1 - X0 - 12, Y1 - Y0 - 12); x.restore();
      P4.texAtop(x, 'plaster', 0.25, 'overlay', 1); }
    { // a shelf above the bed with bowls and a small statuette; a bronze mirror hanging on a peg
      P4.paint(x, [800, 600, 1140, 700], [P4.poly([[820, 640], [1110, 640], [1110, 656], [820, 656]]), P4.poly([[840, 656], [852, 656], [846, 690]]), P4.poly([[1080, 656], [1092, 656], [1086, 690]])], '#6a4a2c', W4.look(Lw, { tex: 'wood', texA: 0.4, core: 0.5 }));
      for (const [bx3, c3] of [[860, '#b46a3e'], [920, '#3a7a8a'], [1060, '#a85a30']]) { x.fillStyle = c3; x.beginPath(); x.ellipse(bx3, 628, 24, 12, 0, 0, Math.PI); x.fill(); x.fillStyle = 'rgba(0,0,0,0.3)'; x.beginPath(); x.ellipse(bx3, 628, 24, 5, 0, 0, TAU); x.fill(); }
      x.fillStyle = '#c8a050'; x.beginPath(); x.ellipse(990, 604, 14, 18, 0, 0, TAU); x.fill(); x.fillRect(978, 612, 24, 28); x.fillStyle = '#2a1a10'; x.fillRect(983, 600, 4, 3); x.fillRect(993, 600, 4, 3);
      x.strokeStyle = '#4a3020'; x.lineWidth = 2; x.beginPath(); x.moveTo(1150, 420); x.lineTo(1150, 450); x.stroke(); x.fillStyle = '#c89a4a'; x.beginPath(); x.ellipse(1150, 486, 26, 32, 0, 0, TAU); x.fill(); x.fillStyle = 'rgba(255,240,200,0.5)'; x.beginPath(); x.ellipse(1142, 478, 10, 16, -0.3, 0, TAU); x.fill(); x.fillStyle = '#5a3a20'; x.fillRect(1146, 516, 8, 36); }
    // the doorway: bright street outside, a far wall and a palm, the threshold
    x.save(); x.fillStyle = lg(x, 0, 560, 0, 1150, [[0, '#fff2d6'], [0.6, '#f6dcae'], [1, '#e6c08a']]); x.fillRect(200, 560, 220, 590);
    x.fillStyle = '#e8cca0'; x.fillRect(200, 760, 220, 300); x.fillStyle = 'rgba(160,120,80,0.35)'; x.fillRect(200, 1040, 220, 20);
    x.globalAlpha = 0.8; W4.palm(x, 360, 900, 0.5, 31, 0, { L: Lw, noDates: true }); x.globalAlpha = 1;
    x.restore();
    P4.paint(x, [170, 520, 460, 1170], [P4.poly([[184, 1150], [184, 544], [436, 544], [436, 1150], [420, 1150], [420, 560], [200, 560], [200, 1150]]), P4.poly([[170, 546], [172, 520], [448, 520], [450, 546]])], '#7a5434', W4.look(Lw, { tex: 'wood', texA: 0.45, core: 0.5, coreBlur: 6 }));
    // the high window and its shaft of light
    x.fillStyle = '#fff0d2'; x.fillRect(820, 330, 90, 80); x.fillStyle = '#6a4a2e'; for (let k = 0; k < 5; k++) x.fillRect(820 + k * 20, 330, 6, 80); x.fillRect(814, 326, 102, 6); x.fillRect(814, 408, 102, 6);
    // the oven in the corner: a clay beehive with a fire mouth
    P4.paint(x, [-60, 820, 260, 1170], [P4.path([[-20, 1150], [-30, 1020], [20, 900], [110, 870], [190, 920], [220, 1040], [214, 1150]], true, 0.5)], '#b08456', W4.look(Lw, { tex: 'plaster', texA: 0.6, core: 0.7, coreBlur: 26, hi: 0.3 }), a => {
        a.fillStyle = '#2a140c'; a.beginPath(); a.ellipse(110, 1080, 52, 44, 0, Math.PI, 0); a.lineTo(162, 1150); a.lineTo(58, 1150); a.fill();
        a.fillStyle = rg(a, 110, 1120, 0, 60, [[0, 'rgba(255,150,60,0.75)'], [1, 'rgba(255,90,30,0)']]); a.fillRect(50, 1040, 120, 110);
        a.fillStyle = 'rgba(30,16,10,0.6)'; a.beginPath(); a.ellipse(110, 880, 28, 9, 0, 0, TAU); a.fill();
    });
    // a jar stand against the wall with three water jars
    P4.paint(x, [450, 960, 640, 1160], [P4.poly([[470, 1150], [478, 1030], [586, 1030], [594, 1150], [582, 1150], [576, 1046], [488, 1046], [482, 1150]])], '#7a5434', W4.look(Lw, { tex: 'wood', texA: 0.4, core: 0.5 }));
    W4.jar(x, 500, 1034, 0.95, Lw, { c: '#b8683c' }); W4.jar(x, 560, 1034, 1.05, Lw, { c: '#a85a30', band: 'rgba(40,70,100,0.7)' });
    W4.jar(x, 650, 1150, 1.2, Lw, { c: '#c08454' });
    // the floor: lime-washed earth with a reed mat
    x.fillStyle = lg(x, 0, 1150, 0, 1920, [[0, '#c8aa80'], [1, '#9a7a54']]); x.fillRect(-400, 1150, 1900, 900);
    P4.texAtop(x, 'sand', 0.45, 'overlay', 1.2);
    x.fillStyle = 'rgba(70,40,30,0.4)'; x.fillRect(-400, 1150, 1900, 8);
    P4.paint(x, [80, 1220, 1000, 1760], [P4.poly([[300, 1240], [780, 1240], [960, 1720], [120, 1720]])], '#c8a860', W4.look(Lw, { tex: 'linen', texA: 0.6, texS: 0.6, core: 0.2, occ: 0, hi: 0.1 }), a => {
        a.strokeStyle = 'rgba(110,80,30,0.35)'; a.lineWidth = 2; for (let k = 0; k < 18; k++) { const u = k / 17; a.beginPath(); a.moveTo(lerp(300, 120, 0) + u * 480, 1240); a.lineTo(120 + u * 840, 1720); a.stroke(); }
        a.fillStyle = 'rgba(160,60,40,0.5)'; a.beginPath(); a.moveTo(300, 1262); a.lineTo(780, 1262); a.lineTo(788, 1280); a.lineTo(292, 1280); a.fill();
    });
    // the doorway's light falling across the floor
    x.save(); x.globalCompositeOperation = 'screen'; x.fillStyle = 'rgba(255,220,160,0.35)'; x.beginPath(); x.moveTo(200, 1150); x.lineTo(420, 1150); x.lineTo(620, 1520); x.lineTo(120, 1520); x.closePath(); x.filter = 'blur(10px)'; x.fill(); x.restore();
    // the bed: a wooden frame on bull's-foot legs, cord lattice under a linen sheet, a headrest at the far end
    P4.paint(x, [740, 900, 1140, 1210], [P4.poly([[770, 1000], [1110, 1000], [1110, 1030], [770, 1030]]), P4.limb([[790, 1028], [786, 1150], [800, 1196]], () => 9, { n: 10 }), P4.limb([[1080, 1028], [1084, 1150], [1070, 1196]], () => 9, { n: 10 }), P4.limb([[900, 1030], [902, 1170]], () => 7, { n: 8 })], '#6a4a2c', W4.look(Lw, { tex: 'wood', texA: 0.5, core: 0.6, coreBlur: 6, hi: 0.4 }));
    for (const fx2 of [800, 1070]) { x.fillStyle = '#5a3c22'; x.beginPath(); x.ellipse(fx2, 1196, 16, 8, 0, 0, TAU); x.fill(); }
    P4.paint(x, [740, 900, 1140, 1100], [P4.path([[772, 1004], [780, 972], [1000, 966], [1108, 976], [1110, 1006], [1060, 1040], [800, 1036]], true, 0.4)], '#ece2cc', W4.look(Lw, { tex: 'linen', texA: 0.6, core: 0.5, coreBlur: 14, hi: 0.35 }), a => {
        a.strokeStyle = 'rgba(120,100,80,0.35)'; a.lineWidth = 2; for (let k = 0; k < 6; k++) { a.beginPath(); a.moveTo(800 + k * 50, 1036); a.quadraticCurveTo(820 + k * 50, 1004, 812 + k * 52, 978); a.stroke(); }
        a.fillStyle = '#1f6a8a'; a.fillRect(776, 1024, 330, 5);
    });
    P4.paint(x, [1000, 900, 1120, 990], [P4.path([[1020, 972], [1030, 940], [1084, 934], [1094, 970], [1080, 950], [1036, 954]], true, 0.4)], '#8a6038', W4.look(Lw, { tex: 'wood', texA: 0.4, core: 0.5 }));
    // the kneading trough on its low stand, dough inside
    P4.paint(x, [400, 1120, 680, 1260], [P4.path([[430, 1180], [450, 1232], [620, 1232], [640, 1180]], true, 0.3), P4.poly([[460, 1232], [470, 1248], [600, 1248], [610, 1232]])], '#a8744a', W4.look(Lw, { tex: 'plaster', texA: 0.5, core: 0.6, coreBlur: 12, hi: 0.3 }), a => {
        a.fillStyle = '#5a3a22'; a.beginPath(); a.ellipse(535, 1180, 105, 16, 0, 0, TAU); a.fill();
        a.fillStyle = '#e8d6b0'; a.beginPath(); a.ellipse(535, 1184, 92, 11, 0, 0, TAU); a.fill(); a.fillStyle = 'rgba(255,255,240,0.5)'; a.beginPath(); a.ellipse(515, 1181, 40, 4, 0, 0, TAU); a.fill();
    });
    W4.basket(x, 980, 1290, 1.2, Lw, 4, { fill: '#9a8040' });
    W4.basket(x, -10, 1330, 1.1, Lw, 6, {});
};
QT.roomCache = () => W4.cache('roomF', 1080, 1920, x => QT.room(x));
// the F2 camera: room point c goes to screen c2 at scale k
QT.F2 = { c: [720, 1200], c2: [600, 1520], k: 1.55 };
QT.f2xf = (ctx, f) => { ctx.translate(QT.F2.c2[0], QT.F2.c2[1]); ctx.scale(QT.F2.k, QT.F2.k); ctx.translate(-QT.F2.c[0], -QT.F2.c[1]); };
QT.roomCache2 = () => W4.cache('roomF2', 1080, 1920, x => { QT.f2xf(x); QT.room(x); });
// ---------------------------------------------------------------- frogs on the move (room space)
QT.fScale = y => lerp(0.24, 1.3, clamp((y - 1150) / 770));
// one frog travelling by hops from S to T starting at t0; returns {x, y, ph, dir, view} or null before it starts
QT.frogAt = function (t, t0, S, T, hd = 0.42, gap = 0.26) {
    const e = t - t0; if (e < 0) return null;
    const d = Math.hypot(T[0] - S[0], T[1] - S[1]), sMid = QT.fScale((S[1] + T[1]) / 2), hops = Math.max(1, Math.ceil(d / (150 * sMid + 30)));
    const k = Math.floor(e / (hd + gap)), dir = T[0] >= S[0] ? 1 : -1, view = Math.abs(T[0] - S[0]) < (T[1] - S[1]) * 0.35 ? 'front' : 'side';
    const P = i => [lerp(S[0], T[0], i / hops), lerp(S[1], T[1], i / hops)];
    if (k >= hops) return { x: T[0], y: T[1], ph: 0.02 + ((e * 0.7) % 1) * 0.04, dir, view, sit: true };
    const lt = e - k * (hd + gap), a = P(k), b = P(k + 1);
    if (lt >= hd) return { x: b[0], y: b[1], ph: 0.9, dir, view };
    const A = FROG.hopArc(lt, 0, hd, a[0], a[1], b[0], b[1], 70 * QT.fScale(a[1]) + 10);
    return { x: A.x, y: A.y, ph: A.ph, dir, view, gy: lerp(a[1], b[1], A.fu) };
};
QT.frogWave = function (n, seed, tA, tB, src, dst) {   // n frogs: start times between tA..tB, from src() to dst()
    const L = [];
    for (let i = 0; i < n; i++) { const h = q => hash(i * 7.7 + q * 3.1 + seed); const u = Math.pow(h(1), 1.4); L.push({ t0: lerp(tA, tB, u), S: src(h), T: dst(h), vi: Math.floor(h(4) * 5), hd: 0.34 + h(5) * 0.12, gap: 0.14 + h(8) * 0.3 }); }
    return L;
};
QT.WAVE1 = QT.frogWave(150, 11, 0.86, 1.75, h => [lerp(220, 400, h(2)), 1152 + h(3) * 6], h => [lerp(-60, 1140, h(6)), lerp(1230, 1960, Math.pow(h(7), 0.8))]);
// frogs already pouring in before the cut: at frame 0 the floor is filling and many are still mid-hop
QT.WAVEN = QT.frogWave(80, 31, -2.6, -0.05, h => [lerp(220, 400, h(2)), 1152 + h(3) * 6], h => [lerp(-40, 1060, h(6)), lerp(1180, 1600, Math.pow(h(7), 1.2))]);
QT.WAVE0 = QT.frogWave(22, 5, 0.0, 0.8, h => [lerp(220, 400, h(2)), 1152 + h(3) * 6], h => [lerp(100, 900, h(6)), lerp(1200, 1500, h(7))]);
QT.WAVE2 = QT.frogWave(110, 23, 2.62, 3.5, h => [lerp(-420, -200, h(2)), lerp(1200, 1600, h(3))], h => [lerp(-60, 1100, h(6)), lerp(1220, 1620, h(7))]);
QT.drawFrogs = function (ctx, t, list, o = {}) {
    const vis = [];
    for (const f of list) { const p = QT.frogAt(t, f.t0, f.S, f.T, f.hd, f.gap); if (p) vis.push([p, f]); }
    vis.sort((a, b) => (a[0].gy ?? a[0].y) - (b[0].gy ?? b[0].y));
    for (const [p, f] of vis) {
        const s = QT.fScale(p.gy ?? p.y) * (o.k || 1);
        if (p.gy != null) P4.contact(ctx, p.x, p.gy + 1, 50 * s, 9 * s, 0.35);
        FROG.draw(ctx, p.x, p.y, s, p.view, f.vi, p.ph, { dir: p.dir, shadow: p.gy == null, shadowA: 0.45 });
    }
};
// the sun through the high window: a dusty beam falling across the room onto the floor in front of the bed
QT.sunBeam = (ctx, t) => { P4.shaft(ctx, [822, 412], [908, 412], [600, 1440], [850, 1460], '#ffdcae', 0.2, 41, t);
    P4.light(ctx, 725, 1450, 190, '#ffd8a0', 0.22, 'screen', 0.32); };
// ---------------------------------------------------------------- the shots
QT.shotF1 = function (ctx, t, lt) {
    const LS = QT.IL, Lw = LS.Lw;
    const z = 1 + 0.03 * smooth(clamp(lt / 1.8)), cx = 540, cy = 1300;
    ctx.save(); ctx.translate(cx, cy); ctx.scale(z, z); ctx.translate(-cx, -cy);
    ctx.drawImage(QT.roomCache(), 0, 0);
    // frogs outside the door, dark against the light, then crossing the threshold
    QT.drawFrogs(ctx, t, QT.WAVEN.concat(QT.WAVE0, QT.WAVE1.filter(f => f.T[1] < 1400)));
    // Hemet by the bed: recoils on the landing, turns to the door on the roll, steps back on the clap
    const rec = QT.hit([0.003], t, 0.25), turn = smooth(clamp((t - 0.85) / 0.25)), step = smooth(clamp((t - 1.32) / 0.3));
    const hx = 730 + step * 30, hy = 1200, hs = 0.72;
    const pose = { fd: -1, yaw: -0.32 + turn * 0.04, lean: -0.12 - rec * 0.1 - step * 0.05,
        armL: { w: K => P4.add(K.face.mouth, [-4, 60]), hand: 'cover', bend: 1, front: true, fsU: 0.62, fsF: 0.86, ha: -0.1 },
        armR: { w: K => P4.add(K.face.mouth, [36, 200 - rec * 20]), hand: 'relax', bend: 1, front: true }, legL: { f: [-44 + step * 20, 0] }, legR: { f: [52 + step * 30, 0] },
        head: { ex: { yaw: -0.36 + turn * 0.02, wide: 0.7 + rec * 0.4 + turn * 0.2, browUp: 0.9 + rec * 0.2, browIn: 0.9, jaw: 0.5 * (0.3 + rec * 0.4), pitch: 0.28 - turn * 0.2, lookY: 0.45 - turn * 0.3, lookX: -0.3 * turn } } };
    const [Hc, hx2] = QT.layer('F1h', ctx);
    QT.human(hx2, hx, hy, hs, C4.hemet, pose, LS, t, {});
    QT.shadow(ctx, Hc, hy, { a: 0.3, k: 0.1, skew: 0.8, blur: 6 });
    ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.drawImage(Hc, 0, 0); ctx.restore();
    QT.drawFrogs(ctx, t, QT.WAVE1.filter(f => f.T[1] >= 1400));
    QT.sunBeam(ctx, t);
    // the hero frog: lands in front of the lens on the first kick, sits and pumps its throat, blinks on the roll
    { const dur = 0.7, t0 = 0.003 - 0.68 * dur, A = FROG.hopArc(t, t0, dur, -260, 1750, 300, 1850, 320), V = FROG.VAR[0];
      const ph = t < t0 + 0.68 * dur ? A.ph : 0.68 + Math.min(0.32, (t - t0 - 0.68 * dur) * 1.2);
      const x = t < t0 + 0.9 * dur ? A.x : 300, y = t < t0 + 0.68 * dur ? A.y : 1850;
      P4.contact(ctx, x + 10, 1852, 190, 26, 0.45 * (y > 1800 ? 1 : 0.5));
      FROG.side(ctx, x, y, 2.6, V, ph % 1, t, { seed: 3, blink: Math.abs(t - 0.95) < 0.06 ? 1 : 0, throat: 0.5 + 0.5 * Math.sin(t * 11) }); }
    ctx.restore();
};
QT.shotF2 = function (ctx, t, lt) {
    const LS = QT.IL, Lw = LS.Lw;
    const z = 1 + 0.03 * smooth(clamp(lt / 1.8)), cx = 600, cy = 1100;
    ctx.save(); ctx.translate(cx, cy); ctx.scale(z, z); ctx.translate(-cx, -cy);
    ctx.drawImage(QT.roomCache2(), 0, 0);
    ctx.save(); QT.f2xf(ctx);
    // frogs settled on the bed, in the trough and on the jar stand, each breathing; one jumps onto the bed on 2.242
    const sitters = [[840, 1000, 0.42, 1, 1], [930, 990, 0.4, 2, -1], [1010, 996, 0.42, 3, -1], [500, 1182, 0.42, 4, 1], [560, 1186, 0.44, 0, -1], [610, 1180, 0.38, 2, 1], [505, 1030, 0.36, 1, 1], [565, 1028, 0.36, 3, -1]];
    for (const [x, y, s, vi, d] of sitters) FROG.draw(ctx, x, y, s, 'side', vi, 0.02 + ((t * 0.8 + x * 0.01) % 1) * 0.04, { dir: d, shadowA: 0.3 });
    { const dur = 0.62, t0 = 2.242 - 0.16 * dur, A = FROG.hopArc(t, t0, dur, 700, 1250, 870, 1000, 160);
      if (t < t0) FROG.draw(ctx, 700, 1250, 0.6, 'side', 4, 0.02, { dir: 1 });
      else { const s = lerp(0.6, 0.44, A.fu); FROG.draw(ctx, A.x, A.y, s, 'side', 4, A.ph, { dir: 1, shadow: A.fu > 0.95 }); } }
    // the floor fills: wave 1 already spread, wave 2 floods in from the left during the glissando
    QT.drawFrogs(ctx, t, QT.WAVEN.concat(QT.WAVE0, QT.WAVE1.filter(f => f.T[1] < 1330)));
    // Hemet pressed back against the wall
    const jump = QT.hit([2.242], t, 0.22), away = smooth(clamp((t - 3.1) / 0.25)), flood = smooth(clamp((t - 2.8) / 0.5));
    const pose = { fd: -1, yaw: -0.36 + away * 0.3, lean: -0.16 - flood * 0.06,
        armL: { w: K => P4.add(K.face.mouth, [-4, 60]), hand: 'cover', bend: 1, front: true, fsU: 0.62, fsF: 0.86, ha: -0.1 },
        armR: { w: K => P4.add(K.face.mouth, [lerp(30, -70, away), lerp(190, -10, away)]), hand: away > 0.5 ? 'open' : 'relax', bend: 1, front: true, ha: away * 0.6 }, legL: { f: [-40, 0] }, legR: { f: [60 + flood * 20, 0] },
        head: { ex: { yaw: -0.38 + away * 0.55 + jump * 0.08, wide: 0.9 + jump * 0.3 - away * 0.5, browUp: 1, browIn: 1, squint: away * 0.8, jaw: 0.5 * (0.4 + jump * 0.3), pitch: 0.3 - away * 0.25, lookY: 0.5 - away * 0.4, lookX: 0.6 * jump, tear: 0.2 } } };
    const [Hc, hx2] = QT.layer('F2h', ctx);
    QT.human(hx2, 730, 1200, 0.72, C4.hemet, pose, LS, t, {});
    ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.drawImage(Hc, 0, 0); ctx.restore();
    QT.drawFrogs(ctx, t, QT.WAVE1.filter(f => f.T[1] >= 1330).concat(QT.WAVE2));
    QT.sunBeam(ctx, t);
    ctx.restore();
    ctx.restore();
};
QT.SHOTS.push(
    { a: 0, b: 1.794, fn: QT.shotF1, post: { grade: 'rgba(90,70,40,0.12)', vig: 0.42, grain: 0.06 } },
    { a: 1.794, b: 3.585, fn: QT.shotF2, post: { grade: 'rgba(90,70,40,0.12)', vig: 0.45, grain: 0.06 } });
QT.SHOTS.sort((a, b) => a.a - b.a);
