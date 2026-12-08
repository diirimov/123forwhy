// ============================================================================
// V2 SETS — nine distinct locations, each with its own palette, perspective and light.
// World space is 1080 x 1920 at camera z = 1; layers are drawn at parallax depths by the shots.
// ============================================================================
'use strict';

function drawCrucifix(ctx, x, y, s, P, gl = 1) {
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    const g = ctx.createLinearGradient(-20, -90, 20, 40); g.addColorStop(0, '#ffe2a0'); g.addColorStop(0.5, '#c9913f'); g.addColorStop(1, '#6b4519');
    ctx.fillStyle = (P && P.sil) || g; ctx.strokeStyle = INK; ctx.lineWidth = 2 / s;
    ctx.fillRect(-6, -100, 12, 140); ctx.strokeRect(-6, -100, 12, 140); ctx.fillRect(-34, -70, 68, 11); ctx.strokeRect(-34, -70, 68, 11);
    if (!(P && P.sil)) glow(ctx, 0, -50, 120, '#ffcf7a', 0.35 * gl);
    ctx.restore();
}
function plank(ctx, x, y, w, h, c0, c1, grainSeed = 1) {
    const g = ctx.createLinearGradient(x, y, x, y + h); g.addColorStop(0, c0); g.addColorStop(1, c1);
    ctx.fillStyle = g; ctx.fillRect(x, y, w, h);
    const r = rngFrom(grainSeed); ctx.strokeStyle = 'rgba(0,0,0,0.25)'; ctx.lineWidth = 1.5;
    for (let i = 0; i < w / 40; i++) { const xx = x + r() * w; ctx.beginPath(); ctx.moveTo(xx, y); ctx.bezierCurveTo(xx + 6, y + h * .3, xx - 6, y + h * .6, xx + 3, y + h); ctx.stroke(); }
}
function warmVignette(ctx, x, y, r, c, a) { glow(ctx, x, y, r, c, a); }

// ------------------------------------------------------------ 1. DORMITORY (sleeping quarters, night)
function setDormitory(ctx, t, o = {}) {
    const candleK = o.candle ?? 1, moon = o.moon ?? 1;
    // whitewashed plaster wall with timber beams
    const g = ctx.createLinearGradient(0, 0, 0, 1500); g.addColorStop(0, '#2b2630'); g.addColorStop(1, '#3a3036');
    ctx.fillStyle = g; ctx.fillRect(-600, -600, 2300, 2300);
    const r = rngFrom(31); for (let i = 0; i < 160; i++) { ctx.fillStyle = `rgba(${r() < .5 ? '0,0,0' : '255,240,220'},${0.03 + r() * 0.04})`; ellipse(ctx, r() * 1800 - 400, r() * 1500, 20 + r() * 80, 10 + r() * 40); ctx.fill(); }
    // ceiling beams in perspective
    for (let i = 0; i < 6; i++) { const y = 80 + i * 30 - i * i * 2; plank(ctx, -600, y - 40, 2300, 26 + i * 3, '#2a1a10', '#140c08', 40 + i); }
    // small barred window with moonlight
    const wx = 760, wy = 520;
    ctx.fillStyle = '#0d0f1e'; ctx.fillRect(wx - 90, wy - 140, 180, 260);
    const mg = ctx.createLinearGradient(0, wy - 140, 0, wy + 120); mg.addColorStop(0, col('#8fa6e0', 0.85 * moon)); mg.addColorStop(1, col('#3a4a88', 0.85 * moon));
    ctx.fillStyle = mg; ctx.fillRect(wx - 78, wy - 128, 156, 236);
    ctx.fillStyle = '#120c0a'; for (let i = -1; i <= 1; i++) ctx.fillRect(wx + i * 40 - 4, wy - 128, 8, 236); ctx.fillRect(wx - 78, wy - 14, 156, 8);
    ctx.strokeStyle = '#1b120d'; ctx.lineWidth = 18; ctx.strokeRect(wx - 90, wy - 140, 180, 260);
    lightShaft(ctx, wx, wy, 160, wx - 420, 1700, 520, '#8fa6e0', 0.12 * moon, t, 4);
    // crucifix on the wall
    drawCrucifix(ctx, 300, 560, 1.4, null, 0.15);
    // floor boards
    const fg = ctx.createLinearGradient(0, 1250, 0, 2200); fg.addColorStop(0, '#2a1c14'); fg.addColorStop(1, '#0c0807');
    ctx.fillStyle = fg; ctx.fillRect(-600, 1250, 2300, 1200);
    ctx.strokeStyle = 'rgba(0,0,0,0.4)'; ctx.lineWidth = 3; for (let i = -12; i <= 12; i++) { ctx.beginPath(); ctx.moveTo(540 + i * 70, 1250); ctx.lineTo(540 + i * 300, 2300); ctx.stroke(); }
    // background beds (other sleeping nuns, dim)
    for (let i = 0; i < 3; i++) bed(ctx, 60 + i * 120 - 300, 1190 - i * 10, 0.55, t, { sleeper: true, k: 0.4 });
    glow(ctx, 540, 1300, 1000, '#ff9a45', 0.25 * candleK);
}
function bed(ctx, x, y, s, t, o = {}) {
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    // frame
    plank(ctx, -40, -120, 30, 260, '#3a2414', '#1a0e08', 3); plank(ctx, 560, -40, 30, 180, '#3a2414', '#1a0e08', 4);
    plank(ctx, -40, 60, 630, 50, '#3a2414', '#1a0e08', 5);
    // mattress & sheet
    const sh = () => { ctx.beginPath(); ctx.moveTo(-10, 60); ctx.bezierCurveTo(-14, 10, 40, -4, 120, -2); ctx.lineTo(560, 0); ctx.quadraticCurveTo(580, 30, 560, 64); ctx.closePath(); };
    inked(ctx, sh, '#d8d0c0', { lw: 2.5, shade: 'rgba(30,40,80,0.35)' });
    if (o.sleeper) { const bl = () => { ctx.beginPath(); ctx.moveTo(140, 4); ctx.bezierCurveTo(240, -50 - Math.sin(t * 1.5) * 4, 420, -40, 560, -6); ctx.lineTo(560, 40); ctx.lineTo(140, 40); ctx.closePath(); }; inked(ctx, bl, '#5a4a40', { lw: 2.5 }); ctx.fillStyle = '#e8dccc'; ellipse(ctx, 70, -16, 46, 26); ctx.fill(); ctx.fillStyle = '#18141c'; ellipse(ctx, 70, -30, 40, 20); ctx.fill(); }
    if (o.k !== undefined) { ctx.fillStyle = `rgba(5,5,15,${1 - o.k})`; ctx.fillRect(-60, -140, 680, 280); }
    ctx.restore();
}

