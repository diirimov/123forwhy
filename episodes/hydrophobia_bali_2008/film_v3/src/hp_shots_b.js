// ============================================================================
// PART B · 16.522 – 30.435 s : months pass; the virus climbs the nerves to the brain; fever, fear, confusion.
// Music: BUILD on the gong 16.522 (drops' own ostinato), angsel 19.348, kendang drive 20.0, second tune +
// kempur 23.478, angsel 26.304, riser 29.130, fill 29.565.
// ============================================================================
'use strict';
// ---------------------------------------------------------------- 16.522 – 18.261  time-lapse: the rice terraces, sun racing across the sky
shot(16.522, 18.261, (ctx, tl, t) => {
    const u = span(t, 16.522, 18.261);
    const c = hpCam([[0, { x: 0, y: 0, z: 1.04 }], [1.739, { x: 0, y: -40, z: 1.0 }]], tl, t, { drift: 2 });
    // the day runs out in one bar: day -> dusk -> night (sky blends)
    L(ctx, c, 0.1, () => {
        hpSky(ctx, t * 6, 'day', { y0: -300, y1: 900, clouds: 8, seed: 21, sun: [lerp(-100, 1180, u), 500 - Math.sin(u * Math.PI) * 300, 50] });
        ctx.globalAlpha = clamp((u - 0.45) * 2.2); hpSky(ctx, t * 6, 'dusk', { y0: -300, y1: 900, clouds: 0, sun: [lerp(-100, 1180, u), 500 - Math.sin(u * Math.PI) * 300, 50] });
        ctx.globalAlpha = clamp((u - 0.8) * 5); hpSky(ctx, t, 'night', { y0: -300, y1: 900, clouds: 0, moon: [300, 300, 40] }); ctx.globalAlpha = 1;
    });
    const dayK = 1 - clamp((u - 0.45) * 1.8);
    L(ctx, c, 0.25, () => { hpAgung(ctx, 700, 860, 0.7, col(mix('#4a6a7a', '#2a1a3a', 1 - dayK))); hpTreeLine(ctx, -400, 1500, 900, 100, col(mix('#2a4a2a', '#140c18', 1 - dayK)), 14); hpPalm(ctx, 200, 900, 0.5, t, 61, { c: col(mix('#1a3020', '#0c0812', 1 - dayK)) }); hpPalm(ctx, 900, 920, 0.45, t, 62, { c: col(mix('#1a3020', '#0c0812', 1 - dayK)) }); });
    L(ctx, c, 0.6, () => {
        hpTerraces(ctx, t, 900, 1950, { n: 9, water0: col(mix('#8ab0c8', '#3a2a4a', 1 - dayK)), water1: col(mix('#a8c8d8', '#5a3a5a', 1 - dayK)), bank: col(mix('#4a3a20', '#140c0c', 1 - dayK)), riceCol: col(mix('#6a9a3a', '#2a3a1a', 1 - dayK)) });
        // the drops' ostinato rings the terrace water
        for (const e of waterEvents(t - 1.2, t + 0.01, ['drip'])) hpRipple(ctx, 120 + hash(e.t * 3) * 840, 1100 + hash(e.t * 5) * 600, t, e.t, 90, 0.25, 2, 0.6);
    });
    // farmers: fast time-lapse figures bending to plant (one bend per beat), cloud shadows sweep across
    L(ctx, c, 0.9, () => {
        [[300, 1500, 360, 1], [620, 1420, 300, 2], [820, 1640, 420, 3]].forEach(([x, y, h, sd], i) => {
            const bend = 0.5 + 0.5 * Math.sin((t / BEAT) * Math.PI + i);
            ctx.save(); ctx.translate(x + Math.sin(t * 3 + i) * 40, y); ctx.rotate(0.35 * bend * (i % 2 ? 1 : -1)); ctx.translate(-x, -y);
            hpVillager(ctx, x + Math.sin(t * 3 + i) * 40, y, h, t, { male: i !== 1, top: ['#e6dcc6', '#c86a3a', '#9ab0c8'][i], sarong: HP_SARONG[i], udeng: i === 0 ? '#e8e2d2' : null, carry: false, pattern: true, rigFace: false, lit: dayK > 0.5 ? null : '#ffb070' });
            ctx.restore();
        });
        ctx.save(); ctx.globalCompositeOperation = 'multiply'; ctx.fillStyle = 'rgba(80,90,110,0.35)'; const cx = ((t * 900) % 2400) - 600; ellipse(ctx, cx, 1400, 500, 160); ctx.fill(); ctx.restore();
    });
    hpCutFlash(ctx, tl, '255,250,230', 0.5);
}, { post: { grade: 'rgba(90,80,60,0.12)', vig: 0.75 } });

