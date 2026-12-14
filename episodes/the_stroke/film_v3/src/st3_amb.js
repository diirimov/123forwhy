// ============================================================================
// THE STROKE V3 · inside the ambulance (25.3125 - 30.0). The time V3 took out of the vessel sequence goes to the two
// of them: she rides beside him holding his hand and watching his face; streetlights pass across them (warm bands
// sliding through the frosted side windows) and the beacons' blue/red reflections pulse on everything.
//   AMB1 25.3125 - 27.1875  the two of them, from the rear doors: he lies propped up, she leans in, both hands on his
//   AMB2 27.1875 - 28.125   ECU the hands: his thumb moves against her fingers on the beat (27.656): he is still there
//   AMB3 28.125  - 30.0     her face, close: she watches him; the lights cross her face; the siren swells into 30.000
// ============================================================================
'use strict';
const ST3_AMB_T0 = BB(13, 2);                       // 25.3125
const ST3_LT_AMB = { x: -0.3, key: '#cfe2ff', amb: '#121a28', rim: '#9ac8ff', rimK: 0.8, k: 0.85 };
// the passing streetlights: one every 1.15 s; each crosses the frame right -> left in 0.55 s (a soft diagonal band)
function st3StreetK(t, x, y) {   // 0..1 brightness of a passing band at screen point (x, y)
    const P = 1.15, ph = ((t - 25.0) % P + P) % P, u = ph / 0.55; if (u > 1) return 0;
    const cx = lerp(W + 700, -700, u) + (y - 960) * 0.45, d = (x - cx) / 300; return Math.exp(-d * d);
}
function st3Sweeps(ctx, t, k = 1, o = {}) {
    ctx.save(); ctx.globalCompositeOperation = 'screen';
    const P = 1.15, ph = ((t - 25.0) % P + P) % P, u = ph / 0.55;
    if (u <= 1) { const cx = lerp(W + 700, -700, u); ctx.translate(cx, 960); ctx.transform(1, 0, -0.45, 1, 0, 0);
        ctx.fillStyle = lg(ctx, -330, 0, 330, 0, [[0, 'rgba(255,190,110,0)'], [0.5, `rgba(255,196,120,${0.3 * k})`], [1, 'rgba(255,190,110,0)']]); ctx.fillRect(-330, -1400, 660, 2800); }
    ctx.restore();
    // the beacons: blue / red alternate twice a second, a sharp rise and a slow fall, washing in from the windows (right)
    const bp = (t * 2.5) % 1, ph2 = Math.floor(t * 2.5) % 2, e = Math.exp(-bp / 0.16) * (1 - Math.exp(-bp / 0.02)), c = ph2 ? '255,60,70' : '60,110,255';
    ctx.save(); ctx.globalCompositeOperation = 'screen'; ctx.fillStyle = lg(ctx, o.fromX ?? W, 0, o.toX ?? 0, 0, [[0, `rgba(${c},${0.34 * e * k})`], [0.55, `rgba(${c},${0.1 * e * k})`], [1, `rgba(${c},0)`]]); ctx.fillRect(0, 0, W, H); ctx.restore();
}
// the compartment, seen from the rear doors (world = screen at z 1)
function st3AmbInterior(ctx, t) {
    const F = [260, 360, 820, 1150];   // the partition to the cab (far wall)
    const quad = (pts, fill) => { ctx.beginPath(); ctx.moveTo(pts[0][0], pts[0][1]); for (const p of pts.slice(1)) ctx.lineTo(p[0], p[1]); ctx.closePath(); ctx.fillStyle = fill; ctx.fill(); };
    // ceiling, walls, floor
    quad([[-300, -300], [W + 300, -300], [F[2], F[1]], [F[0], F[1]]], lg(ctx, 0, -300, 0, F[1], [[0, '#b8c2cc'], [1, '#d8e0e6']]));
    quad([[-300, -300], [F[0], F[1]], [F[0], F[3]], [-300, 2100]], lg(ctx, -300, 0, F[0], 0, [[0, '#8e9aa6'], [1, '#c8d2da']]));
    quad([[W + 300, -300], [F[2], F[1]], [F[2], F[3]], [W + 300, 2100]], lg(ctx, W + 300, 0, F[2], 0, [[0, '#7e8a96'], [1, '#c0cad2']]));
    quad([[F[0], F[3]], [F[2], F[3]], [W + 300, 2100], [-300, 2100]], lg(ctx, 0, F[3], 0, 2100, [[0, '#4a525a'], [1, '#24282e']]));
    ctx.fillStyle = lg(ctx, 0, F[1], 0, F[3], [[0, '#dfe6ec'], [1, '#b8c2ca']]); ctx.fillRect(F[0], F[1], F[2] - F[0], F[3] - F[1]);
    ctx.strokeStyle = 'rgba(40,50,60,0.5)'; ctx.lineWidth = 3; ctx.strokeRect(F[0], F[1], F[2] - F[0], F[3] - F[1]);
    // the cab window in the partition: the driver's silhouette against the bright windscreen, the road light flickering
    const cw = [430, 440, 220, 150]; ctx.save(); ctx.beginPath(); ctx.roundRect(cw[0], cw[1], cw[2], cw[3], 14); ctx.clip();
    ctx.fillStyle = lg(ctx, 0, cw[1], 0, cw[1] + cw[3], [[0, '#ffe0b0'], [1, '#c8a070']]); ctx.fillRect(cw[0], cw[1], cw[2], cw[3]);
    ctx.fillStyle = `rgba(255,255,255,${0.25 * st3StreetK(t, 540, 500)})`; ctx.fillRect(cw[0], cw[1], cw[2], cw[3]);
    ctx.fillStyle = '#1a1e26'; ellipse(ctx, cw[0] + 70, cw[1] + 92, 40, 46); ctx.fill(); ctx.beginPath(); ctx.roundRect(cw[0] + 10, cw[1] + 120, 120, 60, 30); ctx.fill();
    ctx.restore(); ctx.strokeStyle = '#5a646e'; ctx.lineWidth = 8; ctx.beginPath(); ctx.roundRect(cw[0], cw[1], cw[2], cw[3], 14); ctx.stroke();
    // ceiling light strip (cool) and a grab rail
    quad([[440, 0], [640, 0], [600, F[1] - 6], [480, F[1] - 6]], 'rgba(235,245,255,0.85)'); glow(ctx, 540, 160, 420, '#dff0ff', 0.25);
    ctx.strokeStyle = '#9aa4ae'; ctx.lineWidth = 10; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(-100, 40); ctx.lineTo(F[0] + 30, F[1] + 40); ctx.stroke(); ctx.beginPath(); ctx.moveTo(W + 100, 40); ctx.lineTo(F[2] - 30, F[1] + 40); ctx.stroke();
    // left wall: cabinets with handles (perspective panels), the oxygen bottle, the monitor on its arm
    const lw = (u, v) => { const x = lerp(-300, F[0], u), y0 = lerp(-300, F[1], u), y1 = lerp(2100, F[3], u); return [x, lerp(y0, y1, v)]; };
    for (const [u0, u1] of [[0.25, 0.55], [0.58, 0.8], [0.82, 0.97]]) for (const [v0, v1] of [[0.16, 0.36], [0.38, 0.55]]) {
        const a = lw(u0, v0), b = lw(u1, v0), c = lw(u1, v1), d = lw(u0, v1); quad([a, b, c, d], '#d4dce2'); ctx.strokeStyle = 'rgba(50,60,70,0.55)'; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.lineTo(c[0], c[1]); ctx.lineTo(d[0], d[1]); ctx.closePath(); ctx.stroke();
        const hp = lw(u0 + 0.04, (v0 + v1) / 2); ctx.fillStyle = '#6a747e'; ctx.fillRect(hp[0] - 3, hp[1] - 14, 6, 28); }
    { const p = lw(0.45, 0.62); ctx.fillStyle = lg(ctx, p[0] - 30, 0, p[0] + 30, 0, [[0, '#1e6a3a'], [0.5, '#3aa860'], [1, '#14502a']]); ctx.beginPath(); ctx.roundRect(p[0] - 32, p[1], 64, 260, 26); ctx.fill(); ctx.fillStyle = '#c8ccd0'; ctx.fillRect(p[0] - 14, p[1] - 30, 28, 34); }
    stMonitor(ctx, 150, 330, 0.62, t, { hr: 98, bp: '158/96' }); glow(ctx, 150, 330, 220, '#5aff9a', 0.1);
    // right wall: the frosted side window (the streetlights slide across it) and the bench
    const rw = (u, v) => { const x = lerp(W + 300, F[2], u), y0 = lerp(-300, F[1], u), y1 = lerp(2100, F[3], u); return [x, lerp(y0, y1, v)]; };
    { const a = rw(0.3, 0.2), b = rw(0.75, 0.2), c = rw(0.75, 0.38), d = rw(0.3, 0.38); quad([a, b, c, d], lg(ctx, a[0], 0, b[0], 0, [[0, '#7a8aa0'], [1, '#a8b6c8']]));
        const sk = st3StreetK(t, (a[0] + b[0]) / 2, (a[1] + c[1]) / 2); quad([a, b, c, d], `rgba(255,200,130,${0.75 * sk})`);
        ctx.strokeStyle = '#4a5460'; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.lineTo(c[0], c[1]); ctx.lineTo(d[0], d[1]); ctx.closePath(); ctx.stroke();
        ctx.fillStyle = 'rgba(255,255,255,0.5)'; ctx.font = '700 34px Inter'; }
    // stretcher: the frame and wheels on the floor
    ctx.fillStyle = '#7a848e'; ctx.fillRect(300, 1500, 500, 16); ctx.fillStyle = '#2a2e34'; for (const x of [330, 770]) { ellipse(ctx, x, 1600, 26, 26); ctx.fill(); }
    ctx.strokeStyle = '#8a949e'; ctx.lineWidth = 10; ctx.beginPath(); ctx.moveTo(330, 1510); ctx.lineTo(330, 1580); ctx.moveTo(770, 1510); ctx.lineTo(770, 1580); ctx.stroke();
}
// his hand lying on the blanket (dorsal) with hers: one under it, one over it. (x, y) = his wrist; k = squeeze 0..1
function st3HandSandwich(ctx, x, y, s, t, o = {}) {
    const k = o.squeeze || 0, ang = o.ang ?? -0.15;
    // his hand: relaxed, the thumb moves on the squeeze
    st3HandTop(ctx, { x, y, ang, s, S: DAVID2.skin, curl: [0.3 + 0.12 * k, 0.32 + 0.14 * k, 0.36 + 0.12 * k, 0.4 + 0.1 * k], tcurl: 0.25 + 0.35 * k, spread: 0.08, mir: 1, wrist: 70 });
    // her upper hand over the back of his, fingers across it
    const c = [x + Math.cos(ang) * 75 * s, y + Math.sin(ang) * 75 * s], ha = Math.PI + 0.3 + (o.hAng || 0), hw = [c[0] - Math.cos(ha) * 95 * s, c[1] - Math.sin(ha) * 95 * s];
    if (o.herSleeve) stSleeveECU(ctx, o.herSleeve[0], o.herSleeve[1], hw[0] - Math.cos(ha) * 60 * s, hw[1] - Math.sin(ha) * 60 * s, o.herSleeve[2], o.herSleeve[3], '#c08a2c', ST3_LT_AMB);
    ctx.save(); ctx.translate(-10 * s, 16 * s); ctx.globalAlpha = 0.3; ctx.filter = 'blur(6px) brightness(0)'; st3HandTop(ctx, { x: hw[0], y: hw[1], ang: ha, s: s * 0.95, S: WIFE.skin, curl: [0.42, 0.4, 0.44, 0.5], tcurl: 0.3, mir: -1, wrist: 70 }); ctx.restore();
    st3HandTop(ctx, { x: hw[0], y: hw[1], ang: ha, s: s * 0.95, S: WIFE.skin, curl: [0.42, 0.4, 0.44, 0.5], tcurl: 0.3, mir: -1, wrist: 70 });
}
// ---------------------------------------------------------------- AMB1 the two of them, from the rear doors
shot(ST3_AMB_T0, BB(14, 2), (ctx, lt, t, dur) => {
    const cam = stCam([[0, { z: 1.04, x: 10, y: 10 }], [dur, { z: 1.1, x: 30, y: -10 }]], lt, t, 0);
    cam.x += 2.5 * Math.sin(t * 23) + 1.5 * Math.sin(t * 37); cam.y += 2 * Math.sin(t * 29 + 1);   // the road under the wheels
    soft(ctx, 'amb1bg', 2.0, x => layer(x, cam, 0.8, () => st3AmbInterior(x, t)));
    const look = smooth(span(t, 25.6, 26.0));
    const eD = Object.assign({}, ST2_EX.struggle, { jaw: 0.04, browIn: 0.5, browUp: 0.45, open: 0.7, roll: -0.08, yaw: 0.2, lookX: 0.45, lookY: 0.05 });
    const eW = exAdd(ST2_EX.fearW, { open: 0.95, wide: 0.15, browIn: 0.2, yaw: -0.3, lookX: -0.65, lookY: lerp(0.3, 0.08, look), roll: -0.06, press: 0.3, jaw: -0.05 });
    layer(ctx, cam, 1, () => {
        // the stretcher: raised back, pillow, white sheet
        ctx.fillStyle = '#c8d2dc'; ctx.beginPath(); ctx.roundRect(170, 700, 520, 520, 50); ctx.fill(); ctx.strokeStyle = ST2_INK; ctx.lineWidth = 5; ctx.stroke();
        ctx.fillStyle = lg(ctx, 0, 720, 0, 980, [[0, '#f4f8fa'], [1, '#cfd8e0']]); ctx.beginPath(); ctx.roundRect(210, 720, 440, 260, 80); ctx.fill(); ctx.stroke();
        stFig(ctx, { P: DAVID2, ex: eD, Lt: ST3_LT_AMB, t, x: 420, y: 1030, s: 0.8, twist: 0.25, lean: -0.04, armL: null, armR: null, breathK: 1.3, pass: 'body' });
        // the red blanket of the ambulance, strapped (two straps)
        ctx.fillStyle = lg(ctx, 0, 1120, 0, 1900, [[0, '#a8343a'], [1, '#6a1a20']]); ctx.beginPath(); ctx.moveTo(60, 1130); ctx.quadraticCurveTo(420, 1080, 760, 1140); ctx.lineTo(820, 1960); ctx.lineTo(20, 1960); ctx.closePath(); ctx.fill(); ctx.strokeStyle = ST2_INK; ctx.lineWidth = 6; ctx.stroke();
        for (const y of [1330, 1600]) { ctx.fillStyle = '#1c2026'; ctx.beginPath(); ctx.moveTo(30, y); ctx.quadraticCurveTo(420, y - 30, 800, y + 10); ctx.lineTo(800, y + 44); ctx.quadraticCurveTo(420, y + 6, 30, y + 36); ctx.closePath(); ctx.fill(); ctx.fillStyle = '#9aa2aa'; ctx.fillRect(400, y - 18, 50, 46); }
        ctx.strokeStyle = 'rgba(40,10,12,0.4)'; ctx.lineWidth = 4; for (let k = 0; k < 4; k++) { ctx.beginPath(); ctx.moveTo(120 + k * 170, 1180); ctx.quadraticCurveTo(160 + k * 170, 1500, 100 + k * 180, 1950); ctx.stroke(); }
        // her, on the bench, leaning in; both hands round his hand on the blanket
        const MW = { P: WIFE, ex: eW, Lt: ST3_LT_AMB, t, x: 900, y: 1060, s: 0.8, twist: -0.5, lean: -0.16, breathK: 1.4 };
        const hW = [560, 1250];
        MW.armL = null; MW.armR = { elbow: st2Inv(MW, 1010, 1330), hand: st2Inv(MW, 930, 1400), ang: Math.PI - 0.4, hs: 0.8, curl: [0.4, 0.45, 0.5, 0.5], tcurl: 0.3 };
        // his forearm from under the blanket edge to the hand
        stSleeveECU(ctx, 420, 1150, hW[0] - 50, hW[1] - 4, 44, 34, DAVID2.knit, ST3_LT_AMB);
        stFig(ctx, MW);
        st3HandSandwich(ctx, hW[0], hW[1], 1.05, t, { squeeze: 0, herSleeve: [900, 1000, 60, 44] });
    });
    bd2Light(ctx, '#3a4658', [{ x: 540, y: 160, r: 1200, c: '#dfeeff', k: 0.6 }, { x: 150, y: 330, r: 600, c: '#8affc0', k: 0.18 }, { x: 640, y: 1000, r: 700, c: '#c8d8ff', k: 0.35 }]);
    st3Sweeps(ctx, t, 1);
}, { post: { grade: ST_GR.night, vig: 0.9 }, name: 'AMB1 in the ambulance' });

