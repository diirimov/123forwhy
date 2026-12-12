// Hydrophobia V5: fixes from the phone review of V4 (curled pose at 30.4 s, villager walk, boat bob).
// Loaded after hp4_polish.js; overrides keep their signatures.

// ---------------------------------------------------------------- the curled pose (30.435–32.174): arms hugging the knees
function hp5HugArms(ctx, P, kb, t) {
    const S = P.skin, sl = HP.made.shirt, ink = 'rgba(20,10,10,0.8)', tr = Math.sin(t * 23) * 2.5;   // a small shiver
    const arm = (sh, el, wr, sd) => {
        // upper arm (sleeve) from the shoulder down the outside of the knee, then the forearm (sleeve to the wrist) across the shins
        const seg = (a, b, w0, w1, c0, c1) => { ctx.fillStyle = lg(ctx, a[0], a[1], b[0], b[1], [[0, c0], [1, c1]]); tube(ctx, a[0], a[1], b[0], b[1], w0, w1, 6); ctx.fill(); ctx.strokeStyle = ink; ctx.lineWidth = 4; ctx.stroke(); };
        seg(sh, el, 88, 70, col(mix(sl, '#2a1a14', 0.35)), col(mix(sl, '#2a1a14', 0.45)));
        ctx.fillStyle = col(mix(sl, '#2a1a14', 0.42)); ellipse(ctx, el[0], el[1], 66, 62); ctx.fill(); ctx.strokeStyle = ink; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(el[0], el[1], 64, sd < 0 ? 1.6 : -1.9, sd < 0 ? 4.3 : 1.5); ctx.stroke();
        seg(el, wr, 66, 54, col(mix(sl, '#2a1a14', 0.4)), col(sl));
        // sleeve folds and the cuff
        ctx.strokeStyle = 'rgba(0,0,0,0.22)'; ctx.lineWidth = 3.5; for (const f of [0.3, 0.55, 0.75]) { const x = lerp(el[0], wr[0], f), y = lerp(el[1], wr[1], f); ctx.beginPath(); ctx.moveTo(x - 6 * sd, y - 50); ctx.quadraticCurveTo(x + 12 * sd, y, x - 4 * sd, y + 46); ctx.stroke(); }
        ctx.fillStyle = col(mix(sl, '#2a1a14', 0.1)); ctx.beginPath(); ctx.ellipse(wr[0], wr[1], 16, 50, 0.05 * sd, 0, TAU); ctx.fill(); ctx.strokeStyle = ink; ctx.lineWidth = 3; ctx.stroke();
    };
    const y = kb + tr;
    arm([250, 1420 + y], [175, 1740 + y], [470, 1760 + y], -1);
    arm([830, 1420 + y], [915, 1745 + y], [615, 1775 + y], 1);
    // the hands: his left hand (on the left, palm in, fingers wrapped round the right wrist), the right hand a fist under it
    hand(ctx, 560, 1790 + y, 0.95, 1.75, 1, S, HL.lamp, { curl: 0.95, spread: 0, arm: false });
    hand(ctx, 520, 1770 + y, 0.95, 1.45, -1, S, HL.lamp, { curl: 0.7, spread: 0, arm: false });
    // knuckles whiten under the grip, a shadow where the hands press the shins
    ctx.fillStyle = 'rgba(0,0,0,0.22)'; ctx.beginPath(); ctx.ellipse(545, 1850 + y, 150, 26, 0, 0, TAU); ctx.fill();
}

