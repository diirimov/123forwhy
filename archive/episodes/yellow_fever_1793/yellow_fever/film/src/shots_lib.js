// ============================================================================
// SHOT HELPERS — registry, props, pose shortcuts, crowds, lying patients, transitions.
// ============================================================================
'use strict';
const SHOTS = [];
function shot(a, b, fn, o = {}) { SHOTS.push(Object.assign({ a, b, fn }, o)); }
// ---------------------------------------------------------------- props (drawn in the hand's local frame)
const PROP = {
    bag: (hand = 'L') => ({ hand, draw(ctx, x, y) { ctx.save(); ctx.translate(x, y + 6); ctx.fillStyle = '#1e1410'; ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(0, 4, 14, Math.PI, 0); ctx.stroke(); rr(ctx, -40, 12, 80, 56, 12); ctx.fill(); ctx.stroke(); ctx.fillStyle = '#b8923a'; ctx.fillRect(-6, 18, 12, 8); ctx.restore(); } }),
    sack: (hand = 'R') => ({ hand, draw(ctx, x, y) { ctx.save(); ctx.translate(x - 6, y - 40); ctx.rotate(-0.3); ctx.fillStyle = '#a08a5a'; ctx.strokeStyle = INK; ctx.lineWidth = 3; rr(ctx, -70, -34, 130, 70, 28); ctx.fill(); ctx.stroke(); ctx.fillStyle = 'rgba(60,40,20,0.5)'; ctx.font = '700 15px Cinzel'; ctx.fillText('CAFÉ', -40, 6); ctx.restore(); } }),
    bundle: (hand = 'R') => ({ hand, draw(ctx, x, y) { ctx.save(); ctx.translate(x, y + 8); ctx.fillStyle = '#c8b890'; ctx.strokeStyle = INK; ctx.lineWidth = 3; ellipse(ctx, 0, 34, 42, 36); ctx.fill(); ctx.stroke(); ctx.beginPath(); ctx.moveTo(-10, 0); ctx.lineTo(0, 10); ctx.lineTo(10, 0); ctx.stroke(); ctx.restore(); } }),
    hanky: (hand = 'R') => ({ hand, draw(ctx, x, y, a, t) { ctx.save(); ctx.translate(x, y); ctx.fillStyle = '#efe8d8'; ctx.strokeStyle = INK; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(-16, -6); ctx.quadraticCurveTo(10, -14, 26, -2); ctx.quadraticCurveTo(22 + Math.sin(t * 6) * 3, 26, 6, 34); ctx.quadraticCurveTo(-14, 22, -16, -6); ctx.fill(); ctx.stroke(); ctx.restore(); } }),
    lantern: (hand = 'R') => ({ hand, draw(ctx, x, y, a, t) { ctx.save(); ctx.translate(x, y); ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, 16); ctx.stroke(); ctx.fillStyle = '#1a1410'; ctx.fillRect(-14, 16, 28, 6); ctx.fillStyle = '#ffd890'; ctx.fillRect(-12, 22, 24, 32); ctx.strokeRect(-12, 22, 24, 32); ctx.fillStyle = '#1a1410'; ctx.fillRect(-14, 54, 28, 6); ctx.restore(); glow(ctx, x, y + 38, 120, '#ff9a40', 0.6); } }),
    bell: (hand = 'R') => ({ hand, draw(ctx, x, y, a, t) { ctx.save(); ctx.translate(x, y); ctx.rotate(Math.sin(t * 7) * 0.5); ctx.fillStyle = '#b8923a'; ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.fillRect(-4, 0, 8, 16); ctx.beginPath(); ctx.moveTo(-8, 16); ctx.quadraticCurveTo(-10, 40, -22, 50); ctx.lineTo(22, 50); ctx.quadraticCurveTo(10, 40, 8, 16); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.restore(); } }),
    lancet: (hand = 'R') => ({ hand, draw(ctx, x, y, a) { ctx.save(); ctx.translate(x, y); ctx.rotate(a); ctx.fillStyle = '#d8d8d0'; ctx.strokeStyle = INK; ctx.lineWidth = 2; poly(ctx, [[10, -3], [44, 0], [10, 3]]); ctx.fill(); ctx.stroke(); ctx.fillStyle = '#e8dcc0'; ctx.fillRect(-6, -4, 18, 8); ctx.restore(); } }),
    fan: (hand = 'R') => ({ hand, draw(ctx, x, y, a, t) { ctx.save(); ctx.translate(x, y); ctx.rotate(-0.6 + Math.sin(t * 14) * 0.35); ctx.fillStyle = '#e8d8b0'; ctx.strokeStyle = INK; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(0, 0); ctx.arc(0, 0, 60, -2.4, -0.7); ctx.closePath(); ctx.fill(); ctx.stroke(); for (let i = 0; i < 6; i++) { const aa = -2.4 + i * 0.34; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(Math.cos(aa) * 60, Math.sin(aa) * 60); ctx.stroke(); } ctx.restore(); } }),
    cane: (hand = 'R') => ({ hand, draw(ctx, x, y) { ctx.save(); ctx.strokeStyle = '#2a1a10'; ctx.lineWidth = 7; ctx.beginPath(); ctx.moveTo(x, y - 10); ctx.lineTo(x + 20, y + 200); ctx.stroke(); ctx.fillStyle = '#c8a050'; ellipse(ctx, x, y - 12, 8, 8); ctx.fill(); ctx.restore(); } }),
};
// ---------------------------------------------------------------- pose shortcuts (hip-local IK targets; +x = facing)
const HEAD_Y = -262;
const POSE = {
    handsFace: { ikL: [-14, -226], ikR: [18, -228], hL: 'open', hR: 'open' },
    coverMouth: { ikR: [22, -228], hR: 'flat' },
    coverEars: { ikL: [-44, -270], ikR: [44, -270] },
    wipeBrow: { ikR: [8, -305], hR: 'flat' },
    slapNeck: { ikR: [-12, -205], hR: 'flat' },
    point: { aR: [2.0, 0.08], hR: 'point' },
    pointUp: { aR: [2.6, 0.1], hR: 'point' },
    recoil: { aL: [-0.7, 2.0], aR: [0.7, -2.0], lean: -0.14, hL: 'spread', hR: 'spread' },
    reach: { aR: [1.75, 0.15], aL: [1.3, 0.3], lean: 0.12, hR: 'open', hL: 'open' },
    chest: { ikR: [10, -150], ikL: [-6, -140] },
    pray: { ikL: [10, -170], ikR: [16, -170], hL: 'flat', hR: 'flat' },
    hug: { ikL: [60, -150], ikR: [70, -140] },
};
function pz(...objs) { return Object.assign({}, ...objs); }
// ---------------------------------------------------------------- crowds: rows of townspeople with their own motion
// spec: {seed, x, y, s, kind: 'idle'|'walk'|'run'|'flee', dir, speed, light, react: [t0, POSE], emo}
function figure(ctx, t, it) {
    const ch = it.ch || townie(it.seed, it.costume || {});
    let pf;
    if (it.pf) pf = it.pf;
    else if (it.kind === 'walk' || it.kind === 'run' || it.kind === 'flee') {
        const run = it.kind === 'walk' ? 0 : 1, vx = (it.speed ?? (run ? 260 : 110)) * (it.dir || 1);
        pf = tt => {
            const p = walkPose(tt, { X: q => it.x + vx * (q - (it.t0 || 0)), y: it.y, s: it.s, dir: it.dir || 1, run, step: run ? BEAT / 2 : BEAT, ph: hash(it.seed) * 2, stride: run ? 110 : 70, lift: run ? 50 : 26 });
            p.f = E(it.emo || (run ? 'fear' : 'neutral')); p.sick = it.sick || 0; p.sweat = it.sweat || 0; if (it.prop) p.prop = it.prop; if (it.over) Object.assign(p, typeof it.over === 'function' ? it.over(tt, p) : it.over);
            return p;
        };
    } else {
        pf = tt => {
            let p = idlePose(tt, { x: it.x, y: it.y, s: it.s, seed: it.seed, face: it.dir || 1, turn: it.turn ?? 0.2 });
            p.f = E(it.emo || 'neutral'); p.sick = it.sick || 0; p.sweat = it.sweat || 0; if (it.prop) p.prop = it.prop;
            if (it.react) { const [r0, rp, emo] = it.react, k = smooth(span(tt, r0 + hash(it.seed) * 0.12, r0 + 0.22 + hash(it.seed) * 0.12)); if (k > 0) { p = lerpPose(p, Object.assign({}, p, rp), k); if (emo && k > 0.5) p.f = E(emo); } }
            if (it.over) Object.assign(p, typeof it.over === 'function' ? it.over(tt, p) : it.over);
            return p;
        };
    }
    fig(ctx, ch, pf, t, it.light || LIGHT.sun, { flat: it.flat, tint: it.tint, shadow: it.shadow, rim: it.rim });
}
function drawCrowd(ctx, t, items) { items.slice().sort((a, b) => a.y - b.y).forEach(it => it.draw ? it.draw(ctx, t) : figure(ctx, t, it)); }
// a row of generated people across [x0, x1] at depth y with scale s
function row(seed, n, x0, x1, y, s, o = {}) {
    const out = []; const r = rngFrom(seed);
    for (let i = 0; i < n; i++) { const x = lerp(x0, x1, (i + 0.5 + (r() - 0.5) * 0.6) / n); out.push(Object.assign({ seed: seed * 100 + i, x, y: y + (r() - 0.5) * (o.jy ?? 20), s: s * (0.95 + r() * 0.1), dir: o.dir ?? (r() < 0.5 ? 1 : -1) }, typeof o.each === 'function' ? o.each(i, r) : o.each || {})); }
    return out;
}
// ---------------------------------------------------------------- lying patient: pillow + head on its side + sheet
function patient(ctx, ch, x, y, s, t, o = {}) {
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.lineJoin = 'round';
    ctx.fillStyle = lg(ctx, -150, -60, 150, 60, [[0, '#f2ece0'], [1, '#bcb4a0']]); rr(ctx, -170, -40, 340, 120, 50); ctx.fill(); ctx.stroke();       // pillow
    ctx.fillStyle = 'rgba(0,0,0,0.18)'; ellipse(ctx, 30, 24, 120, 30); ctx.fill();
    const conv = o.convulse ? Math.sin(t * 38) * 4 * o.convulse : 0;
    ctx.save(); ctx.translate(20 + conv, -4); ctx.rotate(o.rot ?? -1.45); ctx.lineWidth = 2.8;
    drawHead(ctx, ch, { turn: o.turn ?? 0.15, f: o.f || E('sick'), look: o.look || [0, 0], blink: o.blink || 0, sick: o.sick ?? 0.8, sweat: o.sweat ?? 1, tears: o.tears || 0, t });
    ctx.restore();
    ctx.restore();
}
// ---------------------------------------------------------------- transitions
function whipIn(ctx, tl, len = 0.14, dir = 1) {
    const a = 1 - clamp(tl / len); if (a <= 0) return;
    const c = pooled('whip'), x = c.getContext('2d'); x.drawImage(ctx.canvas, 0, 0);
    ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 0.45 * a; for (let i = 1; i <= 5; i++) ctx.drawImage(c, dir * i * 40 * a, 0); ctx.restore();
}
function flashIn(ctx, tl, len = 0.18, c = '#fff2c8', a = 0.7) { if (tl < len) flash(ctx, a * Math.pow(1 - tl / len, 2), c); }
function darkIn(ctx, tl, len = 0.2) { if (tl < len) grade(ctx, '#000', 1 - tl / len, 'source-over'); }
function darkOut(ctx, tl, dur, len = 0.2) { if (tl > dur - len) grade(ctx, '#000', (tl - (dur - len)) / len, 'source-over'); }
// zoom-blur burst (for punch-ins on hits): stack scaled copies of the frame
function zoomBlur(ctx, k, cx = W / 2, cy = H / 2) {
    if (k <= 0.01) return; const c = pooled('zb'), x = c.getContext('2d'); x.drawImage(ctx.canvas, 0, 0);
    ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0);
    for (let i = 1; i <= 4; i++) { const s = 1 + i * 0.025 * k; ctx.globalAlpha = 0.22 * k; ctx.drawImage(c, cx - cx * s, cy - cy * s, W * s, H * s); }
    ctx.restore();
}
// heat shimmer / humid haze band
function haze(ctx, t, y, h, a = 0.25, c = '#f0d890') { ctx.save(); ctx.globalAlpha = a; ctx.fillStyle = vgr(ctx, y - h, y + h, [[0, col(c, 0)], [0.5, col(c, 1)], [1, col(c, 0)]]); ctx.fillRect(-1000, y - h, W + 2000, h * 2); ctx.restore(); }
// depth fog wash over a layer
function fog(ctx, a, c = '#c8b880') { if (a > 0.003) { ctx.save(); ctx.globalAlpha = a; ctx.fillStyle = c; ctx.fillRect(-3000, -3000, W + 6000, H + 6000); ctx.restore(); } }
// render another shot's frame (frozen or live) into this one
function drawShotAt(ctx, a, t) { const sh = SHOTS.find(s => Math.abs(s.a - a) < 1e-4); ctx.save(); sh.fn(ctx, t - sh.a, t, sh.b - sh.a); ctx.restore(); }
