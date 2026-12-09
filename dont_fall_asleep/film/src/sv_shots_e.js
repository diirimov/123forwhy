// ============================================================================
// THE SLEEPING VILLAGE · 32.57 – 37.71 s: "Scientists searched for answers." The kobyz carries the melody here
// (notes 32.571 33.107 33.429 33.857 34.071 35.143 35.571 36.857 37.179 37.500) - the instruments answer it:
// EEG pens spike on the notes, the dosimeter clicks, the pipette drops.
// ============================================================================
'use strict';
const LT_EEG = { x: 0.4, key: '#e8f0ff', amb: '#1a2228', rim: '#c8e0ff', rimK: 0.9, k: 0.9 };
// ---------------------------------------------------------------- Q · 32.571 – 34.286: the EEG. Ainur reads the trace
// as the pens write it: slow, heavy sleep waves; on each kobyz note the pens jerk
shot(32.5714, 34.2857, (ctx, lt, t, dur) => {
    const cam = { x: 0, y: 40 - 60 * lt / dur, z: 1.04 + 0.04 * lt, r: 0 };
    soft(ctx, 'qBg', 5, c => { svWard(c, t, { x: 300, y: 0, z: 1.2, r: 0 }, { sun: 0.82 }); c.fillStyle = 'rgba(8,12,20,0.5)'; c.fillRect(0, 0, W, H); });
    // Lyuda in the bed behind, electrodes glued to her scalp, wires gathered to the machine (soft)
    soft(ctx, 'qL', 3, c => { svPillow(c, 300, 840, 520, 170); const e = svSleepEx(1, t); Object.assign(e, { roll: -0.35, yaw: 0.3 }); ttFace(c, 300, 720, 0.62, LYUDA, e, LT_EEG, t, { bust: false });
        const r = rngFrom(5); c.lineWidth = 3; for (let k = 0; k < 9; k++) { const ex = 230 + r() * 120, ey = 600 + r() * 70; c.strokeStyle = ['#d83a3a', '#3a7ad8', '#e8c040', '#3ab87a'][k % 4]; c.beginPath(); c.moveTo(ex, ey); c.quadraticCurveTo(ex + 200, ey + 200 + k * 10, 640 + k * 14, 1040); c.stroke(); c.fillStyle = '#e8e8e0'; ellipse(c, ex, ey, 8, 6); c.fill(); } });
    // Dr Ainur, right, leaning over the strip; her eyes follow the pens; a worried crease on the notes
    const kob = svPls(SV_KOB, t, 0.14), ex = ttMix(TT_EX.focus, TT_EX.worried, 0.3 + 0.4 * kob);
    Object.assign(ex, { yaw: -0.35, pitch: 0.18, lookY: 0.55, lookX: -0.25 + 0.15 * Math.sin(t * 2.2), browKick: 0.4 * kob, blink: Math.max(0, 1 - Math.abs(t - 33.65) / 0.05) });
    svHead(ctx, 760, 640, 0.86, AINUR, ex, LT_EEG, t);
    // the EEG cart: a grey metal case, a paper strip scrolling right-to-left out of it, eight pens writing
    const top = 1180; ctx.fillStyle = lg(ctx, 0, top - 40, 0, H, [[0, '#8a9298'], [0.06, '#5a6268'], [1, '#2a3036']]); ctx.fillRect(-20, top - 40, W + 40, H);
    ctx.fillStyle = '#f4f2e8'; ctx.fillRect(60, top, 960, 520); ctx.strokeStyle = 'rgba(200,120,120,0.35)'; ctx.lineWidth = 1.5; const sc = (t * 260) % 52;
    for (let x = 60 - sc; x < 1020; x += 52) { ctx.beginPath(); ctx.moveTo(x, top); ctx.lineTo(x, top + 520); ctx.stroke(); } for (let y = top; y < top + 520; y += 26) { ctx.beginPath(); ctx.moveTo(60, y); ctx.lineTo(1020, y); ctx.stroke(); }
    const penX = 860, chans = 8;
    for (let c = 0; c < chans; c++) { const y0 = top + 40 + c * 60; ctx.strokeStyle = '#1a2a5a'; ctx.lineWidth = 2.2; ctx.beginPath();
        for (let x = 60; x <= penX; x += 3) { const tt = t - (penX - x) / 260, sp = svPls(SV_KOB, tt, 0.06), slow = Math.sin(tt * 4.2 + c * 0.7) * 16 + Math.sin(tt * 2.3 + c) * 10, fast = fbm(tt * 30, c) * 6;
            ctx.lineTo(x, y0 + slow + fast + sp * (c % 2 ? -1 : 1) * (28 + c * 3) * Math.sin(tt * 90)); } ctx.stroke();
        const pv = Math.sin(t * 4.2 + c * 0.7) * 16 + Math.sin(t * 2.3 + c) * 10 + kob * (c % 2 ? -1 : 1) * 30 * Math.sin(t * 90);
        ctx.strokeStyle = '#2a2e34'; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(penX + 140, y0 - 10); ctx.lineTo(penX, y0 + pv); ctx.stroke(); ctx.fillStyle = '#c83a3a'; ellipse(ctx, penX, y0 + pv, 5, 5); ctx.fill(); }
    ctx.fillStyle = '#3a4248'; ctx.fillRect(980, top - 20, 120, 560); ctx.fillStyle = '#7ae07a'; ellipse(ctx, 1030, top + 20, 8, 8); ctx.fill();
    // her hand marks the strip with a pencil on the third note
    svArmIK(ctx, [760 - 240, 640 + 330], [lerp(520, 470, smooth(span(t, 33.3, 33.43))), top + 240 + 10 * Math.sin(t * 20) * smooth(span(t, 33.43, 33.8))], 0.86, 1, AINUR.skin, LT_EEG, { curl: 0.7, sleeve: '#eef0ee', side: -1, wrist: 0.9 });
    svPractical(ctx, 540, top + 200, 900, '#e8f4ff', 0.12); svPool(ctx, 600, 1000, 1000, 0.5);
}, { post: { grade: 'rgba(50,70,100,0.24)' }, name: 'Q EEG: Ainur reads the sleep' });
// ---------------------------------------------------------------- R · 34.286 – 36.000: sampling. Sergei fills a jar at the
// street pump (kolonka), caps it on 34.607, holds it to the light on 35.143; the dosimeter at his chest clicks on the
// accents; on 35.571 he turns his head toward the horizon (the mine)
shot(34.2857, 36.0, (ctx, lt, t, dur) => {
    const cam = { x: 30 - 40 * lt / dur, y: 0, z: 1.05 + 0.04 * lt, r: 0 };
    L(ctx, cam, 0.15, () => svSky(ctx, t, -500, -300, 2200, 1300, { top: '#6a7484', hor: '#d8d0c0', seed: 61, n: 12, wind: 40 }));
    L(ctx, cam, 0.4, () => { svSteppe(ctx, t, -700, 960, 2600, 500, { seed: 7 });
        // the mine headframe on the horizon (left), small, rust against the haze
        ctx.strokeStyle = '#5a3a2a'; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(-60, 965); ctx.lineTo(-30, 820); ctx.lineTo(0, 965); ctx.moveTo(-50, 900); ctx.lineTo(-10, 900); ctx.stroke(); ctx.beginPath(); ctx.arc(-30, 812, 16, 0, TAU); ctx.stroke();
        for (const [x, sd, sty] of [[220, 3, 'board'], [760, 8, 'silicate']]) { ctx.save(); ctx.translate(x, 990); ctx.scale(0.3, 0.3); svHouse(ctx, 0, 0, 1300, 620, { seed: sd, style: sty, roofType: sd % 2 ? 'iron' : 'slate', dish: 1, windows: 2, rh: 360 }); ctx.restore(); } });
    L(ctx, cam, 0.7, () => { ctx.fillStyle = lg(ctx, 0, 1000, 0, 1500, [[0, '#8a7a5e'], [1, '#5a4a36']]); ctx.fillRect(-900, 1000, 3000, 600); svFence(ctx, -900, 2200, 1180, 240, { seed: 33, col: '#7a8a6a' }); });
    // the pump: a cast-iron kolonka, painted blue, the lever; the water stream until the cap goes on
    const cap = 34.6071, up = 35.1429, look = 35.5714, w = svPls(SV_ACC, t, 0.1);
    const fill = clamp((t - 34.2857) / (cap - 34.2857)), held = smooth(span(t, up - 0.25, up)), turn = smooth(span(t, look - 0.12, look + 0.08));
    L(ctx, cam, 1, () => {
        ctx.fillStyle = lg(ctx, 120, 0, 220, 0, [[0, '#1a3a6a'], [0.5, '#3a6aa8'], [1, '#14284a']]); ctx.fillRect(120, 780, 100, 900); ctx.beginPath(); ctx.roundRect(100, 740, 140, 80, 20); ctx.fill();
        ctx.fillRect(220, 900, 120, 40); ctx.strokeStyle = '#2a3a5a'; ctx.lineWidth = 18; ctx.beginPath(); ctx.moveTo(170, 760); ctx.lineTo(60, 660 + 30 * (1 - fill)); ctx.stroke();
        if (t < cap) { ctx.fillStyle = 'rgba(200,220,240,0.75)'; ctx.fillRect(320, 930, 16, 330); ctx.fillStyle = 'rgba(255,255,255,0.5)'; for (let k = 0; k < 8; k++) { ellipse(ctx, 328 + Math.sin(t * 40 + k) * 6, 940 + ((t * 900 + k * 41) % 320), 4, 10); ctx.fill(); } }
        // Sergei, glasses and beard, a field jacket; the jar in his near hand
        const ex = ttMix(TT_EX.focus, TT_EX.neutral, held); Object.assign(ex, { yaw: lerp(-0.35, -0.3, held) - 0.35 * turn, pitch: lerp(0.25, -0.05, held), lookY: lerp(0.6, -0.15, held), lookX: lerp(-0.4, -0.7, held) + 0.2 * turn, browIn: 0.3 + 0.3 * turn, browKick: 0.4 * svHit(t, look, 0.15), hairLag: 0.3 * turn });
        const hx = 640 - 30 * turn, hy = 760;
        svHead(ctx, hx, hy, 0.95, SERGEI, ex, LT_DAYX, t);
        const jar = [lerp(330, 300, held), lerp(1240 - 60 * fill, 700, held)];
        svArmIK(ctx, [hx - 300, hy + 350], [jar[0] + 20, jar[1] + 70], 0.95, -1, SERGEI.skin, LT_DAYX, { curl: 0.8, sleeve: SERGEI.colors.coat, side: -1, wrist: 0.3 });
        // the jar: glass, the water level, the white lid snapped on at 34.607, a paper label
        ctx.save(); ctx.translate(...jar); ctx.fillStyle = 'rgba(210,230,240,0.35)'; ctx.beginPath(); ctx.roundRect(-55, -150, 110, 170, 14); ctx.fill(); ctx.strokeStyle = 'rgba(255,255,255,0.6)'; ctx.lineWidth = 3; ctx.stroke();
          ctx.fillStyle = 'rgba(160,190,200,0.55)'; const lvl = 150 * Math.min(fill, 1); ctx.fillRect(-52, 18 - lvl, 104, lvl); ctx.fillStyle = 'rgba(255,255,255,0.4)'; ctx.fillRect(-40, -140, 12, 150);
          if (t >= cap) { const sn = svStep(t, cap, 0.06, 0.3); ctx.fillStyle = '#eef0ee'; ctx.fillRect(-60, -176 + 30 * (1 - Math.min(sn, 1)), 120, 30); }
          ctx.fillStyle = '#f2ecd8'; ctx.fillRect(-40, -80, 80, 50); ctx.fillStyle = '#3a3a5a'; ctx.fillRect(-30, -68, 50, 5); ctx.fillRect(-30, -54, 36, 5); ctx.restore();
        // the dosimeter hanging at his chest: an LCD that ticks up on the accents
        const dx = hx + 140, dy = hy + 560; ctx.fillStyle = '#2a2e2a'; ctx.beginPath(); ctx.roundRect(dx, dy, 150, 230, 18); ctx.fill(); ctx.fillStyle = '#9ab88a'; ctx.fillRect(dx + 18, dy + 22, 114, 60);
        ctx.fillStyle = '#1a2a1a'; ctx.font = '700 34px Inter'; ctx.fillText((0.14 + 0.02 * Math.floor(t * 2 % 4) + 0.03 * w).toFixed(2), dx + 26, dy + 66); ctx.fillStyle = w > 0.3 ? '#ff4a3a' : '#5a1a14'; ellipse(ctx, dx + 120, dy + 120, 10, 10); ctx.fill();
        ctx.strokeStyle = '#1a1a1a'; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(dx + 20, dy); ctx.lineTo(hx - 80, hy + 250); ctx.moveTo(dx + 130, dy); ctx.lineTo(hx + 120, hy + 260); ctx.stroke();
    });
    svShaft(ctx, t, [[1200, 100], [1200, 500], [200, 1900], [-200, 1500]], '#fff2dc', 0.1, 30, 17);
    svDust(ctx, t, 40, [0, 600, W, 1900], '#d8d4cc', 0.25, 19, 600); svPool(ctx, 560, 1000, 1100, 0.35);
}, { post: { grade: 'rgba(60,80,110,0.2)' }, name: 'R sampling: Sergei at the pump' });
// ---------------------------------------------------------------- S · 36.000 – 37.714: the lab. In the dark lab a light
// table glows under a rack of sample vials; the pipette drops on the kobyz notes (36.857 37.179 37.500) and each vial it
// touches lights up; a monitor behind draws a gas chromatogram, a peak for every drop
shot(36.0, 37.7143, (ctx, lt, t, dur) => {
    const cam = { x: -30 + 60 * lt / dur, y: 0, z: 1.1 + 0.06 * lt, r: 0 };
    ctx.fillStyle = '#0a0e14'; ctx.fillRect(0, 0, W, H);
    // background: shelves of reagent bottles, the monitor (soft)
    soft(ctx, 'sBg', 4, c => { c.fillStyle = '#121a22'; c.fillRect(0, 0, W, H); for (let j = 0; j < 3; j++) { c.fillStyle = '#2a3036'; c.fillRect(-20, 260 + j * 260, W + 40, 14);
            for (let i = 0; i < 12; i++) { const bx = 20 + i * 90 + (j % 2) * 40, bh = 90 + hash(i + j * 7) * 80; c.fillStyle = col(['#5a3a1a', '#2a4a6a', '#6a6a6a', '#1a3a2a'][(i + j) % 4], 0.85); c.fillRect(bx, 260 + j * 260 - bh, 56, bh); c.fillStyle = 'rgba(255,255,255,0.15)'; c.fillRect(bx + 6, 260 + j * 260 - bh, 8, bh); } }
        c.fillStyle = '#1e242a'; c.fillRect(560, 200, 480, 340); c.fillStyle = '#0c1a14'; c.fillRect(580, 220, 440, 300); });
    // the chromatogram on the monitor (sharp enough to read): a baseline that grows a peak on each drop
    const drops = [36.0, 36.3214, 36.8571, 37.1786, 37.5]; const mx = cam.x * -0.4;
    ctx.save(); ctx.translate(mx, 0); ctx.strokeStyle = '#5aff9a'; ctx.lineWidth = 3; ctx.shadowColor = '#5aff9a'; ctx.shadowBlur = 12; ctx.beginPath();
    for (let x = 0; x <= 420; x += 3) { let y = 0; drops.forEach((d, i) => { const g = clamp((t - d) / 0.25), cx = 40 + i * 80; y += g * (60 + i * 30 + (i === 3 ? 60 : 0)) * Math.exp(-((x - cx) ** 2) / 90); }); ctx.lineTo(590 + x, 500 - y - fbm(x * 0.1 + t, 2) * 3); }
    ctx.stroke(); ctx.shadowBlur = 0; ctx.restore();
    // the light table and the rack of vials (foreground)
    const ty = 1280; ctx.fillStyle = lg(ctx, 0, ty, 0, H, [[0, '#d8e8f4'], [0.1, '#a8c0d4'], [1, '#2a3848']]); ctx.fillRect(-20, ty, W + 40, H - ty);
    svPractical(ctx, 540, ty, 1000, '#c8e0ff', 0.25);
    const n = 7; for (let i = 0; i < n; i++) { const vx = 140 + i * 130, vy = ty + 40, lit = drops.filter((d, j) => j % n === i && t >= d).length, fl = lit ? svStep(t, drops[i], 0.1, 0.2) : 0;
        ctx.fillStyle = 'rgba(220,235,245,0.25)'; ctx.beginPath(); ctx.roundRect(vx - 34, vy - 300, 68, 300, [6, 6, 34, 34]); ctx.fill(); ctx.strokeStyle = 'rgba(255,255,255,0.5)'; ctx.lineWidth = 2; ctx.stroke();
        const liq = ['#c8a050', '#a8c8d8', '#7a4a3a', '#c8d8a0', '#b06a50', '#a0b8c8', '#d8c070'][i]; ctx.fillStyle = col(liq, 0.75); ctx.beginPath(); ctx.roundRect(vx - 30, vy - 150, 60, 146, [0, 0, 30, 30]); ctx.fill();
        if (fl > 0) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = rg(ctx, vx, vy - 80, 4, 160, [[0, col(liq, 0.6 * Math.min(fl, 1))], [1, col(liq, 0)]]); ctx.fillRect(vx - 160, vy - 240, 320, 320); ctx.restore(); }
        ctx.fillStyle = '#d83a3a'; ctx.fillRect(vx - 36, vy - 320, 72, 26); }
    ctx.fillStyle = '#3a4048'; ctx.fillRect(80, ty + 40, 920, 30);
    // the pipette: moves from vial to vial; plunger presses on each drop; a drop falls and rings the surface
    const di = drops.filter(d => t >= d - 0.12).length - 1, d0 = drops[Math.max(0, di)], vxT = 140 + (Math.max(0, di) % n) * 130, nextX = 140 + ((di + 1) % n) * 130, mv = smooth(span(t, d0 + 0.08, d0 + 0.25));
    const px = lerp(vxT, nextX, mv), pyy = ty - 420 + 40 * svHit(t, d0, 0.08);
    ctx.fillStyle = 'rgba(230,240,250,0.6)'; ctx.beginPath(); ctx.moveTo(px - 6, pyy + 120); ctx.lineTo(px + 6, pyy + 120); ctx.lineTo(px + 18, pyy - 60); ctx.lineTo(px - 18, pyy - 60); ctx.fill();
    ctx.fillStyle = lg(ctx, px - 40, 0, px + 40, 0, [[0, '#8a9aa8'], [0.5, '#e8eef4'], [1, '#6a7a88']]); ctx.beginPath(); ctx.roundRect(px - 40, pyy - 460, 80, 400, 30); ctx.fill(); ctx.fillStyle = '#3a6ad8'; ctx.fillRect(px - 26, pyy - 520 + 30 * svHit(t, d0, 0.08), 52, 70);
    const dd = t - d0; if (dd >= 0 && dd < 0.2) { ctx.fillStyle = 'rgba(220,240,255,0.9)'; ellipse(ctx, vxT, pyy + 130 + 900 * dd * dd + 300 * dd, 7, 10); ctx.fill(); }
    // a gloved hand holds the pipette (blue nitrile glove), entering from the top right
    svArmIK(ctx, [1200, 200], [px + 30, pyy - 250], 1.0, 1, { base: '#6a9ad8', light: '#9ac0f0', dark: '#3a5a9a', lip: '#3a5a9a', lipL: '#3a5a9a', gum: '#3a5a9a' }, LT_LAB, { curl: 0.75, sleeve: '#eef0ee', side: 1, wrist: -0.5 });
    svPool(ctx, 540, 1300, 1000, 0.4);
}, { post: { grade: 'rgba(40,70,110,0.24)' }, name: 'S lab: samples' });
