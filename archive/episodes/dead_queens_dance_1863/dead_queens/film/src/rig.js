// ============================================================================
// V2 RIG — full-body 2D characters: skeleton FK/IK, articulated hands, expressive
// faces with per-character identity, costume layers, inked outlines, cel shading,
// and stateless spring follow-through for veils, hems, hair and rosaries.
// Units: head ≈ 100. Standing height ≈ 760. Origin = ground point between the feet.
// ============================================================================
'use strict';

// ----------------------------------------------------------------- small vec helpers
const V = {
    add: (a, b) => [a[0] + b[0], a[1] + b[1]], sub: (a, b) => [a[0] - b[0], a[1] - b[1]],
    mul: (a, k) => [a[0] * k, a[1] * k], rot: (a, r) => [a[0] * Math.cos(r) - a[1] * Math.sin(r), a[0] * Math.sin(r) + a[1] * Math.cos(r)],
    len: a => Math.hypot(a[0], a[1]), lerp: (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t],
    dir: r => [Math.sin(r), Math.cos(r)],          // angle 0 = pointing down (+y)
};

// ----------------------------------------------------------------- spring follow-through (stateless)
// integrates a damped spring chasing f(t) over the recent past; returns the lag (x - target)
function springLag(f, t, freq = 2.2, zeta = 0.32, win = 0.9) {
    const dt = 1 / 120, w = TAU * freq;
    let t0 = t - win, x = f(t0), v = 0;
    for (let tt = t0 + dt; tt <= t + 1e-9; tt += dt) {
        const target = f(tt);
        const a = w * w * (target - x) - 2 * zeta * w * v;
        v += a * dt; x += v * dt;
    }
    return x - f(t);
}

// ----------------------------------------------------------------- ink / shading primitives
const INK = '#120b10';
function inked(ctx, pathFn, fill, o = {}) {
    // fill, optional shadow gradient, rim light, outline
    pathFn(); ctx.fillStyle = fill; ctx.fill();
    if (o.shade) { ctx.save(); pathFn(); ctx.clip(); ctx.fillStyle = o.shade; ctx.fillRect(-4000, -4000, 8000, 8000); ctx.restore(); }
    if (o.rim && o.rimA > 0) {
        ctx.save(); pathFn(); ctx.clip();
        ctx.translate(-o.rimDx, -o.rimDy); pathFn(); ctx.lineWidth = o.rimW || 7; ctx.strokeStyle = col(o.rim, o.rimA); ctx.stroke();
        ctx.restore();
    }
    if (o.line !== false) { pathFn(); ctx.lineWidth = o.lw || 2.4; ctx.strokeStyle = o.lineCol || INK; ctx.lineJoin = 'round'; ctx.stroke(); }
}
// linear shade across a box, darker away from light
function shadeGrad(ctx, L, x0, y0, x1, y1, strength = 0.55, cool = '#0a0c22') {
    const lx = L.x || 0, ly = -0.4;
    const cx = (x0 + x1) / 2, cy = (y0 + y1) / 2, hw = (x1 - x0) / 2, hh = (y1 - y0) / 2;
    const g = ctx.createLinearGradient(cx + lx * hw, cy + ly * hh, cx - lx * hw, cy - ly * hh * 0.3);
    g.addColorStop(0, col(L.warm || '#ffc27a', 0.16 * (L.k ?? 1)));
    g.addColorStop(0.45, 'rgba(0,0,0,0)');
    g.addColorStop(1, col(cool, strength));
    return g;
}

// ----------------------------------------------------------------- CAST: identities
// face: w (width), jaw (0 round..1 square), chin, cheek, eye (size), eyeSp, tilt (eye upturn), lid (heavy lids),
// brow (thickness), arch, nose (length), noseW, hook, mouthW, lip (fullness), age, freckle, mole, skin, iris
const CAST = {
    jeanne: {
        name: 'Jeanne des Anges', costume: 'abbess', h: 0.93, shoulderTilt: 0.07,
        face: { w: 0.94, jaw: 0.25, chin: 1.05, cheek: 1.1, eye: 1.18, eyeSp: 1.0, tilt: 0.18, lid: 0.15, brow: 0.9, arch: 1.35, nose: 1.02, noseW: 0.9, hook: 0.25, mouthW: 0.92, lip: 1.05, age: 0.15, freckle: 0, mole: [14, 30], skin: '#ecd0bc', iris: '#5c7a46' },
    },
    grandier: {
        name: 'Urbain Grandier', costume: 'cassock', h: 1.08, male: true, hair: 'long',
        face: { w: 1.0, jaw: 0.85, chin: 1.1, cheek: 1.0, eye: 1.0, eyeSp: 1.04, tilt: -0.05, lid: 0.35, brow: 1.6, arch: 0.8, nose: 1.15, noseW: 1.1, hook: 0.35, mouthW: 1.05, lip: 0.95, age: 0.3, freckle: 0, skin: '#e3bfa2', iris: '#3a2214', beard: 'goatee' },
    },
    sophie: { name: 'Sœur Sophie', costume: 'nun', h: 0.98, face: { w: 1.08, jaw: 0.1, chin: 0.9, cheek: 1.2, eye: 1.08, eyeSp: 1.05, tilt: 0.05, lid: 0.05, brow: 0.8, arch: 1.0, nose: 0.88, noseW: 1.05, hook: 0, mouthW: 1.0, lip: 1.2, age: 0, freckle: 0.9, skin: '#f0d6c2', iris: '#3d5b80' } },
    agnes: { name: 'Sœur Agnès', costume: 'novice', h: 0.95, face: { w: 0.9, jaw: 0.15, chin: 0.95, cheek: 1.0, eye: 1.2, eyeSp: 0.96, tilt: 0.12, lid: 0, brow: 0.7, arch: 1.15, nose: 0.85, noseW: 0.85, hook: 0, mouthW: 0.9, lip: 1.1, age: 0, freckle: 0.3, skin: '#f3dccb', iris: '#6a4a2c' } },
    marthe: { name: 'Sœur Marthe', costume: 'nun', h: 1.0, face: { w: 1.02, jaw: 0.55, chin: 1.1, cheek: 0.9, eye: 0.9, eyeSp: 1.02, tilt: -0.12, lid: 0.55, brow: 1.1, arch: 0.7, nose: 1.2, noseW: 1.15, hook: 0.5, mouthW: 1.05, lip: 0.8, age: 0.85, freckle: 0, skin: '#e6c6ae', iris: '#4b3a2a' } },
    claire: { name: 'Sœur Claire', costume: 'nun', h: 1.04, face: { w: 0.88, jaw: 0.4, chin: 1.2, cheek: 1.25, eye: 1.0, eyeSp: 1.08, tilt: 0.25, lid: 0.25, brow: 0.75, arch: 1.25, nose: 1.0, noseW: 0.85, hook: 0.1, mouthW: 0.95, lip: 1.0, age: 0.25, freckle: 0, skin: '#d9b096', iris: '#2b1b12' } },
    louise: { name: 'Sœur Louise', costume: 'nun', h: 0.97, face: { w: 1.0, jaw: 0.3, chin: 1.0, cheek: 1.05, eye: 1.05, eyeSp: 1.0, tilt: 0.0, lid: 0.1, brow: 1.0, arch: 0.95, nose: 0.95, noseW: 1.0, hook: 0.05, mouthW: 0.85, lip: 1.15, age: 0.1, freckle: 0.2, skin: '#ecd2bb', iris: '#7a6a3a' } },
    isabeau: { name: 'Sœur Isabeau', costume: 'novice', h: 1.0, face: { w: 0.96, jaw: 0.2, chin: 1.0, cheek: 1.15, eye: 1.12, eyeSp: 1.06, tilt: -0.05, lid: 0.2, brow: 0.6, arch: 1.1, nose: 0.9, noseW: 0.9, hook: 0, mouthW: 0.95, lip: 1.25, age: 0, freckle: 0.6, skin: '#f2d9c8', iris: '#4d6d78' } },
    exorcist: { name: 'Père Lactance', costume: 'friar', h: 1.02, male: true, hair: 'tonsure', face: { w: 1.12, jaw: 0.7, chin: 0.9, cheek: 1.0, eye: 0.9, eyeSp: 1.0, tilt: -0.1, lid: 0.5, brow: 1.5, arch: 0.6, nose: 1.25, noseW: 1.3, hook: 0.2, mouthW: 1.1, lip: 0.85, age: 0.6, freckle: 0, skin: '#ddb497', iris: '#2a1d14', beard: 'full' } },
    priest: { name: 'Abbé Mignon', costume: 'surplice', h: 1.0, male: true, hair: 'short', face: { w: 0.95, jaw: 0.6, chin: 1.15, cheek: 0.9, eye: 0.95, eyeSp: 0.95, tilt: 0.0, lid: 0.45, brow: 1.2, arch: 0.9, nose: 1.1, noseW: 0.9, hook: 0.6, mouthW: 0.85, lip: 0.7, age: 0.5, freckle: 0, skin: '#e6c7b0', iris: '#3a3020' } },
    judge: { name: 'Laubardemont', costume: 'judge', h: 1.03, male: true, hair: 'grey', face: { w: 1.02, jaw: 0.8, chin: 1.0, cheek: 0.95, eye: 0.85, eyeSp: 0.98, tilt: -0.2, lid: 0.7, brow: 1.4, arch: 0.5, nose: 1.2, noseW: 1.0, hook: 0.7, mouthW: 0.95, lip: 0.6, age: 0.75, freckle: 0, skin: '#e2c0a6', iris: '#3c3c40', beard: 'moustache' } },
};
// townsfolk generator: varied men & women
function townsperson(seed) {
    const r = rngFrom(seed * 911 + 7); r(); const male = (seed * 7) % 5 < 3;
    const skins = ['#ecd0bc', '#e0b79b', '#d4a888', '#f0d8c8', '#c99a7c'], irises = ['#3a2a1c', '#4d6d78', '#5c7a46', '#2b1b12'];
    const clothes = male ? ['#5a3a24', '#3c3a44', '#6e2a24', '#46503a', '#2e2a2a'] : ['#7a2a2a', '#3d4a5e', '#6b5a3a', '#4a2a3e', '#5e4a2e'];
    return {
        name: 'town' + seed, costume: male ? 'townman' : 'townwoman', male, h: 0.92 + r() * 0.16, hair: male ? (r() < .5 ? 'short' : 'long') : 'coif',
        cloth: clothes[Math.floor(r() * clothes.length)], hat: male && r() < 0.7,
        face: { w: 0.9 + r() * 0.22, jaw: male ? 0.5 + r() * 0.5 : r() * 0.4, chin: 0.9 + r() * 0.25, cheek: 0.9 + r() * 0.3, eye: 0.85 + r() * 0.3, eyeSp: 0.95 + r() * 0.1, tilt: (r() - .5) * 0.3, lid: r() * 0.6, brow: male ? 1 + r() * 0.6 : 0.6 + r() * 0.4, arch: 0.6 + r() * 0.7, nose: 0.9 + r() * 0.35, noseW: 0.9 + r() * 0.35, hook: r() * 0.6, mouthW: 0.85 + r() * 0.25, lip: 0.8 + r() * 0.4, age: r() * 0.9, freckle: r() < .2 ? r() : 0, skin: skins[Math.floor(r() * skins.length)], iris: irises[Math.floor(r() * irises.length)], beard: male && r() < .5 ? (r() < .5 ? 'full' : 'moustache') : null },
    };
}

// ----------------------------------------------------------------- default pose
function P(o = {}) {
    return Object.assign({
        x: 0, y: 0, s: 1, flip: false,
        kneel: 0, bob: 0, hipX: 0, lean: 0, spine: 0, neck: 0,
        head: 0, yaw: 0, pitch: 0, shL: 0, shR: 0,
        armL: { ik: [-34, -50], bend: 1 }, armR: { ik: [34, -50], bend: -1 }, pray: true,
        handL: { curl: [0.2, 0.25, 0.3, 0.35, 0.2], spread: 0, rot: 0, pose: 'relaxed' }, handR: { curl: [0.2, 0.25, 0.3, 0.35, 0.2], spread: 0, rot: 0, pose: 'relaxed' },
        stepL: 0, stepR: 0, walkPhase: null,
        // face
        browIn: 0, browOut: 0, browDown: 0, browL: 0, browR: 0, lidL: 1, lidR: 1, lidLow: 0, lookX: 0, lookY: 0, pupil: 1,
        mouthOpen: 0, mouthWide: 0, smile: 0, jaw: 0, glow: 0, tear: 0,
        // secondary inputs (filled by rig if f is given)
        veilLag: 0, hemLag: 0, hairLag: 0, beadLag: 0,
        light: { x: -0.6, warm: '#ffc27a', rim: '#ffd8a0', k: 1, cool: '#0b1230' }, sil: null, prop: null, hat: undefined,
    }, o);
}

// compute secondary motion from a pose function poseFn(t)
function withSecondary(poseFn, t) {
    const p = poseFn(t); if (p.t === undefined) p.t = t;
    const headAng = tt => { const q = poseFn(tt); return (q.head || 0) + (q.lean || 0) + (q.spine || 0) * 1.4 + (q.neck || 0) + (q.yaw || 0) * 0.25; };
    const hipX = tt => { const q = poseFn(tt); return (q.hipX || 0) + (q.x || 0) / Math.max(0.3, q.s || 1) * 0.6 + (q.lean || 0) * 120; };
    p.veilLag = clamp(springLag(headAng, t, 1.6, 0.28, 0.9), -1.2, 1.2);
    p.hairLag = clamp(springLag(headAng, t, 2.2, 0.3, 0.7), -1.2, 1.2);
    p.hemLag = clamp(springLag(hipX, t, 1.4, 0.35, 1.0) / 60, -1.5, 1.5);
    p.beadLag = clamp(springLag(hipX, t, 1.1, 0.12, 1.4) / 50, -1.5, 1.5);
    return p;
}

