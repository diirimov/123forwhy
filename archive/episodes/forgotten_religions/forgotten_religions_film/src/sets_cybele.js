// ============================================================================
// CYBELE — Rome at dusk: insulae with balconies, colonnades, the temple of the Magna Mater,
// the colossal statue of Cybele between two lions, braziers, garlands, crimson banners, rose petals.
// Palette: crimson, bronze, warm gold, dark orange.
// ============================================================================
'use strict';
const CY = { sky0: '#2a0710', sky1: '#8e1e1e', sky2: '#e0702a', sky3: '#f6c35e', stone: '#b98a5e', stoneD: '#6e4026', roof: '#9a3a1e', bronze: '#b8782e', gold: '#e8b452', crimson: '#9e1424' };

function duskSky(ctx, t, o = {}) {
    const g = ctx.createLinearGradient(0, -300, 0, o.horizon ?? 1300);
    g.addColorStop(0, o.top || CY.sky0); g.addColorStop(0.45, o.mid || CY.sky1); g.addColorStop(0.8, CY.sky2); g.addColorStop(1, CY.sky3);
    ctx.fillStyle = g; ctx.fillRect(-1000, -1000, W + 2000, H + 2000);
    const sx = o.sx ?? 540, sy = o.sy ?? 1050;
    glow(ctx, sx, sy, 900, '#ffb04a', 0.55); glow(ctx, sx, sy, 300, '#fff0c0', 0.6);
    ctx.fillStyle = '#ffe6a8'; ellipse(ctx, sx, sy, 110, 110); ctx.fill();
    fogLayer(ctx, t, 520, 240, '#5a1020', 0.55, 10, 4, 1.4);
    fogLayer(ctx, t, 760, 200, '#d0602a', 0.35, 16, 9, 1.2);
    fogLayer(ctx, t, 300, 200, '#3a0a14', 0.5, 7, 13, 1.6);
}