// ---------------------------------------------------------------- AMB2 ECU the hands; he answers her grip on 27.656
const ST3_SQZ = BB(14, 3);
shot(BB(14, 2), B_(15), (ctx, lt, t, dur) => {
    const cam = stCam([[0, { z: 1.0, x: 0, y: 0 }], [dur, { z: 1.06, x: -10, y: 10 }]], lt, t, 0);
    cam.x += 2 * Math.sin(t * 23); cam.y += 1.6 * Math.sin(t * 29 + 1);
    layer(ctx, cam, 1, () => {
        // the red blanket, close (the weave, a fold), lit by the passing lights
        ctx.fillStyle = lg(ctx, 0, 0, 0, H, [[0, '#8a2a30'], [1, '#4a1216']]); ctx.fillRect(-200, -200, W + 400, H + 400);
        ctx.strokeStyle = 'rgba(30,6,8,0.35)'; ctx.lineWidth = 10; for (let k = 0; k < 6; k++) { ctx.beginPath(); ctx.moveTo(-100 + k * 240, -100); ctx.bezierCurveTo(k * 240 + 60, 500, k * 240 - 80, 1100, k * 240 + 40, 2000); ctx.stroke(); }
        ctx.strokeStyle = 'rgba(255,190,190,0.06)'; ctx.lineWidth = 2; for (let y = -100; y < H + 100; y += 9) { ctx.beginPath(); ctx.moveTo(-100, y); ctx.lineTo(W + 100, y + 30); ctx.stroke(); }
        const sq = smooth(span(t, ST3_SQZ - 0.05, ST3_SQZ + 0.18)) * (1 - 0.4 * smooth(span(t, ST3_SQZ + 0.4, 28.1)));
        ctx.save(); ctx.translate(0, 60); ctx.fillStyle = 'rgba(20,4,6,0.35)'; ctx.filter = 'blur(14px)'; ellipse(ctx, 560, 900, 420, 150); ctx.fill(); ctx.restore();
        stSleeveECU(ctx, -300, 1250, 170, 860, 150, 108, DAVID2.knit, ST3_LT_AMB);
        st3HandSandwich(ctx, 200, 860, 2.6, t, { squeeze: sq, herSleeve: [1500, 500, 140, 100] });
    });
    bd2Light(ctx, '#4a4a58', [{ x: 560, y: 760, r: 900, c: '#e8eeff', k: 0.55 }]);
    st3Sweeps(ctx, t, 1.2);
}, { post: { grade: ST_GR.night, vig: 0.95 }, name: 'AMB2 the hands' });

