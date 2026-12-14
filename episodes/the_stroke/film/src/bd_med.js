// ============================================================================
// THE BLACK DEATH · medical animation (non-graphic, diagrammatic) and period props.
//   bdPestis (one Y. pestis cell: a short rod with darker poles, 'safety-pin' staining), bdPestisField (multiplying by
//   binary fission on the beats), bdFur + bdFlea (macro), bdBodyDiagram (lymph system + nodes), bdVessel (blood vessel
//   with red cells), bdHandDiagram (fingertips darkening, diagram style), bdLungs, bdDroplets, bdPetri (antibiotic
//   disc and clearing zone), bdFlask (urine flask), bdMortar, bdHerbs, bdBowl, bdLancet.
// ============================================================================
'use strict';
function bdPestis(ctx, x, y, s, rot, t, o = {}) {
    const a = o.a ?? 1; if (a <= 0.01) return; const split = o.split ?? 0, wob = Math.sin(t * 2.1 + x * 0.03) * 0.06;
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot + wob); ctx.scale(s, s); ctx.globalAlpha = a;
    const cell = (cx, L) => { ctx.fillStyle = lg(ctx, 0, -16, 0, 16, [[0, '#ffb0a8'], [0.45, '#e05a5a'], [1, '#7a1a2a']]); ctx.beginPath(); ctx.roundRect(cx - L / 2, -15, L, 30, 15); ctx.fill();
        ctx.strokeStyle = 'rgba(255,220,210,0.55)'; ctx.lineWidth = 2; ctx.stroke();
        ctx.fillStyle = 'rgba(90,10,30,0.55)'; ellipse(ctx, cx - L / 2 + 13, 0, 9, 10); ctx.fill(); ellipse(ctx, cx + L / 2 - 13, 0, 9, 10); ctx.fill();   // bipolar staining
        ctx.fillStyle = 'rgba(255,255,255,0.35)'; ctx.beginPath(); ctx.roundRect(cx - L / 2 + 8, -11, L - 16, 6, 3); ctx.fill(); };
    if (split <= 0) cell(0, 70); else { const g = 8 + 34 * split; cell(-g / 2 - 17, 70 - 10 * (1 - split)); cell(g / 2 + 17, 70 - 10 * (1 - split)); if (split < 0.5) { ctx.fillStyle = '#e05a5a'; ctx.fillRect(-g / 2 - 2, -10 * (1 - split * 2), g + 4, 20 * (1 - split * 2)); } }
    ctx.restore();
    if (o.glow) glow(ctx, x, y, 70 * s, '#ff5a46', 0.35 * o.glow * a);
}
// a field that doubles on given times: n0 cells, each beat in `beats` (local times) splits every cell; deterministic
function bdPestisField(ctx, t, lt, beats, o = {}) {
    const n0 = o.n0 ?? 6, R = rngFrom(o.seed || 5), cx = o.cx ?? 540, cy = o.cy ?? 860, rad = o.rad ?? 420, s = o.s ?? 1;
    let cells = []; for (let i = 0; i < n0; i++) cells.push({ x: cx + (R() - 0.5) * rad * 1.4, y: cy + (R() - 0.5) * rad * 1.6, r: R() * TAU });
    let lastSplit = -1;
    for (let b = 0; b < beats.length; b++) { if (lt < beats[b]) break; lastSplit = beats[b]; const nx = []; for (const c of cells) { const off = 26 * s, dx = Math.cos(c.r) * off, dy = Math.sin(c.r) * off; nx.push({ x: c.x - dx * 1.4, y: c.y - dy * 1.4, r: c.r + (R() - 0.5) * 0.9, p: c }, { x: c.x + dx * 1.4 + (R() - 0.5) * 40, y: c.y + dy * 1.4 + (R() - 0.5) * 40, r: c.r + (R() - 0.5) * 0.9, p: c }); } cells = nx.slice(0, o.max || 160); }
    const u = lastSplit < 0 ? 1 : clamp((lt - lastSplit) / 0.25);
    for (const c of cells) { const drift = Math.sin(t * 0.7 + c.r * 5) * 10; if (c.p && u < 1) { const k = easeOut(u, 2); bdPestis(ctx, lerp(c.p.x, c.x, k) + drift, lerp(c.p.y, c.y, k), s, lerp(c.p.r, c.r, k), t, { glow: o.glow }); }
        else bdPestis(ctx, c.x + drift, c.y + Math.cos(t * 0.6 + c.r * 3) * 8, s, c.r, t, { glow: o.glow }); }
    return cells.length;
}
// macro fur: soft out-of-focus strands far, sharp strands near, all swaying a little
function bdFur(ctx, t, o = {}) {
    ctx.fillStyle = lg(ctx, 0, 0, 0, H, [[0, '#2a1e16'], [1, '#120c08']]); ctx.fillRect(-300, -300, W + 600, H + 600);
    for (const [n, w, c, a, sd] of [[90, 18, '#5a4636', 0.5, 1], [70, 12, '#7a6048', 0.7, 2], [40, 8, '#a08060', 0.9, 3]]) { const r = rngFrom(sd * 31);
        ctx.strokeStyle = col(c, a); ctx.lineWidth = w; ctx.lineCap = 'round';
        for (let k = 0; k < n; k++) { const x0 = r() * (W + 400) - 200, y0 = H + 100, len = 900 + r() * 900, bend = (r() - 0.5) * 500 + Math.sin(t * 0.8 + k) * 20 * sd; ctx.beginPath(); ctx.moveTo(x0, y0); ctx.quadraticCurveTo(x0 + bend * 0.4, y0 - len * 0.5, x0 + bend, y0 - len); ctx.stroke(); } }
}
// the flea in side view (faces +x): laterally flat, armoured plates, spiny legs, the big jumping hind leg; o.gut 0..1
// shows the blocked gut glowing with bacteria; o.jump 0..1 crouch -> extended
function bdFlea(ctx, x, y, s, t, o = {}) {
    const j = o.jump ?? 0, crouch = j < 0.3 ? j / 0.3 : 1 - (j - 0.3) / 0.7;
    ctx.save(); ctx.translate(x, y); ctx.scale(s * (o.dir || 1), s); ctx.lineJoin = 'round'; ctx.lineCap = 'round';
    const body = '#8a4a1e', dark = '#3a1a08', ink = '#1a0c04';
    const legs = [[-40, 40, 0.4], [20, 50, 0.3]];
    for (const [lx, ly, a] of legs) { ctx.strokeStyle = dark; ctx.lineWidth = 12; ctx.beginPath(); ctx.moveTo(lx, ly); ctx.lineTo(lx + 30, ly + 70); ctx.lineTo(lx + 70, ly + 120 - 10 * crouch); ctx.stroke(); }
    // the hind leg: femur, tibia (folds on crouch, extends on the jump)
    const kx = -150 + 30 * crouch, ky = 80 - 40 * j, fx = kx - 60 + 120 * j, fy = 150 + 40 * (1 - crouch) - 60 * j;
    ctx.strokeStyle = dark; ctx.lineWidth = 26; ctx.beginPath(); ctx.moveTo(-110, 40); ctx.lineTo(kx, ky); ctx.stroke(); ctx.lineWidth = 16; ctx.beginPath(); ctx.moveTo(kx, ky); ctx.lineTo(fx, fy); ctx.stroke();
    ctx.strokeStyle = ink; ctx.lineWidth = 3; for (let k = 0; k < 5; k++) { const u = k / 5; ctx.beginPath(); ctx.moveTo(lerp(kx, fx, u), lerp(ky, fy, u)); ctx.lineTo(lerp(kx, fx, u) - 14, lerp(ky, fy, u) - 6); ctx.stroke(); }
    // body: abdomen plates (tergites), thorax, head
    ctx.fillStyle = lg(ctx, 0, -120, 0, 90, [[0, '#d8904a'], [0.4, body], [1, dark]]);
    ctx.beginPath(); ctx.moveTo(150, -10); ctx.quadraticCurveTo(160, -70, 110, -90); ctx.quadraticCurveTo(0, -140, -140, -110); ctx.quadraticCurveTo(-230, -60, -220, 20); ctx.quadraticCurveTo(-200, 80, -100, 80); ctx.quadraticCurveTo(60, 80, 150, -10); ctx.fill();
    ctx.strokeStyle = ink; ctx.lineWidth = 4; ctx.stroke();
    ctx.strokeStyle = 'rgba(40,16,4,0.6)'; ctx.lineWidth = 3; for (let k = 0; k < 8; k++) { const px = 90 - k * 38; ctx.beginPath(); ctx.moveTo(px + 10, -110 + Math.abs(k - 3) * 4); ctx.quadraticCurveTo(px - 8, -20, px + 4, 76); ctx.stroke(); }
    ctx.fillStyle = 'rgba(255,220,170,0.35)'; ctx.beginPath(); ctx.moveTo(100, -80); ctx.quadraticCurveTo(0, -125, -130, -100); ctx.quadraticCurveTo(0, -110, 100, -72); ctx.fill();
    // the gut: translucent window with the bacterial mass
    if (o.gut > 0) { ctx.save(); ctx.beginPath(); ctx.ellipse(-60, -10, 110, 46, 0.05, 0, TAU); ctx.clip(); ctx.fillStyle = `rgba(255,170,120,${0.35 * o.gut})`; ctx.fillRect(-200, -80, 300, 140);
        const R = rngFrom(9); for (let k = 0; k < 26 * o.gut; k++) bdPestis(ctx, -60 + (R() - 0.5) * 200, -10 + (R() - 0.5) * 80, 0.28, R() * TAU, t, {}); ctx.restore();
        glow(ctx, -60, -10, 160, '#ff5a3a', 0.35 * o.gut * (0.8 + 0.2 * Math.sin(t * 6))); }
    // head + antenna + mouthparts + eye
    ctx.fillStyle = body; ctx.beginPath(); ctx.moveTo(140, -40); ctx.quadraticCurveTo(210, -60, 230, -10); ctx.quadraticCurveTo(220, 30, 150, 20); ctx.closePath(); ctx.fill(); ctx.strokeStyle = ink; ctx.lineWidth = 4; ctx.stroke();
    ctx.fillStyle = '#1a0a04'; ellipse(ctx, 192, -24, 9, 8); ctx.fill(); ctx.fillStyle = 'rgba(255,255,255,0.6)'; ellipse(ctx, 189, -27, 3, 3); ctx.fill();
    ctx.strokeStyle = dark; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(225, 10); ctx.lineTo(240, 70 + Math.sin(t * 8) * 4); ctx.stroke(); ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(200, -50); ctx.quadraticCurveTo(220, -80 + Math.sin(t * 5) * 6, 200, -95); ctx.stroke();
    // bristles along the back
    ctx.strokeStyle = ink; ctx.lineWidth = 2.5; for (let k = 0; k < 14; k++) { const px = 120 - k * 24, py = -96 + Math.abs(k - 6) * 3; ctx.beginPath(); ctx.moveTo(px, py); ctx.lineTo(px - 18, py - 22); ctx.stroke(); }
    ctx.restore();
}
// a translucent body (front view) with the lymph network; nodes at neck, armpits and groin swell by o.swell (0..1),
// o.pulse adds a beat pulse. o.focus: 'neck' | 'arm' | 'groin' to highlight one.
const BD_NODES = [[-70, 330, 'neck'], [70, 330, 'neck'], [-200, 520, 'arm'], [200, 520, 'arm'], [-110, 1010, 'groin'], [110, 1010, 'groin']];
function bdBodyDiagram(ctx, t, x, y, s, o = {}) {
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.lineJoin = 'round';
    // silhouette
    const sil = new Path2D(); sil.moveTo(0, 0); sil.ellipse(0, 130, 95, 120, 0, -Math.PI / 2, Math.PI * 1.5);
    sil.moveTo(-50, 250); sil.lineTo(-60, 330); sil.quadraticCurveTo(-230, 350, -250, 440); sil.lineTo(-300, 900); sil.lineTo(-250, 910); sil.lineTo(-200, 560); sil.lineTo(-180, 900); sil.quadraticCurveTo(-190, 1000, -150, 1060);
    sil.lineTo(-160, 1600); sil.lineTo(-60, 1600); sil.lineTo(-20, 1100); sil.lineTo(20, 1100); sil.lineTo(60, 1600); sil.lineTo(160, 1600); sil.lineTo(150, 1060); sil.quadraticCurveTo(190, 1000, 180, 900); sil.lineTo(200, 560); sil.lineTo(250, 910); sil.lineTo(300, 900); sil.lineTo(250, 440); sil.quadraticCurveTo(230, 350, 60, 330); sil.lineTo(50, 250); sil.closePath();
    ctx.fillStyle = 'rgba(160,200,230,0.10)'; ctx.fill(sil); ctx.strokeStyle = 'rgba(190,225,255,0.55)'; ctx.lineWidth = 4; ctx.stroke(sil);
    // vessels: the lymph network (pale green), drawn in by o.draw
    const dr = o.draw ?? 1, R = rngFrom(4); ctx.strokeStyle = 'rgba(150,240,190,0.55)'; ctx.lineWidth = 3;
    const lines = [[[0, 300], [0, 1000]], [[0, 420], [-200, 520], [-260, 880]], [[0, 420], [200, 520], [260, 880]], [[0, 980], [-110, 1010], [-110, 1580]], [[0, 980], [110, 1010], [110, 1580]], [[0, 300], [-70, 330], [-60, 140]], [[0, 300], [70, 330], [60, 140]]];
    for (const L of lines) { ctx.beginPath(); ctx.moveTo(L[0][0], L[0][1]); for (let i = 1; i < L.length; i++) { const [px, py] = L[i - 1], [qx, qy] = L[i]; ctx.lineTo(lerp(px, qx, dr), lerp(py, qy, dr)); if (dr < 1) break; } ctx.stroke(); }
    for (let k = 0; k < 30; k++) { const n = BD_NODES[k % 6], a = R() * TAU, l = 40 + R() * 90; ctx.beginPath(); ctx.moveTo(n[0], n[1]); ctx.quadraticCurveTo(n[0] + Math.cos(a) * l * 0.6 + 10, n[1] + Math.sin(a) * l * 0.6, n[0] + Math.cos(a) * l * dr, n[1] + Math.sin(a) * l * dr); ctx.stroke(); }
    // nodes
    const sw = o.swell ?? 0, pu = o.pulse ?? 0;
    for (const [nx, ny, kind] of BD_NODES) { const hi = !o.focus || o.focus === kind, r = (10 + 26 * sw * (hi ? 1 : 0.5)) * (1 + 0.15 * pu);
        glow(ctx, nx, ny, r * 4, sw > 0.2 ? '#ff6a4a' : '#9affc8', (0.25 + 0.4 * sw) * (hi ? 1 : 0.5));
        ctx.fillStyle = rg(ctx, nx - r * 0.3, ny - r * 0.3, 1, r, [[0, sw > 0.2 ? '#ffd0b0' : '#e0fff0'], [1, sw > 0.2 ? '#c83a2a' : '#4ab88a']]); ellipse(ctx, nx, ny, r, r * 0.85); ctx.fill(); }
    ctx.restore();
}
// inside a blood vessel: wall bands top and bottom, red cells streaming left->right, rods tumbling among them
function bdVessel(ctx, t, o = {}) {
    const flow = o.flow ?? 1, rods = o.rods ?? 0;
    ctx.fillStyle = lg(ctx, 0, 0, 0, H, [[0, '#2a0610'], [0.2, '#7a1626'], [0.5, '#a8283a'], [0.8, '#7a1626'], [1, '#2a0610']]); ctx.fillRect(-300, -300, W + 600, H + 600);
    // the wall: endothelium cells as a ribbed texture top and bottom (curving)
    for (const sd of [-1, 1]) { const y0 = H / 2 + sd * 720; ctx.fillStyle = sd < 0 ? '#c84a5a' : '#b03a4a'; ctx.beginPath(); ctx.moveTo(-300, y0 + sd * 600); for (let x = -300; x <= W + 300; x += 40) ctx.lineTo(x, y0 + Math.sin(x * 0.006 + t * 0.4) * 40 * sd); ctx.lineTo(W + 300, y0 + sd * 600); ctx.fill();
        ctx.strokeStyle = 'rgba(255,170,170,0.3)'; ctx.lineWidth = 3; for (let k = 0; k < 18; k++) { const x = ((k * 90 - t * 160 * flow * 0.3) % (W + 300)) - 150; ctx.beginPath(); ctx.ellipse(x, y0 + sd * 30, 60, 22, 0, 0, TAU); ctx.stroke(); } }
    // red cells: biconcave discs in depth layers
    for (const [n, sc, sp, a, sd] of [[18, 0.6, 260, 0.5, 1], [16, 1.0, 420, 0.85, 2], [8, 1.6, 640, 1, 3]]) { const r = rngFrom(sd * 13);
        for (let k = 0; k < n; k++) { const x = ((r() * (W + 500) + t * sp * flow) % (W + 500)) - 250, y = H / 2 + (r() - 0.5) * 1100 + Math.sin(t * 1.3 + k) * 20, rot = t * (r() - 0.5) * 2 + k, R0 = 70 * sc;
            ctx.save(); ctx.globalAlpha = a; ctx.translate(x, y); ctx.rotate(rot); ctx.scale(1, 0.45 + 0.4 * Math.abs(Math.sin(rot)));
            ctx.fillStyle = rg(ctx, 0, 0, 1, R0, [[0, '#8a1018'], [0.55, '#e0404a'], [0.85, '#f06a6a'], [1, '#a01c26']]); ellipse(ctx, 0, 0, R0, R0); ctx.fill(); ctx.restore(); } }
    // the rods (the bacteria) tumbling, multiplying with o.rods (count)
    const r = rngFrom(41); for (let k = 0; k < rods; k++) { const x = ((r() * (W + 400) + t * (300 + r() * 200) * flow) % (W + 400)) - 200, y = H / 2 + (r() - 0.5) * 1000; bdPestis(ctx, x, y, 1.2, t * (r() - 0.5) * 3 + k, t, { glow: 0.8 }); }
    ttMedSpecks(ctx, t, 40, '#ffd0d0', 0.3, 7, 3, 30);
}
// the hand, an anatomical plate: line art on a dark ground, vessels drawn into the fingers, fingertips greying by o.dark
function bdHandDiagram(ctx, t, x, y, s, o = {}) {
    const dk = o.dark ?? 0, vs = o.vessels ?? 1;
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.lineJoin = 'round'; ctx.lineCap = 'round';
    const fingers = [[-150, -330, 230, -0.32], [-60, -470, 300, -0.1], [40, -500, 320, 0.02], [130, -460, 290, 0.14], [210, -360, 230, 0.32]];
    const hand = new Path2D(); hand.moveTo(-190, 300); hand.quadraticCurveTo(-220, 0, -200, -200); hand.quadraticCurveTo(-120, -280, 40, -280); hand.quadraticCurveTo(220, -270, 250, -180); hand.quadraticCurveTo(260, 40, 200, 300); hand.closePath();
    // thumb
    hand.moveTo(-200, -60); hand.quadraticCurveTo(-330, -100, -400, -260); hand.quadraticCurveTo(-410, -310, -360, -310); hand.quadraticCurveTo(-300, -240, -190, -170); hand.closePath();
    for (const [fx, fy, L, a] of fingers) { const bx = fx + Math.sin(a) * 40, by = -250; hand.moveTo(bx - 42, by); hand.lineTo(fx - 38, fy + 30); hand.arc(fx, fy + 30, 38, Math.PI, 0); hand.lineTo(bx + 42, by); hand.closePath(); }
    ctx.fillStyle = 'rgba(232,190,170,0.85)'; ctx.fill(hand);
    // fingertip darkening (diagrammatic grey, not wounds): a gradient from the tip
    if (dk > 0) { ctx.save(); ctx.clip(hand); for (const [fx, fy] of [...fingers, [-380, -290], ...fingers]) { const g = ctx.createRadialGradient(fx, fy, 2, fx, fy, 70 + 150 * dk); g.addColorStop(0, `rgba(30,26,34,${dk})`); g.addColorStop(0.55, `rgba(60,50,62,${0.85 * dk})`); g.addColorStop(1, 'rgba(70,60,72,0)'); ctx.fillStyle = g; ctx.fillRect(fx - 300, fy - 300, 600, 600); } ctx.restore(); }
    ctx.strokeStyle = '#f4e8dc'; ctx.lineWidth = 5; ctx.stroke(hand);
    // vessels: red lines from the wrist up into each finger
    ctx.strokeStyle = 'rgba(200,40,50,0.85)'; ctx.lineWidth = 5;
    for (const [fx, fy] of [...fingers, [-370, -280]]) { ctx.beginPath(); ctx.moveTo(0, 300); const mx = fx * 0.5, my = -40; const u = clamp(vs); ctx.quadraticCurveTo(mx, my, lerp(mx, fx, u), lerp(my, fy + 40, u)); ctx.stroke(); }
    ctx.restore();
}
// lungs (diagram): two lobes with the bronchial tree; o.spread 0..1 red specks bloom from the lower lobes
function bdLungs(ctx, t, x, y, s, o = {}) {
    const sp = o.spread ?? 0, br = 1 + 0.04 * Math.sin(t * 2.4);
    ctx.save(); ctx.translate(x, y); ctx.scale(s * br, s * br); ctx.lineJoin = 'round';
    for (const sd of [-1, 1]) { ctx.save(); ctx.scale(sd, 1);
        const lobe = new Path2D(); lobe.moveTo(40, -330); lobe.quadraticCurveTo(140, -380, 220, -200); lobe.quadraticCurveTo(320, 60, 300, 300); lobe.quadraticCurveTo(200, 360, 60, 300); lobe.quadraticCurveTo(30, 0, 40, -330);
        ctx.fillStyle = rg(ctx, 160, 0, 20, 360, [[0, '#f0a8a8'], [0.7, '#d07080'], [1, '#8a3a4a']]); ctx.fill(lobe); ctx.strokeStyle = '#ffd8d8'; ctx.lineWidth = 4; ctx.stroke(lobe);
        if (sp > 0) { ctx.save(); ctx.clip(lobe); const R = rngFrom(sd > 0 ? 3 : 4); for (let k = 0; k < 160; k++) { const px = 60 + R() * 260, py = -300 + R() * 620, d = Math.hypot(px - 200, py - 240) / 600; if (d > sp) continue; const a = clamp((sp - d) * 4); ctx.fillStyle = `rgba(150,10,30,${0.75 * a})`; ellipse(ctx, px, py, 6 + R() * 12, 6 + R() * 10); ctx.fill(); }
            const g = ctx.createRadialGradient(200, 240, 10, 200, 240, 600 * sp); g.addColorStop(0, 'rgba(160,20,30,0.45)'); g.addColorStop(1, 'rgba(160,20,30,0)'); ctx.fillStyle = g; ctx.fillRect(0, -400, 400, 800); ctx.restore(); }
        // bronchi
        ctx.strokeStyle = 'rgba(255,230,230,0.8)'; ctx.lineWidth = 12; ctx.beginPath(); ctx.moveTo(0, -260); ctx.quadraticCurveTo(60, -160, 110, -100); ctx.stroke(); ctx.lineWidth = 6;
        for (const [a, b, c2, d2] of [[110, -100, 200, -180], [110, -100, 180, 40], [110, -100, 120, 200], [180, 40, 260, 140], [120, 200, 200, 280]]) { ctx.beginPath(); ctx.moveTo(a, b); ctx.lineTo(c2, d2); ctx.stroke(); }
        ctx.restore(); }
    ctx.strokeStyle = 'rgba(255,230,230,0.85)'; ctx.lineWidth = 22; ctx.beginPath(); ctx.moveTo(0, -560); ctx.lineTo(0, -260); ctx.stroke();   // trachea
    ctx.strokeStyle = 'rgba(200,150,150,0.5)'; ctx.lineWidth = 4; for (let k = 0; k < 10; k++) { ctx.beginPath(); ctx.moveTo(-14, -540 + k * 28); ctx.lineTo(14, -540 + k * 28); ctx.stroke(); }
    ctx.restore();
}
// a soft cough cloud from (x,y) toward dir; u 0..1 since the cough
function bdDroplets(ctx, t, x, y, u, dir = 1, o = {}) { if (u <= 0 || u > 1.6) return; const R = rngFrom(o.seed || 7), n = o.n || 70;
    ctx.save(); ctx.globalCompositeOperation = 'screen';
    for (let k = 0; k < n; k++) { const sp = 180 + R() * 520, a = (R() - 0.5) * 0.9, d = sp * easeOut(clamp(u), 2) + u * 40, px = x + Math.cos(a) * d * dir, py = y + Math.sin(a) * d + u * u * 60 * R(), r = 2 + R() * 6;
        ctx.fillStyle = `rgba(220,235,255,${0.55 * (1 - clamp(u / 1.6))})`; ellipse(ctx, px, py, r, r); ctx.fill(); }
    const g = ctx.createRadialGradient(x + 200 * u * dir, y, 10, x + 200 * u * dir, y, 260 * u + 40); g.addColorStop(0, `rgba(210,225,240,${0.22 * (1 - clamp(u / 1.6))})`); g.addColorStop(1, 'rgba(210,225,240,0)'); ctx.fillStyle = g; ctx.fillRect(x - 600, y - 500, 1600, 1000); ctx.restore(); }
