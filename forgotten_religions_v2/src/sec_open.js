// ============================================================================
// OPENING (bars 0-1, 0-3.75 s): no black frame, no panels. Three full-screen glimpses on the hook,
// under the only narration of the film: "Three ancient religions, almost lost to history."
//   0.00  a vast crowd dancing before the Great Mother (impact + crash)
//   1.17  a Roman pulls back a curtain in a secret underground sanctuary
//   2.34  Light and Darkness collide
// Each glimpse borrows a later scene, re-timed, so the opening previews what is coming.
// ============================================================================
'use strict';
const NARR_T0 = 0.15;
const NARR_WORDS = [[0.19, 0.55, 1.0], [1.94, 2.33, 2.6, 2.82]];
function borrow(a, t2, ctx, t) { const sh = SHOTS.find(s => Math.abs(s.a - a) < 1e-6); sh.fn(ctx, t2 - sh.a, t2, sh.b - sh.a); }
const O = [0, 1.17, 2.34, SB(2)];
shot(O[0], O[1], (ctx, lt, t) => {
    const z = 1.25 - lt * 0.12;
    ctx.save(); ctx.translate(W / 2, H * 0.55); ctx.scale(z, z); ctx.translate(-W / 2, -H * 0.55);
    borrow(SB(8), SB(8) + 0.05 + lt, ctx, t);           // the ecstatic dance before the statue
    ctx.restore();
    flash(ctx, (1 - span(lt, 0, 0.18)) * 0.45);
});
shot(O[1], O[2], (ctx, lt, t) => {
    const z = 1.1 + lt * 0.1;
    ctx.save(); ctx.translate(W / 2, H / 2); ctx.scale(z, z); ctx.translate(-W / 2, -H / 2);
    borrow(SB(18), SB(18) + 0.75 + lt * 0.7, ctx, t);    // the curtain drawn back on the hidden relief
    ctx.restore();
    flash(ctx, (1 - span(lt, 0, 0.12)) * 0.35);
});
shot(O[2], O[3], (ctx, lt, t) => {
    borrow(SB(22), SB(22) + 0.8 + lt * 0.95, ctx, t);   // the hero of Light and the Darkness; bursts just before the title
    flash(ctx, (1 - span(lt, 0, 0.12)) * 0.35);
});
cap(NARR_T0 + 0.04, O[3] - 0.15, ['Three ancient religions,', 'almost lost to history.'], ['lost', 'history'], { wordTimes: NARR_WORDS, size: 74 });
