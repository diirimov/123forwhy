// ============================================================================
// CHOREO — music-synchronisation primitives over BM (beat_map.js from beatmap.py). Needs clamp/lerp/easeOut/easeInOut/TAU in scope.
// ============================================================================
'use strict';
const BAR = i => BM.bars[i];
const ST = (bar, s) => BM.bars[bar] + s * BM.s16;
const BEAT = (bar, b) => ST(bar, b * 4);
const EV = {};
function evTimes(name) {
    if (EV[name]) return EV[name];
    const l = BM.events[name] || [];
    return EV[name] = l.map(e => typeof e === 'number' ? e : e.t).sort((a, b) => a - b);
}
function evObjs(name) { return (BM.events[name] || []).slice().sort((a, b) => a.t - b.t); }
function prevIdx(list, t) { let lo = 0, hi = list.length - 1, r = -1; while (lo <= hi) { const m = (lo + hi) >> 1; if (list[m] <= t + 1e-6) { r = m; lo = m + 1; } else hi = m - 1; } return r; }
function inRange(list, a, b) { return list.filter(x => x >= a - 1e-6 && x < b - 1e-6); }

// ---------------------------------------------------------------- envelopes
// transition 0 -> 1 hitting exactly at te: anticipation dip before, overshoot + damped settle after
function hitEnv(t, te, o = {}) {
    const antic = o.antic ?? 0.12, dip = o.dip ?? 0.12, att = o.att ?? 0.05, over = o.over ?? 0.14, settle = o.settle ?? 0.4;
    if (t < te - antic) return 0;
    if (t < te) { const u = (t - (te - antic)) / antic; return -dip * Math.sin(u * Math.PI * 0.5) ** 2; }
    const d = t - te;
    if (d < att) { const u = d / att; return lerp(-dip, 1 + over, easeOut(u, 2)); }
    const u = (d - att) / settle;
    return 1 + over * Math.exp(-u * 3) * Math.cos(u * 9);
}
// impulse that returns to rest: anticipation, sharp peak on te, follow-through decay
function hitPulse(t, te, o = {}) {
    const antic = o.antic ?? 0.08, dip = o.dip ?? 0.2, decay = o.decay ?? 0.28;
    if (t < te - antic) return 0;
    if (t < te) { const u = (t - (te - antic)) / antic; return -dip * Math.sin(u * Math.PI); }
    const d = t - te;
    return Math.exp(-d / decay) * (d < 0.03 ? d / 0.03 : 1) * (1 + 0.15 * Math.sin(d * 18) * Math.exp(-d / decay));
}
// latest pulse from a layer (only events within [a,b) if given)
function layerPulse(name, t, o = {}, a = -1, b = 1e9) {
    const L = evTimes(name); const i = prevIdx(L, t + (o.antic ?? 0.08));
    let v = 0;
    for (let k = Math.max(0, i - 1); k <= i; k++) if (k >= 0 && L[k] >= a && L[k] < b) v += hitPulse(t, L[k], o);
    return v;
}
// count of events so far (for alternating responses)
function layerCount(name, t, a = 0) { const L = evTimes(name); return prevIdx(L, t) - prevIdx(L, a); }
// melody contour: current pitch of a pitched layer, normalised 0..1 over [lo,hi], glided
function contour(name, t, lo, hi, glide = 0.08) {
    const L = evObjs(name); let i = -1; for (let k = 0; k < L.length; k++) { if (L[k].t <= t) i = k; else break; }
    if (i < 0) return 0.5;
    const cur = (L[i].p - lo) / (hi - lo), prev = i > 0 ? (L[i - 1].p - lo) / (hi - lo) : cur;
    return clamp(lerp(prev, cur, easeOut(clamp((t - L[i].t) / glide), 2)));
}
function noteOn(name, t, decay = 0.25) { const L = evTimes(name); const i = prevIdx(L, t); return i < 0 ? 0 : Math.exp(-(t - L[i]) / decay); }
// stillness before a strong impact: 1 normally, -> 0 during [te - len, te)
function freeze(t, te, len = 0.3) { return t >= te - len && t < te ? 0 : 1; }

