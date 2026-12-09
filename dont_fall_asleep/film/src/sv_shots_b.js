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
    L(ctx, cam, 0.95, () => { svScreen(ctx, 860, 1260, 420, 640, t); svTumbochka(ctx, 1010, 1270, 0.55, t); });
    // time-lapse: nurses and visitors flicker through as ghosts, one per beat - the only things that move fast
    L(ctx, cam, 0.97, () => { const beats = svEv('beat').filter(b => b >= 13.7 && b < 15.43);
        beats.forEach((b, i) => { const d = t - b; if (d < 0 || d > 0.42) return; const P = [NURSE, APA, AINUR, DAULET][i % 4], x = 200 + ((i * 397) % 800), dir = i % 2 ? 1 : -1;
            ctx.save(); ctx.globalAlpha = 0.5 * Math.sin(Math.PI * d / 0.42); ctx.filter = 'blur(4px)'; svFig(ctx, x + dir * 300 * d, 1330, 0.5, P, Object.assign(ttWalkPose(b * 3 + d * 6, { cad: 1 }), { dir }), LT_WARD, t, 0); ctx.restore(); }); });
    L(ctx, cam, 1, () => {
        svBedSleeper(ctx, 420, 1250, 0.62, VIKTOR, t, { breath: 0.6 });
        svTumbochka(ctx, 330, 1520, 0.7, t, { bag: false });
        svBedSleeper(ctx, 60, 1500, 0.85, LYUDA, t, { c1: '#b8a8a0', c2: '#6a5a58' });
        svDrip(ctx, 1000, 1640, 0.9, t);
        svBedSleeper(ctx, -260, 1880, 1.2, BOLAT, t);
    });
    // ceiling: two milk-glass lamps hanging into frame (on at night), and a soft IV pole in the near foreground
    L(ctx, cam, 1.06, () => { const nightL = smooth(clamp((1 - Math.sin(sun * Math.PI) - 0.4) / 0.6));
        for (const [lx, ly, ls] of [[330, 40, 0.9], [900, 120, 0.7]]) { ctx.strokeStyle = '#3a3a3a'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(lx, -200); ctx.lineTo(lx, ly); ctx.stroke(); ctx.fillStyle = col(mix('#d8d8d0', '#fff6dc', nightL)); ctx.beginPath(); ctx.ellipse(lx, ly + 40 * ls, 90 * ls, 50 * ls, 0, Math.PI, 0); ctx.fill(); }
        ctx.save(); ctx.globalCompositeOperation = 'screen'; glow(ctx, 330, 100, 700, '#ffe8b8', 0.35 * nightL); glow(ctx, 900, 160, 500, '#ffe8b8', 0.25 * nightL); ctx.restore(); });
    soft(ctx, 'jIV', 10, c => svIVPole(c, 1020, 2000, 1.4, t, { tx: -300, ex: -600, ey: -200 }));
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
        svTumbochka(ctx, 1040, 1700, 0.9, t);
        // the bedside lamp on the cabinet: switched on as dusk falls (17.571 accent: the click)
        { const on = t >= 18.4286 ? 1 : 0; ctx.fillStyle = '#3a4a3a'; ctx.fillRect(1100, 1430, 10, 120); ctx.fillStyle = on ? '#ffe2a8' : '#c8c0a0'; ctx.beginPath(); ctx.moveTo(1060, 1440); ctx.lineTo(1150, 1440); ctx.lineTo(1130, 1370); ctx.lineTo(1080, 1370); ctx.closePath(); ctx.fill(); }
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
    // the bedside lamp clicks on (18.429 accent): a warm pool on Apa's face and Bolat's pillow against the blue night
    { const on = t >= 18.4286 ? 1 - 0.3 * svHit(t, 18.4286, 0.05) : 0; if (on) { const c = cam; ctx.save(); ctx.translate(-(c.x) * 0, 0); svPractical(ctx, 1000, 1350, 900, '#ffb860', 0.42 * on); svPractical(ctx, 800, 1000, 420, '#ffc880', 0.25 * on); ctx.restore(); } }
    soft(ctx, 'lIV', 9, c => svIVPole(c, -60, 2100, 1.5, t, { tx: 500, ex: 700, ey: -400 }));
}, { post: { grade: 'rgba(70,100,90,0.2)' }, name: 'L waiting' });
// ---------------------------------------------------------------- M · 19.714 – 22.286: he wakes. The eyes open on the
// first stop-hit, dart on the next two; in the gap (dombra alone) he stares, not knowing where he is.
shot(19.7143, 22.2857, (ctx, lt, t, dur) => {
    const cam = { x: 0, y: 0, z: 1, r: 0 }, o1 = svStep(t, 20.5714, 0.07, 0.15), d2 = svHit(t, 20.8929, 0.2), d3 = svHit(t, 21.2143, 0.2), gap = smooth(span(t, 21.32, 22.0));
    soft(ctx, 'm', 9, c => { svWard(c, t, { x: 200, y: 200, z: 1.6, r: -0.2 }, { sun: 0.15, fast: 1 }); });
    ctx.fillStyle = 'rgba(0,0,0,0.12)'; ctx.fillRect(0, 0, W, H);
    // bokeh: the ceiling lamps and the window, out of focus behind him; they pulse with his first sight on the stop-hits
    ctx.save(); ctx.globalCompositeOperation = 'screen'; for (const [bx, by, br, c] of [[180, 220, 90, '#fff0d0'], [760, 120, 70, '#fff0d0'], [960, 420, 120, '#d8e8ff'], [420, 60, 50, '#fff0d0']]) { const k = 0.35 + 0.35 * (d2 + d3) + 0.2 * o1; ctx.fillStyle = col(c, 0.18 * k); ellipse(ctx, bx, by, br, br); ctx.fill(); ctx.strokeStyle = col(c, 0.25 * k); ctx.lineWidth = 3; ellipse(ctx, bx, by, br, br); ctx.stroke(); } ctx.restore();
    soft(ctx, 'mIV', 12, c => svIVPole(c, 980, 2000, 1.6, t, { tx: -200, ex: -300, ey: -300 }));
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
// ---------------------------------------------------------------- N · 22.286 – 24.0: HE DOES NOT KNOW HER. Bolat jerks
// up against the pillow, eyes wide, sweating, breathing hard. Apa (near, left, out of focus) reaches for his hand on
// 22.607; on 23.143 he recoils and throws up a hand against her; on the clap 23.571 her hand stops in the air.
// The frame pulses like a heartbeat on the kicks.
shot(22.2857, 24.0, (ctx, lt, t, dur) => {
    const reach = smooth(span(t, 22.6071, 22.95)), rec = svStep(t, 23.1429, 0.08, 0.2), stop = svHit(t, 23.5714, 0.15), recoil = t >= 23.1429 ? Math.min(1, rec) : 0;
    const beat = svPls([22.2857, 22.7143, 23.1429, 23.5714], t, 0.09), sh = shake(t, 3 + 9 * svHit(t, 23.1429, 0.12), 13, 26);
    const z = 1.0 + 0.025 * beat + 0.04 * lt / dur, cam = { x: -20, y: 60, z: 1.25, r: 0 };
    ctx.save(); ctx.translate(540 + sh.x, 960 + sh.y); ctx.scale(z, z); ctx.translate(-540, -960);
    soft(ctx, 'n', 6, c => svWard(c, t, cam, { sun: 0.1 }));
    ctx.fillStyle = 'rgba(10,20,40,0.25)'; ctx.fillRect(-100, -100, W + 200, H + 200);
    // the headboard bars and the pillow he is pressed against
    ctx.strokeStyle = '#8a9498'; ctx.lineWidth = 18; for (let k = 0; k < 5; k++) { ctx.beginPath(); ctx.moveTo(300 + k * 120, 560); ctx.lineTo(300 + k * 120, 1200); ctx.stroke(); } ctx.lineWidth = 26; ctx.beginPath(); ctx.moveTo(260, 560); ctx.lineTo(820, 560); ctx.stroke();
    svPillow(ctx, 600 + 30 * recoil, 1250, 760, 260);
    // BOLAT: fear. Wide eyes darting from her to the room, brows up and in, the mouth open, sweat; he pulls back
    const ex = ttMix(TT_EX.alarm, TT_EX.dazed, 0.25 - 0.25 * recoil);
    Object.assign(ex, { yaw: lerp(-0.25, 0.3, recoil), lookX: lerp(-0.7, -0.9, reach) + 0.6 * svHit(t, 23.7, 0.3) * 0, lookY: 0.05, roll: lerp(0, 0.12, recoil), pitch: lerp(0.05, -0.12, recoil),
        wide: 1, open: 1.35, browUp: 1, browIn: 0.9, jaw: 0.14 + 0.12 * recoil + 0.04 * Math.sin(t * 9), sweat: 0.9, breath: 0.6 + 0.4 * Math.sin(t * 9), shoulders: 0.5 + 0.4 * recoil, frown: 0.3, nostril: 0.6 });
    const bx = 620 + 50 * recoil, by = 800 - 20 * recoil;
    svHead(ctx, bx, by, 1.0, BOLAT, ex, LT_WARD, t);
    // the sheet pulled up to his chest, his left hand clenched in it
    ctx.fillStyle = lg(ctx, 0, 1380, 0, 1920, [[0, '#e8ecec'], [1, '#a8b4b8']]); ctx.beginPath(); ctx.moveTo(-50, 1440); ctx.quadraticCurveTo(300, 1360 - 30 * recoil, 620, 1420); ctx.quadraticCurveTo(900, 1470, 1130, 1400); ctx.lineTo(1130, 2000); ctx.lineTo(-50, 2000); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = 'rgba(90,110,120,0.4)'; ctx.lineWidth = 6; for (let k = 0; k < 7; k++) { ctx.beginPath(); ctx.moveTo(380 + k * 40, 1450); ctx.quadraticCurveTo(420 + k * 60, 1650, 300 + k * 110, 1920); ctx.stroke(); }
    svArmIK(ctx, [bx - 330, by + 340], [bx - 290, 1500], 1.0, 1, BOLAT.skin, LT_WARD, { curl: 1, sleeve: BOLAT.plaid[0], plaid: BOLAT.plaid[1], side: -1, wrist: 0.2 });
    // his right hand: on the sheet, then thrown up between them, palm out, trembling
    const hr = [lerp(bx + 300, bx + 170, recoil) + 6 * Math.sin(t * 40) * recoil, lerp(1500, by + 170, recoil)];
    svArmIK(ctx, [bx + 330, by + 340], hr, 1.0, -1, BOLAT.skin, LT_WARD, { curl: lerp(0.7, 0.05, recoil), sleeve: BOLAT.plaid[0], plaid: BOLAT.plaid[1], side: 1, wrist: lerp(0.2, -0.5, recoil) });
    ctx.restore();
    // APA, near and out of focus, left: hurt; her hand reaches toward him, then stops in the air
    soft(ctx, 'nA', 5, c => { c.save(); c.translate(540 + sh.x * 0.5, 960 + sh.y * 0.5); c.scale(z, z); c.translate(-540, -960);
        const exA = ttMix(TT_EX.worried, TT_EX.neutral, 0.1); Object.assign(exA, { yaw: 0.55, lookX: 0.8, browIn: 0.9, browUp: 0.7, tear: 0.4 + 0.5 * recoil, stream: recoil * 0.8, press: 0.5 - 0.3 * recoil, jaw: 0.08 * recoil });
        svHead(c, 60, 1060, 1.3, APA, exA, LT_WARD, t);
        const hx = lerp(260, 520, reach) - 120 * recoil, hy = lerp(1600, 1280, reach) + 60 * recoil;
        svArmIK(c, [300, 1520], [hx + 40, hy - 30 * stop], 1.2, 1, APA.skin, LT_WARD, { curl: 0.2 + 0.4 * recoil, sleeve: APA.colors.shawl, side: 1, wrist: -0.3 }); c.restore(); });
    // fear: a cold vignette that tightens on each heartbeat
    ctx.save(); ctx.fillStyle = rg(ctx, 600, 900, 300, 1200, [[0, 'rgba(0,0,0,0)'], [1, `rgba(4,8,20,${0.55 + 0.2 * beat})`]]); ctx.fillRect(0, 0, W, H); ctx.restore();
    glow(ctx, 640, 520, 500, '#dfefff', 0.12);
}, { post: { grade: 'rgba(50,80,110,0.24)' }, name: 'N he wakes in fear and does not know her' });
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
    // a gaunt man made of shadow: hunched, a long coat with a ragged hem, the head tilted, too-long arms ending in
    // thin fingers; drawn as a hard core inside a smoky halo whose edges drift upward
    const sw = Math.sin(t * 1.5 + seed) * 0.04, tilt = 0.18 + 0.08 * Math.sin(t * 0.9 + seed), r = rngFrom(seed * 7);
    const body = c => { c.beginPath(); c.moveTo(-h * 0.07, -h * 0.86);
        c.quadraticCurveTo(-h * 0.17, -h * 0.84, -h * 0.17, -h * 0.74); c.quadraticCurveTo(-h * 0.16, -h * 0.4, -h * 0.13, -h * 0.05);
        for (let k = 0; k <= 8; k++) { const u = k / 8; c.lineTo(lerp(-h * 0.13, h * 0.13, u), -h * (0.02 + 0.05 * Math.abs(Math.sin(k * 2.3 + t * 2 + seed)))); }
        c.quadraticCurveTo(h * 0.16, -h * 0.4, h * 0.17, -h * 0.74); c.quadraticCurveTo(h * 0.17, -h * 0.84, h * 0.07, -h * 0.86); c.closePath();
        const hx0 = h * 0.02, hy0 = -h * 0.93; c.moveTo(hx0 + h * 0.06 * Math.cos(tilt), hy0 + h * 0.06 * Math.sin(tilt)); c.ellipse(hx0, hy0, h * 0.06, h * 0.08, tilt, 0, TAU); };
    const arms = (c, w) => { c.lineWidth = w; c.lineCap = 'round'; c.lineJoin = 'round';
        for (const sd of [1, -1]) { const rr = sd > 0 ? reach : reach * 0.6, ex = sd * h * (0.24 + rr * 0.35), ey = -h * (0.5 - rr * 0.1), hx = sd * h * (0.26 + rr * 0.8), hy = -h * (0.2 + rr * 0.32);
            c.beginPath(); c.moveTo(sd * h * 0.13, -h * 0.8); c.quadraticCurveTo(ex, ey - h * 0.1, hx, hy); c.stroke();
            for (let f = 0; f < 4; f++) { const fa = Math.atan2(hy - ey, hx - ex) + (f - 1.5) * 0.22 + 0.1 * Math.sin(t * 3 + f + seed); c.lineWidth = w * 0.32; c.beginPath(); c.moveTo(hx, hy); c.quadraticCurveTo(hx + Math.cos(fa) * h * 0.04, hy + Math.sin(fa) * h * 0.04, hx + Math.cos(fa + 0.2 * sd) * h * 0.075, hy + Math.sin(fa + 0.2 * sd) * h * 0.075); c.stroke(); } } };
    ctx.save(); ctx.translate(x, y); ctx.rotate(sw); ctx.globalAlpha = a;
    // the halo: wide, soft, rising wisps
    ctx.save(); ctx.filter = `blur(${Math.max(4, h * 0.03)}px)`; ctx.fillStyle = 'rgba(8,6,14,0.55)'; ctx.strokeStyle = 'rgba(8,6,14,0.55)'; ctx.scale(1.1, 1.03); body(ctx); ctx.fill(); arms(ctx, h * 0.05);
    for (let k = 0; k < 10; k++) { const ph = (t * (0.3 + r() * 0.3) + r()) % 1, wx = (r() - 0.5) * h * 0.3, wy = -h * (0.1 + r() * 0.8) - ph * h * 0.25; ctx.fillStyle = `rgba(8,6,14,${0.35 * Math.sin(ph * Math.PI)})`; ellipse(ctx, wx + Math.sin(t + k) * h * 0.03, wy, h * 0.04, h * 0.07); ctx.fill(); }
    ctx.restore();
    // the core
    ctx.save(); ctx.filter = `blur(${Math.max(1.5, h * 0.006)}px)`; ctx.fillStyle = 'rgba(6,4,10,0.94)'; ctx.strokeStyle = 'rgba(6,4,10,0.94)'; body(ctx); ctx.fill(); arms(ctx, h * 0.032); ctx.restore();
    // two faint points where eyes would be
    ctx.save(); ctx.translate(h * 0.02, -h * 0.93); ctx.rotate(tilt); ctx.fillStyle = `rgba(255,220,190,${0.25 + 0.2 * reach})`; ellipse(ctx, -h * 0.022, -h * 0.005, h * 0.008, h * 0.004); ctx.fill(); ellipse(ctx, h * 0.022, -h * 0.005, h * 0.008, h * 0.004); ctx.fill(); ctx.restore();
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
// P1 · 27.429 – 29.143: home. The wall carpet, close. The ornament itself turns into eyes: each blue diamond bends
// into an almond of lids, its gold centre swells into an amber iris, the red knot at the middle dilates into a pupil -
// two medallions per accent. Then they behave as one creature: all pupils dart together on the dombra accents, blink
// together, and on the last accent narrow into a ram's horizontal slits. The border ornament crawls. The camera rushes
// into one pupil, which becomes the dark round of the tea (P2).
const P1_ACC = [27.4286, 27.75, 28.2857, 28.9286];
function svCarpetEye(c, mx, my, t, m, look, blink, slit, seed) {
    // m: 0 the medallion as woven, 1 a wide-open eye. The lens shape is a pair of parabolas: at m=0 they meet the
    // diamond's four points; opening widens the corners and swells the lids
    const wx = lerp(70, 86, m), up = lerp(140, 104, m) * (1 - blink), lo = lerp(140, 84, m) * (1 - blink * 0.9), br = 1 + 0.03 * Math.sin(t * 2.3 + seed);
    c.save(); c.translate(mx, my); c.scale(br, br);
    const lens = () => { c.beginPath(); c.moveTo(-wx, 0); c.quadraticCurveTo(0, -up, wx, 0); c.quadraticCurveTo(0, lo, -wx, 0); c.closePath(); };
    // the field: woven blue becoming a wet ivory white with red threads
    lens(); c.fillStyle = col(mix('#1e2a5a', '#efe4d6', m)); c.fill();
    c.save(); lens(); c.clip();
    if (m > 0.2) { c.strokeStyle = `rgba(170,40,40,${0.45 * m})`; c.lineWidth = 1.6; const r = rngFrom(seed); for (let k = 0; k < 9; k++) { const a = r() * TAU; c.beginPath(); c.moveTo(Math.cos(a) * wx, Math.sin(a) * 40); c.quadraticCurveTo(Math.cos(a) * 40 + (r() - 0.5) * 20, Math.sin(a) * 20, Math.cos(a) * 24, Math.sin(a) * 14); c.stroke(); } }
    // the iris: the gold inner diamond rounding into a disc, amber, with a ring of the carpet's border pattern
    const ix = look[0] * 26 * m, iy = look[1] * 14 * m, ir = lerp(30, 36, m), round = m;
    c.fillStyle = rg(c, ix, iy, 3, ir, [[0, col(mix('#e8c890', '#f0b040', m))], [0.6, col(mix('#e8c890', '#b8701a', m))], [1, col(mix('#e8c890', '#4a2a10', m))]]);
    c.beginPath(); for (let k = 0; k <= 32; k++) { const a = k / 32 * TAU, dd = ir * lerp(1 / (Math.abs(Math.cos(a)) + Math.abs(Math.sin(a))), 1, round); c.lineTo(ix + Math.cos(a) * dd, iy + Math.sin(a) * dd); } c.fill();
    if (m > 0.3) { c.strokeStyle = `rgba(90,14,18,${0.6 * m})`; c.lineWidth = 2; for (let k = 0; k < 12; k++) { const a = k / 12 * TAU; c.beginPath(); c.moveTo(ix + Math.cos(a) * ir * 0.5, iy + Math.sin(a) * ir * 0.5); c.lineTo(ix + Math.cos(a) * ir * 0.92, iy + Math.sin(a) * ir * 0.92); c.stroke(); } }
    // the pupil: the red knot dilating to black, then a ram's horizontal slit on the last accent
    const pr = lerp(10, 15, m), ph = lerp(pr, 4, slit), pw = lerp(pr, 24, slit);
    c.fillStyle = col(mix('#5a0e12', '#050304', m)); ellipse(c, ix, iy, pw, ph); c.fill();
    if (m > 0.4) { c.fillStyle = `rgba(255,255,255,${0.85 * m})`; ellipse(c, ix - 12, iy - 12, 6, 4); c.fill(); }
    // the upper lid's shadow on the eyeball
    c.fillStyle = lg(c, 0, -up * 0.5, 0, 0, [[0, `rgba(30,6,8,${0.55 * m})`], [1, 'rgba(0,0,0,0)']]); c.fillRect(-wx, -up, 2 * wx, up * 0.6);
    c.restore();
    // the outline: the gold woven border becomes a lash-line
    lens(); c.strokeStyle = col(mix('#e8c890', '#2a0a0a', m)); c.lineWidth = lerp(4, 6, m); c.stroke();
    if (m > 0.5) { c.strokeStyle = `rgba(30,8,8,${m})`; c.lineWidth = 3; for (let k = 1; k < 8; k++) { const u = k / 8, x = lerp(-wx, wx, u), y = -up * 0.5 * (1 - (2 * u - 1) ** 2); c.beginPath(); c.moveTo(x, y); c.lineTo(x * 1.08, y - 14 * m); c.stroke(); } }
    c.restore();
}
shot(27.4286, 29.1429, (ctx, lt, t, dur) => {
    const buf = pooled('halP', W, H), b = buf.getContext('2d'), acc = P1_ACC;
    b.setTransform(1, 0, 0, 1, 0, 0); b.fillStyle = '#000'; b.fillRect(0, 0, W, H);
    const kick = svPls(svEv('beat'), t, 0.12), cam = { x: -424 + 30 * Math.sin(t * 0.6), y: -467 + 20 * Math.sin(t * 0.5), z: (1.9 + 0.12 * lt) * (1 + 0.012 * kick), r: -0.04 * Math.sin(t * 0.7) };
    svKitchen(b, t, cam, { clockK: -900 });
    // the pupils move as one: a new target on each dombra accent, snapping (saccade) and holding
    const sacc = SV_ACC.filter(a => a >= 27.4 && a <= t), si = sacc.length, look = [[0, 0], [-0.8, 0.1], [0.7, -0.3], [0, 0.5], [-0.5, -0.5], [0.8, 0.3], [0, 0]][si % 7];
    const blink = Math.max(svHit(t, 28.5714, 0.06), svHit(t, 28.7143, 0.05)) * (t > 28.55 ? 1 : 0), slit = smooth(span(t, 28.93, 29.0));
    let target = null;
    L(b, cam, 0.92, () => {
        const order = [[0, 1], [1, 2], [0, 0], [1, 3], [1, 0], [0, 3], [0, 2], [1, 1]];
        // the border ornament crawls clockwise around the carpet, faster after each accent
        const crawl = t * 40 + 120 * acc.filter(a => t >= a).length + 40 * svPls(acc, t, 0.2);
        b.save(); b.beginPath(); b.rect(-120, 120, 560, 820); b.rect(-120 + 30, 120 + 30, 500, 760); b.clip('evenodd');
        for (let k = 0; k < 60; k++) { const d = ((k * 46.5 + crawl) % 2760 + 2760) % 2760; let x, y; if (d < 560) { x = d; y = 8; } else if (d < 1380) { x = 536; y = d - 560; } else if (d < 1940) { x = 560 - (d - 1380); y = 796; } else { x = 8; y = 820 - (d - 1940); }
            b.fillStyle = k % 2 ? '#e8c890' : '#1e2a5a'; b.fillRect(-120 + x - 9, 120 + y - 8, 18, 16); }
        b.restore();
        order.forEach(([i, j], q) => { const te = acc[Math.floor(q / 2)] + (q % 2) * 0.054, m = t < te ? 0 : Math.min(1.08, svStep(t, te, 0.16, 0.12));
            const mx = -120 + 150 + i * 260, my = 120 + 150 + j * 175; svCarpetEye(b, mx, my, t, m, look, blink, slit, q + 3);
            if (i === 0 && j === 2) { const T = b.getTransform(); target = [T.a * mx + T.c * my + T.e, T.b * mx + T.d * my + T.f]; } });
    });
    b.fillStyle = 'rgba(30,10,50,0.28)'; b.fillRect(0, 0, W, H);
    // the rush into one pupil in the last quarter second
    const rush = easeIn(span(t, 28.96, 29.1429), 2.6);
    if (rush > 0 && target) { const z = 1 + 9 * rush, tmp = pooled('halP_z', W, H), tc = tmp.getContext('2d'); tc.setTransform(1, 0, 0, 1, 0, 0); tc.drawImage(buf, 0, 0); b.setTransform(1, 0, 0, 1, 0, 0); b.fillStyle = '#050304'; b.fillRect(0, 0, W, H); b.translate(lerp(W / 2, target[0], 1) , target[1]); b.translate(-target[0] * z + (W / 2 - target[0]) * rush * 0, 0); b.setTransform(z, 0, 0, z, W / 2 - target[0] * z, H / 2 - target[1] * z); b.drawImage(tmp, 0, 0); b.setTransform(1, 0, 0, 1, 0, 0); }
    svWarpDraw(ctx, buf, t, 0.4 + 0.25 * svPls(acc, t, 0.25) + 0.3 * kick * 0.3, { dx: 1, sx: 1.2 });
    ctx.save(); ctx.globalAlpha = 0.22 * svPls(SV_ACC, t, 0.12); ctx.globalCompositeOperation = 'screen'; ctx.drawImage(buf, 18, 0); ctx.filter = 'hue-rotate(160deg)'; ctx.drawImage(buf, -18, 0); ctx.restore();
    svLids(ctx, 0.1 + 0.08 * Math.sin(t * 1.3) + 0.5 * blink, { col: '#08040a' });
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
// P3 · 30.536 – 32.571: the kitchen doorway stretches into a corridor of doorways that twists as it recedes (each
// frame rolled a little further). A red runner with the carpet's ornament leads into it. The ceiling lamps die from the
// far end toward us on the dombra run; side doors slam on the accents; at its end a man made of shadow comes one
// doorway nearer on each accent, his arms lengthening along the walls; cut on the kobyz peak.
shot(30.5357, 32.5714, (ctx, lt, t, dur) => {
    const buf = pooled('halP3', W, H), b = buf.getContext('2d'), acc = [30.5357, 30.8571, 31.1786, 31.7143, 32.3571], st = acc.filter(a => t >= a).length;
    b.setTransform(1, 0, 0, 1, 0, 0); b.fillStyle = '#0a0608'; b.fillRect(0, 0, W, H);
    const vx = 540 + 30 * Math.sin(t * 0.8), vy = 880, N = 12, br = 0.04 * Math.sin(t * 2.2), tw = (0.035 + 0.025 * Math.sin(t * 0.9)) * (1 + 0.8 * smooth(lt / dur)) + 0.03 * svPls(acc, t, 0.25);
    const runs = SV_ACC.filter(a => a >= 30.5 && a <= t).length;
    const fr = k => { const z = 1 + k * (0.55 + br), s = 1 / z, w = 760 * s, h = 1500 * s, a = tw * k, ca = Math.cos(a), sa = Math.sin(a);
        const pts = [[-w / 2, -h * 0.55], [w / 2, -h * 0.55], [w / 2, h * 0.45], [-w / 2, h * 0.45]].map(([x, y]) => [vx + x * ca - y * sa, vy + x * sa + y * ca]); return { pts, s, k }; };
    const quad = (A, B, C, D, c) => { b.fillStyle = c; b.beginPath(); b.moveTo(...A); b.lineTo(...B); b.lineTo(...C); b.lineTo(...D); b.closePath(); b.fill(); };
    const L4 = (P, Q, u) => [lerp(P[0], Q[0], u), lerp(P[1], Q[1], u)];
    for (let k = N; k >= 0; k--) { const F = fr(k), G = fr(k + 1), dk = clamp(k / N), [a0, a1, a2, a3] = F.pts, [b0, b1, b2, b3] = G.pts;
        const lit = k <= N - runs * 1.6 ? 1 : 0.25, fl = lit === 1 ? 0.85 + 0.15 * Math.sin(t * 40 + k * 3) : 1, dark = c => col(mix(c, '#0a0608', clamp(dk * 0.9 + (1 - lit) * 0.6))), dk2 = dk;
        // walls: wallpaper over the green dado; ceiling; the red runner on the floor
        const aU = L4(a0, a3, 0.6), bU = L4(b0, b3, 0.6), aR = L4(a1, a2, 0.6), bR = L4(b1, b2, 0.6);
        quad(a0, b0, bU, aU, dark('#a89880')); quad(a1, b1, bR, aR, dark('#9a8a74'));
        quad(aU, bU, b3, a3, dark('#5a8a82')); quad(aR, bR, b2, a2, dark('#4e7a72'));
        quad(a0, a1, b1, b0, dark('#d8d0c0'));
        quad(a3, a2, b2, b3, dark('#5a3020')); { const r0 = L4(a3, a2, 0.28), r1 = L4(a3, a2, 0.72), s0 = L4(b3, b2, 0.28), s1 = L4(b3, b2, 0.72); quad(r0, r1, s1, s0, dark('#8a1a1e'));
            const m0 = L4(r0, s0, 0.5), m1 = L4(r1, s1, 0.5), mc = L4(m0, m1, 0.5); b.fillStyle = dark('#1e2a5a'); b.beginPath(); b.moveTo(...L4(r0, r1, 0.5)); b.lineTo(...L4(m0, m1, 0.15)); b.lineTo(...L4(s0, s1, 0.5)); b.lineTo(...L4(m0, m1, 0.85)); b.closePath(); b.fill(); b.fillStyle = dark('#e8c890'); ellipse(b, mc[0], mc[1], 6 * F.s, 4 * F.s); b.fill(); }
        // a side door in every other segment; it slams shut (goes dark) on an accent
        if (k % 2 === 1 && k < N) { const side = (k >> 1) % 2 ? [a1, b1, b2, a2] : [a0, b0, b3, a3], P = L4(side[0], side[1], 0.25), Q = L4(side[0], side[1], 0.75), P2 = L4(side[3], side[2], 0.25), Q2 = L4(side[3], side[2], 0.75), top = u => L4(L4(P, P2, 0.2), L4(Q, Q2, 0.2), u);
            const slam = acc.findIndex(a => Math.abs(k - (N - 2 - acc.indexOf(a) * 2)) < 1); const open = slam >= 0 && t >= acc[slam] ? 0 : 1, sh = slam >= 0 ? svHit(t, acc[slam], 0.08) : 0;
            quad(top(0), top(1), Q2, P2, dark(open ? '#2a1a10' : '#6a5040')); if (open) { b.fillStyle = `rgba(255,220,160,${0.18 * lit})`; b.beginPath(); b.moveTo(...top(0.1)); b.lineTo(...top(0.9)); b.lineTo(...L4(Q2, P2, 0.1)); b.lineTo(...L4(Q2, P2, 0.9)); b.closePath(); b.fill(); }
            if (sh > 0.01) { b.strokeStyle = `rgba(255,240,220,${0.6 * sh})`; b.lineWidth = 6 * F.s; b.beginPath(); b.moveTo(...top(0)); b.lineTo(...top(1)); b.lineTo(...Q2); b.lineTo(...P2); b.closePath(); b.stroke(); } }
        // the doorframe, and its ceiling lamp (lit ones die from the far end as the run goes on)
        b.strokeStyle = dark('#f0ece4'); b.lineWidth = 30 * F.s; b.beginPath(); b.moveTo(...a0); b.lineTo(...a1); b.lineTo(...a2); b.lineTo(...a3); b.closePath(); b.stroke();
        const lc = L4(L4(a0, a1, 0.5), L4(b0, b1, 0.5), 0.5); if (lit === 1) { glow(b, lc[0], lc[1] + 30 * F.s, 260 * F.s, 'rgba(255,230,190,1)', 0.35 * fl * (1 - dk2 * 0.6)); } b.fillStyle = lit === 1 ? '#fff0d0' : '#3a3430'; ellipse(b, lc[0], lc[1] + 10 * F.s, 50 * F.s, 18 * F.s); b.fill(); }
    glow(b, vx, vy - 40, 200, 'rgba(255,230,190,1)', 0.5 * (st < 5 ? 1 : 0.3));
    // him: one doorway nearer on each accent; arms reaching along the walls as he closes in
    const dIdx = [11, 8, 6, 4, 2, 0.35][st] ?? 0.35, zf = 1 + dIdx * 0.55, sf = 1 / zf, fh = 1380 * sf, tws = tw * dIdx, step = svHit(t, acc[Math.max(0, st - 1)], 0.12);
    b.save(); b.translate(vx, vy); b.rotate(tws); b.translate(-vx, -vy); svShadowFigure(b, vx + 20 * sf * Math.sin(t * 3), vy + 1500 * sf * 0.45 + 30 * sf * step, fh * (1 + 0.04 * step), t, 1, 9, 0.3 + 0.18 * st); b.restore();
    b.fillStyle = 'rgba(30,10,50,0.28)'; b.fillRect(0, 0, W, H);
    svWarpDraw(ctx, buf, t, 0.3 + 0.35 * svPls(acc, t, 0.18), { dx: 0.8, sx: 0.8 });
    ctx.save(); ctx.globalAlpha = 0.2 * svPls(acc, t, 0.15); ctx.globalCompositeOperation = 'screen'; ctx.filter = 'hue-rotate(180deg)'; ctx.drawImage(buf, -14, 0); ctx.restore();
    flash(ctx, 0.12 * svHit(t, acc[st - 1] ?? -9, 0.06), '20,0,30');
    svLids(ctx, 0.12 + 0.12 * smooth(span(t, 32.2, 32.55)) + 0.06 * Math.sin(t * 1.5), { col: '#08040a' });
}, { post: { grade: 'rgba(80,50,120,0.32)', vig: 1 }, name: 'P3 halluc: the corridor' });
