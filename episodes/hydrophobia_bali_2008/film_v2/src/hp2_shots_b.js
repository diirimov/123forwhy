// ============================================================================
// HYDROPHOBIA V2 · PART B · 16.522 – 30.435 s : months pass; the virus climbs the nerve to the brain; the fever.
// Music: GONG 16.522 (section 2), angsel 19.348/19.674, kendang_tek from 20.217, kempur 23.478 (rindik enters),
// angsel 26.304/26.63, riser 29.13 → GONG 30.435.
// Medicine (kept general and accurate): rabies virus (bullet-shaped) enters nerve endings near the bite, travels
// slowly back along the axons to the spinal cord and brain (weeks to months), then causes encephalitis.
// ============================================================================
'use strict';
// ---------------------------------------------------------------- medical visuals: organic, lit from inside
const VIR = { body: '#d83a2a', hi: '#ff9a7a', ink: '#3a0808' };
// one rabies virion: a bullet (one rounded end, one flat), spiky glycoprotein fringe, inner coil
function hpVirion(ctx, x, y, s, a, t, o = {}) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(a); ctx.scale(s, s);
    if (o.glow !== false) glow(ctx, 0, 0, 90, '#ff4030', 0.35);
    const body = () => { ctx.beginPath(); ctx.moveTo(-40, -16); ctx.lineTo(18, -16); ctx.arc(18, 0, 16, -Math.PI / 2, Math.PI / 2); ctx.lineTo(-40, 16); ctx.closePath(); };
    ctx.strokeStyle = VIR.hi; ctx.lineWidth = 2; for (let i = 0; i < 16; i++) { const u = i / 15, px = lerp(-38, 30, u), sd = i % 2 ? 1 : -1; const py = sd * (px > 18 ? Math.sqrt(Math.max(0, 256 - (px - 18) ** 2)) : 16); ctx.beginPath(); ctx.moveTo(px, py); ctx.lineTo(px + (px > 18 ? (px - 18) * 0.4 : 0), py + sd * 7); ctx.stroke(); }
    ctx.fillStyle = rg(ctx, 6, -6, 2, 40, [[0, VIR.hi], [0.6, VIR.body], [1, '#7a1010']]); body(); ctx.fill(); ctx.strokeStyle = VIR.ink; ctx.lineWidth = 2.5; ctx.stroke();
    ctx.strokeStyle = 'rgba(255,220,200,0.5)'; ctx.lineWidth = 1.6; ctx.beginPath(); for (let i = 0; i <= 30; i++) { const px = lerp(-34, 22, i / 30), py = Math.sin(i * 1.6 + t * 4) * 9; i ? ctx.lineTo(px, py) : ctx.moveTo(px, py); } ctx.stroke();
    ctx.restore();
}
// the axon tunnel: we fly inside a nerve fibre toward the brain. Myelin sheath segments (rings) rush past on the kicks,
// nodes of Ranvier flash on the melody, fibrils stream along the walls, virions ride the current inward
function hpNerveTunnel(ctx, t, o = {}) {
    const cx = W / 2 + (o.vx || 0), cy = H * 0.42 + (o.vy || 0), speed = o.speed ?? 1, inf = o.inf ?? 0.5;
    ctx.fillStyle = rg(ctx, cx, cy, 10, 1300, [[0, '#ffe0b0'], [0.08, '#e07040'], [0.35, '#6a1a20'], [1, '#12040a']]); ctx.fillRect(0, 0, W, H);
    // travel: distance advances smoothly with a push on every kick
    const kicks = evsIn('kick', 0, t + 0.01), push = kicks.reduce((a, e) => a + clamp((t - e.t) / 0.18), 0);
    const z = (t * 0.6 + push * 0.5) * speed;
    // fibrils (spiral lines converging on the centre)
    ctx.save(); ctx.globalCompositeOperation = 'screen';
    for (let i = 0; i < 40; i++) { const a = i / 40 * TAU + z * 0.15; ctx.strokeStyle = `rgba(255,${150 + (i % 3) * 30},120,0.12)`; ctx.lineWidth = 2 + (i % 4); ctx.beginPath();
        for (let k = 0; k <= 20; k++) { const d = Math.pow(k / 20, 2.2), r = 30 + d * 1400, aa = a + d * 0.8; k ? ctx.lineTo(cx + Math.cos(aa) * r, cy + Math.sin(aa) * r * 1.1) : ctx.moveTo(cx + Math.cos(aa) * r, cy + Math.sin(aa) * r * 1.1); } ctx.stroke(); }
    ctx.restore();
    // myelin rings: depth-sorted far to near
    const melodyK = pulses(evsIn('melody', t - 1, t + 0.02).map(e => e.t), t, 0.15);
    for (let i = 12; i >= 0; i--) {
        const d = (i - (z % 1)) / 12, r = 40 / Math.max(0.035, d) * 0.9; if (r > 2600) continue;
        const a = clamp(1.2 - d) * 0.8, node = ((Math.floor(z) - i) % 3 === 0);
        ctx.save(); ctx.translate(cx, cy); ctx.scale(1, 1.1);
        ctx.strokeStyle = `rgba(255,${node ? 230 : 190},${node ? 180 : 140},${a * (node ? 0.5 + 0.5 * melodyK : 0.35)})`; ctx.lineWidth = r * (node ? 0.05 : 0.16);
        ctx.beginPath(); ctx.arc(0, 0, r, 0, TAU); ctx.stroke();
        ctx.strokeStyle = `rgba(40,6,10,${a * 0.6})`; ctx.lineWidth = r * 0.02; ctx.beginPath(); ctx.arc(0, 0, r * 1.09, 0, TAU); ctx.stroke();
        ctx.restore();
        if (node && melodyK > 0.05) glow(ctx, cx, cy, r * 1.3, '#ffe0a0', 0.12 * melodyK * a);
    }
    // particles streaming past (the current), and the virions riding inward
    const r1 = rngFrom(5);
    for (let i = 0; i < 90; i++) { const a = r1() * TAU, ph = (r1() + z * (0.3 + r1() * 0.3)) % 1, d = 1 - ph, r = 30 / Math.max(0.03, d) * (0.5 + r1() * 0.4);
        if (r > 1500) continue; glow(ctx, cx + Math.cos(a) * r, cy + Math.sin(a) * r * 1.1, 6 + 30 * (1 - d), '#ffd0a0', 0.5 * (1 - d)); }
    const r2 = rngFrom(9), nv = Math.round(14 * inf);
    for (let i = 0; i < nv; i++) { const a = r2() * TAU, ph = (r2() + z * 0.18) % 1, d = 1 - ph, r = 26 / Math.max(0.05, d) * (0.4 + r2() * 0.35);
        if (r > 1300) continue; hpVirion(ctx, cx + Math.cos(a) * r, cy + Math.sin(a) * r * 1.1, 0.25 / Math.max(0.12, d) * 0.6, a + Math.PI, t + i, { glow: d < 0.6 }); }
}
// a neuron: soma with branching dendrites and an axon; infected k 0..1 turns it red and swells it
function hpNeuron(ctx, x, y, s, seed, t, k = 0) {
    const r = rngFrom(seed), cA = col(mix('#ffd0a0', '#ff3020', k)), cB = col(mix('#a05a40', '#8a1010', k));
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    ctx.strokeStyle = cB; ctx.lineCap = 'round';
    const br = (x0, y0, a, len, w, d) => { const x1 = x0 + Math.cos(a) * len, y1 = y0 + Math.sin(a) * len; ctx.lineWidth = w; ctx.beginPath(); ctx.moveTo(x0, y0); ctx.quadraticCurveTo((x0 + x1) / 2 + Math.sin(a) * 10, (y0 + y1) / 2, x1, y1); ctx.stroke(); if (d < 3) { br(x1, y1, a - 0.5 - r() * 0.3, len * 0.65, w * 0.6, d + 1); br(x1, y1, a + 0.4 + r() * 0.3, len * 0.65, w * 0.6, d + 1); } };
    for (let i = 0; i < 6; i++) br(0, 0, i / 6 * TAU + r(), 70 + r() * 40, 10, 0);
    glow(ctx, 0, 0, 140, k > 0.3 ? '#ff3020' : '#ffb070', 0.3 + 0.4 * k);
    ctx.fillStyle = rg(ctx, -8, -8, 2, 40 + 10 * k, [[0, '#fff0d8'], [0.5, cA], [1, cB]]); ellipse(ctx, 0, 0, 36 + 8 * k, 32 + 8 * k); ctx.fill();
    ctx.strokeStyle = '#2a0808'; ctx.lineWidth = 2.5; ctx.stroke();
    ctx.fillStyle = col(mix('#7a3a2a', '#3a0808', k)); ellipse(ctx, 2, 2, 12, 11); ctx.fill();
    ctx.restore();
}
// the network: nodes on a jittered grid, edges between near neighbours; the infection front spreads from (ix, iy)
function hpBrainNet(ctx, t, front, o = {}) {
    const r = rngFrom(o.seed || 12), nodes = [];
    for (let j = 0; j < 15; j++) for (let i = 0; i < 10; i++) nodes.push([-680 + i * 190 + (r() - 0.5) * 120 + (j % 2) * 90, -500 + j * 210 + (r() - 0.5) * 120, Math.floor(r() * 999)]);
    const ox = o.ix ?? 540, oy = o.iy ?? 1700;
    ctx.fillStyle = rg(ctx, W / 2, H / 2, 50, 1800, [[0, '#3a0c18'], [1, '#08020a']]); ctx.fillRect(-1500, -1500, W + 3000, H + 3000);
    // signals along edges: pulses travel on the kicks
    const kp = (t / BEAT) % 1;
    for (const a of nodes) for (const b of nodes) { const d = Math.hypot(a[0] - b[0], a[1] - b[1]); if (d < 10 || d > 260 || a[0] > b[0]) continue;
        const ka = clamp((front - Math.hypot(a[0] - ox, a[1] - oy)) / 200), kb = clamp((front - Math.hypot(b[0] - ox, b[1] - oy)) / 200), k = (ka + kb) / 2;
        ctx.strokeStyle = col(mix('#a0603a', '#ff2a1a', k), 0.35 + 0.4 * k); ctx.lineWidth = 3 + 3 * k; ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.quadraticCurveTo((a[0] + b[0]) / 2 + 20, (a[1] + b[1]) / 2 - 20, b[0], b[1]); ctx.stroke();
        glow(ctx, lerp(a[0], b[0], kp), lerp(a[1], b[1], kp), 22, k > 0.5 ? '#ff4030' : '#ffd0a0', 0.5); }
    for (const [x, y, sd] of nodes) { const k = clamp((front - Math.hypot(x - ox, y - oy)) / 200); hpNeuron(ctx, x, y, 0.85, sd, t, k);
        if (k > 0.2) for (let v = 0; v < 2; v++) { const a = t * 1.5 + sd + v * 3; hpVirion(ctx, x + Math.cos(a) * 60, y + Math.sin(a) * 50, 0.35, a + 1.6, t, { glow: false }); } }
}