// ---------------------------------------------------------------- 18.261 – 20.000  night after night: the family at the lamp; the calendar flips on the kicks; ANGSEL: he rubs the old bite
const HP_MONTHS = ['JULI', 'AGUSTUS', 'SEPTEMBER', 'OKTOBER', 'NOVEMBER'];
shot(18.261, 20.0, (ctx, tl, t) => {
    const c = hpCam([[0, { x: 0, y: 0, z: 1.0 }], [1.739, { x: 20, y: 0, z: 1.07 }]], tl, t, { drift: 2 });
    setRoom(ctx, t, c, { lampX: 540, lampY: 1250, winX: 860, winY: 420, table: true });
    // the calendar on the wall: a page per kick (Indonesian month names, 2008)
    L(ctx, c, 0.7, () => {
        const n = clamp(countEv('kick', 18.2, t), 0, HP_MONTHS.length - 1), flip = decayFrom('kick', t, 0.08);
        ctx.save(); ctx.translate(250, 330); ctx.rotate(-0.03);
        ctx.fillStyle = '#e8e0cc'; ctx.fillRect(-120, -100, 240, 260); ctx.fillStyle = '#b8302a'; ctx.fillRect(-120, -100, 240, 64);
        ctx.fillStyle = '#fff'; ctx.font = '800 36px Inter'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(HP_MONTHS[n], 0, -68);
        ctx.fillStyle = '#2a1a14'; ctx.font = '800 40px Inter'; ctx.fillText('2008', 0, -10);
        ctx.fillStyle = 'rgba(60,40,30,0.5)'; for (let r = 0; r < 4; r++) for (let k = 0; k < 7; k++) ctx.fillRect(-100 + k * 29, 30 + r * 30, 18, 14);
        if (flip > 0.05) { ctx.fillStyle = `rgba(232,224,204,${flip})`; ctx.beginPath(); ctx.moveTo(-120, -36); ctx.lineTo(120, -36); ctx.lineTo(120 - 200 * (1 - flip), -36 - 240 * (1 - flip)); ctx.lineTo(-120, -36 - 120 * (1 - flip)); ctx.fill(); }
        ctx.restore();
    });
    L(ctx, c, 1.0, () => {
        const rub = pulses([19.348, 19.674], t, 0.25, 0.04), aware = span(t, 19.3, 19.5);
        face(ctx, 250, 900, 0.95, HP.wife, { lookX: 0.6, smile: 0.35 * (1 - aware), browIn: 0.4 * aware, blink: blinkAt(t, 3) }, HL.lampR, t);
        face(ctx, 820, 860, 1.05, Object.assign({}, HP.made), { lookX: -0.4 + 0.6 * aware, lookY: 0.7 * aware, smile: 0.3 * (1 - aware), browIn: 0.6 * aware, squint: 0.3 * rub, pitch: 0.3 * aware, blink: blinkAt(t, 7) }, HL.lamp, t);
        face(ctx, 540, 1330, 0.5, HP.girl, { lookX: -0.3 + Math.sin(t * 2) * 0.3, smile: 0.5, blink: blinkAt(t, 11) }, HL.lamp, t, { bust: true });
        // a bowl of rice and water cups on the mat between them
        ctx.fillStyle = '#2a1a10'; ctx.fillRect(-100, 1560, W + 200, 400); ctx.fillStyle = '#e8e4dc'; ellipse(ctx, 540, 1640, 120, 30); ctx.fill(); ctx.fillStyle = '#f6f2ea'; ellipse(ctx, 540, 1625, 100, 40); ctx.fill();
        hpGlass(ctx, 360, 1700, 70, 110, { level: 0.6, t, lx: -1 }); hpGlass(ctx, 720, 1700, 70, 110, { level: 0.6, t, lx: -1 });
        // he scratches his calf: his hand drops out of frame on the angsel accents
    });
}, { post: { grade: 'rgba(130,70,30,0.15)', vig: 0.9 } });

