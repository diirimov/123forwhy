// ============================================================================
// SLEEP PARALYSIS · V4 · the approved film re-timed to 3:33 AM (132 BPM, 33 bars = 60.000 s). No drawing code is changed.
// Every shot is still written in the old beats (136 BPM). KNOTS says which old beat falls on which new beat:
//   one beat is trimmed at a cut (15-16); three shots run one beat shorter (16-22, 22-27, 30-36); after that every beat keeps its place in the bar.
// ============================================================================
'use strict';
const NB = 60 / 132, KNOTS = [[0, 0], [15, 15], [16, 15], [22, 20], [27, 24], [30, 27], [36, 32], [136, 132]];
const LEAD = .012;                                                    // cuts sit 12 ms before the beat in both films
function knot(v, a, b) { for (let i = 1; i < KNOTS.length; i++) if (v <= KNOTS[i][a] || i === KNOTS.length - 1) { const p = KNOTS[i - 1], q = KNOTS[i]; return p[b] + (v - p[a]) * (q[b] - p[b]) / (q[a] - p[a]); } }
const oldT = t => t <= 0 ? 0 : t >= 60 ? 60 : clamp(knot((t + LEAD) / NB, 1, 0) * BEAT - LEAD, 0, 60);     // film time -> time in the shots' own clock
const newT = t => knot((t + LEAD) / BEAT, 0, 1) * NB - LEAD;
for (const c of CAPS) { c.t0 = Math.max(.1, newT(c.t0)); c.t1 = Math.min(60, newT(c.t1)); }
CAPS[1].t0 = 1.22;                                                    // his second phrase starts at 1.20 s: the narration does not move
window.renderFrame = tn => { const t = oldT(tn), s = SHOTS.find(q => t >= q.a - 1e-6 && t < q.b - 1e-6) || SHOTS[SHOTS.length - 1]; sctx.setTransform(1, 0, 0, 1, 0, 0); sctx.globalAlpha = 1; sctx.globalCompositeOperation = 'source-over'; sctx.filter = 'none'; sctx.fillStyle = '#0a0e22'; sctx.fillRect(0, 0, W, H); sctx.save(); s.fn(sctx, t - s.a, t, s.b - s.a); sctx.restore();
    post(sctx, tn, { grade: 'rgba(60,92,190,0.20)', vig: .5, grain: .07 }); spTitle(sctx, t); for (const c of CAPS) drawCaption(sctx, tn, c); };
