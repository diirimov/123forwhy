// ============================================================================
// THE STROKE V2 · shots, act 3 (30 - 45 s): the ambulance on the road (30.000 impact); the ER: "When did it start?" /
// "7:42." (with the kitchen clock it came from); the CT; the night ward (the music turns tender at 37.5); rehab: his
// trembling hand on a mug, her hand under his.
// ============================================================================
'use strict';
const DOC2 = Object.assign({}, ER_DOC, { knit: '#2c3e66', bodyW: 0.95 });
const PHYS2 = Object.assign({}, PHYSIO, { knit: '#2a8a86', bodyW: 1.0 });
// a stethoscope round the neck (torso space; for stFig o.over)
function st2Stetho(ctx, res) { const G = res.G; ctx.save(); ctx.lineCap = 'round';
    for (const [c, w] of [[ST2_INK, 13], ['#2a2e34', 8]]) { ctx.strokeStyle = c; ctx.lineWidth = w; ctx.beginPath(); ctx.moveTo(G.cx - 95, -40); ctx.bezierCurveTo(G.cx - 110, 60, G.cx - 70, 170, G.cx - 40, 230); ctx.moveTo(G.cx + 95, -40); ctx.bezierCurveTo(G.cx + 110, 60, G.cx + 60, 150, G.cx + 70, 260); ctx.stroke(); }
    ctx.fillStyle = '#b8c0c8'; ellipse(ctx, G.cx + 70, 270, 22, 22); ctx.fill(); ctx.strokeStyle = ST2_INK; ctx.lineWidth = 4; ctx.stroke(); ctx.restore(); }

// ---------------------------------------------------------------- 30.0 - 31.875 · A1 the ambulance on the road
shot(B_(16), B_(17), (ctx, lt, t, dur) => {
    // it bursts in from the left on the 30.000 impact and the camera locks on and tracks it
    const enter = easeOut(span(t, 30.0, 30.55), 3), speed = 2600, dist = speed * (t - 30.0);
    const cam = stCam([[0, { z: 1.12, x: 0, y: 40 }, t => easeOut(t, 3)], [0.5, { z: 1.0, x: 0, y: 0 }], [dur, { z: 1.04, x: 20, y: -10 }]], lt, t, 0.006);
    const shk = 5 * hit(t, 30.0, 0.01, 0.2) + 2.2; cam.x += shk * Math.sin(t * 61); cam.y += shk * Math.sin(t * 47);
    layer(ctx, cam, 1, () => st2Road(ctx, t, dist, { hz: 900 }));
    layer(ctx, cam, 1, () => st2Ambulance(ctx, lerp(-700, 545, enter), 1235, 0.82, t, { dist, blur: true }));
    layer(ctx, cam, 1.15, () => { const y0 = 1560; ctx.fillStyle = '#8a847a'; ctx.fillRect(-200, y0, W + 400, 22); ctx.fillStyle = lg(ctx, 0, y0 + 22, 0, H + 200, [[0, '#c8c0b2'], [1, '#9a9286']]); ctx.fillRect(-200, y0 + 22, W + 400, H);
        const per = 180, off = ((dist * 1.15) % per + per) % per; ctx.strokeStyle = 'rgba(90,84,76,0.5)'; ctx.lineWidth = 3; for (let x = -off; x < W + per; x += per) { ctx.beginPath(); ctx.moveTo(x, y0 + 22); ctx.lineTo(x - 140, H + 100); ctx.stroke(); } });
    // speed lines on the road and a foreground lamp post whipping past (depth 1.5, soft)
    // (no foreground posts: they crossed the ambulance and strobed)
    // the beacon colours wash the frame (alternating, soft)
    const sw = Math.sin(t * 7.5); ctx.save(); ctx.globalCompositeOperation = 'screen'; ctx.fillStyle = sw > 0 ? `rgba(70,110,255,${0.07 * sw})` : `rgba(255,70,60,${-0.07 * sw})`; ctx.fillRect(0, 0, W, H); ctx.restore();
}, { post: { grade: 'rgba(140,160,200,0.12)', vig: 0.85 }, name: 'A1 ambulance on the road' });

