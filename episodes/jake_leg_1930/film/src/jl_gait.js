// ============================================================================
// JAKE LEG · the walk. Jamaica-ginger (TOCP) paralysis: the nerves to the calf and the front of the shin fail, so the
// foot cannot be lifted at the ankle (foot drop) and the push-off is weak. To keep the toes from catching the walker
// lifts the whole leg from the hip (steppage): the knee comes far too high, the foot hangs from the ankle and swings,
// the toe touches first and the sole slaps down after it. The pelvis hikes on the swinging side, the trunk and the
// arms throw the weight back over the standing leg.
//
//   con   the contacts [{t, f}] = the moments the SOLE slaps down, taken from the soundtrack
//   Every foot is planted in the world from its slap until it peels off; the pelvis travels over it. Nothing slides.
// ============================================================================
'use strict';
const JL_FT = { ank: 0.088, toe: 0.205, ball: 0.13, heel: -0.058 };
function jlContacts(times, first, per) { const T = times.slice(); while (T[0] > -3) T.unshift(T[0] - per); while (T[T.length - 1] < 20) T.push(T[T.length - 1] + per); const k = T.indexOf(times[0]), o = first === 'L' ? ['L', 'R'] : ['R', 'L']; return T.map((t, i) => ({ t, f: o[((i - k) % 2 + 2) % 2], n: i - k })); }
// ankle position (along, up) relative to the point on the ground under the flat ankle, for a foot pitched toe-down by q
// round the toe tip / the ball / the heel
const jlPiv = (q, al) => [al - al * Math.cos(q) + JL_FT.ank * Math.sin(q), al * Math.sin(q) + JL_FT.ank * Math.cos(q)];
const jlNeed = q => q >= 0 ? JL_FT.toe * Math.sin(q) + JL_FT.ank * Math.cos(q) : -JL_FT.heel * Math.sin(-q) + JL_FT.ank * Math.cos(q);
function jlGait(t, G) {
    const C = G.con, L = G.L, sev = f => G.sev ? G.sev[f] : 1, sd = G.seed || 1, al = n => n * L + (hash(n * 3.7 + sd) - 0.5) * (G.jit ?? 0.05), lt = n => (hash(n * 5.1 + sd) - 0.5) * (G.jit ?? 0.05) * 0.5;
    let i = 0; while (i < C.length - 1 && C[i + 1].t <= t) i++;
    const ft = {};
    for (const f of ['L', 'R']) { let a = i; if (C[a].f !== f) a--; const c0 = C[a], c1 = C[a + 2], o1 = C[a + 1], sv = sev(f), m = f === 'L' ? 1 : -1, w = (G.width ?? 0.095) * m;
        const tl = Math.max(c1.t - (G.sw || 0.74), o1.t + (G.dbl ?? 0.07)), tt = c1.t - lerp(0.02, 0.085, sv), q0 = lerp(0.62, 0.42, sv), q1 = lerp(-0.28, 0.52, sv);
        let A = al(c0.n), y = JL_FT.ank, q = 0, lat = w + lt(c0.n), down = true, fl = 0;
        if (t < tl) { // stance; before leaving, the heel peels up over the ball (weakly, when paralysed)
            const s = t - c0.t; if (sv < 0.3 && s < 0.09) { q = q1 * (1 - s / 0.09); const p = jlPiv(q, JL_FT.heel); A += p[0]; y = p[1]; }
            else { const r = clamp((t - (tl - 0.2)) / 0.2); q = q0 * r * r; const b = 0.018 * sv * Math.exp(-s / 0.05) * Math.abs(Math.sin(s * 34)); if (q > 0) { const p = jlPiv(q, JL_FT.ball); A += p[0]; y = p[1]; fl = q; } else { q = b; const p = jlPiv(q, JL_FT.heel + 0.1); y = Math.max(JL_FT.ank, p[1]); } } }
        else if (t < tt) { down = false; const u = (t - tl) / (tt - tl), p0 = jlPiv(q0, JL_FT.ball), p1 = sv < 0.3 ? jlPiv(q1, JL_FT.heel) : jlPiv(q1, JL_FT.toe), A0 = A + p0[0], A1 = al(c1.n) + p1[0], up = G.lift ?? 0.45;
            const go = lerp(jKey([[0, 0], [0.5, 0.5], [1, 1]], u), jKey([[0, 0], [0.16, 0.05], [0.4, 0.42], [0.62, 0.92], [0.8, 1.07], [1, 1]], u), sv); A = lerp(A0, A1, go);
            const ya = jKey([[0, p0[1]], [0.18, 0.235], [0.42, 0.4 * up / 0.45], [0.62, up], [0.8, 0.8 * up], [1, p1[1]]], u), yn = jKey([[0, p0[1]], [0.35, 0.17], [0.7, 0.115], [1, p1[1]]], u); y = lerp(yn, ya, sv);
            const hg = G.hang ?? 1.18, wob = Math.exp(-Math.pow((u - 0.7) / 0.22, 2)) * Math.sin((t - tl) * 27) * 0.13, qa = jKey([[0, q0], [0.2, 0.86], [0.45, hg], [0.68, hg * 0.98], [0.86, 0.86], [1, q1]], u) + wob, qn = jKey([[0, q0], [0.35, 0.45], [0.65, 0.0], [1, q1]], u); q = lerp(qn, qa, sv);
            y = Math.max(y, jlNeed(q) + 0.004); lat = lerp(w + lt(c0.n), w + lt(c1.n), u) + m * 0.035 * sv * Math.sin(Math.PI * u); fl = q0 * (1 - clamp(u * 5)); }
        else { const u = (t - tt) / (c1.t - tt); lat = w + lt(c1.n); A = al(c1.n); if (sv < 0.3) { q = q1; const p = jlPiv(q, JL_FT.heel); A += p[0]; y = p[1]; } else { q = q1 * (1 - Math.pow(u, 1.8)); const p = jlPiv(q, JL_FT.toe); A += p[0]; y = p[1]; } }
        ft[f] = { al: A, lat, y, q, down, fl, sw: down ? 0 : (t - tl) / (tt - tl), roll: down ? 0 : m * 0.16 * sv * Math.sin(Math.PI * clamp((t - tl) / (tt - tl))) }; }
    // the body: over the middle of the two feet at each slap, over the standing foot between slaps
    const P = n => [C[n].t, (al(C[n].n) + al(C[n - 1].n)) / 2], K = [P(Math.max(1, i - 1)), P(Math.max(1, i)), P(i + 1), P(i + 2)], h = K[2][0] - K[1][0], x = clamp((t - K[1][0]) / h), m0 = (K[2][1] - K[0][1]) / Math.max(1e-6, K[2][0] - K[0][0]), m1 = (K[3][1] - K[1][1]) / (K[3][0] - K[1][0]), x2 = x * x, x3 = x2 * x;
    const s = (2 * x3 - 3 * x2 + 1) * K[1][1] + (x3 - 2 * x2 + x) * h * m0 + (-2 * x3 + 3 * x2) * K[2][1] + (x3 - x2) * h * m1, st = C[i].f === 'L' ? 1 : -1, sv = sev(C[i].f), svS = sev(C[i].f === 'L' ? 'R' : 'L'), wv = Math.sin(Math.PI * x);
    const imp = Math.max(0, t - C[i].t), hit = 1.02 * Math.exp(-imp / 0.1) * Math.pow(1 - Math.exp(-imp / 0.034), 1.5) * 1.55, lag = d => { const td = t - d; let j = i; while (j > 0 && C[j].t > td) j--; const xx = clamp((td - C[j].t) / (C[j + 1].t - C[j].t)); return (C[j].f === 'L' ? 1 : -1) * Math.sin(Math.PI * xx); };
    return { ft, s, stance: C[i].f, x, lat: st * wv * lerp(0.022, 0.05, sv), hike: -st * wv * lerp(0.03, 0.17, svS), side: lag(0.05) * lerp(0.015, 0.13, svS), bob: 0.012 * wv - hit * lerp(0.008, 0.034, sv) - 0.012, hit, yaw: st * Math.cos(Math.PI * x) * lerp(0.09, 0.13, svS) * -1, lag, lean: 0.03 + 0.05 * svS * wv, last: C[i], next: C[i + 1] };
}