// ---------------------------------------------------------------- 16.522 – 18.261  GONG · time-lapse over the terraces: months pass, Made plants rice
shot(16.522, 18.261, (ctx, tl, t) => {
    const u = span(t, 16.522, 18.261);
    const c = hpCam([[0, { x: -60, y: 0, z: 1.06 }], [1.739, { x: 60, y: -40, z: 1.0 }]], tl, t, { drift: 2 });
    // day → dusk → night → day: the sun and moon race over Agung (the time-lapse), cross-dissolved per bar quarter
    const phases = ['day', 'dusk', 'night', 'day'], q = u * 3, i = Math.min(2, Math.floor(q)), f = smooth(q - i);
    setFields(ctx, t, c, { tod: phases[i], sun: phases[i] === "night" ? null : [200 + 700 * (q % 1), 300 + 300 * Math.abs(q % 1 - 0.5), 60], moon: phases[i] === "night" ? [800 - 600 * (q % 1), 260, 50] : null });
    if (f > 0.02) { ctx.save(); ctx.globalAlpha = f; setFields(ctx, t, c, { tod: phases[i + 1] }); ctx.restore(); }
    L(ctx, c, 1.0, () => {
        // farmers bending in the paddy, planting on the kicks (one bob per beat)
        [[3, 560, 1560, 0.7, HP2.made], [511, 240, 1420, 0.5], [512, 860, 1440, 0.52], [513, 400, 1340, 0.4], [514, 720, 1330, 0.38]].forEach(([sd, x, y, s, ch]) => {
            hpFig(ctx, ch || bali(sd, { male: sd % 2 === 1 }), HPOSE(sd, { x, y, s, light: phases[i] === 'night' ? LT.nightB : LT.day, after: (p, tt) => { const b = decayFrom('kick', tt + (sd % 3) * 0.05, 0.2); p.lean = 0.55 + 0.08 * b; p.spine = 0.2; p.pitch = 0.2; p.armL = { ik: [-40, 220 + 30 * b], bend: 1 }; p.armR = { ik: [50, 230 + 30 * b], bend: -1 }; p.hat = 'caping'; } }), t);
        });
        // water reflections ripple where hands touch the water
        for (const e of evsIn('kick', t - 1.2, t + 0.01)) hpRipple(ctx, 560 + (hash(e.t) - 0.5) * 500, 1600 + hash(e.t * 3) * 120, t, e.t, 100, 0.25, 2, 0.5);
    });
    // a calendar strip at the top: the months flip on each beat
    const months = ['DEC', 'JAN', 'FEB', 'MAR', 'APR', 'MAY'], mi = Math.min(5, Math.floor(u * 6));
    ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.font = '800 54px Inter'; ctx.textAlign = 'center'; ctx.lineWidth = 10; ctx.strokeStyle = 'rgba(0,0,0,0.85)'; ctx.lineJoin = 'round';
    months.forEach((m, k) => { const x = 540 + (k - mi) * 200 - (u * 6 - mi) * 0; ctx.globalAlpha = k === mi ? 1 : 0.35 * clamp(1 - Math.abs(k - mi) / 3); ctx.strokeText(m, x, 300); ctx.fillStyle = k === mi ? '#f2c063' : '#fff'; ctx.fillText(m, x, 300); });
    ctx.restore();
}, { post: { grade: 'rgba(60,60,40,0.08)', vig: 0.8 } });