// ---------------------------------------------------------------- 20.000 – 21.739  inside: the virus travels up the nerve (one jump per kick; sparks on the kotekan)
function nerveField(ctx, t, o = {}) {
    // dark tissue: muscle fibres, soft cells, a vessel; all in deep red
    ctx.fillStyle = vgr(ctx, -200, 2100, [[0, '#1a0408'], [0.5, '#2a0810'], [1, '#12030a']]); ctx.fillRect(-400, -400, W + 800, H + 800);
    const r = rngFrom(5); ctx.strokeStyle = 'rgba(120,30,40,0.35)'; ctx.lineWidth = 10;
    for (let k = 0; k < 26; k++) { const x0 = -200 + r() * 1500; ctx.beginPath(); ctx.moveTo(x0, -300); ctx.bezierCurveTo(x0 + 80, 500, x0 - 120, 1200, x0 + 40, 2300); ctx.stroke(); }
    for (let k = 0; k < 40; k++) { const x = r() * W, y = ((r() * H + t * 40) % (H + 200)) - 100; ctx.fillStyle = `rgba(150,40,60,${0.15 + r() * 0.2})`; ellipse(ctx, x, y, 20 + r() * 40, 14 + r() * 20); ctx.fill(); }
}
function nervePath(u, t) { return [540 + Math.sin(u * 7 + 1) * 200 + Math.sin(u * 17) * 30, lerp(2100, -200, u)]; }
function virion(ctx, x, y, s, rot, a = 1) {           // rabies lyssavirus: a bullet with spikes
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s); ctx.globalAlpha *= a;
    glow(ctx, 0, 0, 60, '#ff3a3a', 0.4);
    ctx.fillStyle = lg(ctx, -14, 0, 14, 0, [[0, '#7a0a14'], [0.5, '#ff5a4a'], [1, '#7a0a14']]);
    ctx.beginPath(); ctx.moveTo(-14, 26); ctx.lineTo(-14, -10); ctx.arc(0, -10, 14, Math.PI, 0); ctx.lineTo(14, 26); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = '#ffb0a0'; ctx.lineWidth = 2; for (let k = 0; k < 9; k++) { const a = Math.PI + k * Math.PI / 8; ctx.beginPath(); ctx.moveTo(Math.cos(a) * 14, -10 + Math.sin(a) * 14); ctx.lineTo(Math.cos(a) * 20, -10 + Math.sin(a) * 20); ctx.stroke(); }
    for (const sd of [-1, 1]) for (let k = 0; k < 4; k++) { ctx.beginPath(); ctx.moveTo(sd * 14, -6 + k * 9); ctx.lineTo(sd * 20, -6 + k * 9); ctx.stroke(); }
    ctx.restore();
}
shot(20.0, 21.739, (ctx, tl, t) => {
    const c = hpCam([[0, { x: 0, y: 200, z: 1.15 }], [1.739, { x: 0, y: -100, z: 1.05 }]], tl, t, { drift: 4, kick: 0.012 });
    L(ctx, c, 0.6, () => nerveField(ctx, t));
    L(ctx, c, 1.0, () => {
        // the nerve: a glowing fibre with myelin beads
        ctx.lineCap = 'round';
        for (const [lw, cl] of [[70, 'rgba(255,200,150,0.12)'], [36, 'rgba(255,220,180,0.5)'], [14, 'rgba(255,245,220,0.9)']]) { ctx.strokeStyle = cl; ctx.lineWidth = lw; ctx.beginPath(); for (let k = 0; k <= 60; k++) { const [x, y] = nervePath(k / 60, t); k ? ctx.lineTo(x, y) : ctx.moveTo(x, y); } ctx.stroke(); }
        for (let k = 0; k < 22; k++) { const [x, y] = nervePath(k / 22 + 0.02, t); ctx.fillStyle = 'rgba(255,230,200,0.45)'; ellipse(ctx, x, y, 30, 44); ctx.fill(); }
        // the infection front advances one step per kick (eased), virions crowd behind it
        const nk = countEv('kick', 19.95, t), frac = 1 - decayFrom('kick', t, 0.08);
        const front = clamp(0.08 + (nk - 1 + easeOut(frac, 3)) * 0.12, 0, 1.1);
        ctx.strokeStyle = 'rgba(255,40,40,0.75)'; ctx.lineWidth = 22; ctx.beginPath(); for (let k = 0; k <= 60; k++) { const u = k / 60 * front; const [x, y] = nervePath(u, t); k ? ctx.lineTo(x, y) : ctx.moveTo(x, y); } ctx.stroke();
        for (let k = 0; k < 16; k++) { const u = front - k * 0.035; if (u < 0) break; const [x, y] = nervePath(u, t); const [x2, y2] = nervePath(u + 0.01, t); virion(ctx, x + Math.sin(k * 3 + t * 5) * 18, y, 1.3 - k * 0.04, Math.atan2(y2 - y, x2 - x) + Math.PI / 2, 1 - k * 0.04); }
        // sparks on the kotekan 16ths along the infected part
        for (const e of evsIn('kotekan', t - 0.2, t + 0.01)) { const u = hash(e.t * 13) * front; const [x, y] = nervePath(u, t); glow(ctx, x, y, 40, '#ffd0a0', 0.6 * Math.exp(-(t - e.t) / 0.08)); }
    });
    hpCutFlash(ctx, tl, '255,60,40', 0.5, 0.2);
}, { post: { grade: 'rgba(140,20,30,0.2)', vig: 0.95 } });