// a Roman insula / house facade: arched shop fronts, windows, balcony with spectators, tiled roof
function insula(ctx, x, y, w, h, seed, L, t, o = {}) {
    const r = rngFrom(seed), base = mix(CY.stone, o.tint || '#7a4020', 0.25 + r() * 0.35);
    const light = o.light ?? 1;
    ctx.save(); ctx.translate(x, y);
    // body
    const g = ctx.createLinearGradient(0, -h, w, 0);
    g.addColorStop(0, col(mix(base, '#ffd08a', 0.22 * light))); g.addColorStop(1, col(mix(base, '#2a0c10', 0.45)));
    ctx.fillStyle = g; ctx.fillRect(0, -h, w, h);
    // plaster texture
    for (let i = 0; i < 26; i++) { ctx.fillStyle = `rgba(${r() < .5 ? '40,10,10' : '255,220,170'},${0.04 + r() * 0.05})`; ellipse(ctx, r() * w, -r() * h, 10 + r() * 40, 6 + r() * 20); ctx.fill(); }
    // storeys
    const floors = Math.max(2, Math.round(h / 210)), fh = h / floors;
    for (let f = 0; f < floors; f++) {
        const fy = -f * fh;
        ctx.fillStyle = 'rgba(40,10,8,0.35)'; ctx.fillRect(0, fy - 8, w, 8);
        const n = Math.max(2, Math.round(w / 110)), cw = w / n;
        for (let i = 0; i < n; i++) {
            const cx = i * cw + cw / 2;
            if (f === 0) {   // arched shop openings (tabernae) with warm interiors
                const aw = cw * 0.66, ah = fh * 0.78;
                ctx.fillStyle = '#1a0806'; ctx.beginPath(); ctx.moveTo(cx - aw / 2, fy); ctx.lineTo(cx - aw / 2, fy - ah + aw / 2); ctx.arc(cx, fy - ah + aw / 2, aw / 2, Math.PI, 0); ctx.lineTo(cx + aw / 2, fy); ctx.closePath(); ctx.fill();
                glow(ctx, cx, fy - ah * 0.35, aw * 0.9, '#ff9a4a', 0.35 * (0.7 + 0.3 * fbm(t * 2 + i, seed)));
                ctx.strokeStyle = col(mix(base, '#000', 0.4)); ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(cx - aw / 2 - 4, fy); ctx.lineTo(cx - aw / 2 - 4, fy - ah + aw / 2); ctx.arc(cx, fy - ah + aw / 2, aw / 2 + 4, Math.PI, 0); ctx.lineTo(cx + aw / 2 + 4, fy); ctx.stroke();
            } else {
                const ww = cw * 0.36, wh = fh * 0.48, wy = fy - fh * 0.72;
                const lit = r() < 0.45;
                ctx.fillStyle = lit ? '#ffb45a' : '#22080a'; ctx.fillRect(cx - ww / 2, wy, ww, wh);
                if (lit) glow(ctx, cx, wy + wh / 2, ww * 1.4, '#ffa040', 0.35);
                ctx.fillStyle = '#4a1a0c'; ctx.fillRect(cx - ww / 2 - 6, wy - 4, 6, wh + 8); ctx.fillRect(cx + ww / 2, wy - 4, 6, wh + 8);   // shutters
                ctx.fillStyle = 'rgba(30,8,6,0.6)'; ctx.fillRect(cx - ww / 2 - 4, wy + wh, ww + 8, 6);
            }
        }
        if (f === 1 && o.balcony !== false) {   // timber balcony (maenianum) with watching people
            ctx.fillStyle = '#4a2410'; ctx.fillRect(-6, fy - 26, w + 12, 16);
            for (let i = 0; i < w / 26; i++) { ctx.fillRect(i * 26 + 4, fy - 70, 5, 46); }
            ctx.fillRect(-6, fy - 76, w + 12, 8);
            const nb = Math.floor(w / 70);
            for (let i = 0; i < nb; i++) {
                const bx = 30 + i * 70 + r() * 20, bob = Math.sin(t * 3 + i * 2 + seed) * 2 + 6 * layerPulse('clap', t, { decay: 0.2, dip: 0 }) * (i % 2);
                const c = mix('#2a0c10', o.tint || '#7a2a1a', r());
                ctx.fillStyle = col(c); ellipse(ctx, bx, fy - 98 + bob, 14, 16); ctx.fill();
                ctx.beginPath(); ctx.moveTo(bx - 20, fy - 76); ctx.quadraticCurveTo(bx, fy - 120 + bob, bx + 20, fy - 76); ctx.fill();
                if (i % 3 === 1) { ctx.strokeStyle = col(c); ctx.lineWidth = 7; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(bx + 10, fy - 96 + bob); ctx.lineTo(bx + 24, fy - 130 + bob - 10 * layerPulse('kick', t, { decay: .2, dip: 0 })); ctx.stroke(); }
            }
        }
    }
    // tiled roof eave
    ctx.fillStyle = CY.roof; ctx.beginPath(); ctx.moveTo(-24, -h); ctx.lineTo(w + 24, -h); ctx.lineTo(w + 4, -h - 34); ctx.lineTo(-4, -h - 34); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#6a2410'; for (let i = -1; i < w / 18 + 1; i++) { ellipse(ctx, i * 18 + 8, -h + 2, 8, 5); ctx.fill(); }
    // garland swags (festival)
    if (o.garland !== false) { ctx.strokeStyle = '#3a5a22'; ctx.lineWidth = 9; for (let i = 0; i < 3; i++) { const a = w * i / 3, b = w * (i + 1) / 3; ctx.beginPath(); ctx.moveTo(a, -h + 50); ctx.quadraticCurveTo((a + b) / 2, -h + 110 + Math.sin(t * 1.3 + i) * 4, b, -h + 50); ctx.stroke(); ctx.fillStyle = '#c8283a'; for (let k = 1; k < 6; k++) { const u = k / 6; ellipse(ctx, lerp(a, b, u), -h + 50 + 60 * 4 * u * (1 - u) * 1.0 + Math.sin(t * 1.3 + i) * 4 * 4 * u * (1 - u), 5, 5); ctx.fill(); } } }
    // edge shading / rim from the sun
    const sg = ctx.createLinearGradient(0, 0, w, 0); sg.addColorStop(0, 'rgba(0,0,0,0)'); sg.addColorStop(1, 'rgba(20,0,8,0.35)'); ctx.fillStyle = sg; ctx.fillRect(0, -h, w, h);
    ctx.strokeStyle = 'rgba(255,190,110,0.35)'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(2, 0); ctx.lineTo(2, -h); ctx.stroke();
    ctx.restore();
}

