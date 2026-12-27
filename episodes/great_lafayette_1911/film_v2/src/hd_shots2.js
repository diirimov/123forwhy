// ============================================================================
// THE GREAT LAFAYETTE · painter hd: H1 the rings, remembered; H2 the same hand, without them
// ============================================================================
'use strict';
const HDHT = 46.591;                                                       // the match cut: from here on the hand does not move any more
sh(bt(101), bt(102.5), (ctx, t, u, S) => { const b1 = bt(101), b2 = bt(101) + 0.366; hdRingBg(ctx, t, 1, 0);
    hdMotes(ctx, t, 70, {}); const k = q => 0.10 + 0.62 * hitEnv(t, [q + 0.02], 0.13); hdHandAt(ctx, t, { rings: 1, light: 'stage', spark: [k(b1), k(b2)], key: 'hdH1' });
}, { vig: 0.5, grade: 'stage', grain: 0.06 });
sh(bt(102.5), bt(105), (ctx, t, u, S) => { const d = u / (bt(105) - bt(102.5)), z = 1 + 0.030 * smooth(d); ctx.save(); ctx.translate(470, 640); ctx.scale(z, z); ctx.translate(-470, -640); hdBed(ctx, t, {}); hdHandAt(ctx, t, { still: HDHT, rings: 0, light: 'cold', soot: 1, ash: 0.8, burnt: 1, shadow: 1, key: 'hdH2' }); ctx.restore();
    hdMotes(ctx, t, 60, { c: '#dfe8f4', a: 0.8 });
}, { vig: 0.5, grade: 'cold', grain: 0.065 });