// ----------------------------------------------------------------- FACE
function drawFace(ctx, ch, p, L, scale) {
    const F = ch.face, male = ch.male;
    const yaw = clamp(p.yaw, -0.85, 0.85), pitch = clamp(p.pitch, -1, 1);
    const fw = 40 * F.w, fx = yaw * 13, fy = pitch * 7;
    const near = yaw >= 0 ? 1 : -1;
    const sideK = s => (s === near ? 1 + 0.1 * Math.abs(yaw) : 1 - 0.28 * Math.abs(yaw));
    // outline
    const jawW = 26 + 8 * F.jaw, chinY = 52 * F.chin + fy * 0.5, cheekY = 8;
    const face = () => {
        ctx.beginPath();
        const pt = (s, x, y) => [fx * 0.35 + s * x * sideK(s), y];
        let a = pt(-1, fw * 0.92, -62), b = pt(-1, fw * 1.02, cheekY * F.cheek), c = pt(-1, jawW, 38), d = pt(-1, 10 + F.jaw * 6, chinY - 3);
        ctx.moveTo(fx * 0.35, -66);
        const A = pt(1, fw * 0.92, -62), B = pt(1, fw * 1.02, cheekY * F.cheek), C = pt(1, jawW, 38), D = pt(1, 10 + F.jaw * 6, chinY - 3);
        ctx.bezierCurveTo(A[0] * 0.6, -68, A[0], -50, B[0], -20);
        ctx.bezierCurveTo(B[0] + near * 0, cheekY + 10, C[0] + 3, 30, C[0], 38);
        ctx.bezierCurveTo(C[0] - 4 - F.jaw * 3, 48, D[0] + 4, chinY, fx * 0.6 + yaw * 4, chinY + 2);
        ctx.bezierCurveTo(d[0] - 4, chinY, c[0] + 4 + F.jaw * 3, 48, c[0], 38);
        ctx.bezierCurveTo(c[0] - 3, 30, b[0], cheekY + 10, b[0], -20);
        ctx.bezierCurveTo(a[0], -50, a[0] * 0.6, -68, fx * 0.35, -66);
        ctx.closePath();
    };
    const skin = p.sil || F.skin;
    const sg = ctx.createRadialGradient(fx + (L.x || 0) * 22, -18, 6, fx, 0, 80);
    sg.addColorStop(0, col(mix(skin, L.warm || '#ffc27a', 0.14 * (L.k ?? 1)))); sg.addColorStop(0.65, skin); sg.addColorStop(1, col(mix(skin, '#6a4050', 0.3)));
    inked(ctx, face, p.sil ? p.sil : sg, { lw: 2.2, rim: L.rim, rimA: p.sil ? 0.9 * (L.k ?? 1) : 0.35 * (L.k ?? 1), rimDx: (L.x || 0) * 5, rimDy: -2, rimW: 6 });
    if (p.sil) return;
    ctx.save(); face(); ctx.clip();
    // cel shadow on far side of the light + under-brow and under-jaw shading
    const lx = L.x || 0;
    { // soft form shading: far-side falloff, eye sockets, side plane of the nose
        const g = ctx.createLinearGradient(fx + lx * 46, 0, fx - lx * 50, 0);
        g.addColorStop(0, 'rgba(110,55,75,0)'); g.addColorStop(0.55, 'rgba(110,55,75,0.04)'); g.addColorStop(1, 'rgba(100,45,70,0.3)');
        ctx.fillStyle = g; ctx.fillRect(-90, -90, 180, 180);
        glow(ctx, fx - lx * 8, -2 + fy, 26, '#7a3a50', 0.12, 'source-over');
    }
    ctx.fillStyle = 'rgba(90,40,60,0.12)'; ctx.fillRect(-80, chinY - 14, 160, 30);
    // cheek blush / age
    if (!F.dark) { glow(ctx, fx - 24 + yaw * 4, 16, 18, '#e07a7a', male ? 0.06 : 0.17, 'source-over');
    glow(ctx, fx + 24 + yaw * 4, 16, 18, '#e07a7a', male ? 0.06 : 0.17, 'source-over'); } else { glow(ctx, fx - 22 + yaw * 4, 10, 16, '#e0a070', 0.12 * (L.k ?? 1), 'source-over'); glow(ctx, fx + 22 + yaw * 4, 10, 16, '#e0a070', 0.12 * (L.k ?? 1), 'source-over'); }
    if (F.freckle > 0) {
        const r = rngFrom(Math.round(F.freckle * 1000)); ctx.fillStyle = 'rgba(150,80,50,0.35)';
        for (let i = 0; i < 26 * F.freckle; i++) { const s = r() < .5 ? -1 : 1; ellipse(ctx, fx + s * (10 + r() * 22), 2 + r() * 14, 1.1, 1.1); ctx.fill(); }
    }
    ctx.restore();
    const ey = -6 + fy, sp = 18.5 * F.eyeSp;
    // age lines
    if (F.age > 0.2) {
        ctx.strokeStyle = F.dark ? `rgba(20,8,6,${0.55 * F.age})` : `rgba(110,60,55,${0.45 * F.age})`; ctx.lineWidth = 1.3; ctx.lineCap = 'round';
        [-1, 1].forEach(s => {
            ctx.beginPath(); ctx.moveTo(fx + s * 9, 16 + fy); ctx.quadraticCurveTo(fx + s * 18, 28 + fy, fx + s * 15, 37 + fy); ctx.stroke();       // nasolabial
            ctx.beginPath(); ctx.moveTo(fx + s * (sp - 6), ey + 9); ctx.quadraticCurveTo(fx + s * sp, ey + 13, fx + s * (sp + 8), ey + 9); ctx.stroke();   // under-eye
            if (F.age > 0.5) for (let k = 0; k < 2; k++) { ctx.beginPath(); ctx.moveTo(fx + s * (sp + 13), ey - 2 + k * 5); ctx.lineTo(fx + s * (sp + 19), ey - 4 + k * 6); ctx.stroke(); }
        });
        if (F.age > 0.5) { ctx.beginPath(); ctx.moveTo(fx - 14, -40 + fy); ctx.quadraticCurveTo(fx, -43 + fy, fx + 14, -40 + fy); ctx.stroke(); }
    }
    // brows
    const bw = 2.2 + 2.3 * F.brow * (male ? 1.2 : 1);
    [-1, 1].forEach(s => {
        const k = sideK(s), cx = fx + s * sp * k;
        const inner = p.browIn * 7 - p.browDown * 6 + (s < 0 ? p.browL : p.browR) * 6;
        const outer = p.browOut * 5 - p.browDown * 1 + (s < 0 ? p.browL : p.browR) * 6;
        const by = ey - 15 - 2 * F.arch;
        ctx.strokeStyle = F.dark ? '#0a0605' : male ? '#2a1c16' : '#4b3428'; ctx.lineCap = 'round'; ctx.lineWidth = bw * (F.dark ? 1.15 : 1);
        ctx.beginPath(); ctx.moveTo(cx - s * 11 * k, by + 3 - inner);
        ctx.quadraticCurveTo(cx + s * 1 * k, by - 4 * F.arch - (inner + outer) * 0.5, cx + s * 14 * k, by + 2 - outer + (1 - F.arch) * 2); ctx.stroke();
        if (p.browIn > 0.4 || p.browDown > 0.4) { // worry / anger creases
            ctx.lineWidth = 1.1; ctx.strokeStyle = 'rgba(110,60,55,0.4)';
            ctx.beginPath(); ctx.moveTo(fx + s * 3, by - 2); ctx.lineTo(fx + s * 4, by - 9); ctx.stroke();
        }
    });
    // eyes
    [-1, 1].forEach(s => drawEye(ctx, ch, p, fx + s * sp * sideK(s), ey, s, sideK(s), L));
    // nose
    const nl = 22 * F.nose, nx = fx + yaw * 7, nw = 7 * F.noseW;
    ctx.strokeStyle = F.dark ? 'rgba(20,8,6,0.6)' : 'rgba(120,65,60,0.55)'; ctx.lineWidth = 1.8; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(nx + near * 4 - yaw * 4, ey + 2); ctx.quadraticCurveTo(nx + near * (3 + F.hook * 4) + yaw * 6, ey + nl * 0.6, nx + near * 2 + yaw * 6, ey + nl); ctx.stroke();
    ctx.fillStyle = F.dark ? 'rgba(20,8,6,0.3)' : 'rgba(120,60,60,0.28)'; ellipse(ctx, nx + yaw * 4, ey + nl + 3, nw * (F.dark ? 1.35 : 1), 3.4); ctx.fill();
    ctx.fillStyle = 'rgba(60,25,25,0.6)'; ellipse(ctx, nx - nw * 0.5 + yaw * 3, ey + nl + 3, 2, 1.3); ctx.fill(); ellipse(ctx, nx + nw * 0.5 + yaw * 3, ey + nl + 3, 2, 1.3); ctx.fill();
    // mouth
    drawMouth(ctx, ch, p, fx + yaw * 8, ey + nl + 17 * (F.chin * 0.9 + 0.1));
    // beard / moustache
    if (F.beard) {
        const mx = fx + yaw * 8, my = ey + nl + 13;
        ctx.fillStyle = F.beardCol || (ch.name === 'Laubardemont' ? '#6a625c' : '#2a1b14');
        if (F.beard === 'goatee' || F.beard === 'moustache' || F.beard === 'full' || F.beard === 'short') {
            ctx.beginPath(); ctx.moveTo(mx - 20, my + 4); ctx.bezierCurveTo(mx - 12, my - 6, mx - 3, my - 3, mx, my - 1);
            ctx.bezierCurveTo(mx + 3, my - 3, mx + 12, my - 6, mx + 20, my + 4); ctx.bezierCurveTo(mx + 10, my, mx + 4, my + 2, mx, my + 2); ctx.bezierCurveTo(mx - 4, my + 2, mx - 10, my, mx - 20, my + 4); ctx.fill();
        }
        if (F.beard === 'goatee') { const cy = my + 22 + p.mouthOpen * 8; ctx.beginPath(); ctx.moveTo(mx - 8, cy - 6); ctx.quadraticCurveTo(mx, cy + 26, mx + 8, cy - 6); ctx.quadraticCurveTo(mx, cy - 2, mx - 8, cy - 6); ctx.fill(); }
        if (F.beard === 'short') { ctx.save(); face(); ctx.clip(); ctx.globalAlpha = 0.85; ctx.beginPath(); ctx.moveTo(fx - 44, 0); ctx.quadraticCurveTo(fx - 40, 58, fx, 62 + p.mouthOpen * 6); ctx.quadraticCurveTo(fx + 40, 58, fx + 44, 0); ctx.lineTo(fx + 34, 14); ctx.quadraticCurveTo(fx, 52, fx - 34, 14); ctx.closePath(); ctx.fill(); ctx.restore(); }
        if (F.beard === 'full') { ctx.save(); face(); ctx.clip(); ctx.beginPath(); ctx.moveTo(fx - 46, 6); ctx.quadraticCurveTo(fx - 40, 70, fx, 72 + p.mouthOpen * 6); ctx.quadraticCurveTo(fx + 40, 70, fx + 46, 6); ctx.lineTo(fx + 30, 18); ctx.quadraticCurveTo(fx, 60, fx - 30, 18); ctx.closePath(); ctx.globalAlpha = 0.92; ctx.fill(); ctx.restore(); }
    }
    if (F.undead) {   // sunken sockets, veins, blood at the mouth (as the 1732 report described: 'fresh blood' on the lips)
        [-1, 1].forEach(s => { glow(ctx, fx + s * sp, ey, 24, '#1a0a1e', 0.55 * F.undead, 'source-over'); });
        ctx.strokeStyle = `rgba(70,60,110,${0.35 * F.undead})`; ctx.lineWidth = 1.1; [-1, 1].forEach(s => { ctx.beginPath(); ctx.moveTo(fx + s * 30, -30); ctx.quadraticCurveTo(fx + s * 36, -10, fx + s * 32, 6); ctx.stroke(); });
        const my = ey + nl + 17 * (F.chin * 0.9 + 0.1);
        ctx.fillStyle = `rgba(150,10,20,${0.9 * F.undead})`; ctx.beginPath(); ctx.moveTo(fx + yaw * 8 - 10, my + 2); ctx.quadraticCurveTo(fx + yaw * 8 - 6, my + 14, fx + yaw * 8 - 8, my + 26 + (p.drip || 0) * 16); ctx.quadraticCurveTo(fx + yaw * 8 - 3, my + 12, fx + yaw * 8 + 6, my + 4); ctx.closePath(); ctx.fill();
        ellipse(ctx, fx + yaw * 8 - 8, my + 27 + (p.drip || 0) * 16, 2.8, 3.6); ctx.fill();
    }
    if (F.mole) { ctx.fillStyle = '#5a3022'; ellipse(ctx, fx + F.mole[0] + yaw * 6, F.mole[1] + fy, 1.8, 1.8); ctx.fill(); }
    if (p.tear > 0) {   // wet streaks down both cheeks with a drop gathering at the end, catching the light
        for (const sx of [-1, 1]) { const x0 = fx + sx * sp + 2 * sx, y0 = ey + 8, len = 10 + p.tear * 30;
            ctx.strokeStyle = `rgba(200,225,255,${0.55 * p.tear})`; ctx.lineWidth = 2.6; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(x0, y0); ctx.quadraticCurveTo(x0 + sx * 2, y0 + len * 0.6, x0 + sx * 1, y0 + len); ctx.stroke();
            ctx.fillStyle = `rgba(225,240,255,${0.85 * p.tear})`; ellipse(ctx, x0 + sx, y0 + len + 3, 2.6, 3.6); ctx.fill();
            ctx.fillStyle = `rgba(255,255,255,${0.9 * p.tear})`; ellipse(ctx, x0 + sx * 0.4, y0 + len + 1.5, 0.9, 1.2); ctx.fill(); }
        ctx.fillStyle = `rgba(255,120,120,${0.12 * p.tear})`; ellipse(ctx, fx - sp, ey + 4, 10, 5); ctx.fill(); ellipse(ctx, fx + sp, ey + 4, 10, 5); ctx.fill();   // reddened eyes
    }
}

function drawEye(ctx, ch, p, x, y, s, k, L) {
    const F = ch.face;
    const lid = clamp(s < 0 ? p.lidL : p.lidR, 0, 1.45);
    const w = 11.5 * F.eye * k, h0 = 7.2 * F.eye, h = h0 * lid * (1 - F.lid * 0.25);
    const tilt = F.tilt * 3;
    ctx.save(); ctx.translate(x, y);
    // socket shadow
    ctx.fillStyle = 'rgba(110,60,70,0.16)'; ellipse(ctx, 0, -4, w * 1.25, 9); ctx.fill();
    if (lid < 0.07) {   // closed
        ctx.strokeStyle = INK; ctx.lineWidth = 2.6; ctx.lineCap = 'round';
        ctx.beginPath(); ctx.moveTo(-w * s, 1); ctx.quadraticCurveTo(0, 5.5, w * s, -tilt); ctx.stroke();
        ctx.lineWidth = 1.2; for (let i = 0; i < 4; i++) { const lx = (i / 3 - 0.3) * w * s; ctx.beginPath(); ctx.moveTo(lx, 3.6); ctx.lineTo(lx + s * 2.5, 7.5); ctx.stroke(); }
        ctx.strokeStyle = 'rgba(110,60,60,0.4)'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(-w * s * 0.8, -5); ctx.quadraticCurveTo(0, -8, w * s * 0.9, -6 - tilt); ctx.stroke();
        ctx.restore(); return;
    }
    const top = -h * 1.25, bot = h * 0.85 * (1 - p.lidLow * 0.5);
    const alm = () => { ctx.beginPath(); ctx.moveTo(-w * s, 1); ctx.bezierCurveTo(-w * 0.5 * s, top, w * 0.45 * s, top - tilt, w * s, -tilt); ctx.bezierCurveTo(w * 0.4 * s, bot, -w * 0.5 * s, bot, -w * s, 1); ctx.closePath(); };
    alm(); ctx.fillStyle = '#f4ece6'; ctx.fill();
    ctx.save(); alm(); ctx.clip();
    // iris
    const ir = 6.6 * F.eye, ix = p.lookX * w * 0.5, iy = p.lookY * h0 * 0.75;
    const pup = clamp(2.6 * p.pupil, 0.9, 4.2);
    const g = ctx.createRadialGradient(ix - 1, iy - 1, 0.5, ix, iy, ir);
    g.addColorStop(0, col(mix(F.iris, '#ffffff', 0.35))); g.addColorStop(0.7, F.iris); g.addColorStop(1, col(mix(F.iris, '#000000', 0.6)));
    ctx.fillStyle = g; ellipse(ctx, ix, iy, ir, ir); ctx.fill();
    ctx.fillStyle = '#0a0505'; ellipse(ctx, ix, iy, pup, pup); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.95)'; ellipse(ctx, ix - ir * 0.35, iy - ir * 0.4, 1.9, 1.9); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.5)'; ellipse(ctx, ix + ir * 0.35, iy + ir * 0.3, 1, 1); ctx.fill();
    // upper-lid shadow on the eyeball
    ctx.fillStyle = 'rgba(80,40,50,0.32)'; ctx.beginPath(); ctx.moveTo(-w * 1.2 * s, 1); ctx.bezierCurveTo(-w * 0.5 * s, top, w * 0.45 * s, top - tilt, w * 1.2 * s, -tilt); ctx.lineTo(w * 1.2 * s, top + 4); ctx.lineTo(-w * 1.2 * s, top + 4); ctx.closePath(); ctx.globalAlpha = 1; ctx.fill();
    ctx.restore();
    // lid line + lashes + crease
    ctx.strokeStyle = INK; ctx.lineCap = 'round'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(-w * s - s, 1.5); ctx.bezierCurveTo(-w * 0.5 * s, top, w * 0.45 * s, top - tilt, w * s + s * 2, -tilt - 1.5); ctx.stroke();
    ctx.lineWidth = 1.3; for (let i = 0; i < 3; i++) { const u = 0.55 + i * 0.18, lx = lerp(-w, w, u) * s, ly = lerp(top * 0.9, -tilt, u) - 1; ctx.beginPath(); ctx.moveTo(lx, ly); ctx.lineTo(lx + s * 3.2, ly - 2.5); ctx.stroke(); }
    ctx.strokeStyle = 'rgba(110,60,60,0.5)'; ctx.lineWidth = 1.2;
    ctx.beginPath(); ctx.moveTo(-w * s * 0.85, top * 0.5 - 4); ctx.quadraticCurveTo(0, top - 5 - F.lid * 2, w * s * 0.95, -tilt - 6); ctx.stroke();
    ctx.strokeStyle = 'rgba(90,50,50,0.45)'; ctx.beginPath(); ctx.moveTo(-w * s * 0.7, bot * 0.7); ctx.quadraticCurveTo(0, bot + 1, w * s * 0.8, -tilt + bot * 0.3); ctx.stroke();
    ctx.restore();
    if (p.glow > 0) glow(ctx, x, y, 22 + 14 * p.glow, '#ffd08a', 0.3 * p.glow);
    if (p.eyeGlow > 0) { glow(ctx, x, y, 30 + 30 * p.eyeGlow, '#ff2a1a', 0.75 * p.eyeGlow); ctx.fillStyle = `rgba(255,60,40,${0.9 * p.eyeGlow})`; ellipse(ctx, x + p.lookX * 5, y + p.lookY * 4, 5, 5); ctx.fill(); }
}

function drawMouth(ctx, ch, p, x, y) {
    const F = ch.face;
    const w = 14 * F.mouthW * (1 + p.mouthWide * 0.4), open = p.mouthOpen, sm = p.smile;
    const cy = -sm * 4 + p.mouthWide * 2;     // corner height
    const lipC = F.lipCol || (ch.male ? '#a26a62' : '#ad5a62');
    if (open > 0.04) {
        const oh = open * 20;
        ctx.fillStyle = '#2a0c10';
        ctx.beginPath(); ctx.moveTo(x - w, y + cy); ctx.quadraticCurveTo(x, y - 4 - oh * 0.15, x + w, y + cy); ctx.quadraticCurveTo(x, y + oh * 1.4, x - w, y + cy); ctx.fill();
        if (open > 0.25) { ctx.save(); ctx.clip(); ctx.fillStyle = '#efe6dc'; ctx.fillRect(x - w, y - 6, w * 2, 4.5); ctx.restore(); }
        ctx.strokeStyle = lipC; ctx.lineWidth = 2.6 * F.lip; ctx.lineJoin = 'round';
        ctx.beginPath(); ctx.moveTo(x - w, y + cy); ctx.quadraticCurveTo(x, y - 4 - oh * 0.15, x + w, y + cy); ctx.quadraticCurveTo(x, y + oh * 1.4, x - w, y + cy); ctx.stroke();
        ctx.strokeStyle = INK; ctx.lineWidth = 1.2; ctx.stroke();
    } else {
        ctx.fillStyle = lipC;
        ctx.beginPath(); ctx.moveTo(x - w, y + cy);
        ctx.quadraticCurveTo(x - w * 0.45, y - 4.5 * F.lip, x, y - 2.5); ctx.quadraticCurveTo(x + w * 0.45, y - 4.5 * F.lip, x + w, y + cy);
        ctx.quadraticCurveTo(x, y + 6.5 * F.lip, x - w, y + cy); ctx.fill();
        ctx.strokeStyle = 'rgba(60,15,20,0.85)'; ctx.lineWidth = 1.6;
        ctx.beginPath(); ctx.moveTo(x - w, y + cy); ctx.quadraticCurveTo(x, y + 0.8 - sm * 1.5, x + w, y + cy); ctx.stroke();
        ctx.fillStyle = 'rgba(255,255,255,0.18)'; ellipse(ctx, x + 2, y + 3, w * 0.4, 1.2); ctx.fill();
    }
}

// ----------------------------------------------------------------- HANDS (articulated)
// local frame: wrist at origin, hand pointing along +x. curl[5] thumb..pinky 0..1, spread 0..1
function drawHand(ctx, ch, p, hp, L, side) {
    const skin = p.sil || ch.face.skin;
    const male = ch.male, sc = male ? 1.42 : 1.28;
    ctx.save(); ctx.scale(sc, sc * side);
    const outline = (fn) => { fn(); ctx.fillStyle = skin; ctx.fill(); ctx.lineWidth = 1.6; ctx.strokeStyle = INK; ctx.stroke(); };
    // palm
    outline(() => { ctx.beginPath(); ctx.moveTo(0, -11); ctx.bezierCurveTo(14, -15, 30, -15, 36, -12); ctx.lineTo(37, 12); ctx.bezierCurveTo(28, 16, 12, 15, 0, 10); ctx.closePath(); });
    const fingers = [[36, -10, 0.0, 30], [37, -3, 0.0, 33], [37, 4, 0.0, 31], [35, 10.5, 0.0, 25]];
    const curl = hp.curl || [0, 0, 0, 0, 0], spr = hp.spread || 0;
    fingers.forEach(([bx, by, _, len], i) => {
        const c = clamp(curl[i + 1]), ang0 = (i - 1.5) * 0.12 * (0.4 + spr * 1.6);
        let x = bx, y = by, a = ang0; const segs = [0.45, 0.32, 0.23];
        ctx.lineCap = 'round';
        const pts = [[x, y]];
        segs.forEach(f => { a += c * 1.25; x += Math.cos(a) * len * f; y += Math.sin(a) * len * f; pts.push([x, y]); });
        // ink then skin
        ctx.strokeStyle = INK; ctx.lineWidth = 8.6 - i * 0.5; ctx.beginPath(); pts.forEach((q, j) => j ? ctx.lineTo(q[0], q[1]) : ctx.moveTo(q[0], q[1])); ctx.stroke();
        ctx.strokeStyle = skin; ctx.lineWidth = 6.2 - i * 0.5; ctx.stroke();
        if (!p.sil) { ctx.strokeStyle = 'rgba(120,60,55,0.35)'; ctx.lineWidth = 0.9; [1, 2].forEach(j => { ctx.beginPath(); ctx.arc(pts[j][0], pts[j][1], 2.2, 0, Math.PI); ctx.stroke(); }); }
    });
    // thumb
    const tc = clamp(curl[0]);
    let tx = 8, ty = 9, ta = 0.9 - tc * 0.9 - spr * 0.3; const tp = [[tx, ty]];
    [12, 11].forEach(l => { tx += Math.cos(ta) * l; ty += Math.sin(ta) * l; tp.push([tx, ty]); ta -= 0.4 + tc * 0.5; });
    ctx.strokeStyle = INK; ctx.lineWidth = 9.6; ctx.beginPath(); tp.forEach((q, j) => j ? ctx.lineTo(q[0], q[1]) : ctx.moveTo(q[0], q[1])); ctx.stroke();
    ctx.strokeStyle = skin; ctx.lineWidth = 7.2; ctx.stroke();
    if (!p.sil) { const g = ctx.createLinearGradient(0, -14, 0, 14); g.addColorStop(0, 'rgba(255,220,180,0.0)'); g.addColorStop(1, 'rgba(90,40,50,0.25)'); ctx.fillStyle = g; ctx.fillRect(0, -14, 38, 28); }
    ctx.restore();
}
function drawPrayHands(ctx, ch, p, x, y, ang, L) {
    const skin = p.sil || ch.face.skin;
    ctx.save(); ctx.translate(x, y); ctx.rotate(ang);
    const sh = () => { ctx.beginPath(); ctx.moveTo(0, -62); ctx.bezierCurveTo(9, -58, 18, -34, 19, -6); ctx.quadraticCurveTo(18, 12, 7, 16); ctx.lineTo(-7, 16); ctx.quadraticCurveTo(-18, 12, -19, -6); ctx.bezierCurveTo(-18, -34, -9, -58, 0, -62); ctx.closePath(); };
    inked(ctx, sh, skin, { lw: 1.8, rim: L.rim, rimA: 0.4 * (L.k ?? 1), rimDx: (L.x || 0) * 3, rimDy: -2, rimW: 4 });
    if (!p.sil) {
        ctx.strokeStyle = 'rgba(110,55,50,0.55)'; ctx.lineWidth = 1.2;
        ctx.beginPath(); ctx.moveTo(0, -60); ctx.lineTo(0, 14); ctx.stroke();
        [-1, 1].forEach(s => { for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.moveTo(s * 2, -46 + i * 9); ctx.quadraticCurveTo(s * 10, -44 + i * 9, s * (14 - i), -38 + i * 10); ctx.stroke(); } });
        ctx.fillStyle = skin; ctx.strokeStyle = INK; ctx.lineWidth = 1.4;
        ctx.beginPath(); ctx.moveTo(-3, 6); ctx.quadraticCurveTo(-8, -14, -3, -28); ctx.quadraticCurveTo(-1, -14, 1, 6); ctx.fill(); ctx.stroke();
    }
    ctx.restore();
}