// ---------------------------------------------------------------- the hospital background, alive: staff walk past behind
// the curtain gap, the monitor beeps, the curtain sways
function st2HospLive(ctx, cam, t, key, d, o = {}) {
    soft(ctx, key, d, x => layer(x, cam, 0.55, () => { stHospBack(x, t, o);
        // two figures crossing the corridor (soft silhouettes in scrubs), seeded paths, never stopping
        for (const [c, sp, ph, y, sc] of [['#3a5a8a', 260, 0, 1080, 0.9], ['#5a8a7a', -210, 600, 1110, 0.95]]) { const px = ((ph + t * sp) % 1800 + 1800) % 1800 - 300, bob = Math.abs(Math.sin(t * 7 + ph)) * 8;
            x.fillStyle = col(c, 0.75); x.beginPath(); x.roundRect(px - 55 * sc, y - 320 * sc - bob, 110 * sc, 300 * sc, 40 * sc); x.fill(); x.fillStyle = 'rgba(60,40,30,0.75)'; ellipse(x, px, y - 370 * sc - bob, 42 * sc, 50 * sc); x.fill(); } }));
}

// ---------------------------------------------------------------- 31.875 - 33.75 · E1 the ER: "When did it start?"
shot(B_(17), B_(18), (ctx, lt, t, dur) => {
    const cam = stCam([[0, { z: 1.0, x: 0, y: 0 }], [dur, { z: 1.05, x: -20, y: -10 }]], lt, t, 0.004);
    st2HospLive(ctx, cam, t, 'e1', 2.6, { monX: 760, curtX: -120, clock: [190, 120, 60, 8, 21], hr: 104 });
    // David on the trolley behind them (soft, mid-ground): pillow, his head turned toward us, a blanket
    soft(ctx, 'e1mid', 1.6, x => layer(x, cam, 0.8, () => { x.fillStyle = '#e8eef0'; x.beginPath(); x.roundRect(260, 980, 620, 120, 30); x.fill(); x.fillStyle = '#7a98b4'; x.beginPath(); x.roundRect(420, 990, 520, 140, 40); x.fill();
        ttFace(x, 380, 960, 0.42, DAVID2, Object.assign({}, ST2_EX.struggle, { roll: -0.25, yaw: 0.2, open: 0.6 }), ST_LT.hosp, t); }));
    const sp = stSpeak(t, 32.0, 33.1, 0.22, 12);
    const eDoc = { browUp: 0.35, browIn: 0.2, jaw: 0.04 + sp, yaw: 0.24, lookX: 0.55, lookY: 0.02, roll: 0.03, press: 0.05 };
    const eW = exAdd(ST2_EX.urgent, { yaw: -0.24, lookX: -0.6, lookY: -0.02, roll: -0.04, jaw: 0.04 });
    layer(ctx, cam, 1, () => {
        stFig(ctx, { P: WIFE, ex: eW, Lt: ST_LT.hosp, t, x: 860, y: 1000, s: 0.9, twist: -0.4, lean: -0.03, armL: { hand: [-120, 330], ang: Math.PI / 2 + 0.6, hs: 0.8, curl: [0.7, 0.75, 0.8, 0.85], tcurl: 0.5 }, armR: { hand: [-20, 360], ang: Math.PI + 0.4, hs: 0.8, curl: [0.7, 0.75, 0.8, 0.8], tcurl: 0.5, grip: (c, H) => stPhoneHeld(c, H) } });
        stFig(ctx, { P: DOC2, ex: eDoc, Lt: ST_LT.hosp, t, x: 300, y: 960, s: 0.95, twist: 0.4, lean: 0.03, over: st2Stetho,
            armR: { hand: [90, 300], ang: -0.3, hs: 0.82, curl: [0.9, 0.95, 1.0, 1.0], tcurl: 0.5, tang: 0.3, grip: (c, H) => st2Clipboard(c, H) }, armL: null });
    });
}, { post: { grade: ST_GR.hosp, vig: 0.85 }, name: 'E1 the question' });
function st2Clipboard(ctx, H) { ctx.save(); ctx.translate(H.x + 40 * H.s, H.y - 20 * H.s); ctx.rotate(-0.15); const k = H.s;
    ctx.fillStyle = ST2_INK; ctx.beginPath(); ctx.roundRect(-14 * k, -170 * k, 200 * k, 270 * k, 12 * k); ctx.fill(); ctx.fillStyle = '#c8a878'; ctx.beginPath(); ctx.roundRect(-10 * k, -166 * k, 192 * k, 262 * k, 10 * k); ctx.fill();
    ctx.fillStyle = '#f6f4ee'; ctx.fillRect(4 * k, -146 * k, 164 * k, 230 * k); ctx.fillStyle = '#8a96a0'; for (let i = 0; i < 6; i++) ctx.fillRect(18 * k, (-120 + i * 34) * k, (110 + (i % 3) * 18) * k, 7 * k);
    ctx.fillStyle = '#9aa0a6'; ctx.fillRect(56 * k, -178 * k, 70 * k, 22 * k); ctx.restore(); }