// ---------------------------------------------------------------- 18.261 – 20.0  temple festival dance; the row snaps their heads on the angsel; Made rubs his leg
shot(18.261, 20.0, (ctx, tl, t) => {
    const c = hpCam([[0, { x: 80, y: 20, z: 1.08 }], [1.739, { x: -60, y: 0, z: 1.02 }]], tl, t, { drift: 3 });
    setCourt(ctx, t, c, { tod: 'dawn', statues: true, puddles: [[540, 1800, 260, 34]] });
    L(ctx, c, 1.0, () => {
        const snap = pulses([19.348, 19.674], t, 0.12);
        for (let i = 0; i < 5; i++) { const sd = 600 + i, x = 180 + i * 180, y = 1420 + (i % 2) * 30;
            const ch = bali(sd, { male: false, over: { top: '#e8b030', kamen: '#a8202a', kamenTrim: '#f2c040', sash: '#2a7a4a', flower: true } });
            hpFig(ctx, ch, HPOSE(sd, { style: 'sway', x, y, s: 0.6, light: LT.duskB, emo: 'calm', off: i * 0.05, after: (p) => { p.head += (i % 2 ? 1 : -1) * 0.25 * snap; p.lookX = (i % 2 ? 1 : -1) * 0.9 * snap; p.lidL = p.lidR = 1.2; } }), t);
        }
        // gamelan players on the left, foreground, mallets on the kotekan
        [[701, 70, 1720], [702, 250, 1760]].forEach(([sd, x, y]) => hpFig(ctx, bali(sd, { male: true }), HPOSE(sd, { x, y, s: 0.66, light: LT.duskB, after: (p, tt) => { const h = pulses(evsIn('kotekan', tt - 0.3, tt + 0.02).map(e => e.t), tt, 0.05); p.armL = { ik: [-50, 70 + 40 * h], bend: 1 }; p.armR = { ik: [60, 70 + 40 * (1 - h)], bend: -1 }; p.lean = 0.15; } }), t));
        // Made at the right edge, bending to rub his calf, a wince
        hpFig(ctx, HP2.made, HPOSE(3, { x: 940, y: 1760, s: 0.75, light: LT.duskB, emo: 'worry', emoK: 0.7, flip: true, after: (p) => { p.lean = 0.45; p.spine = 0.2; p.armR = { ik: [40, 300], bend: -1 }; p.lookY = 0.6; } }), t);
    });
}, { post: { grade: 'rgba(120,60,40,0.1)', vig: 0.85 } });

