// ============================================================================
// MITHRAS — night hillside with the hidden entrance, the stone door, the stairs, the mithraeum
// (vault, side benches, torches), the seven grades, the starry vault, the tauroctony relief.
// Palette: midnight blue, sandstone, amber firelight, deep black.
// ============================================================================
'use strict';
const MI = { night0: '#03050d', night1: '#0b1230', night2: '#1c2648', sand: '#c8a878', sandD: '#6a5236', amber: '#ffb04a', black: '#050407' };
const LMI = { x: 0.6, warm: '#ffb04a', rim: '#ffc070', k: 1 };
const LMI_MOON = { x: -0.6, warm: '#9ab0ff', rim: '#b8c8ff', k: 0.8 };

function miNight(ctx, t, o = {}) {
    nightSky(ctx, t, { top: MI.night0, mid: MI.night1, bot: MI.night2, mx: o.mx ?? 800, my: o.my ?? 360, mr: 70, cloudY: 520 });
}
function cypress(ctx, x, y, h, w = 60, c = '#060a14') {
    ctx.fillStyle = c; ctx.beginPath(); ctx.moveTo(x, y - h); ctx.bezierCurveTo(x + w, y - h * 0.7, x + w * 0.8, y - h * 0.2, x + w * 0.3, y); ctx.lineTo(x - w * 0.3, y); ctx.bezierCurveTo(x - w * 0.8, y - h * 0.2, x - w, y - h * 0.7, x, y - h); ctx.fill();
}
// hillside with the hidden entrance (a low vaulted doorway cut into rock and brick)
function miHillside(ctx, t, o = {}) {
    // distant Rome: hills with tiny warm windows
    ctx.fillStyle = '#0a1024'; ctx.beginPath(); ctx.moveTo(-400, 1100); for (let i = 0; i <= 20; i++) ctx.lineTo(-400 + i * 100, 1050 - Math.sin(i * 0.9) * 50 - Math.sin(i * 2.3) * 20); ctx.lineTo(1500, 1400); ctx.lineTo(-400, 1400); ctx.fill();
    const r = rngFrom(5); for (let i = 0; i < 90; i++) { const x = -300 + r() * 1700, y = 1060 + r() * 140; ctx.fillStyle = `rgba(255,${170 + r() * 60},90,${0.35 + 0.4 * r()})`; ctx.fillRect(x, y, 3, 3); }
    // the hill and the rock face
    const g = ctx.createLinearGradient(0, 900, 0, 1900); g.addColorStop(0, '#1a2240'); g.addColorStop(1, '#06080f');
    ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(-400, 1260); ctx.bezierCurveTo(200, 1000, 700, 820, 1500, 880); ctx.lineTo(1500, 2400); ctx.lineTo(-400, 2400); ctx.fill();
    for (let i = 0; i < 40; i++) { ctx.fillStyle = `rgba(160,180,230,${0.04 + r() * 0.05})`; ellipse(ctx, 300 + r() * 1100, 950 + r() * 700, 30 + r() * 90, 10 + r() * 30); ctx.fill(); }
    cypress(ctx, 150, 1230, 520, 70); cypress(ctx, 260, 1180, 420, 55); cypress(ctx, 1010, 950, 560, 70);
    // doorway
    const dx = o.dx ?? 700, dy = o.dy ?? 1420, dw = 170, dh = 300, open = o.open || 0;
    ctx.fillStyle = '#2a2a3a'; ctx.beginPath(); ctx.moveTo(dx - dw / 2 - 50, dy); ctx.lineTo(dx - dw / 2 - 50, dy - dh); ctx.arc(dx, dy - dh, dw / 2 + 50, Math.PI, 0); ctx.lineTo(dx + dw / 2 + 50, dy); ctx.closePath(); ctx.fill();
    for (let k = 0; k < 9; k++) { const a = Math.PI + k / 8 * Math.PI; ctx.save(); ctx.translate(dx + Math.cos(a) * (dw / 2 + 26), dy - dh + Math.sin(a) * (dw / 2 + 26)); ctx.rotate(a + Math.PI / 2); ctx.fillStyle = k % 2 ? '#4a4258' : '#3a3448'; ctx.fillRect(-15, -24, 30, 48); ctx.restore(); }
    ctx.fillStyle = '#010103'; ctx.beginPath(); ctx.moveTo(dx - dw / 2, dy); ctx.lineTo(dx - dw / 2, dy - dh); ctx.arc(dx, dy - dh, dw / 2, Math.PI, 0); ctx.lineTo(dx + dw / 2, dy); ctx.closePath(); ctx.fill();
    if (open > 0) { glow(ctx, dx, dy - dh * 0.5, 420 * open, '#ff9a3a', 0.8 * open); ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = `rgba(255,150,60,${0.35 * open})`; ctx.beginPath(); ctx.moveTo(dx - dw / 2, dy); ctx.lineTo(dx + dw / 2, dy); ctx.lineTo(dx + dw * 2.2, 2000); ctx.lineTo(dx - dw * 1.6, 2000); ctx.closePath(); ctx.fill(); ctx.restore(); }
    stoneDoor(ctx, dx, dy, dw, dh, open, t);
}
// the heavy stone slab: slides sideways, grinding (dust on the seam)
function stoneDoor(ctx, dx, dy, dw, dh, open, t) {
    const off = easeInOut(open, 2) * dw * 0.98;
    ctx.save(); ctx.beginPath(); ctx.moveTo(dx - dw / 2, dy); ctx.lineTo(dx - dw / 2, dy - dh); ctx.arc(dx, dy - dh, dw / 2, Math.PI, 0); ctx.lineTo(dx + dw / 2, dy); ctx.closePath(); ctx.clip();
    const g = ctx.createLinearGradient(dx - dw / 2 + off, 0, dx + dw / 2 + off, 0); g.addColorStop(0, '#5a5060'); g.addColorStop(1, '#2a2430');
    ctx.fillStyle = g; ctx.fillRect(dx - dw / 2 + off, dy - dh - dw, dw, dh + dw);
    ctx.strokeStyle = 'rgba(0,0,0,0.5)'; ctx.lineWidth = 3; ctx.strokeRect(dx - dw / 2 + off + 18, dy - dh - 40, dw - 36, dh + 20);
    ctx.fillStyle = 'rgba(200,180,220,0.2)'; ctx.font = '700 56px Cinzel'; ctx.textAlign = 'center'; ctx.fillText('D·I·M', dx + off, dy - dh * 0.55);   // Deo Invicto Mithrae
    ctx.restore();
    if (open > 0 && open < 1) { const r = rngFrom(Math.floor(t * 30)); for (let i = 0; i < 30; i++) { ctx.fillStyle = `rgba(200,180,150,${0.5 * r()})`; ellipse(ctx, dx - dw / 2 + off + (r() - 0.5) * 16, dy - r() * dh, 2 + r() * 3, 2 + r() * 3); ctx.fill(); } }
}

