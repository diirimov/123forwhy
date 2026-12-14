// ============================================================================
// CHARACTERS — Philadelphia 1793. A 2D rig: IK limbs, coat skirts and gowns with follow-through, period
// costume (tricorn, round hat, mob cap, powdered wig, waistcoat, fichu, apron), expressive faces whose
// skin and eyes yellow with the fever (f.sick), sweat beads, tears. Local units: hip = (0,0), feet ≈ +250,
// head centre ≈ -262. +x = the way the figure faces (ctx is mirrored for face = -1).
// ============================================================================
'use strict';
const INK = '#1b1008';
const SKINS = ['#e9c09a', '#d9a77e', '#c48a60', '#a8704a', '#8a5636', '#6a3e26', '#f0cfae'];
const EXP = {      // face presets: brow (+ worried/raised, - angry), eye (lid opening), open (mouth), smile (-1 frown..1), sq (squint)
    neutral: { brow: 0, eye: 1, open: 0, smile: 0.1 },
    happy: { brow: 0.2, eye: 0.75, open: 0.35, smile: 0.9 },
    laugh: { brow: 0.3, eye: 0.45, open: 0.7, smile: 1 },
    worry: { brow: 0.8, eye: 1, open: 0.1, smile: -0.35 },
    fear: { brow: 1, eye: 1.3, open: 0.65, smile: -0.4 },
    terror: { brow: 1.2, eye: 1.45, open: 1, smile: -0.6 },
    pain: { brow: 0.9, eye: 0.3, open: 0.45, smile: -0.7, sq: 1 },
    sick: { brow: 0.55, eye: 0.5, open: 0.18, smile: -0.35 },
    dying: { brow: 0.7, eye: 0.22, open: 0.35, smile: -0.5 },
    shout: { brow: -0.7, eye: 1.05, open: 1, smile: -0.25 },
    grief: { brow: 1.1, eye: 0.35, open: 0.75, smile: -0.9, sq: 0.6 },
    stern: { brow: -0.5, eye: 0.85, open: 0, smile: -0.2 },
    focus: { brow: -0.3, eye: 0.7, open: 0.05, smile: -0.1 },
    hope: { brow: 0.6, eye: 0.9, open: 0.2, smile: 0.55 },
};
function E(name, extra) { return Object.assign({}, EXP[name], extra || {}); }

// --------------------------------------------------------------- the cast (costume records)
function mkChar(o) {
    return Object.assign({
        sex: 'm', skin: SKINS[1], hair: '#3a2416', hairStyle: 'queue', hat: 'none', hatCol: '#1c1410',
        coat: '#4a3424', vest: '#8a6a3a', shirt: '#ece4d2', breeches: '#3a2e22', hose: '#d8d0c0', shoe: '#1c140e',
        gown: '#6a2a22', apron: '#e2d6bc', fichu: '#efe6d2', cap: '#f1eadc', build: 1, tall: 1, child: false, beard: 0, age: 0.3, iris: '#3a2412',
    }, o);
}
const CAST = {
    // the family at the heart of the story
    father: mkChar({ skin: '#dcae86', hair: '#4a2c18', coat: '#5a3a22', vest: '#a07a3a', breeches: '#4a3a2a', hat: 'none', iris: '#3a5a6a' }),
    mother: mkChar({ sex: 'f', skin: '#e6bc96', hair: '#6a3a1c', gown: '#3e5a4a', apron: '#e4d8bc', iris: '#4a3018' }),
    girl: mkChar({ sex: 'f', child: true, skin: '#ecc6a0', hair: '#8a5a2a', gown: '#8a4a2a', apron: '#efe4cc', iris: '#3a5a6a' }),
    // doctors (Rush wore black; powdered wig)
    drRush: mkChar({ skin: '#e6b896', hairStyle: 'wig', hair: '#e8e2d6', coat: '#1c1a1c', vest: '#2c2826', breeches: '#1c1a1c', hose: '#c8c2b8', hat: 'tricorn', iris: '#4a3a2a', age: 0.7 }),
    drB: mkChar({ skin: '#d8a882', hairStyle: 'wig', hair: '#d8d2c6', coat: '#2a2622', vest: '#4a3a2a', breeches: '#2a2622', hat: 'tricorn', iris: '#3a2a1a', age: 0.5, build: 1.1 }),
    // townsfolk
    sailor: mkChar({ skin: '#b87a50', hair: '#2a1a10', coat: '#2a3a5a', vest: '#c8bca0', breeches: '#d8ccb0', hose: '#d8ccb0', hat: 'round', hatCol: '#2a241e', beard: 0.6 }),
    merchant: mkChar({ skin: '#e2b08a', hair: '#5a3a20', coat: '#6a2a24', vest: '#c8a050', breeches: '#3a2a1e', hat: 'tricorn', build: 1.2 }),
    quaker: mkChar({ skin: '#e0b48e', hair: '#6a5a4a', coat: '#5a564c', vest: '#6a665a', breeches: '#4a463c', hat: 'round', hatCol: '#3a3630', age: 0.6 }),
    vendor: mkChar({ sex: 'f', skin: '#c88c62', hair: '#2a1a10', gown: '#7a4a24', apron: '#d8c8a4', fichu: '#e8dcc0' }),
    freeW: mkChar({ sex: 'f', skin: '#6a3e26', hair: '#1a100a', gown: '#4a5a7a', apron: '#e6dcc4', cap: '#ece4d2', iris: '#1a0e08' }),
    freeM: mkChar({ skin: '#5e3622', hair: '#140c08', coat: '#3a4a3a', vest: '#b8a070', breeches: '#3a3024', hat: 'round', hatCol: '#2a221c', iris: '#140a06' }),
    nurse: mkChar({ sex: 'f', skin: '#7a4a2e', hair: '#1a100a', gown: '#5a4a3a', apron: '#ece2cc', cap: '#f2ece0', iris: '#1a0e08' }),
    boy: mkChar({ child: true, skin: '#e0b088', hair: '#5a3418', coat: '#4a5a3a', vest: '#b89a6a', breeches: '#5a4a32', hat: 'none' }),
    carter: mkChar({ skin: '#c8906a', hair: '#3a2414', coat: '#6a5a3a', vest: '#8a3a2a', breeches: '#5a4a32', hat: 'round', hatCol: '#4a3a28', beard: 0.8, build: 1.15 }),
    lady: mkChar({ sex: 'f', skin: '#f0caa6', hair: '#8a6a4a', gown: '#7a3a4a', apron: null, fichu: '#f4ecdc', hat: 'bonnet', hatCol: '#c8a860' }),
};
// a deterministic townsperson from a seed (varied colours, hats, sexes, skins)
const COATS = ['#4a3424', '#5a2a22', '#2a3a4a', '#3a4a32', '#5a4a3a', '#2a2622', '#6a4a2a', '#4a3a4a', '#7a5a34'];
const GOWNS = ['#6a2a22', '#3e5a4a', '#5a4a6a', '#7a5a2a', '#4a3a2a', '#2e4a5a', '#7a3a2a', '#5a5a3a', '#6a4a52'];
function townie(seed, o = {}) {
    const r = rngFrom(seed * 7 + 3), f = r() < (o.fem ?? 0.45);
    const skin = SKINS[Math.floor(r() * 6.99)];
    const dark = skin === SKINS[4] || skin === SKINS[5];
    const c = f ? mkChar({ sex: 'f', skin, hair: ['#1a100a', '#3a2416', '#6a3a1c', '#8a6a4a'][Math.floor(r() * 4)], gown: GOWNS[Math.floor(r() * GOWNS.length)], apron: r() < 0.6 ? '#e0d4b8' : null, hat: r() < 0.2 ? 'bonnet' : 'none', hatCol: '#b89a58', iris: dark ? '#140a06' : '#3a2a1a' })
        : mkChar({ skin, hair: ['#1a100a', '#3a2416', '#5a3a20', '#7a5a3a'][Math.floor(r() * 4)], coat: COATS[Math.floor(r() * COATS.length)], vest: ['#a07a3a', '#c8bca0', '#8a3a2a', '#6a6a4a', '#b89a6a'][Math.floor(r() * 5)],
            breeches: ['#3a2e22', '#5a4a32', '#d8ccb0', '#2a2622'][Math.floor(r() * 4)], hat: ['tricorn', 'round', 'none', 'tricorn', 'round'][Math.floor(r() * 5)], hatCol: ['#1c1410', '#2a241e', '#3a3028'][Math.floor(r() * 3)], beard: r() < 0.25 ? 0.6 : 0, build: 0.92 + r() * 0.25, iris: dark ? '#140a06' : '#3a2a1a' });
    c.tall = 0.94 + r() * 0.1; c.age = r();
    return Object.assign(c, o.over || {});
}