// ---------------------------------------------------------------- 21.739 – 23.478  the X-ray: the red line climbs the leg, the spine, the neck
function xrayBody(ctx, cx, top, s, t) {
    ctx.save(); ctx.translate(cx, top); ctx.scale(s, s);
    ctx.strokeStyle = 'rgba(140,220,255,0.55)'; ctx.lineWidth = 4; ctx.fillStyle = 'rgba(80,160,220,0.08)';
    // body outline
    ctx.beginPath(); ctx.ellipse(0, 0, 80, 100, 0, 0, TAU); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-30, 96); ctx.lineTo(-34, 150); ctx.quadraticCurveTo(-170, 160, -190, 230); ctx.lineTo(-210, 620); ctx.lineTo(-180, 620); ctx.lineTo(-150, 330); ctx.lineTo(-140, 640); ctx.lineTo(-120, 1180); ctx.lineTo(-30, 1180); ctx.lineTo(-10, 720); ctx.lineTo(10, 720); ctx.lineTo(30, 1180); ctx.lineTo(120, 1180); ctx.lineTo(140, 640); ctx.lineTo(150, 330); ctx.lineTo(180, 620); ctx.lineTo(210, 620); ctx.lineTo(190, 230); ctx.quadraticCurveTo(170, 160, 34, 150); ctx.lineTo(30, 96); ctx.closePath(); ctx.fill(); ctx.stroke();
    // skeleton: skull, spine, ribs, pelvis, leg bones
    ctx.strokeStyle = 'rgba(220,245,255,0.7)'; ctx.lineWidth = 6;
    ctx.beginPath(); ctx.ellipse(0, -10, 58, 72, 0, 0, TAU); ctx.stroke();
    for (let k = 0; k < 22; k++) { ctx.fillStyle = 'rgba(220,245,255,0.6)'; ctx.fillRect(-9, 100 + k * 24, 18, 16); }
    for (let k = 0; k < 7; k++) for (const sd of [-1, 1]) { ctx.beginPath(); ctx.moveTo(0, 190 + k * 30); ctx.quadraticCurveTo(sd * 130, 170 + k * 34, sd * 110, 230 + k * 36); ctx.stroke(); }
    ctx.beginPath(); ctx.moveTo(-110, 660); ctx.quadraticCurveTo(0, 760, 110, 660); ctx.quadraticCurveTo(0, 620, -110, 660); ctx.stroke();
    for (const sd of [-1, 1]) { ctx.beginPath(); ctx.moveTo(sd * 70, 700); ctx.lineTo(sd * 76, 930); ctx.lineTo(sd * 78, 1160); ctx.stroke(); }
    ctx.restore();
}
shot(21.739, 23.478, (ctx, tl, t) => {
    const c = hpCam([[0, { x: 60, y: 320, z: 1.5 }], [1.739, { x: 0, y: -380, z: 1.55 }, (u) => easeInOut(u, 2)]], tl, t, { drift: 3, kick: 0.01 });
    fill(ctx, '#03070e');
    L(ctx, c, 1.0, () => {
        // scan lines + grid
        ctx.strokeStyle = 'rgba(80,160,220,0.08)'; ctx.lineWidth = 2; for (let y = -400; y < 2400; y += 40) { ctx.beginPath(); ctx.moveTo(-400, y); ctx.lineTo(1500, y); ctx.stroke(); }
        xrayBody(ctx, 540, 380, 1.15, t);
        // the infection path: right calf (bite) -> thigh -> spine -> neck -> brain, one step per kick
        const P0 = [[620, 1590], [632, 1250], [626, 1220], [600, 1170], [552, 1150], [540, 1000], [540, 800], [540, 600], [540, 480], [540, 400], [540, 360]];
        const nk = countEv('kick', 21.7, t), k2 = (nk - 1 + easeOut(1 - decayFrom('kick', t, 0.07), 3)) / 8, n = P0.length - 1;
        const prog = clamp(k2) * n;
        ctx.lineCap = 'round'; ctx.lineJoin = 'round';
        for (const [lw, cl] of [[40, 'rgba(255,40,30,0.18)'], [16, 'rgba(255,70,50,0.8)'], [5, 'rgba(255,220,200,1)']]) {
            ctx.strokeStyle = cl; ctx.lineWidth = lw; ctx.beginPath(); ctx.moveTo(...P0[0]);
            for (let i = 1; i <= Math.floor(prog); i++) ctx.lineTo(...P0[i]);
            const i0 = Math.floor(prog), f = prog - i0; if (i0 < n) ctx.lineTo(lerp(P0[i0][0], P0[i0 + 1][0], f), lerp(P0[i0][1], P0[i0 + 1][1], f)); ctx.stroke();
        }
        const i0 = Math.min(n - 1, Math.floor(prog)), f = prog - i0, hx = lerp(P0[i0][0], P0[i0 + 1][0], f), hy = lerp(P0[i0][1], P0[i0 + 1][1], f);
        glow(ctx, hx, hy, 120, '#ff3020', 0.8); virion(ctx, hx, hy, 1.4, 0, 1);
        glow(ctx, 620, 1590, 90, '#ff3020', 0.6 + 0.3 * Math.sin(t * 8));
    });
    hpCutFlash(ctx, tl, '120,200,255', 0.5, 0.15);
}, { post: { grade: 'rgba(30,70,140,0.2)', vig: 0.9 } });

