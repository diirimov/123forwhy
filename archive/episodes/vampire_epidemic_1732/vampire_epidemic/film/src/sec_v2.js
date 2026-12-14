// ============================================================================
// THE VAMPIRE EPIDEMIC — 1732 · V2 upgrade layer (loaded after the section files)
//   * the vampire is redesigned: a tall, elegant gothic silhouette with a flowing cloak, a gaunt
//     half-lit face and thin, subtly glowing eyes (the old bat-winged cartoon is retired)
//   * the grave hand gets real anatomy: tapered forearm, wrist, knuckles, three-jointed fingers, thumb, tendons
//   * new environments: a narrow village street, a candlelit church interior, a dark forest
//   * new opening (voice-over "In 1732, Europe believed vampires were real." from 0.00) and new shots
//     that replace repeated wide village views
// Function declarations here replace the older ones of the same name (classic scripts share one scope).
// ============================================================================
'use strict';
function replaceShot(a, b, fn, o = {}) {
    for (let i = SHOTS.length - 1; i >= 0; i--) if (SHOTS[i].a >= a - 1e-4 && SHOTS[i].a < b - 1e-4) SHOTS.splice(i, 1);
    shot(a, b, fn, o);
}
const MOON_COLD = { x: -0.5, warm: '#a8bcff', rim: '#c4d2ff', k: 0.95, cool: '#060a1c' };
const SKY_COLD = { red: 0, top: '#02030a', mid: '#0e1430', bot: '#2a3252' };
const SKY_DUSK = { red: 1, top: '#06040e', mid: '#1c1226', bot: '#4a2030' };

// ---------------------------------------------------------------- THE VAMPIRE (redesign)
// feet at (x, y); local height ~900 units; head centre at -820. o: spread 0..1 (hands lift the cloak),
// eyes 0..1, rim (edge light colour), face 0..1 (moonlit cheek/jaw), turn -1..1, wind 0..1
function gothicVampire(ctx, x, y, s, t, o = {}) {
    const sp = clamp(o.spread ?? 0), wind = o.wind ?? 0.6, c = o.col || '#050207', turn = o.turn ?? 0.15;
    const br = Math.sin(t * 1.3) * 4, sway = Math.sin(t * 0.9) * 0.012;
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.rotate(sway);
    const hy = -822 + br * 0.4;
    // hands: resting at the chest holding the cloak closed -> lifted out to the sides
    const hand = sd => [sd * lerp(sd < 0 ? 40 : 70, 330, easeInOut(sp, 2)), lerp(-560, -650, easeInOut(sp, 2)) + br + (sd > 0 ? 20 : 0)];
    const HL = hand(-1), HR = hand(1);
    const shL = [-96, -716 + br * 0.3], shR = [96, -716 + br * 0.3];
    // the cloak outline: shoulders -> (hands) -> wide hem that ripples in the wind
    const N = 30, hemW = lerp(300, 560, sp), bil = wind * (60 + 40 * Math.sin(t * 1.1));
    const hem = [];
    for (let i = 0; i <= N; i++) {
        const u = i / N, xx = lerp(-hemW, hemW, u) + bil * (0.4 + u * 0.6);
        const wave = Math.sin(u * 13 + t * 3.2) * 16 * wind + Math.sin(u * 29 - t * 4.1) * 7 * wind;
        const tat = (hash(i * 3.7) < 0.35 ? 26 + hash(i) * 40 : 0) * (0.6 + 0.4 * Math.sin(t * 2 + i));
        hem.push([xx, 8 + wave + tat - (Math.abs(u - 0.5) < 0.12 ? 0 : 0)]);
    }
    const edge = (A, B, bulge, k) => { const mx = (A[0] + B[0]) / 2 + bulge, my = (A[1] + B[1]) / 2; ctx.quadraticCurveTo(mx, my, B[0], B[1]); };
    const cloakPath = () => {
        ctx.beginPath(); ctx.moveTo(shL[0], shL[1]);
        if (sp > 0.02) { edge(shL, HL, -60 * sp, 0); edge(HL, hem[0], -90 * sp - bil * 0.3); }
        else { edge(shL, hem[0], -70 - bil * 0.2); }
        for (let i = 1; i < hem.length; i++) ctx.lineTo(hem[i][0], hem[i][1]);
        if (sp > 0.02) { edge(hem[N], HR, 90 * sp + bil * 0.5); edge(HR, shR, 60 * sp); }
        else { edge(hem[N], shR, 90 + bil * 0.7); }
        ctx.closePath();
    };
    // cast shadow / mist pooling at the hem
    if (o.ground !== false) { ctx.save(); ctx.scale(1, 0.18); glow(ctx, 0, 40, hemW * 1.5, '#000000', 0.0); ctx.restore(); }
    // cloak body
    cloakPath(); const cg = ctx.createLinearGradient(0, -760, 0, 40); cg.addColorStop(0, c); cg.addColorStop(1, '#0c0410'); ctx.fillStyle = cg; ctx.fill();
    // crimson lining shows when the cloak opens
    if (sp > 0.04) {
        ctx.save(); cloakPath(); ctx.clip();
        const lg = ctx.createRadialGradient(0, -520, 40, 0, -420, 700 + 200 * sp);
        lg.addColorStop(0, col('#5a0612', 0.85 * sp)); lg.addColorStop(0.55, col('#2a020a', 0.6 * sp)); lg.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = lg; ctx.fillRect(-900, -1000, 1800, 1100);
        // the body stands in the opening, darker than the lining
        ctx.fillStyle = c; ctx.beginPath(); ctx.moveTo(-90, -700); ctx.lineTo(90, -700); ctx.lineTo(70 + bil * 0.15, 20); ctx.lineTo(-70 + bil * 0.1, 20); ctx.closePath(); ctx.fill();
        ctx.restore();
    }
    // long cloth folds that sway (lighter hairlines in the black)
    ctx.save(); cloakPath(); ctx.clip(); ctx.lineCap = 'round';
    for (let i = 0; i < 9; i++) {
        const u = (i + 0.5) / 9, x0 = lerp(-70, 70, u), x1 = lerp(-hemW, hemW, u) * 0.92 + bil * (0.4 + u * 0.6), w2 = Math.sin(t * 1.6 + i) * 18 * wind;
        ctx.strokeStyle = `rgba(${o.foldCol || '70,30,50'},${0.28 + 0.12 * hash(i)})`; ctx.lineWidth = 3 + hash(i * 2) * 4;
        ctx.beginPath(); ctx.moveTo(x0, -640); ctx.bezierCurveTo(x0 + w2, -420, x1 - w2, -200, x1, 10); ctx.stroke();
    }
    ctx.restore();
    if (o.rim) { ctx.save(); cloakPath(); ctx.strokeStyle = o.rim; ctx.lineWidth = 3.5 / s; ctx.stroke(); ctx.restore(); }
    // tall standing collar, slightly flared, behind the head
    ctx.fillStyle = c; ctx.beginPath(); ctx.moveTo(-104, -700); ctx.quadraticCurveTo(-118, -790, -86, -846); ctx.quadraticCurveTo(-70, -800, -48, -770); ctx.lineTo(48, -770); ctx.quadraticCurveTo(70, -800, 86, -846); ctx.quadraticCurveTo(118, -790, 104, -700); ctx.closePath(); ctx.fill();
    if (o.rim) { ctx.strokeStyle = o.rim; ctx.lineWidth = 3 / s; ctx.beginPath(); ctx.moveTo(104, -700); ctx.quadraticCurveTo(118, -790, 86, -846); ctx.stroke(); }
    // neck + head: narrow skull, hollow cheeks, hair swept straight back to the nape
    ctx.fillStyle = c; ctx.fillRect(-24, hy + 40, 48, 90);
    const hx = turn * 10;
    const head = () => { ctx.beginPath(); ctx.moveTo(hx, hy + 70); ctx.bezierCurveTo(hx - 30, hy + 68, hx - 44, hy + 20, hx - 46, hy - 14); ctx.bezierCurveTo(hx - 48, hy - 60, hx - 26, hy - 82, hx + 2, hy - 84);
        ctx.bezierCurveTo(hx + 32, hy - 84, hx + 50, hy - 60, hx + 48, hy - 16); ctx.bezierCurveTo(hx + 46, hy + 20, hx + 32, hy + 68, hx, hy + 70); ctx.closePath(); };
    head(); ctx.fill();
    // swept-back hair, ending in a point behind the collar
    ctx.beginPath(); ctx.moveTo(hx - 46, hy - 20); ctx.quadraticCurveTo(hx - 50, hy - 90, hx + 4, hy - 92); ctx.quadraticCurveTo(hx + 56, hy - 88, hx + 52, hy - 20);
    ctx.quadraticCurveTo(hx + 20, hy - 70, hx + 2, hy - 64); ctx.lineTo(hx - 2, hy - 54); ctx.quadraticCurveTo(hx - 22, hy - 68, hx - 46, hy - 20); ctx.fill();
    // moonlit planes of the face: a pale wedge on the lit side (cheekbone, jaw, brow), the rest stays in shadow
    const fk = (o.face ?? 0.55) * 0.75;
    if (fk > 0) {
        ctx.save(); head(); ctx.clip();
        const fg = ctx.createLinearGradient(hx + 60, 0, hx - 20, 0); fg.addColorStop(0, col(o.skin || '#cfc6d8', 0.9 * fk)); fg.addColorStop(0.55, col(o.skin || '#cfc6d8', 0.25 * fk)); fg.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = fg; ctx.beginPath(); ctx.moveTo(hx + 4, hy - 60); ctx.quadraticCurveTo(hx + 52, hy - 50, hx + 46, hy + 6); ctx.quadraticCurveTo(hx + 34, hy + 52, hx + 4, hy + 68); ctx.quadraticCurveTo(hx + 18, hy + 30, hx + 10, hy + 4); ctx.closePath(); ctx.fill();
        // hollow under the cheekbone, deep eye socket, thin mouth line
        ctx.fillStyle = `rgba(0,0,0,${0.55 * fk})`; ctx.beginPath(); ctx.ellipse(hx + 28, hy + 22, 14, 22, -0.3, 0, TAU); ctx.fill();
        ctx.beginPath(); ctx.ellipse(hx + 22, hy - 16, 16, 9, 0, 0, TAU); ctx.fill();
        ctx.strokeStyle = `rgba(0,0,0,${0.7 * fk})`; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(hx + 2, hy + 40); ctx.quadraticCurveTo(hx + 16, hy + 44, hx + 30, hy + 38); ctx.stroke();
        ctx.restore();
        ctx.strokeStyle = col(o.skin || '#cfc6d8', 0.55 * fk); ctx.lineWidth = 2.5 / s; ctx.beginPath(); ctx.moveTo(hx + 48, hy - 16); ctx.bezierCurveTo(hx + 46, hy + 20, hx + 32, hy + 68, hx, hy + 70); ctx.stroke();
    }
    // eyes: thin almond slits with a soft ember glow (not cartoon discs)
    const e = o.eyes ?? 0;
    if (e > 0) {
        [[-18, -16], [22, -16]].forEach(([ex, ey], i) => {
            const X = hx + ex, Y = hy + ey;
            glow(ctx, X, Y, 70 * (0.6 + 0.4 * e), '#ff2a14', 0.45 * e); glow(ctx, X, Y, 18, '#ffc89a', 0.6 * e);
            ctx.fillStyle = `rgba(255,170,120,${0.95 * e})`; ctx.beginPath(); ctx.moveTo(X - 13, Y + 1); ctx.quadraticCurveTo(X, Y - 6 * e, X + 13, Y - 2); ctx.quadraticCurveTo(X, Y + 4, X - 13, Y + 1); ctx.fill();
        });
    }
    // hands: long pale fingers holding the cloak edge
    const drawHand = (H, sd) => {
        ctx.save(); ctx.translate(H[0], H[1]); ctx.rotate(sd * lerp(0.5, -0.6, sp));
        const sk = o.handCol || '#b8b0c4';
        ctx.fillStyle = sk; ctx.strokeStyle = 'rgba(0,0,0,0.85)'; ctx.lineWidth = 3;
        ctx.beginPath(); ctx.ellipse(0, 0, 18, 24, 0, 0, TAU); ctx.fill(); ctx.stroke();
        for (let i = 0; i < 4; i++) {
            const a = -Math.PI / 2 + (i - 1.5) * 0.2 * sd, L = [54, 64, 60, 46][i], cu = 0.35 + 0.15 * Math.sin(t * 1.4 + i);
            ctx.save(); ctx.translate((i - 1.5) * 9, -16); ctx.rotate(a + Math.PI / 2);
            ctx.lineCap = 'round'; ctx.lineWidth = 10; ctx.strokeStyle = 'rgba(0,0,0,0.85)';
            const p1 = [0, -L * 0.5], p2 = [Math.sin(cu) * L * 0.3 * sd, -L * 0.5 - Math.cos(cu) * L * 0.5];
            ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(p1[0], p1[1]); ctx.lineTo(p2[0], p2[1]); ctx.stroke();
            ctx.lineWidth = 6.5; ctx.strokeStyle = sk; ctx.stroke();
            ctx.fillStyle = '#1a1014'; ctx.beginPath(); ctx.arc(p2[0], p2[1], 3.2, 0, TAU); ctx.fill();
            ctx.restore();
        }
        ctx.restore();
        // the sleeve over the wrist
        ctx.fillStyle = c; ctx.beginPath(); ctx.ellipse(H[0] - sd * 10, H[1] + 22, 30, 22, sd * 0.4, 0, TAU); ctx.fill();
    };
    if (o.hands !== false) { drawHand(HR, 1); if (sp > 0.15) drawHand(HL, -1); }
    ctx.restore();
}
// the old giant now uses the new design (same feet anchor / head height)
function vampireGiant(ctx, x, y, s, t, o = {}) {
    gothicVampire(ctx, x, y, s, t, { spread: (o.spread ?? 1) * 0.85, eyes: o.eyes ?? 0, rim: o.rim || 'rgba(255,120,100,0.55)', face: Math.min(0.6, Math.max(0.35, o.face ?? 0.45)), wind: 0.8, turn: 0.1 });
}