// stone stairs descending toward the camera, with an arched ceiling and the torch light pool
function miStairs(ctx, t, lightX, lightY, k = 1) {
    fill(ctx, '#020204');
    const vx = 540, vy = 520;
    for (let i = 14; i >= 0; i--) {   // steps from far (top) to near (bottom)
        const u = i / 14, y0 = lerp(vy, 2000, Math.pow(u, 1.6)), y1 = lerp(vy, 2000, Math.pow((i + 1) / 14, 1.6)), hw0 = lerp(90, 760, Math.pow(u, 1.6)), hw1 = lerp(90, 760, Math.pow((i + 1) / 14, 1.6));
        ctx.fillStyle = col(mix('#3a3040', '#7a6a5a', u * 0.6)); ctx.beginPath(); ctx.moveTo(vx - hw0, y0); ctx.lineTo(vx + hw0, y0); ctx.lineTo(vx + hw1, y1); ctx.lineTo(vx - hw1, y1); ctx.closePath(); ctx.fill();
        ctx.fillStyle = 'rgba(0,0,0,0.45)'; ctx.fillRect(vx - hw1, y1 - (y1 - y0) * 0.35, hw1 * 2, (y1 - y0) * 0.35);
    }
    // walls with blocks
    [-1, 1].forEach(sd => {
        ctx.fillStyle = '#1a1620'; ctx.beginPath(); ctx.moveTo(vx + sd * 90, vy); ctx.lineTo(vx + sd * 90, vy - 260); ctx.lineTo(vx + sd * 900, -300); ctx.lineTo(vx + sd * 900, 2200); ctx.lineTo(vx + sd * 760, 2000); ctx.closePath(); ctx.fill();
        ctx.strokeStyle = 'rgba(120,100,90,0.35)'; ctx.lineWidth = 2; for (let j = 0; j < 16; j++) { const u = j / 16; ctx.beginPath(); ctx.moveTo(vx + sd * 90, vy - 260 + u * 260); ctx.lineTo(vx + sd * 900, -300 + u * 2500); ctx.stroke(); }
    });
    // the torch light pool
    glow(ctx, lightX, lightY, 1100 * k, '#ff9a3a', 0.6 * k);
    glow(ctx, lightX, lightY, 420 * k, '#ffd090', 0.45 * k);
    ctx.fillStyle = 'rgba(0,0,0,0.4)'; ctx.fillRect(0, 0, W, 320);
}