// --------------------------------------------------------------- pose: defaults, blending, keyframes
function P(o) {
    return Object.assign({ x: 0, y: 0, s: 1, face: 1, turn: 0.25, lean: 0, crouch: 0, sway: 0, tw: 0,
        head: [0, 0], aL: [-0.12, 0.1], aR: [0.12, -0.1], ikL: null, ikR: null, fL: [-24, 252], fR: [24, 252], hL: 'open', hR: 'open',
        f: E('neutral'), look: [0, 0], blink: 0, sick: 0, sweat: 0, tears: 0, flare: 0, skirt: 0, hatOff: 0, ink: 1, prop: null }, o);
}
function lerpPose(a, b, u) {
    const o = {};
    for (const k in a) {
        const va = a[k], vb = b[k] === undefined ? va : b[k];
        if (typeof va === 'number' && typeof vb === 'number') o[k] = lerp(va, vb, u);
        else if (Array.isArray(va) && Array.isArray(vb) && typeof va[0] === 'number') o[k] = va.map((x, i) => lerp(x, vb[i] ?? x, u));
        else if (k === 'f' && va && vb) { o.f = {}; for (const q of new Set([...Object.keys(va), ...Object.keys(vb)])) o.f[q] = lerp(va[q] ?? (q === 'eye' ? 1 : 0), vb[q] ?? (q === 'eye' ? 1 : 0), u); }
        else o[k] = u < 0.5 ? va : vb;
    }
    for (const k in b) if (!(k in o)) o[k] = b[k];
    return o;
}
// keyframed pose: keys = [[t, poseObject, ease?], ...] (pose objects are partial; merged onto P())
function KF(keys, extra) {
    const full = keys.map(k => [k[0], P(k[1]), k[2]]);
    return t => {
        let p;
        if (t <= full[0][0]) p = full[0][1];
        else if (t >= full[full.length - 1][0]) p = full[full.length - 1][1];
        else for (let i = 0; i < full.length - 1; i++) if (t <= full[i + 1][0]) { const u = (full[i + 1][2] || (v => easeInOut(v, 2)))((t - full[i][0]) / (full[i + 1][0] - full[i][0])); p = lerpPose(full[i][1], full[i + 1][1], u); break; }
        p = Object.assign({}, p, { f: Object.assign({}, p.f) });
        return extra ? Object.assign(p, extra(t, p)) : p;
    };
}

// --------------------------------------------------------------- IK + limbs
function ik2(sx, sy, hx, hy, l1, l2, bend) {
    let dx = hx - sx, dy = hy - sy, d = Math.hypot(dx, dy); const maxd = l1 + l2 - 0.5;
    if (d > maxd) { hx = sx + dx / d * maxd; hy = sy + dy / d * maxd; dx = hx - sx; dy = hy - sy; d = maxd; }
    d = Math.max(d, Math.abs(l1 - l2) + 1);
    const a = Math.acos(clamp((l1 * l1 + d * d - l2 * l2) / (2 * l1 * d), -1, 1)), ang = Math.atan2(dy, dx) + a * bend;
    return [sx + Math.cos(ang) * l1, sy + Math.sin(ang) * l1, hx, hy];
}
// tapered limb segment with ink outline
function seg(ctx, x0, y0, x1, y1, w0, w1, fill, ink) {
    const a = Math.atan2(y1 - y0, x1 - x0), nx = -Math.sin(a), ny = Math.cos(a);
    ctx.beginPath();
    ctx.moveTo(x0 + nx * w0, y0 + ny * w0); ctx.lineTo(x1 + nx * w1, y1 + ny * w1);
    ctx.arc(x1, y1, w1, a + Math.PI / 2, a - Math.PI / 2, true);
    ctx.lineTo(x0 - nx * w0, y0 - ny * w0);
    ctx.arc(x0, y0, w0, a - Math.PI / 2, a + Math.PI / 2, true);
    ctx.closePath(); ctx.fillStyle = fill; ctx.fill(); if (ink) { ctx.stroke(); }
}
// hand: mitten with finger grooves + thumb (no splayed fingers); kinds open|fist|point|grip|spread|flat
function hand(ctx, x, y, ang, kind, skin, sz = 1) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(ang - Math.PI / 2); ctx.scale(sz, sz);
    ctx.fillStyle = skin;
    if (kind === 'fist' || kind === 'grip') {
        rr(ctx, -11, -4, 22, 22, 8); ctx.fill(); ctx.stroke();
        ctx.lineWidth *= 0.5; ctx.beginPath(); for (let i = 1; i < 4; i++) { ctx.moveTo(-11 + i * 5.5, 8); ctx.lineTo(-11 + i * 5.5, 17); } ctx.stroke(); ctx.lineWidth *= 2;
        ellipse(ctx, -10, 4, 5, 8, 0.4); ctx.fill(); ctx.stroke();
    } else if (kind === 'point') {
        rr(ctx, -10, -4, 20, 18, 7); ctx.fill(); ctx.stroke();
        rr(ctx, -3, 8, 8, 24, 4); ctx.fill(); ctx.stroke();
        ellipse(ctx, -10, 6, 5, 8, 0.5); ctx.fill(); ctx.stroke();
    } else {
        const sp = kind === 'spread' ? 1 : 0;
        // palm + fingers as one mitten, finger grooves
        ctx.beginPath(); ctx.moveTo(-10, -4); ctx.lineTo(10, -4); ctx.quadraticCurveTo(13 + sp * 3, 16, 9 + sp * 3, 30); ctx.quadraticCurveTo(0, 36, -9 - sp * 3, 30); ctx.quadraticCurveTo(-12 - sp * 3, 14, -10, -4); ctx.closePath(); ctx.fill(); ctx.stroke();
        ctx.lineWidth *= 0.5; ctx.beginPath(); for (let i = -1; i <= 1; i++) { ctx.moveTo(i * 5 * (1 + sp * 0.4), 18); ctx.lineTo(i * 6 * (1 + sp * 0.5), 32); } ctx.stroke(); ctx.lineWidth *= 2;
        ctx.beginPath(); ctx.moveTo(9, 2); ctx.quadraticCurveTo(20 + sp * 4, 8, 17 + sp * 5, 20); ctx.quadraticCurveTo(13, 20, 9, 12); ctx.closePath(); ctx.fill(); ctx.stroke();
    }
    ctx.restore();
}