// ------------------------------------------------------------ 2. CORRIDOR (one-point perspective, cloister vaults)
function setCorridor(ctx, t, o = {}) {
    const vx = o.vx ?? 540, vy = o.vy ?? 820, dolly = o.dolly ?? 0, torchK = o.torch ?? 1;
    ctx.fillStyle = '#0a080c'; ctx.fillRect(-600, -600, 2300, 3100);
    // far end: a lit doorway
    glow(ctx, vx, vy, 260, '#ffb060', 0.5 * torchK);
    ctx.fillStyle = col('#ffcf8a', 0.85); ctx.fillRect(vx - 34, vy - 70, 68, 120);
    // receding arches: depth d from 1 (near) to 12 (far), moved by dolly
    const N = 14;
    for (let k = N; k >= 0; k--) {
        const d = k + 1 - (dolly % 1), z = 1 / (0.12 + d * 0.22);
        const hw = 620 * z, top = vy - 900 * z, bot = vy + 1050 * z;
        const shade = clamp(1 - d / N);
        const c = mix('#0d0a0e', '#4a3a30', shade * 0.9);
        // pillars
        ctx.fillStyle = col(c); ctx.fillRect(vx - hw - 70 * z, top, 70 * z, bot - top); ctx.fillRect(vx + hw, top, 70 * z, bot - top);
        // arch rib
        ctx.strokeStyle = col(mix('#08060a', '#5a4838', shade)); ctx.lineWidth = 40 * z;
        ctx.beginPath(); ctx.moveTo(vx - hw - 35 * z, top + 250 * z); ctx.quadraticCurveTo(vx, top - 380 * z, vx + hw + 35 * z, top + 250 * z); ctx.stroke();
        // wall torch every other bay
        if (k % 2 === 0 && d > 0.6) {
            const tx = vx - hw - 20 * z, ty = top + 520 * z, f = torchK * (0.8 + 0.2 * fbm(t * 5 + k, k));
            glow(ctx, tx, ty, 380 * z, '#ff8a30', 0.5 * f * shade + 0.1);
            fire(ctx, tx, ty, 26 * z, 70 * z, t + k, f, k);
        }
    }
    // floor flagstones converging
    ctx.save(); ctx.globalCompositeOperation = 'source-over';
    const fg = ctx.createLinearGradient(0, vy, 0, 2000); fg.addColorStop(0, '#2a2018'); fg.addColorStop(1, '#0e0a08');
    ctx.fillStyle = fg; ctx.beginPath(); ctx.moveTo(vx - 30, vy + 60); ctx.lineTo(vx + 30, vy + 60); ctx.lineTo(2000, 2600); ctx.lineTo(-900, 2600); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = 'rgba(0,0,0,0.35)'; ctx.lineWidth = 3;
    for (let i = -6; i <= 6; i++) { ctx.beginPath(); ctx.moveTo(vx + i * 6, vy + 60); ctx.lineTo(vx + i * 420, 2600); ctx.stroke(); }
    for (let j = 0; j < 14; j++) { const u = ((j + dolly * 1.0) % 14) / 14, y = vy + 60 + Math.pow(u, 2.2) * 1900; ctx.beginPath(); ctx.moveTo(-900, y); ctx.lineTo(2000, y); ctx.stroke(); }
    ctx.restore();
}

