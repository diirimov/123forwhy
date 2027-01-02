// ============================================================================
// MALARIA V2 · the edit. V1's shots from 15.0 s on are taken out of the list (V1S keeps them by their file name and order); V2 puts them back shortened, in another order, cut against the new scenes
// ============================================================================
'use strict';
const V1S = SH.splice(0).sort((a, b) => a.a - b.a); for (const s of V1S) if (s.a < bt(26) - 0.01) SH.push(s);
const V1at = t => V1S.find(s => t >= s.a - 1e-6 && t < s.b - 1e-6);
// play [q0, q1] of V1 between a and b; map: optional keys [[t, v1 time], ...]
const v1 = (a, b, q0, q1, o = {}) => { const S = V1at(q0 + 1e-4), K = o.keys; sh(a, b, (ctx, t) => { const q = K ? peGlide(t, K) : lerp(q0, q1, (t - a) / (b - a)); if (o.pre) o.pre(ctx, t); S.fn(ctx, q, q - S.a, S); if (o.post) o.post(ctx, t, q); }, Object.assign({}, S.o, o.o || {})); };