// ---------------------------------------------------------------- 20.0 – 21.739  the healed scar, huge; we dive through the skin into a nerve ending
shot(20.0, 21.739, (ctx, tl, t) => {
    const u = span(t, 20.0, 21.739), dive = easeIn(span(t, 20.6, 21.739), 2);
    ctx.save(); ctx.translate(540, 860); ctx.scale(1 + dive * 4, 1 + dive * 4); ctx.translate(-540, -860);
    // skin macro: warm brown, pores, fine lines; the scar: two pale crescents of tooth marks
    ctx.fillStyle = rg(ctx, 540, 860, 40, 1300, [[0, '#b07a52'], [0.6, '#8a5a3a'], [1, '#3a2014']]); ctx.fillRect(-100, -100, 1300, 2200);
    const r = rngFrom(3); ctx.fillStyle = 'rgba(60,30,16,0.35)'; for (let i = 0; i < 260; i++) { ellipse(ctx, r() * 1080, r() * 1920, 2 + r() * 3, 2 + r() * 2); ctx.fill(); }
    ctx.strokeStyle = 'rgba(70,36,20,0.3)'; ctx.lineWidth = 2; for (let i = 0; i < 30; i++) { const y = r() * 1920; ctx.beginPath(); ctx.moveTo(-50, y); ctx.bezierCurveTo(300, y + 40, 700, y - 40, 1130, y + 10); ctx.stroke(); }
    for (const sd of [-1, 1]) for (let k = -3; k <= 3; k++) { const x = 540 + k * 50, y = 860 + sd * (110 - k * k * 6); ctx.fillStyle = 'rgba(230,170,150,0.85)'; ellipse(ctx, x, y, 16, 10, sd * k * 0.1); ctx.fill(); ctx.strokeStyle = 'rgba(120,40,40,0.5)'; ctx.lineWidth = 2; ctx.stroke(); }
    // under the skin (revealed as we dive): a glowing nerve branching up out of frame, virions slipping into it on the drips
    ctx.globalAlpha = clamp(u * 1.5 - 0.2);
    ctx.strokeStyle = 'rgba(255,200,140,0.75)'; ctx.lineCap = 'round';
    const nerve = (x0, y0, x1, y1, w) => { ctx.lineWidth = w; ctx.beginPath(); ctx.moveTo(x0, y0); ctx.bezierCurveTo(x0 + 40, (y0 + y1) / 2, x1 - 40, (y0 + y1) / 2, x1, y1); ctx.stroke(); };
    glow(ctx, 540, 600, 500, '#ff9050', 0.3 * ctx.globalAlpha); nerve(540, 860, 560, -200, 22); nerve(540, 860, 380, 1100, 10); nerve(540, 860, 720, 1080, 10); nerve(560, 400, 820, 260, 8); nerve(560, 300, 300, 150, 8);
    for (const e of evsIn('drip', 19.0, t + 0.01)) { const v = (t - e.t) / 1.4; if (v > 1) continue; const yy = lerp(880, -100, easeIn(v, 1.4)); hpVirion(ctx, 545 + Math.sin(v * 9 + e.t) * 10, yy, 0.8, -Math.PI / 2, t); }
    ctx.restore();
    impactBloom(ctx, t, 20.0, '#ffd8b0', 0.2, 0.25);
}, { post: { grade: 'rgba(140,40,30,0.12)', vig: 1.0 } });