// ------------------------------------------------------------ 3. PRAYER CHAMBER (chapel) — reuse chapel(), warmer
function setChapel(ctx, t, o = {}) { chapel(ctx, t, o); }

// ------------------------------------------------------------ 4. EXORCISM HALL (great nave, galleries, crowd)
function setHall(ctx, t, o = {}) {
    const crowd = o.crowd ?? 1, k = o.k ?? 1;
    stoneWall(ctx, -700, -700, 2500, 3200, 0.05);
    // tall nave columns with capitals
    for (let i = 0; i < 5; i++) {
        const x = -160 + i * 350; pillar(ctx, x, -400, 1700, 120, '#3a2e28', '#ffb46a', 0.3);
        ctx.fillStyle = '#251c18'; ctx.fillRect(x - 80, 200, 160, 40);
    }
    // great rose window
    const rx = 540, ry = 260;
    ctx.fillStyle = '#1a1310'; ellipse(ctx, rx, ry, 230, 230); ctx.fill();
    for (let i = 0; i < 12; i++) { ctx.save(); ctx.translate(rx, ry); ctx.rotate(i / 12 * TAU + t * 0.0); ctx.fillStyle = col(['#8a2433', '#3c5aa8', '#c8913f'][i % 3], 0.7 * k); ctx.beginPath(); ctx.moveTo(0, 0); ctx.arc(0, 0, 200, -0.2, 0.2); ctx.fill(); ctx.restore(); }
    ctx.strokeStyle = '#1a1310'; ctx.lineWidth = 10; for (let i = 0; i < 12; i++) { ctx.beginPath(); ctx.moveTo(rx, ry); ctx.lineTo(rx + Math.cos(i / 12 * TAU) * 210, ry + Math.sin(i / 12 * TAU) * 210); ctx.stroke(); }
    ctx.fillStyle = '#d8b060'; ellipse(ctx, rx, ry, 40, 40); ctx.fill();
    glow(ctx, rx, ry, 420, '#9a7ad0', 0.35 * k);
    lightShaft(ctx, rx, ry, 300, rx, 1600, 760, '#c9b0ff', 0.12 * k, t, 7);
    // galleries with spectators
    [[560, 0.5], [760, 0.62]].forEach(([gy, s], gi) => {
        ctx.fillStyle = '#1a120e'; ctx.fillRect(-600, gy, 2300, 26);
        if (crowd > 0) for (let i = 0; i < 16; i++) {
            const x = -200 + i * 100 + gi * 50;
            crowdPerson(ctx, x, gy - 6, s, 400 + i * 7 + gi * 31, t, { bob: Math.max(0, Math.sin(t * 3 + i)) * 4, rim: '#ffb060', rimSide: x < 540 ? 1 : -1, rimA: 0.5 });
        }
        ctx.fillStyle = '#2a1c14'; ctx.fillRect(-600, gy + 2, 2300, 50); ctx.fillStyle = '#5e1622'; ctx.fillRect(-600, gy + 8, 2300, 30);
    });
    // raised platform
    ctx.fillStyle = '#2a1e18'; ctx.beginPath(); ctx.moveTo(60, 1330); ctx.lineTo(1020, 1330); ctx.lineTo(1120, 1440); ctx.lineTo(-40, 1440); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#5e1622'; ctx.fillRect(-40, 1440, 1160, 70);
    const fg = ctx.createLinearGradient(0, 1500, 0, 2300); fg.addColorStop(0, '#1a1210'); fg.addColorStop(1, '#070506');
    ctx.fillStyle = fg; ctx.fillRect(-700, 1510, 2500, 1000);
    // ring of candelabra
    for (let i = 0; i < 6; i++) candle(ctx, 100 + i * 176, 1330, 0.5, t, { seed: 60 + i, h: 160, wild: o.wild || 0 });
}
// ------------------------------------------------------------ crowd silhouettes (re-declared: used by the hall)
function crowdPerson(ctx, x, y, s, k, t, o = {}) {
    const r = rngFrom(k * 7919 + 13);
    const v = Math.floor(r() * 4), h = 0.9 + r() * 0.22;
    ctx.save(); ctx.translate(x, y - (o.bob || 0)); ctx.scale(s, s * h);
    ctx.fillStyle = o.fill || '#0a0810';
    ctx.beginPath(); ctx.moveTo(-70, 60); ctx.bezierCurveTo(-72, -20, -48, -52, -22, -60); ctx.lineTo(22, -60); ctx.bezierCurveTo(48, -52, 72, -20, 70, 60); ctx.closePath(); ctx.fill();
    ctx.save(); ctx.translate(0, -66); ctx.rotate((o.tilt || 0) + (r() - .5) * 0.2);
    ellipse(ctx, 0, -26, 23, 28); ctx.fill();
    if (v === 0) { ctx.beginPath(); ctx.ellipse(0, -44, 52, 10, 0, 0, TAU); ctx.fill(); ctx.beginPath(); ctx.moveTo(-26, -46); ctx.quadraticCurveTo(-24, -84, 0, -84); ctx.quadraticCurveTo(24, -84, 26, -46); ctx.fill(); }
    if (v === 1) { ctx.beginPath(); ctx.moveTo(-30, 0); ctx.bezierCurveTo(-36, -70, 36, -70, 30, 0); ctx.quadraticCurveTo(0, 8, -30, 0); ctx.fill(); }
    if (o.rim) { ctx.strokeStyle = col(o.rim, o.rimA ?? 0.6); ctx.lineWidth = 3 / s; ctx.beginPath(); ctx.ellipse(0, -26, 23, 28, 0, o.rimSide > 0 ? -1.2 : 1.9, o.rimSide > 0 ? 1.2 : 4.3); ctx.stroke(); }
    ctx.restore();
    if (o.rim) { ctx.strokeStyle = col(o.rim, o.rimA ?? 0.6); ctx.lineWidth = 3 / s; const sd = o.rimSide > 0 ? 1 : -1; ctx.beginPath(); ctx.moveTo(sd * 22, -60); ctx.bezierCurveTo(sd * 48, -52, sd * 72, -20, sd * 70, 60); ctx.stroke(); }
    ctx.restore();
}

