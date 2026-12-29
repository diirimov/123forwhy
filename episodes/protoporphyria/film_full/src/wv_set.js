// ============================================================================
// PROTOPORPHYRIA V2 · the square at sunrise: the market town of LEPROSY (lib/mk_set.js), an hour before the crowd. His house stands in the middle of the far row, every shutter closed
// ============================================================================
'use strict';
function wvInit() { wxInitTown(); wxInitLane(); MKBACK[2] = [5, 60, 1.0, 0]; MKST[1].x = -120; MKST[4].x = 318; WX.onB = mkBlur(MK.hang.onions, 3, 0.6); WX.hbB = mkBlur(MK.hang.herb, 3, 0.6); }
// the night that still lies in the square: above the edge the sun, below it blue. y(x) in screen
function wvNight(ctx, E, k) { const S = pooled('wvN', W >> 2, H >> 2), q = S.getContext('2d'); q.save(); q.scale(0.25, 0.25); q.filter = 'blur(9px)'; poly(q, [[-200, E(-200)], [W + 200, E(W + 200)], [W + 200, H + 300], [-200, H + 300]]); q.fillStyle = `rgba(92,88,150,${k})`; q.fill(); q.filter = 'none'; q.restore(); ctx.save(); ctx.globalCompositeOperation = 'multiply'; ctx.imageSmoothingQuality = 'high'; ctx.drawImage(S, 0, 0, W >> 2, H >> 2, 0, 0, W, H); ctx.restore(); }