// --------------------------------------------------------------- head & face
// f: {brow, eye, open, smile, sq}; o: {turn, look, blink, sick, sweat, tears, t, hat, hatOff, nod, ink}
function skinOf(ch, sick) { return mix(mix(ch.skin, '#d8c232', 0.55 * sick), '#a8b048', 0.12 * sick * sick); }
function drawHead(ctx, ch, o) {
    const u = clamp(o.turn ?? 0, -1, 1), f = o.f || EXP.neutral, sick = o.sick || 0, t = o.t || 0;
    const sk = skinOf(ch, sick), skS = shade(mix(sk, '#5a4a10', 0.25 * sick), -0.28), kid = ch.child;
    const hw = 40 * (kid ? 1.04 : 1), hh = kid ? 44 : 49, fx = u * 13;      // feature slide
    const lw = ctx.lineWidth;
    // hair behind (queue ribbon, long hair)
    if (ch.sex === 'm' && ch.hairStyle === 'queue' && ch.hat !== 'tricorn_') { ctx.fillStyle = ch.hair; ellipse(ctx, -u * 30, 8, 12, 22, -u * 0.5); ctx.fill(); ctx.stroke(); ctx.fillStyle = '#1a1010'; ellipse(ctx, -u * 34, 26, 7, 5); ctx.fill(); }
    if (ch.hairStyle === 'wig') { ctx.fillStyle = ch.hair; ellipse(ctx, -u * 26, 14, 16, 24, -u * 0.4); ctx.fill(); ctx.stroke(); }
    // ears
    ctx.fillStyle = col(sk);
    for (const sd of [-1, 1]) { if (sd * u > 0.35) continue; const ex = sd * (hw - 2) - u * 10; ellipse(ctx, ex, 2, 7.5, 12.5); ctx.fill(); ctx.stroke(); ctx.beginPath(); ctx.arc(ex, 2, 4, sd > 0 ? -1.2 : 1.9, sd > 0 ? 1.2 : 4.3); ctx.lineWidth *= 0.6; ctx.stroke(); ctx.lineWidth /= 0.6; }
    // skull + jaw
    const HP = new Path2D();
    HP.moveTo(fx * 0.2, -hh);
    HP.bezierCurveTo(hw * 0.78 + fx * 0.3, -hh, hw + 1 + fx * 0.15, -hh * 0.45, hw + fx * 0.12, -2);
    HP.bezierCurveTo(hw - 1 + fx * 0.2, hh * 0.45, hw * 0.72 + fx * 0.5, hh * 0.9, fx * 0.7, hh);
    HP.bezierCurveTo(-hw * 0.72 + fx * 0.5, hh * 0.9, -hw + 1 + fx * 0.2, hh * 0.45, -hw + fx * 0.12, -2);
    HP.bezierCurveTo(-hw - 1 + fx * 0.15, -hh * 0.45, -hw * 0.78 + fx * 0.3, -hh, fx * 0.2, -hh);
    HP.closePath();
    ctx.fillStyle = rg(ctx, fx * 0.6 - 10, -14, 4, hw * 1.5, [[0, col(shade(sk, 0.1))], [0.6, col(sk)], [1, col(skS)]]); ctx.fill(HP);
    ctx.save(); ctx.clip(HP);
    // sick: sunken cheeks, green-grey under eyes, mottling
    if (sick > 0.05) {
        ctx.fillStyle = col('#4a5a10', 0.18 * sick); ellipse(ctx, fx - 22, 20, 12, 16); ctx.fill(); ellipse(ctx, fx + 22, 20, 12, 16); ctx.fill();
        const r = rngFrom(31); for (let i = 0; i < 9; i++) { ctx.fillStyle = col('#b8a020', 0.12 * sick); ellipse(ctx, (r() - .5) * 70 + fx, (r() - .5) * 80, 6 + r() * 10, 4 + r() * 8); ctx.fill(); }
    } else { for (const sd of [-1, 1]) { ctx.fillStyle = rg(ctx, fx + sd * 22, 17, 1, 13, [[0, 'rgba(214,90,74,0.28)'], [1, 'rgba(214,90,74,0)']]); ellipse(ctx, fx + sd * 22, 17, 13, 9); ctx.fill(); } }
    if (ch.beard > 0) { ctx.fillStyle = col(ch.hair, 0.22 * ch.beard); ctx.beginPath(); ctx.moveTo(-hw, 6); ctx.quadraticCurveTo(fx, 70, hw, 6); ctx.quadraticCurveTo(fx, 34, -hw, 6); ctx.fill(); }
    // shadow side of the face
    ctx.fillStyle = lg(ctx, -hw, 0, hw, 0, [[0, col(skS, u > 0 ? 0.45 : 0)], [0.5, col(skS, 0)], [1, col(skS, u < 0 ? 0.45 : 0)]]); ctx.fillRect(-60, -60, 120, 120);
    ctx.fillStyle = col(skS, 0.35); ctx.beginPath(); ctx.ellipse(fx * 0.7, hh + 6, hw * 0.7, 14, 0, Math.PI, TAU); ctx.fill();   // under-jaw shade
    ctx.restore();
    ctx.stroke(HP);
    // eyes
    const ey = -4, sep = 15.5, open = clamp((f.eye ?? 1) * (1 - (o.blink || 0)), 0, 1.5), sq = f.sq || 0;
    const sclera = mix('#f6f0e2', '#e6c41c', clamp(sick * 1.1)), look = o.look || [0, 0];
    for (const side of [-1, 1]) {
        const far = side * u < 0, wk = far ? 1 - 0.32 * Math.abs(u) : 1;
        const cx = fx + side * sep * (1 - 0.18 * Math.abs(u)) * (far ? 0.85 : 1), ew = 10.5 * wk, eh = 7 * open;
        // socket shadow (sick: deep)
        ctx.fillStyle = rg(ctx, cx, ey + 2, 2, ew + 8, [[0, col('#5a3a2a', 0.08 + 0.32 * sick)], [1, col('#5a3a2a', 0)]]); ellipse(ctx, cx, ey + 2, ew + 8, 10 + 3 * sick); ctx.fill();
        if (eh > 0.6) {
            ctx.save(); ctx.beginPath(); ctx.moveTo(cx - ew, ey); ctx.quadraticCurveTo(cx, ey - eh * 1.25, cx + ew, ey); ctx.quadraticCurveTo(cx, ey + eh * 0.9 * (1 - sq * 0.4), cx - ew, ey); ctx.closePath();
            ctx.fillStyle = col(sclera); ctx.fill(); ctx.clip();
            if (sick > 0.5) { ctx.strokeStyle = col('#c0402a', 0.5 * (sick - 0.5) * 2); ctx.lineWidth = lw * 0.35; ctx.beginPath(); ctx.moveTo(cx - ew, ey + 1); ctx.lineTo(cx - ew * 0.4, ey - 1); ctx.moveTo(cx + ew, ey); ctx.lineTo(cx + ew * 0.45, ey + 2); ctx.stroke(); ctx.lineWidth = lw; }
            const ix = cx + look[0] * 4 + u * 2, iy = ey + look[1] * 3, ir = 5.2 * (f.eye > 1.2 ? 0.8 : 1);
            ctx.fillStyle = col(ch.iris || '#3a2a1a'); ellipse(ctx, ix, iy, ir * wk, ir); ctx.fill();
            ctx.fillStyle = '#080404'; ellipse(ctx, ix, iy, 2.4 * wk, 2.6); ctx.fill();
            ctx.fillStyle = 'rgba(255,255,255,0.9)'; ellipse(ctx, ix + 1.6, iy - 1.8, 1.3, 1.3); ctx.fill();
            ctx.fillStyle = col(shade(sk, -0.3), 0.35); ctx.fillRect(cx - ew, ey - eh * 1.3, ew * 2, eh * 0.45);   // lid shadow
            ctx.restore();
            ctx.beginPath(); ctx.moveTo(cx - ew - 1, ey + 0.5); ctx.quadraticCurveTo(cx, ey - eh * 1.25 - 0.5, cx + ew + 1, ey - 0.5); ctx.lineWidth = lw * 1.25; ctx.stroke(); ctx.lineWidth = lw;
            ctx.lineWidth = lw * 0.45; ctx.beginPath(); ctx.moveTo(cx - ew * 0.8, ey + eh * 0.55); ctx.quadraticCurveTo(cx, ey + eh * 0.95, cx + ew * 0.8, ey + eh * 0.55); ctx.stroke(); ctx.lineWidth = lw;
        } else {     // closed lid: a curved line (down = pain/sleep)
            ctx.lineWidth = lw * 1.1; ctx.beginPath(); ctx.moveTo(cx - ew, ey); ctx.quadraticCurveTo(cx, ey + (sq ? -3 : 4), cx + ew, ey); ctx.stroke(); ctx.lineWidth = lw;
        }
        // bags under the eyes (sick, grief)
        if (sick > 0.25 || sq) { ctx.strokeStyle = col('#5a3a2a', 0.35 * Math.max(sick, sq * 0.6)); ctx.lineWidth = lw * 0.6; ctx.beginPath(); ctx.moveTo(cx - ew * 0.7, ey + 10); ctx.quadraticCurveTo(cx, ey + 14, cx + ew * 0.8, ey + 9); ctx.stroke(); ctx.strokeStyle = INK; ctx.lineWidth = lw; }
        // brow: inner end lifts with worry, drops with anger
        const bi = (f.brow || 0), by = ey - 15 - Math.max(0, f.eye - 1) * 6;
        ctx.lineWidth = lw * 2.1; ctx.lineCap = 'round'; ctx.strokeStyle = col(ch.hairStyle === 'wig' ? '#6a5a4a' : ch.hair);
        ctx.beginPath(); ctx.moveTo(cx - side * ew * 0.95 * 1, by - bi * 6 * 1 + (bi < 0 ? 0 : 0)); ctx.quadraticCurveTo(cx, by - 4 - bi * 2.5, cx + side * ew * 1.05, by + 1 + bi * 2);
        ctx.stroke(); ctx.strokeStyle = INK; ctx.lineWidth = lw; ctx.lineCap = 'butt';
    }
    // nose
    const nx = fx * 1.25;
    ctx.lineWidth = lw * 0.8; ctx.beginPath(); ctx.moveTo(nx - 2 + u * 2, -2); ctx.quadraticCurveTo(nx + 5 + u * 6, 10, nx + 3 + u * 6, 15); ctx.quadraticCurveTo(nx + u * 4, 19, nx - 6 + u * 2, 15); ctx.stroke();
    ctx.fillStyle = col(skS, 0.4); ellipse(ctx, nx - 6 * Math.sign(u || 1) + u * 2, 10, 4, 8); ctx.fill(); ctx.beginPath(); ctx.lineWidth = lw;
    // mouth
    const my = 28 + (kid ? -2 : 0), mw = 14 * (1 - 0.25 * Math.abs(u)) * (1 + 0.15 * Math.abs(f.smile || 0)), mo = clamp(f.open || 0, 0, 1.2), sm = f.smile || 0;
    const mx = fx * 1.1, corner = -sm * 5;
    if (mo > 0.08) {
        const oh = 4 + mo * 15;
        const MP = new Path2D(); MP.moveTo(mx - mw, my + corner); MP.quadraticCurveTo(mx, my - 3 - sm * 1.5, mx + mw, my + corner);
        MP.quadraticCurveTo(mx + mw * 0.7, my + oh, mx, my + oh + 1 + sm * 2); MP.quadraticCurveTo(mx - mw * 0.7, my + oh, mx - mw, my + corner); MP.closePath();
        ctx.fillStyle = sick > 0.6 ? '#2a0c08' : '#3a0e0c'; ctx.fill(MP);
        ctx.save(); ctx.clip(MP);
        if (sm > 0.2 || f.brow < -0.3) { ctx.fillStyle = mixc('#f2ece0', '#d8c070', sick * 0.6); ctx.fillRect(mx - mw, my - 6, mw * 2, 5 + oh * 0.18); }
        ctx.fillStyle = '#9a3a34'; ellipse(ctx, mx, my + oh + 2, mw * 0.55, oh * 0.35); ctx.fill();
        ctx.restore(); ctx.stroke(MP);
    } else {
        ctx.beginPath(); ctx.moveTo(mx - mw, my + corner); ctx.quadraticCurveTo(mx, my + 3 + sm * 5, mx + mw, my + corner); ctx.lineWidth = lw * 1.1; ctx.stroke(); ctx.lineWidth = lw;
    }
    ctx.fillStyle = col(mix('#b85a4a', '#8a7a4a', sick), 0.3); ellipse(ctx, mx, my + 7 + mo * 15, mw * 0.45, 2.6); ctx.fill(); ctx.beginPath();
    // sweat beads slide down the brow and temples
    if (o.sweat > 0.02) {
        for (let i = 0; i < 7; i++) {
            const ph = hash(i * 3.3 + 1), sp = 0.35 + hash(i * 7.1) * 0.4, k = ((t * sp + ph) % 1);
            const bx = fx + (hash(i * 5.7) - 0.5) * 66, by = -36 + k * 58 + (Math.abs(bx - fx) > 24 ? 10 : 0), a = o.sweat * Math.sin(k * Math.PI);
            ctx.save(); ctx.globalAlpha = a; ctx.fillStyle = 'rgba(230,240,240,0.55)'; ctx.beginPath(); ctx.moveTo(bx, by - 5); ctx.quadraticCurveTo(bx + 3.2, by + 1, bx, by + 3.6); ctx.quadraticCurveTo(bx - 3.2, by + 1, bx, by - 5); ctx.fill();
            ctx.fillStyle = 'rgba(255,255,255,0.95)'; ellipse(ctx, bx - 0.8, by - 0.5, 0.9, 1.2); ctx.fill(); ctx.restore();
        }
        ctx.fillStyle = col('#ffffff', 0.12 * o.sweat); ellipse(ctx, fx - 4, -30, 20, 6, 0); ctx.fill();     // sheen on the brow
    }
    if (o.tears > 0.02) {
        for (const side of [-1, 1]) { const cx = fx + side * sep, k = (t * 0.7 + (side > 0 ? 0.4 : 0)) % 1; ctx.fillStyle = col('#d8f0ff', 0.7 * o.tears); ctx.beginPath(); ctx.moveTo(cx + side * 4, 6); ctx.quadraticCurveTo(cx + side * 7, 8 + k * 26, cx + side * 4, 12 + k * 30); ctx.lineTo(cx + side * 2, 6); ctx.fill(); }
    }
    // hair / wig / caps / hats
    hairAndHat(ctx, ch, u, hw, hh, o);
}
function hairAndHat(ctx, ch, u, hw, hh, o) {
    const fx = u * 13;
    if (ch.sex === 'f') {
        ctx.fillStyle = ch.hair; ctx.beginPath(); ctx.moveTo(-hw - 1, -6); ctx.quadraticCurveTo(-hw, -hh - 4, fx, -hh - 4); ctx.quadraticCurveTo(hw, -hh - 4, hw + 1, -6); ctx.quadraticCurveTo(hw * 0.6, -hh * 0.62, fx, -hh * 0.66); ctx.quadraticCurveTo(-hw * 0.6, -hh * 0.62, -hw - 1, -6); ctx.fill(); ctx.stroke();
        if (ch.hat === 'bonnet') {
            ctx.fillStyle = ch.hatCol; ctx.beginPath(); ctx.ellipse(fx * 0.3, -hh * 0.55, hw * 1.55, hh * 0.85, 0, Math.PI * 1.02, Math.PI * 1.98); ctx.closePath(); ctx.fill(); ctx.stroke();
            ctx.strokeStyle = col('#7a5a2a', 0.6); for (let i = 1; i < 5; i++) { ctx.beginPath(); ctx.ellipse(fx * 0.3, -hh * 0.55, hw * 1.55 * i / 5, hh * 0.85 * i / 5, 0, Math.PI * 1.05, Math.PI * 1.95); ctx.stroke(); } ctx.strokeStyle = INK;
            ctx.fillStyle = '#8a2a2a'; ctx.fillRect(-hw * 1.1, -hh * 0.62, hw * 2.2, 7);
        } else {        // mob cap: puffed crown + ruffled brim
            const cap = ch.cap || '#f1eadc';
            ctx.fillStyle = cap; ellipse(ctx, -u * 8, -hh * 0.82, hw * 0.98, hh * 0.5); ctx.fill(); ctx.stroke();      // puffed crown
            ctx.strokeStyle = col('#9a8a70', 0.5); ctx.beginPath(); for (let i = -2; i <= 2; i++) { ctx.moveTo(-u * 8 + i * 14, -hh * 1.2); ctx.quadraticCurveTo(-u * 8 + i * 17, -hh * 0.85, -u * 8 + i * 15, -hh * 0.5); } ctx.stroke(); ctx.strokeStyle = INK;
            // ruffled brim: a scalloped band around the face
            const RP = new Path2D(); const n = 16;
            for (let i = 0; i <= n; i++) { const a = Math.PI * 1.08 + i / n * Math.PI * 0.84, px = fx * 0.15 + Math.cos(a) * hw * 1.12, py = -hh * 0.28 + Math.sin(a) * hh * 0.62; if (!i) RP.moveTo(px, py); else { const pa = Math.PI * 1.08 + (i - 0.5) / n * Math.PI * 0.84; RP.quadraticCurveTo(fx * 0.15 + Math.cos(pa) * hw * 1.3, -hh * 0.28 + Math.sin(pa) * hh * 0.75, px, py); } }
            for (let i = n; i >= 0; i--) { const a = Math.PI * 1.08 + i / n * Math.PI * 0.84; RP.lineTo(fx * 0.15 + Math.cos(a) * hw * 0.98, -hh * 0.3 + Math.sin(a) * hh * 0.5); }
            RP.closePath(); ctx.fillStyle = cap; ctx.fill(RP); ctx.lineWidth *= 0.8; ctx.stroke(RP); ctx.lineWidth /= 0.8;
            ctx.strokeStyle = '#8a3a2a'; ctx.lineWidth *= 1.4; ctx.beginPath(); ctx.ellipse(fx * 0.15, -hh * 0.3, hw * 1.0, hh * 0.52, 0, Math.PI * 1.12, Math.PI * 1.88); ctx.stroke(); ctx.lineWidth /= 1.4; ctx.strokeStyle = INK;
        }
        return;
    }
    if (ch.hairStyle === 'wig') {   // powdered wig: crown + side rolls
        ctx.fillStyle = ch.hair; ctx.beginPath(); ctx.moveTo(-hw - 3, 0); ctx.quadraticCurveTo(-hw - 2, -hh - 8, fx * 0.4, -hh - 6); ctx.quadraticCurveTo(hw + 2, -hh - 8, hw + 3, 0); ctx.quadraticCurveTo(hw * 0.5, -hh * 0.7, fx * 0.5, -hh * 0.72); ctx.quadraticCurveTo(-hw * 0.5, -hh * 0.7, -hw - 3, 0); ctx.fill(); ctx.stroke();
        ctx.fillStyle = shade(ch.hair, -0.06).length ? col(shade(ch.hair, -0.08)) : ch.hair;
        for (const s of [-1, 1]) { if (s * u > 0.55) continue; for (let k = 0; k < 2; k++) { ellipse(ctx, s * (hw + 1) - u * 4, -8 + k * 13, 9, 6.5); ctx.fill(); ctx.stroke(); } }
    } else if (ch.hairStyle !== 'bald') {
        ctx.fillStyle = ch.hair; ctx.beginPath(); ctx.moveTo(-hw - 1, -4); ctx.quadraticCurveTo(-hw - 2, -hh - 3, fx * 0.4, -hh - 3); ctx.quadraticCurveTo(hw + 2, -hh - 3, hw + 1, -4); ctx.lineTo(hw - 4, -12); ctx.quadraticCurveTo(hw * 0.5, -hh * 0.75, fx * 0.4 + 6, -hh * 0.7); ctx.quadraticCurveTo(-hw * 0.5, -hh * 0.78, -hw + 4, -12); ctx.closePath(); ctx.fill(); ctx.stroke();
        ctx.strokeStyle = col(shade(ch.hair, 0.25), 0.5); ctx.beginPath(); ctx.moveTo(-hw * 0.6, -hh * 0.85); ctx.quadraticCurveTo(fx * 0.3, -hh * 1.02, hw * 0.6, -hh * 0.85); ctx.stroke(); ctx.strokeStyle = INK;
    }
    const hy = -hh * 0.7 - (o.hatOff || 0) * 60, ha = (o.hatOff || 0) * 0.6;
    if (ch.hat === 'tricorn') {
        ctx.save(); ctx.translate(fx * 0.3, hy); ctx.rotate(ha);
        ctx.fillStyle = ch.hatCol;
        ctx.beginPath(); ctx.moveTo(-hw * 1.5, -4); ctx.quadraticCurveTo(-hw * 1.2, -hh * 0.72, -hw * 0.2 + u * 10, -hh * 0.55); ctx.quadraticCurveTo(u * 10, -hh * 0.75, hw * 0.2 + u * 10, -hh * 0.55); ctx.quadraticCurveTo(hw * 1.2, -hh * 0.72, hw * 1.5, -4); ctx.quadraticCurveTo(u * 14, 10, -hw * 1.5, -4); ctx.closePath(); ctx.fill(); ctx.stroke();
        ctx.fillStyle = col(shade(ch.hatCol, 0.12)); ellipse(ctx, u * 12, -14, hw * 0.75, hh * 0.32); ctx.fill();
        ctx.strokeStyle = '#b8923a'; ctx.lineWidth *= 0.9; ctx.beginPath(); ctx.moveTo(-hw * 1.45, -5); ctx.quadraticCurveTo(u * 14, 7, hw * 1.45, -5); ctx.stroke(); ctx.lineWidth /= 0.9; ctx.strokeStyle = INK;
        ctx.restore();
    } else if (ch.hat === 'round') {
        ctx.save(); ctx.translate(fx * 0.3, hy); ctx.rotate(ha);
        ctx.fillStyle = ch.hatCol; rr(ctx, -hw * 0.82, -hh * 0.72, hw * 1.64, hh * 0.72, 10); ctx.fill(); ctx.stroke();
        ellipse(ctx, 0, 0, hw * 1.55, 9); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#100c08'; ctx.fillRect(-hw * 0.82, -12, hw * 1.64, 8);
        ctx.restore();
    }
}

