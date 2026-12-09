// ============================================================================
// THE SLEEPING VILLAGE · shots 13.7 – 32.6 s: the hospital (days of sleep, the clock and calendar, the relatives),
// waking up confused (the stop-hits), and the hallucinations (POV: the ward and the kitchen distort).
//   13.714 VARIATIONS impact · 15.429 first kobyz cry · 17.143 runs · 20.571 / 20.893 / 21.214 STOP-HITS
//   21.32 – 22.29 the gap (dombra alone) · 22.286 crash · 24.0 runs up the neck · 27.429 CALL / kobyz ANSWERS
// ============================================================================
'use strict';
const AINUR = SV_PERS.ainur, DAULET = SV_PERS.daulet, NURSE = SV_PERS.nurse, SERGEI = SV_PERS.sergei;
// a sleeper's head on the pillow, lying on the side facing us (roll ~ -1.45: the crown points left)
function svSleeper(ctx, x, y, s, P, t, o = {}) {
    const br = Math.sin(t * 1.4 + (P.seed || 1)) * 0.012, ex = svSleepEx(o.k ?? 1, t, TT_EX.neutral);
    Object.assign(ex, { roll: (o.roll ?? -1.42) + br, yaw: o.yaw ?? 0.12, pitch: 0, jaw: o.jaw ?? 0.1 }, o.ex || {});
    ttFace(ctx, x, y, s, P, ex, o.Lt || LT_WARD, t, { bust: false });
}
function svPillow(ctx, x, y, w, h) { ctx.fillStyle = lg(ctx, 0, y - h, 0, y + h * 0.4, [[0, '#f4f2ec'], [1, '#b8b6ae']]); ctx.beginPath(); ctx.moveTo(x - w / 2, y); ctx.quadraticCurveTo(x - w / 2 - 20, y - h, x - w / 4, y - h); ctx.quadraticCurveTo(x, y - h * 1.15, x + w / 4, y - h); ctx.quadraticCurveTo(x + w / 2 + 20, y - h, x + w / 2, y); ctx.quadraticCurveTo(x, y + h * 0.3, x - w / 2, y); ctx.fill();
    ctx.strokeStyle = 'rgba(120,120,110,0.4)'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(x - w * 0.3, y - h * 0.7); ctx.quadraticCurveTo(x - w * 0.2, y - h * 0.3, x - w * 0.32, y - h * 0.1); ctx.stroke(); }