function column(ctx, x, y0, y1, w, lightK = 1, colr = '#d8b088') {
    const g = ctx.createLinearGradient(x - w / 2, 0, x + w / 2, 0);
    g.addColorStop(0, col(mix(colr, '#fff0d0', 0.35 * lightK))); g.addColorStop(0.45, colr); g.addColorStop(1, col(mix(colr, '#2a0a10', 0.6)));
    ctx.fillStyle = g; ctx.fillRect(x - w / 2, y1, w, y0 - y1);
    ctx.strokeStyle = 'rgba(60,20,10,0.35)'; ctx.lineWidth = 2; for (let i = 1; i < 5; i++) { const xx = x - w / 2 + i * w / 5; ctx.beginPath(); ctx.moveTo(xx, y0); ctx.lineTo(xx, y1); ctx.stroke(); }
    ctx.fillStyle = col(mix(colr, '#5a2a14', 0.3)); ctx.fillRect(x - w * 0.7, y1 - w * 0.4, w * 1.4, w * 0.4); ctx.fillRect(x - w * 0.65, y0 - w * 0.25, w * 1.3, w * 0.25);
    // Corinthian capital hint
    ctx.fillStyle = col(mix(colr, '#fff0c0', 0.2)); for (let k = -1; k <= 1; k++) { ellipse(ctx, x + k * w * 0.4, y1 - w * 0.5, w * 0.22, w * 0.22); ctx.fill(); }
}

// the temple of the Magna Mater (Palatine): podium, steps, hexastyle Corinthian porch, pediment
function templeMM(ctx, x, y, s, t, k = 1) {
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    const w = 700, ph = 520;
    ctx.fillStyle = '#7a4a2a'; ctx.fillRect(-w / 2 - 40, -110, w + 80, 110);   // podium
    for (let i = 0; i < 6; i++) { ctx.fillStyle = col(mix('#c89a6a', '#5a2a18', i / 7)); ctx.fillRect(-w / 2 + 60 + i * 14, -110 + i * 18 - 0, w - 120 - i * 28, 18); }
    ctx.fillStyle = '#2a0c0c'; ctx.fillRect(-w / 2 + 40, -110 - ph, w - 80, ph);   // cella darkness
    glow(ctx, 0, -110 - ph * 0.45, 300, '#ff9a4a', 0.4 * k);
    for (let i = 0; i < 6; i++) column(ctx, -w / 2 + 70 + i * (w - 140) / 5, -110, -110 - ph, 52, 1);
    ctx.fillStyle = '#c89a6a'; ctx.fillRect(-w / 2 + 20, -110 - ph - 60, w - 40, 60);
    ctx.fillStyle = '#b8885a'; ctx.beginPath(); ctx.moveTo(-w / 2 + 10, -110 - ph - 60); ctx.lineTo(0, -110 - ph - 220); ctx.lineTo(w / 2 - 10, -110 - ph - 60); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#6a3a1e'; ctx.beginPath(); ctx.moveTo(-w / 2 + 60, -110 - ph - 70); ctx.lineTo(0, -110 - ph - 195); ctx.lineTo(w / 2 - 60, -110 - ph - 70); ctx.closePath(); ctx.fill();
    // acroteria + a seated figure relief in the pediment
    ctx.fillStyle = CY.gold; ellipse(ctx, 0, -110 - ph - 230, 18, 18); ctx.fill();
    ctx.fillStyle = '#d8a868'; ellipse(ctx, 0, -110 - ph - 120, 20, 22); ctx.fill(); ctx.fillRect(-28, -110 - ph - 104, 56, 30);
    ctx.restore();
}