// ----------------------------------------------------------------- COSTUME colours
function costumeColors(ch) {
    switch (ch.costume) {
        case 'abbess': return { robe: '#15121a', veil: '#120f16', trim: '#c9963f', white: '#eee6d6' };
        case 'nun': return { robe: '#17141c', veil: '#14111a', white: '#ebe2d0' };
        case 'novice': return { robe: '#1a1720', veil: '#e8e0cf', white: '#f1eadc' };
        case 'cassock': return { robe: '#141118', white: '#f2ede2' };
        case 'friar': return { robe: '#4a3322', white: '#d8ccb4' };
        case 'surplice': return { robe: '#15121a', white: '#e8e2d6', stole: '#4e1838' };
        case 'judge': return { robe: '#7a1820', white: '#f2ede2', trim: '#d6b06a' };
        case 'guard': return { robe: '#5a4430', white: '#c8bca8', steel: '#8c96a2' };
        case 'townman': return { robe: ch.cloth || '#4a3a2a', white: '#e4d8c2' };
        case 'townwoman': return { robe: ch.cloth || '#6a2a2a', white: '#ebe0cc', apron: '#cbbd9e' };
        case 'chemise': return { robe: '#cfc6b4', white: '#e8e0d0' };
        case 'fore': return { robe: ch.cloth || '#6a4a32', white: '#e8dcc0', trim: ch.trim || '#a8642e', skirt: ch.skirt || '#9a7a42' };
        case 'tunic': return { robe: ch.cloth || '#b0782e', white: '#e8dcc0', trim: ch.trim || '#7a2a1c' };
        case 'soldier': return { robe: '#8c2a22', white: '#e2d4b8', trim: '#c9a24a', cloak: ch.cloak || '#5e1a18', steel: '#9aa3ad' };
        case 'initiate': return { robe: ch.cloth || '#5a4a6a', white: '#e2d6c0', trim: ch.trim || '#c9a24a', cloak: ch.cloak || null };
        case 'stola': return { robe: ch.cloth || '#a8452e', white: '#efe4cc', palla: ch.palla || '#6e2238', trim: ch.trim || '#d9b25c' };
        case 'gallus': return { robe: ch.cloth || '#d0701e', white: '#f3e6c6', trim: '#e2b24a', palla: ch.palla || '#8e1a24' };
        case 'mani': return { robe: '#f1ead9', white: '#fffaf0', trim: '#d9a944', palla: '#e8dcc0' };
        case 'elect': return { robe: ch.cloth || '#ebe5d4', white: '#fffaf0', trim: '#cdbf9c' };
        case 'hearer': return { robe: ch.cloth || '#6a3a5e', white: '#ecdcc0', trim: ch.trim || '#d9b25c' };
        // Madagascar, 1860s (Imerina): white lamba over a long dress (women) or a knee-length shirt (men)
        case 'mlamba': return { robe: ch.cloth || '#e6dcc6', white: '#f4ecda', lamba: ch.lamba || '#f1e9d6', stripe: ch.stripe || '#8a2a24', cloak: ch.lamba || '#f1e9d6' };
        case 'queen': return { robe: ch.cloth || '#6e1420', white: '#f6ead0', trim: '#e2b450', lamba: '#9a1824', stripe: '#e2b450', cloak: '#7a1018' };
        case 'king': return { robe: ch.cloth || '#1c2340', white: '#f2ede2', trim: '#e2b450', sash: '#a01e28' };
        case 'foreign': return { robe: ch.cloth || '#1a1716', white: '#f2ede2', trim: '#3a3230' };
        case 'officer': return { robe: ch.cloth || '#7a1a1e', white: '#f2ede2', trim: '#d6a848', sash: '#f0e6d0' };
    }
    return { robe: '#222', white: '#ddd' };
}