// ---------------------------------------------------------------- 21.739 – 23.478  inside the axon: the rings rush past on the kicks, the virions ride toward the brain
shot(21.739, 23.478, (ctx, tl, t) => {
    const u = span(t, 21.739, 23.478);
    hpNerveTunnel(ctx, t, { inf: 0.6 + 0.6 * u, vx: Math.sin(t * 0.9) * 40, vy: Math.cos(t * 0.7) * 30, speed: 1 + u });
    // a lead virion in the foreground, riding with us
    hpVirion(ctx, 540 + Math.sin(t * 2) * 40, 1250 + Math.cos(t * 1.7) * 30, 2.4, -Math.PI / 2 + Math.sin(t) * 0.1, t);
    // depth label: the distance counter (illustrative)
    hpWarp(ctx, t, 0.2 * decayFrom('kick', t, 0.12), 0.01, 10, 4, 12);
}, { post: { grade: 'rgba(120,20,20,0.12)', vig: 1.1, grain: 0.06 } });

// ---------------------------------------------------------------- 23.478 – 25.217  KEMPUR · the brain: the infection spreads through the network; pull back to his head
shot(23.478, 25.217, (ctx, tl, t) => {
    const u = span(t, 23.478, 25.217), front = 100 + 1900 * easeIn(span(t, 23.478, 24.9), 1.3), pull = easeInOut(span(t, 24.35, 25.217), 2);
    ctx.save(); ctx.translate(540, 860); const z = lerp(1.15, 0.36, pull); ctx.scale(z, z); ctx.translate(-540, -960);
    hpBrainNet(ctx, t, front, { ix: 540, iy: 1900 });
    ctx.restore();
    if (pull > 0.01) {   // the head in profile around the network: dark silhouette, the brain glowing inside
        ctx.save(); ctx.globalAlpha = pull;
        ctx.fillStyle = '#0a0406'; ctx.beginPath(); ctx.rect(0, 0, W, H);
        const hx = 540, hy = 860, R = 420;
        ctx.moveTo(hx + R, hy); ctx.ellipse(hx, hy, R, R * 1.05, 0, 0, TAU, true); ctx.fill('evenodd');
        ctx.fillStyle = '#0a0406'; ctx.beginPath(); ctx.moveTo(hx - R * 0.9, hy + 200); ctx.quadraticCurveTo(hx - R * 1.2, hy + 360, hx - R * 0.95, hy + 460); ctx.lineTo(hx - 200, hy + 1100); ctx.lineTo(hx + 300, hy + 1100); ctx.lineTo(hx + 280, hy + 420); ctx.closePath(); ctx.fill();
        ctx.strokeStyle = 'rgba(255,120,90,0.8)'; ctx.lineWidth = 6; ctx.beginPath(); ctx.ellipse(hx, hy, R, R * 1.05, 0, 0, TAU); ctx.stroke();
        ctx.restore();
    }
    impactBloom(ctx, t, 23.478, '#ff6040', 0.35, 0.35);
}, { post: { grade: 'rgba(140,20,30,0.14)', vig: 1.1 } });