// ---------------------------------------------------------------- 23.478 – 25.217  KEMPUR: it reaches the brain; red veins spread on the second tune's notes
function hpBrain(ctx, x, y, s, t, inf) {
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    const base = col(mix('#e8a8a8', '#c02030', inf));
    ctx.fillStyle = rg(ctx, -60, -80, 20, 380, [[0, col(mix('#ffd8d0', '#ff6050', inf))], [0.7, base], [1, col(mix('#8a4a5a', '#4a0810', inf))]]);
    ctx.beginPath(); ctx.moveTo(-320, 40); ctx.bezierCurveTo(-360, -200, -150, -300, 20, -290); ctx.bezierCurveTo(220, -290, 360, -160, 330, 30); ctx.bezierCurveTo(320, 140, 220, 170, 120, 150); ctx.bezierCurveTo(60, 220, -60, 200, -120, 160); ctx.bezierCurveTo(-240, 190, -320, 140, -320, 40); ctx.closePath(); ctx.fill();
    // gyri
    ctx.strokeStyle = col(mix('#a86070', '#5a0812', inf), 0.8); ctx.lineWidth = 7; ctx.lineCap = 'round'; const r = rngFrom(3);
    for (let k = 0; k < 26; k++) { const x0 = -280 + r() * 560, y0 = -240 + r() * 360; ctx.beginPath(); ctx.moveTo(x0, y0); ctx.bezierCurveTo(x0 + 40, y0 - 40, x0 + 60, y0 + 40, x0 + 100, y0 + (r() - 0.5) * 60); ctx.stroke(); }
    // cerebellum + brain stem
    ctx.fillStyle = col(mix('#d89098', '#a01828', inf)); ctx.beginPath(); ctx.ellipse(170, 150, 110, 70, 0.2, 0, TAU); ctx.fill();
    ctx.fillStyle = col(mix('#e8b0b0', '#b02030', inf)); ctx.beginPath(); ctx.moveTo(40, 140); ctx.lineTo(90, 140); ctx.lineTo(80, 380); ctx.lineTo(50, 380); ctx.closePath(); ctx.fill();
    ctx.restore();
}
shot(23.478, 25.217, (ctx, tl, t) => {
    const inf = easeOut(span(t, 23.478, 24.9), 1.5);
    const c = hpCam([[0, { x: 0, y: 60, z: 1.0 }], [1.739, { x: 0, y: 0, z: 1.18 }]], tl, t, { drift: 3, kick: 0.014, punch: 0.06 });
    fill(ctx, '#0a0206');
    L(ctx, c, 0.5, () => { for (let k = 0; k < 6; k++) { const rr = ((t * 200 + k * 200) % 1200); ctx.strokeStyle = `rgba(255,40,40,${0.25 * (1 - rr / 1200)})`; ctx.lineWidth = 6; ctx.beginPath(); ctx.arc(540, 760, rr, 0, TAU); ctx.stroke(); } });
    L(ctx, c, 1.0, () => {
        const beat = decayFrom('kick', t, 0.12), sc = 1.35 * (1 + 0.025 * beat);
        hpBrain(ctx, 540, 740, sc, t, inf);
        // veins branching out from the brain stem, one branch per melody note
        const notes = evsIn('melody', 23.4, t + 0.01);
        ctx.save(); ctx.translate(540, 740); ctx.scale(sc, sc); ctx.lineCap = 'round';
        notes.forEach((e, i) => { const r = rngFrom(i * 7 + 1), g = easeOut(clamp((t - e.t) / 0.4), 2); let x = 70, y = 160, a = -Math.PI / 2 - 0.9 + r() * 1.8; ctx.strokeStyle = 'rgba(120,0,10,0.85)'; ctx.lineWidth = 7; ctx.beginPath(); ctx.moveTo(x, y); for (let k = 0; k < 8 * g; k++) { a += (r() - 0.5) * 0.9; x += Math.cos(a) * 40; y += Math.sin(a) * 40; ctx.lineTo(x, y); } ctx.stroke(); glow(ctx, x, y, 30, '#ff2a1a', 0.5 * Math.exp(-(t - e.t) / 0.3)); });
        ctx.restore();
        glow(ctx, 610, 960, 240, '#ff2a1a', 0.5 * (0.6 + 0.4 * beat));
    });
    impactBloom(ctx, t, 23.478, '#ff4030', 0.4, 0.4);
}, { post: { grade: 'rgba(160,20,30,0.24)', vig: 1.0 } });