// ------------------------------------------------------------ 5. TOWN STREET (half-timbered houses in perspective, church at the end)
function setStreet(ctx, t, o = {}) {
    const dusk = o.dusk ?? 0, day = o.day ?? 0, vx = o.vx ?? 540, vy = o.vy ?? 880;
    const P3 = (z, wx, wy) => [vx + wx * z, vy + wy * z];          // world (wx, wy) at depth factor z -> screen; ground is wy = 900
    // sky
    const sky = ctx.createLinearGradient(0, -400, 0, vy + 300);
    if (day) { sky.addColorStop(0, '#6f7fa0'); sky.addColorStop(0.7, '#d8b8a8'); sky.addColorStop(1, '#f0d0b0'); }
    else if (dusk) { sky.addColorStop(0, '#1c1a34'); sky.addColorStop(0.6, '#7a3a3a'); sky.addColorStop(1, '#d8743a'); }
    else { sky.addColorStop(0, '#0a0c1c'); sky.addColorStop(1, '#2a2440'); }
    ctx.fillStyle = sky; ctx.fillRect(-700, -700, 2500, vy + 1100);
    fogLayer(ctx, t, 260, 220, day ? '#fff0e0' : '#9a8aa8', 0.3, 10, 3, 1.4);
    const wallBase = day ? ['#cdb898', '#d9c6a2', '#c2a888', '#d6c0a8'] : dusk ? ['#5a4436', '#6a5040', '#4e3c30', '#5e4a3c'] : ['#2e2830', '#36303a', '#2a2430', '#3a3236'];
    const timber = day ? '#3a2416' : '#160c08', roofC = day ? '#4a3a3e' : '#140e12';
    const winLit = !day;
    // ---- the church closing the street
    const zc = 0.32;
    const cw = 330, cx0 = vx - cw * zc, cx1 = vx + cw * zc, cg = vy + 900 * zc;
    ctx.fillStyle = day ? '#a89c94' : dusk ? '#3a2c2c' : '#1c1820';
    ctx.fillRect(cx0, cg - 1300 * zc, cx1 - cx0, 1300 * zc);
    ctx.beginPath(); ctx.moveTo(cx0 - 20 * zc, cg - 1300 * zc); ctx.lineTo(vx, cg - 1700 * zc); ctx.lineTo(cx1 + 20 * zc, cg - 1300 * zc); ctx.fill();
    // tower
    ctx.fillRect(vx - 110 * zc, cg - 2500 * zc, 220 * zc, 1300 * zc);
    ctx.fillStyle = day ? '#6a6070' : '#100c12'; ctx.beginPath(); ctx.moveTo(vx - 130 * zc, cg - 2500 * zc); ctx.lineTo(vx, cg - 3300 * zc); ctx.lineTo(vx + 130 * zc, cg - 2500 * zc); ctx.fill();
    ctx.fillRect(vx - 4, cg - 3500 * zc, 8, 220 * zc); ctx.fillRect(vx - 40 * zc, cg - 3440 * zc, 80 * zc, 8);
    // belfry + rose + portal
    ctx.fillStyle = winLit ? '#ffb35c' : '#2a2430'; const bw = 70 * zc; ctx.fillRect(vx - bw / 2, cg - 2300 * zc, bw, 160 * zc);
    ctx.fillStyle = winLit ? col('#ffb35c', 0.9) : '#3a3448'; ellipse(ctx, vx, cg - 1000 * zc, 110 * zc, 110 * zc); ctx.fill();
    if (winLit) glow(ctx, vx, cg - 1000 * zc, 300 * zc, '#ff9a40', 0.5);
    ctx.fillStyle = day ? '#4a3a2e' : '#0c0808'; ctx.beginPath(); ctx.moveTo(vx - 100 * zc, cg); ctx.lineTo(vx - 100 * zc, cg - 300 * zc); ctx.quadraticCurveTo(vx, cg - 440 * zc, vx + 100 * zc, cg - 300 * zc); ctx.lineTo(vx + 100 * zc, cg); ctx.fill();
    if (winLit) glow(ctx, vx, cg - 150 * zc, 200 * zc, '#ff9a40', 0.35);
    // ---- receding house rows
    const r = rngFrom(81);
    const houses = [];
    for (const side of [-1, 1]) {
        let d = 0;
        while (d < 9) {
            const len = 1.0 + r() * 0.9;
            houses.push({ side, d0: d, d1: d + len, hw: 1500 + r() * 900, c: wallBase[Math.floor(r() * 4)], seed: Math.floor(r() * 1e6) });
            d += len;
        }
    }
    const zOf = d => 1 / (0.18 + d * 0.33);
    houses.sort((A, B) => B.d0 - A.d0).forEach(hs => {
        const za = zOf(hs.d0), zb = Math.max(zOf(hs.d1), zc * 1.02), sd = hs.side;
        const xA = vx + sd * 560 * za, xB = vx + sd * 560 * zb;
        const gA = vy + 900 * za, gB = vy + 900 * zb, tA = gA - hs.hw * za, tB = gB - hs.hw * zb;
        const L = (u, v) => [lerp(xA, xB, u), lerp(lerp(gA, tA, v), lerp(gB, tB, v), u)];     // u along the street, v up the wall
        const quad = (u0, v0, u1, v1) => { const p = [L(u0, v0), L(u1, v0), L(u1, v1), L(u0, v1)]; ctx.beginPath(); ctx.moveTo(...p[0]); p.slice(1).forEach(q => ctx.lineTo(...q)); ctx.closePath(); };
        const fog = clamp((hs.d0 - 1) / 9) * 0.55;
        // jettied upper storey: wall quad
        quad(0, 0, 1, 1); ctx.fillStyle = col(mix(hs.c, day ? '#e8dcd0' : '#0a0810', fog)); ctx.fill();
        // light falloff along the wall
        const g = ctx.createLinearGradient(xA, 0, xB, 0); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, `rgba(0,0,0,${0.25 + fog * 0.3})`); ctx.fillStyle = g; quad(0, 0, 1, 1); ctx.fill();
        // timber frame (posts, beams, braces in each panel)
        ctx.strokeStyle = col(mix(timber, day ? '#e8dcd0' : '#0a0810', fog)); ctx.lineCap = 'butt';
        const lwz = Math.max(1.2, 16 * (za + zb) / 2);
        ctx.lineWidth = lwz;
        const posts = [0, 0.25, 0.5, 0.75, 1], beams = [0, 0.36, 0.40, 0.70, 1];
        posts.forEach(u => { ctx.beginPath(); ctx.moveTo(...L(u, 0)); ctx.lineTo(...L(u, 1)); ctx.stroke(); });
        beams.forEach(v => { ctx.beginPath(); ctx.moveTo(...L(0, v)); ctx.lineTo(...L(1, v)); ctx.stroke(); });
        ctx.lineWidth = lwz * 0.7;
        [0, 0.75].forEach(u => { ctx.beginPath(); ctx.moveTo(...L(u, 0.40)); ctx.lineTo(...L(u + 0.25, 0.70)); ctx.stroke(); ctx.beginPath(); ctx.moveTo(...L(u + 0.25, 0.40)); ctx.lineTo(...L(u, 0.70)); ctx.stroke(); });
        // windows (two storeys) and a door
        const rr = rngFrom(hs.seed);
        [[0.47, 0.64], [0.76, 0.94]].forEach(([v0, v1], fl) => [[0.3, 0.45], [0.55, 0.7]].forEach(([u0, u1], wi) => {
            const lit = winLit && rr() < 0.65, f = 0.75 + 0.25 * fbm(t * 2 + hs.seed % 97 + wi + fl * 3, wi);
            quad(u0, v0, u1, v1); ctx.fillStyle = lit ? col('#ffb35c', 0.9 * f) : col(mix(day ? '#4a5468' : '#141220', '#000', 0.2)); ctx.fill();
            ctx.strokeStyle = col(timber); ctx.lineWidth = lwz * 0.5; ctx.stroke();
            ctx.beginPath(); ctx.moveTo(...L((u0 + u1) / 2, v0)); ctx.lineTo(...L((u0 + u1) / 2, v1)); ctx.moveTo(...L(u0, (v0 + v1) / 2)); ctx.lineTo(...L(u1, (v0 + v1) / 2)); ctx.stroke();
            if (lit) { const c = L((u0 + u1) / 2, (v0 + v1) / 2); glow(ctx, c[0], c[1], 90 * (za + zb) / 2, '#ff9a40', 0.35 * f); }
        }));
        quad(0.08, 0, 0.2, 0.3); ctx.fillStyle = col(mix('#2a1a10', '#000', fog)); ctx.fill(); ctx.strokeStyle = col(timber); ctx.lineWidth = lwz * 0.5; ctx.stroke();
        // roof: slab rising away from the street
        const rA = [xA + sd * 420 * za, tA - 300 * za], rB = [xB + sd * 420 * zb, tB - 300 * zb];
        ctx.fillStyle = col(mix(roofC, day ? '#d8ccc8' : '#0a0810', fog));
        ctx.beginPath(); ctx.moveTo(xA - sd * 30 * za, tA + 6); ctx.lineTo(xB - sd * 30 * zb, tB + 6); ctx.lineTo(rB[0], rB[1]); ctx.lineTo(rA[0], rA[1]); ctx.closePath(); ctx.fill();
        // chimney
        if (rr() < 0.5) { const c = L(0.6, 1); ctx.fillRect(c[0] + sd * 120 * za, c[1] - 260 * za, 50 * za, 200 * za); }
        // wall-foot shadow
        ctx.fillStyle = 'rgba(0,0,0,0.25)'; quad(0, 0, 1, 0.05); ctx.fill();
    });
    // cobbled street with a gutter
    const fg = ctx.createLinearGradient(0, vy + 900 * zc, 0, 2200); fg.addColorStop(0, day ? '#9a8a78' : dusk ? '#3a2c26' : '#201a18'); fg.addColorStop(1, day ? '#40342a' : '#0a0706');
    ctx.fillStyle = fg; ctx.beginPath(); ctx.moveTo(vx - 560 * zc, vy + 900 * zc); ctx.lineTo(vx + 560 * zc, vy + 900 * zc); ctx.lineTo(vx + 560 * 6, vy + 900 * 6); ctx.lineTo(vx - 560 * 6, vy + 900 * 6); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = 'rgba(0,0,0,0.22)'; ctx.lineWidth = 2;
    for (let j = 0; j < 30; j++) { const z = zc * Math.pow(1.13, j); const y = vy + 900 * z; ctx.beginPath(); ctx.moveTo(vx - 560 * z, y); ctx.lineTo(vx + 560 * z, y); ctx.stroke(); }
    for (let i = -6; i <= 6; i++) { ctx.beginPath(); ctx.moveTo(vx + i * 560 / 6 * zc, vy + 900 * zc); ctx.lineTo(vx + i * 560, vy + 900 * 6); ctx.stroke(); }
    if (dusk) glow(ctx, vx, vy + 200, 900, '#ff6a2a', 0.22 * dusk);
}

