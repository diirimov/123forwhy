// mosquito.js — an illustrated Aedes aegypti (the yellow-fever mosquito), side view, articulated.
// mosquito(ctx, x, y, size, o): (x,y) = thorax centre, size = body length in px (head to abdomen tip).
// o: t, dir (+1 faces right), pose 'stand'|'bite'|'fly', blood 0..1, wing (beat phase override), tilt, L (light dir), detail, blur
const MQ = {
    black: '#141216', dark: '#22202a', scale: '#f2efe8', eye: '#0a0a10',
    legs: [ // attach x,y (units), base angles [femur, tibia, tarsus] for 'stand' (radians, 0 = pointing right/forward, +down)
        { ax: 7, ay: 9, stand: [0.75, 1.45, 1.2], fly: [1.0, 1.6, 1.9], bite: [0.6, 1.4, 1.15] },     // fore
        { ax: 1, ay: 11, stand: [1.7, 1.95, 1.7], fly: [2.0, 2.3, 2.4], bite: [1.65, 1.9, 1.75] },    // mid
        { ax: -5, ay: 10, stand: [2.35, 3.75, 4.35], fly: [2.4, 2.7, 2.9], bite: [2.3, 3.7, 4.3] },    // hind (raised and curled: the Aedes pose)
    ],
};
function mqSeg(ctx, a, b, w0, w1, c, band) {
    taper(ctx, [a, b], w0, w1, c, 1);
    if (band) { const m = lerp2(a, b, 0.04); ctx.fillStyle = col(MQ.scale, 0.95); ctx.beginPath(); ctx.arc(m[0], m[1], w0 * 0.62, 0, TAU); ctx.fill(); }
}
function mosquito(ctx, x, y, size, o = {}) {
    const t = o.t || 0, dir = o.dir ?? 1, pose = o.pose || 'stand', blood = o.blood || 0, k = size / 100;
    const det = o.detail ?? clamp((size - 30) / 200, 0, 1);
    ctx.save(); ctx.translate(x, y); ctx.rotate(o.tilt || 0); ctx.scale(k * dir, k);
    const breathe = Math.sin(t * 7) * 0.6;
    // ---------------------------------------------------------------- legs (far side first, dimmer)
    const drawLegs = (side) => {
        for (let i = 0; i < 3; i++) {
            const lg = MQ.legs[i], base = lg[pose] || lg.stand;
            const tw = (pose === 'fly' ? Math.sin(t * 9 + i) * 0.08 : Math.sin(t * 2.3 + i * 1.7 + side) * 0.03) + (side < 0 ? 0.18 : 0);
            const lens = [i === 2 ? 30 : 26, i === 2 ? 30 : 26, i === 2 ? 34 : 34];
            let p = [lg.ax + side * 1.5, lg.ay + (side < 0 ? -1 : 0)], ang = base[0] + tw;
            const c = side < 0 ? '#2a2830' : MQ.black;
            const pts = [p];
            for (let s = 0; s < 3; s++) {
                if (s > 0) ang += (base[s] - (s === 1 ? 0 : 0)) * 0 + 0;
                const a = s === 0 ? base[0] + tw : s === 1 ? base[0] + tw + (base[1] - base[0]) : base[0] + tw + (base[2] - base[0]) + (o.flex || 0);
                const q = [p[0] + Math.cos(a) * lens[s], p[1] + Math.sin(a) * lens[s]];
                if (o.groundY != null && q[1] > o.groundY) { q[1] = o.groundY + (s === 2 ? 0 : -1); if (s < 2) q[0] = p[0] + Math.sign(Math.cos(a) || 1) * Math.sqrt(Math.max(0, lens[s] ** 2 - (q[1] - p[1]) ** 2)); }
                pts.push(q);
                const w0 = [1.9, 1.4, 1.0][s], w1 = [1.6, 1.1, 0.45][s];
                mqSeg(ctx, p, q, w0, w1, c, false);
                // white bands: at the base of tarsal segments and the knee
                if (s === 2) for (let b = 0; b < 4; b++) { const m = lerp2(p, q, b * 0.22 + 0.02); ctx.fillStyle = col(MQ.scale, side < 0 ? 0.6 : 0.95); ctx.beginPath(); ctx.ellipse(m[0], m[1], 1.0 - b * 0.15, 1.0 - b * 0.15, 0, 0, TAU); ctx.fill(); }
                if (s === 1) { ctx.fillStyle = col(MQ.scale, side < 0 ? 0.5 : 0.9); ctx.beginPath(); ctx.arc(p[0], p[1], 1.2, 0, TAU); ctx.fill(); }
                // fine bristles along tibia
                if (det > 0.3 && s === 1) { ctx.strokeStyle = col('#3a3440', 0.7); ctx.lineWidth = 0.35; for (let b = 1; b < 7; b++) { const m = lerp2(p, q, b / 7), nx = -Math.sin(a), ny = Math.cos(a); ctx.beginPath(); ctx.moveTo(m[0], m[1]); ctx.lineTo(m[0] + nx * 2.4 + Math.cos(a) * 1.5, m[1] + ny * 2.4 + Math.sin(a) * 1.5); ctx.stroke(); } }
                p = q;
            }
            // tarsal claw
            ctx.strokeStyle = col(c); ctx.lineWidth = 0.6; ctx.beginPath(); ctx.moveTo(p[0], p[1]); ctx.lineTo(p[0] + 1.5, p[1] + 1.4); ctx.stroke();
        }
    };
    drawLegs(-1);
    // ---------------------------------------------------------------- wings (behind body, far wing first)
    const beat = o.wing ?? (pose === 'fly' ? (t * 480) % 1 : null);
    const drawWing = (far) => {
        let ang = -0.12, sq = 1;
        if (beat != null) { ang = -0.9 + Math.sin(beat * TAU) * 1.05; sq = 0.45 + 0.55 * Math.abs(Math.cos(beat * TAU)); }
        if (far) ang -= 0.08;
        ctx.save(); ctx.translate(-2, -10); ctx.rotate(Math.PI + ang); ctx.scale(1, sq * (far ? 0.8 : 1));
        const L = 66, Wd = 9;
        const wp = (ctx2) => { ctx2.beginPath(); ctx2.moveTo(0, 0); ctx2.bezierCurveTo(L * 0.3, -Wd * 1.1, L * 0.85, -Wd * 1.2, L, -1); ctx2.bezierCurveTo(L * 0.85, Wd * 0.9, L * 0.35, Wd * 0.8, 0, 1.5); ctx2.closePath(); };
        if (beat != null && !o.crisp) {   // motion blur: a fan of faint copies
            for (let i = -3; i <= 3; i++) { ctx.save(); ctx.rotate(i * 0.12); wp(ctx); ctx.fillStyle = 'rgba(200,215,235,0.05)'; ctx.fill(); ctx.restore(); }
        }
        wp(ctx);
        // thin-film iridescence
        const g = ctx.createLinearGradient(0, -Wd, L, Wd);
        g.addColorStop(0, 'rgba(180,200,230,0.18)'); g.addColorStop(0.3, 'rgba(160,230,210,0.22)'); g.addColorStop(0.55, 'rgba(230,180,230,0.22)'); g.addColorStop(0.8, 'rgba(240,220,160,0.18)'); g.addColorStop(1, 'rgba(180,200,240,0.14)');
        ctx.fillStyle = g; ctx.fill();
        ctx.strokeStyle = 'rgba(30,30,40,0.55)'; ctx.lineWidth = 0.7; ctx.stroke();
        if (det > 0.15) {   // veins
            ctx.strokeStyle = 'rgba(40,40,52,0.6)'; ctx.lineWidth = 0.5;
            for (const [a1, b1, e] of [[-0.5, -6, 0.95], [0.2, -3, 1.0], [0.6, 0, 0.98], [0.3, 3, 0.9], [-0.2, 6, 0.75]]) { ctx.beginPath(); ctx.moveTo(2, a1); ctx.quadraticCurveTo(L * 0.5, b1 * 0.9, L * e, b1 * 0.7); ctx.stroke(); }
            ctx.beginPath(); ctx.moveTo(L * 0.45, -3); ctx.lineTo(L * 0.5, 2); ctx.stroke();
            // scale fringe on the trailing edge
            ctx.strokeStyle = 'rgba(30,30,40,0.35)'; for (let i = 0; i < 26; i++) { const u = i / 26, px = L * u, py = Wd * 0.8 * Math.sin(Math.PI * u) + 1; ctx.beginPath(); ctx.moveTo(px, py); ctx.lineTo(px - 1.2, py + 2.2); ctx.stroke(); }
            // specular glint
            ctx.fillStyle = 'rgba(255,255,255,0.35)'; ctx.beginPath(); ctx.ellipse(L * 0.35, -3, 9, 1.4, -0.06, 0, TAU); ctx.fill();
        }
        ctx.restore();
    };
    drawWing(true);
    // ---------------------------------------------------------------- abdomen (8 segments, white basal bands; swells red with blood)
    const segN = 8, abd = [];
    const swell = 1 + blood * 0.75;
    for (let i = 0; i <= segN; i++) {
        const u = i / segN, ax = -9 - u * 58, ay = 4 + Math.sin(u * 2.4) * 3 + u * u * 4 + breathe * u;
        const w = (6.8 + Math.sin(Math.PI * Math.min(1, u * 1.25)) * 2.6 * swell) * (1 - u * 0.55) * (1 + blood * 0.35 * Math.sin(Math.PI * u));
        abd.push([ax, ay, w]);
    }
    const top = abd.map(a => [a[0], a[1] - a[2]]), bot = abd.map(a => [a[0], a[1] + a[2] * (1 + blood * 0.25)]).reverse();
    const abPath = [...top, [abd[segN][0] - 3, abd[segN][1]], ...bot];
    ctx.beginPath(); smoothPath(ctx, abPath, true, 0.5);
    ctx.fillStyle = col(MQ.dark); ctx.fill();
    ctx.save(); ctx.clip();
    if (blood > 0) {   // translucent belly showing the blood meal
        ctx.fillStyle = rg(ctx, -38, 8, 2, 30, [[0, col('#d82a1e', 0.95 * blood)], [0.7, col('#8a1010', 0.8 * blood)], [1, col('#3a0808', 0.4 * blood)]]); ctx.fillRect(-80, -20, 80, 50);
    }
    for (let i = 0; i < segN; i++) {
        const a = abd[i], b = abd[i + 1];
        // dorsal plate darker, a white band at each segment base (sides), the segment seam
        ctx.fillStyle = col(MQ.black, blood > 0 ? 0.75 - blood * 0.3 : 0.9); ctx.beginPath(); ctx.moveTo(a[0], a[1] - a[2]); ctx.lineTo(b[0], b[1] - b[2]); ctx.lineTo(b[0], b[1] - b[2] * 0.1); ctx.lineTo(a[0], a[1] - a[2] * 0.1); ctx.fill();
        ctx.fillStyle = col(MQ.scale, 0.9); ctx.beginPath(); ctx.ellipse(a[0] - 1.2, a[1] + a[2] * 0.45, 1.1, a[2] * 0.4, 0, 0, TAU); ctx.fill();
        ctx.strokeStyle = col('#000', 0.5); ctx.lineWidth = 0.6; ctx.beginPath(); ctx.moveTo(a[0], a[1] - a[2]); ctx.lineTo(a[0], a[1] + a[2]); ctx.stroke();
    }
    // specular along the back
    ctx.strokeStyle = 'rgba(255,255,255,0.28)'; ctx.lineWidth = 1.6; ctx.beginPath(); for (let i = 0; i <= segN; i++) { const a = abd[i]; i ? ctx.lineTo(a[0], a[1] - a[2] * 0.7) : ctx.moveTo(a[0], a[1] - a[2] * 0.7); } ctx.stroke();
    if (blood > 0.2) { ctx.fillStyle = 'rgba(255,200,190,0.45)'; ctx.beginPath(); ctx.ellipse(-36, 6, 12, 2.5, 0.05, 0, TAU); ctx.fill(); }
    ctx.restore();
    ctx.strokeStyle = col('#000', 0.7); ctx.lineWidth = 0.8; ctx.beginPath(); smoothPath(ctx, abPath, true, 0.5); ctx.stroke();
    // tip cerci + fine hairs
    if (det > 0.3) { ctx.strokeStyle = col('#3a3440', 0.6); ctx.lineWidth = 0.35; for (let i = 1; i < segN; i++) { const a = abd[i]; for (let h = 0; h < 3; h++) { ctx.beginPath(); ctx.moveTo(a[0] - h * 2, a[1] + a[2] * (1 + blood * 0.25)); ctx.lineTo(a[0] - h * 2 - 2, a[1] + a[2] * (1 + blood * 0.25) + 2.5); ctx.stroke(); } } }
    // ---------------------------------------------------------------- thorax: humped, black with the white lyre and silver side patches
    ctx.beginPath(); ctx.moveTo(-12, 6); ctx.bezierCurveTo(-14, -8, -4, -17, 6, -14); ctx.bezierCurveTo(15, -11, 17, -2, 15, 6); ctx.bezierCurveTo(10, 13, -6, 14, -12, 6); ctx.closePath();
    ctx.fillStyle = col(MQ.black); ctx.fill();
    ctx.save(); ctx.clip();
    ctx.fillStyle = rg(ctx, 2, -10, 1, 18, [[0, 'rgba(90,90,110,0.55)'], [1, 'rgba(0,0,0,0)']]); ctx.fillRect(-20, -20, 40, 40);
    // the lyre: two curved white lines on the scutum + a median pair
    ctx.strokeStyle = col(MQ.scale, 0.95); ctx.lineCap = 'round';
    ctx.lineWidth = 2.2; ctx.beginPath(); ctx.moveTo(10, -9); ctx.bezierCurveTo(4, -15, -4, -15, -8, -8); ctx.stroke();
    ctx.lineWidth = 1.1; ctx.beginPath(); ctx.moveTo(8, -12); ctx.lineTo(-6, -12.5); ctx.stroke();
    // silver scale patches on the side (pleura)
    for (const [px, py, r] of [[-3, 4, 1.6], [4, 6, 1.4], [9, 1, 1.1], [-8, 0, 1.1]]) { ctx.fillStyle = col(MQ.scale, 0.9); ctx.beginPath(); ctx.ellipse(px, py, r * 1.3, r, 0.3, 0, TAU); ctx.fill(); }
    // macro specular
    ctx.fillStyle = 'rgba(255,255,255,0.5)'; ctx.beginPath(); ctx.ellipse(2, -12, 6, 1.6, -0.15, 0, TAU); ctx.fill();
    ctx.restore();
    ctx.strokeStyle = col('#000', 0.8); ctx.lineWidth = 0.8; ctx.stroke();
    // halteres (balance knobs) behind the wing root
    ctx.strokeStyle = col('#c8c0b0', 0.8); ctx.lineWidth = 0.7; ctx.beginPath(); ctx.moveTo(-9, -3); ctx.lineTo(-15, -6); ctx.stroke(); ctx.fillStyle = col('#d8d0c0'); ctx.beginPath(); ctx.arc(-15.5, -6.5, 1.5, 0, TAU); ctx.fill();
    drawWing(false);
    // ---------------------------------------------------------------- head: big compound eye, antennae, palps, proboscis
    const hx = 19, hy = 3 + breathe * 0.2;
    // proboscis: 'bite' plunges down into the skin; otherwise forward and slightly down
    const pAng = pose === 'bite' ? 1.05 + Math.sin(t * 22) * 0.015 : pose === 'fly' ? 0.45 : 0.55;
    const pLen = pose === 'bite' ? 30 - (o.pierce || 0) * 10 : 40;
    const p0 = [hx + 6, hy + 4], p1 = [p0[0] + Math.cos(pAng) * pLen, p0[1] + Math.sin(pAng) * pLen];
    taper(ctx, [p0, lerp2(p0, p1, 0.5), p1], 2.2, 0.5, MQ.black, 1);
    ctx.fillStyle = col(MQ.scale, 0.8); const pb = lerp2(p0, p1, 0.55); ctx.beginPath(); ctx.arc(pb[0], pb[1], 1.2, 0, TAU); ctx.fill();
    // palps (short, white-tipped)
    const pa1 = [p0[0] + Math.cos(pAng - 0.25) * 9, p0[1] + Math.sin(pAng - 0.25) * 9];
    taper(ctx, [p0, pa1], 1.8, 1.4, MQ.black, 1); ctx.fillStyle = col(MQ.scale); ctx.beginPath(); ctx.arc(pa1[0], pa1[1], 1.3, 0, TAU); ctx.fill();
    // head capsule + eye
    ctx.fillStyle = col(MQ.dark); ctx.beginPath(); ctx.ellipse(hx, hy, 8.5, 8, 0.2, 0, TAU); ctx.fill();
    ctx.fillStyle = col(MQ.eye); ctx.beginPath(); ctx.ellipse(hx + 1, hy - 0.5, 7, 7.2, 0.2, 0, TAU); ctx.fill();
    if (det > 0.2) { ctx.save(); ctx.beginPath(); ctx.ellipse(hx + 1, hy - 0.5, 7, 7.2, 0.2, 0, TAU); ctx.clip(); ctx.strokeStyle = 'rgba(120,130,160,0.22)'; ctx.lineWidth = 0.4; for (let i = -8; i <= 8; i += 1.6) { ctx.beginPath(); ctx.moveTo(hx - 8 + i, hy - 8); ctx.lineTo(hx + 8 + i, hy + 8); ctx.moveTo(hx + 8 + i, hy - 8); ctx.lineTo(hx - 8 + i, hy + 8); ctx.stroke(); } ctx.restore(); }
    ctx.fillStyle = 'rgba(200,220,255,0.75)'; ctx.beginPath(); ctx.ellipse(hx + 3, hy - 4, 2.2, 1.3, -0.5, 0, TAU); ctx.fill();
    ctx.fillStyle = 'rgba(160,190,255,0.3)'; ctx.beginPath(); ctx.ellipse(hx - 1, hy + 3, 3, 1.4, 0.4, 0, TAU); ctx.fill();
    // white scales between the eyes (the clypeus) and on the top of the head
    ctx.fillStyle = col(MQ.scale, 0.95); ctx.beginPath(); ctx.ellipse(hx + 6, hy + 1.5, 1.6, 2.2, 0, 0, TAU); ctx.fill(); ctx.beginPath(); ctx.ellipse(hx - 3, hy - 7, 3, 1.4, 0.2, 0, TAU); ctx.fill();
    // antennae with whorls of hairs
    for (const s of [0, 1]) {
        const a0 = [hx + 5, hy - 3], aAng = -0.55 - s * 0.25 + Math.sin(t * 3 + s) * 0.04, len = 30;
        const a1 = [a0[0] + Math.cos(aAng) * len, a0[1] + Math.sin(aAng) * len];
        ctx.strokeStyle = col(s ? '#3a3640' : MQ.black); ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(...a0); ctx.lineTo(...a1); ctx.stroke();
        if (det > 0.15) { ctx.lineWidth = 0.35; for (let i = 1; i < 12; i++) { const m = lerp2(a0, a1, i / 12), h = 3.2 - i * 0.15; for (const sg of [-1, 1]) { ctx.beginPath(); ctx.moveTo(m[0], m[1]); ctx.lineTo(m[0] + Math.cos(aAng + sg * 1.2) * h, m[1] + Math.sin(aAng + sg * 1.2) * h); ctx.stroke(); } } }
    }
    drawLegs(1);
    // rim light (macro back light) along the top contour
    if (o.rim) { ctx.save(); ctx.globalCompositeOperation = 'screen'; ctx.strokeStyle = col(o.rim, 0.55); ctx.lineWidth = 1.2; ctx.beginPath(); ctx.moveTo(-12, -2); ctx.bezierCurveTo(-12, -10, -4, -17, 6, -14); ctx.stroke(); ctx.beginPath(); for (let i = 0; i <= segN; i++) { const a = abd[i]; i ? ctx.lineTo(a[0], a[1] - a[2]) : ctx.moveTo(a[0], a[1] - a[2]); } ctx.stroke(); ctx.restore(); }
    ctx.restore();
    return { tip: [x + dir * k * (p1[0]), y + k * p1[1]] };
}
// a distant mosquito: dark speck with a wing shimmer (for swarms)
function mqDot(ctx, x, y, s, t, seed = 0, a = 1) {
    if (s > 14) return mosquito(ctx, x, y, s * 4, { t: t + seed, pose: 'fly', dir: Math.sin(seed * 3.1) > 0 ? 1 : -1, detail: 0 });
    ctx.fillStyle = `rgba(20,18,24,${a})`; ctx.beginPath(); ctx.ellipse(x, y, s * 0.9, s * 0.32, 0.2, 0, TAU); ctx.fill();
    const w = Math.sin(t * 60 + seed * 7);
    ctx.fillStyle = `rgba(210,220,240,${0.35 * a})`; ctx.beginPath(); ctx.ellipse(x - s * 0.1, y - s * 0.5 * Math.abs(w), s * 0.7, s * 0.25, -0.3, 0, TAU); ctx.fill();
    ctx.strokeStyle = `rgba(20,18,24,${0.7 * a})`; ctx.lineWidth = Math.max(0.5, s * 0.08); ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + s * 0.4, y + s * 0.8); ctx.moveTo(x - s * 0.3, y); ctx.lineTo(x - s * 0.8, y + s * 0.6); ctx.stroke();
}