// a lion (seated, profile 3/4) in gilded bronze
function lion(ctx, x, y, s, flip, t, roar = 0) {
    ctx.save(); ctx.translate(x, y); ctx.scale(flip ? -s : s, s);
    const body = '#c08a3a', dark = '#5a3412', mane = '#8a4e1a';
    const g = ctx.createLinearGradient(-200, -400, 200, 0); g.addColorStop(0, '#f6d08a'); g.addColorStop(0.5, body); g.addColorStop(1, dark);
    ctx.lineWidth = 4; ctx.strokeStyle = INK; ctx.lineJoin = 'round';
    // haunch + body
    ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(-160, 0); ctx.bezierCurveTo(-230, -60, -220, -230, -120, -250); ctx.bezierCurveTo(-40, -270, 40, -280, 70, -300); ctx.lineTo(110, -150); ctx.lineTo(100, 0); ctx.closePath(); ctx.fill(); ctx.stroke();
    // front legs
    ctx.beginPath(); ctx.moveTo(40, -200); ctx.lineTo(60, 0); ctx.lineTo(110, 0); ctx.lineTo(96, -220); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = dark; ellipse(ctx, 86, -4, 34, 12); ctx.fill(); ellipse(ctx, -150, -6, 40, 12); ctx.fill();
    // tail
    ctx.strokeStyle = body; ctx.lineWidth = 12; ctx.beginPath(); ctx.moveTo(-200, -40); ctx.quadraticCurveTo(-290, -20 + Math.sin(t * 1.2) * 10, -250, -110); ctx.stroke(); ctx.fillStyle = mane; ellipse(ctx, -250, -116, 16, 22); ctx.fill();
    // mane
    const mg = ctx.createRadialGradient(80, -330, 10, 80, -320, 150); mg.addColorStop(0, '#c87a2a'); mg.addColorStop(1, '#4a2208');
    ctx.fillStyle = mg; ctx.beginPath();
    for (let i = 0; i <= 20; i++) { const a = -Math.PI * 0.15 + i / 20 * TAU, rr = 120 + (i % 2) * 26; ctx.lineTo(80 + Math.cos(a) * rr, -330 + Math.sin(a) * rr * 1.05); }
    ctx.closePath(); ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 4; ctx.stroke();
    // face
    ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(40, -390); ctx.bezierCurveTo(110, -420, 180, -380, 190, -320); ctx.bezierCurveTo(200, -270, 160, -240 + roar * 20, 110, -250); ctx.bezierCurveTo(60, -260, 30, -320, 40, -390); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#2a1206'; ellipse(ctx, 176, -326, 14, 10); ctx.fill();
    ctx.fillStyle = '#ffe2a0'; ellipse(ctx, 118, -350, 10, 6); ctx.fill(); ctx.fillStyle = '#2a1206'; ellipse(ctx, 121, -350, 4, 5); ctx.fill();
    ctx.strokeStyle = '#2a1206'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(150, -290); ctx.quadraticCurveTo(170, -276 + roar * 16, 190, -286); ctx.stroke();
    if (roar > 0.05) { ctx.fillStyle = '#3a0a0a'; ellipse(ctx, 170, -276, 18, 10 * roar); ctx.fill(); }
    ctx.restore();
}