// mithraeum interior: one-point perspective down the nave, vault, side benches, wall torches
const MI_TORCH = [[150, 900], [930, 900], [300, 760], [780, 760], [420, 680], [660, 680]];
function miTemple(ctx, t, o = {}) {
    const lit = o.lit || [0, 0, 0, 0, 0, 0], sky = o.sky || 0, vx = 540, vy = 820;
    fill(ctx, '#040306');
    // vault: barrel arch receding
    for (let i = 0; i < 12; i++) {
        const u = i / 12, s = lerp(1.0, 0.18, Math.pow(u, 0.7)), y = lerp(1950, vy, Math.pow(u, 0.7));
        ctx.strokeStyle = col(mix('#5a4a3a', '#1a1418', u), 0.9); ctx.lineWidth = 18 * s;
        ctx.beginPath(); ctx.moveTo(vx - 620 * s, y); ctx.lineTo(vx - 620 * s, y - 700 * s); ctx.bezierCurveTo(vx - 620 * s, y - 1300 * s, vx + 620 * s, y - 1300 * s, vx + 620 * s, y - 700 * s); ctx.lineTo(vx + 620 * s, y); ctx.stroke();
    }
    // starry vault (the ceiling of the mithraeum was painted as the heavens)
    if (sky > 0) {
        ctx.save(); ctx.beginPath(); ctx.moveTo(-100, 1100); ctx.bezierCurveTo(-100, -500, 1180, -500, 1180, 1100); ctx.lineTo(820, 820); ctx.bezierCurveTo(820, 380, 260, 380, 260, 820); ctx.closePath(); ctx.clip();
        const g = ctx.createLinearGradient(0, 0, 0, 1100); g.addColorStop(0, col('#0a1a5a', sky)); g.addColorStop(1, col('#04081e', sky)); ctx.fillStyle = g; ctx.fillRect(-200, -200, 1500, 1400);
        stars(ctx, t, sky, 19, 340, [-100, -100, 1180, 1000]);
        // zodiac band arching over the hall, 12 roundels lighting up in sequence
        for (let z = 0; z < 12; z++) {
            const a = Math.PI + (z + 0.5) / 12 * Math.PI, rx = 470, ry = 560, zx = vx + Math.cos(a) * rx, zy = 860 + Math.sin(a) * ry;
            const zk = clamp((sky - z / 14) * 3);
            ctx.strokeStyle = col('#ffd27a', 0.7 * zk); ctx.lineWidth = 3; ellipse(ctx, zx, zy, 34, 34); ctx.stroke();
            const rr = rngFrom(z + 7); ctx.fillStyle = col('#fff2c8', zk); for (let q = 0; q < 4; q++) { ellipse(ctx, zx + (rr() - .5) * 40, zy + (rr() - .5) * 40, 2.6, 2.6); ctx.fill(); }
            glow(ctx, zx, zy, 60, '#ffd27a', 0.25 * zk);
        }
        ctx.strokeStyle = col('#ffd27a', 0.35 * sky); ctx.lineWidth = 2; ctx.beginPath(); ctx.ellipse(vx, 860, 470, 560, 0, Math.PI, TAU); ctx.stroke(); ctx.beginPath(); ctx.ellipse(vx, 860, 410, 500, 0, Math.PI, TAU); ctx.stroke();
        ctx.restore();
    }
    // floor: the central aisle
    const fg = ctx.createLinearGradient(0, vy, 0, 1950); fg.addColorStop(0, '#1a1410'); fg.addColorStop(1, '#3a2c20'); ctx.fillStyle = fg;
    ctx.beginPath(); ctx.moveTo(vx - 110, vy); ctx.lineTo(vx + 110, vy); ctx.lineTo(vx + 620, 1950); ctx.lineTo(vx - 620, 1950); ctx.closePath(); ctx.fill();
    // side benches (podia), sandstone, receding
    [-1, 1].forEach(sd => {
        ctx.fillStyle = '#5a4630'; ctx.beginPath(); ctx.moveTo(vx + sd * 110, vy); ctx.lineTo(vx + sd * 190, vy - 30); ctx.lineTo(vx + sd * 1100, 1500); ctx.lineTo(vx + sd * 620, 1950); ctx.closePath(); ctx.fill();
        ctx.fillStyle = '#8a7050'; ctx.beginPath(); ctx.moveTo(vx + sd * 110, vy); ctx.lineTo(vx + sd * 190, vy - 30); ctx.lineTo(vx + sd * 1100, 1500); ctx.lineTo(vx + sd * 1050, 1520); ctx.lineTo(vx + sd * 150, vy - 8); ctx.closePath(); ctx.fill();
    });
    // the cult niche at the end (relief glow)
    ctx.fillStyle = '#0a0806'; ctx.beginPath(); ctx.moveTo(vx - 110, vy); ctx.lineTo(vx - 110, vy - 170); ctx.arc(vx, vy - 170, 110, Math.PI, 0); ctx.lineTo(vx + 110, vy); ctx.fill();
    if (o.relief > 0) { ctx.save(); ctx.translate(vx, vy - 140); ctx.scale(0.24, 0.24); tauroctony(ctx, 0, 0, t, o.relief); ctx.restore(); glow(ctx, vx, vy - 140, 200, '#ffb04a', 0.3 * o.relief); }
    // wall torches igniting
    MI_TORCH.forEach(([x, y], i) => {
        const k = lit[i] || 0, s = lerp(1, 0.55, (900 - y) / 220);
        ctx.fillStyle = '#2a1a0c'; ctx.fillRect(x - 6 * s, y, 12 * s, 90 * s);
        ctx.fillStyle = '#4a3a2a'; ctx.fillRect(x - 16 * s, y + 6 * s, 32 * s, 10 * s);
        if (k > 0) { flame(ctx, x, y, 44 * s, 110 * s, t, k, i + 3); glow(ctx, x, y, 700 * s * k, '#ff9a3a', 0.32 * k); }
    });
}