// ---------------------------------------------------------------- 25.217 – 26.957  the fever: under the net, Ayu wipes his brow; he jolts on the angsel
shot(25.217, 26.957, (ctx, tl, t) => {
    const jolt = pulses([26.304, 26.63], t, 0.12);
    const c = hpCam([[0, { x: -40, y: 80, z: 1.12 }], [1.739, { x: 20, y: 40, z: 1.2 }]], tl, t, { drift: 2, shake: 10 * jolt });
    setBale(ctx, t, c, { net: 1, lampX: 880, lampY: 720, rain: 1, doorX: -400 });
    L(ctx, c, 1.0, () => {
        // Ayu kneeling at his head with a damp cloth
        hpFig(ctx, HPC.ayu, HPOSE(11, { x: 1000, y: 1330, s: 1.0, light: LT.lampR, emo: 'worry', emoK: 1, look: -1, flip: true, after: (p, tt) => { p.lean = 0.45; p.handR = Object.assign({}, H_GRIP, { prop: 'cloth' }); const w = Math.sin((tt / BEAT) * Math.PI) * 20; p.armR = { ik: [130 + w, 120], bend: -1 }; p.lookY = 0.8; p.lookX = 0.5; } }), t);
        // Made lying on the mat (the figure rotated to lie along the floor), sweating, shivering on the kotekan
        ctx.save(); ctx.translate(260, 1240); ctx.rotate(Math.PI / 2 - 0.04 - jolt * 0.06); ctx.translate(-260, -1240);
        hpFig(ctx, HP2.made, HPOSE(3, { x: 260, y: 1240, s: 0.9, light: LT.lampR, emo: 'fear', emoK: 0.8, after: (p, tt) => { const sh = tremor(tt, 1.5, 4); Object.assign(p, { sick: 0.6, sweat: 1, lidL: 0.55 + 0.6 * jolt, lidR: 0.55 + 0.6 * jolt, lookX: 0.6, mouthOpen: 0.1 + 0.2 * jolt, pitch: -0.1 * jolt }); p.armR = { ik: [40 + sh.x, 40 + sh.y], bend: -1 }; p.armL = { ik: [-100, 140], bend: 1 }; p.handR = H_GRIP; } }), t);
        ctx.restore();
    });
    // foreground: the water bowl he cannot touch, ringing on every water note
    L(ctx, c, 1.15, () => { const bx = 600, by = 1720;
        inked(ctx, () => { ctx.beginPath(); ctx.moveTo(bx - 190, by - 40); ctx.quadraticCurveTo(bx - 180, by + 110, bx, by + 120); ctx.quadraticCurveTo(bx + 180, by + 110, bx + 190, by - 40); ctx.closePath(); }, '#4a2c14', { lw: 4 });
        hpPuddle(ctx, bx, by - 40, 186, 40, t, evsIn('water', t - 1.3, t + 0.01).map(e => ({ t: e.t, x: bx + (hash(e.t) - 0.5) * 160, y: by - 40, R: 150 })), { c0: 'rgba(150,170,180,0.8)', c1: 'rgba(60,70,80,0.85)' });
        glow(ctx, bx - 60, by - 50, 120, '#ffd8a0', 0.2); });
    // the net in front, breathing
    L(ctx, c, 1.25, () => { ctx.fillStyle = 'rgba(235,235,225,0.10)'; ctx.fillRect(-200, -200, 1500, 2400); ctx.strokeStyle = 'rgba(240,240,230,0.12)'; ctx.lineWidth = 2; for (let k = 0; k < 30; k++) { ctx.beginPath(); ctx.moveTo(-100 + k * 45 + Math.sin(t + k) * 6, -200); ctx.lineTo(-100 + k * 45 + Math.sin(t * 1.3 + k) * 12, 2200); ctx.stroke(); } });
}, { post: { grade: 'rgba(150,90,20,0.16)', vig: 1.0 } });

