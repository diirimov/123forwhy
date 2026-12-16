// ============================================================================
// THE TEN PLAGUES OF EGYPT · V5 "alive" layer for the HU rig (the brief: "Eliminate the puppet-like animation …
// natural body mechanics, shoulder, elbow and wrist articulation, weight distribution, facial acting, eye movements,
// hand anatomy, interactions, clothing movement, anticipation and follow-through").
//
// A shot no longer hands the rig a pose; it hands it a POSE FUNCTION poseFn(t) (pure, keyed to the beat map). LIVE
// samples that function around t (the future and the past: still a pure function of t, so parallel segment renders
// stay identical) and derives what an animator adds by hand:
//   * anticipation   before every keyed change each joint first moves a little the other way (a future window);
//   * follow-through after it, a damped overshoot and settle (a past window, a spring kernel);
//   * overlapping    distal parts trail the proximal ones: hips → chest → shoulders → head; upper arm → hand → wrist;
//                    the eyes LEAD the head (they arrive first, the head follows);
//   * life           breathing in the chest and shoulders, a slow weight shift between the feet, head drift, saccades
//                    (holds and quick jumps of the gaze), blinks (seeded, plus a blink on every fast head turn);
//   * fingers        named hand poses blend joint by joint (a hand closes into a fist over the keyed time instead of
//                    switching), with a little idle curl;
//   * cloth          the kilt and dress hems swing against the body's movement and settle (motion-driven 'wind').
// Feet (leg*.f) and anything flagged pin (a hand on an object, a cradle) are never lagged, so contacts hold.
// Usage: HU.drawLive(ctx, x, y, s, P, poseFn, Lt, t, o)  (o.live: { seed, over, ant, lagK, life, gaze, blinkK,
//        breathRate, breathK, still })   or   const { pose } = LIVE.pose(poseFn, t, o.live)
// ============================================================================
'use strict';
const LIVE = { DT: 1 / 50, NP: 26, NA: 11 };   // sample step, past samples (0.52 s), future samples (0.22 s)

// ---------------------------------------------------------------- hands: joint-by-joint blending of named poses
HU.handObj = h => typeof h === 'string' ? (HU.HANDS[h] || HU.HANDS.relax) : h;
HU.handBlend = function (a, b, f) {
    a = HU.handObj(a); b = HU.handObj(b);
    return { c: a.c.map((r, i) => r.map((v, j) => lerp(v, b.c[i][j], f))), sp: lerp(a.sp || 0, b.sp || 0, f), th: [lerp(a.th[0], b.th[0], f), lerp(a.th[1], b.th[1], f)], thc: lerp(a.thc || 0, b.thc || 0, f), fist: lerp(a.fist || 0, b.fist || 0, f) };
};
{
    const isHand = v => (typeof v === 'string' && HU.HANDS[v]) || (v && typeof v === 'object' && Array.isArray(v.c) && Array.isArray(v.th));
    const mix0 = HU.mix;
    HU.mix = function (a, b, f) {
        if (f <= 0) return a; if (f >= 1) return b;
        const m = (x, y, key) => {
            if (key === 'hand' && isHand(x) && isHand(y) && x !== y) return HU.handBlend(x, y, f);
            if (typeof x === 'number' && typeof y === 'number') return lerp(x, y, f);
            if (Array.isArray(x) && Array.isArray(y) && typeof x[0] === 'number') return x.map((v, i) => lerp(v, y[i], f));
            if (key === 'w' && (typeof x === 'function' || typeof y === 'function')) {   // a reach between a fixed and a body-relative target travels
                const rx = (v, K) => typeof v === 'function' ? v(K) : v;
                return K => { const a = rx(x, K), b = rx(y, K); return [lerp(a[0], b[0], f), lerp(a[1], b[1], f)]; };
            }
            if (typeof x === 'function' || typeof y === 'function') return f < 0.5 ? x : y;
            if (x && y && typeof x === 'object' && !Array.isArray(x)) { const o = {}; for (const k of new Set([...Object.keys(x), ...Object.keys(y)])) o[k] = k in x && k in y ? m(x[k], y[k], k) : (f < 0.5 ? (k in x ? x[k] : y[k]) : (k in y ? y[k] : x[k])); return o; }
            return f < 0.5 ? x : y;
        };
        return m(a, b, '');
    };
    HU.mix0 = mix0;
}