// the seven grades (after the Felicissimus mosaic, Ostia): symbol + planet
const GRADES = [['CORAX', 'Raven', '☿'], ['NYMPHUS', 'Bride', '♀'], ['MILES', 'Soldier', '♂'], ['LEO', 'Lion', '♃'], ['PERSES', 'Persian', '☾'], ['HELIODROMUS', 'Sun-runner', '☉'], ['PATER', 'Father', '♄']];
function gradeSymbol(ctx, i, x, y, s, k, t) {
    if (k <= 0) return;
    ctx.save(); ctx.translate(x, y); ctx.scale(s * (0.6 + 0.4 * easeOut(k, 3)), s * (0.6 + 0.4 * easeOut(k, 3))); ctx.globalAlpha = clamp(k);
    glow(ctx, 0, 0, 170, '#ffb04a', 0.35);
    ctx.fillStyle = '#16100c'; ellipse(ctx, 0, 0, 92, 92); ctx.fill();
    ctx.strokeStyle = '#e8b452'; ctx.lineWidth = 5; ellipse(ctx, 0, 0, 92, 92); ctx.stroke(); ctx.lineWidth = 2; ellipse(ctx, 0, 0, 80, 80); ctx.stroke();
    ctx.fillStyle = '#f2c46a'; ctx.strokeStyle = '#f2c46a'; ctx.lineWidth = 6; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    if (i === 0) { ctx.beginPath(); ctx.moveTo(-40, 10); ctx.quadraticCurveTo(-10, -30, 20, -22); ctx.lineTo(44, -30); ctx.lineTo(30, -12); ctx.quadraticCurveTo(30, 20, 0, 28); ctx.lineTo(-50, 40); ctx.closePath(); ctx.fill(); ctx.fillStyle = '#16100c'; ellipse(ctx, 18, -18, 4, 4); ctx.fill(); }   // raven
    else if (i === 1) { ctx.beginPath(); ctx.moveTo(-48, 10); ctx.quadraticCurveTo(-30, 34, 20, 26); ctx.lineTo(50, 6); ctx.quadraticCurveTo(10, 0, -48, 10); ctx.fill(); ctx.beginPath(); ctx.moveTo(-40, 6); ctx.arc(-40, 6, 10, Math.PI, TAU); ctx.stroke(); flame(ctx, 46, 2, 14, 34, t, 1, 4); }   // lamp
    else if (i === 2) { ctx.beginPath(); ctx.arc(0, 10, 40, Math.PI, TAU); ctx.lineTo(48, 20); ctx.lineTo(-48, 20); ctx.closePath(); ctx.fill(); ctx.fillRect(-6, -54, 12, 26); ctx.beginPath(); ctx.moveTo(-50, -60); ctx.lineTo(50, 60); ctx.stroke(); }   // helmet + lance
    else if (i === 3) { ctx.beginPath(); ctx.moveTo(8, -56); ctx.lineTo(-20, 0); ctx.lineTo(4, 0); ctx.lineTo(-10, 56); ctx.lineTo(26, -6); ctx.lineTo(2, -6); ctx.lineTo(20, -56); ctx.closePath(); ctx.fill(); }   // thunderbolt
    else if (i === 4) { ctx.beginPath(); ctx.arc(-6, 0, 46, 0.6, TAU - 0.6); ctx.arc(10, 0, 36, TAU - 0.75, 0.75, true); ctx.closePath(); ctx.fill(); ctx.beginPath(); ctx.arc(30, -20, 26, -1.2, 1.4); ctx.stroke(); }   // crescent + sickle
    else if (i === 5) { ctx.beginPath(); ctx.arc(0, 18, 30, Math.PI, TAU); ctx.closePath(); ctx.fill(); for (let r = 0; r < 7; r++) { const a = Math.PI + (r + 0.5) / 7 * Math.PI; ctx.beginPath(); ctx.moveTo(Math.cos(a) * 36, 18 + Math.sin(a) * 36); ctx.lineTo(Math.cos(a) * 64, 18 + Math.sin(a) * 64); ctx.stroke(); } }   // radiate crown
    else { ctx.beginPath(); ctx.moveTo(-40, 40); ctx.bezierCurveTo(-46, -10, -20, -50, 10, -54); ctx.bezierCurveTo(40, -58, 48, -30, 30, -18); ctx.quadraticCurveTo(26, -34, 16, -30); ctx.bezierCurveTo(34, -6, 40, 20, 40, 40); ctx.closePath(); ctx.fill(); }   // Phrygian cap
    ctx.globalAlpha = clamp(k);
    ctx.fillStyle = '#f3e6cc'; ctx.font = '700 30px Cinzel'; ctx.textAlign = 'center'; ctx.fillText(GRADES[i][0], 0, 140);
    ctx.fillStyle = 'rgba(243,230,204,0.75)'; ctx.font = '500 24px Inter'; ctx.fillText(GRADES[i][1], 0, 172);
    ctx.restore();
}