// the petri dish from above: agar, colonies of rods, an antibiotic disc; o.kill 0..1 widens the clear zone and the
// rods inside it break up and fade
function bdPetri(ctx, t, x, y, R, o = {}) {
    const kill = o.kill ?? 0;
    ctx.save(); ctx.translate(x, y);
    ctx.fillStyle = 'rgba(0,0,0,0.25)'; ellipse(ctx, 14, 22, R + 10, R + 10); ctx.fill();
    ctx.fillStyle = rg(ctx, -R * 0.3, -R * 0.3, 10, R, [[0, '#f8e8b8'], [1, '#d8b878']]); ellipse(ctx, 0, 0, R, R); ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.8)'; ctx.lineWidth = 10; ctx.stroke(); ctx.strokeStyle = 'rgba(180,200,210,0.6)'; ctx.lineWidth = 3; ellipse(ctx, 0, 0, R - 12, R - 12); ctx.stroke();
    const zone = 40 + kill * R * 0.75, Rr = rngFrom(o.seed || 11);
    ctx.save(); ctx.beginPath(); ctx.arc(0, 0, R - 16, 0, TAU); ctx.clip();
    for (let k = 0; k < 220; k++) { const a = Rr() * TAU, d = Math.sqrt(Rr()) * (R - 20), px = Math.cos(a) * d, py = Math.sin(a) * d, inside = d < zone, fade = inside ? clamp(1 - (zone - d) / 60) : 1;
        if (inside && fade <= 0.02) continue; bdPestis(ctx, px, py, 0.32, Rr() * TAU, t, { a: 0.9 * fade, split: inside ? 0.6 * (1 - fade) : 0 }); }
    ctx.restore();
    if (kill > 0) { ctx.strokeStyle = `rgba(120,200,255,${0.5 + 0.3 * Math.sin(t * 4)})`; ctx.lineWidth = 4; ellipse(ctx, 0, 0, zone, zone); ctx.stroke(); glow(ctx, 0, 0, zone * 1.2, '#a0e0ff', 0.25 * kill); }
    ctx.fillStyle = '#ffffff'; ellipse(ctx, 0, 0, 34, 34); ctx.fill(); ctx.strokeStyle = '#8ab8d8'; ctx.lineWidth = 3; ctx.stroke(); ctx.fillStyle = '#2a6a9a'; ctx.font = '700 22px Inter'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('AB', 0, 1);
    ctx.fillStyle = 'rgba(255,255,255,0.25)'; ctx.beginPath(); ctx.ellipse(-R * 0.35, -R * 0.45, R * 0.4, R * 0.12, -0.6, 0, TAU); ctx.fill();
    ctx.restore();
}
// period props
function bdFlask(ctx, x, y, s, t, o = {}) { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); const sl = Math.sin(t * 2.2) * 6;
    // V5: a clear glass urine flask (matula): round bulb, long neck, flared lip; the outline is the GLASS, not the liquid
    const fl = new Path2D(); fl.moveTo(-16, -200); fl.lineTo(16, -200); fl.lineTo(16, -118); fl.bezierCurveTo(70, -108, 96, -66, 96, -18); fl.bezierCurveTo(96, 40, 54, 64, 0, 64); fl.bezierCurveTo(-54, 64, -96, 40, -96, -18); fl.bezierCurveTo(-96, -66, -70, -108, -16, -118); fl.closePath();
    ctx.fillStyle = 'rgba(214,232,240,0.30)'; ctx.fill(fl);
    ctx.save(); ctx.clip(fl); ctx.fillStyle = lg(ctx, 0, -40, 0, 70, [[0, 'rgba(246,206,90,0.9)'], [1, 'rgba(196,130,30,0.9)']]); ctx.beginPath(); ctx.moveTo(-110, -34 + sl); ctx.lineTo(110, -34 - sl); ctx.lineTo(110, 80); ctx.lineTo(-110, 80); ctx.closePath(); ctx.fill();
    ctx.fillStyle = 'rgba(255,240,190,0.55)'; ctx.beginPath(); ctx.ellipse(0, -34, 96, 9, -sl / 110, 0, TAU); ctx.fill(); ctx.restore();
    ctx.strokeStyle = 'rgba(40,30,24,0.75)'; ctx.lineWidth = 4.5; ctx.stroke(fl);
    ctx.strokeStyle = 'rgba(255,255,255,0.85)'; ctx.lineWidth = 2; ctx.stroke(fl);
    ctx.fillStyle = 'rgba(225,240,248,0.6)'; ctx.beginPath(); ctx.ellipse(0, -202, 26, 8, 0, 0, TAU); ctx.fill(); ctx.strokeStyle = 'rgba(40,30,24,0.7)'; ctx.lineWidth = 3; ctx.stroke();
    ctx.strokeStyle = 'rgba(255,255,255,0.8)'; ctx.lineWidth = 7; ctx.lineCap = 'round'; ctx.beginPath(); ctx.arc(0, -16, 68, Math.PI * 1.1, Math.PI * 1.38); ctx.stroke();
    ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(-8, -190); ctx.lineTo(-8, -128); ctx.stroke(); ctx.restore(); }
