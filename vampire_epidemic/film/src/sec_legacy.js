// ============================================================================
// LEGACY & FINALE (bars 28-35, 50.15-62.69 s)
//  50.15  the surgeon's report "Visum et Repertum": three wax seals stamp on the 3+3+2 hits; 51.05 a gust lifts the pages
//  51.94  finale: the Europe map, the red stain spreading from Medveđa, camera pulling back
//  53.73  printing presses slam out "VAMPYRI" broadsheets
//  54.63  all of Europe stained, pamphlets swirling
//  55.52  a Viennese salon reads the news in terror; 56.42 city street: garlic on the shutters, people point at the sky
//  57.31  the giant vampire rises behind the church... 58.88 FREEZE: its eyes ignite
//  59.10  the finale tableau: cape spread over the village, bats, chaos  ("AND EUROPE NEVER FORGOT")
//  60.90  low angle on the giant  ("THE VAMPIRE PANIC")
// ============================================================================
'use strict';
const GENT = { name: 'Gent', costume: 'townman', male: true, h: 1.02, hair: 'grey', hat: 'none', coat: '#4a1a3a', facing: '#2a0e22', legCol: '#e8e0cc', shoeCol: '#0e0a08', cloth: '#4a1a3a', button: '#d9b25c',
    face: { w: 0.98, jaw: 0.6, chin: 1.05, cheek: 1.0, eye: 1.05, eyeSp: 1.0, tilt: -0.1, lid: 0.3, brow: 1.2, arch: 0.8, nose: 1.15, noseW: 1.0, hook: 0.5, mouthW: 0.95, lip: 0.8, age: 0.5, freckle: 0, skin: '#ecd0bc', iris: '#3c4a5a' } };
const LADY = { name: 'Lady', costume: 'townwoman', male: false, h: 0.95, cloth: '#2a3a5a', scarf: '#e8dcc8', scarfDots: '#c8a060',
    face: { w: 0.94, jaw: 0.1, chin: 0.98, cheek: 1.1, eye: 1.2, eyeSp: 1.0, tilt: 0.1, lid: 0.1, brow: 0.8, arch: 1.2, nose: 0.9, noseW: 0.9, hook: 0.05, mouthW: 0.92, lip: 1.15, age: 0.1, freckle: 0, skin: '#f2d8c4', iris: '#5c7a46' } };