function stPhoneHeld(ctx, H) { ctx.save(); ctx.translate(H.x + Math.cos(H.ang) * 70 * H.s, H.y + Math.sin(H.ang) * 70 * H.s); ctx.rotate(H.ang + 0.3); const k = H.s;
    ctx.fillStyle = ST2_INK; ctx.beginPath(); ctx.roundRect(-36 * k, -66 * k, 72 * k, 132 * k, 12 * k); ctx.fill(); ctx.fillStyle = '#2a3440'; ctx.beginPath(); ctx.roundRect(-32 * k, -62 * k, 64 * k, 124 * k, 10 * k); ctx.fill(); ctx.restore(); }

// ---------------------------------------------------------------- 33.75 - 34.6875 · E2 she answers: "7:42."
shot(B_(18), BB(18, 2), (ctx, lt, t, dur) => {
    const cam = stCam([[0, { z: 1.0 }], [dur, { z: 1.05, y: -14 }]], lt, t, 0.003);
    st2HospLive(ctx, cam, t, 'e2', 4.5, { monX: 300, curtX: 600, hr: 102 });
    const sp = stSpeak(t, 33.85, 34.45, 0.3, 11);
    const e = exAdd(ST2_EX.urgent, { browUp: 0.15, yaw: -0.18, lookX: -0.45, lookY: -0.02, jaw: 0.04 + sp, roll: -0.03 });
    stCU(ctx, cam, { P: WIFE, ex: e, Lt: ST_LT.hosp, t, cx: 600, cy: 720, s: 1.9, twist: -0.2, armL: null, armR: null });
    // the doctor's navy shoulder, out of focus, foreground left
    soft(ctx, 'e2fg', 6, x => layer(x, cam, 1.35, () => stBackHead(x, 40, 1260, 1.9, DOC2, '#2c3e66', t)));
}, { post: { grade: ST_GR.hosp, vig: 0.9 }, name: 'E2 7:42' });
// ---------------------------------------------------------------- 34.6875 - 35.625 · E3 the clock it came from (memory):
// the kitchen as she left it, 7:42 on the wall clock, his mug on its side; warm but drained
shot(BB(18, 2), B_(19), (ctx, lt, t, dur) => {
    const cam = stCam([[0, { z: 1.9, x: 380, y: -620 }], [dur, { z: 2.05, x: 380, y: -630 }]], lt, t, 0.003);
    stK2Soft(ctx, cam, t, 'e3', 0.8, 1.0, {});
    stK2Light(ctx, cam, 0.8);
    ctx.save(); ctx.globalCompositeOperation = 'saturation'; ctx.fillStyle = 'rgba(128,128,128,0.45)'; ctx.fillRect(0, 0, W, H); ctx.restore();
    const g = 0.4 + 0.3 * hit(t, BB(18, 2), 0.02, 0.4); const [cx, cy] = bd2Scr(cam, 1.0, ST_K.clock[0], ST_K.clock[1]); glow(ctx, cx, cy, 300, '#ffe8c0', 0.3 * g);
}, { post: { grade: 'rgba(255,190,130,0.16)', vig: 1.0 }, name: 'E3 the kitchen clock' });