// ---------------------------------------------------------------- 25.217 – 26.957  FEVER: in bed at night, soaked; he turns his head on the beats; ANGSEL — he jolts up
shot(25.217, 26.957, (ctx, tl, t) => {
    const jolt = easeOut(span(t, 26.304, 26.5), 3), j2 = pulses([26.304, 26.63], t, 0.12, 0.02);
    const c = hpCam([[0, { x: 0, y: 0, z: 1.0 }], [1.739, { x: 0, y: -30, z: 1.08 }]], tl, t, { drift: 3, impact: 0.04 });
    setRoom(ctx, t, { x: c.x, y: c.y - 120, z: c.z, r: 0 }, { lampX: 160, lampY: 1100, winX: 800, winY: 360 });
    L(ctx, c, 1.0, () => {
        hpBed(ctx, 600, 1640, 1.5, { sheet: true });
        const P = hpSick(0.7), tossK = Math.sin((t / BEAT) * Math.PI) * 0.35;
        if (jolt < 0.01) { ctx.fillStyle = '#e8dcc4'; ellipse(ctx, 560, 900, 420, 190); ctx.fill(); ctx.fillStyle = 'rgba(0,0,0,0.25)'; ellipse(ctx, 560, 960, 380, 120); ctx.fill();
            face(ctx, 560, 820, 1.15, P, { browIn: 1, browUp: 0.4, squint: 0.4, jaw: 0.2 + 0.1 * Math.sin(t * 7), sweat: 1, yaw: tossK, roll: -0.35 + tossK * 0.4, breath: Math.sin(t * 8), blink: 0.3, lookX: tossK }, HL.fever, t);
            ctx.fillStyle = hpPat(ctx, 'batik', 1.8); ctx.beginPath(); ctx.moveTo(-100, 1250); ctx.quadraticCurveTo(540, 1150 - 20 * Math.sin(t * 8), 1180, 1260); ctx.lineTo(1180, 2000); ctx.lineTo(-100, 2000); ctx.closePath(); ctx.fill(); }
        else face(ctx, 600 - 40 * jolt, lerp(1350, 820, jolt), 1.2, P, { browIn: 1, browUp: 1, wide: 1, open: 1.3, jaw: 0.4, sweat: 1, spasm: 0.5, shoulders: j2, pitch: -0.3 * j2, flare: 0.4 }, HL.fever, t);
        // heat shimmer rising
        for (let k = 0; k < 10; k++) { const y = ((t * 220 + k * 190) % 1300) + 300; ctx.strokeStyle = 'rgba(255,170,90,0.08)'; ctx.lineWidth = 30; ctx.beginPath(); ctx.moveTo(200 + k * 70, y); ctx.quadraticCurveTo(260 + k * 70, y - 60, 220 + k * 70, y - 120); ctx.stroke(); }
    });
    hpWarp(ctx, t, 0.4 + 0.4 * decayFrom('kick', t, 0.2), 0.01, 10, 4);
    if (jolt > 0) impactBloom(ctx, t, 26.304, '#ffb060', 0.35, 0.25);
}, { post: { grade: 'rgba(170,70,20,0.22)', vig: 0.95 } });

