// ============================================================================
// PROTOPORPHYRIA · THE WALK. The same planted shoes as in the run, but one foot is always on the ground: heel, sole, ball; the pelvis rides over the standing leg, the shoulders answer the hips.
// o: { P: t => [x, z], yaw: t => heading, K: [[time, foot]], reach, st, hi, lean, weary 0..1, arms(t, base) }
// ============================================================================
'use strict';
const wkSteps = (t0, dt, n, f = 0) => [...Array(n)].map((_, i) => [t0 + i * dt, (i + f) % 2]);
function wlWalk(t, o0) { const o = Object.assign({ st: 0.60, hi: 15, reach: () => 26 }, o0), yaw = o.yaw(t), P = o.P(t), F = [wrFoot(o, 0, t), wrFoot(o, 1, t)], S = Math.sin, we = o.weary ?? 0.3, r0 = clamp(wrReach(o, t) * 1.5, -1, 1), rA = clamp(wrReach(o, t - 0.05) * 1.5, -1, 1), rB = clamp(wrReach(o, t - 0.12) * 1.5, -1, 1);
    let n = 0; while (n < o.K.length - 2 && t > o.K[n + 1][0]) n++; const ph = clamp((t - o.K[n][0]) / (o.K[n + 1][0] - o.K[n][0])), side = o.K[n][1] ? 1 : -1, br = S(t * 3.1), lift = S(Math.PI * clamp((ph - 0.08) / 0.92)), sw = S(Math.PI * ph) * side;
    const legs = F.map((q, i) => { const sd = i ? 1 : -1; return { a: [q.x, q.y, q.z], k: [sd * 0.08 + S(yaw), 0.06, Math.cos(yaw) + 0.2], pit: q.pit, toe: q.toe, fy: q.yaw - yaw + sd * 0.10, st: q.st }; });
    const R = { x: P[0] + Math.cos(yaw) * 1.8 * sw, z: P[1] - S(yaw) * 1.8 * sw, y: (o.y ?? 89.5) - 2.2 + 2.8 * lift - 3 * we, yaw, pv: [0.16 * r0, 0.05 * sw, 0.02], ch: [-0.15 * rA, (o.lean ?? 0.06) + 0.12 * we + 0.012 * br, -0.03 * sw], nk: [0.06 * we, 0], shr: [0.6 * br + 1.5 * we, 0.6 * br + 1.5 * we], hd: { yaw: 0, pitch: 0.02 + 0.10 * we, roll: 0.02 * sw }, legs, br, ph, r0,
        arms: [0, 1].map(i => { const s = i ? 1 : -1; return { f: s * rA * 0.34 * (1 - 0.4 * we) - 0.04, a: 0.12, e: 0.30 + 0.20 * clamp(s * rB) + 0.15 * we, in: 0.05, hand: { pose: 'relax', roll: i === (S(yaw) > 0 ? 0 : 1) ? 0.5 : 2.6 } }; }) };
    return R; }
// a point of the body space (right, up, forward) in the world, for a hand that stays with the body
const wkAt = (P, r, y, f) => { const c = Math.cos(P.yaw), s = Math.sin(P.yaw); return [P.x + c * r + s * f, y + (P.y - 89), (P.z || 0) - s * r + c * f]; };