const SEALS = [50.149, 50.49, 50.82], GUST = 51.05;
// ---- S34 the report and its seals (50.149 - 51.940)
function reportPage(ctx, x, y, s, rot, t, o = {}) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
    ctx.fillStyle = 'rgba(0,0,0,0.4)'; ctx.fillRect(-300, -380, 620, 780);
    const g = ctx.createLinearGradient(-320, -400, 320, 400); g.addColorStop(0, '#efdfb8'); g.addColorStop(1, '#cdb688'); ctx.fillStyle = g; ctx.fillRect(-320, -400, 620, 780);
    ctx.strokeStyle = 'rgba(90,60,30,0.6)'; ctx.lineWidth = 3; ctx.strokeRect(-300, -380, 580, 740);
    ctx.fillStyle = '#2a1608'; ctx.textAlign = 'center'; ctx.font = '700 46px Cinzel'; ctx.fillText(o.title || 'VISUM ET REPERTUM', -10, -300);
    ctx.font = 'italic 600 30px "Cormorant Garamond"'; ctx.fillText(o.sub || 'Medvegia in Servia · 7 Jan. 1732', -10, -250);
    // handwritten lines appearing (ink k 0..1)
    const k = o.ink ?? 1; ctx.strokeStyle = 'rgba(40,20,10,0.75)'; ctx.lineWidth = 3;
    for (let i = 0; i < 16; i++) { const L = 480 - (i % 4) * 50 - (i === 15 ? 200 : 0), vis = clamp(k * 16 - i); if (vis <= 0) continue; ctx.beginPath(); const y0 = -190 + i * 30;
        for (let x0 = -270; x0 < -270 + L * vis; x0 += 6) { const yy = y0 + Math.sin(x0 * 0.35 + i * 3) * 4 + (hash(Math.floor(x0 / 6) + i * 100) - 0.5) * 3; x0 === -270 ? ctx.moveTo(x0, yy) : ctx.lineTo(x0, yy); } ctx.stroke(); }
    // signatures
    ctx.font = 'italic 600 34px "Cormorant Garamond"'; ctx.fillStyle = 'rgba(40,20,10,0.85)'; ctx.textAlign = 'left'; ctx.fillText('Johannes Flückinger', -270, 320);
    (o.seals || []).forEach(([sx, sy, sk], i) => { if (sk <= 0) return; const sc = 1 + 0.6 * (1 - easeOut(clamp(sk), 3));
        ctx.save(); ctx.translate(sx, sy); ctx.scale(sc, sc); ctx.globalAlpha = clamp(sk * 3);
        ctx.fillStyle = '#7a0a10'; ctx.beginPath(); for (let a = 0; a < TAU; a += TAU / 14) { const r = 62 + hash(a * 10 + i) * 12; ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r); } ctx.closePath(); ctx.fill();
        ctx.fillStyle = '#9a1418'; ellipse(ctx, 0, 0, 48, 48); ctx.fill(); ctx.strokeStyle = '#5a0408'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(0, 0, 40, 0, TAU); ctx.stroke();
        ctx.fillStyle = '#5a0408'; batShape(ctx, 0, 2, 1.1, 1.0, 0, '#5a0408'); ctx.fillStyle = 'rgba(255,160,140,0.35)'; ellipse(ctx, -16, -18, 14, 8, -0.5); ctx.fill(); ctx.restore(); });
    ctx.restore();
}
shot(B(28), B(29), (ctx, lt, t) => {
    const sk = SEALS.map(s => t >= s ? span(t, s, s + 0.12) : 0), hk = pulseAt(SEALS, t, 0.1), gust = span(t, GUST, B(29));
    const cam = musicCam({ x: 0, y: 0, z: 1.06 + lt * 0.05 + hk * 0.05 }, t, { shake: 18 });
    scene(ctx, cam, [
        [1.0, () => {
            // dark oak desk by candlelight
            ctx.fillStyle = '#1a0c06'; ctx.fillRect(-300, -300, W + 600, H + 600);
            for (let i = 0; i < 14; i++) { ctx.strokeStyle = `rgba(${i % 2 ? '60,30,14' : '10,4,2'},0.6)`; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(-300, i * 180 + 40); ctx.bezierCurveTo(300, i * 180 + 80, 700, i * 180 - 20, 1400, i * 180 + 60); ctx.stroke(); }
            glow(ctx, 880, 420, 900, '#ffa040', 0.35 * flick(t, 3));
            candleStick(ctx, 900, 560, 1.6, t, 1, gust * 1.2 * Math.sin(t * 9));
            // inkwell and quill
            ctx.fillStyle = '#0a0606'; ellipse(ctx, 180, 470, 70, 40); ctx.fill(); ctx.fillRect(130, 380, 100, 90); ctx.fillStyle = '#2a1a2a'; ellipse(ctx, 180, 380, 50, 18); ctx.fill();
            ctx.save(); ctx.translate(190, 370); ctx.rotate(-0.5); ctx.fillStyle = '#f0ece0'; ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(40, -120, 10, -280); ctx.quadraticCurveTo(-30, -120, 0, 0); ctx.fill(); ctx.restore();
            // the stack: the top page lifts off in the gust
            reportPage(ctx, 540, 1230, 1.5, -0.04, t, { ink: 1 });
            const seals = [[150, 200, sk[0]], [-40, 260, sk[1]], [-200, 200, sk[2]]];
            if (gust <= 0) reportPage(ctx, 540, 1200, 1.5, 0.02, t, { ink: 1, seals });
            else { const u = easeIn(gust, 2); reportPage(ctx, 540 + u * 500, 1200 - u * 1300, 1.5 + u * 0.8, 0.02 + u * 1.4, t, { ink: 1, seals });
                reportPage(ctx, 540 - u * 700, 1230 - u * 900, 1.5 + u * 0.5, -0.04 - u * 1.1, t, { ink: 1, title: 'VAMPYRI' }); }
            // the stamp itself coming down on each hit
            SEALS.forEach((s, i) => { const d = t - s; if (d < -0.15 || d > 0.25) return; const up = d < 0 ? -d / 0.15 : d / 0.25; const [sx, sy] = [540 + seals[i][0] * 1.5, 1200 + seals[i][1] * 1.5];
                ctx.save(); ctx.translate(sx, sy - up * 300); ctx.fillStyle = '#2a1a10'; ctx.fillRect(-26, -260, 52, 200); ctx.fillStyle = '#c8a050'; ctx.beginPath(); ctx.ellipse(0, -60, 80, 30, 0, 0, TAU); ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 4; ctx.stroke(); ctx.restore(); });
            // the surgeon's hand at the edge with the quill
            fig(ctx, VC.surgeon, tt => scared(tt, per(401), { x: -60, y: 2600, s: 1.6, expr: 'stern', light: CANDLE, lookAt: 0.6, shake: 0.2, pose: { yaw: 0.6, pitch: 0.4, armR: arm(260, -60, 1), handR: { ...H_GRIP, prop: 'quill' } } }), t);
        }],
    ]);
    if (gust > 0) { ashFall(ctx, t, 30, 0.4 * gust, 71, '240,220,180'); }
}, { flash: 0.3, post: { grade: 'rgba(110,40,20,0.2)' } });