// ---------------------------------------------------------------- 35.625 - 37.5 · E4 the CT: he slides into the ring; the
// scan builds on the screen (the dark area); toward 37.0 the light drains for the night ward
const ST2_MON_T = BB(19, 2);
shot(B_(19), B_(20), (ctx, lt, t, dur) => {
    const fade = smooth(span(t, 37.05, 37.5));
    if (t < ST2_MON_T) {
        const cam = stCam([[0, { z: 1.0, y: 0 }], [ST2_MON_T - B_(19), { z: 1.1, y: -30 }]], lt, t);
        layer(ctx, cam, 0.6, () => stCTRoom(ctx, t, {}));
        layer(ctx, cam, 1, () => {
            stGantry(ctx, 540, 820, 0.95, t, { laser: true });
            const slide = easeInOut(span(lt, 0, 0.9), 2), tz = lerp(1450, 1250, slide);
            ctx.fillStyle = '#d8dee2'; ctx.beginPath(); ctx.moveTo(380, tz); ctx.lineTo(700, tz); ctx.lineTo(820, 1900); ctx.lineTo(260, 1900); ctx.closePath(); ctx.fill(); ctx.strokeStyle = ST2_INK; ctx.lineWidth = 3; ctx.stroke();
            ctx.fillStyle = lg(ctx, 300, 0, 780, 0, [[0, '#6a88a8'], [0.5, '#9ab8d4'], [1, '#5a7898']]); ctx.beginPath(); ctx.moveTo(420, tz - 30); ctx.quadraticCurveTo(540, tz - 130, 660, tz - 30); ctx.lineTo(780, 1900); ctx.lineTo(300, 1900); ctx.closePath(); ctx.fill();
            ctx.strokeStyle = 'rgba(40,60,80,0.35)'; ctx.lineWidth = 3; for (let k = 0; k < 5; k++) { ctx.beginPath(); ctx.moveTo(420 - k * 25, tz + 100 + k * 140); ctx.quadraticCurveTo(540, tz + 40 + k * 140, 660 + k * 25, tz + 100 + k * 140); ctx.stroke(); }
            // his feet under the blanket (two bumps) at the near end
            ctx.fillStyle = '#7a98b8'; ellipse(ctx, 480, 1840, 60, 40); ctx.fill(); ellipse(ctx, 600, 1840, 60, 40); ctx.fill();
        });
    } else {
        const cam = stCam([[0, { z: 1.0 }], [B_(20) - ST2_MON_T, { z: 1.06 }]], t - ST2_MON_T, t, 0.003);
        layer(ctx, cam, 0.6, () => { ctx.fillStyle = '#0c1218'; ctx.fillRect(-300, -300, W + 600, H + 600); glow(ctx, 540, 760, 800, '#3a7ab0', 0.2); });
        layer(ctx, cam, 1, () => {
            stRect(ctx, 80, 300, 920, 900, '#1a1e24', 20); stRect(ctx, 100, 320, 880, 860, '#030507', 8);
            stCTSlice(ctx, 540, 740, 330, t, { scan: span(t, ST2_MON_T + 0.05, ST2_MON_T + 0.6), zone: smooth(span(t, ST2_MON_T + 0.5, ST2_MON_T + 0.9)) });
            ctx.fillStyle = 'rgba(150,210,255,0.85)'; ctx.font = '700 30px Inter'; ctx.textAlign = 'left'; ctx.fillText('CT HEAD', 130, 372);
        });
    }
    if (fade > 0) { ctx.fillStyle = `rgba(6,10,22,${0.8 * fade})`; ctx.fillRect(0, 0, W, H); }
}, { post: { grade: ST_GR.hosp, vig: 0.95 }, name: 'E4 the scan' });