function bdMortar(ctx, x, y, s, t, k = 0, o = {}) { ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    ctx.fillStyle = lg(ctx, -90, 0, 90, 0, [[0, '#4a4440'], [0.4, '#9a928a'], [1, '#3a3430']]); ctx.beginPath(); ctx.moveTo(-100, -90); ctx.lineTo(100, -90); ctx.quadraticCurveTo(90, 10, 50, 20); ctx.lineTo(-50, 20); ctx.quadraticCurveTo(-90, 10, -100, -90); ctx.fill(); ctx.strokeStyle = '#1a1410'; ctx.lineWidth = 3; ctx.stroke();
    ctx.fillStyle = '#5a7a3a'; ellipse(ctx, 0, -88, 92, 16); ctx.fill();
    if (o.noPestle) { ctx.restore(); return; }
    const a = -0.5 + Math.sin(k * TAU) * 0.25; ctx.save(); ctx.translate(0, -80); ctx.rotate(a); ctx.fillStyle = lg(ctx, -16, 0, 16, 0, [[0, '#5a3a20'], [0.5, '#a8784a'], [1, '#4a2a14']]); ctx.beginPath(); ctx.roundRect(-14, -200, 28, 210, 14); ctx.fill(); ctx.stroke(); ctx.restore(); ctx.restore(); }
