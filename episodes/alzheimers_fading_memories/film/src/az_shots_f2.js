// ============================================================================
// ALZHEIMER'S final · F2 (11.077 - 16.615) · inside her mind. One continuous move on the harp "sparks":
//   11.08  Mom today, very close: the camera goes into her eye; the iris dissolves into light
//   11.65  her brain, translucent: the hippocampus lights gold on each spark (where new memories are made); memories
//          travel out along pathways to the cortex, little lit photographs (caption: IT OFTEN BEGINS WHERE...)
//   13.1   into the hippocampus: the network. Neurons fire on the sparks; amyloid plaques gather between the cells,
//          tau tangles twist inside them; the links fail one by one; the newest memory (her daughter's face today)
//          goes dark first; on the toms (15.92 - 16.5) the last links snap. The oldest memory, the kitchen dance,
//          still glows. (caption: PLAQUES AND TANGLES BREAK THE CONNECTIONS.)
// ============================================================================
'use strict';
const AZ_F2 = BM.bars[6], AZ_F2_END = BM.bars[9];   // 11.077 .. 16.615
const AZ_F2_BRAIN = 11.55, AZ_F2_NET = 13.05;
const AZ_TOMS = (BM.events.tom || []).map(e => e.t);
function azF2Eye(ctx, t) {
    // her eye, very close; the camera keeps going in, the pupil grows into light
    const u = clamp((t - AZ_F2) / (AZ_F2_BRAIN + 0.2 - AZ_F2)), s = 2.9 * Math.exp(Math.log(7) * easeIn(u, 2.0)), yaw = 0.12;
    const ex = azWithBlink(Object.assign({}, AZ_EX.lost, { yaw, lookX: -0.08, lookY: 0.04, open: 1.0, browUp: 0.3, browIn: 0.22, roll: 0.02 }), t, [11.2]);
    ctx.fillStyle = '#1c232e'; ctx.fillRect(0, 0, W, H);
    soft(ctx, 'f2room', 7, x => { x.save(); x.translate(-300, 300); x.scale(1.3, 1.3); azRoom(x, t, {}); x.restore(); });
    stCU(ctx, { x: 0, y: 0, z: 1, r: 0 }, { P: AZ_MOM, ex, Lt: AZ_LT.day, t, cx: 540 + 56.7 * s, cy: 760 + 13.2 * s, s, twist: 0.06, lean: 0, armL: null, armR: null });
    azRoomLight(ctx, { x: 0, y: 0, z: 1, r: 0 }, 0.8, [{ x: 860, y: 560, r: 800, c: '#e8f0fa', k: 0.1 }]);
    // the iris glows from within as we enter it
    const g = smooth(clamp((t - 11.3) / 0.35)); if (g > 0) { glow(ctx, 540, 760, 200 + 900 * g, '#ffd28a', 0.8 * g); glow(ctx, 540, 760, 120 + 400 * g, '#ffffff', 0.6 * g); }
}
function azF2Brain(ctx, t) {
    const u = clamp((t - AZ_F2_BRAIN) / (AZ_F2_NET - AZ_F2_BRAIN)), H_ = smooth(clamp((t - 11.75) / 0.4)), N_ = smooth(clamp((t - 12.05) / 0.5));
    ctx.fillStyle = rg(ctx, 540, 820, 80, 1300, [[0, '#18244e'], [0.6, '#0a1230'], [1, '#03050c']]); ctx.fillRect(0, 0, W, H);
    ttMotes(ctx, t, 0, 0, W, H, 60, '#9ab8ff', 0.3, 7);
    // the brain drifts and turns a touch; at the end the camera dives into the hippocampus
    const dive = easeIn(clamp((t - 12.7) / (AZ_F2_NET + 0.25 - 12.7)), 2.4), s0 = 0.98 + 0.04 * u, s = s0 * Math.exp(Math.log(5) * dive), fx_ = -20, fy_ = 165;
    const bx = 560 - fx_ * (s - s0) - 10 * Math.sin(t * 0.7), by = 760 - fy_ * (s - s0) + 8 * Math.sin(t * 0.5);
    const cards = [[-250, -250, -0.08, 'wedding', 1], [210, -300, 0.07, 'dance', 1], [330, -60, -0.05, 'baby', 1], [-330, 20, 0.06, 'dtr', 1]].map(c => [c[0], c[1], c[2], c[3], N_]);
    azBrain(ctx, bx, by, s, t, { hippo: H_, net: N_, cards: N_ > 0.01 ? cards : [] });
    // the label (small): the hippocampus
    const la = smooth(clamp((t - 12.0) / 0.3)) * (1 - dive);
    if (la > 0.01) { const hx = bx + fx_ * s, hy = by + fy_ * s; ctx.save(); ctx.globalAlpha = la; ctx.strokeStyle = 'rgba(255,226,170,0.8)'; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(hx + 40, hy + 30); ctx.lineTo(hx + 150, hy + 170); ctx.lineTo(hx + 250, hy + 170); ctx.stroke();
        ctx.font = '800 34px Inter'; ctx.fillStyle = '#ffe2aa'; ctx.shadowColor = 'rgba(0,0,0,0.8)'; ctx.shadowBlur = 10; ctx.fillText('HIPPOCAMPUS', hx + 120, hy + 215); ctx.restore(); }
    if (dive > 0) glow(ctx, 540, 960, 300 + 900 * dive, '#ffd28a', 0.9 * dive);
}
function azF2Net(ctx, t) {
    const u = clamp((t - AZ_F2_NET) / (AZ_F2_END - AZ_F2_NET)), tom = pls(AZ_TOMS, t, 0.12);
    const cam = { z: 1.0 + 0.16 * easeInOut(u, 1.4), x: -30 + 60 * u + 10 * tom * Math.sin(t * 80), y: 40 - 120 * u + 8 * tom * Math.cos(t * 70), r: 0 };
    azNeuroField(ctx, t, cam, { labels: { plaque: smooth(clamp((t - 14.25) / 0.3)) * (1 - smooth(clamp((t - 16.0) / 0.3))), tangle: smooth(clamp((t - 14.6) / 0.3)) * (1 - smooth(clamp((t - 16.0) / 0.3))) } });
    // the arrival out of the hippocampus' glow, a cold breath as the last links go
    const ar = 1 - smooth(clamp((t - AZ_F2_NET) / 0.35)); if (ar > 0) glow(ctx, 540, 960, 1200, '#ffd28a', 0.9 * ar);
    if (tom > 0.02) { ctx.save(); ctx.fillStyle = `rgba(10,14,40,${0.25 * tom})`; ctx.fillRect(0, 0, W, H); ctx.restore(); }
}
shot(AZ_F2, AZ_F2_END, (ctx, lt, t) => {
    if (t < AZ_F2_BRAIN + 0.2) azF2Eye(ctx, t);
    if (t >= AZ_F2_BRAIN && t < AZ_F2_NET + 0.35) { const a = smooth(clamp((t - AZ_F2_BRAIN) / 0.2)); const c = pooled('f2b', W, H), x = c.getContext('2d'); azF2Brain(x, t); ctx.save(); ctx.globalAlpha = a; ctx.drawImage(c, 0, 0); ctx.restore(); }
    if (t >= AZ_F2_NET) { const a = smooth(clamp((t - AZ_F2_NET) / 0.3)); const c = pooled('f2n', W, H), x = c.getContext('2d'); azF2Net(x, t); ctx.save(); ctx.globalAlpha = a; ctx.drawImage(c, 0, 0); ctx.restore(); }
}, { post: { grade: t => t < AZ_F2_BRAIN ? AZ_GR.cool : 'rgba(80,110,200,0.22)', vig: 0.9, grain: 0.07, bloom: t => t < AZ_F2_BRAIN ? 0.04 : 0.16 }, name: 'F2 inside her mind' });
