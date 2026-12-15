// ============================================================================
// ALZHEIMER'S V2 · ACTING. Expression tracks with overlapping action, for every face that acts in a shot.
// A track is a list of keys [t, ex] (absolute film time); each key inherits the previous key's channels, so a key only
// names what changes. Channels are grouped, and each group runs on its own clock:
//   eyes lead (they find the target first), brows a beat after the eyes, the mouth after the brows, the head last
//   (it follows the eyes and settles with a small overshoot). Asymmetry (browAsym, openL/openR, asym) is ordinary
//   channels. Blinks, saccades and breathing come from the face's life layer (tt_face.js) unless a key sets blink.
// azBlinkAt(t, t0) adds a deliberate blink (a thought, a look shift) on top.
// ============================================================================
'use strict';
const AZ_ACT_G = {
    eyes: ['lookX', 'lookY', 'open', 'openL', 'openR', 'squint', 'wide'],
    brows: ['browIn', 'browUp', 'browDown', 'browAsym', 'browKick'],
    mouth: ['smile', 'cheek', 'jaw', 'press', 'asym', 'lip', 'frown', 'lift'],
    head: ['yaw', 'pitch', 'roll'],
};
const AZ_ACT_OFF = { eyes: -0.07, brows: -0.02, mouth: 0.05, head: 0.1, other: 0 };
function azActGroup(k) { for (const g in AZ_ACT_G) if (AZ_ACT_G[g].includes(k)) return g; return 'other'; }
// full channel sets per key (inheritance), cached on the track
function azActFull(keys) {
    if (keys._full) return keys._full; let cur = {}; const out = keys.map(([t, ex, o]) => { cur = Object.assign({}, cur, ex); return [t, cur, o || {}]; });
    return (keys._full = out);
}
function azAct(keys, t, o = {}) {
    const K = azActFull(keys), off = Object.assign({}, AZ_ACT_OFF, o.off || {}), names = new Set(); K.forEach(k => Object.keys(k[1]).forEach(n => names.add(n)));
    const ex = {};
    for (const n of names) {
        const g = azActGroup(n), tt = t - off[g];
        let i = 0; while (i < K.length - 1 && tt >= K[i + 1][0]) i++;
        const A = K[i], B = K[i + 1], va = A[1][n] ?? TT_EX0[n] ?? 0;
        if (!B || tt <= A[0]) { ex[n] = tt < K[0][0] ? (K[0][1][n] ?? TT_EX0[n] ?? 0) : va; continue; }
        const vb = B[1][n] ?? TT_EX0[n] ?? 0; if (typeof va !== 'number' || typeof vb !== 'number') { ex[n] = tt - A[0] > (B[0] - A[0]) / 2 ? vb : va; continue; }
        const u = clamp((tt - A[0]) / (B[0] - A[0])), sh = B[2].shape || (g === 'head' ? 'settle' : 'ease');
        const w = sh === 'settle' ? azSettle(u) : sh === 'snap' ? easeOut(u, 3) : sh === 'slow' ? easeInOut(u, 3) : easeInOut(u, 2);
        ex[n] = lerp(va, vb, w);
    }
    return ex;
}
// ease with a small overshoot and settle (heads, hands)
function azSettle(u) { if (u <= 0) return 0; if (u >= 1) return 1; const e = easeInOut(clamp(u / 0.78), 2); const tail = clamp((u - 0.6) / 0.4); return e + 0.045 * Math.sin(tail * Math.PI) * (u > 0.6 ? 1 : 0); }
// a deliberate blink centred at t0 (0.16 s), returns 0..1
function azBlinkAt(t, t0, d = 0.16) { const u = (t - t0) / d + 0.5; return u <= 0 || u >= 1 ? 0 : Math.sin(u * Math.PI); }
// the life blink is replaced when a shot drives its own blinks: max of both
function azWithBlink(ex, t, list, P) { const b = Math.max(0, ...list.map(t0 => azBlinkAt(t, t0))); if (b > 0) ex.blink = b; return ex; }
// ---------------------------------------------------------------- ageing: one face between two personas
// numeric face/body fields are interpolated, skin colours mixed; everything else (hair, garment, colours of the clothes)
// comes from `base`, so two renders (young hair + dress, Mom's hair + cardigan) share exactly the same face
const AZ_P_DEF = { age: 0, smooth: 0, lidHood: 0, eyeBag: 0, neck: 1, lipT: 1, w: 1, jawW: 1, chin: 1, eyeS: 1, noseW: 1, noseLong: 0, browW: 1, eyeTilt: 0, lashW: 4.2, bodyW: 1, browK: 1, mouthK: 1, lipLine: 0.72, earS: 1, eyeH: 1, gaunt: 0, grey: 0 };
function azLerpP(A, B, u, base) {
    const o = Object.assign({}, base);
    for (const k of new Set([...Object.keys(A), ...Object.keys(B)])) { const a = A[k] ?? AZ_P_DEF[k], b = B[k] ?? AZ_P_DEF[k]; if (typeof a === 'number' && typeof b === 'number' && k !== 'seed') o[k] = lerp(a, b, u); }
    o.skin = {}; for (const k of Object.keys(A.skin)) o.skin[k] = ttHex(mix(A.skin[k], B.skin[k] || A.skin[k], u));
    o.seed = A.seed; return o;
}
function azLerpLt(A, B, u) { const o = {}; for (const k of new Set([...Object.keys(A), ...Object.keys(B)])) { const a = A[k], b = B[k] ?? a; o[k] = typeof a === 'number' ? lerp(a, b ?? a, u) : typeof a === 'string' && a[0] === '#' ? ttHex(mix(a, b, u)) : (u < 0.5 ? a : b); } return o; }
// a linear crossfade of two layers (premultiplied, so where both are opaque the result stays opaque)
function azXfade(ctx, key, u, drawA, drawB) {
    if (u <= 0.002) { drawA(ctx); return; } if (u >= 0.998) { drawB(ctx); return; }
    const cA = pooled(key + 'A', W, H), cB = pooled(key + 'B', W, H), xa = cA.getContext('2d'), xb = cB.getContext('2d');
    xa.setTransform(ctx.getTransform()); xb.setTransform(ctx.getTransform()); drawA(xa); drawB(xb);
    const cL = pooled(key + 'L', W, H), xl = cL.getContext('2d'); xl.globalCompositeOperation = 'lighter'; xl.globalAlpha = 1 - u; xl.drawImage(cA, 0, 0); xl.globalAlpha = u; xl.drawImage(cB, 0, 0);
    ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.drawImage(cL, 0, 0); ctx.restore();
}
