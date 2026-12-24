// ============================================================================
// SYPHILIS · one call per person. syMan / syLady = dsFig with the right clothes, scale, tails and skirt.
// ============================================================================
'use strict';
Object.assign(DSK, { julian: { k: 1.02 }, julianIll: { k: 1.02, bulk: 0.94 }, adele: { k: 0.935, hsK: 1.05, bulk: 0.84 }, gm1: { k: 1.0, bulk: 1.04 }, gm2: { k: 1.01, bulk: 1.12 }, gm3: { k: 1.03, bulk: 0.96 }, gm4: { k: 0.98, bulk: 1.12 }, gm5: { k: 1.0, bulk: 1.0 }, gm6: { k: 1.02, bulk: 1.05 }, gw1: { k: 0.94, hsK: 1.05, bulk: 0.84 }, gw2: { k: 0.95, hsK: 1.05, bulk: 0.88 }, gw3: { k: 0.91, hsK: 1.06, bulk: 0.82 }, gw4: { k: 0.93, hsK: 1.05, bulk: 0.96 }, gw5: { k: 0.94, hsK: 1.05, bulk: 0.85 }, gw6: { k: 0.945, hsK: 1.05, bulk: 0.90 } });
for (const k of ['adele', 'gw1', 'gw2', 'gw3', 'gw4', 'gw5', 'gw6']) JO[k] = Object.assign({}, JO.gown, { c: JF[k].skin.base, hi: JF[k].skin.light, dk: JF[k].skin.dark });
for (const k of ['julian', 'julianIll', 'gm1', 'gm2', 'gm3', 'gm4', 'gm5', 'gm6']) JO[k] = JO.tail;
// the same person seen in a looking glass: draw mirFig(F) through a flipped canvas (syGlass)
const mirPose = p => { const q = Object.assign({}, p, { pel: [-p.pel[0], p.pel[1], p.pel[2]], pyaw: -p.pyaw, lean: [p.lean[0], -p.lean[1]], cyaw: -p.cyaw, hyaw: -p.hyaw, hrol: -p.hrol, shr: [p.shr[1], p.shr[0]] }); q.arms = [p.arms[1], p.arms[0]].map(a => Object.assign({}, a, { h: [-a.h[0], a.h[1], a.h[2]], el: a.el ? [-a.el[0], a.el[1], a.el[2]] : a.el, ang: a.ang == null ? null : Math.PI - a.ang, roll: a.roll == null ? a.roll : -a.roll })); q.legs = [p.legs[1], p.legs[0]].map(l => Object.assign({}, l, { f: [-l.f[0], l.f[1], l.f[2]], kp: l.kp ? [-l.kp[0], l.kp[1], l.kp[2]] : l.kp, tr: -(l.tr || 0) })); return q; };
const mirFig = F => { const f = F.face || {}; return Object.assign({}, F, { x: -(F.x || 0), yaw: -(F.yaw || 0), pose: mirPose(F.pose), sway: F.sway ? [-F.sway[0], F.sway[1]] : F.sway, tail: F.tail ? [-F.tail[0], F.tail[1]] : F.tail, lx: -((F.Lt || LT.ball).x), Lt: Object.assign({}, F.Lt || LT.ball, { x: -((F.Lt || LT.ball).x) }), face: Object.assign({}, f, { yaw: -(f.yaw || 0), roll: -(f.roll || 0), lookX: -(f.lookX || 0), jawX: -(f.jawX || 0) }) }); };
function syGlass(ctx, cam, F, t) { ctx.save(); ctx.translate(W, 0); ctx.scale(-1, 1); const R = syFig(ctx, Object.assign({}, cam, { x: -cam.x, r: -(cam.r || 0) }), mirFig(F), t); ctx.restore(); return R; }
const syIsF = id => !!JF[id].fem;
function syFig(ctx, cam, F, t) { const G = Object.assign({ lx: (F.Lt || LT.ball).x, Lt: LT.ball }, DSK[F.id] || {}, F), m0 = F.mid, b0 = F.behind;
    if (syIsF(F.id)) { G.noLegs = true; if (!F.noSkirt) G.skirt = (c, I) => sySkirt(c, I, G, F.skirt || {}, t); }
    else G.behind = (c, I) => { if (JO[G.out || G.id].eve === 'tail' && !F.noTails && Math.cos((G.yaw || 0) + G.pose.pyaw) >= 0.35) syTails(c, Object.assign({ O: JO[G.out || G.id], F: G, p: G.pose, lx: G.lx, L2: [G.lx > 0 ? 0.74 : -0.74, -0.67], INKC: '#170c0a', yaw: G.yaw || 0 }, I)); if (b0) b0(c, I); };
    return jfFig(ctx, cam, G, t); }