// ---- the map (finale): Europe stained red from Medveđa
function mapScene(ctx, t, spread, z, fx, fy, o = {}) {
    ctx.fillStyle = '#120806'; ctx.fillRect(0, 0, W, H);
    ctx.save(); ctx.translate(W / 2, H * 0.46); ctx.scale(z, z); ctx.translate(-fx, -fy);
    ctx.fillStyle = 'rgba(0,0,0,0.6)'; ctx.fillRect(14, 18, 1000, GEO.h);
    europeMap(ctx, t, { spread });
    // candle glow on the parchment, red flare on the carillon
    glow(ctx, 860, 120, 500, '#ffa040', 0.18 * flick(t, 2)); glow(ctx, GEO.cities['Medveđa'][0], GEO.cities['Medveđa'][1], 120 + 200 * spread, '#ff1a10', 0.25 + 0.2 * pulse(EVT('beat'), t, 0.1));
    ctx.restore();
    // the desk below the map: candles, the sealed report, a pistol-shaped shadow of a quill
    const dg = ctx.createLinearGradient(0, 1500, 0, H); dg.addColorStop(0, 'rgba(26,12,6,0)'); dg.addColorStop(0.3, '#1a0c06'); dg.addColorStop(1, '#0c0503'); ctx.fillStyle = dg; ctx.fillRect(0, 1500, W, H - 1500);
    candleStick(ctx, 150, 1840, 1.4, t, 1, Math.sin(t * 1.3) * 0.3); candleStick(ctx, 950, 1860, 1.2, t + 2, 1, Math.sin(t * 1.1) * 0.3);
    reportPage(ctx, 560, 1900, 0.6, 0.08, t, { ink: 1, seals: [[150, 200, 1], [-40, 260, 1], [-200, 200, 1]] });
    // pamphlets swirling across the frame
    for (let i = 0; i < (o.pamphlets || 0); i++) { const ph = (t * (0.35 + hash(i) * 0.25) + hash(i * 3.3)) % 1, x = -200 + ph * 1500, y = 200 + hash(i * 7.1) * 1500 + Math.sin(t * 2 + i) * 80;
        pamphlet(ctx, x, y, 0.5 + hash(i * 2.2) * 0.5, Math.sin(t * 1.5 + i) * 0.6, t, ['VAMPYRI', 'BLUTSAUGER', 'VAMPIRES', 'UPIRS'][i % 4], i); }
}
shot(B(29), B(30), (ctx, lt, t) => {
    const u = easeInOut(span(lt, 0, 1.79), 2), m = GEO.cities['Medveđa'];
    const z = lerp(3.4, 1.55, u) * (1 + 0.02 * kickEnv(t)), fx = lerp(m[0], 540, u), fy = lerp(m[1], GEO.h / 2, u);
    mapScene(ctx, t, lerp(0.05, 0.6, easeIn(span(lt, 0, 1.79), 1.4)), z, fx, fy);
    vignette(ctx, 0.7);
}, { flash: 0.7, flashCol: '255,200,190', post: { grade: 'rgba(90,30,10,0.16)' } });
// ---- S35b the printing presses (53.731 - 54.627)
shot(B(30), BT(30, 2), (ctx, lt, t) => {
    const beats = beatsIn(B(30), BT(30, 2)), hk = pulseAt(beats, t, 0.1), press = accentList(beats, t, { antic: 0.12, decay: 0.08, dip: 1, wob: 0 });
    const cam = musicCam({ x: 0, y: 0, z: 1.04 + hk * 0.04 }, t, { shake: 20 });
    scene(ctx, cam, [
        [1, () => {
            ctx.fillStyle = '#140a06'; ctx.fillRect(-300, -300, W + 600, H + 600); glow(ctx, 540, 700, 1000, '#ff9a40', 0.25 * flick(t, 5));
            // the wooden press frame and the platen slamming down
            ctx.fillStyle = '#2a160a'; ctx.fillRect(140, 100, 90, 1500); ctx.fillRect(850, 100, 90, 1500); ctx.fillRect(100, 60, 880, 110); ctx.fillRect(100, 1500, 880, 140);
            ctx.strokeStyle = 'rgba(255,170,90,0.3)'; ctx.lineWidth = 4; ctx.strokeRect(140, 100, 90, 1500); ctx.strokeRect(850, 100, 90, 1500);
            ctx.fillStyle = '#4a4440'; ctx.fillRect(520, 170, 40, 260 + clamp(press) * 220 - clamp(-press) * 60);
            const py = 430 + clamp(press) * 220 - clamp(-press) * 60; ctx.fillStyle = '#3a2210'; ctx.fillRect(230, py, 620, 90); ctx.strokeStyle = INK; ctx.lineWidth = 5; ctx.strokeRect(230, py, 620, 90);
            // the bar the printer hauls
            ctx.strokeStyle = '#1a0e06'; ctx.lineWidth = 26; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(540, 300); ctx.lineTo(540 + Math.cos(-0.4 + press * 0.8) * 420, 300 + Math.sin(-0.4 + press * 0.8) * 420); ctx.stroke();
            // the fresh broadsheet on the bed
            pamphlet(ctx, 540, 1000, 1.7, 0, 0.523, 'VAMPYRI', 0);
            if (hk > 0.3) glow(ctx, 540, 900, 600, '#fff0d0', 0.3 * hk);
        }],
    ]);
    // the printer, a face lit by the lamp
    fig(ctx, villager(733), tt => scared(tt, per(411), { x: 990, y: 2350, s: 1.3, expr: 'dread', light: { x: -0.6, warm: '#ffb060', rim: '#ffc080', k: 1.1, cool: '#140806' }, lookAt: -0.6, shake: 0.3, pose: { yaw: -0.5, armL: arm(-220, -200 + press * 80, -1), handL: H_GRIP } }), t);
    for (let i = 0; i < 6; i++) { const d = t - (beats[0] ?? B(30)) - i * 0.08; if (d < 0) continue; pamphlet(ctx, 540 + (hash(i) - 0.5) * 300 + d * (hash(i * 3) - 0.5) * 1600, 1000 - d * 1400, 0.8, d * 6 * (hash(i * 5) - 0.5), t, 'VAMPYRI', i); }
}, { flash: 0.3, post: { grade: 'rgba(110,40,10,0.2)' } });
// ---- S35c all of Europe stained, pamphlets swirling (54.627 - 55.522)
shot(BT(30, 2), B(31), (ctx, lt, t) => {
    mapScene(ctx, t, lerp(0.6, 1.0, easeOut(span(lt, 0, 0.8), 2)), 1.5 + lt * 0.06, 540, GEO.h / 2, { pamphlets: 9 });
    vignette(ctx, 0.7);
}, { flash: 0.3, post: { grade: 'rgba(100,20,10,0.18)' } });

