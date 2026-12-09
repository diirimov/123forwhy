// ============================================================================
// THE DANCING CATS · V3 · environmental life laid over the stillest shots (drawn after the shot, before the grade):
// steam off the rice and the soup, dust in the window light, the lamp's breathing, smoke from the lantern wicks.
// Nothing here moves the camera or the characters: it only keeps the air of each room alive.
// ============================================================================
'use strict';
function dcSteam(ctx, t, x, y, s = 1, seed = 1, a = 0.16) { ctx.save(); ctx.globalCompositeOperation = 'screen'; ttSmoke(ctx, t * 1.6, x, y, '#fff2e0', a, seed, 7, 70 * s, 0.35 * s); ctx.restore(); }
function dcDust(ctx, t, x, y, w, h, n, c, a, seed) { ctx.save(); ctx.globalCompositeOperation = 'screen'; ttMotes(ctx, t, x, y, w, h, n, c, a, seed); ctx.restore(); }
function dcLampBreath(ctx, t, x, y, r, c = '#ffb860', k = 0.06) { const f = 0.5 + 0.5 * Math.sin(t * 7.3) * Math.sin(t * 2.9 + 1); glow(ctx, x, y, r, c, k * (0.6 + 0.8 * f)); }
const DC_ENV = {
    'F2 the catch': (ctx, t) => { dcDust(ctx, t, 0, 900, W, 900, 30, '#fff4dc', 0.35, 31); },
    'D1 supper': (ctx, t) => { dcSteam(ctx, t, 270, 1440, 0.9, 2); dcSteam(ctx, t, 790, 1430, 0.9, 3); dcSteam(ctx, t, 540, 1380, 0.8, 4); dcLampBreath(ctx, t, 560, 260, 500); dcDust(ctx, t, 300, 200, 500, 700, 26, '#ffd9a0', 0.4, 5); },
    'D2 chopsticks': (ctx, t) => { dcSteam(ctx, t, 330, 1500, 1, 6); dcSteam(ctx, t, 820, 1490, 1, 7); dcLampBreath(ctx, t, 560, 200, 500); },
    'D3 the bowl': (ctx, t) => { dcSteam(ctx, t, 540, 1080, 1.4, 8, 0.2); dcLampBreath(ctx, t, 700, 180, 600); dcDust(ctx, t, 300, 0, 700, 900, 30, '#ffd9a0', 0.35, 9); },
    'D4 the word': (ctx, t) => { dcDust(ctx, t, 0, 200, W, 1000, 30, '#fff4dc', 0.3, 10); },
    'H1 the ward': (ctx, t) => { dcDust(ctx, t, 0, 0, 700, 1300, 60, '#fff6e4', 0.45, 11); },
    'H2 finger test': (ctx, t) => { dcDust(ctx, t, 0, 0, 800, 1200, 50, '#fff6e4', 0.4, 12); },
    'H3 the window': (ctx, t) => { dcDust(ctx, t, 100, 250, 880, 1250, 40, '#fff6e4', 0.4, 13); },
    'H4 the cage': (ctx, t) => { dcDust(ctx, t, 0, 0, W, 1400, 50, '#f0f4f6', 0.4, 14); },
    'I3 the father': (ctx, t) => { dcDust(ctx, t, 300, 0, 780, 1000, 30, '#f0f4f6', 0.3, 15); },
    'I4 unborn': (ctx, t) => { dcLampBreath(ctx, t, 300, 200, 500); dcDust(ctx, t, 0, 100, 700, 900, 30, '#ffd9a0', 0.35, 16); ctx.save(); ctx.globalCompositeOperation = 'screen'; ttSmoke(ctx, t, 150, 900, '#d8c8b0', 0.1, 17, 6, 200, 0.6); ctx.restore(); },
    'I1 lane': (ctx, t) => { for (const [x, y] of [[260, 700], [820, 700]]) { ctx.save(); ctx.globalCompositeOperation = 'screen'; ttSmoke(ctx, t, x, y, '#ffb070', 0.06, x, 5, 120, 0.5); ctx.restore(); } },
    'C2 1968': (ctx, t) => { dcDust(ctx, t, 100, 200, 880, 1200, 40, '#ffd9a0', 0.35, 18); dcLampBreath(ctx, t, 520, 600, 700); },
    'C6 dusk': (ctx, t) => { dcDust(ctx, t, 0, 400, W, 1200, 40, '#ffc890', 0.4, 19); },
};