function bdHerbs(ctx, x, y, s, t, seed = 1) { const r = rngFrom(seed), sw = Math.sin(t * 1.1 + seed) * 0.05; ctx.save(); ctx.translate(x, y); ctx.rotate(sw); ctx.scale(s, s);
    ctx.strokeStyle = '#7a5a2a'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(0, -60); ctx.lineTo(0, 0); ctx.stroke();
    for (let k = 0; k < 14; k++) { const a = (r() - 0.5) * 0.9, L = 120 + r() * 80; ctx.strokeStyle = ['#5a6a2a', '#7a7a3a', '#4a5a2a'][k % 3]; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(Math.sin(a) * L * 0.5, L * 0.5, Math.sin(a) * L, L); ctx.stroke();
        ctx.fillStyle = ['#6a7a32', '#8a8a3a', '#a8a050'][k % 3]; for (let j = 1; j < 4; j++) { ellipse(ctx, Math.sin(a) * L * j / 4 + 8, L * j / 4, 9, 4, a + 0.6); ctx.fill(); } }
    ctx.fillStyle = '#8a3a22'; ctx.fillRect(-10, -8, 20, 16); ctx.restore(); }
function bdBowl(ctx, x, y, s) { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.fillStyle = lg(ctx, -100, 0, 100, 0, [[0, '#6a5a4a'], [0.4, '#c8b8a0'], [1, '#5a4a3a']]); ctx.beginPath(); ctx.moveTo(-110, -40); ctx.quadraticCurveTo(-100, 30, 0, 36); ctx.quadraticCurveTo(100, 30, 110, -40); ctx.closePath(); ctx.fill(); ctx.strokeStyle = '#2a2018'; ctx.lineWidth = 3; ctx.stroke();
    ctx.fillStyle = '#a8a090'; ellipse(ctx, 0, -40, 110, 20); ctx.fill(); ctx.stroke(); ctx.fillStyle = '#7a7060'; ellipse(ctx, 0, -38, 92, 13); ctx.fill(); ctx.restore(); }
function bdLancet(ctx, x, y, s, rot) { ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s); ctx.fillStyle = '#4a3020'; ctx.beginPath(); ctx.roundRect(-110, -9, 120, 18, 6); ctx.fill(); ctx.fillStyle = lg(ctx, 0, -10, 0, 10, [[0, '#e8eef4'], [1, '#7a8490']]); ctx.beginPath(); ctx.moveTo(10, -8); ctx.lineTo(90, 0); ctx.lineTo(10, 8); ctx.closePath(); ctx.fill(); ctx.restore(); }