// ---- S36 a Viennese salon reads the news in terror (55.522 - 56.418)
shot(B(31), BT(31, 2), (ctx, lt, t) => {
    const cam = musicCam({ x: 0, y: 0, z: 1.02 + lt * 0.08 }, t, { shake: 12 });
    scene(ctx, cam, [
        [0.6, () => { interior(ctx, t, { red: 1, fire: 0.4, lamp: 0, winX: 820, winY: 560, shadow: 0, iconX: -400 });
            bats(ctx, t, { mode: 'stream', n: 6, y: 520, spread: 120, seed: 141, s: 0.4 });
            // a gilt mirror and candelabrum instead of the peasant icon
            ctx.strokeStyle = '#c8a050'; ctx.lineWidth = 14; ctx.strokeRect(120, 260, 280, 420); ctx.fillStyle = 'rgba(120,90,110,0.25)'; ctx.fillRect(127, 267, 266, 406);
            [200, 320].forEach((x, i) => candleStick(ctx, x, 860, 1.0, t + i, 1, 0)); }],
        [1, () => {
            figs(ctx, t, [
                { ch: LADY, z: 0, pose: tt => scared(tt, per(421), { x: 330, y: 2200, s: 1.45, expr: 'terror', light: CANDLE, lookAt: 0.5, shake: 0.9, pose: Object.assign({ yaw: 0.35 }, ARMS.mouthCover()) }) },
                { ch: GENT, z: 1, pose: tt => scared(tt, per(422), { x: 720, y: 2300, s: 1.6, expr: 'shock', light: CANDLE, lookAt: -0.2, shake: 0.6, pose: { yaw: -0.2, pitch: 0.12, lookY: 0.4, armL: arm(-80, -40, -1), armR: arm(80, -40, 1), handL: H_GRIP, handR: H_GRIP } }) },
            ]);
            pamphlet(ctx, 720, 1300, 1.3, 0.05, 0.523, 'VAMPYRI', 2);
        }],
    ]);
}, { flash: 0.4, post: { grade: 'rgba(90,30,40,0.2)' } });
// ---- S36b a city street: garlic on shutters, crosses chalked on doors, people point at the sky (56.418 - 57.313)
shot(BT(31, 2), B(32), (ctx, lt, t) => {
    const cam = musicCam({ x: -lt * 40, y: 0, z: 1.04 + lt * 0.05 }, t, { shake: 12 });
    scene(ctx, cam, [
        [0.2, () => { vSky(ctx, t, Object.assign({}, SKY_RED, { moon: { x: 540, y: 380, r: 240 }, clouds: [[3, 200, 500, 0.8, 16, 0.8]] })); bats(ctx, t, { x: 540, y: 420, r: 300, n: 22, s: 0.7, seed: 151, speed: 1.5 }); }],
        [0.45, () => { church(ctx, 560, 1660, 1.15, t, { red: 1, col: '#0c0408', rim: RIM_RED, lit: 1, bell: Math.sin(t * 5) * 0.3 }); fogLayer(ctx, t, 1500, 260, '#7a2a36', 0.5, 20, 5, 1.4); }],
        [0.6, () => { // townhouses
            villageRow(ctx, t, 1640, 1.0, 160, { plaster: '#4a3040', dark: '#180c14', roof: '#140c0c', rim: RIM_RED, xs: [40, 380, 720, 1060], houseOpt: i => ({ garlic: i % 2 === 0, doorCross: i % 2 === 1, lit: 0.8 }) });
            dirtGround(ctx, 1620, '#0c0608', 81, { top: '#2a1a1c', n: 40 }); }],
        [1, () => {
            const C = crowd(8, 420);
            figs(ctx, t, [
                { ch: C[0], z: 0, pose: tt => scared(tt, per(431), { x: 200, y: 1880, s: 1.0, expr: 'terror', light: BLOOD, lookAt: 0.2, shake: 0.9, pose: Object.assign({ yaw: 0.2, pitch: -0.3 }, ARMS.point(1)) }) },
                { ch: C[3], z: 0, pose: tt => scared(tt, per(432), { x: 880, y: 1870, s: 1.0, expr: 'shock', light: BLOOD, lookAt: -0.2, shake: 0.9, pose: Object.assign({ yaw: -0.2, pitch: -0.3 }, ARMS.cross()) }) },
                { ch: VC.jelena, z: 1, pose: tt => scared(tt, per(433), { x: 540, y: 1960, s: 1.1, expr: 'terror', light: BLOOD, lookAt: 0, shake: 1.0, pose: Object.assign({ yaw: 0.05, pitch: -0.25 }, ARMS.clutch()) }) },
            ]);
            fogLayer(ctx, t, 1700, 300, '#5a2030', 0.5, 20, 9, 1.2);
        }],
    ]);
}, { flash: 0.3, post: { grade: 'rgba(110,20,30,0.22)' } });

