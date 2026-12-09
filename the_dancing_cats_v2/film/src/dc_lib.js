// ============================================================================
// THE DANCING CATS · arm helpers lifted verbatim from the Hantavirus V2 shot files (hv2_hook.js, hv3_story.js),
// which also register shots and so are not loaded here.
// ============================================================================
'use strict';

function hvForearm(ctx, ex, ey, wx, wy, s, S, Lt, ho = {}) {
    const lx = Lt.x ?? 0.5, a = Math.atan2(wy - ey, wx - ex), L_ = Math.hypot(wx - ex, wy - ey), nx = -Math.sin(a), ny = Math.cos(a), w0 = 58 * s, w1 = 34 * s;
    const P = [[ex + nx * w0, ey + ny * w0], [lerp(ex, wx, 0.3) + nx * w0 * 1.08, lerp(ey, wy, 0.3) + ny * w0 * 1.08], [wx + nx * w1, wy + ny * w1], [wx - nx * w1 * 0.9, wy - ny * w1 * 0.9], [lerp(ex, wx, 0.4) - nx * w0 * 0.92, lerp(ey, wy, 0.4) - ny * w0 * 0.92], [ex - nx * w0 * 0.95, ey - ny * w0 * 0.95]];
    smoothPath(ctx, P, true, 0.4); ctx.fillStyle = ttLimbG(ctx, ex, ey, wx, wy, w0, S.base, 0, lx); ctx.fill(); ctx.strokeStyle = col(S.dark, 0.5); ctx.lineWidth = 2.4; ctx.stroke();
    ctx.save(); smoothPath(ctx, P, true, 0.4); ctx.clip();
    ctx.strokeStyle = col(S.light, 0.35); ctx.lineWidth = 10 * s; ctx.beginPath(); ctx.moveTo(lerp(ex, wx, 0.1) + nx * w0 * 0.5, lerp(ey, wy, 0.1) + ny * w0 * 0.5); ctx.quadraticCurveTo(lerp(ex, wx, 0.4) + nx * w0 * 0.75, lerp(ey, wy, 0.4) + ny * w0 * 0.75, wx + nx * w1 * 0.4, wy + ny * w1 * 0.4); ctx.stroke();
    ctx.strokeStyle = col(S.dark, 0.25); ctx.lineWidth = 3 * s; ctx.beginPath(); ctx.moveTo(lerp(ex, wx, 0.15) - nx * w0 * 0.3, lerp(ey, wy, 0.15) - ny * w0 * 0.3); ctx.quadraticCurveTo(lerp(ex, wx, 0.6) - nx * w0 * 0.1, lerp(ey, wy, 0.6) - ny * w0 * 0.1, wx - nx * w1 * 0.2, wy - ny * w1 * 0.2); ctx.stroke();
    ctx.strokeStyle = col('#4a5a8a', 0.18); ctx.lineWidth = 3 * s; ctx.beginPath(); ctx.moveTo(lerp(ex, wx, 0.5) + nx * w0 * 0.2, lerp(ey, wy, 0.5) + ny * w0 * 0.2); ctx.quadraticCurveTo(lerp(ex, wx, 0.75) + nx * w0 * 0.05, lerp(ey, wy, 0.75), wx + nx * w1 * 0.1, wy + ny * w1 * 0.1); ctx.stroke();
    const r = rngFrom(4); for (let k = 0; k < 14; k++) { const u = r(), v = (r() - 0.5) * 1.4; ctx.fillStyle = `rgba(255,246,232,${0.25 + r() * 0.3})`; ellipse(ctx, lerp(ex, wx, u) + nx * w0 * v * (1 - u * 0.4), lerp(ey, wy, u) + ny * w0 * v * (1 - u * 0.4), 2 * s, 3 * s); ctx.fill(); }   // sweat
    ctx.restore();
    ttHand(ctx, wx + Math.cos(a) * 20 * s, wy + Math.sin(a) * 20 * s, (ho.hs ?? 0.9) * s, a + Math.PI / 2, ho.side ?? 1, S, Lt, Object.assign({ arm: false, back: true }, ho));
}
function hvArm(ctx, sx, sy, ex, ey, wx, wy, s, P, Lt, o = {}) {
    const S = P.skin, sc = o.sleeve, lx = Lt.x ?? 0.5, w0 = (o.w ?? 1) * 64 * s, w1 = (o.w ?? 1) * 56 * s;
    const limb = (ax, ay, bx, by, wa, wb, c) => { const a = Math.atan2(by - ay, bx - ax), nx = -Math.sin(a), ny = Math.cos(a);
        ctx.beginPath(); ctx.moveTo(ax + nx * wa, ay + ny * wa); ctx.lineTo(bx + nx * wb, by + ny * wb); ctx.arc(bx, by, wb, a + Math.PI / 2, a - Math.PI / 2, true); ctx.lineTo(ax - nx * wa, ay - ny * wa); ctx.arc(ax, ay, wa, a - Math.PI / 2, a + Math.PI / 2, true); ctx.closePath();
        ctx.fillStyle = lg(ctx, ax + nx * wa, ay + ny * wa, ax - nx * wa, ay - ny * wa, [[0, shade(c, o.soft ? 0.2 : 0.45)], [0.5 + lx * 0.25, c], [1, shade(c, o.soft ? 0.28 : 0.5)]]); ctx.fill(); ctx.strokeStyle = shadeA(c, 0.7, 0.55); ctx.lineWidth = 2.4; ctx.stroke(); };
    // upper arm (sleeve or skin)
    limb(sx, sy, ex, ey, w0, w1, sc ? sc.col : S.base);
    if (sc) { ctx.strokeStyle = shadeA(sc.col, 0.6, 0.35); ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(lerp(sx, ex, 0.4), lerp(sy, ey, 0.4)); ctx.quadraticCurveTo(lerp(sx, ex, 0.7) + 10, lerp(sy, ey, 0.7), ex, ey); ctx.stroke(); }
    // forearm + hand
    hvForearm(ctx, ex, ey, wx, wy, (o.w ?? 1) * s * 0.95, S, Lt, Object.assign({ hs: 0.95 * (o.hs ?? 1) }, o.hand || {}));
    if (sc && (sc.len ?? 0) > 0) { const k = sc.len, cx = lerp(ex, wx, k), cy = lerp(ey, wy, k); limb(ex, ey, cx, cy, w1 * 1.02, w1 * 0.86, sc.col);
        ctx.strokeStyle = shadeA(sc.col, 0.75, 0.7); ctx.lineWidth = 4; const a = Math.atan2(wy - ey, wx - ex), nx = -Math.sin(a), ny = Math.cos(a); ctx.beginPath(); ctx.moveTo(cx + nx * w1 * 0.86, cy + ny * w1 * 0.86); ctx.lineTo(cx - nx * w1 * 0.86, cy - ny * w1 * 0.86); ctx.stroke(); }
}
function hvShoulder(x, y, s, P, side, ex = {}) { const w = (P.female ? 300 : 340); return [x + side * w * s, y + (370 - (ex.shoulders || 0) * 34) * s]; }