// ----------------------------------------------------------------- THE FIGURE
function drawChar(ctx, ch, p) {
    const C = costumeColors(ch), L = p.light, sil = p.sil;
    const female = !ch.male, veiled = ['abbess', 'nun', 'novice'].includes(ch.costume);
    const H = ch.h || 1;
    ctx.save();
    ctx.translate(p.x, p.y); ctx.rotate(p.tilt || 0); ctx.scale(p.s * H * (p.sx ?? 1), p.s * H * (p.sy ?? 1)); if (p.flip) ctx.scale(-1, 1);
    const lw = 2.6 / Math.max(0.35, p.s * H);           // keep ink weight readable at all scales
    const ink = (o = {}) => Object.assign({ lw, rim: L.rim, rimA: (sil ? 0.95 : 0.55) * (L.k ?? 1), rimDx: (L.x || 0) * 5, rimDy: -2.5, rimW: 7 }, o);
    const kneel = clamp(p.kneel);
    // ---------------- skeleton
    const pelvisY = lerp(-405, -250, kneel) + p.bob;
    const pelvis = [p.hipX, pelvisY];
    const spineA = p.lean + p.spine;
    const chest = V.add(V.add(pelvis, V.rot([0, -175], p.lean)), [p.chestX || 0, p.chestY || 0]);   // chestX: shoulders shift against the hips
    const neckB = V.add(chest, V.rot([0, -98], spineA));
    const shW = female ? 60 : 72;
    const tilt = ch.shoulderTilt || 0;
    const shL = V.add(neckB, V.rot([-shW, 22 + p.shL * -18 + tilt * 60], spineA));
    const shR = V.add(neckB, V.rot([shW, 22 + p.shR * -18 - tilt * 60], spineA));
    const headA = spineA + p.neck + p.head;
    const headC = V.add(neckB, V.rot([0, -70], spineA + p.neck * 0.6));
    const hemY = kneel > 0.5 ? 0 : -6, hemSwing = p.hemLag * 34;
    // walking: feet
    // feet: explicit planted targets (footL/footR, y<0 = lifted) or the old step/lift sliders
    const fL = p.footL || [-26 + p.stepL * 40, -Math.max(0, p.liftL || 0) * 60], fR = p.footR || [26 + p.stepR * 40, -Math.max(0, p.liftR || 0) * 60];

    // ---------------- back layer: veil / long hair
    const sideSway = p.veilLag * 60;
    if (p.halo > 0 && !sil) {   // Mani's halo (a visualisation, as in Manichaean art)
        const hc = V.add(headC, V.rot([0, -10], headA));
        glow(ctx, hc[0], hc[1], 260, '#ffd98a', 0.55 * p.halo);
        ctx.save(); ctx.globalAlpha = 0.85 * p.halo; ctx.strokeStyle = '#f6d27a'; ctx.lineWidth = 5; ellipse(ctx, hc[0], hc[1], 112, 112); ctx.stroke();
        ctx.globalAlpha = 0.35 * p.halo; ctx.fillStyle = '#ffe9b8'; ellipse(ctx, hc[0], hc[1], 110, 110); ctx.fill(); ctx.restore();
    }
    const cloakCol = (C.cloak && !p.noLamba) ? C.cloak : ((ch.costume === 'gallus' || ch.costume === 'stola') ? C.palla : null);
    if (cloakCol && !['stola'].includes(ch.costume)) {   // cloak / mantle hanging behind the body, swinging with the hips
        const cs = p.hemLag * 34 + p.veilLag * 20, long = ch.costume === 'gallus' ? 0 : ch.costume === 'queen' ? -10 : ch.costume === 'mlamba' ? (ch.male ? -190 : -120) : -150;
        const ck = () => { ctx.beginPath(); ctx.moveTo(shL[0] - 6, shL[1] - 6); ctx.lineTo(shR[0] + 6, shR[1] - 6);
            ctx.bezierCurveTo(shR[0] + 50 - cs * 0.3, chest[1] + 80, shR[0] + 66 - cs, -150 + long * 0.3, shR[0] + 60 - cs * 1.4, long - 20);
            ctx.quadraticCurveTo(neckB[0] - cs * 1.2, long + 10, shL[0] - 60 - cs * 1.4, long - 20);
            ctx.bezierCurveTo(shL[0] - 66 - cs, -150 + long * 0.3, shL[0] - 50 - cs * 0.3, chest[1] + 80, shL[0] - 6, shL[1] - 6); ctx.closePath(); };
        inked(ctx, ck, sil || col(mix(cloakCol, '#000000', 0.18)), ink({ shade: sil ? null : shadeGrad(ctx, L, shL[0] - 70, neckB[1], shR[0] + 70, long, 0.55) }));
    }
    if (veiled) {
        const top = V.add(headC, V.rot([0, -62], headA));
        const bk = () => {
            ctx.beginPath();
            const l1 = V.add(headC, V.rot([-62, -40], headA)), r1 = V.add(headC, V.rot([62, -40], headA));
            ctx.moveTo(top[0], top[1] - 10);
            ctx.bezierCurveTo(r1[0] + 20, r1[1] - 30, r1[0] + 40, r1[1] + 40, shR[0] + 42 - sideSway * 0.4, shR[1] + 20);
            ctx.bezierCurveTo(shR[0] + 58 - sideSway * 0.8, chest[1] + 10, shR[0] + 52 - sideSway, chest[1] + 120, shR[0] + 40 - sideSway * 1.3, chest[1] + 150 + Math.sin(p.hemLag * 3) * 6);
            ctx.quadraticCurveTo(neckB[0] - sideSway, chest[1] + 190, shL[0] - 40 - sideSway * 1.3, chest[1] + 150 - Math.sin(p.hemLag * 3) * 6);
            ctx.bezierCurveTo(shL[0] - 52 - sideSway, chest[1] + 120, shL[0] - 58 - sideSway * 0.8, chest[1] + 10, shL[0] - 42 - sideSway * 0.4, shL[1] + 20);
            ctx.bezierCurveTo(l1[0] - 40, l1[1] + 40, l1[0] - 20, l1[1] - 30, top[0], top[1] - 10);
            ctx.closePath();
        };
        inked(ctx, bk, sil || C.veil, ink({ shade: sil ? null : shadeGrad(ctx, L, shL[0] - 60, top[1], shR[0] + 60, chest[1] + 190, 0.5) }));
        if (!sil) { ctx.strokeStyle = 'rgba(0,0,0,0.35)'; ctx.lineWidth = 3; [-1, 1].forEach(s => { ctx.beginPath(); ctx.moveTo(neckB[0] + s * 70, neckB[1]); ctx.quadraticCurveTo(neckB[0] + s * 80 - sideSway, chest[1] + 60, neckB[0] + s * 75 - sideSway * 1.2, chest[1] + 150); ctx.stroke(); }); }
    }
    if (ch.hair === 'long' || (ch.costume === 'townwoman')) {
        const hl = p.hairLag * 40;
        const hb = () => {
            const t1 = V.add(headC, V.rot([-56, -30], headA)), t2 = V.add(headC, V.rot([56, -30], headA));
            const b1 = V.add(headC, V.rot([-64, 95], headA)), b2 = V.add(headC, V.rot([64, 95], headA));
            ctx.beginPath(); ctx.moveTo(t1[0], t1[1]);
            ctx.bezierCurveTo(t1[0] - 10, t1[1] - 60, t2[0] + 10, t2[1] - 60, t2[0], t2[1]);
            ctx.bezierCurveTo(t2[0] + 18 - hl * 0.4, t2[1] + 50, b2[0] + 16 - hl, b2[1] - 20, b2[0] - hl, b2[1] + 10);
            for (let i = 1; i <= 6; i++) { const u = i / 6; ctx.quadraticCurveTo(lerp(b2[0], b1[0], u - 1 / 12) - hl, lerp(b2[1], b1[1], u) + 18, lerp(b2[0], b1[0], u) - hl, lerp(b2[1], b1[1], u) + (i % 2 ? 4 : 10)); }
            ctx.bezierCurveTo(b1[0] - 16 - hl, b1[1] - 20, t1[0] - 18 - hl * 0.4, t1[1] + 50, t1[0], t1[1]);
            ctx.closePath();
        };
        inked(ctx, hb, sil || (ch.costume === 'townwoman' ? '#4a2e1e' : '#21150f'), ink({ rimA: 0.5 * (L.k ?? 1) }));
    }

    // ---------------- robe / body
    const waist = V.add(pelvis, V.rot([0, -60], p.lean));
    const bodyW = female ? 58 : 66;
    const hemW = kneel > 0.5 ? 175 : (ch.costume === 'townman' || ch.costume === 'guard' || ['king', 'foreign', 'officer'].includes(ch.costume) ? 70 : 118);
    // the hem follows the feet and the hips: centre between the feet, widens with the stance, lifts with a raised foot
    const hemC = kneel > 0.5 ? 0 : ((fL[0] + fR[0]) / 2) * 0.55 + pelvis[0] * 0.45;
    const hemWe = hemW + (kneel > 0.5 ? 0 : Math.max(0, Math.abs(fR[0] - fL[0]) - 52) * 0.5) + (p.flare || 0) * 60;
    const hx = u => hemC + lerp(-hemWe, hemWe, u) + hemSwing;
    const hy = u => hemY - (kneel > 0.5 ? 0 : lerp(-fL[1], -fR[1], u) * 0.55) - (p.flare || 0) * 50 * Math.sin(u * Math.PI * 7 + (p.flarePh || 0)) * 0.3;
    const TUNICY = ['tunic', 'soldier', 'initiate', 'fore'].includes(ch.costume) || (ch.costume === 'mlamba' && ch.male);
    const TROUS = ['king', 'foreign', 'officer'].includes(ch.costume);
    const legsVisible = ch.costume === 'townman' || ch.costume === 'guard' || TUNICY || TROUS;
    const robe = () => {
        ctx.beginPath();
        ctx.moveTo(neckB[0] - 30, neckB[1] + 6);
        ctx.quadraticCurveTo(shL[0] - 6, shL[1] - 10, shL[0] - 14, shL[1] + 16);
        ctx.bezierCurveTo(shL[0] - 20, chest[1] + 40, waist[0] - bodyW - 6, waist[1] - 30, waist[0] - bodyW, waist[1]);
        if (legsVisible && TUNICY) {   // knee-length tunic with a swinging, slightly scalloped hem
            const ky = pelvis[1] + 205, sw = hemSwing * 0.7;
            ctx.bezierCurveTo(waist[0] - bodyW - 14, waist[1] + 80, pelvis[0] - bodyW - 22 + sw * 0.5, ky - 60, pelvis[0] - bodyW - 20 + sw, ky);
            for (let i = 1; i <= 6; i++) { const u = i / 6; ctx.quadraticCurveTo(lerp(pelvis[0] - bodyW - 20, pelvis[0] + bodyW + 20, u - 1 / 12) + sw, ky + 9, lerp(pelvis[0] - bodyW - 20, pelvis[0] + bodyW + 20, u) + sw, ky + (i % 2 ? 2 : 6)); }
            ctx.bezierCurveTo(pelvis[0] + bodyW + 22 + sw * 0.5, ky - 60, waist[0] + bodyW + 14, waist[1] + 80, waist[0] + bodyW, waist[1]);
        } else if (legsVisible) {
            ctx.lineTo(pelvis[0] - bodyW - 4, pelvis[1] + 70); ctx.lineTo(pelvis[0] + bodyW + 4, pelvis[1] + 70);
        } else {
            ctx.bezierCurveTo(waist[0] - bodyW - 22, waist[1] + 120, hx(0) - 6 - hemSwing * 0.4, hy(0) - 170, hx(0), hy(0));
            const n = 7; for (let i = 1; i <= n; i++) { const u = i / n; ctx.quadraticCurveTo(hx(u - 0.5 / n) - hemSwing * Math.abs(u - .5), hy(u - 0.5 / n) + 10 + Math.sin(i * 2 + p.hemLag * 4) * 4, hx(u), hy(u) + Math.sin(i * 1.7) * 3); }
            ctx.bezierCurveTo(hx(1) + 6 - hemSwing * 0.4, hy(1) - 170, waist[0] + bodyW + 22, waist[1] + 120, waist[0] + bodyW, waist[1]);
        }
        ctx.lineTo(waist[0] + bodyW, waist[1]);
        ctx.bezierCurveTo(waist[0] + bodyW + 6, waist[1] - 30, shR[0] + 20, chest[1] + 40, shR[0] + 14, shR[1] + 16);
        ctx.quadraticCurveTo(shR[0] + 6, shR[1] - 10, neckB[0] + 30, neckB[1] + 6);
        ctx.closePath();
    };
    const legIK = (sgn, f, hipW) => {
        const hip = [pelvis[0] + sgn * hipW, pelvis[1] + 40];
        const e = ik(hip[0], hip[1], f[0], f[1] - 10, 181, 181, -sgn);
        return { hip, knee: [e[0], e[1]], foot: [e[2], e[3] + 10] };
    };
    if (legsVisible && TUNICY) {   // bare legs + sandals (soldier: caligae with straps); IK knees, planted feet
        [[-1, fL], [1, fR]].forEach(([s, f]) => {
            const { hip, knee, foot } = legIK(s, f, 28);
            ctx.lineCap = 'round'; ctx.lineJoin = 'round';
            ctx.strokeStyle = INK; ctx.lineWidth = 34; ctx.beginPath(); ctx.moveTo(hip[0], hip[1]); ctx.lineTo(knee[0], knee[1]); ctx.lineTo(foot[0], foot[1] - 6); ctx.stroke();
            ctx.strokeStyle = sil || ch.face.skin; ctx.lineWidth = 29; ctx.stroke();
            if (!sil) { ctx.strokeStyle = 'rgba(90,40,50,0.18)'; ctx.lineWidth = 9; ctx.beginPath(); ctx.moveTo(knee[0] - s * 8, knee[1]); ctx.lineTo(foot[0] - s * 8, foot[1] - 14); ctx.stroke(); }
            const boot = ch.costume === 'soldier', bare = ch.costume === 'fore' || ch.costume === 'mlamba';
            ctx.fillStyle = sil || (bare ? ch.face.skin : boot ? '#3a2416' : '#6a4426'); ellipse(ctx, foot[0] + s * 8, foot[1] - 4, 25, 10); ctx.fill(); if (bare) { ctx.strokeStyle = INK; ctx.lineWidth = 2.2; ctx.stroke(); }
            if (!sil && !bare) { ctx.strokeStyle = boot ? '#2a180e' : '#5a3a20'; ctx.lineWidth = 3; for (let k = 0; k < (boot ? 4 : 2); k++) { const yy = foot[1] - 14 - k * 14; ctx.beginPath(); ctx.moveTo(foot[0] - 14, yy); ctx.lineTo(foot[0] + 14, yy - 4); ctx.stroke(); } }
        });
    } else if (legsVisible) {   // trousers + shoes (modern museum visitors, guards)
        [[-1, fL], [1, fR]].forEach(([s, f]) => {
            const { hip, knee, foot } = legIK(s, f, 30);
            ctx.lineCap = 'round'; ctx.lineJoin = 'round';
            ctx.strokeStyle = INK; ctx.lineWidth = 46; ctx.beginPath(); ctx.moveTo(hip[0], hip[1] - 20); ctx.lineTo(knee[0], knee[1]); ctx.lineTo(foot[0], foot[1] - 10); ctx.stroke();
            ctx.strokeStyle = sil || ch.legCol || (ch.costume === 'guard' ? '#4a3a2a' : '#5e5a52'); ctx.lineWidth = 42; ctx.stroke();
            ctx.fillStyle = sil || ch.shoeCol || '#1a120c'; ellipse(ctx, foot[0] + s * 8, foot[1] - 4, 27, 11); ctx.fill();
        });
    } else if (kneel < 0.5) {   // shoes peeking under the hem
        [[-1, fL], [1, fR]].forEach(([s, f]) => { ctx.fillStyle = sil || ch.shoeCol || '#110b08'; ellipse(ctx, f[0] + s * 6, f[1] - 3, 24, 9); ctx.fill(); });
    }
    inked(ctx, robe, sil || C.robe, ink({ shade: sil ? null : shadeGrad(ctx, L, hemC - hemWe, neckB[1], hemC + hemWe, 0, 0.55) }));
    if (!sil && !legsVisible) {  // folds following the hips & the swing
        ctx.strokeStyle = 'rgba(0,0,0,0.42)'; ctx.lineWidth = 4;
        for (let i = -2; i <= 2; i++) { ctx.beginPath(); ctx.moveTo(waist[0] + i * 22, waist[1] + 20); ctx.bezierCurveTo(waist[0] + i * 30, waist[1] + 140, hemC + i * 48 + hemSwing * 0.5, hy(0.5) - 120, hemC + i * 60 * hemWe / hemW + hemSwing, hy(0.5 + i * 0.2) - 4); ctx.stroke(); }
        ctx.strokeStyle = col(L.rim, 0.13 * (L.k ?? 1)); ctx.lineWidth = 3;
        for (let i = -1; i <= 1; i += 2) { ctx.beginPath(); ctx.moveTo(waist[0] + i * 34 + 4, waist[1] + 30); ctx.bezierCurveTo(waist[0] + i * 40, waist[1] + 150, hemC + i * 64 + hemSwing * 0.5, hy(0.5) - 110, hemC + i * 80 * hemWe / hemW + hemSwing, hy(0.5 + i * 0.3) - 8); ctx.stroke(); }
    }
    // costume details on the body
    if (veiled && !sil) {
        // scapular panel
        const sc = () => { ctx.beginPath(); ctx.moveTo(neckB[0] - 30, neckB[1] + 20); ctx.lineTo(neckB[0] + 30, neckB[1] + 20); ctx.lineTo(waist[0] + 34 + hemSwing * 0.3, kneel > 0.5 ? hemY - 30 : hemY - 8); ctx.lineTo(waist[0] - 34 + hemSwing * 0.3, kneel > 0.5 ? hemY - 30 : hemY - 8); ctx.closePath(); };
        inked(ctx, sc, '#1d1a23', { lw: lw * 0.7, line: true });
        // cord belt
        ctx.strokeStyle = '#2b2018'; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(waist[0] - bodyW, waist[1]); ctx.quadraticCurveTo(waist[0], waist[1] + 10, waist[0] + bodyW, waist[1]); ctx.stroke();
        // rosary hanging from the belt (swings)
        const bx = waist[0] - bodyW * 0.55, by = waist[1] + 6, sw = p.beadLag;
        const beads = []; for (let i = 0; i <= 16; i++) { const u = i / 16; beads.push([bx + Math.sin(sw * 0.8) * u * 90 + Math.sin(u * Math.PI) * 10, by + u * 170 * Math.cos(sw * 0.3)]); }
        ctx.strokeStyle = '#5a4026'; ctx.lineWidth = 1.5; ctx.beginPath(); beads.forEach((b, i) => i ? ctx.lineTo(b[0], b[1]) : ctx.moveTo(b[0], b[1])); ctx.stroke();
        beads.forEach((b, i) => { ctx.fillStyle = i % 5 === 0 ? '#c99a5a' : '#7a5530'; ellipse(ctx, b[0], b[1], 3.6, 3.6); ctx.fill(); });
        const e = beads[16]; ctx.fillStyle = ch.costume === 'abbess' ? PAL.gold : '#8a6a40'; ctx.fillRect(e[0] - 2, e[1], 4, 18); ctx.fillRect(e[0] - 7, e[1] + 5, 14, 3.5);
    }
    if (ch.costume === 'cassock' && !sil) {
        ctx.fillStyle = '#c9c2b2'; for (let i = 0; i < 12; i++) { const yy = neckB[1] + 40 + i * 28; if (yy > hemY - 20) break; ellipse(ctx, lerp(neckB[0], waist[0] + hemSwing * 0.2, i / 12), yy, 3, 3); ctx.fill(); }
        ctx.strokeStyle = '#08060a'; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(waist[0] - bodyW, waist[1]); ctx.lineTo(waist[0] + bodyW, waist[1]); ctx.stroke();
    }
    if (ch.costume === 'friar' && !sil) {
        ctx.strokeStyle = '#d8c8a0'; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(waist[0] - bodyW, waist[1]); ctx.quadraticCurveTo(waist[0], waist[1] + 10, waist[0] + bodyW, waist[1]); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(waist[0] + 20, waist[1] + 6); ctx.quadraticCurveTo(waist[0] + 26 + hemSwing * 0.4, waist[1] + 120, waist[0] + 18 + hemSwing, waist[1] + 230); ctx.stroke();
        // hood folded on the back of the shoulders
        const hd = () => { ctx.beginPath(); ctx.moveTo(shL[0] - 4, shL[1] - 4); ctx.quadraticCurveTo(neckB[0], neckB[1] + 70, shR[0] + 4, shR[1] - 4); ctx.quadraticCurveTo(neckB[0], neckB[1] + 30, shL[0] - 4, shL[1] - 4); ctx.closePath(); };
        inked(ctx, hd, '#3c2819', { lw });
    }
    if (ch.costume === 'surplice' && !sil) {
        const sp = () => { ctx.beginPath(); ctx.moveTo(shL[0] - 14, shL[1] + 6); ctx.quadraticCurveTo(neckB[0], neckB[1] - 10, shR[0] + 14, shR[1] + 6); ctx.bezierCurveTo(shR[0] + 40, chest[1] + 80, waist[0] + 92, waist[1] + 120, waist[0] + 96, waist[1] + 170); for (let i = 1; i <= 12; i++) { const u = i / 12; ctx.lineTo(lerp(waist[0] + 96, waist[0] - 96, u), waist[1] + 170 + (i % 2 ? 8 : 0)); } ctx.bezierCurveTo(waist[0] - 92, waist[1] + 120, shL[0] - 40, chest[1] + 80, shL[0] - 14, shL[1] + 6); ctx.closePath(); };
        inked(ctx, sp, C.white, ink({ shade: shadeGrad(ctx, L, -100, neckB[1], 100, waist[1] + 170, 0.45) }));
        ctx.strokeStyle = 'rgba(70,70,110,0.3)'; ctx.lineWidth = 2.5; for (let i = -3; i <= 3; i++) { ctx.beginPath(); ctx.moveTo(neckB[0] + i * 16, neckB[1] + 40); ctx.quadraticCurveTo(waist[0] + i * 24 + hemSwing * 0.3, waist[1], waist[0] + i * 28 + hemSwing * 0.5, waist[1] + 160); ctx.stroke(); }
        ctx.fillStyle = C.stole; [-1, 1].forEach(s => { ctx.beginPath(); ctx.moveTo(neckB[0] + s * 16, neckB[1] + 10); ctx.lineTo(neckB[0] + s * 34, neckB[1] + 14); ctx.lineTo(waist[0] + s * 30 + hemSwing * 0.4, waist[1] + 210); ctx.lineTo(waist[0] + s * 10 + hemSwing * 0.4, waist[1] + 210); ctx.closePath(); ctx.fill(); });
        ctx.fillStyle = PAL.gold; [-1, 1].forEach(s => ctx.fillRect(waist[0] + s * 20 - 6 + hemSwing * 0.4, waist[1] + 180, 12, 14));
    }
    if (ch.costume === 'judge' && !sil) {
        ctx.fillStyle = '#efe8da'; [-1, 1].forEach(s => { ctx.beginPath(); ctx.moveTo(neckB[0] + s * 40, neckB[1] + 10); ctx.lineTo(neckB[0] + s * 60, neckB[1] + 20); ctx.lineTo(waist[0] + s * 70, hemY - 6); ctx.lineTo(waist[0] + s * 46, hemY - 6); ctx.closePath(); ctx.fill(); });
        ctx.strokeStyle = PAL.gold; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(shL[0] + 10, shL[1] + 10); ctx.quadraticCurveTo(neckB[0], chest[1] + 30, shR[0] - 10, shR[1] + 10); ctx.stroke();
        ctx.fillStyle = PAL.gold; ellipse(ctx, neckB[0], chest[1] + 22, 10, 10); ctx.fill();
    }
    if (ch.costume === 'townwoman' && !sil) {
        const ap = () => { ctx.beginPath(); ctx.moveTo(waist[0] - 44, waist[1] + 4); ctx.lineTo(waist[0] + 44, waist[1] + 4); ctx.lineTo(waist[0] + 60 + hemSwing, hemY - 30); ctx.lineTo(waist[0] - 60 + hemSwing, hemY - 30); ctx.closePath(); };
        inked(ctx, ap, C.apron, { lw });
        const bd = () => { ctx.beginPath(); ctx.moveTo(neckB[0] - 40, neckB[1] + 14); ctx.quadraticCurveTo(neckB[0], neckB[1] + 60, neckB[0] + 40, neckB[1] + 14); ctx.lineTo(waist[0] + 30, waist[1]); ctx.lineTo(waist[0] - 30, waist[1]); ctx.closePath(); };
        inked(ctx, bd, col(mix(C.robe, '#000000', 0.35)), { lw });
        const sh = () => { ctx.beginPath(); ctx.moveTo(shL[0] - 10, shL[1]); ctx.quadraticCurveTo(neckB[0], neckB[1] + 70, shR[0] + 10, shR[1]); ctx.quadraticCurveTo(neckB[0], neckB[1] + 10, shL[0] - 10, shL[1]); ctx.closePath(); };
        inked(ctx, sh, C.white, { lw });
    }
    if (ch.costume === 'townman' && !sil && ch.vest) {   // Balkan sheepskin vest (kožuh): fleece edge down the front
        [-1, 1].forEach(s => { const vp = () => { ctx.beginPath(); ctx.moveTo(neckB[0] + s * 22, neckB[1] + 10); ctx.lineTo(shL[0] * (s < 0 ? 1 : 0) + shR[0] * (s > 0 ? 1 : 0) - s * 6, (s < 0 ? shL[1] : shR[1]) + 4);
            ctx.lineTo(waist[0] + s * (bodyW + 6), waist[1] + 64); ctx.lineTo(waist[0] + s * 26, waist[1] + 64); ctx.closePath(); };
            inked(ctx, vp, ch.vest, ink({ shade: shadeGrad(ctx, L, -80, neckB[1], 80, waist[1] + 60, 0.5) }));
            ctx.strokeStyle = '#e8dcc0'; ctx.lineWidth = 9; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(neckB[0] + s * 22, neckB[1] + 12); ctx.lineTo(waist[0] + s * 26, waist[1] + 60); ctx.stroke(); });
    }
    if (ch.costume === 'townman' && !sil) {
        ctx.fillStyle = '#d8c8a8'; ctx.beginPath(); ctx.moveTo(neckB[0] - 46, neckB[1] + 8); ctx.quadraticCurveTo(neckB[0], neckB[1] + 50, neckB[0] + 46, neckB[1] + 8); ctx.quadraticCurveTo(neckB[0], neckB[1] + 22, neckB[0] - 46, neckB[1] + 8); ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = lw; ctx.stroke();
        ctx.strokeStyle = '#1a120c'; ctx.lineWidth = 7; ctx.beginPath(); ctx.moveTo(waist[0] - bodyW, waist[1]); ctx.lineTo(waist[0] + bodyW, waist[1]); ctx.stroke();
        ctx.fillStyle = '#b8a070'; for (let i = 0; i < 5; i++) { ellipse(ctx, neckB[0], neckB[1] + 50 + i * 26, 2.6, 2.6); ctx.fill(); }
        if (ch.sash) { const sa = () => { ctx.beginPath(); ctx.moveTo(waist[0] - bodyW - 2, waist[1] - 14); ctx.lineTo(waist[0] + bodyW + 2, waist[1] - 14); ctx.lineTo(waist[0] + bodyW + 2, waist[1] + 16); ctx.lineTo(waist[0] - bodyW - 2, waist[1] + 16); ctx.closePath(); };
            inked(ctx, sa, ch.sash, { lw }); ctx.strokeStyle = 'rgba(0,0,0,0.3)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(waist[0] - bodyW, waist[1]); ctx.lineTo(waist[0] + bodyW, waist[1]); ctx.stroke();
            ctx.strokeStyle = ch.sash; ctx.lineWidth = 12; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(waist[0] + bodyW * 0.5, waist[1] + 10); ctx.quadraticCurveTo(waist[0] + bodyW * 0.6 + hemSwing * 0.4, waist[1] + 60, waist[0] + bodyW * 0.45 + hemSwing, waist[1] + 96); ctx.stroke(); }
    }
    if (ch.coat && (ch.costume === 'townman') ) {   // 18th-c. justaucorps: long skirts to the knee, turned-back facings, cuffs, buttons
        const cc = sil || ch.coat, fc = sil || ch.facing || ch.coat, sw = hemSwing * 0.8;
        [-1, 1].forEach(s => { const sk = () => { ctx.beginPath(); ctx.moveTo(waist[0] + s * 6, waist[1] - 6); ctx.lineTo(waist[0] + s * (bodyW + 8), waist[1] - 10);
            ctx.bezierCurveTo(waist[0] + s * (bodyW + 30), waist[1] + 80, pelvis[0] + s * (bodyW + 44) + sw, pelvis[1] + 160, pelvis[0] + s * (bodyW + 40) + sw, pelvis[1] + 225);
            ctx.lineTo(pelvis[0] + s * 18 + sw, pelvis[1] + 222); ctx.quadraticCurveTo(pelvis[0] + s * 10 + sw * 0.6, pelvis[1] + 90, waist[0] + s * 6, waist[1] - 6); ctx.closePath(); };
            inked(ctx, sk, cc, ink({ shade: sil ? null : shadeGrad(ctx, L, pelvis[0] - 120, waist[1], pelvis[0] + 120, pelvis[1] + 225, 0.55) }));
            if (!sil) { ctx.strokeStyle = fc; ctx.lineWidth = 12; ctx.beginPath(); ctx.moveTo(pelvis[0] + s * 22 + sw, pelvis[1] + 214); ctx.quadraticCurveTo(pelvis[0] + s * 14 + sw * 0.6, pelvis[1] + 90, waist[0] + s * 10, waist[1]); ctx.stroke();
                ctx.strokeStyle = 'rgba(0,0,0,0.3)'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(pelvis[0] + s * 50, waist[1] + 30); ctx.quadraticCurveTo(pelvis[0] + s * 60 + sw * 0.5, pelvis[1] + 120, pelvis[0] + s * 64 + sw, pelvis[1] + 218); ctx.stroke(); } });
        if (!sil) { [-1, 1].forEach(s => { ctx.strokeStyle = fc; ctx.lineWidth = 14; ctx.beginPath(); ctx.moveTo(neckB[0] + s * 18, neckB[1] + 10); ctx.lineTo(waist[0] + s * 12, waist[1] - 4); ctx.stroke(); });
            ctx.fillStyle = ch.button || '#d9b25c'; for (let i = 0; i < 6; i++) { ellipse(ctx, lerp(neckB[0], waist[0], i / 6) + 24, lerp(neckB[1] + 26, waist[1] - 8, i / 6), 3.2, 3.2); ctx.fill(); }
            ctx.fillStyle = '#f1ece0'; ctx.beginPath(); ctx.moveTo(neckB[0] - 12, neckB[1] + 8); ctx.lineTo(neckB[0] + 12, neckB[1] + 8); ctx.lineTo(neckB[0] + 4, neckB[1] + 58); ctx.lineTo(neckB[0] - 4, neckB[1] + 58); ctx.closePath(); ctx.fill(); }   // jabot / stock
    }
    if (ch.costume === 'guard' && !sil) {
        const bp = () => { ctx.beginPath(); ctx.moveTo(shL[0] + 4, shL[1] + 6); ctx.quadraticCurveTo(neckB[0], neckB[1] - 6, shR[0] - 4, shR[1] + 6); ctx.bezierCurveTo(shR[0] + 4, chest[1] + 60, waist[0] + 40, waist[1] + 10, waist[0], waist[1] + 26); ctx.bezierCurveTo(waist[0] - 40, waist[1] + 10, shL[0] - 4, chest[1] + 60, shL[0] + 4, shL[1] + 6); ctx.closePath(); };
        inked(ctx, bp, '#8c96a2', ink({ shade: shadeGrad(ctx, L, -70, neckB[1], 70, waist[1], 0.7) }));
        ctx.strokeStyle = 'rgba(255,255,255,0.35)'; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(neckB[0], neckB[1] + 10); ctx.lineTo(waist[0], waist[1] + 20); ctx.stroke();
    }
    if (ch.costume === 'chemise' && !sil) {
        ctx.strokeStyle = 'rgba(80,70,60,0.35)'; ctx.lineWidth = 3; for (let i = -2; i <= 2; i++) { ctx.beginPath(); ctx.moveTo(neckB[0] + i * 12, neckB[1] + 20); ctx.quadraticCurveTo(waist[0] + i * 26, waist[1], i * 40 + hemSwing, hemY - 10); ctx.stroke(); }
        ctx.strokeStyle = '#3a2a1e'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(waist[0] - bodyW, waist[1] + 20); ctx.lineTo(waist[0] + bodyW, waist[1] + 20); ctx.stroke();
    }
    if (TUNICY && !sil && ch.costume !== 'fore' && ch.costume !== 'mlamba') {   // belt + clavi stripes; soldier gets the military belt and a hanging apron of studded straps
        ctx.fillStyle = C.trim; [-1, 1].forEach(s => { ctx.beginPath(); ctx.moveTo(neckB[0] + s * 24, neckB[1] + 10); ctx.lineTo(neckB[0] + s * 36, neckB[1] + 12); ctx.lineTo(pelvis[0] + s * 36 + hemSwing * 0.5, pelvis[1] + 200); ctx.lineTo(pelvis[0] + s * 26 + hemSwing * 0.5, pelvis[1] + 200); ctx.closePath(); ctx.fill(); });
        if (ch.costume === 'soldier') {
            ctx.fillStyle = '#4a2c18'; ctx.fillRect(waist[0] - bodyW - 4, waist[1] - 8, (bodyW + 4) * 2, 18);
            ctx.fillStyle = '#c9b27a'; for (let i = -3; i <= 3; i++) { ellipse(ctx, waist[0] + i * 18, waist[1] + 1, 4, 4); ctx.fill(); }
            for (let i = -1; i <= 2; i++) { const x0 = waist[0] + i * 14 - 6 + hemSwing * 0.3; ctx.fillStyle = '#4a2c18'; ctx.fillRect(x0, waist[1] + 10, 7, 90); ctx.fillStyle = '#c9b27a'; for (let k = 0; k < 4; k++) { ellipse(ctx, x0 + 3.5, waist[1] + 22 + k * 20, 3, 3); ctx.fill(); } }
        } else { ctx.strokeStyle = '#3a2416'; ctx.lineWidth = 7; ctx.beginPath(); ctx.moveTo(waist[0] - bodyW - 4, waist[1]); ctx.quadraticCurveTo(waist[0], waist[1] + 10, waist[0] + bodyW + 4, waist[1]); ctx.stroke(); }
        // folds
        ctx.strokeStyle = 'rgba(0,0,0,0.3)'; ctx.lineWidth = 3; for (let i = -1; i <= 1; i++) { ctx.beginPath(); ctx.moveTo(waist[0] + i * 26, waist[1] + 14); ctx.quadraticCurveTo(pelvis[0] + i * 34 + hemSwing * 0.3, pelvis[1] + 120, pelvis[0] + i * 40 + hemSwing * 0.6, pelvis[1] + 200); ctx.stroke(); }
    }
    if (ch.costume === 'fore' && !sil) {   // Fore highlands dress: grass/fibre skirt over a bark-cloth wrap, bark belt, seed necklace
        const ky = pelvis[1] + 215, sw = hemSwing * 0.8, top = waist[1] + 6;
        const sk = () => { ctx.beginPath(); ctx.moveTo(waist[0] - bodyW - 4, top); ctx.lineTo(waist[0] + bodyW + 4, top);
            ctx.bezierCurveTo(pelvis[0] + bodyW + 26 + sw * 0.4, top + 80, pelvis[0] + bodyW + 30 + sw, ky - 40, pelvis[0] + bodyW + 28 + sw, ky);
            for (let i = 1; i <= 14; i++) { const u = i / 14; ctx.lineTo(lerp(pelvis[0] + bodyW + 28, pelvis[0] - bodyW - 28, u) + sw, ky + (i % 2 ? 14 : 2) + Math.sin(i * 2.3) * 4); }
            ctx.bezierCurveTo(pelvis[0] - bodyW - 30 + sw, ky - 40, pelvis[0] - bodyW - 26 + sw * 0.4, top + 80, waist[0] - bodyW - 4, top); ctx.closePath(); };
        inked(ctx, sk, C.skirt, ink({ shade: shadeGrad(ctx, L, pelvis[0] - 110, top, pelvis[0] + 110, ky, 0.6) }));
        ctx.save(); sk(); ctx.clip(); ctx.lineCap = 'round';
        for (let i = 0; i < 34; i++) { const u = i / 33, x0 = lerp(waist[0] - bodyW, waist[0] + bodyW, u), x1 = lerp(pelvis[0] - bodyW - 30, pelvis[0] + bodyW + 30, u) + sw + Math.sin(i * 1.7) * 4;
            ctx.strokeStyle = i % 3 === 0 ? 'rgba(255,220,150,0.35)' : 'rgba(40,24,10,0.45)'; ctx.lineWidth = i % 3 === 0 ? 2 : 2.6;
            ctx.beginPath(); ctx.moveTo(x0, top); ctx.quadraticCurveTo(lerp(x0, x1, 0.5) + sw * 0.2, (top + ky) / 2, x1, ky + 16); ctx.stroke(); }
        ctx.restore();
        ctx.strokeStyle = '#3a2416'; ctx.lineWidth = 12; ctx.beginPath(); ctx.moveTo(waist[0] - bodyW - 4, top + 2); ctx.quadraticCurveTo(waist[0], top + 12, waist[0] + bodyW + 4, top + 2); ctx.stroke();
        ctx.strokeStyle = '#6a4a2a'; ctx.lineWidth = 4; ctx.stroke();
        if (!ch.male) { ctx.strokeStyle = 'rgba(0,0,0,0.45)'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(shL[0] + 4, shL[1] + 10); ctx.quadraticCurveTo(neckB[0] + 20, chest[1] + 40, waist[0] + bodyW - 6, top - 10); ctx.stroke(); ctx.strokeStyle = col(mix(C.robe, '#ffc080', 0.35), 0.6); ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(shL[0] + 8, shL[1] + 4); ctx.quadraticCurveTo(neckB[0] + 24, chest[1] + 34, waist[0] + bodyW - 2, top - 16); ctx.stroke(); }
        if (ch.bilum) {   // string bag hung down the back from the forehead: strap visible across the chest side, bag bulging at the hip
            ctx.strokeStyle = ch.bilum; ctx.lineWidth = 9; ctx.beginPath(); ctx.moveTo(shL[0] + 14, shL[1] - 4); ctx.quadraticCurveTo(waist[0] - bodyW - 22, chest[1] + 60, waist[0] - bodyW - 26 - sw * 0.3, top + 40); ctx.stroke();
            const bg = () => { ctx.beginPath(); ellipse(ctx, waist[0] - bodyW - 30 - sw * 0.4, top + 78, 44, 56); };
            inked(ctx, bg, ch.bilum, ink({ shade: shadeGrad(ctx, L, waist[0] - bodyW - 74, top + 22, waist[0] - bodyW + 14, top + 134, 0.5) }));
            ctx.save(); bg(); ctx.clip(); ctx.strokeStyle = 'rgba(0,0,0,0.45)'; ctx.lineWidth = 1.6; for (let i = -6; i <= 6; i++) { ctx.beginPath(); ctx.moveTo(waist[0] - bodyW - 30 + i * 9 - 40, top + 20); ctx.lineTo(waist[0] - bodyW - 30 + i * 9 + 40, top + 140); ctx.moveTo(waist[0] - bodyW - 30 + i * 9 + 40, top + 20); ctx.lineTo(waist[0] - bodyW - 30 + i * 9 - 40, top + 140); ctx.stroke(); }
            ctx.strokeStyle = 'rgba(255,200,120,0.4)'; ctx.lineWidth = 5; for (let k = 0; k < 3; k++) { ctx.beginPath(); ctx.moveTo(waist[0] - bodyW - 80, top + 50 + k * 30); ctx.lineTo(waist[0] - bodyW + 20, top + 50 + k * 30); ctx.stroke(); } ctx.restore();
        }
        if (ch.beads) { ctx.fillStyle = ch.beads; ctx.strokeStyle = INK; ctx.lineWidth = 1.2; for (let i = 0; i <= 10; i++) { const a = 0.35 + i / 10 * (Math.PI - 0.7); ellipse(ctx, neckB[0] + Math.cos(a) * 34 + p.beadLag * 3, neckB[1] + 6 + Math.sin(a) * 30, 4.4, 4.4); ctx.fill(); ctx.stroke(); } }
    }
    if (ch.costume === 'stola' && !sil) {   // palla wrapped diagonally across the body, gold-bordered
        const pl = () => { ctx.beginPath(); ctx.moveTo(shL[0] - 18, shL[1] - 8); ctx.quadraticCurveTo(neckB[0] - 10, neckB[1] + 30, shR[0] + 6, shR[1] + 40);
            ctx.bezierCurveTo(shR[0] + 30, chest[1] + 120, waist[0] + 70 + hemSwing * 0.4, waist[1] + 120, waist[0] + 60 + hemSwing * 0.6, waist[1] + 260);
            ctx.quadraticCurveTo(waist[0] + 10 + hemSwing * 0.5, waist[1] + 230, waist[0] - 30, waist[1] + 120);
            ctx.bezierCurveTo(waist[0] - 70, waist[1] + 40, shL[0] - 40, chest[1] + 40, shL[0] - 18, shL[1] - 8); ctx.closePath(); };
        inked(ctx, pl, C.palla, ink({ shade: shadeGrad(ctx, L, -90, neckB[1], 90, waist[1] + 260, 0.5) }));
        ctx.strokeStyle = C.trim; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(shR[0] + 6, shR[1] + 40); ctx.bezierCurveTo(shR[0] + 30, chest[1] + 120, waist[0] + 70 + hemSwing * 0.4, waist[1] + 120, waist[0] + 60 + hemSwing * 0.6, waist[1] + 258); ctx.stroke();
        ctx.strokeStyle = 'rgba(0,0,0,0.3)'; ctx.lineWidth = 3; for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.moveTo(shL[0] + i * 18, shL[1] + 10 + i * 10); ctx.quadraticCurveTo(waist[0] - 10 + i * 20, waist[1] + 20, waist[0] + 10 + i * 18 + hemSwing * 0.4, waist[1] + 150 + i * 20); ctx.stroke(); }
    }
    if (ch.costume === 'gallus' && !sil) {   // embroidered hem bands, crimson mantle over the shoulders, gold pectoral with the image of Attis
        ctx.strokeStyle = C.trim; ctx.lineWidth = 9; ctx.beginPath(); ctx.moveTo(hx(0) + 6, hy(0) - 26); for (let i = 1; i <= 10; i++) { const u = i / 10; ctx.lineTo(hx(u), hy(u) - 26 + Math.sin(i * 1.7) * 3); } ctx.stroke();
        ctx.strokeStyle = 'rgba(120,20,30,0.85)'; ctx.lineWidth = 4; ctx.setLineDash([10, 8]); ctx.beginPath(); ctx.moveTo(hx(0) + 6, hy(0) - 44); for (let i = 1; i <= 10; i++) { const u = i / 10; ctx.lineTo(hx(u), hy(u) - 44 + Math.sin(i * 1.7) * 3); } ctx.stroke(); ctx.setLineDash([]);
        const mt = () => { ctx.beginPath(); ctx.moveTo(shL[0] - 22, shL[1] + 2); ctx.quadraticCurveTo(neckB[0], neckB[1] - 18, shR[0] + 22, shR[1] + 2); ctx.bezierCurveTo(shR[0] + 30, chest[1] + 30, shR[0] + 10, chest[1] + 70, neckB[0] + 30, chest[1] + 76); ctx.quadraticCurveTo(neckB[0], chest[1] + 96, neckB[0] - 30, chest[1] + 76); ctx.bezierCurveTo(shL[0] - 10, chest[1] + 70, shL[0] - 30, chest[1] + 30, shL[0] - 22, shL[1] + 2); ctx.closePath(); };
        inked(ctx, mt, C.palla, ink({ shade: shadeGrad(ctx, L, -90, neckB[1], 90, chest[1] + 96, 0.5) }));
        const px = neckB[0] + p.beadLag * 5, py = chest[1] + 44;
        const g = ctx.createRadialGradient(px - 6, py - 6, 2, px, py, 26); g.addColorStop(0, '#fff1c0'); g.addColorStop(0.5, '#d8a048'); g.addColorStop(1, '#7a4a18');
        ctx.fillStyle = g; ellipse(ctx, px, py, 24, 24); ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 1.6; ctx.stroke();
        ctx.strokeStyle = 'rgba(90,50,10,0.8)'; ctx.lineWidth = 2; ellipse(ctx, px, py - 4, 7, 8); ctx.stroke(); ctx.beginPath(); ctx.moveTo(px - 11, py + 14); ctx.quadraticCurveTo(px, py + 2, px + 11, py + 14); ctx.stroke();
        glow(ctx, px, py, 46, '#ffcf70', 0.25 * (L.k ?? 1));
        ctx.strokeStyle = '#e2b24a'; ctx.lineWidth = 2.5; for (let k = 0; k < 2; k++) { ctx.beginPath(); ctx.arc(neckB[0], neckB[1] + 4, 30 + k * 10, 0.3, Math.PI - 0.3); ctx.stroke(); }
    }
    if ((ch.costume === 'mani' || ch.costume === 'elect') && !sil) {   // white robes: soft folds, sash; Mani has a gold border and a draped mantle
        ctx.strokeStyle = 'rgba(120,110,150,0.28)'; ctx.lineWidth = 3; for (let i = -2; i <= 2; i++) { ctx.beginPath(); ctx.moveTo(waist[0] + i * 20, waist[1] + 12); ctx.bezierCurveTo(waist[0] + i * 28, waist[1] + 140, hemC + i * 44 + hemSwing * 0.5, hy(0.5) - 120, hemC + i * 56 + hemSwing, hy(0.5 + i * 0.2) - 4); ctx.stroke(); }
        ctx.strokeStyle = ch.costume === 'mani' ? '#c9a24a' : '#cfc3a6'; ctx.lineWidth = 8; ctx.beginPath(); ctx.moveTo(waist[0] - bodyW, waist[1]); ctx.quadraticCurveTo(waist[0], waist[1] + 12, waist[0] + bodyW, waist[1]); ctx.stroke();
        if (ch.costume === 'mani') {
            ctx.strokeStyle = C.trim; ctx.lineWidth = 7; ctx.beginPath(); ctx.moveTo(hx(0) + 4, hy(0) - 14); for (let i = 1; i <= 10; i++) { const u = i / 10; ctx.lineTo(hx(u), hy(u) - 14 + Math.sin(i * 1.7) * 3); } ctx.stroke();
            ctx.beginPath(); ctx.moveTo(neckB[0] - 14, neckB[1] + 10); ctx.lineTo(neckB[0] - 4 + hemSwing * 0.2, hemY - 18); ctx.stroke();
            [-1, 1].forEach(sd => { const st = () => { ctx.beginPath(); ctx.moveTo(neckB[0] + sd * 14, neckB[1] + 6); ctx.lineTo(neckB[0] + sd * 40, neckB[1] + 12); ctx.lineTo(waist[0] + sd * 34 + hemSwing * 0.5, hemY - 60); ctx.lineTo(waist[0] + sd * 12 + hemSwing * 0.5, hemY - 60); ctx.closePath(); };
                inked(ctx, st, '#e9dcbc', ink({ lw: lw * 0.8 })); ctx.strokeStyle = C.trim; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(waist[0] + sd * 34 + hemSwing * 0.5, hemY - 62); ctx.lineTo(waist[0] + sd * 12 + hemSwing * 0.5, hemY - 62); ctx.stroke(); });
        }
    }
    if (ch.costume === 'hearer' && !sil) {   // Persian / Sogdian kaftan: crossover front, bordered hem and cuffs
        ctx.strokeStyle = C.trim; ctx.lineWidth = 7; ctx.beginPath(); ctx.moveTo(neckB[0] - 22, neckB[1] + 10); ctx.quadraticCurveTo(neckB[0] + 30, chest[1] + 40, waist[0] + 40, waist[1] + 10); ctx.lineTo(waist[0] + 46 + hemSwing * 0.6, hemY - 6); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(hx(0) + 4, hy(0) - 16); for (let i = 1; i <= 10; i++) { const u = i / 10; ctx.lineTo(hx(u), hy(u) - 16 + Math.sin(i * 1.7) * 3); } ctx.stroke();
        ctx.strokeStyle = '#2a1a14'; ctx.lineWidth = 7; ctx.beginPath(); ctx.moveTo(waist[0] - bodyW, waist[1]); ctx.lineTo(waist[0] + bodyW, waist[1]); ctx.stroke();
        ctx.strokeStyle = 'rgba(0,0,0,0.3)'; ctx.lineWidth = 3; for (let i = -2; i <= 2; i++) { ctx.beginPath(); ctx.moveTo(waist[0] + i * 22, waist[1] + 16); ctx.quadraticCurveTo(hemC + i * 40 + hemSwing * 0.4, hy(0.5) - 120, hemC + i * 56 + hemSwing, hy(0.5 + i * 0.2) - 8); ctx.stroke(); }
    }
    if (C.cloak && TUNICY && !sil && ch.costume !== 'mlamba') {   // cloak front: draped over the left shoulder, pinned by a fibula on the right
        const cs = p.hemLag * 20;
        const cf = () => { ctx.beginPath(); ctx.moveTo(shL[0] - 26, shL[1] - 10); ctx.quadraticCurveTo(neckB[0] + 10, neckB[1] + 8, shR[0] + 6, shR[1] + 2); ctx.quadraticCurveTo(neckB[0] + 10, chest[1] + 50, shL[0] - 10 - cs * 0.3, chest[1] + 110); ctx.quadraticCurveTo(shL[0] - 40 - cs * 0.5, chest[1] + 40, shL[0] - 26, shL[1] - 10); ctx.closePath(); };
        inked(ctx, cf, C.cloak, ink({ shade: shadeGrad(ctx, L, shL[0] - 40, neckB[1], shR[0], chest[1] + 110, 0.5) }));
        const fx = shR[0] - 4, fy = shR[1] + 4; ctx.fillStyle = '#d6b060'; ellipse(ctx, fx, fy, 9, 9); ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 1.5; ctx.stroke(); glow(ctx, fx, fy, 22, '#ffd27a', 0.3 * (L.k ?? 1));
    }
    // ---- Madagascar 1860s costume details
    if ((ch.costume === 'mlamba' || ch.costume === 'queen') && !sil && !p.noLamba) {
        // the lamba: a large cloth over both shoulders; its two ends fall down the front, the right end thrown across the chest
        const sw = hemSwing * 0.55, lc = C.lamba, len = ch.male ? 300 : 250;
        const endL = () => { ctx.beginPath(); ctx.moveTo(shL[0] - 22, shL[1] - 6); ctx.quadraticCurveTo(neckB[0] - 20, neckB[1] + 10, neckB[0] - 16, neckB[1] + 26);
            ctx.bezierCurveTo(neckB[0] - 30, chest[1] + 40, waist[0] - 44 + sw * 0.4, waist[1] - 10, waist[0] - 40 + sw, waist[1] + len - 176);
            ctx.lineTo(waist[0] - bodyW - 12 + sw, waist[1] + len - 160);
            ctx.bezierCurveTo(waist[0] - bodyW - 26 + sw * 0.5, waist[1] - 20, shL[0] - 40, chest[1] + 20, shL[0] - 22, shL[1] - 6); ctx.closePath(); };
        inked(ctx, endL, lc, ink({ shade: shadeGrad(ctx, L, shL[0] - 40, neckB[1], neckB[0], waist[1] + len - 160, 0.5) }));
        const endR = () => { ctx.beginPath(); ctx.moveTo(shR[0] + 22, shR[1] - 6); ctx.quadraticCurveTo(neckB[0] + 20, neckB[1] + 10, neckB[0] + 12, neckB[1] + 26);
            ctx.bezierCurveTo(neckB[0] - 10, chest[1] + 30, waist[0] - 40, waist[1] - 50, shL[0] - 30, chest[1] + 10);   // thrown across to the left shoulder
            ctx.quadraticCurveTo(shL[0] - 46, chest[1] + 60, waist[0] - 50 + sw * 0.5, waist[1] + 10);
            ctx.bezierCurveTo(waist[0] + 10 + sw * 0.5, waist[1] + 30, waist[0] + bodyW + 6 + sw * 0.7, waist[1] + 40, waist[0] + bodyW + 10 + sw, waist[1] + len - 200);
            ctx.lineTo(waist[0] + bodyW - 22 + sw, waist[1] + len - 150);
            ctx.bezierCurveTo(waist[0] + bodyW + 36 + sw * 0.5, waist[1] - 20, shR[0] + 40, chest[1] + 20, shR[0] + 22, shR[1] - 6); ctx.closePath(); };
        inked(ctx, endR, lc, ink({ shade: shadeGrad(ctx, L, neckB[0] - 80, neckB[1], shR[0] + 40, waist[1] + len - 140, 0.5) }));
        // folds and the woven border stripes
        ctx.strokeStyle = 'rgba(60,40,50,0.28)'; ctx.lineWidth = 3; ctx.lineCap = 'round';
        for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.moveTo(neckB[0] - 6 - i * 10, chest[1] - 10 + i * 18); ctx.quadraticCurveTo(waist[0] - 10 - i * 8, waist[1] - 30 + i * 6, shL[0] - 26 - i * 4, chest[1] + 30 + i * 18); ctx.stroke(); }
        for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.moveTo(waist[0] + 30 + i * 18 + sw * 0.6, waist[1] + 50); ctx.quadraticCurveTo(waist[0] + 40 + i * 20 + sw, waist[1] + 110, waist[0] + 36 + i * 22 + sw, waist[1] + len - 180); ctx.stroke(); }
        ctx.strokeStyle = C.stripe; ctx.lineWidth = ch.costume === 'queen' ? 6 : 3.5;
        ctx.beginPath(); ctx.moveTo(waist[0] - 40 + sw, waist[1] + len - 188); ctx.lineTo(waist[0] - bodyW - 12 + sw, waist[1] + len - 172);
        ctx.moveTo(waist[0] + bodyW + 8 + sw, waist[1] + len - 212); ctx.lineTo(waist[0] + bodyW - 22 + sw, waist[1] + len - 162); ctx.stroke();
        if (ch.costume === 'queen') { ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(waist[0] - 34 + sw, waist[1] + len - 194); ctx.lineTo(waist[0] - bodyW - 22 + sw, waist[1] + len - 184); ctx.stroke(); }
        if (ch.beads) { ctx.fillStyle = ch.beads; ctx.strokeStyle = INK; ctx.lineWidth = 1.2; for (let i = 0; i <= 9; i++) { const a = 0.4 + i / 9 * (Math.PI - 0.8); ellipse(ctx, neckB[0] + Math.cos(a) * 26, neckB[1] + 10 + Math.sin(a) * 22, 4, 4); ctx.fill(); ctx.stroke(); } }
    }
    if (ch.costume === 'queen' && !sil) {   // gold collar and the gown's embroidered hem
        ctx.strokeStyle = C.trim; ctx.lineWidth = 8; ctx.beginPath(); ctx.moveTo(hx(0) + 6, hy(0) - 20); for (let i = 1; i <= 10; i++) { const u = i / 10; ctx.lineTo(hx(u), hy(u) - 20 + Math.sin(i * 1.7) * 3); } ctx.stroke();
        ctx.strokeStyle = '#e8c870'; ctx.lineWidth = 3; ctx.setLineDash([8, 7]); ctx.beginPath(); ctx.moveTo(hx(0) + 6, hy(0) - 36); for (let i = 1; i <= 10; i++) { const u = i / 10; ctx.lineTo(hx(u), hy(u) - 36 + Math.sin(i * 1.7) * 3); } ctx.stroke(); ctx.setLineDash([]);
        for (let k = 0; k < 3; k++) { ctx.strokeStyle = k === 1 ? '#fff0c0' : '#d6a84a'; ctx.lineWidth = 4 - k; ctx.beginPath(); ctx.arc(neckB[0], neckB[1] + 2, 26 + k * 9, 0.25, Math.PI - 0.25); ctx.stroke(); }
        glow(ctx, neckB[0], neckB[1] + 40, 50, '#ffd27a', 0.25 * (L.k ?? 1));
    }
    if ((ch.costume === 'king' || ch.costume === 'officer') && !sil) {   // European-style uniform: buttons, sash, belt, epaulettes
        ctx.fillStyle = C.trim; for (let i = 0; i < 6; i++) { ellipse(ctx, neckB[0] + 4, neckB[1] + 22 + i * 30, 4.5, 4.5); ctx.fill(); }
        ctx.strokeStyle = C.trim; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(neckB[0] - 2, neckB[1] + 10); ctx.lineTo(waist[0] - 2, waist[1] + 60); ctx.stroke();
        const sh = () => { ctx.beginPath(); ctx.moveTo(shR[0] - 4, shR[1] + 4); ctx.lineTo(shR[0] + 18, shR[1] + 18); ctx.lineTo(waist[0] - bodyW + 6, waist[1] + 26); ctx.lineTo(waist[0] - bodyW - 4, waist[1] + 2); ctx.closePath(); };
        inked(ctx, sh, C.sash, ink({ lw: lw * 0.8 }));
        ctx.fillStyle = '#1a1210'; ctx.fillRect(waist[0] - bodyW, waist[1] + 34, bodyW * 2, 14); ctx.fillStyle = C.trim; ctx.fillRect(waist[0] - 10, waist[1] + 33, 20, 16);
        [shL, shR].forEach((S, i) => { const ep = () => { ctx.beginPath(); ctx.ellipse(S[0] + (i ? -6 : 6), S[1] - 2, 30, 12, i ? 0.2 : -0.2, 0, TAU); }; inked(ctx, ep, C.trim, ink({ lw: lw * 0.8 }));
            ctx.strokeStyle = '#a07828'; ctx.lineWidth = 2; for (let k = -3; k <= 3; k++) { ctx.beginPath(); ctx.moveTo(S[0] + k * 8, S[1] + 8); ctx.lineTo(S[0] + k * 9, S[1] + 22); ctx.stroke(); } });
        ctx.strokeStyle = C.trim; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(neckB[0] - 26, neckB[1] + 4); ctx.lineTo(neckB[0] + 26, neckB[1] + 4); ctx.stroke();
    }
    if (ch.costume === 'foreign' && !sil) {   // frock coat: open front over a waistcoat, white shirt and a dark cravat
        const wc = () => { ctx.beginPath(); ctx.moveTo(neckB[0] - 24, neckB[1] + 10); ctx.lineTo(neckB[0] + 24, neckB[1] + 10); ctx.lineTo(waist[0] + 26, waist[1] + 40); ctx.lineTo(waist[0], waist[1] + 60); ctx.lineTo(waist[0] - 26, waist[1] + 40); ctx.closePath(); };
        inked(ctx, wc, ch.vestCol || '#4a3a30', ink({ lw: lw * 0.8 }));
        const sh = () => { ctx.beginPath(); ctx.moveTo(neckB[0] - 16, neckB[1] + 4); ctx.lineTo(neckB[0] + 16, neckB[1] + 4); ctx.lineTo(neckB[0], neckB[1] + 50); ctx.closePath(); };
        inked(ctx, sh, C.white, ink({ lw: lw * 0.7 }));
        ctx.fillStyle = '#141012'; ellipse(ctx, neckB[0], neckB[1] + 12, 12, 7); ctx.fill();
        ctx.fillStyle = '#c8b890'; for (let i = 0; i < 4; i++) { ellipse(ctx, neckB[0] + 3, neckB[1] + 60 + i * 24, 3, 3); ctx.fill(); }
        if (ch.book) { ctx.fillStyle = '#2a1a14'; ctx.fillRect(waist[0] + bodyW - 30, waist[1] - 50, 34, 46); ctx.fillStyle = '#d6b060'; ctx.fillRect(waist[0] + bodyW - 18, waist[1] - 40, 4, 22); ctx.fillRect(waist[0] + bodyW - 24, waist[1] - 34, 16, 4); }
    }
    // collar pieces
    if (veiled) {
        const gm = () => { ctx.beginPath(); ctx.moveTo(shL[0] + 4, shL[1] - 8); ctx.bezierCurveTo(shL[0] - 4, chest[1] - 6, neckB[0] - 30, chest[1] + 30, neckB[0], chest[1] + 32); ctx.bezierCurveTo(neckB[0] + 30, chest[1] + 30, shR[0] + 4, chest[1] - 6, shR[0] - 4, shR[1] - 8); ctx.bezierCurveTo(shR[0] - 30, neckB[1] - 20, shL[0] + 30, neckB[1] - 20, shL[0] + 4, shL[1] - 8); ctx.closePath(); };
        inked(ctx, gm, sil || C.white, ink({ shade: sil ? null : shadeGrad(ctx, L, shL[0], neckB[1] - 20, shR[0], chest[1] + 32, 0.42), rimA: 0.25 }));
        if (!sil) { ctx.strokeStyle = 'rgba(60,60,100,0.3)'; ctx.lineWidth = 2; [-1, 1].forEach(s => { ctx.beginPath(); ctx.moveTo(neckB[0] + s * 18, neckB[1] + 20); ctx.quadraticCurveTo(neckB[0] + s * 36, chest[1], neckB[0] + s * 30, chest[1] + 26); ctx.stroke(); }); }
        if (ch.costume === 'abbess' && !sil) {   // Jeanne's large gold pectoral cross
            const cx = neckB[0] + p.beadLag * 6, cy = chest[1] + 44;
            ctx.strokeStyle = '#8a6a36'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(neckB[0] - 26, neckB[1] + 10); ctx.lineTo(cx, cy - 22); ctx.lineTo(neckB[0] + 26, neckB[1] + 10); ctx.stroke();
            const g = ctx.createLinearGradient(cx - 10, cy - 20, cx + 10, cy + 40); g.addColorStop(0, '#ffe6a8'); g.addColorStop(0.5, '#d29a44'); g.addColorStop(1, '#7a4c1a');
            ctx.fillStyle = g; ctx.fillRect(cx - 4.5, cy - 24, 9, 54); ctx.fillRect(cx - 16, cy - 12, 32, 8);
            ctx.strokeStyle = INK; ctx.lineWidth = 1.2; ctx.strokeRect(cx - 4.5, cy - 24, 9, 54); ctx.strokeRect(cx - 16, cy - 12, 32, 8);
            glow(ctx, cx, cy, 40, '#ffd080', 0.3 * (L.k ?? 1));
        }
    }
    if ((ch.costume === 'cassock' || ch.costume === 'judge') && !sil) {
        ctx.fillStyle = '#f2ede2'; ctx.strokeStyle = INK; ctx.lineWidth = 1.4;
        [-1, 1].forEach(s => { ctx.beginPath(); ctx.moveTo(neckB[0] + s * 2, neckB[1] + 4); ctx.lineTo(neckB[0] + s * 22, neckB[1] + 6); ctx.lineTo(neckB[0] + s * 20, neckB[1] + 56); ctx.lineTo(neckB[0] + s * 3, neckB[1] + 54); ctx.closePath(); ctx.fill(); ctx.stroke(); });
    }
    if (ch.costume === 'chemise' && !sil) { ctx.strokeStyle = INK; ctx.lineWidth = lw; ctx.beginPath(); ctx.moveTo(neckB[0] - 16, neckB[1] + 4); ctx.lineTo(neckB[0], neckB[1] + 40); ctx.lineTo(neckB[0] + 16, neckB[1] + 4); ctx.stroke(); }

    // ---------------- arms (behind-head layer except when raised)
    const drawArm = (S, spec, hp, side) => {
        let hand, elbow;
        const up = 128, fo = 118;
        if (spec.ik) {
            const tgt = V.add(chest, V.rot(spec.ik, spineA));
            const e = ik(S[0], S[1], tgt[0], tgt[1], up, fo, spec.bend ?? -side);
            elbow = [e[0], e[1]]; hand = [e[2], e[3]];
        } else {
            const a = spec.a ?? 0.1, b = spec.b ?? 0.2;
            elbow = V.add(S, V.mul([side * Math.sin(a + spineA * side), Math.cos(a + spineA * side)], up));
            const fa = a - b; hand = V.add(elbow, V.mul([side * Math.sin(fa + spineA * side), Math.cos(fa + spineA * side)], fo));
        }
        const sleeveCol = ch.coat ? ch.coat : ch.sleeve ? ch.sleeve : ch.costume === 'surplice' ? C.white : ch.costume === 'guard' ? '#5a4430' : ch.costume === 'townwoman' ? col(mix(C.robe, '#000', 0.2)) : ch.costume === 'gallus' ? col(mix(C.robe, '#ffffff', 0.08)) : C.robe;
        const n0 = (() => { const d = V.sub(elbow, S), l = V.len(d) || 1; return [-d[1] / l, d[0] / l]; })();
        const n1 = (() => { const d = V.sub(hand, elbow), l = V.len(d) || 1; return [-d[1] / l, d[0] / l]; })();
        const nm = V.mul(V.add(n0, n1), 0.5);
        const wide = veiled || ['friar', 'surplice', 'judge', 'gallus', 'mani', 'elect'].includes(ch.costume);
        const shortSl = ['tunic', 'soldier', 'initiate', 'stola', 'fore'].includes(ch.costume);
        const wS = 44, wE = 40, wW = wide ? 56 : 34;
        if (shortSl) {   // bare arm, then a short sleeve over the upper arm
            ctx.lineCap = 'round'; ctx.strokeStyle = INK; ctx.lineWidth = 31; ctx.beginPath(); ctx.moveTo(S[0], S[1]); ctx.lineTo(elbow[0], elbow[1]); ctx.lineTo(hand[0], hand[1]); ctx.stroke();
            ctx.strokeStyle = sil || ch.face.skin; ctx.lineWidth = 26.5; ctx.stroke();
            if (!sil) { ctx.strokeStyle = 'rgba(0,0,0,0.18)'; ctx.lineWidth = 8; ctx.beginPath(); ctx.moveTo(elbow[0] + n1[0] * 6, elbow[1] + n1[1] * 6); ctx.lineTo(hand[0] + n1[0] * 6, hand[1] + n1[1] * 6); ctx.stroke(); }
            if (ch.costume === 'fore') { if (!sil) { ctx.strokeStyle = col(mix(ch.face.skin, '#ffb070', 0.3), 0.5); ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(S[0] - n0[0] * 7, S[1] - n0[1] * 7); ctx.lineTo(elbow[0] - n1[0] * 6, elbow[1] - n1[1] * 6); ctx.lineTo(hand[0] - n1[0] * 5, hand[1] - n1[1] * 5); ctx.stroke(); } return { hand, ang: Math.atan2(hand[1] - elbow[1], hand[0] - elbow[0]), elbow }; }
            const m1 = V.lerp(S, elbow, 0.42), s0 = V.add(S, V.mul(V.sub(elbow, S), -0.1));
            ctx.lineCap = 'round'; ctx.strokeStyle = INK; ctx.lineWidth = 52; ctx.beginPath(); ctx.moveTo(s0[0], s0[1]); ctx.lineTo(m1[0], m1[1]); ctx.stroke();
            ctx.strokeStyle = sil || sleeveCol; ctx.lineWidth = 47; ctx.stroke();
            if (!sil) { ctx.strokeStyle = 'rgba(0,0,0,0.22)'; ctx.lineWidth = 16; ctx.beginPath(); ctx.moveTo(s0[0] - n0[0] * 16 * (side), s0[1] - n0[1] * 16 * side); ctx.lineTo(m1[0] - n0[0] * 16 * side, m1[1] - n0[1] * 16 * side); ctx.stroke(); }
            ctx.lineCap = 'butt'; ctx.strokeStyle = INK; ctx.lineWidth = 2.2; ctx.beginPath(); ctx.moveTo(m1[0] + n0[0] * 24, m1[1] + n0[1] * 24); ctx.quadraticCurveTo(m1[0] + (elbow[0] - S[0]) * 0.06, m1[1] + (elbow[1] - S[1]) * 0.06, m1[0] - n0[0] * 24, m1[1] - n0[1] * 24); ctx.stroke();
            if (!sil && (ch.costume === 'stola' || ch.costume === 'tunic')) { ctx.strokeStyle = C.trim; ctx.lineWidth = 3.5; ctx.beginPath(); ctx.moveTo(m1[0] + n0[0] * 24 - (elbow[0] - S[0]) * 0.05, m1[1] + n0[1] * 24 - (elbow[1] - S[1]) * 0.05); ctx.lineTo(m1[0] - n0[0] * 24 - (elbow[0] - S[0]) * 0.05, m1[1] - n0[1] * 24 - (elbow[1] - S[1]) * 0.05); ctx.stroke(); }
            const ang0 = Math.atan2(hand[1] - elbow[1], hand[0] - elbow[0]);
            return { hand, ang: ang0, elbow };
        }
        const slv = () => {
            ctx.beginPath();
            ctx.moveTo(S[0] + n0[0] * wS / 2, S[1] + n0[1] * wS / 2);
            ctx.quadraticCurveTo(elbow[0] + nm[0] * wE / 2, elbow[1] + nm[1] * wE / 2, hand[0] + n1[0] * wW / 2 - (hand[0] - elbow[0]) * 0.12, hand[1] + n1[1] * wW / 2 - (hand[1] - elbow[1]) * 0.12);
            ctx.lineTo(hand[0] - n1[0] * wW / 2 - (hand[0] - elbow[0]) * 0.12, hand[1] - n1[1] * wW / 2 - (hand[1] - elbow[1]) * 0.12);
            ctx.quadraticCurveTo(elbow[0] - nm[0] * wE / 2, elbow[1] - nm[1] * wE / 2, S[0] - n0[0] * wS / 2, S[1] - n0[1] * wS / 2);
            ctx.closePath();
        };
        inked(ctx, slv, sil || sleeveCol, ink({ shade: sil ? null : shadeGrad(ctx, L, Math.min(S[0], hand[0]) - 40, Math.min(S[1], hand[1]) - 40, Math.max(S[0], hand[0]) + 40, Math.max(S[1], hand[1]) + 40, 0.5) }));
        if (!sil) { ctx.strokeStyle = 'rgba(0,0,0,0.35)'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(S[0], S[1] + 6); ctx.quadraticCurveTo(elbow[0], elbow[1], V.lerp(elbow, hand, 0.6)[0], V.lerp(elbow, hand, 0.6)[1]); ctx.stroke(); }
        const ang = Math.atan2(hand[1] - elbow[1], hand[0] - elbow[0]);
        // cuff opening
        ctx.save(); ctx.translate(hand[0] - Math.cos(ang) * 10, hand[1] - Math.sin(ang) * 10); ctx.rotate(ang);
        ellipse(ctx, 0, 0, 7, wW / 2 - 3); ctx.fillStyle = sil || '#08060a'; ctx.fill();
        if (ch.coat && !sil) { ctx.fillStyle = ch.facing || ch.coat; ctx.strokeStyle = INK; ctx.lineWidth = 1.6; ctx.fillRect(-30, -wW / 2 - 4, 26, wW + 8); ctx.strokeRect(-30, -wW / 2 - 4, 26, wW + 8); }
        ctx.restore();
        return { hand, ang, elbow };
    };
    const armsUp = (spec) => spec.ik && spec.ik[1] < -120;
    let handsDrawn = [];
    const doArms = () => {
        if (p.pray) {
            const tgtL = V.add(chest, V.rot([-12, 14], spineA)), tgtR = V.add(chest, V.rot([12, 14], spineA));
            const eL = ik(shL[0], shL[1], tgtL[0], tgtL[1], 120, 112, 1), eR = ik(shR[0], shR[1], tgtR[0], tgtR[1], 120, 112, -1);
            drawArm(shL, { ik: V.rot(V.sub(tgtL, chest), -spineA), bend: 1 }, null, -1);
            drawArm(shR, { ik: V.rot(V.sub(tgtR, chest), -spineA), bend: -1 }, null, 1);
            ctx.save(); ctx.translate((tgtL[0] + tgtR[0]) / 2, (tgtL[1] + tgtR[1]) / 2 - 22); ctx.scale(1.08, 1.08); drawPrayHands(ctx, ch, p, 0, 0, spineA, L); ctx.restore();
        } else {
            const A = drawArm(shL, p.armL, p.handL, -1), B = drawArm(shR, p.armR, p.handR, 1);
            [[A, p.handL, -1], [B, p.handR, 1]].forEach(([a, hp, side]) => {
                if (hp.prop === 'aulosL' || hp.prop === 'aulosR' || hp.prop === 'sodina') {   // double pipe: reed at the mouth, bell end past the hand
                    const m = V.add(headC, V.rot([6, 30], spineA)), d = V.sub(a.hand, m), len = Math.hypot(d[0], d[1]) || 1, u = [d[0] / len, d[1] / len], e = V.add(a.hand, [u[0] * (hp.prop === 'sodina' ? 120 : 70), u[1] * (hp.prop === 'sodina' ? 120 : 70)]);
                    ctx.save(); ctx.lineCap = 'round';
                    ctx.strokeStyle = INK; ctx.lineWidth = 15; ctx.beginPath(); ctx.moveTo(m[0], m[1]); ctx.lineTo(e[0], e[1]); ctx.stroke();
                    const g = ctx.createLinearGradient(m[0], m[1], e[0], e[1]); g.addColorStop(0, '#5a3a1c'); g.addColorStop(0.5, '#c89a58'); g.addColorStop(1, '#8a5a26');
                    ctx.strokeStyle = p.sil || g; ctx.lineWidth = 10; ctx.beginPath(); ctx.moveTo(m[0], m[1]); ctx.lineTo(e[0], e[1]); ctx.stroke();
                    ctx.fillStyle = p.sil || "#d6aa50"; ctx.strokeStyle = INK; ctx.lineWidth = 2; ellipse(ctx, e[0], e[1], 12, 12); ctx.fill(); ctx.stroke();
                    ctx.restore();
                }
                ctx.save(); ctx.translate(a.hand[0], a.hand[1]); ctx.rotate(a.ang + (hp.rot || 0));
                if (hp.prop) drawPropInHand(ctx, hp.prop, side, p);
                drawHand(ctx, ch, p, hp, L, side === 1 ? (hp.mirror ? -1 : 1) : (hp.mirror ? 1 : -1));
                ctx.restore();
            });
        }
    };
    const raised = !p.pray && (armsUp(p.armL) || armsUp(p.armR));
    if (!raised) { /* arms drawn after head for raised arms */ }

    // ---------------- head
    const drawHead = () => {
        ctx.save(); ctx.translate(headC[0], headC[1]); ctx.rotate(headA);
        if (veiled) {
            const fr = () => {   // wimple framing the face
                ctx.beginPath(); const cx = p.yaw * 8;
                ctx.moveTo(cx - 60, -40);
                ctx.bezierCurveTo(cx - 62, -110, cx + 62, -110, cx + 60, -40);
                ctx.bezierCurveTo(cx + 62, 20, cx + 40, 66, cx, 72);
                ctx.bezierCurveTo(cx - 40, 66, cx - 62, 20, cx - 60, -40); ctx.closePath();
            };
            inked(ctx, fr, sil || C.white, ink({ shade: sil ? null : shadeGrad(ctx, L, -62, -110, 62, 72, 0.4), rimA: 0.25 }));
            drawFace(ctx, ch, p, L);
            // veil front: black hood over the brow, with linen band
            const capY = -58 + p.pitch * 6;
            const vc = () => { ctx.beginPath(); const cx = p.yaw * 8; ctx.moveTo(cx - 76, 30); ctx.bezierCurveTo(cx - 84, -104, cx - 40, -122, cx + p.yaw * 4, -122); ctx.bezierCurveTo(cx + 40, -122, cx + 84, -104, cx + 76, 30); ctx.lineTo(cx + 60, 30); ctx.bezierCurveTo(cx + 64, -40, cx + 40, capY - 4, cx + p.yaw * 6, capY - 4); ctx.bezierCurveTo(cx - 40, capY - 4, cx - 64, -40, cx - 60, 30); ctx.closePath(); };
            inked(ctx, vc, sil || C.veil, ink({ shade: sil ? null : shadeGrad(ctx, L, -84, -122, 84, 30, 0.5) }));
            if (!sil) {
                const cx = p.yaw * 8;
                ctx.strokeStyle = ch.costume === 'novice' ? '#cfc4b0' : C.white; ctx.lineWidth = 7;
                ctx.beginPath(); ctx.moveTo(cx - 60, 20); ctx.bezierCurveTo(cx - 64, -40, cx - 40, capY - 1, cx + p.yaw * 6, capY - 1); ctx.bezierCurveTo(cx + 40, capY - 1, cx + 64, -40, cx + 60, 20); ctx.stroke();
                if (ch.costume === 'abbess') { ctx.strokeStyle = 'rgba(214,170,90,0.9)'; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(cx - 75, 26); ctx.bezierCurveTo(cx - 82, -100, cx - 40, -118, cx, -118); ctx.bezierCurveTo(cx + 40, -118, cx + 82, -100, cx + 75, 26); ctx.stroke(); }
            }
        } else {
            // neck + ears + face + hair / headwear
            ctx.fillStyle = sil || ch.face.skin; ctx.fillRect(-18, 30, 36, 60);
            if (ch.costume === 'townwoman') {
                const cf = () => { ctx.beginPath(); ctx.moveTo(-58, 20); ctx.bezierCurveTo(-66, -100, 66, -100, 58, 20); ctx.quadraticCurveTo(40, -40, 0, -50); ctx.quadraticCurveTo(-40, -40, -58, 20); ctx.closePath(); };
                drawFace(ctx, ch, p, L); inked(ctx, cf, sil || ch.scarf || '#e8dcc6', ink({ shade: sil ? null : shadeGrad(ctx, L, -66, -100, 66, 20, 0.45) }));
                if (ch.scarf && !sil) { ctx.strokeStyle = 'rgba(0,0,0,0.25)'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(-50, -10); ctx.quadraticCurveTo(0, -70, 50, -10); ctx.stroke();
                    if (ch.scarfDots) { ctx.fillStyle = ch.scarfDots; for (let i = 0; i < 9; i++) { ellipse(ctx, -42 + i * 10.5, -46 - Math.sin(i / 8 * Math.PI) * 16, 2.6, 2.6); ctx.fill(); } } }
            } else {
                [-1, 1].forEach(s => { ctx.fillStyle = sil || ch.face.skin; ellipse(ctx, s * 42 * (1 - Math.abs(p.yaw) * (s * p.yaw > 0 ? -0.1 : 0.4)) + p.yaw * 6, 2, 7, 13); ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 1.5; ctx.stroke(); });
                drawFace(ctx, ch, p, L);
                const hairCol = sil || (ch.hair === 'grey' ? '#8c8680' : ch.hair === 'tonsure' ? '#4a3a2a' : '#22160f');
                if (ch.hair === 'long' || ch.hair === 'short' || ch.hair === 'grey') {
                    const hf = () => { ctx.beginPath(); const cx = p.yaw * 12; ctx.moveTo(cx - 50, -10); ctx.bezierCurveTo(cx - 60, -92, cx + 60, -96, cx + 52, -10); ctx.bezierCurveTo(cx + 44, -46, cx + 22, -66, cx + 4, -64); ctx.bezierCurveTo(cx - 10, -56, cx - 34, -50, cx - 50, -10); ctx.closePath(); };
                    inked(ctx, hf, hairCol, ink({ rimA: 0.4 }));
                    if (!sil && ch.hair === 'long') { ctx.strokeStyle = 'rgba(120,80,50,0.4)'; ctx.lineWidth = 1.5; for (let i = 0; i < 5; i++) { ctx.beginPath(); ctx.moveTo(-30 + i * 14 + p.yaw * 12, -70); ctx.quadraticCurveTo(-36 + i * 16, -40, -46 + i * 22 + p.yaw * 8, -14); ctx.stroke(); } }
                } else if (ch.hair === 'tonsure') {
                    const hf = () => { ctx.beginPath(); ctx.moveTo(-52, -6); ctx.bezierCurveTo(-58, -46, -50, -64, -36, -70); ctx.quadraticCurveTo(0, -52, 36, -70); ctx.bezierCurveTo(50, -64, 58, -46, 52, -6); ctx.quadraticCurveTo(44, -30, 40, -40); ctx.quadraticCurveTo(0, -48, -40, -40); ctx.quadraticCurveTo(-44, -30, -52, -6); ctx.closePath(); };
                    inked(ctx, hf, hairCol, ink({ rimA: 0.3 }));
                }
                if (ch.hair === 'knots' || ch.hair === 'crop') {
                    const cx = p.yaw * 12, hcol = sil || ch.hairCol || '#120c0a';
                    const hf = () => { ctx.beginPath(); ctx.moveTo(cx - 52, 0); ctx.bezierCurveTo(cx - 66, -88, cx + 66, -94, cx + 52, 0); ctx.bezierCurveTo(cx + 46, -36, cx + 22, -58, cx + 2, -60); ctx.bezierCurveTo(cx - 18, -58, cx - 44, -36, cx - 52, 0); ctx.closePath(); };
                    inked(ctx, hf, hcol, ink({ rimA: 0.4 }));
                    if (ch.hair === 'knots') {   // centre parting with braids running back into rows of little knots
                        if (!sil) { ctx.strokeStyle = 'rgba(255,220,180,0.15)'; ctx.lineWidth = 2; for (const sd of [-1, 1]) for (let k = 0; k < 4; k++) { ctx.beginPath(); ctx.moveTo(cx + sd * 3, -60); ctx.quadraticCurveTo(cx + sd * (16 + k * 10), -66 + k * 6, cx + sd * (36 + k * 5), -40 + k * 10); ctx.stroke(); } }
                        const ks = [[-50, -24], [-44, -50], [-28, -70], [28, -70], [44, -50], [50, -24], [-10, -80], [10, -80]];
                        ks.forEach(([kx, ky], i) => { const kn = () => { ctx.beginPath(); ctx.arc(cx + kx * 1.05 - p.yaw * 10, ky - 6 + Math.sin(i) * 2, 11 + (i % 3), 0, TAU); }; inked(ctx, kn, hcol, ink({ lw: lw * 0.7, rimA: 0.35 }));
                            if (!sil) { ctx.strokeStyle = 'rgba(255,220,180,0.2)'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.arc(cx + kx * 1.05 - p.yaw * 10, ky - 6, 6, 3.6, 5.4); ctx.stroke(); } });
                    }
                }
                if (ch.hair === 'curly' || ch.hair === 'bun' || ch.hair === 'wavy') {
                    const cx = p.yaw * 12, hcol = sil || ch.hairCol || '#2a1a10';
                    if (ch.hair === 'curly') {
                        const hf = () => { ctx.beginPath(); ctx.moveTo(cx - 52, -4); for (let i = 0; i <= 12; i++) { const a = Math.PI * (1.05 + i / 12 * 0.9), r = 60 + (i % 2) * 7; ctx.quadraticCurveTo(cx + Math.cos(a - 0.08) * (r + 8), -22 + Math.sin(a - 0.08) * (r + 4), cx + Math.cos(a) * r, -22 + Math.sin(a) * (r - 2)); } ctx.quadraticCurveTo(cx + 46, -30, cx + 38, -46); ctx.quadraticCurveTo(cx, -36, cx - 40, -46); ctx.quadraticCurveTo(cx - 48, -28, cx - 52, -4); ctx.closePath(); };
                        inked(ctx, hf, hcol, ink({ rimA: 0.45 }));
                        if (!sil) { ctx.strokeStyle = 'rgba(255,220,170,0.16)'; ctx.lineWidth = 2; for (let i = 0; i < 9; i++) { const a = Math.PI * (1.12 + i / 9 * 0.8); ctx.beginPath(); ctx.arc(cx + Math.cos(a) * 46, -24 + Math.sin(a) * 44, 7, 0, Math.PI * 1.3); ctx.stroke(); } }
                    } else {   // centre-parted waves gathered back (Roman matron) / long waves
                        if (ch.hair === 'bun') { const bn = () => { ctx.beginPath(); ctx.ellipse(cx - p.yaw * 30, -92, 30, 24, 0, 0, TAU); }; inked(ctx, bn, hcol, ink({ rimA: 0.4 })); }
                        const hf = () => { ctx.beginPath(); ctx.moveTo(cx - 50, 4); ctx.bezierCurveTo(cx - 66, -86, cx + 66, -92, cx + 52, 4); ctx.bezierCurveTo(cx + 44, -34, cx + 20, -60, cx + 2, -62); ctx.bezierCurveTo(cx - 18, -60, cx - 44, -34, cx - 50, 4); ctx.closePath(); };
                        inked(ctx, hf, hcol, ink({ rimA: 0.4 }));
                        if (!sil) { ctx.strokeStyle = 'rgba(255,220,170,0.18)'; ctx.lineWidth = 2; [-1, 1].forEach(sd => { for (let k = 0; k < 3; k++) { ctx.beginPath(); ctx.moveTo(cx + sd * 4, -60 + k * 3); ctx.bezierCurveTo(cx + sd * 30, -66 + k * 8, cx + sd * 50, -40 + k * 10, cx + sd * (48 - k * 4), -6 + k * 4); ctx.stroke(); } }); }
                    }
                }
                const hatKind = typeof (p.hat ?? ch.hat) === 'string' ? (p.hat ?? ch.hat) : null;
                if (hatKind && hatKind !== 'none') {
                    const cx = p.yaw * 10, hc = sil || ch.hatCol || '#b8282a';
                    if (hatKind === 'phrygian') {   // soft conical cap, tip folded forward, lappets over the ears
                        const tipX = cx + 34 + p.hairLag * 16, tipY = -128 - p.hairLag * 4;
                        const hm = () => { ctx.beginPath(); ctx.moveTo(cx - 58, 8); ctx.bezierCurveTo(cx - 70, -70, cx - 48, -130, cx - 4, -142); ctx.bezierCurveTo(cx + 30, -150, tipX + 26, tipY - 20, tipX + 18, tipY + 22); ctx.quadraticCurveTo(tipX - 2, tipY + 14, cx + 30, -106); ctx.bezierCurveTo(cx + 54, -86, cx + 66, -40, cx + 58, 8); ctx.quadraticCurveTo(cx + 50, -34, cx + 40, -44); ctx.quadraticCurveTo(cx, -60, cx - 40, -44); ctx.quadraticCurveTo(cx - 50, -34, cx - 58, 8); ctx.closePath(); };
                        inked(ctx, hm, hc, ink({ shade: sil ? null : shadeGrad(ctx, L, -70, -150, 70, 10, 0.5) }));
                        if (!sil) { ctx.strokeStyle = ch.hatTrim || '#e2b24a'; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(cx - 50, -36); ctx.quadraticCurveTo(cx, -62, cx + 50, -36); ctx.stroke(); ctx.strokeStyle = 'rgba(0,0,0,0.3)'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(cx - 20, -130); ctx.quadraticCurveTo(cx - 6, -90, cx - 26, -50); ctx.stroke(); }
                    } else if (hatKind === 'tallwhite') {   // Manichaean Elect: tall white headdress
                        const hm = () => { ctx.beginPath(); ctx.moveTo(cx - 54, -40); ctx.bezierCurveTo(cx - 60, -110, cx - 48, -190, cx - 30, -206); ctx.quadraticCurveTo(cx, -216, cx + 30, -206); ctx.bezierCurveTo(cx + 48, -190, cx + 60, -110, cx + 54, -40); ctx.quadraticCurveTo(cx, -54, cx - 54, -40); ctx.closePath(); };
                        inked(ctx, hm, sil || '#f5efe0', ink({ shade: sil ? null : shadeGrad(ctx, L, -60, -216, 60, -40, 0.35) }));
                        if (!sil) { ctx.strokeStyle = 'rgba(140,130,160,0.35)'; ctx.lineWidth = 2.5; for (let i = -2; i <= 2; i++) { ctx.beginPath(); ctx.moveTo(cx + i * 16, -48); ctx.quadraticCurveTo(cx + i * 14, -130, cx + i * 8, -200); ctx.stroke(); } }
                    } else if (hatKind === 'turban') {
                        const hm = () => { ctx.beginPath(); ctx.moveTo(cx - 58, -26); ctx.bezierCurveTo(cx - 76, -110, cx + 76, -110, cx + 58, -26); ctx.quadraticCurveTo(cx, -50, cx - 58, -26); ctx.closePath(); };
                        inked(ctx, hm, hc, ink({ shade: sil ? null : shadeGrad(ctx, L, -76, -110, 76, -26, 0.45) }));
                        if (!sil) { ctx.strokeStyle = 'rgba(0,0,0,0.3)'; ctx.lineWidth = 3; for (let k = 0; k < 4; k++) { ctx.beginPath(); ctx.moveTo(cx - 60, -36 - k * 16); ctx.quadraticCurveTo(cx, -60 - k * 14 + (k % 2) * 12, cx + 60, -40 - k * 15); ctx.stroke(); } }
                    } else if (hatKind === 'veil') {   // the palla drawn over the head for a rite (capite velato)
                        const hm = () => { ctx.beginPath(); ctx.moveTo(cx - 70, 70); ctx.bezierCurveTo(cx - 84, -40, cx - 60, -112, cx, -114); ctx.bezierCurveTo(cx + 60, -112, cx + 84, -40, cx + 70, 70); ctx.lineTo(cx + 58, 66); ctx.bezierCurveTo(cx + 64, -20, cx + 40, -68, cx + 2, -70); ctx.bezierCurveTo(cx - 36, -68, cx - 64, -20, cx - 58, 66); ctx.closePath(); };
                        inked(ctx, hm, sil || ch.palla || hc, ink({ shade: sil ? null : shadeGrad(ctx, L, -84, -114, 84, 70, 0.45) }));
                    } else if (hatKind === 'tricorne') {   // 1730s cocked hat, brim turned up on three sides, gold lace edge
                        const hm = () => { ctx.beginPath(); ctx.moveTo(cx - 104, -58); ctx.quadraticCurveTo(cx - 70, -70, cx - 50, -106); ctx.quadraticCurveTo(cx, -150, cx + 50, -106); ctx.quadraticCurveTo(cx + 70, -70, cx + 104, -58);
                            ctx.quadraticCurveTo(cx + 64, -44, cx + p.yaw * 30, -30); ctx.quadraticCurveTo(cx - 64, -44, cx - 104, -58); ctx.closePath(); };
                        inked(ctx, hm, sil || ch.hatCol || '#16120f', ink({ shade: sil ? null : shadeGrad(ctx, L, -104, -150, 104, -30, 0.5), rimA: 0.5 }));
                        if (!sil && ch.hatTrim) { ctx.strokeStyle = ch.hatTrim; ctx.lineWidth = 3.5; ctx.beginPath(); ctx.moveTo(cx - 100, -58); ctx.quadraticCurveTo(cx - 64, -44, cx + p.yaw * 30, -32); ctx.quadraticCurveTo(cx + 64, -44, cx + 100, -58); ctx.stroke(); }
                    } else if (hatKind === 'kamilavka') {   // Orthodox priest's tall flat-topped black hat
                        const hm = () => { ctx.beginPath(); ctx.moveTo(cx - 54, -40); ctx.lineTo(cx - 60, -150); ctx.quadraticCurveTo(cx, -160, cx + 60, -150); ctx.lineTo(cx + 54, -40); ctx.quadraticCurveTo(cx, -50, cx - 54, -40); ctx.closePath(); };
                        inked(ctx, hm, sil || '#0f0c10', ink({ shade: sil ? null : shadeGrad(ctx, L, -60, -160, 60, -40, 0.5), rimA: 0.6 }));
                    } else if (hatKind === 'furcap') {   // Balkan shepherd's lambskin cap
                        const hm = () => { ctx.beginPath(); ctx.moveTo(cx - 60, -34); for (let i = 0; i <= 14; i++) { const u = i / 14, x = cx - 62 + u * 124, y = -104 - Math.sin(u * Math.PI) * 18 + (i % 2) * 7; ctx.lineTo(x, y); } ctx.lineTo(cx + 60, -34); ctx.quadraticCurveTo(cx, -46, cx - 60, -34); ctx.closePath(); };
                        inked(ctx, hm, sil || ch.hatCol || '#2a1d16', ink({ shade: sil ? null : shadeGrad(ctx, L, -62, -122, 62, -34, 0.5), rimA: 0.45 }));
                        if (!sil) { ctx.strokeStyle = 'rgba(255,230,200,0.12)'; ctx.lineWidth = 2; for (let i = 0; i < 12; i++) { ctx.beginPath(); ctx.arc(cx - 50 + i * 9, -60 - (i % 3) * 14, 4, 0, Math.PI * 1.5); ctx.stroke(); } }
                    } else if (hatKind === 'straw') {   // Malagasy woven straw hat: round crown, wide soft brim
                        const hm = () => { ctx.beginPath(); ctx.ellipse(cx, -54, 104, 22, -0.04 + p.yaw * 0.05, 0, TAU); ctx.moveTo(cx - 54, -60); ctx.bezierCurveTo(cx - 60, -132, cx + 60, -132, cx + 54, -60); ctx.closePath(); };
                        inked(ctx, hm, sil || ch.hatCol || '#c9a462', ink({ shade: sil ? null : shadeGrad(ctx, L, -104, -132, 104, -32, 0.45), rimA: 0.45 }));
                        if (!sil) { ctx.strokeStyle = 'rgba(90,60,20,0.45)'; ctx.lineWidth = 1.6; for (let k = 0; k < 5; k++) { ctx.beginPath(); ctx.ellipse(cx, -54, 64 + k * 9, 12 + k * 2, 0, 0.15, Math.PI - 0.15); ctx.stroke(); } for (let k = 0; k < 4; k++) { ctx.beginPath(); ctx.moveTo(cx - 54, -70 - k * 14); ctx.quadraticCurveTo(cx, -80 - k * 14 - (k === 3 ? 6 : 0), cx + 54, -70 - k * 14); ctx.stroke(); }
                            ctx.fillStyle = ch.hatTrim || '#2a1a14'; ctx.fillRect(cx - 54, -72, 108, 9); }
                    } else if (hatKind === 'top') {   // 1860s top hat
                        const hm = () => { ctx.beginPath(); ctx.ellipse(cx, -58, 84, 16, -0.03, 0, TAU); ctx.moveTo(cx - 50, -62); ctx.lineTo(cx - 56, -186); ctx.quadraticCurveTo(cx, -196, cx + 56, -186); ctx.lineTo(cx + 50, -62); ctx.closePath(); };
                        inked(ctx, hm, sil || ch.hatCol || '#121014', ink({ shade: sil ? null : shadeGrad(ctx, L, -84, -196, 84, -40, 0.5), rimA: 0.6 }));
                        if (!sil) { ctx.fillStyle = '#2a2224'; ctx.fillRect(cx - 51, -82, 102, 14); }
                    } else if (hatKind === 'crown') {   // the royal crown: gold band, points with bead tips, red cap
                        const hm = () => { ctx.beginPath(); ctx.moveTo(cx - 56, -40); ctx.lineTo(cx - 62, -84); for (let i = 0; i <= 6; i++) { const x = cx - 62 + i * 20.6; ctx.lineTo(x, i % 2 ? -90 : -114); } ctx.lineTo(cx + 56, -40); ctx.quadraticCurveTo(cx, -60, cx - 54, -50); ctx.closePath(); };
                        if (!sil) { const cap = () => { ctx.beginPath(); ctx.moveTo(cx - 54, -84); ctx.bezierCurveTo(cx - 50, -140, cx + 50, -140, cx + 54, -84); ctx.closePath(); }; inked(ctx, cap, '#8e1420', ink({ lw: lw * 0.8 })); }
                        const g = ctx.createLinearGradient(0, -150, 0, -50); g.addColorStop(0, '#fff2b8'); g.addColorStop(0.45, '#e2b450'); g.addColorStop(1, '#8a5a1c');
                        inked(ctx, hm, sil || g, ink({ rimA: 0.7 }));
                        if (!sil) { for (let i = 0; i <= 6; i += 2) { ctx.fillStyle = '#fff4c8'; ellipse(ctx, cx - 60 + i * 20, -126, 6, 6); ctx.fill(); }
                            [[-30, '#c8202a'], [0, '#2a6ac8'], [30, '#1a9a5a']].forEach(([dx, c]) => { ctx.fillStyle = c; ellipse(ctx, cx + dx, -68, 7, 8); ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 1; ctx.stroke(); });
                            glow(ctx, cx, -100, 90, '#ffd27a', 0.3 * (L.k ?? 1)); }
                    } else if (hatKind === 'bicorne') {
                        const hm = () => { ctx.beginPath(); ctx.moveTo(cx - 100, -64); ctx.quadraticCurveTo(cx - 40, -150, cx, -150); ctx.quadraticCurveTo(cx + 40, -150, cx + 100, -64); ctx.quadraticCurveTo(cx, -44, cx - 100, -64); ctx.closePath(); };
                        inked(ctx, hm, sil || '#141016', ink({ shade: sil ? null : shadeGrad(ctx, L, -100, -150, 100, -44, 0.5), rimA: 0.5 }));
                        if (!sil) { ctx.strokeStyle = '#e2b450'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(cx - 96, -64); ctx.quadraticCurveTo(cx, -48, cx + 96, -64); ctx.stroke(); ctx.fillStyle = '#f0f0f0'; ctx.beginPath(); ctx.moveTo(cx - 6, -150); ctx.quadraticCurveTo(cx - 20, -200, cx + 4, -214); ctx.quadraticCurveTo(cx + 18, -180, cx + 6, -150); ctx.fill(); }
                    } else if (hatKind === 'diadem') {
                        if (!sil) { ctx.strokeStyle = '#d9b25c'; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(cx - 50, -40); ctx.quadraticCurveTo(cx, -66, cx + 50, -40); ctx.stroke(); ctx.fillStyle = '#ffe7a0'; ellipse(ctx, cx, -58, 6, 6); ctx.fill(); }
                    }
                }
                const wantHat = !hatKind && (p.hat ?? (ch.hat || ch.costume === 'judge' || ch.costume === 'guard'));
                if (wantHat) {
                    if (ch.costume === 'guard') {
                        const hm = () => { ctx.beginPath(); ctx.moveTo(-96, -50); ctx.quadraticCurveTo(-60, -40, -50, -58); ctx.bezierCurveTo(-60, -140, 60, -140, 50, -58); ctx.quadraticCurveTo(60, -40, 96, -50); ctx.quadraticCurveTo(60, -30, 0, -38); ctx.quadraticCurveTo(-60, -30, -96, -50); ctx.closePath(); ctx.moveTo(-26, -116); ctx.quadraticCurveTo(0, -160, 26, -116); ctx.closePath(); };
                        inked(ctx, hm, sil || '#8c96a2', ink({ shade: sil ? null : shadeGrad(ctx, L, -96, -160, 96, -30, 0.7) }));
                    } else if (ch.costume === 'judge') {
                        const hm = () => { ctx.beginPath(); ctx.moveTo(-52, -56); ctx.bezierCurveTo(-56, -122, 56, -122, 52, -56); ctx.quadraticCurveTo(0, -66, -52, -56); ctx.closePath(); };
                        inked(ctx, hm, sil || '#1a1218', ink({}));
                    } else {
                        const hm = () => { ctx.beginPath(); ctx.ellipse(p.yaw * 6, -62, 112, 22, -0.05 + p.yaw * 0.05, 0, TAU); ctx.moveTo(-52, -66); ctx.bezierCurveTo(-58, -150, 58, -150, 52, -66); ctx.closePath(); };
                        inked(ctx, hm, sil || '#16110f', ink({ rimA: 0.5 }));
                        if (!sil) { ctx.fillStyle = '#3a2a1e'; ctx.fillRect(-52, -84, 104, 12); }
                    }
                }
            }
        }
        ctx.restore();
    };
    if (p.prop && p.prop.before) { p.prop.after(ctx, { chest, neckB, headC, waist, shL, shR }); }
    if (raised) { drawHead(); doArms(); } else { doArms(); drawHead(); }
    if (p.prop && p.prop.after && !p.prop.before) p.prop.after(ctx, { chest, neckB, headC, waist, shL, shR });
    ctx.restore();
}