// --------------------------------------------------------------- the body
// draws into ctx in local units at the hip origin (caller sets transform). light = {x:-1..1}
function drawBody(ctx, ch, p, t) {
    const f = ch.sex === 'f', kid = ch.child, bw = ch.build || 1;
    const shW = (f ? 42 : 50) * bw, waist = (f ? 30 : 36) * bw, hipW = (f ? 36 : 38) * bw;
    const sick = p.sick || 0, skin = col(skinOf(ch, sick));
    ctx.lineJoin = 'round'; ctx.lineCap = 'round'; ctx.strokeStyle = INK; ctx.lineWidth = 2.8 * p.ink;
    const crouch = p.crouch || 0;
    // torso frame (rotates by lean about the hip)
    const lean = p.lean || 0, cs = Math.cos(lean), sn = Math.sin(lean);
    const T = (x, y) => [x * cs - y * sn, x * sn + y * cs];        // torso-local -> hip-local
    const shY = -188, [slx, sly] = T(-shW + 6, shY + 6), [srx, sry] = T(shW - 6, shY + 6);
    const neck = T(0, -200), headC = T(p.head[1] * 0 + 0, -258);
    // legs (IK) — hips at ±16
    const hipLx = -16 * bw, hipRx = 16 * bw;
    const legs = [[hipLx, p.fL], [hipRx, p.fR]].map(([hx, fp]) => { const [kx, ky] = ik2(hx, 0, fp[0], fp[1], 130, 126, -1); return { hx, kx, ky, fx: fp[0], fy: fp[1] }; });
    const flare = clamp(p.flare || 0, -1, 1), skirtSw = p.skirt || 0;
    // coat back skirts (behind legs)
    if (!f && !kid) {
        ctx.fillStyle = col(shade(ch.coat, -0.18));
        ctx.beginPath(); ctx.moveTo(-hipW - 2, -40); ctx.lineTo(hipW + 2, -40);
        ctx.quadraticCurveTo(hipW + 22 - flare * 30, 60, hipW + 18 - flare * 60, 132 - Math.abs(flare) * 14); ctx.lineTo(-hipW - 18 - flare * 60, 132 - Math.abs(flare) * 14); ctx.quadraticCurveTo(-hipW - 22 - flare * 30, 60, -hipW - 2, -40); ctx.closePath(); ctx.fill(); ctx.stroke();
    }
    // back arm if flagged
    const arms = [['L', -1, slx, sly], ['R', 1, srx, sry]];
    const armPts = {};
    for (const [nm, sd, sx, sy] of arms) {
        const ik = p['ik' + nm], an = p['a' + nm], ul = 104, fl = 96;
        let ex, ey, hx, hy;
        if (ik) { [ex, ey, hx, hy] = ik2(sx, sy, ik[0], ik[1], ul, fl, sd > 0 ? -1 : 1); }
        else { const a1 = an[0] + lean, a2 = a1 + an[1]; ex = sx + Math.sin(a1) * ul; ey = sy + Math.cos(a1) * ul; hx = ex + Math.sin(a2) * fl; hy = ey + Math.cos(a2) * fl; }
        armPts[nm] = { sx, sy, ex, ey, hx, hy, ang: Math.atan2(hy - ey, hx - ex) + (an && an[2] || 0) };
    }
    const drawArm = nm => {
        const A = armPts[nm], sleeve = f || kid && f ? col(f ? ch.gown : ch.coat) : col(ch.coat);
        if (f) {
            seg(ctx, A.sx, A.sy, A.ex, A.ey, 15, 12, col(ch.gown), true);
            const mx = lerp(A.ex, A.hx, 0.12), my = lerp(A.ey, A.hy, 0.12);
            seg(ctx, mx, my, A.hx, A.hy, 8.5, 7, skin, true);
            ctx.fillStyle = ch.fichu || '#efe6d2'; ellipse(ctx, A.ex, A.ey, 15, 9, Math.atan2(A.hy - A.ey, A.hx - A.ex)); ctx.fill(); ctx.stroke();
        } else {
            seg(ctx, A.sx, A.sy, A.ex, A.ey, 16, 13, sleeve, true);
            seg(ctx, A.ex, A.ey, lerp(A.ex, A.hx, 0.82), lerp(A.ey, A.hy, 0.82), 13, 14, sleeve, true);
            const cx = lerp(A.ex, A.hx, 0.8), cy = lerp(A.ey, A.hy, 0.8);
            ctx.fillStyle = col(shade(ch.coat, -0.12)); ellipse(ctx, cx, cy, 16, 9, Math.atan2(A.hy - A.ey, A.hx - A.ex) + Math.PI / 2); ctx.fill(); ctx.stroke();
            ctx.fillStyle = ch.shirt; ellipse(ctx, lerp(cx, A.hx, 0.5), lerp(cy, A.hy, 0.5), 10, 6, Math.atan2(A.hy - A.ey, A.hx - A.ex) + Math.PI / 2); ctx.fill(); ctx.stroke();
        }
        hand(ctx, A.hx, A.hy, A.ang, p['h' + nm], skin, kid ? 0.85 : 1);
        if (p.prop && p.prop.hand === nm) p.prop.draw(ctx, A.hx, A.hy, A.ang, t);
    };
    if (p.backArm) drawArm(p.backArm);
    // legs: breeches (thigh) + stockings (shin) + shoes; women: just stockings/shoes under the skirt
    for (const L of legs) {
        if (!f) seg(ctx, L.hx, 0, L.kx, L.ky, 23 * bw, 17, col(ch.breeches), true);
        const hose = col(f ? '#d8d0c0' : ch.hose);
        seg(ctx, L.kx, L.ky, L.fx, L.fy - 6, f ? 14 : 15, 10, hose, true);
        if (!f) { ctx.fillStyle = col(ch.breeches); ellipse(ctx, L.kx, L.ky + 4, 17, 8, Math.atan2(L.fy - L.ky, L.fx - L.kx) + Math.PI / 2); ctx.fill(); ctx.stroke(); ctx.fillStyle = '#b8923a'; ellipse(ctx, L.kx + 9, L.ky + 4, 3, 3); ctx.fill(); }
        // shoe: points forward
        ctx.fillStyle = ch.shoe; ctx.beginPath(); ctx.moveTo(L.fx - 13, L.fy - 10); ctx.quadraticCurveTo(L.fx + 2, L.fy - 16, L.fx + 22, L.fy - 4); ctx.quadraticCurveTo(L.fx + 26, L.fy + 2, L.fx + 16, L.fy + 3); ctx.lineTo(L.fx - 14, L.fy + 3); ctx.quadraticCurveTo(L.fx - 18, L.fy - 4, L.fx - 13, L.fy - 10); ctx.closePath(); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#c8b070'; ctx.fillRect(L.fx + 1, L.fy - 11, 7, 5);
    }
    // skirt (women) — bell from the waist, hem follows the feet, sways
    if (f) {
        const [w1x, w1y] = T(-waist, -70), [w2x, w2y] = T(waist, -70);
        const hemY = kid ? 200 : 236, fl = Math.min(...legs.map(L => L.fx)), fr = Math.max(...legs.map(L => L.fx));
        const hl = Math.min(-hipW - 46, fl - 30) - skirtSw * 22 + flare * 30, hr = Math.max(hipW + 46, fr + 30) - skirtSw * 22 + flare * 30;
        ctx.fillStyle = lg(ctx, hl, 0, hr, 0, [[0, col(shade(ch.gown, -0.2))], [0.45, col(ch.gown)], [1, col(shade(ch.gown, -0.12))]]);
        ctx.beginPath(); ctx.moveTo(w1x, w1y); ctx.bezierCurveTo(w1x - 34, 20, hl + 6, hemY - 80, hl, hemY);
        for (let i = 1; i <= 6; i++) { const x = lerp(hl, hr, i / 6), y = hemY + Math.sin(i * 1.7 + t * 4 + skirtSw * 3) * 4; ctx.quadraticCurveTo(lerp(hl, hr, (i - 0.5) / 6), y + 8, x, y); }
        ctx.bezierCurveTo(hr + 6, hemY - 80, w2x + 34, 20, w2x, w2y); ctx.closePath(); ctx.fill(); ctx.stroke();
        ctx.strokeStyle = col('#000', 0.25); for (let i = 1; i < 5; i++) { const x = lerp(hl, hr, i / 5); ctx.beginPath(); ctx.moveTo(lerp(w1x, w2x, i / 5), -50); ctx.quadraticCurveTo(x + skirtSw * 10, hemY * 0.5, x, hemY - 4); ctx.stroke(); } ctx.strokeStyle = INK;
        if (ch.apron) { ctx.fillStyle = ch.apron; ctx.beginPath(); ctx.moveTo(w1x + 6, w1y + 6); ctx.lineTo(w2x - 6, w2y + 6); ctx.quadraticCurveTo(w2x + 16, 80, (hr * 0.5) - skirtSw * 10, hemY - 26); ctx.quadraticCurveTo(-skirtSw * 12, hemY - 14, hl * 0.5 - skirtSw * 10, hemY - 26); ctx.quadraticCurveTo(w1x - 16, 80, w1x + 6, w1y + 6); ctx.closePath(); ctx.fill(); ctx.stroke(); }
    }
    // torso
    const tp = f ? [[-waist, -66], [-shW, shY + 10], [-shW + 8, shY], [shW - 8, shY], [shW, shY + 10], [waist, -66]] : [[-hipW, -8], [-shW, shY + 14], [-shW + 10, shY], [shW - 10, shY], [shW, shY + 14], [hipW, -8]];
    ctx.save(); ctx.beginPath(); tp.forEach(([x, y], i) => { const [a, b] = T(x, y); i ? ctx.lineTo(a, b) : ctx.moveTo(a, b); }); ctx.closePath();
    ctx.fillStyle = col(f ? ch.gown : ch.vest); ctx.fill(); ctx.stroke(); ctx.clip();
    ctx.save(); ctx.translate(0, 0); ctx.rotate(lean);
    if (!f) {
        // shirt + stock at the neck, waistcoat buttons, coat fronts
        ctx.fillStyle = ch.shirt; poly(ctx, [[-14, shY - 4], [14, shY - 4], [0, shY + 46]]); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#c8a050'; for (let i = 0; i < 6; i++) { ellipse(ctx, 3, shY + 54 + i * 21, 2.8, 2.8); ctx.fill(); }
        ctx.fillStyle = col(ch.coat);
        for (const s of [-1, 1]) { ctx.beginPath(); ctx.moveTo(s * (shW + 4), shY + 4); ctx.lineTo(s * 16, shY + 4); ctx.quadraticCurveTo(s * 20, shY + 60, s * 26, -6); ctx.lineTo(s * (hipW + 6), 4); ctx.closePath(); ctx.fill(); ctx.stroke(); }
        ctx.fillStyle = col(shade(ch.coat, 0.12)); for (const s of [-1, 1]) { poly(ctx, [[s * 16, shY + 4], [s * 32, shY + 4], [s * 22, shY + 46]]); ctx.fill(); ctx.stroke(); }
    } else {
        ctx.fillStyle = col(ch.fichu || '#efe6d2');
        ctx.beginPath(); ctx.moveTo(-shW + 4, shY + 4); ctx.quadraticCurveTo(0, shY - 8, shW - 4, shY + 4); ctx.quadraticCurveTo(shW * 0.6, shY + 40, 0, shY + 74); ctx.quadraticCurveTo(-shW * 0.6, shY + 40, -shW + 4, shY + 4); ctx.fill(); ctx.stroke();
        ctx.strokeStyle = col('#8a7a5a', 0.4); ctx.beginPath(); ctx.moveTo(-shW * 0.5, shY + 14); ctx.quadraticCurveTo(0, shY + 40, shW * 0.5, shY + 14); ctx.stroke(); ctx.strokeStyle = INK;
        ctx.fillStyle = col(shade(ch.gown, -0.25), 0.5); ctx.fillRect(-waist, -80, waist * 2, 12);
    }
    ctx.restore(); ctx.restore();
    // coat front skirts over the thighs (men)
    if (!f && !kid) {
        for (const s of [-1, 1]) {
            const L = s < 0 ? legs[0] : legs[1];
            const kx = lerp(s * (hipW + 4), L.kx + s * 10, 0.7);
            ctx.fillStyle = col(ch.coat); ctx.beginPath(); ctx.moveTo(s * (hipW + 6), -12); ctx.lineTo(s * 24, -4);
            ctx.quadraticCurveTo(s * 28 + (L.kx - s * 16) * 0.3, 60, kx - s * 4 - flare * 26, 128 - Math.abs(flare) * 8); ctx.lineTo(kx + s * 22 - flare * 40, 124 - Math.abs(flare) * 10);
            ctx.quadraticCurveTo(s * (hipW + 22) - flare * 20, 50, s * (hipW + 6), -12); ctx.closePath(); ctx.fill(); ctx.stroke();
            ctx.fillStyle = '#c8a050'; ellipse(ctx, s * 30, 6, 3, 3); ctx.fill();
        }
    }
    // neck + head
    ctx.fillStyle = skin; seg(ctx, neck[0], neck[1] + 12, headC[0] * 0.6, headC[1] + 40, 13, 12, skin, true);
    if (!f) { ctx.fillStyle = ch.shirt; ellipse(ctx, neck[0], neck[1] + 6, 17, 9); ctx.fill(); ctx.stroke(); }
    ctx.save(); ctx.translate(headC[0] + p.head[1] * 6, headC[1] + Math.max(0, p.head[1]) * 4); ctx.rotate(lean * 0.4 + p.head[0]);
    ctx.scale(kid ? 1.3 : 1.12, kid ? 1.3 : 1.12);
    drawHead(ctx, ch, { turn: p.turn, f: p.f, look: p.look, blink: p.blink, sick, sweat: p.sweat, tears: p.tears, t, hatOff: p.hatOff });
    ctx.restore();
    // front arms
    for (const nm of ['L', 'R']) if (p.backArm !== nm) drawArm(nm);
    if (p.prop && !p.prop.hand) p.prop.draw(ctx, 0, 0, 0, t);
}