// ---- S37 the giant rises behind the church (57.313 - 58.877) -> FREEZE: eyes ignite
function giantRise(ctx, lt, t, o = {}) {
    const rise = o.rise ?? easeOut(span(t, B(32), 58.45), 2);
    const cam = musicCam({ x: 0, y: lerp(80, 0, rise), z: 1.0 + rise * 0.05 }, t, { shake: 14 });
    scene(ctx, cam, [
        [0.15, () => vSky(ctx, t, Object.assign({}, SKY_RED, { moon: { x: 540, y: 820, r: 560 }, clouds: [[2, 100, 300, 0.9, 14, 0.85], [5, 980, 520, 0.8, -12, 0.75]] }))],
        [0.35, () => { vampireGiant(ctx, 540, 1700 + (1 - rise) * 1300, 1.05, t, { spread: 0.2 + rise * 0.6, eyes: o.eyes || 0, fangs: o.fangs || 0, rim: 'rgba(255,90,60,0.55)', rimHead: 'rgba(255,120,90,0.7)', face: 0.6 });
            bats(ctx, t, { x: 540, y: 900, r: 520, n: 26, s: 0.7, seed: 161, speed: 1.4 }); }],
        [0.6, () => { hills(ctx, 1400, 91, '#0e0206', { amp: 30, trees: 30 }); church(ctx, 540, 1560, 0.85, t, { red: 1, col: '#080104', rim: RIM_RED, lit: 1, bell: Math.sin(t * 5) * 0.3 }); fogLayer(ctx, t, 1500, 260, '#7a2a30', 0.55, 24, 2, 1.5); }],
        [1, () => { villageRow(ctx, t, 1820, 0.6, 93, { plaster: '#2a1a24', dark: '#100810', rim: RIM_RED, xs: [-160, 160, 900, 1220] }); dirtGround(ctx, 1820, '#080204', 94, { top: '#24101a', n: 40 });
            // villagers fleeing across the square
            for (let i = 0; i < 6; i++) { const X = tt => (i % 2 ? 1200 - (tt - B(32)) * 520 : -100 + (tt - B(32)) * 520) + i * 70; const yy = 1960 + (i % 3) * 60;
                fig(ctx, villager(800 + i), tt => { const p = walker(tt, per(440 + i), { X, y: yy, s: 0.42, step: BM.beat / 2, light: BLOOD, flip: i % 2 === 1, pose: { armL: arm(-120, -160, -1), armR: arm(120, -150, 1) } }); Object.assign(p, EXPR.terror); p.lookX = i % 2 ? 0.6 : -0.6; return p; }, t); } }],
        [1.4, () => grassFG(ctx, 2020, t, 41, '#020001', 110)],
    ]);
}
shot(B(32), BM.freezes[3][0], (ctx, lt, t) => giantRise(ctx, lt, t), { flash: 0.3, post: { grade: 'rgba(130,10,20,0.26)' }, freezeX: 540, freezeY: 1000,
    freezeFx: (ctx, u, t) => {   // the eyes ignite in the frozen frame
        const k = easeOut(span(u, 0, 0.5), 3), hy = 1700 - 800 * 1.05 + Math.sin(t * 1.4) * 4;
        [-1, 1].forEach(sd => { const x = 540 + sd * 40 * 1.05; glow(ctx, x, hy - 21, 260 * k, '#ff1a10', 0.9 * k); glow(ctx, x, hy - 21, 60, '#ffd0a0', 0.8 * k); ctx.fillStyle = `rgba(255,170,130,${k})`; ctx.beginPath(); ctx.ellipse(x, hy - 21, 24, 8, sd * 0.28, 0, TAU); ctx.fill(); });
        speedLines(ctx, 540, hy, 0.5 * k, t, '20,0,0');
    } });