// ---------------------------------------------------------------- the grave hand (anatomy)
function graveHand(ctx, x, y, s, t, rise = 1, o = {}) {
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    ctx.save(); ctx.beginPath(); ctx.rect(-500, -1300, 1000, 1300); ctx.clip();
    const up = easeOut(rise, 3) * 440, sway = Math.sin(t * 6.5) * 0.035 + (o.shake || 0) * fbm(t * 30, 4) * 0.1;
    ctx.translate(0, 70 - up); ctx.rotate(-0.1 + sway);
    const skin = o.skin || '#b4bcb0', shade = '#7c8678', INKH = '#0c080a';
    // forearm: tapered, slight muscle bulge near the elbow, narrow wrist
    const arm = () => { ctx.beginPath(); ctx.moveTo(-46, 30); ctx.bezierCurveTo(-54, -80, -40, -170, -30, -250); ctx.lineTo(30, -252); ctx.bezierCurveTo(42, -170, 58, -70, 50, 30); ctx.closePath(); };
    arm(); ctx.fillStyle = skin; ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = INKH; ctx.stroke();
    ctx.save(); arm(); ctx.clip(); const ag = ctx.createLinearGradient(-50, 0, 50, 0); ag.addColorStop(0, 'rgba(20,30,30,0.45)'); ag.addColorStop(0.45, 'rgba(0,0,0,0)'); ag.addColorStop(1, 'rgba(255,200,180,0.12)'); ctx.fillStyle = ag; ctx.fillRect(-60, -260, 120, 300);
    ctx.strokeStyle = 'rgba(70,80,120,0.45)'; ctx.lineWidth = 2.2; ctx.beginPath(); ctx.moveTo(-10, 0); ctx.bezierCurveTo(-18, -90, -4, -160, -10, -240); ctx.moveTo(14, -30); ctx.bezierCurveTo(20, -120, 6, -170, 12, -236); ctx.moveTo(-10, -120); ctx.lineTo(6, -150); ctx.stroke();
    ctx.restore();
    // torn shroud sleeve, frayed
    ctx.fillStyle = '#6e685a'; ctx.beginPath(); ctx.moveTo(-62, 40); ctx.lineTo(-58, -60);
    for (let i = 0; i <= 8; i++) { const xx = lerp(-58, 62, i / 8); ctx.lineTo(xx, -60 - (i % 2 ? 36 + hash(i) * 30 : 6) + Math.sin(t * 5 + i) * 4); }
    ctx.lineTo(66, 40); ctx.closePath(); ctx.fill(); ctx.strokeStyle = INKH; ctx.lineWidth = 4; ctx.stroke();
    ctx.strokeStyle = 'rgba(20,16,12,0.45)'; ctx.lineWidth = 2; for (let i = -3; i <= 3; i++) { ctx.beginPath(); ctx.moveTo(i * 16, 36); ctx.lineTo(i * 14 + 4, -50); ctx.stroke(); }
    // hand
    const g = o.grab ?? (0.5 + 0.5 * Math.sin(t * 3));
    ctx.translate(0, -250);
    // palm (back of the hand facing us): trapezoid with knuckle bumps
    const palm = () => { ctx.beginPath(); ctx.moveTo(-32, 6); ctx.bezierCurveTo(-46, -20, -52, -60, -50, -92); ctx.quadraticCurveTo(-28, -106, 0, -108); ctx.quadraticCurveTo(30, -106, 50, -94); ctx.bezierCurveTo(54, -60, 46, -20, 32, 6); ctx.closePath(); };
    // fingers first (behind the knuckles): index, middle, ring, little — three phalanges each
    const F = [[-38, -96, -0.22, 74], [-12, -106, -0.05, 84], [14, -104, 0.1, 80], [38, -92, 0.28, 62]];
    F.forEach(([fx, fy, a, L], i) => {
        const cu = g * (0.55 + 0.1 * i) + Math.sin(t * 4 + i) * 0.05;
        const seg = [L * 0.42, L * 0.32, L * 0.26];
        let px = fx, py = fy, ang = -Math.PI / 2 + a;
        const pts = [[px, py]];
        seg.forEach((ln, k) => { ang += cu * (k === 0 ? 0.6 : 0.9); px += Math.cos(ang) * ln; py += Math.sin(ang) * ln; pts.push([px, py]); });
        const wd = [22, 19, 16, 13];
        ctx.lineCap = 'round'; ctx.lineJoin = 'round';
        for (let k = 0; k < 3; k++) { ctx.strokeStyle = INKH; ctx.lineWidth = wd[k] + 6; ctx.beginPath(); ctx.moveTo(...pts[k]); ctx.lineTo(...pts[k + 1]); ctx.stroke(); }
        for (let k = 0; k < 3; k++) { ctx.strokeStyle = skin; ctx.lineWidth = wd[k]; ctx.beginPath(); ctx.moveTo(...pts[k]); ctx.lineTo(...pts[k + 1]); ctx.stroke(); }
        // joint creases
        ctx.strokeStyle = 'rgba(40,40,40,0.55)'; ctx.lineWidth = 2;
        for (let k = 1; k < 3; k++) { const [jx, jy] = pts[k], na = Math.atan2(pts[k + 1][1] - jy, pts[k + 1][0] - jx) + Math.PI / 2; ctx.beginPath(); ctx.moveTo(jx + Math.cos(na) * wd[k] * 0.35, jy + Math.sin(na) * wd[k] * 0.35); ctx.lineTo(jx - Math.cos(na) * wd[k] * 0.35, jy - Math.sin(na) * wd[k] * 0.35); ctx.stroke(); }
        // long dark nail
        const [tx, ty] = pts[3], ta = Math.atan2(ty - pts[2][1], tx - pts[2][0]);
        ctx.save(); ctx.translate(tx, ty); ctx.rotate(ta); ctx.fillStyle = '#2e2620'; ctx.strokeStyle = INKH; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(-6, -6); ctx.quadraticCurveTo(14, -6, 24, 2); ctx.quadraticCurveTo(10, 6, -6, 6); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.restore();
    });
    palm(); ctx.fillStyle = skin; ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = INKH; ctx.stroke();
    ctx.save(); palm(); ctx.clip();
    ctx.fillStyle = 'rgba(40,50,46,0.25)'; ctx.fillRect(-60, -40, 120, 60);
    // tendons fanning to the knuckles + knuckle highlights
    ctx.strokeStyle = 'rgba(60,70,64,0.55)'; ctx.lineWidth = 3; F.forEach(([fx, fy]) => { ctx.beginPath(); ctx.moveTo(fx * 0.3, 0); ctx.quadraticCurveTo(fx * 0.7, -50, fx, fy + 10); ctx.stroke(); });
    F.forEach(([fx, fy]) => { glow(ctx, fx, fy + 6, 14, '#ffffff', 0.25); });
    ctx.restore();
    // thumb: from the side of the palm, two segments, bends in with the grab
    { const tc = g * 0.8; let px = -40, py = -30, ang = -2.2 + tc * 0.3; const pts = [[px, py]];
        [38, 30].forEach((ln, k) => { ang += tc * (k ? 0.9 : 0.5); px += Math.cos(ang) * ln; py += Math.sin(ang) * ln; pts.push([px, py]); });
        ctx.lineCap = 'round'; [[28, INKH], [22, skin]].forEach(([w, c2]) => { ctx.strokeStyle = c2; ctx.lineWidth = w; ctx.beginPath(); ctx.moveTo(...pts[0]); ctx.lineTo(...pts[1]); ctx.lineTo(...pts[2]); ctx.stroke(); });
        ctx.fillStyle = '#2e2620'; ctx.beginPath(); ctx.arc(pts[2][0], pts[2][1], 6, 0, TAU); ctx.fill(); }
    // soil caked on the skin
    for (let i = 0; i < 18; i++) { ctx.fillStyle = `rgba(${30 + hash(i) * 20},${18 + hash(i) * 10},12,${0.6 + hash(i * 2) * 0.3})`; ellipse(ctx, (hash(i) - 0.5) * 80, -90 + hash(i * 3) * 330, 3 + hash(i * 5) * 7, 2 + hash(i * 7) * 5, hash(i)); ctx.fill(); }
    ctx.restore();
    ctx.restore();
}
// flying clods of earth with weight (bigger, spinning chunks + fine spray)
function clods(ctx, t, te, x, y, k = 1, seed = 3, n = 26) {
    const dt = t - te; if (dt < 0 || dt > 1.6) return;
    const r = rngFrom(seed);
    for (let i = 0; i < n; i++) {
        const a = -Math.PI / 2 + (r() - 0.5) * 2.4, v = (700 + r() * 1400) * k, sz = (10 + r() * 34) * k, sp = (r() - 0.5) * 14;
        const px = x + Math.cos(a) * v * dt, py = y + Math.sin(a) * v * dt + 2200 * dt * dt;
        ctx.save(); ctx.translate(px, py); ctx.rotate(sp * dt + r() * 6); ctx.fillStyle = r() < 0.5 ? '#2a1610' : '#3a2218';
        ctx.beginPath(); for (let j = 0; j < 7; j++) { const aa = j / 7 * TAU, rr = sz * (0.6 + 0.4 * hash(i * 9 + j)); ctx.lineTo(Math.cos(aa) * rr, Math.sin(aa) * rr * 0.8); } ctx.closePath(); ctx.fill();
        ctx.strokeStyle = 'rgba(255,120,90,0.25)'; ctx.lineWidth = 2; ctx.stroke(); ctx.restore();
    }
}