// one bed with its sleeper (side view, head left). s scales the whole thing; returns the head position
function svBedSleeper(ctx, x, y, s, P, t, o = {}) {
    svBed(ctx, x, y, 1100, s);
    const top = y - 330 * s; svPillow(ctx, x + 170 * s, top + 10 * s, 300 * s, 110 * s);
    svBlanket(ctx, x + 300 * s, top + 40 * s, 760 * s, t, { breath: o.breath ?? 1, c1: o.c1, c2: o.c2 });
    const hx = x + 190 * s, hy = top - 60 * s; svSleeper(ctx, hx, hy, 0.5 * s, P, t, o);
    return [hx, hy];
}
// ---------------------------------------------------------------- J · 13.714 – 15.429: the ward. Days pass: the sun
// patch slides across the wall, clouds race in the window; the sleepers do not move (only their breathing).
shot(13.7143, 15.4286, (ctx, lt, t, dur) => {
    const u = lt / dur, cam = { x: -40 + 60 * u, y: 120, z: 1.08 + 0.05 * u, r: 0 }, sun = (u * 2.2) % 1;
    svWard(ctx, t, cam, { sun, fast: 14, clockK: 400 });
    L(ctx, cam, 1, () => {
        svBedSleeper(ctx, 420, 1250, 0.62, VIKTOR, t, { breath: 0.6 });
        svBedSleeper(ctx, 60, 1500, 0.85, LYUDA, t, { c1: '#b8a8a0', c2: '#6a5a58' });
        svDrip(ctx, 1000, 1640, 0.9, t);
        svBedSleeper(ctx, -260, 1880, 1.2, BOLAT, t);
    });
    // night comes and goes in the time-lapse: the room darkens between the sun's passes
    const night = 1 - Math.sin(sun * Math.PI); ctx.fillStyle = `rgba(10,16,40,${0.45 * smooth(clamp((night - 0.4) / 0.6))})`; ctx.fillRect(0, 0, W, H);
}, { post: { grade: 'rgba(70,100,90,0.2)' }, name: 'J ward time-lapse' });
// ---------------------------------------------------------------- K · 15.429 – 17.143: the clock spins; the tear-off
// calendar sheds its pages, one per beat (March -> April 2013)
shot(15.4286, 16.2857, (ctx, lt, t, dur) => {
    const cam = { x: 280, y: -300, z: 2.6 - 0.2 * lt, r: -0.04 };
    soft(ctx, 'k1', 2, c => svWard(c, t, cam, { sun: 0.4, fast: 1, clockK: 2600 + 5000 * lt, clock0: 3 * 3600 }));
    ctx.fillStyle = 'rgba(0,0,0,0.15)'; ctx.fillRect(0, 0, W, H);
}, { post: { grade: 'rgba(70,100,90,0.2)' }, name: 'K1 clock spins' });
shot(16.2857, 17.1429, (ctx, lt, t, dur) => {
    ctx.fillStyle = lg(ctx, 0, 0, 0, H, [[0, '#d8dcd4'], [1, '#b8bcb2']]); ctx.fillRect(0, 0, W, H); svStains(ctx, 0, 0, W, H, 12, '#8a8a70', 3);
    ctx.fillStyle = 'rgba(255,240,210,0.2)'; ctx.beginPath(); ctx.moveTo(0, 300); ctx.lineTo(600, 200); ctx.lineTo(900, 1800); ctx.lineTo(0, 1900); ctx.closePath(); ctx.fill();
    // the pad: backing card, pages; each beat a page is torn and flies off up-right
    const beats = svEv('beat').filter(b => b >= 16.2857 && b < 17.2), n = beats.filter(b => b <= t).length;
    const px = 540, py = 820, days = [29, 30, 31, 1, 2, 3, 4, 5], months = ['MARCH', 'MARCH', 'MARCH', 'APRIL', 'APRIL', 'APRIL', 'APRIL', 'APRIL'];
    ctx.fillStyle = '#5a3a24'; ctx.fillRect(px - 300, py - 420, 600, 120); ctx.fillStyle = '#c8a050'; ctx.font = '700 44px Cinzel'; ctx.textAlign = 'center'; ctx.fillText('2013', px, py - 345);
    const page = (k, dx, dy, rot, a) => { ctx.save(); ctx.translate(px + dx, py + dy); ctx.rotate(rot); ctx.globalAlpha = a; ctx.fillStyle = '#f6f2e6'; ctx.fillRect(-260, -290, 520, 640); ctx.strokeStyle = 'rgba(0,0,0,0.15)'; ctx.strokeRect(-260, -290, 520, 640);
        ctx.fillStyle = '#b8302a'; ctx.font = '800 60px Inter'; ctx.fillText(months[k % 8], 0, -180); ctx.font = '800 300px Inter'; ctx.fillStyle = k % 7 === 5 ? '#b8302a' : '#1e1e22'; ctx.fillText(String(days[k % 8]), 0, 120);
        ctx.fillStyle = '#5a5a5a'; ctx.font = '600 40px Inter'; ctx.fillText(['FRIDAY', 'SATURDAY', 'SUNDAY', 'MONDAY', 'TUESDAY', 'WEDNESDAY', 'THURSDAY', 'FRIDAY'][k % 8], 0, 250); ctx.restore(); };
    page(n + 1, 0, 0, 0, 1); page(n, 0, 0, 0, 1);
    for (let k = 0; k < n; k++) { const d = t - beats[k]; if (d > 0.6) continue; page(k, 500 * d + 600 * d * d, -900 * d + 900 * d * d, 1.2 * d, 1 - d / 0.6); }
}, { post: { grade: 'rgba(70,100,90,0.15)' }, name: 'K2 calendar' });
// ---------------------------------------------------------------- L · 17.143 – 19.714: the waiting. Apa on a stool by
// Bolat's bed, holding his hand; the light goes from noon to night; Daulet at the window with his phone.
shot(17.1429, 19.7143, (ctx, lt, t, dur) => {
    const u = lt / dur, cam = { x: 80 - 40 * u, y: 160, z: 1.32, r: 0 }, sun = lerp(0.35, 0.95, u);
    soft(ctx, 'l', 3, c => { svWard(c, t, cam, { sun, fast: 10, clockK: 300 }); });
    L(ctx, cam, 1, () => {
        // Daulet, soft, at the window: the phone's glow on his face as the room darkens
        soft(ctx, 'lD', 3, c => { const ex = ttMix(TT_EX.worried, { lookY: 0.5, yaw: 0.3 }, 1); svHead(c, 220, 760, 0.6, DAULET, ex, LT_WARD, t); glow(c, 260, 980, 120, '#a8c8ff', 0.5 * smooth(span(u, 0.4, 1))); });
        svBed(ctx, 40, 1700, 1400, 1.0); svPillow(ctx, 300, 1380, 340, 120);
        svBlanket(ctx, 420, 1420, 900, t);
        svSleeper(ctx, 300, 1260, 0.62, BOLAT, t);
        // Apa leans on her stool, her hand on his blanket; she rocks a little (prayer), lips moving
        const ex = ttMix(TT_EX.grief, { lookX: -0.4, lookY: 0.35, tear: 0.4 }, 1); ex.yaw = -0.3; ex.jaw = 0.04 + 0.04 * Math.max(0, Math.sin(t * 9)); ex.roll = 0.05 * Math.sin(t * 1.3);
        svHead(ctx, 800 + 10 * Math.sin(t * 1.3), 980, 0.95, APA, ex, LT_WARD, t);
        svArmIK(ctx, [640, 1290], [560, 1470], 0.7, -1, APA.skin, LT_WARD, { curl: 0.35, sleeve: APA.colors.dress, side: -1, wrist: -0.2 });
    });
    const night = smooth(span(u, 0.55, 1)); ctx.fillStyle = `rgba(10,16,40,${0.5 * night})`; ctx.fillRect(0, 0, W, H);
    if (night > 0) { ctx.save(); ctx.globalCompositeOperation = 'screen'; glow(ctx, 900, 160, 600, '#ffe8b0', 0.18 * night); ctx.restore(); }   // the corridor lamp
}, { post: { grade: 'rgba(70,100,90,0.2)' }, name: 'L waiting' });
// ---------------------------------------------------------------- M · 19.714 – 22.286: he wakes. The eyes open on the
// first stop-hit, dart on the next two; in the gap (dombra alone) he stares, not knowing where he is.
shot(19.7143, 22.2857, (ctx, lt, t, dur) => {
    const cam = { x: 0, y: 0, z: 1, r: 0 }, o1 = svStep(t, 20.5714, 0.07, 0.15), d2 = svHit(t, 20.8929, 0.2), d3 = svHit(t, 21.2143, 0.2), gap = smooth(span(t, 21.32, 22.0));
    soft(ctx, 'm', 9, c => { svWard(c, t, { x: 200, y: 200, z: 1.6, r: -0.2 }, { sun: 0.15, fast: 1 }); });
    ctx.fillStyle = 'rgba(0,0,0,0.12)'; ctx.fillRect(0, 0, W, H);
    // ECU, the head on the pillow tilted; eyes open; the pupils jump on the stabs
    svPillow(ctx, 520, 1500, 1300, 420);
    const ex = svSleepEx(1 - o1, t); ex.open = clamp(0.05 + 0.85 * o1 + 0.15 * (d2 + d3)); ex.blink = 0;
    ex.roll = -0.32 - 0.05 * gap; ex.yaw = 0.08; ex.pitch = -0.05;
    ex.lookX = t < 20.8929 ? 0 : t < 21.2143 ? -0.55 : 0.5 - 0.5 * gap; ex.lookY = t < 21.2143 ? -0.1 : -0.25;
    ex.browIn = 0.6 * o1 + 0.3 * gap; ex.browUp = 0.5 * o1 + 0.25 * (d2 + d3); ex.wide = 0.25 * (d2 + d3); ex.jaw = 0.05 + 0.1 * gap; ex.squint = 0.2 * gap;
    svHead(ctx, 520, 860 + 10 * Math.sin(t * 1.4), 1.55, BOLAT, ex, LT_WARD, t);
    svBlanket(ctx, -200, 2100, 1600, t);
}, { post: { grade: 'rgba(70,100,90,0.2)' }, name: 'M he wakes' });
// ---------------------------------------------------------------- N · 22.286 – 24.000: over Apa's shoulder; he looks at
// her and does not know her. Dr Ainur checks his pupils with a penlight.
shot(22.2857, 24.0, (ctx, lt, t, dur) => {
    const cam = { x: -40 + 30 * lt, y: 80, z: 1.25, r: 0 };
    soft(ctx, 'n', 4, c => svWard(c, t, cam, { sun: 0.2 }));
    L(ctx, cam, 1, () => {
        svPillow(ctx, 520, 1180, 600, 200);
        const ex = ttMix(TT_EX.dazed, { lookX: 0.45, lookY: 0.1 }, 1); ex.yaw = 0.25; ex.open = 0.75 + 0.1 * Math.sin(t * 2); ex.browIn = 0.6 + 0.2 * Math.sin(t * 1.5);
        svHead(ctx, 520, 860, 0.9, BOLAT, ex, LT_WARD, t);
        // the doctor on the far side, penlight in hand, its glow in his eye
        const exD = ttMix(TT_EX.focus, { lookX: -0.4, lookY: 0.15 }, 1); exD.yaw = -0.35; svHead(ctx, 150, 720, 0.82, AINUR, exD, LT_WARD, t);
        const pl = [330 + 20 * Math.sin(t * 3), 840]; ctx.strokeStyle = '#3a3e44'; ctx.lineWidth = 12; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(pl[0] - 70, pl[1] + 40); ctx.lineTo(pl[0], pl[1]); ctx.stroke(); glow(ctx, pl[0] + 10, pl[1] - 4, 90, '#fff8e0', 0.7); glow(ctx, 470, 860, 30, '#ffffff', 0.5);
    });
    // Apa's shoulder and kerchief, out of focus in the near foreground (OTS), right
    soft(ctx, 'nA', 8, c => { const ex = ttMix(TT_EX.worried, { yaw: -0.45 }, 1); svHead(c, 1060, 900, 1.6, APA, ex, LT_WARD, t); });
}, { post: { grade: 'rgba(70,100,90,0.2)' }, name: 'N OTS: he does not know her' });
// ---------------------------------------------------------------- O / P · 24.000 – 32.571: HALLUCINATIONS (his POV).
// The base scene is rendered into a buffer and re-drawn in warped strips: walls stretch and breathe on the dombra
// runs, shadows on the wall stand up and walk on the kobyz notes; the drip stand becomes a thin tall figure; at home
// the carpet's medallions open into eyes; the doorway pulls away into a corridor.
function svWarpDraw(ctx, src, t, k, o = {}) {
    const n = 96, sh = H / n;
    for (let i = 0; i < n; i++) { const y = i * sh, u = y / H, dx = k * (Math.sin(u * 7 + t * 2.4) * 60 + Math.sin(u * 17 - t * 4) * 18) * (o.dx ?? 1), sx = 1 + k * 0.25 * Math.sin(u * 3 + t * 1.3) * (o.sx ?? 1);
        ctx.drawImage(src, 0, y, W, sh + 1, W / 2 - W * sx / 2 + dx, y, W * sx, sh + 1); }
}
function svShadowFigure(ctx, x, y, h, t, a, seed = 1, reach = 0) {
    ctx.save(); ctx.translate(x, y); ctx.globalAlpha = a; ctx.fillStyle = 'rgba(8,10,16,0.85)'; ctx.filter = 'blur(6px)';
    const sw = Math.sin(t * 1.5 + seed) * 0.05; ctx.rotate(sw);
    ctx.beginPath(); ctx.ellipse(0, -h, h * 0.07, h * 0.09, 0, 0, TAU); ctx.fill();
    ctx.beginPath(); ctx.moveTo(-h * 0.1, -h * 0.9); ctx.quadraticCurveTo(-h * 0.14, -h * 0.4, -h * 0.06, 0); ctx.lineTo(h * 0.06, 0); ctx.quadraticCurveTo(h * 0.14, -h * 0.4, h * 0.1, -h * 0.9); ctx.closePath(); ctx.fill();
    ctx.lineWidth = h * 0.035; ctx.strokeStyle = 'rgba(8,10,16,0.85)'; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(h * 0.08, -h * 0.85); ctx.quadraticCurveTo(h * (0.3 + reach * 0.4), -h * (0.6 + reach * 0.2), h * (0.25 + reach * 0.7), -h * (0.3 + reach * 0.3)); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-h * 0.08, -h * 0.85); ctx.quadraticCurveTo(-h * 0.25, -h * 0.5, -h * 0.2, -h * 0.2); ctx.stroke();
    ctx.restore();
}
shot(24.0, 27.4286, (ctx, lt, t, dur) => {
    const k = 0.25 + 0.75 * smooth(lt / dur) + 0.3 * svPls(SV_ACC, t, 0.15), buf = pooled('halO', W, H), b = buf.getContext('2d');
    b.setTransform(1, 0, 0, 1, 0, 0); b.fillStyle = '#000'; b.fillRect(0, 0, W, H);
    const cam = { x: 120 + 40 * Math.sin(t * 0.7), y: 60, z: 1.12 + 0.06 * Math.sin(t * 0.9), r: 0.03 * Math.sin(t * 0.8) };
    svWard(b, t, cam, { sun: 0.9, fast: 1 });
    L(b, cam, 1, () => {
        // the drip stand: stretched tall and thin, its bag a head that turns toward us
        const gx = 860, st = 1 + 0.6 * k; b.save(); b.translate(gx, 1600); b.scale(1, st); svDrip(b, 0, 0, 1, t); b.restore();
        if (k > 0.6) { b.fillStyle = `rgba(10,10,14,${0.6 * (k - 0.6) / 0.4})`; ellipse(b, gx - 20, 1600 - 820 * st, 46, 70); b.fill(); }
        svBed(b, 100, 1600, 900, 0.8); svBlanket(b, 260, 1360, 700, t, { breath: 0.4 });
    });
    // shadows on the wall stand up and walk, one step per kobyz note / accent
    const steps = SV_ACC.filter(x => x < t && x > 24).length;
    for (let i = 0; i < 3; i++) svShadowFigure(b, 300 + i * 260 + steps * 14 * (i % 2 ? 1 : -1), 1350, 700 + i * 80, t, clamp(k - 0.2 * i), i + 1, 0.4 * k);
    b.fillStyle = `rgba(20,10,40,${0.35 * k})`; b.fillRect(0, 0, W, H);
    svWarpDraw(ctx, buf, t, k);
    // his own lids at the edge of the frame (POV), heavy, blinking slow
    svLids(ctx, 0.12 + 0.1 * Math.sin(t * 1.7) + 0.5 * Math.max(0, Math.sin(t * 0.9 - 1)) ** 8, { col: '#08040a' });
}, { post: { grade: 'rgba(80,60,130,0.32)', vig: 1 }, name: 'O halluc: ward' });
shot(27.4286, 32.5714, (ctx, lt, t, dur) => {
    const call = svPls(SV_KOB, t, 0.35), k = 0.6 + 0.3 * call + 0.1 * Math.sin(t * 2), buf = pooled('halP', W, H), b = buf.getContext('2d');
    b.setTransform(1, 0, 0, 1, 0, 0); b.fillStyle = '#000'; b.fillRect(0, 0, W, H);
    const cam = { x: -40 + 30 * Math.sin(t * 0.6), y: -40 + 20 * lt, z: 1.0 + 0.06 * lt, r: -0.03 * Math.sin(t * 0.7) };
    svKitchen(b, t, cam, { clockK: -900 });
    // the carpet's medallions open into eyes on the kobyz notes and follow him
    L(b, cam, 0.92, () => { for (let i = 0; i < 2; i++) for (let j = 0; j < 4; j++) { const mx = -100 - 20 + 150 + i * 260, my = 120 + 150 + j * 175, op = clamp(call * 1.4 - (i + j) * 0.1) * smooth(span(t, 27.5, 28.2));
        if (op <= 0.02) continue; b.fillStyle = '#f2ece0'; b.beginPath(); b.ellipse(mx, my, 50, 24 * op, 0, 0, TAU); b.fill(); b.fillStyle = '#1a1016'; ellipse(b, mx + 14 * Math.sin(t * 0.8 + i), my, 16 * op, 16 * op); b.fill(); b.fillStyle = '#ffffff'; ellipse(b, mx + 18, my - 4, 4 * op, 4 * op); b.fill(); } });
    // a coat on the door hook stands as a man; the table pulls away into a long corridor of light
    L(b, cam, 1, () => { const stand = smooth(span(t, 29.14, 30.2)); b.save(); b.translate(1000, 1500); b.scale(1, 1 + 0.5 * stand); svShadowFigure(b, 0, 0, 900, t, 0.5 + 0.5 * stand, 7, stand); b.restore();
        svTable(b, t, -160, 1240, 1290 + 120 * call, 1640); svTeapot(b, 400, 1420 + 60 * call, 0.9 - 0.3 * call, t); });
    b.fillStyle = `rgba(30,10,50,${0.3 + 0.2 * call})`; b.fillRect(0, 0, W, H);
    svWarpDraw(ctx, buf, t, k, { dx: 1.2, sx: 1.4 });
    // chromatic double: a faint offset copy breathes on the calls
    ctx.save(); ctx.globalAlpha = 0.25 * call; ctx.globalCompositeOperation = 'screen'; ctx.drawImage(buf, 18 * call, 0); ctx.restore();
    svLids(ctx, 0.1 + 0.08 * Math.sin(t * 1.3), { col: '#08040a' });
}, { post: { grade: 'rgba(80,60,130,0.32)', vig: 1 }, name: 'P halluc: the kitchen' });