// ---------------------------------------------------------------- V5: villagers with a frontal walk cycle (override of hp_people.js)
const HP5_WR = { x: 70, y: -400 };
function hpVillager(ctx, x, y, hgt, t, o = {}) {
    const s = hgt / 700, male = o.male ?? true, sil = o.sil, sk = sil || o.skin || '#a8704a', dir = o.dir ?? 1;
    const ph = o.walk ?? 0, st = Math.sin(ph * Math.PI), sw = (o.swing ?? 1) * Math.sin(ph * Math.PI);
    // V5: a frontal walk (toward the camera). One step per unit of phase: the body is lowest on each foot contact and
    // highest as the legs pass, the hips sway over the stance foot, the shoulders counter-tilt.
    const W5 = o.walk != null, cyc = ph * Math.PI;
    const bob = W5 ? Math.abs(Math.sin(cyc)) * 11 - Math.exp(-((cyc / Math.PI) % 1) * 9) * 3 : Math.sin(t * 1.4 + (o.seed || 0)) * 2;
    const sway = W5 ? Math.cos(cyc) * 9 : 0;
    const LEG = (sd) => { const u = sd < 0 ? cyc : cyc + Math.PI; return { fwd: Math.cos(u), lift: Math.max(0, -Math.sin(u)) }; };
    ctx.save(); ctx.translate(x, y); ctx.scale(s * dir, s);
    ctx.lineJoin = 'round'; ctx.lineCap = 'round';
    const ink = sil ? sil : HP_INK, lw = 4;
    const F = (c) => sil || c;
    // shadow
    if (!sil && o.shadow !== false) { ctx.fillStyle = 'rgba(0,0,0,0.35)'; ellipse(ctx, sway * 0.5, 4, 120, 18); ctx.fill(); }
    // V5 legs: the back leg first; the forward foot lands lower (closer) and flat, the swinging foot lifts with the heel up
    if (W5) for (const sd of (LEG(-1).fwd < LEG(1).fwd ? [-1, 1] : [1, -1])) {
        const { fwd, lift } = LEG(sd), hx = sd * 24 + sway, ax = sd * 20 + sway * 0.2 - sd * 4 * lift, ay = 4 + fwd * 14 - lift * 46 - bob * 0.0, k = 1 + 0.06 * fwd;
        ctx.save(); ctx.fillStyle = F(sk); ctx.strokeStyle = ink; ctx.lineWidth = lw;
        // thigh and calf (the sarong hides the thigh; the calf shortens as the knee comes forward)
        ctx.beginPath(); ctx.moveTo(hx - 26, -300 - bob); ctx.quadraticCurveTo(hx - 30 - lift * 6, -150 - bob, ax - 17 * k, ay - 16); ctx.lineTo(ax + 17 * k, ay - 16); ctx.quadraticCurveTo(hx + 28 + lift * 6, -150 - bob, hx + 26, -300 - bob); ctx.closePath(); ctx.fill(); ctx.stroke();
        if (!sil) { ctx.strokeStyle = 'rgba(0,0,0,0.18)'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(ax - sd * 10, ay - 120); ctx.quadraticCurveTo(ax - sd * 16, ay - 70, ax - sd * 8, ay - 22); ctx.stroke(); }
        // foot: planted = a flat foot seen from the front (toes toward us), lifting = heel up, toes down (shorter, tilted)
        ctx.fillStyle = F(sk); ctx.strokeStyle = ink; ctx.lineWidth = lw * 0.8;
        const fl = (1 - lift * 0.55) * k;
        ctx.beginPath(); ctx.moveTo(ax - 16 * k, ay - 18); ctx.quadraticCurveTo(ax - 24 * k, ay - 2 + 10 * fl, ax - 14 * k, ay + 14 * fl); ctx.quadraticCurveTo(ax + sd * 4, ay + 22 * fl, ax + 16 * k, ay + 12 * fl); ctx.quadraticCurveTo(ax + 22 * k, ay - 4, ax + 16 * k, ay - 18); ctx.closePath(); ctx.fill(); ctx.stroke();
        if (!sil) { ctx.strokeStyle = '#3a2418'; ctx.lineWidth = 5 * k; ctx.beginPath(); ctx.moveTo(ax - 18 * k, ay + 2 * fl); ctx.quadraticCurveTo(ax, ay - 8, ax + 18 * k, ay + 2 * fl); ctx.stroke();
            ctx.fillStyle = 'rgba(30,20,14,0.85)'; ctx.beginPath(); ctx.ellipse(ax, ay + 16 * fl, 22 * k, 6 * fl + 1, 0, 0, TAU); ctx.fill(); }
        ctx.restore();
    }
    ctx.translate(sway, -bob); if (W5) ctx.rotate(-sway * 0.0016);
    // legs (below the sarong): stride from the walk phase
    const legA = st * 0.35;
    if (!W5) for (const [sd, a] of [[-1, -legA], [1, legA]]) {
        ctx.save(); ctx.translate(sd * 22, -300); ctx.rotate(a);
        ctx.fillStyle = F(sk); ctx.strokeStyle = ink; ctx.lineWidth = lw;
        ctx.beginPath(); ctx.moveTo(-26, 0); ctx.quadraticCurveTo(-30, 120, -17, 280); ctx.lineTo(17, 280); ctx.quadraticCurveTo(26, 120, 26, 0); ctx.closePath(); ctx.fill(); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(-14, 288); ctx.lineTo(-16, 304); ctx.lineTo(40, 306); ctx.quadraticCurveTo(44, 292, 16, 286); ctx.closePath(); ctx.fill(); ctx.stroke();
        ctx.restore();
    }
    // sarong (kamen): to mid-calf, wraps the hips, its hem swings with the stride
    const hem = W5 ? -sway * 0.9 + (LEG(1).fwd - LEG(-1).fwd) * 5 : sw * 16;
    ctx.fillStyle = F(o.sarong || '#3a2a4a'); ctx.strokeStyle = ink; ctx.lineWidth = lw;
    ctx.beginPath(); ctx.moveTo(-64, -440); ctx.lineTo(64, -440); ctx.quadraticCurveTo(78 + hem, -260, 70 + hem, -110); ctx.quadraticCurveTo(0 + hem, -98, -70 + hem, -110); ctx.quadraticCurveTo(-78 + hem, -260, -64, -440); ctx.closePath(); ctx.fill(); ctx.stroke();
    if (!sil) {
        if (o.pattern) { ctx.save(); ctx.clip(); ctx.fillStyle = hpPat(ctx, 'batik', 1.2); ctx.globalAlpha = 0.6; ctx.fillRect(-90, -440, 180, 340); ctx.restore(); }
        ctx.strokeStyle = 'rgba(0,0,0,0.3)'; ctx.lineWidth = 3; for (const k of [-30, 10, 40]) { ctx.beginPath(); ctx.moveTo(k, -430); ctx.quadraticCurveTo(k + hem * 0.5, -260, k + hem, -112); ctx.stroke(); }
        if (male) { ctx.fillStyle = o.saput || '#e8dcc0'; ctx.beginPath(); ctx.moveTo(-66, -450); ctx.lineTo(66, -450); ctx.lineTo(58, -330); ctx.lineTo(0, -300); ctx.lineTo(-58, -330); ctx.closePath(); ctx.fill(); ctx.strokeStyle = ink; ctx.lineWidth = lw; ctx.stroke(); }
        ctx.fillStyle = o.belt || '#c8a040'; ctx.fillRect(-66, -456, 132, 16);
    }
    // torso
    const top = o.top || (male ? '#e6dcc6' : '#e8eef2');
    ctx.fillStyle = F(top); ctx.strokeStyle = ink; ctx.lineWidth = lw;
    ctx.beginPath(); ctx.moveTo(-60, -450); ctx.quadraticCurveTo(-66, -540, -78, -612); ctx.quadraticCurveTo(-74, -652, -28, -666); ctx.lineTo(28, -666); ctx.quadraticCurveTo(74, -652, 78, -612); ctx.quadraticCurveTo(66, -540, 60, -450); ctx.closePath(); ctx.fill(); ctx.stroke();
    if (!sil) { ctx.save(); ctx.strokeStyle = 'rgba(40,20,12,0.55)'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(-24, -664); ctx.lineTo(0, male ? -616 : -596); ctx.lineTo(24, -664); ctx.stroke(); ctx.fillStyle = F(sk); ctx.beginPath(); ctx.moveTo(-22, -664); ctx.lineTo(0, male ? -620 : -600); ctx.lineTo(22, -664); ctx.closePath(); ctx.fill(); ctx.restore(); }
    if (!sil) { ctx.fillStyle = lg(ctx, -70, 0, 70, 0, [[0, 'rgba(0,0,0,0.28)'], [0.6, 'rgba(0,0,0,0)'], [1, 'rgba(0,0,0,0.12)']]); ctx.fill(); if (o.lit) { ctx.strokeStyle = col(o.lit, 0.7); ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(72, -636); ctx.lineTo(58, -456); ctx.stroke(); } }
    // arms: shoulder -> elbow -> wrist, the elbows bend, swinging against the stride (or raised to carry)
    for (const [sd, a] of [[-1, o.carry ? -2.6 : -0.04 + sw * 0.07], [1, o.carry ? -2.5 : 0.04 + sw * 0.07]]) {
        const af = W5 && !o.carry ? -LEG(sd).fwd : 0, afw = Math.max(0, af), abk = Math.max(0, -af);   // V5: the arm swings against its leg
        const sx = sd * 66, sy = -626 + (W5 ? sd * sway * 0.25 : 0), ua = sd * 0.1 + (W5 && !o.carry ? sd * 0.07 * abk : a), l1 = 118 * (1 - 0.08 * afw), l2 = 112 * (1 - 0.3 * afw);
        const ex = sx + Math.sin(ua) * l1 * -1 * -1, ey = sy + Math.cos(ua) * l1;
        const fa = ua + (o.carry ? -0.6 * sd : W5 ? -sd * (0.05 + 0.55 * afw) + sd * 0.04 * abk : -sd * 0.04 + 0.14 * a);   // V4: forearms hang at the thighs, following the swing (no crossing in front of the body)
        const wx = ex + Math.sin(fa) * l2 * (o.carry ? 1 : 1) * (sd < 0 && !o.carry ? 1 : 1), wy = ey + Math.cos(fa) * l2;
        ctx.fillStyle = HP_INK; if (!sil) { tube(ctx, sx, sy, ex, ey, 25, 20); ctx.fill(); tube(ctx, ex, ey, wx, wy, 20, 15); ctx.fill(); }
        ctx.fillStyle = F(o.sleeve ? top : sk); tube(ctx, sx, sy, ex, ey, 21, 16); ctx.fill();
        ctx.fillStyle = F(sk); tube(ctx, ex, ey, wx, wy, 16, 12); ctx.fill(); ellipse(ctx, ex, ey, 16, 16); ctx.fill();
        if (!sil) { ctx.strokeStyle = col(hpSkinOf(sk).light, 0.35); ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(ex + 6, ey); ctx.lineTo(wx + 5, wy); ctx.stroke(); }
        // sleeve over the upper arm
        if (!sil) { // V4: a tapered short sleeve with a hem and two soft folds (was a balloon with a grey slot)
            const cx2 = sx + (ex - sx) * 0.78, cy2 = sy + (ey - sy) * 0.78, nx = -(ey - sy) / l1, ny = (ex - sx) / l1;
            ctx.fillStyle = top; ctx.beginPath(); ctx.moveTo(sx + nx * 26 + (ex - sx) * -0.18, sy + ny * 26 - 12); ctx.quadraticCurveTo(sx + (ex - sx) * 0.4 + nx * 28, sy + (ey - sy) * 0.4 + ny * 28, cx2 + nx * 24, cy2 + ny * 24);
            ctx.quadraticCurveTo(cx2 + (ex - sx) * 0.04, cy2 + (ey - sy) * 0.04, cx2 - nx * 24, cy2 - ny * 24); ctx.quadraticCurveTo(sx + (ex - sx) * 0.4 - nx * 28, sy + (ey - sy) * 0.4 - ny * 28, sx - nx * 26 + (ex - sx) * -0.18, sy - ny * 26 - 12); ctx.quadraticCurveTo(sx - (ex - sx) * 0.3, sy - 30, sx + nx * 26 + (ex - sx) * -0.18, sy + ny * 26 - 12); ctx.closePath(); ctx.fill();
            ctx.strokeStyle = HP_INK; ctx.lineWidth = 3; ctx.stroke();
            ctx.save(); ctx.clip(); ctx.fillStyle = lg(ctx, sx - nx * 30 * sd, sy, sx + nx * 30 * sd, sy, [[0, 'rgba(0,0,0,0.22)'], [0.55, 'rgba(0,0,0,0)'], [1, 'rgba(255,255,255,0.08)']]); ctx.fillRect(sx - 60, sy - 40, 120, 160); ctx.restore();
            ctx.strokeStyle = 'rgba(40,20,12,0.28)'; ctx.lineWidth = 2.5; for (const k of [-0.35, 0.3]) { ctx.beginPath(); ctx.moveTo(sx + (ex - sx) * 0.3 + nx * 26 * k, sy + (ey - sy) * 0.3 + ny * 26 * k); ctx.quadraticCurveTo(sx + (ex - sx) * 0.55 + nx * 30 * k, sy + (ey - sy) * 0.55 + ny * 30 * k, cx2 + nx * 18 * k * 1.6, cy2 + ny * 18 * k * 1.6); ctx.stroke(); }
            ctx.strokeStyle = col(shade(top, 0.3), 0.6); ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(cx2 + nx * 23 - (ex - sx) * 0.05, cy2 + ny * 23 - (ey - sy) * 0.05); ctx.lineTo(cx2 - nx * 23 - (ex - sx) * 0.05, cy2 - ny * 23 - (ey - sy) * 0.05); ctx.stroke(); }
        // hand: a mitten with a thumb
        if (sd > 0) { HP5_WR.x = wx; HP5_WR.y = wy; }
        ctx.save(); ctx.translate(wx, wy); ctx.rotate(-fa); ctx.scale(1.45 * (1 + 0.1 * afw), 1.45 * (1 + 0.1 * afw)); ctx.fillStyle = F(sk); ctx.strokeStyle = ink; ctx.lineWidth = 2.2;
        // V4: a relaxed hand: palm, four fingers drawn together with the tips separated, a thumb in front, the knuckles catching light
        ctx.beginPath(); ctx.moveTo(-10, -2); ctx.quadraticCurveTo(-13, 12, -11, 22); ctx.lineTo(-10, 36); ctx.quadraticCurveTo(-8, 42, -4, 40); ctx.quadraticCurveTo(-1, 45, 3, 42); ctx.quadraticCurveTo(7, 44, 9, 38); ctx.quadraticCurveTo(13, 36, 12, 30); ctx.lineTo(11, 16); ctx.quadraticCurveTo(12, 6, 10, -2); ctx.closePath(); ctx.fill(); ctx.stroke();
        if (!sil) { ctx.strokeStyle = 'rgba(40,20,12,0.45)'; ctx.lineWidth = 1.3; for (const fx2 of [-4.5, 0.5, 5.5]) { ctx.beginPath(); ctx.moveTo(fx2, 26); ctx.lineTo(fx2 + 0.5, 39); ctx.stroke(); }
            ctx.strokeStyle = 'rgba(40,20,12,0.35)'; ctx.beginPath(); ctx.moveTo(-9, 21); ctx.quadraticCurveTo(0, 18, 11, 21); ctx.stroke();
            ctx.fillStyle = col(hpSkinOf(sk).light, 0.4); ellipse(ctx, 1, 20, 8, 3); ctx.fill(); }
        ctx.fillStyle = F(sk); ctx.strokeStyle = ink; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(-sd * 9, 4); ctx.quadraticCurveTo(-sd * 17, 12, -sd * 14, 26); ctx.quadraticCurveTo(-sd * 10, 29, -sd * 7, 22); ctx.lineTo(-sd * 5, 10); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.restore();
    }
    // neck and head: a real rig face from about 300 px figure height, a simple one below
    ctx.fillStyle = F(sk); ctx.strokeStyle = ink; ctx.lineWidth = lw; ctx.beginPath(); ctx.moveTo(-19, -712); ctx.lineTo(19, -712); ctx.quadraticCurveTo(20, -680, 26, -656); ctx.lineTo(-26, -656); ctx.quadraticCurveTo(-20, -680, -19, -712); ctx.closePath(); ctx.fill(); ctx.stroke();
    if (!sil) { ctx.fillStyle = 'rgba(0,0,0,0.25)'; ctx.fillRect(-19, -712, 38, 14); }
    const big = !sil && hgt * (s > 0 ? 1 : 1) > 260 && o.rigFace !== false;
    if (big) {
        const P = { skin: hpSkinOf(sk), hair: male ? 'bali_m' : 'bali_f', female: !male, w: male ? 1.02 : 0.96, jawW: male ? 1.02 : 0.86, chin: 1, eyeS: 1.05, noseW: male ? 1.05 : 0.94, lipT: 1, age: (o.seed || 0) % 1 * 0.5, neck: 1, iris: '#24140a', udeng: o.udeng || null, seed: Math.floor(o.seed || 3) };
        const fs = 0.24; ctx.save(); ctx.scale(dir, 1);
        face(ctx, (o.look || 0) * 8 * dir, -740, fs, P, { lookX: (o.look || 0), browIn: (o.fear || 0), browUp: (o.fear || 0) * 0.6, wide: (o.fear || 0) * 0.6, blink: blinkAt(t, (o.seed || 1) * 3.1), yaw: (o.look || 0) * 0.3 }, { x: 0.5, key: '#ffd0a0', amb: '#1a0e10', rim: o.lit || '#ffd0a0', rimK: 0.7, k: 1 }, t, { bust: false, small: true });
        ctx.restore();
        if (o.basket) { ctx.fillStyle = '#8a6a3a'; ctx.fillRect(-46, -850, 92, 30); ctx.strokeStyle = ink; ctx.strokeRect(-46, -850, 92, 30); [['#e83a3a', -20], ['#f2c020', 4], ['#f2f0e8', 24], ['#4a8a3a', -4]].forEach(([c, px]) => { ctx.fillStyle = c; ellipse(ctx, px, -860, 14, 12); ctx.fill(); }); }
        if (o.bucket) { ctx.save(); ctx.translate(HP5_WR.x + 4, HP5_WR.y + 52); ctx.rotate(Math.sin(cyc) * 0.08); ctx.strokeStyle = ink; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(-30, 0); ctx.quadraticCurveTo(0, -50, 30, 0); ctx.stroke(); ctx.fillStyle = '#6a7a8a'; ctx.beginPath(); ctx.moveTo(-34, 0); ctx.lineTo(34, 0); ctx.lineTo(28, 70); ctx.lineTo(-28, 70); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.restore(); }
        ctx.restore(); return;
    }
    // head (small figures)
    ctx.fillStyle = F(sk); ctx.strokeStyle = ink; ctx.lineWidth = lw;
    ellipse(ctx, (o.look || 0) * 6, -746, 44, 54); ctx.fill(); ctx.stroke();
    if (!sil) {
        // face hint: eyes, brows (readable at small sizes)
        const lk = o.look || 0; ctx.fillStyle = '#140a08';
        ellipse(ctx, -14 + lk * 14, -748, 4.5, 5.5); ctx.fill(); ellipse(ctx, 16 + lk * 14, -748, 4.5, 5.5); ctx.fill();
        ctx.strokeStyle = '#140a08'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(-24 + lk * 14, -762 - (o.fear || 0) * 4); ctx.lineTo(-6 + lk * 14, -760); ctx.moveTo(6 + lk * 14, -760); ctx.lineTo(24 + lk * 14, -762 - (o.fear || 0) * 4); ctx.stroke();
        ctx.strokeStyle = col(shade(sk, 0.4)); ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(-8 + lk * 14, -720); ctx.quadraticCurveTo(lk * 14, -716 + (o.fear || 0) * 6, 10 + lk * 14, -720); ctx.stroke();
        if (o.lit) { ctx.strokeStyle = col(o.lit, 0.8); ctx.lineWidth = 4; ctx.beginPath(); ctx.arc((o.look || 0) * 6, -746, 44, -1.2, 0.9); ctx.stroke(); }
    }
    // hair / udeng / bun
    ctx.fillStyle = sil || '#100a0a';
    if (male) {
        if (o.udeng) { ctx.fillStyle = F(o.udeng); ctx.beginPath(); ctx.moveTo(-48, -770); ctx.quadraticCurveTo(-50, -808, -10, -812); ctx.lineTo(6, -838); ctx.lineTo(18, -810); ctx.quadraticCurveTo(50, -806, 48, -770); ctx.quadraticCurveTo(0, -782, -48, -770); ctx.fill(); ctx.strokeStyle = ink; ctx.stroke(); }
        else { ctx.beginPath(); ctx.moveTo(-46, -752); ctx.quadraticCurveTo(-50, -806, 0, -804); ctx.quadraticCurveTo(50, -804, 46, -752); ctx.quadraticCurveTo(20, -786, -46, -752); ctx.fill(); }
    } else {
        ctx.beginPath(); ctx.moveTo(-46, -746); ctx.quadraticCurveTo(-50, -806, 0, -804); ctx.quadraticCurveTo(50, -806, 46, -746); ctx.quadraticCurveTo(4, -786, -46, -746); ctx.fill();
        ellipse(ctx, -20 * dir, -790, 30, 22); ctx.fill();
    }
    // a basket of offerings carried on the head (women)
    if (o.basket) { ctx.fillStyle = F('#8a6a3a'); ctx.fillRect(-46, -830, 92, 30); ctx.strokeStyle = ink; ctx.strokeRect(-46, -830, 92, 30); if (!sil) [['#e83a3a', -20], ['#f2c020', 4], ['#f2f0e8', 24], ['#4a8a3a', -4]].forEach(([c, px]) => { ctx.fillStyle = c; ellipse(ctx, px, -840, 14, 12); ctx.fill(); }); }
    if (o.bucket) { ctx.save(); ctx.translate(HP5_WR.x + 4, HP5_WR.y + 52); ctx.rotate(Math.sin(cyc) * 0.08); ctx.strokeStyle = ink; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(-30, 0); ctx.quadraticCurveTo(0, -50, 30, 0); ctx.stroke(); ctx.fillStyle = F('#6a7a8a'); ctx.beginPath(); ctx.moveTo(-34, 0); ctx.lineTo(34, 0); ctx.lineTo(28, 70); ctx.lineTo(-28, 70); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.restore(); }
    ctx.restore();
}