function drawPropInHand(ctx, prop, side, p) {
    // props that hang or stand upright regardless of the hand angle
    const upright = () => { const m = ctx.getTransform(); const det = m.a * m.d - m.b * m.c; ctx.rotate(-Math.atan2(m.b, m.a) * (det < 0 ? -1 : 1)); };
    if (prop === 'torch2') {            // hand torch held upright: tarred rag head, live flame, light pool
        ctx.save(); upright(); ctx.rotate(p.torchTilt || 0);
        ctx.fillStyle = INK; ctx.fillRect(-9, -128, 18, 210); ctx.fillStyle = p.sil || '#4a2e18'; ctx.fillRect(-6, -126, 12, 206);
        ctx.fillStyle = p.sil || '#1a120c'; ellipse(ctx, 0, -132, 15, 22); ctx.fill();
        const tt = (p.t || 0) + side * 1.7 + (p.seedT || 0);
        if (!p.sil) { glow(ctx, 0, -190, 260, '#ff7a2a', 0.32 * (0.85 + 0.15 * Math.sin(tt * 23))); fire(ctx, 0, -138, 44, 150, tt, 1, 3 + side); }
        ctx.restore(); return;
    }
    if (prop === 'candle') {            // hand-held church candle (thin beeswax taper)
        ctx.save(); upright(); ctx.translate(0, 10); ctx.fillStyle = INK; ctx.fillRect(-7, -150, 14, 160); ctx.fillStyle = p.sil || '#e6c98a'; ctx.fillRect(-5, -148, 10, 156);
        if (!p.sil) { const fl = 0.9 + 0.1 * Math.sin((p.t || 0) * 21 + side); glow(ctx, 0, -175, 180, '#ffa040', 0.35); glow(ctx, 0, -170, 34, '#fff0c0', 0.7);
            ctx.fillStyle = '#ffc060'; ctx.beginPath(); ctx.moveTo(-6, -150); ctx.quadraticCurveTo(-7, -170 * fl, 0, -190 * fl); ctx.quadraticCurveTo(7, -170 * fl, 6, -150); ctx.fill();
            ctx.fillStyle = '#fffbe0'; ctx.beginPath(); ctx.moveTo(-2.5, -150); ctx.quadraticCurveTo(-3, -162, 0, -172 * fl); ctx.quadraticCurveTo(3, -162, 2.5, -150); ctx.fill(); }
        ctx.restore(); return;
    }
    if (prop === 'ocross') {            // brass Orthodox cross (three bars, slanted foot-bar)
        ctx.save(); upright(); ctx.translate(0, -10);
        const cr = () => { ctx.beginPath(); ctx.rect(-6, -170, 12, 210); ctx.rect(-36, -120, 72, 12); ctx.rect(-20, -150, 40, 9); ctx.save(); ctx.translate(0, -50); ctx.rotate(-0.35); ctx.rect(-24, -5, 48, 10); ctx.restore(); };
        cr(); ctx.fillStyle = p.sil || '#d8a84a'; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 2; ctx.stroke();
        if (!p.sil) glow(ctx, 0, -110, 90, '#ffd27a', 0.25 + 0.4 * (p.crossGlow || 0));
        ctx.restore(); return;
    }
    if (prop === 'stake') {             // sharpened hawthorn stake, point down
        ctx.save(); upright(); ctx.rotate(p.stakeRot || 0);
        const sk = () => { ctx.beginPath(); ctx.moveTo(-11, -70); ctx.lineTo(11, -70); ctx.lineTo(10, 140); ctx.lineTo(0, 200); ctx.lineTo(-10, 140); ctx.closePath(); };
        sk(); ctx.fillStyle = p.sil || '#7a5230'; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 2.4; ctx.stroke();
        if (!p.sil) { ctx.strokeStyle = 'rgba(40,20,10,0.5)'; ctx.lineWidth = 1.5; for (let i = 0; i < 5; i++) { ctx.beginPath(); ctx.moveTo(-6 + i * 3, -60 + i * 30); ctx.lineTo(-4 + i * 3, -20 + i * 30); ctx.stroke(); } }
        ctx.restore(); return;
    }
    if (prop === 'hammer') {            // heavy wooden mallet along the forearm line
        ctx.save(); ctx.fillStyle = INK; ctx.fillRect(-20, -8, 180, 16); ctx.fillStyle = p.sil || '#6a4426'; ctx.fillRect(-18, -5, 176, 10);
        ctx.translate(160, 0); const hd = () => { ctx.beginPath(); ctx.rect(-26, -44, 52, 88); }; hd(); ctx.fillStyle = p.sil || '#4a3020'; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 2.5; ctx.stroke();
        ctx.restore(); return;
    }
    if (prop === 'shovel') {            // gravedigger's spade: long shaft through the fist, iron blade at the far end
        ctx.save(); ctx.rotate(p.shovelRot || 0); ctx.fillStyle = INK; ctx.fillRect(-150, -8, 330, 16); ctx.fillStyle = p.sil || '#5a3a20'; ctx.fillRect(-148, -5, 326, 10);
        ctx.translate(180, 0); const bl = () => { ctx.beginPath(); ctx.moveTo(0, -30); ctx.lineTo(80, -34); ctx.quadraticCurveTo(110, 0, 80, 34); ctx.lineTo(0, 30); ctx.closePath(); };
        bl(); ctx.fillStyle = p.sil || '#5c6068'; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 2.5; ctx.stroke();
        if (!p.sil) { ctx.fillStyle = 'rgba(70,45,25,0.85)'; ctx.beginPath(); ctx.moveTo(40, -30); ctx.quadraticCurveTo(100, 0, 40, 30); ctx.lineTo(70, 0); ctx.fill(); }
        ctx.restore(); return;
    }
    if (prop === 'lantern') {           // tin lantern swinging from the fist
        ctx.save(); upright(); ctx.rotate(Math.sin((p.t || 0) * 3) * 0.12); ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, 30); ctx.stroke();
        ctx.fillStyle = p.sil || '#2a2420'; ctx.fillRect(-22, 30, 44, 60); if (!p.sil) { ctx.fillStyle = '#ffd890'; ctx.fillRect(-15, 40, 30, 40); glow(ctx, 0, 60, 200, '#ffb050', 0.4); }
        ctx.strokeStyle = INK; ctx.strokeRect(-22, 30, 44, 60); ctx.restore(); return;
    }
    if (prop === 'basket') {            // bread basket hanging from the hand by its handle
        ctx.save(); ctx.translate(14, 0); upright(); const sw = (p.basketSwing || 0);
        ctx.rotate(sw); ctx.strokeStyle = '#6a4220'; ctx.lineWidth = 6; ctx.beginPath(); ctx.arc(0, 40, 40, Math.PI * 1.05, Math.PI * 1.95); ctx.stroke();
        basket(ctx, 0, 120, 120, 70, 'bread', 3); ctx.restore(); return;
    }
    if (prop === 'cup') {               // wine cup (bronze kantharos) held upright
        ctx.save(); ctx.translate(18, -6); upright();
        ctx.fillStyle = '#c8923a'; ctx.beginPath(); ctx.moveTo(-26, -40); ctx.lineTo(26, -40); ctx.bezierCurveTo(24, -10, 12, -4, 6, 0); ctx.lineTo(6, 12); ctx.lineTo(16, 18); ctx.lineTo(-16, 18); ctx.lineTo(-6, 12); ctx.lineTo(-6, 0); ctx.bezierCurveTo(-12, -4, -24, -10, -26, -40); ctx.closePath(); ctx.fill();
        ctx.strokeStyle = INK; ctx.lineWidth = 2; ctx.stroke(); ctx.fillStyle = '#5a0e1a'; ellipse(ctx, 0, -40, 26, 6); ctx.fill(); ctx.stroke();
        if (p.cupFlash > 0.02) glow(ctx, 0, -40, 90, '#ffd890', 0.6 * p.cupFlash);
        ctx.restore(); return;
    }
    if (prop === 'loaf') { ctx.save(); ctx.translate(20, 0); upright(); ctx.fillStyle = '#c8823a'; ellipse(ctx, 0, -10, 40, 26); ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 2; ctx.stroke();
        ctx.strokeStyle = '#7a4018'; ctx.lineWidth = 2; for (let i = 0; i < 4; i++) { const a = i / 4 * Math.PI; ctx.beginPath(); ctx.moveTo(0, -10); ctx.lineTo(Math.cos(a) * 36, -10 + Math.sin(a) * 22); ctx.moveTo(0, -10); ctx.lineTo(-Math.cos(a) * 36, -10 - Math.sin(a) * 22); ctx.stroke(); } ctx.restore(); return; }
    if (prop === 'melon') { ctx.save(); ctx.translate(30, -6); upright(); const g = ctx.createRadialGradient(-14, -18, 4, 0, 0, 46); g.addColorStop(0, '#f2e08a'); g.addColorStop(1, '#a08a2a'); ctx.fillStyle = g; ellipse(ctx, 0, 0, 46, 40); ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 2; ctx.stroke();
        ctx.strokeStyle = 'rgba(90,80,20,0.5)'; for (let i = -2; i <= 2; i++) { ctx.beginPath(); ctx.ellipse(0, 0, Math.abs(i) * 11 + 4, 40, 0, -Math.PI / 2, Math.PI / 2, i < 0); ctx.stroke(); }
        if (p.melonGlow > 0.02) { glow(ctx, 0, 0, 160, '#fff2b0', 0.8 * p.melonGlow); } ctx.restore(); return; }
    if (prop === 'tympanum') {   // Cybele's frame drum: painted skin, studded rim, held up facing the viewer
        const R = 92, sk = p.drumHit || 0;
        ctx.save(); ctx.translate(R + 18, 4); ctx.rotate(-Math.PI / 2 - (p.drumTilt || 0));
        ctx.fillStyle = '#3a2412'; ellipse(ctx, 0, 0, R + 9, (R + 9) * 0.92); ctx.fill();
        const g = ctx.createRadialGradient(-20, -20, 8, 0, 0, R); g.addColorStop(0, '#f2dcae'); g.addColorStop(1, '#b8915a');
        ctx.fillStyle = g; ellipse(ctx, 0, 0, R, R * 0.92); ctx.fill();
        ctx.strokeStyle = 'rgba(140,40,30,0.75)'; ctx.lineWidth = 4; ellipse(ctx, 0, 0, R * 0.62, R * 0.57); ctx.stroke();
        for (let i = 0; i < 8; i++) { const a = i / 8 * TAU; ctx.beginPath(); ctx.moveTo(Math.cos(a) * R * 0.2, Math.sin(a) * R * 0.18); ctx.lineTo(Math.cos(a) * R * 0.56, Math.sin(a) * R * 0.52); ctx.stroke(); }
        ctx.fillStyle = '#d6a64a'; for (let i = 0; i < 16; i++) { const a = i / 16 * TAU; ellipse(ctx, Math.cos(a) * (R + 4), Math.sin(a) * (R + 4) * 0.92, 3.5, 3.5); ctx.fill(); }
        if (sk > 0.02) { ctx.strokeStyle = `rgba(255,240,200,${0.6 * sk})`; ctx.lineWidth = 3; for (let k = 1; k <= 3; k++) { ellipse(ctx, 0, 0, R * (0.2 + 0.25 * k) * (1 + 0.05 * sk), R * (0.18 + 0.23 * k)); ctx.stroke(); } }
        ctx.strokeStyle = INK; ctx.lineWidth = 2.2; ellipse(ctx, 0, 0, R + 9, (R + 9) * 0.92); ctx.stroke();
        ctx.restore(); return;
    }
    if (prop === 'cymbal') {   // small cupped bronze cymbal (kymbalon)
        ctx.save(); ctx.translate(26, 0); ctx.rotate(-Math.PI / 2 + (p.cymTilt || 0) * side);
        const g = ctx.createRadialGradient(-10, -8, 3, 0, 0, 50); g.addColorStop(0, '#fff1c4'); g.addColorStop(0.45, '#d29a40'); g.addColorStop(1, '#6e4416');
        ctx.fillStyle = g; ellipse(ctx, 0, 0, 50, 18); ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 2; ctx.stroke();
        ctx.fillStyle = '#8a5a1c'; ellipse(ctx, 0, -6, 13, 7); ctx.fill(); ctx.stroke();
        if (p.cymFlash > 0.02) glow(ctx, 0, 0, 150, '#ffe0a0', 0.8 * p.cymFlash);
        ctx.restore(); return;
    }
    if (prop === 'staff') {
        ctx.save(); ctx.translate(10, 0); ctx.rotate(Math.PI / 2 + 0.05);
        ctx.fillStyle = '#4a2e18'; ctx.fillRect(-6, -300, 12, 560); ctx.strokeStyle = INK; ctx.lineWidth = 1.5; ctx.strokeRect(-6, -300, 12, 560);
        ctx.fillStyle = '#d6aa50'; ellipse(ctx, 0, -306, 14, 14); ctx.fill(); ctx.stroke(); ctx.restore(); return;
    }
    if (prop === 'scroll') {
        ctx.save(); ctx.translate(20, 0); ctx.rotate(0.3);
        ctx.fillStyle = '#efe0bc'; ctx.fillRect(-14, -50, 28, 100); ctx.strokeStyle = INK; ctx.lineWidth = 1.4; ctx.strokeRect(-14, -50, 28, 100);
        ctx.fillStyle = '#8a5a2a'; ellipse(ctx, 0, -50, 18, 7); ctx.fill(); ellipse(ctx, 0, 50, 18, 7); ctx.fill(); ctx.restore(); return;
    }
    if (prop === 'crucifix') {
        ctx.save(); ctx.rotate(-Math.PI / 2 * 0 ); ctx.translate(30, 0); ctx.rotate(Math.PI / 2);
        const g = ctx.createLinearGradient(-10, -110, 10, 40); g.addColorStop(0, '#ffe6a8'); g.addColorStop(0.5, '#d29a44'); g.addColorStop(1, '#6b4519');
        ctx.fillStyle = p.sil || g; ctx.strokeStyle = INK; ctx.lineWidth = 2;
        ctx.fillRect(-6, -120, 12, 160); ctx.strokeRect(-6, -120, 12, 160); ctx.fillRect(-34, -86, 68, 12); ctx.strokeRect(-34, -86, 68, 12);
        if (!p.sil) glow(ctx, 0, -60, 150, '#ffcf7a', 0.4);
        ctx.restore();
    } else if (prop === 'book') {
        ctx.save(); ctx.translate(30, 0); ctx.rotate(0.2);
        ctx.fillStyle = '#3c1a14'; ctx.strokeStyle = INK; ctx.lineWidth = 2; ctx.fillRect(-40, -30, 80, 60); ctx.strokeRect(-40, -30, 80, 60);
        ctx.fillStyle = '#efe3c6'; ctx.fillRect(-36, -26, 34, 52); ctx.fillRect(2, -26, 34, 52);
        ctx.strokeStyle = 'rgba(60,30,20,0.6)'; ctx.lineWidth = 1; for (let i = 0; i < 6; i++) { ctx.beginPath(); ctx.moveTo(-32, -18 + i * 8); ctx.lineTo(-6, -18 + i * 8); ctx.moveTo(6, -18 + i * 8); ctx.lineTo(32, -18 + i * 8); ctx.stroke(); }
        ctx.restore();
    } else if (prop === 'torch') {
        ctx.save(); ctx.translate(26, 0); ctx.rotate(Math.PI / 2 + 0.1);
        ctx.fillStyle = '#2a1a0c'; ctx.fillRect(-6, -150, 12, 200);
        fire(ctx, 0, -150, 46, 140, (p.t || 0) + 3, 1, 3);
        ctx.restore();
    } else if (prop === 'rosary') {
        ctx.save(); ctx.strokeStyle = '#5a4026'; ctx.lineWidth = 1.5;
        const pts = []; for (let i = 0; i <= 14; i++) { const u = i / 14; pts.push([20 + Math.sin(u * Math.PI) * 12, u * 120]); }
        ctx.beginPath(); pts.forEach((b, i) => i ? ctx.lineTo(b[0], b[1]) : ctx.moveTo(b[0], b[1])); ctx.stroke();
        pts.forEach((b, i) => { ctx.fillStyle = i % 5 === 0 ? '#c99a5a' : '#7a5530'; ellipse(ctx, b[0], b[1], 3.6, 3.6); ctx.fill(); });
        ctx.restore();
    } else if (prop === 'quill') {
        ctx.save(); ctx.translate(20, -4); ctx.rotate(-1.0); ctx.fillStyle = '#f0ece0'; ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(20, -50, 6, -110); ctx.quadraticCurveTo(-8, -50, 0, 0); ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 1.2; ctx.stroke(); ctx.restore();
    }
}
