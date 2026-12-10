// ============================================================================
// THE FAMILY THAT COULDN'T SLEEP · sets. Every set is a function (ctx, t, cam, o) drawn with parallax layers
// (layer(ctx, cam, depth, fn): depth < 1 far, 1 subject plane, > 1 foreground). World = the 1080 x 1920 frame at cam 0.
//   ffBedroom     the parents' bedroom at night, seen from the foot of the bed (headboard, crucifix, shutters, lamp,
//                 clock, wardrobe) with the people IN the bed (o.people(ctx) is called between the duvet layers)
//   ffPillow      overhead close-up: his head on the pillow, her hair on the next pillow, the duvet edge
//   ffKitchen     the family table by day (majolica tiles, window, credenza, calendar 1984, moka)
//   ffHall        the corridor with the mirror (terrazzo, doors, a lamp)
//   ffPortraits   the portrait wall: two centuries of the same eyes
//   ffHospital    a 1980s hospital corridor (green tiles, fluorescent tubes) · ffWard the room with the bed
//   ffLab         the sleep lab: EEG pen recorder, lightbox with CT films
//   ffBrain       the stylised brain with the thalamus
// ============================================================================
'use strict';
const FF_ROOM = { floor: 1560 };
// light modes: 'moon' (blue night), 'lamp' (warm lamp + moon rim), 'dawn' (pale gold through the shutters), 'dark'
function ffLightK(o) { const m = o.light || 'moon'; return { moon: m === 'moon' ? 1 : m === 'lamp' ? 0.6 : m === 'dark' ? 0.25 : 0.2, lamp: m === 'lamp' ? 1 : 0, dawn: m === 'dawn' ? 1 : 0 }; }
// ---------------------------------------------------------------- THE BEDROOM (frontal, from the foot of the bed)
function ffBedroomBack(ctx, t, cam, o = {}) {
    const L_ = ffLightK(o), lampK = (o.lampK ?? L_.lamp), dawn = L_.dawn, moon = L_.moon, fl = 1;
    layer(ctx, cam, 0.82, () => {
        // wall: damask wallpaper above a painted dado; the ceiling's shadow at the top
        ctx.fillStyle = '#2a2418'; ctx.fillRect(-900, -900, 2900, 3600);
        ffFill(ctx, ffDamask('#6a5e46', '#4c422e'), -900, -600, 2900, 1900, 1.0);
        ctx.fillStyle = 'rgba(40,30,20,0.45)'; ctx.fillRect(-900, 1040, 2900, 30);
        ctx.fillStyle = lg(ctx, 0, 1070, 0, FF_ROOM.floor, [[0, '#5a4a36'], [1, '#3a2e22']]); ctx.fillRect(-900, 1070, 2900, FF_ROOM.floor - 1070);
        ctx.fillStyle = lg(ctx, 0, -600, 0, 200, [[0, 'rgba(0,0,0,0.75)'], [1, 'rgba(0,0,0,0)']]); ctx.fillRect(-900, -600, 2900, 800);
        // the window at the right: shutters, moonlight slats thrown across the wall to the left
        const lc = dawn ? '#ffd9a8' : '#a9bcff', lk = dawn ? 1 : moon;
        ffShutters(ctx, 860, 180, 300, 560, t, { light: lc, k: lk, open: o.open ?? 0, wood: '#3e4a34' });
        // lace curtain swaying
        const cw = Math.sin(t * 0.8) * 10 + fbm(t * 0.5, 4) * 10;
        ctx.save(); ctx.globalAlpha = 0.55; ctx.fillStyle = '#d8d4c8'; ctx.beginPath(); ctx.moveTo(820, 140); ctx.lineTo(930, 140); ctx.quadraticCurveTo(900 + cw, 500, 940 + cw * 1.6, 800); ctx.lineTo(820 + cw, 800); ctx.closePath(); ctx.fill();
        ctx.strokeStyle = 'rgba(120,110,100,0.5)'; ctx.lineWidth = 2; for (let k = 0; k < 8; k++) { ctx.beginPath(); ctx.moveTo(826 + k * 13, 140); ctx.quadraticCurveTo(830 + k * 13 + cw * 0.5, 480, 826 + k * 15 + cw, 800); ctx.stroke(); } ctx.restore();
        ffSlats(ctx, 140, 360, 840, 980, 600, 9, lc, 0.13 * lk, -0.12);
        // the wardrobe at the left (dark walnut, an oval mirror catching the window)
        ctx.fillStyle = lg(ctx, -420, 0, 60, 0, [[0, '#1a100a'], [0.7, '#3a2416'], [1, '#22140c']]); ctx.fillRect(-440, 120, 520, 1440);
        ctx.strokeStyle = 'rgba(255,210,160,0.12)'; ctx.lineWidth = 3; ctx.strokeRect(-400, 180, 210, 1100); ctx.strokeRect(-170, 180, 210, 1100);
        ctx.fillStyle = lg(ctx, -150, 300, 20, 900, [[0, '#2a3450'], [0.5, '#6a7aa0'], [1, '#1a2034']]); ellipse(ctx, -65, 640, 80, 300); ctx.fill(); ctx.fillStyle = `rgba(200,215,255,${0.18 * lk})`; ellipse(ctx, -40, 520, 24, 160, 0.2); ctx.fill();
        ctx.fillStyle = '#c8a050'; ellipse(ctx, -180, 760, 7, 12); ctx.fill(); ellipse(ctx, -160, 760, 7, 12); ctx.fill();
        // above the bed: the crucifix, the Madonna print, a wedding photo
        ffCrucifix(ctx, 540, 420, 1.15);
        ffFrame(ctx, 290, 560, 150, 200, { kind: 'madonna', frame: '#7a5a28', fw: 16 });
        ffFrame(ctx, 790, 590, 130, 170, { frame: '#3a2a1a', fw: 12, paint: (c, x, y, w, h) => { c.fillStyle = '#b8ac94'; c.fillRect(x - w / 2, y - h / 2, w, h); c.save(); c.filter = 'sepia(0.7) contrast(0.9)';
            ttFace(c, x - 26, y + 6, 0.16, MOTHER, TT_EX.content, LT_DAY, 1, { small: true }); ttFace(c, x + 26, y - 2, 0.17, FATHER_DAY, TT_EX.content, LT_DAY, 1, { small: true }); c.restore();
            c.fillStyle = 'rgba(244,240,232,0.9)'; c.beginPath(); c.moveTo(x - 60, y + h / 2); c.quadraticCurveTo(x - 26, y + 40, x + 4, y + h / 2); c.fill(); } });
        // lamp light on the wall (warm), and the darkness
        if (lampK > 0.01) { ctx.save(); ctx.globalCompositeOperation = 'screen'; ctx.fillStyle = rg(ctx, 120, 900, 20, 900, [[0, `rgba(255,170,90,${0.5 * lampK})`], [0.45, `rgba(200,110,50,${0.16 * lampK})`], [1, 'rgba(0,0,0,0)']]); ctx.fillRect(-900, -600, 2900, 2600); ctx.restore(); }
        if (dawn) { ctx.save(); ctx.globalCompositeOperation = 'screen'; ctx.fillStyle = rg(ctx, 1000, 460, 20, 1100, [[0, 'rgba(255,214,160,0.35)'], [1, 'rgba(0,0,0,0)']]); ctx.fillRect(-900, -600, 2900, 2600); ctx.restore(); }
        ctx.fillStyle = `rgba(4,6,20,${o.dark ?? (dawn ? 0.18 : 0.42 - 0.15 * lampK)})`; ctx.fillRect(-900, -900, 2900, 3600);
    });
}
// headboard + nightstands (with lamp and clock) + pillows: the subject plane behind the people
function ffBedHead(ctx, t, cam, o = {}) {
    const L_ = ffLightK(o), lampK = o.lampK ?? L_.lamp, clk = o.clock || ffNightClock(t);
    layer(ctx, cam, 1.0, () => {
        // the walnut headboard: a carved crest, two panels
        ctx.fillStyle = lg(ctx, 120, 0, 960, 0, [[0, '#1e1209'], [0.3, '#4a2e18'], [0.55, '#5a3820'], [1, '#1e1209']]);
        ctx.beginPath(); ctx.moveTo(120, 1260); ctx.lineTo(120, 860); ctx.quadraticCurveTo(300, 820, 440, 800); ctx.quadraticCurveTo(540, 730, 640, 800); ctx.quadraticCurveTo(780, 820, 960, 860); ctx.lineTo(960, 1260); ctx.closePath(); ctx.fill();
        ctx.strokeStyle = 'rgba(255,200,140,0.16)'; ctx.lineWidth = 4; ctx.stroke();
        for (const px of [170, 560]) { ctx.strokeStyle = 'rgba(0,0,0,0.4)'; ctx.lineWidth = 5; ctx.beginPath(); ctx.roundRect(px, 880, 350, 300, 30); ctx.stroke(); ctx.strokeStyle = 'rgba(255,200,140,0.1)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.roundRect(px + 6, 886, 338, 288, 26); ctx.stroke(); }
        ctx.fillStyle = '#6a4424'; ellipse(ctx, 540, 770, 40, 26); ctx.fill(); ctx.strokeStyle = 'rgba(255,210,150,0.2)'; ctx.lineWidth = 3; ctx.stroke();
        // nightstands: left with the lamp and a glass of water, right with the alarm clock and pill bottle
        for (const [nx, sd] of [[20, -1], [1060, 1]]) { ctx.fillStyle = lg(ctx, nx - 130, 0, nx + 130, 0, [[0, '#24160c'], [0.5, '#4a2e18'], [1, '#1a1008']]); ctx.fillRect(nx - 140, 1150, 280, 420); ctx.fillStyle = '#5a3820'; ctx.fillRect(nx - 150, 1136, 300, 22);
            ctx.strokeStyle = 'rgba(0,0,0,0.5)'; ctx.lineWidth = 4; ctx.strokeRect(nx - 110, 1190, 220, 130); ctx.fillStyle = '#b8902a'; ellipse(ctx, nx, 1256, 10, 10); ctx.fill(); }
        ffLamp(ctx, -10, 1140, 0.95, t, lampK);
        ctx.fillStyle = 'rgba(220,235,255,0.35)'; ctx.fillRect(84, 1076, 34, 62); ctx.fillStyle = 'rgba(160,190,230,0.3)'; ctx.fillRect(86, 1100, 30, 36);
        ffAlarmClock(ctx, o.clockX ?? 1010, 1062, o.clockS ?? 0.52, clk.h, clk.m, t, { spin: clk.spin, Lt: lampK > 0.5 ? LT_LAMP : LT_MOON, glow: !lampK, ring: o.ring || 0, sec: (t * 60 * (1 + 30 * clk.spin)) % 60 });
        ctx.fillStyle = '#c87a2a'; ctx.beginPath(); ctx.roundRect(904, 1086, 34, 52, 4); ctx.fill(); ctx.fillStyle = '#f2ede2'; ctx.fillRect(902, 1078, 38, 12);
        // pillows
        for (const [px, w] of [[355, 300], [725, 300]]) { ctx.fillStyle = lg(ctx, 0, 1080, 0, 1260, [[0, '#f4efe6'], [1, '#a8a094']]); ctx.beginPath(); ctx.ellipse(px, 1170, w * 0.62, 92, 0, 0, TAU); ctx.fill(); ctx.strokeStyle = 'rgba(90,80,70,0.35)'; ctx.lineWidth = 2; ctx.stroke();
            ctx.strokeStyle = 'rgba(90,80,70,0.25)'; for (let k = 0; k < 4; k++) { ctx.beginPath(); ctx.moveTo(px - 140 + k * 70, 1110); ctx.quadraticCurveTo(px - 120 + k * 70, 1170, px - 150 + k * 74, 1240); ctx.stroke(); } }
    });
}
// the duvet (front layer, over the people's bodies): a 1980s floral cover, lit by the moon/lamp; o.lump(x) adds bumps
function ffDuvet(ctx, t, cam, o = {}) {
    const L_ = ffLightK(o), lampK = o.lampK ?? L_.lamp, top = o.top ?? 1330, breathe = Math.sin(t * 1.4) * 4;
    layer(ctx, cam, 1.0, () => {
        const pts = [[60, top + 40], [200, top - 10 + breathe], [380, top - 30 + breathe], [540, top + 10], [700, top - 26], [860, top - 6], [1020, top + 30], [1140, 2100], [-60, 2100]];
        ctx.save(); smoothPath(ctx, pts, true, 0.35); ctx.clip();
        ctx.fillStyle = lg(ctx, 0, top, 0, 1920, [[0, '#8a6a7a'], [1, '#3a2a36']]); ctx.fillRect(-100, top - 100, 1300, 900);
        const r = rngFrom(31); for (let k = 0; k < 60; k++) { const fx = r() * 1180 - 50, fy = top + r() * 600, sz = 14 + r() * 22;   // small roses
            ctx.fillStyle = `rgba(${150 + r() * 40 | 0},${60 + r() * 30 | 0},${80 + r() * 30 | 0},0.55)`; ellipse(ctx, fx, fy, sz, sz * 0.7); ctx.fill(); ctx.fillStyle = 'rgba(70,90,60,0.5)'; ellipse(ctx, fx + sz, fy + 4, sz * 0.6, sz * 0.3, 0.5); ctx.fill(); }
        // folds: soft diagonal shadows and highlights
        for (let k = 0; k < 9; k++) { const x0 = 40 + k * 125; ctx.fillStyle = 'rgba(20,10,20,0.22)'; ctx.beginPath(); ctx.moveTo(x0, top); ctx.quadraticCurveTo(x0 + 40, top + 300, x0 - 30 + (k % 2) * 60, 1920); ctx.lineTo(x0 + 30, 1920); ctx.quadraticCurveTo(x0 + 70, top + 300, x0 + 40, top); ctx.closePath(); ctx.fill(); }
        ctx.fillStyle = lg(ctx, 0, top - 40, 0, top + 90, [[0, 'rgba(255,255,255,0.0)'], [0.4, `rgba(${lampK ? '255,220,170' : '190,205,255'},0.22)`], [1, 'rgba(0,0,0,0)']]); ctx.fillRect(-100, top - 60, 1300, 160);
        // the turned-down sheet hem
        ctx.fillStyle = 'rgba(240,236,228,0.92)'; ctx.beginPath(); pts.slice(0, 7).forEach((q, i) => i ? ctx.lineTo(q[0], q[1] - 4) : ctx.moveTo(q[0], q[1] - 4)); for (let i = 6; i >= 0; i--) ctx.lineTo(pts[i][0], pts[i][1] + 50); ctx.closePath(); ctx.fill();
        ctx.strokeStyle = 'rgba(120,110,100,0.4)'; ctx.lineWidth = 2; ctx.beginPath(); pts.slice(0, 7).forEach((q, i) => i ? ctx.lineTo(q[0], q[1] + 50) : ctx.moveTo(q[0], q[1] + 50)); ctx.stroke();
        ctx.fillStyle = `rgba(4,6,20,${o.dark ?? (L_.dawn ? 0.12 : 0.35 - 0.12 * lampK)})`; ctx.fillRect(-100, top - 100, 1300, 900);
        ctx.restore();
        // the bed's foot rail across the bottom of frame (dark walnut, out of focus by being dark)
        if (o.foot !== false) { ctx.fillStyle = lg(ctx, 0, 1760, 0, 1920, [[0, '#2a1a0e'], [1, '#0e0804']]); ctx.fillRect(-100, 1770, 1300, 200); ctx.strokeStyle = 'rgba(255,200,140,0.14)'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(-100, 1772); ctx.lineTo(1200, 1772); ctx.stroke(); }
    });
}
// the wife asleep, back turned: hair on the pillow, a shoulder under the duvet, slow breathing
function ffSleeper(ctx, t, x, y, s, o = {}) {
    const br = Math.sin(t * 1.25) * 4; ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    ctx.fillStyle = lg(ctx, -120, 0, 140, 0, [[0, '#5a2a34'], [0.5, '#7e3040'], [1, '#3a1a22']]); ctx.beginPath(); ctx.ellipse(10, 120 + br, 190, 110, -0.1, 0, TAU); ctx.fill();   // shoulder in her nightdress
    ctx.fillStyle = rg(ctx, -20, -30, 10, 160, [[0, '#4a3020'], [0.7, '#2a1a10'], [1, '#180e08']]); ctx.beginPath(); ctx.ellipse(0, 0, 130, 118, 0.2, 0, TAU); ctx.fill();   // the back of her head
    ctx.strokeStyle = 'rgba(120,80,50,0.35)'; ctx.lineWidth = 2; for (let k = 0; k < 16; k++) { ctx.beginPath(); ctx.moveTo(-90 + k * 10, -90 + Math.abs(k - 8) * 4); ctx.quadraticCurveTo(-70 + k * 12, 0, -100 + k * 14, 90); ctx.stroke(); }
    ctx.fillStyle = 'rgba(190,200,255,0.12)'; ctx.beginPath(); ctx.ellipse(40, -50, 60, 30, 0.6, 0, TAU); ctx.fill();
    ctx.fillStyle = rg(ctx, -60, 20, 4, 60, [[0, '#c48a6c'], [1, '#8a5a44']]); ellipse(ctx, -118, 30, 22, 30); ctx.fill();   // an ear
    ctx.restore();
}
// ---------------------------------------------------------------- OVERHEAD: the head on the pillow
// x, y: where the face's eye line sits; z: face scale. o.people(ctx) draws the faces between pillow and duvet.
function ffPillow(ctx, t, cam, o = {}) {
    layer(ctx, cam, 0.9, () => {
        ctx.fillStyle = '#c8c2b4'; ctx.fillRect(-600, -600, 2300, 3200);   // the sheet
        ctx.strokeStyle = 'rgba(90,80,70,0.22)'; ctx.lineWidth = 6; for (let k = 0; k < 14; k++) { ctx.beginPath(); ctx.moveTo(-200 + k * 110, -400); ctx.quadraticCurveTo(-140 + k * 120, 600, -260 + k * 130, 2400); ctx.stroke(); }
        // his pillow: a big soft rectangle with a hollow where the head presses
        ctx.fillStyle = lg(ctx, 0, 0, 0, 1400, [[0, '#efe9de'], [0.5, '#e2dacb'], [1, '#bdb5a5']]); ctx.beginPath(); ctx.roundRect(-160, 80, 1380, 1260, 160); ctx.fill();
        ctx.fillStyle = rg(ctx, o.hx ?? 540, (o.hy ?? 800) - 40, 60, 640, [[0, 'rgba(90,80,70,0.38)'], [1, 'rgba(90,80,70,0)']]); ctx.fillRect(-200, 0, 1500, 1500);
        ctx.strokeStyle = 'rgba(100,90,80,0.3)'; ctx.lineWidth = 5; for (let k = 0; k < 7; k++) { const a = k / 7 * TAU; ctx.beginPath(); ctx.moveTo((o.hx ?? 540) + Math.cos(a) * 380, (o.hy ?? 800) + Math.sin(a) * 420); ctx.quadraticCurveTo((o.hx ?? 540) + Math.cos(a + 0.3) * 560, (o.hy ?? 800) + Math.sin(a + 0.3) * 560, (o.hx ?? 540) + Math.cos(a) * 700, (o.hy ?? 800) + Math.sin(a) * 700); ctx.stroke(); }
        // embroidered hem of the pillowcase
        ctx.strokeStyle = 'rgba(150,130,110,0.5)'; ctx.setLineDash([10, 8]); ctx.lineWidth = 3; ctx.beginPath(); ctx.roundRect(-130, 110, 1320, 1200, 140); ctx.stroke(); ctx.setLineDash([]);
        // the moon through the slats: bars of cold light across the pillow (they slide with the night)
        const lc = o.dawn ? '#ffd9a8' : '#a9bcff'; ffSlats(ctx, -300, -200 + (o.slide ?? t * 18), -300 + 1700, 1700 + (o.slide ?? t * 18), 1700, 10, lc, o.slatA ?? 0.16, 0.42);
    });
    // night: the room is dark; only the slatted moonlight (or the lamp) shapes him
    layer(ctx, cam, 0.9, () => { ctx.fillStyle = `rgba(4,6,22,${o.night ?? 0.5})`; ctx.fillRect(-600, -600, 2300, 3200); });
    if (o.people) o.people(ctx);
    // the shutter's shadow bars fall across his face too (multiply the gaps, screen the light)
    layer(ctx, cam, 0.95, () => { const lc = o.dawn ? '#ffd9a8' : '#a9bcff', sl = (o.slide ?? t * 18), n = 10;
        ctx.save(); ctx.globalCompositeOperation = 'multiply'; for (let i = 0; i < n; i++) { const yy = -200 + sl + i * 190 + 86; ctx.fillStyle = `rgba(40,44,80,${o.bars ?? 0.35})`; ctx.beginPath(); ctx.moveTo(-300, yy); ctx.lineTo(1400, yy + 714); ctx.lineTo(1400, yy + 714 + 104); ctx.lineTo(-300, yy + 104); ctx.closePath(); ctx.fill(); } ctx.restore();
        ffSlats(ctx, -300, -200 + sl, 1400, 1700 + sl, 1700, n, lc, (o.slatA ?? 0.16) * 0.8, 0.42);
        if (o.glowC) glow(ctx, o.glowX ?? 1000, o.glowY ?? 1300, 700, o.glowC, 0.35); });
    layer(ctx, cam, 1.05, () => {   // the duvet edge across the chest
        const top = o.duvetY ?? 1500, br = Math.sin(t * 1.3) * 6;
        ctx.fillStyle = lg(ctx, 0, top, 0, top + 500, [[0, '#9a7a8a'], [1, '#4a3444']]); ctx.beginPath(); ctx.moveTo(-200, top + 40); ctx.quadraticCurveTo(300, top - 40 + br, 600, top + br); ctx.quadraticCurveTo(900, top + 40, 1300, top - 10); ctx.lineTo(1300, 2400); ctx.lineTo(-200, 2400); ctx.closePath(); ctx.fill();
        const r = rngFrom(31); for (let k = 0; k < 40; k++) { const fx = r() * 1300 - 100, fy = top + 40 + r() * 500, sz = 20 + r() * 26; ctx.fillStyle = 'rgba(170,80,100,0.5)'; ellipse(ctx, fx, fy, sz, sz * 0.7); ctx.fill(); }
        ctx.fillStyle = 'rgba(240,236,228,0.95)'; ctx.beginPath(); ctx.moveTo(-200, top + 30); ctx.quadraticCurveTo(300, top - 50 + br, 600, top - 10 + br); ctx.quadraticCurveTo(900, top + 30, 1300, top - 20); ctx.lineTo(1300, top + 50); ctx.quadraticCurveTo(900, top + 100, 600, top + 60 + br); ctx.quadraticCurveTo(300, top + 20, -200, top + 100); ctx.closePath(); ctx.fill();
        ctx.fillStyle = 'rgba(6,8,24,0.25)'; ctx.fillRect(-200, top - 60, 1500, 900);
    });
}
