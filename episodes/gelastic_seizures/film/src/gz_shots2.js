// GELASTIC SEIZURES · shots 15-60 s.
'use strict';
const DAY = { grade: 'rgba(255,226,170,0.10)', vig: 0.72 };
const eIO = (u, a, b) => lerp(a, b, smooth(clamp(u)));
// A: classroom
shot(gb(44), gb(47), (ctx, u, t) => { const k = u / gb(3), h = hand(t, 4); classroom(ctx, t, { x: lerp(-26, 10, k) + h.x, y: lerp(-40, -26, k) + h.y, z: lerp(1.0, 1.08, k), r: 0 }); }, { post: DAY });
shot(gb(47), gb(49), (ctx, u, t) => { const k = u / gb(2), h = hand(t, 5); classroom(ctx, t, { x: h.x, y: lerp(-120, -132, k) + h.y, z: lerp(1.9, 2.05, k), r: -0.008 }); }, { post: DAY });
shot(gb(49), gb(50), (ctx, u, t) => { const k = u / gb(1), h = hand(t, 4); classroom(ctx, t, { x: 4 + h.x, y: -60 + h.y, z: lerp(1.24, 1.32, easeOut(k, 2)), r: 0.01 }); }, { post: DAY });
// C: bus
shot(gb(55), gb(57), (ctx, u, t) => { const k = u / gb(2); bus(ctx, t, { x: lerp(-14, 10, k), y: 20, z: lerp(1.0, 1.08, k) }); }, { post: DAY });
shot(gb(57), gb(59), (ctx, u, t) => { const k = u / gb(2); bus(ctx, t, { x: 0, y: -40, z: lerp(1.3, 1.42, k), r: 0.01 }); }, { post: DAY });
shot(gb(59), gb(61), (ctx, u, t) => { const k = u / gb(2); bus(ctx, t, { x: 0, y: -70, z: lerp(2.2, 2.45, k), r: -0.012 }, { blur: 8 }); }, { post: DAY });
// they notice: his hands; her face; his eyes; the whole table, still, and only he is laughing
const DUSK = { grade: 'rgba(70,66,130,0.20)', vig: 1 };
shot(gb(34), gb(37), (ctx, u, t) => { const k = u / gb(3), h = hand(t, 3); dinner(ctx, t, { x: lerp(-150, 146, smooth(clamp((k - 0.32) / 0.34))) + h.x, y: lerp(160, 170, k) + h.y, z: lerp(4.0, 4.5, k), r: lerp(-0.02, 0.02, k) }, { fg: false, dim: 0.3 }); gsClose(ctx, t, 0.6); }, { post: DUSK });
shot(gb(37), gb(39), (ctx, u, t) => { const k = u / gb(2), h = hand(t, 3); dinner(ctx, t, { x: lerp(316, 306, k) + h.x, y: lerp(-150, -156, k) + h.y, z: lerp(3.0, 3.25, k), r: 0.01 }, { fg: false, dim: 0.4, blur: true }); gsClose(ctx, t, 0.6); }, { post: DUSK });
shot(gb(39), gb(42), (ctx, u, t) => { const k = smooth(u / gb(3)), h = hand(t, 6); portrait(ctx, t, { x: lerp(532, 520, k) + h.x, eye: lerp(760, 790, k) + h.y, s: lerp(4.2, 5.0, k), cam: { x: 70, y: -200, z: 2.3 } }); gsClose(ctx, t, 1); }, { post: { grade: 'rgba(60,60,130,0.22)', vig: 1 } });
shot(gb(42), gb(44), (ctx, u, t) => { const k = smooth(u / gb(2)), h = hand(t, 4); dinner(ctx, t, { x: lerp(20, 34, k) + h.x, y: lerp(-10, -26, k) + h.y, z: lerp(1.16, 1.27, k), r: -0.006 }, { fg: false, dim: 0.6 }); gsClose(ctx, t, 0.6); }, { post: DUSK });
// ending
shot(gb(122), gb(127), (ctx, u, t) => { const k = smooth(u / gb(5)), h = hand(t, 4); dinner(ctx, t, { x: lerp(-10, 14, k) + h.x, y: lerp(-14, -8, k) + h.y, z: lerp(1.08, 1.2, k), r: 0 }); }, { post: { grade: 'rgba(255,160,84,0.12)', vig: 0.8 } });
shot(gb(127), gb(130), (ctx, u, t) => { const k = smooth(u / gb(3)), h = hand(t, 4); dinner(ctx, t, { x: lerp(150, 162, k) + h.x, y: lerp(-34, -26, k) + h.y, z: lerp(1.62, 1.76, k), r: 0 }, { fg: false }); }, { post: { grade: 'rgba(255,160,84,0.12)', vig: 0.85 } });
shot(gb(130), gb(132), (ctx, u, t) => { const k = smooth(u / gb(2)), h = hand(t, 3); dinner(ctx, t, { x: lerp(190, 182, k) + h.x, y: lerp(146, 140, k) + h.y, z: lerp(3.7, 4.0, k), r: 0 }, { fg: false }); }, { post: { grade: 'rgba(255,160,84,0.12)', vig: 0.95 } });
shot(gb(132), 60.001, (ctx, u, t) => { const k = smooth(clamp(u / 1.72)), T = t - 60, h = { x: hand(T, 7).x, y: hand(T, 7).y }; portrait(ctx, t, { x: lerp(500, 536, k) + h.x, eye: lerp(660, 690, k) + h.y, s: lerp(2.62, 2.88, k), cam: { x: lerp(74, 60, k), y: -230, z: lerp(2.2, 2.3, k) } }); gsClose(ctx, t, lerp(0.1, 0.25, k)); }, { post: { grade: 'rgba(255,150,80,0.08)', vig: 0.95 } });
// B: breakfast
shot(gb(50), gb(53), (ctx, u, t) => { const k = u / gb(3), h = hand(t, 4); kitchen(ctx, t, { x: lerp(24, 0, k) + h.x, y: lerp(-10, -22, k) + h.y, z: lerp(1.06, 1.16, k), r: 0 }); }, { post: { grade: 'rgba(255,220,150,0.12)', vig: 0.7 } });
shot(gb(53), gb(55), (ctx, u, t) => { const k = u / gb(2), h = hand(t, 5); kitchen(ctx, t, { x: lerp(24, 30, k) + h.x, y: lerp(50, 24, smooth(k)) + h.y, z: lerp(1.72, 1.8, k), r: 0.012 }); }, { post: { grade: 'rgba(255,220,150,0.12)', vig: 0.75 } });