// ---------------------------------------------------------------- the night ward
function st2Ward(ctx, t, o = {}) {
    const fy = 1420;
    ctx.fillStyle = lg(ctx, 0, 0, 0, fy, [[0, '#1c2a44'], [1, '#24344e']]); ctx.fillRect(-300, -300, W + 600, fy + 300);
    // window: the night town, a moon, lit windows, soft curtains
    const wx = o.winX ?? 520, wy = 160, ww = 520, wh = 640;
    ctx.save(); ctx.beginPath(); ctx.rect(wx, wy, ww, wh); ctx.clip();
    ctx.fillStyle = lg(ctx, 0, wy, 0, wy + wh, [[0, '#0e1a36'], [1, '#2a3a64']]); ctx.fillRect(wx, wy, ww, wh);
    glow(ctx, wx + 380, wy + 140, 160, '#cfe0ff', 0.6); ctx.fillStyle = '#eef4ff'; ellipse(ctx, wx + 380, wy + 140, 40, 40); ctx.fill();
    const r = rngFrom(91); for (let k = 0; k < 9; k++) { const bx = wx - 20 + k * 66, bh = 160 + r() * 220; ctx.fillStyle = '#0a1226'; ctx.fillRect(bx, wy + wh - bh, 60, bh);
        for (let j = 0; j < 8; j++) if (r() < 0.35) { ctx.fillStyle = `rgba(255,210,140,${0.5 + 0.4 * Math.sin(t * 0.5 + j + k)})`; ctx.fillRect(bx + 8 + (j % 3) * 16, wy + wh - bh + 14 + Math.floor(j / 3) * 34, 9, 14); } }
    ctx.restore();
    ctx.strokeStyle = '#3a4a66'; ctx.lineWidth = 16; ctx.strokeRect(wx, wy, ww, wh); ctx.lineWidth = 8; ctx.beginPath(); ctx.moveTo(wx + ww / 2, wy); ctx.lineTo(wx + ww / 2, wy + wh); ctx.stroke();
    for (const [cx, d] of [[wx - 40, 1], [wx + ww - 70, -1]]) for (let k = 0; k < 4; k++) { const x = cx + k * 28 * d + Math.sin(t * 0.6 + k) * 3; ctx.fillStyle = lg(ctx, x, 0, x + 30, 0, [[0, '#2e4a5e'], [0.5, '#46667a'], [1, '#2a4256']]); ctx.fillRect(x, wy - 40, 30, wh + 80); }
    // moonlight shaft on the floor
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = lg(ctx, 0, wy, 0, fy + 300, [[0, 'rgba(120,150,220,0.10)'], [1, 'rgba(120,150,220,0)']]); ctx.beginPath(); ctx.moveTo(wx, wy); ctx.lineTo(wx + ww, wy); ctx.lineTo(wx + ww - 200, fy + 300); ctx.lineTo(wx - 300, fy + 300); ctx.closePath(); ctx.fill(); ctx.restore();
    // the monitor on its arm (green trace), an IV stand with a bag
    stMonitor(ctx, 190, 380, 0.75, t, { hr: 72, bp: '132/80' }); glow(ctx, 190, 380, 260, '#5aff9a', 0.12);
    ctx.strokeStyle = '#8a96a6'; ctx.lineWidth = 8; ctx.beginPath(); ctx.moveTo(1010, 300); ctx.lineTo(1010, 1420); ctx.stroke(); ctx.fillStyle = 'rgba(220,235,245,0.7)'; ctx.beginPath(); ctx.roundRect(960, 300, 90, 140, 20); ctx.fill(); ctx.strokeStyle = 'rgba(200,220,240,0.6)'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(1005, 440); ctx.quadraticCurveTo(980, 800, 760, 1000); ctx.stroke();
    ctx.fillStyle = lg(ctx, 0, fy, 0, H + 300, [[0, '#2a3446'], [1, '#141a26']]); ctx.fillRect(-300, fy, W + 600, H + 300);
}
// ---------------------------------------------------------------- 37.5 - 41.25 · H1 the night ward: he sleeps propped up;
// she has not left; she holds his hand on the blanket, so tired her eyes keep closing
shot(B_(20), B_(22), (ctx, lt, t, dur) => {
    const cam = stCam([[0, { z: 1.0, x: 0, y: 0 }], [dur, { z: 1.08, x: 10, y: -20 }]], lt, t, 0);
    soft(ctx, 'h1bg', 2.2, x => layer(x, cam, 0.6, () => st2Ward(x, t, {})));
    const sleepD = Object.assign({}, ST2_EX.halfSmile, { smile: 0, cheek: 0, jaw: 0.03, blink: 1, roll: -0.12, yaw: 0.12, droop: 0.8, dSide: -1 });
    const nod = 0.5 + 0.5 * Math.sin((t - 37.5) * 1.1), lidW = 0.75 * smooth(span(t, 38.6, 39.3)) * (1 - smooth(span(t, 40.2, 40.5)));
    const eW = exAdd(ST2_EX.tired, { yaw: -0.28, lookX: -0.55, lookY: 0.25, roll: -0.1 - 0.03 * nod, blink: lidW, browUp: 0.1 });
    layer(ctx, cam, 1, () => {
        // the bed: headboard, raised back with a pillow
        ctx.fillStyle = '#5a6a80'; ctx.beginPath(); ctx.roundRect(20, 520, 640, 200, 30); ctx.fill(); ctx.strokeStyle = ST2_INK; ctx.lineWidth = 5; ctx.stroke();
        ctx.fillStyle = lg(ctx, 0, 560, 0, 1100, [[0, '#dfe8f0'], [1, '#aebccb']]); ctx.beginPath(); ctx.roundRect(60, 600, 560, 520, 60); ctx.fill(); ctx.stroke();
        // him: propped up, asleep
        stFig(ctx, { P: DAVID2, ex: sleepD, Lt: ST_LT.monitor, t, x: 330, y: 1000, s: 0.86, twist: 0.25, lean: -0.05, armL: null, armR: null, breathK: 1.4, pass: 'body' });
        // the blanket over him to the chest
        ctx.fillStyle = lg(ctx, 0, 1080, 0, 1900, [[0, '#6a88a8'], [1, '#3a5270']]); ctx.beginPath(); ctx.moveTo(-40, 1000); ctx.quadraticCurveTo(330, 950, 720, 1020); ctx.lineTo(760, 1950); ctx.lineTo(-60, 1950); ctx.closePath(); ctx.fill(); ctx.strokeStyle = ST2_INK; ctx.lineWidth = 6; ctx.stroke();
        ctx.fillStyle = '#e6eef4'; ctx.beginPath(); ctx.moveTo(-40, 1000); ctx.quadraticCurveTo(330, 950, 720, 1020); ctx.lineTo(722, 1060); ctx.quadraticCurveTo(330, 990, -40, 1040); ctx.closePath(); ctx.fill();
        ctx.strokeStyle = 'rgba(20,30,50,0.35)'; ctx.lineWidth = 4; for (let k = 0; k < 5; k++) { ctx.beginPath(); ctx.moveTo(60 + k * 130, 1090); ctx.quadraticCurveTo(100 + k * 130, 1500, 40 + k * 140, 1900); ctx.stroke(); }
        // his hand on the blanket, hers around it
        const hx = 560, hy = 1120;
        stSleeveECU(ctx, 380, 1050, hx - 40, hy - 6, 50, 38, DAVID2.knit, ST_LT.monitor);
        stHandECU(ctx, hx, hy, 0.25, 0.85, DAVID2.skin, { curl: [0.45, 0.5, 0.55, 0.6], tcurl: 0.3, tang: 0.5, spread: 0.03 });
        // her: in the chair, leaning in
        const MW = { P: WIFE, ex: eW, Lt: ST_LT.monitor, t, x: 960, y: 1030, s: 0.84, twist: -0.45, lean: -0.14 - 0.02 * nod, armR: null };
        MW.armL = { bend: -1, hand: st2Inv(MW, 640, 1125), ang: Math.PI - 0.1, hs: 0.82, curl: [0.35, 0.4, 0.45, 0.5], tcurl: 0.3, flip: false, tang: 0.4 };
        stFig(ctx, MW);
        // the chair back behind her (front plane)
        ctx.fillStyle = '#3a4456'; ctx.beginPath(); ctx.roundRect(980, 1180, 120, 740, 20); ctx.fill();
    });
    // a cool moonlight + monitor light map
    bd2Light(ctx, '#4a5670', [{ x: 700, y: 300, r: 1300, c: '#b8c8ff', k: 0.6 }, { x: 180, y: 400, r: 800, c: '#8affc0', k: 0.25 }, { x: 600, y: 1200, r: 600, c: '#c8d4ff', k: 0.3 }]);
}, { post: { grade: ST_GR.night, vig: 0.95 }, name: 'H1 the night ward' });