// ---------------------------------------------------------------- NARROW STREET (one-point perspective)
// o: vx, vy vanishing point; base ground line at the near edge; lamps; shut(i) per window; sky
function narrowStreet(ctx, t, o = {}) {
    const vx = o.vx ?? 540, vy = o.vy ?? 900;
    const near = o.near ?? 1, sky = o.sky || SKY_COLD;
    // sky strip between the roofs, a small cold moon (not the giant red one)
    vSky(ctx, t, Object.assign({}, sky, { stars: 0.6, moon: o.moon === false ? null : (o.moon || { x: vx + 120, y: vy - 560, r: 70, glow: 0.7 }), clouds: [[2, vx - 200, vy - 620, 0.5, 8, 0.7], [5, vx + 300, vy - 420, 0.4, -6, 0.6]] }));
    // far end: the church tower closing the street
    church(ctx, vx, vy + 40, 0.42, t, { red: sky.red, col: '#0a0710', rim: sky.red ? RIM_RED : RIM_BLUE, lit: 0.7 });
    // ground: cobbles converging
    ctx.fillStyle = vgrad(ctx, vy, H + 200, [[0, '#0e0a10'], [1, '#1c1418']]); ctx.beginPath(); ctx.moveTo(vx - 40, vy + 40); ctx.lineTo(vx + 40, vy + 40); ctx.lineTo(W + 600, H + 300); ctx.lineTo(-600, H + 300); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = 'rgba(0,0,0,0.45)'; ctx.lineWidth = 2;
    for (let i = 1; i < 16; i++) { const yy = vy + 40 + Math.pow(i / 15, 2.2) * (H - vy + 200); const hw = 40 + (yy - vy) * 1.05; ctx.beginPath(); ctx.moveTo(vx - hw, yy); ctx.lineTo(vx + hw, yy); ctx.stroke(); }
    for (let i = -8; i <= 8; i++) { ctx.beginPath(); ctx.moveTo(vx + i * 5, vy + 40); ctx.lineTo(vx + i * 140, H + 300); ctx.stroke(); }
    // puddle reflections of the windows
    glow(ctx, vx - 40, vy + 420, 120, sky.red ? '#ff6a40' : '#8aa0ff', 0.12);
    // facades on each side: a run of houses receding, each a timber-framed plaster wall in perspective
    const side = sd => {
        const n = 6;
        for (let i = n - 1; i >= 0; i--) {
            const u0 = i / n, u1 = (i + 1) / n;
            const d0 = Math.pow(u0, 1.6), d1 = Math.pow(u1, 1.6);   // 0 = far, 1 = near
            const X = d => vx + sd * (60 + d * 980 * near), Yt = d => vy - 260 - d * 1500, Yb = d => vy + 40 + d * (H - vy + 260);
            const a = [X(d0), Yt(d0)], b = [X(d1), Yt(d1)], c2 = [X(d1), Yb(d1)], dd = [X(d0), Yb(d0)];
            const r = rngFrom(i * 31 + (sd > 0 ? 7 : 3) + (o.seed || 0));
            const pl = o.plaster || (sky.red ? ['#3a2632', '#32222c', '#40303a'] : ['#2e3448', '#283044', '#363c52'])[i % 3];
            ctx.fillStyle = pl; poly(ctx, [a, b, c2, dd]); ctx.fill();
            // shading: darker deeper in the street + soot
            ctx.fillStyle = `rgba(0,0,0,${0.42 - d1 * 0.38})`; poly(ctx, [a, b, c2, dd]); ctx.fill();
            // timber frame
            ctx.strokeStyle = '#0c0808'; ctx.lineWidth = 3 + d1 * 14;
            ctx.beginPath(); ctx.moveTo(...a); ctx.lineTo(...dd); ctx.moveTo(...b); ctx.lineTo(...c2);
            const mid = k => [lerp(a[0], b[0], k), lerp(lerp(a[1], dd[1], 0.45), lerp(b[1], c2[1], 0.45), k)];
            ctx.moveTo(...mid(0)); ctx.lineTo(...mid(1));
            ctx.moveTo(dd[0], lerp(a[1], dd[1], 0.45)); ctx.lineTo(lerp(b[0], a[0], 0.5), lerp(b[1], c2[1], 0.1)); ctx.stroke();
            // window (lit or dark) with shutters
            const wu = 0.5, wx = lerp(a[0], b[0], wu), wt = lerp(lerp(a[1], dd[1], 0.18), lerp(b[1], c2[1], 0.18), wu), wb = lerp(lerp(a[1], dd[1], 0.38), lerp(b[1], c2[1], 0.38), wu);
            const ww = Math.abs(b[0] - a[0]) * 0.32, lit = (o.lit ? o.lit(i, sd) : (r() < 0.65 ? 1 : 0)), shut = o.shut ? o.shut(i, sd) : 0;
            const fk = lit * (0.8 + 0.2 * fbm(t * 3 + i, i + sd));
            ctx.fillStyle = fk > 0.05 ? col(mix('#b8501a', '#ffd690', fk * (1 - shut)), 1) : '#06070e'; ctx.fillRect(wx - ww / 2, wt, ww, wb - wt);
            if (fk * (1 - shut) > 0.05) glow(ctx, wx, (wt + wb) / 2, ww * 2.4, '#ff9a40', 0.35 * fk * (1 - shut));
            ctx.strokeStyle = '#0c0808'; ctx.lineWidth = 2 + d1 * 6; ctx.strokeRect(wx - ww / 2, wt, ww, wb - wt);
            ctx.fillStyle = '#2a1a10'; const sw = ww / 2 * shut; ctx.fillRect(wx - ww / 2, wt, sw, wb - wt); ctx.fillRect(wx + ww / 2 - sw, wt, sw, wb - wt);
            if (shut > 0.05) { ctx.strokeStyle = '#0a0604'; ctx.lineWidth = 2; ctx.strokeRect(wx - ww / 2, wt, sw, wb - wt); ctx.strokeRect(wx + ww / 2 - sw, wt, sw, wb - wt); }
            // door with a chalked cross / garlic on some houses
            const du0 = sd > 0 ? 0.12 : 0.62, du1 = du0 + 0.24, dx0 = lerp(a[0], b[0], du0), dx1 = lerp(a[0], b[0], du1);
            const yb0 = lerp(dd[1], c2[1], du0), yb1 = lerp(dd[1], c2[1], du1), dh = (yb1 - lerp(a[1], b[1], du1)) * 0.36;
            ctx.fillStyle = '#140c08'; poly(ctx, [[dx0, yb0 - dh * (yb0 - vy) / (yb1 - vy + 1e-3)], [dx1, yb1 - dh], [dx1, yb1], [dx0, yb0]]); ctx.fill();
            if (o.marks && (i + (sd > 0 ? 1 : 0)) % 2 === 0) { const mx2 = (dx0 + dx1) / 2, my2 = (yb0 + yb1) / 2 - dh * 0.6, ms = Math.abs(dx1 - dx0) * 0.18;
                ctx.strokeStyle = 'rgba(236,228,210,0.85)'; ctx.lineWidth = Math.max(2, ms * 0.25); ctx.beginPath(); ctx.moveTo(mx2, my2 - ms); ctx.lineTo(mx2, my2 + ms); ctx.moveTo(mx2 - ms * 0.6, my2 - ms * 0.3); ctx.lineTo(mx2 + ms * 0.6, my2 - ms * 0.3); ctx.stroke(); }
            // overhanging eave
            ctx.fillStyle = '#0a0607'; poly(ctx, [[a[0], a[1]], [b[0], b[1]], [b[0] + sd * 40 * d1, b[1] - 40 - 60 * d1], [a[0] + sd * 20 * d0, a[1] - 20 - 30 * d0]]); ctx.fill();
        }
    };
    side(-1); side(1);
    // hanging lanterns on brackets
    (o.lamps || [[0.35, -1], [0.62, 1]]).forEach(([d, sd], j) => {
        const lx = vx + sd * (60 + d * 980 * near) - sd * 60 * d, ly = vy - 100 - d * 600, sc = 0.4 + d;
        ctx.strokeStyle = '#0a0606'; ctx.lineWidth = 4 * sc; ctx.beginPath(); ctx.moveTo(lx + sd * 60 * sc, ly - 60 * sc); ctx.lineTo(lx, ly - 60 * sc); ctx.lineTo(lx, ly - 20 * sc); ctx.stroke();
        const sw2 = Math.sin(t * 2 + j) * 6 * sc;
        ctx.fillStyle = '#1a120a'; ctx.fillRect(lx - 16 * sc + sw2, ly - 20 * sc, 32 * sc, 44 * sc);
        ctx.fillStyle = `rgba(255,200,120,${0.9 * flick(t, j + 3)})`; ctx.fillRect(lx - 11 * sc + sw2, ly - 14 * sc, 22 * sc, 32 * sc);
        glow(ctx, lx + sw2, ly, 260 * sc, '#ffa040', 0.4 * flick(t, j + 3));
        lightPool(ctx, lx, Math.min(H + 100, vy + 40 + d * (H - vy + 260) * 0.95), 420 * sc, '#ff9a40', 0.18);
    });
    // garlic braids hanging from eaves
    (o.garlic || []).forEach(([gx, gy, sc]) => { ctx.strokeStyle = '#c8bca0'; ctx.lineWidth = 3 * sc; ctx.beginPath(); ctx.moveTo(gx, gy); ctx.lineTo(gx + Math.sin(t * 1.5 + gx) * 6, gy + 150 * sc); ctx.stroke();
        for (let i = 0; i < 7; i++) { ctx.fillStyle = i % 2 ? '#efe8d4' : '#ddd4bc'; ellipse(ctx, gx + Math.sin(t * 1.5 + gx) * 6 * i / 7 + (i % 2 ? 8 : -8) * sc, gy + 20 * sc + i * 19 * sc, 12 * sc, 14 * sc); ctx.fill(); ctx.strokeStyle = 'rgba(0,0,0,0.5)'; ctx.lineWidth = 1.5; ctx.stroke(); } });
    fogLayer(ctx, t, vy + 140, 260, sky.red ? '#5a2a3a' : '#3a4a6a', 0.45, 20, 6, 1.2);
}

