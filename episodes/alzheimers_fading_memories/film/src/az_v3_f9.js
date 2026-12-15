// ============================================================================
// ALZHEIMER'S V3 · the music box shots, revised.
//   S1  0.000  (and its replay F10a, 44.308) the box stays put on the table: the camera keeps one bearing and only
//              dollies in toward the dancers (V2 swung round the box, so the box seemed to turn with the dancers)
//   F9b 41.769 her hand comes in and takes hold of the winding key: thumb on one face of the bow, the side of her
//              curled forefinger on the other
//   F9c 42.692 she winds it: half a turn per beat, the hand turning WITH the key (the same 3D contact every frame), letting
//              go, swinging back, taking hold again; the box does not move
// ============================================================================
'use strict';
Object.assign(AZ_S1C[0], { az: -0.42, el: 0.42 }); Object.assign(AZ_S1C[1], { az: -0.42, el: 0.4 }); Object.assign(AZ_S1C[2], { az: -0.42, el: 0.26 });
window.AZ_PHD = 0.12;   // AZ_PHI0 was set for the V2 bearing (-0.3): the couple still faces the lens at the match
// ---------------------------------------------------------------- the winding: strokes on the beat
// returns { key: the key's angle, hand: the hand's angle, open 0..1, back (cm along the shaft) }
const AZ3_KEY0 = 1.35;   // the key's angle when she first takes hold
function azWind(t) {
    const t0 = AZ_F9_C, D = BM.beat;
    if (t < t0) return { key: AZ3_KEY0, hand: AZ3_KEY0, open: 0, back: 0, n: 0 };
    const s = (t - t0) / D, n = Math.floor(s), f = s - n;
    const tw = 0.6;   // the turn takes 60% of the beat, then let go / swing back / take hold
    const key = AZ3_KEY0 + Math.PI * (n + easeInOut(clamp(f / tw), 2.2));   // clockwise seen from the key's end
    let hand = key, open = 0, back = 0;
    if (f > tw) { const g = (f - tw) / (1 - tw);
        open = g < 0.2 ? easeOut(g / 0.2, 2) : g > 0.8 ? 1 - easeIn((g - 0.8) / 0.2, 2) : 1;
        back = 2.6 * (g < 0.3 ? easeOut(g / 0.3, 2) : g > 0.75 ? 1 - easeInOut((g - 0.75) / 0.25, 2) : 1);
        hand = key - Math.PI * easeInOut(clamp((g - 0.22) / 0.56), 2); }
    return { key, hand, open, back, n };
}
// her right hand: elbow fixed off to the front right; the hand frame laid on the key's frame at the hand's angle
const AZ3_ELBOW = [AZB.W / 2 + 40, -4, 16];
function azF9Hand(V, KF, w, extra = {}) {
    const H = azh3Pinch(w.open), off = { x: w.back + (extra.x || 0), n: -0.35 * w.open + (extra.n || 0), ang: w.hand - w.key };
    return { far: (c, VV) => azh3Draw(c, { V: VV, H, KF, off, layer: 'far', elbow: AZ3_ELBOW, blur: extra.blur }), near: (c, VV) => azh3Draw(c, { V: VV, H, KF, off, layer: 'near', elbow: AZ3_ELBOW, blur: extra.blur }) };
}
// replace the V2 F9b / F9c
for (const nm of ['F9b the music box', 'F9c she winds it']) { const i = SHOTS.findIndex(z => z.name === nm); if (i >= 0) SHOTS.splice(i, 1); }
// ---------------------------------------------------------------- F9c · she winds it
shot(AZ_F9_C, AZ_F9_END, (ctx, lt, t) => {
    const B = AZB, ky = B.y0 + B.H * 0.42, w = azWind(t), C = window.F9C3 || {};
    const o = Object.assign(azBoxCam({ s: C.s ?? 44, az: C.az ?? -0.95, el: C.el ?? 0.3, f: C.f ?? 120, look: [B.W / 2 + 2.6, ky, 0.6], tx: C.tx ?? 430, ty: C.ty ?? 900 }), { t, lid: 0, rise: 0, phi: 0, key: w.key, glow: 0 });
    const V = azbView(o);
    azRoomPlane(ctx, V, t, 'f9croom3', 16, { room: { photos: true } });
    azWoodTable(ctx, V, { lamp: 1 });
    o.keyHand = azF9Hand(V, azb3KeyF(w.key), w);
    azMusicBox2(ctx, o);
    const kp = V.P([B.W / 2 + 2.6, ky, 0.6]);
    glow(ctx, kp[0], kp[1], 300, '#ffd890', 0.1 + 0.08 * pls([43.85, 44.08], t, 0.1));
}, { post: { grade: 'rgba(200,150,110,0.22)', vig: 0.82, bloom: 0.1, grain: 0.07 }, name: 'F9c she winds it' });
