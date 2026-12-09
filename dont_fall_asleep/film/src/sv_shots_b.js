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
    // the ward clock, close: the hands race (hours in a second) under the first kobyz cry; the shadow of the window
    // frame sweeps over the wall as the sun crosses; day goes to night and back
    const cam = { x: 0, y: 0, z: 1.0 + 0.08 * lt, r: -0.03 }, ck = 3 * 3600 + (lt * 60000), day = 0.5 + 0.5 * Math.cos(ck / 86400 * TAU - Math.PI);
    L(ctx, cam, 1, () => {
        ctx.fillStyle = col(mix('#2a3438', '#d8dcd4', day)); ctx.fillRect(-200, -200, W + 400, H + 400); svStains(ctx, 0, 0, W, H, 10, '#6a7060', 93);
        ctx.save(); ctx.globalCompositeOperation = 'multiply'; const sa = ck / 86400 * TAU; ctx.fillStyle = `rgba(20,30,40,${0.35 * day})`; for (const dx of [-1, 1]) { ctx.save(); ctx.translate(540, 960); ctx.rotate(sa * 0.3); ctx.fillRect(dx * 260 - 20, -1400, 40, 2800); ctx.restore(); } ctx.restore();
        const cx = 540, cy = 860, R = 330; ctx.fillStyle = 'rgba(0,0,0,0.35)'; ellipse(ctx, cx + 30, cy + 40, R + 30, R + 30); ctx.fill();
        ctx.fillStyle = '#2a2a2a'; ellipse(ctx, cx, cy, R + 26, R + 26); ctx.fill(); ctx.fillStyle = rg(ctx, cx - 60, cy - 80, 20, R, [[0, '#fbfaf4'], [1, '#d8d4c8']]); ellipse(ctx, cx, cy, R, R); ctx.fill();
        ctx.fillStyle = '#1a1a1a'; ctx.font = '700 64px Inter'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; for (let k = 1; k <= 12; k++) { const a = k / 12 * TAU - Math.PI / 2; ctx.fillText(String(k), cx + Math.cos(a) * (R - 64), cy + Math.sin(a) * (R - 64)); }
        ctx.strokeStyle = '#1a1a1a'; for (let k = 0; k < 60; k++) { const a = k / 60 * TAU; ctx.lineWidth = k % 5 ? 2 : 5; ctx.beginPath(); ctx.moveTo(cx + Math.cos(a) * (R - 14), cy + Math.sin(a) * (R - 14)); ctx.lineTo(cx + Math.cos(a) * (R - (k % 5 ? 26 : 34)), cy + Math.sin(a) * (R - (k % 5 ? 26 : 34))); ctx.stroke(); }
        const ha = ck / 43200 * TAU - Math.PI / 2, ma = ck / 3600 * TAU - Math.PI / 2; ctx.lineCap = 'round';
        ctx.save(); ctx.filter = 'blur(3px)'; ctx.globalAlpha = 0.3; for (let q = 1; q < 6; q++) { const m2 = (ck - q * 300) / 3600 * TAU - Math.PI / 2; ctx.lineWidth = 12; ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx + Math.cos(m2) * (R - 60), cy + Math.sin(m2) * (R - 60)); ctx.stroke(); } ctx.restore();
        ctx.lineWidth = 20; ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx + Math.cos(ha) * (R - 140), cy + Math.sin(ha) * (R - 140)); ctx.stroke(); ctx.lineWidth = 12; ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx + Math.cos(ma) * (R - 50), cy + Math.sin(ma) * (R - 50)); ctx.stroke();
        ctx.fillStyle = '#1a1a1a'; ellipse(ctx, cx, cy, 22, 22); ctx.fill(); ctx.fillStyle = 'rgba(255,255,255,0.3)'; ellipse(ctx, cx - 130, cy - 160, 150, 60, -0.6); ctx.fill();
        ctx.fillStyle = '#5a5a5a'; ctx.font = '600 30px Inter'; ctx.fillText('СДЕЛАНО В СССР', cx, cy + 150);
    });
    ctx.fillStyle = `rgba(10,14,30,${0.45 * (1 - day)})`; ctx.fillRect(0, 0, W, H);
}, { post: { grade: 'rgba(70,100,90,0.2)' }, name: 'K1 the clock races' });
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
// O1 · 24.000 – 25.714: the ward breathes; on the 24.857 riser the shadows on the wall stand up off the floor
shot(24.0, 25.7143, (ctx, lt, t, dur) => {
    const k = 0.3 + 0.5 * smooth(lt / dur) + 0.3 * svPls(SV_ACC, t, 0.15), buf = pooled('halO', W, H), b = buf.getContext('2d'), rise = easeOut(span(t, 24.72, 24.95), 2);
    b.setTransform(1, 0, 0, 1, 0, 0); b.fillStyle = '#000'; b.fillRect(0, 0, W, H);
    const cam = { x: 120 + 40 * Math.sin(t * 0.7), y: 60, z: 1.12 + 0.06 * Math.sin(t * 0.9), r: 0.03 * Math.sin(t * 0.8) };
    svWard(b, t, cam, { sun: 0.9, fast: 1 });
    L(b, cam, 1, () => { const gx = 860, st = 1 + 0.5 * k; b.save(); b.translate(gx, 1600); b.scale(1, st); svDrip(b, 0, 0, 1, t); b.restore();
        b.fillStyle = `rgba(10,10,14,${0.7 * rise})`; ellipse(b, gx - 20, 1600 - 820 * st, 46, 70); b.fill();
        svBed(b, 100, 1600, 900, 0.8); svBlanket(b, 260, 1360, 700, t, { breath: 0.4 }); });
    for (let i = 0; i < 3; i++) { b.save(); b.translate(0, 1350); b.scale(1, Math.max(0.02, rise)); svShadowFigure(b, 300 + i * 260 + 20 * Math.sin(t * 2 + i), 0, 700 + i * 80, t, 0.9, i + 1, 0.3 * k); b.restore(); }
    b.fillStyle = `rgba(20,10,40,${0.3 + 0.2 * k})`; b.fillRect(0, 0, W, H);
    svWarpDraw(ctx, buf, t, k);
    svLids(ctx, 0.12 + 0.1 * Math.sin(t * 1.7), { col: '#08040a' });
}, { post: { grade: 'rgba(80,60,130,0.32)', vig: 1 }, name: 'O1 halluc: shadows stand up' });
// O2 · 25.714 – 27.429: he lies looking up. Cracks run across the ceiling on the accents; on the 26.571 hook peak the
// milk-glass lamp opens into an eye and looks down at him; its pupil snaps small on 27.0
shot(25.7143, 27.4286, (ctx, lt, t, dur) => {
    const buf = pooled('halO2', W, H), b = buf.getContext('2d'), acc = [25.7143, 26.1429, 26.5714, 27.0], n = acc.filter(a => t >= a).length, cr = acc.reduce((m, a) => m + clamp((t - a) / 0.12), 0);
    b.setTransform(1, 0, 0, 1, 0, 0);
    b.fillStyle = rg(b, 540, 820, 60, 1300, [[0, '#d8d4cc'], [0.6, '#a8a49c'], [1, '#4a4844']]); b.fillRect(0, 0, W, H);
    svStains(b, 0, 0, W, H, 14, '#6a6050', 91); svNoise(b, 0, 0, W, H, 600, '#3a3630', 0.15, 92, 4);
    // the cracks: branching lines from the lamp, a new generation on each accent
    const r = rngFrom(17); b.strokeStyle = 'rgba(40,34,30,0.8)'; b.lineCap = 'round';
    const branch = (x, y, a, len, w, depth) => { if (depth > 4) return; const grow = clamp(cr - depth); if (grow <= 0) return; const ex = x + Math.cos(a) * len * grow, ey = y + Math.sin(a) * len * grow; b.lineWidth = w; b.beginPath(); b.moveTo(x, y); b.quadraticCurveTo((x + ex) / 2 + (r() - 0.5) * 60, (y + ey) / 2 + (r() - 0.5) * 60, ex, ey); b.stroke(); if (grow >= 1) { branch(ex, ey, a + (r() - 0.5) * 1.2, len * 0.7, w * 0.7, depth + 1); branch(ex, ey, a + (r() - 0.5) * 1.4, len * 0.6, w * 0.6, depth + 1); } };
    for (let k = 0; k < 7; k++) branch(540 + Math.cos(k) * 170, 820 + Math.sin(k) * 170, k * 0.9 + 0.3, 220, 5, 0);
    // the lamp (plafond): a frosted dome in a brass ring; the eye inside it opens on 26.571
    const eo = smooth(span(t, 26.5, 26.7)), pup = lerp(70, 28, smooth(span(t, 27.0, 27.08))), look = Math.sin(t * 1.3) * 18;
    b.fillStyle = '#8a7040'; ellipse(b, 540, 820, 190, 190); b.fill(); b.fillStyle = rg(b, 500, 780, 10, 180, [[0, '#ffffff'], [0.7, '#f0ece0'], [1, '#b8b0a0']]); ellipse(b, 540, 820, 172, 172); b.fill();
    if (eo > 0) { b.save(); b.beginPath(); b.ellipse(540, 820, 172, 172 * eo, 0, 0, TAU); b.clip(); b.fillStyle = '#f4ece4'; b.fillRect(300, 600, 500, 500);
        b.strokeStyle = 'rgba(200,60,60,0.4)'; b.lineWidth = 2; for (let k = 0; k < 10; k++) { b.beginPath(); b.moveTo(540 + Math.cos(k) * 170, 820 + Math.sin(k) * 170); b.quadraticCurveTo(540 + Math.cos(k) * 120, 820 + Math.sin(k * 2) * 100, 540 + Math.cos(k) * 110, 820 + Math.sin(k) * 90); b.stroke(); }
        b.fillStyle = rg(b, 540 + look, 820, 10, 110, [[0, '#3a2a1a'], [0.6, '#6a4a2a'], [1, '#2a1a10']]); ellipse(b, 540 + look, 820, 105, 105); b.fill(); b.fillStyle = '#050304'; ellipse(b, 540 + look, 820, pup, pup); b.fill(); b.fillStyle = 'rgba(255,255,255,0.8)'; ellipse(b, 500 + look, 780, 20, 14); b.fill(); b.restore();
        b.strokeStyle = '#4a3a20'; b.lineWidth = 10; b.beginPath(); b.ellipse(540, 820, 172, 172 * eo, 0, 0, TAU); b.stroke(); }
    glow(b, 540, 820, 600, 'rgba(255,240,210,1)', 0.25 * (1 - eo));
    b.fillStyle = `rgba(30,10,50,${0.35})`; b.fillRect(0, 0, W, H);
    svWarpDraw(ctx, buf, t, 0.35 + 0.3 * svPls(acc, t, 0.2), { dx: 0.7, sx: 0.6 });
    flash(ctx, 0.18 * svHit(t, 26.5714, 0.08), '255,240,220');
    svLids(ctx, 0.18 + 0.08 * Math.sin(t * 1.9), { col: '#08040a' });
}, { post: { grade: 'rgba(80,60,130,0.3)', vig: 1 }, name: 'O2 halluc: the ceiling eye' });
// P1 · 27.429 – 29.143: home. The wall carpet, close: its medallions open into eyes, two on each accent, all on him
shot(27.4286, 29.1429, (ctx, lt, t, dur) => {
    const buf = pooled('halP', W, H), b = buf.getContext('2d'), acc = [27.4286, 27.75, 28.2857, 28.9286];
    b.setTransform(1, 0, 0, 1, 0, 0); b.fillStyle = '#000'; b.fillRect(0, 0, W, H);
    const cam = { x: -424 + 30 * Math.sin(t * 0.6), y: -467 + 20 * Math.sin(t * 0.5), z: 1.9 + 0.12 * lt, r: -0.04 * Math.sin(t * 0.7) };
    svKitchen(b, t, cam, { clockK: -900 });
    L(b, cam, 0.92, () => { const order = [[0, 1], [1, 2], [0, 0], [1, 3], [1, 0], [0, 3], [0, 2], [1, 1]];
        order.forEach(([i, j], q) => { const te = acc[Math.floor(q / 2)] + (q % 2) * 0.05, op = t < te ? 0 : svStep(t, te, 0.09, 0.15); if (op <= 0.01) return;
            const mx = -120 + 150 + i * 260, my = 120 + 150 + j * 175, gx = Math.sin(t * 0.9 + q) * 6 + 10 * svPls(SV_ACC, t, 0.1) * (q % 2 ? 1 : -1), o2 = Math.min(op, 1.1);
            b.save(); b.beginPath(); b.moveTo(mx - 62, my); b.quadraticCurveTo(mx, my - 52 * o2, mx + 62, my); b.quadraticCurveTo(mx, my + 52 * o2, mx - 62, my); b.closePath(); b.fillStyle = '#efe6da'; b.fill(); b.clip();
            b.fillStyle = rg(b, mx + gx, my, 4, 30, [[0, '#120a08'], [0.45, '#4a2a18'], [1, '#2a1810']]); ellipse(b, mx + gx, my, 30, 30); b.fill(); b.fillStyle = '#050304'; ellipse(b, mx + gx, my, 13, 13); b.fill(); b.fillStyle = '#fff'; ellipse(b, mx + gx - 9, my - 9, 5, 4); b.fill();
            b.fillStyle = 'rgba(0,0,0,0.3)'; b.fillRect(mx - 70, my - 60, 140, 26); b.restore(); }); });
    b.fillStyle = 'rgba(30,10,50,0.3)'; b.fillRect(0, 0, W, H);
    svWarpDraw(ctx, buf, t, 0.45 + 0.25 * svPls(acc, t, 0.25), { dx: 1, sx: 1.2 });
    ctx.save(); ctx.globalAlpha = 0.2 * svPls(acc, t, 0.2); ctx.globalCompositeOperation = 'screen'; ctx.drawImage(buf, 16, 0); ctx.restore();
    svLids(ctx, 0.1 + 0.08 * Math.sin(t * 1.3), { col: '#08040a' });
}, { post: { grade: 'rgba(80,60,130,0.32)', vig: 1 }, name: 'P1 halluc: the carpet watches' });
// P2 · 29.143 – 30.536: he looks down into his tea. His reflection is asleep - then on the kobyz notes it opens its eyes
// (29.143), looks aside (29.786), stares (30.214); the dombra accents ripple the surface
shot(29.1429, 30.5357, (ctx, lt, t, dur) => {
    const cx = 540, cy = 900, R = 470, rip = [29.5714, 30.0, 30.4286], kb = [29.1429, 29.7857, 30.2143];
    ctx.fillStyle = '#20141a'; ctx.fillRect(0, 0, W, H);
    // the oilcloth under the bowl, the bowl's cobalt net seen from above
    ctx.save(); ctx.translate(cx, cy); ctx.rotate(0.1 * Math.sin(t * 0.5)); svOilcloth(ctx, -900, -1200, 1800, 2400, 11); ctx.restore(); ctx.fillStyle = 'rgba(20,10,30,0.45)'; ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = '#e8ecf0'; ellipse(ctx, cx, cy, R + 70, R + 70); ctx.fill(); ctx.save(); ctx.beginPath(); ctx.arc(cx, cy, R + 70, 0, TAU); ctx.arc(cx, cy, R + 4, 0, TAU, true); ctx.clip();
    ctx.strokeStyle = '#1e3a9a'; ctx.lineWidth = 5; for (let k = 0; k < 48; k++) { const a = k / 48 * TAU; ctx.beginPath(); ctx.moveTo(cx + Math.cos(a) * R, cy + Math.sin(a) * R); ctx.lineTo(cx + Math.cos(a + 0.2) * (R + 70), cy + Math.sin(a + 0.2) * (R + 70)); ctx.stroke(); ctx.beginPath(); ctx.moveTo(cx + Math.cos(a) * R, cy + Math.sin(a) * R); ctx.lineTo(cx + Math.cos(a - 0.2) * (R + 70), cy + Math.sin(a - 0.2) * (R + 70)); ctx.stroke(); }
    ctx.restore(); ctx.strokeStyle = '#c8962a'; ctx.lineWidth = 8; ellipse(ctx, cx, cy, R + 66, R + 66); ctx.stroke();
    // the tea: dark amber, his face reflected in it (mirrored, tinted), ripples on the accents
    ctx.save(); ctx.beginPath(); ctx.arc(cx, cy, R, 0, TAU); ctx.clip(); ctx.fillStyle = rg(ctx, cx - 80, cy - 100, 20, R, [[0, '#8a5a2a'], [1, '#3a2010']]); ctx.fillRect(cx - R, cy - R, 2 * R, 2 * R);
    const wob = rip.reduce((m, a) => m + svHit(t, a, 0.35) * Math.sin((t - a) * 30), 0);
    const ex = svSleepEx(1, t); const o1 = t >= kb[0] ? svStep(t, kb[0], 0.1, 0.2) : 0;
    Object.assign(ex, { blink: 0, open: Math.min(1.1, o1), wide: 0.6 * (t >= kb[2] ? 1 : 0), lookX: t >= kb[1] ? (t >= kb[2] ? 0 : -0.8) : 0, lookY: -0.1, browUp: 0.3 * o1, yaw: 0, roll: 0.05 * wob, pitch: 0 });
    ctx.globalAlpha = 0.62; ctx.save(); ctx.translate(cx, cy + 60); ctx.scale(-1 * (1 + 0.02 * wob), 1 - 0.02 * wob); ttFace(ctx, 0, 0, 1.2, BOLAT, ex, LT_LAMP, t, { bust: false }); ctx.restore(); ctx.globalAlpha = 1;
    ctx.fillStyle = 'rgba(120,70,30,0.35)'; ctx.fillRect(cx - R, cy - R, 2 * R, 2 * R);
    for (const a of rip) { const d = t - a; if (d < 0 || d > 1) continue; ctx.strokeStyle = `rgba(255,220,170,${0.5 * (1 - d)})`; ctx.lineWidth = 4; for (let k = 0; k < 3; k++) { ellipse(ctx, cx, cy, 30 + (d * 600 - k * 60), 30 + (d * 600 - k * 60)); ctx.stroke(); } }
    ctx.fillStyle = 'rgba(255,240,210,0.35)'; ellipse(ctx, cx - 160, cy - 220, 120, 40, -0.4); ctx.fill(); ctx.restore();
    svLids(ctx, 0.12 + 0.08 * Math.sin(t * 1.5), { col: '#08040a' });
}, { post: { grade: 'rgba(90,60,120,0.28)', vig: 1 }, name: 'P2 halluc: the reflection wakes' });
// P3 · 30.536 – 32.571: the kitchen doorway stretches into a corridor of doorways. At its far end a man made of shadow;
// on each accent he is one doorway nearer (30.857 31.179 31.714 32.357); the corridor breathes; cut on the kobyz peak
shot(30.5357, 32.5714, (ctx, lt, t, dur) => {
    const buf = pooled('halP3', W, H), b = buf.getContext('2d'), acc = [30.5357, 30.8571, 31.1786, 31.7143, 32.3571], st = acc.filter(a => t >= a).length;
    b.setTransform(1, 0, 0, 1, 0, 0); b.fillStyle = '#0a0608'; b.fillRect(0, 0, W, H);
    const vx = 540 + 30 * Math.sin(t * 0.8), vy = 880, N = 12, br = 0.04 * Math.sin(t * 2.2);
    for (let k = N; k >= 0; k--) { const z = 1 + k * (0.55 + br), s = 1 / z, w = 760 * s, h = 1500 * s, x = vx - w / 2, y = vy - h * 0.55;
        // the walls between this frame and the next: wallpaper and the green dado, darker with depth
        const s2 = 1 / (1 + (k + 1) * (0.55 + br)), w2 = 760 * s2, h2 = 1500 * s2, x2 = vx - w2 / 2, y2 = vy - h2 * 0.55, dk = clamp(k / N);
        b.fillStyle = col(mix('#a89880', '#1a1418', dk)); b.beginPath(); b.moveTo(x, y); b.lineTo(x2, y2); b.lineTo(x2, y2 + h2 * 0.6); b.lineTo(x, y + h * 0.6); b.fill(); b.beginPath(); b.moveTo(x + w, y); b.lineTo(x2 + w2, y2); b.lineTo(x2 + w2, y2 + h2 * 0.6); b.lineTo(x + w, y + h * 0.6); b.fill();
        b.fillStyle = col(mix('#5a8a82', '#0e1414', dk)); b.beginPath(); b.moveTo(x, y + h * 0.6); b.lineTo(x2, y2 + h2 * 0.6); b.lineTo(x2, y2 + h2); b.lineTo(x, y + h); b.fill(); b.beginPath(); b.moveTo(x + w, y + h * 0.6); b.lineTo(x2 + w2, y2 + h2 * 0.6); b.lineTo(x2 + w2, y2 + h2); b.lineTo(x + w, y + h); b.fill();
        b.fillStyle = col(mix('#5a3020', '#0a0606', dk)); b.beginPath(); b.moveTo(x, y + h); b.lineTo(x2, y2 + h2); b.lineTo(x2 + w2, y2 + h2); b.lineTo(x + w, y + h); b.fill();
        b.fillStyle = col(mix('#d8d0c0', '#14100e', dk)); b.beginPath(); b.moveTo(x, y); b.lineTo(x2, y2); b.lineTo(x2 + w2, y2); b.lineTo(x + w, y); b.fill();
        b.strokeStyle = col(mix('#f0ece4', '#1a1614', dk)); b.lineWidth = 30 * s; b.strokeRect(x, y, w, h); }
    // the light at the end, and him: one doorway nearer on each accent
    glow(b, vx, vy - 40, 200, 'rgba(255,230,190,1)', 0.6);
    const dIdx = [11, 8, 6, 4, 2, 0.35][st] ?? 0.35, zf = 1 + dIdx * 0.55, sf = 1 / zf, fh = 1380 * sf;
    svShadowFigure(b, vx + 20 * sf * Math.sin(t * 3), vy - 1500 * sf * 0.55 + 1500 * sf, fh, t, 1, 9, 0.3 + 0.1 * st);
    b.fillStyle = 'rgba(30,10,50,0.3)'; b.fillRect(0, 0, W, H);
    svWarpDraw(ctx, buf, t, 0.3 + 0.35 * svPls(acc, t, 0.18), { dx: 0.8, sx: 0.8 });
    flash(ctx, 0.12 * svHit(t, acc[st - 1] ?? -9, 0.06), '20,0,30');
    svLids(ctx, 0.12 + 0.12 * smooth(span(t, 32.2, 32.55)) + 0.06 * Math.sin(t * 1.5), { col: '#08040a' });
}, { post: { grade: 'rgba(80,50,120,0.32)', vig: 1 }, name: 'P3 halluc: the corridor' });