// ---------------------------------------------------------------- CHURCH INTERIOR (candles, icons, cold windows)
function churchInterior(ctx, t, o = {}) {
    const vx = o.vx ?? 540, vy = o.vy ?? 980;
    fill(ctx, '#07050a');
    // vault + walls in perspective
    ctx.fillStyle = vgrad(ctx, -400, vy, [[0, '#0a0810'], [1, '#1e1620']]); ctx.fillRect(-600, -600, W + 1200, vy + 600);
    // iconostasis at the far end: gold panels with icon silhouettes, glowing
    const iw = 520, ih = 520;
    ctx.fillStyle = '#2a1a0c'; ctx.fillRect(vx - iw / 2, vy - ih, iw, ih);
    for (let r2 = 0; r2 < 2; r2++) for (let c2 = 0; c2 < 5; c2++) {
        const x0 = vx - iw / 2 + 14 + c2 * (iw - 28) / 5, y0 = vy - ih + 18 + r2 * 220, w0 = (iw - 28) / 5 - 12, h0 = 190;
        ctx.fillStyle = '#8a6420'; ctx.fillRect(x0, y0, w0, h0); ctx.fillStyle = '#c89a3a'; ctx.fillRect(x0 + 6, y0 + 6, w0 - 12, h0 - 12);
        ctx.fillStyle = '#5a2a14'; ellipse(ctx, x0 + w0 / 2, y0 + 60, 18, 22); ctx.fill(); ctx.fillStyle = '#e8c870'; ctx.beginPath(); ctx.arc(x0 + w0 / 2, y0 + 58, 30, 0, TAU); ctx.globalAlpha = 0.35; ctx.fill(); ctx.globalAlpha = 1;
        ctx.fillStyle = r2 ? '#3a1a2a' : '#1a2a4a'; ctx.beginPath(); ctx.moveTo(x0 + w0 / 2 - 30, y0 + h0 - 10); ctx.lineTo(x0 + w0 / 2 - 16, y0 + 84); ctx.lineTo(x0 + w0 / 2 + 16, y0 + 84); ctx.lineTo(x0 + w0 / 2 + 30, y0 + h0 - 10); ctx.closePath(); ctx.fill();
    }
    ctx.fillStyle = '#100804'; ctx.fillRect(vx - 60, vy - 260, 120, 260); glow(ctx, vx, vy - 300, 520, '#ffb040', 0.28 * flick(t, 2));
    // side walls converging, with tall arched windows letting in cold moonlight
    [-1, 1].forEach(sd => {
        ctx.fillStyle = '#120e16'; poly(ctx, [[vx + sd * iw / 2, vy - ih - 200], [vx + sd * 1400, -700], [vx + sd * 1400, H + 400], [vx + sd * iw / 2, vy]]); ctx.fill();
        for (let k = 0; k < 3; k++) {
            const d = 0.25 + k * 0.3, x = vx + sd * (iw / 2 + d * 620), yT = vy - ih - 80 - d * 520, wh = 260 + d * 520, ww = 60 + d * 110;
            ctx.save(); archPath(ctx, x, yT + wh, ww, wh); ctx.fillStyle = '#5a72b8'; ctx.fill(); ctx.strokeStyle = '#06040a'; ctx.lineWidth = 6 + d * 8; ctx.stroke();
            ctx.strokeStyle = '#1a1a30'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(x, yT + wh * 0.15); ctx.lineTo(x, yT + wh); ctx.moveTo(x - ww / 2, yT + wh * 0.55); ctx.lineTo(x + ww / 2, yT + wh * 0.55); ctx.stroke(); ctx.restore();
            // moon shaft falling across the nave
            ctx.save(); ctx.globalCompositeOperation = 'lighter'; const g2 = ctx.createLinearGradient(x, yT + wh / 2, vx - sd * 200, vy + 700);
            g2.addColorStop(0, `rgba(120,150,255,${0.16 * (o.moonK ?? 1)})`); g2.addColorStop(1, 'rgba(120,150,255,0)');
            ctx.fillStyle = g2; ctx.beginPath(); ctx.moveTo(x - ww / 2, yT + wh * 0.3); ctx.lineTo(x + ww / 2, yT + wh); ctx.lineTo(vx - sd * 100 + ww, vy + 900); ctx.lineTo(vx - sd * 300 - ww, vy + 800); ctx.closePath(); ctx.fill(); ctx.restore();
        }
        // columns marching in
        for (let k = 0; k < 3; k++) { const d = 0.15 + k * 0.36, x = vx + sd * (iw / 2 + 40 + d * 820), w2 = 30 + d * 120;
            ctx.fillStyle = vgrad(ctx, -600, H, [[0, '#0e0a12'], [1, '#221a20']]); ctx.fillRect(x - w2 / 2, -800, w2, vy + 60 + d * 900 + 800);
            ctx.fillStyle = 'rgba(255,170,90,0.08)'; ctx.fillRect(x - sd * w2 / 2 - (sd > 0 ? 0 : -w2 * 0.3) - w2 * 0.15, -800, w2 * 0.3, vy + 60 + d * 900 + 800); }
    });
    // floor: stone slabs in perspective
    ctx.fillStyle = vgrad(ctx, vy, H + 300, [[0, '#1a1418'], [1, '#2a2024']]); ctx.beginPath(); ctx.moveTo(vx - iw / 2, vy); ctx.lineTo(vx + iw / 2, vy); ctx.lineTo(W + 900, H + 400); ctx.lineTo(-900, H + 400); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = 'rgba(0,0,0,0.4)'; ctx.lineWidth = 2; for (let i = 1; i < 10; i++) { const yy = vy + Math.pow(i / 9, 2) * (H - vy + 300); ctx.beginPath(); ctx.moveTo(-200, yy); ctx.lineTo(W + 200, yy); ctx.stroke(); }
    for (let i = -6; i <= 6; i++) { ctx.beginPath(); ctx.moveTo(vx + i * iw / 12, vy); ctx.lineTo(vx + i * 260, H + 400); ctx.stroke(); }
    // candle stands (tetrapod of thin candles) before the icons
    [[vx - 220, vy + 40, 0.7], [vx + 230, vy + 50, 0.75]].forEach(([x, y, sc], j) => {
        ctx.fillStyle = '#5a3a12'; ctx.fillRect(x - 6 * sc, y - 220 * sc, 12 * sc, 220 * sc); ctx.fillStyle = '#8a6420'; ctx.fillRect(x - 70 * sc, y - 230 * sc, 140 * sc, 14 * sc);
        for (let i = 0; i < 9; i++) { const cx = x - 60 * sc + i * 15 * sc, ch = (40 + hash(i + j * 9) * 50) * sc; ctx.fillStyle = '#e8d8a8'; ctx.fillRect(cx - 2.5 * sc, y - 230 * sc - ch, 5 * sc, ch);
            const fl = flick(t, i + j * 9); glow(ctx, cx, y - 236 * sc - ch, 26 * sc, '#ffd080', 0.7 * fl); ctx.fillStyle = `rgba(255,220,140,${fl})`; ellipse(ctx, cx, y - 238 * sc - ch, 3 * sc, 8 * sc); ctx.fill(); }
        glow(ctx, x, y - 280 * sc, 380 * sc, '#ff9a40', 0.3 * flick(t, j));
    });
    // chandelier (horos) hanging in the nave
    if (o.chandelier !== false) { const cx = vx + 40, cy = vy - 420 + Math.sin(t * 0.8) * 6;
        ctx.strokeStyle = '#1a1008'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(cx, -600); ctx.lineTo(cx, cy); ctx.stroke();
        ctx.strokeStyle = '#8a6420'; ctx.lineWidth = 6; ctx.beginPath(); ctx.ellipse(cx, cy, 220, 40, 0, 0, TAU); ctx.stroke();
        for (let i = 0; i < 12; i++) { const a = i / 12 * TAU, px = cx + Math.cos(a) * 220, py = cy + Math.sin(a) * 40; ctx.fillStyle = '#e8d8a8'; ctx.fillRect(px - 3, py - 30, 6, 30); glow(ctx, px, py - 36, 30, '#ffd080', 0.6 * flick(t, i + 40)); }
        glow(ctx, cx, cy - 20, 420, '#ff9a40', 0.18); }
    incense(ctx, vx, vy - 40, t, 0.25, 4, 700, '200,180,170');
}

