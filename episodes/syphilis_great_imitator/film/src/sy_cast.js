// ============================================================================
// SYPHILIS · one call per person. syMan / syLady = dsFig with the right clothes, scale, tails and skirt.
// ============================================================================
'use strict';
Object.assign(DSK, { julian: { k: 1.02 }, julianIll: { k: 1.02, bulk: 0.94 }, adele: { k: 0.935, hsK: 1.05, bulk: 0.84 }, gm1: { k: 1.0, bulk: 1.04 }, gm2: { k: 1.01, bulk: 1.12 }, gm3: { k: 1.03, bulk: 0.96 }, gm4: { k: 0.98, bulk: 1.12 }, gm5: { k: 1.0, bulk: 1.0 }, gm6: { k: 1.02, bulk: 1.05 }, gw1: { k: 0.94, hsK: 1.05, bulk: 0.84 }, gw2: { k: 0.95, hsK: 1.05, bulk: 0.88 }, gw3: { k: 0.91, hsK: 1.06, bulk: 0.82 }, gw4: { k: 0.93, hsK: 1.05, bulk: 0.96 }, gw5: { k: 0.94, hsK: 1.05, bulk: 0.85 }, gw6: { k: 0.945, hsK: 1.05, bulk: 0.90 } });
for (const k of ['adele', 'gw1', 'gw2', 'gw3', 'gw4', 'gw5', 'gw6']) JO[k] = Object.assign({}, JO.gown, { c: JF[k].skin.base, hi: JF[k].skin.light, dk: JF[k].skin.dark });
for (const k of ['julian', 'julianIll', 'gm1', 'gm2', 'gm3', 'gm4', 'gm5', 'gm6']) JO[k] = JO.tail;
const syIsF = id => !!JF[id].fem;
function syFig(ctx, cam, F, t) { const G = Object.assign({ lx: (F.Lt || LT.ball).x, Lt: LT.ball }, DSK[F.id] || {}, F), m0 = F.mid, b0 = F.behind;
    if (syIsF(F.id)) { G.noLegs = true; if (!F.noSkirt) G.skirt = (c, I) => sySkirt(c, I, G, F.skirt || {}, t); }
    else G.behind = (c, I) => { if (JO[G.out || G.id].eve === 'tail' && !F.noTails && Math.cos((G.yaw || 0) + G.pose.pyaw) >= 0.35) syTails(c, Object.assign({ O: JO[G.out || G.id], F: G, p: G.pose, lx: G.lx, L2: [G.lx > 0 ? 0.74 : -0.74, -0.67], INKC: '#170c0a', yaw: G.yaw || 0 }, I)); if (b0) b0(c, I); };
    return jfFig(ctx, cam, G, t); }
