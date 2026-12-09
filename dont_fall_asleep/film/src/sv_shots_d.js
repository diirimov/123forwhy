// ============================================================================
// THE SLEEPING VILLAGE · shots 8.57 – 13.71 s: "People fell asleep without warning." Three people, three places, each
// working to the dombra: the coal yard (Viktor's shovel throws on the accents), the classroom (Aigerim's head slips off
// her hand on 11.786), the stove (Gulnara drops dough into the oil on the accents; the spoon slips on the 13.286 fill).
//   accents 8.571 8.893 9.429 9.857 10.071 | 10.286 10.607 11.143 11.786 | 12.000 12.321 12.857 13.286 | 13.714 IMPACT
// ============================================================================
'use strict';
const T_G0 = 8.5714, T_H0 = 10.2857, T_I0 = 12.0, T_I1 = 13.7143;
// ---------------------------------------------------------------- G · the coal yard: Viktor shovels coal for the stove
function svCoalYard(ctx, t, cam) {
    L(ctx, cam, 0.15, () => svSky(ctx, t, -500, -300, 2200, 1300, { top: '#6e7888', hor: '#d4cec2', seed: 41, n: 14, wind: 34 }));
    L(ctx, cam, 0.4, () => { svSteppe(ctx, t, -700, 900, 2600, 500, { seed: 4 });
        ctx.save(); ctx.translate(-180, 930); ctx.scale(0.36, 0.36); svHouse(ctx, 0, 0, 1300, 620, { seed: 9, style: 'silicate', roofType: 'iron', dish: 1, windows: 2, rh: 360, gable: true }); ctx.restore();
        const A = svPole(ctx, 760, 940, 560, { s: 0.55 }); svWires(ctx, t, A.map(q => [q[0] - 900, q[1] + 20]), A, 40, 'rgba(20,20,22,0.6)', 1.6); });
    L(ctx, cam, 0.75, () => {
        // the shed: corrugated iron gone to rust, a plank door ajar, a sheet flapping in the wind
        ctx.fillStyle = lg(ctx, 400, 0, 1300, 0, [[0, '#7a4a30'], [0.5, '#9a6040'], [1, '#5a3424']]); ctx.fillRect(420, 560, 900, 700);
        ctx.strokeStyle = 'rgba(40,20,10,0.35)'; ctx.lineWidth = 6; for (let x = 430; x < 1320; x += 26) { ctx.beginPath(); ctx.moveTo(x, 560); ctx.lineTo(x, 1260); ctx.stroke(); }
        svStains(ctx, 420, 560, 900, 700, 14, '#3a1e10', 61);
        ctx.fillStyle = '#3a2a1e'; ctx.fillRect(820, 760, 240, 500); ctx.fillStyle = '#100c0a'; ctx.fillRect(830, 770, 70, 490);
        { const fl = Math.sin(t * 6) * 0.5 + fbm(t * 2, 3) * 0.8; ctx.save(); ctx.translate(1100, 560); ctx.rotate(-0.1 + 0.12 * fl); ctx.fillStyle = '#8a5a3a'; ctx.fillRect(0, -10, 220, 26); ctx.restore(); }
        ctx.fillStyle = '#4a4440'; ctx.beginPath(); ctx.moveTo(390, 580); ctx.lineTo(1340, 520); ctx.lineTo(1340, 560); ctx.lineTo(390, 610); ctx.fill();
        // coal heap against the shed, a tin bucket, a birch broom
        ctx.fillStyle = rg(ctx, 300, 1120, 20, 560, [[0, '#2a2a2e'], [1, '#0e0e12']]); ctx.beginPath(); ctx.moveTo(-200, 1300); ctx.quadraticCurveTo(80, 900, 420, 1000); ctx.quadraticCurveTo(700, 1100, 820, 1300); ctx.closePath(); ctx.fill();
        const r = rngFrom(77); for (let k = 0; k < 160; k++) { const x = -150 + r() * 950, y = 980 + r() * 320; if (y < 1300 - (x < 300 ? (x + 200) * 0.6 : 380 - (x - 300) * 0.6)) continue; ctx.fillStyle = col(mix('#18181c', '#5a5a64', r() * 0.6), 0.9); ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + 10 + r() * 14, y - 6); ctx.lineTo(x + 16, y + 8); ctx.lineTo(x + 2, y + 10); ctx.fill(); }
        ctx.fillStyle = 'rgba(200,210,230,0.25)'; for (let k = 0; k < 40; k++) { ellipse(ctx, -100 + r() * 800, 1000 + r() * 260, 3, 2); ctx.fill(); }
    });
}
// Viktor repairs the yellow gas pipe with an angle grinder (a bolgarka): the spark fountain flares on every accent and
// lights his face; on 9.857 his eyes close mid-cut, on 10.071 the grinder sags, the sparks die and he slumps over the pipe
shot(T_G0, T_H0, (ctx, lt, t, dur) => {
    const cam = { x: -20 + 30 * lt / dur, y: 0, z: 1.06 + 0.03 * lt, r: 0 }, ACC = [8.5714, 8.8929, 9.4286, 9.8571];
    svCoalYard(ctx, t, cam);
    const sag = smooth(span(t, 9.87, 10.071)), go = easeIn(span(t, 10.071, 10.2857), 2), press = svPls(ACC, t, 0.12) * (1 - sag);
    const spark = clamp(1 - sag * 1.2) * (0.6 + 0.6 * press) * (t < 10.071 ? 1 : 0);
    const k = 0.2 + 0.1 * clamp((t - T_G0) / 1.2) + 0.65 * sag + 0.05 * go;
    const ex = svSleepEx(k, t, TT_EX.focus); Object.assign(ex, { yaw: 0.05, lookY: (ex.lookY || 0) + 0.6, lookX: 0.1, roll: 0.03 * press + 0.12 * sag + 0.3 * go, pitch: (ex.pitch || 0) + 0.12 + 0.2 * go, press: 0.4 * (1 - sag), squint: 0.35 * spark, browDown: 0.3 * (1 - sag), jaw: (ex.jaw || 0) + 0.08 * sag, shoulders: 0.35 * sag + 0.3 * go, hairLag: 0.3 * press, pallor: 0.15 * sag, breath: Math.sin(t * 2.6) * 0.5 * (1 - sag) });
    const hx = 560 - 10 * press + 30 * go, hy = 740 + 8 * press + 50 * sag + 420 * go;
    const G = [560 + 30 * go, 1330 + 10 * press + 60 * sag + 150 * go];   // the grinder, held low in front, cutting into the pipe
    L(ctx, cam, 1, () => {
        svHead(ctx, hx, hy, 0.95, VIKTOR, ex, LT_DAYX, t);
        // the pipe on two trestles (cut through the middle), a dented section
        svArmIK(ctx, [hx - 250, hy + 380], [G[0] - 130, G[1] - 40], 0.95, 1, VIKTOR.skin, LT_DAYX, { curl: 0.85 - 0.4 * go, sleeve: VIKTOR.colors.coat, side: -1, wrist: 1.4 });
        svArmIK(ctx, [hx + 260, hy + 380], [G[0] + 120, G[1] - 10], 0.95, -1, VIKTOR.skin, LT_DAYX, { curl: 0.85 - 0.5 * go, sleeve: VIKTOR.colors.coat, side: 1, wrist: -1.3 });
        // the grinder: green body, black guard, the disc (spinning blur)
        ctx.save(); ctx.translate(G[0], G[1]); ctx.rotate(0.1 + 0.4 * go); ctx.fillStyle = lg(ctx, 0, -50, 0, 50, [[0, '#4a8a3a'], [0.5, '#2a5a22'], [1, '#142a10']]); ctx.beginPath(); ctx.roundRect(-200, -46, 300, 92, 30); ctx.fill();
          ctx.fillStyle = '#1a1a1a'; ctx.fillRect(-230, -30, 50, 60); ctx.fillStyle = '#2a2a2a'; ctx.beginPath(); ctx.arc(100, 40, 130, Math.PI * 1.05, Math.PI * 1.95); ctx.lineTo(100, 40); ctx.fill();
          ctx.fillStyle = `rgba(120,120,130,${0.5 + 0.3 * (1 - sag)})`; ellipse(ctx, 100, 60, 118, 30); ctx.fill(); ctx.strokeStyle = 'rgba(200,200,210,0.4)'; ctx.lineWidth = 2; for (let k = 0; k < 3; k++) { ellipse(ctx, 100, 60, 40 + k * 30, 10 + k * 7, t * 50 * (1 - sag) + k); ctx.stroke(); }
          ctx.strokeStyle = '#111'; ctx.lineWidth = 10; ctx.beginPath(); ctx.moveTo(-230, 0); ctx.quadraticCurveTo(-340, 60, -420, 300); ctx.stroke(); ctx.restore();
    });
    // the pipe in the foreground (yellow, flaking), cut at the grinder
    const py = 1470 + 0 * go; ctx.fillStyle = lg(ctx, 0, py - 50, 0, py + 50, [[0, '#fff0a0'], [0.3, '#e2b628'], [1, '#7a5a10']]); ctx.fillRect(-20, py - 50, 1120, 100);
    ctx.fillStyle = 'rgba(120,90,40,0.5)'; for (let k = 0; k < 14; k++) { ellipse(ctx, hash(k) * 1080, py - 30 + hash(k + 5) * 60, 10 + hash(k + 2) * 24, 5 + hash(k + 3) * 8); ctx.fill(); }
    ctx.fillStyle = '#3a2a10'; ctx.fillRect(G[0] + 60, py - 50, 10, 100); ctx.fillStyle = `rgba(255,160,60,${0.8 * spark + 0.2})`; ctx.fillRect(G[0] + 58, py - 50, 6, 100 * (0.3 + 0.7 * clamp(spark)));
    for (const tx of [120, 960]) { ctx.fillStyle = '#4a3a2a'; ctx.fillRect(tx - 70, py + 50, 26, 400); ctx.fillRect(tx + 44, py + 50, 26, 400); ctx.fillRect(tx - 80, py + 40, 160, 20); }
    // the sparks: a fan toward lower-left, hot white at the root, orange tails; bursts on the accents; cast light on him
    if (spark > 0.02) { const S0 = [G[0] + 70, py - 40], r = rngFrom(Math.floor(t * 60)); ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.lineCap = 'round';
        for (let n = 0; n < 260 * spark; n++) { const a = Math.PI * (0.55 + 0.42 * r()), v = 900 + r() * 1800, life = r() * 0.32, x = S0[0] + Math.cos(a) * v * life, y = S0[1] + Math.sin(a) * v * life * -1 + 1400 * life * life;
            ctx.strokeStyle = `rgba(255,${180 + r() * 70 | 0},${80 + r() * 80 | 0},${0.9 - life * 2})`; ctx.lineWidth = 2.5 + r() * 3; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - Math.cos(a) * 70, y + Math.sin(a) * 70 - 30); ctx.stroke(); }
        glow(ctx, S0[0], S0[1], 240 + 200 * press, 'rgba(255,200,120,0.9)', 0.8 * spark); ctx.restore();
        svPractical(ctx, S0[0], S0[1] - 300, 900, '#ff9a40', 0.22 * spark); }
    if (go > 0) { ctx.save(); ctx.filter = 'blur(16px)'; ctx.fillStyle = `rgba(200,190,170,${0.3 * go})`; ellipse(ctx, 560, 1440, 500 * go, 120 * go); ctx.fill(); ctx.restore(); }
    svPool(ctx, 560, 1100, 1100, 0.45);
    svShaft(ctx, t, [[1300, 300], [1300, 700], [-100, 1900], [-200, 1200]], '#fff2dc', 0.1, 40, 7);
    soft(ctx, 'gFg', 5, c => svGrass(c, t, -60, 1140, 1990, 60, 280, 43, '#7a6440', 2.4));
    svDust(ctx, t, 40, [0, 800, W, 1900], '#d8d4cc', 0.25, 9, 520);
}, { post: { grade: 'rgba(70,80,100,0.2)' }, name: 'G yard: Viktor grinding the gas pipe' });
// ---------------------------------------------------------------- H · the classroom: Aigerim at her desk
function svClassStatic(x, w, h) {
    x.fillStyle = lg(x, 0, 0, 0, 900, [[0, '#a8c0c8'], [1, '#c4d4d4']]); x.fillRect(0, 0, w, 900);   // pale blue oil paint
    x.fillStyle = lg(x, 0, 900, 0, h, [[0, '#5a7a8a'], [1, '#3a5464']]); x.fillRect(0, 900, w, h - 900); x.fillStyle = '#2a3e4a'; x.fillRect(0, 894, w, 10);
    svStains(x, 0, 0, w, 900, 12, '#6a7a7a', 51); svNoise(x, 0, 0, w, h, 500, '#f0f4f4', 0.08, 52, 4);
    // the board: green chalkboard in a brown frame, yesterday's chalk smeared; the date and "Сынып жұмысы" (classwork)
    x.fillStyle = '#5a3a24'; x.fillRect(180, 180, 1100, 560); x.fillStyle = lg(x, 0, 200, 0, 720, [[0, '#2e4a3a'], [1, '#22382c']]); x.fillRect(200, 200, 1060, 520);
    x.fillStyle = 'rgba(230,236,230,0.1)'; for (let k = 0; k < 6; k++) { x.beginPath(); x.ellipse(300 + k * 170, 460 + (k % 2) * 80, 140, 50, 0.1, 0, TAU); x.fill(); }
    x.fillStyle = 'rgba(240,244,240,0.85)'; x.font = 'italic 600 46px Inter'; x.fillText('29 наурыз', 900, 270); x.font = 'italic 600 52px Inter'; x.fillText('Сынып жұмысы', 300, 330);
    x.font = 'italic 500 42px Inter'; x.fillText('12 × 4 = 48', 300, 430); x.fillText('36 : 9 = 4', 300, 500); x.fillText('7 × 8 = ', 300, 570);
    x.fillStyle = '#c8b8a0'; x.fillRect(200, 720, 1060, 18); x.fillStyle = '#f4f4ec'; x.fillRect(420, 712, 40, 10); x.fillRect(480, 714, 26, 8);
    // the alphabet strip above the board: Kazakh Cyrillic letters on cards
    const AB = 'А Ә Б В Г Ғ Д Е Ж З И Й К Қ Л М Н Ң О Ө'.split(' '); AB.forEach((c, i) => { const cx = 190 + i * 55; x.fillStyle = i % 2 ? '#f2e8c8' : '#e8f0f4'; x.fillRect(cx, 90, 50, 66); x.fillStyle = '#2a4a8a'; x.font = '700 40px Inter'; x.fillText(c, cx + 10, 138); });
    // a map of Kazakhstan (a plain yellow shape on blue), a radiator, the window on the left
    x.fillStyle = '#e8e4d8'; x.fillRect(1320, 260, 300, 220); x.fillStyle = '#6aa0c8'; x.fillRect(1334, 274, 272, 192); x.fillStyle = '#e8c86a'; x.beginPath(); x.moveTo(1360, 380); x.lineTo(1400, 320); x.lineTo(1470, 310); x.lineTo(1540, 300); x.lineTo(1590, 340); x.lineTo(1580, 420); x.lineTo(1500, 440); x.lineTo(1420, 430); x.lineTo(1370, 420); x.closePath(); x.fill();
    for (let k = 0; k < 9; k++) { const rx = 40 + k * 36; x.fillStyle = lg(x, rx, 0, rx + 28, 0, [[0, '#a8aca2'], [0.5, '#e4e8de'], [1, '#8a8e84']]); x.beginPath(); x.roundRect(rx, 1000, 28, 170, 9); x.fill(); }
}
function svClass(ctx, t, cam) {
    const bg = svCache('class', 1700, 1500, svClassStatic);
    L(ctx, cam, 0.9, () => { ctx.drawImage(bg, -300, 0);
        // the window (left): the yard, a birch, the school's flag pole; the morning sun
        ctx.save(); ctx.beginPath(); ctx.rect(-290, 120, 420, 760); ctx.clip(); svSky(ctx, t, -290, 120, 420, 600, { top: '#8a9cb0', hor: '#e8e0d0', n: 6, wind: 14, seed: 6 }); svSteppe(ctx, t, -290, 700, 420, 200, { seed: 8 });
          ctx.strokeStyle = '#e8e4dc'; ctx.lineWidth = 10; ctx.beginPath(); ctx.moveTo(0, 880); ctx.quadraticCurveTo(-10, 500, 20, 200); ctx.stroke(); ctx.fillStyle = 'rgba(150,140,90,0.55)'; for (let k = 0; k < 30; k++) { ellipse(ctx, -40 + hash(k) * 160 + Math.sin(t * 2 + k) * 4, 220 + hash(k + 9) * 300, 14, 9); ctx.fill(); }
        ctx.restore(); ctx.strokeStyle = '#f0ece4'; ctx.lineWidth = 20; ctx.strokeRect(-290, 120, 420, 760); ctx.beginPath(); ctx.moveTo(-80, 120); ctx.lineTo(-80, 880); ctx.moveTo(-290, 360); ctx.lineTo(130, 360); ctx.stroke(); });
}
shot(T_H0, T_I0, (ctx, lt, t, dur) => {
    const cam = { x: 40 - 40 * lt / dur, y: 40, z: 1.1 + 0.05 * easeInOut(lt / dur, 2), r: 0 };
    soft(ctx, 'hBg', 3, c => { svClass(c, t, cam); c.fillStyle = 'rgba(20,30,40,0.25)'; c.fillRect(0, 0, W, H); });
    // a classmate two rows ahead, soft, writing; the teacher's chalk taps the board on the accents (a puff of chalk dust)
    soft(ctx, 'hMid', 3, c => { const P = Object.assign({}, DAULET, { age: 0, child: true, w: 1.0 }); const e = Object.assign({}, TT_EX.focus, { yaw: 0.6, pitch: 0.25, roll: 0.05 }); svHead(c, 980, 980, 0.55, P, e, LT_KIT, t); });
    // Aigerim: writing (pencil wiggles), lids sink on 10.607, chin propped on her hand from 11.143, the head slides off
    // the hand and drops onto the exercise book on 11.786; the bows bounce; the pencil rolls away
    const TH = 11.7857, prop = smooth(span(t, 10.95, 11.2)), drop = easeIn(span(t, TH - 0.14, TH), 2.2), land = t >= TH;
    const k = 0.2 + 0.3 * svStep(t, 10.6071, 0.12, 0.1) * (1 - 0.6 * svHit(t, 10.95, 0.1)) + 0.35 * prop + 0.2 * drop;
    const ex = svSleepEx(clamp(k), t, TT_EX.neutral); const b = land ? svFall(t, TH, 0, 0, 0.26, [[0.1, 18], [0.15, 5]]) : 0;
    Object.assign(ex, { yaw: 0.12, lookY: (ex.lookY || 0) + 0.3, roll: 0.08 * prop + 0.06 * Math.sin(t * 1.5) * prop + lerp(0, -1.2, drop), pitch: (ex.pitch || 0) + 0.1 * prop, jaw: (ex.jaw || 0) + 0.05 * prop, hairLag: 0.8 * svHit(t, TH, 0.12) - 0.4 * drop, blink: Math.max(0, 1 - Math.abs(t - 10.45) / 0.05) });
    const hx = lerp(540 + 20 * prop, 650, drop), hy = lerp(820 + 60 * prop, 1235, drop) + b, s = lerp(0.82, 0.86, drop);
    // body (clipped by the desk), desk, the forearm on the desk, the head
    ctx.save(); ctx.beginPath(); ctx.rect(0, 0, W, 1300); ctx.clip(); svBust(ctx, hx - 30 * drop, hy + 40 * drop, s, AIG, Object.assign({}, ex, { roll: ex.roll * 0.5 }), LT_KIT, t); ctx.restore();
    // the desk: brown two-seater, the open squared exercise book, pencil case, a textbook
    ctx.fillStyle = lg(ctx, 0, 1290, 0, 1920, [[0, '#7a5a3e'], [0.08, '#5a3e2a'], [1, '#2a1c12']]); ctx.beginPath(); ctx.moveTo(-60, 1300); ctx.lineTo(1140, 1270); ctx.lineTo(1140, 1920); ctx.lineTo(-60, 1920); ctx.fill();
    ctx.fillStyle = '#8a6a4a'; ctx.fillRect(-60, 1288, 1200, 14);
    ctx.save(); ctx.translate(560, 1440); ctx.rotate(-0.05); ctx.fillStyle = '#f4f2ea'; ctx.fillRect(-300, -120, 290, 260); ctx.fillRect(10, -120, 290, 260); ctx.strokeStyle = 'rgba(80,120,170,0.35)'; ctx.lineWidth = 1.5;
      for (let g = -290; g < 300; g += 18) { ctx.beginPath(); ctx.moveTo(g, -120); ctx.lineTo(g, 140); ctx.stroke(); } for (let g = -110; g < 140; g += 18) { ctx.beginPath(); ctx.moveTo(-300, g); ctx.lineTo(300, g); ctx.stroke(); }
      ctx.strokeStyle = '#2a3a8a'; ctx.lineWidth = 3; for (let l = 0; l < 4; l++) { ctx.beginPath(); for (let i = 0; i < 12; i++) ctx.lineTo(-270 + i * 18, -90 + l * 36 + Math.sin(i * 2 + l) * 5); ctx.stroke(); }
      const wrote = clamp((Math.min(t, 10.6) - T_H0) / 0.32); ctx.beginPath(); for (let i = 0; i < 12 * wrote; i++) ctx.lineTo(30 + i * 18, -90 + Math.sin(i * 2.3) * 5); ctx.stroke(); ctx.restore();
    ctx.fillStyle = '#3a6a9a'; ctx.fillRect(140, 1320, 240, 60); ctx.fillStyle = '#c8a040'; ctx.fillRect(900, 1300, 200, 300);
    // her forearm on the desk (the far one), the near hand holding the pencil / propping her chin
    const shL = [lerp(hx - 220 * s, 380, drop), lerp(hy + 380 * s, 1330, drop)], shR = [lerp(hx + 230 * s, 880, drop), lerp(hy + 380 * s, 1330, drop)];
    svArmIK(ctx, shL, [lerp(360, 820, drop), lerp(1420, 1300, drop)], 0.8, 1, AIG.skin, LT_KIT, { curl: 0.6, sleeve: AIG.collar, side: -1, wrist: lerp(0.8, 1.5, drop) });
    const writeW = Math.sin(t * 28) * 6 * (1 - smooth(span(t, 10.55, 10.7))), hand = [lerp(620 + writeW, hx + 40, prop), lerp(1400, hy + 230, prop)];
    const handD = land ? [960, 1560] : [lerp(hand[0], 960, drop), lerp(hand[1], 1560, drop)];
    svArmIK(ctx, shR, handD, 0.8, -1, AIG.skin, LT_KIT, { curl: lerp(0.7, 0.35, prop), sleeve: AIG.collar, side: 1, wrist: lerp(0.2, -1.4, prop) * (1 - drop) });
    // the pencil: in her hand, then rolling off across the book after the drop
    { const px = land ? 720 + 240 * clamp((t - TH) / 0.25) : handD[0] - 10, py = land ? 1430 + 8 * Math.sin((t - TH) * 40) * Math.exp(-(t - TH) * 6) : handD[1] - 40; ctx.save(); ctx.translate(px, py); ctx.rotate(land ? (t - TH) * 12 : -0.7); ctx.fillStyle = '#d8b030'; ctx.fillRect(-80, -7, 140, 14); ctx.fillStyle = '#e8c8a0'; ctx.beginPath(); ctx.moveTo(60, -7); ctx.lineTo(86, 0); ctx.lineTo(60, 7); ctx.fill(); ctx.fillStyle = '#d86a8a'; ctx.fillRect(-92, -7, 14, 14); ctx.restore(); }
    ttFace(ctx, hx, hy, s, AIG, ex, LT_KIT, t, { bust: false });
    // the window light: a bright shaft across the desk, chalk dust swimming in it
    svPool(ctx, 600, 1150, 1000, 0.42);
    svShaft(ctx, t, [[-200, 300], [-200, 900], [1200, 1700], [1200, 900]], '#fff4dc', 0.26, 70, 11);
    if (land) flash(ctx, 0.05 * svHit(t, TH, 0.08), '255,250,240');
}, { post: { grade: 'rgba(60,80,110,0.18)' }, name: 'H classroom: Aigerim' });
// ---------------------------------------------------------------- I · the stove: Gulnara frying baursak
function svStoveKitchenStatic(x, w, h) {
    x.fillStyle = '#e8e4da'; x.fillRect(0, 0, w, h);
    // white tiles to shoulder height with a cobalt band; whitewash above, a cracked tile
    for (let j = 0; j < 14; j++) for (let i = 0; i < 14; i++) { const tx = i * 110, ty = 620 + j * 110; x.fillStyle = (j === 1) ? '#2a4a9a' : '#f0f0ea'; x.fillRect(tx + 3, ty + 3, 104, 104); x.fillStyle = 'rgba(0,0,0,0.04)'; x.fillRect(tx + 3, ty + 80, 104, 27); }
    x.strokeStyle = 'rgba(60,60,60,0.5)'; x.lineWidth = 2; x.beginPath(); x.moveTo(340, 730); x.lineTo(380, 790); x.lineTo(370, 840); x.stroke();
    svStains(x, 0, 0, w, 620, 10, '#9a8a6a', 71); svStains(x, 600, 500, 900, 400, 8, '#8a6a3a', 72);   // grease above the stove
    // a shelf with enamel tins (sugar, flour, salt: САХАР МУКА), a hanging ladle, a calendar
    x.fillStyle = '#7a5a3a'; x.fillRect(80, 360, 520, 16); for (const [i, c, l] of [[0, '#d8402a', 'САХАР'], [1, '#e8e0c8', 'МУКА'], [2, '#3a7aa8', 'ТҰЗ']]) { const tx = 110 + i * 160; x.fillStyle = c; x.fillRect(tx, 230, 120, 130); x.fillStyle = '#2a2a2a'; x.font = '700 22px Inter'; x.fillText(l, tx + 12, 300); x.fillStyle = 'rgba(255,255,255,0.3)'; x.fillRect(tx + 8, 236, 16, 118); }
}
function svStoveKitchen(ctx, t, cam) {
    const bg = svCache('stovek', 1500, 2200, svStoveKitchenStatic);
    L(ctx, cam, 0.9, () => { ctx.drawImage(bg, -200, -100);
        // the window behind the stove (right): net curtain, steppe light
        ctx.save(); ctx.beginPath(); ctx.rect(760, 120, 420, 560); ctx.clip(); svSky(ctx, t, 760, 120, 420, 420, { top: '#9aa6b4', hor: '#f0e8d8', n: 6, wind: 12, seed: 12 }); svSteppe(ctx, t, 760, 520, 420, 200, { seed: 3 }); ctx.restore();
        ctx.strokeStyle = '#f2efe8'; ctx.lineWidth = 18; ctx.strokeRect(760, 120, 420, 560); ctx.beginPath(); ctx.moveTo(970, 120); ctx.lineTo(970, 680); ctx.stroke();
        ctx.fillStyle = 'rgba(250,248,240,0.4)'; ctx.fillRect(760, 120, 200 + Math.sin(t) * 6, 560); });
}
shot(T_I0, T_I1, (ctx, lt, t, dur) => {
    // she faces us across the stove (the camera stands where the wall would be): the kazan of hot oil in the foreground,
    // the window behind her rims her and the rising oil-steam; she drops dough in on the accents; on the 13.286 fill the
    // slotted spoon slips into the oil and she sinks out of frame behind the stove; only the steam stays
    const cam = { x: -20 + 30 * lt / dur, y: 30, z: 1.06 + 0.04 * lt, r: 0 }, TS = 13.2857, G = 0.9;
    soft(ctx, 'iBg', 4, c => { svStoveKitchen(c, t, { x: 240, y: 40, z: 1.0, r: 0 }); c.fillStyle = 'rgba(10,14,20,0.32)'; c.fillRect(0, 0, W, H); });
    const drops = [12.0, 12.3214, 12.8571], fall = easeIn(span(t, TS + 0.08, TS + 0.36), 1.7), sway = smooth(span(t, 12.95, TS));
    const k = 0.18 + 0.2 * clamp((t - T_I0) / 1) + 0.5 * sway + 0.12 * fall;
    const dropW = drops.reduce((m, d) => Math.max(m, smooth(span(t, d - 0.15, d)) * (1 - smooth(span(t, d + 0.02, d + 0.22)))), 0);
    const ex = svSleepEx(k, t, TT_EX.neutral); Object.assign(ex, { yaw: -0.08 + 0.1 * dropW, lookY: (ex.lookY || 0) + 0.7, roll: 0.12 * Math.sin((t - 12.95) * 4.5) * sway - 0.25 * fall, pitch: (ex.pitch || 0) + 0.12, jaw: (ex.jaw || 0) + 0.07 * sway, pallor: 0.25 * sway, hairLag: -0.6 * fall, shoulders: 0.3 * sway, press: 0.2 * dropW });
    const hx = 540 + 40 * Math.sin((t - 12.95) * 4) * sway, hy = 640 + 20 * dropW + 40 * sway + 1300 * fall * fall;
    const kx = 540, ky = 1520;
    L(ctx, cam, 1, () => {
        svHead(ctx, hx, hy, G, GUL, ex, LT_KIT, t);
        // arms: both hands come forward over the kazan; the near one drops dough from a bowl, the far one holds the spoon
        const slip = easeIn(span(t, TS, TS + 0.28), 2);
        svArmIK(ctx, [hx + 250 * G, hy + 380 * G], [kx + 200 + 30 * dropW, ky - 330 + 70 * dropW + 400 * fall], G, -1, GUL.skin, LT_KIT, { curl: lerp(0.65, 0.25, dropW), sleeve: GUL.colors.dress, side: 1, wrist: -0.3 + 0.5 * dropW });
        if (dropW > 0.05) { ctx.fillStyle = '#f0dca8'; ellipse(ctx, kx + 200, ky - 260 + 200 * dropW, 26, 18); ctx.fill(); }
        svArmIK(ctx, [hx - 250 * G, hy + 380 * G], [kx - 160 + 60 * slip, ky - 360 + 120 * slip + 500 * fall], G, 1, GUL.skin, LT_KIT, { curl: lerp(0.85, 0.15, slip), spread: 0.25 * slip, sleeve: GUL.colors.dress, side: -1, wrist: 0.3 });
        // the spoon (kapkir): held, then slipping into the oil
        { const sx = kx - 150 + 80 * slip, sy = ky - 330 + 260 * slip; ctx.save(); ctx.translate(sx, sy); ctx.rotate(0.3 + 0.9 * slip); ctx.strokeStyle = '#4a3a2a'; ctx.lineWidth = 16; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, 240); ctx.stroke(); ctx.fillStyle = '#8a8e92'; ellipse(ctx, 0, 270, 60, 40); ctx.fill(); ctx.fillStyle = '#2a2a2e'; for (let q = 0; q < 7; q++) { ellipse(ctx, -30 + (q % 4) * 20, 260 + Math.floor(q / 4) * 22, 5, 5); ctx.fill(); } ctx.restore(); }
    });
    // the stove top edge and the kazan (foreground, below her), the blue gas ring under it
    ctx.fillStyle = lg(ctx, 0, ky + 40, 0, H, [[0, '#e8e8e2'], [0.05, '#b8b8b2'], [1, '#5a5a56']]); ctx.fillRect(-20, ky + 40, W + 40, H);
    ctx.fillStyle = '#1a1a1a'; ctx.fillRect(-20, ky + 34, W + 40, 12);
    for (let q = 0; q < 18; q++) { const a = q / 18 * TAU, fl = 26 + 12 * fbm(t * 8 + q, q); ctx.fillStyle = 'rgba(90,150,255,0.85)'; ellipse(ctx, kx + Math.cos(a) * 240, ky + 40 + Math.sin(a) * 26 - fl * 0.4, 10, fl * 0.5); ctx.fill(); }
    ctx.fillStyle = lg(ctx, kx - 380, 0, kx + 380, 0, [[0, '#0e0e12'], [0.35, '#3a3a42'], [0.6, '#24242a'], [1, '#08080a']]); ctx.beginPath(); ctx.moveTo(kx - 380, ky - 150); ctx.quadraticCurveTo(kx - 360, ky + 90, kx, ky + 100); ctx.quadraticCurveTo(kx + 360, ky + 90, kx + 380, ky - 150); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#1a1a1e'; ctx.fillRect(kx - 420, ky - 130, 50, 26); ctx.fillRect(kx + 370, ky - 130, 50, 26);
    ctx.fillStyle = rg(ctx, kx - 60, ky - 150, 10, 380, [[0, '#f0c050'], [0.7, '#c08a24'], [1, '#7a5010']]); ellipse(ctx, kx, ky - 150, 374, 60); ctx.fill();
    // baursak puffing up and browning in the oil; one more on each accent, a splash crown where it lands
    const n = drops.filter(d => t >= d).length + 3; for (let i = 0; i < n; i++) { const bx = kx - 240 + ((i * 131) % 460), by = ky - 160 + ((i * 37) % 40) - 10 + Math.sin(t * 6 + i) * 3, age = i >= 3 ? t - drops[i - 3] : 2;
        ctx.fillStyle = col(mix('#f4e0b0', '#b8702a', clamp(age / 1.4))); ellipse(ctx, bx, by, 40 + 6 * clamp(age), 26 + 4 * clamp(age), i); ctx.fill(); ctx.fillStyle = 'rgba(255,240,200,0.45)'; ellipse(ctx, bx - 10, by - 8, 14, 7); ctx.fill(); }
    ctx.strokeStyle = 'rgba(255,240,200,0.6)'; ctx.lineWidth = 2; for (let q = 0; q < 22; q++) { const bx = kx - 320 + hash(q * 3) * 640, ph = (t * 3 + hash(q)) % 1; ellipse(ctx, bx, ky - 150 + (hash(q * 7) - 0.5) * 70, 7 * ph, 3 * ph); ctx.stroke(); }
    for (const d of [...drops, TS + 0.28]) { const q = t - d; if (q >= 0 && q < 0.4) { const r = rngFrom(Math.round(d * 100)), big = d > 13 ? 1.6 : 1; ctx.fillStyle = `rgba(255,224,150,${1 - q / 0.4})`; for (let s2 = 0; s2 < 18 * big; s2++) { const a = -Math.PI * r(), v = (400 + r() * 600) * big; ellipse(ctx, (d > 13 ? kx - 60 : kx + 160) + Math.cos(a) * v * q, ky - 160 + Math.sin(a) * v * q + 1600 * q * q, 4, 4); ctx.fill(); } } }
    // the oil-steam, rising and catching the window light behind her
    svSteam(ctx, t, kx, ky - 200, 2.2, 0.26 + 0.1 * fall, 7);
    svPool(ctx, 540, 1100, 1000, 0.4);
    svShaft(ctx, t, [[700, 0], [1100, 0], [700, 1600], [200, 1600]], '#fff0d8', 0.16, 40, 13);
    svPractical(ctx, kx, ky - 100, 800, '#ff9040', 0.14 + 0.04 * fbm(t * 6, 2));
}, { post: { grade: 'rgba(60,80,110,0.18)' }, name: 'I stove: Gulnara' });