// ------------------------------------------------------------ 6. COURTROOM (panelled hall, fleur-de-lis, cold daylight)
function setCourt(ctx, t, o = {}) {
    // panelled walls
    plank(ctx, -700, -700, 2500, 3200, '#3a2618', '#1e120a', 91);
    for (let i = 0; i < 9; i++) { const x = -260 + i * 200; ctx.strokeStyle = '#140c06'; ctx.lineWidth = 8; ctx.strokeRect(x, 700, 170, 460); ctx.strokeStyle = 'rgba(255,200,140,0.08)'; ctx.lineWidth = 3; ctx.strokeRect(x + 14, 714, 142, 432); }
    // tall windows, daylight
    [[180, 340], [900, 340]].forEach(([x, y], i) => { gothicWindow(ctx, x, y, 200, 520, t, { k: 1, seed: 40 + i, c0: '#dfe8ff', c1: '#8a9ac8' }); lightShaft(ctx, x, y, 200, x + (i ? -380 : 380), 1900, 520, '#dfe8ff', 0.14, t, i); });
    // royal tapestry: blue with gold fleurs-de-lis
    ctx.fillStyle = '#1e2c5e'; ctx.fillRect(330, 120, 420, 560); ctx.strokeStyle = '#c9a050'; ctx.lineWidth = 8; ctx.strokeRect(330, 120, 420, 560);
    for (let yy = 0; yy < 4; yy++) for (let xx = 0; xx < 3; xx++) fleur(ctx, 400 + xx * 140 + (yy % 2) * 70 - 35, 190 + yy * 130, 0.9);
    // the high bench
    ctx.fillStyle = '#2a1a10'; ctx.fillRect(-200, 980, 1480, 70);
    ctx.fillStyle = '#6e1820'; ctx.fillRect(-200, 1050, 1480, 260);
    ctx.fillStyle = '#c9a050'; ctx.fillRect(-200, 1050, 1480, 8); ctx.fillRect(-200, 1300, 1480, 8);
    for (let i = 0; i < 6; i++) fleur(ctx, -60 + i * 240, 1180, 0.8);
    // floor
    const fg = ctx.createLinearGradient(0, 1310, 0, 2200); fg.addColorStop(0, '#2e2018'); fg.addColorStop(1, '#0c0806');
    ctx.fillStyle = fg; ctx.fillRect(-700, 1310, 2500, 1300);
    for (let i = 0; i < 10; i++) for (let j = 0; j < 6; j++) if ((i + j) % 2) { ctx.fillStyle = 'rgba(0,0,0,0.18)'; ctx.fillRect(-200 + i * 160, 1310 + j * 130, 160, 130); }
}
function fleur(ctx, x, y, s) {
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.fillStyle = '#d6b06a';
    ctx.beginPath(); ctx.moveTo(0, -40); ctx.bezierCurveTo(14, -24, 10, -6, 0, 6); ctx.bezierCurveTo(-10, -6, -14, -24, 0, -40); ctx.fill();
    [-1, 1].forEach(sd => { ctx.beginPath(); ctx.moveTo(sd * 4, 0); ctx.bezierCurveTo(sd * 30, -26, sd * 40, 0, sd * 20, 10); ctx.quadraticCurveTo(sd * 18, -4, sd * 4, 6); ctx.fill(); });
    ctx.fillRect(-18, 6, 36, 7); ctx.beginPath(); ctx.moveTo(-6, 13); ctx.lineTo(6, 13); ctx.lineTo(0, 30); ctx.fill();
    ctx.restore();
}