shot(BM.freezes[3][0], BM.freezes[3][1], (ctx, lt, t) => giantRise(ctx, lt, t, { rise: 1 }));

// ---- S38 the finale tableau (59.104 - 60.895)
shot(B(33), B(34), (ctx, lt, t) => {
    const cam = musicCam({ x: 0, y: 40 - lt * 40, z: 1.0 + lt * 0.04 }, t, { shake: 30, punch: 0.07 });
    const open = easeOut(span(lt, 0, 0.5), 3);
    scene(ctx, cam, [
        [0.15, () => vSky(ctx, t, Object.assign({}, SKY_RED, { moon: { x: 540, y: 960, r: 600 }, clouds: [[2, 60, 1300, 1.0, 18, 0.9], [4, 1000, 1200, 1.0, -16, 0.9]] }))],
        [0.35, () => { vampireGiant(ctx, 540, 2000, 1.0, t, { spread: 0.75 + 0.25 * open, eyes: 1, fangs: 1, rim: 'rgba(255,90,60,0.6)', rimHead: 'rgba(255,120,90,0.8)', face: 0.8 });
            bats(ctx, t, { x: 540, y: 1000, r: 620, n: 40, s: 0.8, seed: 171, speed: 2 }); bats(ctx, t, { mode: 'burst', x: 540, y: 1200, te: B(33), n: 30, seed: 172, s: 1.1 }); }],
        [0.6, () => { hills(ctx, 1560, 101, '#0e0206', { amp: 30, trees: 30 }); church(ctx, 300, 1700, 0.55, t, { red: 1, col: '#080104', rim: RIM_RED, lit: 1, bell: Math.sin(t * 6) * 0.4 }); villageRow(ctx, t, 1720, 0.45, 103, { plaster: '#2a1a24', dark: '#100810', rim: RIM_RED, xs: [600, 840, 1080] }); fogLayer(ctx, t, 1660, 260, '#8a2a30', 0.55, 30, 3, 1.6); }],
        [1, () => {
            dirtGround(ctx, 1800, '#080204', 104, { top: '#2a101a', n: 40 });
            // chaos in the square: running, torches, a priest raising his cross at the sky
            for (let i = 0; i < 7; i++) { const dir = i % 2 ? -1 : 1, X = tt => (dir > 0 ? -150 : 1230) + dir * (tt - B(33)) * (420 + i * 30) + (i - 3) * 60, yy = 1960 + (i % 3) * 70;
                fig(ctx, villager(900 + i), tt => { const p = walker(tt, per(460 + i), { X, y: yy, s: 0.5 + (i % 3) * 0.05, step: BM.beat / 2, light: BLOOD, flip: dir < 0, pose: i % 3 === 0 ? { armR: arm(110, -200, 1), handR: { ...H_GRIP, prop: 'torch2' } } : { armL: arm(-120, -170, -1), armR: arm(120, -160, 1) } }); Object.assign(p, EXPR.terror); return p; }, t); }
            fig(ctx, VC.priest, tt => scared(tt, per(470), { x: 820, y: 2250, s: 1.0, expr: 'terror', light: BLOOD, lookAt: -0.2, shake: 1.0, pose: { yaw: -0.2, pitch: -0.35, armR: arm(150, -360, 1), handR: { ...H_GRIP, prop: 'ocross' } } }), t);
            fig(ctx, VC.ana, tt => scared(tt, per(471), { x: 260, y: 2300, s: 1.1, expr: 'terror', light: BLOOD, lookAt: 0.2, shake: 1.2, pose: Object.assign({ yaw: 0.2, pitch: -0.3 }, ARMS.clutch()) }), t);
        }],
    ]);
    emberRise(ctx, t, 50, 0.8, 61, [0, 1200, W, 800]);
    ashFall(ctx, t, 50, 0.4, 81, '255,150,130');
}, { flash: 0.9, flashCol: '255,220,210', post: { grade: 'rgba(140,10,20,0.26)' } });
// ---- S39 low angle on the giant (60.895 - 62.686)
shot(B(34), B(35), (ctx, lt, t) => {
    const acc = decayFrom('accent', t, 0.25);
    const cam = musicCam({ x: 0, y: 0, z: 1.0 + lt * 0.06 + acc * 0.06 }, t, { shake: 30, punch: 0.08 });
    scene(ctx, cam, [
        [0.15, () => vSky(ctx, t, Object.assign({}, SKY_RED, { moon: { x: 540, y: 1100, r: 640 }, clouds: [[3, 100, 1500, 1.0, 20, 0.9], [7, 1000, 600, 0.9, -14, 0.8]] }))],
        [0.5, () => { vampireGiant(ctx, 540, 2350, 1.45, t, { spread: 1, eyes: 1, fangs: 1, rim: 'rgba(255,90,60,0.7)', rimHead: 'rgba(255,140,100,0.9)', face: 1 });
            bats(ctx, t, { x: 540, y: 1100, r: 700, n: 50, s: 1.0, seed: 181, speed: 2.4 }); }],
        [1, () => {
            // villagers in black silhouette at the bottom, torches raised against it
            ctx.fillStyle = '#040001'; ctx.beginPath(); ctx.moveTo(-300, 1900); ctx.quadraticCurveTo(540, 1820, 1400, 1900); ctx.lineTo(1400, 2600); ctx.lineTo(-300, 2600); ctx.fill();
            [[110, 2350, 1.05, 0.3, 1], [970, 2360, 1.05, -0.3, -1], [330, 2520, 1.15, 0.1, 0], [760, 2530, 1.15, -0.1, 2]].forEach(([x, y, s, yw, mode], i) =>
                fig(ctx, i === 2 ? VC.milos : i === 3 ? VC.baba : villager(950 + i), tt => { const p = scared(tt, per(480 + i), { x, y, s, expr: 'terror', light: BLOOD, lookAt: yw, shake: 1.0, pose: Object.assign({ yaw: yw, pitch: -0.4 }, mode === 1 ? ARMS.torchUp(1) : mode === -1 ? ARMS.torchUp(-1) : mode === 2 ? ARMS.cross() : ARMS.recoil()) }); p.sil = '#050102'; return p; }, t));
        }],
    ]);
    ashFall(ctx, t, 60, 0.45, 91, '255,150,130');
}, { flash: 0.4, post: { grade: 'rgba(140,10,20,0.26)' } });