// ---------------------------------------------------------------- DARK FOREST (cold moonlight, fog, layered trunks)
function darkForest(ctx, t, o = {}) {
    const k = o.cold ?? 1;
    vSky(ctx, t, Object.assign({}, SKY_COLD, { stars: 0.4, moon: { x: o.moonX ?? 760, y: 300, r: 90, glow: 0.9 } }));
    const layerTrees = (n, y, h0, w0, c, seed, a = 1) => { const r = rngFrom(seed);
        for (let i = 0; i < n; i++) { const x = -200 + (i + r() * 0.6) * (W + 400) / n, w = w0 * (0.7 + r() * 0.6), lean = (r() - 0.5) * 0.08;
            ctx.save(); ctx.globalAlpha = a; ctx.translate(x, y); ctx.rotate(lean); ctx.fillStyle = c;
            ctx.beginPath(); ctx.moveTo(-w / 2, 0); ctx.quadraticCurveTo(-w * 0.4, -h0 * 0.5, -w * 0.3, -h0); ctx.lineTo(w * 0.3, -h0); ctx.quadraticCurveTo(w * 0.4, -h0 * 0.5, w / 2, 0); ctx.closePath(); ctx.fill();
            // roots
            ctx.beginPath(); ctx.moveTo(-w / 2, 0); ctx.quadraticCurveTo(-w, 10, -w * 1.4, 26); ctx.lineTo(-w * 0.2, 0); ctx.moveTo(w / 2, 0); ctx.quadraticCurveTo(w, 6, w * 1.3, 22); ctx.lineTo(w * 0.2, 0); ctx.fill();
            // bare branches
            ctx.strokeStyle = c; ctx.lineCap = 'round'; for (let b = 0; b < 4; b++) { const by = -h0 * (0.35 + b * 0.15), sd = b % 2 ? 1 : -1; ctx.lineWidth = w * 0.18; ctx.beginPath(); ctx.moveTo(0, by); ctx.quadraticCurveTo(sd * w * 1.6, by - 60, sd * w * (2.4 + r()), by - 160 - r() * 80); ctx.stroke(); }
            ctx.restore(); } };
    layerTrees(14, 1250, 1700, 40, '#141a2c', (o.seed || 1) + 1, 0.9);
    fogLayer(ctx, t, 1150, 300, '#5a6a90', 0.5 * k, 12, 3, 1.5);
    layerTrees(9, 1450, 1900, 70, '#0c1020', (o.seed || 1) + 2);
    // moon shafts between trunks
    godRays(ctx, o.moonX ?? 760, 300, 7, 2200, t, '#9ab0ff', 0.08 * k, 0.6, Math.PI / 2 + 0.25, 3);
    fogLayer(ctx, t, 1420, 260, '#4a5a80', 0.45 * k, 18, 5, 1.3);
    // forest floor: leaves, roots
    ctx.fillStyle = vgrad(ctx, 1420, H + 200, [[0, '#0e1018'], [1, '#05060a']]); ctx.fillRect(-500, 1420, W + 1000, H);
    const r = rngFrom(11); for (let i = 0; i < 120; i++) { ctx.fillStyle = r() < 0.5 ? 'rgba(60,40,30,0.5)' : 'rgba(30,24,20,0.6)'; ellipse(ctx, r() * W * 1.2 - 60, 1440 + r() * 600, 6 + r() * 10, 3 + r() * 4, r() * 3); ctx.fill(); }
    layerTrees(3, 1980, 2400, 150, '#030408', (o.seed || 1) + 3);
}