// the colossal statue of Cybele: enthroned, mural crown, veil, tympanum, patera; gilded bronze lit by fire
function cybeleStatue(ctx, x, y, s, t, o = {}) {
    const glowK = o.glow ?? 1, eyeK = o.eye ?? 0, sil = o.sil;
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    const gold = sil ? sil : (() => { const g = ctx.createLinearGradient(-300, -1300, 300, 0); g.addColorStop(0, '#ffe6a0'); g.addColorStop(0.35, '#d89a3e'); g.addColorStop(0.75, '#8a4e1a'); g.addColorStop(1, '#3a1a08'); return g; })();
    const robe = sil ? sil : (() => { const g = ctx.createLinearGradient(-300, -900, 300, 0); g.addColorStop(0, '#f0c070'); g.addColorStop(0.5, '#b8742e'); g.addColorStop(1, '#4a2410'); return g; })();
    ctx.strokeStyle = INK; ctx.lineWidth = 5; ctx.lineJoin = 'round';
    // throne
    ctx.fillStyle = sil || '#5a2a14'; ctx.fillRect(-330, -760, 660, 760);
    ctx.fillStyle = sil || '#7a3c1a'; ctx.fillRect(-370, -860, 740, 120); ctx.strokeRect(-370, -860, 740, 120);
    if (!sil) { ctx.fillStyle = CY.gold; for (let i = 0; i < 9; i++) { ellipse(ctx, -330 + i * 82, -800, 14, 14); ctx.fill(); } }
    ctx.fillStyle = sil || '#3a180a'; ctx.fillRect(-380, -60, 760, 60);
    // lower robe (knees and folds)
    ctx.fillStyle = robe; ctx.beginPath(); ctx.moveTo(-250, -560); ctx.bezierCurveTo(-330, -400, -320, -120, -290, -20); ctx.lineTo(290, -20); ctx.bezierCurveTo(320, -120, 330, -400, 250, -560); ctx.closePath(); ctx.fill(); ctx.stroke();
    if (!sil) { ctx.strokeStyle = 'rgba(60,20,8,0.55)'; ctx.lineWidth = 6; for (let i = -3; i <= 3; i++) { ctx.beginPath(); ctx.moveTo(i * 40, -520); ctx.bezierCurveTo(i * 60, -360, i * 70 + 10, -200, i * 80, -24); ctx.stroke(); } ctx.strokeStyle = INK; ctx.lineWidth = 5; }
    // feet on a footstool
    ctx.fillStyle = sil || '#4a2010'; ctx.fillRect(-200, -40, 400, 40);
    // torso + chiton
    ctx.fillStyle = robe; ctx.beginPath(); ctx.moveTo(-170, -1040); ctx.bezierCurveTo(-240, -900, -260, -700, -250, -560); ctx.lineTo(250, -560); ctx.bezierCurveTo(260, -700, 240, -900, 170, -1040); ctx.closePath(); ctx.fill(); ctx.stroke();
    if (!sil) { ctx.strokeStyle = 'rgba(70,24,10,0.5)'; ctx.lineWidth = 5; for (let i = -2; i <= 2; i++) { ctx.beginPath(); ctx.moveTo(i * 34, -1010); ctx.quadraticCurveTo(i * 50, -800, i * 60, -580); ctx.stroke(); } ctx.strokeStyle = INK; ctx.lineWidth = 5; }
    // himation over the lap
    ctx.fillStyle = sil || '#9a3a1e'; ctx.beginPath(); ctx.moveTo(-260, -600); ctx.bezierCurveTo(-120, -540, 120, -540, 270, -620); ctx.bezierCurveTo(300, -480, 260, -360, 240, -300); ctx.bezierCurveTo(80, -360, -80, -360, -250, -300); ctx.closePath(); ctx.fill(); ctx.stroke();
    // arms: left holds the tympanum against the throne, right the patera on the knee
    ctx.fillStyle = gold;
    ctx.beginPath(); ctx.moveTo(-170, -1010); ctx.quadraticCurveTo(-300, -900, -320, -740); ctx.lineTo(-270, -730); ctx.quadraticCurveTo(-250, -880, -150, -960); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(170, -1010); ctx.quadraticCurveTo(260, -860, 230, -640); ctx.lineTo(280, -630); ctx.quadraticCurveTo(320, -860, 200, -1040); ctx.closePath(); ctx.fill(); ctx.stroke();
    // tympanum
    ctx.save(); ctx.translate(-330, -720); ctx.rotate(-0.2);
    ctx.fillStyle = sil || '#6a3010'; ellipse(ctx, 0, 0, 120, 128); ctx.fill(); ctx.stroke();
    if (!sil) { const tg = ctx.createRadialGradient(-30, -30, 10, 0, 0, 110); tg.addColorStop(0, '#ffe8b0'); tg.addColorStop(1, '#b8803a'); ctx.fillStyle = tg; ellipse(ctx, 0, 0, 104, 112); ctx.fill(); ctx.strokeStyle = 'rgba(120,40,20,0.7)'; ctx.lineWidth = 5; ellipse(ctx, 0, 0, 60, 66); ctx.stroke(); for (let i = 0; i < 6; i++) { const a = i / 6 * TAU; ctx.beginPath(); ctx.moveTo(Math.cos(a) * 60, Math.sin(a) * 66); ctx.lineTo(Math.cos(a) * 100, Math.sin(a) * 108); ctx.stroke(); } ctx.strokeStyle = INK; ctx.lineWidth = 5; }
    ctx.restore();
    // patera (offering bowl)
    ctx.fillStyle = sil || '#ffd270'; ellipse(ctx, 262, -630, 64, 18); ctx.fill(); ctx.stroke();
    // neck + head
    ctx.fillStyle = gold; ctx.fillRect(-46, -1110, 92, 90);
    ctx.beginPath(); ctx.moveTo(-100, -1240); ctx.bezierCurveTo(-110, -1110, -80, -1040, 0, -1030); ctx.bezierCurveTo(80, -1040, 110, -1110, 100, -1240); ctx.bezierCurveTo(90, -1330, -90, -1330, -100, -1240); ctx.closePath(); ctx.fill(); ctx.stroke();
    // veil falling behind the shoulders
    ctx.fillStyle = sil || '#a8582a'; ctx.beginPath(); ctx.moveTo(-110, -1300); ctx.bezierCurveTo(-180, -1200, -220, -1080, -200, -980); ctx.lineTo(-150, -1000); ctx.bezierCurveTo(-140, -1100, -110, -1200, -96, -1250); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(110, -1300); ctx.bezierCurveTo(180, -1200, 220, -1080, 200, -980); ctx.lineTo(150, -1000); ctx.bezierCurveTo(140, -1100, 110, -1200, 96, -1250); ctx.closePath(); ctx.fill(); ctx.stroke();
    // mural crown: city walls and towers
    ctx.fillStyle = sil || '#e8b452';
    ctx.beginPath(); ctx.moveTo(-112, -1290); ctx.lineTo(-118, -1390); ctx.lineTo(118, -1390); ctx.lineTo(112, -1290); ctx.closePath(); ctx.fill(); ctx.stroke();
    for (let i = -2; i <= 2; i++) { const tx = i * 52; ctx.fillRect(tx - 18, -1430, 36, 50); ctx.strokeRect(tx - 18, -1430, 36, 50); for (let k = 0; k < 3; k++) ctx.fillRect(tx - 18 + k * 14, -1446, 8, 16); }
    if (!sil) { ctx.fillStyle = '#4a2008'; for (let i = -2; i <= 2; i++) ctx.fillRect(i * 52 - 6, -1415, 12, 18); for (let i = -3; i <= 3; i++) ctx.fillRect(i * 34 - 5, -1350, 10, 22); }
    // face: serene, half-closed eyes; the eyes catch the fire on accents
    if (!sil) {
        ctx.strokeStyle = 'rgba(70,24,6,0.85)'; ctx.lineWidth = 5;
        [-1, 1].forEach(sd => { ctx.beginPath(); ctx.moveTo(sd * 24, -1180); ctx.quadraticCurveTo(sd * 44, -1192, sd * 64, -1182); ctx.stroke(); ctx.beginPath(); ctx.moveTo(sd * 20, -1214); ctx.quadraticCurveTo(sd * 44, -1232, sd * 70, -1214); ctx.stroke(); });
        ctx.beginPath(); ctx.moveTo(0, -1180); ctx.quadraticCurveTo(10, -1140, -4, -1124); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(-24, -1090); ctx.quadraticCurveTo(0, -1080, 24, -1090); ctx.stroke();
        if (eyeK > 0.01) { [-1, 1].forEach(sd => { glow(ctx, sd * 44, -1182, 60, '#ffcf6a', 0.9 * eyeK); ctx.fillStyle = col('#fff6d0', eyeK); ellipse(ctx, sd * 44, -1182, 10, 4); ctx.fill(); }); }
        // fire light from below
        glow(ctx, 0, -700, 700, '#ff8a3a', 0.18 * glowK);
        glow(ctx, -250, -900, 300, '#ffd08a', 0.15 * glowK);
    }
    ctx.restore();
}

