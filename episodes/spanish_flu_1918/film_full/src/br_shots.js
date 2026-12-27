// ============================================================================
// THE SPANISH FLU · S16 THE EMPTY MIRROR (bt 127-136): the bedroom of the opening, nobody. One slow glide past the empty chair to the very framing of frame 0
// ============================================================================
'use strict';
const brArr = 59.56, brGo = t => { const u = clamp((t - bt(127)) / (brArr - bt(127))); return 0.86 * smooth(u) + 0.14 * (1 - (1 - u) ** 2.4); };
const brCamEnd = t => { const p = brGo(t), D = BE.D1 * Math.exp(Math.log(235 / BE.D1) * (1 - p)); return { D, Cx: lerp(-3, 2.08, p), lx: -62 * (1 - p), hy: lerp(690, 800, smooth(p * 1.15)), q: p }; };
sh(bt(127), bt(136) + 0.05, (ctx, t) => brAfter(ctx, t, brCamEnd(t)), { vig: 0.34, grade: 'room', grain: 0.055 });