// ================================================================= SHOTS
// ---- S00 the opening is rebuilt around the voice-over (0.00 - 2.69):
// S01 grave burst keeps its tableau but with the new hand and heavy clods
replaceShot(0, 0.672, (ctx, lt, t) => {
    graveTableau(ctx, lt, t, { burst: 0, cam: { x: 0, y: 40 - lt * 80, z: 1.1 - lt * 0.07 } });
    clods(ctx, t, 0, 560, 1540, 1.2, 5, 30);
}, { flash: 0.55, flashCol: '255,200,190', post: { grade: 'rgba(120,10,20,0.25)' } });
// S03 the hand against the sky: closer, the fingers clench on "believed"
replaceShot(1.343, B(1), (ctx, lt, t) => {
    const cam = musicCam({ x: 0, y: 0, z: 1.0 + lt * 0.22 }, t, { shake: 16 });
    scene(ctx, cam, [
        [0.2, () => vSky(ctx, t, Object.assign({}, SKY_RED, { moon: { x: 540, y: 760, r: 420 }, clouds: [[3, 900, 1200, 1.0, -30, 0.9], [1, 100, 260, 0.8, 30, 0.7]] }))],
        [0.45, () => { hills(ctx, 1500, 3, '#1a040a', { amp: 60, trees: 30 }); church(ctx, 880, 1560, 0.36, t, { red: 1, col: '#0a0308', rim: RIM_RED, lit: 0.6 }); }],
        [0.6, () => { graveCross(ctx, 160, 1560, 1.6, 0.15, '#0a0206', { rim: RIM_RED }); graveCross(ctx, 960, 1500, 1.3, -0.2, '#0a0206', { rim: RIM_RED }); bats(ctx, t, { mode: 'burst', x: 540, y: 900, te: 1.343, n: 14, seed: 9, s: 1.0 }); }],
        [1, () => { graveHand(ctx, 540, 2080, 1.75, t, 0.5 + lt * 1.1, { grab: 0.15 + 1.6 * easeInOut(span(lt, 0.1, 0.42), 2), shake: 0.4 }); crumbs(ctx, t, [380, 900, 320, 900], 40, 3); }],
        [1.3, () => { dirtGround(ctx, 1780, '#050102', 2, { top: '#1c0608', n: 60, tufts: 30 }); grassFG(ctx, 1920, t, 4, '#030102', 160); }],
    ]);
    clods(ctx, t, 1.343, 540, 1760, 1.0, 11, 22);
}, { flash: 0.3, post: { grade: 'rgba(120,10,20,0.25)' } });

// ---- S03b "VAMPIRES" (1.791 - 2.687): the figure stands over the village, eyes open on the downbeat,
//      the cloak opens, bats pour out of it; the villagers in the foreground spin round
const REVEAL = B(1);
function revealShot(ctx, lt, t) {
    const k = easeOut(span(t, REVEAL - 0.06, REVEAL + 0.35), 3), hit = decayFrom('kick', t, 0.12);
    const cam = musicCam({ x: 0, y: lerp(-60, 0, k), z: lerp(1.18, 1.0, easeOut(span(t, REVEAL, REVEAL + 0.5), 2)) + 0.02 * hit }, t, { shake: 20, punch: 0.06 });
    scene(ctx, cam, [
        [0.15, () => vSky(ctx, t, Object.assign({}, SKY_RED, { moon: { x: 540, y: 520, r: 360, glow: 1.2 }, clouds: [[1, 160, 1000, 1.0, 20, 0.85], [2, 1000, 300, 0.9, -14, 0.8]] }))],
        [0.3, () => {   // the figure: towering behind the rooftops
            gothicVampire(ctx, 540, 1740, 1.12, t, { spread: 0.25 + 0.6 * k, eyes: easeOut(span(t, REVEAL, REVEAL + 0.12)), rim: 'rgba(255,120,100,0.7)', face: 0.5, wind: 1, turn: 0.1 });
            bats(ctx, t, { mode: 'burst', x: 540, y: 1100, te: REVEAL, n: 40, seed: 21, s: 1.0 });
        }],
        [0.55, () => { fogLayer(ctx, t, 1500, 260, '#6a2030', 0.6, 30, 3, 1.4); church(ctx, 230, 1720, 0.5, t, { red: 1, col: '#0a0208', rim: RIM_RED, lit: 0.8, bell: Math.sin(t * 6) * 0.3 * k });
            villageRow(ctx, t, 1760, 0.8, 5, { plaster: '#2a1a24', dark: '#0e060c', roof: '#0a0606', rim: RIM_RED, xs: [-100, 420, 820, 1220], houseOpt: () => ({ lit: 0.9 }) }); }],
        [0.8, () => { dirtGround(ctx, 1760, '#06030a', 9, { top: '#1a0c12', n: 60 }); fogLayer(ctx, t, 1760, 200, '#4a1828', 0.5, 26, 8, 1.2); }],
        [1.2, () => {   // foreground: Miloš and Jelena whirl round towards it, torch flaring
            const turn = easeOut(span(t, REVEAL - 0.05, REVEAL + 0.25), 2);
            figs(ctx, t, [
                { ch: VC.milos, z: 1, pose: tt => scared(tt, per(301), { x: 190, y: 2480, s: 1.75, expr: turn > 0.3 ? 'terror' : 'dread', light: TORCHR, lookAt: lerp(-0.8, 0.5, turn), shake: 1.1,
                    pose: Object.assign({ yaw: lerp(-0.6, 0.45, turn), lean: -0.1 * turn }, ARMS.torchUp(1), { armL: arm(lerp(-60, -150, turn), lerp(40, -100, turn), -1), handL: H_OPEN }) }) },
                { ch: VC.jelena, z: 2, pose: tt => scared(tt, per(302), { x: 900, y: 2520, s: 1.8, expr: turn > 0.3 ? 'shock' : 'dread', light: TORCH, lookAt: lerp(0.8, -0.4, turn), flip: true, shake: 1.2,
                    pose: Object.assign({ yaw: lerp(0.6, -0.4, turn), lean: 0.08 * turn }, ARMS.mouthCover()) }) },
            ]);
            warmPool(ctx, 200, 2100, 520, t, 1, 0.35);
        }],
    ]);
    emberRise(ctx, t, 30, 0.7, 5, [0, 1300, W, 600]);
    if (t >= REVEAL) { const f = Math.exp(-(t - REVEAL) / 0.08); flash(ctx, 0.5 * f, '255,90,70'); }
}
replaceShot(B(1), BT(1, 2), revealShot, { flash: 0.2, post: { grade: 'rgba(120,10,20,0.2)' } });