// paving with rose petals (Lucretius: the goddess's path was strewn with roses)
function romanPaving(ctx, y0, t, o = {}) {
    const g = ctx.createLinearGradient(0, y0, 0, H + 400); g.addColorStop(0, '#5a3020'); g.addColorStop(1, '#2a1008');
    ctx.fillStyle = g; ctx.fillRect(-600, y0, W + 1200, H + 800);
    const r = rngFrom(o.seed || 4);
    for (let row = 0; row < 14; row++) {
        const yy = y0 + Math.pow(row / 14, 1.6) * (H + 300 - y0), sc = 0.3 + row / 14 * 1.4;
        for (let i = -2; i < 10; i++) {
            const xx = i * 150 * sc + (row % 2) * 70 * sc + r() * 20;
            ctx.fillStyle = col(mix('#6a3a24', '#3a1a0e', r())); ellipse(ctx, xx * 0.8 + 100, yy, 60 * sc, 16 * sc); ctx.fill();
            ctx.strokeStyle = 'rgba(255,170,90,0.12)'; ctx.lineWidth = 2; ctx.stroke();
        }
    }
    if (o.petals) for (let i = 0; i < o.petals; i++) { const px = r() * (W + 400) - 200, py = y0 + 40 + r() * (H - y0); ctx.fillStyle = col(mix('#c8102a', '#ff6a7a', r()), 0.85); ellipse(ctx, px, py, 7 + r() * 5, 4, r() * 3); ctx.fill(); }
}
function petalsFalling(ctx, t, n, seed = 3, a = 1, wind = 1) {
    const r = rngFrom(seed);
    for (let i = 0; i < n; i++) {
        const x0 = r() * (W + 600) - 300, sp = 80 + r() * 120, ph = r() * 20;
        const y = ((t * sp + ph * 100) % (H + 300)) - 150, x = x0 + Math.sin(t * 1.3 + ph) * 60 * wind + t * 30 * wind;
        ctx.save(); ctx.translate(((x % (W + 300)) + W + 300) % (W + 300) - 150, y); ctx.rotate(t * (1 + r()) + ph);
        ctx.fillStyle = col(mix('#b80c22', '#ff7080', r()), 0.9 * a); ellipse(ctx, 0, 0, 9, 5); ctx.fill();
        ctx.restore();
    }
}
// crimson banner on a pole (vexillum-like)
function banner(ctx, x, y, h, t, c = '#9e1424', seed = 1, sym = 'lion') {
    ctx.fillStyle = '#3a1a08'; ctx.fillRect(x - 5, y - h, 10, h);
    ctx.fillStyle = CY.gold; ellipse(ctx, x, y - h - 8, 12, 12); ctx.fill();
    ctx.fillRect(x - 70, y - h + 20, 140, 8);
    cloth(ctx, x - 64, y - h + 26, 128, 220, t, { color: c, dark: '#3a0508', light: '#e04050', wind: 0.6, seed });
    ctx.save(); ctx.globalAlpha = 0.85; ctx.fillStyle = CY.gold; ctx.font = '700 60px Cinzel'; ctx.textAlign = 'center'; ctx.fillText(sym === 'lion' ? 'Μ' : '✶', x + Math.sin(t * 2.1 + seed) * 8, y - h + 150); ctx.restore();
}