// --------------------------------------------------------------- figure render with lighting
// light: {x: -1..1 key side, key: colour, rim: colour, amb: shadow colour, k: strength}
const LIGHT = {
    sun: { x: -0.7, key: '#ffd890', rim: '#ffe6a8', amb: '#2a1a08', k: 1 },
    sunR: { x: 0.7, key: '#ffd890', rim: '#ffe6a8', amb: '#2a1a08', k: 1 },
    candle: { x: -0.6, key: '#ffb060', rim: '#ffc078', amb: '#140806', k: 1 },
    candleR: { x: 0.6, key: '#ffb060', rim: '#ffc078', amb: '#140806', k: 1 },
    sick: { x: 0.5, key: '#d8d060', rim: '#e8e080', amb: '#141a04', k: 1 },
    sickL: { x: -0.5, key: '#d8d060', rim: '#e8e080', amb: '#141a04', k: 1 },
    dusk: { x: -0.6, key: '#ff9a50', rim: '#ffb070', amb: '#1a0a10', k: 1 },
    night: { x: 0.5, key: '#a8b070', rim: '#c8d090', amb: '#06080a', k: 0.8 },
};
function fig(ctx, ch, pf, t, light = LIGHT.sun, o = {}) {
    let p = typeof pf === 'function' ? pf(t) : pf;
    if (typeof pf === 'function' && !o.noSecondary) {        // follow-through: coat/skirt flare from horizontal velocity
        const q = pf(t - 0.07), vx = (p.x - q.x) / 0.07 * (p.face || 1);
        p = Object.assign({}, p, { flare: clamp((p.flare || 0) + vx * 0.0011 / (p.s || 1), -0.9, 0.9), skirt: (p.skirt || 0) + clamp(vx * 0.0016, -1, 1) });
    }
    const s = p.s * (ch.child ? 0.66 : (ch.tall || 1));
    if (o.shadow !== false) { ctx.save(); ctx.translate(p.x + (p.rot ? Math.sin(p.rot) * 220 * s : 0), p.y); ctx.scale(1 + Math.abs(Math.sin(p.rot || 0)) * 2, 0.17); ctx.fillStyle = rg(ctx, 0, 0, 0, 110 * s, [[0, `rgba(0,0,0,${o.shA ?? 0.42})`], [1, 'rgba(0,0,0,0)']]); ctx.fillRect(-140 * s, -140 * s, 280 * s, 280 * s); ctx.restore(); }
    if (o.flat) {      // cheap path for far crowds
        ctx.save(); ctx.translate(p.x, p.y - 250 * s + (p.crouch || 0) * s); ctx.scale(s * (p.face || 1), s); drawBody(ctx, ch, p, t); ctx.restore();
        if (o.tint) { /* tinted silhouettes handled by caller */ }
        return;
    }
    // offscreen: figure, then lighting passes
    const bw = Math.ceil(380 * s), bh = Math.ceil(720 * s), ox = bw / 2, oy = 430 * s;
    const key = 'fig' + (o.slot ?? Math.round(s * 12));
    const c = pooled(key, Math.min(bw, 2400), Math.min(bh, 3600)), x = c.getContext('2d');
    x.translate(ox, oy + (p.crouch || 0) * s); x.scale(s * (p.face || 1), s); drawBody(x, ch, p, t);
    x.setTransform(1, 0, 0, 1, 0, 0);
    const lx = (light.x || 0) * (p.face || 1) * (p.face || 1);       // light in screen space
    x.globalCompositeOperation = 'source-atop';
    x.fillStyle = lg(x, lx < 0 ? 0 : bw, 0, lx < 0 ? bw : 0, 0, [[0, col(light.amb, 0)], [0.5, col(light.amb, 0.12 * light.k)], [1, col(light.amb, 0.5 * light.k)]]); x.fillRect(0, 0, bw, bh);
    x.fillStyle = vgr(x, oy - 100 * s, bh, [[0, col(light.amb, 0)], [1, col(light.amb, 0.45 * light.k)]]); x.fillRect(0, 0, bw, bh);
    x.fillStyle = lg(x, lx < 0 ? 0 : bw, 0, lx < 0 ? bw : 0, 0, [[0, col(light.key, 0.22 * light.k)], [0.5, col(light.key, 0.06 * light.k)], [1, col(light.key, 0)]]); x.fillRect(0, 0, bw, bh);
    if (o.tint) { x.globalCompositeOperation = 'source-atop'; x.fillStyle = o.tint; x.fillRect(0, 0, bw, bh); }
    // rim light: silhouette minus a shifted copy
    if (light.k > 0.1 && o.rim !== false) {
        const r = pooled(key + 'r', c.width, c.height), rx = r.getContext('2d');
        rx.drawImage(c, 0, 0); rx.globalCompositeOperation = 'source-in'; rx.fillStyle = light.rim; rx.fillRect(0, 0, bw, bh);
        rx.globalCompositeOperation = 'destination-out'; rx.drawImage(c, -Math.sign(lx || 1) * 5 * Math.max(0.6, s), 3 * s);
        x.globalCompositeOperation = 'source-atop'; x.globalAlpha = 0.85 * light.k; x.drawImage(r, 0, 0); x.globalAlpha = 1;
    }
    x.globalCompositeOperation = 'source-over';
    if (p.rot) { ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.rot); ctx.translate(-p.x, -p.y); }
    ctx.drawImage(c, 0, 0, bw, bh, p.x - ox, p.y - 250 * s - oy + 0, bw, bh);
    if (p.rot) ctx.restore();
}
// --------------------------------------------------------------- motion generators (feet planted on the beat)
// walk: X(t) = x position function, dir +1/-1, step = seconds per step
function walkPose(t, o) {
    const step = o.step || BEAT, ph = (t + (o.ph || 0) * step) / step, i = Math.floor(ph), u = ph - i;
    const stride = o.stride ?? 70, lift = o.lift ?? 26, run = o.run || 0;
    const sw = u < 0.5 ? 0 : 1;
    const footA = i % 2 === 0, k = easeInOut(u, 2);
    const fwd = (lerp(-stride / 2, stride / 2, k)), back = lerp(stride / 2, -stride / 2, k);
    const lf = Math.sin(u * Math.PI) * lift;
    const fA = [fwd - 6, 250 - lf], fB = [back + 6, 250];
    const bob = Math.abs(Math.cos(u * Math.PI)) * (6 + run * 10);
    const armS = Math.sin(ph * Math.PI) * (0.35 + run * 0.6);
    return P(Object.assign({
        x: o.X(t), y: o.y, s: o.s, face: o.dir || 1, turn: o.turn ?? 0.55, lean: 0.05 + run * 0.25, crouch: -bob + run * 18 + 8,
        fL: footA ? fA : fB, fR: footA ? fB : fA, aL: [-0.15 + armS, run ? 1.2 : 0.15], aR: [0.15 - armS, run ? 1.2 : 0.15],
        hL: run ? 'fist' : 'open', hR: run ? 'fist' : 'open', head: [0.03 * Math.sin(ph * Math.PI), 0],
    }, o.p || {}));
}
// idle: weight shift + breathing + looking around
function idlePose(t, o) {
    const sd = o.seed || 1, sh = Math.sin(t * 1.3 + sd) * 6, br = Math.sin(t * 2.4 + sd * 3) * 2;
    return P(Object.assign({ x: o.x, y: o.y, s: o.s, face: o.face || 1, turn: (o.turn ?? 0.3) + fbm(t * 0.3, sd) * 0.25, lean: fbm(t * 0.4, sd + 2) * 0.03, crouch: br + kick(t) * (o.bounce ?? 3),
        fL: [-26 + sh, 250], fR: [26 + sh, 250], aL: [-0.12 + fbm(t * 0.5, sd + 4) * 0.08, 0.15], aR: [0.12 + fbm(t * 0.5, sd + 5) * 0.08, -0.12],
        head: [fbm(t * 0.5, sd + 6) * 0.06, 0], look: [fbm(t * 0.4, sd + 8), fbm(t * 0.3, sd + 9) * 0.3], blink: blinkAt(t, sd) }, o.p || {}));
}
function blinkAt(t, seed) { const per = 2.6 + hash(seed) * 2, ph = ((t + hash(seed * 3) * per) % per); return ph < 0.12 ? Math.sin(ph / 0.12 * Math.PI) : 0; }