// ---- S04 the street (2.687 - 4.478): close to the people. Doors are marked, garlic is hung, a mother pulls
//      her daughter inside, the priest blesses the doorways; warm windows against cold moonlight
replaceShot(BT(1, 2), BT(2, 2), (ctx, lt, t) => {
    const u = easeInOut(span(lt, 0, 1.79), 2);
    const cam = musicCam({ x: lerp(-40, 40, u), y: lerp(40, -20, u), z: lerp(1.12, 1.02, u) }, t, { shake: 6 });
    scene(ctx, cam, [
        [0.6, () => narrowStreet(ctx, t, { vy: 860, sky: SKY_DUSK, marks: true, garlic: [[120, 260, 0.8]], lamps: [[0.4, -1], [0.7, 1]], shut: (i, sd) => (i === 2 && sd < 0 ? smooth(span(t, 3.5, 3.75)) : 0) })],
        [0.85, () => {   // mid: the priest with a censer moving along the doors, two neighbours hurrying
            figs(ctx, t, [
                { ch: VC.priest, z: 0, pose: tt => walker(tt, per(311), { X: tt2 => 640 - (tt2 - BT(1, 2)) * 60, y: 1300, s: 0.55, step: BM.beat * 2, light: TORCH, flip: true, pose: Object.assign({ yaw: -0.4 }, ARMS.cross()) }) },
                { ch: villager(512), z: 0, pose: tt => walker(tt, per(312), { X: tt2 => 330 + (tt2 - BT(1, 2)) * 120, y: 1240, s: 0.48, step: BM.beat, light: MOON_COLD, pose: { armR: arm(60, 60, 1), handR: { ...H_GRIP, prop: 'lantern' }, yaw: 0.5, browIn: 1 } }) },
            ]);
            smokeWisp2(ctx, 600 - (t - BT(1, 2)) * 33, 1050, t, 0.3, 5);
        }],
        [1.15, () => {   // near: Jelena drags Ana towards the door, looking back over her shoulder; a neighbour hangs garlic
            const pull = smooth(span(t, 3.1, 4.3));
            figs(ctx, t, [
                { ch: villager(77), z: 0, pose: tt => scared(tt, per(313), { x: 130, y: 1980, s: 1.05, expr: 'dread', light: CANDLE, lookAt: 0.4, shake: 0.4,
                    pose: { yaw: -0.5, armR: arm(70, -260 + Math.sin(tt * 5) * 10, 1), handR: H_GRIP, armL: arm(-40, -200, -1), handL: H_OPEN } }) },
                { ch: VC.ana, z: 1, pose: tt => scared(tt, per(314), { x: lerp(760, 620, pull), y: 2170, s: 1.15, expr: 'terror', light: TORCH, lookAt: 0.7, shake: 0.8,
                    pose: { yaw: 0.6, lean: -0.08, armL: arm(-120, -60, -1), handL: H_GRIP, armR: arm(80, 40, 1), handR: H_REL } }) },
                { ch: VC.jelena, z: 2, pose: tt => scared(tt, per(315), { x: lerp(540, 400, pull), y: 2260, s: 1.35, expr: 'terror', light: TORCH, lookAt: 0.8, shake: 0.6,
                    pose: { yaw: 0.55, lean: -0.1, armR: arm(170, 20, 1), handR: H_GRIP, armL: arm(-60, -40, -1), handL: H_FIST } }) },
            ]);
            warmPool(ctx, 300, 2240, 600, t, 2, 0.35);
        }],
    ]);
    vignette(ctx, 0.35);
}, { post: { grade: 'rgba(60,30,70,0.18)' } });

// ---- S14 shutters slam house after house down a narrow street, on the claps (17.898 - 19.701)
replaceShot(BM.freezes[1][1], B(11), (ctx, lt, t) => {
    const claps = EVT('clap').filter(c => c >= BM.freezes[1][1] - 0.01 && c < B(11));
    const order = [[0, -1], [0, 1], [1, -1], [1, 1], [2, -1], [2, 1], [3, -1], [3, 1], [4, -1], [4, 1], [5, -1], [5, 1]];
    const shutAt = (i, sd) => { const j = order.findIndex(([a, b]) => a === 5 - i && b === sd); const tc = claps[Math.min(claps.length - 1, j)] ?? 1e9; return smooth(span(t, tc - 0.05, tc + 0.03)); };
    const cam = musicCam({ x: 0, y: 30 - lt * 30, z: 1.0 + lt * 0.08 }, t, { shake: 12, punch: 0.03 });
    scene(ctx, cam, [
        [0.7, () => narrowStreet(ctx, t, { vy: 820, sky: SKY_COLD, shut: shutAt, lit: () => 1, marks: true, lamps: [[0.5, 1]], garlic: [[980, 240, 0.9], [90, 330, 0.7]] })],
        [1.1, () => {   // a latecomer runs for his door, looking back
            const X = tt => 900 - (tt - BM.freezes[1][1]) * 330;
            fig(ctx, villager(403), tt => { const p = walker(tt, per(401), { X, y: 1480, s: 0.62, step: BM.beat * 0.5, light: MOON_COLD, flip: true, reach: 0.6, bounce: 1.4, leanK: 1.2,
                pose: { armL: arm(-150, -20, -1), armR: arm(110, -40, 1), handL: H_OPEN, handR: H_OPEN } });
                p.yaw = -0.6; p.lookX = 0.9; p.lean = (p.lean || 0) - 0.12; Object.assign(p, EXPR.terror, { yaw: -0.6 }); return p; }, t);
            // a woman pulls her shutter closed from inside the nearest doorway
            fig(ctx, villager(88), tt => scared(tt, per(402), { x: 120, y: 2150, s: 1.15, expr: 'terror', light: CANDLE, lookAt: 0.7, shake: 0.6,
                pose: { yaw: 0.6, armR: arm(160, -140, 1), handR: H_GRIP, armL: arm(-30, 20, -1), handL: H_FIST } }), t);
        }],
    ]);
    const cl = pulseAt(claps, t, 0.07); if (cl > 0.05) { ctx.save(); ctx.fillStyle = `rgba(0,0,0,${0.18 * cl})`; ctx.fillRect(0, 0, W, H); ctx.restore(); }
}, { flash: 0.25, post: { grade: 'rgba(40,40,90,0.18)' } });

// ---- S16 the village crowds into the church demanding answers; the priest raises the cross (21.493 - 23.284)
replaceShot(B(12), B(13), (ctx, lt, t) => {
    const ac = Math.max(decayFrom('accent', t, 0.25), decayFrom('impact', t, 0.25));
    const cam = musicCam({ x: 0, y: lerp(40, -20, lt / 1.79), z: 1.04 + lt * 0.05 }, t, { shake: 12 });
    scene(ctx, cam, [
        [0.6, () => churchInterior(ctx, t, { vy: 1060 })],
        [0.9, () => {   // the priest on the step before the iconostasis
            fig(ctx, VC.priest, tt => scared(tt, per(421), { x: 540, y: 1300, s: 0.72, expr: 'resolve', light: CANDLE, lookAt: 0, shake: 0.2,
                pose: Object.assign({ yaw: 0, mouthOpen: 0.3 + 0.3 * Math.abs(Math.sin(tt * 6)) }, { armR: arm(150, -250 - 40 * pulseAt(EVT('kick'), tt, 0.15), 1), handR: { ...H_GRIP, prop: 'ocross', rot: -0.1 }, armL: arm(-110, -60, -1), handL: H_OPEN }) }), t);
        }],
        [1.1, () => {   // the crowd from behind and in profile: fists, torches, a mother with a child
            const C = crowd(8, 420);
            figs(ctx, t, C.slice(0, 6).map((ch, i) => ({ ch, z: i % 3, pose: tt => scared(tt, per(430 + i), {
                x: [120, 330, 760, 960, 230, 860][i], y: [1820, 1760, 1770, 1830, 2150, 2170][i], s: [0.95, 0.9, 0.9, 0.95, 1.25, 1.25][i], expr: i % 2 ? 'anger' : 'dread',
                light: CANDLE, lookAt: [0.4, 0.3, -0.3, -0.4, 0.35, -0.35][i], shake: 0.5, flip: i % 2 === 1,
                pose: Object.assign({ yaw: [0.5, 0.4, -0.4, -0.5, 0.6, -0.6][i], mouthOpen: i % 2 ? 0.4 + 0.4 * ac : 0.2 },
                    i === 0 || i === 3 ? ARMS.torchUp(i === 0 ? 1 : -1) : i === 4 ? { armR: arm(90, -280 - 80 * ac, 1), handR: H_FIST } : i === 5 ? ARMS.point(-1) : {}) }) })));
        }],
    ]);
    emberRise(ctx, t, 25, 0.5, 4, [0, 1500, W, 500]);
}, { flash: 0.2, post: { grade: 'rgba(80,30,20,0.18)' } });

// ---- S17 the march: torches through the dark forest towards the cemetery (23.284 - 24.179)
replaceShot(B(13), BT(13, 2), (ctx, lt, t) => {
    const cam = musicCam({ x: lerp(-40, 40, lt / 0.9), y: 0, z: 1.06 }, t, { shake: 10 });
    scene(ctx, cam, [
        [0.6, () => darkForest(ctx, t, { seed: 4, moonX: 300 })],
        [1.0, () => {
            const C = crowd(6, 440);
            figs(ctx, t, C.slice(0, 5).map((ch, i) => ({ ch, z: i, pose: tt => walker(tt, per(450 + i), { X: tt2 => [140, 380, 600, 820, 1000][i] + (tt2 - B(13)) * 90, y: [1480, 1560, 1500, 1600, 1530][i], s: 0.8 + i * 0.04, step: BM.beat, light: TORCH,
                pose: Object.assign({ yaw: 0.5 }, i % 2 ? ARMS.torchUp(1) : { armR: arm(60, -120, 1), handR: { ...H_GRIP, prop: 'shovel', rot: -0.4 } }) }) })));
            [[220, 1480], [740, 1560]].forEach(([x, y], j) => { glow(ctx, x + 60, y - 620, 520, '#ff8a3a', 0.28 * flick(t, j)); lightPool(ctx, x, y, 700, '#ff8a3a', 0.25); });
        }],
        [1.4, () => { fgBranch(ctx, -40, 300, 1.4, t, 1); grassFG(ctx, 1960, t, 9, '#020204', 150); }],
    ]);
}, { flash: 0.2, post: { grade: 'rgba(30,40,80,0.16)' } });