// ------------------------------------------------------------ 7. PRISON CELL (bars, straw, moon square)
function setPrison(ctx, t, o = {}) {
    stoneWall(ctx, -700, -700, 2500, 3200, 0.35);
    // high barred window
    const wx = 640, wy = 380;
    ctx.fillStyle = '#05060c'; ctx.fillRect(wx - 110, wy - 80, 220, 160);
    const mg = ctx.createLinearGradient(0, wy - 70, 0, wy + 70); mg.addColorStop(0, '#9ab0ee'); mg.addColorStop(1, '#4a5a98');
    ctx.fillStyle = mg; ctx.fillRect(wx - 96, wy - 66, 192, 132);
    ctx.fillStyle = '#0a0808'; for (let i = -2; i <= 2; i++) ctx.fillRect(wx + i * 38 - 5, wy - 66, 10, 132);
    lightShaft(ctx, wx, wy, 190, wx - 260, 1650, 420, '#9ab0ee', 0.2, t, 9);
    // moon square with bar shadows on the floor
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = 'rgba(120,140,210,0.18)';
    ctx.beginPath(); ctx.moveTo(240, 1560); ctx.lineTo(560, 1560); ctx.lineTo(620, 1760); ctx.lineTo(180, 1760); ctx.closePath(); ctx.fill(); ctx.restore();
    ctx.fillStyle = 'rgba(0,0,0,0.5)'; for (let i = -2; i <= 2; i++) { ctx.beginPath(); ctx.moveTo(400 + i * 64 - 6, 1560); ctx.lineTo(400 + i * 64 + 6, 1560); ctx.lineTo(400 + i * 88 + 8, 1760); ctx.lineTo(400 + i * 88 - 8, 1760); ctx.fill(); }
    // floor + straw
    const fg = ctx.createLinearGradient(0, 1400, 0, 2200); fg.addColorStop(0, '#1c1612'); fg.addColorStop(1, '#070505');
    ctx.fillStyle = fg; ctx.fillRect(-700, 1420, 2500, 1100);
    const r = rngFrom(12); ctx.strokeStyle = 'rgba(200,170,100,0.45)'; ctx.lineWidth = 2;
    for (let i = 0; i < 160; i++) { const x = 100 + r() * 800, y = 1600 + r() * 300, a = r() * 3; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + Math.cos(a) * 30, y + Math.sin(a) * 6); ctx.stroke(); }
    // chains on the wall
    for (let c = 0; c < 2; c++) { ctx.strokeStyle = '#6a6a72'; ctx.lineWidth = 4; for (let i = 0; i < 12; i++) { ellipse(ctx, 150 + c * 780, 800 + i * 22, 7, 12, (i % 2) * 1.5); ctx.stroke(); } }
}
function bars(ctx, t, x0, x1, y0, y1, n = 7) {
    for (let i = 0; i <= n; i++) {
        const x = lerp(x0, x1, i / n);
        const g = ctx.createLinearGradient(x - 14, 0, x + 14, 0); g.addColorStop(0, '#0a0a0e'); g.addColorStop(0.6, '#5a5e6a'); g.addColorStop(1, '#0a0a0e');
        ctx.fillStyle = g; ctx.fillRect(x - 13, y0, 26, y1 - y0);
    }
    ctx.fillStyle = '#2a2a30'; ctx.fillRect(x0 - 30, y0 + 120, x1 - x0 + 60, 26); ctx.fillRect(x0 - 30, y1 - 300, x1 - x0 + 60, 26);
}

// ------------------------------------------------------------ 8. EXECUTION SQUARE (night; church facade; stake)
function setSquare(ctx, t, o = {}) {
    const fk = o.fire ?? 0;
    nightSky(ctx, t, { mx: 860, my: 260, mr: 70, bot: fk > 0 ? '#5a2010' : '#3a1e26' });
    // church facade on the far side
    ctx.fillStyle = '#0e0a10'; ctx.fillRect(250, 540, 580, 800); ctx.beginPath(); ctx.moveTo(230, 540); ctx.lineTo(540, 300); ctx.lineTo(850, 540); ctx.fill();
    ctx.fillRect(500, 120, 80, 200); ctx.beginPath(); ctx.moveTo(490, 120); ctx.lineTo(540, -20); ctx.lineTo(590, 120); ctx.fill();
    ctx.fillStyle = col('#ffb060', 0.4 + 0.4 * fk); ellipse(ctx, 540, 720, 70, 70); ctx.fill();
    townSquare(ctx, t, { fire: fk });
}