// ---------------------------------------------------------------- walk cycle locked to kicks (footfall = kick)
function walkOnKicks(t, a, b, stride = 60, lead = 0) {
    const K = inRange(evTimes('kick'), a - 2, b + 2);
    let k = prevIdx(K, t); if (k < 0 || k >= K.length - 1) return { stepL: 0, stepR: 0, bob: 0, hipX: 0, dist: 0, lean: 0 };
    const u = clamp((t - K[k]) / (K[k + 1] - K[k]));
    const leftLead = (k + lead) % 2 === 0;
    const sw = lerp(0.5, -0.5, u);
    const stepL = leftLead ? -sw : sw, stepR = -stepL;
    const bob = -14 * Math.sin(Math.PI * u) + 8 * Math.exp(-u * 10);     // down on the footfall, rise mid-stride
    const hipX = 9 * Math.sin(Math.PI * (k + u));
    const dist = (k + easeInOut(u, 1.6)) * stride;
    return { stepL, stepR, bob, hipX, dist, lean: 0.02 * Math.sin(Math.PI * (k + u)) };
}

// ---------------------------------------------------------------- expressions
const EX = {
    calm: { lidL: 0.85, lidR: 0.85 },
    prayer: { lidL: 0, lidR: 0, pitch: 0.35 },
    fear: { browIn: 1, lidL: 1.3, lidR: 1.3, mouthOpen: 0.35, mouthWide: 0.6, pupil: 0.75 },
    terror: { browIn: 1.1, browOut: 0.3, lidL: 1.45, lidR: 1.45, mouthOpen: 0.7, mouthWide: 1, pupil: 0.6 },
    trance: { lookY: -0.92, lidL: 0.75, lidR: 0.75, smile: 0.25, glow: 0.45, pupil: 0.8 },
    confused: { browL: 0.8, browR: -0.2, lidL: 1.05, lidR: 1.05, mouthOpen: 0.1 },
    disbelief: { browIn: 0.6, browOut: 0.5, lidL: 1.2, lidR: 1.2, mouthOpen: 0.25 },
    anger: { browDown: 1, lidLow: 0.4, lidL: 0.85, lidR: 0.85, mouthOpen: 0.2 },
    stern: { browDown: 0.55, lidL: 0.8, lidR: 0.8 },
    grief: { browIn: 0.9, lidL: 0.6, lidR: 0.6, mouthOpen: 0.15, tear: 0.6 },
};
function ex(name, k = 1, base = {}) {
    const e = EX[name], o = Object.assign({}, base);
    const def = { lidL: 1, lidR: 1, pupil: 1 };
    for (const key in e) { const d = def[key] ?? 0; o[key] = lerp(base[key] ?? d, e[key], k); }
    return o;
}
function blendEx(a, b, k) { const o = {}; const keys = new Set([...Object.keys(EX[a]), ...Object.keys(EX[b])]); const def = { lidL: 1, lidR: 1, pupil: 1 }; keys.forEach(key => { o[key] = lerp(EX[a][key] ?? def[key] ?? 0, EX[b][key] ?? def[key] ?? 0, k); }); return o; }