// V5: the background crowd drifts slowly (a procession seen from the front), its feet no longer skating sideways
function hpCrowd(ctx, t, n, y, hgt, x0, x1, seed = 1, o = {}) {
    const r = rngFrom(seed * 97 + 3);
    const list = [];
    for (let i = 0; i < n; i++) {
        const male = r() < 0.5, xx = lerp(x0, x1, (i + 0.5) / n) + (r() - 0.5) * (x1 - x0) / n * 0.6, yy = y + (r() - 0.5) * 30, hh = hgt * (0.9 + r() * 0.18) * (male ? 1 : 0.94);
        list.push({ male, x: xx, y: yy, h: hh, seed: r() * 100, top: HP_TOP[Math.floor(r() * HP_TOP.length)], sarong: HP_SARONG[Math.floor(r() * HP_SARONG.length)], skin: HP_SKINS[Math.floor(r() * HP_SKINS.length)], udeng: male && r() < 0.55 ? (r() < 0.5 ? '#e8e2d2' : '#7a2a2a') : null, basket: !male && r() < 0.4, dir: r() < 0.5 ? -1 : 1, speed: 0.7 + r() * 0.6 });
    }
    list.sort((a, b) => a.y - b.y).forEach(p => {
        const walk = o.walk ? (t / BEAT) * (0.85 + 0.15 * p.speed) + p.seed : null;
        const xx = o.walk ? p.x + Math.sin(t * 0.4 + p.seed) * 14 + (t - 6) * 10 * p.dir : p.x;
        hpVillager(ctx, xx, p.y, p.h, t, Object.assign({ male: p.male, top: p.top, sarong: p.sarong, skin: p.skin, udeng: p.udeng, basket: p.basket, dir: p.dir, walk, seed: p.seed, look: o.look ?? 0, fear: o.fear, pattern: true }, o.fig || {}));
    });
}