// ---------------------------------------------------------------- 26.957 – 28.696  Putu at the door, frightened; over her shoulder, her father sits up shaking
shot(26.957, 28.696, (ctx, tl, t) => {
    const c = hpCam([[0, { x: 0, y: 0, z: 1.0 }], [1.739, { x: 40, y: -20, z: 1.08 }]], tl, t, { drift: 3 });
    setBale(ctx, t, c, { net: 1, lampX: 300, lampY: 760, rain: 1, doorX: 760 });
    L(ctx, c, 0.9, () => {
        hpFig(ctx, HP2.made, HPOSE(3, { x: 420, y: 1540, s: 0.95, light: LT.lamp, emo: 'terror', emoK: 0.8, after: (p, tt) => { const sh = tremor(tt, 2.5, 4); Object.assign(p, { sick: 0.65, sweat: 1, kneel: 1, spasm: 0.3 * decayFrom('clap', tt, 0.15) }); p.armL = { ik: [-50 + sh.x, 40 + sh.y], bend: 1 }; p.armR = { ik: [50 - sh.x, 40 + sh.y], bend: -1 }; p.handL = H_OPEN; p.handR = H_OPEN; p.lookY = 0.7; p.head += sh.x * 0.003; } }), t);
    });
    // Putu, foreground right, at the door frame, hands over her mouth
    L(ctx, c, 1.2, () => { hpFig(ctx, HPC.putu, HPOSE(21, { x: 880, y: 2050, s: 1.9, light: LT.lamp, emo: 'fear', emoK: 1, look: -1, flip: true, after: (p) => { p.handL = H_CUP; p.handR = H_CUP; p.armL = { ik: [-14, -110], bend: 1 }; p.armR = { ik: [14, -104], bend: -1 }; p.lookX = -0.7; } }), t);
        hpInk(ctx, () => { ctx.beginPath(); ctx.rect(1000, -200, 140, 2400); }, '#3a2010'); });
}, { post: { grade: 'rgba(150,80,20,0.16)', vig: 1.0 } });