// ---------------------------------------------------------------- per-joint rules: lag (s), overshoot, anticipation
// matched in order against the leaf path ('armR.w.0', 'head.ex.yaw', 'lean' …)
LIVE.RULES = [
    [/^leg[LR]\./, null],                                       // planted feet: untouched
    [/\.hand(\.|$)/, null], [/^props?\b/, null],
    [/^(x|y)$/, { lag: 0, over: 0.07, ant: 0.1 }],             // the root carries the weight
    [/^hipY$/, { lag: 0, over: 0.12, ant: 0.16 }],             // a dip before rising, a settle after landing
    [/^(lean|tilt)$/, { lag: 0.012, over: 0.14, ant: 0.12 }],
    [/^(bend|twist)$/, { lag: 0.03, over: 0.16, ant: 0.1 }],
    [/^yaw$/, { lag: 0.02, over: 0.12, ant: 0.12 }],
    [/^shrug$/, { lag: 0.04, over: 0.2, ant: 0.1 }],
    [/^head\.(dx|dy)$/, { lag: 0.05, over: 0.16, ant: 0.1 }],
    [/^head\.ex\.(yaw|pitch|roll)$/, { lag: 0.06, over: 0.22, ant: 0.14 }],   // the head trails the eyes
    [/^head\.ex\.(lookX|lookY)$/, { lag: -0.03, over: 0.04, ant: 0 }],         // the eyes lead
    [/^head\.ex\.(browIn|browUp|browDown|browKick|wide)$/, { lag: 0, over: 0.18, ant: 0.05 }],   // brows kick
    [/^head\.ex\.(jaw|smile|press|frown|squint|open|cheek)$/, { lag: 0.01, over: 0.08, ant: 0.04 }],
    [/^head\.ex\./, { lag: 0, over: 0.04, ant: 0 }],
    [/^arm[LR]\.w\./, { lag: 0.055, over: 0.15, ant: 0.11 }],  // the hand trails the shoulder
    [/^arm[LR]\.ha$/, { lag: 0.11, over: 0.35, ant: 0.06 }],   // and the wrist trails the hand: follow-through
    [/^arm[LR]\./, { lag: 0.03, over: 0.06, ant: 0 }],
    [/.*/, { lag: 0, over: 0.05, ant: 0.04 }],
];
LIVE.rule = path => { for (const [re, r] of LIVE.RULES) if (re.test(path)) return r; return null; };

// flatten numeric leaves of a pose (numbers, and numeric arrays element by element)
LIVE.flat = function (p, pre = '', out = {}) {
    for (const k of Object.keys(p)) {
        const v = p[k], path = pre ? pre + '.' + k : k;
        if (typeof v === 'number') out[path] = v;
        else if (Array.isArray(v)) { if (typeof v[0] === 'number') v.forEach((e, i) => { if (typeof e === 'number') out[path + '.' + i] = e; }); }
        else if (v && typeof v === 'object' && k !== 'hand') LIVE.flat(v, path, out);
    }
    return out;
};
LIVE.set = function (p, path, val) {
    const ks = path.split('.'); let o = p;
    for (let i = 0; i < ks.length - 1; i++) { const k = ks[i]; if (o[k] === undefined || o[k] === null) return; if (Array.isArray(o[k])) o[k] = o[k].slice(); else if (typeof o[k] === 'object') o[k] = Object.assign({}, o[k]); else return; o = o[k]; }
    o[ks[ks.length - 1]] = val;
};
// kernels (normalised so a step of 1 gives a peak of 1)
LIVE.G = []; LIVE.A = [];
{
    const w = TAU * 2.3, tau = 0.13; let mx = 0;
    for (let k = 0; k <= LIVE.NP + 8; k++) { const u = k * LIVE.DT, g = Math.exp(-u / tau) * Math.sin(w * u); LIVE.G.push(g); mx = Math.max(mx, g); }
    for (let k = 0; k < LIVE.G.length; k++) LIVE.G[k] /= mx;
    const Ta = LIVE.NA * LIVE.DT;
    for (let k = 0; k <= LIVE.NA; k++) { const u = k * LIVE.DT; LIVE.A.push(Math.pow(Math.sin(Math.PI * clamp(u / Ta)), 2)); }
}
// gaze saccades: holds with quick jumps (seeded), returns [dx, dy]
LIVE.gaze = function (t, seed, rate = 0.9, amt = 1) {
    const u = t * rate + seed * 0.37, k = Math.floor(u), f = u - k;
    const g = j => [(hash(j * 3.1 + seed) - 0.5) * 0.34, (hash(j * 5.7 + seed * 1.3) - 0.5) * 0.16];
    const a = g(k), b = g(k + 1), s = easeInOut(clamp((f - 0.88) / 0.12), 2);
    return [lerp(a[0], b[0], s) * amt, lerp(a[1], b[1], s) * amt];
};
// blinks: one every 2.2–4.6 s (seeded jitter), sometimes double; 130 ms
LIVE.blink = function (t, seed) {
    const P = 2.2 + hash(seed * 1.7) * 2.4, off = hash(seed * 2.9) * 7, k = Math.floor((t + off) / P);
    let lid = 0;
    for (let j = k - 1; j <= k + 1; j++) {
        const tb = j * P - off + hash(j * 7.3 + seed) * P * 0.45;
        for (const dt of [0, hash(j + seed * 3) < 0.22 ? 0.21 : null]) { if (dt === null) continue; const x = t - tb - dt; if (x > 0 && x < 0.13) lid = Math.max(lid, 1 - Math.abs(x - 0.055) / 0.065); }
    }
    return clamp(lid);
};