// ---------------------------------------------------------------- AMB3 her face: she watches him; the lights cross her
shot(B_(15), B_(16), (ctx, lt, t, dur) => {
    const cam = stCam([[0, { z: 1.0, x: 0, y: 0 }], [dur, { z: 1.08, x: 10, y: -20 }]], lt, t, 0);
    cam.x += 2 * Math.sin(t * 23); cam.y += 1.6 * Math.sin(t * 29 + 1);
    soft(ctx, 'amb3bg', 6, x => layer(x, cam, 0.5, () => { x.save(); x.translate(-300, 200); x.scale(1.4, 1.4); st3AmbInterior(x, t); x.restore(); }));
    // she breathes through it: a held breath, a swallow (28.9), eyes glisten; a small nod to him at 29.3 ("I'm here")
    const sw = hit(t, 28.9, 0.05, 0.25), nod = hit(t, 29.3, 0.08, 0.35);
    const e = exAdd(ST2_EX.fearW, { open: 0.92, wide: 0.05, browIn: -0.1, browUp: -0.15, jaw: -0.06, press: 0.35 + 0.3 * sw, tear: 0.35 + 0.25 * smooth(span(t, 28.4, 29.6)),
        yaw: -0.22, lookX: -0.62, lookY: 0.32, roll: -0.05, pitch: 0.06 * nod });
    stCU(ctx, cam, { P: WIFE, ex: e, Lt: ST3_LT_AMB, t, cx: 600, cy: 720, s: 2.05, twist: -0.25, lean: -0.03, armL: null, armR: null, breathK: 1.6 });
    // his shoulder and head soft in the foreground left (out of focus)
    soft(ctx, 'amb3fg', 7, x => layer(x, cam, 1.3, () => { x.fillStyle = '#1e2a3a'; ellipse(x, 40, 1450, 330, 560); x.fill(); x.fillStyle = '#2a2420'; ellipse(x, 60, 820, 190, 230); x.fill(); }));
    bd2Light(ctx, '#3a4658', [{ x: 300, y: 600, r: 1100, c: '#dfeeff', k: 0.55 }]);
    st3Sweeps(ctx, t, 1.1 + 0.5 * smooth(span(t, 29.4, 30.0)));
}, { post: { grade: ST_GR.night, vig: 0.95 }, name: 'AMB3 her face' });