// the S37 freeze: the eyes open as thin embers (matching the new head geometry), no cartoon discs
(() => { const sh = SHOTS.find(x => Math.abs(x.a - B(32)) < 1e-3); if (!sh) return;
    sh.freezeFx = (ctx, u, t) => {
        const k = easeOut(span(u, 0, 0.5), 3), s = 1.05, hy = 1700 + (-822 + Math.sin(t * 1.3) * 1.6 - 16) * s;
        [[-17], [23]].forEach(([ex]) => { const X = 540 + (ex + 1.5) * s; glow(ctx, X, hy, 120 * k, '#ff2a14', 0.55 * k); glow(ctx, X, hy, 22, '#ffc89a', 0.7 * k);
            ctx.fillStyle = `rgba(255,170,120,${k})`; ctx.beginPath(); ctx.moveTo(X - 14, hy + 1); ctx.quadraticCurveTo(X, hy - 6, X + 14, hy - 2); ctx.quadraticCurveTo(X, hy + 4, X - 14, hy + 1); ctx.fill(); });
        speedLines(ctx, 540, hy, 0.35 * k, t, '20,0,0');
    }; })();

// ---------------------------------------------------------------- lighting variety
// Shots keep their staging, but several skies change from the blood-red moon to cold moonlight or a
// grey pre-dawn so the film alternates warm candle / cold moon / deep shadow / supernatural red.
const SKY_RANGES = [
    [BT(2, 2), BM.freezes[0][1], 'cold'],      // the night burial: candles under a cold moon
    [B(14), B(15), 'cold'],                    // digging by torchlight
    [B(16), B(17), 'cold'],                    // the officials arrive
    [BT(26, 2), B(28), 'dawn'],                // the ashes into the river at first light
];
const _vSkyRed = vSky;
vSky = function (ctx, t, o = {}) {
    const r = SKY_RANGES.find(([a, b]) => t >= a - 1e-4 && t < b - 1e-4);
    if (!r) return _vSkyRed(ctx, t, o);
    const q = Object.assign({}, o);
    if (r[2] === 'cold') Object.assign(q, SKY_COLD, { stars: 0.8 });
    else Object.assign(q, { red: 0, top: '#120e1a', mid: '#4a3a4e', bot: '#b0786a', stars: 0.1 });
    if (o.moon) q.moon = Object.assign({}, o.moon, { r: o.moon.r * (r[2] === 'dawn' ? 0.3 : 0.42), glow: r[2] === 'dawn' ? 0.25 : 0.8 });
    return _vSkyRed(ctx, t, q);
};

// ---- S27 (restaged): the stake is raised over the open coffin, readable faces in torchlight (37.612 - 39.403)
//      Miloš lifts the stake two-handed, point down over the dead man's heart; the priest prays with the cross;
//      the surgeon kneels with his lantern on the body. Each stop-time hit raises the stake higher.
replaceShot(B(21), B(22), (ctx, lt, t) => {
    const hits = [37.612, 37.96, 38.28], hk = pulseAt(hits, t, 0.14), n = hits.filter(h => t >= h).length;
    const lift = (n + easeOut(clamp(1 - Math.exp(-(t - (hits[n - 1] ?? t)) / 0.08)), 2) - 1) / 3;   // steps up on each hit
    const tense = easeIn(span(t, 38.6, 39.4), 2);
    const cam = musicCam({ x: 0, y: lerp(40, -40, tense), z: 1.02 + n * 0.04 + hk * 0.03 + tense * 0.12 }, t, { shake: 6, punch: 0.02 });
    scene(ctx, cam, [
        [0.15, () => { vSky(ctx, t, Object.assign({}, SKY_RED, { moon: { x: 760, y: 520, r: 240 }, clouds: [[2, 120, 760, 1.0, 12, 0.85], [3, 980, 300, 0.8, -10, 0.7]] }));
            bats(ctx, t, { x: 760, y: 520, r: 420, n: 14, s: 0.6, seed: 91, speed: 1.2 }); }],
        [0.4, () => { hills(ctx, 1150, 44, '#1e0408', { amp: 40, trees: 26 }); church(ctx, 200, 1200, 0.42, t, { red: 1, col: '#0c0206', rim: RIM_RED, lit: 0.7 });
            graveRows(ctx, t, 1230, 0.5, 45, { rim: RIM_RED, col: '#14040a', n: 9 }); fogLayer(ctx, t, 1220, 220, '#6a2030', 0.5, 20, 6, 1.3); }],
        [0.7, () => { dirtGround(ctx, 1300, '#0c0306', 46, { top: '#2a1014', n: 70, tufts: 30 });
            [[60, 1700], [1020, 1680]].forEach(([x, y], j) => torchPole(ctx, x, y, 1.2, t, j + 3, 1)); }],
        [1.0, () => { ctx.save(); ctx.translate(540, 0); ctx.scale(0.64, 0.64); ctx.translate(-540, -180);
            // the priest (left) and Miloš (centre) stand behind the coffin
            fig(ctx, VC.priest, tt => scared(tt, per(292), { x: 190, y: 1980, s: 1.2, expr: 'stern', light: TORCH, lookAt: 0.5, shake: 0.25,
                pose: { yaw: 0.45, mouthOpen: 0.15 + 0.25 * Math.abs(Math.sin(tt * 7)), armR: arm(150, -300, 1), handR: { ...H_GRIP, prop: 'ocross', rot: -0.2 }, armL: arm(-60, -20, -1), handL: H_OPEN } }), t);
            fig(ctx, VC.milos, tt => { const p = scared(tt, per(291), { x: 560, y: 2010, s: 1.38, expr: n >= 3 ? 'anger' : 'dread', light: TORCH, lookAt: 0.05, shake: 0.5 + hk,
                pose: { yaw: 0.05, pitch: 0.28 - lift * 0.25, lean: 0.06,
                    armL: arm(-110, lerp(-40, -300, lift), -1), handL: { ...H_GRIP, prop: 'stake', rot: 0 },
                    armR: arm(-60, lerp(0, -230, lift), 1), handR: { ...H_GRIP, rot: 0.2 } } }); p.stakeRot = 0; return p; }, t);
            // the open coffin in front, the dead man's head at the end: pale, eyes shut, blood at the lips
            coffin(ctx, 560, 2150, 820, 180, t, { lid: 1 });
            ctx.fillStyle = '#d8d0bc'; ellipse(ctx, 600, 2068, 330, 44); ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 4; ctx.stroke();
            ctx.strokeStyle = 'rgba(120,110,90,0.6)'; ctx.lineWidth = 3; for (let i = 0; i < 6; i++) { ctx.beginPath(); ctx.moveTo(360 + i * 80, 2040); ctx.quadraticCurveTo(380 + i * 80, 2075, 350 + i * 80, 2100); ctx.stroke(); }
            const hx = 230, hy = 2050;
            ctx.fillStyle = '#1e1a18'; ellipse(ctx, hx - 20, hy, 60, 50); ctx.fill();
            ctx.fillStyle = '#b9c2b8'; ellipse(ctx, hx + 10, hy, 50, 40); ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 4; ctx.stroke();
            ctx.strokeStyle = '#3a3030'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(hx - 8, hy - 12); ctx.quadraticCurveTo(hx, hy - 6, hx + 8, hy - 12); ctx.moveTo(hx + 18, hy - 12); ctx.quadraticCurveTo(hx + 26, hy - 6, hx + 34, hy - 12); ctx.stroke();
            ctx.strokeStyle = '#8a0a10'; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(hx + 40, hy + 14); ctx.quadraticCurveTo(hx + 48, hy + 20, hx + 52, hy + 34); ctx.stroke();
            glow(ctx, 600, 2040, 360, '#ffb060', 0.22 * flick(t, 6));
            // the surgeon kneels at the right with his lantern held over the chest
            fig(ctx, VC.surgeon, tt => scared(tt, per(293), { x: 930, y: 2330, s: 1.3, expr: 'dread', light: CANDLE, lookAt: -0.6, flip: true, shake: 0.3,
                pose: { yaw: -0.55, kneel: 0.8, pitch: 0.3, armR: arm(-170, -40, 1), handR: { ...H_GRIP, prop: 'lantern' }, armL: arm(-60, 40, -1), handL: H_OPEN } }), t);
            // the stake point glints in the moonlight on each hit
            glow(ctx, 545, 2010 - 580 * 1.38 + lerp(-40, -300, lift) * 1.38 + 220, 90, '#ff6a3a', 0.25 + hk * 0.5);
            ctx.restore();
        }],
        [1.35, () => grassFG(ctx, 1960, t, 47, '#020001', 100)],
    ]);
    ashFall(ctx, t, 30, 0.3, 17, '255,140,120');
    vignette(ctx, 0.4 + tense * 0.3);
}, { flash: 0.4, post: { grade: 'rgba(120,20,10,0.22)' } });