// ---------------------------------------------------------------- 28.696 – 30.435  his POV: the lamp doubles, the room swims; the riser whips us into the night
shot(28.696, 30.435, (ctx, tl, t) => {
    const u = span(t, 28.696, 30.435), rise = easeIn(span(t, 29.13, 30.435), 2);
    const c = hpCam([[0, { x: 0, y: 0, z: 1.0, r: 0 }], [1.739, { x: -80, y: 0, z: 1.35, r: 0.12 }]], tl, t, { drift: 8 });
    setBale(ctx, t, c, { net: 0, lampX: 540, lampY: 820, rain: 1, doorX: 820 });
    L(ctx, c, 1.0, () => { hpFig(ctx, HPC.ayu, HPOSE(11, { x: 560, y: 2600, s: 2.1, light: LT.lamp, emo: 'worry', emoK: 1, after: (p) => { p.lean = 0.2; p.lookY = 0.3; p.handR = Object.assign({}, H_CUP, { prop: 'bowl' }); p.armR = { ik: [60, -20], bend: -1 }; } }), t); });
    hpDouble(ctx, 0.5 + rise, 26 + 60 * rise, 8, 0.4);
    hpWarp(ctx, t, 0.4 + rise, 0.008, 30, 2.5, 10);
    hpBulge(ctx, 0.5 * rise);
    if (rise > 0.6) flash(ctx, (rise - 0.6) * 1.5, '255,255,255');
}, { post: { grade: 'rgba(160,90,20,0.2)', vig: 1.2 } });