// ---------------------------------------------------------------- 26.957 – 28.696  FEAR / CONFUSION: his face swims in hot light; eyes dart on the claps
shot(26.957, 28.696, (ctx, tl, t) => {
    const c = hpCam([[0, { x: 0, y: 0, z: 1.05 }], [1.739, { x: 0, y: 30, z: 1.25 }]], tl, t, { drift: 6, kick: 0.012 });
    setRoom(ctx, t, { x: c.x * 0.5, y: c.y - 200, z: 1.3, r: Math.sin(t * 1.5) * 0.03 }, { lampX: 200, lampY: 1100 }); hpBlurAll(ctx, 12);
    // the lamp's halo pulses on the beat, behind his head
    glow(ctx, 260, 560, 520 * (1 + 0.15 * decayFrom('kick', t, 0.15)), '#ffb060', 0.5);
    L(ctx, c, 1.0, () => {
        const dart = Math.sin(countEv('clap', 26.9, t) * 2.3) * 0.7, tr = tremor(t, 1.2, 4);
        face(ctx, 560 + tr.x, 720 + tr.y, 1.5, hpSick(0.8), { browIn: 1, browUp: 0.7, wide: 0.7, open: 1.15, lookX: dart, lookY: -0.1, sweat: 1, jaw: 0.25, flare: 0.3, roll: Math.sin(t * 1.3) * 0.08, breath: Math.sin(t * 9) * 0.6, spasm: 0.3, tear: 0.3 }, HL.fever, t);
    });
    hpWarp(ctx, t, 0.9, 0.008, 18, 3.5); hpDouble(ctx, 0.5 + 0.5 * decayFrom('clap', t, 0.2), 16, 0, 0.3);
}, { post: { grade: 'rgba(180,80,20,0.24)', vig: 1.0 } });

// ---------------------------------------------------------------- 28.696 – 30.435  his POV: the room doubles; his wife at the door, twice; the riser spins it (29.13), the fill drops us into the dark
shot(28.696, 30.435, (ctx, tl, t) => {
    const spin = easeIn(span(t, 29.13, 30.435), 2.5);
    const c = hpCam([[0, { x: 0, y: 0, z: 1.0 }], [1.739, { x: 0, y: 0, z: 1.25 }]], tl, t, { drift: 8 }); c.r = spin * 0.9 + Math.sin(t * 2) * 0.04;
    setRoom(ctx, t, c, { lampX: 220, lampY: 1250, winX: 820, winY: 420 });
    L(ctx, c, 0.9, () => {
        // the doorway with his wife, a worried silhouette lit by the lamp
        ctx.fillStyle = '#0a0604'; ctx.fillRect(400, 500, 300, 820);
        face(ctx, 550, 820, 0.7, HP.wife, { browIn: 0.9, browUp: 0.6, lookX: 0.1, lookY: 0.2, blink: blinkAt(t, 9) }, HL.lamp, t);
    });
    hpDouble(ctx, 0.6 + 0.4 * spin, 60 + 80 * Math.sin(t * 2), 10, 0.45); hpWarp(ctx, t, 0.6 + spin, 0.006, 26, 5);
    hpBlurAll(ctx, 3 + 14 * spin);
    flash(ctx, 0.6 * easeIn(span(t, 30.2, 30.435), 2), '0,0,0');
}, { post: { grade: 'rgba(150,70,40,0.2)', vig: 1.0 } });