// ---------------------------------------------------------------- possession layers (return pose overrides)
const HANDREST = () => ({ curl: [0.2, 0.25, 0.3, 0.35, 0.2], spread: 0 });
// fingers drumming on hi-hat / shaker 16ths: each finger fires on successive hits
function fingersOnHats(t, seed = 0, amt = 1, layer = 'shaker') {
    const L = evTimes(layer); const i = prevIdx(L, t);
    const c = [0.25, 0.2, 0.25, 0.3, 0.3];
    for (let f = 0; f < 5; f++) {
        // finger f responds to the hit whose index ≡ f (mod 4), staggered by seed
        for (let k = Math.max(0, i - 3); k <= i; k++) if (((k + seed + f) % 4) === 0) c[f] += amt * 0.75 * hitPulse(t, L[k], { antic: 0.03, decay: 0.09, dip: 0.3 });
    }
    return { curl: c.map(v => clamp(v, 0, 1.2)), spread: 0.3 + 0.3 * amt * noteOn(layer, t, 0.1) };
}
// sway following a melody (organ / shawm / harp): lean + head tilt follow the pitch contour with lag
function swayToMelody(t, layer, lo, hi, amt = 1, phase = 0) {
    const c = contour(layer, t - phase, lo, hi, 0.12) - 0.5;
    return { lean: c * 0.22 * amt, head: -c * 0.35 * amt, hipX: c * 30 * amt };
}
// head snaps to a new direction on every clap (alternating), with follow-through
function headSnaps(t, layer, a, b, amt = 1, seed = 0) {
    const L = inRange(evTimes(layer), a, b); const i = prevIdx(L, t + 0.06);
    if (i < 0) return { yaw: 0, head: 0 };
    const dirs = [0.55, -0.6, 0.3, -0.35, 0.7, -0.5];
    const prev = i > 0 ? dirs[(i - 1 + seed) % 6] : 0, cur = dirs[(i + seed) % 6];
    const e = hitEnv(t, L[i], { antic: 0.06, att: 0.04, settle: 0.3, over: 0.25 });
    const v = lerp(prev, cur, e) * amt;
    return { yaw: v, head: v * 0.35 };
}
// a wave travelling across a group: member i responds to the event delayed by i * step
function wave(t, events, i, step, o = {}) {
    let v = 0; for (const te of events) v += hitPulse(t, te + i * step, o); return v;
}

// ---------------------------------------------------------------- secondary motion (stateless springs)
// integrates a damped spring chasing f(t) over the recent past; returns the lag (x - target)
function springLag(f, t, freq = 2.2, zeta = 0.32, win = 0.9) {
    const dt = 1 / 120, w = 2 * Math.PI * freq;
    let x = f(t - win), v = 0;
    for (let tt = t - win + dt; tt <= t + 1e-9; tt += dt) { const a = w * w * (f(tt) - x) - 2 * zeta * w * v; v += a * dt; x += v * dt; }
    return x - f(t);
}
// adds veilLag / hairLag / hemLag / beadLag to a pose from a pure pose function poseFn(t)
function withSecondary(poseFn, t) {
    const p = poseFn(t);
    const headAng = tt => { const q = poseFn(tt); return (q.head || 0) + (q.lean || 0) + (q.spine || 0) * 1.4 + (q.neck || 0) + (q.yaw || 0) * 0.25; };
    const hipX = tt => { const q = poseFn(tt); return (q.hipX || 0) + (q.x || 0) / Math.max(0.3, q.s || 1) * 0.6 + (q.lean || 0) * 120; };
    p.veilLag = clamp(springLag(headAng, t, 1.6, 0.28, 0.9), -1.2, 1.2);
    p.hairLag = clamp(springLag(headAng, t, 2.2, 0.3, 0.7), -1.2, 1.2);
    p.hemLag = clamp(springLag(hipX, t, 1.4, 0.35, 1.0) / 60, -1.5, 1.5);
    p.beadLag = clamp(springLag(hipX, t, 1.1, 0.12, 1.4) / 50, -1.5, 1.5);
    return p;
}
if (typeof module !== 'undefined') module.exports = { BAR, ST, BEAT, evTimes, evObjs, prevIdx, inRange, hitEnv, hitPulse, layerPulse, layerCount, contour, noteOn, freeze, walkOnKicks, EX, ex, blendEx, fingersOnHats, swayToMelody, headSnaps, wave, springLag, withSecondary };