// ---------------------------------------------------------------- life for every face (THE DANCING CATS)
// Every hvFace call (foreground or background) gets: a blink track unless the shot sets one, breathing (the bust
// rises a little, the shoulders with it), and a slow, never-repeating drift of the head (yaw / pitch / roll) and
// gaze, scaled down for characters a shot is directing precisely (ex.still = 0..1 damps it).
const _hvFace0 = hvFace;
hvFace = function (ctx, x, y, s, P, ex, Lt, t, o) {
    const e = Object.assign({}, ex || {}), sd = (P && P.seed) || 1, k = 1 - clamp(e.still || 0);
    if (e.blink === undefined) e.blink = hxBlink(t, sd, 2.6 + hash(sd) * 2.2);
    const br = Math.sin(t * TAU / (3.4 + hash(sd + 3) * 1.2) + sd);
    e.yaw = (e.yaw || 0) + k * fbm(t * 0.35, sd + 1) * 0.07; e.pitch = (e.pitch || 0) + k * (fbm(t * 0.3, sd + 2) * 0.04 + br * 0.008);
    e.roll = (e.roll || 0) + k * fbm(t * 0.25, sd + 4) * 0.025;
    e.lookX = (e.lookX || 0) + k * fbm(t * 0.5, sd + 5) * 0.06; e.lookY = (e.lookY || 0) + k * fbm(t * 0.45, sd + 6) * 0.04;
    e.breath = Math.max(e.breath || 0, 0.15 + 0.1 * br);
    // V3: nobody stares into the lens unless the shot asks for it (ex.camera): a near-zero gaze is turned aside,
    // to the side the head already leans, with small saccades (the eyes jump, hold, jump) instead of a fixed stare
    if (!e.camera && t >= 7.0 && Math.abs(e.lookX) < 0.18 && Math.abs(e.lookY) < 0.2 && Math.abs(e.yaw) < 0.15) {
        const sg = hash(sd + 11) < 0.5 ? -1 : 1; e.lookX += sg * (0.3 + 0.12 * hash(sd + 12)); e.yaw += sg * 0.1; e.lookY += 0.12 + 0.1 * hash(sd + 13); }
    const sc = Math.floor(t / (0.9 + hash(sd + 14) * 0.8)), su = smooth(clamp((t / (0.9 + hash(sd + 14) * 0.8) - sc) / 0.08));
    e.lookX += k * lerp(hash(sc * 1.7 + sd) - 0.5, hash((sc + 1) * 1.7 + sd) - 0.5, su) * 0.06 * (t >= 7.0 ? 1 : 0);
    // micro-expression: the brows and the corners of the mouth are never frozen
    if (t >= 7.0) { e.browUp = (e.browUp || 0) + k * fbm(t * 0.7, sd + 21) * 0.12; e.browIn = (e.browIn || 0) + k * Math.max(0, fbm(t * 0.5, sd + 22)) * 0.1;
        e.smile = (e.smile || 0) + k * fbm(t * 0.4, sd + 23) * 0.05; e.press = (e.press || 0) + k * Math.max(0, fbm(t * 0.6, sd + 24)) * 0.12; }
    // weight shift: the whole bust sways slowly from one foot to the other, the head counter-rolling a little
    const ws = t >= 7.0 ? Math.sin(t * TAU / (5 + hash(sd + 25) * 2.5) + sd) : 0; e.roll += k * ws * 0.02;
    return _hvFace0(ctx, x + k * (fbm(t * 0.3, sd + 7) * 4 + ws * 7) * s, y - br * 3.5 * s, s, P, e, Lt, t, o);
};