// ---------------------------------------------------------------- 41.25 - 43.125 · R1 rehab: at a table in the rehab
// gym he works to close his right hand round a mug; she sits beside him; the therapist watches
shot(B_(22), BB(22, 4), (ctx, lt, t, dur) => {
    const cam = stCam([[0, { z: 1.0, x: 0, y: 0 }], [dur, { z: 1.05, x: -20, y: 0 }]], lt, t, 0.003);
    soft(ctx, 'r1bg', 2.4, x => layer(x, cam, 0.55, () => stRehabBack(x, t, { barsX: 860, ballX: 60 })));
    const tr = 0.06 * Math.sin(t * 47) + 0.04 * Math.sin(t * 31);
    const eD = exAdd(ST2_EX.struggle, { droop: 0.55, browIn: 0.5, browUp: 0.3, wide: 0, yaw: -0.05, lookX: -0.25, lookY: 0.45, jaw: 0.02, press: 0.3 });
    const eW = { smile: 0.25, cheek: 0.2, browUp: 0.45, browIn: 0.3, yaw: -0.25, lookX: -0.6, lookY: 0.4, roll: -0.05 };
    const tbl = 1090;
    layer(ctx, cam, 1, () => {
        const D = { P: DAVID2, ex: eD, Lt: ST_LT.rehab, t, x: 380, y: 880, s: 0.82, twist: 0.1, lean: 0.06 };
        const M = { P: WIFE, ex: eW, Lt: ST_LT.rehabL, t, x: 820, y: 920, s: 0.76, twist: -0.4, lean: -0.08 };
        D.armL = { hand: [-30, 350], ang: -0.1 + tr, hs: 0.8, curl: [0.75 + tr, 0.8 - tr, 0.85 + tr, 0.9], tcurl: 0.45, tang: 0.35, grip: (c, H) => stMug2(c, H.x + 95, H.y + 85, 0.95, tr * 0.4, { handle: -1, t }) };
        D.armR = { hand: [160, 370], flex: 0.15, hs: 0.8, curl: [0.4, 0.45, 0.5, 0.5], tcurl: 0.3 };
        M.armL = { hand: [-440, 360], ang: Math.PI - 0.25, hs: 0.8, curl: [0.35, 0.4, 0.45, 0.5], tcurl: 0.3, tang: 0.4 };
        M.armR = { hand: [-60, 380], flex: 0.2, hs: 0.8, curl: [0.4, 0.45, 0.5, 0.5], tcurl: 0.3 };
        stFig(ctx, Object.assign({}, M, { pass: 'body' })); stFig(ctx, Object.assign({}, D, { pass: 'body' }));
        // the table: pale laminate, therapy putty and a peg board
        ctx.fillStyle = ST2_INK; ctx.fillRect(-100, tbl - 8, W + 200, 16); ctx.fillStyle = lg(ctx, 0, tbl, 0, H, [[0, '#e6dccb'], [1, '#b8aa94']]); ctx.fillRect(-100, tbl, W + 200, H - tbl + 100);
        ctx.fillStyle = '#f0a050'; ellipse(ctx, 760, 1180, 70, 34); ctx.fill(); ctx.fillStyle = '#c8b090'; ctx.beginPath(); ctx.roundRect(20, 1160, 200, 120, 12); ctx.fill(); for (let i = 0; i < 4; i++) for (let j = 0; j < 3; j++) { ctx.fillStyle = ['#d84a3a', '#3a8ad8', '#e8c83a', '#3aa86a'][(i + j) % 4]; ellipse(ctx, 50 + i * 46, 1185 + j * 34, 11, 11); ctx.fill(); }
        stFig(ctx, Object.assign({}, M, { pass: 'arms' })); stFig(ctx, Object.assign({}, D, { pass: 'arms' }));
    });
    bd2Light(ctx, '#8a8070', [{ x: 300, y: 200, r: 1600, c: '#fff2dc', k: 0.8 }]);
}, { post: { grade: ST_GR.rehab, vig: 0.75 }, name: 'R1 rehab table' });

