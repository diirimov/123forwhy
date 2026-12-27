// ============================================================================
// THE GREAT LAFAYETTE · painter hd, full film: THE HAND of the ring close-up as a function, and the linen it lies on.
//
//   hdHandAt(ctx, t, o)  the hand of S12, back of the hand to us, fingers up, black sleeve and white cuff below. Without o: exactly the last position of S12
//                        (13.95-14.09: open, both rings), so every call without x/y/size is a match cut to it. Draws the hand only, over what you have painted.
//     o.rings   1 (default) the two diamond rings | 0 bare | [1, 0] only the middle finger
//     o.spark   0..1 or [k1, k2]: how much each stone flashes (drawn after the light; the stones stay readable)
//     o.light   'stage' (default) | 'cold' | 'dawn' | 'murk' | 'bulbs' | 'fire' | an object from LIGHT.xxx(t, {...}) | 0 = no light at all (you put it into your own litLayer)
//     o.pose    'fan' (default: open, calm) | 'lie' (heavy, fingers a little bent, for the hand that lies) | 'hang' 'ready' 'press' 'snap' 'hold' | any pose object {c, sp, ab, th | tip..}
//     o.cover   0 (default) .. 1: a linen sheet lies over the hand from the fingertips down. 0.3 fingertips hidden, 0.55 all fingers hidden (no ring can be seen), 0.8 down to the wrist. o.lift 0..1 its edge is raised by somebody (shadow under it grows)
//     o.soot    0..1 soot in the creases, under the nails, on the cuff (no wounds, ever)      o.ash 0..1 fine ash lies on hand and cuff
//     o.x o.y   the wrist on the screen, o.size px from wrist to the tip of the middle finger (S12: 960), o.ang direction of the fingers (-PI/2 = up), o.roll o.pitch o.side (1 right hand, -1 left)
//     o.cuff    1 (default) cuff and sleeve | 0 none            o.bend angle of the sleeve against the hand     o.burnt 0..1 the edge of the sleeve is singed
//     o.shadow  0..1 a flat shadow under the hand (it lies on something)                          o.key: give every hand in the same frame its own key
//     -> { r1, r2 (the stones: x, y, r), T (hand frame -> screen), H }
//   hdBed(ctx, t, o)     the linen the hand lies on, seen from above, cold light from the upper left. o: { x, y px drift, z zoom, light 'cold' | 'dawn' }
//   hdHandH(t)           the geometry { x, y, size, ang, roll, pitch, side, pose } of that last position
// ============================================================================
'use strict';
function hdHandH(t = 14.07) { return { x: 616 + 5 * Math.sin(t * 1.1), y: 1244 + 4 * Math.sin(t * 0.9 + 1), size: 960, ang: -Math.PI / 2 - 0.19 + 0.012 * Math.sin(t * 1.3), roll: 0.31, pitch: 0.25, side: 1, pose: 'fan' }; }
HDHP.lie = { c: [[0.10, 0.24], [0.16, 0.30], [0.26, 0.36], [0.30, 0.42]], sp: 0.06, ab: [0.09, 0.05, -0.05, -0.11], tip: [0.500, 0.330, -0.120], dd: [0.88, 0.42, 0.02], pole: [-0.2, 1, 0.2], tn: [-0.3, 0.45, 0.85] };
function hdHandAt(ctx, t, o = {}) { const H = Object.assign(hdHandH(o.still ? 14.07 : t), { pose: o.pose || 'fan' }); for (const k of ['x', 'y', 'size', 'ang', 'roll', 'pitch', 'side']) if (o[k] !== undefined) H[k] = o[k]; const key = o.key || 'hdAt', rg_ = o.rings ?? 1, sp = o.spark || 0, L = o.light === undefined ? 'stage' : o.light; let R = null;
    const draw = c => { if (o.shadow) { const a = pooled(key + 's', W, H_), x = a.getContext('2d'); hdBig(x, H, { key: key + 'b', rings: 0, split: 1, thumbTop: 1 }); x.globalCompositeOperation = 'source-in'; x.fillStyle = `rgba(16,16,34,${0.5 * o.shadow})`; x.fillRect(0, 0, W, H_); c.drawImage(a, 0.020 * H.size, 0.028 * H.size); }
        R = hdBig(c, H, { key: key + 'b', rings: rg_, big: 1.04, thumbTop: 1, split: 1, wrist: -0.16, soot: o.soot || 0 }); if (o.cuff !== 0) hdArm(c, H.x + 10 * H.size / 960, H.y + 6 * H.size / 960, H.ang + (o.bend ?? 0.13), H.size, { lx: -0.5 }); };
    const LL = typeof L === 'object' ? L : !L ? null : L === 'stage' ? Object.assign(LIGHT.stage(t, { mul: '#9c8490' }), { warm: [[400, 560, 1150, '#fff4dc', 1], [660, 1360, 760, '#fff0da', 0.75]] }) : LIGHT[L](t, L === 'cold' ? { mul: '#7c879c', x: 380, y: 600, r: 1150 } : {});
    if (LL) litLayer(ctx, draw, LL); else draw(ctx); if (rg_ && R) hdSpark(ctx, R, sp, t); return { r1: R.r1, r2: R.r2, T: R.T, H }; }
function hdBed(ctx, t, o = {}) { ctx.fillStyle = lg(ctx, 0, 0, W, H_, [[0, '#d6dde6'], [1, '#8a96aa']]); ctx.fillRect(0, 0, W, H_); }