// the tauroctony relief: carved sandstone lit from the upper left, traces of paint on cap and cloak.
// Centred at (0,0), ~1000 wide. Elements follow the canonical composition (Sol, Luna, raven, dog, snake,
// scorpion, wheat-ear tail, torchbearers Cautes / Cautopates). The dagger is not shown striking.
function tauroctony(ctx, x, y, t, k = 1) {
    ctx.save(); ctx.translate(x, y);
    const carve = (path, base, d = 9) => {
        ctx.save(); ctx.translate(d * 0.8, d); path(); ctx.fillStyle = 'rgba(25,14,6,0.8)'; ctx.fill(); ctx.restore();
        path(); const g = ctx.createLinearGradient(-500, -500, 500, 400); g.addColorStop(0, col(mix(base, '#fff0c8', 0.45))); g.addColorStop(0.5, base); g.addColorStop(1, col(mix(base, '#2a1808', 0.55))); ctx.fillStyle = g; ctx.fill();
        ctx.save(); path(); ctx.clip(); ctx.translate(-4, -4); path(); ctx.strokeStyle = 'rgba(255,240,200,0.55)'; ctx.lineWidth = 5; ctx.stroke(); ctx.restore();
        path(); ctx.strokeStyle = 'rgba(40,24,10,0.85)'; ctx.lineWidth = 2.5; ctx.stroke();
    };
    const SAND = '#c9a77a', PAINT_R = '#a8483a';
    // panel: a cave arch cut into stone
    const pg = ctx.createLinearGradient(-540, -560, 540, 380); pg.addColorStop(0, '#b8956a'); pg.addColorStop(1, '#5a4228');
    ctx.fillStyle = pg; ctx.beginPath(); ctx.moveTo(-540, 380); ctx.lineTo(-540, -170); ctx.bezierCurveTo(-540, -580, 540, -580, 540, -170); ctx.lineTo(540, 380); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#2e2216'; ctx.beginPath(); ctx.moveTo(-470, 350); ctx.lineTo(-470, -150); ctx.bezierCurveTo(-470, -500, 470, -500, 470, -150); ctx.lineTo(470, 350); ctx.closePath(); ctx.fill();
    const rr = rngFrom(3); for (let i = 0; i < 160; i++) { ctx.fillStyle = `rgba(${rr() < .5 ? '0,0,0' : '255,230,190'},${0.04 + rr() * 0.06})`; ellipse(ctx, (rr() - .5) * 1060, -560 + rr() * 940, 3 + rr() * 14, 2 + rr() * 8); ctx.fill(); }
    // rocky cave edge
    ctx.fillStyle = '#4a3622'; for (let i = 0; i < 18; i++) { const a = Math.PI + i / 17 * Math.PI; ellipse(ctx, Math.cos(a) * 470, -150 + Math.sin(a) * 350, 40, 30, a); ctx.fill(); }
    // Sol (upper left) with rays, Luna (upper right) crescent
    carve(() => { ctx.beginPath(); ctx.arc(-330, -310, 46, 0, TAU); }, '#d8b060', 5);
    ctx.strokeStyle = '#e8c070'; ctx.lineWidth = 6; ctx.lineCap = 'round'; for (let r = 0; r < 10; r++) { const a = r / 10 * TAU; ctx.beginPath(); ctx.moveTo(-330 + Math.cos(a) * 56, -310 + Math.sin(a) * 56); ctx.lineTo(-330 + Math.cos(a) * 78, -310 + Math.sin(a) * 78); ctx.stroke(); }
    carve(() => { ctx.beginPath(); ctx.arc(330, -310, 50, 0.9, TAU + 0.1); ctx.arc(352, -322, 40, TAU + 0.1, 0.9, true); ctx.closePath(); }, '#d0ccd8', 5);
    // a ray from Sol to Mithras (the sun's messenger)
    ctx.strokeStyle = 'rgba(255,220,140,0.35)'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(-290, -280); ctx.lineTo(-40, -200); ctx.stroke();
    // snake along the ground, rising toward the bull's chest
    ctx.strokeStyle = '#6a7442'; ctx.lineWidth = 13; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(-300, 300); for (let q = 1; q <= 14; q++) ctx.lineTo(-300 + q * 34, 300 - Math.sin(q * 1.1 + t * 2) * 12 - Math.max(0, q - 9) * 22); ctx.stroke();
    // the bull: muscular, humped back, front legs folding, tail ending in wheat ears
    carve(() => {
        ctx.beginPath(); ctx.moveTo(-360, 40);
        ctx.bezierCurveTo(-370, -40, -300, -70, -200, -60);   // haunch
        ctx.bezierCurveTo(-120, -54, -40, -70, 40, -96);      // back
        ctx.bezierCurveTo(110, -120, 180, -110, 230, -70);    // hump to neck
        ctx.bezierCurveTo(270, -40, 300, 0, 300, 50);         // dewlap/chest
        ctx.bezierCurveTo(296, 100, 270, 130, 240, 140);
        ctx.lineTo(260, 210); ctx.lineTo(330, 250); ctx.lineTo(320, 275); ctx.lineTo(220, 240); ctx.lineTo(200, 150);   // folded foreleg
        ctx.bezierCurveTo(100, 160, -20, 168, -140, 150);     // belly
        ctx.lineTo(-170, 230); ctx.lineTo(-150, 300); ctx.lineTo(-190, 300); ctx.lineTo(-215, 220);   // hind leg
        ctx.lineTo(-250, 160); ctx.lineTo(-330, 230); ctx.lineTo(-410, 270); ctx.lineTo(-420, 245); ctx.lineTo(-330, 190);   // hind leg stretched back
        ctx.bezierCurveTo(-350, 140, -362, 90, -360, 40); ctx.closePath();
    }, SAND);
    // muscle lines
    ctx.strokeStyle = 'rgba(60,36,14,0.55)'; ctx.lineWidth = 3; [[-250, -20, -230, 100], [-60, -50, -40, 120], [150, -80, 170, 110]].forEach(([a, b, c, d]) => { ctx.beginPath(); ctx.moveTo(a, b); ctx.quadraticCurveTo(a + 40, (b + d) / 2, c, d); ctx.stroke(); });
    // head, pulled back and up toward Mithras's grip; horns, ear, eye, nostrils
    carve(() => { ctx.beginPath(); ctx.moveTo(220, -80); ctx.bezierCurveTo(250, -140, 300, -190, 350, -196); ctx.bezierCurveTo(390, -200, 430, -170, 446, -128); ctx.bezierCurveTo(456, -100, 448, -80, 428, -74); ctx.bezierCurveTo(400, -66, 380, -50, 360, -30); ctx.bezierCurveTo(330, 0, 300, 20, 290, 40); ctx.bezierCurveTo(270, 0, 240, -40, 220, -80); ctx.closePath(); }, SAND, 7);
    carve(() => { ctx.beginPath(); ctx.moveTo(318, -188); ctx.bezierCurveTo(300, -240, 262, -262, 236, -256); ctx.bezierCurveTo(270, -246, 296, -222, 334, -186); ctx.closePath(); ctx.moveTo(352, -196); ctx.bezierCurveTo(362, -250, 396, -276, 424, -270); ctx.bezierCurveTo(398, -258, 376, -232, 368, -192); ctx.closePath(); }, '#e6d2a6', 4);
    carve(() => { ctx.beginPath(); ctx.ellipse(296, -168, 26, 12, -0.7, 0, TAU); }, '#b8966a', 3);
    ctx.fillStyle = '#2a1a0c'; ellipse(ctx, 372, -150, 9, 6, -0.3); ctx.fill(); ctx.fillStyle = 'rgba(255,240,200,0.7)'; ellipse(ctx, 370, -152, 3, 2); ctx.fill();
    ctx.fillStyle = '#3a2412'; ellipse(ctx, 438, -110, 6, 4); ctx.fill(); ellipse(ctx, 444, -96, 5, 3.5); ctx.fill();
    ctx.strokeStyle = 'rgba(60,36,14,0.6)'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(400, -70); ctx.quadraticCurveTo(420, -60, 440, -76); ctx.stroke();
    // tail with wheat ears (life springing from the sacrifice)
    ctx.strokeStyle = '#b8966a'; ctx.lineWidth = 9; ctx.beginPath(); ctx.moveTo(-360, 0); ctx.quadraticCurveTo(-440, -60, -420, -150); ctx.stroke();
    ctx.fillStyle = '#e8c46a'; for (let q = 0; q < 6; q++) { ellipse(ctx, -420 + (q % 2 ? 8 : -8), -160 - q * 13, 6, 11, q % 2 ? 0.4 : -0.4); ctx.fill(); }
    // scorpion under the belly, dog leaping at the chest
    carve(() => { ctx.beginPath(); ctx.ellipse(-110, 200, 26, 13, 0.2, 0, TAU); }, '#7a5a34', 3);
    ctx.strokeStyle = '#7a5a34'; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(-132, 194); ctx.quadraticCurveTo(-170, 160, -146, 140); ctx.stroke(); ctx.beginPath(); ctx.moveTo(-90, 198); ctx.lineTo(-70, 180); ctx.moveTo(-92, 206); ctx.lineTo(-68, 214); ctx.stroke();
    carve(() => { ctx.beginPath(); ctx.moveTo(150, 290); ctx.lineTo(160, 210); ctx.bezierCurveTo(170, 160, 210, 130, 250, 120); ctx.lineTo(276, 104); ctx.lineTo(290, 122); ctx.lineTo(264, 136); ctx.bezierCurveTo(240, 170, 220, 210, 210, 290); ctx.closePath(); }, '#b89468', 5);
    // Mithras: cloak billowing (starry lining), tunic, left knee on the bull's back, right leg stretched to the ground
    carve(() => { ctx.beginPath(); ctx.moveTo(10, -230); ctx.bezierCurveTo(-120, -330, -260, -320, -380, -250); ctx.bezierCurveTo(-300, -230, -230, -200, -170, -170); ctx.bezierCurveTo(-110, -150, -50, -150, -10, -150); ctx.closePath(); }, PAINT_R, 7);
    ctx.fillStyle = '#ffe6a0'; [[-330, -262], [-270, -276], [-210, -262], [-150, -236], [-90, -212]].forEach(([sx, sy]) => { ctx.beginPath(); for (let q = 0; q < 10; q++) { const a = q / 10 * TAU, r2 = q % 2 ? 4 : 10; ctx.lineTo(sx + Math.cos(a) * r2, sy + Math.sin(a) * r2); } ctx.fill(); glow(ctx, sx, sy, 22, '#ffe6a0', 0.4 * k); });
    // right leg stretched back to the ground (boot), left knee pressing the bull's back
    carve(() => { ctx.beginPath(); ctx.moveTo(-34, -70); ctx.bezierCurveTo(-90, -10, -150, 60, -190, 150); ctx.bezierCurveTo(-206, 200, -214, 250, -222, 284); ctx.lineTo(-186, 292); ctx.bezierCurveTo(-176, 250, -160, 200, -140, 160); ctx.bezierCurveTo(-100, 80, -40, 20, 12, -30); ctx.closePath(); }, '#b8705a', 6);
    carve(() => { ctx.beginPath(); ctx.moveTo(-232, 280); ctx.lineTo(-176, 280); ctx.lineTo(-160, 304); ctx.lineTo(-240, 304); ctx.closePath(); }, '#5a3a22', 3);
    carve(() => { ctx.beginPath(); ctx.moveTo(30, -80); ctx.bezierCurveTo(70, -76, 110, -50, 130, 0); ctx.lineTo(150, 40); ctx.lineTo(118, 52); ctx.lineTo(96, 12); ctx.bezierCurveTo(80, -24, 50, -40, 14, -40); ctx.closePath(); }, '#b8705a', 5);
    // tunic with belt and folds, broad shoulders
    carve(() => { ctx.beginPath(); ctx.moveTo(-50, -240); ctx.bezierCurveTo(-20, -256, 50, -258, 78, -236); ctx.bezierCurveTo(88, -180, 84, -120, 76, -70); ctx.bezierCurveTo(40, -50, -20, -48, -50, -66); ctx.bezierCurveTo(-64, -120, -66, -190, -50, -240); ctx.closePath(); }, '#c86a54', 6);
    ctx.fillStyle = '#6a3a22'; ctx.fillRect(-58, -132, 140, 12);
    ctx.strokeStyle = 'rgba(70,24,12,0.5)'; ctx.lineWidth = 3; for (let q = 0; q < 4; q++) { ctx.beginPath(); ctx.moveTo(-30 + q * 30, -118); ctx.quadraticCurveTo(-36 + q * 32, -90, -40 + q * 34, -62); ctx.stroke(); }
    // left arm reaching forward, gripping the bull's muzzle (tapered, with a hand)
    carve(() => { ctx.beginPath(); ctx.moveTo(60, -232); ctx.bezierCurveTo(160, -232, 260, -176, 404, -132); ctx.lineTo(398, -112); ctx.bezierCurveTo(260, -150, 160, -196, 56, -200); ctx.closePath(); }, '#e2bf98', 4);
    carve(() => { ctx.beginPath(); ctx.ellipse(420, -118, 24, 17, 0.3, 0, TAU); }, '#e2bf98', 3);
    // right arm drawn back, dagger raised at the shoulder (the moment before the strike)
    carve(() => { ctx.beginPath(); ctx.moveTo(-44, -232); ctx.bezierCurveTo(-110, -220, -120, -170, -90, -150); ctx.lineTo(-74, -164); ctx.bezierCurveTo(-90, -184, -74, -204, -28, -206); ctx.closePath(); }, '#e2bf98', 4);
    carve(() => { ctx.beginPath(); ctx.ellipse(-84, -156, 17, 15, 0, 0, TAU); }, '#e2bf98', 3);
    ctx.fillStyle = '#ece8f0'; ctx.beginPath(); ctx.moveTo(-86, -170); ctx.lineTo(-80, -232); ctx.lineTo(-72, -170); ctx.closePath(); ctx.fill(); ctx.fillStyle = '#8a6a3a'; ctx.fillRect(-94, -172, 24, 6);
    carve(() => { ctx.beginPath(); ctx.ellipse(10, -282, 38, 44, -0.2, 0, TAU); }, '#e2bf98', 5);   // head, turned back toward Sol
    ctx.strokeStyle = 'rgba(60,30,14,0.8)'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(-14, -290); ctx.lineTo(-2, -292); ctx.moveTo(-6, -270); ctx.quadraticCurveTo(-16, -262, -6, -258); ctx.stroke();
    carve(() => { ctx.beginPath(); ctx.moveTo(-34, -290); ctx.bezierCurveTo(-46, -350, 0, -384, 46, -372); ctx.bezierCurveTo(80, -362, 86, -330, 66, -320); ctx.quadraticCurveTo(54, -340, 36, -336); ctx.bezierCurveTo(52, -318, 52, -296, 46, -282); ctx.closePath(); }, PAINT_R, 4);   // Phrygian cap
    // raven on the arch, by the cloak
    carve(() => { ctx.beginPath(); ctx.moveTo(-430, -250); ctx.quadraticCurveTo(-410, -290, -378, -284); ctx.lineTo(-356, -292); ctx.lineTo(-368, -274); ctx.quadraticCurveTo(-378, -246, -412, -236); ctx.closePath(); }, '#4a3e3a', 4);
    // torchbearers in their niches: Cautes (torch raised, dawn), Cautopates (torch lowered, dusk)
    [[-500, 1], [500, -1]].forEach(([tx, up]) => {
        carve(() => { ctx.beginPath(); ctx.moveTo(tx - 28, 330); ctx.lineTo(tx - 32, 90); ctx.quadraticCurveTo(tx, 56, tx + 32, 90); ctx.lineTo(tx + 28, 330); ctx.closePath(); ctx.moveTo(tx + 24, 40); ctx.arc(tx, 40, 24, 0, TAU); }, '#c09468', 4);
        carve(() => { ctx.beginPath(); ctx.moveTo(tx - 24, 34); ctx.bezierCurveTo(tx - 28, 0, tx, -18, tx + 18, -14); ctx.quadraticCurveTo(tx + 30, -4, tx + 20, 6); ctx.lineTo(tx + 22, 30); ctx.closePath(); }, PAINT_R, 3);
        ctx.fillStyle = '#4a2a14'; ctx.save(); ctx.translate(tx + 30 * -up, up > 0 ? 40 : 190); ctx.rotate(up > 0 ? -0.15 : 0.15); ctx.fillRect(-5, up > 0 ? -110 : 0, 10, 110); ctx.restore();
        flame(ctx, tx + 30 * -up + (up > 0 ? 16 : -16), up > 0 ? -70 : 312, 30, up > 0 ? 80 : 40, t, k, tx + 9);
    });
    glow(ctx, 0, -60, 760, '#ffb04a', 0.14 * k);
    ctx.restore();
}
