// GELASTIC SEIZURES · shots 15-60 s.
'use strict';
const DAY = { grade: 'rgba(255,226,170,0.10)', vig: 0.72 };
const eIO = (u, a, b) => lerp(a, b, smooth(clamp(u)));
// A: classroom
shot(gb(44), gb(47), (ctx, u, t) => { const k = u / gb(3), h = hand(t, 4); classroom(ctx, t, { x: lerp(-26, 14, k) + h.x, y: lerp(-70, -40, k) + h.y, z: lerp(1.0, 1.1, k), r: 0 }); }, { post: DAY });
shot(gb(47), gb(50), (ctx, u, t) => { const k = u / gb(3), h = hand(t, 5); classroom(ctx, t, { x: h.x, y: lerp(-130, -150, k) + h.y, z: lerp(1.9, 2.1, k), r: 0 }); }, { post: DAY });
// C: bus
shot(gb(55), gb(57), (ctx, u, t) => { const k = u / gb(2); bus(ctx, t, { x: lerp(-14, 10, k), y: -40, z: lerp(1.0, 1.08, k) }); }, { post: DAY });
shot(gb(57), gb(59), (ctx, u, t) => { const k = u / gb(2); bus(ctx, t, { x: 0, y: -90, z: lerp(1.3, 1.42, k), r: 0.01 }); }, { post: DAY });
shot(gb(59), gb(61), (ctx, u, t) => { const k = u / gb(2); bus(ctx, t, { x: 0, y: -165, z: lerp(2.3, 2.6, k), r: -0.012 }, { blur: 8 }); }, { post: DAY });