// ---------------------------------------------------------------- the filter
LIVE.pose = function (poseFn, t, o = {}) {
    const DT = LIVE.DT, NP = LIVE.NP, NA = LIVE.NA, seed = o.seed ?? 1;
    const overK = o.over ?? 1, antK = o.ant ?? 1, lagK = o.lagK ?? 1;
    // samples: index i ↔ time t + (NA - i)·DT  (i = 0 the farthest future, i = NA now, i = NA+NP the farthest past)
    const N = NA + NP + 9, S = new Array(N);
    // arm targets given as functions of the skeleton (a hand to the mouth) are resolved per sample so they get the
    // same follow-through; an arm flagged pin keeps its exact function (a contact that must hold)
    const resolveW = (p, tt) => {
        if (!o.P) return p;
        const fa = ['armL', 'armR'].filter(k => p[k] && typeof p[k].w === 'function' && !p[k].pin);
        if (!fa.length) return p;
        const K = HU.skel(o.P, HU.pose(p), tt), q = Object.assign({}, p);
        for (const k of fa) q[k] = Object.assign({}, p[k], { w: p[k].w(K) });
        return q;
    };
    const base = resolveW(poseFn(t), t);
    const flat0 = LIVE.flat(base);
    const paths = Object.keys(flat0).map(p => [p, LIVE.rule(p)]).filter(e => e[1]);
    for (let i = 0; i < N; i++) S[i] = i === NA ? flat0 : LIVE.flat(resolveW(poseFn(t + (NA - i) * DT), t + (NA - i) * DT));
    const val = (path, i) => { const s = S[Math.max(0, Math.min(N - 1, i))]; const v = s[path]; return v === undefined ? flat0[path] : v; };
    const out = JSON.parse(JSON.stringify(base, (k, v) => typeof v === 'function' ? undefined : v));
    // restore functions (arm targets given as functions of the skeleton) and non-cloneable leaves
    const restore = (src, dst) => { for (const k of Object.keys(src)) { const v = src[k]; if (typeof v === 'function') dst[k] = v; else if (v && typeof v === 'object' && !Array.isArray(v) && dst[k]) restore(v, dst[k]); } };
    restore(base, out);
    const res = {};
    for (const [path, r] of paths) {
        const lag = r.lag * lagK, L = lag / DT, Li = Math.floor(L), Lf = L - Li;
        const at = i => lerp(val(path, NA + i + Li), val(path, NA + i + Li + 1), Lf);   // lagged signal, i samples into the past
        let v = at(0);
        // follow-through: past deltas through the damped-oscillation kernel
        if (r.over) { let s = 0; for (let k = 1; k <= NP; k++) s += (at(k - 1) - at(k)) * LIVE.G[k]; v += s * r.over * overK; }
        // anticipation: future deltas, pulled the other way
        if (r.ant) { let s = 0; for (let k = 1; k <= NA; k++) s += (at(-k) - at(-k + 1)) * LIVE.A[k]; v -= s * r.ant * antK; }
        res[path] = v;
    }
    for (const p in res) LIVE.set(out, p, res[p]);
    // ---- life
    const still = clamp(o.still ?? 0), lifeK = (o.life ?? 1) * (1 - still);
    out.head = out.head || {}; out.head.ex = out.head.ex || {};
    const ex = out.head.ex;
    if (lifeK > 0.001) {
        const br = o.breathRate ?? 0.3, bk = (o.breathK ?? 1) * lifeK, ph = Math.sin(TAU * br * t + seed * 1.9);
        out.breath = (out.breath || 0) + (0.5 + 0.5 * ph) * 0.9 * bk;
        out.shrug = (out.shrug || 0) + (0.5 + 0.5 * ph) * 0.07 * bk;
        ex.breath = (ex.breath || 0) + (0.5 + 0.5 * ph) * 0.4 * bk;
        out.x = (out.x || 0) + fbm(t * 0.23, seed + 11) * 7 * lifeK;
        out.lean = (out.lean ?? HU.POSE0.lean) + fbm(t * 0.29, seed + 12) * 0.014 * lifeK;
        out.tilt = (out.tilt || 0) + fbm(t * 0.21, seed + 13) * 0.016 * lifeK;
        ex.yaw = (ex.yaw || 0) + fbm(t * 0.4, seed + 14) * 0.03 * lifeK;
        ex.pitch = (ex.pitch || 0) + fbm(t * 0.37, seed + 15) * 0.022 * lifeK;
        ex.roll = (ex.roll || 0) + fbm(t * 0.33, seed + 16) * 0.018 * lifeK;
        if (o.gaze !== false && !ex.fixGaze) { const g = LIVE.gaze(t, seed, o.gazeRate ?? 0.85, (o.gazeAmt ?? 1) * lifeK); ex.lookX = (ex.lookX || 0) + g[0]; ex.lookY = (ex.lookY || 0) + g[1]; }
        // blinks (seeded) and a blink on fast head turns (when the head yaw moves > 0.16 rad in 0.1 s)
        let bl = LIVE.blink(t, seed) * (o.blinkK ?? 1);
        { const y0 = val('head.ex.yaw', NA), y1 = val('head.ex.yaw', NA + 5); if (y0 !== undefined && y1 !== undefined) { const sp = Math.abs(y0 - y1); if (sp > 0.16) bl = Math.max(bl, clamp((sp - 0.16) / 0.1) * 0.9); } }
        ex.blink = Math.max(ex.blink || 0, bl * lifeK);
        // idle fingers: a hand at rest curls and uncurls a little
        for (const k of ['armL', 'armR']) {
            const a = out[k]; if (!a || a.noIdle) continue;
            const h = a.hand || 'relax';
            if (h === 'relax' || h === 'open' || h === 'limp') a.hand = HU.handBlend(h, h === 'open' ? 'relax' : 'cup', 0.18 + 0.14 * (0.5 + 0.5 * Math.sin(t * 0.9 + seed + (k === 'armL' ? 1.3 : 0))) * lifeK);
        }
    }
    // ---- cloth: the hem swings against the root's motion and the lean, then settles (the same past window)
    let cloth = 0;
    {
        const ix = p => val(p, NA), dx = (p, k) => val(p, NA + k - 1) - val(p, NA + k);
        if (flat0.x !== undefined || flat0.lean !== undefined) {
            let s = 0; for (let k = 1; k <= NP; k++) { const g = Math.exp(-k * DT / 0.18) * Math.cos(TAU * 1.5 * k * DT); s += ((flat0.x !== undefined ? dx('x', k) : 0) * 0.012 + (flat0.lean !== undefined ? dx('lean', k) : 0) * 1.4 + (flat0.hipY !== undefined ? dx('hipY', k) : 0) * 0.004) * g; }
            cloth = -clamp(s, -1.2, 1.2) * 1.4;
        }
        void ix;
    }
    return { pose: out, cloth };
};

// the rig entry point that every V5 shot uses
HU.drawLive = function (ctx, x, y, s, P, poseFn, Lt, t, o = {}) {
    const lv = Object.assign({ seed: (P.seed || 1) * 0.13, P }, o.live || {});
    const { pose, cloth } = LIVE.pose(typeof poseFn === 'function' ? poseFn : () => poseFn, t, lv);
    return HU.draw(ctx, x, y, s, P, pose, Lt, t, Object.assign({}, o, { wind: (o.wind || 0) + cloth * (o.clothK ?? 1) }));
};
// the QT helper, live (LT is a QT.lit light)
QT.humanLive = (ctx, x, y, s, P, poseFn, LT, t, o = {}) => HU.drawLive(ctx, x, y, s, P, poseFn, LT.Lt, t, Object.assign({ L: LT.L }, o));