// a hand with a clothed forearm: ttHand plus a sleeve over the forearm from just behind the wrist (o.sleeve = colour)
function dcHand(ctx, x, y, s, rot, side, S, Lt, o = {}) {
    const al = o.armLen ?? 420; ttHand(ctx, x, y, s, rot, side, S, Lt, Object.assign({}, o, { armLen: al }));
    if (!o.sleeve) return; const c = o.sleeve, y0 = o.cuff ?? 140;
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s * side, s);
    ctx.fillStyle = lg(ctx, -70, 0, 70, 0, [[0, shadeA(c, 0.45, 1)], [0.55, c], [1, shadeA(c, 0.5, 1)]]); ctx.beginPath(); ctx.moveTo(-58, y0); ctx.quadraticCurveTo(0, y0 - 14, 58, y0); ctx.lineTo(76, al + 300); ctx.lineTo(-76, al + 300); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = shadeA(c, 0.7, 0.6); ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(-58, y0); ctx.quadraticCurveTo(0, y0 - 14, 58, y0); ctx.stroke();
    ctx.strokeStyle = shadeA(c, 0.6, 0.3); ctx.lineWidth = 3; for (const k of [-0.4, 0.3]) { ctx.beginPath(); ctx.moveTo(k * 60, y0 + 60); ctx.quadraticCurveTo(k * 80 + 10, y0 + 200, k * 70, al + 200); ctx.stroke(); }
    ctx.restore();
}