// ---------------------------------------------------------------- 43.125 - 45.0 · R2 ECU: his fingers tremble round the
// mug; her hand slides under his and steadies it; the mug rattles, then settles
shot(BB(22, 4), B_(24), (ctx, lt, t, dur) => {
    const cam = stCam([[0, { z: 1.0, x: 0, y: 0 }], [dur, { z: 1.08, x: 20, y: 10 }]], lt, t, 0);
    soft(ctx, 'r2bg', 7, x => layer(x, cam, 0.5, () => { x.save(); x.translate(-200, 100); x.scale(1.4, 1.4); stRehabBack(x, t, { barsX: 860 }); x.restore(); }));
    const steady = smooth(span(t, 43.9, 44.6)), tr = (1 - 0.75 * steady) * (0.07 * Math.sin(t * 47) + 0.05 * Math.sin(t * 29));
    layer(ctx, cam, 1, () => {
        ctx.save(); ctx.translate(0, -380);
        ctx.fillStyle = lg(ctx, 0, 1180, 0, H + 400, [[0, '#e6dccb'], [1, '#a89a84']]); ctx.fillRect(-300, 1180, W + 600, H + 800);
        const mx = 640 + 6 * tr * 40, my = 1640;
        ctx.fillStyle = 'rgba(60,40,20,0.3)'; ellipse(ctx, mx + 20, my + 6, 200, 30); ctx.fill();
        // her hand comes in under his wrist from the lower right
        const w = easeOut(span(t, 43.3, 43.9), 2.2);
        stMug2(ctx, mx, my - 4 * Math.abs(tr) * 30, 2.2, tr * 0.25, { handle: -1, t, steam: 0.3 });
        if (w > 0) { stSleeveECU(ctx, 1500, 1900, lerp(1200, 330, w) + 120, lerp(1800, 1540, w) + 40, 120, 72, '#c08a2c', ST_LT.rehabL);
            stHandECU(ctx, lerp(1200, 330, w), lerp(1800, 1540, w), Math.PI + 0.12, 1.9, WIFE.skin, { curl: [0.35, 0.32, 0.36, 0.42], tcurl: 0.3, tang: 0.4, spread: 0.02, nails: true }); }
        stSleeveECU(ctx, -280, 1260, 200, 1440 - 20 * w, 125, 85, DAVID2.knit, ST_LT.rehab);
        stHandECU(ctx, 260, 1460 - 20 * w, 0.08 + tr, 2.15, DAVID2.skin, { curl: [0.85 + tr * 3, 0.9 - tr * 2, 0.95 + tr * 2, 1.0], tcurl: 0.4, tang: 0.35, spread: 0.02, nails: true });
        ctx.restore();
    });
    bd2Light(ctx, '#8a8070', [{ x: 600, y: 500, r: 1500, c: '#fff2dc', k: 0.8 }]);
}, { post: { grade: ST_GR.rehab, vig: 0.85 }, name: 'R2 the trembling hand' });
