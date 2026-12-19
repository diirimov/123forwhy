// ============================================================================
// STOCKHOLM SYNDROME — 1973 · opening V2: the shared base for the V2 shot files
//   * ssSection(a, b, who): a V2 shot file claims the film range [a, b); the driver drops every V1 shot that starts
//     inside a claimed range, so the V1 shots stay as the fallback wherever no V2 file has taken over yet.
//   * shot2(a, b, fn, o): register a V2 shot.
//   * ssFearBreath(t, seed, rate, irr): fast, irregular breathing (a phase whose rate wanders, catches and held
//     breaths), returns { br: 0..1 the chest, catch: a short hitch 0..1 }.
//   * ssDart(t, seed, amp, rate): small nervous eye darts (held fixations, quick jumps), returns { x, y }.
// ============================================================================
'use strict';
const SS_V2_SEC = [];
function ssSection(a, b, who) { SS_V2_SEC.push([a, b, who || '']); }
function shot2(a, b, fn, o = {}) { shot(a, b, fn, Object.assign({ v2: true }, o)); }
function ssFearBreath(t, seed = 1, rate = 1.5, irr = 0.45) {
    const ph = rate * t + irr * (fbm(t * 0.55, seed) * 1.6 + noise1(t * 1.7, seed + 3) * 0.5), u = ((ph % 1) + 1) % 1;
    // a quicker in-breath than out-breath (fear), with a small hitch on some breaths
    const inh = 0.38, br = u < inh ? 0.5 - 0.5 * Math.cos(Math.PI * u / inh) : 0.5 + 0.5 * Math.cos(Math.PI * (u - inh) / (1 - inh));
    const n = Math.floor(ph), hitch = hash(n * 3.1 + seed) < 0.45 ? Math.exp(-Math.pow((u - 0.18) / 0.05, 2)) : 0;
    return { br: clamp(br - 0.12 * hitch), catch: hitch, ph };
}
function ssDart(t, seed = 1, amp = 0.1, rate = 3.2) {
    const k = Math.floor(t * rate + hash(seed) * 3), f = t * rate + hash(seed) * 3 - k, sw = clamp(f / 0.12), e = sw * sw * (3 - 2 * sw);
    const P = i => [(hash(i * 12.9 + seed) - 0.5) * 2 * amp, (hash(i * 7.3 + seed + 5) - 0.5) * 1.4 * amp];
    const a = P(k - 1), b = P(k); return { x: lerp(a[0], b[0], e), y: lerp(a[1], b[1], e) };
}
